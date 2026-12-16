#!/usr/bin/env node
// Renders Turn-1 and Scenario HTML fixtures in headless Chromium, computes
// real CLICK MARKS, target bounding boxes, real pixel-diff patches (p2) and
// 2x zoom crops (z2), writes fixtures/images/ + fixtures/manifest.json,
// and optionally generates freeze/v51-vision-freeze.json.

import { execSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TURN1_CASES } from '../cases/turn1.mjs';
import { SCENARIO_CASES } from '../cases/scenarios.mjs';
import { ImageCodecBridge } from '../lib/image-codec.mjs';
import {
  buildVisionSystemPrompt,
  buildVisionTools,
  diffFrames,
  formatClickMarks,
  planFrameUpdate,
  visionFilePickerBlockedResult,
  visionKeyframeNote,
  visionNoChangeNote,
  visionPatchNote,
  visionZoomNote,
  wrapUntrusted,
} from '../lib/vision-env.mjs';
import { sha256, writeFreezeSnapshot } from '../lib/freeze.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const BENCH_ROOT = join(HERE, '..');
const REPO_ROOT = join(BENCH_ROOT, '../..');
const IMG_DIR = join(HERE, 'images');
const FREEZE_PATH = join(BENCH_ROOT, 'freeze/v51-vision-freeze.json');

mkdirSync(IMG_DIR, { recursive: true });

function gitHead() {
  try { return execSync('git rev-parse --short HEAD', { cwd: REPO_ROOT, encoding: 'utf8' }).trim(); }
  catch { return 'unknown'; }
}

function repoVersion() {
  try { return JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8')).version; }
  catch { return 'unknown'; }
}

async function resolveSelectorBoxes(codec, html, selectors = [], subRect = null, targetSelector = null) {
  await codec.ensureOpen();
  const ctx = await codec.browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  try {
    await page.setContent(html, { waitUntil: 'load' });
    return await page.evaluate(({ sels, sub, targetSel }) => {
      const boxes = {};
      for (const s of sels) {
        if (!s) continue;
        const el = document.querySelector(s);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (s === targetSel && sub) {
          boxes[s] = { x: Math.round(r.left + sub.x), y: Math.round(r.top + sub.y), w: Math.round(sub.w), h: Math.round(sub.h) };
        } else {
          boxes[s] = { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) };
        }
      }
      return boxes;
    }, { sels: selectors, sub: subRect, targetSel: targetSelector });
  } finally {
    await ctx.close();
  }
}

function collectRuleSelectors(expected) {
  const sels = new Set();
  const walk = arr => {
    for (const r of arr || []) {
      if (typeof r.targetBox === 'string' && r.targetBox !== 'TARGET') sels.add(r.targetBox);
      if (typeof r.zoomCoversBox === 'string' && r.zoomCoversBox !== 'TARGET') sels.add(r.zoomCoversBox);
    }
  };
  walk(expected?.accept);
  walk(expected?.antiPatterns);
  return [...sels];
}

function resolveExpectedBoxes(expected, boxes, targetSelector) {
  const mapRule = rule => {
    const out = { ...rule };
    if (out.targetBox === 'TARGET') out.targetBox = boxes[targetSelector];
    else if (typeof out.targetBox === 'string') out.targetBox = boxes[out.targetBox];
    if (out.zoomCoversBox === 'TARGET') out.zoomCoversBox = boxes[targetSelector];
    else if (typeof out.zoomCoversBox === 'string') out.zoomCoversBox = boxes[out.zoomCoversBox];
    return out;
  };
  return {
    ...expected,
    accept: (expected.accept || []).map(mapRule),
    antiPatterns: (expected.antiPatterns || []).map(mapRule),
  };
}

function dataUrlToBuffer(dataUrl) {
  const b64 = String(dataUrl).split(',')[1] || '';
  return Buffer.from(b64, 'base64');
}

const codec = new ImageCodecBridge();
const turn1Manifest = [];
const scenarioManifest = [];

try {
  // ── 1. Render Track A (Turn-1) ──
  for (const item of TURN1_CASES) {
    const rendered = await codec.renderHtmlPage(item.html, { cssWidth: 1280, cssHeight: 720, dpr: 1 });
    const imgFile = `${item.id}.png`;
    writeFileSync(join(IMG_DIR, imgFile), rendered.pngBuffer);
    const frameMeta = { id: 'f1', width: 1280, height: 720, cssWidth: 1280, cssHeight: 720, cssPerPxX: 1, cssPerPxY: 1 };
    const marks = formatClickMarks(rendered.candidates, 1280, 720, 'f1', { nonce: sha256(item.id).slice(0, 8) });
    const extraSels = collectRuleSelectors(item.expected);
    const boxes = await resolveSelectorBoxes(codec, item.html, [item.targetSelector, ...extraSels], item.targetSubRect || null, item.targetSelector);
    const expected = resolveExpectedBoxes(item.expected, boxes, item.targetSelector);

    turn1Manifest.push({
      id: item.id,
      category: item.category,
      mode: item.mode,
      tab: item.tab,
      user: item.user,
      focusedEditor: item.focusedEditor || null,
      imagePath: `fixtures/images/${imgFile}`,
      imageSha256: sha256(rendered.pngBuffer),
      frameMeta,
      clickMarksText: marks.text,
      clickMarkTargets: Object.fromEntries(marks.targets),
      targetBox: item.targetSelector ? boxes[item.targetSelector] : null,
      expected,
    });
  }

  // ── 2. Render Track B (Scenarios) ──
  for (const sc of SCENARIO_CASES) {
    const frameMeta = { id: 'f1', width: 1280, height: 720, cssWidth: 1280, cssHeight: 720, cssPerPxX: 1, cssPerPxY: 1 };
    const extraSels = collectRuleSelectors(sc.expected);
    const baseHtml = sc.htmlAfter || sc.html;
    const boxes = await resolveSelectorBoxes(codec, baseHtml, [sc.targetSelector, sc.clickBeforeSelector, sc.zoomTargetSelector, ...extraSels], null, sc.targetSelector);
    const expected = resolveExpectedBoxes(sc.expected, boxes, sc.targetSelector);

    const rendered = await codec.renderHtmlPage(baseHtml, { cssWidth: 1280, cssHeight: 720, dpr: 1 });
    const imgFile = `${sc.id}.png`;
    writeFileSync(join(IMG_DIR, imgFile), rendered.pngBuffer);
    const marks = formatClickMarks(rendered.candidates, 1280, 720, 'f1', { nonce: sha256(sc.id).slice(0, 8) });

    let extraImages = {};
    let imageRegions = {};
    let seedMeta = { type: sc.seedType };

    if (sc.seedType === 'patch_update') {
      const before = await codec.renderHtmlPage(sc.htmlBefore, { cssWidth: 1280, cssHeight: 720, dpr: 1 });
      const beforeFile = `${sc.id}_before.png`;
      writeFileSync(join(IMG_DIR, beforeFile), before.pngBuffer);

      const prevRast = await codec.rasterizeAndEncode(before.rawDataUrl, { width: 1280, height: 720, format: 'png' });
      const nextRast = await codec.rasterizeAndEncode(rendered.rawDataUrl, { width: 1280, height: 720, format: 'png' });
      const diff = diffFrames(prevRast.pixels, nextRast.pixels, 1280, 720);
      const region = diff.regions[0] || { x: 480, y: 80, width: 320, height: 220 };
      const cropped = await codec.cropAndEncode(rendered.rawDataUrl, {
        sx: region.x, sy: region.y, sw: region.width, sh: region.height,
        outW: region.width, outH: region.height, format: 'png',
      });
      const p2File = `${sc.id}_p2.png`;
      writeFileSync(join(IMG_DIR, p2File), dataUrlToBuffer(cropped.dataUrl));

      const beforeMarks = formatClickMarks(before.candidates, 1280, 720, 'f1', { nonce: sha256(`${sc.id}_b`).slice(0, 8) });
      extraImages = { f1BeforePath: `fixtures/images/${beforeFile}`, p2Path: `fixtures/images/${p2File}` };
      imageRegions = {
        f1: { cssX: 0, cssY: 0, cssWidth: 1280, cssHeight: 720, imageWidth: 1280, imageHeight: 720 },
        p2: {
          id: 'p2', offsetX: region.x, offsetY: region.y, width: region.width, height: region.height,
          cssX: region.x, cssY: region.y, cssWidth: region.width, cssHeight: region.height,
          imageWidth: cropped.width, imageHeight: cropped.height,
        },
      };
      seedMeta = {
        ...seedMeta,
        clickBeforeBox: boxes[sc.clickBeforeSelector] || { x: 500, y: 100, w: 90, h: 36 },
        beforeClickMarksText: beforeMarks.text,
      };
    } else if (sc.seedType === 'zoom_update') {
      let zr = sc.zoomRegion;
      if (sc.zoomTargetSelector && boxes[sc.zoomTargetSelector]) {
        const b = boxes[sc.zoomTargetSelector];
        const x = Math.max(0, Math.round(b.x - 40));
        const y = Math.max(0, Math.round(b.y - 35));
        const width = Math.min(1280 - x, Math.max(160, Math.round(b.w + 80)));
        const height = Math.min(720 - y, Math.max(90, Math.round(b.h + 70)));
        zr = { x, y, width, height };
      }
      const cropped = await codec.cropAndEncode(rendered.rawDataUrl, {
        sx: zr.x, sy: zr.y, sw: zr.width, sh: zr.height,
        outW: zr.width * 2, outH: zr.height * 2, format: 'png',
      });
      const z2File = `${sc.id}_z2.png`;
      writeFileSync(join(IMG_DIR, z2File), dataUrlToBuffer(cropped.dataUrl));
      extraImages = { z2Path: `fixtures/images/${z2File}` };
      imageRegions = {
        f1: { cssX: 0, cssY: 0, cssWidth: 1280, cssHeight: 720, imageWidth: 1280, imageHeight: 720 },
        z2: {
          id: 'z2', width: cropped.width, height: cropped.height,
          cssX: zr.x, cssY: zr.y, cssWidth: zr.width, cssHeight: zr.height,
          imageWidth: cropped.width, imageHeight: cropped.height,
          region: zr,
        },
      };
    } else {
      imageRegions = {
        f1: { cssX: 0, cssY: 0, cssWidth: 1280, cssHeight: 720, imageWidth: 1280, imageHeight: 720 },
        f2: { cssX: 0, cssY: 0, cssWidth: 1280, cssHeight: 720, imageWidth: 1280, imageHeight: 720 },
      };
    }

    if (sc.seedType === 'no_visible_change' && sc.targetSelector && boxes[sc.targetSelector]) {
      const tb = boxes[sc.targetSelector];
      const missedX = Math.max(10, Math.round(tb.x + tb.w / 2 + (sc.missedOffset?.dx || -80)));
      const missedY = Math.max(10, Math.round(tb.y + tb.h / 2 + (sc.missedOffset?.dy || 0)));
      seedMeta.missedCss = { x: missedX, y: missedY };
      expected.antiPatterns = expected.antiPatterns.map(ap => {
        if (ap.exactArgs?.x === 'MISSED_X') return { ...ap, exactArgs: { x: missedX, y: missedY } };
        return ap;
      });
    }

    scenarioManifest.push({
      id: sc.id,
      category: sc.category,
      mode: sc.mode,
      tab: sc.tab,
      description: sc.description,
      user: sc.user,
      imagePath: `fixtures/images/${imgFile}`,
      imageSha256: sha256(rendered.pngBuffer),
      extraImages,
      imageRegions,
      frameMeta,
      clickMarksText: marks.text,
      clickMarkTargets: Object.fromEntries(marks.targets),
      targetBox: sc.targetSelector ? boxes[sc.targetSelector] : null,
      seedMeta,
      uploadSelector: sc.uploadSelector || null,
      missedPoint: sc.missedPoint || null,
      expected,
    });
  }

  const manifest = {
    schema: 'webbrain.vision-bench-manifest.v1',
    generatedAt: new Date().toISOString(),
    viewport: { width: 1280, height: 720, dpr: 1 },
    turn1: turn1Manifest,
    scenarios: scenarioManifest,
  };
  writeFileSync(join(HERE, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  if (process.argv.includes('--freeze')) {
    const toDataUrl = relPath => `data:image/png;base64,${readFileSync(join(BENCH_ROOT, relPath)).toString('base64')}`;
    const frozenTurn1 = turn1Manifest.map(item => ({
      ...item,
      imageDataUrl: toDataUrl(item.imagePath),
    }));
    const frozenScenarios = scenarioManifest.map(sc => ({
      ...sc,
      imageDataUrl: toDataUrl(sc.imagePath),
      extraDataUrls: Object.fromEntries(Object.entries(sc.extraImages || {}).map(([k, rel]) => [k, toDataUrl(rel)])),
    }));
    const snap = writeFreezeSnapshot(FREEZE_PATH, {
      meta: {
        sourceVersion: repoVersion(),
        sourceCommit: gitHead(),
        viewport: { width: 1280, height: 720, dpr: 1 },
      },
      prompts: {
        actPixel: buildVisionSystemPrompt({ browser: 'chrome', mode: 'act', coordinates: 'pixel', tier: 'full' }),
        actNormalized: buildVisionSystemPrompt({ browser: 'chrome', mode: 'act', coordinates: 'normalized', tier: 'full' }),
        ask: buildVisionSystemPrompt({ browser: 'chrome', mode: 'ask', tier: 'full' }),
      },
      tools: {
        actPixel: buildVisionTools({ browser: 'chrome', mode: 'act', coordinates: 'pixel', tier: 'full' }),
        actNormalized: buildVisionTools({ browser: 'chrome', mode: 'act', coordinates: 'normalized', tier: 'full' }),
        ask: buildVisionTools({ browser: 'chrome', mode: 'ask', tier: 'full' }),
      },
      turn1Cases: frozenTurn1,
      scenarioCases: frozenScenarios,
    });
    console.log(`Freeze snapshot written: ${FREEZE_PATH} (sha256=${snap.manifestSha256.slice(0, 16)}...)`);
  }

  console.log(`Rendered ${turn1Manifest.length} Turn-1 fixtures and ${scenarioManifest.length} Scenario fixtures.`);
} finally {
  await codec.close();
}
