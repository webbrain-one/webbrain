---
title: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Isang 27B Model para sa Local Vision, Tool Calling, at Typed Decisions
slug: qwen38-27b-perplexing-pegasus-heretic
sortOrder: -480
date: 2026-11-16
readTime: 4 min read
description: >
  Inilunsad namin ang Qwen3.8-27B-Perplexing-Pegasus-Heretic (Apache-2.0): isang pinagsamang 27B model na pagsasama ng multimodal vision, tool calling, pplx-decider typed decisions, MTP, at Heretic ARA abliteration para sa local inference sa iisang GPU.
excerpt: >
  Sa halip na maghawak ng magkahiwalay na vision, decision, at uncensored na models sa local hardware, pinagsama ng Qwen3.8-27B-Perplexing-Pegasus-Heretic ang lahat ng tatlo sa iisang 27B checkpoint na kasya sa 16GB o 24GB GPU.
cardTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic
titleTag: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Pinagsamang Local Agent Model - WebBrain Blog
ogTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Pinagsamang Local Vision + Decision Agent Model
ogDescription: >
  Apache-2.0 release sa GGUF, AutoRound INT4, NVFP4/FP8, at BF16. Multimodal vision, tool calling, pplx-decider readout, MTP, at 0/8 refusal probes na may 100% typed-decision agreement.
twitterTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Isang 27B Model para sa Local Browser Agents
twitterDescription: >
  Multimodal vision, thinking, tool calling, pplx-decider typed decisions, MTP, at Heretic ARA abliteration sa iisang 27B checkpoint para sa 16GB–24GB GPUs, Intel Arc XPU, at Blackwell.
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

Naging mas madali na ang pagpapatakbo ng autonomous browser agents nang lokal.

Kapag binubuo at sinusubukan namin ang WebBrain sa mga local LLM, ang peak agent performance ay karaniwang galing sa pagpapares ng dalawa o tatlong magkahiwalay na models nang parallel:

- Isang **vision-capable LLM** upang makita at mag-reason tungkol sa UI at browser state.
- Isang **mabilis na Jev-style / typed-decision model** para sa structured routing at scoring.
- **Uncensored (abliterated) alignment** upang hindi ma-stall ang mga totoong agent workflow sa mga false-positive refusal.

Sa local hardware, ang paghawak ng maraming 20B+ models nang sabay ay mahigpit sa VRAM at latency.

Kaya binubuo namin at inilunsad ang isang pinagsamang model suite na pumapalit sa multi-model stack sa iisang consumer GPU: **`Qwen3.8-27B-Perplexing-Pegasus-Heretic`**.

## Ano ang laman ng iisang 27B checkpoint

- **Multimodal Vision + Chat + Thinking (`<think>`) + Tool Calling:** Binubuo sa **Qwen3.8-27B**, sumusuporta sa pag-unawa ng screenshot, reasoning traces, at native tool calls sa iisang model.
- **Perplexity `pplx-decider` typed-decision readout:** Pinapanatili ang `decision/` head kasabay ng buong `lm_head` para sa structured routing at scoring.
- **Heretic ARA abliteration:** Naabot ang **0/8 benchmark refusal probes** habang pinapanatili ang **100% (30/30) typed-decision agreement** laban sa orihinal na Pegasus model.
- **Multi-Token Prediction (MTP):** Napanatili ang lahat ng 15 `mtp.*` tensors, na may `blk.64` sa `Q8_0` sa mga IQ/3-bit GGUF.
- **Local fit sa iisang GPU:** Tumatakbo sa **16GB VRAM** (`IQ3_XXS` / `Q3_K_M` + `mmproj`) o **24GB VRAM** (`Q4_K_M` + `mmproj`).

## Apat na hardware-ready Hugging Face repositories (Apache-2.0)

Inilathala namin ang buong open-source release sa ilalim ng **Apache-2.0** sa apat na Hugging Face repository sa ilalim ng WebBrain:

| Format / Target | Runtime at Hardware | Repository |
| --- | --- | --- |
| **imatrix GGUF + mmproj F16** | `llama.cpp` / LM Studio (16GB–24GB GPUs) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF) |
| **AutoRound INT4** | `vLLM` (Intel Arc Pro B70 32GB XPU & NVIDIA CUDA) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4) |
| **NVFP4 + FP8** | `vLLM` (NVIDIA Blackwell `sm_100`/`sm_120` na may MTP) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4) |
| **Mga base BF16 weights** | Full-precision reference at downstream quantization | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic) |

## Mga Pasasalamat

Malaking pasasalamat sa **Alibaba Qwen team**, **Perplexity**, at **AveLabs (AvecdrA)** sa Hugging Face para sa mga pundasyong model na pinatayoan ito.

Kung bumubuo ka ng WebBrain workflows o kahit anong local vision + decision agent stack, subukan mo ito at ipaalam sa amin kung anong hardware ang ginagamit mo.

Mga Tag: #OpenSourceAI #LocalLLM #AIAgents #WebBrain #vLLM #llamacpp #Qwen #ComputerUse #IntelArc #Blackwell
