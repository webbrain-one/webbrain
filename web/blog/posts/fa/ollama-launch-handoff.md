---
title: >
  WebBrain اکنون یک handoff راه‌اندازی Ollama دارد
slug: ollama-launch-handoff
sortOrder: -10
date: 2026-07-02
readTime: 4 min read
description: >
  یک handoff راه‌اندازی جدید برای Ollama می‌تواند WebBrain را برای یک مدل محلی Ollama از یک دستور ترمینال پیکربندی کند. این یکپارچه‌سازی هنوز در Ollama بالادستی وجود ندارد، اما در حالی که به سمت یکپارچه‌سازی رسمی کار می‌کنیم، امروز از شاخه esokullu/ollama در دسترس است.
excerpt: >
  WebBrain اکنون می‌تواند از یک دستور راه‌اندازی Ollama پیکربندی شود: یک مدل محلی انتخاب کنید، صفحه handoff وب‌برین را باز کنید، اعلان مرورگر را تأیید کنید، و افزونه به‌طور خودکار به Ollama تغییر می‌کند. هنوز در Ollama بالادستی نیست، اما می‌توانید امروز از شاخه امتحان کنید.
titleTag: >
  اطلاعیه handoff راه‌اندازی Ollama برای WebBrain - وبلاگ WebBrain
ogTitle: >
  WebBrain اکنون یک handoff راه‌اندازی Ollama دارد
ogDescription: >
  handoff جدید WebBrain را از یک شاخه فورک Ollama امتحان کنید در حالی که به سوی یکپارچه‌سازی بالادستی Ollama کار می‌کنیم.
twitterTitle: >
  WebBrain اکنون یک handoff راه‌اندازی Ollama دارد
twitterDescription: >
  یک دستور می‌تواند یک مدل محلی Ollama را به WebBrain بسپارد و آن را در افزونه مرورگر فعال کند.
keywords:
  - WebBrain
  - Ollama
  - local LLM
  - browser agent
  - open source
  - Chrome extension
  - Firefox extension
  - Ollama launch
tags:
  - Ollama
  - Firefox extension
html: true
lede: >
  ما نخستین handoff کاری WebBrain را برای **Ollama launch** داریم. از یک ساخت محلی Ollama می‌توانید یک دستور اجرا کنید، مدلی را انتخاب کنید، یک اعلان مرورگر WebBrain را تأیید کنید، و WebBrain ارائه‌دهنده محلی خود را به همان مدل Ollama تغییر می‌دهد. این هنوز در Ollama بالادستی یکپارچه نشده است. فعلاً می‌توانید آن را از [شاخه codex/ollama-webbrain-launch-handoff در esokullu/ollama](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff) نصب کنید. امیدواریم Ollama آن را به‌صورت بالادستی یکپارچه کند.
---

<figure>
  <img src="/assets/webbrain-ollama-heart.png" alt="لوگوی WebBrain، یک قلب و لوگوی Ollama برای اطلاعیه handoff راه‌اندازی">
  <figcaption>WebBrain اکنون می‌تواند جزئیات راه‌اندازی Ollama محلی را از یک دستور راه‌اندازی Ollama دریافت کند.</figcaption>
</figure>

## handoff چه کاری انجام می‌دهد

WebBrain از قبل از Ollama به‌عنوان یک ارائه‌دهنده سازگار با OpenAI محلی پشتیبانی می‌کند. handoff جدید، اصطکاک صفحه تنظیمات پیرامون آن راه‌اندازی را از بین می‌برد.

به جای باز کردن تنظیمات WebBrain، تایپ یک URL پایه محلی، انتخاب یک مدل و بررسی دستی پنجره زمینه، Ollama می‌تواند یک URL راه‌اندازی WebBrain را با مقادیر درست که از پیش پیوست شده‌اند باز کند:

- مدل Ollama انتخاب‌شده
- URL پایه سازگار با OpenAI محلی، مانند `http://127.0.0.1:11434/v1`
- پنجره زمینه شناسایی‌شده
- یک علامت مبدأ تا WebBrain بداند این از Ollama آمده است

سپس WebBrain پیش از به‌روزرسانی ارائه‌دهنده محلی Ollama و فعال کردن آن، یک تأییدیه مرورگر می‌خواهد.

## از شاخه امتحان کنید

این یکپارچه‌سازی در زمان نگارش این نوشته بخشی از ساخت‌های رسمی بالادستی Ollama نیست. برای امتحان کردن، از شاخه بسازید:

```bash
git clone https://github.com/esokullu/ollama.git
cd ollama
git switch codex/ollama-webbrain-launch-handoff
cmake -S . -B build -G Ninja -DOLLAMA_MLX_BACKENDS=
cmake --build build --parallel 8
```

Ollama را با مبدأهای مجاز افزونه مرورگر اجرا کنید. این لازم است زیرا WebBrain از یک مبدأ `chrome-extension://` یا `moz-extension://` اجرا می‌شود و Ollama از API HTTP محلی خود با یک allowlist مبدأ محافظت می‌کند:

```bash
OLLAMA_ORIGINS="chrome-extension://*,moz-extension://*" ./ollama serve
```

سپس، در یک ترمینال دیگر:

```bash
./ollama launch webbrain --model qwen3.5:9b
```

باید خروجی‌ای شبیه این ببینید:

```text
Opening WebBrain Ollama setup:
  https://webbrain.one/launch/ollama?baseUrl=http%3A%2F%2F127.0.0.1%3A11434%2Fv1&contextWindow=262144&model=qwen3.5%3A9b&source=ollama

Confirm the WebBrain prompt in your browser to use qwen3.5:9b via Ollama.
```

## چه شکلی است

URL راه‌اندازی، WebBrain را باز می‌کند و می‌پرسد که آیا افزونه برای مدل Ollama انتخاب‌شده پیکربندی شود.

<figure>
  <img src="/assets/ollama-webbrain-confirm.png" alt="دیالوگ تأیید WebBrain برای پیکربندی مدل Ollama qwen3.5:9b">
  <figcaption>WebBrain مدل، URL ارائه‌دهنده و پنجره زمینه را از handoff راه‌اندازی Ollama دریافت می‌کند.</figcaption>
</figure>

پس از تأیید، WebBrain پیام موفقیت را در صفحه نشان می‌دهد.

<figure>
  <img src="/assets/ollama-webbrain-configured.png" alt="پیام موفقیت پیکربندی WebBrain پس از پذیرش handoff Ollama">
  <figcaption>افزونه تأیید می‌کند که مدل Ollama پیکربندی شده و آماده است.</figcaption>
</figure>

پنل WebBrain را باز کنید و ارائه‌دهنده فعال اکنون `Ollama (Local)` است.

<figure>
  <img src="/assets/ollama-webbrain-panel-thinking.png" alt="پنل کناری WebBrain هنگام پاسخ از ارائه‌دهنده محلی Ollama استفاده می‌کند">
  <figcaption>WebBrain از پنل کناری، ارائه‌دهنده محلی Ollama را به کار می‌گیرد.</figcaption>
</figure>

و آنگاه مدل از سرویس‌دهنده Ollama محلی شما پاسخ می‌دهد.

<figure>
  <img src="/assets/ollama-webbrain-response.png" alt="پنل کناری WebBrain پاسخی از مدل محلی Ollama qwen3.5:9b را نشان می‌دهد">
  <figcaption>یک مدل محلی Ollama پس از handoff درون WebBrain پاسخ می‌دهد.</figcaption>
</figure>

## چرا این مهم است

عامل‌های مرورگر محلی باید تا ته تا محلی به نظر برسند. اگر از قبل مدل‌های Ollama را نصب کرده‌اید، WebBrain نباید شما را وادار به کپی URL ارائه‌دهنده‌ها یا تطبیق دستی نام مدل‌ها کند. handoff، Ollama را جایی می‌کند که مدل را انتخاب می‌کنید و WebBrain را جایی که در مرورگر از آن استفاده می‌کنید.

این یک حلقه متن‌باز بهتر نیز هست: Ollama مدل را سرو می‌کند، WebBrain مرورگر را کنترل می‌کند، و کاربر هر دو بخش را قابل بازرسی و قابل میزبانی خودبه‌خود نگه می‌دارد.

پیاده‌سازی فعلی روی [شاخه codex/ollama-webbrain-launch-handoff](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff) قرار دارد. امیدواریم بتواند به Ollama اصلی راه پیدا کند تا راه‌اندازی WebBrain برای همه به یک مسیر عادی `ollama launch webbrain --model ...` تبدیل شود.
