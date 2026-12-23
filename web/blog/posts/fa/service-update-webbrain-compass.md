---
title: >
  به‌روزرسانی سرویس: بازگردانی WebBrain Compass پس از اختلالات upstream در Novita
slug: service-update-webbrain-compass
sortOrder: -350
date: 2026-10-14
readTime: 2 min read
description: >
  یک به‌روزرسانی کوتاه وضعیت درباره اختلالات موقت WebBrain Compass که ناشی از یک مشکل زیرساختی در Novita بود و اکنون برطرف شده است.
excerpt: >
  خطاهای متناوبی که WebBrain Compass را تحت تأثیر قرار داده بودند، پس از یک مشکل زیرساختی upstream با Novita برطرف شدند. سرویس به حالت عادی بازگشته است.
titleTag: >
  به‌روزرسانی سرویس: بازگردانی WebBrain Compass - وبلاگ WebBrain
ogTitle: >
  به‌روزرسانی سرویس: بازگردانی WebBrain Compass
ogDescription: >
  WebBrain Compass پس از اختلالات موقت با ارائه‌دهنده زیرساخت ما، Novita، دوباره کاملاً در حال کار است.
twitterTitle: >
  به‌روزرسانی سرویس: بازگردانی WebBrain Compass
twitterDescription: >
  مشکلات موقت اتصال WebBrain Compass به دلیل خطاهای upstream در Novita برطرف شدند.
keywords:
  - WebBrain Compass
  - service update
  - Novita
  - system status
tags:
  - WebBrain Compass
  - Novita
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  اگر در چند روز گذشته با خطاهای اتصال یا timeout در WebBrain Compass مواجه شدید، تنها نبودید. یک مشکل upstream با Novita، ارائه‌دهنده زیرساخت ما برای استنتاج میزبانی‌شده، باعث اختلالات متناوب در ترافیک Compass شده بود. مشکل ریشه‌ای شناسایی و برطرف شده است و Compass به عملکرد عادی و پایدار بازگشته است.
---

## چه اتفاقی افتاد

WebBrain Compass سرویس مسیریابی میزبانی‌شده ماست که برای این طراحی شده تا کاربران بتوانند WebBrain را بدون نیاز به سخت‌افزار GPU محلی یا کلیدهای API خودشان، به‌صورت آماده به کار آزمایش و اجرا کنند. استنتاجی که این سرویس را پشتیبانی می‌کند روی زیرساخت Novita میزبانی می‌شود.

اوایل همین هفته، Novita با یک خطای پلتفرمی upstream مواجه شد که منجر به قطعی‌های گاه‌به‌گاه اتصال، زمان‌های پاسخِ افت‌کرده و شکست استنتاج برای درخواست‌های مسیریابی‌شده از طریق Compass شد. هرچند این یک قطعی کامل نبود، اما به این معنا بود که چند نشست در میانه یک نوبت شکست خوردند یا نتوانستند به worker راه دور متصل شوند.

## وضعیت فعلی

Novita این رخداد را برطرف کرد، و تله‌متری ما تأیید می‌کند که نرخ موفقیت درخواست‌ها، شمار خطاها و تأخیرهای پاسخ به سطح پایه بازگشته‌اند. همه نقاط پایانی WebBrain Compass سالم هستند.

اگر کلید API خودتان را به کار می‌برید (از طریق OpenRouter، Anthropic، OpenAI و غیره) یا WebBrain را کاملاً با یک مدل محلی از طریق Ollama، LM Studio یا vLLM اجرا می‌کنید، پیکربندی شما به‌صورت محلی اجرا می‌شود یا مستقیماً به ارائه‌دهنده انتخابی شما متصل می‌شود، بنابراین هرگز از این رخداد متأثر نشدید.

از صبر شما تا حل شدن این موضوع سپاسگزاریم. اگر هرگونه مشکل باقی‌مانده‌ای مشاهده کردید، لطفاً در [GitHub](https://github.com/webbrain-one/webbrain/issues) به ما اطلاع دهید یا در Discord با ما در تماس شوید.

Tags: #WebBrain #Compass #Novita #ServiceUpdate #Status
