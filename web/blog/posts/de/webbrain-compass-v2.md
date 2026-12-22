---
title: >
  WebBrain Compass Tiny v2: kleines Modell, präziseres Tool-Routing
slug: webbrain-compass-v2
sortOrder: -283
date: 2026-09-10
readTime: 2 min read
description: >
  Lernen Sie WebBrain Compass Tiny v2 kennen, unser Tool-Routing-Modell auf Basis von MiniCPM5-2B. Vergleichen Sie die Ergebnisse des gemergten BF16-Modells mit 11 anderen Modellen, einschließlich größerer Referenzmodelle.
excerpt: >
  Auf Basis von MiniCPM5-2B erreicht Compass Tiny v2 16 exakte Aktionen und 41 Tool-Family-Übereinstimmungen von 89 Szenarien. Ein vielversprechender Schritt Richtung WebBrain-Integration.
titleTag: >
  WebBrain Compass Tiny v2: Tool-Routing auf Basis von MiniCPM5 - WebBrain-Blog
ogTitle: >
  Lernen Sie WebBrain Compass Tiny v2 kennen
ogDescription: >
  Ein kleines, spezialisiertes Tool-Routing-Modell: 16/89 exakte Aktionen und 41/89 Tool-Family-Übereinstimmungen in unserem Compact-Routing-Benchmark.
author: Emre Sokullu
authorUrl: https://emresokullu.com
keywords:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
  - tool calling
  - browser agent benchmark
  - local AI
tags:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
html: true
lede: >
  **Lernen Sie WebBrain Compass Tiny v2 kennen**, unser neues kleines Modell für die Auswahl von WebBrain-Browser-Tools und deren Argumenten. Auf Basis von MiniCPM5-2B zeigt es eine erhebliche Verbesserung des Routings gegenüber seiner Basis. Wir erwarten, es bald in WebBrain aufzunehmen, vorbehaltlich Runtime-Validierung und Release-Prüfungen.
---

## Ein fokussiertes Upgrade

Compass Tiny v2 ist ein LoRA-Fine-Tune von [MiniCPM5-2B von OpenBMB](https://huggingface.co/openbmb/MiniCPM5-2B) mit etwa 2.6B Parametern. Wir haben es für eine Epoche auf 7,311 geprüften Beispielen trainiert, wobei 213 für die Validierung zurückgehalten wurden. Seine Aufgabe ist spezialisiertes Tool-Routing—not ein Ersatz für einen universellen Planer.

Gegen die separat getestete Basis steigt das gemergte BF16-Modell von **9 auf 16 exakte Aktionen** und von **21 auf 41 Tool-Family-Übereinstimmungen**. Die Abdeckung strukturierter Calls sinkt von 96 auf 94 von 100.

## Ein Vergleich, alle Modelle

Sortiert nach strikter exakter Aktion, dann nach loser Übereinstimmung. Größere Qwen-Modelle sind als Referenzpunkte enthalten. Beide Balkenspalten nutzen dieselbe Skala von 0–89.

<figure class="compass-comparison" aria-labelledby="compass-chart-caption">
<style>
.compass-comparison { margin: 24px 0; }
.compass-comparison .chart-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: 10px; }
.compass-comparison .chart-scroll:focus-visible { outline: 2px solid var(--accent2); outline-offset: 4px; }
.compass-comparison table { min-width: 900px; margin: 0; font-variant-numeric: tabular-nums; }
.compass-comparison th, .compass-comparison td { vertical-align: middle; padding: 12px 10px; }
.compass-comparison thead th { text-transform: none; line-height: 1.4; font-size: 12px; }
.compass-comparison tbody th { color: var(--text); font-size: 13px; font-weight: 500; text-transform: none; background: transparent; min-width: 208px; }
.compass-comparison tbody tr:last-child > * { border-bottom: 0; }
.compass-comparison td { font-size: 13px; white-space: nowrap; }
.compass-comparison .compass > * { background: color-mix(in srgb, var(--accent) 14%, transparent); }
.compass-comparison .compass th { font-weight: 750; border-left: 3px solid var(--accent2); }
.compass-comparison .base th { border-left: 3px solid var(--text-dim); }
.compass-comparison small { display: block; font-size: 11px; font-weight: 400; color: var(--text-dim); margin-top: 3px; }
.compass-comparison .denom { color: var(--text-dim); font-weight: 400; }
.compass-comparison .score { position: relative; display: block; width: 150px; height: 28px; background: var(--tint-soft-2); }
.compass-comparison .score i { display: block; position: absolute; inset: 0 auto 0 0; background: color-mix(in srgb, var(--accent2) 30%, transparent); border-right: 2px solid var(--accent2); }
.compass-comparison .score.loose i { background: color-mix(in srgb, #249ca3 24%, transparent); border-color: #249ca3; }
.compass-comparison .score b { position: relative; display: block; padding: 3px 8px; color: var(--text); font-weight: 600; }
.compass-comparison figcaption { color: var(--text-dim); font-size: 12px; line-height: 1.6; margin-top: 12px; }
@media (min-width: 1140px) { .compass-comparison { width: 1060px; margin-left: calc((100% - 1060px) / 2); } }
</style>
<div class="chart-scroll" role="region" tabindex="0" aria-label="Model comparison chart; scroll horizontally to see all columns">
<table>
<thead><tr><th scope="col">Modell</th><th scope="col">Parameter</th><th scope="col">Strukturierte Calls</th><th scope="col">Strenge exakte Aktion</th><th scope="col">Lose Tool-Family-Übereinstimmung</th><th scope="col">Lose Quote</th></tr></thead>
<tbody>
<tr><th scope="row">Qwen3.8-27B</th><td>27B</td><td>99<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:19.1011%"></i><b>17<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:43.8202%"></i><b>39<span class="denom"> / 89</span></b></span></td><td>43.8%</td></tr>
<tr class="compass"><th scope="row">WebBrain Compass Tiny v2<small>Gemergtes BF16 · neu</small></th><td>~2.6B</td><td>94<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:46.0674%"></i><b>41<span class="denom"> / 89</span></b></span></td><td>46.1%</td></tr>
<tr><th scope="row">Qwen3.5-4B</th><td>4B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:40.4494%"></i><b>36<span class="denom"> / 89</span></b></span></td><td>40.4%</td></tr>
<tr><th scope="row">Gemma 4 E4B</th><td>7.5B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:48.3146%"></i><b>43<span class="denom"> / 89</span></b></span></td><td>48.3%</td></tr>
<tr><th scope="row">Qwen3.6-35B-A3B</th><td>35B A3B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">Nanbeige4.2-3B</th><td>4.2B angegeben</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:14.6067%"></i><b>13<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:41.5730%"></i><b>37<span class="denom"> / 89</span></b></span></td><td>41.6%</td></tr>
<tr><th scope="row">Gemma 4 12B QAT</th><td>12B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:13.4831%"></i><b>12<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
<tr><th scope="row">Qwen3.5-2B</th><td>2B</td><td>92<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:12.3596%"></i><b>11<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:31.4607%"></i><b>28<span class="denom"> / 89</span></b></span></td><td>31.5%</td></tr>
<tr class="base"><th scope="row">MiniCPM5-2B-Basis<small>Die Basis von Compass Tiny v2</small></th><td>~2.6B</td><td>96<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:10.1124%"></i><b>9<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:23.5955%"></i><b>21<span class="denom"> / 89</span></b></span></td><td>23.6%</td></tr>
<tr><th scope="row">Gemma 4 E2B</th><td>4.6B</td><td>74<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:8.9888%"></i><b>8<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:50.5618%"></i><b>45<span class="denom"> / 89</span></b></span></td><td>50.6%</td></tr>
<tr><th scope="row">WebBrain Compass Tiny v1</th><td>2.6B</td><td>81<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">LFM2.5-2.6B-Basis</th><td>2.6B</td><td>80<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
</tbody>
</table>
</div>
<figcaption id="compass-chart-caption">100 Prompts im ersten Turn; 89 bewertete Next-Action-Szenarien. Strikt verlangt das Referenz-Tool und die Argumente. Lose berücksichtigt auch Übereinstimmungen allein nach Namen und gleichwertige Terminprosa. Strukturierte Calls messen das Format, nicht die Korrektheit. Balken zeigen Anzahlen, nicht den Erfolg ausgeführter Browser-Aufgaben. Scrollen Sie die Grafik auf schmalen Bildschirmen seitwärts.</figcaption>
</figure>

Compass Tiny v2 liegt in diesen Läufen eine exakte Übereinstimmung hinter Qwen3.8-27B und zwei Tool-Family-Übereinstimmungen davor—ein vielversprechendes Ergebnis bei etwa einem Zehntel der Parameterzahl, kein Anspruch auf allgemeine Fähigkeiten auf 27B-Niveau.

## Was als Nächstes kommt

Die [BF16-Research-Vorschau](https://huggingface.co/webbrain-one/webbrain-compass-tiny-v2) ist privat auf Hugging Face. Arbeiten an der ONNX-Kompatibilität laufen; die Integration ist geplant, nicht ausgeliefert. Runtime-Prüfungen und die Klärung der Lizenzierung der Trainingsdaten bleiben Voraussetzungen.

Die Ergebnisse kombinieren unseren [früheren Vergleich](/blog/compact-tool-routing-models-compared), den separaten Basislauf von MiniCPM5 durch den Autor und die [gemergte BF16-Ausführung und gespeicherten Ergebnisse](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/webbrain-compass-v2-bf16-20260910.md) von Compass Tiny v2. Backends und Präzision unterscheiden sich; dies ist kein kontrollierter Geschwindigkeitsvergleich. Browser-Aktionen wurden nicht ausgeführt. Compass Tiny v2 behielt eine fehlerhafte XML-Antwort und verfehlte unser früheres adapterrelatives Ziel für lose Übereinstimmungen (41 gegenüber 43), daher bleibt es experimentell.

Schlagwörter: #WebBrain #CompassTinyV2 #MiniCPM5 #ToolCalling #LocalAI
