---
title: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Satu Model 27B untuk Visi Lokal, Pemanggilan Tool, dan Keputusan Bertipe
slug: qwen38-27b-perplexing-pegasus-heretic
sortOrder: -480
date: 2026-11-16
readTime: 4 min read
description: >
  Kami merilis Qwen3.8-27B-Perplexing-Pegasus-Heretic (Apache-2.0): sebuah model terpadu 27B yang menggabungkan visi multimodal, pemanggilan tool, keputusan bertipe pplx-decider, MTP, dan abliteration Heretic ARA untuk inferensi lokal pada satu GPU.
excerpt: >
  Alih-alih mengelola model visi, model keputusan, dan model tanpa sensor yang terpisah di perangkat keras lokal, Qwen3.8-27B-Perplexing-Pegasus-Heretic memadukan ketiganya dalam satu checkpoint 27B yang muat di GPU 16GB atau 24GB.
cardTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic
titleTag: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Model Agen Lokal Terpadu - Blog WebBrain
ogTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Model Agen Lokal Visi + Keputusan Terpadu
ogDescription: >
  Rilis Apache-2.0 dalam GGUF, AutoRound INT4, NVFP4/FP8, dan BF16. Visi multimodal, pemanggilan tool, pembacaan pplx-decider, MTP, dan 0/8 probe penolakan dengan kesepakatan keputusan bertipe 100%.
twitterTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Satu Model 27B untuk Agen Browser Lokal
twitterDescription: >
  Visi multimodal, thinking, pemanggilan tool, keputusan bertipe pplx-decider, MTP, dan abliteration Heretic ARA dalam satu checkpoint 27B untuk GPU 16GB–24GB, Intel Arc XPU, dan Blackwell.
keywords:
  - Qwen3.8-27B-Perplexing-Pegasus-Heretic
  - Qwen3.8-27B
  - pplx-decider
  - Heretic ARA
  - Multi-Token Prediction
  - local LLM
  - browser agent
  - WebBrain
  - GGUF
  - AutoRound INT4
  - NVFP4
  - vLLM
  - llama.cpp
  - Intel Arc Pro B70
  - NVIDIA Blackwell
tags:
  - Qwen 3.8-27B-Perplexing-Pegasus-Heretic
  - Qwen 3.8 27B
  - Heretic ARA
  - Multi-Token Prediction
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Menjalankan agen browser otonom secara lokal kini jauh lebih sederhana.

Ketika kami membangun dan menguji WebBrain pada LLM lokal, performa puncak agen biasanya datang dari memasangkan dua atau tiga model terpisah secara paralel:

- Sebuah **LLM dengan kemampuan visi** untuk melihat dan menalar UI serta status browser.
- Sebuah **model keputusan cepat bergaya Jev / bertipe** untuk routing dan scoring terstruktur.
- **Alignment tanpa sensor (abliterated)** agar alur kerja agen di dunia nyata tidak tersendat oleh penolakan false-positive.

Di perangkat keras lokal, mengelola beberapa model 20B+ sekaligus sangat membebani VRAM dan latensi.

Maka kami membangun dan merilis satu rangkaian model terpadu yang menggantikan stack multi-model pada satu GPU konsumen: **`Qwen3.8-27B-Perplexing-Pegasus-Heretic`**.

## Apa yang Dikemas dalam Satu Checkpoint 27B

- **Visi Multimodal + Chat + Thinking (`<think>`) + Pemanggilan Tool:** Dibangun di atas **Qwen3.8-27B**, mendukung pemahaman tangkapan layar, jejak penalaran, dan panggilan tool native dalam satu model.
- **Pembacaan keputusan bertipe Perplexity `pplx-decider`:** Mempertahankan head `decision/` bersama `lm_head` yang utuh untuk routing dan scoring terstruktur.
- **Abliteration Heretic ARA:** Mencapai **0/8 probe penolakan benchmark** sambil mempertahankan **kesepakatan keputusan bertipe 100% (30/30)** terhadap model Pegasus asli.
- **Multi-Token Prediction (MTP):** Semua 15 tensor `mtp.*` dipertahankan, dengan `blk.64` disimpan pada `Q8_0` di GGUF IQ/3-bit.
- **Muat di satu GPU lokal:** Berjalan di **VRAM 16GB** (`IQ3_XXS` / `Q3_K_M` + `mmproj`) atau **VRAM 24GB** (`Q4_K_M` + `mmproj`).

## Empat Repositori Hugging Face Siap Perangkat Keras (Apache-2.0)

Kami menerbitkan rilis sumber terbuka lengkap di bawah **Apache-2.0** pada empat repositori Hugging Face di bawah WebBrain:

| Format / Target | Runtime & Perangkat Keras | Repositori |
| --- | --- | --- |
| **imatrix GGUF + mmproj F16** | `llama.cpp` / LM Studio (GPU 16GB–24GB) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF) |
| **AutoRound INT4** | `vLLM` (Intel Arc Pro B70 32GB XPU & NVIDIA CUDA) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4) |
| **NVFP4 + FP8** | `vLLM` (NVIDIA Blackwell `sm_100`/`sm_120` dengan MTP) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4) |
| **Bobot BF16 dasar** | Referensi presisi penuh & kuantisasi downstream | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic) |

## Ucapan Terima Kasih

Terima kasih besar kepada tim **Alibaba Qwen**, **Perplexity**, dan **AveLabs (AvecdrA)** di Hugging Face atas model-model fondasi yang menjadi dasar karya ini.

Jika Anda membangun alur kerja WebBrain atau stack agen visi + keputusan lokal apa pun, coba jalankan dan beri tahu kami perangkat keras apa yang Anda gunakan.

Tag: #OpenSourceAI #LocalLLM #AIAgents #WebBrain #vLLM #llamacpp #Qwen #ComputerUse #IntelArc #Blackwell
