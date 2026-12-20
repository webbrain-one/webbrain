import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { chromium, firefox } from 'playwright';
import {
  RESPONSE_SHARE_DESTINATIONS,
  buildDestinationShareUrl,
  buildShareTraceSummary,
  sanitizeHttpUrl,
} from '../src/chrome/src/ui/response-share.js';
import { responseShareEnglish, responseShareTranslations } from '../src/chrome/src/ui/locales/response-share-copy.mjs';

const read = (build, file) => readFile(new URL('../src/' + build + '/' + file, import.meta.url), 'utf8');

const PNG_1X1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

test('response share modules, styles, and locale copy stay byte-identical across Chrome and Firefox', async () => {
  for (const rel of [
    'src/ui/response-share.js',
    'src/ui/response-share.css',
    'src/ui/locales/response-share-copy.mjs',
    'src/ui/selection-quote.js',
  ]) {
    assert.equal(await read('chrome', rel), await read('firefox', rel), `${rel} should match across builds`);
  }

  const localeCodes = ['ar', 'bn', 'de', 'en', 'es', 'fa', 'fr', 'he', 'hi', 'id', 'ja', 'ko', 'ms', 'nl', 'pl', 'pt', 'ru', 'th', 'tl', 'tr', 'uk', 'vi', 'zh'];
  const keys = Object.keys(responseShareEnglish);
  for (const code of localeCodes) {
    const dict = responseShareTranslations[code];
    assert.ok(dict, `missing translations for ${code}`);
    for (const key of keys) {
      assert.equal(typeof dict[key], 'string', `${code}: missing ${key}`);
      assert.ok(dict[key].trim().length > 0, `${code}: empty ${key}`);
    }
    assert.ok(dict['sp.share.trace_steps'].includes('{count}'), `${code}: trace_steps must preserve {count}`);
  }
});

test('response share destination URLs paste only the generated link without prewritten post copy', () => {
  const generated = 'https://api.webbrain.one/s/AbCdEfGhIjKlMnOpQrStUv';
  const enc = encodeURIComponent(generated);
  assert.equal(buildDestinationShareUrl('gmail', generated), `https://mail.google.com/mail/?view=cm&fs=1&body=${enc}`);
  assert.equal(buildDestinationShareUrl('reddit', generated), `https://www.reddit.com/submit?url=${enc}`);
  assert.equal(buildDestinationShareUrl('x', generated), `https://x.com/intent/tweet?url=${enc}`);
  assert.equal(buildDestinationShareUrl('bluesky', generated), `https://bsky.app/intent/compose?text=${enc}`);
  assert.equal(buildDestinationShareUrl('linkedin', generated), `https://www.linkedin.com/sharing/share-offsite/?url=${enc}`);
  assert.equal(buildDestinationShareUrl('whatsapp', generated), `https://wa.me/?text=${enc}`);
  assert.equal(buildDestinationShareUrl('email', generated), `mailto:?body=${enc}`);
  assert.equal(buildDestinationShareUrl('copy', generated), null);
  assert.equal(buildDestinationShareUrl('gmail', 'javascript:alert(1)'), null);
  assert.equal(sanitizeHttpUrl('https://alice:secret@example.org/path?a=1#h'), 'https://example.org/path?a=1#h');
  assert.equal(sanitizeHttpUrl('chrome://settings'), null);
  assert.deepEqual(
    RESPONSE_SHARE_DESTINATIONS.map((d) => d.id),
    ['copy', 'gmail', 'reddit', 'x', 'bluesky', 'linkedin', 'whatsapp', 'email'],
  );
});

test('buildShareTraceSummary projects sanitized events and falls back to DOM steps', () => {
  const fromRecorded = buildShareTraceSummary({
    run: { runId: 'run_123', mode: 'ask', model: 'WebBrain Compass', status: 'completed', durationMs: 1850, stepCount: 2, toolCallCount: 1 },
    events: [
      { seq: 1, ts: 1000, kind: 'tool', data: { name: 'read_page', resultStatus: 'ok', latencyMs: 240, args: { secret: 'should-be-stripped' } } },
      { seq: 2, ts: 1200, kind: 'screenshot', data: { screenshot_base64: PNG_1X1 } },
    ],
  });
  assert.equal(fromRecorded.runId, 'run_123');
  assert.equal(fromRecorded.steps.length, 1);
  assert.equal(fromRecorded.steps[0].tool, 'read_page');
  assert.equal(fromRecorded.steps[0].summary, '240 ms');
  assert.equal(JSON.stringify(fromRecorded).includes('should-be-stripped'), false);
  assert.equal(JSON.stringify(fromRecorded).includes('data:image/png'), false);

  const fromDom = buildShareTraceSummary({
    domSteps: [{ label: 'Read page', status: 'done' }, { label: 'Summarize', status: 'ok' }],
  });
  assert.equal(fromDom.steps.length, 2);
  assert.equal(fromDom.steps[0].label, 'Read page');
});

for (const [build, engine] of [['chrome', chromium], ['firefox', firefox]]) {
  test(`${build}: share whole response or selected part, generate page with trace/screenshot, and open link-only outlets`, async (t) => {
    const browser = await engine.launch({ headless: true });
    t.after(() => browser.close());
    const context = await browser.newContext({ viewport: { width: 380, height: 680 } });
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    const html = await read(build, 'src/ui/sidepanel.html');
    let loadingPanel = true;
    await page.route('**/*', async (route) => {
      if (loadingPanel && route.request().resourceType() === 'script') {
        return route.fulfill({ contentType: 'text/javascript', body: '' });
      }
      const reqUrl = new URL(route.request().url());
      if (reqUrl.origin !== 'https://panel.invalid') return route.abort();
      const rel = reqUrl.pathname.slice(1);
      if (rel === 'src/ui/sidepanel.html') return route.fulfill({ contentType: 'text/html', body: html });
      if (!/^(src|styles)\/[\w./-]+\.(m?js|css)$/.test(rel)) return route.abort();
      await route.fulfill({
        contentType: rel.endsWith('css') ? 'text/css' : 'text/javascript',
        body: await read(build, rel),
      });
    });

    await page.goto('https://panel.invalid/src/ui/sidepanel.html');
    loadingPanel = false;

    await page.evaluate(async ({ png }) => {
      window.__openedUrls = [];
      window.__copied = [];
      window.__requests = [];
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async (text) => { window.__copied.push(text); } },
      });

      const messages = document.getElementById('messages');
      messages.innerHTML = `
        <div class="message user"><div class="message-content"><div class="message-text">Summarize the quarterly report</div></div></div>
        <div class="message assistant" data-run-id="run_test_1">
          <div class="message-content">
            <div class="progress-log"><div class="progress-step done"><span class="step-label">Read page</span></div></div>
            <div class="message-text"><p>Revenue grew 18% year over year.</p><p>Operating margin improved by 240 bps.</p></div>
            <button type="button" class="msg-share-btn">Share</button>
            <button type="button" class="msg-copy-btn">Copy</button>
          </div>
        </div>
      `;

      const { installResponseShare } = await import('/src/ui/response-share.js');
      const controller = installResponseShare({
        tab: () => 42,
        toast: (msg) => { window.__lastToast = msg; },
        uiScaleZoom: () => 1,
        model: () => 'WebBrain Compass',
        mode: () => 'ask',
        getTab: async () => ({ id: 42, url: 'https://alice:pw@example.org/q4-report', title: 'Q4 Report' }),
        deviceId: async () => 'device-guid-test-1234',
        getMessageText: (assistantEl) => assistantEl.querySelector('.message-text').innerText,
        readTrace: async (_tabId, runId) => ({
          run: { runId, mode: 'ask', model: 'WebBrain Compass', status: 'completed', durationMs: 1200, stepCount: 1, toolCallCount: 1 },
          events: [{ seq: 1, ts: 1000, kind: 'tool', data: { tool: 'read_page', resultStatus: 'ok' } }],
        }),
        captureScreenshot: async () => png,
        openUrl: async (url) => { window.__openedUrls.push(url); },
        fetchImpl: async (url, init) => {
          const entry = { url, method: init.method, headers: init.headers, body: init.body ? JSON.parse(init.body) : null };
          window.__requests.push(entry);
          if (init.method === 'DELETE') {
            return { ok: true, status: 200, json: async () => ({ deleted: true }) };
          }
          return {
            ok: true,
            status: 201,
            json: async () => ({
              id: 'ShareId123456789012345',
              url: 'https://api.webbrain.one/s/ShareId123456789012345',
              screenshot_url: 'https://api.webbrain.one/s/ShareId123456789012345/screenshot',
              trace_url: 'https://api.webbrain.one/s/ShareId123456789012345/trace.json',
              delete_token: 'tok_delete_secret_123',
            }),
          };
        },
      });
      window.__shareController = controller;
    }, { png: PNG_1X1 });

    // 1. Whole-response flow via .msg-share-btn
    await page.locator('.msg-share-btn').click({ force: true });
    const dialog = page.locator('#response-share');
    await dialog.waitFor({ state: 'visible' });
    // Wait for async page/trace/screenshot loaders to settle.
    await page.locator('#rs-opt-screenshot:not(:disabled)').waitFor({ state: 'attached' });
    assert.equal(await page.locator('#rs-opt-page').isChecked(), true);
    assert.equal(await page.locator('#rs-opt-trace').isChecked(), true);
    assert.equal(await page.locator('#rs-opt-screenshot').isChecked(), true);
    assert.equal(await page.locator('.rs-shot-preview').isVisible(), true);

    await page.locator('.rs-primary').click();
    await page.locator('.rs-url-input').waitFor({ state: 'visible' });
    assert.equal(await page.locator('.rs-url-input').inputValue(), 'https://api.webbrain.one/s/ShareId123456789012345');

    const firstReq = await page.evaluate(() => window.__requests[0]);
    assert.equal(firstReq.method, 'POST');
    assert.equal(firstReq.body.scope, 'full');
    assert.match(firstReq.body.response_text, /Revenue grew 18%/);
    assert.match(firstReq.body.response_text, /Operating margin improved/);
    assert.equal(firstReq.body.prompt, 'Summarize the quarterly report');
    assert.equal(firstReq.body.source_url, 'https://example.org/q4-report');
    assert.equal(firstReq.body.trace.runId, 'run_test_1');
    assert.equal(firstReq.body.screenshot, PNG_1X1);

    // Clicking destinations pastes ONLY the generated URL without extra copy.
    await page.locator('[data-share-dest="copy"]').click();
    await page.locator('[data-share-dest="gmail"]').click();
    await page.locator('[data-share-dest="reddit"]').click();
    await page.locator('[data-share-dest="x"]').click();
    await page.locator('[data-share-dest="bluesky"]').click();
    await page.locator('[data-share-dest="linkedin"]').click();

    const shareUrl = 'https://api.webbrain.one/s/ShareId123456789012345';
    const enc = encodeURIComponent(shareUrl);
    assert.deepEqual(await page.evaluate(() => window.__copied), [shareUrl]);
    assert.deepEqual(await page.evaluate(() => window.__openedUrls), [
      `https://mail.google.com/mail/?view=cm&fs=1&body=${enc}`,
      `https://www.reddit.com/submit?url=${enc}`,
      `https://x.com/intent/tweet?url=${enc}`,
      `https://bsky.app/intent/compose?text=${enc}`,
      `https://www.linkedin.com/sharing/share-offsite/?url=${enc}`,
    ]);

    // Delete link sends DELETE with the one-time token.
    await page.locator('.rs-danger').click();
    await page.locator('.rs-note', { hasText: 'Shared link deleted.' }).waitFor({ state: 'visible' });
    const delReq = await page.evaluate(() => window.__requests[1]);
    assert.equal(delReq.method, 'DELETE');
    assert.equal(delReq.headers['X-WebBrain-Share-Delete-Token'], 'tok_delete_secret_123');
    await page.locator('.rs-close').click();

    // 2. Partial-response flow via floating #selection-share-action pill
    await page.evaluate(() => {
      const assistant = document.querySelector('.message.assistant');
      const askBtn = document.getElementById('selection-ask-action');
      askBtn.classList.remove('hidden');
      askBtn.style.left = '20px';
      askBtn.style.top = '120px';
      window.__shareController.syncSelection({ text: 'Operating margin improved by 240 bps.', assistantEl: assistant }, askBtn);
    });
    const selShareBtn = page.locator('#selection-share-action');
    await selShareBtn.waitFor({ state: 'visible' });
    await selShareBtn.click();
    await dialog.waitFor({ state: 'visible' });
    assert.equal(await page.locator('.rs-excerpt').inputValue(), 'Operating margin improved by 240 bps.');
    // Uncheck screenshot for this excerpt share.
    await page.locator('#rs-opt-screenshot:not(:disabled)').waitFor({ state: 'attached' });
    await page.locator('#rs-opt-screenshot').uncheck();
    await page.locator('.rs-primary').click();
    await page.locator('.rs-url-input').waitFor({ state: 'visible' });

    const excerptReq = await page.evaluate(() => window.__requests[2]);
    assert.equal(excerptReq.body.scope, 'excerpt');
    assert.equal(excerptReq.body.response_text, 'Operating margin improved by 240 bps.');
    assert.equal(excerptReq.body.screenshot, undefined);

    assert.deepEqual(errors, []);
  });
}
