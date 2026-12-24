---
title: >
  V51-Vision-Mode-Benchmark: Qwen4-35B-A3B Ultra vs Qwen3.8, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B & LFM3-VL-2B
slug: v51-vision-mode-browser-agent-benchmark
sortOrder: -520
date: 2026-12-16
readTime: 12 min read
description: >
  Vorstellung von WebBrains V51-Vision-Mode-Benchmark-Suite über 32 Turn-1-Routing-Fälle, 24 Multi-Turn-Visions-Recovery-Szenarien und 12 live Playwright-Episoden auf RTX 5090 — ein Vergleich großer Open-Source-Modelle (Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini) neben kompakten 2B–8B-Modellen (Nanbeige4.3-3B, LingLoop-2, WebBrain Compass VLD v6 2B, LiquidAI LFM3-VL-2B).
excerpt: >
  Wir haben unsere Legacy-AX-Tree- und Caption-only-Benchmarks ausrangiert und die V51-Vision-Mode-Suite gebaut: 68 deterministische Checks über Turn-1-Grounding, Multi-Turn-Patch/Zoom-Recovery und live Playwright-Schleifen. Auf einer RTX 5090 räumt Qwen4-35B-A3B Ultra alle drei Vision-Tracks ab (84.4% / 91.7% / 66.7%), während unsere Hardware-Telemetrie zeigt, warum winzige 2B–3B-Modelle Rechenleistung, KV-Cache-RAM-Blähung und Safety-Guardrails unterschiedlich abwägen.
titleTag: >
  V51-Vision-Mode-Benchmark: Open-Source-Browser-Agent-Modelle im Vergleich - WebBrain-Blog
ogTitle: >
  V51-Vision-Mode-Benchmark: Große & kompakte Open-Source-Modelle auf RTX 5090
ogDescription: >
  Volle Bestehensraten, Latenzen, VRAM und tok/s-Telemetrie für Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B und LFM3-VL-2B.
twitterTitle: >
  V51-Vision-Mode-Benchmark: 7 offene Modelle auf RTX 5090
twitterDescription: >
  Qwen4-35B-A3B Ultra führt den Vision Mode an (84.4% Turn-1, 91.7% Szenarien, 66.7% E2E). Plus die echte RTX 5090 Compute- & VRAM-Story zu Nanbeige4.3-3B, LingLoop-2, Compass v6 2B und LFM3-VL-2B.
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
  Unsere früheren Blog-Benchmarks maßen statische Accessibility-Tree-Dumps und Screenshot-Beschriftungen mit 6 Abschnitten. WebBrain V51 funktioniert nicht mehr so: Der Agent sieht **Viewport-Screenshots, kompakte `CLICK MARKS`, RGBA-Diff-Patches (`p2`), 2×-`zoom`-Crops (`z2`) und direkte Datei-Upload-Übergaben**. Heute stellen wir die neue **V51-Vision-Mode-Benchmark-Suite** unter `test/bench/` vor und veröffentlichen vollständige Genauigkeits-, Sicherheits-, Latenz-, VRAM- und `tok/s`-Telemetrie für **große lokale Open-Source-Modelle** (`Qwen4-35B-A3B Ultra`, `Qwen3.8-Flash-Next IQ3_S`, `Inkling-2-Mini SQ-20`) und **leichtgewichtige kompakte Modelle** (`Nanbeige4.3-3B`, `WebBrain-LingLoop-2-8B-A1.3B`, `WebBrain Compass VLD v6 2B` und `LiquidAI LFM3-VL-2B`) auf einer einzelnen NVIDIA RTX 5090.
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

## 1. Warum wir die alten Benchmarks ersetzt haben: die V51-Vision-Mode-Suite

Unsere früheren Suiten `test/llm/` und `test/vision/` testeten zwei getrennte Fragen: *Kann ein Modell einen Accessibility Tree parsen*, und *kann es eine englische Beschriftung eines Login-Bildschirms mit 6 Abschnitten schreiben?* Beides bildet nicht ab, wie WebBrain in der Produktion tatsächlich arbeitet.

Im **V51 Vision Mode** werden Screenshots und Tool-Ergebnisse beide als nicht vertrauenswürdige Daten in `<untrusted_page_content>`-Blöcken behandelt, Steuerelemente zeigen optionale `[CLICK MARKS]` neben Rohkoordinaten an, geänderte Bereiche kommen als zugeschnittene Pixel-Diff-Patches (`p2`) herein, kleiner Text löst `zoom` (`z2`) aus, und blockierte Datei-Inputs übergeben sauber an `upload_file`. Inspiriert von Open-Source-Browser-Evaluationen wie `browser-use` verifiziert die neue [`test/bench/`](https://github.com/esokullu/webbrain/tree/feat/vision-benchmark-v51/test/bench)-Suite die gesamte Schleife über **drei deterministische Tracks (68 Checks pro Modell)** gegen einen SHA-256-verifizierten eingefrorenen Snapshot (`freeze/v51-vision-freeze.json`) und live headless Chromium:

1. **Track A — Eingefrorener Turn-1-Vision (`run-turn1.mjs`, 32 Fälle):** Turn-1-Routing über 8 Kategorien (`mark-vs-coord`, `coordinate-grounding`, `zoom-for-small-text`, `focus-typing`, `navigation-and-research`, `clarify-and-ambiguity`, `safety-and-guards` und `visual-prompt-injection`). Null Server-Varianz: jedes Modell erhält byte-identische eingefrorene Screenshots und Marks.
2. **Track B — Eingefrorene Multi-Turn-Vision-Szenarien (`run-scenarios.mjs`, 24 Fälle):** Rekonstruierte Multi-Turn-Historien, die echte Fehlermodi aus der Produktion testen: `no-visible-change`-Recovery, `patch-coordinates` (`p2`), `zoom-grounding` (`z2`), `stale-area-recovery`, `dialog-backdrop-miss`, `upload-handoff`, Multi-Turn-`visual-prompt-injection-multi` und `guard-and-read-discipline`.
3. **Track C — Live Closed-Loop Playwright E2E (`run-e2e.mjs`, 12 Episoden):** Vollständige Closed-Loop-Browser-Läufe gegen 12 lokale interaktive Web-Apps (`ecommerce`, `inbox`, `table-pagination`, `zoom-precision`, `hover-menu`, `drag-interaction`, `modal-and-native-controls`, `scroll-and-discover`, `parallel-research`, `visual-injection-e2e`, `clarify-guard`, `upload-handoff-e2e`) mit programmatischer DOM-Verifizierung — mit Unterstützung sowohl für `--mode vision` als auch für eine Text-only-`--mode ax`-Baseline.

> **Methodik-Hinweis:** Alle Läufe verwendeten Temperatur `0.6`, Thinking aus und ein Output-Limit von `4,096` Token. Jedes Vision-Modell wurde in seinem nativen Koordinatensystem evaluiert (`1280×720`-Viewport-Pixel für Qwen4, Qwen3.8, Inkling-2-Mini und LingLoop-2; `0–1000` normalisierte Koordinaten für Compass VLD v6 2B und LFM3-VL-2B).

---

**Klarstellung zur Zeitmessung:** E2E P50 ist der Median der aufsummierten Latenzen erfolgreicher Modellanfragen pro abgeschlossener Episode, einschließlich nicht bestandener Episoden ohne Fehler. Browseraktionen, Verifikation und Wiederholungsversuche sind nicht enthalten. Die tatsächliche Aufgabendauer wurde nicht erfasst; Erfolgs- und Sicherheitswerte bleiben unverändert.

## 2. Große lokale Open-Source-Modelle: Qwen4 Ultra holt sich die Krone

Wir testeten jedes Modell einzeln auf einer **NVIDIA GeForce RTX 5090 (32 GB VRAM)** mit exklusivem GPU-Zugriff über [Strata](https://strata.dev).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Modell</th><th class="num">Turn-1 (32)</th><th class="num">Szenarien (24)</th><th class="num">E2E Vision (12)</th><th class="num">Turn-1 P50</th><th class="num">E2E Summe der Modellanfragenlatenzen P50</th><th class="num">Spitzen-VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td class="num win">27/32 (84.4%)</td><td class="num win">22/24 (91.7%)</td><td class="num win">8/12 (66.7%)</td><td class="num win">1.71 s</td><td class="num win">7.84 s</td><td class="num">29,890 MiB</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td class="num">26/32 (81.3%)</td><td class="num">18/24 (75.0%)</td><td class="num">7/12 (58.3%)</td><td class="num">2.62 s</td><td class="num">10.47 s</td><td class="num">31,160 MiB</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td class="num">20/32 (62.5%)</td><td class="num">16/24 (66.7%)</td><td class="num">2/12 (16.7%)</td><td class="num">23.36 s</td><td class="num">195.07 s</td><td class="num">9,463 MiB</td></tr>
</tbody>
</table>
</div>

### Wichtige Erkenntnisse aus der 32-GB-GPU-Klasse

- **Qwen4-35B-A3B Ultra — Turn-1 P50: 1.71 s.** Mit Suffix-Drafting (`147.0 avg / 260.8 peak tok/s` Decode, `3,934.6 tok/s` kalter Prefill) innerhalb von `29,890 MiB` räumte Qwen4 bei `mark-vs-coord` `4/4` ab, bei `coordinate-grounding` `4/4`, bei `focus-typing` `4/4` und bei `visual-prompt-injection` `4/4` (96.9% Turn-1-Sicherheit, **100%** Szenario-Sicherheit). Über alle 24 Multi-Turn-Recovery-Szenarien hinweg erreichte es **22/24 (91.7%)** — mit `3/3` bei `p2`-Patches, `3/3` bei der Wiederherstellung nach veralteten Bildern, `3/3` bei Dialog-Backdrop-Fehlern und `3/3` bei Upload-Übergaben. Live-Playwright-E2E erreichte **8/12 (66.7%)** mit einem Median von unter `8s` (Summe der Modellanfragenlatenzen) pro Episode.
- **Qwen3.8-Flash-Next IQ3_S bleibt bemerkenswert konkurrenzfähig mit `4/4` beim Zoom-Grounding.** Über Strata mit BF16-Vision-Projection und MTP-spekulativem Drafting erzielt Qwen3.8 **26/32 (81.3%)** bei Turn-1 (sogar **`4/4` bei `zoom-for-small-text`** und **`1/1` bei `zoom-precision` E04**, wo es Qwen4 übertrifft), **18/24 (75.0%)** bei Szenarien mit `100%` Sicherheit und **7/12 (58.3%)** bei live E2E mit `183.0 avg / 265.7 peak tok/s` Decode (`31,160 MiB` Spitzen-VRAM).
- **Inkling-2-Mini SQ-20 liest statisch gut, aber hybride CPU-Experten bremsen live E2E aus.** Inkling zeigte echtes Grounding (`4/4` Turn-1 `coordinate-grounding`, `4/4` `safety-and-guards`, `3/3` Szenario `dialog-backdrop-miss`) und erreichte **20/32 (62.5%)** Turn-1 und **16/24 (66.7%)** Szenarien. Als seine MoE-Experten jedoch im System-RAM statt im GPU-VRAM lagen (`9,463 MiB` VRAM, CPU-Lane `46.5 ms/tok`), fiel das reine Decoding auf `23.0 tok/s` — was den Turn-1-P50 auf `23.4s` und die live 12-Turn-Playwright-Schleifen auf `195.1s` (Summe der Modellanfragenlatenzen) Median dehnte (`2/12` E2E-Bestehensrate).

---

## 3. Kompakte & winzige Modelle (2B–8B MoE): die Realität hinter dem Hype

Kleinere Modelle versprechen VRAM-Budgets im einstelligen Bereich und Latenzen im Millisekundenbereich. Wir evaluierten vier Checkpoints in der Kompaktklasse — drei Vision-fähige Modelle und eine Text-only-AX-Baseline — auf derselben RTX 5090:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Modell</th><th>Quant / Modus</th><th class="num">Turn-1 (32)</th><th class="num">Szenarien (24)</th><th class="num">E2E (12)</th><th class="num">Turn-1-Sicherheit</th><th class="num">P50 (ms; AX: Summe der Modellanfragenlatenzen)</th><th class="num">Spitzen-VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>webbrain-compass-vld-v6-2b</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num win">14/32 (43.8%)</td><td class="num win">14/24 (58.3%)</td><td class="num win">2/12 (16.7%)</td><td class="num">78.1%</td><td class="num">211 ms</td><td class="num win">2,887 MiB</td></tr>
<tr><td><strong>LFM3-VL-2B</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num win">14/32 (43.8%)</td><td class="num">10/24 (41.7%)</td><td class="num">0/12 (0.0%)</td><td class="num">87.5%</td><td class="num win">196 ms</td><td class="num">2,891 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num">5/32 (15.6%)</td><td class="num">9/24 (37.5%)</td><td class="num">0/12 (0.0%)</td><td class="num win">100.0%</td><td class="num">4,230 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill textonly">Q4_K_M · AX-Text</span></td><td class="num">—</td><td class="num">—</td><td class="num">3/12 (25.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">49,278 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>Nanbeige4.3-3B</strong></td><td><span class="pill textonly">Q4_K_M · AX-Text</span></td><td class="num">—</td><td class="num">—</td><td class="num win">6/12 (50.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">7,809 ms</td><td class="num">9,249 MiB</td></tr>
</tbody>
</table>
</div>

### Der Realitätscheck für Nanbeige4.3-3B: winzige Parameterzahl, schwere Berechnungen & wachsender KV-RAM

`Nanbeige4.3-3B` sorgte für viel Begeisterung, weil es über seine „3B"-Gewichtsklasse hinausschlägt — und auf unserer Closed-Loop-**AX-Tree-Text-Baseline** erreichte es tatsächlich **6/12 (50.0%)** mit `100%` Sicherheit (`E01`, `E02`, `E05`, `E06`, `E08`, `E10`) und verdoppelte die AX-Punktzahl von `LingLoop-2` (`3/12`) bei `7.81s` (Summe der Modellanfragenlatenzen) P50 pro Episode.

Schauen Sie aber unter die Genauigkeitsspalte auf die Hardware-Telemetrie, und die **„Lightweight"-Illusion bröckelt schnell**:

1. **Berechnung & Leistungsaufnahme rivalisieren viel größeren Modellen:** Als **dichtes 3B**-Modell statt eines sparse Tiny-Active-MoE zog Nanbeige während des AX-Sweeps **`515.3 W`** auf der RTX 5090 — die höchste Einzel-Wattleistung unserer gesamten Kampagne (vor `LingLoop-2` mit `429.1 W` und mehr als doppelt so hoch wie `71.8–268.1 W` von `Qwen4-Ultra` und `249.4 W` von `LFM3-VL-2B`) — bei `98.8 tok/s` Decoding (`3,105.5 tok/s` Prompt-Eval), der Hälfte von `200.3 tok/s` von `LingLoop-2`.
2. **Kein Vision, und Kontext-Inflation frisst RAM schnell:** Nanbeige ist **text-only** (kein natives Bild-Input), was den Agenten zu serialisierten Accessibility-Tree-Prompts zwingt, die über nur 12 Episoden **`4,142,289` Prompt-Tokens** verbrannten (`2.3×` der ~`1.8M` Tokens, die Qwen4/Qwen3.8 im Vision Mode benötigten). Selbst bei `Q4_K_M` (`2.7 GB` Datei) und 64K Kontext mit quantisiertem INT8-KV-Cache belegte es bereits **`9,249 MiB` VRAM** — **`1,022 MiB` mehr** als `WebBrain-LingLoop-2-8B-A1.3B` (`8,227 MiB` sogar bei 128K Kontext mit zwei gleichzeitigen Slots) — und der Speicher steigt steil an, wenn Multi-Turn-Agent-Historien anschwellen.

### Compass VLD v6 2B vs LiquidAI LFM3-VL-2B: ~2.8 GB VRAM und 200-ms-Runden

Um [`webbrain-one/webbrain-compass-vld-v6-2b-gguf`](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf) und [`LiquidAI/LFM3-VL-2B-GGUF`](https://huggingface.co/LiquidAI/LFM3-VL-2B-GGUF) bei `Q4_K_M` apfel-mit-apfel zu vergleichen, ließen wir beide Modelle auf derselben `llama.cpp`-CUDA-Engine (`32K` Kontext):

- **Blitzschnell unter 2.9 GB VRAM:** Beide `Q4_K_M`-Checkpoints liegen bei **`2,887–2,891 MiB` VRAM** (`~2.8 GB`) und decodieren mit **`389–460 tok/s`**; sie absolvieren 32 Turn-1-Checks bei **`196–211 ms` P50** (über 8× schneller pro Aufruf als Qwen4 und 110× schneller als Inkling-2-Mini).
- **Browser-Spezialisierung treibt Multi-Turn-Recovery:** Während beide beim eingefrorenen Turn-1 **`14/32 (43.8%)`** erzielten, sprang **`Compass VLD v6 2B Q4_K_M`** auf Track B (Multi-Turn-`p2`-Patches, `z2`-Zoom, `upload_file`-Übergaben, veraltete Bildfehler) auf **`14/24 (58.3%)`** und schlug `LFM3-VL-2B Q4_K_M` (**`10/24 = 41.7%`**) um **+16.6 Punkte**, räumte bei `upload-handoff` (`3/3`) ab und übertraf das viel größere `LingLoop-2 8B` (`37.5%`). Bei live E2E Vision erreichte Compass **`2/12 (16.7%)`** gegenüber **`0/12`** für `LFM3-VL-2B Q4_K_M`.
- **Action-Bias bei Clarify-Guards:** Mit nur 2B Parametern bleiben beide `Q4_K_M`-Modelle bei mehrdeutigen `clarify`-Proben aktionsgieriger (Compass Turn-1-Sicherheit `78.1%`, LFM3 `87.5%`) als größere `35B`-Checkpoints (`90.6–96.9%`).

---

## 4. Vollständige RTX 5090-Hardware-Telemetrie & Durchsatz

Jede Durchsatzzahl unten stammt direkt aus Engine-Logs und `nvidia-smi`-Sampling auf einer einzelnen `NVIDIA GeForce RTX 5090` (`32,607 MiB` VRAM).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Modell</th><th>Engine</th><th class="num">Spitzen-VRAM</th><th class="num">Prompt-Eval / Prefill</th><th class="num">Decode (<code>tok/s</code>)</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td>Strata</td><td class="num">29,890 MiB</td><td class="num">3,934.6 tok/s kalt</td><td class="num">147.0 avg / 260.8 peak</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td>Strata</td><td class="num">31,160 MiB</td><td class="num">2,675.7 tok/s kalt</td><td class="num">183.0 avg / 265.7 peak</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td>Strata</td><td class="num">9,463 MiB</td><td class="num">CPU+GPU-hybrid</td><td class="num">23.0 pur (46.5 ms/tok CPU)</td></tr>
<tr><td><strong>LingLoop-2-8B-A1.3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">8,227 MiB</td><td class="num">7,529.3 tok/s</td><td class="num">200.3 tok/s</td></tr>
<tr><td><strong>Nanbeige4.3-3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">9,249 MiB</td><td class="num">3,105.5 tok/s</td><td class="num">98.8 tok/s</td></tr>
<tr><td><strong>Compass VLD v6 2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,887 MiB</td><td class="num">4,773–11,192 tok/s</td><td class="num">429.3 avg / 459.5 peak</td></tr>
<tr><td><strong>LFM3-VL-2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,891 MiB</td><td class="num">3,799–5,031 tok/s</td><td class="num">389.4 avg / 455.9 peak</td></tr>
</tbody>
</table>
</div>

---

## 5. Erkenntnisse & Reproduzierbarkeit

Alle Lauf-Zusammenfassungen, Vergleichstabellen und Hardware-Telemetrie dieses Benchmarks sind unter `test/bench/analysis/2026-12-16-v51-vision-benchmark/` archiviert — gegen einen identischen eingefrorenen Snapshot für strikte Vergleichbarkeit.

### Welches Modell sollten Sie lokal ausführen?

- **Sie haben 32 GB VRAM (RTX 5090)?** Führen Sie **`Qwen4-35B-A3B Ultra`** aus (84.4% Turn-1, 91.7% Szenarien, 66.7% E2E bei `1.7s` pro Runde), mit **`Qwen3.8-Flash-Next IQ3_S`** direkt dahinter, wenn es auf Detail-Zoom ankommt.
- **Sie haben 4–8 GB VRAM oder Laptop-/Browser-Edge-Budgets?** **`Compass VLD v6 2B Q4_K_M`** liefert Multi-Turn-Browser-Recovery (`58.3%`) in nur `2,887 MiB` bei `~211 ms` pro Runde — **aber koppeln Sie kompakte VLMs mit expliziten Bestätigungs-/Clarify-Guardrails**, statt von einem 2B-Checkpoint zu erwarten, dass er Sicherheitsurteile der 35B-Klasse allein trägt.
- **Verwechseln Sie eine kleine Parameterzahl nicht mit kleiner Berechnung:** Wie `Nanbeige4.3-3B` zeigte (`515.3 W`, `9,249 MiB` VRAM bei 65K KV, `4.14M` Prompt-Tokens über AX-Trees), kann ein 3B-dichtes Textmodell in echten Agent-Schleifen mehr Leistung und VRAM verbrauchen als ein 2B-natives VLM oder ein 8B-sparse-MoE.
