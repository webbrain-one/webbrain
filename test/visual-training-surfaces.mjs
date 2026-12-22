// An article page whose ordinary paint is SVG, canvas, video, images, filters,
// animation, generated content and shadow trees, plus a real capture that is
// stored through the training pipeline. Every request is intercepted, so no
// image or model request ever leaves the test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium, firefox } from 'playwright';

const graphic = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'"
  + "%3E%3Crect width='120' height='120' fill='blue'/%3E%3C/svg%3E";

// PRIVATE- marks page prose and field values: they may never appear in a scan
// or in an uploaded record. NAMED- marks a control's own label, which is a
// local identity and stays on the device.
const article = '<!doctype html><title>Public reading list</title>'
  + '<style>body{margin:24px;font:16px/22px Arial}'
  + 'input,textarea{display:block;width:260px;height:42px;background:#ee0000}'
  + '@keyframes wobble{50%{opacity:.55}}p::before{content:"PRIVATE-BEFORE"}</style>'
  + '<header><input data-cand="query" data-role="textbox" id="query" type="search"'
  + ' placeholder="NAMED-SEARCH" value="PRIVATE-QUERY"></header>'
  + '<main contenteditable="false"><h1>Reading list</h1>'
  + '<button data-cand="expand" data-role="button" type="button">Expand</button>'
  + '<input data-cand="plain" data-role="textbox" type="text" value="PRIVATE-TITLE">'
  + '<textarea data-cand="notes" data-role="textbox" id="notes">PRIVATE-NOTES</textarea></main>'
  + '<aside hidden><site-dropdown></site-dropdown><iframe></iframe>'
  + '<div contenteditable="true">PRIVATE-HIDDEN</div>'
  + '<div style="transform:translateX(50%)">PRIVATE-CAPTION</div></aside><section></section>';

async function articlePage(engine, build, body, viewport = { width: 800, height: 900 }) {
  const page = await engine.newPage({ viewport });
  await page.route('**/*', async route => {
    const { origin, pathname } = new URL(route.request().url());
    if (origin !== 'https://article.example.test') return route.abort();
    if (pathname === '/') return route.fulfill({ contentType: 'text/html', body });
    if (!/^\/[-a-z0-9]+\.js$/.test(pathname)) return route.abort();
    return route.fulfill({ contentType: 'text/javascript', body: await readFile('src/' + build + '/src/agent' + pathname) });
  });
  await page.goto('https://article.example.test/');
  return page;
}

// The scanner is serialized into the extension's isolated world, where the
// module scope does not exist. Exercise that exact path from the test.
function isolatedScan(build, page) {
  return build === 'firefox'
    ? { tabs: { executeScript: async (_, { code }) => [await page.evaluate(code)] } }
    : { scripting: { executeScript: async ({ func, args }) => [
      { result: await page.evaluate('(' + func.toString() + ')(...' + JSON.stringify(args) + ')') },
    ] } };
}

// The container the pipeline keeps: RIFF/WEBP around exactly one still image.
function container(webp) {
  const raw = Buffer.from(webp, 'base64').toString('latin1');
  const chunks = [];
  for (let offset = 12; offset + 8 <= raw.length;) {
    const size = raw.charCodeAt(offset + 4) + (raw.charCodeAt(offset + 5) << 8)
      + (raw.charCodeAt(offset + 6) << 16) + (raw.charCodeAt(offset + 7) << 24);
    chunks.push(raw.slice(offset, offset + 4));
    offset += 8 + size + (size % 2);
  }
  return { header: raw.slice(0, 4) + raw.slice(8, 12), chunks };
}

for (const [build, engine] of [['chrome', chromium], ['firefox', firefox]]) {
  test(build + ' captures SVG, canvas, video, animation and shadow paint, and both scans of one capture agree', async () => {
    const browser = await engine.launch();
    try {
      const page = await articlePage(browser, build, article);
      const result = await page.evaluate(async data => {
        const { scanVisualViewport } = await import('/visual-training-scan.js');
        const roots = new WeakMap();
        window.browser = { dom: { openOrClosedShadowRoot: el => roots.get(el) ?? el.shadowRoot } };
        window.__wb_ax_lookup = ref => ref === 'ref_1' && document.querySelector('button');
        customElements.define('site-card', class extends HTMLElement {});
        const graphic = data.graphic;
        const slot = document.querySelector('section');
        const scans = () => [scanVisualViewport(), scanVisualViewport({ ref: 'ref_1' })];
        // Every one of these is ordinary pixels. None of them is a reason to
        // refuse a capture, and none of them is painted over.
        const surfaces = [
          ['svg', '<svg width="40" height="40" style="overflow:visible">'
            + '<circle cx="20" cy="20" r="18" fill="#1e88e5"></circle>'
            + '<image x="30" y="30" width="120" height="120" href="' + graphic + '"></image></svg>'],
          ['canvas', '<canvas id="paint" width="90" height="60"></canvas>'],
          ['video', '<video width="90" height="60" muted playsinline poster="' + graphic + '"></video>'],
          ['image', '<img width="48" height="48" alt="PRIVATE-ALT" src="' + graphic + '">'],
          ['background', '<div style="width:80px;height:80px;'
            + 'background-image:linear-gradient(135deg,#8e24aa,#1e88e5)"></div>'],
          ['filter', '<div style="width:60px;height:60px;background:#ff0066;'
            + 'filter:blur(1px) drop-shadow(2px 2px 3px #000);mix-blend-mode:multiply"></div>'],
          ['transform', '<div style="width:60px;height:60px;background:#00aa44;'
            + 'transform:rotate(9deg) translate(14px,-6px);translate:8px"></div>'],
          // The animation moves paint only: a control box that moved while its
          // pixels were read would be a stale frame, not a paint surface.
          ['animation', '<div style="width:60px;height:60px;background:#0066ff;animation:wobble 4s infinite"></div>'],
          ['generated', '<p>PRIVATE-TEXT</p>'],
          ['custom', '<site-card role="button">Menu</site-card>'],
          ['shadowOpen', '<div id="open"></div>'],
          ['shadowClosed', '<div id="closed"></div>'],
        ];
        const refused = [];
        let beforeShadow = 0, afterShadow = 0;
        for (const [name, html] of surfaces) {
          slot.insertAdjacentHTML('beforeend', html);
          if (name === 'canvas') {
            // The page's own drawing. Nothing here is drawn by the pipeline.
            const ctx = slot.querySelector('#paint').getContext('2d');
            ctx.fillStyle = '#0f9d58';
            ctx.fillRect(0, 0, 90, 60);
          }
          if (name === 'shadowOpen') {
            slot.querySelector('#open').attachShadow({ mode: 'open' })
              .innerHTML = '<button type="button">PRIVATE-OPEN</button>';
          }
          if (name === 'shadowClosed') {
            const host = slot.querySelector('#closed');
            const root = host.attachShadow({ mode: 'closed' });
            root.innerHTML = '<button type="button">PRIVATE-CLOSED</button>';
            roots.set(host, root);
            afterShadow = scanVisualViewport().controls.length;
          }
          if (name === 'custom') beforeShadow = scanVisualViewport().controls.length;
          if (!scans().every(Boolean)) refused.push(name);
        }
        const button = document.querySelector('button');
        const settled = scanVisualViewport();
        // A style change moves control boxes, and the two scans compare them.
        // Only a node added or removed makes an already captured frame stale.
        button.style.marginLeft = '40px';
        const styled = scanVisualViewport();
        const styleGeneration = styled.generation === settled.generation;
        const paintRaised = styled.paint === settled.paint + 1;
        // A class-only repaint moves nothing and restates nothing. The
        // generation survives, but the paint counter proves the screen changed.
        button.classList.add('repainted');
        const repainted = scanVisualViewport();
        const paintOnly = repainted.generation === styled.generation && repainted.paint > styled.paint
          && repainted.controls.length === styled.controls.length
          && repainted.controls.every((c, i) => ['x', 'y', 'w', 'h', 'role'].every(k => c[k] === styled.controls[i][k]));
        button.classList.remove('repainted');
        const movedBox = Math.abs(styled.controls[1].x - settled.controls[1].x);
        button.style.marginLeft = '';
        // A rewritten text node repaints too: a fixed-width price or status
        // line changes pixels without touching any control box or state.
        slot.insertAdjacentHTML('beforeend', '<p id="prose">Price 10.00 USD</p>');
        const prose = document.querySelector('#prose').firstChild;
        const beforeText = scanVisualViewport();
        prose.data = 'Price 19.00 USD';
        const afterText = scanVisualViewport();
        const textPaint = !!beforeText && !!afterText && beforeText.generation === afterText.generation
          && afterText.paint > beforeText.paint;
        document.querySelector('#prose').remove();
        // The same repaint inside a component tree: the observer watches every
        // tree the screenshot can show, not just the top document.
        const comp = document.body.appendChild(document.createElement('div'));
        const parts = comp.attachShadow({ mode: 'open' });
        parts.innerHTML = '<p>Price 10.00</p>';
        const beforeShadowText = scanVisualViewport();
        parts.querySelector('p').firstChild.data = 'Price 19.00';
        const afterShadowText = scanVisualViewport();
        const shadowPaint = !!beforeShadowText && !!afterShadowText
          && beforeShadowText.generation === afterShadowText.generation
          && afterShadowText.paint > beforeShadowText.paint;
        // A self-painting surface still records, but never from a borrowed
        // screenshot: the scan marks the page live.
        slot.insertAdjacentHTML('beforeend', '<canvas id="livecheck" width="40" height="40"></canvas>');
        const withCanvas = scanVisualViewport();
        slot.querySelectorAll('canvas,video').forEach(el => el.remove());
        document.getAnimations().forEach(a => a.cancel());
        // An animated image repaints with no DOM record and no getAnimations
        // entry; the live flag must catch it by itself.
        slot.insertAdjacentHTML('beforeend', '<img width="40" height="40'
          + '" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7">');
        const withGif = scanVisualViewport();
        slot.querySelectorAll('img').forEach(el => el.remove());
        const afterLive = scanVisualViewport();
        const liveFlag = [withCanvas && withCanvas.live, withGif && withGif.live,
          afterLive && afterLive.live];
        document.body.appendChild(document.createElement('div')).remove();
        const mutationChanged = scanVisualViewport().generation !== settled.generation;
        const [vision, dom] = scans();
        if (!vision || !dom) throw Error('Ordinary public paint was refused');
        if (vision.masks !== undefined || dom.masks !== undefined) throw Error('A scan carried mask geometry');
        const box = button.getBoundingClientRect();
        const target = vision.controls.find(c => c.name === 'Expand');
        const shape = c => [c.x, c.y, c.w, c.h, c.role, c.name ?? null, c.state ?? null];
        return {
          refused,
          keys: Object.keys(vision).sort(),
          controls: vision.controls.map(shape),
          domControls: dom.controls.map(shape),
          states: vision.states,
          domStates: dom.states,
          geometry: vision.controls.length === dom.controls.length
            && vision.controls.every((c, i) => ['x', 'y', 'w', 'h', 'role'].every(k => c[k] === dom.controls[i][k])),
          sameStates: JSON.stringify(vision.states) === JSON.stringify(dom.states),
          generation: vision.generation,
          domGeneration: dom.generation,
          selected: { ref: dom.selected.ref, index: dom.selected.index },
          leaked: JSON.stringify([vision, dom]).includes('PRIVATE-'),
          viewport: { left: vision.left, top: vision.top, width: vision.width, height: vision.height,
            dpr: vision.dpr, innerWidth: vision.innerWidth, innerHeight: vision.innerHeight,
            documentStart: vision.documentStart, url: vision.url },
          boxError: [Math.abs(target.x - box.left), Math.abs(target.y - box.top),
            Math.abs(target.w - box.width), Math.abs(target.h - box.height)],
          shadowControls: [beforeShadow, afterShadow],
          styleGeneration,
          paintRaised,
          paintOnly,
          textPaint,
          shadowPaint,
          liveFlag,
          movedBox,
          mutationChanged,
        };
      }, { graphic });
      assert.deepEqual(result.refused, [], 'an ordinary surface type refused its own capture');
      // A scan describes controls, the viewport and the generation. Nothing
      // else: no mask geometry and no caption vocabulary.
      assert.deepEqual(result.keys, ['controls', 'documentStart', 'dpr', 'generation', 'height',
        'innerHeight', 'innerWidth', 'left', 'live', 'paint', 'states', 'top', 'url', 'width']);
      // A name is the control's own label, and only a label: an unnamed field
      // is still a candidate, because the model is looking at its pixels.
      assert.deepEqual(result.controls.map(c => c[4]), ['textbox', 'button', 'textbox', 'textbox', 'button']);
      assert.deepEqual(result.controls.map(c => c[5]), ['NAMED-SEARCH', 'Expand', '', 'notes', 'Menu']);
      assert.deepEqual(result.states, [true, null, true, true, null]);
      assert.deepEqual(result.domControls.map(c => c[4]), ['textbox', 'button', 'textbox', 'textbox', 'button']);
      // The DOM-targeted scan keeps the same boxes and never names a control.
      assert.deepEqual(result.domControls.map(c => c[5]), [null, null, null, null, null]);
      assert.deepEqual(result.domStates, result.states);
      assert.equal(result.geometry, true, 'the two scans of one capture described different boxes');
      assert.equal(result.sameStates, true, 'the two scans of one capture read different control states');
      assert.equal(result.generation, result.domGeneration);
      assert.deepEqual(result.selected, { ref: 'ref_1', index: 1 });
      assert.equal(result.leaked, false, 'page text or a field value appeared in a scan');
      // The scan also names the surface its pixels came from, which is what
      // ties a stored frame to the capture it was paired with.
      assert.ok(result.viewport.documentStart > 0, 'a scan did not carry its document start');
      assert.equal(result.viewport.url, 'https://article.example.test/', 'a scan did not carry its page');
      assert.ok(result.viewport.width <= result.viewport.innerWidth
        && result.viewport.height <= result.viewport.innerHeight && result.viewport.dpr >= 1,
        'the scan described a viewport that is not the one it was read from');
      assert.deepEqual([result.viewport.left, result.viewport.top], [0, 0]);
      assert.ok(result.boxError.every(v => v <= 1), 'the control box no longer matches the rendered pixels');
      // A control inside a shadow tree stays pixels: the scan names the light DOM.
      assert.deepEqual(result.shadowControls, [5, 5]);
      assert.equal(result.styleGeneration, true, 'a style change threw the capture away');
      assert.equal(result.paintRaised, true, 'an attribute repaint was not counted');
      assert.equal(result.paintOnly, true, 'a paint-only change left the frame looking untouched');
      assert.equal(result.textPaint, true, 'a rewritten text node left the frame looking untouched');
      assert.equal(result.shadowPaint, true, 'a repaint inside a shadow tree was not counted');
      assert.deepEqual(result.liveFlag, [true, true, false], 'a self-painting surface was not marked live');
      assert.ok(Math.abs(result.movedBox - 40) <= 1, 'a control that moved kept the box it had before it moved');
      assert.equal(result.mutationChanged, true, 'a node change left a stale frame usable');

      // The same function through the extension's isolated-world bridge.
      const { readVisualScan } = await import('../src/' + build + '/src/agent/visual-training-scan.js');
      const api = isolatedScan(build, page);
      const vision = await readVisualScan(api, 1);
      const dom = await readVisualScan(api, 1, { ref: 'ref_1' });
      const shape = c => [c.x, c.y, c.w, c.h, c.role, c.name ?? null, c.state ?? null];
      assert.deepEqual(vision.controls.map(shape), result.controls);
      assert.deepEqual(dom.controls.map(shape), result.domControls);
      assert.deepEqual(vision.states, result.states);
      assert.equal(vision.generation, result.generation);
    } finally { await browser.close(); }
  });

  test(build + ' skips a capture that asks for a credential, and keeps every other page', async () => {
    const browser = await engine.launch();
    try {
      const page = await articlePage(browser, build, article);
      const outcome = await page.evaluate(async () => {
        const { scanVisualViewport } = await import('/visual-training-scan.js');
        const roots = new WeakMap();
        const inspectable = { dom: { openOrClosedShadowRoot: el => roots.get(el) ?? el.shadowRoot } };
        window.browser = inspectable;
        // A frame's own script can register a closed root it created, exactly
        // as the extension API sees one it cannot reach from page JS.
        window.__roots = roots;
        window.__wb_ax_lookup = ref => ref === 'ref_1' && document.querySelector('button');
        const slot = document.querySelector('section');
        // A sensitive capture is skipped whole. It is never redrawn.
        const captured = () => [scanVisualViewport(), scanVisualViewport({ ref: 'ref_1' })].every(Boolean);
        const out = {};
        const host = slot.appendChild(document.createElement('div'));
        const closed = host.attachShadow({ mode: 'closed' });
        closed.innerHTML = '<input type=password>';
        roots.set(host, closed);
        out.closedCredential = captured();
        host.remove();
        out.credentialGone = captured();
        // A hidden credential is still part of this capture.
        slot.appendChild(document.createElement('aside')).innerHTML = '<input type="password" hidden>';
        out.hiddenCredential = captured();
        slot.innerHTML = '';
        const check = (name, html) => { slot.innerHTML = html; out[name] = captured(); };
        check('fileField', '<input type="file">');
        check('cardLabel', '<label>Card number</label><input type="text">');
        check('privateMail', '<label>Unread in inbox</label><input type="text">');
        // A field that asks for a PIN holds a credential. A button merely
        // named "Pin it" does not.
        check('pinField', '<label>PIN<input type="text" name="pin"></label>');
        check('pinButtonOk', '<button>Pin it</button><input type="text" placeholder="Title">');
        // autocomplete is a machine-readable label even without a visible one.
        check('textareaAutocomplete', '<textarea autocomplete="cc-number" aria-label="Number">4111111111111111</textarea>');
        // A contenteditable region holds typed text just like a field, so its
        // own label is inspected too.
        check('editableCard', '<div contenteditable="true" aria-label="Credit card number">4111 1111 1111 1111</div>');
        check('editablePlain', '<div contenteditable="true" aria-label="Article body">Hello</div><button>Edit</button>');
        // A long list of ordinary fields can never budget away the one field
        // that asks for a credential.
        check('manyFields', Array.from({ length: 40 }, () => '<input type="text" title="' + 'q'.repeat(200) + '">').join('')
          + '<input type="text" title="Credit card number">');
        check('ordinaryField', '<input type="email"><input type="tel">');
        // A hosted credential, payment or captcha surface renders its own
        // pixels, and those pixels are never ours to store.
        for (const [name, src] of [['stripe', 'https://js.stripe.com/v3/'],
          ['captcha', 'https://www.google.com/recaptcha/api.js'],
          ['hostedAuth', 'https://accounts.google.com/o/oauth2/auth']]) {
          check(name, '<iframe src="' + src + '"></iframe>');
        }
        check('ownFrame', '<iframe src="/media/reader.html"></iframe>');
        check('formAction', '<form action="/session/login"><input type="text"></form>');
        check('ownForm', '<form action="/newsletter"><input type="email"></form>');
        // An embedded document is part of the capture too. A readable frame
        // (same-origin or srcdoc) is inspected like the top document; an
        // unreadable cross-origin one is only refused for a known host.
        const frameLoaded = html => {
          slot.innerHTML = '<iframe id="inner" srcdoc="' + html + '"></iframe>';
          return new Promise(resolve => {
            const box = document.getElementById('inner');
            box.onload = () => resolve(captured());
            setTimeout(() => resolve(captured()), 1200);
          });
        };
        out.srcdocCredential = await frameLoaded('&lt;input type=password&gt;');
        out.srcdocCard = await frameLoaded('&lt;label&gt;Credit card number&lt;input&gt;&lt;/label&gt;');
        out.srcdocOrdinary = await frameLoaded('&lt;input type=text value=hello&gt;&lt;button&gt;Go&lt;/button&gt;');
        out.frameShadow = await frameLoaded('&lt;div&gt;&lt;/div&gt;&lt;script&gt;'
          + "var e=document.querySelector('div');var r=e.attachShadow({mode:'closed'});"
          + "r.innerHTML='&lt;input type=password&gt;';parent.__roots.set(e,r);&lt;/script&gt;");
        slot.innerHTML = '<iframe src="https://cdn.example.test/player"></iframe>';
        out.crossOriginPlayer = captured();
        slot.innerHTML = '';
        // A credential hint inside a component's shadow tree is the same ask.
        const component = slot.appendChild(document.createElement('div'));
        const parts = component.attachShadow({ mode: 'open' });
        parts.innerHTML = '<form><label>Credit card number<input type=text></label></form>';
        out.shadowCard = captured();
        parts.innerHTML = '<label>Newsletter email<input type=email></label>';
        out.shadowOrdinary = captured();
        component.remove();
        // aria-labelledby points at the label a screen reader would hear.
        check('labelledBy', '<span id="caption">Credit card number</span>'
          + '<input aria-labelledby="caption" type="text">');
        slot.innerHTML = '';
        // A title that asks for a credential is the whole page asking for one,
        // while "signing" on its own (a signing table, a signing document) is
        // not an ask for one, exactly as in the URL and task checks.
        const title = document.title;
        const titled = {};
        for (const name of ['signIn', 'Sign in', 'Signing in', 'Log in to your account',
          'Card number', 'Signing keys']) {
          document.title = name;
          titled[name] = captured();
        }
        document.title = 'Document signing';
        out.signingProse = captured();
        document.title = title;
        out.titleRestored = captured();
        out.titled = titled;
        // Running out of the node budget is uncertainty, and uncertainty skips
        // the capture rather than storing an unproven one.
        slot.innerHTML = '<i></i>'.repeat(30001);
        out.tooManyNodes = captured();
        slot.innerHTML = '';
        out.budgetCleared = captured();
        // Hidden content that cannot be inspected is an uncertain capture.
        window.browser = {};
        out.uninspectable = captured();
        window.browser = inspectable;
        out.inspectable = captured();
        // A closed shadow tree without a credential is ordinary paint, and it
        // is still inspected for one.
        const widget = slot.appendChild(document.createElement('div'));
        const inner = widget.attachShadow({ mode: 'closed' });
        inner.innerHTML = '<button type="button">PRIVATE-PRIVATE</button>';
        roots.set(widget, inner);
        out.closedWidget = captured();
        const nested = inner.appendChild(document.createElement('div'));
        const deep = nested.attachShadow({ mode: 'closed' });
        deep.innerHTML = '<input type="password">';
        roots.set(nested, deep);
        out.nestedCredential = captured();
        widget.remove();
        out.widgetGone = captured();
        return out;
      });
      assert.deepEqual(outcome, {
        closedCredential: false, credentialGone: true, hiddenCredential: false, fileField: false,
        cardLabel: false, privateMail: false, pinField: false, pinButtonOk: true, manyFields: false, ordinaryField: true,
        editableCard: false, editablePlain: true, textareaAutocomplete: false,
        stripe: false, captcha: false,
        hostedAuth: false, ownFrame: true, formAction: false, ownForm: true,
        srcdocCredential: false, srcdocCard: false, srcdocOrdinary: true, crossOriginPlayer: true,
        frameShadow: false,
        shadowCard: false, shadowOrdinary: true, labelledBy: false, signingProse: true,
        titleRestored: true, tooManyNodes: false, budgetCleared: true, uninspectable: false,
        inspectable: true, closedWidget: true, nestedCredential: false, widgetGone: true,
        titled: { signIn: false, 'Sign in': false, 'Signing in': false,
          'Log in to your account': false, 'Card number': false, 'Signing keys': false },
      });
    } finally { await browser.close(); }
  });

  test(build + ' stores the pixels the browser rendered and rebuilds only the WebP container', async () => {
    const browser = await engine.launch();
    try {
      const page = await articlePage(browser, build, `<!doctype html><title>Product page</title>
        <style>body{margin:0;font:28px/80px Arial}
          button{position:absolute;left:120px;top:80px;width:240px;height:80px;border:0;
          background:#ffd400;color:#0036b3}
          button[aria-checked=true]{background:#0f9d58}
          .art{position:absolute;left:440px;top:60px;width:140px;height:140px;
          background:linear-gradient(135deg,#8e24aa,#1e88e5)}
          .art::after{content:"PRIVATE-TILE";position:absolute;left:6px;top:6px;font:12px monospace}</style>
        <button role="switch" aria-checked="false" onclick="this.setAttribute('aria-checked','true')">Switch</button>
        <div class="art"></div>`, { width: 800, height: 600 });
      await page.exposeFunction('shot', async () => 'data:image/png;base64,' + (await page.screenshot()).toString('base64'));
      const wired = await page.evaluate(async () => {
        const { beginVisualRun, getVisualContext, queueVisualPair } = await import('/visual-training.js');
        const prefs = { helpImproveWebBrain: true, webbrainDeviceGuid: '12345678-1234-4123-9123-123456789012' };
        window.browser = {
          storage: { local: { get: async () => prefs }, onChanged: { addListener() {} } },
          tabs: { get: async () => ({ id: 1, windowId: 5, active: true, incognito: false,
            status: 'complete', url: location.href }) },
          dom: { openOrClosedShadowRoot: () => null },
        };
        window.uploads = [];
        window.fetch = async (url, options) => {
          window.uploads.push({ url, headers: options.headers, body: JSON.parse(options.body) });
          return new Response('{}');
        };
        const provider = { config: { providerName: 'offline-test', apiKey: 'DO-NOT-UPLOAD' } };
        const agent = { visualHelpEnabled: true, visualTrainingManaged: false, _activeProvider: () => provider,
          _effectiveRunMode: () => 'act', _checkAbort: () => false,
          _visionRunSnapshots: new Map([[1, { setting: 'auto' }]]),
          _pageFeedbackRuns: new Map([[1, { lastUserAt: 0 }]]),
          conversationIds: new Map([[1, 'conv_1_12345_abcdefghijkl']]) };
        beginVisualRun(agent, 1, {}, 'Toggle the switch');
        const context = await getVisualContext(agent, 1);
        if (!context) return false;
        window.store = async png => {
          const image = new Image();
          image.src = png;
          await image.decode();
          const canvas = document.createElement('canvas');
          canvas.width = image.width;
          canvas.height = image.height;
          const ctx = canvas.getContext('2d');
          let painted = false;
          // A captured frame that is ever painted on is a redaction in disguise.
          for (const name of ['fillRect', 'clearRect', 'fill', 'strokeRect', 'putImageData']) {
            const original = ctx[name].bind(ctx);
            ctx[name] = (...args) => { painted = true; return original(...args); };
          }
          ctx.drawImage(image, 0, 0);
          return { canvas, painted: () => painted };
        };
        window.pair = async (before, after) => {
          const first = await window.store(before), second = await window.store(after);
          const box = document.querySelector('button').getBoundingClientRect();
          queueVisualPair(context, { step_id: 1,
            candidates: [{ id: 'c1', role: 'switch', x: box.x / 800, y: box.y / 600,
              width: box.width / 800, height: box.height / 600 }],
            proposed: { tool: 'click_at', target_id: 'c1' }, executed: { tool: 'click', target_id: 'c1' },
            outcome: 'success', evidence: 'target_state' }, first.canvas, second.canvas);
          return first.painted() || second.painted();
        };
        return true;
      });
      assert.ok(wired, 'the eligible public page produced no training context');
      const shotBefore = await page.evaluate(() => window.shot());
      await page.click('button');
      const shotAfter = await page.evaluate(() => window.shot());
      const painted = await page.evaluate(async shots => (await window.pair(...shots)), [shotBefore, shotAfter]);
      await page.waitForFunction(() => window.uploads.length === 1, null, { timeout: 5000 });
      const [request] = await page.evaluate(() => window.uploads);
      assert.equal(painted, false, 'a stored frame was painted over');
      assert.equal(request.url, 'https://webbrain.cloud/api/improvement/extension-visual-actions');
      const action = request.body.action;
      assert.doesNotMatch(JSON.stringify(action), /Switch|PRIVATE|DO-NOT-UPLOAD|Toggle the switch|article\.example/);
      assert.notEqual(action.before.webp, action.after.webp, 'the stored pair did not show the real change');
      for (const side of ['before', 'after']) {
        const stored = container(action[side].webp);
        assert.equal(action[side].masked, false, side);
        assert.deepEqual([action[side].width, action[side].height], [800, 600], side);
        assert.equal(stored.header, 'RIFFWEBP', side);
        assert.equal(stored.chunks.length, 1, side);
        // One still image: no alpha, no animation and no metadata chunk.
        assert.ok(['VP8 ', 'VP8L'].includes(stored.chunks[0]), stored.chunks.join(','));
      }
      const regions = await page.evaluate(async data => {
        const { decodeImage } = await import('/vision-encoder.js');
        const box = selector => {
          const r = document.querySelector(selector).getBoundingClientRect();
          return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)];
        };
        const read = async (source, rect) => {
          const image = await decodeImage(source);
          const canvas = new OffscreenCanvas(image.width, image.height);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(image, 0, 0);
          image.close?.();
          const pixels = ctx.getImageData(rect[0], rect[1], rect[2], rect[3]).data;
          let red = 0, green = 0, blue = 0, gray = 0;
          for (let i = 0; i < pixels.length; i += 4) {
            red += pixels[i]; green += pixels[i + 1]; blue += pixels[i + 2];
            // The colors the removed redactor used to paint fields with.
            if (Math.abs(pixels[i] - 128) < 8 && Math.abs(pixels[i + 1] - 128) < 8
                && Math.abs(pixels[i + 2] - 128) < 8) gray++;
          }
          const total = pixels.length / 4;
          return { mean: [red / total, green / total, blue / total], gray: gray / total };
        };
        const control = box('button'), art = box('.art');
        const stored = [await read('data:image/webp;base64,' + data.before, control),
          await read('data:image/webp;base64,' + data.after, control)];
        const captured = [await read(data.shotBefore, control), await read(data.shotAfter, control)];
        const paintedArt = [await read('data:image/webp;base64,' + data.before, art),
          await read('data:image/webp;base64,' + data.after, art)];
        const capturedArt = [await read(data.shotBefore, art), await read(data.shotAfter, art)];
        const diff = (a, b) => a.map((v, i) => Math.abs(v - b[i]));
        return {
          control: [diff(stored[0].mean, captured[0].mean), diff(stored[1].mean, captured[1].mean)],
          art: [diff(paintedArt[0].mean, capturedArt[0].mean), diff(paintedArt[1].mean, capturedArt[1].mean)],
          change: diff(stored[0].mean, stored[1].mean),
          gray: [stored[0].gray, stored[1].gray, paintedArt[0].gray, paintedArt[1].gray],
          colors: [stored[0].mean, stored[1].mean],
        };
      }, { before: action.before.webp, after: action.after.webp, shotBefore, shotAfter });
      // A lossy WebP allows a small region error; covering the control with
      // paint would move the region mean by hundreds per channel.
      for (const side of [0, 1]) {
        assert.ok(regions.control[side].every(v => v <= 16), 'the stored control is not the captured control');
        assert.ok(regions.art[side].every(v => v <= 16), 'the stored gradient is not the captured gradient');
      }
      for (const fraction of regions.gray) {
        assert.ok(fraction < 0.002, 'synthetic gray paint appeared in a stored frame');
      }
      assert.ok(Math.min(...regions.change) > 30, 'the click changed nothing in the stored pixels');
      const [yellow, green] = regions.colors;
      assert.ok(yellow[0] > 200 && yellow[1] > 150 && yellow[2] < 90, 'the captured switch was not yellow');
      assert.ok(green[1] > 120 && green[0] < 90, 'the clicked switch was not green');
    } finally { await browser.close(); }
  });

  test(build + ' leaves out only controls with no describable box and keeps dense pages recordable', async () => {
    const browser = await engine.launch();
    try {
      const page = await articlePage(browser, build, article);
      const result = await page.evaluate(async () => {
        const { scanVisualViewport } = await import('/visual-training-scan.js');
        const { visualCandidates } = await import('/visual-training.js');
        window.browser = { dom: { openOrClosedShadowRoot: () => null } };
        window.__wb_ax_lookup = ref => ref === 'ref_1' && document.querySelector('button');
        const slot = document.querySelector('section');
        // Each of these has no box that can be described and hit-tested, so it
        // is left out of the candidate list. The page is still captured.
        slot.innerHTML = '<a data-cand="target" data-role="link" href="/target">Target</a>'
          + '<span style="position:relative;display:inline-block;width:60px;height:30px">'
          + '<button data-cand="covered" data-role="button" type="button" style="position:absolute;'
          + 'left:0;top:0;width:60px;height:30px">Covered</button>'
          + '<span style="position:absolute;left:0;top:0;width:60px;height:30px;background:red"></span></span>'
          + '<button data-cand="tiny" data-role="button" type="button" style="display:inline-block;'
          + 'width:4px;height:4px">Tiny</button>'
          + '<button data-cand="contents" data-role="button" type="button" style="display:contents">Contents</button>'
          + '<button data-cand="disabled" data-role="button" type="button" disabled>Disabled</button>'
          + '<button data-cand="hidden" data-role="button" type="button" style="display:none">Hidden'
          + '<span data-cand="inside" data-role="button" role="button">Inside</span></button>'
          + '<input data-cand="range" data-role="none" type="range">'
          + '<input data-cand="color" data-role="none" type="color">'
          + '<site-dropdown data-cand="undefined" data-role="button" role="button">Undefined</site-dropdown>'
          + '<a data-cand="below" data-role="link" style="position:absolute;top:3000px" href="/gone">Below</a>';
        const first = scanVisualViewport();
        // How big a native widget is, and whether a 4x4 request for one gets a
        // box at all, belongs to the engine. So the expectation is measured on
        // the page: a control is a candidate exactly when the engine gave it a
        // box that can be described and hit-tested inside the viewport.
        const measured = Array.from(document.querySelectorAll('[data-cand]'), el => {
          const rect = el.getBoundingClientRect();
          const x = Math.max(0, rect.left), y = Math.max(0, rect.top);
          const centre = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
          return { label: el.dataset.cand, role: el.dataset.role, x, y,
            w: Math.min(first.width, rect.right) - x, h: Math.min(first.height, rect.bottom) - y,
            rects: el.getClientRects().length, defined: !el.matches(':not(:defined)'),
            disabled: el.matches(':disabled,[aria-disabled=true]'),
            hittable: Boolean(centre) && (el === centre || el.contains(centre)) };
        });
        const keep = m => m.role !== 'none' && m.defined && !m.disabled && m.rects > 0
          && m.hittable && m.w >= 6 && m.h >= 6;
        const named = {
          captured: Boolean(first),
          expected: measured.filter(keep).map(m => ({ label: m.label, role: m.role, box: [m.x, m.y, m.w, m.h] })),
          scan: first?.controls.map(c => ({ role: c.role, box: [c.x, c.y, c.w, c.h] })) ?? [],
          omitted: measured.filter(m => !keep(m)).map(m => ({ label: m.label, box: [m.x, m.y, m.w, m.h] })),
          tiny: measured.find(m => m.label === 'tiny'),
        };
        slot.innerHTML = '<a href="/x">Link</a> '.repeat(139) + '<a href="/edge">EdgeLink</a>';
        const dense = scanVisualViewport();
        const index = dense.controls.findIndex(c => c.name === 'EdgeLink');
        const target = dense.controls[index];
        const { candidates, targetId } = visualCandidates(dense, index);
        const chosen = candidates.find(c => c.id === targetId);
        slot.innerHTML = '<div style="line-height:12px">'
          + ('<a href="/x" style="display:inline-block;width:20px;height:12px;'
            + 'font:10px/12px Arial;text-align:center">L</a> ').repeat(1100) + '</div>';
        const capped = scanVisualViewport();
        slot.innerHTML = '';
        return {
          named,
          dense: { captured: Boolean(dense), controls: dense?.controls.length, candidates: candidates.length,
            matches: Boolean(chosen) && chosen.x === target.x / dense.width && chosen.y === target.y / dense.height
              && chosen.width === target.w / dense.width && chosen.height === target.h / dense.height,
            leaked: JSON.stringify(candidates).includes('Link') },
          capped: capped === null, cleared: Boolean(scanVisualViewport()),
        };
      });
      assert.equal(result.named.captured, true, 'a public page with awkward controls was refused');
      assert.equal(result.named.scan.length, result.named.expected.length,
        'the candidate list is not exactly the controls the engine gave a describable box to');
      for (const [index, want] of result.named.expected.entries()) {
        const got = result.named.scan[index];
        assert.equal(got.role, want.role, want.label + ' lost the role the dataset knows');
        assert.ok(want.box.every((value, side) => Math.abs(value - got.box[side]) <= 1),
          want.label + ' is not at the box the engine painted for it');
      }
      // A control the engine never gave a describable box to is never named.
      for (const entry of result.named.omitted) {
        assert.ok(!result.named.scan.some(c => entry.box.every((value, side) => Math.abs(value - c.box[side]) <= 1)),
          entry.label + ' has no describable box and was named anyway');
      }
      // A 4x4 request for a native button is not a 4x4 box in either build: the
      // candidate list follows the box the engine really painted, not the style.
      assert.ok(result.named.tiny.w >= 6 && result.named.tiny.h >= 6,
        'the 4x4 button kept a describable box in both builds');
      assert.ok(result.named.expected.some(c => c.label === 'tiny'),
        'the 4x4 button was left out although the engine gave it a describable box');
      assert.ok(result.dense.captured, 'a dense public page was refused');
      assert.ok(result.dense.controls > 100, 'a dense page lost its candidate reduction case');
      assert.equal(result.dense.candidates, 100, 'the candidate list is not bounded to 100');
      assert.equal(result.dense.matches, true, 'the target candidate is no longer the target control');
      assert.equal(result.dense.leaked, false, 'a control name left the scan in a candidate');
      assert.equal(result.capped, true, 'a scan kept naming controls past its bound');
      assert.equal(result.cleared, true, 'the page stopped being recordable');
    } finally { await browser.close(); }
  });
}
