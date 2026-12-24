# WebBrain V51 Vision-Mode Benchmark Suite (`test/bench/`)

Modern replacement for the legacy AX-tree-only suites in `test/llm/` and the caption-only `test/vision/` suite. Built directly on WebBrain's shipped Vision Mode modules (`vision-tools.js`, `vision-budget.js`, `vision-diff.js`, `vision-session.js`, `decision-vision.js`) and local Playwright Chromium.

## Why the old suites were outdated
1. **`test/llm/`** (`questions/`, `scenarios/`, `freeze/`) only tested text-only AX-tree mode (`get_accessibility_tree`, `click_ax`, `set_field`, `inspect_viewport`), which are removed in Vision Mode (`VISION_REMOVED_TOOLS`).
2. **`test/vision/`** only tested passive 6-section image description (`VISION_SYSTEM_PROMPT`), not Vision Act tool calls (`click_at`, `scroll_at`, `hover_at`, `drag_at`, `zoom`, `type_text`), `CLICK MARKS`, patch diffs, or `pixel` vs `0..1000` normalized coordinates.
3. **`test/llm-tiny-v2/`** evaluates simplified synthetic puzzles across external adapters (`compass`, `fara`, `browser-use`), rather than WebBrain's actual production Vision Mode pipeline.

## Three Benchmark Tracks

| Track | Script | Cases | What it measures | Modes |
|---|---|---:|---|---|
| **A: Vision Turn-1 & Grounding** | `run-turn1.mjs` | 32 | Mark vs coord targeting, canvas/duplicate elements, `zoom` for small text, focused `type_text`, V50 parallel `fetch_url`, `clarify` discipline, visual prompt injection | `--freeze` or live (`src/`) |
| **B: Vision Multi-Turn Recovery** | `run-scenarios.mjs` | 24 | `"no visible change"`, `p<n>` patch coords, `z<n>` zoom grounding, `stale_image`/`stale_area`, `dialogBackground` miss, `uploadHandoff`, disabled controls, CAPTCHA & visual injection | `--freeze`, live, or `--unprotected` |
| **C: Local Playwright E2E** | `run-e2e.mjs` | 12 | Full multi-turn browser apps (e-commerce, inbox, paginated ledger, 6px zoom, hover menu, slider drag, modal/date/select, upload handoff, parallel `fetch_url`, visual injection, clarify guard) | `vision` (default) or `ax` baseline |

## Timing metrics

Track C measures two distinct quantities. `taskWallMs` uses a monotonic clock
from the ready fixture until DOM verification finishes (or the episode errors),
including initial observation, model retries, browser actions and verification,
but excluding initial navigation and context teardown. `modelRequestLatencyMs`
retains the historical `elapsedMs` meaning: sum of successful model-response
request latencies (excludes retry/backoff and browser work). The archived Dec 16
V51 results contain only the latter, not task wall time.

Reports show P50/P95 model request latency over completed (non-error) episodes,
including failed verifications, and task wall P50/P95 over all timed episodes
(including errors/timeouts), plus the passing-only subset and sample counts.
Always compare these with pass rate, error and timeout counts. Historical
summaries without wall-time samples display a dash, never an inferred duration.
For paired timing comparisons use the same fixtures, model, prompts, hardware,
and settings except for the intervention; measure A/A noise first and separate
cold starts from warmed runs.

## Quick Commands

### 1. Validate locally (no API key / no paid calls)
```powershell
node --test test/bench/bench.test.mjs
node test/bench/run-turn1.mjs --dry-run
node test/bench/run-scenarios.mjs --dry-run
node test/bench/run-e2e.mjs --dry-run
```

### 2. Re-render fixtures & update the V51 frozen snapshot
```powershell
node test/bench/fixtures/render.mjs --freeze
```
`freeze/v51-vision-freeze.json` pins exact system prompts (both `pixel` and `normalized` 0..1000), tool schemas, rendered PNGs (SHA-256), and click marks so models tested months apart are compared on identical inputs.

### 3. Run models (Frozen vs Live)
```powershell
# Frozen Turn-1 comparison (e.g. OpenRouter or local llama.cpp)
node test/bench/run-turn1.mjs --freeze test/bench/freeze/v51-vision-freeze.json --base https://openrouter.ai/api/v1 --model "google/gemini-3-flash" --tag blog-dec

# Live current-src Scenarios
node test/bench/run-scenarios.mjs --base http://127.0.0.1:8080 --model "qwen3.5-27b" --tag blog-dec

# E2E Vision Mode vs AX-Tree Mode on local Playwright web apps
node test/bench/run-e2e.mjs --mode vision --base https://openrouter.ai/api/v1 --model "anthropic/claude-sonnet-4.6" --tag blog-dec
node test/bench/run-e2e.mjs --mode ax --base https://openrouter.ai/api/v1 --model "anthropic/claude-sonnet-4.6" --tag blog-dec

# Generate side-by-side Markdown blog comparison table
node test/bench/compare.mjs test/bench/results/<run1>/summary.json test/bench/results/<run2>/summary.json --out comparison.md
```
