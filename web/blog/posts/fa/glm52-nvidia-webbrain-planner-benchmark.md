---
title: >
  GLM-5.2 هنوز نقطه مرجع جدید برنامه‌ریز WebBrain نیست
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  z-ai/glm-5.2 را در مجموعه‌آزمون‌های planner برای ابزار نخست عامل مرورگر WebBrain در حالت‌های frozen، full، mid و compact روی NVIDIA اجرا کردیم. او باید نامزد مدل بازِ مرزِ دانش قوی‌تر از مرجع قدیمی Sonnet باشد، اما این نتیجه باریکِ برنامه‌ریزی محتاط‌تر است.
excerpt: >
  GLM-5.2 چهار مجموعه‌آزمون planner صد موردی WebBrain را پس از اجراهای ازسرگرفته با خطای انتقال صفر به پایان رساند. سطر frozen روی 69٪ هم‌راستایی با Sonnet، 21 فراخوان نخست دقیق و 36 تطابق نام ابزار ایده‌آل قرار می‌گیرد.
titleTag: >
  GLM-5.2 هنوز نقطه مرجع جدید برنامه‌ریز WebBrain نیست - وبلاگ WebBrain
ogTitle: >
  GLM-5.2 هنوز نقطه مرجع جدید برنامه‌ریز WebBrain نیست
ogDescription: >
  z-ai/glm-5.2 مجموعه‌آزمون‌های planner مربوط به frozen، full، mid و compact را در WebBrain روی NVIDIA به پایان رساند، اما نتایج ابزار نخست او هنوز او را به نقطه مرجع جدید WebBrain تبدیل نمی‌کند.
twitterTitle: >
  مجموعه‌آزمون planner WebBrain برای GLM-5.2
twitterDescription: >
  GLM-5.2 از طریق NVIDIA: نتایج planner ابزار نخست WebBrain در حالت‌های frozen/full/mid/compact، با 69٪ هم‌راستایی frozen با Sonnet و بدون ادعاهای سرعت سرویس‌دهی.
keywords:
  - WebBrain
  - GLM-5.2
  - z-ai
  - NVIDIA
  - browser agent
  - planner benchmark
  - tool calling
  - frontier model
tags:
  - GLM-5.2
  - NVIDIA
  - z-ai
lede: >
  `z-ai/glm-5.2` همان نوع نامزد مدل بازِ مرزِ دانش است که باید توجه WebBrain را جلب کند. آن را در مجموعه planner منجمد (frozen) WebBrain و لایه‌های فعلیِ دستورِ Full، Mid و Compact با استفاده از نقطه پایانی chat-completions سازگار با OpenAI در NVIDIA اجرا کردیم. انتظار پیشین بالا بود: این رده از مدل‌ها باید در بسیاری زمینه‌های عمومی بهتر از مرجع قدیمی Sonnet باشد. با این حال، در harness برنامه‌ریز مرورگرِ ابزارِ نخستِ WebBrain، نتیجه مفید است اما مرجع‌ساز نیست.
---

## چرا این اجرا اهمیت دارد

[مرجع API انویدیا](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) گزینه `z-ai/glm-5.2` را به‌عنوان یک Large Language Model که از طریق API چت‌تکمیلی‌اش در دسترس است فهرست کرده است. همین آن را هدف آسانی برای بررسی planner وب‌برین می‌کرد: همان runner، همان عدسک امتیازدهی ابزار نخست، اما مدلی که باید به مرز دانش نزدیک‌تر از snapshot قدیمی Sonnet باشد که به‌عنوان خط مرجع پایدار استفاده کرده‌ایم.

این جمله آخر مهم است. ما "Sonnet match" را نمره هوش جهان‌شمول **نمی‌خوانیم**. در این نوشته‌ها معنای باریک‌تری دارد: آیا مدل همان نام ابزار نخست را انتخاب کرد که در سطر ذخیره‌شده Claude Sonnet 4.6 مورخ 23 مه 2026 آمده بود؟ آن سطر Sonnet مفید است چون یک trace رفتاری واقعی و ثابت از عامل مرورگر به ما می‌دهد. آن چیزی مقدس نیست.

سوال اینجا ساده بود: آیا GLM-5.2 می‌تواند نقطه مرجع planner بهتری برای WebBrain شود، یا حداقل baseline قدیمی به شکل Sonnet را به‌وضوح جابه‌جا کند؟

از این اجرا، نه.

## چه چیزی را اجرا کردیم

اجرای frozen از همان baseline وب‌برین مورخ 23 مه 2026 استفاده کرد که نوشته‌های اخیر planner از آن استفاده کرده بودند: system prompt و schema 41 ابزاری Claude Sonnet 4.6، system hash `5c4fac1387025050`.

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52 \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

سپس لایه‌های فعلیِ دستور WebBrain Act را با schema ابزارهای فعلی اجرا کردیم:

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-full \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-mid \
  --tier mid \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-compact \
  --tier compact \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request
```

این یک اجرای بومی OpenAI structured-tools بود. از هیچ fallback برای chat-template استفاده نشد و بارخواست‌ها ذخیره نشدند.

یک نکته عملیاتی: از free tier انویدیا استفاده کردیم، به همین دلیل مجموعه کامل زمان زیادی برد و به passهای ازسرگرفته نیاز داشت. من از این اجرا برای ادعای عملکرد سرویس‌دهی استفاده نمی‌کنم.

فایل‌های نتیجه در مخزن:

| مجموعه‌آزمون | دایرکتوری نتیجه |
| --- | --- |
| Frozen | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| Full | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| Mid | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| Compact | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## نتایج

سالم‌ترین بخش نتیجه، قابلیت اطمینان است: هر چهار مجموعه‌آزمونِ لحاظ‌شده با 100/100 مورد به پایان رسیدند و هر فراخوان ابزار نخستِ تجزیه‌شده از نام ابزار معتبر برای schema همان مجموعه استفاده کرد.

خوانش کیفیت برنامه‌ریزی مخلوط‌تر است. سطر frozen تمیزترین مقایسه سیب با سیب در برابر trace قدیمی Sonnet است و روی 69/100 هم‌راستایی نام با Sonnet قرار می‌گیرد. این قابل احترام است، اما کافی نیست تا GLM-5.2 لنگر جدید این benchmark شود. لایه‌های فعلی Full، Mid و Compact همه تقریباً در همان بازه می‌مانند، که مفید است چون نشان می‌دهد نتیجه صرفاً یک artifact دستورِ frozen نیست.

امتیازهای exact و ideal-name هم محتاط‌اند. GLM-5.2 می‌تواند ابزارهای مرورگر معقولی انتخاب کند، اما در این مواردِ frozen به‌طور سازگار روی کنش نخستِ مرجع WebBrain فرود نمی‌آید.

## خوانش

خوانش من این است: GLM-5.2 همچنان مدل مهمی است که باید در ماتریس WebBrain نگه داشته شود، اما این نتیجه مرجع قدیمی Sonnet را جایگزین نمی‌کند. از نظر توانایی کلی مدل باید از آن snapshot قدیمی Sonnet قوی‌تر باشد؛ این harness صرفاً پرسش باریک‌تر و متفاوتی می‌پرسد.

مقایسه بهتر بعدی احتمالاً سطری دیگر از Sonnet قدیمی نیست. دسته بعدی مرز دانش است: ChatGPT 5.6 Sol، Claude Fable 5 و سایر سامانه‌های رده‌بالای جدید، هر زمان که اجرای آن‌ها از طریق همان مجموعه‌آزمون عملی شد. ممکن است GLM-5.2 را بیرون از free tier هم دوباره اجرا کنیم، جایی که محدودیت‌های عملیاتی تمیزترند.

فعلاً، نتیجه‌گیری محافظه‌کارانه این است:

> GLM-5.2 نامزد جدی planner برای WebBrain است، اما هنوز نقطه مرجع جدید برنامه‌ریز WebBrain نیست.
