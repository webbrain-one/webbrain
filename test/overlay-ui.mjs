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
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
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
      };
    });
    assert.equal(lightState.stage, 'bar');
    assert.equal(lightState.theme, 'light', 'Light webpage should select light (Warm Cream) overlay theme');
    assert.equal(lightState.closedShadow, true, 'Shadow root must stay closed');
    assert.equal(lightState.decorated, true, 'Host must be registered in __wbPageMonitorDecorations');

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

    // Pressing Escape dismisses overlay back to idle
    await darkPage.keyboard.press('Escape');
    const afterEsc = await darkPage.evaluate(() => window.__webbrainOverlayUi.getStage());
    assert.equal(afterEsc, 'idle');
    await darkPage.close();
  } finally {
    await browser.close();
  }
});
