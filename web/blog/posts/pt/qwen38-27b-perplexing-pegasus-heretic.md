---
title: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Um único modelo de 27B para visão local, tool calling e decisões tipadas
slug: qwen38-27b-perplexing-pegasus-heretic
sortOrder: -480
date: 2026-11-16
readTime: 4 min read
description: >
  Lançamos o Qwen3.8-27B-Perplexing-Pegasus-Heretic (Apache-2.0): um modelo unificado de 27B que combina visão multimodal, tool calling, decisões tipadas pplx-decider, MTP e abliteration Heretic ARA para inferência local em uma única GPU.
excerpt: >
  Em vez de equilibrar modelos separados de visão, de decisão e sem censura no hardware local, o Qwen3.8-27B-Perplexing-Pegasus-Heretic reúne os três em um único checkpoint de 27B que cabe em uma GPU de 16GB ou 24GB.
cardTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic
titleTag: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Modelo de agente local unificado - Blog do WebBrain
ogTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Modelo unificado de agente local de visão + decisão
ogDescription: >
  Lançamento Apache-2.0 em GGUF, AutoRound INT4, NVFP4/FP8 e BF16. Visão multimodal, tool calling, leitura pplx-decider, MTP e 0/8 sondas de recusa com 100% de concordância em decisões tipadas.
twitterTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Um único modelo de 27B para agentes de navegador locais
twitterDescription: >
  Visão multimodal, raciocínio, tool calling, decisões tipadas pplx-decider, MTP e abliteration Heretic ARA em um único checkpoint de 27B para GPUs de 16GB–24GB, Intel Arc XPU e Blackwell.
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

Executar agentes de navegador autônomos localmente ficou muito mais simples.

Quando construímos e testamos o WebBrain com LLMs locais, o melhor desempenho dos agentes geralmente vem do pareamento de dois ou três modelos separados em paralelo:

- Um **LLM com capacidade de visão** para ver e raciocinar sobre a interface e o estado do navegador.
- Um **modelo rápido de decisões tipadas estilo Jev** para roteamento e pontuação estruturados.
- **Alinhamento sem censura (abliterated)** para que fluxos de trabalho reais de agentes não travem por recusas falso-positivas.

No hardware local, equilibrar vários modelos de 20B+ ao mesmo tempo é brutal para a VRAM e para a latência.

Por isso construímos e lançamos um conjunto unificado de modelos que substitui a pilha multi-modelo em uma única GPU de consumo: **`Qwen3.8-27B-Perplexing-Pegasus-Heretic`**.

## O que cabe em um único checkpoint de 27B

- **Visão multimodal + chat + raciocínio (`<think>`) + tool calling:** Construído sobre o **Qwen3.8-27B**, com suporte a compreensão de capturas de tela, traços de raciocínio e chamadas nativas de ferramentas em um só modelo.
- **Leitura de decisões tipadas `pplx-decider` da Perplexity:** Preserva a cabeça `decision/` junto de um `lm_head` intacto para roteamento e pontuação estruturados.
- **Abliteration Heretic ARA:** Alcança **0/8 sondas de recusa de benchmark** mantendo **100% (30/30) de concordância em decisões tipadas** em relação ao modelo Pegasus original.
- **Multi-Token Prediction (MTP):** Todos os 15 tensores `mtp.*` são preservados, com `blk.64` mantido em `Q8_0` nos GGUFs IQ/3-bit.
- **Cabendo em uma única GPU local:** Roda com **16GB de VRAM** (`IQ3_XXS` / `Q3_K_M` + `mmproj`) ou **24GB de VRAM** (`Q4_K_M` + `mmproj`).

## Quatro repositórios do Hugging Face prontos para hardware (Apache-2.0)

Publicamos o lançamento de código aberto completo sob **Apache-2.0** em quatro repositórios do Hugging Face sob a WebBrain:

| Formato / Alvo | Runtime e hardware | Repositório |
| --- | --- | --- |
| **imatrix GGUF + mmproj F16** | `llama.cpp` / LM Studio (GPUs de 16GB–24GB) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF) |
| **AutoRound INT4** | `vLLM` (Intel Arc Pro B70 32GB XPU & NVIDIA CUDA) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4) |
| **NVFP4 + FP8** | `vLLM` (NVIDIA Blackwell `sm_100`/`sm_120` com MTP) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4) |
| **Pesos BF16 base** | Referência de precisão completa e quantização a jusante | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic) |

## Agradecimentos

Muito obrigado ao **time do Alibaba Qwen**, à **Perplexity** e à **AveLabs (AvecdrA)** no Hugging Face pelos modelos fundamentais nos quais este trabalho se baseia.

Se você está construindo fluxos de trabalho no WebBrain ou qualquer pilha local de agente de visão + decisão, experimente e conte para nós em qual hardware você está rodando.

Tags: #OpenSourceAI #LocalLLM #AIAgents #WebBrain #vLLM #llamacpp #Qwen #ComputerUse #IntelArc #Blackwell
