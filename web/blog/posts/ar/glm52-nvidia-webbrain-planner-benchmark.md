---
title: >
  لا يزال GLM-5.2 غير مرجع المخطِّط الجديد في WebBrain
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  شغّلنا z-ai/glm-5.2 عبر مجموعات مخطِّط الأداة الأولى لوكيل المتصفح في WebBrain — المجمَّدة والكاملة والمتوسطة والمدمجة — على NVIDIA. كان يُفترض أن يكون مرشح نموذج مفتوح على الحدود الأمامية أقوى من مرجع Sonnet القديم، لكن نتيجة المخطِّط الضيقة هذه أكثر حذرًا.
excerpt: >
  أكمل GLM-5.2 أربع مجموعات مخطِّط WebBrain من 100 حالة بصفر أخطاء نقل بعد عمليات الاستئناف. يبلغ صفّ المجمَّد 69% توافقًا مع Sonnet، و21 استدعاءً أولًا دقيقًا، و36 تطابقًا في أسماء الأدوات المثالية.
titleTag: >
  لا يزال GLM-5.2 غير مرجع المخطِّط الجديد في WebBrain - مدونة WebBrain
ogTitle: >
  لا يزال GLM-5.2 غير مرجع المخطِّط الجديد في WebBrain
ogDescription: >
  أكمل z-ai/glm-5.2 مجموعات مخطِّط WebBrain المجمَّدة والكاملة والمتوسطة والمدمجة على NVIDIA، لكن نتائج أداته الأولى لا تجعله بعدُ نقطة مرجع جديدة لـ WebBrain.
twitterTitle: >
  معيار مخطِّط WebBrain لـ GLM-5.2
twitterDescription: >
  GLM-5.2 عبر NVIDIA: نتائج مخطِّط الأداة الأولى في WebBrain للمجموعات المجمَّدة/الكاملة/المتوسطة/المدمجة، مع 69% توافق مع Sonnet في المجموعة المجمَّدة ودون أي ادعاءات حول سرعة الخدمة.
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
  `z-ai/glm-5.2` هو نوع مرشحي النماذج المفتوحة على الحدود الأمامية الذي ينبغي أن يستوقف انتباه WebBrain. شغّلناه عبر مجموعة مخطِّط WebBrain المجمَّدة ومستويات موجّهات Full وMid وCompact الحالية باستخدام نقطة نهاية chat-completions المتوافقة مع OpenAI لدى NVIDIA. كانت التوقعات مرتفعة: ينبغي أن يكون هذا الصنف من النماذج أفضل من مرجع Sonnet الأقدم في سياقات عامة كثيرة. لكن في محك مخطِّط المتصفح ذي الأداة الأولى في WebBrain، النتيجة مفيدة لكنها ليست مرجعية.
---

## لماذا يهم هذا التشغيل

[تشير مرجعية واجهة NVIDIA البرمجية إلى `z-ai/glm-5.2`](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) بوصفه Large Language Model متاحًا عبر واجهة chat-completions الخاصة بها. وهذا جعله هدفًا سهلًا لفحص مخطِّط WebBrain: المُشغِّل نفسه، وعدسة تقييم الأداة الأولى نفسها، لكن نموذجًا يُفترض أن ينتمي إلى موقع أقرب إلى الحدود الأمامية من لقطة Sonnet القديمة التي نستخدمها خطَّ مرجع ثابت.

هذه الجملة الأخيرة مهمة. نحن **لا** نقرأ «التطابق مع Sonnet» بوصفه درجة ذكاء كونية. في هذه المشاركات، يعني الأمر شيئًا أضيق: هل اختار النموذج اسم الأداة الأولى نفسه الذي اختاره صفّ Claude Sonnet 4.6 المحفوظ المؤرخ في 23 مايو 2026؟ صفّ Sonnet هذا مفيد لأنه يمنحنا أثر سلوك ثابتًا وحقيقيًا لوكيل متصفح. لكنه ليس شيئًا مقدسًا.

كان السؤال هنا بسيطًا: هل يستطيع GLM-5.2 أن يصبح نقطة مرجعية أفضل لمخطِّط WebBrain، أو على الأقل أن يحلَّ محلَّ خط الأساس القديم على شكل Sonnet بوضوح؟

ليس من هذا التشغيل.

## ما الذي شغّلناه

استخدم التشغيل المجمَّد خط أساس WebBrain نفسه المؤرخ في 23 مايو 2026 الذي استخدمته مشاركات المخطِّط الأخيرة: موجّه نظام Claude Sonnet 4.6 ومخطط 41 أداة، مع بصمة النظام `5c4fac1387025050`.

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

ثم شغّلنا مستويات موجّهات WebBrain Act الحالية مع مخططات الأدوات الحالية:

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

كان هذا تشغيلًا أصليًا عبر OpenAI structured-tools. لم يُستخدم أي ارتداد إلى قالب محادثة، ولم تُحفَظ حمولات الطلبات.

ملاحظة تشغيلية: استخدمنا المستوى المجاني من NVIDIA، لذلك استغرقت المجموعة الكاملة وقتًا طويلاً وتطلبت عمليات استئناف. لن أستخدم هذا التشغيل للإدعاء بأي شيء حول أداء الخدمة.

ملفات النتائج في المستودع:

| Suite | Result directory |
| --- | --- |
| المجمَّدة | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| الكاملة | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| المتوسطة | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| المدمجة | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## النتائج

| المجموعة | الحالات | محلَّلة / صالحة | الاستدعاء الأول الدقيق | اسم الأداة المثالي | التطابق مع Sonnet | التطابق مع Sonnet عندما استخدم Sonnet أداة |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| المجمَّدة | 100/100 | 89/89 | 21/100 | 36/100 | 69/100 | 64/92 |
| الكاملة | 100/100 | 87/87 | 20/100 | 35/100 | 66/100 | 61/92 |
| المتوسطة | 100/100 | 83/83 | 23/100 | 36/100 | 68/100 | 61/92 |
| المدمجة | 100/100 | 85/85 | 20/100 | 33/100 | 64/100 | 59/92 |

أكثر جزء سليم في النتيجة هو الموثوقية: أكملت جميع المجموعات الأربع المشمولة 100/100 حالة، وكل استدعاء أول محلَّل للأداة استخدم اسم أداة صالحًا لمخطط تلك المجموعة.

قراءة جودة المخطِّط أكثر تباينًا. صفّ المجمَّد هو أنظف مقارنة مباشرة مع أثر Sonnet القديم، ويبلغ 69/100 من التوافق في الأسماء مع Sonnet. هذا محترم، لكنه غير كافٍ لجعل GLM-5.2 مرساة هذا المعيار الجديدة. تبقى المستويات الحالية الكاملة والمتوسطة والمدمجة جميعها في نطاق مشابه تقريبًا، وهو أمر مفيد لأنه يوحي بأن النتيجة ليست مجرد ناتج عن موجّه مجمَّد.

نتائج الدقة وأسماء الأدوات المثالية حذرة هي الأخرى. يستطيع GLM-5.2 اختيار أدوات متصفح معقولة، لكنه لا يستقر بشكل متسق على إجراء WebBrain الأول المعياري في هذه الحالات المجمَّدة.

## الخلاصة

قراءتي هي: يظل GLM-5.2 نموذجًا مهمًا يجب إبقاؤه في مصفوفة WebBrain، لكن هذه النتيجة لا تحل محل المرجع القديم Sonnet. ينبغي أن يكون أقوى من تلك اللقطة القديمة لـ Sonnet من حيث قدرات النموذج الأوسع؛ فهذا المحك يطرح ببساطة سؤالًا مختلفًا وأضيق.

المقارنة التالية الأفضل ليست على الأرجح صفّ Sonnet قديمًا آخر. إنها دفعة النماذج الحدودية التالية: ChatGPT 5.6 Sol وClaude Fable 5 وغيرها من الأنظمة الجديدة العليا عندما يصبح تشغيلها عبر المجموعة نفسها عمليًا. قد نعيد أيضًا تشغيل GLM-5.2 خارج المستوى المجاني، حيث تكون القيود التشغيلية أنظف.

وللآن، الاستنتاج المتحفظ هو:

> GLM-5.2 مرشح جاد لمخطِّط WebBrain، لكنه ليس بعدُ نقطة المرجع الجديدة لمخطِّط WebBrain.
