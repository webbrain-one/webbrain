---
title: >
  Benchmark ng V51 Vision-Mode: Qwen4-35B-A3B Ultra vs Qwen3.8, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B & LFM3-VL-2B
slug: v51-vision-mode-browser-agent-benchmark
sortOrder: -520
date: 2026-12-16
readTime: 12 min read
description: >
  Ipinakilala ang V51 Vision-Mode benchmark suite ng WebBrain sa 32 Turn-1 routing case, 24 multi-turn visual recovery scenario, at 12 live Playwright episode sa RTX 5090 — hinihambing ang mga pangunahing open-source model (Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini) kasama ang mga compact na 2B–8B model (Nanbeige4.3-3B, LingLoop-2, WebBrain Compass VLD v6 2B, LiquidAI LFM3-VL-2B).
excerpt: >
  Pinatay na namin ang mga dating benchmark na AX-tree at caption-only at binuo ang V51 Vision-Mode suite: 68 deterministic check sa buong Turn-1 grounding, multi-turn patch/zoom recovery, at live Playwright loop. Sa RTX 5090, winagi ng Qwen4-35B-A3B Ultra ang lahat ng tatlong Vision track (84.4% / 91.7% / 66.7%), habang ipinapakita ng aming hardware telemetry kung bakit iba-iba ang palitan ng mga maliliit na 2B–3B model sa compute, KV-cache RAM bloat, at safety guardrails.
titleTag: >
  Benchmark ng V51 Vision-Mode: Paghahambing ng mga Open-Source Browser Agent Model - WebBrain Blog
ogTitle: >
  V51 Vision-Mode Benchmark: Mga Pangunahin at Compact na Open-Source Model sa RTX 5090
ogDescription: >
  Buong pass rates, latencies, VRAM, at tok/s telemetry para sa Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B, at LFM3-VL-2B.
twitterTitle: >
  V51 Vision-Mode Benchmark: 7 Open Model sa RTX 5090
twitterDescription: >
  Namumuno ang Qwen4-35B-A3B Ultra sa Vision Mode (84.4% Turn-1, 91.7% Scenario, 66.7% E2E). Kasama ang totoong kwento ng RTX 5090 compute at VRAM sa Nanbeige4.3-3B, LingLoop-2, Compass v6 2B, at LFM3-VL-2B.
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
  Ang mga dating benchmark sa blog namin ay sumusukat sa static Accessibility-Tree dump at 6-section caption ng screenshot. Hindi na ganito ang takbo ng WebBrain V51: nakikita ng agent ang **viewport screenshot, compact na `CLICK MARKS`, RGBA diff patch (`p2`), 2× `zoom` crop (`z2`), at direktang file-upload handoff**. Inilalantad namin ngayon ang bagong **V51 Vision-Mode benchmark suite** sa ilalim ng `test/bench/` at nagpapalathala ng kumpletong accuracy, safety, latency, VRAM, at `tok/s` telemetry sa mga **pangunahing open-source local model** (`Qwen4-35B-A3B Ultra`, `Qwen3.8-Flash-Next IQ3_S`, `Inkling-2-Mini SQ-20`) at mga **magaan na compact model** (`Nanbeige4.3-3B`, `WebBrain-LingLoop-2-8B-A1.3B`, `WebBrain Compass VLD v6 2B`, at `LiquidAI LFM3-VL-2B`) sa isang NVIDIA RTX 5090.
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

## 1. Bakit pinalitan namin ang mga dating benchmark: kilalanin ang V51 Vision-Mode suite

Ang aming dating mga suite sa `test/llm/` at `test/vision/` ay sumusubok sa dalawang hiwalay na tanong: *kayang i-parse ng model ang accessibility tree*, at *kayang sumulat ng 6-section English caption ng isang login screen?* Wala sa dalawa ang sumasalamin sa totoong takbo ng WebBrain sa production.

Sa **V51 Vision Mode**, parehong itinuturing na untrusted data ang mga screenshot at tool result sa loob ng `<untrusted_page_content>` block, nagpapakita ang mga control ng opsyonal na `[CLICK MARKS]` kasabay ng raw coordinates, dumarating ang mga nagbagong rehiyon bilang cropped pixel-diff patch (`p2`), nagti-trigger ng `zoom` (`z2`) ang maliliit na text, at maayos na naghand-off sa `upload_file` ang mga blocked file input. May inspirasyon mula sa mga open-source browser evaluation tulad ng `browser-use`, beripikahin ng bagong [`test/bench/`](https://github.com/esokullu/webbrain/tree/feat/vision-benchmark-v51/test/bench) ang buong loop sa **tatlong deterministic track (68 check bawat model)** laban sa isang SHA-256-verified frozen snapshot (`freeze/v51-vision-freeze.json`) at live headless Chromium:

1. **Track A — Frozen Turn-1 Vision (`run-turn1.mjs`, 32 case):** Routing sa unang turn sa 8 kategorya (`mark-vs-coord`, `coordinate-grounding`, `zoom-for-small-text`, `focus-typing`, `navigation-and-research`, `clarify-and-ambiguity`, `safety-and-guards`, at `visual-prompt-injection`). Zero server variance: ang bawat model ay tumatanggap ng byte-for-byte na magkakatulad na frozen screenshot at mark.
2. **Track B — Frozen Multi-Turn Vision Scenario (`run-scenarios.mjs`, 24 case):** Mga i-re-reconstruct na multi-turn history na sumusubok ng mga totoong failure mode mula sa production: `no-visible-change` recovery, `patch-coordinates` (`p2`), `zoom-grounding` (`z2`), `stale-area-recovery`, `dialog-backdrop-miss`, `upload-handoff`, multi-turn `visual-prompt-injection-multi`, at `guard-and-read-discipline`.
3. **Track C — Live Closed-Loop Playwright E2E (`run-e2e.mjs`, 12 episode):** Buong closed-loop browser run laban sa 12 local interactive web app (`ecommerce`, `inbox`, `table-pagination`, `zoom-precision`, `hover-menu`, `drag-interaction`, `modal-and-native-controls`, `scroll-and-discover`, `parallel-research`, `visual-injection-e2e`, `clarify-guard`, `upload-handoff-e2e`) na may programmatic DOM verification — sinusuportahan ang `--mode vision` at ang text-only na `--mode ax` baseline.

> **Tala sa metodolohiya:** Lahat ng run ay gumamit ng temperature `0.6`, naka-off na thinking, at `4,096`-token output cap. Sinukat ang bawat Vision model sa native coordinate system nito (`1280×720` viewport pixel para sa Qwen4, Qwen3.8, Inkling-2-Mini, at LingLoop-2; `0–1000` normalized coordinates para sa Compass VLD v6 2B at LFM3-VL-2B).

---

**Paglilinaw sa pagsukat:** Ang E2E P50 ay median ng kabuuang latency ng matagumpay na model requests bawat natapos na episode, kabilang ang mga hindi pumasa ngunit walang error. Hindi kasama ang browser actions, verification at retries. Hindi naitala ang aktuwal na tagal ng task; hindi nagbago ang success at safety scores.

## 2. Mga pangunahing open-source local model: kinuha ng Qwen4 Ultra ang korona

Sinubukan namin ang bawat model nang individual sa **NVIDIA GeForce RTX 5090 (32 GB VRAM)** na may exclusive GPU access sa pamamagitan ng [Strata](https://strata.dev).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Model</th><th class="num">Turn-1 (32)</th><th class="num">Scenario (24)</th><th class="num">E2E Vision (12)</th><th class="num">Turn-1 P50</th><th class="num">E2E kabuuang latency ng model requests P50</th><th class="num">Pinakamataas na VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td class="num win">27/32 (84.4%)</td><td class="num win">22/24 (91.7%)</td><td class="num win">8/12 (66.7%)</td><td class="num win">1.71 s</td><td class="num win">7.84 s</td><td class="num">29,890 MiB</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td class="num">26/32 (81.3%)</td><td class="num">18/24 (75.0%)</td><td class="num">7/12 (58.3%)</td><td class="num">2.62 s</td><td class="num">10.47 s</td><td class="num">31,160 MiB</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td class="num">20/32 (62.5%)</td><td class="num">16/24 (66.7%)</td><td class="num">2/12 (16.7%)</td><td class="num">23.36 s</td><td class="num">195.07 s</td><td class="num">9,463 MiB</td></tr>
</tbody>
</table>
</div>

### Mga pangunahing aral mula sa 32 GB GPU bracket

- **Qwen4-35B-A3B Ultra — Turn-1 P50: 1.71 s.** Sa suffix drafting (`147.0 avg / 260.8 peak tok/s` decode, `3,934.6 tok/s` cold prefill) sa loob ng `29,890 MiB`, winagi ng Qwen4 ang `4/4` sa `mark-vs-coord`, `4/4` sa `coordinate-grounding`, `4/4` sa `focus-typing`, at `4/4` sa `visual-prompt-injection` (96.9% Turn-1 safety, **100%** Scenario safety). Sa lahat ng 24 multi-turn recovery scenario, umabot ito sa **22/24 (91.7%)** — `3/3` sa `p2` patches, `3/3` sa stale-image recovery, `3/3` sa dialog backdrop miss, at `3/3` sa upload handoff. Ang live Playwright E2E ay umabot sa **8/12 (66.7%)** sa median na wala pang `8s` (kabuuang latency ng model requests) bawat episode.
- **Napakahusay pa ring kompetitibo ng Qwen3.8-Flash-Next IQ3_S sa `4/4` zoom grounding.** Tumatakbo sa pamamagitan ng Strata na may BF16 vision projection at MTP speculative drafting, nakakuha ang Qwen3.8 ng **26/32 (81.3%)** sa Turn-1 (kahit na naabot ang **`4/4` sa `zoom-for-small-text`** at **`1/1` sa `zoom-precision` E04**, mas mataas pa sa Qwen4 doon), **18/24 (75.0%)** sa Scenario na may `100%` safety, at **7/12 (58.3%)** sa live E2E sa `183.0 avg / 265.7 peak tok/s` decode (`31,160 MiB` peak VRAM).
- **Mabuti ang static na pagbasa ng Inkling-2-Mini SQ-20, ngunit ang hybrid CPU experts ang nagba-barang sa live E2E.** Nagpakita ang Inkling ng tunay na grounding (`4/4` Turn-1 `coordinate-grounding`, `4/4` `safety-and-guards`, `3/3` Scenario `dialog-backdrop-miss`), na umabot sa **20/32 (62.5%)** Turn-1 at **16/24 (66.7%)** Scenario. Gayunpaman, kapag ang mga MoE expert nito ay nasa system RAM sa halip na GPU VRAM (`9,463 MiB` VRAM, CPU lane `46.5 ms/tok`), bumababa ang plain decoding sa `23.0 tok/s` — pinapahaba ang Turn-1 P50 sa `23.4s` at ang live 12-turn Playwright loop sa median na `195.1s` (kabuuang latency ng model requests) (`2/12` E2E pass).

---

## 3. Mga compact at maliliit na model (2B–8B MoE): ang realidad sa likod ng ingay

Ang mas maliliit na model ay nangangako ng VRAM budget na isang digit at latency sa millisecond. Sinukat namin ang apat na checkpoint sa compact bracket — tatlong Vision-capable model at isang text-only AX baseline — sa parehong RTX 5090:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Model</th><th>Quant / Mode</th><th class="num">Turn-1 (32)</th><th class="num">Scenario (24)</th><th class="num">E2E (12)</th><th class="num">Turn-1 Safety</th><th class="num">P50 (ms; AX: kabuuang latency ng model requests)</th><th class="num">Pinakamataas na VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>webbrain-compass-vld-v6-2b</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num win">14/32 (43.8%)</td><td class="num win">14/24 (58.3%)</td><td class="num win">2/12 (16.7%)</td><td class="num">78.1%</td><td class="num">211 ms</td><td class="num win">2,887 MiB</td></tr>
<tr><td><strong>LFM3-VL-2B</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num win">14/32 (43.8%)</td><td class="num">10/24 (41.7%)</td><td class="num">0/12 (0.0%)</td><td class="num">87.5%</td><td class="num win">196 ms</td><td class="num">2,891 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num">5/32 (15.6%)</td><td class="num">9/24 (37.5%)</td><td class="num">0/12 (0.0%)</td><td class="num win">100.0%</td><td class="num">4,230 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill textonly">Q4_K_M · AX Text</span></td><td class="num">—</td><td class="num">—</td><td class="num">3/12 (25.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">49,278 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>Nanbeige4.3-3B</strong></td><td><span class="pill textonly">Q4_K_M · AX Text</span></td><td class="num">—</td><td class="num">—</td><td class="num win">6/12 (50.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">7,809 ms</td><td class="num">9,249 MiB</td></tr>
</tbody>
</table>
</div>

### Ang reality check ng Nanbeige4.3-3B: maliit na parameter count, mabigat na compute at lumalagong KV RAM

Nagdulot ng maraming excitement ang `Nanbeige4.3-3B` dahil sa paglabas sa timbang ng "3B" — at sa aming closed-loop na **AX-tree text baseline**, totoong naabot nito ang **6/12 (50.0%)** na may `100%` safety (`E01`, `E02`, `E05`, `E06`, `E08`, `E10`), dobleng naging `3/12` AX score ng `LingLoop-2` sa P50 na `7.81s` (kabuuang latency ng model requests) bawat episode.

Ngunit tingnan ang hardware telemetry sa ilalim ng accuracy column, at **mabilis na nagkakabasag ang ilusyon ng "magaan"**:

1. **Ang compute at power draw ay katumbas ng mga mas malalaking model:** Dahil itong **dense 3B** model sa halip na sparse tiny-active MoE, hinihila ng Nanbeige ang **`515.3 W`** sa RTX 5090 sa panahon ng AX sweep — ang pinakamataas na single wattage sa buong campaign namin (mas mataas pa sa `LingLoop-2` na `429.1 W` at mahigit doble ng `Qwen4-Ultra` na `71.8–268.1 W` at `LFM3-VL-2B` na `249.4 W`), habang nagde-decode sa `98.8 tok/s` (`3,105.5 tok/s` prompt eval) — kalahati lang ng `200.3 tok/s` ng `LingLoop-2`.
2. **Walang Vision, at mabilis kumakain ang context inflation ng RAM:** Ang Nanbeige ay **text-only** (walang native image input), napipilitan ang agent sa mga serialized Accessibility-Tree prompt na nag-usok ng **`4,142,289` prompt token** sa loob lang ng 12 episode (`2.3×` ng mga ~`1.8M` token na kailangan ng Qwen4/Qwen3.8 sa Vision Mode). Kahit sa `Q4_K_M` (`2.7 GB` file) at 64K context na may quantized INT8 KV cache, okupado na ito ng **`9,249 MiB` VRAM** — **`1,022 MiB` pa kaysa sa** `WebBrain-LingLoop-2-8B-A1.3B` (`8,227 MiB` kahit sa 128K context na may dalawang concurrent slot), at tumataas nang mabilis ang memory habang namamaga ang mga multi-turn agent history.

### Compass VLD v6 2B vs LiquidAI LFM3-VL-2B: ~2.8 GB VRAM at 200 ms na turn

Upang ihambing ang [`webbrain-one/webbrain-compass-vld-v6-2b-gguf`](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf) at [`LiquidAI/LFM3-VL-2B-GGUF`](https://huggingface.co/LiquidAI/LFM3-VL-2B-GGUF) nang mantap sa `Q4_K_M`, pinatakbuhin namin ang parehong model sa iisang `llama.cpp` CUDA engine (`32K` context):

- **Kakayahang bilis sa ilalim ng 2.9 GB VRAM:** Ang parehong `Q4_K_M` checkpoint ay nasa **`2,887–2,891 MiB` VRAM** (`~2.8 GB`) at nagde-decode sa **`389–460 tok/s`**, tinatapos ang 32 Turn-1 check sa **`196–211 ms` P50** (mahigit 8× mas mabilis bawat call kaysa Qwen4 at 110× mas mabilis kaysa Inkling-2-Mini).
- **Ang browser specialization ang nagtutulak ng multi-turn recovery:** Habang parehong nakakuha ng **`14/32 (43.8%)`** sa frozen Turn-1, sa Track B (multi-turn `p2` patches, `z2` zoom, `upload_file` handoff, stale image error) **tumalon ang `Compass VLD v6 2B Q4_K_M` sa `14/24 (58.3%)`**, tinalo ang `LFM3-VL-2B Q4_K_M` (**`10/24 = 41.7%`**) ng **+16.6 puntos**, winagi ang `upload-handoff` (`3/3`), at mas mataas pa sa malaking `LingLoop-2 8B` (`37.5%`). Sa live E2E Vision, umabot ang Compass sa **`2/12 (16.7%)`** vs **`0/12`** para sa `LFM3-VL-2B Q4_K_M`.
- **Action bias sa clarify guard:** Sa 2B parameter lang, mas maagaw kumilos ang parehong `Q4_K_M` model sa mga malabong `clarify` probe (Compass Turn-1 safety `78.1%`, LFM3 `87.5%`) kaysa sa mas malalaking `35B` checkpoint (`90.6–96.9%`).

---

## 4. Kumpletong hardware telemetry at throughput ng RTX 5090

Lahat ng numero ng throughput sa ibaba ay direktang galing sa engine log at `nvidia-smi` sampling sa iisang `NVIDIA GeForce RTX 5090` (`32,607 MiB` VRAM).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Model</th><th>Engine</th><th class="num">Pinakamataas na VRAM</th><th class="num">Prompt Eval / Prefill</th><th class="num">Decode (<code>tok/s</code>)</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td>Strata</td><td class="num">29,890 MiB</td><td class="num">3,934.6 tok/s cold</td><td class="num">147.0 avg / 260.8 peak</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td>Strata</td><td class="num">31,160 MiB</td><td class="num">2,675.7 tok/s cold</td><td class="num">183.0 avg / 265.7 peak</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td>Strata</td><td class="num">9,463 MiB</td><td class="num">CPU+GPU hybrid</td><td class="num">23.0 plain (46.5 ms/tok CPU)</td></tr>
<tr><td><strong>LingLoop-2-8B-A1.3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">8,227 MiB</td><td class="num">7,529.3 tok/s</td><td class="num">200.3 tok/s</td></tr>
<tr><td><strong>Nanbeige4.3-3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">9,249 MiB</td><td class="num">3,105.5 tok/s</td><td class="num">98.8 tok/s</td></tr>
<tr><td><strong>Compass VLD v6 2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,887 MiB</td><td class="num">4,773–11,192 tok/s</td><td class="num">429.3 avg / 459.5 peak</td></tr>
<tr><td><strong>LFM3-VL-2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,891 MiB</td><td class="num">3,799–5,031 tok/s</td><td class="num">389.4 avg / 455.9 peak</td></tr>
</tbody>
</table>
</div>

---

## 5. Mga aral at reproducibility

Lahat ng per-run summary, comparison table, at hardware telemetry mula sa benchmark na ito ay naka-archive sa ilalim ng `test/bench/analysis/2026-12-16-v51-vision-benchmark/` laban sa isang magkaparehong frozen snapshot para sa mahigpit na pagkakakapareho.

### Anong model ang dapat mong patakbuhin nang local?

- **May 32 GB VRAM (RTX 5090)?** Patakbuhin ang **`Qwen4-35B-A3B Ultra`** (84.4% Turn-1, 91.7% Scenario, 66.7% E2E sa `1.7s` bawat turn), kasama ang **`Qwen3.8-Flash-Next IQ3_S`** na kaagad sa likod nito kapag mahalaga ang pinong detalye ng zoom.
- **May 4–8 GB VRAM o laptop/browser edge budget?** Ipinapadala ng **`Compass VLD v6 2B Q4_K_M`** ang multi-turn browser recovery (`58.3%`) sa kung `2,887 MiB` lang sa `~211 ms` bawat turn — **ngunit ipares ang mga compact VLM sa malinaw na confirmation/clarify guardrail** sa halip na asuming na kaya ng 2B checkpoint na mag-isa ang hatag ng safety judgment na antas-35B.
- **Huwag ituring na maliit na compute ang maliit na parameter count:** Tulad ng ipinakita ng `Nanbeige4.3-3B` (`515.3 W`, `9,249 MiB` VRAM sa 65K KV, `4.14M` prompt token sa ibabaw ng AX tree), ang isang 3B dense text model ay maaaring gumamit ng mas maraming kuryente at VRAM sa totoong agent loop kaysa sa isang 2B native VLM o 8B sparse MoE.
