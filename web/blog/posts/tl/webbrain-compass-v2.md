---
title: >
  WebBrain Compass Tiny v2: maliit na model, mas matulis na tool routing
slug: webbrain-compass-v2
sortOrder: -283
date: 2026-09-10
readTime: 2 min read
description: >
  Kilalanin ang WebBrain Compass Tiny v2, ang aming tool-routing model na batay sa MiniCPM5-2B. Ihambing ang mga resulta ng merged BF16 nito sa 11 iba pang model, kabilang ang mas malalaking reference model.
excerpt: >
  Itinatagay sa MiniCPM5-2B, umaabot ang Compass Tiny v2 sa 16 eksaktong aksyon at 41 tool-family match sa 89 senaryo. Isang nangangakong hakbang patungong integrasyon ng WebBrain.
titleTag: >
  WebBrain Compass Tiny v2: maliit na model, mas matulis na tool routing - WebBrain Blog
ogTitle: >
  Kilalanin ang WebBrain Compass Tiny v2
ogDescription: >
  Isang maliit at espesyalisadong tool-routing model: 16/89 eksaktong aksyon at 41/89 tool-family match sa aming Compact routing benchmark.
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
  **Kilalanin ang WebBrain Compass Tiny v2**, ang aming bagong maliit na model para sa pagpili ng mga browser tool ng WebBrain at ng kanilang mga argumento. Itinatagay sa MiniCPM5-2B, ipinapakita nito ang malaking pagbuti ng routing kumpara sa base nito. Inaasahan naming isama ito sa WebBrain sa lalong madaling panahon, nakadepende sa runtime validation at release checks.
---

## Isang nakatuong upgrade

Ang Compass Tiny v2 ay isang LoRA fine-tune ng [MiniCPM5-2B ng OpenBMB](https://huggingface.co/openbmb/MiniCPM5-2B), mga 2.6B parameter. Sinanay namin ito sa isang epoch sa 7,311 nasuring halimbawa, may 213 iniwan para sa validation. Ang trabaho nito ay espesyalisadong tool routing—hindi pamalit sa general-purpose planner.

Kumpara sa hiwalay na sinuriyang base, ang merged BF16 model ay gumalaw mula **9 hanggang 16 eksaktong aksyon** at mula **21 hanggang 41 tool-family match**. Ang structured-call coverage ay bumaba mula 96 hanggang 94 sa 100.

## Isang paghahambing, lahat ng model

Inayos ayon sa mahigpit na eksaktong aksyon, pagkatapos ayon sa loose match. Kasama ang mas malalaking Qwen model bilang mga reference point. Parehong gumagamit ang mga bar column ng iisang 0–89 na scale.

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
<thead><tr><th scope="col">Model</th><th scope="col">Parameter</th><th scope="col">Mga structured call</th><th scope="col">Mahigpit na eksaktong aksyon</th><th scope="col">Loose na tool-family match</th><th scope="col">Loose na rate</th></tr></thead>
<tbody>
<tr><th scope="row">Qwen3.8-27B</th><td>27B</td><td>99<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:19.1011%"></i><b>17<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:43.8202%"></i><b>39<span class="denom"> / 89</span></b></span></td><td>43.8%</td></tr>
<tr class="compass"><th scope="row">WebBrain Compass Tiny v2<small>Merged BF16 · bago</small></th><td>~2.6B</td><td>94<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:46.0674%"></i><b>41<span class="denom"> / 89</span></b></span></td><td>46.1%</td></tr>
<tr><th scope="row">Qwen3.5-4B</th><td>4B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:40.4494%"></i><b>36<span class="denom"> / 89</span></b></span></td><td>40.4%</td></tr>
<tr><th scope="row">Gemma 4 E4B</th><td>7.5B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:48.3146%"></i><b>43<span class="denom"> / 89</span></b></span></td><td>48.3%</td></tr>
<tr><th scope="row">Qwen3.6-35B-A3B</th><td>35B A3B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">Nanbeige4.2-3B</th><td>4.2B na-ulat</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:14.6067%"></i><b>13<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:41.5730%"></i><b>37<span class="denom"> / 89</span></b></span></td><td>41.6%</td></tr>
<tr><th scope="row">Gemma 4 12B QAT</th><td>12B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:13.4831%"></i><b>12<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
<tr><th scope="row">Qwen3.5-2B</th><td>2B</td><td>92<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:12.3596%"></i><b>11<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:31.4607%"></i><b>28<span class="denom"> / 89</span></b></span></td><td>31.5%</td></tr>
<tr class="base"><th scope="row">MiniCPM5-2B base<small>Base ng Compass Tiny v2</small></th><td>~2.6B</td><td>96<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:10.1124%"></i><b>9<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:23.5955%"></i><b>21<span class="denom"> / 89</span></b></span></td><td>23.6%</td></tr>
<tr><th scope="row">Gemma 4 E2B</th><td>4.6B</td><td>74<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:8.9888%"></i><b>8<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:50.5618%"></i><b>45<span class="denom"> / 89</span></b></span></td><td>50.6%</td></tr>
<tr><th scope="row">WebBrain Compass Tiny v1</th><td>2.6B</td><td>81<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">LFM2.5-2.6B base</th><td>2.6B</td><td>80<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
</tbody>
</table>
</div>
<figcaption id="compass-chart-caption">100 unang-turn prompt; 89 sinuring next-action scenario. Hinihiling ng strict ang reference tool at mga argumento. Binibigyan din ng credit ng loose ang match sa pangalan lamang at katumbas na terminal prose. Sinusukat ng structured calls ang format, hindi katumpakan. Ipinapakita ng mga bar ang bilang, hindi tagumpay ng isinagawang browser task. Sa makitid na screen, i-scroll ang chart pahalang.</figcaption>
</figure>

Isang eksaktong match lang ang libak ng Compass Tiny v2 sa Qwen3.8-27B at dalawang tool-family match ang nauna sa mga run na ito—isang nangangakong resulta sa mga isang-kapat na bilang ng parameter, hindi isang claim ng pangkalahatang kakayahan sa antas ng 27B.

## Ano ang susunod

Ang [BF16 research preview](https://huggingface.co/webbrain-one/webbrain-compass-tiny-v2) ay private sa Hugging Face. Kasalukuyan ang trabaho sa ONNX compatibility; nakaplano ang integrasyon, hindi pa naipalabas. Nanatiling mga prerequisite ang runtime checks at clearance ng training-data licensing.

Pinagsama ang mga resulta mula sa [aming naunang paghahambing](/blog/compact-tool-routing-models-compared), sa hiwalay na MiniCPM5 base run ng may-akda, at sa [merged BF16 run at mga naka-save na resulta](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/webbrain-compass-v2-bf16-20260910.md) ng Compass Tiny v2. Magkakaiba ang backends at precision; hindi ito controlled speed comparison. Hindi isinagawa ang mga browser action. Nanatili sa Compass Tiny v2 ang isang malformed-XML response at hindi naabot ang aming naunang adapter-relative loose-match target (41 kaysa 43), kaya nanatiling experimental ito.

Mga tag: #WebBrain #CompassTinyV2 #MiniCPM5 #ToolCalling #LocalAI
