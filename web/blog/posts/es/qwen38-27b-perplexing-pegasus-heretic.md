---
title: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: un solo modelo de 27B para visión local, invocación de herramientas y decisiones tipadas
slug: qwen38-27b-perplexing-pegasus-heretic
sortOrder: -480
date: 2026-11-16
readTime: 4 min read
description: >
  Publicamos Qwen3.8-27B-Perplexing-Pegasus-Heretic (Apache-2.0): un modelo unificado de 27B que combina visión multimodal, invocación de herramientas, decisiones tipadas pplx-decider, MTP y abliteración Heretic ARA para inferencia local en una sola GPU.
excerpt: >
  En lugar de manejar modelos separados de visión, de decisión y sin censura en hardware local, Qwen3.8-27B-Perplexing-Pegasus-Heretic reúne los tres en un único checkpoint de 27B que cabe en una GPU de 16GB o 24GB.
cardTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic
titleTag: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: modelo de agente local unificado - Blog de WebBrain
ogTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: modelo unificado de agente local de visión + decisión
ogDescription: >
  Lanzamiento Apache-2.0 en GGUF, AutoRound INT4, NVFP4/FP8 y BF16. Visión multimodal, invocación de herramientas, lectura pplx-decider, MTP y 0/8 sondas de rechazo con un 100% de acuerdo en decisiones tipadas.
twitterTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: un solo modelo de 27B para agentes de navegador locales
twitterDescription: >
  Visión multimodal, razonamiento, invocación de herramientas, decisiones tipadas pplx-decider, MTP y abliteración Heretic ARA en un único checkpoint de 27B para GPUs de 16GB–24GB, Intel Arc XPU y Blackwell.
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

Ejecutar agentes de navegador autónomos en local acaba de volverse mucho más sencillo.

Cuando construimos y probamos WebBrain con LLMs locales, el máximo rendimiento de los agentes suele lograrse combinando en paralelo dos o tres modelos separados:

- Un **LLM con capacidad de visión** para ver y razonar sobre la interfaz y el estado del navegador.
- Un **modelo rápido estilo Jev / de decisiones tipadas** para enrutado y puntuación estructurados.
- **Alineación sin censura (abliterada)** para que los flujos de trabajo reales de los agentes no se atasquen por rechazos falsopositivos.

En hardware local, manejar varios modelos de más de 20B a la vez es brutal para la VRAM y la latencia.

Por eso construimos y publicamos una suite de modelos unificada que reemplaza el stack multi-modelo en una sola GPU de consumo: **`Qwen3.8-27B-Perplexing-Pegasus-Heretic`**.

## Qué incluye un único checkpoint de 27B

- **Visión multimodal + chat + razonamiento (`<think>`) + invocación de herramientas:** construido sobre **Qwen3.8-27B**, con comprensión de capturas de pantalla, trazas de razonamiento y llamadas nativas a herramientas en un solo modelo.
- **Lectura de decisiones tipadas `pplx-decider` de Perplexity:** conserva la cabeza `decision/` junto a un `lm_head` intacto para el enrutado y la puntuación estructurados.
- **Abliteración Heretic ARA:** logra **0/8 sondas de rechazo en el benchmark** manteniendo un **100% (30/30) de acuerdo en decisiones tipadas** frente al modelo Pegasus original.
- **Predicción de múltiples tokens (MTP):** se conservan los 15 tensores `mtp.*`, y `blk.64` se mantiene en `Q8_0` en los GGUF IQ/3-bit.
- **Ajuste local en una sola GPU:** funciona con **16GB de VRAM** (`IQ3_XXS` / `Q3_K_M` + `mmproj`) o **24GB de VRAM** (`Q4_K_M` + `mmproj`).

## Cuatro repositorios de Hugging Face listos para cada hardware (Apache-2.0)

Hemos publicado el lanzamiento de código abierto completo bajo **Apache-2.0** en cuatro repositorios de Hugging Face bajo WebBrain:

| Formato / Objetivo | Entorno de ejecución y hardware | Repositorio |
| --- | --- | --- |
| **imatrix GGUF + mmproj F16** | `llama.cpp` / LM Studio (GPUs de 16GB–24GB) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF) |
| **AutoRound INT4** | `vLLM` (Intel Arc Pro B70 32GB XPU y NVIDIA CUDA) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4) |
| **NVFP4 + FP8** | `vLLM` (NVIDIA Blackwell `sm_100`/`sm_120` con MTP) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4) |
| **Pesos base en BF16** | Referencia de precisión completa y cuantización posterior | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic) |

## Agradecimientos

Un gran agradecimiento al **equipo de Alibaba Qwen**, a **Perplexity** y a **AveLabs (AvecdrA)** en Hugging Face por los modelos fundamentales sobre los que se construye esto.

Si estás creando flujos de trabajo de WebBrain o cualquier stack local de visión + decisión para agentes, pruébalo y cuéntanos en qué hardware lo estás ejecutando.

Etiquetas: #OpenSourceAI #LocalLLM #AIAgents #WebBrain #vLLM #llamacpp #Qwen #ComputerUse #IntelArc #Blackwell
