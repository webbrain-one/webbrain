import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { composeScrollPanels } from '../src/chrome/src/agent/scroll-panel-image.js';

test('both browsers share the scroll panel capture and compositor', () => {
  for (const file of ['scroll-panels.js', 'scroll-panel-image.js']) {
    const source = browser => readFileSync(new URL(`../src/${browser}/src/agent/${file}`, import.meta.url), 'utf8');
    assert.equal(source('chrome'), source('firefox'));
  }
});

// Record image placements without allocating enormous canvases. For rendered
// scanline checks in the extension see quality/full-page-scroll-mv3.mjs.
function renderer(t) {
  const calls = [];
  let open = false;
  const { createImageBitmap, OffscreenCanvas } = globalThis;
  globalThis.createImageBitmap = async blob => {
    assert.equal(open, false, 'decode images sequentially');
    open = true;
    return { ...JSON.parse(await blob.text()), close() { open = false; } };
  };
  globalThis.OffscreenCanvas = class {
    constructor(width, height) { Object.assign(this, { width, height }); }
    getContext() { return { drawImage: (image, ...args) => calls.push([image.name, ...args]) }; }
    async convertToBlob({ type }) {
      assert.equal(open, false);
      assert.equal(type, 'image/png');
      return new Blob([JSON.stringify([this.width, this.height])], { type });
    }
  };
  t.after(() => {
    if (createImageBitmap) globalThis.createImageBitmap = createImageBitmap;
    else delete globalThis.createImageBitmap;
    if (OffscreenCanvas) globalThis.OffscreenCanvas = OffscreenCanvas;
    else delete globalThis.OffscreenCanvas;
  });
  return calls;
}
const png = (name, width, height) => new Blob([JSON.stringify({ name, width, height })]);
const size = result => JSON.parse(atob(result.dataUrl.split(',')[1]));
const region = (x, y, w, h) => ({ kind: 'input', rect: { x, y, w, h } });
const snapshot = (...regions) => ({ coordinateSpace: 'page', viewport: { width: 200, height: 300 }, regions });
const base = () => ({
  captureBounds: { x: 50, y: 25, width: 200, height: 300 },
  dataUrl: png('base', 250, 375),
  snapshot: snapshot(),
});
const panel = (name, x, y, offsets) => ({
  x, y, width: 80, height: 80,
  tiles: offsets.map(offset => ({ offset, dataUrl: png(name + offset, 100, 100), snapshot: snapshot() })),
});

test('side-by-side panels share extra height, later rows move and final tiles overlap at their actual offset', async t => {
  const calls = renderer(t);
  const page = base();
  const left = panel('a', 70, 45, [0, 80, 120]);
  const right = panel('b', 155, 45, [0, 30]);
  const below = panel('c', 70, 165, [0, 80]);
  page.snapshot = snapshot(region(52, 115, 10, 20), region(80, 275, 50, 10));
  left.tiles[2].snapshot = snapshot(region(65, 43, 20, 10), region(165, 50, 15, 15));
  below.tiles[1].snapshot = snapshot(region(140, 235, 40, 20));

  const result = await composeScrollPanels(page, [below, left, right], 4);
  assert.deepEqual(result.captureBounds, { x: 50, y: 25, width: 200, height: 500 });
  assert.deepEqual(size(result), [250, 625]);
  assert.deepEqual(calls.map(([name, ...args]) => [name, ...args.slice(-4)]), [
    ['base', 0, 0, 250, 125], ['base', 0, 125, 250, 150],
    ['base', 0, 275, 250, 150], ['base', 0, 425, 250, 100],
    ['base', 0, 525, 250, 100],
    ['a0', 25, 25, 100, 100], ['a80', 25, 125, 100, 100], ['a120', 25, 175, 100, 100],
    ['b0', 131, 25, 100, 100], ['b30', 131, 63, 100, 100],
    ['b30', 131, 163, 100, 112],
    ['c0', 25, 325, 100, 100], ['c80', 25, 425, 100, 100],
  ]);
  assert.deepEqual(result.snapshot, {
    coordinateSpace: 'page', viewport: { width: 200, height: 500 },
    regions: [region(52, 115, 10, 140), region(80, 475, 50, 10),
      region(70, 165, 15, 8), region(140, 435, 10, 10)],
  });
});

test('a shorter column keeps its own footer and a second pane alongside a taller neighbor', async t => {
  const calls = renderer(t);
  const page = base();
  page.snapshot = snapshot(region(80, 105, 40, 10));
  const first = { ...panel('a', 70, 45, [0, 60]), height: 60 };
  const adjacent = panel('b', 155, 45, [0, 30]);
  const next = panel('c', 70, 115, [0, 20]);
  adjacent.tiles[1].snapshot = snapshot(region(170, 120, 10, 5));
  next.tiles[1].snapshot = snapshot(region(80, 125, 10, 20));
  const result = await composeScrollPanels(page, [next, adjacent, first]);
  assert.equal(result.captureBounds.height, 380);
  assert.deepEqual(result.snapshot.regions, [
    region(80, 165, 40, 10), region(170, 150, 10, 35), region(80, 205, 10, 20),
  ]);
  assert.deepEqual(calls.filter(([name]) => name === 'base').map(call => call.slice(-4)), [
    [0, 0, 250, 100], [0, 100, 250, 75], [0, 175, 250, 113],
    [0, 288, 250, 25], [0, 313, 250, 162],
  ]);
  assert.deepEqual(calls.find(([name]) => name === 'c0'), ['c0', 25, 188, 100, 100]);
});

test('fractional native DPR avoids accumulating the original viewport rounding error', async t => {
  renderer(t);
  const page = { dataUrl: png('base', 1574, 1004), dpr: 1.25, snapshot: null,
    captureBounds: { x: 0, y: 0, width: 1259, height: 803 } };
  const list = { ...panel('p', 150, 64, [0, 655, 1310, 1965, 2157]), width: 960, height: 655 };
  const result = await composeScrollPanels(page, [list]);
  assert.deepEqual(size(result), [1574, 3700]);
  assert.equal(result.snapshot, null);
});

test('invalid or incomplete privacy coverage only permits local preview and saving', async t => {
  renderer(t);
  const page = base();
  page.snapshot = snapshot(region(60, 40, 10, 10));
  const block = panel('p', 70, 45, [0, 80]);
  for (const scan of [null, { ...snapshot(), coordinateSpace: 'viewport' }, snapshot(region(1, NaN, 1, 1)),
    snapshot(region(80, 55, 10, 10))]) {
    block.tiles[1].snapshot = scan;
    const result = await composeScrollPanels(page, [block], 1);
    assert.equal(result.snapshot, null);
    assert.deepEqual(size(result), [250, 475]);
  }
  await assert.rejects(composeScrollPanels(page, [panel('bad', 70, 45, [0, 81])]), /Incomplete/);
});

test('downscaling respects both canvas limits and all strips share rounded edges', async t => {
  const calls = renderer(t);
  for (const width of [1000, 8000]) {
    calls.length = 0;
    const page = base();
    page.dataUrl = png('base', width, 30000);
    const result = await composeScrollPanels(page, [panel('p', 70, 45, [0, 80, 160])]);
    const [w, h] = size(result);
    assert.ok(h <= 32760 && w * h <= 64_000_000);
    assert.ok(Math.abs(w - h * width / 46000) < 1);
    const [, , footer, first, second, third] = calls;
    for (const [a, b] of [[first, second], [second, third], [third, footer]]) {
      assert.equal(a.at(-3) + a.at(-1), b.at(-3));
    }
    assert.equal(footer.at(-3) + footer.at(-1), h);
  }
});
