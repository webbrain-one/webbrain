---
title: >
  EXL3 ialah format kuantisasi terbaik untuk AI tempatan ketika ini — terutamanya pada Blackwell lite
slug: exl3-sparkinfer-blackwell-lite
sortOrder: 10
date: 2026-08-11
readTime: 6 min read
description: >
  EXL3 (format trellis terbitan QTIP oleh turboderp) ialah kuantisasi bit rendah terbaik untuk AI tempatan pada perkakasan Blackwell lite. Kini ia berjalan ~3x lebih pantas melalui SparkInfer, fork vLLM — termasuk pada bilangan GPU ganjil dan DGX Spark.
excerpt: >
  EXL3 mengekalkan lebih banyak kualiti setiap bit berbanding GGUF atau EXL2, ditukar secara murah, dan GEMM trellis-nya berpasangan sempurna dengan perkakasan Blackwell sm_120/sm_121. SparkInfer (fork vLLM) mengintegrasikannya secara natif dan kami mendapat ~3x throughput ExLlamaV3 — dengan pararelisme tensor/pakar yang waras walaupun pada bilangan kad ganjil.
cardTitle: >
  EXL3 ialah skema kuantisasi terbaik untuk AI tempatan ketika ini
titleTag: >
  EXL3: Kuantisasi Terbaik untuk AI Tempatan pada Blackwell Lite - Blog WebBrain
ogTitle: >
  EXL3 ialah skema kuantisasi terbaik untuk AI tempatan ketika ini
ogDescription: >
  Kuantisasi trellis terbitan QTIP, natif dalam fork vLLM SparkInfer: ~3x throughput ExLlamaV3, bpw pecahan, TP kad ganjil, sokongan DGX Spark. Ditambah kad model EXL3 oleh turboderp.
twitterTitle: >
  EXL3 ialah skema kuantisasi terbaik untuk AI tempatan ketika ini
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
  Kami telah menghabiskan beberapa bulan lalu menjalankan model tempatan dengan setiap cara yang boleh — GGUF, EXL2, NVFP4, kuant IQ, apa sahaja — dan keputusannya semakin jelas: EXL3 daripada turboderp ialah skema kuantisasi terbaik untuk AI tempatan ketika ini, dan jurangnya paling lebar pada perkakasan Blackwell lite (DGX Spark, RTX 5090, RTX PRO 4000/5000/6000). Yang berubah baru-baru ini ialah ia tidak lagi terperangkap dalam satu enjin: SparkInfer, fork vLLM, mengintegrasikannya secara natif dan kini memaparkan checkpoint EXL3 pada kira-kira 3x throughput yang kami dapat pada ExLlamaV3.
---

## Mengapa EXL3 mengalahkan semuanya pada kadar bit rendah

EXL3 ialah varian terurus **QTIP** daripada Cornell RelaxML. Di mana i-quant GGUF dan EXL2 menggunakan helah pembundaran setiap blok, EXL3 mengekod vektor berat berdimensi tinggi ke dalam *struktur trellis ekor-gigit optimum* menggunakan buku kod prosedural dan kernel Viterbi terfusyen. Secara praktikal itu bermakna dua perkara:

1. **Lebih banyak kualiti setiap bit.** Pada 3–4 bpw, EXL3 mengekalkan model koheren di mana format lama mula berkecai. Repo turboderp mempunyai Llama-3.1-70B-EXL3 yang koheren pada **1.6 bpw** — dengan kepala 3 bpw dan cache 4096 token, itu keseluruhan 70B di bawah 16 GB VRAM.
2. **Kadar bit pecahan.** `convert.py -b 4.25` — anda menyasarkan kadar bit yang mengisi kad anda dengan tepat. Tiada lagi "4-bit kekurangan 2 GB, 5-bit tidak muat."

Ekonomi penukaran juga sebahagian besar daripada cerita ini. README membandingkan dengan **AQLM**: mengkuantiti 70B dengan AQLM mengambil ~720 jam GPU pada A100 (kira-kira $850 pada masa itu). EXL3 mengira Hessian secara terus dengan kernel Viterbi terfusyen dan melakukan keseluruhan penukaran dalam **satu langkah** — beberapa minit untuk model kecil, beberapa jam untuk 70B+, pada satu RTX 4090. Sebab itulah format ini benar-benar mempunyai pustaka model pra-kuanti dan bukan hanya beberapa repo pameran.

Berbeza dengan EXL2 (yang menamakan semula tensor untuk muat dengan dunia berbentuk Llama), EXL3 mengekalkan struktur fail HF asal, yang tepat itulah yang membolehkannya dimasukkan ke dalam enjin serving sebenar.

## SparkInfer: EXL3 lolos dari sandbox satu pengguna ExLlama

ExLlamaV3 sendiri mendapat pecutan besar tahun ini — kernel v1.0.0 hampir menggandakan throughput (Qwen3.6-27B: 29 → 50 tok/s, Qwen3.5-0.8B: 268 → 444 tok/s). Dengan sokongan draf DFlash ia mencapai 140+ tok/s pada satu RTX PRO 6000 pada jejak agen/pengodean.

Tetapi ExLlama ialah pustaka satu proses — kekonkuranan buruk, janggal untuk serving. Sebab itulah integrasi SparkInfer penting. **SparkInfer ialah fork vLLM natif Blackwell** (daripada orang Local Inference Lab / Bittensor) dengan set kernel CUDA sendiri ("B12X"). Ia menyasarkan tepat keluarga Blackwell konsumen/tepi — `sm_120` (RTX siri 50) dan `sm_121` (DGX Spark), secara jelas *bukan* pusat data. Dan backend EXL3 Trellis-nya ([vLLM PR #139](https://github.com/local-inference-lab/vllm/pull/139) + [SparkInfer PR #49](https://github.com/local-inference-lab/b12x/pull/49)) memuatkan checkpoint EXL3 natif — termasuk muatan MoE GLM/DeepSeek hirisan rank — **tanpa pembungkusan semula atau pengkuantitian semula**. Anda hanya lancarkan dengan `--quantization exl3`.

Hasilnya, daripada rig kami (4x RTX PRO 6000, TP4, CUDA 13.2, penyahkodan spekulatif MTP):

<div class="callout">
<ul>
        <li><strong>GLM-5.2 EXL3 pada 3.0–3.5 bpw</strong> — ~48.9 tok/s satu aliran pada integrasi pertama, <strong>121 tok/s satu aliran dengan MTP3</strong> pada rilis SparkInfer semasa, 297 tok/s pada C4, 436 tok/s agregat pada C8</li>
        <li>Prefill 8K: ~3,200–3,700 tok/s</li>
        <li>Konteks 251K token dengan KV fp8/NVFP4 pada empat kad, KV kekal jauh lebih kecil daripada binaan GGUF model yang sama</li>
</ul>
</div>

Itu kira-kira **3x** throughput berterusan yang kami dapat daripada checkpoint EXL3 yang sama di bawah ExLlamaV3. Kemenangan datang daripada kernel natif Blackwell itu sendiri — SparkInfer mendakwa +86% nyahkod berbanding llama.cpp pada RTX 5090 (512 tok/s pada konteks 128 dengan Qwen3.6-35B-A3B) — ditambah pembatchan gred vLLM di atas format yang sebelumnya hanya satu aliran.

## Blackwell lite ialah rumah semula jadi untuk EXL3

"Blackwell lite" ialah keluarga sm_120/sm_121 — GPU yang duduk di atas meja anda dan bukan dalam rak:

- **RTX 5090** (32 GB) — raja nyahkod konteks 128; SparkInfer mengukur 512 tok/s di sana
- **RTX PRO 4000 / 5000 / 6000 Blackwell** — stesen kerja 40/96 GB; PRO 6000 ialah titik manis untuk model gred DGX di rumah tanpa bunyi bising DGX
- **DGX Spark (GB10)** — memori seragam 128 GB, sm_121. EXL3 ialah yang menjadikan model MoE gred DeepSeek benar-benar muat pada satu: binaan DeepSeek V4 Flash EXL3 menggerakkan MoE 284B 262K-token sepenuhnya residen pada *satu* Spark (~38–49 tok/s, ~1,055 tok/s prefill)

GPU pusat data yang kuat hampir tidak relevan di sini — ini tepat mesin di mana kualiti-setiap-bit format itu muncul sebagai muat dan tidak muat.

## Bilangan kad ganjil akhirnya berfungsi

Tensor parallel vLLM stok memerlukan bilangan kepala model dibahagi tepat dengan bilangan GPU, dan `--tensor-parallel-size 3` tidak disokong pada banyak model. Pembahagian tensor- dan pakar-paralel fleksibel ExLlamaV3 mengendalikan setup ganjil dari hari pertama (penempatan setiap lapisan, setiap pakar dengan had pararelisme setiap lapisan), dan SparkInfer mewarisi fleksibiliti itu dengan penjadual vLLM di atasnya.

Kotak 3-GPU kami (5090 + dua PRO 4000 — ya, benar-benar) berjalan lancar. Ada log awam **GLM-5.2 (753B) dihidangkan TP=3 merentasi tiga DGX Spark** pada 15–16 tok/s nyahkod dengan konteks 215K — saiz model yang sekadar di luar jangkauan pada sebarang konfigurasi bilangan genap yang mampu anda beli. Saiz kad bercampur juga berfungsi, kerana checkpoint hirisan rank EXL3 tidak peduli tentang VRAM seragam; anda pararelkan pakar dan saluran, bukan kumpulan memori.

## Kad model turboderp berbaloi untuk diklik

Akaun [Hugging Face](https://huggingface.co/turboderp) turboderp kini hos **148 model**, dengan [koleksi model EXL3](https://hf.co/collections/turboderp/exl3-models) yang diselenggara. Kad di sana luar biasa baiknya: setiap satu mendokumentasikan varian bpw, pilihan cache KV, dan enjin mana yang benar-benar mengujinya. Yang menonjol semasa:

| Model | Mengapa ia menarik |
|---|---|
| [Qwen3.6-27B-exl3](https://huggingface.co/turboderp/Qwen3.6-27B-exl3) | Kuda kerja komuniti (~574 muat turun). Pada 4.15 bpw ia dipacu oleh penyahkodan spekulatif DFlash — 177+ tok/s pada jejak pengodean, satu PRO 6000. |
| [DeepSeek-V4-Flash-0731-exl3](https://huggingface.co/turboderp/DeepSeek-V4-Flash-0731-exl3) | 284B / 216 pakar pada ~3 bpw. Muat pada DGX Spark; kad termasuk profil Spark. |
| [Laguna-XS-2.1-exl3](https://huggingface.co/turboderp/Laguna-XS-2.1-exl3) | Model berfikir kecil yang dilakukan dengan betul — apa yang kami jalankan pada laluan tempatan WebBrain untuk tugas agen murah. |
| [Laguna-S-2.1-exl3](https://huggingface.co/turboderp/Laguna-S-2.1-exl3) | Saudara yang di atas, lebih banyak kapasiti setiap VRAM. |
| [gpt-oss-120b-exl3](https://huggingface.co/turboderp/gpt-oss-120b-exl3) | MoE terbuka OpenAI, ~3 bpw; 120B dalam julat GB dua digit. |
| [Mistral-Small-4-119B-2603-exl3](https://huggingface.co/turboderp/Mistral-Small-4-119B-2603-exl3) | Kelas berat yang sama, pertukaran berbeza; bagus untuk rig 3×24GB. |
| [Muse-Glimmer-30B-exl3](https://huggingface.co/turboderp/Muse-Glimmer-30B-exl3) / varian pembantu | Baharu sepenuhnya (berusia beberapa jam) — model kreatif 30B dalam EXL3 natif. |
| [IQuest-Coder-V1-40B-Instruct-exl3](https://huggingface.co/turboderp/IQuest-Coder-V1-40B-Instruct-exl3) | Khusus pengode; kualiti pengodean ~2.5–3 bpw yang cemerlang setiap GB. |

## Cara sebenarnya menjalankannya

- **Satu pengguna, satu GPU:** kekal dengan ExLlamaV3 + [TabbyAPI](https://github.com/theroyallab/tabbyAPI/) — pasang, halakan ke direktori model, siap.
- **Serving / berbilang pengguna / berbilang GPU:** gunakan fork vLLM SparkInfer. Jangka binaan sumber (CUDA 13.x untuk Blackwell), kemudian `--quantization exl3`, tetapkan `--tensor-parallel-size` kepada bilangan kad anda (ganjil tidak masalah), tambah `--kv-cache-dtype fp8` pada stesen kerja atau NVFP4 pada GB10.
- **DGX Spark:** ikut resipi terpin (cth. [resipi DeepSeek V4 Flash + SparkInfer](https://github.com/0xSero/deepseek-v4-flash-0731-spark-sparkinfer)) — laluan perhatian sm_121 dan pemuatan EXL3 datang pratersambung, dan tetapan cache KV lebih penting daripada pada x86.

## Kesimpulan

GGUF masih lalai selamat jika anda memerlukan kebolehportan CPU/Apple/AMD, dan NVFP4 ada tempatnya pada Blackwell pusat data. Tetapi jika anda memiliki mesin itu, kad-kadnya NVIDIA, dan anda peduli tentang **kualiti setiap bit setiap dolar**, EXL3 ialah formatnya dan Blackwell lite + SparkInfer ialah stack ketika ini. ~3x berbanding ExLlamaV3 pada fail yang sama, kekonkuranan serving sebenar, bilangan kad ganjil dialu-alukan, dan pustaka rasmi model yang sudah ditukar. Itu setup AI tempatan terbaik yang saya tahu hari ini.
