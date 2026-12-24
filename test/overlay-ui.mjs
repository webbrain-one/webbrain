import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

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

    // Pressing Escape dismisses overlay back to idle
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

    // 4. Clicking Thinking Capsule status (e.g. auto_screenshot) / Steer hands off cleanly to Side Panel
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

    // Clicking the status label / Steer area opens Side Panel and hands off cleanly
    await runPage.evaluate(() => window.__webbrainOverlayUi.clickThinkingStatus());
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

    await runPage.close();
  } finally {
    await browser.close();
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
    assert.match(bg, /WB_OVERLAY_GET_SUGGESTIONS/, `${browserName}: background must serve real Side Panel suggested actions`);
    assert.match(bg, /WB_OVERLAY_CREATE_SHARE/, `${browserName}: background must support Share link creation from overlay`);
    assert.match(bg, /WB_OVERLAY_DICTATION/, `${browserName}: background must bridge Whisper/Cloud dictation for overlay`);
    assert.match(bg, /command === 'overlay-voice'/, `${browserName}: background commands must handle overlay-voice`);
    assert.match(sp, /data-overlay-turn-id/, `${browserName}: sidepanel applyActiveRunState must hydrate original overlay user prompts`);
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
    /const ownsActive = activeOverlayDictationTab === tabId;[\s\S]*?if\s*\(!ownsActive && !ownsPending\)/,
    'Non-owning tabs must not cancel another tab’s active offscreen dictation',
  );
  assert.match(
    chromeBg,
    /if\s*\(op === 'stop' \|\| \(op === 'toggle' && activeOverlayDictationTab === tabId\)\)\s*\{\s*if\s*\(activeOverlayDictationTab !== tabId\)/,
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
  let listener;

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
      local: {
        get: async () => ({ voiceInputEnabled: true, dictationEngine: 'companion', providers: {} }),
      },
    },
  };

  const buildListener = new Function(
    'chrome', 'ensureOffscreen', 'openMicPermissionPopupFromBackground', 'providerManager', 'overlayStateByTab', 'activeOverlayTabs',
    `
      let activeOverlayDictationTab = null;
      let pendingOverlayDictationTab = null;
      let overlayDictationSeq = 0;
      return function handleMessage(msg, sender, sendResponse) {
        ${handlerBody}
        return false;
      };
    `,
  );
  listener = buildListener(
    chromeMock,
    async () => {},
    async () => false,
    { init: async () => {}, getAll: () => ({}) },
    new Map(),
    new Set(),
  );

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
});
