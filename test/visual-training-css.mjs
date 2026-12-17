import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium, firefox } from 'playwright';

// Offline reproductions of the IANA search widget's clearfix and the
// Python tutorial's inline note heading and image.
const fixture = `<!doctype html><style>
  body { margin: 30px; font: 24px/1.6 sans-serif }
  div::after { content: "."; display: block; clear: both; visibility: hidden; height: 0 }
  p { display: inline; font-weight: bold }
  p::after { content: ":"; color: red }
  img { width: 24px; height: 24px }
  </style><style id="extra"></style>
  <div><button type="button">Next</button></div>
  <p data-note="PRIVATE-ATTRIBUTE">PRIVATE-NOTE</p>
  <img alt="PRIVATE-ALT" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24'%3E%3Crect width='24' height='24' fill='blue'/%3E%3C/svg%3E">`;

for (const [build, engine] of [['chrome', chromium], ['firefox', firefox]]) {
  test(build + ' masks inline punctuation and loaded images and rejects unsafe generated paint', async () => {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({ viewport: { width: 600, height: 240 } });
      await page.route('**/*', async route => {
        const { origin, pathname } = new URL(route.request().url());
        if (origin !== 'https://notes.example.test') return route.abort();
        if (pathname === '/') return route.fulfill({ contentType: 'text/html', body: fixture });
        if (!/^\/[-a-z0-9]+\.js$/.test(pathname)) return route.abort();
        return route.fulfill({ contentType: 'text/javascript',
          body: await readFile('src/' + build + '/src/agent' + pathname) });
      });
      await page.goto('https://notes.example.test/');
      const png = await page.screenshot();
      const result = await page.evaluate(async data => {
        const { scanVisualViewport, visualLabels } = await import('/visual-training-scan.js');
        const { mask } = await import('/visual-training.js');
        window.browser = { dom: { openOrClosedShadowRoot: () => null } };
        window.__wb_ax_lookup = ref => ref === 'ref_1' && document.querySelector('button');
        const scans = () => [null, { ref: 'ref_1' }].map(target => scanVisualViewport(target, visualLabels));
        const source = document.createElement('canvas');
        source.width = innerWidth;
        source.height = innerHeight;
        const image = new Image();
        image.src = 'data:image/png;base64,' + data;
        await image.decode();
        source.getContext('2d').drawImage(image, 0, 0);
        const pixels = canvas => {
          const rgba = canvas.getContext('2d').getImageData(0, 0, innerWidth, innerHeight).data;
          let colon = false, graphic = false;
          for (let i = 0; i < rgba.length; i += 4) {
            colon ||= rgba[i] > 200 && rgba[i + 1] < 100 && rgba[i + 2] < 100;
            graphic ||= rgba[i + 2] > 200 && rgba[i] < 100;
          }
          return { colon, graphic };
        };
        const masked = scans().map(scan => {
          if (!scan || JSON.stringify(scan).includes('PRIVATE-')) throw Error('Unsafe or missing scan');
          for (const el of document.querySelectorAll('p,img')) {
            const r = el.getBoundingClientRect();
            if (!scan.masks.some(m => m.x <= r.left && m.x + m.w >= r.right
                && m.y <= r.top && m.y + m.h >= r.bottom)) throw Error('Missing host mask');
          }
          return pixels(mask(source, scan));
        });
        const extra = document.querySelector('#extra');
        const accepted = [
          'div::after { visibility: visible }',
          'p::after { content: "PRIVATE" }',
          'p::after { content: attr(data-note) }',
          'p::after { content: counter(details) }',
          'p::after { content: url("data:,private") }',
          'p::after { background-image: linear-gradient(red, blue) }',
          'p::after { text-shadow: 140px 0 red }',
          'p::after { position: absolute; left: 300px }',
          'p::after { transform: translateX(80px) }',
          'p::after { translate: 80px }',
          'p::after { margin-left: -60px }',
          'p::after { letter-spacing: -100px }',
          'p { word-spacing: -100px }',
          'p::after { vertical-align: 100px }',
          'p::after { font: 100px serif }',
          'p { display: contents }',
        ].filter(rule => {
          extra.textContent = rule;
          return scans().some(Boolean);
        });
        extra.textContent = '';
        document.body.appendChild(document.createElement('input')).type = 'password';
        return { original: pixels(source), masked, accepted, sensitive: scans().some(Boolean) };
      }, png.toString('base64'));
      assert.deepEqual(result, { original: { colon: true, graphic: true },
        masked: Array(2).fill({ colon: false, graphic: false }), accepted: [], sensitive: false });
    } finally { await browser.close(); }
  });
}
