import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium, firefox } from 'playwright';

// An article with a search bar, feedback field and collapsed widgets. All
// browser requests are intercepted. No image or model request leaves the test.
const fixture = `<!doctype html><title>Public reading list</title>
  <style>input, textarea { display:block; width:260px; height:42px; background:#ee0000 }
    button { padding: 10px } </style>
  <header><input type="search" placeholder="PRIVATE-PLACEHOLDER" value="PRIVATE-QUERY"></header>
  <main contenteditable="false"><h1>Reading list</h1><button type="button">Expand</button>
    <input type="text" value="PRIVATE-TITLE"><textarea>PRIVATE-NOTES</textarea>
  </main>
  <aside hidden><site-dropdown></site-dropdown><iframe></iframe>
    <div contenteditable="true">PRIVATE-HIDDEN</div>
    <div style="transform:translateX(50%)">PRIVATE-CAPTION</div>
  </aside><section></section>`;

async function articlePage(browser, build, body) {
  const page = await browser.newPage({ viewport: { width: 800, height: 900 } });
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

for (const [build, browserType] of [['chrome', chromium], ['firefox', firefox]]) {
  test(build + ' repaints only exact, unobstructed catalogue labels on both masked copies', async () => {
    const browser = await browserType.launch();
    try {
      const page = await articlePage(browser, build, `<!doctype html><title>Documentation</title>
        <style>
          body { margin:24px }
          a, button, h1, h2, p, input { display:block; width:max-content; margin:0 0 22px;
            font:22px/30px Arial; color:red; padding:0; border:0 }
          input { width:250px; background:red }
          section { position:relative; width:max-content }
          section input { position:absolute; top:0; left:calc(100% - 4px) }
          button.ungenerated::after { background:red }
          button.trailing::after { content:""; display:inline-block; width:5px; height:5px; background:red }
          button.corner::after { content:""; position:absolute; width:5px; height:5px; background:red }
          button.ghost::after { content:""; position:absolute; inset:0; background:red; opacity:0; pointer-events:none }
          span.ghosthost::after { content:""; position:absolute; inset:0; background:red }
        </style>
        <a href="/home" class="safe">Home</a>
        <button type="button" class="safe">Search</button>
        <h1 class="safe" style="margin-bottom:0">Python Library Reference</h1>
        <a href="/library" class="safe" style="margin-bottom:0">Library reference</a>
        <a href="/custom">Home PRIVATE-NAME</a>
        <button type="button" aria-label="Search">PRIVATE-QUERY</button>
        <a href="/mixed" aria-label="Custom">Next</a>
        <p>Home</p>
        <input value="Search">
        <section><h2>Help</h2><input value="PRIVATE-VALUE"></section>
        <span style="opacity:0"><button type="button" style="display:inline-block;margin:0">Search</button><h2 style="display:inline-block;margin:0">Help</h2></span>
        <span style="visibility:hidden"><a href="/next" style="display:inline-block;margin:0">Next</a></span>
        <span style="opacity:.5"><button type="button" style="display:inline-block;margin:0">Cancel</button></span>
        <button type="button" style="display:inline-block;margin:0;color:transparent">Search</button>
        <h2 style="display:inline-block;margin:0;-webkit-text-fill-color:transparent">Help</h2>
        <a href="/next" style="display:inline-block;margin:0;color:rgba(0,0,0,0)">Next</a>
        <button type="button" style="display:inline-block;margin:0;-webkit-text-fill-color:rgba(0,0,0,0)">Cancel</button>
        <button type="button" style="display:inline-block;margin:0;clip-path:circle(1px at 50% 50%)">Search</button>
        <h2 style="display:inline-block;margin:0;overflow:hidden;width:36px;white-space:nowrap">Help</h2>
        <span style="display:inline-block;clip-path:inset(0 90% 0 0)"><button type="button" style="display:inline-block;margin:0">Cancel</button></span>
        <span style="display:inline-block;overflow:hidden;width:30px"><a href="/next" style="display:inline-block;margin:0">Next</a></span>
        <div style="margin-top:22px"><span style="position:relative;display:inline-block"><button type="button" style="display:inline-block;margin:0">Search</button><span style="position:absolute;inset:0;background:red;pointer-events:none"></span></span>
        <span style="background:red;display:inline-block;margin-left:20px"><button type="button" class="safe" style="display:inline-block;margin:0">Done</button></span>
        <span style="position:relative;display:inline-block;margin-left:20px"><span style="position:absolute;inset:0;background:red;z-index:0"></span><button type="button" class="safe" style="display:inline-block;margin:0;position:relative;z-index:1">Search</button></span>
        <button type="button" class="safe ungenerated" style="display:inline-block;margin:0 0 0 20px">Search</button>
        <button type="button" class="safe trailing" style="display:inline-block;margin:0 0 0 20px">Search</button>
        <button type="button" class="safe corner" style="display:inline-block;margin:0 0 0 20px;position:relative">Search</button>
        <button type="button" class="safe ghost" style="display:inline-block;margin:0 0 0 20px;position:relative">Search</button>
        <span style="position:relative;display:inline-block;margin-left:20px"><button type="button" class="safe" style="display:inline-block;margin:0">Search</button><span style="position:absolute;inset:0;opacity:0;pointer-events:none"><span style="position:absolute;inset:0;background:red"></span></span></span>
        <span style="position:relative;display:inline-block;margin-left:20px"><button type="button" class="safe" style="display:inline-block;margin:0">Search</button><span class="ghosthost" style="position:absolute;inset:0;opacity:0;pointer-events:none"></span></span>
        <span style="position:relative;display:inline-block;margin-left:20px"><button type="button" class="safe" style="display:inline-block;margin:0">Search</button><span style="position:absolute;inset:0;background:red;clip-path:circle(1px at 0 0);pointer-events:none"></span></span>
        <span style="position:relative;display:inline-block;margin-left:20px"><button type="button" style="display:inline-block;margin:0">Search</button><span style="position:absolute;inset:0;background:red;clip-path:circle(60px at 50% 50%);pointer-events:none"></span></span>
        <span style="position:relative;display:inline-block;margin-left:20px"><button type="button" style="display:inline-block;margin:0">Search</button><span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none">Status</span></span>
        <span style="position:relative;display:inline-block;margin-left:20px"><button type="button" class="safe" style="display:inline-block;margin:0">Search</button><span style="position:fixed;inset:0;pointer-events:none">Status</span></span>
        <span style="position:relative;display:inline-block;margin-left:20px"><button type="button" style="display:inline-block;margin:0">Search</button><span style="position:absolute;inset:0;box-shadow:inset 0 0 0 60px red;pointer-events:none"></span></span>
        <span style="position:relative;display:inline-block;margin-left:20px"><button type="button" class="safe" style="display:inline-block;margin:0">Search</button><span style="position:fixed;inset:0;box-shadow:inset 0 0 0 1px red;pointer-events:none"></span></span></div>
        <div style="margin-top:22px"><span style="position:relative;display:inline-block"><div><button type="button" class="safe" style="display:inline-block;margin:0;position:relative;z-index:2">Search</button></div><span style="position:absolute;inset:0;background:red;z-index:1;pointer-events:none"></span></span>
        <span style="position:relative;display:inline-block;margin-left:20px"><button type="button" class="safe" style="display:inline-block;margin:0">Search</button><span style="position:fixed;inset:0;box-shadow:0 0 0 1px red;pointer-events:none"></span></span></div>
        <div style="margin-top:22px;position:relative;display:flex"><button type="button" class="safe" style="z-index:2">Search</button><span style="position:absolute;inset:0;background:red;z-index:1;pointer-events:none"></span></div>
        <div style="margin-top:22px"><span style="position:relative;display:inline-block"><h2 class="safe" style="display:inline-block;margin:0">Help</h2></span><span style="display:inline-block;background:red;margin-left:-30px;width:80px;height:30px"></span></div>`);
      await page.evaluate(() => {
        window.browser = { dom: { openOrClosedShadowRoot: () => null } };
        window.__wb_ax_lookup = ref => ref === 'ref_1' && document.querySelector('button');
      });
      // Execute the serialized scanner in the browser without its module scope.
      const { readVisualScan, visualLabels } = await import('../src/' + build + '/src/agent/visual-training-scan.js');
      const api = build === 'firefox'
        ? { tabs: { executeScript: async (_, { code }) => [await page.evaluate(code)] } }
        : { scripting: { executeScript: async ({ func, args }) => [
          { result: await page.evaluate('(' + func.toString() + ')(...' + JSON.stringify(args) + ')') },
        ] } };
      const vision = await readVisualScan(api, 1);
      const dom = await readVisualScan(api, 1, { ref: 'ref_1' });
      assert.equal(dom.selected.ref, 'ref_1');
      assert.deepEqual(vision.masks, dom.masks);
      // Help qualifies during scanning, but its right edge overlaps the input.
      assert.deepEqual(vision.masks.filter(m => m.caption !== undefined).map(m => visualLabels[m.caption]),
        ['Home', 'Search', 'Python Library Reference', 'Library Reference', 'Help', 'Done', 'Search', 'Search', 'Search', 'Search', 'Search', 'Search', 'Search', 'Search', 'Search', 'Search', 'Search', 'Search', 'Search', 'Help']);
      const png = (await page.screenshot()).toString('base64');
      await page.evaluate(async ({ png, scans }) => {
        const { mask } = await import('/visual-training.js');
        const image = new Image();
        image.src = 'data:image/png;base64,' + png;
        await image.decode();
        const source = document.createElement('canvas');
        source.width = image.width;
        source.height = image.height;
        source.getContext('2d').drawImage(image, 0, 0);
        const original = source.toDataURL();
        function assertOpaque(pixels) {
          const colors = new Set(['128,128,128,255', '232,237,243,255', '102,112,133,255', '245,246,248,255']);
          for (let i = 0; i < pixels.length; i += 4) {
            if (!colors.has(pixels.subarray(i, i + 4).join(','))) throw Error('Uncovered private pixels');
          }
        }
        for (const scan of scans) {
          const copy = mask(source, scan).getContext('2d');
          for (const el of document.querySelectorAll('a,button,h1,h2,p,input')) {
            const range = document.createRange();
            range.selectNodeContents(el);
            const r = el.matches('input') ? el.getBoundingClientRect() : range.getBoundingClientRect();
            const pixels = copy.getImageData(r.x, r.y, r.width, r.height).data;
            if (el.matches('.safe')) {
              // The page text is red. Require new dark ink and a white background.
              let ink = 0, paper = 0;
              for (let i = 0; i < pixels.length; i += 4) {
                const [red, green, blue] = pixels.subarray(i, i + 3);
                if (red > blue) throw Error('Original text survived masking');
                if (red < 100 && blue > red) ink++;
                if (red === 255 && green === 255 && blue === 255) paper++;
              }
              if (ink < 20 || paper < 20) throw Error('Unreadable label ' + el.textContent);
            } else if (el.matches('input') || el.closest('section')) {
              // An opaque field can cover part of an adjacent masked label.
              assertOpaque(pixels);
            } else if (!pixels.every((v, i) => v === (i % 4 === 3 ? 255 : 128))) {
              throw Error('Uncovered private or overlapping pixels in ' + el.outerHTML);
            }
          }
          if (source.toDataURL() !== original) throw Error('Modified source canvas');
        }
      }, { png, scans: [vision, dom] });
    } finally { await browser.close(); }
  });

  test(build + ' keeps dense controls legible, separates fields and never paints the original content', async () => {
    const browser = await browserType.launch();
    try {
      const page = await articlePage(browser, build, `<!doctype html><title>Blog Index</title>
        <style>body{margin:36px;font:16px/22px Arial}nav{display:flex;gap:20px}
          textarea{display:block;width:420px;height:110px;background:#e00}</style>
        <nav><a href="/past">Past</a><a href="/context"><span>Context</span></a>
          <button type="button"><span>Reply</span></button>
          <a href="/logging">Logging</a><a href="/private"><span>Share</span> PRIVATE</a></nav>
        <div>PRIVATE-CONTENT</div><textarea>PRIVATE-NOTES</textarea>
        <a href="/comments">Comments</a>`);
      const result = await page.evaluate(async () => {
        const { scanVisualViewport, visualLabels } = await import('/visual-training-scan.js');
        const { mask } = await import('/visual-training.js');
        window.browser = { dom: { openOrClosedShadowRoot: () => null } };
        const field = document.querySelector('textarea');
        const r = field.getBoundingClientRect();
        const source = document.createElement('canvas');
        source.width = innerWidth; source.height = innerHeight;
        const render = color => {
          const scan = scanVisualViewport(null, visualLabels);
          if (!scan) throw Error('Public navigation blocked');
          const ctx = source.getContext('2d');
          ctx.fillStyle = color;
          ctx.fillRect(0, 0, source.width, source.height);
          const copy = mask(source, scan).getContext('2d');
          const pixel = (x, y) => Array.from(copy.getImageData(x, y, 1, 1).data);
          const content = copy.getImageData(r.x - 4, r.y - 4, r.width + 8, r.height + 8).data;
          return { captions: scan.masks.filter(m => m.caption !== undefined).map(m => visualLabels[m.caption]),
            border: pixel(r.x, r.y + 8), center: pixel(r.x + 50, r.y + 50), content };
        };
        const plain = render('red');
        field.focus();
        const focused = render('red');
        field.value = 'different value with a different length';
        const replaced = render('blue');
        document.title = 'Logging in';
        return { labels: plain.captions, plain: plain.border, focused: focused.border, interior: focused.center,
          same: focused.content.every((v, i) => v === replaced.content[i]),
          blocked: scanVisualViewport(null, visualLabels) === null };
      });
      assert.deepEqual(result, { labels: ['Past', 'Context', 'Reply', 'Comments'], plain: [102,112,133,255],
        focused: [37,99,235,255], interior: [232,237,243,255], same: true, blocked: true });
    } finally { await browser.close(); }
  });

  test(build + ' masks plain fields in both scans, ignores only unpainted widgets and rejects unsafe surfaces', async () => {
    const browser = await browserType.launch();
    try {
      const page = await articlePage(browser, build, fixture);
      await page.evaluate(async () => {
        const { scanVisualViewport } = await import('/visual-training-scan.js');
        const { mask } = await import('/visual-training.js');
        const roots = new WeakMap();
        window.browser = { dom: { openOrClosedShadowRoot: el => roots.get(el) } };
        window.__wb_ax_lookup = ref => ref === 'ref_1' && document.querySelector('button');
        window.probe = () => [scanVisualViewport(), scanVisualViewport({ ref: 'ref_1' })];
        window.mask = mask;
        window.roots = roots;
      });
      const screenshot = await page.screenshot({ caret: 'initial' });
      const check = await page.evaluate(async png => {
        const image = new Image();
        image.src = 'data:image/png;base64,' + png;
        await image.decode();
        const [vision, dom] = window.probe();
        if (!vision || !dom) throw Error('Plain fields or collapsed widgets blocked the page');
        if (vision.controls.length !== 1 || vision.controls[0].role !== 'button'
            || dom.selected.ref !== 'ref_1') throw Error('Wrong controls');
        if (JSON.stringify([vision, dom]).includes('PRIVATE-')) throw Error('Field contents appeared in a scan');
        const source = document.createElement('canvas');
        source.width = image.width;
        source.height = image.height;
        const ctx = source.getContext('2d');
        ctx.drawImage(image, 0, 0);
        const masked = [vision, dom].map(scan => window.mask(source, scan).getContext('2d'));
        for (const el of document.querySelectorAll('input,textarea')) {
          const { x, y, width, height } = el.getBoundingClientRect();
          const pixels = c => c.getImageData(x, y, width, height).data;
          if (!pixels(ctx).includes(238)) throw Error('Missing red field');
          if (!masked.every(c => pixels(c).every((v, i, data) => {
            const start = i - i % 4;
            const palette = data[start] === 102 ? [102,112,133,255] : [232,237,243,255];
            return v === palette[i % 4];
          }))) {
            throw Error('Uncovered field pixels');
          }
        }
        const aside = document.querySelector('aside');
        aside.hidden = false;
        if (window.probe().some(Boolean)) throw Error('Visible widget accepted');
        aside.hidden = true;
        const again = window.probe();
        return again.every(s => s && s.generation !== vision.generation);
      }, screenshot.toString('base64'));
      assert.equal(check, true, 'showing and hiding a widget must invalidate a cached frame');

      const navigation = await page.evaluate(() => {
        const slot = document.querySelector('section');
        slot.innerHTML = '<a href="/login">log in</a>';
        const link = slot.firstElementChild;
        const [vision, dom] = window.probe();
        const r = link.getBoundingClientRect();
        const omitted = vision?.controls.length === 1 && !dom?.controls.some(c => c.role === 'link');
        const masked = [vision, dom].every(scan => scan?.masks.some(m =>
          m.x <= r.left && m.y <= r.top && m.x + m.w >= r.right && m.y + m.h >= r.bottom));
        const lookup = window.__wb_ax_lookup;
        window.__wb_ax_lookup = () => link;
        const blocked = !window.probe()[1];
        window.__wb_ax_lookup = lookup;
        slot.innerHTML = '<a style="display:inline-block;width:22px;height:14px" href="/index">go</a>'.repeat(140);
        const large = window.probe().every(scan => scan?.controls.length > 100);
        return { omitted, masked, blocked, large };
      });
      assert.deepEqual(navigation, { omitted: true, masked: true, blocked: true, large: true });

      const signing = await page.evaluate(() => {
        const slot = document.querySelector('section');
        const title = document.title;
        document.title = 'DNSSEC signing keys';
        slot.innerHTML = '<a href="/numbers">Numbers</a><a href="/dnssec">' +
          '<h2>Root Key Signing Key (DNSSEC)</h2><p>The Root Key Signing Key provides verification.</p></a>';
        const safe = window.probe().every(scan => scan?.controls.some(c => c.role === 'link'));
        document.title = 'Signing in';
        const blocked = window.probe().every(scan => !scan);
        document.title = title;
        return { safe, blocked };
      });
      assert.deepEqual(signing, { safe: true, blocked: true });

      const accepted = await page.evaluate(() => {
        const slot = document.querySelector('section');
        const leaks = [];
        for (const [name, html] of Object.entries({
          editor: '<div contenteditable="false"><div contenteditable>editable</div></div>',
          login: '<form><a href="/login">log in</a></form>',
          signin: '<button>Sign in</button>',
          signInId: '<button id="signInGoogle">Continue</button>',
          signingIn: '<button>Signing in</button>',
          signingBackIn: '<button>Signing you back in</button>',
          signInField: '<input name="sign_in">',
          signingKey: '<label>Signing key<textarea></textarea></label>',
          mixed: '<a href="/session"><span>Signing Key</span> Sign in</a>',
          dialog: '<div role="dialog"><a href="/login">Sign in</a></div>',
          payment: '<a href="/pay">payment</a>',
          frame: '<iframe style="opacity:0"></iframe>',
          custom: '<site-menu style="display:contents">visible text</site-menu>',
          offscreen: '<div style="position:absolute;top:3000px;transform:translateX(20px)">text</div>',
          clipped: '<input type="text" style="transform:scale(.8)">',
          sensitive: '<label>Account password<textarea></textarea></label>',
          labelled: '<label id="caption">Card number</label><input type="text" aria-labelledby="caption">',
          titled: '<textarea title="One-time-code"></textarea>',
          hidden: '<aside hidden><input type="email"></aside>',
          autofill: '<input type="search" autocomplete="one-time-code">',
          unknown: '<canvas></canvas>',
        })) {
          slot.innerHTML = html;
          if (window.probe().some(Boolean)) leaks.push(name);
        }
        slot.innerHTML = '<div hidden></div>';
        const host = slot.firstChild;
        window.roots.set(host, host.attachShadow({ mode: 'closed' }));
        if (window.probe().some(Boolean)) leaks.push('closed root');
        return leaks;
      });
      assert.deepEqual(accepted, []);
    } finally { await browser.close(); }
  });
}
