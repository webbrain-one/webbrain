---
title: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Eén 27B-model voor lokale vision, tool calling en getypte beslissingen
slug: qwen38-27b-perplexing-pegasus-heretic
sortOrder: -480
date: 2026-11-16
readTime: 4 min read
description: >
  We hebben Qwen3.8-27B-Perplexing-Pegasus-Heretic (Apache-2.0) uitgebracht: een uniform 27B-model dat multimodale vision, tool calling, pplx-decider getypte beslissingen, MTP en Heretic ARA-abliteration combineert voor lokale inferentie op één GPU.
excerpt: >
  In plaats van aparte vision-, decision- en uncensored-modellen te jongleren op lokale hardware, stopt Qwen3.8-27B-Perplexing-Pegasus-Heretic alle drie in één 27B-checkpoint die op een 16GB- of 24GB-GPU past.
cardTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic
titleTag: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Uniform lokaal agentmodel - WebBrain-blog
ogTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Uniform lokaal vision + decision-agentmodel
ogDescription: >
  Apache-2.0-release over GGUF, AutoRound INT4, NVFP4/FP8 en BF16. Multimodale vision, tool calling, pplx-decider-uitlezing, MTP en 0/8 weigeringsprobes met 100% overeenkomst bij getypte beslissingen.
twitterTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Eén 27B-model voor lokale browseragents
twitterDescription: >
  Multimodale vision, thinking, tool calling, pplx-decider getypte beslissingen, MTP en Heretic ARA-abliteration in één 27B-checkpoint voor 16GB–24GB-GPU's, Intel Arc XPU en Blackwell.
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

Lokaal autonome browseragents draaien is een stuk eenvoudiger geworden.

Wanneer we WebBrain bouwen en testen op lokale LLM's, komt de piekprestatie van agents meestal door twee of drie aparte modellen parallel te paren:

- Een **vision-capable LLM** om de UI en de browserstatus te zien en over te redeneren.
- Een **snel Jev-stijl / getypte-beslissingmodel** voor gestructureerd routing en scoring.
- **Uncensored (abliterated) alignment** zodat echte agentworkflows niet vastlopen op false-positive weigeringen.

Op lokale hardware is het gelijktijdig draaien van meerdere 20B+-modellen een ramp voor VRAM en latentie.

Dus hebben we één uniforme modelfamilie gebouwd en uitgebracht die de multi-model-stack op één consumenten-GPU vervangt: **`Qwen3.8-27B-Perplexing-Pegasus-Heretic`**.

## Wat er in één 27B-checkpoint zit

- **Multimodale vision + chat + thinking (`<think>`) + tool calling:** Gebouwd op **Qwen3.8-27B**, met ondersteuning voor screenshotbegrip, redeneersporen en native tool calls in één model.
- **Uitlezing van getypte beslissingen via Perplexity `pplx-decider`:** Behoudt de `decision/`-head naast een intacte `lm_head` voor gestructureerd routing en scoring.
- **Heretic ARA-abliteration:** Bereikt **0/8 benchmark-weigeringsprobes** terwijl **100% (30/30) overeenkomst bij getypte beslissingen** tegenover het oorspronkelijke Pegasus-model behouden blijft.
- **Multi-Token Prediction (MTP):** Alle 15 `mtp.*`-tensors blijven behouden, met `blk.64` op `Q8_0` in IQ/3-bit GGUF's.
- **Lokale fit op één GPU:** Draait op **16GB VRAM** (`IQ3_XXS` / `Q3_K_M` + `mmproj`) of **24GB VRAM** (`Q4_K_M` + `mmproj`).

## Vier hardware-klare Hugging Face-repositories (Apache-2.0)

We publiceerden de volledige open-source-release onder **Apache-2.0** over vier Hugging Face-repositories onder WebBrain:

| Formaat / doel | Runtime en hardware | Repository |
| --- | --- | --- |
| **imatrix GGUF + mmproj F16** | `llama.cpp` / LM Studio (16GB–24GB GPU's) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF) |
| **AutoRound INT4** | `vLLM` (Intel Arc Pro B70 32GB XPU & NVIDIA CUDA) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4) |
| **NVFP4 + FP8** | `vLLM` (NVIDIA Blackwell `sm_100`/`sm_120` met MTP) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4) |
| **Basis BF16-gewichten** | Referentie met volledige precisie en downstream-kwantisatie | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic) |

## Dankbetuigingen

Hartelijk dank aan het **Alibaba Qwen-team**, **Perplexity** en **AveLabs (AvecdrA)** op Hugging Face voor de onderliggende modellen waarop dit voortbouwt.

Als je WebBrain-workflows of een lokale vision + decision-agent-stack bouwt, probeer het dan en laat ons weten op welke hardware je het draait.

Tags: #OpenSourceAI #LocalLLM #AIAgents #WebBrain #vLLM #llamacpp #Qwen #ComputerUse #IntelArc #Blackwell
