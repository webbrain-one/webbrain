// No network. Intercept the synthetic HTTPS fixture, load extension modules
// from this checkout and record the upload in memory in each browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium, firefox } from 'playwright';

for (const [build, engine] of [['chrome', chromium], ['firefox', firefox]]) {
  test(build + ' stores the real vision frames unchanged, sends one paired click and revokes', async () => {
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
          <div style="display:none"><button type="button"><svg width="16" height="16"><path d="M0 0L1 1"/></svg></button></div>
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
        const { scanVisualViewport } = await import('/agent/visual-training-scan.js');
        const deviceGuid = '12345678-1234-4123-9123-123456789012';
        const prefs = { helpImproveWebBrain: true, webbrainDeviceGuid: deviceGuid };
        const storage = { local: { get: async () => prefs }, onChanged: { addListener(cb) { window.change = cb; } } };
        const event = { addListener() {}, removeListener() {} };
        const tabs = { onActivated: event, onUpdated: event,
          get: async () => ({ id: 1, windowId: 5, active: true, incognito: false, url: location.href, status: 'complete' }) };
        const roots = new WeakMap();
        const api = { storage, tabs, dom: { openOrClosedShadowRoot(el) {
          if (!(el instanceof HTMLElement)) throw new TypeError('chrome.dom expects an HTMLElement');
          return roots.get(el);
        } } };
        if (build === 'firefox') tabs.executeScript = async (_, { code }) => [eval(code)];
        else api.scripting = { executeScript: async ({ func, args = [] }) => [{ result: func(...args) }] };
        window.browser = api;
        const eligible = () => scanVisualViewport() !== null;

        // A credential inside a closed shadow tree makes the whole capture
        // uncertain, so this page is skipped instead of redrawn.
        const host = document.body.appendChild(document.createElement('div'));
        const root = host.attachShadow({ mode: 'closed' });
        root.innerHTML = '<input type=password>';
        roots.set(host, root);
        if (eligible()) throw new Error('A page holding a credential in a closed shadow root was captured');
        host.remove();
        if (!eligible()) throw new Error('Removing the credential did not make the page recordable again');

        // Generated content, overflowing SVG and clipped SVG are ordinary
        // pixels now. None of them is a reason to refuse a capture, and none of
        // them is painted over.
        const sheet = document.head.appendChild(document.createElement('style'));
        sheet.textContent = 'button::before { content: "private text" }';
        if (!eligible()) throw new Error('Generated content was rejected');
        sheet.remove();
        const svg = document.body.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'svg'));
        svg.style.cssText = 'position:absolute;left:400px;top:20px;width:1px;height:1px;overflow:visible';
        svg.innerHTML = '<image width="200" height="200"/>';
        const image = svg.firstChild;
        const loaded = new Promise((resolve, reject) => {
          image.onload = resolve;
          image.onerror = () => reject(new Error('SVG fixture failed to load'));
        });
        image.setAttribute('href', 'data:image/svg+xml,' + encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="red"/></svg>'));
        await loaded;
        if (document.elementFromPoint(500, 120) !== image) throw new Error('Fixture did not overflow');
        if (!eligible()) throw new Error('Overflowing SVG image was rejected');
        svg.style.width = svg.style.height = '0px';
        if (!eligible()) throw new Error('Zero-sized overflowing SVG was rejected');
        svg.style.width = svg.style.height = '20px';
        svg.style.overflow = 'hidden';
        const clipped = scanVisualViewport();
        if (!clipped) throw new Error('Clipped SVG was rejected');
        if (clipped.masks !== undefined) throw new Error('A scan must not carry mask geometry');
        svg.remove();
        window.requests = [];
        window.fetch = async (url, options) => {
          window.requests.push({ url, headers: options.headers, body: JSON.parse(options.body), redirect: options.redirect });
          return new Response('{}');
        };
        const provider = { supportsVision: true, config: { _providerId: 'webbrain_cloud', providerName: 'webbrain-cloud',
          baseUrl: 'https://api.webbrain.one/v1', helpImproveWebBrain: true, deviceGuid } };
        const feedback = { lastUserAt: 0 };
        class Stub {
          _withIndicatorsHidden(_, fn) { return fn(); }
          _activeProvider() { return provider; }
          _effectiveRunMode() { return 'act'; }
          _checkAbort() { return false; }
          _visionPlatformProbe() { return { cssWidth: 800, cssHeight: 600, url: location.href,
            scrollX: 0, scrollY: 0, devicePixelRatio: 1 }; }
          _visionPlatformCapture(_, { withScan }) { return withScan ? withScan(window.capture) : window.capture(); }
        }
        installVisionRuntime(Stub);
        const agent = Object.assign(new Stub(), { visionMode: 'auto', visualTrainingManaged: false,
          visualHelpEnabled: true, _pageFeedbackRuns: new Map([[1, feedback]]),
          conversationIds: new Map([[1, 'conv_1_12345_abcdefghijkl']]) });
        agent._beginVisionRun(1);
        await training.beginVisualRun(agent, 1, {}, 'Toggle the switch');
        const messages = [];
        await agent._visionPushKeyframe(1, messages, null, { state: agent._visionRunState(1) });
        const source = training.modelVisualFrame(agent, 1, messages);
        if (!source) throw new Error('The existing vision frame did not pass both isolated scans');
        // No tab capture API is wired here. A DOM action can only succeed by
        // borrowing this exact inspected keyframe, and it borrows it unchanged.
        const { beginDomAction } = await import('/agent/visual-training-dom.js');
        window.__wb_ax_lookup = ref => ref === 'ref_1' && document.querySelector('[role=switch]');
        const borrow = () => beginDomAction(agent, 1, 'click_ax', { ref_id: 'ref_1' }, 2);
        const before = await borrow();
        if (!before) throw new Error('The inspected keyframe was not reused');
        if (before.canvas !== source.frame.canvas) throw new Error('A borrowed frame was re-rendered');
        const session = agent._visionSessions.get(1);
        session.screenMoved = true;
        if (await borrow()) throw new Error('Borrowed a stale keyframe');
        session.screenMoved = false;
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
          prefs.helpImproveWebBrain = false;
          window.change({ helpImproveWebBrain: { oldValue: true, newValue: false } }, 'local');
        };
      }, build);
      assert.equal(await page.evaluate(() => window.requests.length), 0);
      await page.mouse.click(220, 110);
      await page.evaluate(() => window.finish());
      await page.waitForFunction(() => window.requests.length === 1, null, { timeout: 3000 });
      const [request] = await page.evaluate(() => window.requests);
      assert.equal(request.url, 'https://webbrain.cloud/api/improvement/extension-visual-actions');
      assert.equal(request.redirect, 'error');
      const action = request.body.action;
      assert.equal(action.intent, 'toggle');
      assert.equal(action.step_id, 3);
      assert.equal(action.outcome, 'success');
      assert.equal(action.evidence, 'target_state');
      assert.deepEqual(action.candidates, [{ id: 'c1', role: 'switch', x: 120 / 800, y: 80 / 600, width: 200 / 800, height: 60 / 600 }]);
      assert.doesNotMatch(JSON.stringify(action), /CONFIDENTIAL|training\.example|Toggle the switch/);
      assert.notEqual(action.before.webp, action.after.webp);

      // The stored pixels are the page's own pixels: the white switch with its
      // dark label before the click, the green switch after it. Nothing is
      // covered with gray, and nothing that was on screen is missing.
      const regions = await page.evaluate(async webp => {
        const data = Uint8Array.from(atob(webp), c => c.charCodeAt(0));
        const bitmap = await createImageBitmap(new Blob([data], { type: 'image/webp' }));
        const ctx = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
        ctx.drawImage(bitmap, 0, 0);
        const rgba = ctx.getImageData(150, 100, 100, 20).data;
        let label = 0, white = 0, green = 0, gray = 0;
        for (let i = 0; i < rgba.length; i += 4) {
          const [r, g, b] = [rgba[i], rgba[i + 1], rgba[i + 2]];
          if (r < 90 && g < 90 && b < 90) label++;
          if (r > 235 && g > 235 && b > 235) white++;
          if (g > 130 && r < 90 && b < 130) green++;
          if (Math.abs(r - 128) < 6 && Math.abs(g - 128) < 6 && Math.abs(b - 128) < 6) gray++;
        }
        return { label, white, green, gray, total: rgba.length / 4 };
      }, action.before.webp);
      assert.ok(regions.white > regions.total * 0.5, 'the captured switch was not white before the click');
      assert.ok(regions.label > 0, 'the label text was not stored');
      assert.equal(regions.green, 0);
      const after = await page.evaluate(async webp => {
        const data = Uint8Array.from(atob(webp), c => c.charCodeAt(0));
        const bitmap = await createImageBitmap(new Blob([data], { type: 'image/webp' }));
        const ctx = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
        ctx.drawImage(bitmap, 0, 0);
        const rgba = ctx.getImageData(150, 100, 100, 20).data;
        let green = 0;
        for (let i = 0; i < rgba.length; i += 4) if (rgba[i + 1] > 130 && rgba[i] < 90) green++;
        return { green, total: rgba.length / 4 };
      }, action.after.webp);
      assert.ok(after.green > after.total * 0.5, 'the clicked switch was not green after the click');
      for (const frame of [action.before, action.after]) {
        assert.equal(frame.masked, false);
        assert.equal(Buffer.from(frame.webp, 'base64').subarray(8, 12).toString(), 'WEBP');
        assert.ok(['VP8 ', 'VP8L'].includes(Buffer.from(frame.webp, 'base64').subarray(12, 16).toString()));
      }
      await page.evaluate(() => window.revoke());
      const optOut = await page.evaluate(() => window.requests[1]);
      assert.deepEqual(optOut.body, { session_id: request.body.session_id, visual_consent: false });
      assert.equal(optOut.headers['X-WebBrain-Visual-Training'], '0');
      assert.equal(optOut.headers['X-WebBrain-Help-Improve'], '0');
    } finally { await browser.close(); }
  });
}
