---
title: >
  لماذا إصدار WebBrain 33.0.0 مرخّص تحت GPL
slug: why-webbrain-33-is-gpl
sortOrder: -210
date: 2026-08-20
readTime: 2 min read
description: >
  يصدر WebBrain 33.0.0 تحت رخصة GPL-3.0-or-later لأن الإضافة تضمّن بيئة تشغيل Xapian/libzim المصمّمة بتقنية WebAssembly للبحث النصي الكامل في أرشيفات ZIM الخاصة بويكيبيديا. الإصدارات السابقة لـ 33.0.0 تبقى تحت رخصة MIT.
excerpt: >
  الإصدار 33.0.0 تحت GPL لأن البحث النصي الكامل في ويكيبيديا داخل الإضافة يتطلب بيئة تشغيل GPL داخل الحزمة. الوسوم السابقة تبقى تحت MIT.
titleTag: >
  لماذا إصدار WebBrain 33.0.0 مرخّص تحت GPL - مدونة WebBrain
ogTitle: >
  لماذا إصدار WebBrain 33.0.0 مرخّص تحت GPL
ogDescription: >
  أعدنا ترخيص الإصدار 33.0.0 تحت GPL-3.0-or-later بعد تضمين بيئة تشغيل Wasm من Xapian/libzim للبحث دون اتصال في ويكيبيديا. الإصدارات الأقدم تبقى تحت MIT.
twitterTitle: >
  لماذا إصدار WebBrain 33.0.0 مرخّص تحت GPL
twitterDescription: >
  البحث النصي الكامل في أرشيفات ZIM لويكيبيديا يتطلب بيئة تشغيل GPL في حزمتي Chrome وFirefox. لهذا السبب الإصدار 33.0.0 تحت GPL.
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
  **إصدار WebBrain 33.0.0 مرخّص تحت GPL-3.0-or-later.** الإصدارات الموسومة قبل ذلك تبقى تحت MIT.
---

كان قارئ ويكيبيديا في وضع Apocalypse Mode بحاجة إلى بحث نصي كامل حقيقي في أرشيفات ZIM، وليس مجرد البحث بالعناوين. الطريقة العملية للاستعلام عن فهرس Xapian داخل تلك الملفات في المتصفح هي [libzim](https://github.com/openzim/libzim) مترجَمًا إلى WebAssembly. بيئة التشغيل هذه مرخّصة تحت GPL. وبمجرد تضمينها وربطها في حزمتي Chrome وFirefox، يجب توزيع العمل المشترك بموجب شروط GPL متوافقة. فمفتاح الإعدادات الذي يخفي وضع Apocalypse Mode لا يغيّر رخصة ما تم توزيعه.

السبب في اختيار الإصدار GPL-3.0-or-later هو أن javascript-libzim مرخّص تحت GPL-3.0-or-later بينما libzim وXapian مرخّصان تحت GPL-2.0-or-later، وعبارة "or later" تتيح لكليهما الترقية إلى الأعلى. كما أن GPL-3.0 يظل متوافقًا مع مكتبات Apache-2.0 التي نضمّنها أصلًا.

يبقى خادم MCP وإضافة LM Studio تحت رخصة MIT. تحتفظ ملفات الطرف الثالث بإشعاراتها الخاصة. ينشر كل إصدار من سلسلة 33.x الشيفرة المصدرية المقابلة لـ Wasm المضمَّن. السجل التفصيلي الأطول موجود في [قرار الترخيص](https://github.com/webbrain-one/webbrain/blob/main/docs/offline-rag-licensing.md).
