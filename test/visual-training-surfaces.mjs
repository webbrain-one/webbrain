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

for (const [build, browserType] of [['chrome', chromium], ['firefox', firefox]]) {
  test(build + ' masks plain fields in both scans, ignores only unpainted widgets and rejects unsafe surfaces', async () => {
    const browser = await browserType.launch();
    try {
      const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
      await page.route('**/*', async route => {
        const { origin, pathname } = new URL(route.request().url());
        if (origin !== 'https://article.example.test') return route.abort();
        if (pathname === '/') return route.fulfill({ contentType: 'text/html', body: fixture });
        if (!/^\/[-a-z0-9]+\.js$/.test(pathname)) return route.abort();
        return route.fulfill({ contentType: 'text/javascript', body: await readFile('src/' + build + '/src/agent' + pathname) });
      });
      await page.goto('https://article.example.test/');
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
          if (!masked.every(c => pixels(c).every((v, i) => v === (i % 4 === 3 ? 255 : 128)))) {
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
