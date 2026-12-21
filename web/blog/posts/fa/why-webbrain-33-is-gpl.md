---
title: >
  چرا WebBrain 33.0.0 تحت GPL است
slug: why-webbrain-33-is-gpl
sortOrder: -210
date: 2026-08-20
readTime: 2 min read
description: >
  WebBrain 33.0.0 تحت GPL-3.0-or-later منتشر می‌شود چون افزونه، زمان‌اجرای WebAssembly مربوط به Xapian/libzim را برای جست‌وجوی تمام‌متن در بایگانی‌های ZIM ویکی‌پدیا بسته‌بندی می‌کند. نسخه‌های پیش از 33.0.0 همچنان MIT هستند.
excerpt: >
  نسخه 33.0.0 به GPL تغییر کرد چون جست‌وجوی تمام‌متن ویکی‌پدیا در افزونه به یک زمان‌اجرای GPL در بسته نیاز دارد. برچسب‌های قبلی همچنان MIT می‌مانند.
titleTag: >
  چرا WebBrain 33.0.0 تحت GPL است - وبلاگ WebBrain
ogTitle: >
  چرا WebBrain 33.0.0 تحت GPL است
ogDescription: >
  پس از بسته‌بندی زمان‌اجرای Wasm مربوط به Xapian/libzim برای جست‌وجوی آفلاین ویکی‌پدیا، مجوز 33.0.0 را به GPL-3.0-or-later تغییر دادیم. نسخه‌های قدیمی‌تر همچنان MIT هستند.
twitterTitle: >
  چرا WebBrain 33.0.0 تحت GPL است
twitterDescription: >
  جست‌وجوی تمام‌متن ZIM ویکی‌پدیا به یک زمان‌اجرای GPL در بسته‌های Chrome و Firefox نیاز دارد. به همین دلیل 33.0.0 تحت GPL است.
keywords:
  - WebBrain
  - GPL
  - GPL-3.0
  - open source license
  - Xapian
  - libzim
  - Wikipedia offline
  - Apocalypse Mode
tags:
  - GPL
  - Xapian
  - Wikipedia offline
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain 33.0.0 تحت GPL-3.0-or-later است.** نسخه‌های برچسب‌گذاری‌شده پیش از آن همچنان MIT می‌مانند.
---

خوانندهٔ ویکی‌پدیا در Apocalypse Mode به جست‌وجوی تمام‌متن واقعی روی بایگانی‌های ZIM نیاز داشت، نه فقط جست‌وجوی عنوان. روشی که برای پرس‌وجوی نمایهٔ Xapian داخل آن فایل‌ها در مرورگر کار می‌کند، [libzim](https://github.com/openzim/libzim) است که به WebAssembly ترجمانی شده است. آن زمان‌اجرا GPL است. وقتی در بسته‌های Chrome و Firefox بسته‌بندی و متصل شد، اثر ترکیبی باید تحت شرایط سازگار GPL منتشر شود. کلید تنظیماتی که Apocalypse Mode را پنهان می‌کند، مجوز آنچه توزیع شده را تغییر نمی‌دهد.

نسخهٔ انتخابی GPL-3.0-or-later است چون javascript-libzim تحت GPL-3.0-or-later است در حالی که libzim و Xapian تحت GPL-2.0-or-later هستند و "or later" به هر دو اجازه می‌دهد ارتقا یابند. GPL-3.0 همچنین با کتابخانه‌های Apache-2.0 که از قبل منتشر می‌کنیم سازگار می‌ماند.

کارگزار MCP و افزونهٔ LM Studio همچنان MIT می‌مانند. فایل‌های شخص ثالث اعلان‌های خودشان را حفظ می‌کنند. هر انتشار 33.x منبع متناظر زمان‌اجرای Wasm بسته‌بندی‌شده را منتشر می‌کند. گزارش کامل‌تر در [تصمیم مجوزدهی](https://github.com/webbrain-one/webbrain/blob/main/docs/offline-rag-licensing.md) آمده است.
