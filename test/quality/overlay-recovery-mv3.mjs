import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';

// Exercise the installed extension, closed shadow root and real keyboard and
// pointer events. Only the page and Companion-compatible provider are local.
const requests = [];
let changing = false;
let replacements = 0;
let response = 'First reply';
const server = http.createServer(async (req, res) => {
  if (req.url === '/fixture') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    return res.end('<title>Overlay test</title><main><h1>Project notes</h1><p>Local test page</p></main>');
  }
  if (req.url.startsWith('/status/')) {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    return res.end('<h1>Current frame status ' + Number(req.url.split('/').at(-1)) + '</h1>');
  }
  if (req.url !== '/v1/chat/completions') return res.writeHead(404).end();
  let body = '';
  for await (const part of req) body += part;
  const { messages, tools } = JSON.parse(body);
  const main = !!tools?.length;
  if (main) requests.push(messages);
  res.setHeader('Content-Type', 'application/json');
  if (main && response === 'quota') {
    res.writeHead(429);
    return res.end(JSON.stringify({ error: { code: 'model_cooldown', reset_seconds: 9840,
      last_upstream_error: 'Individual quota reached. Resets in 2h43m52s.' } }));
  }
  if (main && response === 'billing') {
    return res.writeHead(402).end(JSON.stringify({ error: { message: 'Payment required' } }));
  }
  const system = String(messages[0]?.content || '');
  const scope = system.startsWith('You classify whether one proposed terminal WebBrain Ask answer');
  const handoff = system.startsWith('You classify whether a WebBrain Ask-mode answer');
  if (changing && main) {
    // Replace a real child document during each inference. The agent must
    // reject these stale answers, then recover from the newest document.
    await page.evaluate(epoch => new Promise(resolve => {
      const next = document.createElement('iframe');
      next.onload = () => resolve();
      next.src = '/status/' + epoch;
      document.querySelector('iframe').replaceWith(next);
    }), ++replacements);
    await until(() => harness.evaluate(() => window.frameUpdates), n => n >= replacements, 'Frame feedback');
  }
  const content = main ? response : scope ? '{"pageIndependent":false}'
    : handoff ? '{"mode_handoff":"none"}' : '{"memories":[]}';
  res.end(JSON.stringify({ choices: [{ message: { role: 'assistant', content }, finish_reason: 'stop' }] }));
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = 'http://127.0.0.1:' + server.address().port;
const extension = path.resolve('src/chrome');
let context, page, harness, tabId;
const errors = [];
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(read, matches, description) {
  const deadline = Date.now() + 20000;
  let value;
  do {
    value = await read();
    if (matches(value)) return value;
    await wait(75);
  } while (Date.now() < deadline);
  assert.fail(description + ' ' + JSON.stringify(value));
}

try {
  context = await chromium.launchPersistentContext('', {
    channel: 'chromium', headless: true, viewport: { width: 1200, height: 800 },
    args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`,
      '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'],
  });
  const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
  harness = await context.newPage();
  await harness.goto('chrome-extension://' + new URL(worker.url()).host + '/src/ui/settings.html');
  const send = (action, params) => harness.evaluate(({ action, params }) =>
    chrome.runtime.sendMessage({ target: 'background', action, ...params }), { action, params });
  await harness.evaluate(() => {
    window.runs = [];
    window.frameUpdates = 0;
    chrome.runtime.onMessage.addListener(msg => {
      if (msg.action === 'page_feedback' && msg.feedback?.kind === 'dom'
          && msg.feedback.source === 'page') window.frameUpdates++;
      if (['WB_OVERLAY_RUN', 'WB_OVERLAY_RECOVER'].includes(msg.type)) runs.push(msg);
    });
    return chrome.storage.local.set({ onboardingComplete: true, pinCoachmarkPending: false,
      helpImproveWebBrain: false, tracingEnabled: false, autoScreenshot: false, visionMode: 'off',
      systemOneEnabled: false, agentAllowLocalNetwork: true, openaiAskStreamingEnabled: false });
  });
  const providerId = 'webbrain_companion';
  assert.equal((await send('update_provider', { providerId, config: {
    baseUrl: origin + '/v1', model: 'gpt-4.1', enabled: true, supportsAskStreaming: false,
  } })).ok, true);
  assert.equal((await send('set_active_provider', { providerId })).ok, true);
  page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(origin + '/fixture');
  await page.bringToFront();
  tabId = await worker.evaluate(async url => (await chrome.tabs.query({})).find(t => t.url === url).id, page.url());
  const toggle = () => worker.evaluate(tabId => chrome.tabs.sendMessage(tabId, { type: 'WB_OVERLAY_TOGGLE' }), tabId);
  const read = (selector = '') => harness.evaluate(async ({ tabId, selector }) => {
    const [{ result }] = await chrome.scripting.executeScript({ target: { tabId }, args: [selector], func: selector => {
      const host = document.getElementById('webbrain-overlay-host');
      const root = host && chrome.dom.openOrClosedShadowRoot(host);
      if (!root) return {};
      const el = selector && root.querySelector(selector);
      const rect = el && el.getBoundingClientRect();
      const x = rect && rect.x + rect.width / 2, y = rect && rect.y + rect.height / 2;
      return {
        stage: root.querySelector('.wb-root')?.dataset.stage,
        text: root.querySelector('.wb-overlay-body')?.innerText,
        turns: root.querySelectorAll('.wb-turn-block').length,
        choices: root.querySelectorAll('[data-recovery-choice]').length,
        busy: !!root.querySelector('.wb-turn-inline-status'),
        point: el && !el.disabled && el.contains(root.elementFromPoint(x, y)) ? { x, y } : null,
      };
    } });
    return result;
  }, { tabId, selector });
  const click = async selector => {
    const { point } = await until(() => read(selector), v => v.point, 'Not clickable: ' + selector);
    await page.mouse.click(point.x, point.y);
  };
  const ask = async text => {
    await page.keyboard.insertText('/ask ' + text);
    await page.keyboard.press('Enter');
  };
  const answer = text => until(read, v => v.stage === 'overlay' && !v.busy && v.text.includes(text), text);

  assert.equal((await toggle()).stage, 'bar');
  await ask('Say hello in one line.');
  await answer('First reply');
  response = 'quota';
  await ask('What did I just ask?');
  const failed = await answer('Failed while requesting the model response');
  assert.equal(failed.choices, 2);
  assert.equal(failed.turns, 2);
  assert.equal(failed.text.match(/Failed while requesting/g).length, 1);
  assert.match(failed.text, /2h43m52s/);
  await click('.wb-recovery summary');
  assert.doesNotMatch((await read()).text, /2h43m52s/);
  await click('.wb-recovery summary');
  const details = await answer('2h43m52s');
  assert.match(details.text, /provider quota/);
  if (process.env.WEBBRAIN_QUALITY_ARTIFACTS) {
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(process.env.WEBBRAIN_QUALITY_ARTIFACTS, 'overlay-quota.png') });
  }
  response = 'Recovered reply\n  ## Notes\nStill in this thread.';
  await click('[data-recovery-choice="retry"]');
  const recovered = await answer('Still in this thread.');
  assert.equal(recovered.choices, 0);
  assert.equal(recovered.turns, 2);
  assert.match(recovered.text, /First reply/);
  assert.equal((await send('agent_run_state', { tabId })).runUi.kind, 'continue');
  assert.ok(JSON.stringify(requests.at(-1)).includes('What did I just ask?'));

  response = 'Another reply';
  await ask('Continue our discussion.');
  assert.equal((await answer('Another reply')).turns, 3);
  response = 'quota';
  await ask('Ask once more.');
  await until(read, v => v.choices === 2 && !v.busy, 'Give up');
  await click('[data-recovery-choice="give_up"]');
  await until(read, v => !v.choices, 'Give up settles the offer');
  assert.equal((await send('agent_run_state', { tabId })).pendingFailureRecovery, null);
  response = 'billing';
  await ask('One more question.');
  const billing = await answer('available credit');
  assert.equal(billing.choices, 0);
  assert.deepEqual(await harness.evaluate(() => runs.map(msg => msg.choice || 'chat')),
    ['chat', 'chat', 'retry', 'chat', 'chat', 'give_up', 'chat']);

  await page.keyboard.press('Escape');
  assert.equal((await send('clear_conversation', { tabId, clearContextMenuPrompt: true })).ok, true);
  await until(read, v => !v.turns && !v.text, 'Cleared history');
  response = 'A fresh answer';
  assert.equal((await toggle()).stage, 'bar');
  await ask('A fresh question.');
  const fresh = await answer('A fresh answer');
  assert.doesNotMatch(fresh.text, /First reply|Another reply/);
  await page.keyboard.press('Escape');
  assert.equal((await toggle()).stage, 'bar');
  await page.evaluate(() => new Promise(resolve => {
    const child = document.createElement('iframe');
    child.onload = () => resolve();
    child.src = '/status/0';
    document.body.appendChild(child);
  }));
  await harness.evaluate(() => { window.frameUpdates = 0; });
  changing = true;
  response = 'Stale frame status must never appear.';
  await ask('Report the current live status in the embedded child document. Use the current iframe only.');
  const unstable = await answer('WebBrain could not validate the next action after repeated browser updates.');
  assert.match(unstable.text, /Choose Retry to inspect the current page and continue/);
  assert.doesNotMatch(unstable.text, /Stale frame status/);
  assert.equal(unstable.choices, 2);
  assert.equal((await send('agent_run_state', { tabId })).pendingFailureRecovery?.code, 'page_unstable');
  assert.equal(replacements, 5);
  changing = false;
  response = 'Current frame status ' + replacements;
  await click('[data-recovery-choice="retry"]');
  const resumed = await answer(response);
  assert.equal(resumed.choices, 0);
  assert.equal(resumed.turns, unstable.turns);
  assert.equal((await send('agent_run_state', { tabId })).runUi.kind, 'continue');
  await page.keyboard.press('Escape');
  assert.equal((await toggle()).stage, 'bar');
  await page.keyboard.insertText('Draft from the overlay');
  await click('[aria-label="Open full Side Panel"]');
  await until(() => harness.evaluate(() => chrome.extension.getViews()
    .find(view => view.location.pathname.endsWith('/sidepanel.html'))
    ?.document.querySelector('#user-input')?.value), value => value === 'Draft from the overlay', 'Cold panel handoff');
  assert.deepEqual(errors, []);
  console.log('Installed Chromium overlay passed Companion quota, Retry, follow-ups, Give up, billing, clear and iframe churn.');
} finally {
  await context?.close();
  server.closeAllConnections();
  server.close();
}
