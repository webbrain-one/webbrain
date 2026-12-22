---
title: >
  Liquid LFM3-VL-2B laban sa WebBrain Compass VLD: isang benchmark sa araw ng paglunsad
slug: lfm3-vl-2b-vs-webbrain-compass-vld
sortOrder: -420
date: 2026-10-28
readTime: 8 min read
description: >
  Pinagsalungatan namin ang bagong LFM3-VL-2B ng Liquid at ang WebBrain Compass VLD Tiny v5, ang aming fine-tune ng MiniCPM-V-4.7-1B, sa 4,857 BenchKit tasks bawat model kagabi nang ilunsad ang LFM3. Nanalo ang LFM3 sa anim sa siyam na suites.
excerpt: >
  Tinalo ng LFM3-VL-2B ang Compass VLD Tiny v5 sa anim sa siyam na pangkalahatang suite ng vision at text, may tatlong tabayan, at wala itong natalo. Ang Compass pa rin ang tanging isa sa dalawa na decision model din. Susunod: isang VLD na batay sa LFM3.
titleTag: >
  LFM3-VL-2B laban sa WebBrain Compass VLD Tiny v5 - WebBrain Blog
ogTitle: >
  Liquid LFM3-VL-2B laban sa WebBrain Compass VLD: isang benchmark sa araw ng paglunsad
ogDescription: >
  Parehong tasks, parehong llama.cpp build, parehong inupakang GPU. Nanalo ang LFM3-VL-2B sa anim sa siyam na BenchKit suite laban sa aming Compass na batay sa MiniCPM. May isang bentahe pa rin ang Compass: decision model din ito.
twitterTitle: >
  LFM3-VL-2B laban sa WebBrain Compass VLD Tiny v5
twitterDescription: >
  4,857 BenchKit tasks bawat model sa araw ng paglunsad. Nanalo ang LFM3 sa vision at text; ang Compass ay isinama pa rin ang mga desisyon sa iisang model. Bubuo kami ng susunod na VLD na batay sa LFM3.
keywords:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
  - MiniCPM-V-4.7-1B
  - BenchKit
  - vision language model
  - decision model
  - llama.cpp
  - RunPod
tags:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  **Inilabas ng Liquid ang LFM3 noong Oktubre 27, at kagabi pinagsalungatan namin ang LFM3-VL-2B at ang WebBrain Compass VLD Tiny v5, ang maliliit na on-device model sa loob ng WebBrain.** Parehong tasks, parehong engine, parehong GPU: 4,857 BenchKit tasks bawat model sa isang inupakang RTX A4000. Upang maging tapat, natalo ang Compass: nanalo ang LFM3-VL-2B sa anim sa siyam na suite at wala nang nanalo ang Compass. Ang Compass pa rin ang tanging isa sa dalawa na decision model din, at humuhubog nito ang mga susunod naming bubuoin.
---

## Ano talaga ang Compass

Hindi model na sinanay namin mula sa zero ang WebBrain Compass VLD Tiny v5. Ito ang aming fine-tune ng [MiniCPM-V-4.7-1B ng OpenBMB](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B), na sinanay sa dalawang round sa iisang RTX 5090, humigit-kumulang 20 oras sa kabuuan:

- **Round 1:** isang pass sa 344,139 samples: ang sariling screenshot data ng WebBrain, MolmoPoint GUI grounding, WebChain trajectories at ang Compass text release. LoRA (rank 64) sa bawat linear layer ng language model, buong sinanay ang vision-to-language merger, naka-freeze ang vision tower.
- **Round 2:** 51,811 pang samples, dinagdagan ang d1 page-state decision data, mas malaking bahagi ng text, at isang replay ng visual data.

Ang resulta ay iisang checkpoint para sa tatlong trabaho: vision-language (pagbabasa ng screenshots, pagtuturo sa mga element), text at tool calls, at mga desisyon (tapos na ba ang task, aling opsyon ang tumutugma sa page). Iyon ang VLD sa pangalan. Nasa [model card](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5) ang buong recipe.

## Mga laki muna

Hindi parehong laki ang dalawang model, at iba-iba ang pagkakagastos ng kanilang parameters. Direkta ang mga bilang na ito mula sa weights ng bawat checkpoint:

| | Compass VLD Tiny v5 (MiniCPM-V-4.7-1B) | LFM3-VL-2B |
| --- | ---: | ---: |
| Kabuuang parameters | 1.55B | 1.92B |
| Language model, mga layer | 498M | 1,467M |
| Language model, embeddings at output head | 508M | 262M |
| Vision encoder | 522M | 164M |
| Vision-to-language projector | 26M | 25M |
| Disenyo ng language model | Qwen3.5-0.8B-style: 18 Gated DeltaNet + 6 attention layers | LFM3: 13 gated short convolutions, 5 sliding-window at 6 global attention layers |

Sa kabuuan, humigit-kumulang isang quarter na mas malaki ang LFM3-VL-2B. Halos tatlong beses na mas maraming parameters ang inilalagay nito sa mga layer ng language model, samantalang halos tatlong beseng mas marami ang inilalagay ng MiniCPM sa vision encoder nito. Tandaan ito sa ibaba: pabor ng mga text-heavy suite ang mas malaking language model, at mas mabilis i-decode ang mas maliit.

## Paano namin isinagawa

- **Harness:** [BenchKit](https://github.com/DogukanUrker/BenchKit) v0.2.1, headless, temperature 0, 300 segundo bawat task. Siyam na suite: apat na vision (MMVP, V* Bench, OCRBench, ChartQA) at lima na text (ang sanity set ng BenchKit, IFEval, GSM8K, MMLU-Pro, BANKING77). Patakbong sa fixed slices ang ChartQA, GSM8K, MMLU-Pro at BANKING77, at ipinapakalat ng BenchKit ang vision slices sa mga category.
- **Engine:** sa araw ng paglunsad, walang vLLM o SGLang release na kayang mag-serve ng LFM3-VL, at open pull request pa lamang ang suporta ng llama.cpp, [#31252](https://github.com/ggml-org/llama.cpp/pull/31252). Binuo namin ang branch na iyon sa pod; ito ay nai-merge sa llama.cpp nang mas late sa iisang araw. Patakbong ang parehong model sa iisang build na iyon, BF16 weights na may F16 vision encoders, 16 requests na kasalukuyang tumatakbo. Ginawa naming GGUF ang Compass mula sa merged weights nito gamit ang sariling converter ng llama.cpp.
- **Settings:** naka-off ang thinking sa parehong model. Walang thinking mode ang Compass at default na nakabukas ito sa LFM3, kaya ito naming isinara upang maihambing ang katumbad. Panatili ng LFM3 ang inirerekomendang repeat penalty ng Liquid na 1.1; walang ginagamit ang Compass.
- **Hardware:** iisang RTX A4000 16 GB sa RunPod community cloud. 121 minuto ang buong session, kabilang ang dalawang llama.cpp build, ang conversion, ang d1-2B run sa ibaba at ilang idle time sa dulo.
- **Pagsusuri sa port:** ang mga score ng LFM3 na naka-off ang thinking ay nasa loob ng humigit-kumulang isang punto ng sariling model card ng Liquid: V* 79.6 laban sa 80.6, OCRBench 81.5 laban sa 82.2, ChartQA 82.0 laban sa 81.4. Maayos ang kumikilos na pre-release llama.cpp support.

Parehong-parehong tasks ang sinagot ng dalawang model, kaya pinaghahambing namin ang mga ito task by task. Ipinapakita ng talahanayan ang paired difference kasama ang 95% interval nito, at itinuturing na panalo ang isang suite lamang kapag nanatili ang interval na iyon sa isang gilid ng zero.

## Mga resulta

<div class="bench-style">
<style>
.bench, .bench-fig { --m-lfm3: #8b83ff; --m-compass: #2dd4bf; --m-d1: #fbbf24; }
[data-theme="light"] .bench, [data-theme="light"] .bench-fig { --m-lfm3: #5b52e8; --m-compass: #0f766e; --m-d1: #a16207; }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; color: var(--text); }
.bench td.w-lfm3 { background: color-mix(in srgb, var(--m-lfm3) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-lfm3); }
.bench td.w-compass { background: color-mix(in srgb, var(--m-compass) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-compass); }
.bench td.w-d1 { background: color-mix(in srgb, var(--m-d1) 20%, transparent); box-shadow: inset 3px 0 0 var(--m-d1); }
.bench .pill { display: inline-block; padding: 1px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.lfm3 { color: var(--text); background: color-mix(in srgb, var(--m-lfm3) 26%, transparent); }
.bench .pill.compass { color: var(--text); background: color-mix(in srgb, var(--m-compass) 26%, transparent); }
.bench .pill.tie { color: var(--text-dim); background: var(--tint-medium); }
.bench-note { color: var(--text-dim); font-size: 13px; margin: -12px 0 24px; }
.bench-fig { margin: 28px 0 36px; }
.bench-fig h3 { margin-bottom: 6px; }
.bench-fig figcaption { color: var(--text-dim); font-size: 14px; line-height: 1.6; margin: 0 0 10px; }
.bench-legend { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 13px; color: var(--text-dim); margin: 0 0 8px; }
.bench-legend span { display: inline-flex; align-items: center; gap: 6px; }
.bench-legend i { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.bench-legend i.lfm3 { background: var(--m-lfm3); }
.bench-legend i.compass { background: var(--m-compass); }
.bench-legend i.d1 { background: var(--m-d1); }
.bench-legend i.tie { background: var(--text-dim); }
.bench-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: var(--radius); padding: 12px 8px 6px; background: var(--tint-soft-2); }
.bench-scroll svg { display: block; width: 100%; min-width: 600px; height: auto; }
.bench-fig svg text { font-family: inherit; }
.bench-fig .lab { fill: var(--text); font-size: 13px; }
.bench-fig .grp { fill: var(--text-dim); font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
.bench-fig .tick { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val.strong { fill: var(--text); font-weight: 700; }
.bench-fig .grid { stroke: var(--border); stroke-width: 1; }
.bench-fig .zero { stroke: var(--text-dim); stroke-width: 1.5; }
.bench-fig .conn { stroke: var(--text-dim); stroke-width: 1; opacity: .45; }
.bench-fig .f-lfm3 { fill: var(--m-lfm3); } .bench-fig .s-lfm3 { stroke: var(--m-lfm3); }
.bench-fig .f-compass { fill: var(--m-compass); } .bench-fig .s-compass { stroke: var(--m-compass); }
.bench-fig .f-d1 { fill: var(--m-d1); } .bench-fig .s-d1 { stroke: var(--m-d1); }
.bench-fig .f-tie { fill: var(--text-dim); } .bench-fig .s-tie { stroke: var(--text-dim); }
.bench-fig .ci { stroke-width: 2.5; stroke-linecap: round; }
.bench-fig .ci.soft { opacity: .5; }
</style>
</div>

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Suite</th><th class="num">Tasks</th><th class="num">LFM3-VL-2B</th><th class="num">Compass v5</th><th>Pagkakaiba (95% interval)</th><th>Hatol</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num">300</td><td class="num">75.3</td><td class="num">73.7</td><td>+1.7 (−3.8 to +7.2)</td><td><span class="pill tie">masyadong malapit</span></td></tr>
<tr><td>V* Bench</td><td class="num">191</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td>+14.1 (+6.0 to +22.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>OCRBench</td><td class="num">1,000</td><td class="num win w-lfm3">81.5</td><td class="num">72.6</td><td>+8.9 (+6.1 to +11.7)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>ChartQA</td><td class="num">1,000</td><td class="num win w-lfm3">82.0</td><td class="num">65.6</td><td>+16.4 (+13.5 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>Sanity</td><td class="num">25</td><td class="num">64.0</td><td class="num">48.0</td><td>+16.0 (−8.5 to +40.5)</td><td><span class="pill tie">masyadong malapit</span></td></tr>
<tr><td>IFEval</td><td class="num">541</td><td class="num win w-lfm3">69.5</td><td class="num">54.9</td><td>+14.6 (+9.9 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>GSM8K</td><td class="num">500</td><td class="num">68.2</td><td class="num">70.6</td><td>−2.4 (−7.4 to +2.6)</td><td><span class="pill tie">masyadong malapit</span></td></tr>
<tr><td>MMLU-Pro</td><td class="num">300</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td>+23.7 (+17.1 to +30.2)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>BANKING77</td><td class="num">1,000</td><td class="num win w-lfm3">38.0</td><td class="num">31.6</td><td>+6.4 (+3.3 to +9.5)</td><td><span class="pill lfm3">LFM3</span></td></tr>
</tbody>
</table>
</div>

**Nanalo ang LFM3-VL-2B sa anim sa siyam na suite, tatlo ay masyadong malapit upang matukoy, at wala nang nanalo ang Compass.** Nasa [apandiye](#appendix-charts) ang mga numerong ito bilang mga chart.

**Totoo ang agwat sa vision.** Namumuno ang LFM3 sa V* Bench, na nagtatanong tungkol sa maliliit na detalye sa mga high-resolution image, ng 14 puntos; sa ChartQA ng 16; sa OCRBench ng 9. Ang MMVP, mga pares ng image na nagkakaiba sa isang detalye, ay tabayan. Sa loob ng OCRBench, ang Compass ang pinakamalayo sa likod sa mga document question (65.5 laban sa 80.0), key-information extraction (64.5 laban sa 79.0) at handwritten math (46.0 laban sa 70.0). Namumuno ito sa artistic text (92.0 laban sa 84.0). Sa ChartQA, pinakamalaki ang agwat sa mga machine-generated question (74.4 laban sa 94.2) at 13 puntos pa rin ang agwat sa mga human-written (56.8 laban sa 69.8).

**Sumusunod ang agwat sa text sa mga laki ng language model.** Namumuno ang LFM3 sa IFEval ng 14.6 puntos, sa MMLU-Pro ng 23.7 at sa BANKING77 ng 6.4. Ang GSM8K ang pagkakatangi: estadistikal na tabayan, na bahagyang namumuna ang Compass sa 70.6 laban sa 68.2.

**Dalawang epekto ng harness ang may dalawang panig.** Binibilang ng BenchKit ang pareho bilang maling sagot. Nagsusulat ng mahahabang paliwanag ang LFM3 kahit naka-off ang thinking, humigit-kumulang 1,080 tokens bawat MMLU-Pro question, at 52 sa kanyang 300 sagot ang lumampas sa 300-segundong limitasyon. Ang Compass, na walang repeat penalty, ay nahulog sa mga repetition loop na itinigil ng BenchKit: 60 beses sa IFEval at 24 sa GSM8K. Napakaikli rin ng sagot ng Compass, 63 tokens bawat MMLU-Pro question sa average, na bahagi ng dahilan kung bakit mababa ang score nito doon at bahagi ng dahilan kung bakit mabilis ito.

**Bawat token, mas mabilis na model ang Compass.** Sa A4000, isang request sa isang pagkakataon, nagde-decode ito ng 157 tokens bawat segundo laban sa 91 ng LFM3. Sumusunod ito sa mas maliit na language model, at sa makina ng user, mahalaga ito: sinasagot ng Compass ang isang page-state decision request sa humigit-kumulang 0.94 segundo sa browser sa isang RTX 5090.

Iniwan naming naka-off ang thinking mode ng LFM3. Iniulat ng Liquid ang mas mataas na scores kapag nakabukas ito (ChartQA 92.7, V* 86.4), sa halagang mas maraming generated tokens.

## Mga pangkalahatang benchmark ito, hindi ang mga task ng WebBrain

Sinusubok ng mga suite ng BenchKit ang pangkalahatang kasanayan sa vision at text. Mas makitid ang mga sariling trabaho ng WebBrain: ang pagdedesisyon kung ipinapakita ng isang page ang tapos na task, ang pagtuturo sa tamang element, at ang pagpili ng tamang browser tool. Ginawa para eksaktong sa mga iyon ang Compass, at sa aming mga sariling pagtataya, nakakuha ito ng 120 sa 126 sa d1 page-state test na may zero false completions, at inilalagay nito ang 65.5% ng kanyang puntos sa loob ng 0.05 mula sa target sa aming visual grounding set. Hindi pa namin pinatakbong ang LFM3-VL-2B sa mga test na iyon, kaya hindi pinsusuli ng post na ito kung aling model ang mas mahusay sa loob ng WebBrain.

## Decision model din ang Compass

Ang mas malaking pagkakaiba ay nasa ginagawa ng bawat checkpoint. Ang Compass ay isang VLD: ang iisang model na nagbabasa ng screenshots at tumatawag ng tools ay sumasagot din sa mga decision question ng WebBrain. Binibigyan nito ng score ang bawat opsyon sa pamamagitan ng isang yes/no verification pass na may maliit na probe sa itaas, lahat sa loob ng browser.

Hinihiwalay ng Liquid ang mga trabahong ito. Ang LFM3-VL-2B ang vision-language chat model, at ang mga desisyon ay galing sa hiwalay na checkpoint, [d1-2B](https://huggingface.co/LiquidAI/d1-2B), na itinayo sa iisang LFM3-VL-2B backbone. Ibinabalik nito ang calibrated probabilities para sa bawat opsyon sa isang pass, nang hindi nagsusulat ng text. Sa kasalukuyan, walang iisang Liquid model na gumagawa ng pareho.

Pinatakbong din namin ang d1-2B, sa pamamagitan ng decision endpoint ng llama.cpp (`/v1/systemone`, ang suporta ay nasa pull request pa lamang [#31275](https://github.com/ggml-org/llama.cpp/pull/31275)), sa apat na suite na kayang i-score ng BenchKit sa decision mode. Parehong tasks sa itaas:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Suite</th><th class="num">d1-2B (decision)</th><th class="num">LFM3-VL-2B (chat)</th><th class="num">Compass v5 (chat)</th><th class="num">Error sa calibration</th><th class="num">Median na latency</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num win w-d1">80.7</td><td class="num">75.3</td><td class="num">73.7</td><td class="num">0.045</td><td class="num">119 ms</td></tr>
<tr><td>V* Bench</td><td class="num win w-d1">82.7</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td class="num">0.073</td><td class="num">1,930 ms</td></tr>
<tr><td>MMLU-Pro</td><td class="num">32.0</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td class="num">0.048</td><td class="num">130 ms</td></tr>
<tr><td>BANKING77</td><td class="num win w-d1">86.6</td><td class="num">38.0</td><td class="num">31.6</td><td class="num">0.058</td><td class="num">186 ms</td></tr>
</tbody>
</table>
</div>

Ini-highlight ang pinakamahusay na score sa bawat row. Sa V* Bench, ang d1-2B at LFM3-VL-2B ay nasa loob ng 95% interval ng isa't isa, kaya parehong minarkahan.

Ang pagpili sa mga nakalistang opsyon ang layunin ng d1, at kitang-kita ito. Sa BANKING77, kailangang sumulat ng eksaktong isa sa 77 intent name ang mga chat model, samantalang kailangan lang ng d1 na pumili ng isa. Maayos ang calibration ng kanyang probabilities, at ang isang desisyon ay tumatagal ng 120 hanggang 190 millisecond sa A4000, humigit-kumulang 1.9 segundo sa malalaking image ng V*. Talo ito sa chat LFM3 sa MMLU-Pro, kung saan nakakatulong ang pagsulat ng reasoning.

Hindi kayang ilagay ng BenchKit ang Compass sa decision mode, dahil ang llama.cpp ay nagse-serve lamang ng native decision architectures sa endpoint na iyon. Ang mga numero ng desisyon ng Compass ay galing sa aming sariling d1 test sa itaas.

## Ang aming natutunan

Malinaw na mas matibay na base ang LFM3-VL-2B kaysa sa MiniCPM-V-4.7-1B sa pangkalahatang vision at text, para sa humigit-kumulang isang quarter na mas maraming parameters at mga 60% ng decode speed. Ang bentahe ng Compass ay isinama na nito ang mga desisyon sa iisang model, na hindi ginagawa ng lineup ng Liquid.

Kaya ang susunod na hakbang ay pagsamahin ang dalawang ideya: **isang VLD na batay sa LFM3**, ang LFM3-VL-2B na fine-tuned gamit ang recipe ng Compass (ang aming screenshot data, ang Compass text release at ang d1 decision data). Susuriin namin ito, at kung manatiling matibay sa aming mga sariling decision, grounding at routing tests at sapat na bilis sa browser, inaasahan naming gawin itong default na on-device model ng WebBrain kapag natapos ang fine-tuning. Naglalabas na ang Liquid ng isang ONNX build ng LFM3-VL-2B, na nakakatulong sa WebGPU path.

Samantala, gumagana na ang LFM3-VL-2B sa WebBrain bilang isang local model sa pamamagitan ng llama.cpp.

## Apandiye: mga chart

<figure class="bench-fig" id="chart-difference">
<h3>A. Pagkakaiba bawat suite</h3>
<figcaption>Ang LFM3-VL-2B minus Compass v5 sa puntos, kasama ang 95% interval ng per-task difference. Ang kanan ng zero ay pabor sa LFM3. Panalo ang isang suite lamang kapag nanatili ang interval nito sa isang gilid ng zero.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="tie"></i>Masyadong malapit upang matukoy</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 392" role="img" aria-label="Ang LFM3-VL-2B minus Compass v5 bawat suite, na may 95% intervals" xmlns="http://www.w3.org/2000/svg"><title>Ang LFM3-VL-2B minus Compass v5 bawat suite, na may 95% intervals</title>
<line class="grid" x1="118.0" x2="118.0" y1="18" y2="340"/>
<text class="tick" x="118.0" y="358" text-anchor="middle">−10</text>
<line class="zero" x1="215.8" x2="215.8" y1="18" y2="340"/>
<text class="tick" x="215.8" y="358" text-anchor="middle">0</text>
<line class="grid" x1="313.6" x2="313.6" y1="18" y2="340"/>
<text class="tick" x="313.6" y="358" text-anchor="middle">+10</text>
<line class="grid" x1="411.5" x2="411.5" y1="18" y2="340"/>
<text class="tick" x="411.5" y="358" text-anchor="middle">+20</text>
<line class="grid" x1="509.3" x2="509.3" y1="18" y2="340"/>
<text class="tick" x="509.3" y="358" text-anchor="middle">+30</text>
<line class="grid" x1="607.1" x2="607.1" y1="18" y2="340"/>
<text class="tick" x="607.1" y="358" text-anchor="middle">+40</text>
<text class="tick" x="207.8" y="380" text-anchor="end">← Mas magaling ang Compass</text>
<text class="tick" x="223.8" y="380">Mas magaling ang LFM3 →</text>
<text class="grp" x="0" y="36">Vision</text>
<text class="lab" x="0" y="67.0">MMVP</text>
<line class="ci s-tie" x1="178.6" x2="286.2" y1="63.0" y2="63.0"/>
<circle class="f-tie" cx="232.4" cy="63.0" r="5.5"/>
<text class="val" x="294.2" y="67.0">+1.7</text>
<text class="lab" x="0" y="97.0">V* Bench</text>
<line class="ci s-lfm3" x1="274.5" x2="434.0" y1="93.0" y2="93.0"/>
<circle class="f-lfm3" cx="353.7" cy="93.0" r="5.5"/>
<text class="val strong" x="442.0" y="97.0">+14.1</text>
<text class="lab" x="0" y="127.0">OCRBench</text>
<line class="ci s-lfm3" x1="275.5" x2="330.3" y1="123.0" y2="123.0"/>
<circle class="f-lfm3" cx="302.9" cy="123.0" r="5.5"/>
<text class="val strong" x="338.3" y="127.0">+8.9</text>
<text class="lab" x="0" y="157.0">ChartQA</text>
<line class="ci s-lfm3" x1="347.9" x2="404.6" y1="153.0" y2="153.0"/>
<circle class="f-lfm3" cx="376.2" cy="153.0" r="5.5"/>
<text class="val strong" x="412.6" y="157.0">+16.4</text>
<text class="grp" x="0" y="178">Text</text>
<text class="lab" x="0" y="209.0">Sanity</text>
<line class="ci s-tie" x1="132.7" x2="612.0" y1="205.0" y2="205.0"/>
<circle class="f-tie" cx="372.3" cy="205.0" r="5.5"/>
<text class="val" x="620.0" y="209.0">+16.0</text>
<text class="lab" x="0" y="239.0">IFEval</text>
<line class="ci s-lfm3" x1="312.7" x2="404.6" y1="235.0" y2="235.0"/>
<circle class="f-lfm3" cx="358.6" cy="235.0" r="5.5"/>
<text class="val strong" x="412.6" y="239.0">+14.6</text>
<text class="lab" x="0" y="269.0">GSM8K</text>
<line class="ci s-tie" x1="143.4" x2="241.3" y1="265.0" y2="265.0"/>
<circle class="f-tie" cx="192.3" cy="265.0" r="5.5"/>
<text class="val" x="249.3" y="269.0">−2.4</text>
<text class="lab" x="0" y="299.0">MMLU-Pro</text>
<line class="ci s-lfm3" x1="383.1" x2="511.2" y1="295.0" y2="295.0"/>
<circle class="f-lfm3" cx="447.6" cy="295.0" r="5.5"/>
<text class="val strong" x="519.2" y="299.0">+23.7</text>
<text class="lab" x="0" y="329.0">BANKING77</text>
<line class="ci s-lfm3" x1="248.1" x2="308.7" y1="325.0" y2="325.0"/>
<circle class="f-lfm3" cx="278.4" cy="325.0" r="5.5"/>
<text class="val strong" x="316.7" y="329.0">+6.4</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-scores">
<h3>B. Score bawat suite</h3>
<figcaption>Ang accuracy mula sa 100 para sa parehong model, na may 95% Wilson intervals. Ang mga numero sa kanan ay ang dalawang score.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 328" role="img" aria-label="Score bawat suite para sa parehong model, na may 95% Wilson intervals" xmlns="http://www.w3.org/2000/svg"><title>Score bawat suite para sa parehong model, na may 95% Wilson intervals</title>
<line class="grid" x1="118.0" x2="118.0" y1="10" y2="298"/>
<text class="tick" x="118.0" y="316" text-anchor="middle">0</text>
<line class="grid" x1="240.5" x2="240.5" y1="10" y2="298"/>
<text class="tick" x="240.5" y="316" text-anchor="middle">25</text>
<line class="grid" x1="363.0" x2="363.0" y1="10" y2="298"/>
<text class="tick" x="363.0" y="316" text-anchor="middle">50</text>
<line class="grid" x1="485.5" x2="485.5" y1="10" y2="298"/>
<text class="tick" x="485.5" y="316" text-anchor="middle">75</text>
<line class="grid" x1="608.0" x2="608.0" y1="10" y2="298"/>
<text class="tick" x="608.0" y="316" text-anchor="middle">100</text>
<text class="lab" x="0" y="30.0">MMVP</text>
<line class="conn" x1="487.0" x2="479.1" y1="26.0" y2="26.0"/>
<line class="ci soft s-lfm3" x1="462.0" x2="509.5" y1="21.0" y2="21.0"/>
<circle class="f-lfm3" cx="487.0" cy="21.0" r="5"/>
<line class="ci soft s-compass" x1="453.2" x2="501.7" y1="31.0" y2="31.0"/>
<circle class="f-compass" cx="479.1" cy="31.0" r="5"/>
<text class="val f-lfm3" x="622" y="30.0">75.3</text>
<text class="val f-compass" x="668" y="30.0">73.7</text>
<text class="lab" x="0" y="62.0">V* Bench</text>
<line class="conn" x1="508.0" x2="438.5" y1="58.0" y2="58.0"/>
<line class="ci soft s-lfm3" x1="477.2" x2="533.0" y1="53.0" y2="53.0"/>
<circle class="f-lfm3" cx="508.0" cy="53.0" r="5"/>
<line class="ci soft s-compass" x1="404.6" x2="469.8" y1="63.0" y2="63.0"/>
<circle class="f-compass" cx="438.5" cy="63.0" r="5"/>
<text class="val f-lfm3" x="622" y="62.0">79.6</text>
<text class="val f-compass" x="668" y="62.0">65.4</text>
<text class="lab" x="0" y="94.0">OCRBench</text>
<line class="conn" x1="517.3" x2="473.7" y1="90.0" y2="90.0"/>
<line class="ci soft s-lfm3" x1="505.1" x2="528.6" y1="85.0" y2="85.0"/>
<circle class="f-lfm3" cx="517.3" cy="85.0" r="5"/>
<line class="ci soft s-compass" x1="460.0" x2="487.0" y1="95.0" y2="95.0"/>
<circle class="f-compass" cx="473.7" cy="95.0" r="5"/>
<text class="val f-lfm3" x="622" y="94.0">81.5</text>
<text class="val f-compass" x="668" y="94.0">72.6</text>
<text class="lab" x="0" y="126.0">ChartQA</text>
<line class="conn" x1="519.8" x2="439.4" y1="122.0" y2="122.0"/>
<line class="ci soft s-lfm3" x1="507.6" x2="531.1" y1="117.0" y2="117.0"/>
<circle class="f-lfm3" cx="519.8" cy="117.0" r="5"/>
<line class="ci soft s-compass" x1="424.7" x2="453.7" y1="127.0" y2="127.0"/>
<circle class="f-compass" cx="439.4" cy="127.0" r="5"/>
<text class="val f-lfm3" x="622" y="126.0">82.0</text>
<text class="val f-compass" x="668" y="126.0">65.6</text>
<text class="lab" x="0" y="158.0">Sanity</text>
<line class="conn" x1="431.6" x2="353.2" y1="154.0" y2="154.0"/>
<line class="ci soft s-lfm3" x1="336.1" x2="509.0" y1="149.0" y2="149.0"/>
<circle class="f-lfm3" cx="431.6" cy="149.0" r="5"/>
<line class="ci soft s-compass" x1="265.0" x2="443.9" y1="159.0" y2="159.0"/>
<circle class="f-compass" cx="353.2" cy="159.0" r="5"/>
<text class="val f-lfm3" x="622" y="158.0">64.0</text>
<text class="val f-compass" x="668" y="158.0">48.0</text>
<text class="lab" x="0" y="190.0">IFEval</text>
<line class="conn" x1="458.5" x2="387.0" y1="186.0" y2="186.0"/>
<line class="ci soft s-lfm3" x1="438.9" x2="476.7" y1="181.0" y2="181.0"/>
<circle class="f-lfm3" cx="458.5" cy="181.0" r="5"/>
<line class="ci soft s-compass" x1="366.4" x2="407.1" y1="191.0" y2="191.0"/>
<circle class="f-compass" cx="387.0" cy="191.0" r="5"/>
<text class="val f-lfm3" x="622" y="190.0">69.5</text>
<text class="val f-compass" x="668" y="190.0">54.9</text>
<text class="lab" x="0" y="222.0">GSM8K</text>
<line class="conn" x1="452.2" x2="463.9" y1="218.0" y2="218.0"/>
<line class="ci soft s-lfm3" x1="431.6" x2="471.3" y1="213.0" y2="213.0"/>
<circle class="f-lfm3" cx="452.2" cy="213.0" r="5"/>
<line class="ci soft s-compass" x1="443.9" x2="482.6" y1="223.0" y2="223.0"/>
<circle class="f-compass" cx="463.9" cy="223.0" r="5"/>
<text class="val f-lfm3" x="622" y="222.0">68.2</text>
<text class="val f-compass" x="668" y="222.0">70.6</text>
<text class="lab" x="0" y="254.0">MMLU-Pro</text>
<line class="conn" x1="346.8" x2="230.7" y1="250.0" y2="250.0"/>
<line class="ci soft s-lfm3" x1="319.4" x2="374.3" y1="245.0" y2="245.0"/>
<circle class="f-lfm3" cx="346.8" cy="245.0" r="5"/>
<line class="ci soft s-compass" x1="209.1" x2="255.7" y1="255.0" y2="255.0"/>
<circle class="f-compass" cx="230.7" cy="255.0" r="5"/>
<text class="val f-lfm3" x="622" y="254.0">46.7</text>
<text class="val f-compass" x="668" y="254.0">23.0</text>
<text class="lab" x="0" y="286.0">BANKING77</text>
<line class="conn" x1="304.2" x2="272.8" y1="282.0" y2="282.0"/>
<line class="ci soft s-lfm3" x1="289.5" x2="318.9" y1="277.0" y2="277.0"/>
<circle class="f-lfm3" cx="304.2" cy="277.0" r="5"/>
<line class="ci soft s-compass" x1="259.1" x2="287.0" y1="287.0" y2="287.0"/>
<circle class="f-compass" cx="272.8" cy="287.0" r="5"/>
<text class="val f-lfm3" x="622" y="286.0">38.0</text>
<text class="val f-compass" x="668" y="286.0">31.6</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-categories">
<h3>C. Sa loob ng mga vision suite</h3>
<figcaption>Ang mga category na iniuulat ng OCRBench, ChartQA at V* Bench, mula sa 100. Sa loob ng bawat suite, una ang mga row kung saan pinakamalaki ang pagkaatras ng Compass.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 566" role="img" aria-label="Mga score bawat category sa loob ng OCRBench, ChartQA at V* Bench para sa parehong model" xmlns="http://www.w3.org/2000/svg"><title>Mga score bawat category sa loob ng OCRBench, ChartQA at V* Bench para sa parehong model</title>
<line class="grid" x1="206.0" x2="206.0" y1="6" y2="540"/>
<text class="tick" x="206.0" y="558" text-anchor="middle">0</text>
<line class="grid" x1="323.0" x2="323.0" y1="6" y2="540"/>
<text class="tick" x="323.0" y="558" text-anchor="middle">25</text>
<line class="grid" x1="440.0" x2="440.0" y1="6" y2="540"/>
<text class="tick" x="440.0" y="558" text-anchor="middle">50</text>
<line class="grid" x1="557.0" x2="557.0" y1="6" y2="540"/>
<text class="tick" x="557.0" y="558" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="540"/>
<text class="tick" x="674.0" y="558" text-anchor="middle">100</text>
<text class="grp" x="0" y="20">OCRBench</text>
<text class="lab" x="0" y="44.5">Matematikang nakasulat ng kamay</text>
<rect class="f-lfm3" x="206.0" y="30.0" width="327.6" height="9" rx="3"/>
<text class="val" x="538.6" y="38.0">70.0</text>
<rect class="f-compass" x="206.0" y="42.0" width="215.3" height="9" rx="3"/>
<text class="val" x="426.3" y="50.0">46.0</text>
<text class="lab" x="0" y="77.5">Mga tanong tungkol sa dokumento</text>
<rect class="f-lfm3" x="206.0" y="63.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="71.0">80.0</text>
<rect class="f-compass" x="206.0" y="75.0" width="306.5" height="9" rx="3"/>
<text class="val" x="517.5" y="83.0">65.5</text>
<text class="lab" x="0" y="110.5">Pagkuha ng pangunahing impormasyon</text>
<rect class="f-lfm3" x="206.0" y="96.0" width="369.7" height="9" rx="3"/>
<text class="val" x="580.7" y="104.0">79.0</text>
<rect class="f-compass" x="206.0" y="108.0" width="301.9" height="9" rx="3"/>
<text class="val" x="512.9" y="116.0">64.5</text>
<text class="lab" x="0" y="143.5">Hindi semantikong text</text>
<rect class="f-lfm3" x="206.0" y="129.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="137.0">88.0</text>
<rect class="f-compass" x="206.0" y="141.0" width="365.0" height="9" rx="3"/>
<text class="val" x="576.0" y="149.0">78.0</text>
<text class="lab" x="0" y="176.5">Panulat</text>
<rect class="f-lfm3" x="206.0" y="162.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="170.0">80.0</text>
<rect class="f-compass" x="206.0" y="174.0" width="337.0" height="9" rx="3"/>
<text class="val" x="548.0" y="182.0">72.0</text>
<text class="lab" x="0" y="209.5">Karaniwang text</text>
<rect class="f-lfm3" x="206.0" y="195.0" width="449.3" height="9" rx="3"/>
<text class="val" x="660.3" y="203.0">96.0</text>
<rect class="f-compass" x="206.0" y="207.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="215.0">90.0</text>
<text class="lab" x="0" y="242.5">Iregular na text</text>
<rect class="f-lfm3" x="206.0" y="228.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="236.0">90.0</text>
<rect class="f-compass" x="206.0" y="240.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="248.0">90.0</text>
<text class="lab" x="0" y="275.5">Mga tanong tungkol sa scene text</text>
<rect class="f-lfm3" x="206.0" y="261.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="269.0">82.5</text>
<rect class="f-compass" x="206.0" y="273.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="281.0">82.5</text>
<text class="lab" x="0" y="308.5">Mga string ng numero</text>
<rect class="f-lfm3" x="206.0" y="294.0" width="402.5" height="9" rx="3"/>
<text class="val" x="613.5" y="302.0">86.0</text>
<rect class="f-compass" x="206.0" y="306.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="314.0">88.0</text>
<text class="lab" x="0" y="341.5">Artistikong text</text>
<rect class="f-lfm3" x="206.0" y="327.0" width="393.1" height="9" rx="3"/>
<text class="val" x="604.1" y="335.0">84.0</text>
<rect class="f-compass" x="206.0" y="339.0" width="430.6" height="9" rx="3"/>
<text class="val" x="641.6" y="347.0">92.0</text>
<text class="grp" x="0" y="374">ChartQA</text>
<text class="lab" x="0" y="398.5">Mga tanong na ginawa ng makina</text>
<rect class="f-lfm3" x="206.0" y="384.0" width="440.9" height="9" rx="3"/>
<text class="val" x="651.9" y="392.0">94.2</text>
<rect class="f-compass" x="206.0" y="396.0" width="348.2" height="9" rx="3"/>
<text class="val" x="559.2" y="404.0">74.4</text>
<text class="lab" x="0" y="431.5">Mga tanong na sinulat ng tao</text>
<rect class="f-lfm3" x="206.0" y="417.0" width="326.7" height="9" rx="3"/>
<text class="val" x="537.7" y="425.0">69.8</text>
<rect class="f-compass" x="206.0" y="429.0" width="265.8" height="9" rx="3"/>
<text class="val" x="476.8" y="437.0">56.8</text>
<text class="grp" x="0" y="464">V* Bench</text>
<text class="lab" x="0" y="488.5">Mga attribute ng object</text>
<rect class="f-lfm3" x="206.0" y="474.0" width="386.6" height="9" rx="3"/>
<text class="val" x="597.6" y="482.0">82.6</text>
<rect class="f-compass" x="206.0" y="486.0" width="313.6" height="9" rx="3"/>
<text class="val" x="524.6" y="494.0">67.0</text>
<text class="lab" x="0" y="521.5">Relatibong posisyon</text>
<rect class="f-lfm3" x="206.0" y="507.0" width="351.0" height="9" rx="3"/>
<text class="val" x="562.0" y="515.0">75.0</text>
<rect class="f-compass" x="206.0" y="519.0" width="295.8" height="9" rx="3"/>
<text class="val" x="506.8" y="527.0">63.2</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-decisions">
<h3>D. d1-2B sa decision mode</h3>
<figcaption>Ang decision model ng Liquid kasama ang parehong chat model sa mga iisang task, mula sa 100.</figcaption>
<div class="bench-legend"><span><i class="d1"></i>d1-2B (decision mode)</span><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 240" role="img" aria-label="d1-2B sa decision mode kasama ang LFM3-VL-2B at Compass v5 sa chat mode" xmlns="http://www.w3.org/2000/svg"><title>d1-2B sa decision mode kasama ang LFM3-VL-2B at Compass v5 sa chat mode</title>
<line class="grid" x1="118.0" x2="118.0" y1="6" y2="214"/>
<text class="tick" x="118.0" y="232" text-anchor="middle">0</text>
<line class="grid" x1="257.0" x2="257.0" y1="6" y2="214"/>
<text class="tick" x="257.0" y="232" text-anchor="middle">25</text>
<line class="grid" x1="396.0" x2="396.0" y1="6" y2="214"/>
<text class="tick" x="396.0" y="232" text-anchor="middle">50</text>
<line class="grid" x1="535.0" x2="535.0" y1="6" y2="214"/>
<text class="tick" x="535.0" y="232" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="214"/>
<text class="tick" x="674.0" y="232" text-anchor="middle">100</text>
<text class="lab" x="0" y="28.0">MMVP</text>
<rect class="f-d1" x="118.0" y="6.0" width="448.7" height="10" rx="3"/>
<text class="val" x="571.7" y="15.0">80.7</text>
<rect class="f-lfm3" x="118.0" y="19.0" width="418.7" height="10" rx="3"/>
<text class="val" x="541.7" y="28.0">75.3</text>
<rect class="f-compass" x="118.0" y="32.0" width="409.8" height="10" rx="3"/>
<text class="val" x="532.8" y="41.0">73.7</text>
<text class="lab" x="0" y="80.0">V* Bench</text>
<rect class="f-d1" x="118.0" y="58.0" width="459.8" height="10" rx="3"/>
<text class="val" x="582.8" y="67.0">82.7</text>
<rect class="f-lfm3" x="118.0" y="71.0" width="442.6" height="10" rx="3"/>
<text class="val" x="565.6" y="80.0">79.6</text>
<rect class="f-compass" x="118.0" y="84.0" width="363.6" height="10" rx="3"/>
<text class="val" x="486.6" y="93.0">65.4</text>
<text class="lab" x="0" y="132.0">MMLU-Pro</text>
<rect class="f-d1" x="118.0" y="110.0" width="177.9" height="10" rx="3"/>
<text class="val" x="300.9" y="119.0">32.0</text>
<rect class="f-lfm3" x="118.0" y="123.0" width="259.7" height="10" rx="3"/>
<text class="val" x="382.7" y="132.0">46.7</text>
<rect class="f-compass" x="118.0" y="136.0" width="127.9" height="10" rx="3"/>
<text class="val" x="250.9" y="145.0">23.0</text>
<text class="lab" x="0" y="184.0">BANKING77</text>
<rect class="f-d1" x="118.0" y="162.0" width="481.5" height="10" rx="3"/>
<text class="val" x="604.5" y="171.0">86.6</text>
<rect class="f-lfm3" x="118.0" y="175.0" width="211.3" height="10" rx="3"/>
<text class="val" x="334.3" y="184.0">38.0</text>
<rect class="f-compass" x="118.0" y="188.0" width="175.7" height="10" rx="3"/>
<text class="val" x="298.7" y="197.0">31.6</text>
</svg>
</div>
</figure>

Mga tag: #WebBrain #LFM3 #LiquidAI #CompassVLD #MiniCPM #BenchKit #VisionLanguage #DecisionModels #llamacpp #RunPod
