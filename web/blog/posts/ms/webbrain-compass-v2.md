---
title: >
  WebBrain Compass Tiny v2: model kecil, penghalaan alat lebih tajam
slug: webbrain-compass-v2
sortOrder: -283
date: 2026-09-10
readTime: 2 min read
description: >
  Kenali WebBrain Compass Tiny v2, model penghalaan alat kami yang berasaskan MiniCPM5-2B. Bandingkan keputusan BF16 gabungannya dengan 11 model lain, termasuk model rujukan yang lebih besar.
excerpt: >
  Dibina atas MiniCPM5-2B, Compass Tiny v2 mencapai 16 tindakan tepat dan 41 padanan keluarga alat daripada 89 senario. Satu langkah menjanjikan ke arah integrasi WebBrain.
titleTag: >
  WebBrain Compass Tiny v2: model kecil, penghalaan alat lebih tajam - Blog WebBrain
ogTitle: >
  Kenali WebBrain Compass Tiny v2
ogDescription: >
  Model penghalaan alat yang kecil dan khusus: 16/89 tindakan tepat dan 41/89 padanan keluarga alat dalam penanda aras penghalaan Compact kami.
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
  **Kenali WebBrain Compass Tiny v2**, model kecil baharu kami untuk memilih alat pelayar WebBrain dan hujah-hujahnya. Dibina atas MiniCPM5-2B, ia menunjukkan peningkatan penghalaan yang ketara berbanding model asasnya. Kami menjangka ia disepadukan ke dalam WebBrain tidak lama lagi, tertakluk kepada pengesahan waktu jalan dan semakan keluaran.
---

## Peningkatan tertumpu

Compass Tiny v2 ialah fine-tune LoRA bagi [MiniCPM5-2B OpenBMB](https://huggingface.co/openbmb/MiniCPM5-2B), dengan kira-kira 2.6B parameter. Kami melatihnya selama satu epoch atas 7,311 contoh yang disemak, dengan 213 diketepikan untuk pengesahan. Perannya ialah penghalaan alat khusus—bukan menggantikan perencana tujuan umum.

Berbanding model asas yang diuji secara berasingan, model BF16 gabungan bergerak daripada **9 kepada 16 tindakan tepat** dan **21 kepada 41 padanan keluarga alat**. Liputan panggilan berstruktur tergelincir daripada 96 kepada 94 daripada 100.

## Satu perbandingan, semua model

Diisih mengikut tindakan tepat ketat, kemudian padanan longgar. Model Qwen yang lebih besar disertakan sebagai titik rujukan. Kedua-dua lajur bar menggunakan skala 0–89 yang sama.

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
<thead><tr><th scope="col">Model</th><th scope="col">Parameter</th><th scope="col">Panggilan berstruktur</th><th scope="col">Tindakan tepat ketat</th><th scope="col">Padanan keluarga alat longgar</th><th scope="col">Kadar longgar</th></tr></thead>
<tbody>
<tr><th scope="row">Qwen3.8-27B</th><td>27B</td><td>99<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:19.1011%"></i><b>17<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:43.8202%"></i><b>39<span class="denom"> / 89</span></b></span></td><td>43.8%</td></tr>
<tr class="compass"><th scope="row">WebBrain Compass Tiny v2<small>BF16 gabungan · baharu</small></th><td>~2.6B</td><td>94<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:46.0674%"></i><b>41<span class="denom"> / 89</span></b></span></td><td>46.1%</td></tr>
<tr><th scope="row">Qwen3.5-4B</th><td>4B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:40.4494%"></i><b>36<span class="denom"> / 89</span></b></span></td><td>40.4%</td></tr>
<tr><th scope="row">Gemma 4 E4B</th><td>7.5B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:48.3146%"></i><b>43<span class="denom"> / 89</span></b></span></td><td>48.3%</td></tr>
<tr><th scope="row">Qwen3.6-35B-A3B</th><td>35B A3B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">Nanbeige4.2-3B</th><td>4.2B dilaporkan</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:14.6067%"></i><b>13<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:41.5730%"></i><b>37<span class="denom"> / 89</span></b></span></td><td>41.6%</td></tr>
<tr><th scope="row">Gemma 4 12B QAT</th><td>12B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:13.4831%"></i><b>12<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
<tr><th scope="row">Qwen3.5-2B</th><td>2B</td><td>92<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:12.3596%"></i><b>11<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:31.4607%"></i><b>28<span class="denom"> / 89</span></b></span></td><td>31.5%</td></tr>
<tr class="base"><th scope="row">MiniCPM5-2B asas<small>Model asas Compass Tiny v2</small></th><td>~2.6B</td><td>96<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:10.1124%"></i><b>9<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:23.5955%"></i><b>21<span class="denom"> / 89</span></b></span></td><td>23.6%</td></tr>
<tr><th scope="row">Gemma 4 E2B</th><td>4.6B</td><td>74<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:8.9888%"></i><b>8<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:50.5618%"></i><b>45<span class="denom"> / 89</span></b></span></td><td>50.6%</td></tr>
<tr><th scope="row">WebBrain Compass Tiny v1</th><td>2.6B</td><td>81<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">LFM2.5-2.6B asas</th><td>2.6B</td><td>80<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
</tbody>
</table>
</div>
<figcaption id="compass-chart-caption">100 prompt giliran pertama; 89 senario tindakan seterusnya dinilai. Kategori ketat memerlukan alat rujukan dan hujah-hujahnya. Kategori longgar juga memberi kredit kepada padanan nama sahaja dan prosa terminal yang setara. Panggilan berstruktur mengukur format, bukan ketepatan. Bar menunjukkan kiraan, bukan kejayaan tugas pelayar yang dilaksanakan. Pada skrin sempit, tatal carta ke sisi.</figcaption>
</figure>

Compass Tiny v2 berada satu padanan tepat di belakang Qwen3.8-27B dan dua padanan keluarga alat di hadapan dalam larian ini—satu keputusan menjanjikan pada kira-kira satu persepuluh bilangan parameter, bukan dakwaan keupayaan aras 27B secara umum.

## Apa seterusnya

[Pratonton kajian BF16](https://huggingface.co/webbrain-one/webbrain-compass-tiny-v2) itu bersifat peribadi di Hugging Face. Kerja keserasian ONNX sedang berjalan; integrasi dirancang, belum dikeluarkan. Semakan waktu jalan dan pelepasan lesen data latihan kekal sebagai prasyarat.

Keputusan ini menggabungkan [perbandingan terdahulu](/blog/compact-tool-routing-models-compared) kami, larian asas MiniCPM5 berasingan oleh penulis, dan [larian BF16 gabungan serta keputusan yang disimpan](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/webbrain-compass-v2-bf16-20260910.md) bagi Compass Tiny v2. Bahagian belakang dan presisi berbeza; ini bukan perbandingan kelajuan terkawal. Tindakan pelayar tidak dilaksanakan. Compass Tiny v2 masih mempunyai satu respons XML rosak format dan terlepas sasaran padanan longgar relatif adapter kami yang terdahulu (41 berbanding 43), jadi ia kekal eksperimental.

Tag: #WebBrain #CompassTinyV2 #MiniCPM5 #ToolCalling #LocalAI
