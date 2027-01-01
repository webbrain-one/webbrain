import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { createResearchAction as chrome } from '../src/chrome/src/ui/research-commands.js';
import { createResearchAction as firefox } from '../src/firefox/src/ui/research-commands.js';
import { VERIFY_CITATIONS_TASK } from '../src/chrome/src/ui/research-prompts.js';

const pageInfo = {
  url: 'https://alphaxiv.org/abs/1706.03762v7?token=private-marker',
  title: 'private-marker',
};
const paper = (flag, input, url = pageInfo.url) => {
  const args = { command: 'paper', flag, input, pageInfo: { ...pageInfo, url } };
  const result = chrome(args);
  assert.deepEqual(result, firefox(args));
  return result;
};

test('research prompts and commands mirror across builds', async () => {
  const read = (build, file) => readFile(new URL('../src/' + build + '/src/ui/' + file, import.meta.url), 'utf8');
  for (const file of ['research-commands.js', 'research-prompts.js']) {
    assert.equal(await read('chrome', file), await read('firefox', file));
  }
});

test('Ask exposes the required readers on compact models and accepts only the intended first tool', async () => {
  for (const build of ['chrome', 'firefox']) {
    const { Agent } = await import('../src/' + build + '/src/agent/agent.js');
    const { getToolsForMode } = await import('../src/' + build + '/src/agent/tools.js');
    const tools = new Set(getToolsForMode('ask', { tier: 'compact' }).map(item => item.function.name));
    for (const name of ['get_selection', 'read_page', 'read_pdf', 'fetch_url', 'research_url']) assert.ok(tools.has(name), name);
    const agent = new Agent({ getActive: () => ({}) });
    const first = recommendedAction => agent._recommendedActionFirstTool({ recommendedAction }, tools);
    const verify = paper('verify').runOptions;
    assert.deepEqual(first(verify), { id: 'paper-verify', tool: 'get_selection', args: {} });
    assert.equal(first({ ...verify, tool: 'fetch_url' }), null);
    const compare = paper('compare', 'https://arxiv.org/abs/1706.03762').runOptions;
    assert.deepEqual(first(compare), { id: 'paper-compare', tool: 'read_page', args: { includeChrome: false } });
  }
});

test('paper commands reuse read-only actions and the exact paper version without leaking tab metadata', () => {
  for (const [flag, id] of Object.entries({
    '': 'summarize-paper', authors: 'paper-authors', status: 'paper-status', cite: 'cite-paper',
    related: 'related-papers', code: 'paper-code-data', baselines: 'paper-baselines',
    replicate: 'paper-reproduction', 'reading-path': 'paper-reading-path', followups: 'paper-followups',
    review: 'paper-review', verify: 'paper-verify', audit: 'paper-audit', compare: 'paper-compare',
  })) {
    const action = paper(flag, flag === 'compare' ? 'https://arxiv.org/abs/2301.00001' : '');
    assert.equal(action.id, id);
    assert.equal(action.mode, 'ask');
    assert.doesNotMatch(action.label, /^sp\./);
    assert.match(action.prompt, /arxiv\.org\/pdf\/1706\.03762v7/);
    assert.match(action.prompt, /abstract-only/);
    assert.match(action.prompt, /Link directly to the version read/);
    assert.doesNotMatch(JSON.stringify(action), /private-marker/);
  }
  assert.match(paper('').prompt, /verbatim/);
  assert.match(paper('').prompt, /results prose \(value and page\).*table \(value and page\).*abstract \(value and page\).*verdict: discrepancy, agreement or insufficient evidence/);
  assert.match(paper('').prompt, /even when the table and abstract agree/);
  assert.match(paper('').prompt, /spaces around a decimal point/);
  assert.match(paper('').prompt, /same method and task/);
  assert.match(paper('').prompt, /Leave out baseline scores/);
  assert.match(paper('').prompt, /describe the access as partial/);
  const summary = paper('', '', 'https://arxiv.org/abs/1706.03762v7');
  assert.match(summary.prompt, /Cite each result inline with its PDF page/);
  assert.match(summary.prompt, /Omit tool names and reading steps/);
  assert.match(summary.prompt, /sourceLine verbatim/);
  assert.match(summary.prompt, /Keep each section and page separate/);
  assert.match(paper('verify').prompt, /verify only the claim in that sentence/);
  assert.doesNotMatch(summary.prompt, /continuationArgs|full[- ]text|\[version\]/i);
  assert.match(paper('replicate').prompt, /checklist/);
  assert.match(paper('replicate').prompt, /Do not run code/);
  assert.match(paper('review', 'sample size').prompt, /sample size/);
  assert.match(paper('review').prompt, /up to three issues/);
  assert.match(paper('review').prompt, /severity/);
  assert.match(paper('review').prompt, /against tables or figures/);
  assert.ok(paper('unknown').error);
  assert.ok(paper('constructor').error);
});

test('explicit paper commands work on ordinary PDFs and journals without trusting the URL or title', () => {
  const wrapped = 'chrome-extension://viewer/src/ui/pdf-handler.html?url=' + encodeURIComponent('https://example.org/doc?token=private-marker');
  for (const url of ['file:///C:/private-marker.pdf', wrapped]) {
    const { prompt } = paper('review', '', url);
    assert.match(prompt, /read_pdf/);
    assert.match(prompt, /scanned/);
    assert.doesNotMatch(prompt, /private-marker/);
  }
  for (const url of ['https://example.org/journal/private-marker', 'https://doi.org/10.1234/%0aprivate-marker', 'https://doi.org/10.1234/%zz']) {
    const { prompt } = paper('cite', '', url);
    assert.match(prompt, /read_page/);
    assert.doesNotMatch(prompt, /private-marker|%zz/);
  }
});

test('verification uses tool-grounded selections unless given an explicit claim', () => {
  const selected = paper('verify');
  assert.equal(selected.runOptions.tool, 'get_selection');
  assert.deepEqual(selected.runOptions.args, {});
  assert.ok(selected.prompt.indexOf('get_selection') < selected.prompt.indexOf('read_page'));
  assert.match(selected.prompt, /Otherwise check one cited result/);
  assert.match(selected.prompt, /verify ONLY the values in that row/);
  const claim = paper('verify', 'Compare the result in [7]');
  assert.equal(claim.runOptions.tool, 'read_page');
  assert.doesNotMatch(claim.prompt, /get_selection/);
  assert.match(claim.prompt, /Compare the result in \[7\]/);
  assert.ok(claim.prompt.includes(VERIFY_CITATIONS_TASK));
  assert.match(claim.prompt, /supported, partly supported, contradicted, or unverified/);
  assert.match(claim.prompt, /short exact quote/);
  assert.match(claim.prompt, /never private text/);
});

test('comparison and implementation audit require safe source links and distinguish findings from code defaults', () => {
  assert.ok(paper('compare').error);
  for (const url of [
    'https://user:pass@example.org/article', 'https://host.local/test', 'http://127.1/', 'http://[::1]/',
    'http://192.168.1.1/test', 'file:///tmp/test', 'https://example.org/x?token=secret',
    'https://example.org/paper.pdf more', 'javascript:alert(1)', 'doi:10.1234/abc',
  ]) {
    for (const flag of ['compare', 'audit']) assert.ok(paper(flag, url).error, url);
  }
  const comparison = paper('compare', 'https://openreview.net/forum?id=xyz#abstract');
  assert.equal(paper('compare', 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0089172').id, 'paper-compare');
  assert.match(comparison.prompt, /openreview\.net\/forum\?id=xyz/);
  assert.match(comparison.prompt, /matched conditions/);
  assert.equal(comparison.runOptions.tool, 'read_page');
  const audit = paper('audit', 'https://github.com/example/research');
  assert.match(audit.prompt, /github\.com\/example\/research/);
  assert.match(audit.prompt, /commit or tag/);
  assert.match(audit.prompt, /Never execute code/);
  assert.match(paper('audit').prompt, /linked by the paper/);
});

test('literature search stays independent of the active tab and bounds each kind of synthesis', () => {
  const tasks = {
    '': /agreement, disagreement and open questions/, author: /namesakes remain ambiguous/,
    deep: /evidence log/, draft: /inline citations/,
  };
  for (const [flag, expected] of Object.entries(tasks)) {
    const input = flag === 'author' ? 'A. Scholar' : 'graph neural networks';
    const args = { command: 'lit', flag, input, pageInfo };
    const action = chrome(args);
    assert.deepEqual(action, firefox(args));
    assert.equal(action.mode, 'ask');
    assert.equal(action.runOptions, undefined);
    assert.doesNotMatch(JSON.stringify(action), /private-marker|1706\.03762|read_page/);
    assert.match(action.prompt, expected);
    assert.ok(action.prompt.includes(input));
    assert.ok(action.prompt.includes('per_page=' + (flag === 'deep' ? 8 : 5) +
      '&select=id,doi,title,publication_year,open_access,authorships,abstract_inverted_index'));
    assert.match(action.prompt, /first author by name/);
    assert.match(action.prompt, /\[exact title\]\(exact DOI URL\)/);
    assert.match(action.prompt, /abstract_excerpt abstract-only/);
    assert.match(action.prompt, /metadata-only leads citation-only/);
    assert.match(action.prompt, /HTTP 429\), switch directly to https:\/\/api\.crossref\.org/);
    assert.match(action.prompt, /For Crossref results, link each exact title to the supplied DOI URL/);
    assert.match(action.prompt, /Never guess dates/);
    assert.match(action.prompt, /year and DOI against the SAME record/);
    assert.match(action.prompt, /verify once at https:\/\/api\.openalex\.org\/works\/<W-id>/);
    assert.match(action.prompt, flag === 'author' ? /query\.author=/ : /query\.bibliographic=/);
    assert.match(action.prompt, /nextOffset/);
    assert.doesNotMatch(action.prompt, /read_pdf/);
    assert.match(action.prompt, /PDF-only leads/);
    assert.match(action.prompt, /Merge preprint and published versions/);
    assert.match(action.prompt, /metadata-only leads/);
    assert.match(action.prompt, /limitations of the search/);
    assert.ok(chrome({ ...args, input: ' ' }).error);
  }
  assert.ok(chrome({ command: 'lit', flag: 'verify', input: 'a term' }).error);
});

for (const build of ['chrome', 'firefox']) {
  const { fetchUrl } = await import('../src/' + build + '/src/network/network-tools.js');
  const { LITERATURE_FIELDS, ABSTRACT_FIELDS } = await import('../src/' + build + '/src/network/literature-records.js');
  const url = 'https://api.openalex.org/works?search=vision&per_page=10&select=' + LITERATURE_FIELDS;
  const context = { literatureSearch: true };
  const abstractUrl = 'https://api.openalex.org/works?search=vision&per_page=5&select=' + ABSTRACT_FIELDS;
  const works = Array.from({ length: 10 }, (_, i) => ({
    id: 'https://openalex.org/W' + (100 + i), title: 'Study ' + i, publication_year: 2020 + i % 5,
    doi: 'https://doi.org/10.1234/test.' + i, open_access: { oa_url: 'https://example.org/paper/' + i },
    authorships: Array.from({ length: 5 }, (_, j) => ({
      author: { id: 'https://openalex.org/A' + i + j, display_name: 'Author ' + i + j },
      institutions: [{ display_name: 'A long affiliation '.repeat(100) }],
    })),
  }));

  test(build + ': compact literature results preserve each work and its author IDs through continuation', async t => {
    const data = { meta: { count: 999 }, results: structuredClone(works) };
    data.results[1].authorships[0] = { author: { display_name: ' ' }, raw_author_name: 'René Öztürk' };
    data.results[2].authorships = [];
    data.results[2].doi = null;
    const request = t.mock.method(globalThis, 'fetch', async () => Response.json(data));
    const response = await fetchUrl(url, {}, context);
    assert.equal(response.success, true);
    assert.equal(response.hasMore, false);
    assert.ok(JSON.stringify(response).length <= 8000);
    assert.equal(request.mock.callCount(), 1);
    assert.equal(request.mock.calls[0].arguments[1].credentials, 'omit');
    assert.equal(request.mock.calls[0].arguments[1].redirect, 'manual');
    const records = JSON.parse(response.json);
    assert.equal(records.metadata_only, true);
    assert.equal(records.count, 999);
    assert.equal(records.results.length, 10);
    for (const [i, row] of records.results.entries()) {
      const work = data.results[i];
      for (const field of ['id', 'doi', 'title', 'publication_year']) assert.equal(row[field], work[field]);
      assert.equal(row.oa_url, work.open_access.oa_url);
      if (i === 2) assert.deepEqual(row.authors, []);
      else {
        assert.equal(row.authors[0].name, i === 1 ? 'René Öztürk' : 'Author ' + i + '0');
        assert.equal(row.authors[0].id, i === 1 ? null : 'A' + i + '0');
        assert.equal(row.more_authors, 3);
      }
    }
    const parts = [];
    let offset = 0;
    do {
      const page = await fetchUrl(url, { maxChars: 1000, offset }, context);
      assert.equal(page.offset, offset);
      assert.equal(page.originalLength, response.originalLength);
      parts.push(page.json);
      assert.ok(page.nextOffset == null || page.nextOffset > offset);
      offset = page.nextOffset;
    } while (offset != null);
    assert.equal(parts.join(''), response.json);

    const byAuthor = await fetchUrl(url.replace('search=vision', 'filter=author.id:A94'), {}, context);
    const last = JSON.parse(byAuthor.json).results[9];
    assert.equal(last.authors[0].name, 'Author 90');
    assert.deepEqual(last.matched_author, { name: 'Author 94', id: 'A94' });
    data.results[9].authorships[0].author.display_name = 'A corrected byline';
    request.mock.mockImplementation(async () => Response.json(data.results[9]));
    const single = await fetchUrl('https://api.openalex.org/works/W109?select=' + LITERATURE_FIELDS, {}, context);
    assert.equal(JSON.parse(single.json).results[0].authors[0].name, 'A corrected byline');
  });

  test(build + ': literature search surfaces bounded abstract evidence without guessing missing text or authors', async t => {
    function invert(text) {
      const index = Object.create(null);
      text.split(' ').forEach((word, pos) => (index[word] ??= []).push(pos));
      return index;
    }
    const data = { results: works.slice(0, 5).map((work, i) => ({
      ...work,
      abstract_inverted_index: invert('An introduction to our topic. '.repeat(25) +
        'We propose a method for dataset ' + i + '. We achieve ' + (83 + i) + '% accuracy. More context without a complete sentence'),
    })) };
    t.mock.method(globalThis, 'fetch', async () => Response.json(data));
    const response = await fetchUrl(abstractUrl, {}, context);
    assert.equal(response.hasMore, false);
    assert.ok(response.originalLength <= 5500);
    const records = JSON.parse(response.json);
    assert.equal(records.metadata_only, undefined);
    assert.equal(records.results.length, 5);
    for (const [i, row] of records.results.entries()) {
      assert.equal(row.id, works[i].id);
      assert.equal(row.doi, works[i].doi);
      assert.equal(row.authors.length, 1);
      assert.equal(row.authors[0].name, 'Author ' + i + '0');
      assert.equal(row.more_authors, 4);
      assert.equal(row.access, 'abstract-only');
      assert.ok(row.abstract_excerpt.length <= 520);
      assert.ok(row.abstract_excerpt.includes('We propose a method for dataset ' + i + '. We achieve ' + (83 + i) + '% accuracy.'));
      assert.doesNotMatch(row.abstract_excerpt, /without a complete sentence/);
    }
    const byAuthor = await fetchUrl(abstractUrl.replace('search=vision', 'filter=author.id:A42'), {}, context);
    assert.deepEqual(JSON.parse(byAuthor.json).results[4].matched_author, { name: 'Author 42', id: 'A42' });

    // Invalid positions must not create fictitious quotes by joining fragments.
    data.results[1].abstract_inverted_index = null;
    data.results[2].abstract_inverted_index = { A: [0], 'claim.': [2] };
    data.results[3].abstract_inverted_index = { 'Duplicated.': [0, 0] };
    data.results[4].abstract_inverted_index = { 'Outlier.': [2147483647] };
    const mixed = JSON.parse((await fetchUrl(abstractUrl, {}, context)).json);
    assert.equal(mixed.results[0].access, 'abstract-only');
    for (const row of mixed.results.slice(1)) {
      assert.equal(row.access, 'metadata-only');
      assert.equal(row.abstract_excerpt, undefined);
    }
    // Neither a URL nor a model-supplied option can activate the view.
    const raw = await fetchUrl(abstractUrl, { literatureSearch: true });
    assert.match(raw.json, /authorships/);
    assert.doesNotMatch(raw.json, /abstract_excerpt/);
  });

  test(build + ': ordinary OpenAlex fetches and error responses retain the normal JSON reader and URL checks', async t => {
    const data = { results: [{ ...works[0], authorships: works[0].authorships.slice(0, 1) }] };
    const request = t.mock.method(globalThis, 'fetch', async () => Response.json(data));
    const raw = JSON.stringify(data, null, 2);
    assert.equal((await fetchUrl(url)).json, raw);
    assert.equal((await fetchUrl(url, { literatureSearch: true })).json, raw);
    assert.equal((await fetchUrl(url, { method: 'POST' }, context)).json, raw);
    for (const other of [
      url.replace('api.openalex.org', 'api.openalex.org.example.com'), url.replace('/works?', '/authors?'),
      url.replace(',authorships', ''), url.replace('search=vision', 'filter=type:article'),
    ]) assert.equal((await fetchUrl(other, {}, context)).json, raw);
    request.mock.mockImplementation(async () => Response.json(data, { status: 429 }));
    const limited = await fetchUrl(url, {}, context);
    assert.equal(limited.success, false);
    assert.equal(limited.json, raw);
    request.mock.mockImplementation(async () => Response.json({ results: [] }));
    assert.deepEqual(JSON.parse((await fetchUrl(url, {}, context)).json), { results: [] });
    const calls = request.mock.callCount();
    assert.equal((await fetchUrl('http://169.254.169.254/works', {}, context)).success, false);
    assert.equal(request.mock.callCount(), calls);
  });
}
