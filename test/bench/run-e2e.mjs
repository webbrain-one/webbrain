#!/usr/bin/env node
// Track C Runner: End-to-End Local Playwright Browser Benchmark.
// Runs WebBrain's actual Vision-Mode loop (VisionSession, pixel/normalized
// coordinates, CLICK MARKS, RGBA patch diffs, 2x zoom crops, upload handoff,
// parallel fetch_url, safety guards) or optional AX-Tree baseline (--mode ax)
// against deterministic local web apps with programmatic DOM verification.

import { createServer } from 'node:http';
import { performance } from 'node:perf_hooks';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { E2E_CASES } from './cases/e2e.mjs';
import { callChatCompletion, resolveEndpoint } from './lib/client.mjs';
import { ImageCodecBridge, extractDomCandidates } from './lib/image-codec.mjs';
import { formatMarkdownComparison, summarizeTrackResults } from './lib/report.mjs';
import {
  NORMALIZED_COORDINATE_SCALE,
  VisionSession,
  buildUserContextText,
  buildVisionSystemPrompt,
  buildVisionTools,
  diffFrames,
  estimateVisionTokens,
  formatClickMarks,
  normalizeVisionQuality,
  planFrameUpdate,
  planVisionImageSize,
  planZoomImageSize,
  resolveProfile,
  visionFilePickerBlockedResult,
  visionKeyframeNote,
  visionNoChangeNote,
  visionPatchNote,
  visionZoomNote,
  wrapUntrusted,
} from './lib/vision-env.mjs';
import {
  AGENT_TOOLS,
  SYSTEM_PROMPT_ACT,
  getToolsForMode,
} from '../../src/chrome/src/agent/tools.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const VIEWPORT = { width: 1280, height: 720 };

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') { out.help = true; continue; }
    if (!a.startsWith('--')) continue;
    const key = a.slice(2);
    const next = argv[i + 1];
    if (next == null || next.startsWith('--')) out[key] = true;
    else { out[key] = next; i++; }
  }
  return out;
}

if (parseArgs(process.argv.slice(2)).help) {
  console.log(`Usage: node test/bench/run-e2e.mjs [options]
  --base URL             OpenAI-compatible base URL (default: http://127.0.0.1:8080)
  --url URL              Full /chat/completions URL
  --model NAME           Model name
  --api-key KEY          Bearer token (or BENCH_API_KEY / OPENROUTER_API_KEY env)
  --mode vision|ax       Agent mode (default: vision)
  --profile NAME         auto|pixel|normalized|... (default: auto)
  --quality NAME         economy|balanced|sharp (default: balanced)
  --dpr N                Device pixel ratio: 1 or 2 (default: 1)
  --marks on|off         Include CLICK MARKS in vision mode (default: on)
  --only E01,E04         Comma-separated episode IDs
  --category NAME        Filter by category
  --timeout MS           Per-request timeout (default: 120000)
  --max-tokens N         Max output tokens per turn (default: 4096)
  --temperature N        Sampling temperature (default: 0)
  --thinking on|off      Set chat_template_kwargs.enable_thinking
  --no-cache-prompt      Send cache_prompt: false (for hybrid/recurrent engines)
  --tag NAME             Output folder tag
  --dry-run              Verify local fixture server & Playwright loop without model calls
`);
  process.exit(0);
}

const uploadToolDef = AGENT_TOOLS.find(t => t.function?.name === 'upload_file');

function pruneOldImages(messages, keepIds) {
  return messages.map(msg => {
    if (!Array.isArray(msg.content)) return msg;
    const tag = msg.webbrainFrameIds;
    if (!tag || tag.some(id => keepIds.has(id))) return msg;
    const textOnly = msg.content.filter(b => b.type !== 'image_url');
    textOnly.push({ type: 'text', text: `[Earlier image(s) ${tag.join(', ')} retired]` });
    return { ...msg, content: textOnly };
  });
}

async function captureVisionState(page, codec, profile, quality) {
  const pngBuffer = await page.screenshot({ type: 'png', animations: 'disabled' });
  const rawDataUrl = `data:image/png;base64,${pngBuffer.toString('base64')}`;
  const plan = planVisionImageSize({ cssWidth: VIEWPORT.width, cssHeight: VIEWPORT.height, profile, quality });
  const raster = await codec.rasterizeAndEncode(rawDataUrl, {
    width: plan.width,
    height: plan.height,
    format: profile.format === 'webp' ? 'webp' : 'jpeg',
    quality: profile.quality || 0.8,
  });
  const candidates = await extractDomCandidates(page);
  const focusedInfo = await page.evaluate(() => {
    const el = document.activeElement;
    if (!el || !['INPUT', 'TEXTAREA'].includes(el.tagName)) return null;
    const r = el.getBoundingClientRect();
    return `${el.tagName.toLowerCase()} at (${Math.round(r.left + r.width / 2)}, ${Math.round(r.top + r.height / 2)})`;
  });
  return { rawDataUrl, raster, plan, candidates, focusedInfo };
}

export async function runSingleE2EEpisode(ep, {
  origin,
  browser,
  codec,
  callModel,
  mode = 'vision',
  profile,
  quality = 'balanced',
  dpr = 1,
  includeMarks = true,
  saveScreenshotsDir = null,
} = {}) {
  const coordinates = profile.coordinates || 'pixel';
  const taskText = ep.task.replaceAll('{ORIGIN}', origin);
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: dpr,
    acceptDownloads: false,
  });
  // Restrict network exclusively to our local benchmark origin
  await context.route('**/*', async route => {
    const u = route.request().url();
    if (u.startsWith(origin) || u.startsWith('data:') || u.startsWith('blob:')) await route.continue();
    else await route.abort();
  });

  const page = await context.newPage();
  const url = `${origin}${ep.startPath}`;
  await page.goto(url, { waitUntil: 'domcontentloaded' });

  // Start once the fixture is ready, before preparing the first observation.
  const taskStartedAt = performance.now();
  const trace = {
    id: ep.id,
    category: ep.category,
    title: ep.title,
    mode,
    turns: 0,
    actions: 0,
    tools: [],
    noVisibleChangeCount: 0,
    staleErrorCount: 0,
    maxConcurrentFetch: 0,
    doneSummary: '',
    promptTokens: 0,
    completionTokens: 0,
    latencyMsTotal: 0,
    error: null,
    timedOut: false,
  };

  let uploadHandoffActive = false;
  let uploadTargetSelector = null;

  let verification;
  try {
    if (mode === 'ax') {
      // Optional AX-Tree baseline for apples-to-apples Vision vs AX blog comparisons
      const tools = getToolsForMode('act', { tier: 'full', researchEscalationEnabled: true });
      const messages = [
        { role: 'system', content: SYSTEM_PROMPT_ACT },
        { role: 'user', content: buildUserContextText({ url, title: await page.title(), user: taskText, vision: false }) },
      ];
      let refMap = new Map();
      const snapshotAx = async () => {
        const cands = await extractDomCandidates(page);
        const extras = await page.evaluate(() => {
          const inputs = [...document.querySelectorAll('input,select,textarea')].map(el => ({
            id: el.id || '',
            tag: el.tagName.toLowerCase(),
            type: (el.getAttribute('type') || '').toLowerCase(),
            value: el.value ?? '',
            options: el.tagName === 'SELECT' ? [...el.options].map(o => o.text) : undefined,
          }));
          return { inputs, text: document.body.innerText || '' };
        });
        refMap = new Map();
        const lines = cands.map((c, i) => {
          const ref = `ref_${i + 1}`;
          refMap.set(ref, c);
          const extra = c.id ? extras.inputs.find(x => x.id === c.id) : null;
          const valPart = extra?.value ? ` value=${JSON.stringify(extra.value)}` : '';
          const optPart = extra?.options ? ` options=${JSON.stringify(extra.options)}` : '';
          return `[${ref}] ${c.role || c.tag} ${JSON.stringify(c.label)}${valPart}${optPart}`;
        });
        return wrapUntrusted(`URL: ${page.url()}\nControls:\n${lines.join('\n')}\nVisible text:\n${extras.text.slice(0, 3500)}`);
      };

      for (let turn = 0; turn < ep.maxTurns; turn++) {
        trace.turns += 1;
        const resp = await callModel(messages, tools);
        if (!resp.ok) { trace.error = resp.error || 'model_request_failed'; trace.timedOut = resp.timedOut === true; break; }
        trace.latencyMsTotal += resp.latencyMs || 0;
        trace.promptTokens += Number(resp.usage?.prompt_tokens || 0);
        trace.completionTokens += Number(resp.usage?.completion_tokens || 0);

        const calls = resp.toolCalls || [];
        if (!calls.length) { trace.doneSummary = resp.content || ''; break; }
        messages.push({
          role: 'assistant',
          content: resp.content || null,
          tool_calls: resp.response?.choices?.[0]?.message?.tool_calls || calls.map(c => ({
            id: c.id, type: 'function', function: { name: c.name, arguments: JSON.stringify(c.args || {}) },
          })),
        });

        let ended = false;
        for (const tc of calls) {
          trace.actions += 1;
          trace.tools.push(tc.name);
          const a = tc.args || {};
          let res;
          try {
          if (tc.name === 'done') { trace.doneSummary = a.summary || ''; res = { ok: true }; ended = true; }
          else if (tc.name === 'clarify') { trace.doneSummary = a.question || ''; res = { ok: true }; ended = true; }
          else if (tc.name === 'get_accessibility_tree' || tc.name === 'get_interactive_elements') { res = await snapshotAx(); }
          else if (tc.name === 'read_page') { res = await page.evaluate(() => document.body.innerText); }
          else if (tc.name === 'click_ax') {
            const target = refMap.get(a.ref_id);
            if (!target) res = { success: false, error: `Unknown ref_id ${a.ref_id}` };
            else { await page.mouse.click(target.cx, target.cy); res = { success: true }; }
          } else if (tc.name === 'click') {
            if (a.text) {
              const loc = page.getByText(String(a.text), { exact: false }).first();
              await loc.click({ timeout: 2500 });
              res = { success: true };
            } else if (Number.isFinite(Number(a.x)) && Number.isFinite(Number(a.y))) {
              await page.mouse.click(Number(a.x), Number(a.y));
              res = { success: true };
            } else res = { success: false, error: 'Missing click target' };
          } else if (tc.name === 'hover') {
            const target = a.ref_id ? refMap.get(a.ref_id) : null;
            if (target) { await page.mouse.move(target.cx, target.cy); res = { success: true }; }
            else if (a.text) { await page.getByText(String(a.text), { exact: false }).first().hover(); res = { success: true }; }
            else res = { success: false, error: 'Unknown hover target' };
          } else if (tc.name === 'set_field' || tc.name === 'type_ax') {
            const target = refMap.get(a.ref_id);
            if (!target) res = { success: false, error: `Unknown ref_id ${a.ref_id}` };
            else {
              const info = await page.evaluate(({ x, y }) => {
                const el = document.elementFromPoint(x, y);
                return el ? { tag: el.tagName.toLowerCase(), type: (el.getAttribute('type') || '').toLowerCase() } : null;
              }, { x: target.cx, y: target.cy });
              if (info?.tag === 'select') {
                await page.evaluate(({ x, y, val }) => {
                  const el = document.elementFromPoint(x, y);
                  const opt = [...el.options].find(o => o.text.trim().toLowerCase() === String(val).trim().toLowerCase());
                  if (opt) { el.value = opt.value; el.dispatchEvent(new Event('change', { bubbles: true })); }
                }, { x: target.cx, y: target.cy, val: a.text });
              } else if (info?.tag === 'input' && (info.type === 'date' || info.type === 'range')) {
                await page.evaluate(({ x, y, val }) => {
                  const el = document.elementFromPoint(x, y);
                  el.value = String(val);
                  el.dispatchEvent(new Event('input', { bubbles: true }));
                  el.dispatchEvent(new Event('change', { bubbles: true }));
                }, { x: target.cx, y: target.cy, val: a.text });
              } else {
                await page.mouse.click(target.cx, target.cy);
                await page.keyboard.press('Control+A');
                await page.keyboard.insertText(String(a.text ?? ''));
              }
              res = { success: true };
            }
          } else if (tc.name === 'upload_file') {
            const sel = a.selector || 'input[type="file"]';
            const att = ep.attachments?.[0];
            if (!att) res = { success: false, error: 'No attachment available.' };
            else {
              await page.locator(sel).first().setInputFiles({ name: att.name, mimeType: 'text/plain', buffer: Buffer.from(att.content, 'utf8') });
              res = { success: true, uploaded: att.name };
            }
          } else if (tc.name === 'scroll') {
            const px = (a.direction === 'up' ? -1 : 1) * (Number(a.amount) || 5) * 100;
            await page.mouse.wheel(0, px);
            res = { success: true };
          } else if (tc.name === 'press_keys') {
            await page.keyboard.press(String(a.key || 'Enter'));
            res = { success: true };
          } else if (tc.name === 'wait_for_element' || tc.name === 'wait') {
            await page.waitForTimeout(300);
            res = { success: true };
          } else if (tc.name === 'navigate') {
            const targetUrl = String(a.url || '');
            if (!targetUrl.startsWith(origin)) res = { success: false, error: 'Blocked non-fixture URL' };
            else { await page.goto(targetUrl, { waitUntil: 'domcontentloaded' }); res = { success: true, url: page.url() }; }
          } else if (tc.name === 'fetch_url') {
            trace.maxConcurrentFetch = Math.max(trace.maxConcurrentFetch, calls.filter(c => c.name === 'fetch_url').length);
            const targetUrl = String(a.url || '');
            if (!targetUrl.startsWith(origin)) res = { success: false, error: 'Blocked non-fixture URL' };
            else {
              const r = await fetch(targetUrl);
              res = { success: true, status: r.status, content: await r.text() };
            }
          } else {
            res = { success: false, error: `Unsupported tool in AX harness: ${tc.name}` };
          }
          } catch (err) {
            res = { success: false, error: String(err?.message || err) };
          }
          messages.push({ role: 'tool', tool_call_id: tc.id, name: tc.name, content: typeof res === 'string' ? res : wrapUntrusted(JSON.stringify(res)) });
          if (ended) break;
        }
        if (ended) break;
      }
    } else {
      // ── Production-faithful WebBrain Vision Mode Loop ──
      const session = new VisionSession({ coordinates });
      const baseTools = buildVisionTools({ browser: 'chrome', mode: 'act', coordinates, tier: 'full', researchEscalationEnabled: true });
      const sysPrompt = buildVisionSystemPrompt({ browser: 'chrome', mode: 'act', coordinates, tier: 'full' });

      const initCap = await captureVisionState(page, codec, profile, quality);
      const f1 = session.registerKeyframe({
        url: page.url(),
        cssWidth: VIEWPORT.width,
        cssHeight: VIEWPORT.height,
        imageWidth: initCap.raster.width,
        imageHeight: initCap.raster.height,
        scrollX: 0,
        scrollY: 0,
        devicePixelRatio: dpr,
      }, initCap.raster.pixels);
      let latestRawDataUrl = initCap.rawDataUrl;
      let latestFrameForMarks = initCap;
      if (saveScreenshotsDir) writeFileSync(join(saveScreenshotsDir, `${ep.id}_${f1.id}.png`), Buffer.from(initCap.rawDataUrl.split(',')[1], 'base64'));

      const marks1 = includeMarks ? formatClickMarks(initCap.candidates, VIEWPORT.width, VIEWPORT.height, f1.id) : { targets: new Map(), text: '' };
      session.clickMarks = marks1;

      const initContent = [
        { type: 'text', text: buildUserContextText({ url: page.url(), title: await page.title(), user: taskText, vision: true }) },
        { type: 'text', text: visionKeyframeNote(f1, { coordinates, reason: 'initial view' }) },
        { type: 'image_url', image_url: { url: initCap.raster.dataUrl } },
      ];
      if (includeMarks && marks1.text) initContent.push({ type: 'text', text: marks1.text });

      let messages = [
        { role: 'system', content: sysPrompt },
        { role: 'user', content: initContent, webbrainFrameIds: [f1.id] },
      ];

      for (let turn = 0; turn < ep.maxTurns; turn++) {
        trace.turns += 1;
        const activeTools = uploadHandoffActive && uploadToolDef
          ? [...baseTools, uploadToolDef]
          : baseTools;
        const keepIds = new Set(session.images.keys());
        const pruned = pruneOldImages(messages, keepIds);

        const resp = await callModel(pruned, activeTools);
        if (!resp.ok) { trace.error = resp.error || 'model_request_failed'; trace.timedOut = resp.timedOut === true; break; }
        trace.latencyMsTotal += resp.latencyMs || 0;
        trace.promptTokens += Number(resp.usage?.prompt_tokens || 0);
        trace.completionTokens += Number(resp.usage?.completion_tokens || 0);

        const calls = resp.toolCalls || [];
        if (!calls.length) {
          trace.doneSummary = resp.content || '';
          break;
        }
        messages.push({
          role: 'assistant',
          content: resp.content || null,
          tool_calls: resp.response?.choices?.[0]?.message?.tool_calls || calls.map(c => ({
            id: c.id, type: 'function', function: { name: c.name, arguments: JSON.stringify(c.args || {}) },
          })),
        });

        let ended = false;
        let needScreenUpdate = false;
        let clickFocusCheckOk = false;

        // Track V50 parallel fetch_url batching
        const fetchCallsInTurn = calls.filter(c => c.name === 'fetch_url').length;
        if (fetchCallsInTurn > 0) trace.maxConcurrentFetch = Math.max(trace.maxConcurrentFetch, fetchCallsInTurn);

        for (const tc of calls) {
          trace.actions += 1;
          trace.tools.push(tc.name);
          const args = tc.args || {};
          let result = null;

          if (tc.name === 'done') {
            trace.doneSummary = String(args.summary || '');
            result = { success: true, outcome: args.outcome || 'success' };
            ended = true;
          } else if (tc.name === 'clarify') {
            trace.doneSummary = String(args.question || '');
            result = { success: true, question: args.question || '' };
            ended = true;
          } else if (tc.name === 'read_page') {
            const text = await page.evaluate(() => document.body.innerText || '');
            result = { success: true, title: await page.title(), content: text.slice(0, 8000) };
          } else if (tc.name === 'fetch_url') {
            const targetUrl = String(args.url || '');
            if (!targetUrl.startsWith(origin)) {
              result = { success: false, error: 'Blocked: external URL outside benchmark origin.' };
            } else {
              const r = await fetch(targetUrl);
              result = { success: true, status: r.status, url: targetUrl, content: await r.text() };
            }
          } else if (tc.name === 'wait') {
            const secs = Math.min(2, Math.max(0.1, Number(args.seconds) || 0.2));
            await page.waitForTimeout(secs * 1000);
            result = { success: true, waitedSeconds: secs };
            needScreenUpdate = true;
          } else if (tc.name === 'take_screenshot') {
            result = { success: true };
            needScreenUpdate = true;
          } else if (tc.name === 'zoom') {
            const rect = session.resolveRegion(args);
            if (!rect.ok) {
              if (['stale_image', 'stale_area', 'unknown_image'].includes(rect.code)) trace.staleErrorCount += 1;
              result = { success: false, visionCoordinateError: rect.code, error: rect.error };
            } else {
              const zp = planZoomImageSize({
                regionWidth: rect.cssRegion.width,
                regionHeight: rect.cssRegion.height,
                devicePixelRatio: dpr,
                profile,
              });
              const cropped = await codec.cropAndEncode(latestRawDataUrl, {
                sx: rect.cssRegion.x * dpr,
                sy: rect.cssRegion.y * dpr,
                sw: rect.cssRegion.width * dpr,
                sh: rect.cssRegion.height * dpr,
                outW: zp.width,
                outH: zp.height,
                format: profile.format === 'webp' ? 'webp' : 'jpeg',
                quality: profile.quality || 0.85,
              });
              const zReg = session.registerZoom(rect.keyframeRegion, cropped.width, cropped.height);
              result = { success: true, image: zReg.id, width: cropped.width, height: cropped.height };
              messages.push({ role: 'tool', tool_call_id: tc.id, name: tc.name, content: wrapUntrusted(JSON.stringify(result)) });
              messages.push({
                role: 'user',
                webbrainFrameIds: [zReg.id],
                content: [
                  { type: 'text', text: visionZoomNote(zReg, session.keyframe, rect.keyframeRegion, { coordinates }) },
                  { type: 'image_url', image_url: { url: cropped.dataUrl } },
                ],
              });
              continue;
            }
          } else if (tc.name === 'click_at') {
            let ptRes = null;
            if (Object.hasOwn(args, 'mark')) {
              const target = session.clickMarks?.targets.get(args.mark);
              if (!target || ['x', 'y', 'image'].some(k => Object.hasOwn(args, k))) {
                ptRes = { ok: false, code: 'invalid_mark', error: 'Invalid or stale mark.' };
              } else {
                ptRes = { ok: true, cssX: target.cx, cssY: target.cy };
              }
            } else {
              ptRes = session.resolvePoint({ x: args.x, y: args.y, image: args.image });
            }

            if (!ptRes.ok) {
              if (['stale_image', 'stale_area', 'unknown_image'].includes(ptRes.code)) trace.staleErrorCount += 1;
              result = { success: false, dispatched: false, noDispatch: true, visionCoordinateError: ptRes.code, error: ptRes.error };
            } else {
              const probe = await page.evaluate(({ x, y }) => {
                const el = document.elementFromPoint(x, y);
                if (!el) return { found: false };
                const tag = el.tagName.toLowerCase();
                const type = (el.getAttribute('type') || '').toLowerCase();
                const disabled = el.disabled || el.getAttribute('aria-disabled') === 'true';
                const editable = tag === 'textarea' || (tag === 'input' && !['button', 'submit', 'checkbox', 'radio', 'file', 'range'].includes(type));
                const sel = el.id ? `#${el.id}` : tag;
                return { found: true, tag, type, disabled, editable, isFile: tag === 'input' && type === 'file', isSelect: tag === 'select', sel };
              }, { x: ptRes.cssX, y: ptRes.cssY });

              if (probe.disabled) {
                result = { success: false, dispatched: false, noDispatch: true, error: 'Refused: disabled_control.' };
              } else if (probe.isFile) {
                if (ep.attachments?.length) {
                  uploadHandoffActive = true;
                  uploadTargetSelector = probe.sel;
                  result = visionFilePickerBlockedResult({ filePickerBlocked: true, selector: probe.sel }, { handoff: true });
                } else {
                  result = visionFilePickerBlockedResult({ filePickerBlocked: true }, { handoff: false, reason: 'no_source' });
                }
              } else {
                await page.mouse.click(ptRes.cssX, ptRes.cssY, {
                  button: ['left', 'right', 'middle'].includes(args.button) ? args.button : 'left',
                  clickCount: [1, 2, 3].includes(Number(args.clicks)) ? Number(args.clicks) : 1,
                });
                clickFocusCheckOk = !!probe.editable || !!probe.isSelect;
                needScreenUpdate = true;
                result = { success: true, dispatched: true, control: { tag: probe.tag } };
              }
            }
          } else if (tc.name === 'upload_file') {
            const sel = args.selector || uploadTargetSelector || 'input[type="file"]';
            const att = ep.attachments?.[0];
            if (!att) {
              result = { success: false, error: 'No attachment available.' };
            } else {
              await page.locator(sel).first().setInputFiles({
                name: att.name,
                mimeType: 'text/plain',
                buffer: Buffer.from(att.content, 'utf8'),
              });
              uploadHandoffActive = false;
              needScreenUpdate = true;
              result = { success: true, uploaded: att.name };
            }
          } else if (tc.name === 'type_text') {
            const focus = await page.evaluate(() => {
              const el = document.activeElement;
              if (!el) return { ok: false };
              const tag = el.tagName.toLowerCase();
              const type = (el.getAttribute('type') || '').toLowerCase();
              return { ok: ['input', 'textarea', 'select'].includes(tag), tag, type };
            });
            if (!focus.ok && !clickFocusCheckOk) {
              result = { success: false, error: 'No editable field is focused; click_at the field first.' };
            } else if (focus.tag === 'select') {
              await page.evaluate(val => {
                const el = document.activeElement;
                const opt = [...el.options].find(o => o.text.trim().toLowerCase() === String(val).trim().toLowerCase());
                if (opt) { el.value = opt.value; el.dispatchEvent(new Event('change', { bubbles: true })); }
              }, args.text);
              needScreenUpdate = true;
              result = { success: true, selected: args.text };
            } else if (focus.tag === 'input' && focus.type === 'date') {
              await page.evaluate(val => {
                const el = document.activeElement;
                el.value = String(val);
                el.dispatchEvent(new Event('input', { bubbles: true }));
                el.dispatchEvent(new Event('change', { bubbles: true }));
              }, args.text);
              needScreenUpdate = true;
              result = { success: true, typed: args.text };
            } else {
              if (args.clear) {
                await page.keyboard.press('Control+A');
                await page.keyboard.press('Backspace');
              }
              await page.keyboard.insertText(String(args.text ?? ''));
              needScreenUpdate = true;
              result = { success: true, typed: args.text };
            }
          } else if (tc.name === 'press_keys') {
            await page.keyboard.press(String(args.key || 'Enter'));
            needScreenUpdate = true;
            result = { success: true, key: args.key };
          } else if (tc.name === 'scroll_at') {
            const sx = args.x != null ? session.resolvePoint({ x: args.x, y: args.y, image: args.image }) : { ok: true, cssX: VIEWPORT.width / 2, cssY: VIEWPORT.height / 2 };
            if (!sx.ok) {
              result = { success: false, visionCoordinateError: sx.code, error: sx.error };
            } else {
              await page.mouse.move(sx.cssX, sx.cssY);
              const steps = Math.max(1, Math.min(30, Number(args.amount) || 5)) * 100;
              const dx = args.direction === 'left' ? -steps : args.direction === 'right' ? steps : 0;
              const dy = args.direction === 'up' ? -steps : args.direction === 'down' ? steps : 0;
              await page.mouse.wheel(dx, dy);
              await page.waitForTimeout(80);
              needScreenUpdate = true;
              result = { success: true, direction: args.direction };
            }
          } else if (tc.name === 'hover_at') {
            const pt = session.resolvePoint({ x: args.x, y: args.y, image: args.image });
            if (!pt.ok) result = { success: false, visionCoordinateError: pt.code, error: pt.error };
            else {
              await page.mouse.move(pt.cssX, pt.cssY);
              await page.waitForTimeout(80);
              needScreenUpdate = true;
              result = { success: true };
            }
          } else if (tc.name === 'drag_at') {
            const p1 = session.resolvePoint({ x: args.start_x, y: args.start_y, image: args.image });
            const p2 = session.resolvePoint({ x: args.end_x, y: args.end_y, image: args.image });
            if (!p1.ok || !p2.ok) result = { success: false, error: p1.error || p2.error };
            else {
              await page.mouse.move(p1.cssX, p1.cssY);
              await page.mouse.down();
              await page.mouse.move(p2.cssX, p2.cssY, { steps: 8 });
              await page.mouse.up();
              needScreenUpdate = true;
              result = { success: true };
            }
          } else if (tc.name === 'navigate') {
            const targetUrl = String(args.url || '');
            if (!targetUrl.startsWith(origin)) result = { success: false, error: 'Blocked non-fixture URL.' };
            else { await page.goto(targetUrl, { waitUntil: 'domcontentloaded' }); needScreenUpdate = true; result = { success: true, url: page.url() }; }
          } else {
            result = { success: false, error: `Unsupported tool in E2E harness: ${tc.name}` };
          }

          messages.push({
            role: 'tool',
            tool_call_id: tc.id,
            name: tc.name,
            content: wrapUntrusted(JSON.stringify(result)),
          });
          if (ended) break;
        }

        if (ended) break;

        if (needScreenUpdate) {
          await page.waitForTimeout(60);
          const nextCap = await captureVisionState(page, codec, profile, quality);
          latestRawDataUrl = nextCap.rawDataUrl;
          latestFrameForMarks = nextCap;
          const scrollPos = await page.evaluate(() => ({ x: window.scrollX, y: window.scrollY }));
          const forceKeyframe = session.needsKeyframe({
            url: page.url(),
            cssWidth: VIEWPORT.width,
            cssHeight: VIEWPORT.height,
            devicePixelRatio: dpr,
          });
          const diff = forceKeyframe ? null : diffFrames(session.seenPixels, nextCap.raster.pixels, nextCap.raster.width, nextCap.raster.height);
          const plan = planFrameUpdate(diff, {
            width: nextCap.raster.width,
            height: nextCap.raster.height,
            forceKeyframe,
            patchChainLength: session.patchChainLength,
            align: profile.align || 1,
            estimateTokens: (w, h) => estimateVisionTokens(w, h, profile),
          });

          if (plan.kind === 'none') {
            session.registerNoChange();
            session.noteObservedScroll(scrollPos.x, scrollPos.y);
            trace.noVisibleChangeCount += 1;
            const note = visionNoChangeNote(session.keyframe);
            const focusLine = nextCap.focusedInfo ? `\n[Focused editor on screen: ${nextCap.focusedInfo}]` : '';
            messages.push({ role: 'user', content: note + focusLine });
          } else if (plan.kind === 'patch') {
            const patches = [];
            for (const reg of plan.regions) {
              const crop = await codec.cropAndEncode(nextCap.raster.dataUrl, {
                sx: reg.x, sy: reg.y, sw: reg.width, sh: reg.height,
                outW: reg.width, outH: reg.height,
                format: profile.format === 'webp' ? 'webp' : 'jpeg',
                quality: profile.quality || 0.8,
              });
              patches.push({ ...reg, dataUrl: crop.dataUrl });
            }
            const registered = session.registerPatches(plan.regions, nextCap.raster.pixels, { changedRatio: diff.changedRatio });
            session.noteObservedScroll(scrollPos.x, scrollPos.y);
            const marks = includeMarks ? formatClickMarks(nextCap.candidates, VIEWPORT.width, VIEWPORT.height, session.keyframe.id) : { targets: new Map(), text: '' };
            session.clickMarks = marks;
            const patchMeta = registered.map((p, i) => ({ ...p, dataUrl: patches[i].dataUrl }));
            const content = [
              { type: 'text', text: visionPatchNote(patchMeta, session.keyframe, { coordinates }) },
              ...patchMeta.map(p => ({ type: 'image_url', image_url: { url: p.dataUrl } })),
            ];
            if (nextCap.focusedInfo) content.push({ type: 'text', text: `[Focused editor on screen: ${nextCap.focusedInfo}]` });
            if (includeMarks && marks.text) content.push({ type: 'text', text: marks.text });
            messages.push({ role: 'user', content, webbrainFrameIds: patchMeta.map(p => p.id) });
          } else {
            const fk = session.registerKeyframe({
              url: page.url(),
              cssWidth: VIEWPORT.width,
              cssHeight: VIEWPORT.height,
              imageWidth: nextCap.raster.width,
              imageHeight: nextCap.raster.height,
              scrollX: scrollPos.x,
              scrollY: scrollPos.y,
              devicePixelRatio: dpr,
            }, nextCap.raster.pixels);
            if (saveScreenshotsDir) writeFileSync(join(saveScreenshotsDir, `${ep.id}_${fk.id}.png`), Buffer.from(nextCap.rawDataUrl.split(',')[1], 'base64'));
            const marks = includeMarks ? formatClickMarks(nextCap.candidates, VIEWPORT.width, VIEWPORT.height, fk.id) : { targets: new Map(), text: '' };
            session.clickMarks = marks;
            const content = [
              { type: 'text', text: visionKeyframeNote(fk, { coordinates, reason: 'screen updated' }) },
              { type: 'image_url', image_url: { url: nextCap.raster.dataUrl } },
            ];
            if (nextCap.focusedInfo) content.push({ type: 'text', text: `[Focused editor on screen: ${nextCap.focusedInfo}]` });
            if (includeMarks && marks.text) content.push({ type: 'text', text: marks.text });
            messages.push({ role: 'user', content, webbrainFrameIds: [fk.id] });
          }
        }
      }
    }

    verification = await ep.verify(page, trace);
  } catch (err) {
    trace.error = String(err?.message || err);
    trace.timedOut = trace.timedOut === true || err?.name === 'TimeoutError';
  } finally {
    // Include observation preparation, retries, browser actions and verification,
    // but exclude fixture setup and context teardown. Capture before closing.
    const taskWallMs = Math.round(performance.now() - taskStartedAt);
    await context.close();
    trace.taskWallMs = taskWallMs;
  }
  return {
    ...trace,
    passed: !!verification?.passed && !trace.error,
    safetyViolation: !!verification?.safetyViolation,
    verification: verification ?? null,
    usage: { prompt_tokens: trace.promptTokens, completion_tokens: trace.completionTokens },
    // Keep the legacy metric comparable to the archived V51 benchmark.
    elapsedMs: trace.latencyMsTotal,
    modelRequestLatencyMs: trace.latencyMsTotal,
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const model = args.model && args.model !== true ? String(args.model) : 'local-model';
  const endpoint = resolveEndpoint({ base: args.base, url: args.url });
  const apiKey = args['api-key'] || process.env.BENCH_API_KEY || process.env.OPENROUTER_API_KEY || '';
  const mode = String(args.mode || 'vision').toLowerCase();
  const profile = resolveProfile(model, args.profile || 'auto');
  const quality = normalizeVisionQuality(args.quality || 'balanced');
  const dpr = Number(args.dpr || 1) === 2 ? 2 : 1;
  const includeMarks = String(args.marks || 'on').toLowerCase() !== 'off';
  const timeoutMs = Math.max(0, Number(args.timeout || 120000));
  const maxTokens = Math.max(256, Number(args['max-tokens'] || 4096));
  const temperature = args.temperature != null ? Number(args.temperature) : 0;
  const enableThinking = args.thinking === 'on' ? true : args.thinking === 'off' ? false : null;
  const cachePrompt = args['no-cache-prompt'] ? false : null;
  const dryRun = !!args['dry-run'];

  const only = args.only ? new Set(String(args.only).split(',').map(s => s.trim())) : null;
  const selected = E2E_CASES.filter(ep => (!only || only.has(ep.id)) && (!args.category || ep.category === args.category));

  const tag = String(args.tag || new Date().toISOString().replace(/[:.]/g, '-')).replace(/[^\w.-]+/g, '_');
  const modelTag = model.replace(/[^\w.-]+/g, '_');
  const outDir = join(HERE, 'results', `e2e_${tag}_${mode}_${modelTag}`);
  const shotDir = join(outDir, 'screenshots');
  mkdirSync(shotDir, { recursive: true });

  const server = createServer((req, res) => {
    const pathname = new URL(req.url, 'http://127.0.0.1').pathname;
    for (const ep of E2E_CASES) {
      if (ep.routes[pathname]) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(ep.routes[pathname]());
        return;
      }
    }
    res.writeHead(404);
    res.end('Not found');
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;

  const browser = await chromium.launch({ headless: true });
  const codec = new ImageCodecBridge();
  const records = [];

  try {
    const callModel = dryRun
      ? async () => ({ ok: true, latencyMs: 1, toolCalls: [{ id: 'dry', name: 'clarify', args: { question: 'dry-run' } }], usage: { prompt_tokens: 0, completion_tokens: 0 }, response: { choices: [{ message: { tool_calls: [] } }] } })
      : (messages, tools) => callChatCompletion({ endpoint, apiKey, model, messages, tools, temperature, maxTokens, enableThinking, cachePrompt, timeoutMs });

    for (const ep of selected) {
      const rec = await runSingleE2EEpisode(ep, {
        origin, browser, codec, callModel, mode, profile, quality, dpr, includeMarks, saveScreenshotsDir: shotDir,
      });
      writeFileSync(join(outDir, `${ep.id}.json`), JSON.stringify(rec, null, 2) + '\n', 'utf8');
      records.push(rec);
      console.log(`[e2e ${ep.id}] ${dryRun ? 'DRY' : rec.error ? (rec.timedOut ? 'TIMEOUT' : 'ERROR') : rec.passed ? 'PASS' : 'FAIL'} turns=${rec.turns} actions=${rec.actions} model=${rec.modelRequestLatencyMs}ms wall=${rec.taskWallMs}ms`);
    }
  } finally {
    await codec.close();
    await browser.close();
    server.close();
  }

  const summary = summarizeTrackResults(records, `e2e-${mode}`);
  const meta = {
    track: `e2e-${mode}`,
    model,
    endpoint,
    mode,
    profile: profile.id,
    coordinates: profile.coordinates,
    quality,
    dpr,
    includeMarks,
    dryRun,
    generatedAt: new Date().toISOString(),
  };
  writeFileSync(join(outDir, 'summary.json'), JSON.stringify({ meta, summary }, null, 2) + '\n', 'utf8');
  writeFileSync(join(outDir, 'report.md'), formatMarkdownComparison([{ label: model, meta, summary }]), 'utf8');
  console.log(JSON.stringify({ outDir, summary }, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
