---
title: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: نموذج واحد بحجم 27B للرؤية المحلية واستدعاء الأدوات والقرارات المُصنَّفة
slug: qwen38-27b-perplexing-pegasus-heretic
sortOrder: -480
date: 2026-11-16
readTime: 4 min read
description: >
  أطلقنا Qwen3.8-27B-Perplexing-Pegasus-Heretic (Apache-2.0): نموذجًا موحَّدًا بحجم 27B يجمع بين الرؤية متعددة الوسائط واستدعاء الأدوات والقرارات المُصنَّفة عبر pplx-decider وMTP وإزالة التقييد Heretic ARA للاستدلال المحلي على معالج رسومي واحد.
excerpt: >
  بدلًا من إدارة نماذج منفصلة للرؤية واتخاذ القرار بلا رقابة على العتاد المحلي، يجمع Qwen3.8-27B-Perplexing-Pegasus-Heretic الثلاثة في نقطة تفتيش واحدة بحجم 27B تتسع لمعالج رسومي بسعة 16GB أو 24GB.
cardTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic
titleTag: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: نموذج الوكلاء المحلي الموحَّد - مدونة WebBrain
ogTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: نموذج وكيل محلي موحَّد للرؤية + القرار
ogDescription: >
  إصدار Apache-2.0 عبر صيغ GGUF وAutoRound INT4 وNVFP4/FP8 وBF16. رؤية متعددة الوسائط، واستدعاء أدوات، وقراءة pplx-decider، وMTP، و0/8 اختبارات رفض مع توافق 100% في القرارات المُصنَّفة.
twitterTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: نموذج واحد بحجم 27B لوكلاء المتصفح المحليين
twitterDescription: >
  رؤية متعددة الوسائط، وتفكير، واستدعاء أدوات، وقرارات مُصنَّفة عبر pplx-decider، وMTP، وإزالة التقييد Heretic ARA في نقطة تفتيش واحدة بحجم 27B لمعالجات رسومية 16GB–24GB وIntel Arc XPU وBlackwell.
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

أصبح تشغيل وكلاء المتصفح المستقلين محليًا أبسط بكثير.

عندما نبني WebBrain ونختبره على نماذج LLM محلية، فإن أعلى أداء للوكلاء يأتي عادةً من قرنين نموذجين أو ثلاثة منفصلة تعمل بالتوازي:

- **نموذج LLM قادر على الرؤية** لرؤية حالة الواجهة والمتصفح والتفكير فيها.
- **نموذج سريع بأسلوب Jev / قرارات مُصنَّفة** للتوجيه والتصنيف المهيكَلين.
- **محاذاة غير خاضعة للرقابة (مُزالٌ تقييدها)** حتى لا تتعطل سير عمل الوكلاء الحقيقي بسبب رفض إيجابي كاذب.

على العتاد المحلي، التعامل مع عدة نماذج تفوق 20B في وقت واحد أمرٌ قاسٍ على VRAM وعلى زمن الاستجابة.

ولهذا بنينا وأطلقنا مجموعة نماذج موحَّدة تحل محل مكدس النماذج المتعددة على معالج رسومي واحد مخصص للمستهلكين: **`Qwen3.8-27B-Perplexing-Pegasus-Heretic`**.

## ما الذي يحويه نموذج واحد بحجم 27B

- **رؤية متعددة الوسائط + محادثة + تفكير (`<think>`) + استدعاء أدوات:** مبني على **Qwen3.8-27B**، ويدعم فهم لقطات الشاشة ومسارات التفكير واستدعاءات الأدوات الأصلية في نموذج واحد.
- **قراءة القرارات المُصنَّفة عبر `pplx-decider` من Perplexity:** تحافظ على رأس `decision/` إلى جانب `lm_head` سليمة للتوجيه والتصنيف المهيكَلين.
- **إزالة التقييد Heretic ARA:** تحقق **0/8 اختبارات رفض في المعيار** مع الحفاظ على **توافق 100% (30/30) في القرارات المُصنَّفة** مقارنة بنموذج Pegasus الأصلي.
- **التنبؤ بعدة رموز (MTP):** جميع الأوتار الخمسة عشر `mtp.*` محفوظة، مع إبقاء `blk.64` بصيغة `Q8_0` في ملفات GGUF بتقنية IQ/3-bit.
- **التشغيل المحلي على معالج رسومي واحد:** يعمل على **16GB من VRAM** (`IQ3_XXS` / `Q3_K_M` + `mmproj`) أو **24GB من VRAM** (`Q4_K_M` + `mmproj`).

## أربعة مستودعات Hugging Face جاهزة للعتاد (Apache-2.0)

نشرنا الإصدار مفتوح المصدر الكامل تحت رخصة **Apache-2.0** عبر أربعة مستودعات على Hugging Face باسم WebBrain:

| الصيغة / الهدف | بيئة التشغيل والعتاد | المستودع |
| --- | --- | --- |
| **imatrix GGUF + mmproj F16** | `llama.cpp` / LM Studio (معالجات رسومية 16GB–24GB) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF) |
| **AutoRound INT4** | `vLLM` (Intel Arc Pro B70 32GB XPU وNVIDIA CUDA) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4) |
| **NVFP4 + FP8** | `vLLM` (NVIDIA Blackwell `sm_100`/`sm_120` مع MTP) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4) |
| **أوزان أساسية بصيغة BF16** | مرجع الدقة الكاملة والتكميم اللاحق | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic) |

## شكر وتقدير

شكر كبير لـ**فريق Alibaba Qwen** و**Perplexity** و**AveLabs (AvecdrA)** على Hugging Face على النماذج التأسيسية التي يبني هذا العمل عليها.

إذا كنت تبني سير عمل WebBrain أو أي مكدس محلي للرؤية + القرار للوكلاء، فجرّبه وأخبرنا على أي عتاد تشغّله.

الوسوم: #OpenSourceAI #LocalLLM #AIAgents #WebBrain #vLLM #llamacpp #Qwen #ComputerUse #IntelArc #Blackwell
