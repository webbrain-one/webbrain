import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, firefox } from 'playwright';
import { dictationEngineFor } from '../src/chrome/src/ui/dictation-audio.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const chromeOverlayPath = path.join(root, 'src/chrome/src/content/overlay-ui.js');
const firefoxOverlayPath = path.join(root, 'src/firefox/src/content/overlay-ui.js');
const chromeBgPath = path.join(root, 'src/chrome/src/background.js');
const firefoxBgPath = path.join(root, 'src/firefox/src/background.js');

test('chrome and firefox overlay-ui.js are byte-identical and avoid innerHTML', () => {
  const chromeSrc = readFileSync(chromeOverlayPath, 'utf8');
  const firefoxSrc = readFileSync(firefoxOverlayPath, 'utf8');
  assert.equal(chromeSrc, firefoxSrc);
  assert.equal(/\.innerHTML\s*=/.test(chromeSrc), false, 'overlay-ui.js must not assign innerHTML');
});

test('only the latest failed overlay turn in the originating top frame can resume', async () => {
  for (const browser of ['chrome', 'firefox']) {
    const { createOverlayRuns } = await import(`../src/${browser}/src/overlay-runs.js`);
    const states = new Map(), active = new Set();
    const calls = [], choices = [];
    const offer = { recoveryId: 'live', retryMode: 'resume', message: 'Stopped.' };
    const sender = { tab: { id: 5 }, frameId: 0 };
    let pending = offer;
    const runs = createOverlayRuns({
      tabs: { sendMessage: async () => ({ ok: true }) }, states, active,
      assertIdle: () => assert.equal(active.size, 0),
      agent: {
        _pendingFailureRecoveryForUi: () => pending,
        requestFailureRecovery(...args) {
          choices.push(args);
          pending = null;
          return { ok: true, continue: true };
        },
      },
      launch(action, msg) {
        calls.push({ action, ...msg });
        return new Promise(resolve => queueMicrotask(() => {
          if (action === 'chat') runs.update(5, msg.requestId, 'failure_recovery', offer);
          resolve({ content: action === 'chat' ? 'Stopped.' : 'Recovered.', updates: ['private tool data'] });
        }));
      },
    });
    const first = await runs.run({ type: 'WB_OVERLAY_RUN', requestId: 'first', text: 'Original task', mode: 'ask' }, sender);
    assert.deepEqual(first.recovery, offer);
    assert.equal(first.updates, undefined);
    const retry = {
      type: 'WB_OVERLAY_RECOVER', requestId: 'next', failedRequestId: 'first',
      recoveryId: 'live', choice: 'retry', tabId: 99, text: 'Different task', mode: 'act',
      attachments: [{ name: 'different.txt' }], recommendedAction: { id: 'other' },
    };
    assert.equal((await runs.run(retry, { ...sender, frameId: 1 })).ok, false);
    assert.equal((await runs.run(retry, { ...sender, tab: { id: 99 } })).ok, false);
    assert.equal((await runs.run({ ...retry, recoveryId: 'expired' }, sender)).ok, false);
    assert.equal((await runs.run({ ...retry, failedRequestId: 'old' }, sender)).ok, false);
    assert.equal(choices.length, 0);
    const [resumed, duplicate] = await Promise.all([runs.run(retry, sender), runs.run(retry, sender)]);
    assert.equal(duplicate.ok, false);
    assert.equal(resumed.content, 'Recovered.');
    assert.deepEqual(choices, [[5, 'live', 'retry', 'next']]);
    assert.deepEqual(calls[1], { action: 'continue', tabId: 5, requestId: 'next', mode: 'ask' });
    assert.equal(calls.length, 2);
    assert.equal(states.get(5).turns.length, 1);
    assert.equal(states.get(5).turns[0].question, 'Original task');
    assert.equal(active.size, 0);
  }
});

test('background canUseInPageOverlayUrl filters restricted browser and store URLs', () => {
  for (const bgPath of [chromeBgPath, firefoxBgPath]) {
    const src = readFileSync(bgPath, 'utf8');
    const match = src.match(/function canUseInPageOverlayUrl\(url\)\s*\{[\s\S]*?\n\}/);
    assert.ok(match, `canUseInPageOverlayUrl missing in ${bgPath}`);
    const fn = new Function(`${match[0]}; return canUseInPageOverlayUrl;`)();
    assert.equal(fn('https://example.com/article'), true);
    assert.equal(fn('http://localhost:3000/'), true);
    assert.equal(fn('chrome://extensions/'), false);
    assert.equal(fn('about:debugging'), false);
    assert.equal(fn('chrome-extension://abc/src/ui/sidepanel.html'), false);
    assert.equal(fn('https://chromewebstore.google.com/detail/webbrain'), false);
    assert.equal(fn('https://chrome.google.com/webstore/detail/webbrain'), false);
    assert.equal(fn('https://addons.mozilla.org/en-US/firefox/'), false);
    assert.equal(fn(''), false);
    assert.equal(fn(null), false);
  }
});

test('updates refresh eligible tabs even when one injection fails', async () => {
  for (const file of [chromeBgPath, firefoxBgPath]) {
    const source = readFileSync(file, 'utf8');
    assert.match(source, /if \(details.reason === 'update'\) \{\s+void refreshOpenTabOverlays\(\)/);
    const filter = source.match(/function canUseInPageOverlayUrl\(url\)[\s\S]*?\n}/)[0];
    const refresh = source.match(/async function refreshOpenTabOverlays\(\)[\s\S]*?\n}/)[0];
    const run = new Function('chrome', 'browser', 'injectInPageOverlay',
      `${filter}\n${refresh}\nreturn refreshOpenTabOverlays();`);
    const tabs = Array.from({ length: 7 }, (_, id) => ({ id, url: 'https://example.org' }));
    tabs[1].discarded = true;
    tabs[2].url = 'chrome://settings';
    const api = { tabs: { query: async () => tabs } };
    const visited = [];
    await run(api, api, async id => {
      visited.push(id);
      if (id === 6) throw new Error('Tab closed');
    });
    assert.deepEqual(visited.sort(), [0, 3, 4, 5, 6]);
  }
});

for (const [build, engine] of [['chrome', chromium], ['firefox', firefox]]) {
  const { RESEARCH_COMMANDS, overlayResearchCommands } = await import(`../src/${build}/src/ui/research-catalog.js`);

  test(`${build}: floating bar blur defaults to medium and round-trips in config`, async () => {
    const { createConfigExport, parseConfigImport } = await import(`../src/${build}/src/config-transfer.js`);
    const config = createConfigExport();
    const read = () => parseConfigImport(JSON.stringify(config)).settings.inPageOverlayBlur;
    assert.equal(config.settings.inPageOverlayBlur, 'medium');
    delete config.settings.inPageOverlayBlur;
    assert.equal(read(), 'medium', 'Old profiles get the default');
    for (const level of ['off', 'light', 'medium']) {
      config.settings = createConfigExport({ inPageOverlayBlur: level }).settings;
      assert.equal(read(), level);
    }
    config.settings.inPageOverlayBlur = 'invalid';
    assert.throws(read, /inPageOverlayBlur/);
  });

  test(`${build}: the bottom fade changes live and leaves the floating controls and page usable`, async t => {
    const browser = await engine.launch(engine === chromium && process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : {});
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width: 1200, height: 700 }, reducedMotion: 'reduce' });
    await page.setContent('<button style="position:fixed;bottom:0;left:0" id="pageButton">Page</button>');
    await page.evaluate(build => {
      const attach = Element.prototype.attachShadow;
      Element.prototype.attachShadow = function (options) {
        const root = attach.call(this, options);
        if (this.id === 'webbrain-overlay-host') window.overlayRoot = root;
        return root;
      };
      const prefs = { inPageOverlayBlur: 'light' };
      const get = (keys, cb) => {
        const result = keys.includes('inPageOverlayBlur') ? prefs : {};
        return cb ? cb(result) : Promise.resolve(result);
      };
      window[build === 'chrome' ? 'chrome' : 'browser'] = {
        storage: { local: { get }, onChanged: { addListener(fn) { window.changePrefs = fn; } } },
        runtime: {
          onMessage: { addListener(fn) { window.send = type => fn({ type }, {}, () => {}); } },
          sendMessage: (_, cb) => cb ? cb({}) : Promise.resolve({}),
        },
      };
    }, build);
    await page.addScriptTag({ path: path.join(root, 'src', build, 'src/content/overlay-ui.js') });
    await page.evaluate(() => window.send('WB_OVERLAY_TOGGLE'));
    const change = (newValue, area = 'local') => page.evaluate(({ newValue, area }) => {
      window.changePrefs({ inPageOverlayBlur: { newValue } }, area);
    }, { newValue, area });
    const read = () => page.evaluate(() => {
      const root = window.overlayRoot.querySelector('.wb-root');
      const layers = ['::before', '::after'].map(pseudo => getComputedStyle(root, pseudo));
      const bar = root.querySelector('.wb-bar-prism');
      return {
        level: root.dataset.barBlur,
        filters: layers.filter(layer => layer.content !== 'none').map(layer => layer.backdropFilter),
        fades: layers.every(layer => layer.maskImage.includes('linear-gradient') && layer.width === innerWidth + 'px'),
        bar: [bar.offsetWidth, bar.offsetHeight, getComputedStyle(bar).backgroundImage, getComputedStyle(bar).borderRadius],
        hit: document.elementFromPoint(5, innerHeight - 5).id,
      };
    });
    const light = await read();
    assert.equal(light.level, 'light');
    assert.equal(light.fades, true);
    assert.equal(light.hit, 'pageButton');
    await change('off', 'sync');
    assert.equal((await read()).level, 'light');
    await change('off');
    assert.deepEqual((await read()).filters, []);
    await change(undefined);
    const medium = await read();
    assert.equal(medium.level, 'medium');
    assert.equal(medium.fades, true);
    assert.equal(medium.filters.length, 2);
    assert.equal(light.filters.length, 2);
    assert.notDeepEqual(medium.filters, light.filters);
    assert.deepEqual(medium.bar, light.bar);
    await change('invalid');
    assert.equal((await read()).level, 'medium');
    await page.evaluate(() => window.send('WB_OVERLAY_DISMISS'));
    await page.waitForFunction(() => getComputedStyle(window.overlayRoot.querySelector('.wb-root'), '::after').opacity === '0');
  });

  async function createOverlayPage(t, inPageOverlayEnabled, state = { openOverlay: true, lastAnswer: 'Previous answer' }) {
    const content = path.join(root, 'src', build, 'src/content');
    const browser = await engine.launch(engine === chromium && process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : {});
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width: 800, height: 600 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.clock.install();
    await page.setContent('<body style="background:white"><input id="draft" value="Page draft"></body>');
    await page.focus('#draft');
    await page.evaluate(({ enabled, build, state, researchCommands }) => {
      const attach = Element.prototype.attachShadow;
      Element.prototype.attachShadow = function (options) {
        const root = attach.call(this, options);
        if (this.id === 'webbrain-overlay-host') window.overlayRoot = root;
        return root;
      };
      window.browser = {
        storage: { local: { get: async () => ({ inPageOverlayEnabled: enabled }) } },
        runtime: {
          id: 'test-extension',
          getURL: file => `chrome-extension://test-extension/${file}`,
          ...(build === 'firefox' ? { getBrowserInfo: async () => ({ name: 'Firefox' }) } : {}),
          onMessage: { addListener(fn) { window.onOverlayMessage = fn; } },
          sendMessage: async msg => msg.type === 'WB_OVERLAY_GET_STATE'
            ? { ok: true, ...state, researchCommands } : { ok: true },
        },
      };
    }, { enabled: inPageOverlayEnabled, build, state, researchCommands: overlayResearchCommands() });
    await page.addScriptTag({ path: path.join(content, 'completion-effects.js') });
    await page.addScriptTag({ path: path.join(content, 'overlay-ui.js') });
    const send = (type, data) => page.evaluate(msg => {
      let response;
      window.onOverlayMessage(msg, {}, value => { response = value; });
      return response;
    }, { type, ...data });
    const press = key => page.keyboard.press(key);
    const focused = () => page.evaluate(() => {
      const el = window.overlayRoot.activeElement;
      return el?.getAttribute('aria-label') || el?.textContent || el?.className;
    });
    const click = async selector => {
      // Let Playwright wait for the real CSS transition, independent of page.clock.
      const el = await page.evaluateHandle(s => window.overlayRoot.querySelector(s), selector);
      await el.asElement().click({ timeout: 3000 });
    };
    return { page, send, errors, press, focused, click };
  }

  test(`${build}: a reloaded Float preserves the unsent draft and hands it off once`, async t => {
    const { page, send, errors } = await createOverlayPage(t, true, {});
    await send('WB_OVERLAY_TOGGLE');
    await page.keyboard.type('Still editing');
    await page.evaluate(() => {
      browser.runtime.id = undefined;
      browser.runtime.sendMessage = () => { throw new Error('Extension context invalidated.'); };
      window.__webbrainOverlayUi.clickSidePanelButton();
    });
    assert.match(await page.evaluate(() => window.__webbrainOverlayUi.getDictationText()), /Reopen Float/);
    await page.evaluate(() => {
      const oldRoot = window.overlayRoot;
      window.oldHost = oldRoot.host;
      delete window.__webbrainOverlayUiInjected;
      window.handoffs = [];
      window.browser = {
        ...browser,
        dom: { openOrClosedShadowRoot: host => host === oldRoot.host ? oldRoot : null },
        runtime: {
          ...browser.runtime, id: 'test-extension',
          sendMessage: async msg => {
            if (msg.type === 'WB_OVERLAY_OPEN_SIDEPANEL') window.handoffs.push(msg);
            return { ok: true };
          },
        },
      };
    });
    const script = build === 'chrome' ? chromeOverlayPath : firefoxOverlayPath;
    await page.addScriptTag({ path: script });
    await page.addScriptTag({ path: script });
    assert.equal(await page.evaluate(() => window.oldHost.isConnected), false);
    assert.equal(await page.locator('#webbrain-overlay-host').count(), 1);
    assert.equal(await page.evaluate(() => window.__webbrainOverlayUi.getStage()), 'bar');
    await send('WB_OVERLAY_TOGGLE', { openOnly: true });
    await page.evaluate(() => window.__webbrainOverlayUi.clickSidePanelButton());
    assert.deepEqual(await page.evaluate(() => window.handoffs), [
      { type: 'WB_OVERLAY_OPEN_SIDEPANEL', handoff: false, draftText: 'Still editing' },
    ]);
    assert.deepEqual(errors, []);
  });

  async function openInlineChat(t) {
    const { page, send, errors, press, click } = await createOverlayPage(t, true);
    await send('WB_OVERLAY_DISMISS');
    await send('WB_OVERLAY_CLEARED');
    await page.evaluate(() => {
      window.sent = [];
      window.prefs = {
        model: 'local', models: [{ id: 'local', label: 'Ollama', model: 'Qwen', icon: 'ollama.svg' }, { id: 'alt', label: 'Other', model: 'Example', icon: 'openrouter.svg' }],
        theme: 'system', blur: 'medium', profile: true, vision: true, verbose: false, permissionGate: true,
      };
      window.browser.runtime.sendMessage = async message => {
        window.sent.push(message);
        if (message.type === 'WB_OVERLAY_SETTINGS') {
          if (message.change) window.prefs[message.change.key] = message.change.value;
          return { ok: true, settings: structuredClone(window.prefs) };
        }
        if (message.type === 'WB_OVERLAY_ACTION') {
          if (message.text === '/record --stop') return { ok: true, recording: false, content: 'Stopped.' };
          if (!message.confirmationId) return { ok: false, confirm: 'Please confirm.', confirmationId: 'consent' };
          return message.text.startsWith('/allow-api') ? { ok: true, content: 'Allowed.', allowApi: true }
            : { ok: true, content: 'Recording.', recording: true };
        }
        if (message.type === 'WB_OVERLAY_RUN') return new Promise(resolve => { window.finish = resolve; });
        if (message.type === 'WB_OVERLAY_COMMAND') {
          if (message.text === '/progress') return { ok: true, content: 'Fixture task is on step 3.' };
          if (message.text === '/scratchpad --clear') return message.confirmationId === 'test'
            ? { ok: true, content: 'Scratchpad cleared.' }
            : { ok: false, confirm: 'Clear the scratchpad?', confirmationId: 'test' };
          if (message.schedule) return { ok: true, content: 'Schedule saved.' };
          if (message.text === '/workflow --run restricted') return {
            ok: true, workflowId: 'restricted', workflowHandle: 'opaque', workflowUpdatedAt: 1234,
          };
          if (/^\/(?:import|export|dangerously-skip-permissions|workflow --(?:import|export))/.test(message.text)) {
            return { ok: true, content: 'Reviewed in WebBrain.' };
          }
          if (message.text === '/workflow --run pricing') return {
            ok: true,
            workflow: {
              id: 'pricing', name: 'Price comparison', updatedAt: 1234,
              parameters: [{ id: 'product', label: 'Product', required: true, sensitive: false }],
            },
          };
          return { ok: false, error: 'Fixture scratchpad unavailable.' };
        }
        return { ok: true, matched: true };
      };
    });
    await send('WB_OVERLAY_TOGGLE');
    await page.clock.runFor(32);
    const submit = async text => {
      await page.keyboard.insertText(text);
      await press('Enter');
      await page.clock.runFor(50);
    };
    // The test holds the closed shadow root. Use a real keypress for trusted
    // decisions, without giving the host page access to the controls.
    const focus = selector => page.evaluate(selector => {
      const target = window.overlayRoot.querySelector(selector);
      if (!target?.offsetWidth || target.disabled) throw Error('Missing or inactive control: ' + selector);
      target.focus();
    }, selector);
    const choose = async selector => { await focus(selector); await press('Enter'); };
    const messages = type => page.evaluate(type => window.sent.filter(msg => msg.type === type), type);
    const body = () => page.evaluate(() => window.__webbrainOverlayUi.getOverlayBodyText());
    const stage = () => page.evaluate(() => window.__webbrainOverlayUi.getStage());
    return { page, send, errors, press, click, submit, focus, choose, messages, body, stage };
  }

  for (const modal of ['focus trap', 'native dialog']) {
    test(`${build}: Last answer accepts a follow-up over a page ${modal}`, async t => {
      const { page, send, errors, press, click, submit, messages, stage } = await openInlineChat(t);
      await submit('/act prepare a file');
      await page.evaluate(modal => {
        const dialog = document.createElement('dialog');
        const message = document.createElement('input');
        message.value = 'Commit message';
        dialog.append(message);
        document.body.append(dialog);
        if (modal === 'native dialog') dialog.showModal();
        else {
          dialog.show();
          const containFocus = e => {
            if (dialog.open && !dialog.contains(e.target)) message.focus();
          };
          document.addEventListener('focus', containFocus, true);
          document.addEventListener('focusin', containFocus, true);
        }
        message.focus();
      }, modal);
      await page.evaluate(() => window.finish({ ok: true, content: 'Check the path.' }));
      await page.clock.runFor(32);
      assert.equal(await stage(), 'overlay');
      assert.equal(await page.evaluate(() => window.overlayRoot.activeElement?.placeholder), 'Ask a follow-up or instruct WebBrain…');
      await press('Escape');
      await send('WB_OVERLAY_TOGGLE');
      await page.clock.runFor(32);
      assert.equal(await stage(), 'bar');
      assert.equal(await page.evaluate(() => window.overlayRoot.activeElement?.className), 'wb-bar-input');
      await click('.is-resume');
      assert.equal(await stage(), 'overlay');
      await click('.wb-followup-row input');
      await page.keyboard.type('Check the file name');
      assert.equal(await page.evaluate(() => window.__webbrainOverlayUi.getFollowupInputValue()), 'Check the file name');
      await press('Enter');
      assert.equal((await messages('WB_OVERLAY_RUN'))[1]?.text, 'Check the file name');
      assert.equal(await page.locator('dialog input').inputValue(), 'Commit message');
      assert.equal(await page.locator('dialog').isVisible(), true);
      await page.evaluate(() => document.querySelector('dialog').remove());
      await page.waitForFunction(() => window.overlayRoot.host.isConnected);
      assert.deepEqual(errors, []);
    });
  }

  test(`${build}: View chat keeps Stop available until the side panel takes over`, async t => {
    const { page, errors, click, submit, messages, stage } = await openInlineChat(t);
    await submit('/act check the page');
    await page.focus('#draft');
    await page.evaluate(() => {
      const original = browser.runtime.sendMessage;
      browser.runtime.sendMessage = async msg => {
        if (msg.type !== 'WB_OVERLAY_OPEN_SIDEPANEL') return original(msg);
        window.sent.push(msg);
        return new Promise(resolve => { window.opened = resolve; });
      };
    });
    await click('.wb-thinking-handoff');
    assert.equal(await stage(), 'thinking');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'draft');
    assert.equal(await page.evaluate(() => window.__wbOverlayOwnsStopButton), true);
    await page.evaluate(() => window.__webbrainOverlayUi.clickThinkingStatus());
    assert.equal((await messages('WB_OVERLAY_OPEN_SIDEPANEL')).length, 1);
    await page.evaluate(() => window.opened({ ok: false, manualRequired: true }));
    assert.equal(await stage(), 'thinking');
    assert.match(await page.evaluate(() => window.overlayRoot.querySelector('.wb-thinking-handoff').textContent), /toolbar/);
    await click('.wb-thinking-handoff');
    await page.evaluate(() => window.opened({ ok: true }));
    assert.equal(await stage(), 'idle');
    assert.deepEqual((await messages('WB_OVERLAY_OPEN_SIDEPANEL')).map(msg => msg.handoff), [true, true]);
    assert.deepEqual(await messages('WB_OVERLAY_ABORT'), []);
    assert.equal((await messages('WB_OVERLAY_RUN')).length, 1);
    assert.deepEqual(errors, []);
  });

  test(`${build}: content-script Escape reaches the page, but a user Escape stops an inline run`, async t => {
    const { page, send, errors, press, submit, messages, stage } = await openInlineChat(t);
    await submit('/act close the menu');
    const [{ requestId }] = await messages('WB_OVERLAY_RUN');
    assert.equal(await stage(), 'thinking');
    await send('WB_OVERLAY_TOGGLE');
    assert.equal(await stage(), 'overlay');
    await page.evaluate(() => {
      window.chrome = window.browser;
      window.contentListeners = [];
      browser.runtime.onMessage.addListener = fn => contentListeners.push(fn);
      window.pageEscapes = [];
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape') pageEscapes.push(e.isTrusted);
      });
    });
    await page.addScriptTag({ path: path.join(root, 'src', build, 'src/content/content.js') });
    await page.focus('#draft');
    const result = await page.evaluate(() => {
      let reply;
      const msg = { target: 'content', action: 'press_keys', params: { key: 'Escape', repeat: 2 } };
      for (const fn of contentListeners) fn(msg, {}, value => { reply = value; });
      return reply;
    });
    assert.equal(result?.success, true);
    assert.deepEqual(await page.evaluate(() => pageEscapes), [false, false]);
    assert.deepEqual(await messages('WB_OVERLAY_ABORT'), []);
    await press('Escape');
    assert.deepEqual(await messages('WB_OVERLAY_ABORT'), [{ type: 'WB_OVERLAY_ABORT', requestId }]);
    assert.deepEqual(await page.evaluate(() => pageEscapes), [false, false]);
    assert.deepEqual(errors, []);
  });

  test(`${build}: commands, reviews and errors stay out of the side panel`, async t => {
    const { page, send, errors, press, submit, choose, messages, body, stage } = await openInlineChat(t);
    // Keep discovery in sync when the side panel adds a command.
    const panel = readFileSync(path.join(root, 'src', build, 'src/ui/sidepanel.js'), 'utf8');
    const catalog = panel.match(/const SLASH_COMMANDS = (\[[\s\S]*?\n\]);/)[1];
    const supported = new Function('RESEARCH_COMMANDS', 'return ' + catalog)(RESEARCH_COMMANDS)
      .filter(command => !command.unsupported).map(command => command.value);
    await page.keyboard.insertText('/');
    const discovered = await page.evaluate(() => window.__webbrainOverlayUi.getSlashMenuItems());
    assert.deepEqual(discovered.sort(), supported.sort());
    await page.keyboard.insertText('rec');
    assert.equal(await page.evaluate(() => window.__webbrainOverlayUi.getSlashMenuItems().includes('/record')), build === 'chrome');
    await page.evaluate(() => window.overlayRoot.activeElement.select());
    await page.keyboard.insertText('/scratchpad --ap');
    await press('Tab');
    assert.equal(await page.evaluate(() => window.__webbrainOverlayUi.getBarInputValue()), '/scratchpad --append ');
    await page.evaluate(() => window.overlayRoot.activeElement.select());
    await submit('/scratchpad --help');
    assert.equal(await stage(), 'overlay');
    assert.match(await body(), /--append/);
    await submit('/no-such-command');
    assert.match(await body(), /unknown|unrecognized/i);
    await choose('[data-edit-prompt]');
    assert.equal(await page.evaluate(() => window.overlayRoot.activeElement.value), '/no-such-command');
    await page.evaluate(() => window.overlayRoot.activeElement.select());
    await submit('/reset unexpected');
    assert.match(await body(), /Usage: \/reset/);
    assert.deepEqual(await messages('WB_OVERLAY_CLEAR'), [], 'invalid reset must leave the chat intact');
    assert.deepEqual(await messages('WB_OVERLAY_COMMAND'), [], 'help and syntax errors are local');
    await submit('/progress');
    assert.match(await body(), /Fixture task is on step 3/);
    await submit('/scratchpad');
    assert.match(await body(), /Fixture scratchpad unavailable/);
    const commands = await messages('WB_OVERLAY_COMMAND');
    assert.deepEqual(commands.map(msg => msg.text), ['/progress', '/scratchpad']);
    assert.ok(commands.every(msg => msg.requestId));
    assert.notEqual(commands[0].requestId, commands[1].requestId);
    assert.equal(await stage(), 'overlay');
    assert.deepEqual(await messages('WB_OVERLAY_OPEN_SIDEPANEL'), []);

    if (build === 'firefox') {
      await submit('/record');
      assert.equal(await stage(), 'overlay');
      assert.equal(await page.evaluate(() => window.overlayRoot.querySelectorAll('[data-overlay-panel-command]').length), 0);
      assert.deepEqual(await messages('WB_OVERLAY_OPEN_SIDEPANEL'), []);
    }
    for (const text of ['/import --file', '/import {"secret":"fixture-key"}', '/export --config',
      '/export --traces --full', '/workflow --export w1', '/workflow --import --file', '/dangerously-skip-permissions']) {
      await submit(text);
      assert.equal(await stage(), 'overlay');
      assert.equal((await messages('WB_OVERLAY_COMMAND')).at(-1).text, text);
      assert.match(await body(), /Reviewed in WebBrain/);
      assert.doesNotMatch(await body(), /fixture-key|Review in side panel/);
    }
    assert.deepEqual(await messages('WB_OVERLAY_RUN'), [], 'commands never become model prompts');
    await submit('/workflow --run restricted');
    const [run] = await messages('WB_OVERLAY_RUN');
    assert.equal(run.workflowHandle, 'opaque');
    assert.equal(run.workflowParameters, undefined);
    assert.deepEqual(await messages('WB_OVERLAY_OPEN_SIDEPANEL'), []);
    assert.deepEqual(errors, []);
  });

  test(`${build}: /model and /settings share both composers and preserve drafts and mode`, async t => {
    const { page, press, choose, submit, messages, stage, errors } = await openInlineChat(t);
    const field = selector => page.evaluate(selector => {
      const el = window.overlayRoot.querySelector(selector);
      return el && { text: el.textContent, value: el.value, expanded: el.getAttribute('aria-expanded') };
    }, selector);
    await submit('/model');
    assert.equal(await stage(), 'bar');
    assert.match((await field('.wb-model-results')).text, /Qwen/);
    const iconSrc = selector => page.evaluate(selector =>
      window.overlayRoot.querySelector(selector)?.querySelector('img')?.getAttribute('src') || '', selector);
    await page.keyboard.insertText('other');
    assert.doesNotMatch((await field('.wb-model-results')).text, /Qwen/);
    assert.equal(await iconSrc('.wb-model-option'), 'chrome-extension://test-extension/icons/providers/openrouter.svg',
      'model rows carry the provider mark, as in the panel picker');
    await press('Enter');
    assert.equal((await field('.wb-bar-shell .wb-model-btn')).text, 'Example');
    assert.equal(await iconSrc('.wb-bar-shell .wb-model-btn'), 'chrome-extension://test-extension/icons/providers/openrouter.svg');
    assert.equal(await page.evaluate(() => window.__webbrainOverlayUi.getMode()), 'auto');
    await page.keyboard.insertText('Keep my draft');
    await choose('.wb-bar-utilities .wb-settings-btn');
    await choose('[data-setting="verbose"]');
    assert.equal(await page.evaluate(() => window.prefs.verbose), true);
    await press('Escape');
    assert.equal((await field('.wb-bar-input')).value, 'Keep my draft');
    await page.evaluate(() => window.overlayRoot.querySelector('.wb-bar-input').select());
    await submit('/help');
    await submit('/settings');
    assert.equal(await stage(), 'overlay');
    assert.match((await field('.wb-settings-drawer')).text, /Quick settings.*Example/);
    assert.equal(await iconSrc('[data-setting="model"]'), 'chrome-extension://test-extension/icons/providers/openrouter.svg');
    await choose('[data-setting="vision"]');
    assert.equal(await page.evaluate(() => window.prefs.vision), false);
    await choose('[data-setting="model"]');
    await choose('.wb-model-option');
    assert.equal((await field('.wb-followup-row .wb-model-btn')).text, 'Qwen');
    assert.equal(await iconSrc('.wb-followup-row .wb-model-btn'), 'chrome-extension://test-extension/icons/providers/ollama.svg');
    await choose('.wb-header-actions .wb-settings-btn');
    await choose('[data-setting="all"]');
    assert.deepEqual((await messages('WB_OVERLAY_SETTINGS')).at(-1).change, { key: 'open', value: 'settings' });
    assert.deepEqual(await messages('WB_OVERLAY_RUN'), []);
    assert.deepEqual(await messages('WB_OVERLAY_OPEN_SIDEPANEL'), []);
    assert.deepEqual(errors, []);
  });

  test(`${build}: answers carry Copy and Share under the answer, with Share on the latest one`, async t => {
    const { page, press, submit, focus, choose, body, stage, errors } = await openInlineChat(t);
    const rowButtons = () => page.evaluate(() => [...window.overlayRoot.querySelectorAll('.wb-turn-block')]
      .map(block => [...block.querySelectorAll('.wb-answer-actions button')].map(button => button.textContent)));
    await submit('Compare the two plans');
    await page.evaluate(() => window.finish({ ok: true, content: 'Plan A is cheaper over a year.' }));
    await page.clock.runFor(60);
    assert.equal(await stage(), 'overlay');
    assert.deepEqual(await rowButtons(), [['Copy', 'Share']],
      'an answer needs its own Copy and Share under it, not only in the card header');
    await choose('.wb-turn-block .wb-answer-actions .wb-answer-action:last-child');
    assert.equal(await page.evaluate(() => window.__webbrainOverlayUi.isShareViewOpen()), true);
    assert.match(await body(), /Share this response/);
    await press('Escape');
    assert.equal(await page.evaluate(() => window.__webbrainOverlayUi.isShareViewOpen()), false);
    await focus('.wb-followup-row input[type=text]');
    await submit('Which one covers dental?');
    await page.evaluate(() => window.finish({ ok: true, content: 'Plan B covers dental.' }));
    await page.clock.runFor(60);
    assert.deepEqual(await rowButtons(), [['Copy'], ['Copy', 'Share']],
      'older answers keep Copy, while Share follows the latest answer');
    assert.deepEqual(errors, []);
  });

  test(`${build}: grant and recording consent require explicit inline decisions`, async t => {
    const { page, submit, choose, messages, errors, body } = await openInlineChat(t);
    const actions = () => messages('WB_OVERLAY_ACTION');
    const confirm = '.wb-approval .wb-recovery-retry';
    await submit('/allow-api');
    await choose('.wb-approval .wb-action-pill');
    assert.equal((await actions()).length, 1);
    assert.match(await body(), /Cancelled/);
    for (const text of build === 'chrome' ? ['/allow-api', '/record --full-screen'] : ['/allow-api']) {
      await submit(text);
      const request = (await actions()).at(-1);
      assert.equal(request.text, text);
      await page.evaluate(s => window.overlayRoot.querySelector(s).click(), confirm);
      assert.deepEqual((await actions()).at(-1), request);
      await choose(confirm);
      assert.deepEqual((await actions()).at(-1), { ...request, confirmationId: 'consent' });
    }
    if (build === 'chrome') {
      await choose('.wb-overlay-card [aria-label="Stop recording"]');
      assert.equal((await actions()).at(-1).text, '/record --stop');
    }
    assert.deepEqual(await messages('WB_OVERLAY_OPEN_SIDEPANEL'), []);
    assert.deepEqual(errors, []);
  });

  test(`${build}: confirm, schedule and supply workflow parameters in the floating chat`, async t => {
    const { page, errors, submit, focus, choose, messages, body } = await openInlineChat(t);
    const commands = () => messages('WB_OVERLAY_COMMAND');
    await submit('/scratchpad --clear');
    assert.match(await body(), /Clear the scratchpad\?/);
    const [pending] = await commands();
    assert.equal(pending.confirmationId, undefined);
    await choose('.wb-command-controls button:last-child');
    assert.deepEqual(await commands(), [pending, { ...pending, confirmationId: 'test' }]);
    assert.match(await body(), /Scratchpad cleared/);

    await submit('/schedule Compare prices');
    assert.equal((await commands()).length, 2, 'opening the schedule editor must not schedule anything');
    assert.equal(await page.evaluate(() => {
      const form = window.overlayRoot.querySelector('.wb-schedule');
      const [delay, repeat] = form.querySelectorAll('input[type=number]');
      delay.value = '12';
      repeat.value = '90';
      form.querySelector('select').value = 'act';
      return form.querySelector('textarea').value;
    }), 'Compare prices');
    await focus('.wb-schedule textarea');
    await page.keyboard.press('End');
    await page.keyboard.insertText(' today');
    await choose('.wb-schedule button');
    const scheduled = (await commands()).at(-1);
    assert.equal(scheduled.text, '/schedule Compare prices today');
    assert.deepEqual(scheduled.schedule, { mode: 'act', after_seconds: 720, interval_minutes: 90 });
    assert.match(await body(), /Schedule saved/);

    await submit('/workflow --run pricing');
    assert.match(await body(), /Price comparison/);
    await choose('.wb-workflow button');
    assert.deepEqual(await messages('WB_OVERLAY_RUN'), [], 'a required parameter is still empty');
    await focus('.wb-workflow input');
    await page.keyboard.insertText('Desk lamp');
    await choose('.wb-workflow button');
    const [run] = await messages('WB_OVERLAY_RUN');
    assert.equal(run.mode, 'act');
    assert.equal(run.workflowId, 'pricing');
    assert.equal(run.workflowUpdatedAt, 1234);
    assert.deepEqual(run.workflowParameters, { product: 'Desk lamp' });
    assert.doesNotMatch(run.text, /Desk lamp/);
    await page.evaluate(() => window.finish({ ok: true, content: 'Workflow finished.' }));
    assert.match(await body(), /Workflow finished/);
    assert.doesNotMatch(await body(), /Desk lamp/);
    assert.deepEqual(await messages('WB_OVERLAY_OPEN_SIDEPANEL'), []);
    assert.deepEqual(errors, []);
  });

  test(`${build}: floating research commands run in Ask, retain the typed question and link PDF pages`, async t => {
    const { page, send, errors, press, submit, focus, choose, messages, body, stage } = await openInlineChat(t);
    const runs = () => messages('WB_OVERLAY_RUN');
    const followup = () => focus('.wb-followup-row input[type=text]');
    const complete = async (prefix, expected) => {
      await page.keyboard.insertText(prefix);
      await press('Tab');
      assert.equal(await page.evaluate(() => window.overlayRoot.activeElement.value), expected);
    };
    await page.evaluate(() => window.__webbrainOverlayUi.setMode('act'));
    await complete('/paper --ver', '/paper --verify ');
    const claim = 'Table 2, ConvS2S Ensemble [9], EN-DE';
    await submit(claim);
    const [paper] = await runs();
    assert.equal(paper.text, '/paper --verify ' + claim);
    await send('WB_OVERLAY_AGENT_UPDATE', {
      requestId: paper.requestId, eventType: 'clarify',
      data: { clarifyId: 'paper-host', question: 'Read arxiv.org?', permission: { host: 'arxiv.org' },
        options: ['once', 'always', 'deny'] },
    });
    await page.clock.runFor(32);
    await choose('[data-clarify-option=once]');
    assert.deepEqual(await messages('WB_OVERLAY_RESPOND'), [{
      type: 'WB_OVERLAY_RESPOND', requestId: paper.requestId, action: 'clarify_response',
      clarifyId: 'paper-host', answer: 'once', source: 'option',
    }]);
    const url = 'https://arxiv.org/pdf/1705.03122v2#page=7';
    await send('WB_OVERLAY_RUN_COMPLETE', {
      requestId: paper.requestId, ok: true, content: 'The score is supported.', sources: [{ url, title: 'Cited paper' }],
    });
    await page.clock.runFor(32);
    assert.equal(await stage(), 'overlay');
    assert.ok((await body()).includes(paper.text));
    const links = () => page.evaluate(() => Array.from(window.overlayRoot.querySelectorAll('.wb-turn-block a'), a => a.href));
    assert.deepEqual(await links(), [url]);

    await followup();
    await complete('/lit --au', '/lit --author ');
    await submit('Kai Han');
    await page.evaluate(() => window.finish({ ok: true, content: 'Author results' }));
    for (const text of ['/lit vision transformers', '/paper --verify', '/paper']) {
      await followup();
      await submit(text);
      await page.evaluate(() => window.finish({ ok: true, content: 'Done.' }));
      await page.clock.runFor(32);
    }
    const requests = await runs();
    assert.deepEqual(requests.map(r => r.text), [paper.text, '/lit --author Kai Han', '/lit vision transformers', '/paper --verify', '/paper']);
    for (const request of requests) {
      assert.equal(request.mode, 'ask');
      assert.equal(request.research, true);
      assert.equal(request.displayQuestion, request.text);
      assert.equal(request.recommendedAction, undefined);
      assert.equal(request.prompt, undefined);
    }
    assert.deepEqual(await links(), [url], 'the source belongs only to the original turn');
    assert.deepEqual(await messages('WB_OVERLAY_COMMAND'), []);
    assert.deepEqual(await messages('WB_OVERLAY_OPEN_SIDEPANEL'), []);
    assert.deepEqual(errors, []);
  });

  test(`${build}: research help and invalid arguments stay in the floating composer`, async t => {
    const { page, errors, submit, messages, body } = await openInlineChat(t);
    for (const command of RESEARCH_COMMANDS) {
      await page.keyboard.insertText(command.value + ' --');
      const flags = await page.evaluate(() => window.__webbrainOverlayUi.getSlashMenuItems());
      assert.deepEqual(flags.sort(), [...command.options.map(o => o.value), '--help'].sort());
      await submit('help');
      const help = await body();
      for (const option of command.options) assert.ok(help.includes(option.value), option.value);
    }
    for (const text of ['/paper --unknown', '/paper --compare', '/paper --verify --review', '/lit', '/lit --author', '/lit --unknown topic']) {
      await submit(text);
      const latest = await page.evaluate(() => [...window.overlayRoot.querySelectorAll('.wb-turn-block')].at(-1).textContent);
      assert.ok(latest.includes(text), text);
      assert.match(latest, /Usage|--help|--draft/i);
    }
    const picker = await page.evaluateHandle(() => window.overlayRoot.querySelector('input[type=file]'));
    await picker.asElement().setInputFiles({ name: 'draft.txt', mimeType: 'text/plain', buffer: Buffer.from('Private draft') });
    await page.waitForFunction(() => window.overlayRoot.querySelector('.wb-attach-chip'));
    await submit('/lit vision transformers');
    assert.match(await body(), /Remove attachments/);
    assert.deepEqual(await messages('WB_OVERLAY_RUN'), []);
    assert.deepEqual(await messages('WB_OVERLAY_COMMAND'), []);
    assert.deepEqual(await messages('WB_OVERLAY_OPEN_SIDEPANEL'), []);
    assert.deepEqual(errors, []);
  });

  test(`${build}: floating research source links survive navigation`, async t => {
    const url = 'https://arxiv.org/pdf/1706.03762v7#page=8';
    const sources = [{ url }, { url: 'javascript:alert(1)' }, { url: 'https://user@invalid.example/' }];
    const turn = { requestId: 'first', question: '/paper --verify', answer: 'Verified.', sources };
    const { page, errors } = await createOverlayPage(t, true, {
      openOverlay: true, requestId: turn.requestId, question: turn.question, lastAnswer: turn.answer, turns: [turn],
    });
    await page.clock.runFor(32);
    assert.deepEqual(await page.evaluate(() => Array.from(window.overlayRoot.querySelectorAll('.wb-turn-block a'), a => a.href)), [url]);
    assert.deepEqual(errors, []);
  });

  test(`${build}: floating paper excerpts remain visible on restore when an answer omits page numbers`, async t => {
    const url = 'https://arxiv.org/pdf/1706.03762v7';
    const evidencePages = [{ page: 1, label: 'abstract' }, { page: 8, label: 'results table' },
      { page: 8, label: 'results prose' }, { page: 0, label: 'method' }, { page: 2, label: '<img>' }];
    const sources = [{ url, evidencePages }, { url: 'javascript:alert(1)', evidencePages }];
    const turn = { requestId: 'first', question: '/paper', answer: 'The table and the prose differ.', sources };
    const { page, errors } = await createOverlayPage(t, true, {
      openOverlay: true, requestId: turn.requestId, question: turn.question, lastAnswer: turn.answer, turns: [turn],
    });
    await page.clock.runFor(32);
    const result = await page.evaluate(() => {
      const root = window.overlayRoot;
      const excerpts = root.querySelector('.wb-paper-excerpts');
      return {
        visible: !!excerpts?.getClientRects().length,
        links: [...excerpts.querySelectorAll('a')].map(a => [a.textContent, a.href, a.rel, a.target]),
        sources: [...root.querySelectorAll('details.wb-research-sources a')].map(a => a.href),
      };
    });
    assert.equal(result.visible, true);
    assert.deepEqual(result.links, [
      ['abstract p. 1', url + '#page=1', 'noopener noreferrer', '_blank'],
      ['results table, results prose p. 8', url + '#page=8', 'noopener noreferrer', '_blank'],
    ]);
    assert.deepEqual(result.sources, [url]);
    assert.deepEqual(errors, []);
  });

  test(`${build}: floating research fills missing DOI links from OpenAlex without counting them as full text`, async t => {
    const { page, errors, submit, body } = await openInlineChat(t);
    await submit('/lit vision transformers');
    const doi = 'https://doi.org/10.1109/tpami.2022.3152247';
    const cited = 'https://doi.org/10.1109/cvpr52688.2022.01179';
    const sources = [
      { url: doi, title: 'A Survey on Vision Transformer', access: 'abstract-only' },
      { url: cited, title: 'Scaling Vision Transformers', access: 'metadata-only' },
      { url: 'https://evil.org/10.1234/test', title: 'Unexpected record', access: 'metadata-only' },
    ];
    const content = 'Survey (doi:10.1109/tpami) and [Scaling](' + cited + ').';
    await page.evaluate(reply => window.finish(reply), { ok: true, content, sources });
    await page.clock.runFor(32);
    assert.match(await body(), /OpenAlex references \(1\)/);
    assert.doesNotMatch(await body(), /Public sources opened|Unexpected record/);
    const links = await page.evaluate(() => Array.from(window.overlayRoot.querySelectorAll('.wb-turn-block a'), a => a.href));
    assert.deepEqual(links, [cited, doi]);
    assert.deepEqual(errors, []);
  });

  test(`${build}: floating chat adds Crossref links for plain DOI text and skips already linked records`, async t => {
    const { page, errors, submit, body } = await openInlineChat(t);
    await submit('/lit self supervised speech recognition');
    const work = { url: 'https://doi.org/10.5220/0012396300003654', title: 'Speech recognition', index: 'Crossref', access: 'metadata-only' };
    const cited = 'https://doi.org/10.1109/Access.2022.3225198';
    const sources = [work, { ...work, url: cited }, { ...work, url: 'https://openalex.org/W123' },
      { ...work, url: 'https://doi.org/10.1109/extra', access: 'abstract-only' }];
    const content = 'Speech recognition – DOI 10.5220/0012396300003654 and [other work](' + cited + ')';
    await page.evaluate(reply => window.finish(reply), { ok: true, content, sources });
    await page.clock.runFor(32);
    assert.match(await body(), /Crossref references \(1\)/);
    assert.doesNotMatch(await body(), /OpenAlex references|Public sources opened/);
    assert.deepEqual(await page.evaluate(() => [...window.overlayRoot.querySelectorAll('.wb-research-sources a')].map(a => a.href)), [work.url]);
    assert.deepEqual(errors, []);
  });

  test(`${build}: floating citations keep title labels but show the exact DOI from a matching OpenAlex target`, async t => {
    const { page, errors, submit } = await openInlineChat(t);
    await submit('/lit vision transformers');
    const url = 'https://doi.org/10.1109/cvpr52688.2022.01179';
    const other = 'https://doi.org/10.1234/other';
    const content = '[10.1109/CVPR.2022.01179](' + url + ') [Scaling](' + url + ') [10.1234/alias](' + other + ')';
    const sources = [{ url, title: 'Scaling Vision Transformers', access: 'abstract-only' }];
    await page.evaluate(reply => window.finish(reply), { ok: true, content, sources });
    await page.clock.runFor(32);
    const links = await page.evaluate(() => Array.from(window.overlayRoot.querySelectorAll('.wb-turn-block a'),
      a => [a.textContent, a.href]));
    assert.deepEqual(links, [['10.1109/cvpr52688.2022.01179', url], ['Scaling', url], ['10.1234/alias', other]]);
    assert.deepEqual(errors, []);
  });

  test(`${build}: plan review and clarification choices belong to the active floating chat`, async t => {
    const { page, send, errors, submit, focus, choose, messages, body, stage } = await openInlineChat(t);
    await submit('/act check this page');
    const [{ requestId }] = await messages('WB_OVERLAY_RUN');
    const update = async (eventType, data, id = requestId) => {
      await send('WB_OVERLAY_AGENT_UPDATE', { eventType, data, requestId: id });
      await page.clock.runFor(32); // Let the overlay's initial animation-frame autofocus settle.
    };
    const responses = () => messages('WB_OVERLAY_RESPOND');
    const plan = { planId: 'plan-1', markdown: 'Review the pricing table.', timeoutSec: 0 };
    await update('plan_review', plan, 'older-run');
    await send('WB_OVERLAY_AGENT_UPDATE', { eventType: 'plan_review', data: plan });
    assert.equal(await stage(), 'thinking');
    await update('plan_review', plan);
    assert.equal(await stage(), 'overlay');
    assert.match(await body(), /Review the pricing table/);
    const approval = '[data-plan-decision="approve"]';
    await page.evaluate(selector => window.overlayRoot.querySelector(selector).click(), approval);
    assert.deepEqual(await responses(), [], 'a synthetic click cannot approve a plan');
    await choose(approval);
    const [decision] = await responses();
    assert.equal(decision.requestId, requestId);
    assert.equal(decision.action, 'plan_response');
    assert.equal(decision.planId, plan.planId);
    assert.equal(decision.decision, 'approve');

    await update('clarify', { promptKind: 'clarify', clarifyId: 'first', question: 'Which tier?', options: ['Team', 'Basic'] });
    const stale = { promptKind: 'clarify', clarifyId: 'stale', question: 'Wrong run', options: ['Wrong'] };
    await update('clarify', stale, 'older-run');
    await send('WB_OVERLAY_AGENT_UPDATE', { eventType: 'clarify', data: stale });
    assert.match(await body(), /Which tier/);
    assert.doesNotMatch(await body(), /Wrong run/);
    await choose('.wb-prompt-card [data-clarify-option]');
    await update('clarify', { promptKind: 'clarify', clarifyId: 'second', question: 'What else?', options: [] });
    await focus('.wb-prompt-card textarea');
    await page.keyboard.insertText('Compare monthly prices');
    await choose('[data-clarify-send]');
    assert.deepEqual((await responses()).filter(msg => msg.action === 'clarify_response')
      .map(({ requestId, clarifyId, answer, source }) => ({ requestId, clarifyId, answer, source })), [
      { requestId, clarifyId: 'first', answer: 'Team', source: 'option' },
      { requestId, clarifyId: 'second', answer: 'Compare monthly prices', source: 'text' },
    ]);
    await page.evaluate(() => window.finish({ ok: true, content: 'Comparison ready.' }));
    await update('plan_review', { ...plan, markdown: 'Late review' });
    assert.match(await body(), /Comparison ready/);
    assert.doesNotMatch(await body(), /Late review/);
    assert.deepEqual(await messages('WB_OVERLAY_OPEN_SIDEPANEL'), []);
    assert.deepEqual(errors, []);
  });

  test(`${build}: checking live progress preserves a clarification draft and a partial answer survives an error`, async t => {
    const { page, send, errors, submit, press, focus, messages, body, stage } = await openInlineChat(t);
    await submit('/act compare annual prices');
    const [{ requestId }] = await messages('WB_OVERLAY_RUN');
    const update = (eventType, data) => send('WB_OVERLAY_AGENT_UPDATE', { requestId, eventType, data });
    await update('text_delta', { content: 'Basic costs $20.' });
    await update('clarify', { promptKind: 'clarify', clarifyId: 'tax', question: 'Include tax?' });
    await page.clock.runFor(32);
    const field = '.wb-prompt-card textarea';
    await focus(field);
    await page.keyboard.insertText('Yes');
    await press('Shift+Enter');
    await page.keyboard.insertText('Include fees too');
    await focus('.wb-followup-row input[type=text]');
    await submit('/progress');
    assert.match(await page.evaluate(() => window.overlayRoot.querySelector('.wb-live-result')?.textContent), /Fixture task is on step 3/);
    assert.deepEqual(await messages('WB_OVERLAY_ABORT'), []);
    assert.deepEqual(await messages('WB_OVERLAY_RESPOND'), []);
    assert.equal((await messages('WB_OVERLAY_RUN')).length, 1);
    assert.match(await body(), /Include tax\?/);
    await focus(field);
    await press('Enter');
    assert.deepEqual(await messages('WB_OVERLAY_RESPOND'), [{
      type: 'WB_OVERLAY_RESPOND', requestId, action: 'clarify_response', clarifyId: 'tax',
      source: 'text', answer: 'Yes\nInclude fees too',
    }]);

    await update('error', { message: 'Pricing service unavailable.' });
    await page.evaluate(() => window.finish({ ok: false, error: 'Pricing service unavailable.' }));
    assert.equal(await stage(), 'overlay');
    assert.match(await body(), /Basic costs \$20/);
    assert.equal(await page.evaluate(() => window.overlayRoot.querySelector('[role=alert] span')?.textContent),
      'Pricing service unavailable.');
    assert.deepEqual(await messages('WB_OVERLAY_OPEN_SIDEPANEL'), []);
    assert.deepEqual(errors, []);
  });

  if (build === 'firefox') {
    test('firefox: choose or cancel a requested file in the active floating chat', async t => {
      const { page, send, errors, submit, choose, messages, body } = await openInlineChat(t);
      await submit('/act upload a document');
      const [{ requestId }] = await messages('WB_OVERLAY_RUN');
      const prompt = async pickerId => {
        await send('WB_OVERLAY_AGENT_UPDATE', {
          eventType: 'upload_picker', requestId, data: { selector: '#document', pickerId },
        });
        await page.clock.runFor(32);
      };
      await prompt('first');
      assert.match(await body(), /#document/);
      await choose('.wb-prompt-card button:first-child');
      await prompt('second');
      const [picker] = await Promise.all([
        page.waitForEvent('filechooser', { timeout: 3000 }),
        choose('.wb-prompt-card button:last-child'),
      ]);
      const file = path.join(__dirname, 'fixtures/literal-calculation-correction.txt');
      const bytes = readFileSync(file);
      await picker.setFiles(file);
      await page.waitForFunction(() => window.sent.some(msg => msg.pickerId === 'second'), null, { timeout: 3000 });
      const [cancel, upload] = await messages('WB_OVERLAY_RESPOND');
      assert.deepEqual(cancel, {
        type: 'WB_OVERLAY_RESPOND', action: 'upload_picker_response', requestId, pickerId: 'first', cancelled: true,
      });
      assert.deepEqual(upload, {
        type: 'WB_OVERLAY_RESPOND', action: 'upload_picker_response', requestId, pickerId: 'second',
        name: path.basename(file), mimeType: 'text/plain', size: bytes.length, base64: bytes.toString('base64'),
      });
      assert.deepEqual(await messages('WB_OVERLAY_OPEN_SIDEPANEL'), []);
      assert.deepEqual(errors, []);
    });
  }

  test(`${build}: the floating bar has one mode stop between the prompt and Send`, async t => {
    const { page, send, errors, press, focused } = await createOverlayPage(t, true);
    await send('WB_OVERLAY_DISMISS');
    await send('WB_OVERLAY_TOGGLE');
    await page.clock.runFor(50);
    const checkMode = async label => {
      assert.equal(await focused(), label);
      assert.deepEqual(await page.evaluate(() => {
        const options = [...window.overlayRoot.querySelectorAll('[role="radiogroup"] [role="radio"]')];
        return {
          checked: options.filter(el => el.getAttribute('aria-checked') === 'true').map(el => el.textContent),
          tabbable: options.filter(el => el.tabIndex === 0).map(el => el.textContent),
          mode: window.__webbrainOverlayUi.getMode(),
          followup: window.__webbrainOverlayUi.getFollowupModeLabel(),
        };
      }), { checked: [label], tabbable: [label], mode: label.toLowerCase(), followup: label });
    };

    await page.keyboard.insertText('Keep this draft');
    await press('Tab');
    await checkMode('Auto');
    await press('ArrowRight');
    await checkMode('Ask');
    await press('Tab');
    assert.equal(await focused(), 'Send');
    await press('Tab');
    assert.equal(await focused(), 'Attach file or image');
    await press('Tab');
    assert.match(await focused(), /^Voice input/);
    await press('Shift+Tab');
    await press('Shift+Tab');
    await press('Shift+Tab');
    await checkMode('Ask');
    await press('ArrowUp');
    await press('ArrowLeft');
    await checkMode('Act');
    await press('ArrowDown');
    await checkMode('Auto');
    await press('End');
    await checkMode('Act');
    await press('Home');
    await checkMode('Auto');
    await press('Enter');
    await press('Shift+Tab');
    assert.equal(await focused(), 'wb-bar-input');
    assert.equal(await page.evaluate(() => window.__webbrainOverlayUi.getBarInputValue()), 'Keep this draft');
    await press('Shift+Tab');
    assert.equal(await focused(), 'Last answer');
    assert.deepEqual(await page.evaluate(() => {
      const root = window.overlayRoot;
      const resume = root.activeElement;
      return {
        decorativeIcon: resume.querySelector('svg')?.getAttribute('aria-hidden'),
        matchesSuggestions: resume.offsetHeight === root.querySelector('.wb-chip:not(.is-resume)').offsetHeight,
        matchesMode: getComputedStyle(resume).borderRadius === getComputedStyle(root.querySelector('.wb-mode-pill')).borderRadius,
        aligned: resume.offsetWidth === root.querySelector('.wb-bar-utilities').offsetWidth,
        formMargin: getComputedStyle(root.querySelector('.wb-bar-shell')).marginBottom,
      };
    }), { decorativeIcon: 'true', matchesSuggestions: true, matchesMode: true, aligned: true, formMargin: '0px' });
    await press('Enter');
    assert.equal(await page.evaluate(() => window.__webbrainOverlayUi.getStage()), 'overlay');
    assert.match(await page.evaluate(() => window.__webbrainOverlayUi.getOverlayBodyText()), /Previous answer/);
    assert.deepEqual(errors, []);
  });

  test(`${build}: compact bar keeps one panel, the draft and the selected mode across resizes`, async t => {
    const { page, send, errors, press, focused, click } = await createOverlayPage(t, true);
    const resize = async width => {
      await page.setViewportSize({ width, height: 600 });
      // Media query change events run on the browser's rendering clock.
      await page.waitForFunction(width => {
        const root = window.overlayRoot;
        return !!root.querySelector('.wb-bar-shell .wb-bar-utilities') === (width <= 740)
          && root.querySelector('.wb-mode-pill').hidden === (width <= 400);
      }, width, { timeout: 3000 });
    };
    const visible = selector => page.evaluate(s => !!window.overlayRoot.querySelector(s)?.offsetWidth, selector);
    await send('WB_OVERLAY_DISMISS');
    await resize(507);
    await send('WB_OVERLAY_TOGGLE');
    await page.clock.runFor(50);
    assert.ok(await visible('.wb-bar-shell .wb-starter-row .is-resume'));
    assert.ok(await visible('.wb-bar-shell [aria-label="Close WebBrain bar"]'));
    assert.equal(await visible('.wb-bar-utilities [aria-label="Open full Side Panel"]'), false);
    await page.keyboard.insertText('SELAM');
    assert.equal(await visible('.wb-starter-row'), false);
    assert.ok(await page.evaluate(() => {
      const root = window.overlayRoot;
      const rect = s => root.querySelector(s).getBoundingClientRect();
      const send = rect('.wb-bar-shell .wb-send-btn');
      const close = rect('[aria-label="Close WebBrain bar"]');
      return close.bottom < send.top && rect('.wb-mode-pill').right <= rect('.wb-bar-input-tools').left
        && rect('.wb-bar-input-tools').right <= send.left && send.right <= rect('.wb-bar-shell').right;
    }));
    await press('Tab');
    assert.equal(await focused(), 'Auto');
    await press('ArrowRight');
    await press('Tab');
    assert.equal(await focused(), 'Send');
    await press('Shift+Tab');
    assert.equal(await focused(), 'Ask');

    await resize(320);
    assert.equal(await visible('.wb-mode-pill'), false);
    assert.ok(await visible('.wb-mode-select select'));
    assert.equal(await focused(), 'Mode');
    assert.equal(await page.evaluate(() => window.overlayRoot.activeElement.value), 'ask');
    await press('ArrowDown');
    assert.equal(await page.evaluate(() => window.__webbrainOverlayUi.getFollowupModeLabel()), 'Act');
    await press('Tab');
    assert.equal(await focused(), 'Send');
    await press('Shift+Tab');
    await press('Enter');
    assert.equal(await page.evaluate(() => window.__webbrainOverlayUi.getStage()), 'bar');
    await resize(800);
    assert.equal(await visible('.wb-mode-select select'), false);
    assert.ok(await visible('.wb-bar-prism + .wb-bar-utilities [aria-label="Open full Side Panel"]'));
    assert.ok(await visible('.wb-starter-row'));
    assert.equal(await focused(), 'Act');
    await press('Shift+Tab');
    await resize(390);
    assert.equal(await page.evaluate(() => window.__webbrainOverlayUi.getBarInputValue()), 'SELAM');
    assert.equal(await visible('.wb-starter-row'), false);
    await page.evaluate(() => window.overlayRoot.activeElement.select());
    await press('Backspace');
    assert.ok(await visible('.wb-starter-row'));
    await press('Shift+Tab');
    assert.equal(await focused(), 'Last answer');
    await press('Enter');
    assert.equal(await page.evaluate(() => window.__webbrainOverlayUi.getStage()), 'overlay');
    await press('Escape');
    await send('WB_OVERLAY_TOGGLE');
    await page.clock.runFor(50);

    const more = '[aria-label="More options"][aria-expanded]';
    await click(more);
    assert.match(await focused(), /^Theme/);
    await press('ArrowDown');
    assert.equal(await focused(), 'Open full Side Panel');
    await press('Escape');
    assert.equal(await focused(), 'More options');
    assert.equal(await visible('.wb-bar-utilities [role="menu"]'), false);
    await press('Enter');
    await click('.wb-bar-utilities [aria-label^="Theme"]');
    assert.equal(await page.evaluate(() => window.__webbrainOverlayUi.getResolvedTheme()), 'dark');
    assert.equal(await visible('.wb-bar-utilities [role="menu"]'), false);
    await click('.wb-bar-input');
    await page.keyboard.insertText('Keep my draft');
    await page.evaluate(() => {
      window.browser.runtime.sendMessage = async msg => {
        if (msg.type === 'WB_OVERLAY_OPEN_SIDEPANEL') window.handoff = msg;
        return { ok: true };
      };
    });
    await click(more);
    await click('.wb-bar-utilities [aria-label="Open full Side Panel"]');
    assert.equal(await page.evaluate(() => window.handoff?.draftText), 'Keep my draft');
    assert.equal(await page.evaluate(() => window.__webbrainOverlayUi.getStage()), 'idle');
    assert.deepEqual(errors, []);
  });

  test(`${build}: completion effects share the closed overlay without taking focus or dismissing an answer`, async t => {
    const { page, send, errors } = await createOverlayPage(t, false);
    const play = effect => send('WB_COMPLETION_EFFECT', { effect });
    const host = page.locator('#webbrain-overlay-host');
    const effects = () => page.evaluate(() => Array.from(
      window.overlayRoot.querySelectorAll('canvas.completion-confetti'), canvas => canvas.dataset.effect));

    // The display preference for the bar is independent of the motion preference.
    assert.deepEqual(await play('paper'), { ok: true, shown: false });
    assert.equal(await host.isVisible(), false);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    assert.deepEqual(await play('paper'), { ok: true, shown: true });
    assert.deepEqual(await effects(), ['paper']);
    await page.waitForFunction(() => {
      const canvas = window.overlayRoot.querySelector('canvas.completion-confetti');
      return canvas?.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data.some(Boolean);
    }, null, { timeout: 4000 });
    assert.deepEqual(await page.evaluate(() => {
      const canvas = window.overlayRoot.querySelector('canvas.completion-confetti');
      return {
        stage: window.__webbrainOverlayUi.getStage(),
        closed: window.overlayRoot.host.shadowRoot === null,
        hidden: canvas.getAttribute('aria-hidden'),
        pointerEvents: getComputedStyle(canvas).pointerEvents,
        focus: document.activeElement.id,
        hit: document.elementFromPoint(16, 16)?.id,
        size: [canvas.clientWidth, canvas.clientHeight],
      };
    }), { stage: 'idle', closed: true, hidden: 'true', pointerEvents: 'none', focus: 'draft', hit: 'draft', size: [800, 600] });
    await send('WB_HIDE_FOR_TOOL_USE');
    assert.equal(await host.isVisible(), false);
    await play('random');
    assert.equal(await host.isVisible(), false, 'A replacement during capture must stay hidden');
    assert.match((await effects()).join(), /^(paper|stars|fireworks|aurora)$/);
    await send('WB_SHOW_AFTER_TOOL_USE');
    assert.equal(await host.isVisible(), true);
    await page.clock.fastForward(4000);
    assert.deepEqual(await effects(), []);
    assert.equal(await host.isVisible(), false);

    // The delayed close of a previous bar must not hide a new effect.
    await send('WB_OVERLAY_TOGGLE');
    await send('WB_OVERLAY_DISMISS');
    await play('stars');
    await page.clock.fastForward(350);
    assert.equal(await host.isVisible(), true);
    await send('WB_OVERLAY_RESUME', { requestId: 'task', question: 'Publish' });
    await send('WB_OVERLAY_RUN_COMPLETE', { requestId: 'task', ok: true, content: 'Published' });
    await page.keyboard.insertText('Follow-up draft');
    await play('fireworks');
    assert.deepEqual(await effects(), ['fireworks']);
    await page.clock.fastForward(4000);
    assert.deepEqual(await effects(), []);
    assert.equal(await host.isVisible(), true);
    assert.equal(await page.evaluate(() => window.__webbrainOverlayUi.getStage()), 'overlay');
    assert.equal(await page.evaluate(() => window.__webbrainOverlayUi.getFollowupInputValue()), 'Follow-up draft');
    await play('aurora');
    assert.deepEqual(await effects(), ['aurora']);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => !window.overlayRoot.querySelector('canvas.completion-confetti'), null, { timeout: 1500 });
    assert.equal(await host.isVisible(), true);
    assert.deepEqual(errors, []);
  });
}

test('overlay-ui adapts to host page light/dark theme, isolates Shadow DOM, and runs full Bar -> Thinking -> Overlay flow', async () => {
  const overlaySrc = readFileSync(chromeOverlayPath, 'utf8');
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
      : {}),
  });

  try {
    const createMockPage = async (html) => {
      const p = await browser.newPage({ viewport: { width: 1280, height: 800 } });
      await p.setContent(html);
      await p.evaluate(() => {
        window.__wbListeners = [];
        window.__wbSent = [];
        window.chrome = {
          runtime: {
            lastError: null,
            onMessage: {
              addListener(fn) { window.__wbListeners.push(fn); },
            },
            sendMessage(payload, cb) {
              window.__wbSent.push(payload);
              if (payload.type === 'WB_OVERLAY_GET_STATE') {
                cb?.({ ok: true, running: false });
                return;
              }
              if (payload.type === 'WB_OVERLAY_GET_SUGGESTIONS') {
                cb?.({
                  ok: true,
                  actions: [
                    { id: 'x-reply', label: 'Draft a reply', prompt: 'Draft a concise reply.', mode: 'ask' },
                    { id: 'x-summarize', label: 'Summarize this thread', prompt: 'Summarize this X thread.', mode: 'ask' },
                    {
                      id: 'x-download',
                      label: 'Download this video',
                      prompt: 'Download the video from this post.',
                      mode: 'act',
                      videoOptions: [
                        { id: 'dl-1080', label: 'Video up to 1080p', optionLabel: 'Video up to 1080p', prompt: 'Download 1080p video.', mode: 'act' },
                        { id: 'dl-audio', label: 'Audio only', optionLabel: 'Audio only', prompt: 'Download audio only.', mode: 'act' },
                      ],
                    },
                    {
                      id: 'share-page',
                      label: 'Share this…',
                      prompt: '',
                      mode: 'act',
                      shareOptions: [
                        { id: 'share-x', label: 'Share this on X', optionLabel: 'X', prompt: 'Draft a post for X.', mode: 'act' },
                        { id: 'share-bsky', label: 'Share this on Bluesky', optionLabel: 'Bluesky', prompt: 'Draft a post for Bluesky.', mode: 'act' },
                      ],
                    },
                  ],
                });
                return;
              }
              if (payload.type === 'WB_OVERLAY_CREATE_SHARE') {
                cb?.({ ok: true, id: 'shr-1', url: 'https://www.webbrain.one/s/shr-1', delete_token: 'tok-1' });
                return;
              }
              if (payload.type === 'WB_OVERLAY_DICTATION') {
                if (payload.op === 'toggle') {
                  cb?.({ ok: true, state: 'recording', label: 'Companion · Whisper' });
                  setTimeout(() => {
                    for (const fn of window.__wbListeners) {
                      fn({ type: 'WB_OVERLAY_DICTATION_EVENT', event: 'preview', label: 'Companion · Whisper', text: 'Summarize the benchmark' });
                    }
                  }, 25);
                  return;
                }
                if (payload.op === 'stop') {
                  cb?.({ ok: true, state: 'processing' });
                  setTimeout(() => {
                    for (const fn of window.__wbListeners) {
                      fn({ type: 'WB_OVERLAY_DICTATION_EVENT', event: 'final', text: 'Summarize the benchmark table' });
                    }
                  }, 30);
                  return;
                }
                cb?.({ ok: true, state: 'idle' });
                return;
              }
              if (payload.type === 'WB_OVERLAY_RUN') {
                setTimeout(() => {
                  for (const fn of window.__wbListeners) {
                    fn({
                      type: 'WB_OVERLAY_AGENT_UPDATE',
                      requestId: payload.requestId,
                      eventType: 'tool_call',
                      data: { name: 'read_page' },
                    });
                  }
                }, 40);
                setTimeout(() => {
                  cb?.({
                    ok: true,
                    content: '## Summary\n\n- **Plan:** Team is $79/mo annually.\n- Safe check: <img src=x onerror="window.__xss=1">\n\n[WebBrain Docs](https://www.webbrain.one/docs/websites/)',
                  });
                }, 140);
                return;
              }
              cb?.({ ok: true });
            },
          },
        };
      });
      await p.addScriptTag({ content: overlaySrc });
      return p;
    };

    // Firefox cannot open a closed sidebar from a content-script click. Keep
    // the draft editable while waiting for a trusted toolbar action.
    const gesturePage = await createMockPage('<main>Sidebar handoff</main>');
    await gesturePage.evaluate(() => {
      const runtime = window.chrome.runtime;
      const original = runtime.sendMessage;
      runtime.sendMessage = (msg, callback) => {
        if (msg.type !== 'WB_OVERLAY_DICTATION' && msg.type !== 'WB_OVERLAY_OPEN_SIDEPANEL') {
          return original(msg, callback);
        }
        window.__wbSent.push(msg);
        callback(window.sidebarOpen ? { ok: true } : { ok: false, manualRequired: true });
      };
      runtime.connect = ({ name }) => {
        window.portName = name;
        return {
          disconnect: () => { window.portName = ''; },
          onMessage: { addListener: fn => { window.sidebarReady = fn; } },
        };
      };
      for (const fn of window.__wbListeners) fn({ type: 'WB_OVERLAY_TOGGLE' }, {}, () => {});
    });
    await gesturePage.keyboard.type('Draft');
    await gesturePage.evaluate(() => window.__webbrainOverlayUi.clickMic());
    assert.match(await gesturePage.evaluate(() => window.__webbrainOverlayUi.getDictationText()), /toolbar.*microphone/);
    assert.equal(await gesturePage.evaluate(() => window.portName), 'wb-overlay-sidebar-gesture');
    await gesturePage.keyboard.press('Escape');
    assert.equal(await gesturePage.evaluate(() => window.portName), '');
    await gesturePage.evaluate(() => {
      window.sidebarReady({ ready: true });
      for (const fn of window.__wbListeners) fn({ type: 'WB_OVERLAY_TOGGLE' }, {}, () => {});
      window.__webbrainOverlayUi.clickSidePanelButton();
    });
    assert.match(await gesturePage.evaluate(() => window.__webbrainOverlayUi.getDictationText()), /Alt\+Shift\+W/);
    assert.equal(await gesturePage.evaluate(() => window.__webbrainOverlayUi.getBarInputValue()), 'Draft');
    await gesturePage.keyboard.type(' edited');
    await gesturePage.evaluate(() => {
      window.sidebarOpen = true;
      window.sidebarReady({ ready: true });
    });
    const transferred = await gesturePage.evaluate(() => ({
      stage: window.__webbrainOverlayUi.getStage(),
      drafts: window.__wbSent.filter(msg => msg.type === 'WB_OVERLAY_OPEN_SIDEPANEL').map(msg => msg.draftText),
      micRequests: window.__wbSent.filter(msg => msg.startDictation || msg.type === 'WB_OVERLAY_DICTATION').length,
    }));
    assert.deepEqual(transferred, { stage: 'idle', drafts: ['Draft', 'Draft edited'], micRequests: 1 });
    await gesturePage.close();

    const consentPage = await createMockPage('<main>First dictation</main>');
    await consentPage.evaluate(() => {
      const attach = Element.prototype.attachShadow;
      Element.prototype.attachShadow = function (options) {
        const root = attach.call(this, options);
        if (this.id === 'webbrain-overlay-host') window.consentRoot = root;
        return root;
      };
      const runtime = window.chrome.runtime;
      const original = runtime.sendMessage;
      runtime.sendMessage = (msg, callback) => {
        if (msg.type === 'WB_OVERLAY_DICTATION') return callback({ ok: true, needsSidePanelConsent: true });
        if (msg.type !== 'WB_OVERLAY_OPEN_SIDEPANEL') return original(msg, callback);
        window.__wbSent.push(msg);
        if (window.delayOpen) { window.finishOpen = callback; return; }
        callback({ ok: !!window.panelOpened });
      };
      for (const fn of window.__wbListeners) fn({ type: 'WB_OVERLAY_TOGGLE' }, {}, () => {});
    });
    await consentPage.keyboard.type('Keep');
    const mic = () => consentPage.evaluate(() => window.__webbrainOverlayUi.clickMic());
    const consentAction = selector => consentPage.evaluate(sel => window.consentRoot.querySelector(sel).click(), selector);
    await mic();
    await consentAction('.wb-dictation-action:not(.is-primary)');
    await consentPage.keyboard.type(' my draft');
    assert.equal(await consentPage.evaluate(() => window.__wbSent.some(m => m.startDictation)), false);
    await mic();
    await consentAction('.wb-dictation-action.is-primary');
    assert.equal(await consentPage.evaluate(() => window.__webbrainOverlayUi.getBarInputValue()), 'Keep my draft');
    assert.equal(await consentPage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'bar');
    await consentPage.evaluate(() => { window.delayOpen = true; });
    await mic();
    await consentAction('.wb-dictation-action.is-primary');
    await consentPage.keyboard.type(' edited');
    await consentPage.evaluate(() => {
      window.finishOpen({ ok: true });
      window.delayOpen = false;
      window.panelOpened = true;
    });
    assert.equal(await consentPage.evaluate(() => window.__webbrainOverlayUi.getBarInputValue()), 'Keep my draft edited');
    assert.equal(await consentPage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'bar');
    await mic();
    await consentAction('.wb-dictation-action.is-primary');
    assert.equal(await consentPage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'idle');
    const [original, retry] = await consentPage.evaluate(() => window.__wbSent.filter(m => m.startDictation).slice(-2));
    assert.equal(original.draftText, 'Keep my draft');
    assert.ok(original.voiceDraft.id);
    assert.deepEqual(retry, {
      type: 'WB_OVERLAY_OPEN_SIDEPANEL', handoff: false, startDictation: true, draftText: 'Keep my draft edited',
      voiceDraft: { id: original.voiceDraft.id, revision: original.voiceDraft.revision + 1 },
    });
    await consentPage.evaluate(() => {
      for (const fn of window.__wbListeners) fn({ type: 'WB_OVERLAY_TOGGLE' }, {}, () => {});
    });
    await consentPage.keyboard.type('Keep my draft');
    await mic();
    await consentAction('.wb-dictation-action.is-primary');
    assert.notEqual(await consentPage.evaluate(() => window.__wbSent.at(-1).voiceDraft.id), retry.voiceDraft.id);
    await consentPage.close();

    const filesPage = await createMockPage('<main>File reader</main>');
    await filesPage.evaluate(() => {
      const attach = Element.prototype.attachShadow;
      Element.prototype.attachShadow = function (options) {
        const root = attach.call(this, options);
        if (this.id === 'webbrain-overlay-host') window.fileRoot = root;
        return root;
      };
      for (const fn of window.__wbListeners) fn({ type: 'WB_OVERLAY_TOGGLE' }, {}, () => {});
      window.pickFile = name => {
        const input = fileRoot.querySelector('input[type=file]');
        const data = new DataTransfer();
        data.items.add(new File([name], name, { type: 'text/plain' }));
        input.files = data.files;
        input.dispatchEvent(new Event('change'));
      };
      pickFile('first.txt');
      pickFile('second.txt');
      fileRoot.activeElement.value = 'Read both files';
      fileRoot.activeElement.form.requestSubmit();
      fileRoot.activeElement.form.requestSubmit();
    });
    await filesPage.waitForFunction(() => window.__webbrainOverlayUi.getStage() === 'overlay');
    assert.deepEqual(await filesPage.evaluate(() => window.__wbSent
      .filter(msg => msg.type === 'WB_OVERLAY_RUN').map(msg => msg.attachments?.map(file => file.textContent))),
    [['first.txt', 'second.txt']], 'An immediate double submit waits for both files and sends once');
    await filesPage.evaluate(() => {
      pickFile('removed.txt');
      fileRoot.activeElement.value = '/reset';
      fileRoot.activeElement.form.requestSubmit();
    });
    await filesPage.waitForFunction(() => window.__webbrainOverlayUi.getStage() === 'bar');
    await filesPage.keyboard.type('Fresh prompt');
    await filesPage.keyboard.press('Enter');
    await filesPage.waitForFunction(() => window.__webbrainOverlayUi.getStage() === 'overlay');
    assert.equal(await filesPage.evaluate(() => window.__wbSent
      .filter(msg => msg.type === 'WB_OVERLAY_RUN').at(-1).attachments), undefined, 'Reset discards late file reads');
    await filesPage.close();

    // 1. Light host page -> resolves to Warm Cream light theme
    const lightPage = await createMockPage(`
      <!doctype html>
      <html>
        <body style="margin:0;background:#ffffff;color:#111827;min-height:100vh;padding:48px;font-family:sans-serif;">
          <h1>Light Editorial Page</h1>
          <p>Pricing and details for testing WebBrain adaptive overlay.</p>
        </body>
      </html>
    `);

    const lightState = await lightPage.evaluate(() => {
      for (const fn of window.__wbListeners) fn({ type: 'WB_OVERLAY_TOGGLE' }, {}, () => {});
      const host = document.getElementById('webbrain-overlay-host');
      return {
        stage: window.__webbrainOverlayUi.getStage(),
        theme: window.__webbrainOverlayUi.getResolvedTheme(),
        closedShadow: host.shadowRoot === null,
        decorated: window.__wbPageMonitorDecorations.has(host),
        hasAttachAndMic: window.__webbrainOverlayUi.hasAttachAndMic(),
        themeHasText: window.__webbrainOverlayUi.getThemeButtonHasText(),
      };
    });
    assert.equal(lightState.stage, 'bar');
    assert.equal(lightState.theme, 'light', 'Light webpage should select light (Warm Cream) overlay theme');
    assert.equal(lightState.closedShadow, true, 'Shadow root must stay closed');
    assert.equal(lightState.decorated, true, 'Host must be registered in __wbPageMonitorDecorations');
    assert.equal(lightState.hasAttachAndMic, true, 'Command bar should include attachment and microphone icons');
    assert.equal(lightState.themeHasText, false, 'Theme button should use an SVG icon instead of Auto/Dark text');

    await lightPage.waitForTimeout(30);
    const suggestionLabels = await lightPage.evaluate(() => window.__webbrainOverlayUi.getSuggestedLabels());
    assert.deepEqual(
      suggestionLabels,
      ['Draft a reply', 'Summarize this thread', 'Download this video', 'Share this…'],
      'Starter pills should render ALL 4 real Side Panel suggested actions including dropdown ones',
    );

    // Dropdown suggestions (videoOptions split chip & shareOptions chip) open upward menus and Esc closes dropdown first
    await lightPage.evaluate(() => window.__webbrainOverlayUi.openChipDropdown(0));
    const videoItems = await lightPage.evaluate(() => window.__webbrainOverlayUi.getOpenDropdownItems());
    assert.deepEqual(videoItems, ['Video up to 1080p', 'Audio only']);

    await lightPage.keyboard.press('Escape');
    const afterDropdownEsc = await lightPage.evaluate(() => ({
      stage: window.__webbrainOverlayUi.getStage(),
      openItems: window.__webbrainOverlayUi.getOpenDropdownItems(),
    }));
    assert.equal(afterDropdownEsc.stage, 'bar', 'Escape must close an open chip dropdown before closing the bar');
    assert.deepEqual(afterDropdownEsc.openItems, []);

    await lightPage.evaluate(() => window.__webbrainOverlayUi.openChipDropdown(1));
    const shareItems = await lightPage.evaluate(() => window.__webbrainOverlayUi.getOpenDropdownItems());
    assert.deepEqual(shareItems, ['X', 'Bluesky']);
    await lightPage.keyboard.press('Escape');

    // Clicking mic runs offscreen Whisper/Cloud dictation -> live preview -> second click inserts final transcript
    await lightPage.evaluate(() => window.__webbrainOverlayUi.clickMic());
    await lightPage.waitForTimeout(55);
    assert.equal(await lightPage.evaluate(() => window.__webbrainOverlayUi.getDictationText()), 'Summarize the benchmark');
    await lightPage.evaluate(() => window.__webbrainOverlayUi.clickMic());
    await lightPage.waitForTimeout(60);
    assert.equal(await lightPage.evaluate(() => window.__webbrainOverlayUi.getBarInputValue()), 'Summarize the benchmark table');

    // Unified Ctrl+Shift+Space from idle: short tap opens bar + starts mic, second tap stops & transcribes
    await lightPage.keyboard.press('Escape');
    assert.equal(await lightPage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'idle');
    await lightPage.evaluate(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ', ctrlKey: true, shiftKey: true, bubbles: true, cancelable: true }));
      window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space', key: ' ', ctrlKey: true, shiftKey: true, bubbles: true, cancelable: true }));
    });
    await lightPage.waitForTimeout(55);
    assert.equal(await lightPage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'bar');
    assert.equal(await lightPage.evaluate(() => window.__webbrainOverlayUi.getDictationText()), 'Summarize the benchmark');
    await lightPage.evaluate(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ', ctrlKey: true, shiftKey: true, bubbles: true, cancelable: true }));
      window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space', key: ' ', ctrlKey: true, shiftKey: true, bubbles: true, cancelable: true }));
    });
    await lightPage.waitForTimeout(60);
    assert.match(await lightPage.evaluate(() => window.__webbrainOverlayUi.getBarInputValue()), /Summarize the benchmark table/);

    // Unified Ctrl+Shift+Space push-to-talk: holding >= 350ms and releasing Space stops & transcribes automatically
    await lightPage.keyboard.press('Escape');
    assert.equal(await lightPage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'idle');
    await lightPage.evaluate(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ', ctrlKey: true, shiftKey: true, bubbles: true, cancelable: true }));
    });
    await lightPage.waitForTimeout(390);
    assert.equal(await lightPage.evaluate(() => window.__webbrainOverlayUi.getDictationText()), 'Summarize the benchmark');
    await lightPage.evaluate(() => {
      window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space', key: ' ', ctrlKey: true, shiftKey: true, bubbles: true, cancelable: true }));
    });
    await lightPage.waitForTimeout(60);
    assert.equal(await lightPage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'bar');
    assert.ok(
      await lightPage.evaluate(() => window.__wbSent.filter((m) => m.type === 'WB_OVERLAY_DICTATION' && m.op === 'stop').length >= 3),
      'Releasing Ctrl+Shift+Space after >=350ms hold must stop and transcribe dictation',
    );

    // Live host page switch to dark mode updates overlay theme automatically via MutationObserver
    await lightPage.evaluate(() => {
      document.body.style.background = '#0f172a';
      document.body.style.color = '#f8fafc';
    });
    await lightPage.waitForTimeout(280);
    const adaptedDark = await lightPage.evaluate(() => window.__webbrainOverlayUi.getResolvedTheme());
    assert.equal(adaptedDark, 'dark', 'Overlay should actively adapt to dark when host webpage switches to dark');

    // Screenshot hiding for Vision mode
    const vis = await lightPage.evaluate(() => {
      const host = document.getElementById('webbrain-overlay-host');
      for (const fn of window.__wbListeners) fn({ type: 'WB_HIDE_FOR_TOOL_USE' });
      const hiddenVis = host.style.visibility;
      for (const fn of window.__wbListeners) fn({ type: 'WB_SHOW_AFTER_TOOL_USE' });
      const restoredVis = host.style.visibility;
      return { hiddenVis, restoredVis };
    });
    assert.equal(vis.hiddenVis, 'hidden');
    assert.equal(vis.restoredVis, 'visible');
    await lightPage.close();

    // 2. Dark host page + submit prompt -> Thinking -> Overlay (with XSS safety)
    const darkPage = await createMockPage(`
      <!doctype html>
      <html>
        <body style="margin:0;background:#0b0f19;color:#f1f5f9;min-height:100vh;padding:48px;font-family:sans-serif;">
          <h1>Dark Docs Page</h1>
          <p>API reference on dark background.</p>
        </body>
      </html>
    `);

    const darkTheme = await darkPage.evaluate(() => {
      for (const fn of window.__wbListeners) fn({ type: 'WB_OVERLAY_TOGGLE' }, {}, () => {});
      return window.__webbrainOverlayUi.getResolvedTheme();
    });
    assert.equal(darkTheme, 'dark', 'Dark webpage should select dark glass overlay theme');

    // Type prompt and press Enter to trigger real Bar -> Thinking -> Overlay transition
    await darkPage.keyboard.type('Summarize this page');
    await darkPage.keyboard.press('Enter');

    await darkPage.waitForTimeout(25);
    const midRun = await darkPage.evaluate(() => ({
      stage: window.__webbrainOverlayUi.getStage(),
      ownsStop: window.__wbOverlayOwnsStopButton,
    }));
    assert.equal(midRun.stage, 'thinking');
    assert.equal(midRun.ownsStop, true);

    await darkPage.waitForTimeout(240);
    const finished = await darkPage.evaluate(() => ({
      stage: window.__webbrainOverlayUi.getStage(),
      ownsStop: window.__wbOverlayOwnsStopButton,
      xss: window.__xss || 0,
      runPayloads: window.__wbSent.filter(p => p.type === 'WB_OVERLAY_RUN').length,
    }));
    assert.equal(finished.stage, 'overlay');
    assert.equal(finished.ownsStop, false);
    assert.equal(finished.xss, 0, 'Markdown renderer must never execute injected HTML');
    assert.equal(finished.runPayloads, 1);

    // Share button toggles inline Share sheet inside the Overlay card
    await darkPage.evaluate(() => window.__webbrainOverlayUi.clickShare());
    assert.equal(await darkPage.evaluate(() => window.__webbrainOverlayUi.isShareViewOpen()), true);

    // First Escape closes the inline Share sheet; second Escape dismisses overlay back to idle
    await darkPage.keyboard.press('Escape');
    assert.equal(await darkPage.evaluate(() => window.__webbrainOverlayUi.isShareViewOpen()), false);
    assert.equal(await darkPage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'overlay');
    await darkPage.keyboard.press('Escape');
    const afterEsc = await darkPage.evaluate(() => window.__webbrainOverlayUi.getStage());
    assert.equal(afterEsc, 'idle');
    await darkPage.close();

    // 3. Scroll stability: scrolling up/down, clicking page, and hostile CSS transforms must NOT drop the bar
    const scrollPage = await createMockPage(`
      <!doctype html>
      <html style="transform: translateY(0px);">
        <body style="margin:0;background:#ffffff;color:#111827;min-height:4200px;padding:48px;font-family:sans-serif;">
          <div style="height:600px;background:#09090b;color:#fff;padding:32px;">Dark Hero Banner</div>
          <p id="mid-para" style="margin-top:900px;">Middle section of a very tall scrollable article.</p>
          <p id="low-para" style="margin-top:1600px;">Bottom section of the page.</p>
        </body>
      </html>
    `);
    await scrollPage.evaluate(() => {
      window.__pageKeyHits = 0;
      document.addEventListener('keydown', () => { window.__pageKeyHits += 1; });
      for (const fn of window.__wbListeners) fn({ type: 'WB_OVERLAY_TOGGLE' }, {}, () => {});
    });

    // Clicking on the page and scrolling up & down must keep the bottom Command Bar open & pinned
    await scrollPage.mouse.click(200, 120);
    await scrollPage.evaluate(() => {
      window.scrollTo(0, 1400);
      document.documentElement.classList.add('is-scrolled');
    });
    await scrollPage.waitForTimeout(240);
    await scrollPage.evaluate(() => {
      window.scrollTo(0, 350);
      document.documentElement.classList.remove('is-scrolled');
    });
    await scrollPage.waitForTimeout(240);

    const scrollCheck = await scrollPage.evaluate(() => {
      const host = document.getElementById('webbrain-overlay-host');
      const rect = host.getBoundingClientRect();
      return {
        stage: window.__webbrainOverlayUi.getStage(),
        theme: window.__webbrainOverlayUi.getResolvedTheme(),
        connected: host.isConnected,
        popoverOpen: typeof host.matches === 'function' ? host.matches(':popover-open') : true,
        hostHeight: Math.round(rect.height),
        hostTop: Math.round(rect.top),
        scrollY: Math.round(window.scrollY),
      };
    });
    assert.equal(scrollCheck.stage, 'bar', 'Scrolling and clicking page must not dismiss the bottom bar');
    assert.equal(scrollCheck.theme, 'light', 'Light page with dark hero banner must keep Warm Cream light theme while scrolling');
    assert.equal(scrollCheck.connected, true);
    assert.equal(scrollCheck.popoverOpen, true, 'Host should stay promoted in the Top Layer');
    assert.equal(scrollCheck.hostTop, 0, 'Host must stay viewport-locked at top:0 even with html transform');
    assert.equal(scrollCheck.hostHeight, 800);

    // Re-focusing and typing inside the bar must not leak keydowns to page shortcuts
    await scrollPage.evaluate(() => {
      for (const fn of window.__wbListeners) fn({ type: 'WB_OVERLAY_TOGGLE' }, {}, () => {});
      for (const fn of window.__wbListeners) fn({ type: 'WB_OVERLAY_TOGGLE' }, {}, () => {});
    });
    await scrollPage.keyboard.type('Check pricing');
    const keyLeak = await scrollPage.evaluate(() => window.__pageKeyHits);
    assert.equal(keyLeak, 0, 'Typing in overlay input must not trigger host-page keydown listeners');
    await scrollPage.close();

    // 4. View chat hands the live run straight to the Side Panel.
    const createLongRunPage = async () => {
      const p = await browser.newPage({ viewport: { width: 1280, height: 800 } });
      await p.setContent(`
        <!doctype html>
        <html>
          <body style="margin:0;background:#0b0f19;color:#f1f5f9;min-height:100vh;padding:48px;font-family:sans-serif;">
            <h1>Live Run Test Page</h1>
          </body>
        </html>
      `);
      await p.evaluate(() => {
        window.__wbListeners = [];
        window.__wbSent = [];
        window.__wbPendingRuns = new Map();
        window.chrome = {
          runtime: {
            lastError: null,
            onMessage: { addListener(fn) { window.__wbListeners.push(fn); } },
            sendMessage(payload, cb) {
              window.__wbSent.push(payload);
              if (payload.type === 'WB_OVERLAY_GET_STATE') {
                cb?.({ ok: true, running: false });
                return;
              }
              if (payload.type === 'WB_OVERLAY_GET_SUGGESTIONS') {
                cb?.({
                  ok: true,
                  actions: [
                    { id: 'x-reply', label: 'Draft a reply', prompt: 'Draft a concise reply.', mode: 'ask' },
                    { id: 'x-summarize', label: 'Summarize this thread', prompt: 'Summarize this X thread.', mode: 'ask' },
                    {
                      id: 'x-download',
                      label: 'Download this video',
                      prompt: 'Download the video from this post.',
                      mode: 'act',
                      videoOptions: [
                        { id: 'dl-1080', label: 'Video up to 1080p', optionLabel: 'Video up to 1080p', prompt: 'Download 1080p video.', mode: 'act' },
                        { id: 'dl-audio', label: 'Audio only', optionLabel: 'Audio only', prompt: 'Download audio only.', mode: 'act' },
                      ],
                    },
                    {
                      id: 'share-page',
                      label: 'Share this…',
                      prompt: '',
                      mode: 'act',
                      shareOptions: [
                        { id: 'share-x', label: 'Share this on X', optionLabel: 'X', prompt: 'Draft a post for X.', mode: 'act' },
                        { id: 'share-bsky', label: 'Share this on Bluesky', optionLabel: 'Bluesky', prompt: 'Draft a post for Bluesky.', mode: 'act' },
                      ],
                    },
                  ],
                });
                return;
              }
              if (payload.type === 'WB_OVERLAY_CREATE_SHARE') {
                cb?.({ ok: true, id: 'shr-1', url: 'https://www.webbrain.one/s/shr-1', delete_token: 'tok-1' });
                return;
              }
              if (payload.type === 'WB_OVERLAY_DICTATION') {
                if (payload.op === 'toggle') {
                  cb?.({ ok: true, state: 'recording', label: 'Companion · Whisper' });
                  setTimeout(() => {
                    for (const fn of window.__wbListeners) {
                      fn({ type: 'WB_OVERLAY_DICTATION_EVENT', event: 'preview', label: 'Companion · Whisper', text: 'Summarize the benchmark' });
                    }
                  }, 25);
                  return;
                }
                if (payload.op === 'stop') {
                  cb?.({ ok: true, state: 'processing' });
                  setTimeout(() => {
                    for (const fn of window.__wbListeners) {
                      fn({ type: 'WB_OVERLAY_DICTATION_EVENT', event: 'final', text: 'Summarize the benchmark table' });
                    }
                  }, 30);
                  return;
                }
                cb?.({ ok: true, state: 'idle' });
                return;
              }
              if (payload.type === 'WB_OVERLAY_RUN') {
                window.__wbPendingRuns.set(payload.requestId, { payload, cb });
                return;
              }
              cb?.({ ok: true });
            },
          },
        };
      });
      await p.addScriptTag({ content: overlaySrc });
      return p;
    };

    const runPage = await createLongRunPage();
    await runPage.evaluate(() => {
      for (const fn of window.__wbListeners) fn({ type: 'WB_OVERLAY_TOGGLE' }, {}, () => {});
    });
    await runPage.keyboard.type('Analyze all pricing tiers');
    await runPage.keyboard.press('Enter');
    await runPage.waitForTimeout(30);
    assert.equal(await runPage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'thinking');

    // Tool call auto_screenshot shows clean human label instead of raw underscores
    await runPage.evaluate(() => {
      const [reqId] = [...window.__wbPendingRuns.keys()];
      for (const fn of window.__wbListeners) {
        fn({
          type: 'WB_OVERLAY_AGENT_UPDATE',
          requestId: reqId,
          eventType: 'tool_call',
          data: { name: 'auto_screenshot' },
        });
      }
    });
    const labels = await runPage.evaluate(() => ({
      current: window.__webbrainOverlayUi.getThinkingLabel(),
      fallback: window.__webbrainOverlayUi.formatToolLabel('custom_browser_check'),
    }));
    assert.equal(labels.current, 'Inspecting page visuals…');
    assert.equal(labels.fallback, 'Running custom browser check…');

    const openPanelFromRun = async page => {
      await page.evaluate(() => window.__webbrainOverlayUi.clickThinkingStatus());
      assert.equal(await page.evaluate(() => window.__webbrainOverlayUi.getStage()), 'idle');
    };
    await openPanelFromRun(runPage);
    await runPage.waitForTimeout(40);
    const afterHandoff = await runPage.evaluate(() => ({
      stage: window.__webbrainOverlayUi.getStage(),
      ownsStop: window.__wbOverlayOwnsStopButton,
      openPanelCalls: window.__wbSent.filter((m) => m.type === 'WB_OVERLAY_OPEN_SIDEPANEL'),
      abortCalls: window.__wbSent.filter((m) => m.type === 'WB_OVERLAY_ABORT').length,
    }));
    assert.equal(afterHandoff.stage, 'idle');
    assert.equal(afterHandoff.ownsStop, false);
    assert.equal(afterHandoff.openPanelCalls.length, 1);
    assert.equal(afterHandoff.openPanelCalls[0].handoff, true);
    assert.equal(afterHandoff.abortCalls, 0, 'Opening Side Panel must hand off the live run, not abort it');

    // When that handed-off run finishes later, it must NOT pop the in-page overlay over the Side Panel
    await runPage.evaluate(() => {
      const [firstId, entry] = [...window.__wbPendingRuns.entries()][0];
      window.__wbPendingRuns.delete(firstId);
      entry.cb({ ok: true, content: 'Done inside Side Panel.' });
    });
    await runPage.waitForTimeout(30);
    assert.equal(await runPage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'idle');

    // WB_OVERLAY_DISMISS (e.g. disabling setting or toolbar handoff) closes cleanly without aborting
    await runPage.evaluate(() => {
      for (const fn of window.__wbListeners) fn({ type: 'WB_OVERLAY_TOGGLE' }, {}, () => {});
    });
    assert.equal(await runPage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'bar');
    await runPage.evaluate(() => {
      for (const fn of window.__wbListeners) fn({ type: 'WB_OVERLAY_DISMISS' }, {}, () => {});
    });
    assert.equal(await runPage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'idle');

    // 4b. Side Panel closed mid-run: WB_OVERLAY_RESUME brings the Thinking Capsule back (no orphan
    //     page-level Stop pill) and the finished answer still opens the overlay.
    const resumePage = await createLongRunPage();
    await resumePage.evaluate(() => {
      for (const fn of window.__wbListeners) fn({ type: 'WB_OVERLAY_TOGGLE' }, {}, () => {});
      const pageStop = document.createElement('div');
      pageStop.id = 'webbrain-agent-stop-container';
      pageStop.style.display = 'flex';
      document.body.appendChild(pageStop);
    });
    await resumePage.keyboard.type('Long task');
    await resumePage.keyboard.press('Enter');
    await resumePage.waitForTimeout(30);
    const resumeReqId = await resumePage.evaluate(() => [...window.__wbPendingRuns.keys()][0]);
    await openPanelFromRun(resumePage);
    await resumePage.waitForTimeout(40);
    assert.equal(await resumePage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'idle');
    // Events of a run owned by the Side Panel must not resurrect the overlay
    await resumePage.evaluate((reqId) => {
      for (const fn of window.__wbListeners) {
        fn({ type: 'WB_OVERLAY_AGENT_UPDATE', requestId: reqId, eventType: 'clarify', data: {} });
      }
    }, resumeReqId);
    assert.equal(await resumePage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'idle');
    await resumePage.evaluate((reqId) => {
      for (const fn of window.__wbListeners) {
        fn({ type: 'WB_OVERLAY_RESUME', requestId: reqId, question: 'Long task', mode: 'auto', uiMode: 'auto', statusLabel: 'Clicking element…' }, {}, () => {});
      }
    }, resumeReqId);
    const resumed = await resumePage.evaluate(() => ({
      stage: window.__webbrainOverlayUi.getStage(),
      label: window.__webbrainOverlayUi.getThinkingLabel(),
      pageStopDisplay: document.getElementById('webbrain-agent-stop-container').style.display,
      inlineRunning: window.__webbrainOverlayUi.isInlineFollowupRunning(),
    }));
    assert.equal(resumed.stage, 'thinking');
    assert.equal(resumed.label, 'Clicking element…');
    assert.equal(resumed.pageStopDisplay, 'none', 'Capsule must replace the page-level Stop pill');
    await resumePage.evaluate((reqId) => {
      for (const fn of window.__wbListeners) {
        fn({ type: 'WB_OVERLAY_RUN_COMPLETE', requestId: reqId, ok: true, content: 'Finished after panel closed.' });
      }
    }, resumeReqId);
    await resumePage.waitForTimeout(30);
    const afterResume = await resumePage.evaluate(() => ({
      stage: window.__webbrainOverlayUi.getStage(),
      body: window.__webbrainOverlayUi.getOverlayBodyText(),
    }));
    assert.equal(afterResume.stage, 'overlay');
    assert.match(afterResume.body, /Finished after panel closed\./);
    await resumePage.close();

    // 4c. Run finished after its Side Panel was closed (no RESUME seen): the result still opens the overlay
    const lateRunPage = await createLongRunPage();
    await lateRunPage.evaluate(() => {
      for (const fn of window.__wbListeners) fn({ type: 'WB_OVERLAY_TOGGLE' }, {}, () => {});
    });
    await lateRunPage.keyboard.type('Act task');
    await lateRunPage.keyboard.press('Enter');
    await lateRunPage.waitForTimeout(30);
    const lateReqId = await lateRunPage.evaluate(() => [...window.__wbPendingRuns.keys()][0]);
    await openPanelFromRun(lateRunPage);
    await lateRunPage.waitForTimeout(40);
    assert.equal(await lateRunPage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'idle');
    await lateRunPage.evaluate((reqId) => {
      for (const fn of window.__wbListeners) {
        fn({ type: 'WB_OVERLAY_RUN_COMPLETE', requestId: reqId, ok: true, content: 'Late act result.' });
      }
    }, lateReqId);
    await lateRunPage.waitForTimeout(30);
    assert.equal(await lateRunPage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'overlay');
    assert.match(await lateRunPage.evaluate(() => window.__webbrainOverlayUi.getOverlayBodyText()), /Late act result\./);
    await lateRunPage.close();

    // 5. Smart Auto mode, inline multi-turn follow-up, auto-retract on Act escalation,
    //    and in-overlay mic + attach controls
    const inlinePage = await createLongRunPage();
    await inlinePage.evaluate(() => {
      const attach = Element.prototype.attachShadow;
      Element.prototype.attachShadow = function (options) {
        const root = attach.call(this, options);
        if (this.id === 'webbrain-overlay-host') window.overlayRoot = root;
        return root;
      };
      for (const fn of window.__wbListeners) fn({ type: 'WB_OVERLAY_TOGGLE' }, {}, () => {});
      Element.prototype.attachShadow = attach;
    });
    const initialModeState = await inlinePage.evaluate(() => ({
      mode: window.__webbrainOverlayUi.getMode(),
      followupMode: window.__webbrainOverlayUi.getFollowupModeLabel(),
      followupSend: window.__webbrainOverlayUi.getFollowupSendLabel(),
      hasFollowupControls: window.__webbrainOverlayUi.hasFollowupAttachAndMic(),
    }));
    assert.equal(initialModeState.mode, 'auto', 'Overlay should default to smart Auto mode');
    assert.equal(initialModeState.followupMode, 'Auto');
    assert.equal(initialModeState.followupSend, 'Send follow-up');
    assert.equal(initialModeState.hasFollowupControls, true, 'Answer overlay footer must include attach, mic, and mode selector');
    assert.deepEqual(await inlinePage.evaluate(() => {
      const row = window.overlayRoot.querySelector('.wb-bar-row');
      return {
        sendAfterMode: !!row.querySelector('form .wb-mode-pill + .wb-send-btn'),
        utilities: [...row.querySelectorAll('.wb-bar-prism + .wb-bar-utilities button')]
          .map(button => button.getAttribute('aria-label').split(':')[0]),
      };
    }), { sendAfterMode: true, utilities: ['Quick settings', 'Open full Side Panel', 'Close WebBrain bar'] });

    // Initial prompt runs Bar -> Thinking -> Overlay with mode: 'auto'
    await inlinePage.keyboard.type('Summarize the announcement');
    await inlinePage.keyboard.press('Enter');
    await inlinePage.waitForTimeout(30);
    assert.equal(await inlinePage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'thinking');
    const firstRunPayload = await inlinePage.evaluate(() => {
      const [reqId, entry] = [...window.__wbPendingRuns.entries()][0];
      window.__wbPendingRuns.delete(reqId);
      entry.cb({ ok: true, content: 'First answer: WordPress plugin launched.' });
      return entry.payload;
    });
    assert.equal(firstRunPayload.mode, 'auto');
    assert.equal(firstRunPayload.uiMode, 'auto');
    await inlinePage.waitForTimeout(40);
    assert.equal(await inlinePage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'overlay');
    assert.deepEqual(await inlinePage.evaluate(() => {
      const dialog = window.overlayRoot.querySelector('.wb-overlay-card');
      return {
        actions: [...dialog.querySelectorAll('.wb-header-actions button')].map(button =>
          button.querySelector('svg') && button.getAttribute('aria-label')),
        question: dialog.querySelector('.wb-turn-question')?.textContent,
        answer: dialog.querySelector('.wb-turn-answer')?.textContent,
        answerActions: [...dialog.querySelectorAll('.wb-answer-actions button')].map(button => button.textContent),
        sendIcon: !!dialog.querySelector('.wb-followup-send svg'),
        hints: !!dialog.querySelector('.wb-followup-hints'),
      };
    }), {
      actions: ['Copy', 'Share', 'New chat', 'Quick settings', 'Side panel', 'Close'],
      question: 'Summarize the announcement',
      answer: 'First answer: WordPress plugin launched.',
      answerActions: ['Copy', 'Share'],
      sendIcon: true,
      hints: false,
    });

    // Voice input (Ctrl+Shift+Space) while in Answer Overlay stays in overlay and transcribes into followupInput
    await inlinePage.evaluate(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ', ctrlKey: true, shiftKey: true, bubbles: true, cancelable: true }));
      window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space', key: ' ', ctrlKey: true, shiftKey: true, bubbles: true, cancelable: true }));
    });
    await inlinePage.waitForTimeout(55);
    assert.equal(await inlinePage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'overlay');
    assert.equal(await inlinePage.evaluate(() => window.__webbrainOverlayUi.getDictationText()), 'Summarize the benchmark');
    await inlinePage.evaluate(() => window.__webbrainOverlayUi.clickFollowupMic());
    await inlinePage.waitForTimeout(60);
    assert.equal(await inlinePage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'overlay');
    assert.equal(await inlinePage.evaluate(() => window.__webbrainOverlayUi.getFollowupInputValue()), 'Summarize the benchmark table');

    // Submit follow-up in Auto mode -> STAYS INLINE inside overlay, streams live, shows Stop button
    await inlinePage.keyboard.press('Enter');
    await inlinePage.waitForTimeout(30);
    const duringInline = await inlinePage.evaluate(() => ({
      stage: window.__webbrainOverlayUi.getStage(),
      inlineRunning: window.__webbrainOverlayUi.isInlineFollowupRunning(),
      sendLabel: window.__webbrainOverlayUi.getFollowupSendLabel(),
      turns: window.__webbrainOverlayUi.getOverlayTurnCount(),
    }));
    assert.equal(duringInline.stage, 'overlay', 'Auto/Ask follow-up must stay inside the open Answer Overlay');
    assert.equal(duringInline.inlineRunning, true);
    assert.equal(duringInline.sendLabel, 'Stop generating');
    assert.equal(duringInline.turns, 2);

    // Use the agent's actual streaming protocol. The terminal callback must
    // not mask a lost delta or a duplicate partial answer on stream fallback.
    const streamed = await inlinePage.evaluate(() => {
      const [requestId] = window.__wbPendingRuns.keys();
      const emit = (eventType, data) => {
        for (const fn of window.__wbListeners) fn({ type: 'WB_OVERLAY_AGENT_UPDATE', requestId, eventType, data });
      };
      emit('text_delta', { content: 'Partial ' });
      emit('text_delta', { content: 'reply' });
      const partial = window.__webbrainOverlayUi.getOverlayBodyText();
      emit('response_retry', { retainPartial: true });
      const retained = window.__webbrainOverlayUi.getOverlayBodyText();
      emit('text_delta', { content: 'Second answer: ' });
      emit('text_delta', { content: 'all benchmarks' });
      const replaced = window.__webbrainOverlayUi.getOverlayBodyText();
      emit('text', { content: 'Current answer\n  ## Notes\nOne detail', replace: true });
      return { partial, retained, replaced, full: window.__webbrainOverlayUi.getOverlayBodyText() };
    });
    assert.match(streamed.partial, /Partial reply/);
    assert.match(streamed.retained, /Partial reply/);
    assert.doesNotMatch(streamed.replaced, /Partial reply/);
    assert.match(streamed.replaced, /Second answer: all benchmarks/);
    assert.match(streamed.full, /Current answerNotesOne detail/);
    await inlinePage.evaluate(() => {
      const [reqId, entry] = [...window.__wbPendingRuns.entries()][0];
      window.__wbPendingRuns.delete(reqId);
      entry.cb({ ok: true, content: [
        'Second answer: all benchmarks passed.',
        'https://example.com/results',
        '`https://example.com/code`',
        'javascript:alert(1)',
      ].join('\n\n') });
    });
    await inlinePage.waitForTimeout(40);
    const afterInline = await inlinePage.evaluate(() => ({
      stage: window.__webbrainOverlayUi.getStage(),
      inlineRunning: window.__webbrainOverlayUi.isInlineFollowupRunning(),
      sendLabel: window.__webbrainOverlayUi.getFollowupSendLabel(),
      turns: window.__webbrainOverlayUi.getOverlayTurnCount(),
      body: window.__webbrainOverlayUi.getOverlayBodyText(),
    }));
    assert.equal(afterInline.stage, 'overlay');
    assert.equal(afterInline.inlineRunning, false);
    assert.equal(afterInline.sendLabel, 'Send follow-up');
    assert.equal(afterInline.turns, 2);
    assert.match(afterInline.body, /First answer: WordPress plugin launched\./);
    assert.match(afterInline.body, /Second answer: all benchmarks passed\./);
    assert.deepEqual(await inlinePage.evaluate(() =>
      [...window.overlayRoot.querySelectorAll('.wb-turn-answer a')].map(a => [a.href, a.target, a.rel])),
    [['https://example.com/results', '_blank', 'noopener noreferrer']]);

    // Auto follow-up that escalates to Act (run_mode: 'act') auto-retracts to Thinking capsule, then re-opens Overlay
    await inlinePage.keyboard.type('Now post a similar update on LinkedIn');
    await inlinePage.keyboard.press('Enter');
    await inlinePage.waitForTimeout(30);
    assert.equal(await inlinePage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'overlay');
    await inlinePage.evaluate(() => {
      const [reqId] = [...window.__wbPendingRuns.keys()];
      for (const fn of window.__wbListeners) {
        fn({ type: 'WB_OVERLAY_AGENT_UPDATE', requestId: reqId, eventType: 'run_mode', data: { mode: 'act' } });
      }
    });
    await inlinePage.waitForTimeout(30);
    assert.equal(
      await inlinePage.evaluate(() => window.__webbrainOverlayUi.getStage()),
      'thinking',
      'Escalating an Auto follow-up to Act must automatically retract the overlay to the Thinking capsule',
    );
    await inlinePage.evaluate(() => {
      const [reqId, entry] = [...window.__wbPendingRuns.entries()][0];
      window.__wbPendingRuns.delete(reqId);
      entry.cb({ ok: true, content: 'Posted on LinkedIn successfully.' });
    });
    await inlinePage.waitForTimeout(40);
    assert.equal(await inlinePage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'overlay');
    assert.equal(await inlinePage.evaluate(() => window.__webbrainOverlayUi.getOverlayTurnCount()), 3);

    // Explicit Act mode selected in follow-up menu immediately retracts on submit
    await inlinePage.evaluate(() => window.__webbrainOverlayUi.setMode('act'));
    assert.equal(await inlinePage.evaluate(() => window.__webbrainOverlayUi.getFollowupModeLabel()), 'Act');
    assert.equal(await inlinePage.evaluate(() => window.__webbrainOverlayUi.getFollowupSendLabel()), 'Act');
    await inlinePage.keyboard.type('Click the share button');
    await inlinePage.keyboard.press('Enter');
    await inlinePage.waitForTimeout(30);
    assert.equal(await inlinePage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'thinking');
    await inlinePage.close();

    // 6. Cross-navigation restore via WB_OVERLAY_GET_STATE preserves Auto UI mode & turns
    const navPage = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await navPage.setContent('<!doctype html><html><body style="background:#ffffff;color:#111;">Bluesky Profile</body></html>');
    await navPage.evaluate(() => {
      window.__wbListeners = [];
      window.__wbSent = [];
      window.chrome = {
        runtime: {
          lastError: null,
          onMessage: { addListener(fn) { window.__wbListeners.push(fn); } },
          sendMessage(payload, cb) {
            window.__wbSent.push(payload);
            if (payload.type === 'WB_OVERLAY_GET_STATE') {
              cb?.({
                ok: true,
                running: false,
                openOverlay: true,
                question: 'Post this on Bluesky',
                mode: 'act',
                uiMode: 'auto',
                lastAnswer: 'Published on Bluesky.',
                turns: [{ requestId: 'ov-1', question: 'Post this on Bluesky', answer: 'Published on Bluesky.' }],
              });
              return;
            }
            cb?.({ ok: true });
          },
        },
      };
    });
    await navPage.addScriptTag({ content: overlaySrc });
    await navPage.waitForTimeout(60);
    const restored = await navPage.evaluate(() => ({
      stage: window.__webbrainOverlayUi.getStage(),
      mode: window.__webbrainOverlayUi.getMode(),
      followupMode: window.__webbrainOverlayUi.getFollowupModeLabel(),
      followupSend: window.__webbrainOverlayUi.getFollowupSendLabel(),
    }));
    assert.equal(restored.stage, 'overlay');
    assert.equal(restored.mode, 'auto', 'Restoring after cross-page Act run must preserve Auto selector instead of silently resetting to Ask');
    assert.equal(restored.followupMode, 'Auto');
    assert.equal(restored.followupSend, 'Send follow-up');
    await navPage.close();

    // 7. Hybrid slash commands, upward slash autocomplete, and unsent draft handoff to Side Panel
    const slashPage = await createLongRunPage();
    await slashPage.evaluate(() => {
      for (const fn of window.__wbListeners) fn({ type: 'WB_OVERLAY_TOGGLE' }, {}, () => {});
    });
    assert.equal(await slashPage.evaluate(() => window.__webbrainOverlayUi.getActiveBarModeButton()), 'auto');

    // Typing '/' opens upward slash autocomplete; typing 'sc' filters; ArrowDown/ArrowUp/Tab/Esc work cleanly
    await slashPage.keyboard.type('/');
    assert.equal(await slashPage.evaluate(() => window.__webbrainOverlayUi.isSlashMenuOpen()), true);
    await slashPage.keyboard.type('sc');
    const scItems = await slashPage.evaluate(() => window.__webbrainOverlayUi.getSlashMenuItems());
    assert.deepEqual(scItems.slice(0, 3), ['/schedule', '/screenshot', '/scratchpad']);
    await slashPage.keyboard.press('ArrowDown');
    assert.equal(await slashPage.evaluate(() => window.__webbrainOverlayUi.getSelectedSlashMenuItem()), '/screenshot');
    await slashPage.keyboard.press('ArrowUp');
    assert.equal(await slashPage.evaluate(() => window.__webbrainOverlayUi.getSelectedSlashMenuItem()), '/schedule');
    await slashPage.keyboard.press('Escape');
    assert.equal(await slashPage.evaluate(() => window.__webbrainOverlayUi.isSlashMenuOpen()), false);
    assert.equal(await slashPage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'bar', 'Escape must close slash menu before closing bar');

    // Clicking Side panel ↗ while a partial slash draft is in the Command Bar hands off draftText
    await slashPage.evaluate(() => window.__webbrainOverlayUi.clickSidePanelButton());
    await slashPage.waitForTimeout(30);
    const barDraftHandoff = await slashPage.evaluate(() => ({
      stage: window.__webbrainOverlayUi.getStage(),
      barVal: window.__webbrainOverlayUi.getBarInputValue(),
      msg: window.__wbSent.filter((m) => m.type === 'WB_OVERLAY_OPEN_SIDEPANEL').at(-1),
    }));
    assert.equal(barDraftHandoff.stage, 'idle');
    assert.equal(barDraftHandoff.barVal, '');
    assert.equal(barDraftHandoff.msg.draftText, '/sc');
    assert.equal(barDraftHandoff.msg.commandText, undefined);

    // Re-open bar: Tab completion inserts command + space; bare /act switches bar mode pill (.is-on)
    await slashPage.evaluate(() => {
      for (const fn of window.__wbListeners) fn({ type: 'WB_OVERLAY_TOGGLE' }, {}, () => {});
    });
    await slashPage.keyboard.type('/ac');
    await slashPage.keyboard.press('Tab');
    assert.equal(await slashPage.evaluate(() => window.__webbrainOverlayUi.getBarInputValue()), '/act ');
    assert.equal(await slashPage.evaluate(() => window.__webbrainOverlayUi.isSlashMenuOpen()), false);
    await slashPage.keyboard.press('Enter');
    await slashPage.waitForTimeout(20);
    assert.equal(await slashPage.evaluate(() => window.__webbrainOverlayUi.getMode()), 'act');
    assert.equal(await slashPage.evaluate(() => window.__webbrainOverlayUi.getActiveBarModeButton()), 'act');
    assert.equal(await slashPage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'bar');

    // Local /dev <prompt> runs in overlay with mode: 'dev' and stripped prompt
    await slashPage.keyboard.type('/dev check console errors');
    await slashPage.keyboard.press('Enter');
    await slashPage.waitForTimeout(30);
    assert.equal(await slashPage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'thinking');
    const devPayload = await slashPage.evaluate(() => {
      const [reqId, entry] = [...window.__wbPendingRuns.entries()][0];
      window.__wbPendingRuns.delete(reqId);
      entry.cb({ ok: true, content: 'No console errors detected.' });
      return entry.payload;
    });
    assert.equal(devPayload.mode, 'dev');
    assert.equal(devPayload.text, 'check console errors');
    await slashPage.waitForTimeout(40);
    assert.equal(await slashPage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'overlay');

    // Inside Answer Overlay: '/' autocomplete works in followupInput AND /plan <prompt> stays inline with ask mode
    await slashPage.keyboard.type('/pl');
    assert.equal(await slashPage.evaluate(() => window.__webbrainOverlayUi.isSlashMenuOpen()), true);
    await slashPage.keyboard.press('Enter'); // partial prefix completes to '/plan '
    assert.equal(await slashPage.evaluate(() => window.__webbrainOverlayUi.getFollowupInputValue()), '/plan ');
    await slashPage.keyboard.type('migrate to MV3');
    await slashPage.keyboard.press('Enter');
    await slashPage.waitForTimeout(30);
    assert.equal(await slashPage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'overlay', '/plan follow-up should run inline inside Answer Overlay');
    const planPayload = await slashPage.evaluate(() => {
      const [reqId, entry] = [...window.__wbPendingRuns.entries()][0];
      window.__wbPendingRuns.delete(reqId);
      entry.cb({ ok: true, content: '1. Audit manifest\n2. Migrate service worker' });
      return entry.payload;
    });
    assert.equal(planPayload.mode, 'ask');
    assert.equal(planPayload.text, 'Plan the following step by step: migrate to MV3');
    await slashPage.waitForTimeout(40);
    assert.equal(await slashPage.evaluate(() => window.__webbrainOverlayUi.getOverlayTurnCount()), 2);

    // Local /ask <prompt> in Answer Overlay stays inline with mode: 'ask'
    await slashPage.keyboard.type('/ask list only step 1');
    await slashPage.keyboard.press('Enter');
    await slashPage.waitForTimeout(30);
    assert.equal(await slashPage.evaluate(() => window.__webbrainOverlayUi.getStage()), 'overlay');
    const askPayload = await slashPage.evaluate(() => {
      const [reqId, entry] = [...window.__wbPendingRuns.entries()][0];
      window.__wbPendingRuns.delete(reqId);
      entry.cb({ ok: true, content: 'Step 1: Audit manifest.' });
      return entry.payload;
    });
    assert.equal(askPayload.mode, 'ask');
    assert.equal(askPayload.text, 'list only step 1');
    await slashPage.waitForTimeout(40);

    // Unsent draft inside Answer Overlay follow-up input transfers on Side panel ↗ click
    await slashPage.keyboard.type('draft follow-up note');
    await slashPage.evaluate(() => window.__webbrainOverlayUi.clickSidePanelButton());
    await slashPage.waitForTimeout(30);
    const followupDraftHandoff = await slashPage.evaluate(() => ({
      stage: window.__webbrainOverlayUi.getStage(),
      followupVal: window.__webbrainOverlayUi.getFollowupInputValue(),
      msg: window.__wbSent.filter((m) => m.type === 'WB_OVERLAY_OPEN_SIDEPANEL').at(-1),
    }));
    assert.equal(followupDraftHandoff.stage, 'idle');
    assert.equal(followupDraftHandoff.followupVal, '');
    assert.equal(followupDraftHandoff.msg.draftText, 'draft follow-up note');

    // Help opens inline. Its follow-up box can reset the conversation directly.
    await slashPage.evaluate(() => {
      for (const fn of window.__wbListeners) fn({ type: 'WB_OVERLAY_TOGGLE' }, {}, () => {});
    });
    await slashPage.keyboard.type('/help');
    await slashPage.keyboard.press('Enter');
    await slashPage.waitForTimeout(30);
    const help = await slashPage.evaluate(() => ({
      stage: window.__webbrainOverlayUi.getStage(),
      body: window.__webbrainOverlayUi.getOverlayBodyText(),
      handoffs: window.__wbSent.filter((m) => m.type === 'WB_OVERLAY_OPEN_SIDEPANEL').length,
    }));
    assert.equal(help.stage, 'overlay');
    assert.match(help.body, /\/progress/);
    assert.equal(help.handoffs, 2, 'only the two explicit draft transfers should open the panel');

    // Local /reset clears conversation via WB_OVERLAY_CLEAR and returns to Command Bar
    await slashPage.keyboard.type('/reset');
    await slashPage.keyboard.press('Enter');
    await slashPage.waitForTimeout(40);
    const afterReset = await slashPage.evaluate(() => ({
      stage: window.__webbrainOverlayUi.getStage(),
      clears: window.__wbSent.filter((m) => m.type === 'WB_OVERLAY_CLEAR').length,
      barVal: window.__webbrainOverlayUi.getBarInputValue(),
    }));
    assert.equal(afterReset.stage, 'bar');
    assert.ok(afterReset.clears >= 1, '/reset must send WB_OVERLAY_CLEAR');
    assert.equal(afterReset.barVal, '');
    await slashPage.close();

    await runPage.close();
  } finally {
    await browser.close();
  }
});

test('overlay settings and onboarding shortcuts are localized in both builds', async () => {
  const { LANGUAGES } = await import('../src/chrome/src/ui/i18n.js');
  const { inPageOverlayEnglish, inPageOverlayTranslations } = await import('../src/chrome/src/ui/locales/in-page-overlay-copy.mjs');
  const firefox = await import('../src/firefox/src/ui/locales/in-page-overlay-copy.mjs');
  assert.deepEqual(inPageOverlayEnglish, firefox.inPageOverlayEnglish);
  assert.deepEqual(inPageOverlayTranslations, firefox.inPageOverlayTranslations);
  const keycaps = html => [...html.matchAll(/<kbd>([^<]+)<\/kbd>/g)].map(match => match[1]);
  for (const { code } of LANGUAGES) {
    const copy = code === 'en' ? inPageOverlayEnglish : inPageOverlayTranslations[code];
    for (const [key, value] of Object.entries(inPageOverlayEnglish)) {
      assert.ok(copy?.[key]?.trim(), `${code} is missing ${key}`);
      if (code !== 'en') assert.notEqual(copy[key], value, `${code} still uses English for ${key}`);
    }
    assert.deepEqual(keycaps(copy['overlay.onboarding.voice_hint_html']), ['Ctrl', 'Shift', 'Space']);
    assert.deepEqual(keycaps(copy['overlay.onboarding.firefox_shortcuts_html']), ['Alt', 'Shift', 'W', 'Ctrl', 'Shift', 'Space']);
  }
});

test('in-page overlay setting defaults to enabled and sidepanel hydrates overlay turns on handoff', () => {
  for (const browserName of ['chrome', 'firefox']) {
    const html = readFileSync(path.join(root, `src/${browserName}/src/ui/settings.html`), 'utf8');
    const js = readFileSync(path.join(root, `src/${browserName}/src/ui/settings.js`), 'utf8');
    const cfg = readFileSync(path.join(root, `src/${browserName}/src/config-transfer.js`), 'utf8');
    const bg = readFileSync(path.join(root, `src/${browserName}/src/background.js`), 'utf8');
    const sp = readFileSync(path.join(root, `src/${browserName}/src/ui/sidepanel.js`), 'utf8');
    const manifest = JSON.parse(readFileSync(path.join(root, `src/${browserName}/manifest.json`), 'utf8'));
    const installHtml = readFileSync(path.join(root, `src/${browserName}/src/ui/install.html`), 'utf8');
    assert.match(html, /id="toggle-in-page-overlay"\s+checked/, `${browserName}: Settings toggle must be checked by default`);
    assert.match(html, /data-i18n="st\.speech\.shortcut\.desc"/, `${browserName}: Speech settings must document Ctrl+Shift+Space shortcut`);
    assert.match(installHtml, /id="voice-shortcut-hint"/, `${browserName}: onboarding install page must document unified Ctrl+Shift+Space shortcut`);
    assert.match(js, /inPageOverlayEnabled\s*!==\s*false/, `${browserName}: Settings JS must default inPageOverlayEnabled to true`);
    assert.match(cfg, /inPageOverlayEnabled:\s*true/, `${browserName}: config-transfer must default inPageOverlayEnabled to true`);
    assert.match(bg, /IN_PAGE_OVERLAY_SETTING_KEY\s*=\s*'inPageOverlayEnabled'/, `${browserName}: background must read inPageOverlayEnabled`);
    assert.match(bg, /!inPageOverlayEnabled\s*\|\|\s*!canUseInPageOverlayUrl/, `${browserName}: disabling setting must fall back synchronously to Side Panel`);
    assert.match(bg, /overlayTurns:/, `${browserName}: agent_run_state must expose overlayTurns for Side Panel handoff`);
    assert.match(bg, /pendingSidepanelHandoff/, `${browserName}: WB_OVERLAY_OPEN_SIDEPANEL must store pendingSidepanelHandoff for cold Side Panel launch`);
    assert.match(bg, /overlayHandoff,/, `${browserName}: agent_run_state must return overlayHandoff`);
    assert.match(bg, /action:[\s\S]{0,120}'overlay_handoff'/, `${browserName}: background must dispatch live overlay_handoff to open Side Panel`);
    assert.match(bg, /WB_OVERLAY_GET_SUGGESTIONS/, `${browserName}: background must serve real Side Panel suggested actions`);
    assert.match(bg, /WB_OVERLAY_CREATE_SHARE/, `${browserName}: background must support Share link creation from overlay`);
    assert.match(bg, /WB_OVERLAY_DICTATION/, `${browserName}: background must bridge Whisper/Cloud dictation for overlay`);
    assert.match(bg, /command === 'overlay-voice'/, `${browserName}: background commands must handle overlay-voice`);
    assert.match(bg, /CONTEXT_MENU_ACTION_OPEN_SIDEPANEL_ID/, `${browserName}: toolbar icon right-click menu must offer direct Side Panel open`);
    assert.match(sp, /data-overlay-turn-id/, `${browserName}: sidepanel applyActiveRunState must hydrate original overlay user prompts`);
    assert.match(sp, /function hydrateOverlayTurnsIntoPanel\(/, `${browserName}: sidepanel must hydrate overlay turns on both cold and live handoff`);
    assert.match(sp, /function applyOverlaySidePanelHandoff\(/, `${browserName}: sidepanel must apply overlay command/draft handoffs`);
    assert.match(sp, /consumedOverlayHandoffIds/, `${browserName}: sidepanel must deduplicate overlay handoffs by id`);
    assert.match(sp, /draftText\.trimStart\(\)\.startsWith\('\/'\)/, `${browserName}: sidepanel must open slash autocomplete for handed-off slash drafts`);
    assert.match(sp, /start_dictation/, `${browserName}: sidepanel must support dictation handoff from overlay`);
    assert.ok(manifest.commands['overlay-voice'], `${browserName}: manifest must declare overlay-voice command`);
    if (browserName === 'chrome') {
      assert.equal(manifest.commands['overlay-voice'].suggested_key, undefined, 'Chrome must keep suggested_key count <= 4');
      assert.ok(Object.values(manifest.commands).filter((c) => c.suggested_key).length <= 4);
    } else {
      assert.equal(manifest.commands._execute_browser_action?.suggested_key?.default, 'Alt+Shift+W');
      assert.equal(manifest.commands['overlay-voice']?.suggested_key?.default, 'Ctrl+Shift+Space');
      assert.equal(manifest.commands['overlay-voice']?.suggested_key?.mac, 'MacCtrl+Shift+Space');
    }
    assert.match(JSON.stringify(manifest), /icons\/icon128\.png/, `${browserName}: manifest must expose real WebBrain logo for overlay`);
  }
  const offscreenHtml = readFileSync(path.join(root, 'src/chrome/src/offscreen/offscreen.html'), 'utf8');
  assert.match(offscreenHtml, /dictation-host\.js/, 'Chrome offscreen.html must load dictation-host.js');

  const chromeBg = readFileSync(chromeBgPath, 'utf8');
  assert.match(
    chromeBg,
    /const ownsActive = activeOverlayDictationTab === tabId;[\s\S]*?if\s*\(!ownsActive && !ownsPending && activeOverlayDictationTab != null\)/,
    'Non-owning tabs must not cancel another tab’s active offscreen dictation',
  );
  assert.match(
    chromeBg,
    /if\s*\(op === 'stop' \|\| \(op === 'toggle' && activeOverlayDictationTab === tabId\)\)\s*\{\s*if\s*\(activeOverlayDictationTab != null && activeOverlayDictationTab !== tabId\)/,
    'Non-owning tabs must not stop another tab’s active offscreen dictation',
  );

  const dictationHost = readFileSync(path.join(root, 'src/chrome/src/offscreen/dictation-host.js'), 'utf8');
  assert.match(
    dictationHost,
    /cancelSession\(previousTabId != null && Number\(previousTabId\) !== Number\(msg\.tabId\)\)/,
    'Replacing an active dictation session on another tab must notify the previous owner',
  );
  assert.match(
    dictationHost,
    /if\s*\(msg\.tabId != null && active && Number\(active\.tabId\) !== Number\(msg\.tabId\)\)/,
    'Offscreen dictation host must ignore stop/cancel from non-owning tabs',
  );
});

test('background offscreen dictation scopes stop/cancel to owning tab and notifies displaced tab', async () => {
  const bgSrc = readFileSync(chromeBgPath, 'utf8');
  const startIdx = bgSrc.indexOf("if (msg.target === 'background' && msg.action === 'overlay_dictation_event')");
  const endIdx = bgSrc.indexOf("if (msg.type === 'WB_OVERLAY_OPEN_SIDEPANEL')", startIdx);
  assert.ok(startIdx > 0 && endIdx > startIdx, 'Could not locate WB_OVERLAY_DICTATION handler in background.js');
  const handlerBody = bgSrc.slice(startIdx, endIdx);

  const offscreenUrl = 'chrome-extension://test-id/src/offscreen/offscreen.html';
  const offscreenCalls = [];
  const tabMessages = [];
  let offscreenActiveTab = null;
  let listener, settingsChanged, tabRemoved;

  const chromeMock = {
    runtime: {
      getURL: (p) => `chrome-extension://test-id/${p}`,
      sendMessage: async (msg) => {
        if (msg?.target === 'offscreen-dictation') {
          offscreenCalls.push(msg);
          if (msg.action === 'start') {
            if (offscreenActiveTab != null && offscreenActiveTab !== msg.tabId) {
              const prev = offscreenActiveTab;
              offscreenActiveTab = null;
              listener(
                { target: 'background', action: 'overlay_dictation_event', tabId: prev, event: 'cancelled' },
                { url: offscreenUrl },
                () => {},
              );
            }
            offscreenActiveTab = msg.tabId;
            return { ok: true, state: 'recording', label: 'Companion · Whisper' };
          }
          if (msg.action === 'stop') {
            if (msg.tabId != null && offscreenActiveTab !== msg.tabId) return { ok: false, ignored: true };
            return { ok: true, state: 'processing' };
          }
          if (msg.action === 'cancel') {
            if (msg.tabId != null && offscreenActiveTab !== msg.tabId) return { ok: false, ignored: true };
            offscreenActiveTab = null;
            return { ok: true };
          }
        }
        return { ok: true };
      },
    },
    tabs: {
      sendMessage: async (tabId, payload) => {
        tabMessages.push({ tabId, payload });
      },
    },
    offscreen: {
      hasDocument: async () => true,
    },
    storage: {
      onChanged: { addListener(fn) { settingsChanged = fn; } },
      local: {
        get: async () => ({ voiceInputEnabled: true, dictationEngine: 'companion', providers: {} }),
      },
    },
  };

  const buildListener = new Function(
    'dictationEngineFor', 'chrome', 'ensureOffscreen', 'openMicPermissionPopupFromBackground', 'providerManager', 'overlayStateByTab', 'activeOverlayTabs', 'onTabRemoved',
    `
      ${bgSrc.slice(bgSrc.indexOf('let activeOverlayDictationTab'), bgSrc.indexOf('function openMicPermissionPopupFromBackground'))}
      onTabRemoved(cancelOverlayDictationForTab);
      return function handleMessage(msg, sender, sendResponse) {
        ${handlerBody}
        return false;
      };
    `,
  );
  const newWorker = () => buildListener(
    dictationEngineFor, chromeMock,
    async () => {},
    async () => false,
    { init: async () => {}, getAll: () => ({}) },
    new Map(),
    new Set(),
    fn => { tabRemoved = fn; },
  );
  listener = newWorker();

  const sendFromTab = (tabId, msg) => new Promise((resolve) => {
    listener(msg, { tab: { id: tabId }, frameId: 0 }, (res) => resolve(res));
  });

  // 1. Tab 101 starts dictation
  const startA = await sendFromTab(101, { type: 'WB_OVERLAY_DICTATION', op: 'toggle' });
  assert.equal(startA.ok, true);
  assert.equal(startA.state, 'recording');

  // 2. Non-owning Tab 202 cannot cancel or stop Tab 101's dictation
  const cancelFromB = await sendFromTab(202, { type: 'WB_OVERLAY_DICTATION', op: 'cancel' });
  const stopFromB = await sendFromTab(202, { type: 'WB_OVERLAY_DICTATION', op: 'stop' });
  assert.equal(cancelFromB.ignored, true);
  assert.equal(stopFromB.ignored, true);
  assert.equal(offscreenCalls.filter((c) => c.action === 'cancel' || c.action === 'stop').length, 0);

  // 3. Tab 202 starts its own dictation -> Tab 101 receives cancelled event
  const startB = await sendFromTab(202, { type: 'WB_OVERLAY_DICTATION', op: 'toggle' });
  assert.equal(startB.ok, true);
  assert.ok(
    tabMessages.some((m) => m.tabId === 101 && m.payload.type === 'WB_OVERLAY_DICTATION_EVENT' && m.payload.event === 'cancelled'),
    'Previous owning tab must be notified when replaced by another tab',
  );

  // 4. Stale Tab 101 cannot cancel or stop Tab 202's dictation
  const staleCancelA = await sendFromTab(101, { type: 'WB_OVERLAY_DICTATION', op: 'cancel' });
  const staleStopA = await sendFromTab(101, { type: 'WB_OVERLAY_DICTATION', op: 'stop' });
  assert.equal(staleCancelA.ignored, true);
  assert.equal(staleStopA.ignored, true);
  assert.equal(offscreenActiveTab, 202);

  // 5. Owning Tab 202 can stop its own dictation with tabId scoped
  const stopOwnerB = await sendFromTab(202, { type: 'WB_OVERLAY_DICTATION', op: 'stop' });
  assert.equal(stopOwnerB.ok, true);
  assert.equal(stopOwnerB.state, 'processing');
  assert.ok(offscreenCalls.some((c) => c.action === 'stop' && c.tabId === 202));

  // The default route carries no provider config or device identifiers.
  chromeMock.storage.local.get = async () => ({ wbLocale: 'en', tinyasrDictationLanguage: 'tr' });
  assert.equal((await sendFromTab(303, { type: 'WB_OVERLAY_DICTATION' })).ok, true);
  assert.deepEqual(offscreenCalls.at(-1), {
    target: 'offscreen-dictation', action: 'start', tabId: 303,
    engine: 'tinyasr', tinyasrLanguage: 'tr', locale: 'en',
  });
  chromeMock.storage.local.get = async () => ({
    dictationEngine: 'tinyasr', transcriptionModel: { apiKey: 'private' }, wbLocale: 'en', tinyasrDictationLanguage: 'tr',
  });
  assert.equal((await sendFromTab(404, { type: 'WB_OVERLAY_DICTATION' })).ok, true);
  assert.deepEqual(offscreenCalls.at(-1), { ...offscreenCalls.at(-2), tabId: 404 });

  settingsChanged({ dictationEngine: { newValue: 'auto' } }, 'local');
  assert.equal(offscreenCalls.at(-1).action, 'cancel', 'changing engines stops the old recording');
  assert.equal(offscreenActiveTab, null);

  // A long preview-free local recording can outlive the MV3 service worker.
  // Restart just the background listener, retaining the offscreen session.
  const start = { type: 'WB_OVERLAY_DICTATION', op: 'toggle' };
  for (const op of ['stop', 'cancel']) {
    assert.equal((await sendFromTab(404, start)).state, 'recording');
    listener = newWorker();
    const control = { type: 'WB_OVERLAY_DICTATION', op, tabId: 404 };
    assert.equal((await sendFromTab(505, control)).ignored, true, 'use the sender tab even after restart');
    assert.equal(offscreenActiveTab, 404);
    const result = await sendFromTab(404, control);
    assert.equal(result.ok, true);
    assert.equal(offscreenCalls.at(-1).action, op);
    assert.equal(offscreenCalls.at(-1).tabId, 404);
    if (op === 'stop') assert.equal(result.state, 'processing');
    else assert.equal(offscreenActiveTab, null);
  }
  await sendFromTab(404, start);
  listener = newWorker();
  await tabRemoved(505);
  assert.equal(offscreenActiveTab, 404);
  await tabRemoved(404);
  assert.equal(offscreenActiveTab, null, 'closing the owner tab must release the microphone after restart');
});

function sidePanelHandoffHandler(file, dependencies) {
  const bg = readFileSync(file, 'utf8');
  return new Function(...Object.keys(dependencies), `
    return function(msg, sender, sendResponse) {
      ${bg.slice(bg.indexOf("if (msg.type === 'WB_OVERLAY_OPEN_SIDEPANEL')"), bg.indexOf("if (msg.type === 'WB_OVERLAY_CREATE_SHARE')"))}
    };
  `)(...Object.values(dependencies));
}

test('Firefox checks the sidebar and ignores late results after Stop or a new request', async () => {
  const state = { requestId: 'running', turns: [] };
  const active = new Set([5]), messages = [];
  let visible = false;
  const listener = sidePanelHandoffHandler(firefoxBgPath, {
    browser: { runtime: { sendMessage: async m => messages.push(m) }, sidebarAction: { isOpen: async () => visible } },
    overlayStateByTab: new Map([[5, state]]), activeOverlayTabs: active,
  });
  const open = () => listener({ type: 'WB_OVERLAY_OPEN_SIDEPANEL', handoff: true }, { tab: { id: 5, windowId: 7 }, frameId: 0 });
  assert.equal((await open()).manualRequired, true);
  visible = true;
  const stopped = open();
  state.aborted = true;
  assert.equal((await stopped).cancelled, true);
  state.aborted = false;
  const stale = open();
  state.requestId = 'next';
  assert.equal((await stale).cancelled, true);
  assert.deepEqual(messages, []);
  assert.equal(active.has(5), true);
  assert.equal((await open()).ok, true);
  assert.equal(active.has(5), false);
  assert.equal(messages.length, 1);
});

test('Chrome keeps ownership of a live floating run until the side panel opens', async () => {
  const state = { requestId: 'running', turns: [{ requestId: 'running', question: 'Check the page' }] };
  const active = new Set([5]), messages = [];
  let visible = false, opens = 0, settle;
  const listener = sidePanelHandoffHandler(chromeBgPath, {
    chrome: { runtime: { sendMessage: async m => messages.push(m) } },
    overlayStateByTab: new Map([[5, state]]), activeOverlayTabs: active,
    sidePanelPresence: { isVisibleInWindow: () => visible },
    openSidePanelSynchronously: () => new Promise((resolve, reject) => {
      opens++;
      settle = { resolve, reject };
    }),
  });
  const open = () => new Promise(resolve => listener({ type: 'WB_OVERLAY_OPEN_SIDEPANEL', handoff: true },
    { tab: { id: 5, windowId: 7 }, frameId: 0 }, resolve));
  const first = open();
  assert.equal(opens, 1);
  assert.equal(active.has(5), true);
  settle.reject(Error('Cannot open panel'));
  assert.equal((await first).ok, false);
  assert.equal(active.has(5), true);
  assert.deepEqual(messages, []);
  const stale = open();
  state.aborted = true;
  settle.resolve();
  assert.equal((await stale).cancelled, true);
  assert.deepEqual(messages, []);
  state.aborted = false;
  const second = open();
  settle.resolve();
  assert.equal((await second).ok, true);
  assert.equal(active.has(5), false);
  assert.equal(state.handedOffToSidePanel, true);
  assert.equal(messages[0].overlayTurns[0].requestId, 'running');
  visible = true;
  assert.equal((await open()).ok, true);
  assert.equal(opens, 3, 'an already visible panel should not be reopened');
});

test('Chrome waits for an explicit side panel click and reviews each dictation handoff once', async () => {
  const bg = readFileSync(chromeBgPath, 'utf8');
  const panel = readFileSync(path.join(root, 'src/chrome/src/ui/sidepanel.js'), 'utf8');
  const states = new Map(), active = new Set([5]), messages = [];
  let visible = false, rejectOpening = true, opens = 0, delayOpen = false, finishOpen;
  const listener = new Function('dictationEngineFor', 'chrome', 'overlayStateByTab', 'activeOverlayTabs', 'sidePanelPresence', 'openSidePanelSynchronously', `
    let activeOverlayDictationTab, pendingOverlayDictationTab, overlayDictationSeq = 0;
    return function(msg, sender, sendResponse) {
      ${bg.slice(bg.indexOf("if (msg.type === 'WB_OVERLAY_DICTATION')"), bg.indexOf("if (msg.type === 'WB_OVERLAY_CREATE_SHARE')"))}
    };
  `)(dictationEngineFor, {
    storage: { local: { get: async () => ({ dictationEngine: 'auto' }) } },
    runtime: { sendMessage: async m => messages.push(m) },
  }, states, active, { isVisibleInWindow: () => visible }, async () => {
    opens++;
    if (rejectOpening) throw Error('cannot open panel');
    if (delayOpen) await new Promise(resolve => { finishOpen = resolve; });
  });
  const send = msg => new Promise(resolve => listener(msg, { tab: { id: 5, windowId: 7 }, frameId: 0 }, resolve));
  const request = { type: 'WB_OVERLAY_OPEN_SIDEPANEL', startDictation: true, draftText: 'from page' };
  for (visible of [true, false]) {
    assert.deepEqual(await send({ type: 'WB_OVERLAY_DICTATION' }), { ok: true, needsSidePanelConsent: true });
  }
  const overLimit = await send({ ...request, draftText: 'x'.repeat(12001) });
  assert.equal(overLimit.ok, false);
  assert.match(overLimit.error, /12,000/);
  assert.equal(opens, 0, 'an over-limit draft stays intact in the overlay');
  assert.equal((await send(request)).ok, false);
  assert.equal(states.size, 0);
  assert.equal(active.has(5), true);
  assert.equal(messages.length, 0);

  const input = { value: 'In panel' };
  let reviews = 0;
  let setup = false;
  const start = panel.indexOf('const consumedOverlayHandoffIds');
  const end = panel.indexOf('\n});', panel.indexOf('\nchrome.runtime.onMessage.addListener', start)) + 4;
  const { apply, receive, render } = new Function('inputEl', 'dictation', 'document', `
    const currentTabId = 5, isBtwWindow = false, isTabChat = false;
    let renderedTabId = 4, receive;
    const chrome = { runtime: { onMessage: { addListener: fn => { receive = fn; } } } };
    const sameTabId = (a, b) => a === b, handleInput = () => {}, focusComposerFromHandoff = () => {};
    ${panel.slice(start, end)}
    return { apply: applyOverlaySidePanelHandoff, receive, render: () => { renderedTabId = currentTabId; } };
  `)(input, { reviewConsent: () => { reviews++; } }, { hidden: false, querySelector: () => setup });
  rejectOpening = false;
  assert.equal((await send(request)).ok, true);
  const pending = states.get(5).pendingSidepanelHandoff;
  assert.equal(states.get(5).startDictationOnSidePanel, false);
  assert.equal(messages[0].action, 'overlay_handoff');
  receive(messages[0]);
  assert.equal(input.value, 'In panel', 'do not append to the previous tab during loadTabChat');
  assert.equal(reviews, 0);
  render();
  input.value = 'Restored';
  assert.equal(apply(pending), true);
  assert.equal(apply(messages[0].handoff), false);
  assert.equal(input.value, 'Restored from page');
  assert.equal(reviews, 1);
  visible = true;
  await send({ ...request, draftText: '' });
  assert.equal(opens, 2, 'an open panel should not be reopened');
  assert.equal(apply(messages[1].handoff), true);
  assert.equal(apply(states.get(5).pendingSidepanelHandoff), false);
  assert.equal(reviews, 2);
  assert.equal(apply({ id: 'late', reviewDictationAt: Date.now() - 60000 }), true);
  assert.equal(reviews, 2, 'restoring an old draft should not prompt');
  setup = true;
  const firstOpen = { id: 'first', reviewDictationAt: Date.now(), draftText: 'before setup' };
  assert.equal(apply(firstOpen), true);
  assert.match(input.value, /before setup$/);
  setup = false;
  assert.equal(apply(firstOpen), false);
  assert.equal(reviews, 2, 'finishing setup must not start a queued session');

  const review = async (id, revision, draftText) => {
    const response = await send({ ...request, voiceDraft: { id, revision }, draftText });
    assert.equal(response.ok, true);
    return messages.at(-1);
  };
  input.value = 'In panel';
  const snapshot = await review('first-draft', 1, 'Keep my draft');
  receive(snapshot);
  assert.equal(input.value, 'In panel Keep my draft');
  input.value += ' + panel note';
  const retry = await review('first-draft', 2, 'Keep my draft edited');
  assert.equal(apply(states.get(5).pendingSidepanelHandoff), true);
  receive(retry);
  receive(snapshot);
  assert.equal(input.value, 'In panel Keep my draft edited + panel note');
  assert.equal(reviews, 4, 'live, restore and stale deliveries each apply at most once');
  receive(await review('first-draft', 3, 'Corrected draft'));
  assert.equal(input.value, 'In panel Corrected draft + panel note');
  input.value = 'I changed this in the panel';
  receive(await review('first-draft', 4, 'Corrected again'));
  assert.equal(input.value, 'I changed this in the panel Corrected again');
  receive(await review('second-draft', 1, 'Corrected again today'));
  assert.equal(input.value, 'I changed this in the panel Corrected again Corrected again today',
    'a new overlay draft can repeat the same text');

  input.value = 'Untouched';
  const missed = await review('cold', 1, 'First');
  receive(await review('cold', 2, 'Latest'));
  receive(missed);
  assert.equal(input.value, 'Untouched Latest', 'the latest transfer also works without an earlier snapshot');
  receive(await review('cold', 3, ''));
  assert.equal(input.value, 'Untouched', 'deleting the draft also removes its separator');

  visible = false;
  delayOpen = true;
  const opening = review('racing', 1, 'Stale');
  visible = true;
  const latest = await review('racing', 2, 'Updated');
  receive(latest);
  states.get(5).pendingSidepanelHandoff = null; // A restore already took the latest revision.
  finishOpen();
  await opening;
  assert.equal(messages.at(-1), latest);
  assert.equal(states.get(5).pendingSidepanelHandoff, null, 'a late open must not requeue the original snapshot');
  assert.equal(input.value, 'Untouched Updated');
});
