---
title: >
  تحديث الخدمة: استعادة WebBrain Compass بعد اضطرابات نوفيتا upstream
slug: service-update-webbrain-compass
sortOrder: -350
date: 2026-10-14
readTime: 2 min read
description: >
  تحديث موجز للحالة بشأن الانقطاعات المؤقتة في WebBrain Compass بسبب مشكلة بنية تحتية لدى Novita، وقد تم حلها الآن.
excerpt: >
  تمت معالجة الأخطاء المتقطعة التي أثرت في WebBrain Compass عقب مشكلة بنية تحتية upstream لدى Novita. عادت الخدمة إلى وضعها الطبيعي.
titleTag: >
  تحديث الخدمة: استعادة WebBrain Compass - مدونة WebBrain
ogTitle: >
  تحديث الخدمة: استعادة WebBrain Compass
ogDescription: >
  يعمل WebBrain Compass بكامل طاقته مجددًا بعد اضطرابات مؤقتة مع مزود البنية التحتية لدينا، Novita.
twitterTitle: >
  تحديث الخدمة: استعادة WebBrain Compass
twitterDescription: >
  تمت معالجة مشاكل الاتصال المؤقتة في WebBrain Compass الناتجة عن أخطاء upstream لدى Novita.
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
  إذا واجهت أخطاء اتصال أو انقطاعات زمنية مع WebBrain Compass خلال اليومين الماضيين، فأنت لست وحدك. فقد تسببت مشكلة upstream لدى Novita، مزود البنية التحتية لدينا للاستدلال المستضاف، في اضطرابات متقطعة لحركة Compass. وقد تم تحديد المشكلة الأصلية ومعالجتها، وعاد Compass إلى التشغيل الطبيعي والمستقر.
---

## ما الذي حدث

WebBrain Compass هي خدمة التوجيه المستضافة لدينا، مصممة لتتيح للمستخدمين اختبار WebBrain وتشغيله مباشرة دون الحاجة إلى عتاد GPU محلي أو مفاتيح API خاصة. الاستدلال الذي يشغّل هذه الخدمة مستضاف على بنية Novita التحتية.

في وقت سابق من هذا الأسبوع، شهدت Novita خطأ منصة upstream أدى إلى انقطاعات اتصال متفرقة، وتدهور أزمنة الاستجابة، وفشل عمليات الاستدلال للطلبات الموجهة عبر Compass. ولم يكن انقطاعًا كاملًا، لكنه يعني أن جلسات عدة فشلت في منتصف الدور أو تعذر عليها الاتصال بالعامل البعيد.

## الحالة الحالية

عالجت Novita الحادث، وتؤكد بياناتنا التلمترية أن معدلات نجاح الطلبات وأعداد الأخطاء وأزمنة استجابة قد عادت إلى مستوياتها الأساسية. جميع نقاط نهاية WebBrain Compass سليمة.

إذا كنت تجلب مفتاح API الخاص بك (عبر OpenRouter أو Anthropic أو OpenAI وغيرها) أو تشغل WebBrain بالكامل بنموذج محلي عبر Ollama أو LM Studio أو vLLM، فإن إعدادك يعمل محليًا أو يتصل مباشرة بالمزود الذي تختاره، لذا لم تتأثر بهذا الحادث على الإطلاق.

شكرًا لصبركم أثناء معالجة الأمر. إذا لاحظت أي مشاكل متبقية، فيرجى إخبارنا على [GitHub](https://github.com/webbrain-one/webbrain/issues) أو مراسلتنا على Discord.

الوسوم: #WebBrain #Compass #Novita #ServiceUpdate #Status
