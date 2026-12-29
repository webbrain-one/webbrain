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
    assert.ok(result.excerpts.some(p => p.page === 3 && p.text.includes('12.14')));
    assert.ok(result.excerpts.some(p => p.page === 4 && p.text.includes('could not')));
    assert.ok(result.excerpts.every(p => input.pages[p.page - 1].includes(p.text)));
    assert.equal(reader.nextUrl, '');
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
        await agent._maybeExecuteRecommendedActionFirstTool(1, { recommendedAction: action }, [], () => {}, {}, allowed);
        assert.deepEqual(urls, scenario === 'success' ? [pdfUrl, citedUrl]
          : ['denied', 'no-text'].includes(scenario) ? [pdfUrl] : [], scenario);
      }
    } finally { globalThis[api] = old; }
  });
}
