---
title: >
  EXL3 adalah format kuantisasi terbaik untuk AI lokal saat ini — terutama di Blackwell lite
slug: exl3-sparkinfer-blackwell-lite
sortOrder: 10
date: 2026-08-11
readTime: 6 min read
description: >
  EXL3 (format trellis turunan QTIP dari turboderp) adalah kuantisasi bit-rendah terbaik untuk AI lokal di perangkat keras Blackwell lite. Kini berjalan ~3x lebih cepat lewat SparkInfer, fork vLLM — termasuk pada jumlah GPU ganjil dan DGX Spark.
excerpt: >
  EXL3 mempertahankan kualitas lebih baik per bit dibanding GGUF atau EXL2, konversinya murah, dan GEMM trellis-nya berpasangan sempurna dengan perangkat keras Blackwell sm_120/sm_121. SparkInfer (fork vLLM) mengintegrasikannya secara native dan kami mendapat throughput ~3x ExLlamaV3 — dengan paralelisme tensor/ahli yang masuk akal bahkan pada jumlah kartu ganjil.
cardTitle: >
  EXL3 adalah skema kuantisasi terbaik untuk AI lokal saat ini
titleTag: >
  EXL3 adalah format kuantisasi terbaik untuk AI lokal saat ini — terutama di Blackwell lite - Blog WebBrain
ogTitle: >
  EXL3 adalah skema kuantisasi terbaik untuk AI lokal saat ini
ogDescription: >
  Kuantisasi trellis turunan QTIP, native di fork vLLM SparkInfer: throughput ~3x ExLlamaV3, bpw fraksional, TP jumlah kartu ganjil, dukungan DGX Spark. Plus kartu model EXL3 dari turboderp.
twitterTitle: >
  EXL3 adalah skema kuantisasi terbaik untuk AI lokal saat ini
twitterDescription: >
  SparkInfer + EXL3 = kecepatan ~3x ExLlamaV3 di Blackwell lite (DGX Spark / 5090 / PRO 4000 / 5000 / 6000). Berjalan dengan jumlah kartu ganjil. trellis > segalanya di bpw rendah.
keywords:
  - EXL3
  - quantization
  - SparkInfer
  - vLLM
  - ExLlamaV3
  - Blackwell
  - DGX Spark
  - RTX 5090
  - trellis
  - QTIP
  - local LLM
  - MoE
  - tensor parallel
tags:
  - EXL3
  - SparkInfer
  - ExLlamaV3
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  Beberapa bulan terakhir kami menjalankan model lokal dengan segala cara — GGUF, EXL2, NVFP4, kuantan IQ, apa pun — dan keputusannya kian jelas: EXL3 dari turboderp adalah skema kuantisasi terbaik untuk AI lokal saat ini, dan selisihnya paling lebar di perangkat keras Blackwell lite (DGX Spark, RTX 5090, RTX PRO 4000/5000/6000). Yang berubah baru-baru ini adalah format ini tak lagi terkunci pada satu engine: SparkInfer, fork vLLM, mengintegrasikannya secara native dan kini me-render checkpoint EXL3 dengan throughput kira-kira 3x dari yang kami dapat di ExLlamaV3.
---

## Mengapa EXL3 mengungguli semuanya di bitrate rendah

EXL3 adalah varian yang dirampingkan dari **QTIP** karya Cornell RelaxML. Jika i-quant GGUF dan EXL2 memakai trik pembulatan per blok, EXL3 mengkodekan vektor bobot berdimensi tinggi ke dalam *struktur trellis tail-biting optimal* menggunakan codebook prosedural dan kernel Viterbi terpadu. Secara praktis itu berarti dua hal:

1. **Kualitas lebih tinggi per bit.** Pada 3–4 bpw, EXL3 menjaga model tetap koheren saat format lama mulai berantakan. Repo turboderp punya Llama-3.1-70B-EXL3 yang tetap koheren di **1.6 bpw** — dengan head 3 bpw dan cache 4096 token, seluruh 70B muat di bawah 16 GB VRAM.
2. **Bitrate fraksional.** `convert.py -b 4.25` — Anda menargetkan bitrate yang mengisi kartu Anda persis. Tak ada lagi "4-bit kurang 2 GB, 5-bit tidak muat".

Ekonomi konversinya juga bagian besar dari cerita. README membandingkan dengan **AQLM**: mengkuantisasi model 70B dengan AQLM butuh ~720 jam-GPU di A100 (sekitar $850 saat itu). EXL3 menghitung Hessian secara on-the-fly dengan kernel Viterbi terpadu dan menyelesaikan seluruh konversi dalam **satu langkah** — beberapa menit untuk model kecil, beberapa jam untuk 70B+, di satu RTX 4090. Itulah mengapa format ini benar-benar punya pustaka model yang sudah dikuantisasi, bukan sekadar beberapa repo pajangan.

Berbeda dari EXL2 (yang mengganti nama tensor agar cocok dengan dunia berbentuk Llama), EXL3 mempertahankan struktur file HF asli, dan itulah yang memungkinkannya ditanamkan ke engine serving sungguhan.

## SparkInfer: EXL3 lolos dari sandbox satu pengguna ExLlama

ExLlamaV3 sendiri mendapat akselerasi besar tahun ini — kernel v1.0.0 kurang lebih menggandakan throughput (Qwen3.6-27B: 29 → 50 tok/s, Qwen3.5-0.8B: 268 → 444 tok/s). Dengan dukungan draft DFlash, ia menembus 140+ tok/s pada satu RTX PRO 6000 di jejak agentik/pemrograman.

Tapi ExLlama adalah pustaka satu proses — konkurensinya buruk dan canggung untuk serving. Itulah mengapa integrasi SparkInfer penting. **SparkInfer adalah fork vLLM native-Blackwell** (dari kalangan Local Inference Lab / Bittensor) dengan set kernel CUDA sendiri ("B12X"). Targetnya persis keluarga Blackwell konsumen/edge — `sm_120` (seri RTX 50) dan `sm_121` (DGX Spark), secara eksplisit *bukan* datacenter. Dan backend EXL3 Trellis-nya ([vLLM PR #139](https://github.com/local-inference-lab/vllm/pull/139) + [SparkInfer PR #49](https://github.com/local-inference-lab/b12x/pull/49)) memuat checkpoint EXL3 native — termasuk muatan MoE GLM/DeepSeek rank-sliced — **tanpa repacking atau requantization**. Cukup jalankan dengan `--quantization exl3`.

Hasilnya, dari rig kami (4x RTX PRO 6000, TP4, CUDA 13.2, speculative decoding MTP):

<div class="callout">
<ul>
        <li><strong>GLM-5.2 EXL3 di 3.0–3.5 bpw</strong> — ~48.9 tok/s single-stream pada integrasi awal, <strong>121 tok/s single-stream dengan MTP3</strong> pada rilis SparkInfer saat ini, 297 tok/s pada C4, 436 tok/s agregat pada C8</li>
        <li>Prefill 8K: ~3,200–3,700 tok/s</li>
        <li>Konteks 251K token dengan KV fp8/NVFP4 di empat kartu, KV tetap jauh lebih kecil daripada build GGUF model yang sama</li>
</ul>
</div>

Itu kira-kira **3x** throughput berkelanjutan yang kami dapat dari checkpoint EXL3 yang sama di bawah ExLlamaV3. Kemenangan ini datang dari kernel native-Blackwell itu sendiri — SparkInfer mengklaim +86% decoding dibanding llama.cpp di RTX 5090 (512 tok/s pada konteks 128 dengan Qwen3.6-35B-A3B) — ditambah batching kelas vLLM di atas format yang sebelumnya hanya single-stream.

## Blackwell lite adalah rumah alami bagi EXL3

"Blackwell lite" adalah keluarga sm_120/sm_121 — GPU yang duduk di meja Anda, bukan di rak:

- **RTX 5090** (32 GB) — rajanya decoding pada konteks 128; SparkInfer mengukur 512 tok/s di sana
- **RTX PRO 4000 / 5000 / 6000 Blackwell** — workstation 40/96 GB; PRO 6000 adalah titik manis untuk model kelas DGX di rumah tanpa kebisingan DGX
- **DGX Spark (GB10)** — memori terpadu 128 GB, sm_121. EXL3-lah yang membuat model MoE kelas DeepSeek benar-benar muat di satu unit: build EXL3 DeepSeek V4 Flash menggerakkan MoE 284B sepenuhnya resident dengan konteks 262K token pada *satu* Spark (~38–49 tok/s, prefill ~1,055 tok/s)

GPU datacenter yang perkasa hampir tidak relevan di sini — mesin-mesin inilah yang persis membuat kualitas-per-bit terasa sebagai muat vs. tidak muat.

## Jumlah kartu ganjil akhirnya berjalan

Tensor parallel vLLM standar mensyaratkan jumlah head model habis dibagi jumlah GPU, dan `--tensor-parallel-size 3` tidak didukung banyak model. Pembagian tensor- dan expert-parallel yang fleksibel di ExLlamaV3 sudah menangani setup ganjil sejak hari pertama (penempatan per layer dan per expert dengan batas paralelisme per layer), dan SparkInfer mewarisi fleksibilitas itu dengan scheduler vLLM di atasnya.

Box 3-GPU kami (5090 + dua PRO 4000 — sungguh) berjalan mulus. Ada log publik **GLM-5.2 (753B) disajikan TP=3 di tiga DGX Spark** pada decoding 15–16 tok/s dengan konteks 215K — ukuran model yang di konfigurasi jumlah genap mana pun yang mampu Anda beli sama sekali tak terjangkau. Ukuran kartu campuran juga berjalan, karena checkpoint rank-sliced EXL3 tidak peduli pada VRAM seragam; yang Anda paralelkan adalah expert dan channel, bukan pool memori.

## Kartu model turboderp layak diklik

[Akun Hugging Face](https://huggingface.co/turboderp) turboderp kini meng-host **148 model**, dengan [koleksi model EXL3](https://hf.co/collections/turboderp/exl3-models) yang terawat. Kartu-kartu di sana luar biasa bagus: masing-masing mendokumentasikan varian bpw, opsi KV-cache, dan runtime mana yang benar-benar mengujinya. Yang menonjol saat ini:

| Model | Mengapa menarik |
|---|---|
| [Qwen3.6-27B-exl3](https://huggingface.co/turboderp/Qwen3.6-27B-exl3) | Kuda beban komunitas (~574 unduhan). Pada 4.15 bpw ia dipacu speculative decoding DFlash — 177+ tok/s di jejak pemrograman, satu PRO 6000. |
| [DeepSeek-V4-Flash-0731-exl3](https://huggingface.co/turboderp/DeepSeek-V4-Flash-0731-exl3) | 284B / 216 expert di ~3 bpw. Muat di DGX Spark; kartunya menyertakan profil Spark. |
| [Laguna-XS-2.1-exl3](https://huggingface.co/turboderp/Laguna-XS-2.1-exl3) | Model berpikir kecil yang dikerjakan dengan benar — inilah yang kami jalankan di jalur lokal WebBrain untuk tugas agentik murah. |
| [Laguna-S-2.1-exl3](https://huggingface.co/turboderp/Laguna-S-2.1-exl3) | Saudara model di atas, kapasitas lebih besar per VRAM. |
| [gpt-oss-120b-exl3](https://huggingface.co/turboderp/gpt-oss-120b-exl3) | MoE terbuka OpenAI, ~3 bpw; 120B di rentang GB dua digit. |
| [Mistral-Small-4-119B-2603-exl3](https://huggingface.co/turboderp/Mistral-Small-4-119B-2603-exl3) | Kelas bobot sama, trade-off berbeda; bagus untuk rig 3×24GB. |
| [Muse-Glimmer-30B-exl3](https://huggingface.co/turboderp/Muse-Glimmer-30B-exl3) / varian assistant | Baru sekali (berusia beberapa jam) — model kreatif 30B dalam EXL3 native. |
| [IQuest-Coder-V1-40B-Instruct-exl3](https://huggingface.co/turboderp/IQuest-Coder-V1-40B-Instruct-exl3) | Khusus koder; kualitas pemrograman ~2.5–3 bpw per GB yang sangat baik. |

## Cara menjalankannya

- **Satu pengguna, satu GPU:** tetap pakai ExLlamaV3 + [TabbyAPI](https://github.com/theroyallab/tabbyAPI/) — install, arahkan ke folder model, selesai.
- **Serving / multi-pengguna / multi-GPU:** pakai fork vLLM SparkInfer. Perkirakan build dari sumber (CUDA 13.x untuk Blackwell), lalu `--quantization exl3`, setel `--tensor-parallel-size` ke jumlah kartu Anda (ganjil tidak masalah), tambahkan `--kv-cache-dtype fp8` di workstation atau NVFP4 di GB10.
- **DGX Spark:** ikuti resep yang dipin (mis. resep [DeepSeek V4 Flash + SparkInfer](https://github.com/0xSero/deepseek-v4-flash-0731-spark-sparkinfer)) — jalur attention sm_121 dan pemuatan EXL3 sudah tercabling, dan pengaturan KV-cache lebih penting daripada di x86.

## Kesimpulan

GGUF tetap default yang aman jika Anda butuh portabilitas CPU/Apple/AMD, dan NVFP4 punya tempat di Blackwell datacenter. Tapi jika Anda memiliki mesinnya, kartunya NVIDIA, dan Anda peduli pada **kualitas per bit per dolar**, EXL3 adalah formatnya dan Blackwell lite + SparkInfer adalah stacknya saat ini. ~3x dibanding ExLlamaV3 pada file yang sama, konkurensi serving sungguhan, jumlah kartu ganjil disambut, dan pustaka model yang sudah dikonversi dari sumber pertama. Itulah setup AI lokal terbaik yang saya ketahui hari ini.
