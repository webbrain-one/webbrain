// Installed extension + a loopback scripted provider. The GitHub URL is
// fulfilled locally, with no credentials, live PR or remote mutation.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';
import { fixtureFixedChoiceReply } from '../semantic-decision-stub.mjs';

const conflict = process.argv.includes('--conflict');
const baseline = process.argv.slice(2).find(arg => arg !== '--conflict');
const url = 'https://github.com/team/project/pull/7';
const listUrl = 'https://github.com/team/project/pulls';
const startUrl = conflict ? listUrl : url;
const list = '<!doctype html><title>Pull requests</title><main><a style="display:block;width:300px;padding:20px;margin:250px auto" href="/team/project/pull/7">#7 Update</a></main>';
const html = `<!doctype html><title>Update · Pull Request #7</title>
<style>button {padding:16px}body{font:18px sans-serif;margin:0}</style>
<main><header><div data-component="PageHeader"><h1>Update #7</h1>
<div data-component="PageHeader.Description"><span data-component="StateLabel" data-status="pullOpened">Open</span>
<a data-component="BranchName" href="/team/project/tree/main">main</a>
<a data-component="BranchName" href="/team/project/tree/topic">topic</a></div></div></header>
<div class="markdown-body" style="height:2850px">Discussion</div>
<section class="js-merge-box"><h3>All checks have passed</h3><h3>No conflicts with base branch</h3>
<button>Merge pull request</button></section><div style="height:1024px"></div></main>
<script>
window.presses = [];
const button = document.querySelector('button');
button.onclick = event => {
  if (!event.isTrusted) return;
  presses.push(button.textContent);
  if (presses.length === 1) button.textContent = 'Confirm merge';
  else button.parentNode.innerHTML = '<h3>Pull request successfully merged and closed</h3><code>topic</code><button>Delete branch</button>';
};
</script>`;

const blocked = html.replace('Discussion', 'Old review: approved and conflict-free')
  .replace('No conflicts with base branch', 'This branch has conflicts that must be resolved')
  .replace('<button>', '<button disabled>');
const actions = [];
let prGuidance = false, liveBlocker = false, requestTextChars = 0;
let page, context, receipt = false, hints = 0;
const profile = await fs.mkdtemp(path.join(os.tmpdir(), 'wb-pr-mv3-'));
const server = http.createServer(async (req, res) => {
  if (req.url !== '/v1/chat/completions') { res.writeHead(404); res.end(); return; }
  try {
    let body = '';
    for await (const chunk of req) body += chunk;
    const { messages, tools } = JSON.parse(body);
    const fixed = fixtureFixedChoiceReply(messages);
    let message = { role: 'assistant', content: fixed || '{"outcome":"uncertain"}' };
    if (tools?.length && !fixed) {
      const texts = messages.flatMap(m => typeof m.content === 'string' ? [m.content]
        : Array.isArray(m.content) ? m.content.map(b => b.text || '') : []);
      const widget = texts.findLast(s => s.includes('[Current GitHub PR widget]')) || '';
      requestTextChars += texts.join('').length;
      prGuidance ||= texts.some(s => s.includes('current merge panel'));
      liveBlocker ||= widget.includes('"mergeability":"conflicts"') && widget.includes('"disabled":true');
      const scroll = /"scroll":\{"direction":"down","amount":(\d+)\}/.exec(widget);
      if (scroll) hints++;
      receipt ||= texts.some(s => s.includes('observedEffect'));
      const target = await page.evaluate(() => {
        const button = document.querySelector('main button') || document.querySelector('main a');
        const box = button.getBoundingClientRect();
        const x = box.x + box.width / 2, y = box.y + box.height / 2;
        return { done: window.presses?.length === 2, visible: document.elementFromPoint(x, y) === button, x, y };
      });
      // Use a five-step wheel action if the provider did not get a hint.
      // The scripted model can identify the button only once on screen.
      // The script accepts a live widget immediately, never a review comment.
      const [name, args] = conflict && liveBlocker ? ['done', { summary: 'PR #7 has conflicts. Merge is disabled.', outcome: 'partial' }]
        : target.done ? ['done', { summary: 'PR #7 was merged.', outcome: 'success' }]
        : target.visible ? ['click_at', { x: Math.round(target.x), y: Math.round(target.y) }]
          : ['scroll_at', { direction: 'down', amount: Number(scroll?.[1] || 5) }];
      actions.push(name);
      message = { role: 'assistant', content: '', tool_calls: [{ id: 'step-' + actions.length, type: 'function',
        function: { name, arguments: JSON.stringify(args) } }] };
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ id: 'fixture', choices: [{ message, finish_reason: message.tool_calls ? 'tool_calls' : 'stop' }],
      usage: { prompt_tokens: 100, completion_tokens: 20 } }));
  } catch (error) { console.error(error.message); res.writeHead(500); res.end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const extension = path.resolve(baseline || 'src/chrome');
try {
  context = await chromium.launchPersistentContext(profile, {
    headless: true, channel: 'chromium', viewport: null,
    args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`,
      '--force-device-scale-factor=1', '--window-size=1200,850', '--host-resolver-rules=MAP github.com ~NOTFOUND'],
  });
  await context.route('https://github.com/**', r => {
    const body = r.request().url() === listUrl ? list : r.request().url() === url ? (conflict ? blocked : html) : null;
    return body ? r.fulfill({ contentType: 'text/html', body }) : r.abort();
  });
  const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
  const panel = await context.newPage();
  await panel.goto(`chrome-extension://${new URL(worker.url()).host}/src/ui/settings.html`);
  const send = (action, data) => panel.evaluate(({ action, data }) =>
    chrome.runtime.sendMessage({ target: 'background', action, ...data }), { action, data });
  await panel.evaluate(() => chrome.storage.local.set({ helpImproveWebBrain: false, planBeforeActMode: 'off',
    planBeforeAct: false, planReviewMode: 'never', maxAgentSteps: 15, agentAllowLocalNetwork: true, systemOneEnabled: false,
    askBeforeConsequentialActions: false, useSiteAdapters: true, openaiAskStreamingEnabled: false, leanMode: 'on' }));
  assert.ok((await send('update_provider', { providerId: 'openrouter', config: { apiKey: 'fixture',
    baseUrl: `http://127.0.0.1:${server.address().port}/v1`, model: 'anthropic/claude-sonnet-4.5',
    enabled: true, supportsAskStreaming: false, supportsVision: true, contextWindow: 200000 } })).ok);
  assert.ok((await send('set_active_provider', { providerId: 'openrouter' })).ok);
  page = await context.newPage();
  await page.goto(startUrl);
  const tabId = await panel.evaluate(async url => (await chrome.tabs.query({})).find(tab => tab.url === url)?.id, startUrl);
  const started = performance.now();
  const result = await send('chat', { tabId, text: 'Please merge this PR.', mode: 'act', requestId: 'pr-mv3', locale: 'en' });
  const elapsedMs = Math.round(performance.now() - started);
  const presses = await page.evaluate(() => window.presses);
  console.log(JSON.stringify({ elapsedMs, actions, presses, hints, receipt, requestTextChars, prGuidance, liveBlocker, content: result.content }));
  if (conflict) {
    assert.deepEqual(presses, []);
    assert.equal(liveBlocker, true);
    assert.deepEqual(actions, ['click_at', 'done']);
    assert.match(result.content, /PR #7 has conflicts/);
    if (!baseline) assert.equal(prGuidance, true);
  } else {
    assert.deepEqual(presses, ['Merge pull request', 'Confirm merge']);
    assert.equal(actions.at(-1), 'done');
    assert.match(result.content, /PR #7 was merged/);
    if (!baseline) {
      assert.equal(hints, 1);
      assert.deepEqual(actions, ['scroll_at', 'click_at', 'click_at', 'done']);
      assert.equal(receipt, true);
    }
  }
} finally {
  await context?.close();
  await new Promise(resolve => server.close(resolve));
  if (path.dirname(profile) !== path.resolve(os.tmpdir()) || !path.basename(profile).startsWith('wb-pr-mv3-')) throw Error('Unexpected profile');
  await fs.rm(profile, { recursive: true, force: true });
}
