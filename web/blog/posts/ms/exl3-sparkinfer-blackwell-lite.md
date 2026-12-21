---
title: >
  EXL3 ialah format kuantisasi terbaik untuk AI setempat ketika ini — terutamanya pada Blackwell lite
slug: exl3-sparkinfer-blackwell-lite
sortOrder: 10
date: 2026-08-11
readTime: 6 min read
description: >
  EXL3 (format trellis terbitan QTIP oleh turboderp) ialah kuantisasi bit rendah terbaik untuk AI setempat pada perkakasan Blackwell lite. Kini ia berjalan ~3x lebih pantas melalui SparkInfer, fork vLLM itu — termasuk pada bilangan GPU ganjil dan DGX Spark.
excerpt: >
  EXL3 mengekalkan lebih banyak kualiti setiap bit berbanding GGUF atau EXL2, menukar dengan murah, dan GEMM trellis-nya sepadan sempurna dengan perkakasan Blackwell sm_120/sm_121. SparkInfer (fork vLLM) telah mengintegrasikannya secara natif dan kami memperoleh ~3x throughput ExLlamaV3 — dengan paralelisme tensor/pakar yang waras walaupun pada bilangan kad ganjil.
cardTitle: >
  EXL3 ialah skema kuantisasi terbaik untuk AI setempat ketika ini
titleTag: >
  EXL3: Kuantisasi Terbaik untuk AI Setempat pada Blackwell Lite - Blog WebBrain
ogTitle: >
  EXL3 ialah skema kuantisasi terbaik untuk AI setempat ketika ini
ogDescription: >
  Kuantisasi trellis terbitan QTIP, natif dalam fork vLLM SparkInfer: ~3x throughput ExLlamaV3, bpw pecahan, TP kad ganjil, sokongan DGX Spark. Ditambah kad model EXL3 oleh turboderp.
twitterTitle: >
  EXL3 ialah skema kuantisasi terbaik untuk AI setempat ketika ini
twitterDescription: >
  SparkInfer + EXL3 = ~3x kelajuan ExLlamaV3 pada Blackwell lite (DGX Spark / 5090 / PRO 4000 / 5000 / 6000). Berfungsi dengan bilangan kad ganjil. trellis > segalanya pada bpw rendah.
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
  Kami telah menghabiskan beberapa bulan lalu menjalankan model setempat dengan setiap cara yang terlintas — GGUF, EXL2, NVFP4, IQ quant, apa sahaja — dan keputusannya semakin jelas: EXL3 daripada turboderp ialah skema kuantisasi terbaik untuk AI setempat ketika ini, dan jurangnya paling lebar pada perkakasan Blackwell lite (DGX Spark, RTX 5090, RTX PRO 4000/5000/6000). Yang berubah baru-baru ini ialah ia tidak lagi terperangkap dalam satu enjin: SparkInfer, fork vLLM itu, telah mengintegrasikannya secara natif dan kini memaparkan checkpoint EXL3 pada kira-kira 3x throughput yang kami peroleh pada ExLlamaV3.
---

## Mengapa EXL3 mengatasi semuanya pada kadar bit rendah

EXL3 ialah varian tirus daripada **QTIP** oleh Cornell RelaxML. Di mana i-quants GGUF dan EXL2 menggunakan helah pembundaran setiap blok, EXL3 mengekod vektor bobot berdimensi tinggi ke dalam *struktur trellis tail-biting optimum* menggunakan buku kod prosedural dan kernel Viterbi terfusi. Secara praktikal itu bermakna dua perkara:

1. **Lebih banyak kualiti setiap bit.** Pada 3–4 bpw, EXL3 mengekalkan model koheren apabila format lama mula berkecai. Repo turboderp mempunyai Llama-3.1-70B-EXL3 yang koheren pada **1.6 bpw** — dengan kepala 3 bpw dan cache 4096 token, keseluruhan 70B itu muat di bawah 16 GB VRAM.
2. **Kadar bit pecahan.** `convert.py -b 4.25` — anda menyasarkan kadar bit yang mengisi kad anda dengan tepat. Tiada lagi "4-bit kurang 2 GB, 5-bit tak muat."

Ekonomi penukaran juga sebahagian besar daripada ceritanya. README membandingkannya dengan **AQLM**: mengkuantisasi model 70B dengan AQLM mengambil ~720 jam GPU pada sebuah A100 (kira-kira $850 pada waktu itu). EXL3 mengira Hessian secara terus dengan kernel Viterbi terfusi dan melakukan keseluruhan penukaran dalam **satu langkah** — beberapa minit untuk model kecil, beberapa jam untuk 70B+, pada satu RTX 4090. Itulah sebabnya format ini benar-benar mempunyai pustaka model pra-kuantisasi dan bukan sekadar beberapa repo pameran.

Berbeza dengan EXL2 (yang menamakan semula tensor agar muat dengan dunia berbentuk Llama), EXL3 mengekalkan struktur fail HF asal, dan itulah tepat yang membolehkannya diselitkan ke dalam enjin serving sebenar.

## SparkInfer: EXL3 lolos dari sandbox satu pengguna ExLlama

ExLlamaV3 sendiri mendapat pecutan besar tahun ini — kernel v1.0.0 hampir menggandakan throughput (Qwen3.6-27B: 29 → 50 tok/s, Qwen3.5-0.8B: 268 → 444 tok/s). Dengan sokongan draf DFlash ia mencapai 140+ tok/s pada satu RTX PRO 6000 pada jejak agen/pengodean.

Tetapi ExLlama ialah pustaka satu proses — kekonkuranan teruk, janggal untuk serving. Itulah sebabnya integrasi SparkInfer penting. **SparkInfer ialah fork vLLM natif Blackwell** (daripada komuniti Local Inference Lab / Bittensor) dengan set kernel CUDA sendiri ("B12X"). Ia menyasarkan tepat keluarga Blackwell konsumen/tepi — `sm_120` (siri RTX 50) dan `sm_121` (DGX Spark), secara eksplisit *bukan* pusat data. Dan backend EXL3 Trellis-nya ([vLLM PR #139](https://github.com/local-inference-lab/vllm/pull/139) + [SparkInfer PR #49](https://github.com/local-inference-lab/b12x/pull/49)) memuatkan checkpoint EXL3 natif — termasuk muatan MoE GLM/DeepSeek berhirisan rank — **tanpa pembungkusan semula atau pengkuantisan semula**. Anda hanya lancarkan dengan `--quantization exl3`.

Keputusannya, dari rig kami (4x RTX PRO 6000, TP4, CUDA 13.2, penyahkodan spekulatif MTP):

<div class="callout">
<ul>
        <li><strong>GLM-5.2 EXL3 pada 3.0–3.5 bpw</strong> — ~48.9 tok/s satu aliran pada integrasi pertama, <strong>121 tok/s satu aliran dengan MTP3</strong> pada rilis SparkInfer semasa, 297 tok/s pada C4, 436 tok/s agregat pada C8</li>
        <li>Prefill 8K: ~3,200–3,700 tok/s</li>
        <li>Konteks 251K-token dengan KV fp8/NVFP4 pada empat kad, KV kekal jauh lebih kecil daripada build GGUF model yang sama</li>
</ul>
</div>

Itu lebih kurang **3x** throughput berterusan yang kami peroleh daripada checkpoint EXL3 yang sama di bawah ExLlamaV3. Kemenangan itu datang daripada kernel natif Blackwell sendiri — SparkInfer mendakwa +86% penyahkodan berbanding llama.cpp pada RTX 5090 (512 tok/s pada konteks 128 dengan Qwen3.6-35B-A3B) — ditambah pembatchan gred vLLM di atas format yang sebelumnya hanya satu aliran.

## Blackwell lite ialah rumah semula jadi untuk EXL3

"Blackwell lite" ialah keluarga sm_120/sm_121 — GPU yang duduk di atas meja anda dan bukan di dalam rak:

- **RTX 5090** (32 GB) — raja penyahkodan konteks 128; SparkInfer mengukur 512 tok/s di sana
- **RTX PRO 4000 / 5000 / 6000 Blackwell** — stesen kerja 40/96 GB; PRO 6000 ialah titik manis untuk model gred DGX di rumah tanpa bunyi bising DGX
- **DGX Spark (GB10)** — memori terpadu 128 GB, sm_121. EXL3 ialah yang menjadikan model MoE gred DeepSeek benar-benar muat padanya: build DeepSeek V4 Flash EXL3 menggerakkan MoE 284B sepenuhnya residen pada konteks 262K-token di *satu* Spark (~38–49 tok/s, ~1,055 tok/s prefill)

GPU pusat data yang perkasa hampir tidak relevan di sini — inilah tepat mesin yang mana kualiti-setiap-bit format itu menjelma sebagai muat versus tidak muat.

## Bilangan kad ganjil akhirnya berfungsi

Tensor parallel vLLM stok memerlukan bilangan kepala model membahagi tepat dengan bilangan GPU, dan `--tensor-parallel-size 3` tidak disokong pada banyak model. Pembahagian tensor- dan pakar-fleksibel ExLlamaV3 mengendalikan setup ganjil sejak hari pertama (penempatan setiap lapisan, setiap pakar dengan had paralelisme setiap lapisan), dan SparkInfer mewarisi fleksibiliti itu dengan penjadual vLLM di atasnya.

Kotak 3-GPU kami (5090 + dua PRO 4000 — ya, benar-benar) berjalan lancar. Ada log awam **GLM-5.2 (753B) dihidangkan TP=3 merentas tiga DGX Spark** pada penyahkodan 15–16 tok/s dengan konteks 215K — saiz model yang sekadar di luar jangkauan pada sebarang konfigurasi bilangan genap yang mampu anda beli. Saiz kad bercampur juga berfungsi, kerana checkpoint berhirisan rank EXL3 tidak peduli tentang VRAM seragam; anda memparalelkan pakar dan saluran, bukan kolam memori.

## Kad model turboderp berbaloi untuk diklik

[Akaun Hugging Face](https://huggingface.co/turboderp) turboderp kini hos **148 model**, dengan [koleksi model EXL3](https://hf.co/collections/turboderp/exl3-models) yang diselenggara. Kad di sana luar biasa baiknya: setiap satu mendokumentasikan varian bpw, pilihan KV-cache, dan runtime mana yang benar-benar mengujinya. Yang menyerlah ketika ini:

| Model | Mengapa ia menarik |
|---|---|
| [Qwen3.6-27B-exl3](https://huggingface.co/turboderp/Qwen3.6-27B-exl3) | Kuda kerja komuniti (~574 muat turun). Pada 4.15 bpw ia dipacukan oleh penyahkodan spekulatif DFlash — 177+ tok/s pada jejak pengodean, satu PRO 6000. |
| [DeepSeek-V4-Flash-0731-exl3](https://huggingface.co/turboderp/DeepSeek-V4-Flash-0731-exl3) | 284B / 216 pakar pada ~3 bpw. Muat pada DGX Spark; kadnya termasuk profil Spark. |
| [Laguna-XS-2.1-exl3](https://huggingface.co/turboderp/Laguna-XS-2.1-exl3) | Model berfikir kecil yang dibuat dengan betul — yang kami jalankan pada laluan setempat WebBrain untuk tugas agen murah. |
| [Laguna-S-2.1-exl3](https://huggingface.co/turboderp/Laguna-S-2.1-exl3) | Saudara kepada yang di atas, lebih banyak kapasiti setiap VRAM. |
| [gpt-oss-120b-exl3](https://huggingface.co/turboderp/gpt-oss-120b-exl3) | MoE terbuka OpenAI, ~3 bpw; 120B dalam julat GB dua digit. |
| [Mistral-Small-4-119B-2603-exl3](https://huggingface.co/turboderp/Mistral-Small-4-119B-2603-exl3) | Kelas bobot yang sama, pertukaran berbeza; bagus untuk rig 3×24GB. |
| [Muse-Glimmer-30B-exl3](https://huggingface.co/turboderp/Muse-Glimmer-30B-exl3) / varian pembantu | Baharu sepenuhnya (berusia beberapa jam) — model kreatif 30B dalam EXL3 natif. |
| [IQuest-Coder-V1-40B-Instruct-exl3](https://huggingface.co/turboderp/IQuest-Coder-V1-40B-Instruct-exl3) | Khusus pengode; kualiti pengodean ~2.5–3 bpw yang cemerlang setiap GB. |

## Cara benar-benar menjalankannya

- **Satu pengguna, satu GPU:** kekal dengan ExLlamaV3 + [TabbyAPI](https://github.com/theroyallab/tabbyAPI/) — pasang, arahkan ke direktori model, siap.
- **Serving / berbilang pengguna / berbilang GPU:** gunakan fork vLLM SparkInfer. Jangka build daripada sumber (CUDA 13.x untuk Blackwell), kemudian `--quantization exl3`, set `--tensor-parallel-size` kepada bilangan kad anda (ganjil tidak mengapa), tambah `--kv-cache-dtype fp8` pada stesen kerja atau NVFP4 pada GB10.
- **DGX Spark:** ikut resipi terpin (cth. [resipi DeepSeek V4 Flash + SparkInfer](https://github.com/0xSero/deepseek-v4-flash-0731-spark-sparkinfer)) — laluan perhatian sm_121 dan pemuatan EXL3 sudah diprwirekan, dan tetapan KV-cache lebih penting daripada pada x86.

## Garis bawah

GGUF masih default selamat jika anda perlukan kebolehportakan CPU/Apple/AMD, dan NVFP4 ada tempatnya pada Blackwell pusat data. Tetapi jika anda memiliki mesin itu, kad-kadnya NVIDIA, dan anda peduli tentang **kualiti setiap bit setiap dolar**, EXL3 ialah formatnya dan Blackwell lite + SparkInfer ialah stack ketika ini. ~3x berbanding ExLlamaV3 pada fail yang sama, kekonkuranan serving sebenar, bilangan kad ganjil dialu-alukan, dan pustaka rasmi model yang sudah ditukar. Itulah setup AI setempat terbaik yang saya tahu hari ini.
