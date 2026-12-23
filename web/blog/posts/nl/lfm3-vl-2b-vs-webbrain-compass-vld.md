---
title: >
  Liquid LFM3-VL-2B vs WebBrain Compass VLD: een benchmark op de lanceerdag
slug: lfm3-vl-2b-vs-webbrain-compass-vld
sortOrder: -420
date: 2026-10-28
readTime: 8 min read
description: >
  We hebben Liquids nieuwe LFM3-VL-2B in de nacht dat LFM3 lanceerde tegen WebBrain Compass VLD Tiny v5 gezet, onze fine-tune van MiniCPM-V-4.7-1B, op 4,857 BenchKit-taken per model. LFM3 wint zes van de negen suites.
excerpt: >
  LFM3-VL-2B verslaat Compass VLD Tiny v5 op zes van de negen algemene vision- en taalsuites, speelt drie gelijk en verliest er geen. Compass is nog steeds het enige van de twee dat ook een beslissingsmodel is. Volgende: een LFM3-gebaseerde VLD.
titleTag: >
  Liquid LFM3-VL-2B vs WebBrain Compass VLD: een benchmark op de lanceerdag - WebBrain-blog
ogTitle: >
  Liquid LFM3-VL-2B vs WebBrain Compass VLD: een benchmark op de lanceerdag
ogDescription: >
  Dezelfde taken, dezelfde llama.cpp-build, dezelfde gehuurde GPU. LFM3-VL-2B wint zes van de negen BenchKit-suites tegen onze op MiniCPM-V gebaseerde Compass. Compass houdt één voordeel: het is ook een beslissingsmodel.
twitterTitle: >
  LFM3-VL-2B vs WebBrain Compass VLD Tiny v5
twitterDescription: >
  4,857 BenchKit-taken per model op de lanceerdag. LFM3 wint op vision en tekst; Compass vouwt beslissingen nog steeds in hetzelfde model. Als volgende bouwen we een LFM3-gebaseerde VLD.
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
  **Liquid bracht LFM3 uit op 27 oktober, en diezelfde nacht zetten we LFM3-VL-2B tegen WebBrain Compass VLD Tiny v5, het kleine on-device model in WebBrain.** Dezelfde taken, dezelfde engine, dezelfde GPU: 4,857 BenchKit-taken per model op een gehuurde RTX A4000. Om eerlijk te zijn: Compass verliest. LFM3-VL-2B wint zes van de negen suites en Compass wint er geen. Compass is nog steeds het enige van de twee dat ook een beslissingsmodel is, en dat bepaalt wat we als volgende bouwen.
---

## Wat Compass werkelijk is

WebBrain Compass VLD Tiny v5 is geen model dat we vanaf nul hebben getraind. Het is onze fine-tune van [MiniCPM-V-4.7-1B van OpenBMB](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B), getraind in twee rondes op één RTX 5090, in totaal ongeveer 20 uur:

- **Ronde 1:** één pass over 344,139 voorbeelden: WebBrains eigen screenshotgegevens, MolmoPoint GUI-grounding, WebChain-trajecten en de Compass-taalrelease. LoRA (rank 64) op elke lineaire laag van het taalmodel, de vision-naar-taal-merger volledig getraind, de vision-toren bevroren.
- **Ronde 2:** 51,811 extra voorbeelden, met d1-beslissingsgegevens over paginatoestand, een groter aandeel tekst en een replay van de visuele gegevens.

Het resultaat is één checkpoint voor drie taken: vision-language (screenshots lezen, aan elementen wijzen), tekst en toolaanroepen, en beslissingen (is de taak voltooid, welke optie past bij de pagina). Dat is de VLD in de naam. De [modelkaart](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5) bevat het volledige recept.

## Eerst de omvang

De twee modellen zijn niet even groot en verdelen hun parameters over verschillende plekken. Deze aantallen komen rechtstreeks uit de gewichten van elk checkpoint:

| | Compass VLD Tiny v5 (MiniCPM-V-4.7-1B) | LFM3-VL-2B |
| --- | ---: | ---: |
| Totale parameters | 1.55B | 1.92B |
| Taalmodel, lagen | 498M | 1,467M |
| Taalmodel, embedding en uitvoerkop | 508M | 262M |
| Vision-encoder | 522M | 164M |
| Vision-naar-taal-projector | 26M | 25M |
| Ontwerp van het taalmodel | Qwen3.5-0.8B-achtig: 18 Gated DeltaNet- en 6 attentielagen | LFM3: 13 gated short convolutions, 5 sliding-window- en 6 globale attentielagen |

LFM3-VL-2B is in totaal ongeveer een kwart groter. Het stopt bijna drie keer zo veel parameters in zijn taalmodellagen, terwijl MiniCPM er ongeveer drie keer zo veel in zijn vision-encoder stopt. Houd dat hieronder in gedachten: de tekstrijke suites bevoordelen het grotere taalmodel, en het kleinere decodeert sneller.

## Hoe we het draaiden

- **Harness:** [BenchKit](https://github.com/DogukanUrker/BenchKit) v0.2.1, headless, temperatuur 0, 300 seconden per taak. Negen suites: vier vision (MMVP, V* Bench, OCRBench, ChartQA) en vijf tekst (de sanity-set van BenchKit, IFEval, GSM8K, MMLU-Pro, BANKING77). ChartQA, GSM8K, MMLU-Pro en BANKING77 draaiden op vaste slices, en BenchKit verdeelt vision-slices over categorieën.
- **Engine:** op de lanceerdag kon geen enkele release van vLLM of SGLang LFM3-VL serveren, en ondersteuning in llama.cpp was een open pull request, [#31252](https://github.com/ggml-org/llama.cpp/pull/31252). We hebben die branch op de pod gebouwd; hij werd later diezelfde dag in llama.cpp gemerged. Beide modellen draaiden op die ene build, met BF16-gewichten en F16 vision-encoders, 16 requests gelijktijdig. We hebben Compass vanuit zijn gemerged gewichten met de eigen converter van llama.cpp naar GGUF geconverteerd.
- **Instellingen:** thinking uit voor beide. Compass heeft geen thinking-modus en LFM3 zet die standaard aan, dus hebben we hem uitgezet om appels met appels te vergelijken. LFM3 hield de aanbevolen repeat penalty van 1.1 van Liquid aan; Compass gebruikt geen.
- **Hardware:** één RTX A4000 16 GB op de community cloud van RunPod. De hele sessie duurde 121 minuten, inclusief twee llama.cpp-builds, de conversie, de d1-2B-run hieronder en wat wachttijd aan het eind.
- **Een check van de port:** de scores van LFM3 met thinking uit vallen binnen ongeveer één punt van Liquids eigen modelkaart: V* 79.6 vs 80.6, OCRBench 81.5 vs 82.2, ChartQA 82.0 vs 81.4. De pre-release-ondersteuning in llama.cpp gedraagt zich.

Beide modellen beantwoordden identieke taken, dus vergelijken we ze taak voor taak. De tabel geeft het gepaarde verschil met zijn 95%-interval, en een suite telt als winst alleen wanneer dat interval aan één kant van nul blijft.

## Resultaten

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
<th>Suite</th><th class="num">Taken</th><th class="num">LFM3-VL-2B</th><th class="num">Compass v5</th><th>Verschil (95%-interval)</th><th>Oordeel</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num">300</td><td class="num">75.3</td><td class="num">73.7</td><td>+1.7 (−3.8 tot +7.2)</td><td><span class="pill tie">te dicht bij</span></td></tr>
<tr><td>V* Bench</td><td class="num">191</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td>+14.1 (+6.0 tot +22.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>OCRBench</td><td class="num">1,000</td><td class="num win w-lfm3">81.5</td><td class="num">72.6</td><td>+8.9 (+6.1 tot +11.7)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>ChartQA</td><td class="num">1,000</td><td class="num win w-lfm3">82.0</td><td class="num">65.6</td><td>+16.4 (+13.5 tot +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>Sanity</td><td class="num">25</td><td class="num">64.0</td><td class="num">48.0</td><td>+16.0 (−8.5 tot +40.5)</td><td><span class="pill tie">te dicht bij</span></td></tr>
<tr><td>IFEval</td><td class="num">541</td><td class="num win w-lfm3">69.5</td><td class="num">54.9</td><td>+14.6 (+9.9 tot +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>GSM8K</td><td class="num">500</td><td class="num">68.2</td><td class="num">70.6</td><td>−2.4 (−7.4 tot +2.6)</td><td><span class="pill tie">te dicht bij</span></td></tr>
<tr><td>MMLU-Pro</td><td class="num">300</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td>+23.7 (+17.1 tot +30.2)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>BANKING77</td><td class="num">1,000</td><td class="num win w-lfm3">38.0</td><td class="num">31.6</td><td>+6.4 (+3.3 tot +9.5)</td><td><span class="pill lfm3">LFM3</span></td></tr>
</tbody>
</table>
</div>

**LFM3-VL-2B wint zes van de negen suites, drie zijn te dicht bij elkaar om te oordelen, en Compass wint geen enkele.** De [anhang](#appendix-charts) bevat deze cijfers als grafieken.

**Het vision-verschil is reëel.** LFM3 leidt V* Bench, dat over kleine details in hoogresolutiebeelden gaat, met 14 punten; ChartQA met 16; OCRBench met 9. MMVP, beeldparen die in één detail verschillen, eindigt gelijk. Binnen OCRBench loopt Compass het verste achter op documentvragen (65.5 vs 80.0), extractie van sleutelinformatie (64.5 vs 79.0) en handgeschreven wiskunde (46.0 vs 70.0). Het ligt voor op artistieke tekst (92.0 vs 84.0). Op ChartQA is het gat het grootst bij de machine-gegenereerde vragen (74.4 vs 94.2) en nog steeds 13 punten bij de door mensen geschreven vragen (56.8 vs 69.8).

**Het tekstverschil volgt de groottes van de taalmodellen.** LFM3 leidt IFEval met 14.6 punten, MMLU-Pro met 23.7 en BANKING77 met 6.4. GSM8K is de uitzondering: een statistische gelijkstand, met Compass licht voorop op 70.6 tegen 68.2.

**Twee harness-effecten werken alle kanten op.** BenchKit telt beide als verkeerde antwoorden. LFM3 schrijft zelfs met thinking uit lange uitleg, ongeveer 1,080 tokens per MMLU-Pro-vraag, en 52 van zijn 300 antwoorden liepen tegen de limiet van 300 seconden aan. Compass, zonder repeat penalty, viel in herhalingslussen die BenchKit afbrak: 60 keer op IFEval en 24 keer op GSM8K. Compass antwoordt ook erg kort, gemiddeld 63 tokens per MMLU-Pro-vraag, wat deels verklaart waarom het er laag scoort en deels waarom het snel is.

**Per token is Compass het snellere model.** Op de A4000, één request tegelijk, decodeert het 157 tokens per seconde tegen 91 voor LFM3. Dat volgt uit het kleinere taalmodel, en op de machine van een gebruiker maakt het uit: Compass beantwoordt een beslissingsverzoek over paginatoestand in ongeveer 0.94 seconden in de browser op een RTX 5090.

We hebben de thinking-modus van LFM3 uit gelaten. Liquid rapporteert hogere scores met hem aan (ChartQA 92.7, V* 86.4), ten koste van veel meer gegenereerde tokens.

## Dit zijn algemene benchmarks, niet de taken van WebBrain

De suites van BenchKit testen algemene vision- en tekstvaardigheid. De eigen taken van WebBrain zijn smaller: beslissen of een pagina een voltooide taak toont, wijzen op het juiste element, het juiste browsertool kiezen. Compass is precies daarop afgestemd, en op onze eigen evaluaties scoort het 120 van de 126 op de d1-paginatoestandtest met nul onterechte voltooidingen, en plaatst 65.5% van zijn punten binnen 0.05 van het doel op onze visual-grounding-set. We hebben LFM3-VL-2B nog niet op die tests gedraaid, dus deze post beslist niet welk model beter is binnen WebBrain.

## Compass is ook een beslissingsmodel

Het grotere verschil zit in wat elk checkpoint doet. Compass is een VLD: hetzelfde model dat screenshots leest en tools aanroept, beantwoordt ook WebBrains beslissingsvragen. Het beoordeelt elke optie met een ja/nee-verificatiepass plus een kleine probe erbovenop, allemaal in de browser.

Liquid scheidt deze taken. LFM3-VL-2B is het vision-language-chatmodel, en beslissingen komen van een apart checkpoint, [d1-2B](https://huggingface.co/LiquidAI/d1-2B), gebouwd op dezelfde LFM3-VL-2B-backbone. Het geeft gekalibreerde kansen voor elke optie in één pass terug, zonder tekst te genereren. Vandaag bestaat er geen enkel Liquid-model dat beide doet.

We hebben d1-2B ook gedraaid, via het beslissingsendpoint van llama.cpp (`/v1/systemone`, ondersteuning nog in pull request [#31275](https://github.com/ggml-org/llama.cpp/pull/31275)), op de vier suites die BenchKit in decisionmodus kan scoren. Dezelfde taken als hierboven:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Suite</th><th class="num">d1-2B (beslissing)</th><th class="num">LFM3-VL-2B (chat)</th><th class="num">Compass v5 (chat)</th><th class="num">Kalibratiefout</th><th class="num">Median latentie</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num win w-d1">80.7</td><td class="num">75.3</td><td class="num">73.7</td><td class="num">0.045</td><td class="num">119 ms</td></tr>
<tr><td>V* Bench</td><td class="num win w-d1">82.7</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td class="num">0.073</td><td class="num">1,930 ms</td></tr>
<tr><td>MMLU-Pro</td><td class="num">32.0</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td class="num">0.048</td><td class="num">130 ms</td></tr>
<tr><td>BANKING77</td><td class="num win w-d1">86.6</td><td class="num">38.0</td><td class="num">31.6</td><td class="num">0.058</td><td class="num">186 ms</td></tr>
</tbody>
</table>
</div>

De beste score in elke rij is gemarkeerd. Op V* Bench vallen d1-2B en LFM3-VL-2B binnen elkaars 95%-interval, dus beide zijn gemarkeerd.

Kiezen tussen genoemde opties is waar d1 voor gebouwd is, en dat zie je. Op BANKING77 moeten de chatmodellen exact één van 77 intent-namen schrijven, terwijl d1 er alleen een hoeft te kiezen. Zijn kansen zijn goed gekalibreerd, en een beslissing kost 120 tot 190 milliseconden op de A4000, ongeveer 1.9 seconden op de grote beelden van V*. Het verliest van chat-LFM3 op MMLU-Pro, waar het uitschrijven van de redenering helpt.

BenchKit kan Compass niet in decisionmodus zetten, omdat llama.cpp via dat endpoint alleen native decision-architecturen bedient. De besliscijfers van Compass komen van onze eigen d1-test hierboven.

## Wat we eraan hebben

LFM3-VL-2B is op algemene vision en tekst een duidelijk sterkere basis dan MiniCPM-V-4.7-1B, voor ongeveer een kwart meer parameters en ruwweg 60% van de decode-snelheid. Het voordeel van Compass is dat het beslissingen al in hetzelfde model vouwt, wat de lineup van Liquid niet doet.

De volgende stap is dus om de twee ideeën te samenvoegen: **een LFM3-gebaseerde VLD**, LFM3-VL-2B fijngestemd met het Compass-recept (onze screenshotgegevens, de Compass-taalrelease en d1-beslissingsgegevens). We gaan er naar kijken, en als het standhoudt op onze eigen beslissings-, grounding- en routingtests en snel genoeg in de browser draait, verwachten we het zodra het gefinetuned is WebBrains standaard on-device model te maken. Liquid publiceert al een ONNX-build van LFM3-VL-2B, wat helpt bij het WebGPU-pad.

Ondertussen werkt LFM3-VL-2B al in WebBrain als lokaal model via llama.cpp.

## Anhang: grafieken

<figure class="bench-fig" id="chart-difference">
<h3>A. Verschil per suite</h3>
<figcaption>LFM3-VL-2B minus Compass v5 in punten, met het 95%-interval van het verschil per taak. Ten rechter van nul bevoordeelt LFM3. Een suite is pas een winst als haar interval aan één kant van nul blijft.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="tie"></i>Te dicht bij elkaar</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 392" role="img" aria-label="LFM3-VL-2B minus Compass v5 per suite, met 95%-intervallen" xmlns="http://www.w3.org/2000/svg"><title>LFM3-VL-2B minus Compass v5 per suite, met 95%-intervallen</title>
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
<text class="tick" x="207.8" y="380" text-anchor="end">← Compass beter</text>
<text class="tick" x="223.8" y="380">LFM3 beter →</text>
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
<text class="grp" x="0" y="178">Tekst</text>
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
<h3>B. Score per suite</h3>
<figcaption>Nauwkeurigheid op 100 voor beide modellen, met 95%-Wilson-intervallen. De getallen rechts zijn de twee scores.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 328" role="img" aria-label="Score per suite voor beide modellen, met 95%-Wilson-intervallen" xmlns="http://www.w3.org/2000/svg"><title>Score per suite voor beide modellen, met 95%-Wilson-intervallen</title>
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
<h3>C. Binnen de vision suites</h3>
<figcaption>De categorieën die OCRBench, ChartQA en V* Bench rapporteren, op 100. Binnen elke suite komen de rijen waarin Compass het verste achterloopt eerst.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 566" role="img" aria-label="Scores per categorie binnen OCRBench, ChartQA en V* Bench voor beide modellen" xmlns="http://www.w3.org/2000/svg"><title>Scores per categorie binnen OCRBench, ChartQA en V* Bench voor beide modellen</title>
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
<text class="lab" x="0" y="44.5">Handgeschreven wiskunde</text>
<rect class="f-lfm3" x="206.0" y="30.0" width="327.6" height="9" rx="3"/>
<text class="val" x="538.6" y="38.0">70.0</text>
<rect class="f-compass" x="206.0" y="42.0" width="215.3" height="9" rx="3"/>
<text class="val" x="426.3" y="50.0">46.0</text>
<text class="lab" x="0" y="77.5">Documentvragen</text>
<rect class="f-lfm3" x="206.0" y="63.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="71.0">80.0</text>
<rect class="f-compass" x="206.0" y="75.0" width="306.5" height="9" rx="3"/>
<text class="val" x="517.5" y="83.0">65.5</text>
<text class="lab" x="0" y="110.5">Extractie van sleutelinformatie</text>
<rect class="f-lfm3" x="206.0" y="96.0" width="369.7" height="9" rx="3"/>
<text class="val" x="580.7" y="104.0">79.0</text>
<rect class="f-compass" x="206.0" y="108.0" width="301.9" height="9" rx="3"/>
<text class="val" x="512.9" y="116.0">64.5</text>
<text class="lab" x="0" y="143.5">Niet-semantische tekst</text>
<rect class="f-lfm3" x="206.0" y="129.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="137.0">88.0</text>
<rect class="f-compass" x="206.0" y="141.0" width="365.0" height="9" rx="3"/>
<text class="val" x="576.0" y="149.0">78.0</text>
<text class="lab" x="0" y="176.5">Handschrift</text>
<rect class="f-lfm3" x="206.0" y="162.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="170.0">80.0</text>
<rect class="f-compass" x="206.0" y="174.0" width="337.0" height="9" rx="3"/>
<text class="val" x="548.0" y="182.0">72.0</text>
<text class="lab" x="0" y="209.5">Regelmatige tekst</text>
<rect class="f-lfm3" x="206.0" y="195.0" width="449.3" height="9" rx="3"/>
<text class="val" x="660.3" y="203.0">96.0</text>
<rect class="f-compass" x="206.0" y="207.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="215.0">90.0</text>
<text class="lab" x="0" y="242.5">Irreguliere tekst</text>
<rect class="f-lfm3" x="206.0" y="228.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="236.0">90.0</text>
<rect class="f-compass" x="206.0" y="240.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="248.0">90.0</text>
<text class="lab" x="0" y="275.5">Scènetekstvragen</text>
<rect class="f-lfm3" x="206.0" y="261.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="269.0">82.5</text>
<rect class="f-compass" x="206.0" y="273.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="281.0">82.5</text>
<text class="lab" x="0" y="308.5">Cijferreeksen</text>
<rect class="f-lfm3" x="206.0" y="294.0" width="402.5" height="9" rx="3"/>
<text class="val" x="613.5" y="302.0">86.0</text>
<rect class="f-compass" x="206.0" y="306.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="314.0">88.0</text>
<text class="lab" x="0" y="341.5">Artistieke tekst</text>
<rect class="f-lfm3" x="206.0" y="327.0" width="393.1" height="9" rx="3"/>
<text class="val" x="604.1" y="335.0">84.0</text>
<rect class="f-compass" x="206.0" y="339.0" width="430.6" height="9" rx="3"/>
<text class="val" x="641.6" y="347.0">92.0</text>
<text class="grp" x="0" y="374">ChartQA</text>
<text class="lab" x="0" y="398.5">Machine-gegenereerde vragen</text>
<rect class="f-lfm3" x="206.0" y="384.0" width="440.9" height="9" rx="3"/>
<text class="val" x="651.9" y="392.0">94.2</text>
<rect class="f-compass" x="206.0" y="396.0" width="348.2" height="9" rx="3"/>
<text class="val" x="559.2" y="404.0">74.4</text>
<text class="lab" x="0" y="431.5">Door mensen geschreven vragen</text>
<rect class="f-lfm3" x="206.0" y="417.0" width="326.7" height="9" rx="3"/>
<text class="val" x="537.7" y="425.0">69.8</text>
<rect class="f-compass" x="206.0" y="429.0" width="265.8" height="9" rx="3"/>
<text class="val" x="476.8" y="437.0">56.8</text>
<text class="grp" x="0" y="464">V* Bench</text>
<text class="lab" x="0" y="488.5">Objectattributen</text>
<rect class="f-lfm3" x="206.0" y="474.0" width="386.6" height="9" rx="3"/>
<text class="val" x="597.6" y="482.0">82.6</text>
<rect class="f-compass" x="206.0" y="486.0" width="313.6" height="9" rx="3"/>
<text class="val" x="524.6" y="494.0">67.0</text>
<text class="lab" x="0" y="521.5">Relatieve positie</text>
<rect class="f-lfm3" x="206.0" y="507.0" width="351.0" height="9" rx="3"/>
<text class="val" x="562.0" y="515.0">75.0</text>
<rect class="f-compass" x="206.0" y="519.0" width="295.8" height="9" rx="3"/>
<text class="val" x="506.8" y="527.0">63.2</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-decisions">
<h3>D. d1-2B in decisionmodus</h3>
<figcaption>Het beslissingsmodel van Liquid naast beide chatmodellen op dezelfde taken, op 100.</figcaption>
<div class="bench-legend"><span><i class="d1"></i>d1-2B (decisionmodus)</span><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 240" role="img" aria-label="d1-2B in decisionmodus naast LFM3-VL-2B en Compass v5 in chatmodus" xmlns="http://www.w3.org/2000/svg"><title>d1-2B in decisionmodus naast LFM3-VL-2B en Compass v5 in chatmodus</title>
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

Tags: #WebBrain #LFM3 #LiquidAI #CompassVLD #MiniCPM #BenchKit #VisionLanguage #DecisionModels #llamacpp #RunPod
