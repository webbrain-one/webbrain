---
title: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: одна модель 27B для локального зору, виклику інструментів і типізованих рішень
slug: qwen38-27b-perplexing-pegasus-heretic
sortOrder: -480
date: 2026-11-16
readTime: 4 min read
description: >
  Ми випустили Qwen3.8-27B-Perplexing-Pegasus-Heretic (Apache-2.0): уніфіковану модель на 27B, що поєднує мультимодальний зір, виклик інструментів, типізовані рішення pplx-decider, MTP та аблітерацію Heretic ARA для локального інференсу на одному GPU.
excerpt: >
  Замість того щоб тримати на локальному обладнанні окремі моделі зору, ухвалення рішень і модель без цензури, Qwen3.8-27B-Perplexing-Pegasus-Heretic пакує всі три в один чекпойнт 27B, який поміщається на GPU 16GB або 24GB.
cardTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic
titleTag: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: уніфікована локальна агентна модель - Блог WebBrain
ogTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: уніфікована модель локального агента «зір + рішення»
ogDescription: >
  Реліз під Apache-2.0 у форматах GGUF, AutoRound INT4, NVFP4/FP8 і BF16. Мультимодальний зір, виклик інструментів, зчитування pplx-decider, MTP і 0/8 перевірок на відмову за 100% збігу типізованих рішень.
twitterTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: одна модель 27B для локальних браузерних агентів
twitterDescription: >
  Мультимодальний зір, міркування, виклик інструментів, типізовані рішення pplx-decider, MTP та аблітерація Heretic ARA в одному чекпойнті 27B для GPU 16GB–24GB, Intel Arc XPU та Blackwell.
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

Запуск автономних браузерних агентів локально став набагато простішим.

Коли ми збираємо та тестуємо WebBrain на локальних LLM, пікова продуктивність агентів зазвичай досягається паралельною зв'язкою з двох-трьох окремих моделей:

- **LLM із підтримкою зору** — щоб бачити й міркувати про інтерфейс та стан браузера.
- **Швидка модель у стилі Jev / типізованих рішень** — для структурованої маршрутизації та скорингу.
- **Вирівнювання без цензури (аблітероване)**, щоб реальні агентні робочі процеси не зависали на хибнопозитивних відмовах.

На локальному обладнанні жонглювати кількома моделями 20B+ одночасно — жорстоко для VRAM і затримок.

Тому ми створили й випустили єдиний набір моделей, який замінює мультимодельний стек на одному споживчому GPU: **`Qwen3.8-27B-Perplexing-Pegasus-Heretic`**.

## Що пакується в один чекпойнт 27B

- **Мультимодальний зір + чат + міркування (`<think>`) + виклик інструментів:** побудовано на **Qwen3.8-27B** — розуміння скриншотів, траси міркувань і нативні виклики інструментів в одній моделі.
- **Зчитування типізованих рішень Perplexity `pplx-decider`:** зберігає голову `decision/` поряд із неушкодженою `lm_head` для структурованої маршрутизації та скорингу.
- **Аблітерація Heretic ARA:** досягає **0/8 перевірок на відмову в бенчмарку**, зберігаючи **100% (30/30) збіг типізованих рішень** із початковою моделлю Pegasus.
- **Багатотокенне передбачення (MTP):** усі 15 тензорів `mtp.*` збережено, а `blk.64` в IQ/3-bit GGUF залишається в `Q8_0`.
- **Локальний запуск на одному GPU:** працює з **16GB VRAM** (`IQ3_XXS` / `Q3_K_M` + `mmproj`) або **24GB VRAM** (`Q4_K_M` + `mmproj`).

## Чотири готові до обладнання репозиторії Hugging Face (Apache-2.0)

Ми опублікували повний open-source реліз під **Apache-2.0** у чотирьох репозиторіях Hugging Face під іменем WebBrain:

| Формат / Ціль | Середовище виконання та обладнання | Репозиторій |
| --- | --- | --- |
| **imatrix GGUF + mmproj F16** | `llama.cpp` / LM Studio (GPU 16GB–24GB) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF) |
| **AutoRound INT4** | `vLLM` (Intel Arc Pro B70 32GB XPU та NVIDIA CUDA) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4) |
| **NVFP4 + FP8** | `vLLM` (NVIDIA Blackwell `sm_100`/`sm_120` із MTP) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4) |
| **Базові ваги BF16** | Опора повної точності та подальше квантування | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic) |

## Подяки

Величезна подяка **команді Alibaba Qwen**, **Perplexity** та **AveLabs (AvecdrA)** на Hugging Face за базові моделі, на яких усе це побудовано.

Якщо ви будуєте робочі процеси WebBrain або будь-який локальний стек «зір + рішення» для агентів — спробуйте й розкажіть, на якому обладнанні ви це запускаєте.

Теги: #OpenSourceAI #LocalLLM #AIAgents #WebBrain #vLLM #llamacpp #Qwen #ComputerUse #IntelArc #Blackwell
