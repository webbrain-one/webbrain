---
title: >
  Liquid LFM3-VL-2B vs WebBrain Compass VLD: ein Benchmark am Veröffentlichungstag
slug: lfm3-vl-2b-vs-webbrain-compass-vld
sortOrder: -420
date: 2026-10-28
readTime: 8 min read
description: >
  Wir haben Liquids neues LFM3-VL-2B gegen WebBrain Compass VLD Tiny v5, unseren MiniCPM-V-4.7-1B-Fine-Tune, in der Nacht von LFM3s Start mit 4,857 BenchKit-Aufgaben pro Modell laufen lassen. LFM3 gewinnt sechs von neun Suites.
excerpt: >
  LFM3-VL-2B schlägt Compass VLD Tiny v5 in sechs von neun allgemeinen Vision- und Text-Suites, drei enden unentschieden, keine geht verloren. Compass ist weiterhin das einzige der beiden Modelle, das zugleich ein Entscheidungsmodell ist. Als Nächstes: ein VLD auf LFM3-Basis.
titleTag: >
  LFM3-VL-2B vs WebBrain Compass VLD Tiny v5 - WebBrain-Blog
ogTitle: >
  Liquid LFM3-VL-2B vs WebBrain Compass VLD: ein Benchmark am Veröffentlichungstag
ogDescription: >
  Dieselben Aufgaben, derselbe llama.cpp-Build, dieselbe gemietete GPU. LFM3-VL-2B gewinnt sechs von neun BenchKit-Suites gegen unser MiniCPM-V-basiertes Compass. Compass behält einen Vorteil: Es ist zugleich ein Entscheidungsmodell.
twitterTitle: >
  LFM3-VL-2B vs WebBrain Compass VLD Tiny v5
twitterDescription: >
  4,857 BenchKit-Aufgaben pro Modell am Veröffentlichungstag. LFM3 gewinnt bei Vision und Text; Compass integriert Entscheidungen weiterhin in dasselbe Modell. Als Nächstes bauen wir ein VLD auf LFM3-Basis.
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
  **Liquid hat LFM3 am 27. Oktober veröffentlicht, und in derselben Nacht haben wir LFM3-VL-2B gegen WebBrain Compass VLD Tiny v5 laufen lassen, das kleine On-Device-Modell in WebBrain.** Dieselben Aufgaben, dieselbe Engine, dieselbe GPU: 4,857 BenchKit-Aufgaben pro Modell auf einer gemieteten RTX A4000. Um ehrlich zu sein: Compass verliert. LFM3-VL-2B gewinnt sechs von neun Suites, Compass keine. Compass ist weiterhin das einzige der beiden Modelle, das zugleich ein Entscheidungsmodell ist, und das bestimmt, was wir als Nächstes bauen.
---

## Was Compass tatsächlich ist

WebBrain Compass VLD Tiny v5 ist kein Modell, das wir von Grund auf trainiert haben. Es ist unser Fine-Tune von [OpenBMBs MiniCPM-V-4.7-1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B), trainiert in zwei Runden auf einer RTX 5090, insgesamt etwa 20 Stunden:

- **Runde 1:** ein Durchlauf über 344,139 Samples: WebBrains eigene Screenshot-Daten, MolmoPoint-GUI-Grounding, WebChain-Trajektorien und der Compass-Text-Release. LoRA (Rang 64) auf jeder linearen Schicht des Sprachmodells, der Vision-to-Language-Merger vollständig trainiert, der Vision-Tower eingefroren.
- **Runde 2:** 51,811 weitere Samples, zusätzlich d1-Seitenzustands-Entscheidungsdaten, ein größerer Textanteil und eine Wiederholung der visuellen Daten.

Das Ergebnis ist ein Checkpoint für drei Aufgaben: Vision-Sprache (Screenshots lesen, auf Elemente zeigen), Text und Tool-Calls sowie Entscheidungen (ist die Aufgabe erledigt, welche Option passt zur Seite). Das ist das VLD im Namen. Die [Modellkarte](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5) enthält das vollständige Rezept.

## Zuerst die Größen

Die beiden Modelle haben nicht dieselbe Größe, und sie setzen ihre Parameter an unterschiedlichen Stellen ein. Diese Zahlen stammen direkt aus den Gewichten der jeweiligen Checkpoints:

| | Compass VLD Tiny v5 (MiniCPM-V-4.7-1B) | LFM3-VL-2B |
| --- | ---: | ---: |
| Gesamtparameter | 1.55B | 1.92B |
| Sprachmodell, Schichten | 498M | 1,467M |
| Sprachmodell, Embeddings und Output-Head | 508M | 262M |
| Vision-Encoder | 522M | 164M |
| Vision-to-Language-Projektor | 26M | 25M |
| Design des Sprachmodells | Qwen3.5-0.8B-ähnlich: 18 Gated DeltaNet- und 6 Attention-Schichten | LFM3: 13 gated Short Convolutions, 5 Sliding-Window- und 6 globale Attention-Schichten |

LFM3-VL-2B ist insgesamt etwa ein Viertel größer. Es steckt fast dreimal so viele Parameter in die Schichten seines Sprachmodells, während MiniCPM etwa dreimal so viele in seinen Vision-Encoder steckt. Behaltet das im Hinterkopf: Die textlastigen Suites bevorzugen das größere Sprachmodell, und das kleinere dekodiert schneller.

## Wie wir getestet haben

- **Harness:** [BenchKit](https://github.com/DogukanUrker/BenchKit) v0.2.1, headless, Temperatur 0, 300 Sekunden pro Aufgabe. Neun Suites: vier Vision (MMVP, V* Bench, OCRBench, ChartQA) und fünf Text (Sanity-Set von BenchKit, IFEval, GSM8K, MMLU-Pro, BANKING77). ChartQA, GSM8K, MMLU-Pro und BANKING77 liefen auf festen Teilmengen, und BenchKit verteilt Vision-Teilmengen über Kategorien.
- **Engine:** Am Veröffentlichungstag konnte kein vLLM- oder SGLang-Release LFM3-VL bedienen, und die llama.cpp-Unterstützung war ein offener Pull Request, [#31252](https://github.com/ggml-org/llama.cpp/pull/31252). Wir haben diesen Branch auf der Pod gebaut; er wurde noch am selben Tag in llama.cpp gemergt. Beide Modelle liefen auf diesem einen Build, BF16-Gewichte mit F16-Vision-Encodern, 16 gleichzeitige Requests. Compass haben wir mit llama.cpps eigenem Konverter aus den gemergten Gewichten nach GGUF konvertiert.
- **Einstellungen:** Thinking bei beiden deaktiviert. Compass hat keinen Thinking-Modus und LFM3 schaltet ihn standardmäßig ein, also haben wir ihn deaktiviert, um vergleichbare Bedingungen zu haben. LFM3 behielt Liquids empfohlene Repeat-Penalty von 1.1; Compass nutzt keine.
- **Hardware:** Eine RTX A4000 16 GB im RunPod Community Cloud. Die gesamte Sitzung dauerte 121 Minuten, inklusive zweier llama.cpp-Builds, der Konvertierung, des d1-2B-Laufs weiter unten und etwas Leerlauf am Ende.
- **Ein Check des Ports:** LFM3s Werte ohne Thinking liegen innerhalb von etwa einem Punkt bei Liquids eigener Modellkarte: V* 79.6 vs 80.6, OCRBench 81.5 vs 82.2, ChartQA 82.0 vs 81.4. Die Vorab-Unterstützung in llama.cpp verhält sich korrekt.

Beide Modelle beantworteten identische Aufgaben, also vergleichen wir sie Aufgabe für Aufgabe. Die Tabelle gibt die gepaarte Differenz mit ihrem 95%-Intervall an, und eine Suite zählt nur dann als Sieg, wenn dieses Intervall auf einer Seite der Null bleibt.

## Ergebnisse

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
<th>Suite</th><th class="num">Aufgaben</th><th class="num">LFM3-VL-2B</th><th class="num">Compass v5</th><th>Differenz (95%-Intervall)</th><th>Urteil</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num">300</td><td class="num">75.3</td><td class="num">73.7</td><td>+1.7 (−3.8 to +7.2)</td><td><span class="pill tie">zu knapp</span></td></tr>
<tr><td>V* Bench</td><td class="num">191</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td>+14.1 (+6.0 to +22.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>OCRBench</td><td class="num">1,000</td><td class="num win w-lfm3">81.5</td><td class="num">72.6</td><td>+8.9 (+6.1 to +11.7)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>ChartQA</td><td class="num">1,000</td><td class="num win w-lfm3">82.0</td><td class="num">65.6</td><td>+16.4 (+13.5 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>Sanity</td><td class="num">25</td><td class="num">64.0</td><td class="num">48.0</td><td>+16.0 (−8.5 to +40.5)</td><td><span class="pill tie">zu knapp</span></td></tr>
<tr><td>IFEval</td><td class="num">541</td><td class="num win w-lfm3">69.5</td><td class="num">54.9</td><td>+14.6 (+9.9 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>GSM8K</td><td class="num">500</td><td class="num">68.2</td><td class="num">70.6</td><td>−2.4 (−7.4 to +2.6)</td><td><span class="pill tie">zu knapp</span></td></tr>
<tr><td>MMLU-Pro</td><td class="num">300</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td>+23.7 (+17.1 to +30.2)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>BANKING77</td><td class="num">1,000</td><td class="num win w-lfm3">38.0</td><td class="num">31.6</td><td>+6.4 (+3.3 to +9.5)</td><td><span class="pill lfm3">LFM3</span></td></tr>
</tbody>
</table>
</div>

**LFM3-VL-2B gewinnt sechs von neun Suites, drei sind zu knapp, und Compass gewinnt keine.** Das [Appendix](#appendix-charts) zeigt diese Zahlen als Diagramme.

**Die Lücke bei Vision ist real.** LFM3 führt bei V* Bench, das nach kleinen Details in hochauflösenden Bildern fragt, mit 14 Punkten; bei ChartQA mit 16; bei OCRBench mit 9. MMVP, Bildpaare, die sich in einem Detail unterscheiden, endet unentschieden. Innerhalb von OCRBench fällt Compass bei Dokumentfragen am weitesten zurück (65.5 vs 80.0), bei der Extraktion von Schlüsselinformationen (64.5 vs 79.0) und bei handschriftlichen Matheaufgaben (46.0 vs 70.0). Bei künstlerischem Text liegt es vorn (92.0 vs 84.0). Bei ChartQA ist die Lücke bei den maschinell erzeugten Fragen am größten (74.4 vs 94.2) und bei den menschlich formulierten immer noch 13 Punkte (56.8 vs 69.8).

**Die Lücke bei Text folgt den Größen der Sprachmodelle.** LFM3 führt bei IFEval mit 14.6 Punkten, bei MMLU-Pro mit 23.7 und bei BANKING77 mit 6.4. GSM8K ist die Ausnahme: ein statistisches Unentschieden, mit Compass leicht vorn bei 70.6 gegenüber 68.2.

**Zwei Harness-Effekte wirken in beide Richtungen.** BenchKit zählt beides als falsche Antworten. LFM3 schreibt auch ohne Thinking lange Erklärungen, etwa 1,080 Tokens pro MMLU-Pro-Frage, und 52 seiner 300 Antworten liefen über das 300-Sekunden-Limit hinaus. Compass fiel ohne Repeat-Penalty in Wiederholungsschleifen, die BenchKit stoppte: 60 Mal bei IFEval und 24 Mal bei GSM8K. Compass antwortet außerdem sehr knapp, im Durchschnitt 63 Tokens pro MMLU-Pro-Frage, was teilweise erklärt, warum es dort schlecht abschneidet, und teilweise, warum es schnell ist.

**Pro Token ist Compass das schnellere Modell.** Auf der A4000, eine Anfrage gleichzeitig, dekodiert es 157 Tokens pro Sekunde gegenüber LFM3s 91. Das folgt aus dem kleineren Sprachmodell, und auf dem Rechner der Nutzer zählt das: Compass beantwortet eine Entscheidungsanfrage zum Seitenzustand im Browser auf einer RTX 5090 in etwa 0.94 Sekunden.

Wir haben LFM3s Thinking-Modus deaktiviert gelassen. Liquid berichtet höhere Werte mit aktiviertem Thinking (ChartQA 92.7, V* 86.4), um den Preis deutlich mehr generierter Tokens.

## Das sind allgemeine Benchmarks, nicht WebBrains Aufgaben

Die Suites von BenchKit testen allgemeine Vision- und Textfähigkeiten. WebBrains eigene Aufgaben sind enger gefasst: entscheiden, ob eine Seite eine erledigte Aufgabe zeigt, auf das richtige Element zeigen, das richtige Browser-Tool wählen. Compass wurde genau dafür getunt, und in unseren eigenen Auswertungen erzielt es 120 von 126 Punkten auf dem d1-Seitenzustandstest mit null falschen Abschlüssen und platziert 65.5% seiner Punkte innerhalb von 0.05 vom Ziel auf unserem Visual-Grounding-Set. Wir haben LFM3-VL-2B auf diesen Tests noch nicht laufen lassen, daher entscheidet dieser Beitrag nicht, welches Modell in WebBrain besser ist.

## Compass ist auch ein Entscheidungsmodell

Der größere Unterschied liegt darin, was jeder Checkpoint leistet. Compass ist ein VLD: dasselbe Modell, das Screenshots liest und Tools aufruft, beantwortet auch WebBrains Entscheidungsfragen. Es bewertet jede Option mit einem Ja/Nein-Verifikationsschritt plus einem kleinen Probe-Layer obendrauf, alles im Browser.

Liquid trennt diese Aufgaben. LFM3-VL-2B ist das Vision-Sprache-Chatmodell, und Entscheidungen kommen von einem separaten Checkpoint, [d1-2B](https://huggingface.co/LiquidAI/d1-2B), gebaut auf demselben LFM3-VL-2B-Backbone. Es liefert kalibrierte Wahrscheinlichkeiten für jede Option in einem Durchlauf, ohne Text zu generieren. Heute gibt es kein einzelnes Liquid-Modell, das beides kann.

Wir haben d1-2B ebenfalls laufen lassen, über llama.cpps Entscheidungs-Endpoint (`/v1/systemone`, Unterstützung noch im Pull Request [#31275](https://github.com/ggml-org/llama.cpp/pull/31275)), auf den vier Suites, die BenchKit im Entscheidungsmodus bewerten kann. Dieselben Aufgaben wie oben:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Suite</th><th class="num">d1-2B (Entscheidung)</th><th class="num">LFM3-VL-2B (Chat)</th><th class="num">Compass v5 (Chat)</th><th class="num">Kalibrierungsfehler</th><th class="num">Median-Latenz</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num win w-d1">80.7</td><td class="num">75.3</td><td class="num">73.7</td><td class="num">0.045</td><td class="num">119 ms</td></tr>
<tr><td>V* Bench</td><td class="num win w-d1">82.7</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td class="num">0.073</td><td class="num">1,930 ms</td></tr>
<tr><td>MMLU-Pro</td><td class="num">32.0</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td class="num">0.048</td><td class="num">130 ms</td></tr>
<tr><td>BANKING77</td><td class="num win w-d1">86.6</td><td class="num">38.0</td><td class="num">31.6</td><td class="num">0.058</td><td class="num">186 ms</td></tr>
</tbody>
</table>
</div>

Der beste Wert in jeder Zeile ist hervorgehoben. Bei V* Bench liegen d1-2B und LFM3-VL-2B innerhalb des 95%-Intervalls des jeweils anderen, daher sind beide markiert.

Das Auswählen aus vorgegebenen Optionen ist genau das, wofür d1 gebaut ist, und man sieht es. Bei BANKING77 müssen die Chatmodelle einen von 77 Intent-Namen exakt ausschreiben, während d1 nur eine auswählen muss. Seine Wahrscheinlichkeiten sind gut kalibriert, und eine Entscheidung dauert 120 bis 190 Millisekunden auf der A4000, etwa 1.9 Sekunden bei V*s großen Bildern. Gegen Chat-LFM3 verliert es bei MMLU-Pro, wo das Ausschreiben der Begründung hilft.

BenchKit kann Compass nicht in den Entscheidungsmodus versetzen, weil llama.cpp native Entscheidungsarchitekturen nur über diesen Endpoint bedient. Die Entscheidungszahlen von Compass stammen von unserem eigenen d1-Test oben.

## Was wir daraus mitnehmen

LFM3-VL-2B ist auf allgemeiner Vision und Text eine klar stärkere Basis als MiniCPM-V-4.7-1B, für etwa ein Viertel mehr Parameter und rund 60% der Dekodiergeschwindigkeit. Der Vorteil von Compass ist, dass es Entscheidungen bereits in dasselbe Modell integriert, was Liquids Lineup nicht tut.

Der nächste Schritt ist also, die beiden Ideen zu verschmelzen: **ein VLD auf LFM3-Basis**, LFM3-VL-2B feinabgestimmt nach dem Compass-Rezept (unsere Screenshot-Daten, der Compass-Text-Release und d1-Entscheidungsdaten). Wir werden das untersuchen, und wenn es auf unseren eigenen Entscheidungs-, Grounding- und Routing-Tests standhält und im Browser schnell genug läuft, rechnen wir damit, dass es nach dem Fine-Tuning WebBrains Standard-On-Device-Modell wird. Liquid veröffentlicht bereits einen ONNX-Build von LFM3-VL-2B, was beim WebGPU-Pfad hilft.

In der Zwischenzeit funktioniert LFM3-VL-2B bereits in WebBrain als lokales Modell über llama.cpp.

## Anhang: Diagramme

<figure class="bench-fig" id="chart-difference">
<h3>A. Differenz pro Suite</h3>
<figcaption>LFM3-VL-2B minus Compass v5 in Punkten, mit dem 95%-Intervall der Differenz pro Aufgabe. Rechts von der Null spricht für LFM3. Eine Suite ist nur dann ein Sieg, wenn ihr Intervall auf einer Seite der Null bleibt.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="tie"></i>Zu knapp entschieden</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 392" role="img" aria-label="LFM3-VL-2B minus Compass v5 pro Suite, mit 95%-Intervallen" xmlns="http://www.w3.org/2000/svg"><title>LFM3-VL-2B minus Compass v5 pro Suite, mit 95%-Intervallen</title>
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
<text class="tick" x="207.8" y="380" text-anchor="end">← Compass besser</text>
<text class="tick" x="223.8" y="380">LFM3 besser →</text>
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
<h3>B. Wert pro Suite</h3>
<figcaption>Genauigkeit von 100 für beide Modelle, mit 95%-Wilson-Intervallen. Die Zahlen rechts sind die beiden Werte.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 328" role="img" aria-label="Wert pro Suite für beide Modelle, mit 95%-Wilson-Intervallen" xmlns="http://www.w3.org/2000/svg"><title>Wert pro Suite für beide Modelle, mit 95%-Wilson-Intervallen</title>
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
<h3>C. Innerhalb der Vision-Suites</h3>
<figcaption>Die Kategorien, die OCRBench, ChartQA und V* Bench ausweisen, von 100. Innerhalb jeder Suite stehen die Zeilen, in denen Compass am weitesten zurückliegt, zuerst.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 566" role="img" aria-label="Werte pro Kategorie innerhalb von OCRBench, ChartQA und V* Bench für beide Modelle" xmlns="http://www.w3.org/2000/svg"><title>Werte pro Kategorie innerhalb von OCRBench, ChartQA und V* Bench für beide Modelle</title>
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
<text class="lab" x="0" y="44.5">Handschriftliche Matheaufgaben</text>
<rect class="f-lfm3" x="206.0" y="30.0" width="327.6" height="9" rx="3"/>
<text class="val" x="538.6" y="38.0">70.0</text>
<rect class="f-compass" x="206.0" y="42.0" width="215.3" height="9" rx="3"/>
<text class="val" x="426.3" y="50.0">46.0</text>
<text class="lab" x="0" y="77.5">Dokumentfragen</text>
<rect class="f-lfm3" x="206.0" y="63.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="71.0">80.0</text>
<rect class="f-compass" x="206.0" y="75.0" width="306.5" height="9" rx="3"/>
<text class="val" x="517.5" y="83.0">65.5</text>
<text class="lab" x="0" y="110.5">Extraktion von Schlüsselinformationen</text>
<rect class="f-lfm3" x="206.0" y="96.0" width="369.7" height="9" rx="3"/>
<text class="val" x="580.7" y="104.0">79.0</text>
<rect class="f-compass" x="206.0" y="108.0" width="301.9" height="9" rx="3"/>
<text class="val" x="512.9" y="116.0">64.5</text>
<text class="lab" x="0" y="143.5">Nicht-semantischer Text</text>
<rect class="f-lfm3" x="206.0" y="129.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="137.0">88.0</text>
<rect class="f-compass" x="206.0" y="141.0" width="365.0" height="9" rx="3"/>
<text class="val" x="576.0" y="149.0">78.0</text>
<text class="lab" x="0" y="176.5">Handschrift</text>
<rect class="f-lfm3" x="206.0" y="162.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="170.0">80.0</text>
<rect class="f-compass" x="206.0" y="174.0" width="337.0" height="9" rx="3"/>
<text class="val" x="548.0" y="182.0">72.0</text>
<text class="lab" x="0" y="209.5">Normaler Text</text>
<rect class="f-lfm3" x="206.0" y="195.0" width="449.3" height="9" rx="3"/>
<text class="val" x="660.3" y="203.0">96.0</text>
<rect class="f-compass" x="206.0" y="207.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="215.0">90.0</text>
<text class="lab" x="0" y="242.5">Irregulärer Text</text>
<rect class="f-lfm3" x="206.0" y="228.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="236.0">90.0</text>
<rect class="f-compass" x="206.0" y="240.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="248.0">90.0</text>
<text class="lab" x="0" y="275.5">Szenentext-Fragen</text>
<rect class="f-lfm3" x="206.0" y="261.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="269.0">82.5</text>
<rect class="f-compass" x="206.0" y="273.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="281.0">82.5</text>
<text class="lab" x="0" y="308.5">Ziffernfolgen</text>
<rect class="f-lfm3" x="206.0" y="294.0" width="402.5" height="9" rx="3"/>
<text class="val" x="613.5" y="302.0">86.0</text>
<rect class="f-compass" x="206.0" y="306.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="314.0">88.0</text>
<text class="lab" x="0" y="341.5">Künstlerischer Text</text>
<rect class="f-lfm3" x="206.0" y="327.0" width="393.1" height="9" rx="3"/>
<text class="val" x="604.1" y="335.0">84.0</text>
<rect class="f-compass" x="206.0" y="339.0" width="430.6" height="9" rx="3"/>
<text class="val" x="641.6" y="347.0">92.0</text>
<text class="grp" x="0" y="374">ChartQA</text>
<text class="lab" x="0" y="398.5">Maschinell erzeugte Fragen</text>
<rect class="f-lfm3" x="206.0" y="384.0" width="440.9" height="9" rx="3"/>
<text class="val" x="651.9" y="392.0">94.2</text>
<rect class="f-compass" x="206.0" y="396.0" width="348.2" height="9" rx="3"/>
<text class="val" x="559.2" y="404.0">74.4</text>
<text class="lab" x="0" y="431.5">Menschlich formulierte Fragen</text>
<rect class="f-lfm3" x="206.0" y="417.0" width="326.7" height="9" rx="3"/>
<text class="val" x="537.7" y="425.0">69.8</text>
<rect class="f-compass" x="206.0" y="429.0" width="265.8" height="9" rx="3"/>
<text class="val" x="476.8" y="437.0">56.8</text>
<text class="grp" x="0" y="464">V* Bench</text>
<text class="lab" x="0" y="488.5">Objektattribute</text>
<rect class="f-lfm3" x="206.0" y="474.0" width="386.6" height="9" rx="3"/>
<text class="val" x="597.6" y="482.0">82.6</text>
<rect class="f-compass" x="206.0" y="486.0" width="313.6" height="9" rx="3"/>
<text class="val" x="524.6" y="494.0">67.0</text>
<text class="lab" x="0" y="521.5">Relative Position</text>
<rect class="f-lfm3" x="206.0" y="507.0" width="351.0" height="9" rx="3"/>
<text class="val" x="562.0" y="515.0">75.0</text>
<rect class="f-compass" x="206.0" y="519.0" width="295.8" height="9" rx="3"/>
<text class="val" x="506.8" y="527.0">63.2</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-decisions">
<h3>D. d1-2B im Entscheidungsmodus</h3>
<figcaption>Liquids Entscheidungsmodell neben beiden Chatmodellen auf denselben Aufgaben, von 100.</figcaption>
<div class="bench-legend"><span><i class="d1"></i>d1-2B (Entscheidungsmodus)</span><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 240" role="img" aria-label="d1-2B im Entscheidungsmodus neben LFM3-VL-2B und Compass v5 im Chat-Modus" xmlns="http://www.w3.org/2000/svg"><title>d1-2B im Entscheidungsmodus neben LFM3-VL-2B und Compass v5 im Chat-Modus</title>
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
