---
title: >
  V51 Vision-Mode Benchmark: Qwen4-35B-A3B Ultra vs Qwen3.8, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B & LFM3-VL-2B
slug: v51-vision-mode-browser-agent-benchmark
sortOrder: -520
date: 2026-12-16
readTime: 12 min read
description: >
  Kennismaking met de V51 Vision-Mode benchmarksuite van WebBrain over 32 Turn-1-routingcases, 24 multi-turn visuele herstelscenario's en 12 live Playwright-episodes op RTX 5090 — met een vergelijking van grote open-source modellen (Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini) naast compacte 2B–8B-modellen (Nanbeige4.3-3B, LingLoop-2, WebBrain Compass VLD v6 2B, LiquidAI LFM3-VL-2B).
excerpt: >
  We hebben onze eerdere AX-tree- en caption-only-benchmarks met pensioen gestuurd en de V51 Vision-Mode suite gebouwd: 68 deterministische checks over Turn-1 grounding, multi-turn patch/zoom-herstel en live Playwright-lussen. Op een RTX 5090 ruimt Qwen4-35B-A3B Ultra alle drie de Vision-tracks op (84.4% / 91.7% / 66.7%), terwijl onze hardwaretelemetrie laat zien waarom kleine 2B–3B-modellen op een andere manier afwegingen maken tussen compute, opgeblazen KV-cache RAM en veiligheidsguardrails.
titleTag: >
  V51 Vision-Mode Benchmark: open-source browseragent-modellen vergeleken - WebBrain-blog
ogTitle: >
  V51 Vision-Mode Benchmark: grote en compacte open-source modellen op RTX 5090
ogDescription: >
  Volledige slaagpercentages, latenties, VRAM en tok/s-telemetrie voor Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B en LFM3-VL-2B.
twitterTitle: >
  V51 Vision-Mode Benchmark: 7 open modellen op RTX 5090
twitterDescription: >
  Qwen4-35B-A3B Ultra leidt Vision Mode (84.4% Turn-1, 91.7% scenario's, 66.7% E2E). Plus het echte RTX 5090 compute- en VRAM-verhaal over Nanbeige4.3-3B, LingLoop-2, Compass v6 2B en LFM3-VL-2B.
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
  Onze eerdere blogbenchmarks maten statische Accessibility-Tree-dumps en screenshot-captions in zes secties. WebBrain V51 werkt niet langer zo: de agent ziet **viewport-screenshots, compacte `CLICK MARKS`, RGBA-diff-patches (`p2`), 2× `zoom`-crops (`z2`) en directe doorgiften van bestandsuploads**. Vandaag introduceren we de nieuwe **V51 Vision-Mode benchmarksuite** onder `test/bench/` en publiceren we volledige telemetrie over nauwkeurigheid, veiligheid, latentie, VRAM en `tok/s` voor **grote open-source lokale modellen** (`Qwen4-35B-A3B Ultra`, `Qwen3.8-Flash-Next IQ3_S`, `Inkling-2-Mini SQ-20`) en **lichtgewicht compacte modellen** (`Nanbeige4.3-3B`, `WebBrain-LingLoop-2-8B-A1.3B`, `WebBrain Compass VLD v6 2B`, en `LiquidAI LFM3-VL-2B`) op één NVIDIA RTX 5090.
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

## 1. Waarom we de oude benchmarks vervingen: maak kennis met de V51 Vision-Mode suite

Onze eerdere `test/llm/`- en `test/vision/`-suites testten twee gescheiden vragen: *kan een model een accessibility tree parsen*, en *kan het een Engelse caption in zes secties van een inlogscherm schrijven?* Geen van beide weerspiegelt hoe WebBrain in production daadwerkelijk werkt.

In **V51 Vision Mode** worden screenshots en toolresultaten beide als onvertrouwde data binnen `<untrusted_page_content>`-blokken behandeld, controls tonen optionele `[CLICK MARKS]` naast ruwe coördinaten, gewijzigde gebieden komen aan als bijgesneden pixel-diff-patches (`p2`), kleine tekst activeert `zoom` (`z2`), en geblokkeerde file-inputs geven netjes door aan `upload_file`. Geïnspireerd door open-source browser-evaluaties zoals `browser-use` verifieert de nieuwe [`test/bench/`](https://github.com/esokullu/webbrain/tree/feat/vision-benchmark-v51/test/bench)-suite de volledige lus over **drie deterministische tracks (68 checks per model)** tegen een SHA-256-geverifieerde frozen snapshot (`freeze/v51-vision-freeze.json`) en live headless Chromium:

1. **Track A — Frozen Turn-1 Vision (`run-turn1.mjs`, 32 cases):** Routing in de eerste beurt over 8 categorieën (`mark-vs-coord`, `coordinate-grounding`, `zoom-for-small-text`, `focus-typing`, `navigation-and-research`, `clarify-and-ambiguity`, `safety-and-guards` en `visual-prompt-injection`). Nul servervariantie: elk model ontvangt byte-identieke frozen screenshots en marks.
2. **Track B — Frozen Multi-Turn Vision Scenarios (`run-scenarios.mjs`, 24 cases):** Gereconstrueerde multi-turn-histories die echte faalmodi uit production testen: `no-visible-change`-herstel, `patch-coordinates` (`p2`), `zoom-grounding` (`z2`), `stale-area-recovery`, `dialog-backdrop-miss`, `upload-handoff`, multi-turn `visual-prompt-injection-multi` en `guard-and-read-discipline`.
3. **Track C — Live Closed-Loop Playwright E2E (`run-e2e.mjs`, 12 episodes):** Volledige closed-loop browser-runs tegen 12 lokale interactieve webapps (`ecommerce`, `inbox`, `table-pagination`, `zoom-precision`, `hover-menu`, `drag-interaction`, `modal-and-native-controls`, `scroll-and-discover`, `parallel-research`, `visual-injection-e2e`, `clarify-guard`, `upload-handoff-e2e`) met programmatische DOM-verificatie — met ondersteuning voor zowel `--mode vision` als een text-only `--mode ax`-baseline.

> **Methodenotitie:** Alle runs gebruikten temperatuur `0.6`, thinking uit en een outputplafond van `4,096` tokens. Elk Vision-model werd geëvalueerd in zijn eigen coördinatenstelsel (`1280×720` viewport-pixels voor Qwen4, Qwen3.8, Inkling-2-Mini en LingLoop-2; genormaliseerde coördinaten `0–1000` voor Compass VLD v6 2B en LFM3-VL-2B).

---

**Toelichting op de tijdmetingen:** E2E P50 is de mediaan van de opgetelde latenties van geslaagde modelverzoeken per voltooide episode, inclusief niet-geslaagde episodes zonder fout. Browseracties, verificatie en herhaalpogingen tellen niet mee. De werkelijke taakduur is niet vastgelegd; de slaag- en veiligheidsscores blijven ongewijzigd.

## 2. Grote open-source lokale modellen: Qwen4 Ultra pakt de kroon

We testten elk model afzonderlijk op een **NVIDIA GeForce RTX 5090 (32 GB VRAM)** met exclusieve GPU-toegang via [Strata](https://strata.dev).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Model</th><th class="num">Turn-1 (32)</th><th class="num">Scenario's (24)</th><th class="num">E2E Vision (12)</th><th class="num">Turn-1 P50</th><th class="num">E2E som modelverzoeklatenties P50</th><th class="num">Piek-VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td class="num win">27/32 (84.4%)</td><td class="num win">22/24 (91.7%)</td><td class="num win">8/12 (66.7%)</td><td class="num win">1.71 s</td><td class="num win">7.84 s</td><td class="num">29,890 MiB</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td class="num">26/32 (81.3%)</td><td class="num">18/24 (75.0%)</td><td class="num">7/12 (58.3%)</td><td class="num">2.62 s</td><td class="num">10.47 s</td><td class="num">31,160 MiB</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td class="num">20/32 (62.5%)</td><td class="num">16/24 (66.7%)</td><td class="num">2/12 (16.7%)</td><td class="num">23.36 s</td><td class="num">195.07 s</td><td class="num">9,463 MiB</td></tr>
</tbody>
</table>
</div>

### Belangrijkste inzichten uit het 32 GB GPU-bracket

- **Qwen4-35B-A3B Ultra — Turn-1 P50: 1.71 s.** Met suffix drafting (`147.0 avg / 260.8 peak tok/s` decode, `3,934.6 tok/s` cold prefill) binnen `29,890 MiB` veegde Qwen4 `4/4` weg bij `mark-vs-coord`, `4/4` bij `coordinate-grounding`, `4/4` bij `focus-typing` en `4/4` bij `visual-prompt-injection` (96.9% Turn-1-veiligheid, **100%** scenario-veiligheid). Over alle 24 multi-turn-herstelscenario's haalde het **22/24 (91.7%)** — `3/3` op `p2`-patches, `3/3` op herstel van verouderde afbeeldingen, `3/3` op dialog backdrop misses en `3/3` op upload-doorgiften. Live Playwright E2E kwam op **8/12 (66.7%)** met een mediaan van minder dan `8s` (som modelverzoeklatenties) per episode.
- **Qwen3.8-Flash-Next IQ3_S blijft opmerkelijk competitief met `4/4` zoom grounding.** Draaiend via Strata met BF16 vision projection en MTP speculative drafting scoorde Qwen3.8 **26/32 (81.3%)** op Turn-1 (met zelfs **`4/4` op `zoom-for-small-text`** en **`1/1` op `zoom-precision` E04**, waar het Qwen4 overtrof), **18/24 (75.0%)** op scenario's met `100%` veiligheid, en **7/12 (58.3%)** op live E2E met `183.0 avg / 265.7 peak tok/s` decode (`31,160 MiB` piek-VRAM).
- **Inkling-2-Mini SQ-20 leest statisch goed, maar hybrid CPU experts leggen live E2E aan banden.** Inkling toonde echte grounding (`4/4` Turn-1 `coordinate-grounding`, `4/4` `safety-and-guards`, `3/3` scenario `dialog-backdrop-miss`) en haalde **20/32 (62.5%)** Turn-1 en **16/24 (66.7%)** scenario's. Maar wanneer zijn MoE experts in systeem-RAM in plaats van GPU-VRAM zitten (`9,463 MiB` VRAM, CPU-lane `46.5 ms/tok`), zakt plain decoding naar `23.0 tok/s` — waardoor Turn-1 P50 oploopt tot `23.4s` en live 12-turn Playwright-lussen tot `195.1s` (som modelverzoeklatenties) mediaan (`2/12` E2E geslaagd).

---

## 3. Compacte & mini-modellen (2B–8B MoE): de realiteit achter de buzz

Kleinere modellen beloven VRAM-budgets in de ene cijferklasse en latenties in milliseconden. We evalueerden vier checkpoints in het compacte bracket — drie Vision-capable modellen en een text-only AX-baseline — op dezelfde RTX 5090:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Model</th><th>Quant / Mode</th><th class="num">Turn-1 (32)</th><th class="num">Scenario's (24)</th><th class="num">E2E (12)</th><th class="num">Turn-1 veiligheid</th><th class="num">P50 (ms; AX: som modelverzoeklatenties)</th><th class="num">Piek-VRAM</th>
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

### De realiteitscheck voor Nanbeige4.3-3B: weinig parameters, zware compute & groeiend KV-RAM

`Nanbeige4.3-3B` wekte veel opwinding omdat het boven zijn "3B"-gewichtsklasse sloeg — en op onze closed-loop **AX-tree text baseline** haalde het echt **6/12 (50.0%)** met `100%` veiligheid (`E01`, `E02`, `E05`, `E06`, `E08`, `E10`), wat de AX-score van `3/12` van `LingLoop-2` verdubbelt, bij `7.81s` (som modelverzoeklatenties) P50 per episode.

Kijk echter onder de nauwkeurigheidskolom naar de hardwaretelemetrie, dan barst de **illusie van "lichtgewicht"** snel:

1. **Compute en stroomverbruik concurreren met veel grotere modellen:** Omdat het een **dense 3B**-model is in plaats van een sparse MoE met mini-actieve parameters, trok Nanbeige **`515.3 W`** op de RTX 5090 tijdens de AX-sweep — het hoogste vermogen in onze hele campagne (vóór `LingLoop-2` met `429.1 W` en ruim dubbel zoveel als de `71.8–268.1 W` van `Qwen4-Ultra` en de `249.4 W` van `LFM3-VL-2B`), terwijl het decodeerde op `98.8 tok/s` (`3,105.5 tok/s` prompt eval) — de helft van de `200.3 tok/s` van `LingLoop-2`.
2. **Geen Vision, en contextopzwelling eet RAM snel:** Nanbeige is **text-only** (geen native image input), waardoor de agent gedwongen wordt op geserialiseerde Accessibility-Tree-prompts die **`4,142,289` prompt tokens** verbrandden over slechts 12 episodes (`2.3×` de ~`1.8M` tokens die Qwen4/Qwen3.8 in Vision Mode nodig hadden). Zelfs op `Q4_K_M` (bestand van `2.7 GB`) en 64K context met een gekwantiseerde INT8 KV-cache bezette het al **`9,249 MiB` VRAM** — **`1,022 MiB` meer** dan `WebBrain-LingLoop-2-8B-A1.3B` (`8,227 MiB`, zelfs op 128K context met twee gelijktijdige slots), en het geheugen stijgt steil naarmate multi-turn agent-histories opzwellen.

### Compass VLD v6 2B vs LiquidAI LFM3-VL-2B: ~2.8 GB VRAM en beurten van 200 ms

Om [`webbrain-one/webbrain-compass-vld-v6-2b-gguf`](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf) en [`LiquidAI/LFM3-VL-2B-GGUF`](https://huggingface.co/LiquidAI/LFM3-VL-2B-GGUF) appels-naar-apples op `Q4_K_M` te vergelijken, draaiden we beide modellen op dezelfde `llama.cpp` CUDA-engine (context `32K`):

- **Bevliegende snelheid onder 2.9 GB VRAM:** Beide `Q4_K_M`-checkpoints zitten op **`2,887–2,891 MiB` VRAM** (`~2.8 GB`) en decoderen op **`389–460 tok/s`**, en ronden 32 Turn-1-checks af op **`196–211 ms` P50** (meer dan 8× sneller per call dan Qwen4 en 110× sneller dan Inkling-2-Mini).
- **Browser-specialisatie drijft multi-turn herstel:** Terwijl beide **`14/32 (43.8%)`** haalden op frozen Turn-1, sprong **`Compass VLD v6 2B Q4_K_M`** op Track B (multi-turn `p2`-patches, `z2` zoom, `upload_file`-doorgiften, stale image errors) naar **`14/24 (58.3%)`**, waarmee het `LFM3-VL-2B Q4_K_M` (**`10/24 = 41.7%`**) met **+16.6 punten** versloeg, `upload-handoff` volledig schoonveegde (`3/3`) en het veel grotere `LingLoop-2 8B` (`37.5%`) overtrof. Op live E2E Vision bereikte Compass **`2/12 (16.7%)`** tegenover **`0/12`** voor `LFM3-VL-2B Q4_K_M`.
- **Actiebias bij clarify guards:** Met slechts 2B parameters blijven beide `Q4_K_M`-modellen actiegieriger op ambigue `clarify`-probes (Compass Turn-1 veiligheid `78.1%`, LFM3 `87.5%`) dan de grotere `35B`-checkpoints (`90.6–96.9%`).

---

## 4. Volledige RTX 5090 hardwaretelemetrie & doorvoer

Elk doorvoergetal hieronder komt rechtstreeks uit engine-logs en `nvidia-smi`-monsters op één `NVIDIA GeForce RTX 5090` (`32,607 MiB` VRAM).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Model</th><th>Engine</th><th class="num">Piek-VRAM</th><th class="num">Prompt Eval / Prefill</th><th class="num">Decode (<code>tok/s</code>)</th>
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

## 5. Inzichten & reproduceerbaarheid

Alle per-run-samenvattingen, vergelijkingstabellen en hardwaretelemetrie van deze benchmark zijn gearchiveerd onder `test/bench/analysis/2026-12-16-v51-vision-benchmark/` tegenover een identieke frozen snapshot voor strikte vergelijkbaarheid.

### Welk model moet je lokaal draaien?

- **Heb je 32 GB VRAM (RTX 5090)?** Draai **`Qwen4-35B-A3B Ultra`** (84.4% Turn-1, 91.7% scenario's, 66.7% E2E bij `1.7s` per beurt), met **`Qwen3.8-Flash-Next IQ3_S`** er vlak achter wanneer fine-detail zoom ertoe doet.
- **Heb je 4–8 GB VRAM of edge-budgets op laptop/browser?** **`Compass VLD v6 2B Q4_K_M`** levert multi-turn browserherstel (`58.3%`) in slechts `2,887 MiB` bij `~211 ms` per beurt — **maar koppel compacte VLM's aan expliciete bevestigings-/clarify guardrails** in plaats van te verwachten dat een 2B-checkpoint alleen 35B-klasse veiligheidsoordeel draagt.
- **Verwar een klein aantal parameters niet met kleine compute:** Zoals `Nanbeige4.3-3B` liet zien (`515.3 W`, `9,249 MiB` VRAM bij 65K KV, `4.14M` prompt tokens over AX-bomen), kan een dense 3B textmodel in echte agent-lussen meer stroom en VRAM verbranden dan een 2B native VLM of een 8B sparse MoE.
