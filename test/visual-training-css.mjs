import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium, firefox } from 'playwright';

// Offline reproductions of the IANA search widget's clearfix and the
// Python tutorial's inline note heading and image. Both are ordinary public
// paint: nothing on this page may be hidden, repainted or refused.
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

// Generated content, transforms, negative spacing and display:contents all move
// pixels around. None of them is a reason to throw a capture away any more.
const ordinaryPaint = [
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
];

for (const [build, engine] of [['chrome', chromium], ['firefox', firefox]]) {
  test(build + ' stores inline punctuation, images and generated paint unchanged', async () => {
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
      const result = await page.evaluate(async ([data, rules]) => {
        const { scanVisualViewport } = await import('/visual-training-scan.js');
        const { encodeCanvasRegion, decodeImage } = await import('/vision-encoder.js');
        window.browser = { dom: { openOrClosedShadowRoot: () => null } };
        window.__wb_ax_lookup = ref => ref === 'ref_1' && document.querySelector('button');
        const scans = () => [null, { ref: 'ref_1' }].map(target => scanVisualViewport(target));

        // The pixels the browser really rendered, reconstructed in the same
        // pipeline the collector uses: encode the capture, decode it again.
        const source = document.createElement('canvas');
        source.width = innerWidth;
        source.height = innerHeight;
        const image = new Image();
        image.src = 'data:image/png;base64,' + data;
        await image.decode();
        source.getContext('2d').drawImage(image, 0, 0);
        const painted = canvas => {
          const rgba = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
          let colon = false, graphic = false;
          for (let i = 0; i < rgba.length; i += 4) {
            colon ||= rgba[i] > 200 && rgba[i + 1] < 100 && rgba[i + 2] < 100;
            graphic ||= rgba[i + 2] > 200 && rgba[i] < 100;
          }
          return { colon, graphic };
        };
        const encoded = await encodeCanvasRegion(source, null, { mimeType: 'image/webp', quality: 0.92 });
        const bitmap = await decodeImage(encoded.dataUrl);
        const round = new OffscreenCanvas(bitmap.width, bitmap.height);
        round.getContext('2d').drawImage(bitmap, 0, 0);
        bitmap.close?.();

        // A scan describes controls only. It carries no mask geometry and never
        // repeats the text of an element it did not name.
        const found = scans().map(scan => {
          if (!scan) throw Error('Ordinary public paint was rejected');
          if (scan.masks !== undefined) throw Error('A scan must not carry mask geometry');
          if (JSON.stringify(scan).includes('PRIVATE-')) throw Error('Private page text leaked into the scan');
          const box = document.querySelector('button').getBoundingClientRect();
          const control = scan.controls.find(c => c.role === 'button');
          if (!control || Math.abs(control.x - box.left) > 1 || Math.abs(control.y - box.top) > 1
              || Math.abs(control.w - box.width) > 1 || Math.abs(control.h - box.height) > 1) {
            throw Error('The control box no longer matches the captured pixels');
          }
          return { role: control.role, states: scan.states.length };
        });

        const extra = document.querySelector('#extra');
        const rejected = rules.filter(rule => {
          extra.textContent = rule;
          return !scans().every(Boolean);
        });
        extra.textContent = '';

        // A credential field is a reason to skip this capture completely. It is
        // never a reason to draw over it.
        document.body.appendChild(document.createElement('input')).type = 'password';
        const credential = { scan: scans().some(Boolean) };
        return { captured: painted(source), stored: painted(round), encodedMime: encoded.mimeType,
          found, rejected, credential };
      }, [png.toString('base64'), ordinaryPaint]);

      assert.deepEqual(result, {
        // The red colon and the blue graphic are on screen, and they are still
        // there after the pipeline stored the frame.
        captured: { colon: true, graphic: true },
        stored: { colon: true, graphic: true },
        encodedMime: 'image/webp',
        found: Array(2).fill({ role: 'button', states: 1 }),
        rejected: [],
        credential: { scan: false },
      });
    } finally { await browser.close(); }
  });
}
