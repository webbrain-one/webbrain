---
title: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: یک مدل 27B برای بینایی محلی، فراخوانی ابزار و تصمیم‌های نوع‌دار
slug: qwen38-27b-perplexing-pegasus-heretic
sortOrder: -480
date: 2026-11-16
readTime: 4 min read
description: >
  ما Qwen3.8-27B-Perplexing-Pegasus-Heretic (Apache-2.0) را منتشر کردیم: یک مدل یکپارچه 27B که بینایی چندوجهی، فراخوانی ابزار، تصمیم‌های نوع‌دار pplx-decider، MTP و abliteration به‌وسیله Heretic ARA را برای استنتاج محلی روی یک GPU ترکیب می‌کند.
excerpt: >
  به‌جای درگیر شدن با مدل‌های جداگانهٔ بینایی، تصمیم و بدون سانسور روی سخت‌افزار محلی، Qwen3.8-27B-Perplexing-Pegasus-Heretic هر سه را در یک checkpoint اندازهٔ 27B جای می‌دهد که روی GPU 16GB یا 24GB جا می‌شود.
cardTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic
titleTag: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: مدل یکپارچهٔ عامل محلی - وبلاگ WebBrain
ogTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: مدل یکپارچهٔ عامل محلی بینایی + تصمیم
ogDescription: >
  انتشار Apache-2.0 در قالب‌های GGUF، AutoRound INT4، NVFP4/FP8 و BF16. بینایی چندوجهی، فراخوانی ابزار، خوانش pplx-decider، MTP و 0/8 کاوشگر رد کردن با 100% توافق در تصمیم‌های نوع‌دار.
twitterTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: یک مدل 27B برای عامل‌های مرورگر محلی
twitterDescription: >
  بینایی چندوجهی، تفکر، فراخوانی ابزار، تصمیم‌های نوع‌دار pplx-decider، MTP و abliteration به‌وسیله Heretic ARA در یک checkpoint اندازهٔ 27B برای GPUهای 16GB–24GB، Intel Arc XPU و Blackwell.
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

اجرای عامل‌های مرورگر خودمختار به‌صورت محلی حالا خیلی ساده‌تر شده است.

وقتی WebBrain را روی مدل‌های زبانی بزرگ محلی می‌سازیم و آزمایش می‌کنیم، اوج کارایی عامل معمولاً از جفت‌کردن دو یا سه مدل جداگانه به‌صورت موازی به دست می‌آید:

- یک **LLM دارای قابلیت بینایی** برای دیدن و استدلال دربارهٔ رابط کاربری و وضعیت مرورگر.
- یک **مدل سریع تصمیم نوع‌دار به سبک Jev** برای مسیریابی و امتیازدهی ساختاریافته.
- **هم‌ترازی بدون سانسور (abliterated)** تا گردش‌های کاری واقعی عامل روی رد کردن‌های مثبت‌کاذب متوقف نشوند.

روی سخت‌افزار محلی، هم‌زمان گرداندن چند مدل 20B+ به VRAM و تأخیر ظلم می‌کند.

به همین دلیل یک مجموعهٔ مدل یکپارچه ساختیم و منتشر کردیم که جای پشتهٔ چندمدلی را روی یک GPU مصرفی می‌گیرد: **`Qwen3.8-27B-Perplexing-Pegasus-Heretic`**.

## چه چیزهایی در یک checkpoint اندازهٔ 27B جا شده است

- **بینایی چندوجهی + گفت‌وگو + تفکر (`<think>`) + فراخوانی ابزار:** ساخته‌شده روی **Qwen3.8-27B**، با پشتیبانی از فهم تصویر صفحه، ردپاهای استدلال و فراخوانی‌های بومی ابزار در یک مدل.
- **خوانش تصمیم نوع‌دار Perplexity `pplx-decider`:** سرِ `decision/` را در کنار `lm_head` سالم حفظ می‌کند تا مسیریابی و امتیازدهی ساختاریافته ممکن شود.
- **abliteration به‌وسیله Heretic ARA:** به **0/8 کاوشگر رد کردن در بنچمارک** می‌رسد و در عین حال **100% (30/30) توافق در تصمیم‌های نوع‌دار** را نسبت به مدل اصلی Pegasus حفظ می‌کند.
- **Multi-Token Prediction (MTP):** هر 15 تانسور `mtp.*` حفظ شده‌اند و `blk.64` در GGUFهای IQ/3-bit روی `Q8_0` نگه داشته شده است.
- **جاگیری روی یک GPU محلی:** روی **16GB VRAM** (`IQ3_XXS` / `Q3_K_M` + `mmproj`) یا **24GB VRAM** (`Q4_K_M` + `mmproj`) اجرا می‌شود.

## چهار مخزن Hugging Face آمادهٔ سخت‌افزار (Apache-2.0)

انتشار کامل متن‌باز را تحت **Apache-2.0** در چهار مخزن Hugging Face زیرمجموعهٔ WebBrain منتشر کردیم:

| قالب / هدف | زمان اجرا و سخت‌افزار | مخزن |
| --- | --- | --- |
| **imatrix GGUF + mmproj F16** | `llama.cpp` / LM Studio (GPUهای 16GB–24GB) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF) |
| **AutoRound INT4** | `vLLM` (Intel Arc Pro B70 32GB XPU & NVIDIA CUDA) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4) |
| **NVFP4 + FP8** | `vLLM` (NVIDIA Blackwell `sm_100`/`sm_120` با MTP) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4) |
| **وزن‌های پایهٔ BF16** | مرجع دقت کامل و کمّیت‌سازی پایین‌دستی | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic) |

## سپاسگزاری

سپاس بزرگ به **تیم Alibaba Qwen**، **Perplexity** و **AveLabs (AvecdrA)** در Hugging Face برای مدل‌های بنیادینی که این کار روی آن‌ها ساخته شده است.

اگر در حال ساخت گردش‌های کاری WebBrain یا هر پشتهٔ عامل محلی بینایی + تصمیم هستید، آن را بیازمایید و به ما بگویید روی چه سخت‌افزاری اجرا می‌کنید.

برچسب‌ها: #OpenSourceAI #LocalLLM #AIAgents #WebBrain #vLLM #llamacpp #Qwen #ComputerUse #IntelArc #Blackwell
