---
title: >
  WebBrain Compass Tiny v2: model kecil, routing alat lebih tajam
slug: webbrain-compass-v2
sortOrder: -283
date: 2026-09-10
readTime: 2 min read
description: >
  Kenalkan WebBrain Compass Tiny v2, model routing alat kami berbasis MiniCPM5-2B. Bandingkan hasil BF16 gabungannya dengan 11 model lain, termasuk model referensi yang lebih besar.
excerpt: >
  Dibangun di atas MiniCPM5-2B, Compass Tiny v2 mencapai 16 aksi tepat dan 41 kecocokan keluarga alat dari 89 skenario. Langkah menjanjikan menuju integrasi WebBrain.
titleTag: >
  WebBrain Compass Tiny v2: Routing Berbasis MiniCPM5 - Blog WebBrain
ogTitle: >
  Kenalkan WebBrain Compass Tiny v2
ogDescription: >
  Model routing alat yang kecil dan terspesialisasi: 16/89 aksi tepat dan 41/89 kecocokan keluarga alat pada benchmark routing Compact kami.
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
  **Kenalkan WebBrain Compass Tiny v2**, model kecil baru kami untuk memilih alat browser WebBrain beserta argumennya. Dibangun di atas MiniCPM5-2B, model ini menunjukkan perbaikan routing yang signifikan dibanding model dasarnya. Kami berencana memasukkannya ke WebBrain segera, dengan syarat validasi runtime dan pemeriksaan rilis.
---

## Peningkatan yang terfokus

Compass Tiny v2 adalah fine-tune LoRA dari [MiniCPM5-2B milik OpenBMB](https://huggingface.co/openbmb/MiniCPM5-2B), dengan sekitar 2.6B parameter. Kami melatihnya selama satu epoch pada 7,311 contoh yang telah ditinjau, dengan 213 contoh disisihkan untuk validasi. Tugasnya adalah routing alat yang terspesialisasi—bukan menggantikan perencana serbaguna.

Dibandingkan model dasar yang diuji secara terpisah, model BF16 gabungan naik dari **9 menjadi 16 aksi tepat** dan dari **21 menjadi 41 kecocokan keluarga alat**. Cakupan panggilan terstruktur turun dari 96 menjadi 94 dari 100.

## Satu perbandingan, semua model

Diurutkan berdasarkan aksi tepat yang ketat, lalu kecocokan longgar. Model Qwen yang lebih besar disertakan sebagai titik acuan. Kedua kolom batang memakai skala 0–89 yang sama.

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
<div class="chart-scroll" role="region" tabindex="0" aria-label="Grafik perbandingan model; gulir horizontal untuk melihat semua kolom">
<table>
<thead><tr><th scope="col">Model</th><th scope="col">Parameter</th><th scope="col">Panggilan terstruktur</th><th scope="col">Aksi tepat ketat</th><th scope="col">Kecocokan keluarga alat longgar</th><th scope="col">Tingkat longgar</th></tr></thead>
<tbody>
<tr><th scope="row">Qwen3.8-27B</th><td>27B</td><td>99<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:19.1011%"></i><b>17<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:43.8202%"></i><b>39<span class="denom"> / 89</span></b></span></td><td>43.8%</td></tr>
<tr class="compass"><th scope="row">WebBrain Compass Tiny v2<small>BF16 gabungan · baru</small></th><td>~2.6B</td><td>94<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:46.0674%"></i><b>41<span class="denom"> / 89</span></b></span></td><td>46.1%</td></tr>
<tr><th scope="row">Qwen3.5-4B</th><td>4B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:40.4494%"></i><b>36<span class="denom"> / 89</span></b></span></td><td>40.4%</td></tr>
<tr><th scope="row">Gemma 4 E4B</th><td>7.5B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:48.3146%"></i><b>43<span class="denom"> / 89</span></b></span></td><td>48.3%</td></tr>
<tr><th scope="row">Qwen3.6-35B-A3B</th><td>35B A3B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">Nanbeige4.2-3B</th><td>4.2B dilaporkan</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:14.6067%"></i><b>13<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:41.5730%"></i><b>37<span class="denom"> / 89</span></b></span></td><td>41.6%</td></tr>
<tr><th scope="row">Gemma 4 12B QAT</th><td>12B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:13.4831%"></i><b>12<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
<tr><th scope="row">Qwen3.5-2B</th><td>2B</td><td>92<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:12.3596%"></i><b>11<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:31.4607%"></i><b>28<span class="denom"> / 89</span></b></span></td><td>31.5%</td></tr>
<tr class="base"><th scope="row">MiniCPM5-2B base<small>Basis Compass Tiny v2</small></th><td>~2.6B</td><td>96<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:10.1124%"></i><b>9<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:23.5955%"></i><b>21<span class="denom"> / 89</span></b></span></td><td>23.6%</td></tr>
<tr><th scope="row">Gemma 4 E2B</th><td>4.6B</td><td>74<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:8.9888%"></i><b>8<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:50.5618%"></i><b>45<span class="denom"> / 89</span></b></span></td><td>50.6%</td></tr>
<tr><th scope="row">WebBrain Compass Tiny v1</th><td>2.6B</td><td>81<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">LFM2.5-2.6B base</th><td>2.6B</td><td>80<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
</tbody>
</table>
</div>
<figcaption id="compass-chart-caption">100 prompt giliran pertama; 89 skenario aksi berikutnya yang dinilai. Mode ketat memerlukan alat dan argumen referensi. Mode longgar juga memberi poin untuk kecocokan hanya-nama dan prosa terminal yang setara. Panggilan terstruktur mengukur format, bukan ketepatan. Bilah menampilkan jumlah, bukan keberhasilan tugas browser yang dijalankan. Di layar sempit, gulir grafik ke samping.</figcaption>
</figure>

Compass Tiny v2 tertinggal satu kecocokan tepat dari Qwen3.8-27B dan unggul dua kecocokan keluarga alat pada rangkaian uji ini—hasil yang menjanjikan dengan jumlah parameter sekitar sepersepuluh, bukan klaim kemampuan setara 27B secara umum.

## Apa selanjutnya

[Pratinjau riset BF16](https://huggingface.co/webbrain-one/webbrain-compass-tiny-v2) bersifat privat di Hugging Face. Pekerjaan kompatibilitas ONNX sedang berjalan; integrasi direncanakan, belum dirilis. Pemeriksaan runtime dan klarifikasi lisensi data pelatihan tetap menjadi prasyarat.

Hasil ini menggabungkan [perbandingan kami sebelumnya](/blog/compact-tool-routing-models-compared), menjalankan terpisah model dasar MiniCPM5 oleh penulis, serta [jalannya BF16 gabungan dan hasil tersimpan Compass Tiny v2](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/webbrain-compass-v2-bf16-20260910.md). Backend dan presisinya berbeda; ini bukan perbandingan kecepatan yang terkontrol. Aksi browser tidak dijalankan. Compass Tiny v2 masih menghasilkan satu respons XML yang tidak valid dan meleset dari target kecocokan longgar relatif adapter kami sebelumnya (41 versus 43), sehingga statusnya tetap eksperimental.

Tagar: #WebBrain #CompassTinyV2 #MiniCPM5 #ToolCalling #LocalAI
