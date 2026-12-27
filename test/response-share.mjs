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
import { LANGUAGES } from '../src/chrome/src/ui/i18n.js';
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

  const keys = Object.keys(responseShareEnglish);
  for (const { code } of LANGUAGES) {
    const dict = responseShareTranslations[code];
    assert.ok(dict, `missing translations for ${code}`);
    for (const key of keys) {
      assert.equal(typeof dict[key], 'string', `${code}: missing ${key}`);
      assert.ok(dict[key].trim().length > 0, `${code}: empty ${key}`);
    }
    assert.deepEqual(dict['sp.share.trace_steps'].match(/\{\w+\}/g), ['{count}'], `${code}: preserve the step count`);
    assert.match(dict['sp.share.privacy_note'], /WebBrain Cloud/, `${code}: disclose the link host`);
    if (code !== 'en') assert.notEqual(dict['sp.share.privacy_note'], responseShareEnglish['sp.share.privacy_note']);
  }

  for (const build of ['chrome', 'firefox']) {
    const sidepanel = await read(build, 'src/ui/sidepanel.js');
    const start = sidepanel.indexOf('responseShareController = installResponseShare(');
    assert.ok(start > 0, `${build}: sidepanel should install response share`);
    const slice = sidepanel.slice(start, start + 2200);
    assert.match(slice, /readTrace:\s*async\s*\(tabId,\s*runId\)\s*=>\s*\{\s*if\s*\(!runId\)\s*return null;/, `${build}: readTrace must return null when runId is absent`);
    assert.doesNotMatch(slice, /listRuns/, `${build}: readTrace must not fall back to unrelated runs in the conversation`);
    assert.doesNotMatch(slice, /providerPickerLabel/, `${build}: share attribution must not read current composer model picker`);
    assert.doesNotMatch(slice, /mode:\s*\(\)\s*=>\s*agentMode/, `${build}: share attribution must not read current composer mode`);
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

test('buildShareTraceSummary preserves already-projected tool outcomes and falls back to real DOM steps', () => {
  // Default metadata-only recorded events have resultStatus/resultErrorCode without raw result.
  const fromMetadataOnly = buildShareTraceSummary({
    run: { runId: 'run_123', mode: 'act', model: 'WebBrain Compass', status: 'partial', durationMs: 1850, stepCount: 2, toolCallCount: 2 },
    events: [
      { seq: 1, ts: 1000, kind: 'tool', data: { name: 'read_page', resultStatus: 'ok', latencyMs: 240, args: { secret: 'should-be-stripped' } } },
      { seq: 2, ts: 1200, kind: 'tool', data: { name: 'click_ax', resultStatus: 'error', resultErrorCode: 'target_not_found', latencyMs: 185 } },
      { seq: 3, ts: 1300, kind: 'screenshot', data: { screenshot_base64: PNG_1X1 } },
    ],
  });
  assert.equal(fromMetadataOnly.runId, 'run_123');
  assert.equal(fromMetadataOnly.steps.length, 2);
  assert.equal(fromMetadataOnly.steps[0].tool, 'read_page');
  assert.equal(fromMetadataOnly.steps[0].status, 'ok');
  assert.equal(fromMetadataOnly.steps[0].summary, '240 ms');
  assert.equal(fromMetadataOnly.steps[1].tool, 'click_ax');
  assert.equal(fromMetadataOnly.steps[1].status, 'error');
  assert.equal(fromMetadataOnly.steps[1].summary, 'target_not_found · 185 ms');
  assert.equal(JSON.stringify(fromMetadataOnly).includes('should-be-stripped'), false);
  assert.equal(JSON.stringify(fromMetadataOnly).includes('data:image/png'), false);

  // Lossless recorded events with raw result still project status/error safely.
  const fromLossless = buildShareTraceSummary({
    run: { runId: 'run_456', status: 'completed' },
    events: [
      { seq: 1, ts: 1000, kind: 'tool', data: { name: 'navigate', latencyMs: 90, result: { error: 'blocked', code: 'permission_denied', rawSecret: 'never-leak' } } },
    ],
  });
  assert.equal(fromLossless.steps[0].status, 'error');
  assert.equal(fromLossless.steps[0].summary, 'permission_denied · 90 ms');
  assert.equal(JSON.stringify(fromLossless).includes('never-leak'), false);

  const fromDom = buildShareTraceSummary({
    domSteps: [
      { label: 'Read page', tool: 'read_page', status: 'done' },
      { label: 'Click Submit', tool: 'click_ax', status: 'error' },
    ],
  });
  assert.equal(fromDom.steps.length, 2);
  assert.equal(fromDom.steps[0].label, 'Read page');
  assert.equal(fromDom.steps[0].tool, 'read_page');
  assert.equal(fromDom.steps[1].status, 'error');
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
        <div class="message assistant" data-run-id="run_test_1" data-run-mode="ask">
          <div class="message-content">
            <div class="steps-container">
              <div class="step-item done" data-tool="read_page"><span class="step-icon check">✓</span><span class="step-label">Read page</span><button class="step-details-toggle">Details</button></div>
              <div class="step-item done" data-tool="click_ax"><span class="step-icon fail">✗</span><span class="step-label">Click Submit</span><button class="step-details-toggle">Details</button></div>
            </div>
            <div class="message-text"><p>Revenue grew 18% year over year.</p><p>Operating margin improved by 240 bps.</p></div>
            <button type="button" class="msg-share-btn">Share</button>
            <button type="button" class="msg-copy-btn">Copy</button>
          </div>
        </div>
      `;

      window.__mode = 'normal';
      window.__resolveShot = null;
      window.__resolveDevice = null;

      const { installResponseShare } = await import('/src/ui/response-share.js');
      const controller = installResponseShare({
        tab: () => 42,
        toast: (msg) => { window.__lastToast = msg; },
        uiScaleZoom: () => 1,
        model: (assistantEl) => String(assistantEl?.dataset?.model || '').trim(),
        mode: (assistantEl) => String(assistantEl?.dataset?.runMode || '').trim(),
        getTab: async () => ({ id: 42, url: 'https://alice:pw@example.org/q4-report', title: 'Q4 Report' }),
        deviceId: async () => {
          if (window.__mode === 'race' || window.__mode === 'close-during-device') {
            return await new Promise((resolve) => { window.__resolveDevice = resolve; });
          }
          return 'device-guid-test-1234';
        },
        getMessageText: (assistantEl) => assistantEl.querySelector('.message-text').innerText,
        readTrace: async (_tabId, runId) => {
          window.__readTraceCalls = (window.__readTraceCalls || 0) + 1;
          if (window.__mode === 'dom-fallback') return null;
          return {
            run: { runId, mode: 'act', model: 'WebBrain Compass', status: 'completed', durationMs: 1200, stepCount: 1, toolCallCount: 1 },
            events: [{ seq: 1, ts: 1000, kind: 'tool', data: { name: 'read_page', resultStatus: 'ok', latencyMs: 150 } }],
          };
        },
        captureScreenshot: async () => {
          if (window.__mode === 'race') {
            return await new Promise((resolve) => { window.__resolveShot = resolve; });
          }
          return png;
        },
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
    // Loading context makes it available, but only explicit choices add it.
    for (const option of ['page', 'prompt', 'trace', 'screenshot']) {
      const checkbox = page.locator('#rs-opt-' + option);
      assert.equal(await checkbox.isChecked(), false, option + ' must default off');
      await checkbox.check();
    }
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
    assert.equal(firstReq.body.model, 'WebBrain Compass');
    assert.equal(firstReq.body.mode, 'act');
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
    // Loaded context and opt-ins from a previous link must not follow an excerpt.
    await page.locator('#rs-opt-screenshot:not(:disabled)').waitFor({ state: 'attached' });
    for (const option of ['page', 'prompt', 'trace', 'screenshot']) {
      assert.equal(await page.locator('#rs-opt-' + option).isChecked(), false);
    }
    assert.equal(await page.locator('.rs-shot-preview').isVisible(), false);
    await page.locator('.rs-primary').click();
    await page.locator('.rs-url-input').waitFor({ state: 'visible' });

    const excerptReq = await page.evaluate(() => window.__requests[2]);
    assert.deepEqual(excerptReq.body, {
      scope: 'excerpt',
      response_text: 'Operating margin improved by 240 bps.',
    });
    await page.locator('.rs-close').click();

    // 3. Real DOM .step-item fallback works when recorded trace is unavailable (preserving ok and fail statuses).
    await page.evaluate(() => { window.__mode = 'dom-fallback'; });
    await page.locator('.msg-share-btn').click({ force: true });
    await dialog.waitFor({ state: 'visible' });
    await page.locator('#rs-opt-screenshot:not(:disabled)').waitFor({ state: 'attached' });
    assert.equal(await page.locator('#rs-opt-trace').isChecked(), false);
    await page.locator('#rs-opt-trace').check();
    await page.locator('.rs-primary').click();
    await page.locator('.rs-url-input').waitFor({ state: 'visible' });
    const domTraceReq = await page.evaluate(() => window.__requests[3]);
    assert.equal(domTraceReq.body.model, undefined, 'unavailable model attribution must be omitted rather than guessed from composer');
    assert.equal(domTraceReq.body.mode, 'ask', 'mode falls back to the selected response dataset.runMode');
    assert.deepEqual(domTraceReq.body.trace.steps, [
      { seq: 1, kind: 'tool', label: 'Read page', tool: 'read_page', status: 'done' },
      { seq: 2, kind: 'tool', label: 'Click Submit', tool: 'click_ax', status: 'error' },
    ]);
    await page.locator('.rs-close').click();

    // 4. Snapshot reviewed options before deviceId() await: a late-resolving screenshot must never be uploaded unreviewed.
    await page.evaluate(() => { window.__mode = 'race'; });
    await page.locator('.msg-share-btn').click({ force: true });
    await dialog.waitFor({ state: 'visible' });
    assert.equal(await page.locator('#rs-opt-screenshot').isDisabled(), true);
    await page.locator('.rs-primary').click();
    // Screenshot finishes AFTER user clicked Create while deviceId() is still pending.
    await page.evaluate((png) => {
      window.__resolveShot(png);
    }, PNG_1X1);
    await page.evaluate(() => new Promise((r) => setTimeout(r, 20)));
    await page.evaluate(() => {
      window.__resolveDevice('device-late-1');
    });
    await page.locator('.rs-url-input').waitFor({ state: 'visible' });
    const raceReq = await page.evaluate(() => window.__requests[4]);
    assert.deepEqual(Object.keys(raceReq.body).sort(), ['response_text', 'scope'],
      'a whole response should not send any unselected context, even when a screenshot resolves mid-request');
    await page.locator('.rs-close').click();

    // 5. Closing the dialog during deviceId() lookup aborts publication before fetch runs.
    const countBeforeCancel = await page.evaluate(() => window.__requests.length);
    await page.evaluate(() => { window.__mode = 'close-during-device'; });
    await page.locator('.msg-share-btn').click({ force: true });
    await dialog.waitFor({ state: 'visible' });
    await page.locator('.rs-primary').click();
    await page.locator('.rs-close').click();
    await page.evaluate(() => {
      window.__resolveDevice('device-cancelled-2');
    });
    await page.evaluate(() => new Promise((r) => setTimeout(r, 30)));
    assert.equal(await page.evaluate(() => window.__requests.length), countBeforeCancel, 'closing dialog during deviceId() await must prevent publication');

    // 6. Recovered / runless responses (no data-run-id or data-run-mode) must never invoke readTrace or fabricate model/mode attribution.
    const callsBeforeRunless = await page.evaluate(() => window.__readTraceCalls || 0);
    await page.evaluate(() => {
      window.__mode = 'normal';
      const assistant = document.querySelector('.message.assistant');
      delete assistant.dataset.runId;
      delete assistant.dataset.runMode;
      delete assistant.dataset.model;
      assistant.querySelector('.steps-container')?.remove();
    });
    await page.locator('.msg-share-btn').click({ force: true });
    await dialog.waitFor({ state: 'visible' });
    await page.locator('#rs-opt-screenshot:not(:disabled)').waitFor({ state: 'attached' });
    assert.equal(await page.evaluate(() => window.__readTraceCalls || 0), callsBeforeRunless, 'runless response must not call host.readTrace');
    assert.equal(await page.locator('#rs-opt-trace').isDisabled(), true);
    assert.equal(await page.locator('#rs-opt-trace').isChecked(), false);
    await page.locator('.rs-primary').click();
    await page.locator('.rs-url-input').waitFor({ state: 'visible' });
    const runlessReq = await page.evaluate(() => window.__requests[window.__requests.length - 1]);
    assert.equal(runlessReq.body.model, undefined);
    assert.equal(runlessReq.body.mode, undefined);
    assert.equal(runlessReq.body.trace, undefined);
    await page.locator('.rs-close').click();

    assert.deepEqual(errors, []);
  });
}
