---
title: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Yerel Görü, Araç Çağırma ve Tipli Kararlar İçin Tek Bir 27B Model
slug: qwen38-27b-perplexing-pegasus-heretic
sortOrder: -480
date: 2026-11-16
readTime: 4 min read
description: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic'i (Apache-2.0) yayınladık: çok modlu görüşü, araç çağırmayı, pplx-decider tipli kararları, MTP'yi ve tek GPU'da yerel çıkarım için Heretic ARA abliteration'ı birleştiren birleşik bir 27B model.
excerpt: >
  Yerel donanımda ayrı ayrı görüş, karar ve sansürsüz modellerle uğraşmak yerine Qwen3.8-27B-Perplexing-Pegasus-Heretic, üçünü 16GB veya 24GB bir GPU'ya sığan tek bir 27B checkpoint'te topluyor.
cardTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic
titleTag: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Birleşik Yerel Ajan Modeli - WebBrain Blogu
ogTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Birleşik Yerel Görüş + Karar Ajanı Modeli
ogDescription: >
  GGUF, AutoRound INT4, NVFP4/FP8 ve BF16 formatlarında Apache-2.0 yayını. Çok modlu görüş, araç çağırma, pplx-decider okuması, MTP ve %100 tipli karar uyumuyla 0/8 ret yoklaması.
twitterTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Yerel Tarayıcı Ajanları İçin Tek Bir 27B Model
twitterDescription: >
  Çok modlu görüş, düşünme, araç çağırma, pplx-decider tipli kararlar, MTP ve Heretic ARA abliteration; 16GB–24GB GPU'lar, Intel Arc XPU ve Blackwell için tek bir 27B checkpoint'te.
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

Otonom tarayıcı ajanlarını yerel olarak çalıştırmak artık çok daha basit.

WebBrain'i yerel LLM'ler üzerinde kurup test ederken, ajan performansının zirvesi genellikle iki ya da üç ayrı modeli paralel olarak eşleştirmekten geçiyor:

- Arayüzü ve tarayıcı durumunu görmek ve üzerinde akıl yürütmek için **görüş yetenekli bir LLM**.
- Yapılandırılmış yönlendirme ve skorlama için **hızlı bir Jev tarzı / tipli karar modeli**.
- Gerçek dünya ajan iş akışlarının yanlış pozitif retlerde takılmaması için **sansürsüz (abliterate edilmiş) hizalama**.

Yerel donanımda aynı anda birden fazla 20B+ modeli idare etmek VRAM ve gecikme açısından acımasız.

Bu yüzden tek bir tüketici GPU'sunda çoklu model yığınını değiştiren birleşik bir model seti kurduk ve yayınladık: **`Qwen3.8-27B-Perplexing-Pegasus-Heretic`**.

## Tek bir 27B checkpoint'te neler barındırılıyor

- **Çok modlu Görüş + Sohbet + Düşünme (`<think>`) + Araç Çağırma:** **Qwen3.8-27B** üzerine kurulu; tek modelde ekran görüntüsü anlama, akıl yürütme izleri ve yerel araç çağrıları sunuyor.
- **Perplexity `pplx-decider` tipli karar okuması:** Yapılandırılmış yönlendirme ve skorlama için sağlam bir `lm_head` yanında `decision/` başlığını da koruyor.
- **Heretic ARA abliteration:** Orijinal Pegasus modeline karşı **%100 (30/30) tipli karar uyumunu** korurken **0/8 benchmark ret yoklaması** başarır.
- **Multi-Token Prediction (MTP):** Tüm 15 `mtp.*` tensörü korunur; IQ/3-bit GGUF'larda `blk.64` `Q8_0` olarak bırakılır.
- **Tek GPU yerel uyum:** **16GB VRAM** (`IQ3_XXS` / `Q3_K_M` + `mmproj`) veya **24GB VRAM** (`Q4_K_M` + `mmproj`) üzerinde çalışır.

## Donanıma hazır dört Hugging Face deposu (Apache-2.0)

Tam açık kaynak yayını **Apache-2.0** lisansıyla WebBrain altındaki dört Hugging Face deposunda yayımladık:

| Format / Hedef | Çalışma zamanı ve donanım | Depo |
| --- | --- | --- |
| **imatrix GGUF + mmproj F16** | `llama.cpp` / LM Studio (16GB–24GB GPU'lar) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF) |
| **AutoRound INT4** | `vLLM` (Intel Arc Pro B70 32GB XPU ve NVIDIA CUDA) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4) |
| **NVFP4 + FP8** | `vLLM` (MTP'li NVIDIA Blackwell `sm_100`/`sm_120`) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4) |
| **Temel BF16 ağırlıkları** | Tam hassasiyetli referans ve sonraki kuantalama | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic) |

## Teşekkürler

Bunun üzerine inşa edildiği temel modeller için **Alibaba Qwen ekibine**, **Perplexity'ye** ve Hugging Face'teki **AveLabs (AvecdrA)**'a çok teşekkürler.

WebBrain iş akışları ya da herhangi bir yerel görüş + karar ajanı yığını kuruyorsanız bir deneyin ve hangi donanımda çalıştırdığınızı bize bildirin.

Etiketler: #OpenSourceAI #LocalLLM #AIAgents #WebBrain #vLLM #llamacpp #Qwen #ComputerUse #IntelArc #Blackwell
