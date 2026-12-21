---
title: >
  WebBrain Compass Tiny v2: نموذج صغير وتوجيه أدق للأدوات
slug: webbrain-compass-v2
sortOrder: -283
date: 2026-09-10
readTime: 2 min read
description: >
  تعرّف على WebBrain Compass Tiny v2، نموذج توجيه الأدوات المبني على MiniCPM5-2B. قارن نتائجه بصيغة BF16 المدمجة مع 11 نموذجًا آخر، بما في ذلك نماذج مرجعية أكبر.
excerpt: >
  استنادًا إلى MiniCPM5-2B، تحقق Compass Tiny v2 16 إجراءً دقيقًا و41 تطابقًا على مستوى عائلة الأدوات من أصل 89 سيناريو. خطوة واعدة نحو التكامل مع WebBrain.
titleTag: >
  WebBrain Compass Tiny v2: توجيه الأدوات المبني على MiniCPM5 - مدونة WebBrain
ogTitle: >
  تعرّف على WebBrain Compass Tiny v2
ogDescription: >
  نموذج صغير ومتخصص في توجيه الأدوات: 16/89 إجراءً دقيقًا و41/89 تطابقًا على مستوى عائلة الأدوات في اختبار Compact routing لدينا.
author: Emre Sokullu
authorUrl: https://emresokullu.com
keywords:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
  - tool calling
  - browser agent benchmark
  - local AI
tags:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
html: true
lede: >
  **تعرّف على WebBrain Compass Tiny v2**، نموذجنا الصغير الجديد لاختيار أدوات متصفح WebBrain ومُعطياتها. استنادًا إلى MiniCPM5-2B، يُظهر تحسنًا كبيرًا في التوجيه مقارنةً بنموذجته الأساسية. نتوقع دمجه في WebBrain قريبًا، رهناً بالتحقق أثناء التشغيل وفحوصات الإصدار.
---

## ترقية مركّزة

Compass Tiny v2 هو ضبط دقيق بتقنية LoRA لـ[MiniCPM5-2B من OpenBMB](https://huggingface.co/openbmb/MiniCPM5-2B) بنحو 2.6B من المعلمات. درّبناه لمدة حقبة واحدة على 7,311 مثالًا مُراجعًا، مع استبعاد 213 مثالًا للتحقق. مهامه توجيه متخصص للأدوات، لا استبدال لمخطط عام الأغراض.

مقارنةً بالنموذج الأساسي المُختبَر بشكل منفصل، ينتقل النموذج المدمج بصيغة BF16 من **9 إلى 16 إجراءً دقيقًا** ومن **21 إلى 41 تطابقًا على مستوى عائلة الأدوات**. وتتراجع تغطية الاستدعاءات المهيكلة من 96 إلى 94 من أصل 100.

## مقارنة واحدة، كل النماذج

مرتبة حسب الإجراءات الدقيقة الصارمة، ثم التطابقات المرنة. تُدرج نماذج Qwen الأكبر كنقاط مرجعية. يستخدم كلا العمودين الشريطيين المقياس نفسه من 0–89.

<figure class="compass-comparison" aria-labelledby="compass-chart-caption">
<style>
.compass-comparison { margin: 24px 0; }
.compass-comparison .chart-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: 10px; }
.compass-comparison .chart-scroll:focus-visible { outline: 2px solid var(--accent2); outline-offset: 4px; }
.compass-comparison table { min-width: 900px; margin: 0; font-variant-numeric: tabular-nums; }
.compass-comparison th, .compass-comparison td { vertical-align: middle; padding: 12px 10px; }
.compass-comparison thead th { text-transform: none; line-height: 1.4; font-size: 12px; }
.compass-comparison tbody th { color: var(--text); font-size: 13px; font-weight: 500; text-transform: none; background: transparent; min-width: 208px; }
.compass-comparison tbody tr:last-child > * { border-bottom: 0; }
.compass-comparison td { font-size: 13px; white-space: nowrap; }
.compass-comparison .compass > * { background: color-mix(in srgb, var(--accent) 14%, transparent); }
.compass-comparison .compass th { font-weight: 750; border-left: 3px solid var(--accent2); }
.compass-comparison .base th { border-left: 3px solid var(--text-dim); }
.compass-comparison small { display: block; font-size: 11px; font-weight: 400; color: var(--text-dim); margin-top: 3px; }
.compass-comparison .denom { color: var(--text-dim); font-weight: 400; }
.compass-comparison .score { position: relative; display: block; width: 150px; height: 28px; background: var(--tint-soft-2); }
.compass-comparison .score i { display: block; position: absolute; inset: 0 auto 0 0; background: color-mix(in srgb, var(--accent2) 30%, transparent); border-right: 2px solid var(--accent2); }
.compass-comparison .score.loose i { background: color-mix(in srgb, #249ca3 24%, transparent); border-color: #249ca3; }
.compass-comparison .score b { position: relative; display: block; padding: 3px 8px; color: var(--text); font-weight: 600; }
.compass-comparison figcaption { color: var(--text-dim); font-size: 12px; line-height: 1.6; margin-top: 12px; }
@media (min-width: 1140px) { .compass-comparison { width: 1060px; margin-left: calc((100% - 1060px) / 2); } }
</style>
<div class="chart-scroll" role="region" tabindex="0" aria-label="مخطط مقارنة النماذج؛ مرر أفقيًا لرؤية جميع الأعمدة">
<table>
<thead><tr><th scope="col">النموذج</th><th scope="col">المعلمات</th><th scope="col">الاستدعاءات المهيكلة</th><th scope="col">إجراء دقيق صارم</th><th scope="col">تطابق مرن على مستوى عائلة الأدوات</th><th scope="col">معدل التطابق المرن</th></tr></thead>
<tbody>
<tr><th scope="row">Qwen3.8-27B</th><td>27B</td><td>99<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:19.1011%"></i><b>17<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:43.8202%"></i><b>39<span class="denom"> / 89</span></b></span></td><td>43.8%</td></tr>
<tr class="compass"><th scope="row">WebBrain Compass Tiny v2<small>BF16 مدمج · جديد</small></th><td>~2.6B</td><td>94<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:46.0674%"></i><b>41<span class="denom"> / 89</span></b></span></td><td>46.1%</td></tr>
<tr><th scope="row">Qwen3.5-4B</th><td>4B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:40.4494%"></i><b>36<span class="denom"> / 89</span></b></span></td><td>40.4%</td></tr>
<tr><th scope="row">Gemma 4 E4B</th><td>7.5B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:48.3146%"></i><b>43<span class="denom"> / 89</span></b></span></td><td>48.3%</td></tr>
<tr><th scope="row">Qwen3.6-35B-A3B</th><td>35B A3B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">Nanbeige4.2-3B</th><td>4.2B كما هو مُعلَن</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:14.6067%"></i><b>13<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:41.5730%"></i><b>37<span class="denom"> / 89</span></b></span></td><td>41.6%</td></tr>
<tr><th scope="row">Gemma 4 12B QAT</th><td>12B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:13.4831%"></i><b>12<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
<tr><th scope="row">Qwen3.5-2B</th><td>2B</td><td>92<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:12.3596%"></i><b>11<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:31.4607%"></i><b>28<span class="denom"> / 89</span></b></span></td><td>31.5%</td></tr>
<tr class="base"><th scope="row">MiniCPM5-2B base<small>النموذج الأساسي لـ Compass Tiny v2</small></th><td>~2.6B</td><td>96<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:10.1124%"></i><b>9<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:23.5955%"></i><b>21<span class="denom"> / 89</span></b></span></td><td>23.6%</td></tr>
<tr><th scope="row">Gemma 4 E2B</th><td>4.6B</td><td>74<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:8.9888%"></i><b>8<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:50.5618%"></i><b>45<span class="denom"> / 89</span></b></span></td><td>50.6%</td></tr>
<tr><th scope="row">WebBrain Compass Tiny v1</th><td>2.6B</td><td>81<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">LFM2.5-2.6B base</th><td>2.6B</td><td>80<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
</tbody>
</table>
</div>
<figcaption id="compass-chart-caption">100 مطالبة في الدورة الأولى؛ 89 سيناريو مُقيَّمًا للإجراء التالي. يتطلب الوضع الصارم الأداة المرجعية ومُعطياتها. كما يمنح الوضع المرن نقاطًا للتطابقات بالاسم فقط والنصوص المكافئة في الطرفية. تقيس الاستدعاءات المهيكلة التنسيق لا الصحة. تُظهر الأشرطة العدد لا نجاح مهام المتصفح المنفذة. على الشاشات الضيقة، مرر المخطط أفقيًا.</figcaption>
</figure>

يأتي Compass Tiny v2 متخلفًا بمطابقة دقيقة واحدة عن Qwen3.8-27B ومتقدمًا بمطابتين على مستوى عائلة الأدوات في هذه التشغيلات — نتيجة واعدة عند عُشر عدد المعلمات تقريبًا، وليست ادعاءً بقدرة بمستوى 27B بشكل عام.

## ما التالي

نسخة [المعاينة البحثية بصيغة BF16](https://huggingface.co/webbrain-one/webbrain-compass-tiny-v2) خاصة على Hugging Face. يعمل فريقنا على أعمال توافق ONNX؛ التكامل مخطط له وليس منجزًا بعد. ولا تزال فحوصات التشغيل والتحقق من تراخيص بيانات التدريب شروطًا مسبقة.

تجمع النتائج بين [مقارنتنا السابقة](/blog/compact-tool-routing-models-compared) وتشغيل منفصل للنموذج الأساسي MiniCPM5 أجراه المؤلف، و[تشغيل Compass Tiny v2 بصيغة BF16 المدمجة ونتائجه المحفوظة](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/webbrain-compass-v2-bf16-20260910.md). تختلف الواجهات الخلفية والدقة؛ هذه ليست مقارنة سرعة مضبوطة. لم تُنفَّذ إجراءات المتصفح. احتفظ Compass Tiny v2 باستجابة واحدة معطوبة بصيغة XML وأخفق في هدف التطابق المرن النسبي للمحوّل الذي حددناه سابقًا (41 مقابل 43)، لذا يبقى تجريبيًا.

الوسوم: #WebBrain #CompassTinyV2 #MiniCPM5 #ToolCalling #LocalAI
