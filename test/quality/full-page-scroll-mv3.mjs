// Exercise the real extension, CDP and OffscreenCanvas together. Test the
// centered chat in both a locked viewport and a slightly taller document.
import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';

const dpr = Number(process.argv.find(arg => arg.startsWith('--dpr='))?.slice(6) || 1);
const mixed = process.argv.includes('--mixed');
const late = process.argv.includes('--late-prepend');
const scaled = process.argv.includes('--scaled');
const sticky = process.argv.includes('--sticky');
// Scaled and sticky panels stay with the ordinary capture, unexpanded.
const unexpanded = scaled || sticky;
const rows = Array.from({ length: 37 }, (_, i) => ({ red: 30 + 5 * i, height: 76 }));
const header = { red: 230, height: 64 };
const footer = { red: 250, height: 84 };
const tail = { red: 255, height: 56 };
const bands = [header, ...rows, footer];
if (mixed) bands.push(tail);
const bandStyle = ({ red, height }) => `height: ${height}px; background: rgb(${red}, 85, 130)`;
const messages = rows.map((row, i) => `<div style="${bandStyle(row)}">Message ${i + 1}</div>`);
const fixture = `<!doctype html><meta charset="utf-8"><title>Chat</title>
<style>
  html, body, #app { margin: 0; height: 100vh; overflow: ${mixed ? 'visible' : 'hidden'}; }
  #app, main { display: flex; flex-direction: column; }
  #app { max-width: 960px; margin: auto; transform: translateZ(0); }
  main { flex: 1; min-height: 0; overflow: hidden; }
  header, footer { flex: none; }
  #messages { min-height: 0; flex: 1; overflow-y: auto; }
  ${scaled ? '#messages { transform: scale(0.5); }' : ''}
</style>
<div id="app">
  <header style="${bandStyle(header)}">Chat</header>
  <main>
    <div id="messages" role="log" style="overscroll-behavior: contain">
      ${sticky ? '<div style="position: sticky; top: 0; height: 40px; background: rgb(200, 85, 130)">Pinned</div>' : ''}
      ${messages.slice(late ? 4 : 2).join('')}
    </div>
    <footer style="${bandStyle(footer)}">Composer</footer>
  </main>
</div>
${mixed ? `<div style="${bandStyle(tail)}"></div>` : ''}
<script>
  const list = document.getElementById('messages');
  list.scrollTop = 1e6;
  let sawTop = false;
  // Prepend history once, anchoring the user to the previously visible row.
  list.addEventListener('scroll', function older() {
    if (list.scrollTop > 0) return;
    sawTop = true;
    list.removeEventListener('scroll', older);
    list.insertAdjacentHTML('afterbegin', ${JSON.stringify(messages.slice(late ? 2 : 0, late ? 4 : 2).join(''))});
    list.scrollTop = 152;
  });
  ${late ? `// Prepend the remaining history after the capture has retained tiles,
  // without anchoring the scroll position to the same content.
  let lateDone = false;
  list.addEventListener('scroll', () => {
    if (lateDone || !sawTop || list.scrollTop < 1400) return;
    lateDone = true;
    setTimeout(() => list.insertAdjacentHTML('afterbegin', ${JSON.stringify(messages.slice(0, 2).join(''))}), 30);
  });` : ''}
</script>`;

const server = http.createServer((_request, response) => {
  response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(fixture);
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const url = `http://127.0.0.1:${server.address().port}/chat`;
let context;
try {
  const extension = path.resolve('src/chrome');
  context = await chromium.launchPersistentContext('', {
    channel: 'chromium', headless: true, viewport: null,
    args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`,
      mixed ? '--window-size=1512,1133' : '--window-size=1280,900', `--force-device-scale-factor=${dpr}`,
      '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'],
  });
  const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
  const harness = await context.newPage();
  await harness.goto(`chrome-extension://${new URL(worker.url()).host}/src/ui/settings.html`);
  const page = await context.newPage();
  await page.goto(url);
  const state = () => page.evaluate(() => {
    const list = document.getElementById('messages');
    return {
      width: innerWidth, height: innerHeight, pageY: scrollY, pageHeight: document.documentElement.scrollHeight,
      listY: list.scrollTop, maxY: list.scrollHeight - list.clientHeight,
      styles: [...document.querySelectorAll('html, body, #app, main, #messages, header, footer')].map(el => el.style.cssText),
    };
  });
  const before = await state();
  assert.equal(before.pageHeight, before.height + (mixed ? tail.height : 0));
  assert.ok(before.listY > before.height && Math.abs(before.listY - before.maxY) < 1);
  const result = await harness.evaluate(async url => {
    const [tab] = await chrome.tabs.query({ url });
    return chrome.runtime.sendMessage({ target: 'background', action: 'capture_full_page_screenshot', tabId: tab.id });
  }, url);
  assert.equal(result.ok, true, result.error);
  const after = await state();
  assert.equal(after.maxY, before.maxY + (unexpanded ? 0 : late ? 304 : 152), 'scrolling loaded the older messages');
  assert.ok(Math.abs(after.listY - after.maxY) < 1, 'the user remains at the end of the conversation');
  assert.deepEqual(after, { ...before, listY: after.listY, maxY: after.maxY }, 'capture restores the page and styles');
  assert.match(result.dataUrl, /^data:image\/png;base64,/);

  // Read every scanline at the center to catch duplicated, omitted or shifted
  // rows, including repeated headers and the last partial tile.
  const image = await harness.evaluate(async dataUrl => {
    const bitmap = await createImageBitmap(await (await fetch(dataUrl)).blob());
    const { width, height } = bitmap;
    const ctx = new OffscreenCanvas(1, height).getContext('2d');
    ctx.drawImage(bitmap, -Math.floor(width / 2), 0);
    bitmap.close();
    const { data } = ctx.getImageData(0, 0, 1, height);
    const runs = [];
    for (let y = 0; y < height; y++) {
      const red = data[4 * y];
      if (runs.at(-1)?.red !== red) runs.push({ red, height: 0 });
      runs.at(-1).height++;
    }
    return { width, height, runs };
  }, result.dataUrl);
  const height = bands.reduce((sum, band) => sum + band.height, 0);
  if (unexpanded) {
    // A scaled panel mixes transformed and layout coordinates, and a
    // sticky child would repeat in every tile. Both stay with the
    // ordinary capture instead of being stitched.
    assert.equal(image.height, Math.round(before.height * dpr), 'unsupported panel is not expanded');
    assert.deepEqual(result.captureBounds, { x: 0, y: 0, width: before.width, height: before.height });
    assert.deepEqual(image.runs[0], { red: header.red, height: header.height * dpr });
    assert.ok(image.runs.some(run => run.red === footer.red), 'footer survives the ordinary capture');
  } else {
    assert.equal(image.height, Math.round(height * dpr), 'PNG includes the entire inner scroll range');
    assert.equal(image.width, Math.round(before.width * dpr));
    assert.deepEqual(image.runs, bands.map(band => ({ red: band.red, height: band.height * dpr })));
    assert.deepEqual(result.captureBounds, { x: 0, y: 0, width: before.width, height });
  }

  // A capture failure must also release the session and put the user back.
  // Unsupported panels never open a session, so there is nothing to release.
  if (!unexpanded) {
    await page.evaluate(() => { document.getElementById('messages').scrollTop = 320; });
    const middle = await state();
    const error = await harness.evaluate(async ({ url, width, height }) => {
      const [tab] = await chrome.tabs.query({ url });
      const { prepareScrollPanels } = await import(chrome.runtime.getURL('src/agent/scroll-panels.js'));
      const capture = await prepareScrollPanels(chrome.scripting, tab.id);
      try {
        await capture({ dataUrl: 'fixture', captureBounds: { x: 0, y: 0, width, height } }, {
          captureRect: async () => { throw new Error('fixture capture failed'); },
        });
      } catch (e) { return e.message; }
    }, { url, width: before.width, height: before.height });
    assert.equal(error, 'fixture capture failed');
    assert.deepEqual(await state(), middle);
  }
  console.log(JSON.stringify({ passed: true, dpr, late, scaled, sticky, rows: rows.length, width: image.width, height: image.height }));
} finally {
  await context?.close();
  await new Promise(resolve => server.close(resolve));
}
