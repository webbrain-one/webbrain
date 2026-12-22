---
title: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Satu Model 27B untuk Visi Lokal, Panggilan Tool, dan Keputusan Berjenis
slug: qwen38-27b-perplexing-pegasus-heretic
sortOrder: -480
date: 2026-11-16
readTime: 4 min read
description: >
  Kami melancarkan Qwen3.8-27B-Perplexing-Pegasus-Heretic (Apache-2.0): satu model terpadu 27B yang menggabungkan visi multimodal, panggilan tool, keputusan berjenis pplx-decider, MTP, dan abliteration Heretic ARA untuk inferens lokal pada satu GPU.
excerpt: >
  Daripada menguruskan model visi, model keputusan dan model tanpa penapisan yang berasingan pada perkakasan lokal, Qwen3.8-27B-Perplexing-Pegasus-Heretic memadatkan ketiga-tiganya dalam satu checkpoint 27B yang muat pada GPU 16GB atau 24GB.
cardTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic
titleTag: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Model Ejen Lokal Terpadu - Blog WebBrain
ogTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Model Ejen Lokal Visi + Keputusan Terpadu
ogDescription: >
  Rilis Apache-2.0 merentas GGUF, AutoRound INT4, NVFP4/FP8 dan BF16. Visi multimodal, panggilan tool, bacaan pplx-decider, MTP, dan 0/8 prob penolakan dengan 100% persetujuan keputusan berjenis.
twitterTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Satu Model 27B untuk Ejen Pelayar Lokal
twitterDescription: >
  Visi multimodal, berfikir, panggilan tool, keputusan berjenis pplx-decider, MTP, dan abliteration Heretic ARA dalam satu checkpoint 27B untuk GPU 16GB–24GB, Intel Arc XPU, dan Blackwell.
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

Menjalankan ejen pelayar autonomi secara lokal kini menjadi jauh lebih mudah.

Apabila kami membina dan menguji WebBrain pada LLM lokal, prestasi puncak ejen biasanya diperoleh dengan menggandingkan dua atau tiga model berasingan secara selari:

- Sebuah **LLM berkemampuan visi** untuk melihat dan menaakul UI serta keadaan pelayar.
- Sebuah **model keputusan pantas gaya Jev / berjenis** untuk routing dan scoring berstruktur.
- **Alignment tanpa penapisan (abliterated)** supaya alir kerja ejen dunia nyata tidak tersekat pada penolakan positif-palsu.

Pada perkakasan lokal, menguruskan beberapa model 20B+ serentak sangat membebankan VRAM dan latensi.

Jadi kami membina dan melancarkan satu suite model terpadu yang menggantikan stack berbilang model pada satu GPU konsumen: **`Qwen3.8-27B-Perplexing-Pegasus-Heretic`**.

## Apa yang Dikemas dalam Satu Checkpoint 27B

- **Visi Multimodal + Sembang + Berfikir (`<think>`) + Panggilan Tool:** Dibina atas **Qwen3.8-27B**, menyokong pemahaman tangkapan skrin, jejak penaakulan, dan panggilan tool native dalam satu model.
- **Bacaan keputusan berjenis Perplexity `pplx-decider`:** Mengekalkan head `decision/` bersama `lm_head` yang utuh untuk routing dan scoring berstruktur.
- **Abliteration Heretic ARA:** Mencapai **0/8 prob penolakan penanda aras** sambil mengekalkan **100% (30/30) persetujuan keputusan berjenis** terhadap model Pegasus asal.
- **Multi-Token Prediction (MTP):** Semua 15 tensor `mtp.*` dikekalkan, dengan `blk.64` disimpan pada `Q8_0` dalam GGUF IQ/3-bit.
- **Sesuaian satu GPU lokal:** Berjalan pada **VRAM 16GB** (`IQ3_XXS` / `Q3_K_M` + `mmproj`) atau **VRAM 24GB** (`Q4_K_M` + `mmproj`).

## Empat Repositori Hugging Face Sedia Perkakasan (Apache-2.0)

Kami menerbitkan rilis sumber terbuka penuh di bawah **Apache-2.0** merentas empat repositori Hugging Face di bawah WebBrain:

| Format / Sasaran | Runtime & Perkakasan | Repositori |
| --- | --- | --- |
| **imatrix GGUF + mmproj F16** | `llama.cpp` / LM Studio (GPU 16GB–24GB) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF) |
| **AutoRound INT4** | `vLLM` (Intel Arc Pro B70 32GB XPU & NVIDIA CUDA) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4) |
| **NVFP4 + FP8** | `vLLM` (NVIDIA Blackwell `sm_100`/`sm_120` dengan MTP) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4) |
| **Wajaran BF16 asas** | Rujukan kepersisan penuh & kuantisasi hilir | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic) |

## Penghargaan

Terima kasih besar kepada **pasukan Alibaba Qwen**, **Perplexity**, dan **AveLabs (AvecdrA)** di Hugging Face atas model-model asas yang menjadi tunjang kerja ini.

Jika anda membina alir kerja WebBrain atau mana-mana stack ejen visi + keputusan lokal, cubalah dan beritahu kami perkakasan apa yang anda gunakan.

Tag: #OpenSourceAI #LocalLLM #AIAgents #WebBrain #vLLM #llamacpp #Qwen #ComputerUse #IntelArc #Blackwell
