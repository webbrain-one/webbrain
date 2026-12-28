import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = path => readFile(new URL(path, import.meta.url), 'utf8');

test('each homepage links to a maintained MCP comparison and localized tool reference', async () => {
  const languages = JSON.parse(await read('./languages.json'));
  const visited = new Set();
  const server = await read('../../integrations/mcp-server/src/index.ts');
  const tools = [...server.matchAll(/server\.registerTool\(\s*"(webbrain_\w+)"/g)].map(match => match[1]);
  assert.ok(tools.includes('webbrain_capabilities'));

  for (const { code } of languages) {
    const home = await read(code === 'en' ? '../index.html' : `../${code}/index.html`);
    const guide = home.match(/href="(\/docs\/(?:[a-z]+\/)?mcp\/)#compare"/)?.[1];
    assert.ok(guide, code);
    if (visited.has(guide)) continue;
    visited.add(guide);
    const html = await read('..' + guide + 'index.html');
    assert.match(html, /id="compare"/);
    assert.match(html, /id="research"/);
    assert.match(html, /https:\/\/webbrain\.cloud\/docs#mcp/);
    const reference = html.split('id="tools"')[1].split('</section>')[0];
    for (const name of tools) assert.ok(reference.includes(name), guide + name);
    const examples = Object.fromEntries([...html.matchAll(/data-mcp="(\w+)"><code>([^<]+)<\/code>/g)]
      .map(([, name, json]) => [name, JSON.parse(json)]));
    assert.deepEqual(examples.webbrain_capabilities, {});
    assert.equal(examples.webbrain_read.include_comments, true);
    assert.deepEqual(examples.webbrain_search.platforms, ['zhihu', 'bilibili']);
  }
  assert.ok(visited.has('/docs/tr/mcp/'));
  assert.ok(visited.has('/docs/zh/mcp/'));
});

test('agent guides distinguish local tools from research through Cloud OAuth', async () => {
  const local = await read('../llms.txt');
  const hosted = await read('../cloud-mcp/llms.txt');
  for (const name of ['webbrain_read', 'webbrain_search', 'webbrain_capabilities']) {
    assert.ok(local.includes(name));
  }
  for (const name of ['webbrain_capabilities', 'read_url', 'search_sites', 'market_scan', 'compare_research']) {
    assert.ok(hosted.includes(name));
  }
  assert.match(hosted, /webbrain\.research/);
});
