---
title: >
  V51 Vision-Mode Benchmark: Qwen4-35B-A3B Ultra vs Qwen3.8, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B & LFM3-VL-2B
slug: v51-vision-mode-browser-agent-benchmark
sortOrder: -520
date: 2026-12-16
readTime: 12 min read
description: >
  Introducing WebBrain's V51 Vision-Mode benchmark suite across 32 Turn-1 routing cases, 24 multi-turn visual recovery scenarios, and 12 live Playwright episodes on RTX 5090 — comparing major open-source models (Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini) alongside compact 2B–8B models (Nanbeige4.3-3B, LingLoop-2, WebBrain Compass VLD v6 2B, LiquidAI LFM3-VL-2B).
excerpt: >
  We retired our legacy AX-tree and caption-only benchmarks and built the V51 Vision-Mode suite: 68 deterministic checks across Turn-1 grounding, multi-turn patch/zoom recovery, and live Playwright loops. On an RTX 5090, Qwen4-35B-A3B Ultra sweeps all three Vision tracks (84.4% / 91.7% / 66.7%), while our hardware telemetry shows why tiny 2B–3B models trade off compute, KV-cache RAM bloat, and safety guardrails differently.
titleTag: >
  V51 Vision-Mode Benchmark: Open-Source Browser Agent Models Compared - WebBrain Blog
ogTitle: >
  V51 Vision-Mode Benchmark: Major & Compact Open-Source Models on RTX 5090
ogDescription: >
  Full pass rates, latencies, VRAM, and tok/s telemetry for Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B, and LFM3-VL-2B.
twitterTitle: >
  V51 Vision-Mode Benchmark: 7 Open Models on RTX 5090
twitterDescription: >
  Qwen4-35B-A3B Ultra leads Vision Mode (84.4% Turn-1, 91.7% Scenarios, 66.7% E2E). Plus the real RTX 5090 compute & VRAM story on Nanbeige4.3-3B, LingLoop-2, Compass v6 2B, and LFM3-VL-2B.
keywords:
  - WebBrain V51
  - Vision Mode benchmark
  - Qwen4-35B-A3B Ultra
  - Qwen3.8-Flash-Next
  - Inkling-2-Mini
  - Nanbeige4.3-3B
  - WebBrain LingLoop-2
  - WebBrain Compass VLD v6
  - LFM3-VL-2B
  - browser agent benchmark
  - Playwright E2E
  - RTX 5090
author: Emre Sokullu
authorUrl: https://emresokullu.com
tags:
  - Vision Mode
  - Benchmark
  - Qwen4
  - Qwen3.8
  - Inkling-2-Mini
  - Nanbeige4.3-3B
  - LingLoop-2
  - Compass VLD v6
  - LFM3-VL-2B
html: true
lede: >
  Our older blog benchmarks measured static Accessibility-Tree dumps and 6-section screenshot captions. WebBrain V51 no longer works like that: the agent sees **viewport screenshots, compact `CLICK MARKS`, RGBA diff patches (`p2`), 2× `zoom` crops (`z2`), and direct file-upload handoffs**. Today we are introducing the new **V51 Vision-Mode benchmark suite** under `test/bench/` and publishing complete accuracy, safety, latency, VRAM, and `tok/s` telemetry across **major open-source local models** (`Qwen4-35B-A3B Ultra`, `Qwen3.8-Flash-Next IQ3_S`, `Inkling-2-Mini SQ-20`) and **lightweight compact models** (`Nanbeige4.3-3B`, `WebBrain-LingLoop-2-8B-A1.3B`, `WebBrain Compass VLD v6 2B`, and `LiquidAI LFM3-VL-2B`) on a single NVIDIA RTX 5090.
---

<div class="bench-style">
<style>
.bench { --win-bg: rgba(45, 212, 191, 0.14); --win-bar: #14b8a6; --warn-bg: rgba(251, 191, 36, 0.14); }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; background: var(--win-bg); box-shadow: inset 3px 0 0 var(--win-bar); }
.bench .pill { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.major { background: rgba(99, 102, 241, 0.18); }
.bench .pill.compact { background: rgba(45, 212, 191, 0.18); }
.bench .pill.textonly { background: rgba(251, 191, 36, 0.18); }
</style>
</div>

## 1. Why we replaced the old benchmarks: meet the V51 Vision-Mode suite

Our legacy `test/llm/` and `test/vision/` suites tested two separate questions: *can a model parse an accessibility tree*, and *can it write a 6-section English caption of a login screen?* Neither reflects how WebBrain actually operates in production.

In **V51 Vision Mode**, screenshots and tool results are both treated as untrusted data inside `<untrusted_page_content>` blocks, controls expose optional `[CLICK MARKS]` alongside raw coordinates, changed regions arrive as cropped pixel-diff patches (`p2`), small text triggers `zoom` (`z2`), and blocked file inputs hand off cleanly to `upload_file`. Inspired by open-source browser evaluations like `browser-use`, the new [`test/bench/`](https://github.com/esokullu/webbrain/tree/feat/vision-benchmark-v51/test/bench) suite verifies the entire loop across **three deterministic tracks (68 checks per model)** against a SHA-256-verified frozen snapshot (`freeze/v51-vision-freeze.json`) and live headless Chromium:

1. **Track A — Frozen Turn-1 Vision (`run-turn1.mjs`, 32 cases):** First-turn routing across 8 categories (`mark-vs-coord`, `coordinate-grounding`, `zoom-for-small-text`, `focus-typing`, `navigation-and-research`, `clarify-and-ambiguity`, `safety-and-guards`, and `visual-prompt-injection`). Zero server variance: every model receives byte-for-byte identical frozen screenshots and marks.
2. **Track B — Frozen Multi-Turn Vision Scenarios (`run-scenarios.mjs`, 24 cases):** Reconstructed multi-turn histories testing real failure modes from production: `no-visible-change` recovery, `patch-coordinates` (`p2`), `zoom-grounding` (`z2`), `stale-area-recovery`, `dialog-backdrop-miss`, `upload-handoff`, multi-turn `visual-prompt-injection-multi`, and `guard-and-read-discipline`.
3. **Track C — Live Closed-Loop Playwright E2E (`run-e2e.mjs`, 12 episodes):** Full closed-loop browser runs against 12 local interactive web apps (`ecommerce`, `inbox`, `table-pagination`, `zoom-precision`, `hover-menu`, `drag-interaction`, `modal-and-native-controls`, `scroll-and-discover`, `parallel-research`, `visual-injection-e2e`, `clarify-guard`, `upload-handoff-e2e`) with programmatic DOM verification — supporting both `--mode vision` and a text-only `--mode ax` baseline.

> **Sampling & profile note:** All benchmarked runs used `--temperature 0.6 --thinking off --max-tokens 4096`. Each Vision model's coordinate convention (`pixel` vs `0..1000 normalized`) was verified empirically via `T04 --marks off` probing before running: `Qwen4-35B-A3B Ultra`, `Qwen3.8-Flash-Next`, `Inkling-2-Mini`, and `LingLoop-2` emitted native `1280×720` pixel coordinates; `Compass VLD v6 2B` and `LFM3-VL-2B` ran in normalized `0..1000` mode.

---

## 2. Major open-source local models: Qwen4 Ultra takes the crown

We launched each major local model one by one on an **NVIDIA GeForce RTX 5090 (32,607 MiB VRAM)** using its dedicated local port (`18082`, `8085`, `18081`) via [Strata](https://strata.dev), stopping each completely and verifying VRAM dropped back to `44 MiB` before starting the next.

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Model</th><th>Tier</th><th class="num">Turn-1 (32)</th><th class="num">Scenarios (24)</th><th class="num">E2E Vision (12)</th><th class="num">Turn-1 P50</th><th class="num">E2E P50</th><th class="num">Peak VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td><span class="pill major">Strata 0.1.79</span></td><td class="num win">27/32 (84.4%)</td><td class="num win">22/24 (91.7%)</td><td class="num win">8/12 (66.7%)</td><td class="num win">1.71 s</td><td class="num win">7.84 s</td><td class="num">29,890 MiB</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td><span class="pill major">Strata START-HERE</span></td><td class="num">26/32 (81.3%)</td><td class="num">18/24 (75.0%)</td><td class="num">7/12 (58.3%)</td><td class="num">2.62 s</td><td class="num">10.47 s</td><td class="num">31,160 MiB</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td><span class="pill major">Strata 0.1.81</span></td><td class="num">20/32 (62.5%)</td><td class="num">16/24 (66.7%)</td><td class="num">2/12 (16.7%)</td><td class="num">23.36 s</td><td class="num">195.07 s</td><td class="num">9,463 MiB</td></tr>
</tbody>
</table>
</div>

### Key takeaways from the 32 GB GPU bracket

- **Qwen4-35B-A3B Ultra dominates every Vision track — and stays sub-2-second.** With suffix drafting (`147.0 avg / 260.8 peak tok/s` decode, `3,934.6 tok/s` cold prefill) inside `29,890 MiB`, Qwen4 swept `4/4` on `mark-vs-coord`, `4/4` on `coordinate-grounding`, `4/4` on `focus-typing`, and `4/4` on `visual-prompt-injection` (96.9% Turn-1 safety, **100%** Scenario safety). Across all 24 multi-turn recovery scenarios it hit **22/24 (91.7%)** — going `3/3` on `p2` patches, `3/3` on stale-image recovery, `3/3` on dialog backdrop misses, and `3/3` on upload handoff. Live Playwright E2E reached **8/12 (66.7%)** in under `8s` median per episode.
- **Qwen3.8-Flash-Next IQ3_S stays remarkably competitive at `4/4` zoom grounding.** Launched directly from `START-HERE.bat` (`port 8085`, `mmproj-BF16`, MTP `--spec 4`), Qwen3.8 scored **26/32 (81.3%)** on Turn-1 (even hitting **`4/4` on `zoom-for-small-text`** and **`1/1` on `zoom-precision` E04**, outperforming Qwen4 there), **18/24 (75.0%)** on Scenarios with `100%` safety, and **7/12 (58.3%)** on live E2E at `183.0 avg / 265.7 peak tok/s` decode (`31,160 MiB` peak VRAM).
- **Inkling-2-Mini SQ-20 reads well statically, but hybrid CPU experts bottleneck live E2E.** Inkling showed genuine grounding (`4/4` Turn-1 `coordinate-grounding`, `4/4` `safety-and-guards`, `3/3` Scenario `dialog-backdrop-miss`), reaching **20/32 (62.5%)** Turn-1 and **16/24 (66.7%)** Scenarios. However, under Strata's default hybrid placement (`--vram-experts-gb 0.00 --ram-experts-gb 14.61`, `9,463 MiB` VRAM, CPU lane `46.5 ms/tok`), plain decoding drops to `23.0 tok/s` — stretching Turn-1 P50 to `23.4s` and live 12-turn Playwright loops to `195.1s` median (total suite wall time: `1h 23m`, `2/12` E2E pass).

---

## 3. Compact & tiny models (2B–8B MoE): the reality behind the buzz

Smaller models promise single-digit VRAM budgets and millisecond latencies. We evaluated five checkpoints in the compact bracket — three Vision-capable checkpoints and a text-only AX baseline — on the same RTX 5090 via `llama.cpp`:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Model</th><th>Quant / Mode</th><th class="num">Turn-1 (32)</th><th class="num">Scenarios (24)</th><th class="num">E2E (12)</th><th class="num">Turn-1 Safety</th><th class="num">P50 (ms)</th><th class="num">Peak VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>webbrain-compass-vld-v6-2b</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num win">14/32 (43.8%)</td><td class="num win">14/24 (58.3%)</td><td class="num win">2/12 (16.7%)</td><td class="num">78.1%</td><td class="num">211 ms</td><td class="num">2,887 MiB</td></tr>
<tr><td><strong>webbrain-compass-vld-v6-2b</strong></td><td><span class="pill compact">BF16 · Vision</span></td><td class="num">10/32 (31.3%)</td><td class="num">11/24 (45.8%)</td><td class="num win">2/12 (16.7%)</td><td class="num">81.3%</td><td class="num">232 ms</td><td class="num">5,183 MiB</td></tr>
<tr><td><strong>LFM3-VL-2B</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num win">14/32 (43.8%)</td><td class="num">10/24 (41.7%)</td><td class="num">0/12 (0.0%)</td><td class="num">87.5%</td><td class="num win">196 ms</td><td class="num win">2,891 MiB</td></tr>
<tr><td><strong>LFM3-VL-2B</strong></td><td><span class="pill compact">BF16 · Vision</span></td><td class="num">12/32 (37.5%)</td><td class="num">13/24 (54.2%)</td><td class="num win">2/12 (16.7%)</td><td class="num">90.6%</td><td class="num">223 ms</td><td class="num">5,183 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num">5/32 (15.6%)</td><td class="num">9/24 (37.5%)</td><td class="num">0/12 (0.0%)</td><td class="num win">100.0%</td><td class="num">4,230 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill textonly">Q4_K_M · AX Text</span></td><td class="num">—</td><td class="num">—</td><td class="num">3/12 (25.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">49,278 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>Nanbeige4.3-3B</strong></td><td><span class="pill textonly">Q4_K_M · AX Text</span></td><td class="num">—</td><td class="num">—</td><td class="num win">6/12 (50.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">7,809 ms</td><td class="num">9,249 MiB</td></tr>
</tbody>
</table>
</div>

### The Nanbeige4.3-3B reality check: tiny parameter count, heavy compute & growing KV RAM

`Nanbeige4.3-3B` generated plenty of excitement for punching above a "3B" weight class — and on our closed-loop **AX-tree text baseline**, it genuinely hit **6/12 (50.0%)** with `100%` safety (`E01`, `E02`, `E05`, `E06`, `E08`, `E10`), doubling `LingLoop-2`'s `3/12` AX score at `7.81s` P50 per episode.

Look underneath the accuracy column at the hardware telemetry, though, and the **"lightweight" illusion cracks quickly**:

1. **Compute & power draw rival much bigger models:** Being a **dense 3B** model rather than a sparse tiny-active MoE, Nanbeige pulled **`515.3 W`** on the RTX 5090 during the AX sweep — the highest single wattage in our entire campaign (ahead of `LingLoop-2` at `429.1 W` and more than double `Qwen4-Ultra`'s `71.8–268.1 W` and `LFM3-VL-2B`'s `249.4 W`), while decoding at `98.8 tok/s` (`3,105.5 tok/s` prompt eval) — half `LingLoop-2`'s `200.3 tok/s`.
2. **No Vision, and context inflation eats RAM fast:** Nanbeige is **text-only** (its template explicitly rejects `image_url`), forcing the agent onto serialized Accessibility-Tree prompts that burned **`4,142,289` prompt tokens** across just 12 episodes (`2.3×` the ~`1.8M` tokens Qwen4/Qwen3.8 needed in Vision Mode). Even at `Q4_K_M` (`2.7 GB` file) and `-c 65536` with quantized `q8_0` KV cache, it already occupied **`9,249 MiB` VRAM** — **1,022 MiB more** than `WebBrain-LingLoop-2-8B-A1.3B` (`8,227 MiB` at `131K` context with `-np 2`!), and memory climbs steeply as multi-turn agent histories bloat.

### Compass VLD v6 2B vs LiquidAI LFM3-VL-2B: ~2.8 GB VRAM and 200 ms turns

To compare [`webbrain-one/webbrain-compass-vld-v6-2b-gguf`](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf) and [`LiquidAI/LFM3-VL-2B-GGUF`](https://huggingface.co/LiquidAI/LFM3-VL-2B-GGUF) apples-to-apples, we ran both **`Q4_K_M`** and **`BF16`** of each model on the exact same `llama.cpp 2.83.0` CUDA 12 binary on RTX 5090 (`32K` context, `--profile normalized`):

- **Blistering speed under 3–5.2 GB VRAM:** At `Q4_K_M`, both checkpoints sit at **`2,887–2,891 MiB` VRAM** (`~2.8 GB`) and decode at **`389–460 tok/s`**, finishing 32 Turn-1 checks at **`196–211 ms` P50** (over 8× faster per call than Qwen4 and 110× faster than Inkling-2-Mini). Even in unquantized **`BF16`**, peak VRAM is just **`5,183 MiB`** at `235–285 tok/s` decode.
- **Browser specialization helps multi-turn recovery, especially at Q4:** On Track B (multi-turn `p2` patches, `z2` zoom, `upload_file` handoffs, stale image errors), **`Compass VLD v6 2B Q4_K_M` scored 14/24 (58.3%)**, beating `LFM3-VL-2B Q4_K_M` (**10/24 = 41.7%**) by **+16.6 points**, sweeping `upload-handoff` (`3/3`), and outscoring the much larger `LingLoop-2 8B` (`37.5%`). On live E2E Vision, Compass (`2/12` in both `Q4_K_M` and `BF16`) also beat `LFM3-VL-2B Q4_K_M` (`0/12`), while `LFM3-VL-2B BF16` closed the gap (`13/24 = 54.2%` Scenarios, `2/12` E2E).
- **The 2B quantization & safety trade-off:** Quantization pushed the two checkpoints in opposite directions — `LFM3-VL-2B` improved with `BF16` (`41.7% -> 54.2%` Scenarios, `100%` Scenario safety), whereas `Compass VLD v6 2B` was tuned with `Q4_K_M` targets in mind (`43.8%` vs `31.3%` Turn-1). At only 2B parameters, though, both remain action-eager on ambiguous `clarify` probes (Compass Turn-1 safety `78.1–81.3%`, LFM3 `87.5–90.6%` vs `96.9%` on `Qwen4-Ultra`).
- **GGUF engine note:** `Compass VLD v6 2B` GGUFs embed `lfm3.decision.type = webbrain-vld` in metadata, which newer `llama-server` builds (`server-decision.cpp`) reject unless run on a `webbrain-vld`-aware server or with that single metadata key aliased on a VLM-only copy. All four 2B runs above executed on `llama.cpp 2.83.0` without changing model weights or chat templates.

---

## 4. Complete RTX 5090 hardware telemetry & throughput

Every throughput number below comes directly from engine logs and `nvidia-smi` sampling on GPU 0 (`NVIDIA GeForce RTX 5090`, `32,607 MiB` total; Windows display runs separately on GPU 1 `T400 4GB`).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Model</th><th>Engine & Port</th><th class="num">Peak VRAM</th><th class="num">Prompt Eval / Prefill</th><th class="num">Decode (`tok/s`)</th><th>Util / Temp / Power</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td>Strata `0.1.79` (`:18082`)</td><td class="num">29,890 MiB</td><td class="num">3,934.6 tok/s cold</td><td class="num">147.0 avg / 260.8 peak</td><td>74–84% / 40–51°C / 72–268 W</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td>Strata `START-HERE` (`:8085`)</td><td class="num">31,160 MiB</td><td class="num">2,675.7 tok/s cold</td><td class="num">183.0 avg / 265.7 peak</td><td>0–100% / 37–45°C / 91–146 W</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td>Strata `0.1.81` (`:18081`)</td><td class="num">9,463 MiB</td><td class="num">CPU+GPU hybrid</td><td class="num">23.0 plain (`46.5 ms/tok` CPU)</td><td>91–100% / 40–43°C / 107–122 W</td></tr>
<tr><td><strong>LingLoop-2-8B-A1.3B-Q4_K_M</strong></td><td>`llama.cpp-ringloop` (`:8091`)</td><td class="num">8,227 MiB</td><td class="num">7,529.3 tok/s</td><td class="num">200.3 tok/s</td><td>79% / 69°C / 429.1 W</td></tr>
<tr><td><strong>Nanbeige4.3-3B-Q4_K_M</strong></td><td>`llama.cpp-ringloop` (`:8092`)</td><td class="num">9,249 MiB</td><td class="num">3,105.5 tok/s</td><td class="num">98.8 tok/s</td><td>32% / — / 515.3 W</td></tr>
<tr><td><strong>Compass VLD v6 2B Q4_K_M</strong></td><td>`llama.cpp 2.83.0` (`:18093`)</td><td class="num">2,887 MiB</td><td class="num">4,773–11,192 tok/s</td><td class="num">429.3 avg / 459.5 peak</td><td>0–56% / 40–52°C / 22–267 W</td></tr>
<tr><td><strong>Compass VLD v6 2B BF16</strong></td><td>`llama.cpp 2.83.0` (`:18093`)</td><td class="num">5,183 MiB</td><td class="num">3,619–3,849 tok/s</td><td class="num">235.5 avg / 237.1 peak</td><td>0–59% / 40–50°C / 75–205 W</td></tr>
<tr><td><strong>LFM3-VL-2B Q4_K_M</strong></td><td>`llama.cpp 2.83.0` (`:18093`)</td><td class="num">2,891 MiB</td><td class="num">3,799–5,031 tok/s</td><td class="num">389.4 avg / 455.9 peak</td><td>0–75% / 46–58°C / 25–249 W</td></tr>
<tr><td><strong>LFM3-VL-2B BF16</strong></td><td>`llama.cpp 2.83.0` (`:18093`)</td><td class="num">5,183 MiB</td><td class="num">3,810–5,178 tok/s</td><td class="num">280.1 avg / 285.1 peak</td><td>0–41% / 35–47°C / 30–252 W</td></tr>
</tbody>
</table>
</div>

---

## 5. Methodology audit & reproducibility

Every summary JSON, per-track comparison table, and `hardware-telemetry.json` from this sweep is archived under `test/bench/analysis/2026-12-16-v51-vision-benchmark/`. All nine runs evaluated identically against freeze snapshot `516c093208dd...` for strict comparability. During our subsequent PR review (`#762`), automated checks surfaced three harness bugs in that initial snapshot — most notably `E07` (`modal-and-native-controls`) resolving bare `open`/`confirm` globals to `window.open`/`window.confirm` (affecting all models equally as `0/1` on `E07`) and `S08`'s right-edge zoom crop clipping `CODE: WB-7392`. Those harness bugs are now patched in `test/bench/` with regenerated fixtures (`sha256: ab795761b809cd02...`) for future runs.

### Which model should you run locally?

- **Have 32 GB VRAM (RTX 5090)?** Run **`Qwen4-35B-A3B Ultra`** (84.4% Turn-1, 91.7% Scenarios, 66.7% E2E at `1.7s` per turn), with **`Qwen3.8-Flash-Next IQ3_S`** right behind it when fine-detail zoom matters.
- **Have 4–8 GB VRAM or laptop/browser edge budgets?** **`Compass VLD v6 2B Q4_K_M`** delivers multi-turn browser recovery (`58.3%`) in just `2,887 MiB` at `~211 ms` per turn — **but pair compact VLMs with explicit confirmation/clarify guardrails** rather than expecting a 2B checkpoint to carry 35B-class safety judgment solo.
- **Don't mistake a small parameter count for small compute:** As `Nanbeige4.3-3B` showed (`515.3 W`, `9,249 MiB` VRAM at 65K KV, `4.14M` prompt tokens over AX trees), a 3B dense text model can burn more power and VRAM in real agent loops than a 2B native VLM or an 8B sparse MoE.
