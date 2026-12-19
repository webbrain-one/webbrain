import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const url = 'https://metrics.example/report';
const links = Array.from({ length: 30 }, (_, i) => ({ href: url + '/' + i, text: 'Report '.repeat(10) }));
const page = text => ({ success: true, retrieval: 'background_tab', url, title: 'Report', text, links });

function checkWindow(result, text, offset) {
  assert.ok(JSON.stringify(result).length <= 8000);
  assert.equal(result.originalLength, text.length);
  assert.equal(result.offset, offset);
  assert.equal(result.maxChars, result.text.length);
  const end = offset + result.text.length;
  assert.ok(end > offset || offset === text.length);
  assert.equal(result.text, text.slice(offset, end));
  assert.equal(result.hasMore, end < text.length);
  assert.equal(result.truncated, result.hasMore);
  assert.equal(result.nextOffset, result.hasMore ? end : null);
}

for (const build of ['chrome', 'firefox']) {
  const { fitResearchResult, researchUrl, constrainFetchTextResult } = await import(`../src/${build}/src/network/network-tools.js`);
  const { bucketArgsKey } = await import(`../src/${build}/src/agent/loop-bucket.js`);
  const { getToolsForMode } = await import(`../src/${build}/src/agent/tools.js`);

  test(`${build}: rendered reads expose semantic windows and bucket only actual repeats`, () => {
    for (const mode of ['ask', 'act', 'dev']) {
      const tool = getToolsForMode(mode, { tier: 'full' }).find(t => t.function.name === 'research_url');
      const props = tool.function.parameters.properties;
      assert.equal(props.offset.type, 'number');
      assert.equal(props.maxChars.type, 'number');
      assert.equal(props.find.type, 'string');
      assert.deepEqual(tool.function.parameters.required, ['url']);
    }
    const key = args => bucketArgsKey('research_url', { url, ...args });
    assert.equal(key({}), key({ offset: 0, maxChars: 1000 }));
    assert.notEqual(key({}), key({ offset: 4000 }));
    assert.equal(key({ find: 'THROUGHPUT' }), key({ find: ' throughput ', offset: 4000 }));
    assert.notEqual(key({ find: 'throughput' }), key({ find: 'latency' }));
  });

  test(`${build}: excerpts preserve later scores without skipping intervening text`, () => {
    const text = 'Preamble'.padEnd(12000, '.') + '\nLatency\t45.9\t19.2\nThroughput (68.7%)';
    const first = fitResearchResult(page(text));
    checkWindow(first, text, 0);
    assert.ok(first.links.length > 0 && first.links.length < links.length);
    assert.equal(first.originalLinkCount, links.length);
    assert.match(first.highlights, /Latency.*45.9/);
    assert.match(first.highlights, /Throughput \(68.7%\)/);
    assert.doesNotMatch(first.text, /Latency/);
    const nearLimit = fitResearchResult(page('Intro'.padEnd(7100, '.') + '\nLatency\t42'));
    assert.match(nearLimit.highlights, /Latency.*42/);
    const longTable = fitResearchResult(page('Intro'.padEnd(210000, '.') +
      '\nAccuracy (82%)\nMetric\tOld\tNew\nLatency\t\t42\n' + 'Description '.repeat(30) + '\tSpeed (91%)'));
    assert.match(longTable.highlights, /Metric \| Old \| New\nLatency \| \| 42/);
    assert.match(longTable.highlights, /Speed \(91%\)/);
    const next = fitResearchResult(page(text), { offset: first.nextOffset });
    checkWindow(next, text, first.nextOffset);
    assert.equal(next.highlights, undefined);
    const explicit = fitResearchResult(page(text), { maxChars: 9000 });
    assert.equal(explicit.highlights, undefined);
    assert.equal(explicit.maxChars, 7000);
    assert.equal(fitResearchResult(page(text), { maxChars: 1 }).maxChars, 1000);
    checkWindow(fitResearchResult(page(text), { offset: 99999 }), text, text.length);
  });

  test(`${build}: repeated search links leave room for other sources, even after triage`, () => {
    const results = links.map(link => ({ ...link, href: link.href + 'q'.repeat(120) }));
    const first = fitResearchResult({ ...page('Search result '.repeat(1200)),
      links: results.flatMap(link => [link, link, link]) });
    const fitted = constrainFetchTextResult({ ...first, triage: { verdict: 'relevant', confidence: 0.98 } });
    assert.ok(fitted.links.length >= 4);
    assert.deepEqual(fitted.links, results.slice(0, fitted.links.length));
    assert.ok(JSON.stringify(fitted).length <= 8000);
  });

  test(`${build}: escaped text paginates to EOF even with oversized links and metadata`, () => {
    const text = '"\\\n'.repeat(8000);
    const raw = { ...page(text), title: '"'.repeat(20000), url: url + 'x'.repeat(20000) };
    let offset = 0;
    do {
      const result = fitResearchResult(raw, { offset });
      checkWindow(result, text, offset);
      assert.equal(result.backgroundTabOpened, true);
      assert.equal(result.backgroundTabActivated, false);
      assert.equal(result.activeTabChanged, false);
      offset = result.nextOffset;
    } while (offset !== null);
    const refit = constrainFetchTextResult({ ...fitResearchResult(page(text)), links });
    checkWindow(refit, text, 0);
  });

  test(`${build}: find searches the full rendered text with exact original offsets and bounded output`, () => {
    const text = 'İstanbul'.padEnd(200000, 'x') + '\nModel [A+B] 42%\nModel AAB 51%';
    const found = fitResearchResult(page(text), { find: '[a+b]' });
    assert.equal(found.matchCount, 1);
    assert.equal(found.partial, true);
    assert.equal(found.matches[0].offset, text.indexOf('[A+B]'));
    assert.equal(found.matches[0].line, 2);
    assert.match(found.matches[0].text, /42%/);
    assert.equal(found.hasMore, false);
    assert.equal(found.nextOffset, null);
    assert.equal(found.highlights, undefined);
    assert.deepEqual(fitResearchResult(page(text), { find: 'unlisted' }).matches, []);
    const needle = 'x'.repeat(200);
    const many = fitResearchResult(page(('y'.repeat(260) + needle).repeat(50)), { find: needle });
    assert.ok(many.matches.length && many.matches.length < 20);
    assert.equal(many.matchCount, many.matches.length);
    assert.ok(many.matches.every(match => match.text.includes(needle)));
    assert.ok(many.truncated && many.matchesTruncated);
    assert.ok(JSON.stringify(many).length <= 8000);
    const refit = constrainFetchTextResult({ ...found, url: url + 'x'.repeat(10000) });
    assert.equal(refit.matches[0].offset, found.matches[0].offset);
    assert.ok(JSON.stringify(refit).length <= 8000);
  });

  test(`${build}: researchUrl extracts table cell boundaries in its injected script and applies read options`, async t => {
    // Execute both real scripts against a detached table clone. In particular,
    // Firefox serializes the script inside a JS string and must escape tabs and newlines.
    const execute = code => {
      const row = { cells: [{ textContent: '  Test  score ' }, { textContent: ' 63.2% ' }] };
      const clone = {
        querySelectorAll: selector => selector === 'tr' ? [row] : [],
        get textContent() { return 'x'.repeat(9000) + row.textContent; },
      };
      const document = { querySelector: () => ({ cloneNode: () => clone }), querySelectorAll: () => [] };
      return runInNewContext(code, { document, location: { href: url } });
    };
    const tabs = {
      create: async () => ({ id: 7, status: 'complete', url }),
      get: async () => ({ id: 7, url }), remove: async () => {},
      executeScript: async (_, { code }) => [execute(code)],
    };
    const api = build === 'firefox' ? 'browser' : 'chrome';
    const old = globalThis[api];
    t.after(() => { if (old === undefined) delete globalThis[api]; else globalThis[api] = old; });
    globalThis[api] = { tabs, scripting: { executeScript: async ({ func }) => [{ result: execute('(' + func + ')()') }] } };
    const nativeTimer = globalThis.setTimeout;
    t.mock.method(globalThis, 'setTimeout', (fn, ms, ...args) => nativeTimer(fn, ms === 800 ? 0 : ms, ...args));
    const result = await researchUrl(url, { offset: 9000 });
    assert.ok(result.success, result.error);
    assert.equal(result.text, '\nTest score\t63.2%');
    const match = await researchUrl(url, { find: 'test score' });
    assert.ok(match.success, match.error);
    assert.equal(match.matches[0].offset, 9001);
  });
}
