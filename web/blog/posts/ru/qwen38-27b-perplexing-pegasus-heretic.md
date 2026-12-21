---
title: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: одна модель 27B для локального зрения, вызова инструментов и типизированных решений
slug: qwen38-27b-perplexing-pegasus-heretic
sortOrder: -480
date: 2026-11-16
readTime: 4 min read
description: >
  Мы выпустили Qwen3.8-27B-Perplexing-Pegasus-Heretic (Apache-2.0): унифицированную модель на 27B, объединяющую мультимодальное зрение, вызов инструментов, типизированные решения pplx-decider, MTP и аблитерацию Heretic ARA для локального инференса на одном GPU.
excerpt: >
  Вместо того чтобы держать на локальном оборудовании отдельные модели зрения, принятия решений и модель без цензуры, Qwen3.8-27B-Perplexing-Pegasus-Heretic упаковывает все три в один чекпойнт 27B, который помещается на GPU 16GB или 24GB.
cardTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic
titleTag: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: унифицированная локальная агентная модель - Блог WebBrain
ogTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: унифицированная модель локального агента «зрение + решения»
ogDescription: >
  Релиз под Apache-2.0 в форматах GGUF, AutoRound INT4, NVFP4/FP8 и BF16. Мультимодальное зрение, вызов инструментов, чтение pplx-decider, MTP и 0/8 проверок на отказ при 100% совпадении типизированных решений.
twitterTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: одна модель 27B для локальных браузерных агентов
twitterDescription: >
  Мультимодальное зрение, размышления, вызов инструментов, типизированные решения pplx-decider, MTP и аблитерация Heretic ARA в одном чекпойнте 27B для GPU 16GB–24GB, Intel Arc XPU и Blackwell.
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

Запуск автономных браузерных агентов локально стал намного проще.

Когда мы собираем и тестируем WebBrain на локальных LLM, пиковая производительность агентов обычно достигается параллельной связкой из двух-трёх отдельных моделей:

- **LLM с поддержкой зрения** — чтобы видеть и рассуждать об интерфейсе и состоянии браузера.
- **Быстрая модель в стиле Jev / типизированных решений** — для структурированной маршрутизации и скоринга.
- **Выравнивание без цензуры (аблитерированное)**, чтобы реальные агентные рабочие процессы не зависали на ложноположительных отказах.

На локальном оборудовании жонглировать несколькими моделями 20B+ одновременно — жестоко для VRAM и задержек.

Поэтому мы создали и выпустили единый набор моделей, который заменяет мультимодельный стек на одном потребительском GPU: **`Qwen3.8-27B-Perplexing-Pegasus-Heretic`**.

## Что упаковано в один чекпойнт 27B

- **Мультимодальное зрение + чат + размышления (`<think>`) + вызов инструментов:** построено на **Qwen3.8-27B** — понимание скриншотов, трассы рассуждений и нативные вызовы инструментов в одной модели.
- **Чтение типизированных решений Perplexity `pplx-decider`:** сохраняет голову `decision/` наряду с ненарушенной `lm_head` для структурированной маршрутизации и скоринга.
- **Аблитерация Heretic ARA:** достигает **0/8 проверок на отказ в бенчмарке**, сохраняя **100% (30/30) совпадение типизированных решений** с исходной моделью Pegasus.
- **Многотокенное предсказание (MTP):** все 15 тензоров `mtp.*` сохранены, а `blk.64` в IQ/3-bit GGUF остаётся в `Q8_0`.
- **Локальный запуск на одном GPU:** работает с **16GB VRAM** (`IQ3_XXS` / `Q3_K_M` + `mmproj`) или **24GB VRAM** (`Q4_K_M` + `mmproj`).

## Четыре готовых к оборудованию репозитория Hugging Face (Apache-2.0)

Мы опубликовали полный open-source релиз под **Apache-2.0** в четырёх репозиториях Hugging Face под именем WebBrain:

| Формат / Цель | Среда выполнения и оборудование | Репозиторий |
| --- | --- | --- |
| **imatrix GGUF + mmproj F16** | `llama.cpp` / LM Studio (GPU 16GB–24GB) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF) |
| **AutoRound INT4** | `vLLM` (Intel Arc Pro B70 32GB XPU и NVIDIA CUDA) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4) |
| **NVFP4 + FP8** | `vLLM` (NVIDIA Blackwell `sm_100`/`sm_120` с MTP) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4) |
| **Базовые веса BF16** | Опора полной точности и последующее квантование | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic) |

## Благодарности

Огромное спасибо **команде Alibaba Qwen**, **Perplexity** и **AveLabs (AvecdrA)** на Hugging Face за базовые модели, на которых всё это построено.

Если вы строите рабочие процессы WebBrain или любой локальный стек «зрение + решения» для агентов — попробуйте и расскажите, на каком оборудовании вы это запускаете.

Теги: #OpenSourceAI #LocalLLM #AIAgents #WebBrain #vLLM #llamacpp #Qwen #ComputerUse #IntelArc #Blackwell
