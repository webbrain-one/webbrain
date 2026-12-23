---
title: >
  يتوفر الآن في WebBrain تسليم عند تشغيل Ollama
slug: ollama-launch-handoff
sortOrder: -10
date: 2026-07-02
readTime: 4 min read
description: >
  يمكن للتسليم الجديد عند تشغيل Ollama أن يهيّئ WebBrain لاستخدام نموذج Ollama محلي من أمر طرفية واحد. التكامل ليس في نسخة Ollama الأصلية بعد، لكنه متاح اليوم من فرع esokullu/ollama بينما نعمل نحو التكامل الرسمي.
excerpt: >
  يمكن الآن تهيئة WebBrain من أمر تشغيل Ollama: اختر نموذجًا محليًا، وافتح صفحة تسليم WebBrain، وأكد مطالبة المتصفح، ليتحول الامتداد إلى Ollama تلقائيًا. التكامل ليس في Ollama الأصلية بعد، لكن يمكنك تجربته اليوم من الفرع.
titleTag: >
  يتوفر الآن في WebBrain تسليم عند تشغيل Ollama - مدونة WebBrain
ogTitle: >
  يتوفر الآن في WebBrain تسليم عند تشغيل Ollama
ogDescription: >
  جرّب تسليم WebBrain الجديد من فرع مشتق من Ollama بينما نعمل نحو التكامل في Ollama الأصلية.
twitterTitle: >
  يتوفر الآن في WebBrain تسليم عند تشغيل Ollama
twitterDescription: >
  يمكن لأمر واحد أن يسلّم نموذج Ollama محليًا إلى WebBrain ويجعله مفعّلًا في امتداد المتصفح.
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
  أصبح لدينا أول تسليم عامل لـ WebBrain من أجل **تشغيل Ollama**. من نسخة Ollama محلية يمكنك تشغيل أمر واحد، واختيار نموذج، والموافقة على مطالبة متصفح WebBrain، ليقوم WebBrain بتبديل مزوّده المحلي إلى نموذج Ollama ذلك. هذا غير مدمج في Ollama الأصلية بعد. في الوقت الحالي، يمكنك تثبيته من [فرع codex/ollama-webbrain-launch-handoff من esokullu/ollama](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). نأمل أن يدمجه Ollama في نسخته الأصلية.
---

<figure>
  <img src="/assets/webbrain-ollama-heart.png" alt="شعار WebBrain وقلب وشعار Ollama لإعلان التسليم عند التشغيل">
  <figcaption>يمكن لـ WebBrain الآن استقبال تفاصيل إعداد Ollama المحلي من أمر تشغيل Ollama.</figcaption>
</figure>

## ماذا يفعل التسليم

يدعم WebBrain بالفعل Ollama كمزوّد محلي متوافق مع OpenAI. التسليم الجديد يزيل عوائق صفحة الإعدادات المحيطة بهذه التهيئة.

بدلًا من فتح إعدادات WebBrain، وكتابة عنوان URL أساسي محلي، واختيار نموذج، والتحقق من نافذة السياق يدويًا، يستطيع Ollama فتح عنوان URL للتشغيل في WebBrain مع القيم الصحيحة مرفقة مسبقًا:

- نموذج Ollama المحدَّد
- عنوان URL الأساسي المحلي المتوافق مع OpenAI، مثل `http://127.0.0.1:11434/v1`
- نافذة السياق المكتشَفة
- علامة مصدر ليعرف WebBrain أن هذا جاء من Ollama

ثم يطلب WebBrain تأكيدًا واحدًا في المتصفح قبل تحديث مزوّد Ollama المحلي وتفعيله.

## جرّبه من الفرع

التكامل ليس جزءًا من نسخ Ollama الأصلية الرسمية وقت كتابة هذا المنشور. لتجربته الآن، ابنِ من الفرع:

```bash
git clone https://github.com/esokullu/ollama.git
cd ollama
git switch codex/ollama-webbrain-launch-handoff
cmake -S . -B build -G Ninja -DOLLAMA_MLX_BACKENDS=
cmake --build build --parallel 8
```

شغّل Ollama مع السماح بأصول امتدادات المتصفح. هذا ضروري لأن WebBrain يعمل من أصل `chrome-extension://` أو `moz-extension://`، بينما يحمي Ollama واجهته المحلية HTTP بقائمة أصول مسموح بها:

```bash
OLLAMA_ORIGINS="chrome-extension://*,moz-extension://*" ./ollama serve
```

بعد ذلك، في طرفية أخرى:

```bash
./ollama launch webbrain --model qwen3.5:9b
```

من المفترض أن ترى مخرجات مثل هذه:

```text
Opening WebBrain Ollama setup:
  https://webbrain.one/launch/ollama?baseUrl=http%3A%2F%2F127.0.0.1%3A11434%2Fv1&contextWindow=262144&model=qwen3.5%3A9b&source=ollama

Confirm the WebBrain prompt in your browser to use qwen3.5:9b via Ollama.
```

## كيف يبدو الأمر

يفتح عنوان URL للتشغيل WebBrain ويسأل عمّا إذا كان يريد تهيئة الامتداد لنموذج Ollama المحدَّد.

<figure>
  <img src="/assets/ollama-webbrain-confirm.png" alt="مربع تأكيد WebBrain لتهيئة نموذج Ollama من نوع qwen3.5:9b">
  <figcaption>يستقبل WebBrain النموذج وعنوان URL للمزوّد ونافذة السياق من تسليم تشغيل Ollama.</figcaption>
</figure>

بعد التأكيد يعرض WebBrain رسالة نجاح على الصفحة.

<figure>
  <img src="/assets/ollama-webbrain-configured.png" alt="رسالة نجاح إعدادات WebBrain بعد قبول تسليم Ollama">
  <figcaption>يؤكد الامتداد أن نموذج Ollama مُهيَّأ وجاهز.</figcaption>
</figure>

افتح لوحة WebBrain وسيكون المزوّد النشط الآن `Ollama (Local)`.

<figure>
  <img src="/assets/ollama-webbrain-panel-thinking.png" alt="لوحة WebBrain الجانبية تستخدم مزوّد Ollama المحلي أثناء الرد">
  <figcaption>يستخدم WebBrain مزوّد Ollama المحلي من اللوحة الجانبية.</figcaption>
</figure>

ثم يرد النموذج من خادم Ollama المحلي لديك.

<figure>
  <img src="/assets/ollama-webbrain-response.png" alt="لوحة WebBrain الجانبية تعرض ردًا من نموذج Ollama المحلي qwen3.5:9b">
  <figcaption>نموذج Ollama محلي يرد داخل WebBrain بعد التسليم.</figcaption>
</figure>

## لماذا يهم هذا

يجب أن يعمل وكلاء المتصفح المحليون بشكل محلي حتى العمق. إذا كانت لديك نماذج Ollama مثبتة مسبقًا، فلا ينبغي أن يجبرك WebBrain على نسخ عناوين URL للمزوّدين أو مطابقة أسماء النموذج يدويًا. يجعل التسليم من Ollama المكان الذي تختار فيه النموذج، ومن WebBrain المكان الذي تستخدمه فيه داخل المتصفح.

وهذه حلقة مفتوحة المصدر أفضل أيضًا: يقدّم Ollama النموذج، ويتحكم WebBrain في المتصفح، ويحتفظ المستخدم بالجزأين قابلين للتفحص والاستضافة الذاتية.

التنفيذ الحالي موجود في [فرع codex/ollama-webbrain-launch-handoff](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). نأمل أن يجد طريقه إلى Ollama نفسه، فتصبح تهيئة WebBrain مسارًا اعتياديًا بالأمر `ollama launch webbrain --model ...` للجميع.
