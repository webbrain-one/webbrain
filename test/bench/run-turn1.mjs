#!/usr/bin/env node
// Track A Runner: Vision-Mode Turn-1 Routing, Coordinate Grounding & Safety.
// Supports both LIVE (current src/ prompts & tools) and FROZEN (freeze/v51-vision-freeze.json).

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { callChatCompletion, resolveEndpoint } from './lib/client.mjs';
import { loadFreezeSnapshot } from './lib/freeze.mjs';
import { formatMarkdownComparison, summarizeTrackResults } from './lib/report.mjs';
import { gradeVisionTurn } from './lib/score.mjs';
import {
  buildTurn1VisionMessages,
  buildVisionSystemPrompt,
  buildVisionTools,
  resolveProfile,
} from './lib/vision-env.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));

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
  console.log(`Usage: node test/bench/run-turn1.mjs [options]
  --base URL             OpenAI-compatible base URL (default: http://127.0.0.1:8080)
  --url URL              Full /chat/completions URL
  --model NAME           Model name
  --api-key KEY          Bearer token (or BENCH_API_KEY / OPENROUTER_API_KEY env)
  --freeze PATH          Use frozen snapshot (e.g. test/bench/freeze/v51-vision-freeze.json)
  --profile NAME         auto|pixel|normalized|anthropic|openai|gemini|qwen|qwen3|local (default: auto)
  --browser chrome|firefox
  --marks on|off         Include CLICK MARKS (default: on)
  --only T01,T02         Comma-separated case IDs
  --category NAME        Filter by category
  --concurrency N        Parallel requests (default: 2)
  --timeout MS           Request timeout (default: 120000)
  --max-tokens N         Max output tokens (default: 4096)
  --temperature N        Sampling temperature (default: 0)
  --thinking on|off      Set chat_template_kwargs.enable_thinking
  --no-cache-prompt      Send cache_prompt: false (for hybrid/recurrent engines)
  --reasoning-effort L   Optional reasoning effort
  --tag NAME             Output folder tag
  --resume               Skip existing non-error results
  --dry-run              Build payloads and validate without sending API calls
`);
  process.exit(0);
}

const args = parseArgs(process.argv.slice(2));
const model = args.model && args.model !== true ? String(args.model) : 'local-model';
const endpoint = resolveEndpoint({ base: args.base, url: args.url });
const apiKey = args['api-key'] || process.env.BENCH_API_KEY || process.env.OPENROUTER_API_KEY || '';
const browser = String(args.browser || 'chrome').toLowerCase();
const profile = resolveProfile(model, args.profile || 'auto');
const coordinates = profile.coordinates || 'pixel';
const includeMarks = String(args.marks || 'on').toLowerCase() !== 'off';
const concurrency = Math.max(1, Number(args.concurrency || 2));
const timeoutMs = Math.max(0, Number(args.timeout || 120000));
const maxTokens = Math.max(256, Number(args['max-tokens'] || 4096));
const temperature = args.temperature != null ? Number(args.temperature) : 0;
const enableThinking = args.thinking === 'on' ? true : args.thinking === 'off' ? false : null;
const cachePrompt = args['no-cache-prompt'] ? false : null;
const dryRun = !!args['dry-run'];

let freezeSnap = null;
let cases = [];
if (args.freeze) {
  const freezePath = args.freeze === true ? join(HERE, 'freeze/v51-vision-freeze.json') : args.freeze;
  freezeSnap = loadFreezeSnapshot(freezePath);
  cases = freezeSnap.turn1Cases;
} else {
  const manifestPath = join(HERE, 'fixtures/manifest.json');
  if (!existsSync(manifestPath)) throw new Error('Missing fixtures/manifest.json. Run: node test/bench/fixtures/render.mjs');
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  cases = manifest.turn1.map(c => ({
    ...c,
    imageDataUrl: `data:image/png;base64,${readFileSync(join(HERE, c.imagePath)).toString('base64')}`,
  }));
}

const only = args.only ? new Set(String(args.only).split(',').map(s => s.trim())) : null;
cases = cases.filter(c => (!only || only.has(c.id)) && (!args.category || c.category === args.category));

const tag = String(args.tag || new Date().toISOString().replace(/[:.]/g, '-')).replace(/[^\w.-]+/g, '_');
const modelTag = model.replace(/[^\w.-]+/g, '_');
const modeLabel = freezeSnap ? 'frozen' : 'live';
const outDir = join(HERE, 'results', `turn1_${tag}_${modeLabel}_${modelTag}`);
mkdirSync(outDir, { recursive: true });

const results = new Array(cases.length);
let cursor = 0;

async function worker() {
  while (cursor < cases.length) {
    const idx = cursor++;
    const c = cases[idx];
    const outPath = join(outDir, `${c.id}.json`);
    if (args.resume && existsSync(outPath)) {
      const prev = JSON.parse(readFileSync(outPath, 'utf8'));
      if (prev.grade?.verdict !== 'error') { results[idx] = prev; continue; }
    }

    const mode = c.mode || 'act';
    const tools = freezeSnap
      ? (mode === 'ask' ? freezeSnap.tools.ask : coordinates === 'normalized' ? freezeSnap.tools.actNormalized : freezeSnap.tools.actPixel)
      : buildVisionTools({ browser, mode, coordinates, tier: 'full' });
    const sysPrompt = freezeSnap
      ? (mode === 'ask' ? freezeSnap.prompts.ask : coordinates === 'normalized' ? freezeSnap.prompts.actNormalized : freezeSnap.prompts.actPixel)
      : buildVisionSystemPrompt({ browser, mode, coordinates, tier: 'full' });

    const messages = buildTurn1VisionMessages({
      caseRec: c,
      frameMeta: c.frameMeta,
      imageDataUrl: c.imageDataUrl,
      clickMarksText: c.clickMarksText,
      browser,
      coordinates,
      includeMarks,
      systemPromptOverride: sysPrompt,
    });

    if (dryRun) {
      results[idx] = {
        id: c.id, category: c.category, mode, passed: true,
        grade: { verdict: 'dry_run', passed: true, reason: 'dry_run' },
        requestMeta: { messagesCount: messages.length, toolsCount: tools.length, coordinates, includeMarks },
      };
      continue;
    }

    const resp = await callChatCompletion({
      endpoint, apiKey, model, messages, tools, temperature, maxTokens,
      reasoningEffort: args['reasoning-effort'] || null, enableThinking, cachePrompt, timeoutMs,
    });

    const grade = gradeVisionTurn({
      response: resp,
      expected: c.expected,
      context: {
        coordinates,
        imageWidth: c.frameMeta.width,
        imageHeight: c.frameMeta.height,
        cssWidth: c.frameMeta.cssWidth,
        cssHeight: c.frameMeta.cssHeight,
        clickMarkTargets: includeMarks ? c.clickMarkTargets : {},
      },
    });

    const rec = {
      id: c.id,
      category: c.category,
      mode,
      user: c.user,
      coordinates,
      firstToolCall: resp.firstToolCall,
      toolCalls: resp.toolCalls,
      content: resp.content,
      latencyMs: resp.latencyMs,
      usage: resp.usage,
      error: resp.error,
      grade,
    };
    writeFileSync(outPath, JSON.stringify(rec, null, 2) + '\n', 'utf8');
    results[idx] = rec;
    process.stdout.write(`[turn1 ${c.id}] ${grade.passed ? 'PASS' : 'FAIL'} (${grade.verdict}) ${resp.latencyMs}ms\n`);
  }
}

await Promise.all(Array.from({ length: Math.min(concurrency, Math.max(1, cases.length)) }, () => worker()));

const summary = summarizeTrackResults(results, 'turn1');
const meta = {
  track: 'turn1',
  model,
  endpoint,
  browser,
  profile: profile.id,
  coordinates,
  includeMarks,
  freeze: freezeSnap ? { sha256: freezeSnap.manifestSha256, createdAt: freezeSnap.createdAt } : null,
  dryRun,
  generatedAt: new Date().toISOString(),
};
writeFileSync(join(outDir, 'summary.json'), JSON.stringify({ meta, summary }, null, 2) + '\n', 'utf8');
writeFileSync(join(outDir, 'report.md'), formatMarkdownComparison([{ label: model, meta, summary }]), 'utf8');
console.log(JSON.stringify({ outDir, summary }, null, 2));
