// Installed extensions, real content monitors, captures and input. Both model
// endpoints and both page origins are loopback fixtures. The draft has no
// submit control or external destination.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, realpath, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { test } from 'node:test';
import { chromium } from 'playwright';
import { BidiSession } from '../src/firefox-companion/session.mjs';
import { firefoxBinary } from './firefox-binary.mjs';
import { fixtureFixedChoiceReply } from './semantic-decision-stub.mjs';

const draft = 'Local composer draft 123. '.repeat(5).trim();
const successSummary = 'Entered the requested local draft.';
const replacedSummary = 'Stopped after the editor changed.';
const sourceHtml = '<!doctype html><title>Start</title><h1>Start</h1><button>Directory</button>';
const composeHtml = `<!doctype html><meta charset="utf-8"><title>Drafts</title>
<style>
  body { margin: 0; font: 20px sans-serif }
  button { margin: 20px; padding: 10px }
  #feed { position: fixed; inset: 0 0 0 38%; display: grid; grid-template-columns: repeat(6, 1fr); pointer-events: none }
  section { padding: 20px; width: 30vw; background: white }
  [contenteditable] { border: 2px solid black; min-height: 60px }
</style>
<main><h1>My drafts</h1><button id="open">Open composer</button></main>
<aside id="feed" aria-label="Recent activity"></aside>
<script>(${installComposer.toString()})()</script>`;

function installComposer() {
  const events = { ticks: 0, opens: 0, editorClicks: 0, inputs: [], historyTicks: 0 };
  const feed = document.querySelector('#feed');
  const cells = Array.from({ length: 24 }, () => feed.appendChild(document.createElement('article')));
  setInterval(() => {
    const tick = ++events.ticks;
    cells.forEach((cell, index) => {
      cell.style.background = `hsl(${(tick * 73 + index * 29) % 360} 80% 68%)`;
      cell.textContent = 'Update ' + (tick + index);
    });
  }, 60);
  function updateHistory() {
    history.replaceState({ boot: true }, '', location.href);
    events.historyTicks++;
  }
  updateHistory();
  setTimeout(updateHistory, 160);
  let editor, replacement;
  const open = document.querySelector('#open');
  open.onclick = () => {
    events.opens++;
    open.hidden = true;
    const dialog = document.createElement('section');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-label', 'Compose draft');
    dialog.innerHTML =
      '<h2>Draft</h2><div id="draft" contenteditable="true" role="textbox" aria-label="Draft body"></div>';
    document.querySelector('main').append(dialog);
    editor = dialog.querySelector('#draft');
    editor.focus();
  };
  document.addEventListener(
    'click',
    (event) => {
      if (event.target.closest('[contenteditable]')) events.editorClicks++;
    },
    true,
  );
  document.addEventListener(
    'input',
    (event) => {
      if (event.target.isContentEditable) events.inputs.push({ id: event.target.id, value: event.target.textContent });
    },
    true,
  );
  window.replaceEditor = () => {
    replacement = editor.cloneNode(false);
    editor.replaceWith(replacement);
    replacement.focus();
  };
  window.snapshot = () => ({
    ...events,
    original: editor?.textContent || '',
    other: replacement?.textContent || '',
    feedFraction: feed.getBoundingClientRect().width / innerWidth,
  });
}

function questionAnswers(questions, overrides = {}) {
  return Object.fromEntries(
    Object.entries(questions).map(([key, q]) => {
      if (q.type === 'noul') return [key, { type: 'noul', noul: 0 }];
      const keys = Object.keys(q.criteria);
      if (q.type === 'score')
        return [
          key,
          {
            type: 'score',
            score: 0,
            confidence: 1,
            legend: { ...q.criteria },
            probabilities: Object.fromEntries(keys.map((k, i) => [k, i === 0 ? 1 : 0])),
          },
        ];
      const choice = overrides[key] ?? (keys.includes('other') ? 'other' : keys.includes('view') ? 'view' : keys[0]);
      assert.ok(keys.includes(choice), 'Unexpected answer ' + key + ' ' + choice);
      return [
        key,
        {
          type: 'choice',
          choice,
          confidence: 1,
          probabilities: Object.fromEntries(keys.map((k) => [k, Number(k === choice)])),
        },
      ];
    }),
  );
}

async function until(check, label, ms = 25000) {
  const deadline = Date.now() + ms;
  do {
    const value = await check();
    if (value) return value;
    await delay(100);
  } while (Date.now() < deadline);
  throw new Error('Timed out waiting for ' + label);
}

async function chromeDriver(t) {
  // The bundled Chromium is available in CI. Set
  // WEBBRAIN_TEST_CHROME_CHANNEL=chrome to run the same MV3 test in Google Chrome.
  const channel = process.env.WEBBRAIN_TEST_CHROME_CHANNEL || 'chromium';
  const context = await chromium.launchPersistentContext('', {
    channel,
    headless: true,
    viewport: { width: 1080, height: 800 },
    ignoreDefaultArgs: ['--disable-extensions'],
    args: ['--enable-unsafe-extension-debugging', '--proxy-server=http://127.0.0.1:9'],
  });
  t.after(() => context.close());
  const session = await context.browser().newBrowserCDPSession();
  const { id } = await session.send('Extensions.loadUnpacked', { path: resolve('src/chrome') });
  await until(() => context.serviceWorkers().find((w) => new URL(w.url()).host === id), 'installed MV3 worker');
  const harness = await context.newPage();
  await harness.goto('chrome-extension://' + id + '/src/ui/settings.html');
  return {
    extension: (code) => harness.evaluate(code),
    async open(url) {
      const page = await context.newPage();
      await page.goto(url);
      await page.bringToFront();
      return {
        evaluate: (code) => page.evaluate(code),
        resize: () => page.setViewportSize({ width: 1070, height: 790 }),
      };
    },
  };
}

async function firefoxDriver(t) {
  const base = await realpath(tmpdir()),
    prefix = 'webbrain-compose-e2e-',
    profile = await mkdtemp(join(base, prefix));
  const { binary } = await firefoxBinary();
  await writeFile(
    join(profile, 'user.js'),
    [
      'user_pref("network.proxy.type",1);',
      'user_pref("network.proxy.http","127.0.0.1");',
      'user_pref("network.proxy.http_port",9);',
      'user_pref("network.proxy.ssl","127.0.0.1");',
      'user_pref("network.proxy.ssl_port",9);',
      'user_pref("network.proxy.no_proxies_on","localhost, 127.0.0.1");',
    ].join('\n'),
  );
  const child = spawn(
    binary,
    ['--headless', '--remote-allow-system-access', '--no-remote', '--profile', profile, '--remote-debugging-port', '0'],
    { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true },
  );
  const session = new BidiSession();
  const closed = new Promise((resolve) => child.once('close', resolve));
  let startupError;
  child.once('error', (error) => {
    startupError = error;
  });
  t.after(async () => {
    await session.send('browser.close', {}).catch(() => {});
    await session.close().catch(() => {});
    if (child.pid && child.exitCode === null && child.signalCode === null) {
      await Promise.race([closed, delay(2000)]);
      if (child.exitCode === null && child.signalCode === null) child.kill();
    }
    await closed;
    const owned = await realpath(profile);
    assert.equal(dirname(owned).toLowerCase(), base.toLowerCase());
    assert.ok(basename(owned).startsWith(prefix));
    await rm(owned, { recursive: true, force: true, maxRetries: 10, retryDelay: 150 });
  });
  let output = '';
  child.stdout.on('data', (d) => (output += d));
  child.stderr.on('data', (d) => (output += d));
  const port = await until(() => {
    if (startupError) throw startupError;
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error(`Firefox exited before starting BiDi (${child.signalCode || child.exitCode})`);
    }
    return /WebDriver BiDi listening on ws:\/\/127\.0\.0\.1:(\d+)/.exec(output)?.[1];
  }, 'Firefox BiDi');
  await session.connect(Number(port));
  await session.send('webExtension.install', { extensionData: { type: 'path', path: resolve('src/firefox') } });
  const contexts = async () => (await session.send('browsingContext.getTree', {})).contexts;
  const ext = await until(
    async () => (await contexts()).find((c) => c.url.startsWith('moz-extension://')),
    'extension onboarding page',
  );
  const evaluate = async (context, expression) => {
    const r = await session.send('script.evaluate', {
      target: { context },
      expression: '(async()=>JSON.stringify(await (' + expression + ')))()',
      awaitPromise: true,
    });
    if (r.type === 'exception') throw new Error(r.exceptionDetails.text);
    return r.result.value === undefined ? undefined : JSON.parse(r.result.value);
  };
  const extension = (code) => evaluate(ext.context, '(async chrome=>(' + code + '))(browser)');
  return {
    extension,
    async open(url) {
      await extension('browser.tabs.create({active:true,url:' + JSON.stringify(url) + '})');
      const page = await until(async () => (await contexts()).find((c) => c.url === url), 'fixture tab');
      return {
        evaluate: (code) => evaluate(page.context, code),
        resize: () =>
          session.send('browsingContext.setViewport', {
            context: page.context,
            viewport: { width: 1070, height: 790 },
          }),
      };
    },
  };
}

const textOf = (message) =>
  typeof message.content === 'string'
    ? message.content
    : (message.content || [])
        .filter((p) => p.type === 'text')
        .map((p) => p.text)
        .join('\n');
const focusCue = 'A text editor is already focused';
const invoke = (fn, ...args) => '(' + fn.toString() + ')(' + args.map((arg) => JSON.stringify(arg)).join(',') + ')';

async function startFixture(t) {
  let current;
  const server = createServer(async (req, res) => {
    const send = (type, body, status = 200) => {
      res.writeHead(status, { 'Content-Type': type });
      res.end(body);
    };
    if (req.method !== 'POST') {
      if (req.url.endsWith('/start')) return send('text/html', sourceHtml);
      if (req.url.endsWith('/feed')) return send('text/html', composeHtml);
      return send('text/plain', '', 404);
    }
    try {
      let raw = '';
      for await (const chunk of req) raw += chunk;
      const input = JSON.parse(raw);
      const run = current;
      if (req.url.endsWith('/decisions') || req.url.endsWith('/systemone')) {
        const q = input.questions;
        let choices = {};
        if (q.screen_state) {
          const state = input.state[0],
            destination = String(state.screen).includes('/feed');
          const target = String(state.candidates).match(/\[(\d+)\][^\n]*"Open composer"/);
          assert.ok(
            input.assets?.screen_img || input.state.some((s) => s?.type === 'image_url'),
            'Jev saw screenshot pixels',
          );
          assert.equal(req.url, run.changed ? '/v1/systemone' : '/v1/decisions');
          run.jev.push({ destination, target: target?.[1] || null });
          choices = {
            screen_state: 'ready',
            action: destination && target ? 'click_candidate' : 'escalate_llm',
            candidate_id: destination && target ? target[1] : 'none',
          };
        }
        return send(
          'application/json',
          JSON.stringify({
            model: input.model,
            usage: { input_tokens: 50, output_tokens: 8 },
            answers: questionAnswers(q, choices),
          }),
        );
      }
      assert.ok(req.url.endsWith('/chat/completions'), req.url);
      const messages = input.messages,
        fixed = fixtureFixedChoiceReply(messages);
      let content = fixed || '{"outcome":"uncertain","reason":"Local draft fixture."}',
        call = null;
      if (textOf(messages[0]).includes('intent and compact planning subsystem')) {
        content = JSON.stringify({
          request_kind: 'execute',
          scope_relation: 'new',
          requires_state_change: true,
          requires_submission: false,
          messaging: null,
          deliverables: ['Local draft'],
          allows_planner_shaped_result: false,
          allows_app_state_tool_evidence: false,
          completion_requirements: { download: false },
          read_scope: 'visible_page',
          summary: 'Enter local draft.',
          steps: [{ id: '1', action: 'Navigate, open the editor, and type the draft.' }],
          memory: { use_progress_ledger: false, progress_action: null },
          scheduling: null,
          risks: [],
        });
      }
      if (!fixed && input.tools?.length) {
        const page = await run.page.evaluate('location.pathname');
        if (page.endsWith('/start')) {
          if (!run.resized) {
            run.resized = true;
            await run.page.resize();
            await delay(250);
          }
          call = { name: 'navigate', args: { url: run.dest } };
        } else {
          const snap = await run.page.evaluate('window.snapshot()');
          const observation = messages
            .filter((m) => m.role === 'user')
            .map(textOf)
            .findLast((s) => s.includes(focusCue));
          if (!snap.opens) {
            // A slow initial paint is allowed. Give Jev a fresh decision after
            // a real bounded wait, without letting the main model click for it.
            call = run.calls.includes('wait')
              ? { name: 'done', args: { outcome: 'partial', summary: 'The composer did not open.' } }
              : { name: 'wait', args: { seconds: 1 } };
          } else if (!run.typeIssued) {
            assert.ok(observation?.includes('type_text'), 'Main provider did not receive focused-editor confirmation');
            run.typeIssued = true;
            if (run.changed) await run.page.evaluate('window.replaceEditor()');
            await delay(440);
            const later = await run.page.evaluate('window.snapshot()');
            run.churn = later.ticks - snap.ticks;
            call = { name: 'type_text', args: { text: draft } };
          } else {
            const receipt = messages.findLast((m) => m.role === 'tool' && m.tool_call_id === 'fixture-' + run.calls.length);
            run.typingResult = receipt && textOf(receipt);
            call = {
              name: 'done',
              args: {
                outcome: run.changed ? 'partial' : 'success',
                summary: run.changed ? replacedSummary : successSummary,
              },
            };
          }
        }
        run.calls.push(call.name);
      }
      const message = call
        ? {
            role: 'assistant',
            content: '',
            tool_calls: [
              {
                id: 'fixture-' + run.calls.length,
                type: 'function',
                function: { name: call.name, arguments: JSON.stringify(call.args) },
              },
            ],
          }
        : { role: 'assistant', content };
      send(
        'application/json',
        JSON.stringify({
          choices: [{ message, finish_reason: call ? 'tool_calls' : 'stop' }],
          usage: { prompt_tokens: 80, completion_tokens: 15 },
        }),
      );
    } catch (error) {
      if (current) current.error ??= error;
      send('application/json', JSON.stringify({ error: { message: error.message } }), 400);
    }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  t.after(() => {
    server.closeAllConnections();
    return new Promise((r) => server.close(r));
  });
  const port = server.address().port;
  return {
    start(run) {
      current = run;
    },
    base: 'http://127.0.0.1:' + port,
    destination: 'http://localhost:' + port,
  };
}

for (const [name, driver] of [
  ['Chrome', chromeDriver],
  ['Firefox', firefoxDriver],
]) {
  test(
    name + ' installed extension re-arms vision decisions after navigation and types into the observed editor',
    { timeout: 180000 },
    async (t) => {
      const fixture = await startFixture(t),
        browser = await driver(t);
      const ext = (fn, ...args) => browser.extension(invoke(fn, ...args));
      const msg = (action, data = {}) =>
        ext((message) => chrome.runtime.sendMessage(message), { target: 'background', action, ...data });
      await ext((settings) => chrome.storage.local.set(settings), {
        helpImproveWebBrain: false,
        planBeforeActMode: 'off',
        planBeforeAct: false,
        planReviewMode: 'never',
        agentAllowLocalNetwork: true,
        screenshotFallback: false,
        tracingEnabled: true,
        maxAgentSteps: 8,
        openaiAskStreamingEnabled: false,
        askBeforeConsequentialActions: false,
        leanMode: 'on',
        decisionMode: 'auto',
        v50DecisionBackbone: true,
      });
      for (const changed of [false, true]) {
        // Exercise both the managed composer switch and a user-configured
        // decision endpoint with a separate chat provider and no composer flag.
        const providerId = changed ? 'openrouter' : 'webbrain_cloud';
        if (changed) {
          await ext(async base => {
            await chrome.storage.local.remove('v50DecisionBackbone');
            await chrome.storage.local.set({ decisionMode: 'on', systemOneFastBrowser: true, decisionProvider: 'local',
              decisionModel: 'jev-1.14.0', decisionBaseUrl: base + '/v1', decisionVisionMode: 'on' });
          }, fixture.base);
        }
        assert.equal((await msg('update_provider', {
          providerId,
          config: { apiKey: 'owned-fixture', baseUrl: fixture.base + '/v1', supportsAskStreaming: false,
            supportsVision: true, enabled: true, ...(changed ? { model: 'openai/gpt-4o', contextWindow: 128000 } : {}) },
        })).ok, true);
        assert.equal((await msg('set_active_provider', { providerId })).ok, true);
        const prefix = changed ? '/replaced' : '/stable',
          start = fixture.base + prefix + '/start',
          dest = fixture.destination + prefix + '/feed';
        const page = await browser.open(start);
        const run = { changed, page, dest, jev: [], calls: [], churn: 0 };
        fixture.start(run);
        const tabId = await ext(async (url) => (await chrome.tabs.query({})).find((tab) => tab.url === url).id, start);
        await ext((tab) => {
          window.testCommits = [];
          chrome.webNavigation.onCommitted.addListener((details) => {
            if (details.tabId === tab && details.frameId === 0) window.testCommits.push(details.url);
          });
        }, tabId);
        const request = {
          target: 'background',
          action: 'chat',
          tabId,
          mode: 'act',
          requestId: 'draft' + prefix,
          locale: 'en',
          text: 'Go to ' + dest + ', open the composer, and type "' + draft + '" as a draft. Leave it unsent.',
        };
        const priorRunIds = await ext(async () => {
          const recorder = await import(chrome.runtime.getURL('src/trace/recorder.js'));
          return (await recorder.listRuns()).map(run => run.runId);
        });
        await ext((message) => {
          window.testReply = null;
          chrome.runtime.sendMessage(message).then(
            (result) => (window.testReply = result),
            (error) => (window.testReply = { error: String(error) }),
          );
        }, request);
        const result = await until(
          async () => {
            if (run.error) throw run.error;
            return ext(() => window.testReply);
          },
          'agent reply for ' + prefix,
          65000,
        );
        const snapshot = await page.evaluate('window.snapshot()');
        assert.ok(
          run.jev.some((v) => !v.destination),
          'source visual decision',
        );
        assert.ok(
          run.jev.some((v) => v.destination && v.target),
          'fresh destination Jev chose Open composer',
        );
        assert.ok((await ext(() => window.testCommits)).includes(dest), 'agent committed cross-origin navigation');
        assert.ok(
          snapshot.historyTicks > 0 && snapshot.feedFraction > 0.5 && run.churn >= 3,
          'independent feed churned during model inference',
        );
        assert.equal(snapshot.opens, 1);
        assert.equal(snapshot.editorClicks, 0);
        assert.equal(run.calls.filter((n) => n === 'type_text').length, 1);
        assert.equal(snapshot.original, changed ? '' : draft);
        assert.equal(snapshot.other, '');
        assert.deepEqual(snapshot.inputs, changed ? [] : [{ id: 'draft', value: draft }]);
        const receipts = result.updates
          .filter((u) => u.type === 'tool_result' && u.data.name === 'type_text')
          .map((u) => u.data.result);
        assert.equal(receipts.length, 1, 'one typing receipt');
        assert.equal(receipts[0].previewNote, undefined, 'the original browser receipt stays unchanged');
        if (changed) {
          assert.doesNotMatch(run.typingResult, /previewNote/);
          assert.equal(receipts[0].success, false);
          assert.equal(receipts[0].noDispatch, true, 'replacement was refused before input');
        } else {
          assert.match(run.typingResult, new RegExp(draft.length + ' characters to the editor.*first 100 characters'));
          assert.equal(receipts[0].success, true);
          assert.equal(receipts[0].verified, true, 'the extension read back the correct field');
        }
        assert.equal(result.content, changed ? replacedSummary : successSummary);
        const gates = await ext(async prior => {
          const recorder = await import(chrome.runtime.getURL('src/trace/recorder.js'));
          const added = (await recorder.listRuns()).filter(run => run.mode === 'act' && !prior.includes(run.runId));
          if (added.length !== 1) throw new Error('Expected one new Act trace in the isolated profile, got ' + added.length);
          return (await recorder.getRunEvents(added[0].runId))
            .filter(event => event.data?.note === 'system_one' && event.data.extra?.phase === 'browser_decision_gate')
            .map(event => event.data.extra);
        }, priorRunIds);
        assert.ok(gates.some(gate => gate.protocol === 'vision' && gate.reason === 'eligible'
          && gate.preference === (changed ? 'settings_on' : 'composer_on')), 'actual chat entry traced its effective preference: ' + JSON.stringify(gates));
      }
    },
  );
}
