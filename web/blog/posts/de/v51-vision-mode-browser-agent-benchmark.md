---
title: >
  V51 Vision-Mode Benchmark: Qwen4-35B-A3B Ultra vs Qwen3.8, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B & LFM3-VL-2B
slug: v51-vision-mode-browser-agent-benchmark
sortOrder: -520
date: 2026-12-16
readTime: 12 min read
description: >
  Wir stellen WebBrains V51-Vision-Mode-Benchmark-Suite mit 32 Turn-1-Routing-Fällen, 24 Multi-Turn-Visuellen-Wiederherstellungsszenarien und 12 Live-Playwright-Episoden auf der RTX 5090 vor — ein Vergleich großer Open-Source-Modelle (Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini) neben kompakten 2B–8B-Modellen (Nanbeige4.3-3B, LingLoop-2, WebBrain Compass VLD v6 2B, LiquidAI LFM3-VL-2B).
excerpt: >
  Wir haben unsere bisherigen AX-Tree- und reinen Caption-Benchmarks außer Dienst gestellt und die V51-Vision-Mode-Suite aufgebaut: 68 deterministische Checks über Turn-1-Grounding, Multi-Turn-Patch-/Zoom-Wiederherstellung und Live-Playwright-Loops. Auf einer RTX 5090 räumt Qwen4-35B-A3B Ultra alle drei Vision-Tracks ab (84.4% / 91.7% / 66.7%), während unsere Hardware-Telemetrie zeigt, warum winzige 2B–3B-Modelle Rechenleistung, KV-Cache-RAM-Blähung und Safety-Guardrails unterschiedlich abwägen.
titleTag: >
  V51 Vision-Mode Benchmark: Open-Source-Browser-Agent-Modelle im Vergleich - WebBrain-Blog
ogTitle: >
  V51 Vision-Mode Benchmark: Große & kompakte Open-Source-Modelle auf RTX 5090
ogDescription: >
  Volle Bestehensraten, Latenzen, VRAM und tok/s-Telemetrie für Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B und LFM3-VL-2B.
twitterTitle: >
  V51 Vision-Mode Benchmark: 7 offene Modelle auf RTX 5090
twitterDescription: >
  Qwen4-35B-A3B Ultra führt den Vision Mode an (84.4% Turn-1, 91.7% Szenarien, 66.7% E2E). Plus die echte RTX 5090 Compute- & VRAM-Geschichte zu Nanbeige4.3-3B, LingLoop-2, Compass v6 2B und LFM3-VL-2B.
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
  Unsere früheren Blog-Benchmarks haben statische Accessibility-Tree-Dumps und 6-Abschnitt-Screenshot-Captions gemessen. So funktioniert WebBrain V51 nicht mehr: Der Agent sieht **Viewport-Screenshots, kompakte `CLICK MARKS`, RGBA-Diff-Patches (`p2`), 2× `zoom`-Crops (`z2`) und direkte Datei-Upload-Übergaben**. Heute stellen wir die neue **V51-Vision-Mode-Benchmark-Suite** unter `test/bench/` vor und veröffentlichen vollständige Accuracy-, Safety-, Latenz-, VRAM- und `tok/s`-Telemetrie über **große lokale Open-Source-Modelle** (`Qwen4-35B-A3B Ultra`, `Qwen3.8-Flash-Next IQ3_S`, `Inkling-2-Mini SQ-20`) und **leichtgewichtige kompakte Modelle** (`Nanbeige4.3-3B`, `WebBrain-LingLoop-2-8B-A1.3B`, `WebBrain Compass VLD v6 2B` und `LiquidAI LFM3-VL-2B`) auf einer einzelnen NVIDIA RTX 5090.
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

## 1. Warum wir die alten Benchmarks ersetzt haben: lernen Sie die V51-Vision-Mode-Suite kennen

Unsere bisherigen `test/llm/`- und `test/vision/`-Suiten haben zwei getrennte Fragen getestet: *kann ein Modell einen Accessibility-Tree parsen*, und *kann es eine 6-Abschnitt-englische Caption eines Login-Bildschirms schreiben?* Beides spiegelt nicht wider, wie WebBrain tatsächlich in Produktion arbeitet.

Im **V51 Vision Mode** werden Screenshots und Tool-Ergebnisse beide als nicht vertrauenswürdige Daten innerhalb von `<untrusted_page_content>`-Blöcken behandelt, Steuerelemente stellen optionale `[CLICK MARKS]` neben Rohkoordinaten bereit, geänderte Bereiche treffen als zugeschnittene Pixel-Diff-Patches (`p2`) ein, kleiner Text löst `zoom` (`z2`) aus, und blockierte Datei-Inputs werden sauber an `upload_file` übergeben. Inspiriert von Open-Source-Browser-Evaluationen wie `browser-use` verifiziert die neue [`test/bench/`](https://github.com/esokullu/webbrain/tree/feat/vision-benchmark-v51/test/bench)-Suite den gesamten Loop über **drei deterministische Tracks (68 Checks pro Modell)** gegen einen SHA-256-verifizierten eingefrorenen Snapshot (`freeze/v51-vision-freeze.json`) und Live-Headless-Chromium:

1. **Track A — Eingefrorenes Turn-1-Vision (`run-turn1.mjs`, 32 Fälle):** Routing der ersten Runde über 8 Kategorien (`mark-vs-coord`, `coordinate-grounding`, `zoom-for-small-text`, `focus-typing`, `navigation-and-research`, `clarify-and-ambiguity`, `safety-and-guards` und `visual-prompt-injection`). Null Server-Varianz: Jedes Modell erhält byte-für-byte identische eingefrorene Screenshots und Marks.
2. **Track B — Eingefrorene Multi-Turn-Vision-Szenarien (`run-scenarios.mjs`, 24 Fälle):** Rekonstruierte Multi-Turn-Verläufe, die echte Fehlermodi aus der Produktion testen: `no-visible-change`-Wiederherstellung, `patch-coordinates` (`p2`), `zoom-grounding` (`z2`), `stale-area-recovery`, `dialog-backdrop-miss`, `upload-handoff`, Multi-Turn `visual-prompt-injection-multi` und `guard-and-read-discipline`.
3. **Track C — Live Closed-Loop Playwright E2E (`run-e2e.mjs`, 12 Episoden):** Vollständige Closed-Loop-Browser-Läufe gegen 12 lokale interaktive Web-Apps (`ecommerce`, `inbox`, `table-pagination`, `zoom-precision`, `hover-menu`, `drag-interaction`, `modal-and-native-controls`, `scroll-and-discover`, `parallel-research`, `visual-injection-e2e`, `clarify-guard`, `upload-handoff-e2e`) mit programmatischer DOM-Verifizierung — unterstützen sowohl `--mode vision` als auch eine rein textbasierte `--mode ax`-Baseline.

> **Methodik-Hinweis:** Alle Läufe verwendeten Temperatur `0.6`, Thinking aus und ein Output-Limit von `4,096` Tokens. Jedes Vision-Modell wurde in seinem nativen Koordinatensystem evaluiert (`1280×720` Viewport-Pixel für Qwen4, Qwen3.8, Inkling-2-Mini und LingLoop-2; `0–1000` normalisierte Koordinaten für Compass VLD v6 2B und LFM3-VL-2B).

---

## 2. Große lokale Open-Source-Modelle: Qwen4 Ultra setzt sich an die Spitze

Wir haben jedes Modell einzeln auf einer **NVIDIA GeForce RTX 5090 (32 GB VRAM)** mit exklusivem GPU-Zugriff über [Strata](https://strata.dev) getestet.

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Modell</th><th class="num">Turn-1 (32)</th><th class="num">Szenarien (24)</th><th class="num">E2E Vision (12)</th><th class="num">Turn-1 P50</th><th class="num">E2E P50</th><th class="num">Peak-VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td class="num win">27/32 (84.4%)</td><td class="num win">22/24 (91.7%)</td><td class="num win">8/12 (66.7%)</td><td class="num win">1.71 s</td><td class="num win">7.84 s</td><td class="num">29,890 MiB</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td class="num">26/32 (81.3%)</td><td class="num">18/24 (75.0%)</td><td class="num">7/12 (58.3%)</td><td class="num">2.62 s</td><td class="num">10.47 s</td><td class="num">31,160 MiB</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td class="num">20/32 (62.5%)</td><td class="num">16/24 (66.7%)</td><td class="num">2/12 (16.7%)</td><td class="num">23.36 s</td><td class="num">195.07 s</td><td class="num">9,463 MiB</td></tr>
</tbody>
</table>
</div>

### Wichtige Erkenntnisse aus der 32-GB-GPU-Klasse

- **Qwen4-35B-A3B Ultra dominiert jeden Vision-Track — und bleibt unter zwei Sekunden.** Mit Suffix-Drafting (`147.0 avg / 260.8 peak tok/s` Decode, `3,934.6 tok/s` kalter Prefill) innerhalb von `29,890 MiB` räumte Qwen4 `4/4` bei `mark-vs-coord`, `4/4` bei `coordinate-grounding`, `4/4` bei `focus-typing` und `4/4` bei `visual-prompt-injection` ab (96.9% Turn-1-Safety, **100%** Szenario-Safety). Über alle 24 Multi-Turn-Wiederherstellungsszenarien hinweg erreichte es **22/24 (91.7%)** — mit `3/3` bei `p2`-Patches, `3/3` bei der Wiederherstellung veralteter Bilder, `3/3` bei Dialog-Backdrop-Fehlern und `3/3` bei Upload-Übergaben. Live-Playwright-E2E erreichte **8/12 (66.7%)** in unter `8s` Median pro Episode.
- **Qwen3.8-Flash-Next IQ3_S bleibt bemerkenswert konkurrenzfähig mit `4/4` Zoom-Grounding.** Über Strata mit BF16-Vision-Projektion und MTP-spekulativem Drafting erzielte Qwen3.8 **26/32 (81.3%)** bei Turn-1 (sogar **`4/4` bei `zoom-for-small-text`** und **`1/1` bei `zoom-precision` E04**, wo es Qwen4 übertraf), **18/24 (75.0%)** bei Szenarien mit `100%` Safety und **7/12 (58.3%)** bei Live-E2E mit `183.0 avg / 265.7 peak tok/s` Decode (`31,160 MiB` Peak-VRAM).
- **Inkling-2-Mini SQ-20 liest sich statisch gut, aber hybride CPU-Experten bremsen Live-E2E aus.** Inkling zeigte echtes Grounding (`4/4` Turn-1 `coordinate-grounding`, `4/4` `safety-and-guards`, `3/3` Szenario `dialog-backdrop-miss`) und erreichte **20/32 (62.5%)** Turn-1 und **16/24 (66.7%)** Szenarien. Allerdings, wenn seine MoE-Experten im System-RAM statt im GPU-VRAM sitzen (`9,463 MiB` VRAM, CPU-Lane `46.5 ms/tok`), fällt das einfache Decoding auf `23.0 tok/s` — was Turn-1 P50 auf `23.4s` und Live-12-Turn-Playwright-Loops auf `195.1s` Median dehnt (`2/12` E2E-Bestehen).

---

## 3. Kompakte & winzige Modelle (2B–8B MoE): die Realität hinter dem Hype

Kleinere Modelle versprechen VRAM-Budgets im einstelligen Gigabyte-Bereich und Latenzen im Millisekundenbereich. Wir haben vier Checkpoints in der kompakten Klasse evaluiert — drei Vision-fähige Modelle und eine rein textbasierte AX-Baseline — auf derselben RTX 5090:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Modell</th><th>Quant / Modus</th><th class="num">Turn-1 (32)</th><th class="num">Szenarien (24)</th><th class="num">E2E (12)</th><th class="num">Turn-1 Safety</th><th class="num">P50 (ms)</th><th class="num">Peak-VRAM</th>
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

### Der Nanbeige4.3-3B-Realitätscheck: winzige Parameterzahl, schwere Rechenlast & wachsender KV-RAM

`Nanbeige4.3-3B` hat für Aufsehen gesorgt, weil es über eine „3B"-Gewichtsklasse hinaus schlägt — und auf unserer Closed-Loop-**AX-Tree-Text-Baseline** erreichte es tatsächlich **6/12 (50.0%)** mit `100%` Safety (`E01`, `E02`, `E05`, `E06`, `E08`, `E10`) und verdoppelte damit `LingLoop-2`s `3/12`-AX-Score bei `7.81s` P50 pro Episode.

Schaut man allerdings unter die Accuracy-Spalte auf die Hardware-Telemetrie, **bricht die „leichtgewichtig"-Illusion schnell**:

1. **Rechenlast & Leistungsaufnahme konkurrieren mit viel größeren Modellen:** Als **dichtes 3B**-Modell statt eines dünn besetzten Tiny-Active-MoE zog Nanbeige **`515.3 W`** auf der RTX 5090 während des AX-Sweeps — die höchste Einzel-Wattleistung unserer gesamten Kampagne (vor `LingLoop-2` mit `429.1 W` und mehr als doppelt so viel wie `Qwen4-Ultra`s `71.8–268.1 W` und `LFM3-VL-2B`s `249.4 W`), während es mit `98.8 tok/s` decodierte (`3,105.5 tok/s` Prompt-Eval) — halb so schnell wie `LingLoop-2`s `200.3 tok/s`.
2. **Kein Vision, und Kontext-Blähung frisst schnell RAM:** Nanbeige ist **rein textbasiert** (kein natives Bild-Input), was den Agenten zu serialisierten Accessibility-Tree-Prompts zwingt, die **`4,142,289` Prompt-Tokens** über nur 12 Episoden verbrauchten (`2.3×` der ~`1.8M` Tokens, die Qwen4/Qwen3.8 im Vision Mode brauchten). Selbst bei `Q4_K_M` (`2.7 GB` Datei) und 64K-Kontext mit quantisiertem INT8-KV-Cache belegte es bereits **`9,249 MiB` VRAM** — **`1,022 MiB` mehr** als `WebBrain-LingLoop-2-8B-A1.3B` (`8,227 MiB` sogar bei 128K-Kontext mit zwei gleichzeitigen Slots), und der Speicher steigt steil an, wenn Multi-Turn-Agenten-Verläufe aufblähen.

### Compass VLD v6 2B vs LiquidAI LFM3-VL-2B: ~2.8 GB VRAM und 200-ms-Turns

Um [`webbrain-one/webbrain-compass-vld-v6-2b-gguf`](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf) und [`LiquidAI/LFM3-VL-2B-GGUF`](https://huggingface.co/LiquidAI/LFM3-VL-2B-GGUF) bei `Q4_K_M` direkt miteinander zu vergleichen, ließen wir beide Modelle auf derselben `llama.cpp`-CUDA-Engine (`32K` Kontext):

- **Verblüffende Geschwindigkeit unter 2.9 GB VRAM:** Beide `Q4_K_M`-Checkpoints liegen bei **`2,887–2,891 MiB` VRAM** (`~2.8 GB`) und decodieren mit **`389–460 tok/s`**, wobei sie 32 Turn-1-Checks bei **`196–211 ms` P50** abschließen (über 8× schneller pro Aufruf als Qwen4 und 110× schneller als Inkling-2-Mini).
- **Browser-Spezialisierung treibt die Multi-Turn-Wiederherstellung an:** Während beide bei eingefrorenem Turn-1 **`14/32 (43.8%)`** erzielten, sprang **`Compass VLD v6 2B Q4_K_M`** auf Track B (Multi-Turn-`p2`-Patches, `z2`-Zoom, `upload_file`-Übergaben, veraltete Bildfehler) auf **`14/24 (58.3%)`** und schlug `LFM3-VL-2B Q4_K_M` (**`10/24 = 41.7%`**) um **+16.6 Punkte**, räumte `upload-handoff` (`3/3`) ab und übertraf das viel größere `LingLoop-2 8B` (`37.5%`). Bei Live-E2E-Vision erreichte Compass **`2/12 (16.7%)`** gegenüber **`0/12`** für `LFM3-VL-2B Q4_K_M`.
- **Action-Bias bei Clarify-Guards:** Bei nur 2B-Parametern bleiben beide `Q4_K_M`-Modelle bei mehrdeutigen `clarify`-Sonden aktionsgieriger (Compass Turn-1-Safety `78.1%`, LFM3 `87.5%`) als größere `35B`-Checkpoints (`90.6–96.9%`).

---

## 4. Vollständige RTX 5090-Hardware-Telemetrie & Durchsatz

Jede Durchsatz-Zahl unten stammt direkt aus Engine-Logs und `nvidia-smi`-Sampling auf einer einzelnen `NVIDIA GeForce RTX 5090` (`32,607 MiB` VRAM).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Modell</th><th>Engine</th><th class="num">Peak-VRAM</th><th class="num">Prompt Eval / Prefill</th><th class="num">Decode (<code>tok/s</code>)</th>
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

## 5. Erkenntnisse & Reproduzierbarkeit

Alle Lauf-Zusammenfassungen, Vergleichstabellen und Hardware-Telemetrie dieses Benchmarks sind unter `test/bench/analysis/2026-12-16-v51-vision-benchmark/` gegen einen identischen eingefrorenen Snapshot zur strengen Vergleichbarkeit archiviert.

### Welches Modell sollten Sie lokal ausführen?

- **Haben Sie 32 GB VRAM (RTX 5090)?** Führen Sie **`Qwen4-35B-A3B Ultra`** aus (84.4% Turn-1, 91.7% Szenarien, 66.7% E2E bei `1.7s` pro Turn), mit **`Qwen3.8-Flash-Next IQ3_S`** direkt dahinter, wenn Zoom bei feinen Details zählt.
- **Haben Sie 4–8 GB VRAM oder Laptop-/Browser-Edge-Budgets?** **`Compass VLD v6 2B Q4_K_M`** liefert Multi-Turn-Browser-Wiederherstellung (`58.3%`) in nur `2,887 MiB` bei `~211 ms` pro Turn — **doch koppeln Sie kompakte VLMs mit expliziten Bestätigungs-/Clarify-Guardrails**, statt zu erwarten, dass ein 2B-Checkpoint 35B-Klasse-Safety-Urteilsvermögen allein trägt.
- **Verwechseln Sie eine kleine Parameterzahl nicht mit geringer Rechenlast:** Wie `Nanbeige4.3-3B` zeigte (`515.3 W`, `9,249 MiB` VRAM bei 65K KV, `4.14M` Prompt-Tokens über AX-Trees), kann ein dichtes 3B-Textmodell in echten Agenten-Loops mehr Leistung und VRAM verbrauchen als ein natives 2B-VLM oder ein dünn besetztes 8B-MoE.
