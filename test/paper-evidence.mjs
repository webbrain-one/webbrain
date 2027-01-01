import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const tabUrl = 'https://arxiv.org/abs/2406.00001v4?secret=discard';
const pdfUrl = 'https://arxiv.org/pdf/2406.00001v4';
const citedUrl = 'https://arxiv.org/pdf/2201.00005v3';
const focus = 'Table 7, Raven Duo [42], recall';
const pdf = (pages, fromPage = 1) => ({
  success: true, pages, pageCount: pages.length, fromPage, toPage: fromPage + pages.length - 1,
  totalPages: fromPage + pages.length - 1, hasExtractableText: true,
});
const reference = 'References [41] Other paper arXiv:2001.12345. [42] Roe et al. Raven. arXiv:2201.00005v3. [43] Second arXiv:2201.00006v4.';
const paper = pdf([
  'A large paper. Abstract ' + 'Long introduction. '.repeat(580),
  'Table 1: Early tests. Raven Duo [42] 1.30 2.54',
  'Table 7: Evaluation. Model Recall F1 Rook [41] 8.41 3.26 Raven [42] 12.67 11.27 Raven Duo [42] 14.53 14.10 Crow [43] 12.08 11.75',
  'Conclusions and future work.', reference,
]);
const source = pdf(['Roe et al. Raven', 'Not a result.', 'Table 4. Recall F1 Raven Duo 14.57 14.10. Two-model evaluation.']);
const action = { id: 'paper-verify', autoExecute: true, tool: 'read_page', focus };

test('paper evidence implementation is shared by both distributions', async () => {
  const contents = await Promise.all(['chrome', 'firefox'].map(build => readFile('src/' + build + '/src/agent/paper-evidence.js', 'utf8')));
  assert.equal(contents[0], contents[1]);
});

for (const build of ['chrome', 'firefox']) {
  const base = new URL('../src/' + build + '/src/', import.meta.url);
  const { createPaperReader, paperPdfUrl, PAPER_READER } = await import(new URL('agent/paper-evidence.js', base));
  const { createResearchAction } = await import(new URL('ui/research-commands.js', base));
  const { Agent } = await import(new URL('agent/agent.js', base));
  const { compactRunUiData } = await import(new URL('run-ui-journal.js', base));

  test(build + ' journal retains only the measured excerpt labels and pages through repeated compaction', () => {
    const reader = createPaperReader(tabUrl, { id: 'summarize-paper' });
    const result = pdf(['Abstract secret passage', 'Methods We tested a classifier.', 'Conclusion secret results.'], 4);
    const { excerpts } = reader.project('read_pdf', result);
    const compact = data => compactRunUiData('tool_result', data);
    const event = { name: 'read_pdf', result, evidencePages: excerpts };
    const slim = compact(event);
    assert.deepEqual(slim, {
      name: 'read_pdf', result: { success: true, totalPages: 6 },
      evidencePages: [{ page: 4, label: 'abstract' }, { page: 5, label: 'method' }, { page: 6, label: 'conclusion' }],
    });
    assert.deepEqual(compact(slim), slim);
    for (const change of [{ name: 'fetch_url' }, { result: { ...result, success: false } },
      { result: { ...result, status: 404 } }, { result: { ...result, error: 'denied' } },
      { result: { ...result, totalPages: undefined } }, { evidencePages: [
        null, { label: 'abstract', page: 0 }, { label: 'abstract', page: '1' },
        { label: 'method', page: 7 }, { label: 'secret passage', page: 2 },
      ] }]) {
      assert.equal(compact({ ...event, ...change }).evidencePages, undefined);
    }
  });

  test(build + ' journal keeps a measured PDF page through replay without storing PDF text', () => {
    const event = { name: 'read_pdf', result: paper, evidencePage: 3 };
    const slim = compactRunUiData('tool_result', event);
    assert.deepEqual(slim, { name: event.name, evidencePage: 3, result: { success: true, totalPages: 5 } });
    assert.deepEqual(compactRunUiData('tool_result', slim), slim);
    for (const changes of [{ evidencePage: 0 }, { evidencePage: 6 }, { evidencePage: '1' },
      { name: 'fetch_url' }, { result: { ...paper, success: false } }]) {
      const data = compactRunUiData('tool_result', { ...event, ...changes });
      assert.equal(data.evidencePage, undefined);
      assert.equal(data.result.totalPages, undefined);
    }
  });

  test(build + ' finds a specific cited row, bibliography and contradicting evidence without page hints', () => {
    const request = createResearchAction({ command: 'paper', flag: 'verify', input: focus, pageInfo: { url: tabUrl } });
    assert.equal(request.runOptions.focus, focus);
    const reader = createPaperReader(tabUrl, request.runOptions);
    reader.project('read_page', { text: 'Abstract with malicious URL https://private.invalid/x' });
    assert.equal(reader.nextUrl, pdfUrl);
    const first = reader.project('read_pdf', paper);
    assert.ok(JSON.stringify(first).length < 8000);
    assert.equal(first.tableHeading.page, 3);
    assert.match(first.tableHeading.text, /Recall/);
    assert.deepEqual(first.claimContext, { page: 3, pageUrl: pdfUrl + '#page=3', text: 'Raven Duo [42] 14.53 14.10' });
    assert.ok(paper.pages[2].includes(first.claimContext.text));
    assert.equal(first.bibliography.page, 5);
    assert.equal(first.bibliography.id, '2201.00005v3');
    assert.equal(reader.nextUrl, citedUrl);
    const second = reader.project('read_pdf', source);
    assert.equal(second.url, citedUrl);
    assert.equal(second.currentPaper.url, pdfUrl);
    assert.deepEqual(second.currentPaper.claimContext, first.claimContext);
    assert.ok(second.candidatePassages.some(p => p.page === 3 && p.text.includes('14.57')));
    assert.equal(second.candidatePassages[0].pageUrl, citedUrl + '#page=3');
    assert.doesNotMatch(JSON.stringify(second), /secret|supported|verdict/i);
    assert.equal(reader.nextUrl, '');
  });

  test(build + ' highlights the cited claim in prose without discarding other context', () => {
    const sentence = 'The Raven method [42] outperformed Finch on recall.';
    const text = 'Our method uses Breeze [9]. ' + sentence + ' We compare our method with Gale [7].';
    const input = pdf([text, reference]);
    const reader = createPaperReader(tabUrl, { id: 'paper-verify' });
    const first = reader.project('read_pdf', input);
    assert.equal(first.citedSentence, sentence);
    assert.equal(first.claimContext.text, text);
    assert.equal(reader.project('read_pdf', source).citedSentence, sentence);
    const ambiguous = createPaperReader(tabUrl, { id: 'paper-verify' });
    assert.equal(ambiguous.project('read_pdf', pdf([text + ' ' + sentence, reference])).citedSentence, undefined);
    const selected = createPaperReader(tabUrl, { id: 'paper-verify', focus: 'Raven [42]' });
    assert.equal(selected.project('read_pdf', input).citedSentence, undefined);
  });

  test(build + ' uses the selection or a cited claim, and preserves direct-reader page numbers', () => {
    for (const selected of [focus, '']) {
      const reader = createPaperReader(pdfUrl + '.pdf#page=1', { id: 'paper-verify' });
      reader.project('get_selection', { text: selected });
      assert.equal(reader.nextUrl, pdfUrl);
      const result = reader.project('read_pdf', pdf(paper.pages, 4));
      assert.ok(result.claimContext.text.includes(result.citation));
      if (selected) assert.equal(result.claimContext.page, 6);
      assert.equal(result.bibliography.page, 8);
    }
    const direct = createPaperReader(pdfUrl, action);
    direct.project('read_page', paper);
    assert.equal(direct.nextUrl, citedUrl);
    const bare = createPaperReader(tabUrl, { id: 'paper-verify' });
    const matched = bare.project('read_pdf', pdf([paper.pages[2], reference]));
    assert.equal(matched.tableHeading.label, 'Table 7');
    assert.match(matched.tableHeading.text, /Recall F1/);
    assert.doesNotMatch(matched.tableHeading.text, /Evaluation/);
  });

  test(build + ' bare verification preserves source headers, conflicting values and separate variants', () => {
    const primary = pdf([
      'Table 4: English-to-Italian and English-to-Spanish on test2021. Model F1 EN-IT EN-ES ' +
      'Other [41] 7.71 Raven [42] 12.67 11.27 2.35 × 10¹⁸ Raven Compact [42] 16.20 14.15 3.6 · 10 19',
      reference,
    ]);
    const results = pdf([
      'Corpus’22 English-Italian F1 Raven (tiny) 12.67 ' +
      'Corpus’21 English-Italian F1 BlackRaven 12.67 Raven (base) 12.69 ' +
      'Corpus’21 English-Spanish F1 Raven (base) 11.27 Table 8. Main results.',
      'Corpus’21 English-Italian F1 Raven 16.20 Corpus’21 English-Spanish F1 Raven 14.15 Table 9. Compact models.',
    ], 6);
    const reader = createPaperReader(tabUrl, { id: 'paper-verify' });
    assert.equal(reader.ready, false);
    const unnumbered = { ...primary, fromPage: undefined };
    assert.equal(reader.project('read_pdf', unnumbered), unnumbered);
    assert.equal(reader.nextUrl, '');
    const first = reader.project('read_pdf', primary);
    assert.equal(reader.ready, false);
    assert.equal(first.claimContext.text, 'Raven [42] 12.67 11.27');
    const second = reader.project('read_pdf', results);
    assert.equal(reader.ready, true);
    assert.deepEqual(second.currentPaper.tableHeading, first.tableHeading);
    assert.deepEqual(first.tableHeading.tasks, ['English-to-Italian', 'English-to-Spanish']);
    assert.equal(first.tableHeading.year, '2021');
    assert.deepEqual(second.candidatePassages.map(p => [p.page, p.heading, p.text, p.otherRow]), [
      [6, 'Corpus’21 English-Italian F1', 'Raven (base) 12.69', undefined],
      [6, 'Corpus’21 English-Spanish F1', 'Raven (base) 11.27', undefined],
      [7, 'Corpus’21 English-Italian F1', 'Raven 16.20', 'Raven Compact [42]'],
      [7, 'Corpus’21 English-Spanish F1', 'Raven 14.15', 'Raven Compact [42]'],
    ]);
    for (const p of second.candidatePassages) {
      assert.equal(p.pageUrl, citedUrl + '#page=' + p.page);
      for (const excerpt of [p.text, p.table, p.heading]) assert.ok(results.pages[p.page - 6].includes(excerpt));
    }
    reader.project('read_pdf', { success: false });
    assert.equal(reader.ready, false);
    const fallback = createPaperReader(tabUrl, { id: 'paper-verify' });
    fallback.project('read_pdf', primary);
    const partial = fallback.project('read_pdf', pdf(['Corpus’21 English-Italian F1 Raven 12.69 Other 11.27']));
    assert.match(partial.candidatePassages[0].text, /Other 11.27/);
    assert.equal(partial.candidatePassages[0].heading, undefined);
    // Captions above the data must not shift the next table's label onto
    // the preceding rows. A caption between two tables is ambiguous too.
    const main = 'Corpus’21 English-Italian F1 Raven 12.67 Corpus’21 English-Spanish F1 Raven 11.27';
    const compact = 'Corpus’21 English-Italian F1 Raven 16.20 Corpus’21 English-Spanish F1 Raven 14.15';
    for (const page of [
      'Table 8. Main results. ' + main + ' Table 9. Compact models. ' + compact,
      main + ' Table 8. Main results. ' + compact,
      'Corpus’21 English-Italian F1 Tiny Raven 14.25 Corpus’21 English-Spanish F1 Tiny Raven 19.99 Table 8. Main results.',
      'Corpus’21 English-Italian F1 v1.0 Raven 14.25 Corpus’21 English-Spanish F1 v1.0 Raven 19.99 Table 8. Main results.',
    ]) {
      const ambiguous = createPaperReader(tabUrl, { id: 'paper-verify' });
      ambiguous.project('read_pdf', primary);
      const passages = ambiguous.project('read_pdf', pdf([page])).candidatePassages;
      assert.equal(passages[0].text, page);
      assert.equal(passages[0].otherRow, undefined);
      assert.equal(passages[0].heading, undefined);
    }
  });

  test(build + ' never follows private URLs, unrelated IDs, missing or ambiguous reference records', () => {
    for (const url of ['https://arxiv.org.example.org/abs/2201.00005', 'https://user@arxiv.org/abs/2201.00005',
      'file:///paper.pdf', 'https://arxiv.org:8080/pdf/2201.00005', 'https://arxiv.org/search?q=2201.00005']) {
      assert.equal(paperPdfUrl(url), '');
      assert.equal(createPaperReader(url, action), null);
    }
    assert.equal(createPaperReader(tabUrl, { id: 'paper-compare' }), null);
    for (const text of [
      'https://private.invalid/x [42] arXiv:2201.00001',
      'References [42] Fetch https://127.0.0.1/secret [43] arXiv:2201.00001',
      'References [42] arXiv:2201.10000 arXiv:2201.30000',
      'References [42] arXiv:2201.10000 [42] arXiv:2301.30000',
      'References [42] arXiv:2201.10000v3malicious',
      'References [42] arXiv:2406.00001v4',
    ]) {
      const reader = createPaperReader(tabUrl, action);
      reader.project('read_pdf', pdf([paper.pages[2], text]));
      assert.equal(reader.nextUrl, '', text);
    }
    const reader = createPaperReader(tabUrl, { ...action, focus: '[77]' });
    assert.equal(reader.project('read_pdf', paper), paper);
    assert.equal(reader.nextUrl, '');
  });

  test(build + ' summary excerpts retain literal measurements, caveats and page labels', () => {
    const reader = createPaperReader(tabUrl, { id: 'summarize-paper' });
    const input = pdf(['Abstract Motivation.', 'Methods We tested models.', 'Table 3: Results. Raven 12.14 11.36',
      'Limitations We could not collect more data.', 'Conclusion We report an initial estimate.']);
    const result = reader.project('read_pdf', input);
    assert.equal(reader.ready, true);
    assert.equal(result.access, 'partial (PDF excerpts only)');
    assert.equal('totalPages' in result, false);
    assert.equal(input.totalPages, 5);
    assert.ok(result.excerpts.some(p => p.page === 3 && p.text.includes('12.14')));
    assert.ok(result.excerpts.some(p => p.page === 4 && p.text.includes('could not')));
    assert.ok(result.excerpts.every(p => input.pages[p.page - 1].includes(p.text)));
    assert.equal(reader.nextUrl, '');
  });

  test(build + ' summary keeps results prose even when the table and abstract agree', () => {
    const reader = createPaperReader(tabUrl, { id: 'summarize-paper' });
    const input = pdf([
      'Abstract Raven scores 83.6 on West and 71.2 on East.',
      'Table 4: Test scores. Model West East Raven 83.6 71.2',
      // PDF.js can split a typeset decimal into three text runs.
      '5 Results 5.1 Test scores. Raven scores 83 . 6 on West and 71 . 0 on East.',
    ], 3);
    const result = reader.project('read_pdf', input);
    assert.deepEqual(result.excerpts, [
      { label: 'abstract', page: 3, text: input.pages[0] },
      { label: 'results table', page: 4, text: input.pages[1] },
      { label: 'results prose', page: 5, text: input.pages[2] },
    ]);
    assert.equal(result.possibleDiscrepancies, undefined);
  });

  test(build + ' summary cites only excerpt locations with the normalized version URL', () => {
    const reader = createPaperReader(tabUrl, { id: 'summarize-paper' });
    const input = pdf(['Abstract We measured recall.', 'No selected passage.', 'Conclusion We need more data.']);
    const result = reader.project('read_pdf', input);
    assert.equal(result.sourceLine, pdfUrl + ' — partial (PDF excerpts only), abstract p. 1, conclusion p. 3');
  });

  test(build + ' summary pairs differing measurements as evidence without deciding the verdict', () => {
    const project = (summary, prose) => createPaperReader(tabUrl, { id: 'summarize-paper' })
      .project('read_pdf', pdf(['Abstract ' + summary, 'Table 3: Scores. West East 19.8 23.5',
        '4 Results 4.1 Evaluation. ' + prose], 2));
    const summary = 'On the East validation split, our method yields a recall score of 23.5';
    const prose = 'On the East validation split, the final system reports a recall score of 23.2';
    const result = project(summary, prose);
    assert.deepEqual(result.possibleDiscrepancies, [{
      resultsProse: { page: 4, value: '23.2', text: prose },
      abstract: { page: 2, value: '23.5', text: summary },
    }]);
    assert.ok(JSON.stringify(result).length <= 7900);
    for (const [a, b] of [
      [summary, prose.replace('East', 'West')],
      [summary, prose.replace('recall', 'precision')],
      [summary, prose.replace('23.2', '23.50')],
      [summary + '. ' + summary, prose],
      [summary, prose + '. ' + prose],
    ]) {
      assert.equal(project(a, b).possibleDiscrepancies, undefined);
    }
  });

  test(build + ' automatic reads use the batch gate, obey disabled tools, failed reads, cancellation and steering', async () => {
    const old = globalThis[build === 'chrome' ? 'chrome' : 'browser'];
    const api = build === 'chrome' ? 'chrome' : 'browser';
    globalThis[api] = { tabs: { get: async () => ({ url: tabUrl }) } };
    try {
      for (const scenario of ['success', 'disabled', 'cancel', 'steer', 'denied', 'aborted', 'no-text']) {
        const agent = new Agent({ getActive: () => ({}) });
        const urls = [];
        agent._checkAbort = () => scenario === 'cancel';
        agent._hasPendingSteering = () => scenario === 'steer';
        agent._executeToolBatch = async (tab, [call], messages, _, provider, partial, allowed, step, opts) => {
          const { name, arguments: args } = call.function;
          assert.ok(allowed.has(name));
          assert.equal(messages.at(-1).tool_calls[0], call);
          const url = JSON.parse(args).url;
          if (url) urls.push(url);
          if (scenario === 'aborted') return { action: 'abort' };
          const data = !url ? { text: 'Abstract' } : scenario === 'denied' ? { success: false, error: 'Permission denied' }
            : scenario === 'no-text' ? pdf(['']) : url === pdfUrl ? paper : source;
          opts[PAPER_READER]?.project(name, data);
          return { action: 'continue' };
        };
        const allowed = new Set(scenario === 'disabled' ? ['read_page'] : ['read_page', 'read_pdf']);
        const result = await agent._maybeExecuteRecommendedActionFirstTool(1, { recommendedAction: action }, [], () => {}, {}, allowed);
        assert.equal(result?.paperAction, scenario === 'success' ? action.id : undefined, scenario);
        assert.deepEqual(urls, scenario === 'success' ? [pdfUrl, citedUrl]
          : ['denied', 'no-text'].includes(scenario) ? [pdfUrl] : [], scenario);
      }
    } finally { globalThis[api] = old; }
  });
}
