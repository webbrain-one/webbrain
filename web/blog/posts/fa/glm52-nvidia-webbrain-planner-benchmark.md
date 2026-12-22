---
title: >
  GLM-5.2 هنوز مرجع جدید برنامه‌ریز WebBrain نیست
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  ما z-ai/glm-5.2 را در مجموعه‌آزمون‌های برنامه‌ریز ابزار-اولِ عامل مرورگر WebBrain به حالت‌های frozen، full، mid و compact روی NVIDIA اجرا کردیم. او باید نامزد مدل بازِ مرزی قوی‌تری از مرجع قدیمی Sonnet باشد، اما این نتیجهٔ باریک برنامه‌ریز محتاط‌تر است.
excerpt: >
  GLM-5.2 پس از اجراهای ازسرگرفته، چهار مجموعهٔ برنامه‌ریز 100-موردی WebBrain را با صفر خطای انتقالی کامل کرد. سطر frozen روی 69% هم‌ترازی با Sonnet، 21 فراخوان اول دقیق و 36 تطابق نام ابزار ایده‌آل می‌نشیند.
titleTag: >
  GLM-5.2 هنوز مرجع جدید برنامه‌ریز WebBrain نیست - وبلاگ WebBrain
ogTitle: >
  GLM-5.2 هنوز مرجع جدید برنامه‌ریز WebBrain نیست
ogDescription: >
  z-ai/glm-5.2 مجموعه‌آزمون‌های برنامه‌ریز frozen، full، mid و compact وب‌سایت WebBrain را روی NVIDIA کامل کرد، اما نتایج ابزار-اولِ او هنوز او را به نقطهٔ مرجع جدید WebBrain تبدیل نمی‌کند.
twitterTitle: >
  مجموعه‌آزمون برنامه‌ریز WebBrain با GLM-5.2
twitterDescription: >
  GLM-5.2 از طریق NVIDIA: نتایج برنامه‌ریز ابزار-اولِ WebBrain در frozen/full/mid/compact، با 69% هم‌ترازی frozen با Sonnet و بدون ادعاهای سرعت سرویس‌دهی.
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
  `z-ai/glm-5.2` همان نوع نامزد مدل بازِ مرزی است که باید WebBrain را به توجه وادارد. ما او را از میان مجموعهٔ برنامه‌ریز frozen وب‌سایت WebBrain و لایه‌های پرامپت فعلی Full، Mid و Compact با استفاده از نقطهٔ پایانی chat-completions سازگار با OpenAI در NVIDIA اجرا کردیم. انتظار پیشین بالا بود: مدل‌های این رده باید در بسیاری از زمینه‌های عمومی بهتر از مرجع قدیمی Sonnet باشند. با این حال، در هارنس برنامه‌ریز ابزار-اولِ مرورگر WebBrain نتیجه مفید است اما تعیین‌کنندهٔ مرجع نیست.
---

## چرا این اجرا اهمیت دارد

[مرجع API انویدیا `z-ai/glm-5.2` را فهرست می‌کند](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) به‌عنوان یک Large Language Model که از طریق API chat-completions آن در دسترس است. همین او را به هدفی آسان برای یک بررسی برنامه‌ریز WebBrain تبدیل کرد: همان runner، همان عدسک امتیازدهی ابزار-اول، اما مدلی که باید به مرز دانش نزدیک‌تر از اسنپ‌شات قدیمی Sonnet باشد که به‌عنوان خط مرجع پایدار استفاده کرده‌ایم.

آن جملهٔ آخر مهم است. ما "Sonnet match" را نمرهٔ هوش جهان‌شمول **نمی‌خوانیم**. در این نوشته‌ها معنای باریک‌تری دارد: آیا مدل همان نام ابزار اول را انتخاب کرد که در سطر ذخیره‌شدهٔ Claude Sonnet 4.6 از 23 مه 2026 آمده بود؟ آن سطر Sonnet مفید است چون یک ردرفتار ثابت و واقعی از عامل مرورگر به ما می‌دهد. آن مقدس نیست.

سؤال اینجا ساده بود: آیا GLM-5.2 می‌تواند نقطهٔ مرجع بهتری برای برنامه‌ریز WebBrain شود، یا دست‌کم به‌وضوح خطِ مبنا قدیمی به‌شکل Sonnet را جابه‌جا کند؟

از این اجرا، نه.

## چه اجرا کردیم

اجرای frozen از همان خط مبنای WebBrain مورخ 23 مه 2026 استفاده کرد که نوشته‌های اخیر برنامه‌ریز استفاده کرده بودند: پرامپت سیستمی و طرح 41 ابزاری Claude Sonnet 4.6، با hash سیستم `5c4fac1387025050`.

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

سپس لایه‌های پرامپت فعلی WebBrain Act را با طرح‌های ابزار فعلی اجرا کردیم:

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

این یک اجرای بومی OpenAI structured-tools بود. هیچ fallback الگوی چتی استفاده نشد و بارِ درخواست‌ها ذخیره نشد.

یک نکتهٔ عملیاتی: ما از لایهٔ رایگان NVIDIA استفاده کردیم، پس مجموعهٔ کامل زمان زیادی برد و به پاس‌های ازسرگرفته نیاز داشت. من از این اجرا برای ادعای عملکرد سرویس‌دهی استفاده نمی‌کردم.

فایل‌های نتیجه در مخزن:

| مجموعه | فهرست نتایج |
| --- | --- |
| Frozen | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| Full | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| Mid | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| Compact | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## نتایج

| مجموعه | مورد | تجزیه‌شده / معتبر | فراخوان اول دقیق | نام ابزار ایده‌آل | تطابق با Sonnet | تطابق با Sonnet وقتی Sonnet ابزار زده بود |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Frozen | 100/100 | 89/89 | 21/100 | 36/100 | 69/100 | 64/92 |
| Full | 100/100 | 87/87 | 20/100 | 35/100 | 66/100 | 61/92 |
| Mid | 100/100 | 83/83 | 23/100 | 36/100 | 68/100 | 61/92 |
| Compact | 100/100 | 85/85 | 20/100 | 33/100 | 64/100 | 59/92 |

سالم‌ترین بخش نتیجه، قابلیت اطمینان است: هر چهار مجموعهٔ شامل‌شده در 100/100 مورد تمام شد، و هر فراخوان ابزار-اولِ تجزیه‌شده از یک نام ابزار معتبر برای طرح همان مجموعه استفاده کرد.

خوانش کیفیت برنامه‌ریز مخلوط‌تر است. سطر frozen تمیزترین مقایسهٔ سیب-با-سیب در برابر ردرفتار قدیمی Sonnet است و روی 69/100 هم‌ترازی نام-با-Sonnet می‌نشیند. این محترمانه است، اما برای اینکه GLM-5.2 لنگر جدید این مجموعه‌آزمون شود کافی نیست. لایه‌های فعلی Full، Mid و Compact همه تقریباً در همان محدوده می‌مانند، که مفید است چون نشان می‌دهد نتیجه صرفاً یک مصنوعِ پرامپتِ frozen نیست.

امتیازهای دقیق و نام-ایده‌آل هم محتاط‌اند. GLM-5.2 می‌تواند ابزارهای مرورگر معقولی انتخاب کند، اما در این مواردِ frozen به‌طور پیوسته به کنش اولِ هنجارِ WebBrain نمی‌رسد.

## جمع‌بندی

خوانش من این است: GLM-5.2 همچنان مدلی مهم است که باید در ماتریس WebBrain نگه داشته شود، اما این نتیجه مرجع قدیمی Sonnet را جایگزین نمی‌کند. از منظر توانمندی گسترده‌ترِ مدل باید از آن اسنپ‌شات قدیمی Sonnet قوی‌تر باشد؛ این هارنس صرفاً پرسش دیگری، باریک‌تر، می‌پرسد.

مقایسهٔ بهتر بعدی احتمالاً سطر قدیمی دیگری از Sonnet نیست. دستهٔ مرزی بعدی است: ChatGPT 5.6 Sol، Claude Fable 5 و سایر سیستم‌های رده‌بالای تازه، هر زمان که اجرای آن‌ها از همان مجموعه عملی شود. شاید GLM-5.2 را بیرون از لایهٔ رایگان هم دوباره اجرا کنیم، جایی که قیدهای عملیاتی تمیزترند.

فعلاً، نتیجه‌گیری محافظه‌کارانه این است:

> GLM-5.2 نامزد جدی برنامه‌ریز WebBrain است، اما هنوز نقطهٔ مرجع جدید برنامه‌ریز WebBrain نیست.
