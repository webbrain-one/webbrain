---
title: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Ein 27B-Modell für lokale Vision, Tool Calling und typisierte Entscheidungen
slug: qwen38-27b-perplexing-pegasus-heretic
sortOrder: -480
date: 2026-11-16
readTime: 4 min read
description: >
  Wir haben Qwen3.8-27B-Perplexing-Pegasus-Heretic (Apache-2.0) veröffentlicht: ein einheitliches 27B-Modell, das multimodale Vision, Tool Calling, pplx-decider typisierte Entscheidungen, MTP und Heretic ARA Abliteration für lokale Inferenz auf einer einzelnen GPU kombiniert.
excerpt: >
  Statt auf lokaler Hardware separate Vision-, Entscheidungs- und unzensierte Modelle zu jonglieren, vereint Qwen3.8-27B-Perplexing-Pegasus-Heretic alle drei in einem einzigen 27B-Checkpoint, der auf einer 16GB- oder 24GB-GPU Platz findet.
cardTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic
titleTag: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Einheitliches lokales Agenten-Modell - WebBrain-Blog
ogTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Einheitliches lokales Vision + Entscheidungs-Agenten-Modell
ogDescription: >
  Apache-2.0-Veröffentlichung in GGUF, AutoRound INT4, NVFP4/FP8 und BF16. Multimodale Vision, Tool Calling, pplx-decider-Auslesung, MTP sowie 0/8 Verweigerungs-Probes mit 100 % Übereinstimmung bei typisierten Entscheidungen.
twitterTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Ein 27B-Modell für lokale Browser-Agenten
twitterDescription: >
  Multimodale Vision, Thinking, Tool Calling, pplx-decider typisierte Entscheidungen, MTP und Heretic ARA Abliteration in einem einzigen 27B-Checkpoint für 16GB–24GB-GPUs, Intel Arc XPU und Blackwell.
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

Autonome Browser-Agenten lokal auszuführen, ist gerade deutlich einfacher geworden.

Wenn wir WebBrain auf lokalen LLMs bauen und testen, ergibt sich die beste Agenten-Performance meist daraus, zwei oder drei separate Modelle parallel zu kombinieren:

- Ein **visionsfähiges LLM**, um UI und Browser-Zustand zu erfassen und daraus zu schließen.
- Ein **schnelles Jev-Style / typisiertes Entscheidungsmodell** für strukturiertes Routing und Scoring.
- **Unzensierte (ablitierte) Ausrichtung**, damit reale Agenten-Workflows nicht an falsch-positiven Verweigerungen scheitern.

Auf lokaler Hardware ist das Jonglieren mehrerer 20B+-Modelle gleichzeitig brutal für VRAM und Latenz.

Deshalb haben wir eine einheitliche Modell-Suite gebaut und veröffentlicht, die den Multi-Model-Stack auf einer einzelnen Consumer-GPU ersetzt: **`Qwen3.8-27B-Perplexing-Pegasus-Heretic`**.

## Was alles in einem einzigen 27B-Checkpoint steckt

- **Multimodale Vision + Chat + Thinking (`<think>`) + Tool Calling:** Auf Basis von **Qwen3.8-27B**, mit Screenshot-Verständnis, Reasoning-Spuren und nativen Tool-Aufrufen in einem Modell.
- **Perplexity `pplx-decider` Auslesung typisierter Entscheidungen:** Behält den `decision/`-Head neben einem intakten `lm_head` für strukturiertes Routing und Scoring bei.
- **Heretic ARA Abliteration:** Erreicht **0/8 Benchmark-Verweigerungs-Probes** und bewahrt zugleich **100 % (30/30) Übereinstimmung bei typisierten Entscheidungen** gegenüber dem ursprünglichen Pegasus-Modell.
- **Multi-Token Prediction (MTP):** Alle 15 `mtp.*`-Tensoren bleiben erhalten, wobei `blk.64` in IQ/3-Bit-GGUFs als `Q8_0` beibehalten wird.
- **Lokaler Betrieb auf einer einzelnen GPU:** Läuft mit **16GB VRAM** (`IQ3_XXS` / `Q3_K_M` + `mmproj`) oder **24GB VRAM** (`Q4_K_M` + `mmproj`).

## Vier hardwarefertige Hugging-Face-Repositories (Apache-2.0)

Wir haben den vollständigen Open-Source-Release unter **Apache-2.0** in vier Hugging-Face-Repositories unter WebBrain veröffentlicht:

| Format / Ziel | Runtime & Hardware | Repository |
| --- | --- | --- |
| **imatrix GGUF + mmproj F16** | `llama.cpp` / LM Studio (16GB–24GB-GPUs) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF) |
| **AutoRound INT4** | `vLLM` (Intel Arc Pro B70 32GB XPU & NVIDIA CUDA) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4) |
| **NVFP4 + FP8** | `vLLM` (NVIDIA Blackwell `sm_100`/`sm_120` mit MTP) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4) |
| **BF16-Basisgewichte** | Referenz mit voller Präzision & nachgelagerte Quantisierung | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic) |

## Danksagungen

Großer Dank an das **Alibaba Qwen Team**, **Perplexity** und **AveLabs (AvecdrA)** auf Hugging Face für die Basismodelle, auf denen dies aufbaut.

Wenn Sie WebBrain-Workflows oder einen lokalen Vision + Entscheidungs-Agenten-Stack bauen, testen Sie das Modell und lassen Sie uns wissen, auf welcher Hardware Sie es ausführen.

Tags: #OpenSourceAI #LocalLLM #AIAgents #WebBrain #vLLM #llamacpp #Qwen #ComputerUse #IntelArc #Blackwell
