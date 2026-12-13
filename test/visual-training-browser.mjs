// No network. Intercept the synthetic HTTPS fixture, load extension modules
// from this checkout and record the upload in memory in each browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium, firefox } from 'playwright';

for (const [build, engine] of [['chrome', chromium], ['firefox', firefox]]) {
  test(build + ' real WebP masks both existing vision frames, sends one paired click and revokes', async () => {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
      await page.route('**/*', async route => {
        const u = new URL(route.request().url());
        if (u.origin !== 'https://training.example.test') return route.abort();
        if (u.pathname === '/fixture') return route.fulfill({ contentType: 'text/html', body: `<!doctype html>
          <style>body{margin:0}button{position:absolute;top:80px;left:120px;width:200px;height:60px;
          background:#fff;color:#222}button[aria-checked=true]{background:#19b755}</style>
          <canvas style="display:none"></canvas>
          <button role="switch" aria-checked="false" onclick="this.setAttribute('aria-checked','true')">CONFIDENTIAL</button>` });
        if (!/\.m?js$/.test(u.pathname)) return route.abort();
        const file = path.resolve('src', build, 'src', '.' + u.pathname);
        assert.ok(file.startsWith(path.resolve('src', build, 'src') + path.sep));
        return route.fulfill({ contentType: 'text/javascript', body: await fs.readFile(file) });
      });
      await page.goto('https://training.example.test/fixture');
      await page.exposeFunction('capture', async () => 'data:image/png;base64,' + (await page.screenshot()).toString('base64'));
      await page.evaluate(async build => {
        const training = await import('/agent/visual-training.js');
        const { installVisionRuntime } = await import('/agent/vision-runtime.js');
        const deviceGuid = '12345678-1234-4123-9123-123456789012';
        const prefs = { visualTrainingEnabled: true, helpImproveWebBrain: true, webbrainDeviceGuid: deviceGuid };
        const storage = { local: { get: async () => prefs }, onChanged: { addListener(cb) { window.change = cb; } } };
        const tabs = { get: async () => ({ id: 1, incognito: false, url: location.href, status: 'complete' }) };
        const roots = new WeakMap();
        const api = { storage, tabs, dom: { openOrClosedShadowRoot: el => roots.get(el) } };
        if (build === 'firefox') tabs.executeScript = async (_, { code }) => [eval(code)];
        else api.scripting = { executeScript: async ({ func }) => [{ result: func() }] };
        window.browser = api;
        const { scanVisualViewport } = await import('/agent/visual-training-scan.js');
        const host = document.body.appendChild(document.createElement('div'));
        const root = host.attachShadow({ mode: 'closed' });
        root.innerHTML = '<input type=password>';
        roots.set(host, root);
        if (scanVisualViewport()) throw new Error('Closed shadow was accepted');
        host.remove();
        const sheet = document.head.appendChild(document.createElement('style'));
        sheet.textContent = 'button::before { content: "private text" }';
        if (scanVisualViewport()) throw new Error('Generated content was accepted');
        sheet.remove();
        window.requests = [];
        window.fetch = async (url, options) => {
          window.requests.push({ url, headers: options.headers, body: JSON.parse(options.body), redirect: options.redirect });
          return new Response('{}');
        };
        const provider = { supportsVision: true, config: { _providerId: 'webbrain_cloud', providerName: 'webbrain-cloud',
          baseUrl: 'https://api.webbrain.one/v1', helpImproveWebBrain: true, deviceGuid } };
        const feedback = { lastUserAt: 0 };
        class Stub {
          _activeProvider() { return provider; }
          _effectiveRunMode() { return 'act'; }
          _checkAbort() { return false; }
          _visionPlatformProbe() { return { cssWidth: 800, cssHeight: 600, url: location.href,
            scrollX: 0, scrollY: 0, devicePixelRatio: 1 }; }
          _visionPlatformCapture(_, { withScan }) { return withScan ? withScan(window.capture) : window.capture(); }
        }
        installVisionRuntime(Stub);
        const agent = Object.assign(new Stub(), { visionMode: 'auto', visualTrainingEnabled: true,
          visualTrainingManaged: false, visualHelpEnabled: true, _pageFeedbackRuns: new Map([[1, feedback]]),
          conversationIds: new Map([[1, 'conv_1_12345_abcdefghijkl']]) });
        agent._beginVisionRun(1);
        training.beginVisualRun(agent, 1, {}, 'Toggle the switch');
        const messages = [];
        await agent._visionPushKeyframe(1, messages, null, { state: agent._visionRunState(1) });
        const source = training.modelVisualFrame(agent, 1, messages);
        if (!source) throw new Error('The existing vision frame did not pass both isolated scans');
        const calls = agent._visionTranslateToolCalls(1, [{ function: { name: 'click_at', arguments: '{"x":220,"y":110}' } }]);
        training.bindVisualClick(agent, 1, source, calls, 3);
        window.finish = async () => {
          const { x, y } = calls[0]._vision.cssPoint;
          feedback.lastVisionClick = { operationId: 'synthetic', userAt: 0 };
          training.noteVisualDispatch(calls, { method: build === 'chrome' ? 'cdp-vision-pointer' : 'synthetic-vision-pointer',
            image: source.frame.id, success: true, dispatched: true, x, y, control: { role: 'switch', name: 'CONFIDENTIAL' } });
          await agent._visionObserveAfterBatch(1, messages, null, { toolCalls: calls });
        };
        window.revoke = () => {
          prefs.visualTrainingEnabled = false;
          window.change({ visualTrainingEnabled: { oldValue: true, newValue: false } }, 'local');
        };
      }, build);
      assert.equal(await page.evaluate(() => window.requests.length), 0);
      await page.mouse.click(220, 110);
      await page.evaluate(() => window.finish());
      await page.waitForFunction(() => window.requests.length === 1, null, { timeout: 3000 });
      const [request] = await page.evaluate(() => window.requests);
      assert.equal(request.url, 'https://api.webbrain.one/v1/improvement/visual-actions');
      assert.equal(request.redirect, 'error');
      const action = request.body.action;
      assert.equal(action.intent, 'toggle');
      assert.equal(action.step_id, 3);
      assert.equal(action.outcome, 'success');
      assert.equal(action.evidence, 'target_state');
      assert.deepEqual(action.candidates, [{ id: 'c1', role: 'switch', x: 120 / 800, y: 80 / 600, width: 200 / 800, height: 60 / 600 }]);
      assert.doesNotMatch(JSON.stringify(action), /CONFIDENTIAL|training\.example|Toggle the switch/);
      assert.notEqual(action.before.webp, action.after.webp);
      for (const frame of [action.before, action.after]) {
        assert.equal(frame.masked, true);
        assert.equal(Buffer.from(frame.webp, 'base64').subarray(8, 12).toString(), 'WEBP');
        const pixels = await page.evaluate(async webp => {
          const data = Uint8Array.from(atob(webp), c => c.charCodeAt(0));
          const image = await createImageBitmap(new Blob([data], { type: 'image/webp' }));
          const ctx = new OffscreenCanvas(image.width, image.height).getContext('2d');
          ctx.drawImage(image, 0, 0);
          return Array.from(ctx.getImageData(205, 106, 30, 8).data);
        }, frame.webp);
        assert.ok(pixels.every((v, i) => i % 4 === 3 || Math.abs(v - 128) < 10), 'text hidden beneath solid gray');
      }
      await page.evaluate(() => window.revoke());
      const optOut = await page.evaluate(() => window.requests[1]);
      assert.deepEqual(optOut.body, { session_id: request.body.session_id, visual_consent: false });
      assert.equal(optOut.headers['X-WebBrain-Visual-Training'], '0');
    } finally { await browser.close(); }
  });
}
