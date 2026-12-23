---
title: >
  WebBrain Compass Tiny v2: klein model, scherper toolrouting
slug: webbrain-compass-v2
sortOrder: -283
date: 2026-09-10
readTime: 2 min read
description: >
  Maak kennis met WebBrain Compass Tiny v2, ons toolrouting-model gebaseerd op MiniCPM5-2B. Vergelijk de resultaten van het samengevoegde BF16-model met 11 andere modellen, waaronder grotere referentiemodellen.
excerpt: >
  Compass Tiny v2, gebouwd op MiniCPM5-2B, behaalt 16 exacte acties en 41 toolfamily-overeenkomsten uit 89 scenario's. Een veelbelovende stap richting integratie in WebBrain.
titleTag: >
  WebBrain Compass Tiny v2: toolrouting op basis van MiniCPM5 - WebBrain-blog
ogTitle: >
  Maak kennis met WebBrain Compass Tiny v2
ogDescription: >
  Een klein, gespecialiseerd toolrouting-model: 16/89 exacte acties en 41/89 toolfamily-overeenkomsten in onze Compact-routingbenchmark.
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
  **Maak kennis met WebBrain Compass Tiny v2**, ons nieuwe kleine model voor het kiezen van WebBrain-browsertools en hun argumenten. Gebouwd op MiniCPM5-2B toont het een aanzienlijke verbetering in routing ten opzichte van zijn basis. Naar verwachting nemen we het binnenkort op in WebBrain, onder voorbehoud van runtime-validatie en releasecontroles.
---

## Een gerichte upgrade

Compass Tiny v2 is een LoRA-finetune van [MiniCPM5-2B van OpenBMB](https://huggingface.co/openbmb/MiniCPM5-2B), met circa 2.6B parameters. We hebben het één epoch getraind op 7,311 beoordeelde voorbeelden, waarvan 213 apart zijn gehouden voor validatie. Zijn taak is gespecialiseerde toolrouting—not het vervangen van een generalistische planner.

Ten opzichte van de afzonderlijk geteste basis gaat het samengevoegde BF16-model van **9 naar 16 exacte acties** en van **21 naar 41 toolfamily-overeenkomsten**. De dekking van gestructureerde calls daalt van 96 naar 94 van de 100.

## Eén vergelijking, alle modellen

Gesorteerd op strikte exacte actie, daarna op losse overeenkomst. Grotere Qwen-modellen zijn opgenomen als referentiepunt. Beide balkkolommen gebruiken dezelfde schaal van 0–89.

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
<thead><tr><th scope="col">Model</th><th scope="col">Parameters</th><th scope="col">Gestructureerde calls</th><th scope="col">Strikte exacte actie</th><th scope="col">Losse toolfamily-overeenkomst</th><th scope="col">Percentage losse matches</th></tr></thead>
<tbody>
<tr><th scope="row">Qwen3.8-27B</th><td>27B</td><td>99<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:19.1011%"></i><b>17<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:43.8202%"></i><b>39<span class="denom"> / 89</span></b></span></td><td>43.8%</td></tr>
<tr class="compass"><th scope="row">WebBrain Compass Tiny v2<small>Samengevoegd BF16 · nieuw</small></th><td>~2.6B</td><td>94<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:46.0674%"></i><b>41<span class="denom"> / 89</span></b></span></td><td>46.1%</td></tr>
<tr><th scope="row">Qwen3.5-4B</th><td>4B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:40.4494%"></i><b>36<span class="denom"> / 89</span></b></span></td><td>40.4%</td></tr>
<tr><th scope="row">Gemma 4 E4B</th><td>7.5B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:48.3146%"></i><b>43<span class="denom"> / 89</span></b></span></td><td>48.3%</td></tr>
<tr><th scope="row">Qwen3.6-35B-A3B</th><td>35B A3B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">Nanbeige4.2-3B</th><td>4.2B gerapporteerd</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:14.6067%"></i><b>13<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:41.5730%"></i><b>37<span class="denom"> / 89</span></b></span></td><td>41.6%</td></tr>
<tr><th scope="row">Gemma 4 12B QAT</th><td>12B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:13.4831%"></i><b>12<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
<tr><th scope="row">Qwen3.5-2B</th><td>2B</td><td>92<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:12.3596%"></i><b>11<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:31.4607%"></i><b>28<span class="denom"> / 89</span></b></span></td><td>31.5%</td></tr>
<tr class="base"><th scope="row">MiniCPM5-2B basis<small>De basis van Compass Tiny v2</small></th><td>~2.6B</td><td>96<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:10.1124%"></i><b>9<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:23.5955%"></i><b>21<span class="denom"> / 89</span></b></span></td><td>23.6%</td></tr>
<tr><th scope="row">Gemma 4 E2B</th><td>4.6B</td><td>74<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:8.9888%"></i><b>8<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:50.5618%"></i><b>45<span class="denom"> / 89</span></b></span></td><td>50.6%</td></tr>
<tr><th scope="row">WebBrain Compass Tiny v1</th><td>2.6B</td><td>81<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">LFM2.5-2.6B basis</th><td>2.6B</td><td>80<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
</tbody>
</table>
</div>
<figcaption id="compass-chart-caption">100 prompts in de eerste beurt; 89 gescorede scenario's voor de volgende actie. Strikt vereist het referentietool en de argumenten. Los geeft ook credit aan overeenkomsten alleen op naam en equivalente terminale proza. Gestructureerde calls meten formaat, niet correctheid. Balken tonen aantallen, niet succes van uitgevoerde browsertaken. Scroll de grafiek op smalle schermen opzij.</figcaption>
</figure>

Compass Tiny v2 zit in deze runs één exacte match achter Qwen3.8-27B en twee toolfamily-matches ervoor—een veelbelovend resultaat met ongeveer een tiende van het aantal parameters, geen claim van algemene capaciteit op 27B-niveau.

## Wat er als volgende komt

De [BF16-researchpreview](https://huggingface.co/webbrain-one/webbrain-compass-tiny-v2) is privé op Hugging Face. Werk aan ONNX-compatibiliteit is gaande; integratie is gepland, niet uitgebracht. Runtime-controles en licentievrijgave van de trainingsgegevens blijven vereist.

De resultaten combineren onze [eerdere vergelijking](/blog/compact-tool-routing-models-compared), de afzonderlijke MiniCPM5-basisrun van de auteur en de [samengevoegde BF16-run en opgeslagen resultaten](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/webbrain-compass-v2-bf16-20260910.md) van Compass Tiny v2. Backends en precisie verschillen; dit is geen gecontroleerde vergelijking van snelheid. Browseracties zijn niet uitgevoerd. Compass Tiny v2 behield één ongeldige XML-respons en miste onze eerdere adapter-relatieve doelstelling voor losse matches (41 versus 43), dus het blijft experimenteel.

Tags: #WebBrain #CompassTinyV2 #MiniCPM5 #ToolCalling #LocalAI
