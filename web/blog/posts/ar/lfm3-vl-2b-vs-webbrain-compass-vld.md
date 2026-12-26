---
title: >
  Liquid LFM3-VL-2B مقابل WebBrain Compass VLD: معيار يوم الإطلاق
slug: lfm3-vl-2b-vs-webbrain-compass-vld
sortOrder: -420
date: 2026-10-28
readTime: 8 min read
description: >
  شغّلنا نموذج Liquid الجديد LFM3-VL-2B مقابل WebBrain Compass VLD Tiny v5، وهو نسخة معدّلة دقيقة منا من MiniCPM-V-4.7-1B، على 4,857 مهمة BenchKit لكل نموذج في ليلة إطلاق LFM3. يفوز LFM3 في ست من تسع مجموعات.
excerpt: >
  يتفوق LFM3-VL-2B على Compass VLD Tiny v5 في ست من تسع مجموعات عامة للرؤية والنص، ويتعادل في ثلاث ولا يخسر في أي منها. ولا يزال Compass الوحيد بين النموذجين الذي يعمل أيضًا كنموذج قرار. التالي: VLD قائم على LFM3.
titleTag: >
  LFM3-VL-2B مقابل WebBrain Compass VLD Tiny v5 - مدونة WebBrain
ogTitle: >
  Liquid LFM3-VL-2B مقابل WebBrain Compass VLD: معيار يوم الإطلاق
ogDescription: >
  المهام نفسها، وبناء llama.cpp نفسه، وبطاقة GPU نفسها المستأجرة. يفوز LFM3-VL-2B في ست من تسع مجموعات BenchKit ضد Compass القائم على MiniCPM-V. يحتفظ Compass بأفضلية واحدة: فهو أيضًا نموذج قرار.
twitterTitle: >
  LFM3-VL-2B مقابل WebBrain Compass VLD Tiny v5
twitterDescription: >
  4,857 مهمة BenchKit لكل نموذج في يوم الإطلاق. يفوز LFM3 في الرؤية والنص؛ ولا يزال Compass يدمج القرارات في النموذج نفسه. سنعمل بعد ذلك على بناء VLD قائم على LFM3.
keywords:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
  - MiniCPM-V-4.7-1B
  - BenchKit
  - vision language model
  - decision model
  - llama.cpp
  - RunPod
tags:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  **أطلقت Liquid نموذج LFM3 في 27 أكتوبر، وفي تلك الليلة شغّلنا LFM3-VL-2B مقابل WebBrain Compass VLD Tiny v5، النموذج الصغير الذي يعمل على الجهاز داخل WebBrain.** المهام نفسها، والمحرك نفسه، وبطاقة GPU نفسها: 4,857 مهمة BenchKit لكل نموذج على RTX A4000 مستأجرة. وبصراحة، يخسر Compass: يفوز LFM3-VL-2B في ست من تسع مجموعات ولا يفوز Compass في أي منها. ولا يزال Compass الوحيد بين النموذجين الذي يعمل أيضًا كنموذج قرار، وهذا ما يوجّه ما نبنيه تاليًا.
---

## ما هو Compass في الحقيقة

WebBrain Compass VLD Tiny v5 ليس نموذجًا درّبناه من الصفر. إنه نسخة معدّلة دقيقة منا من [MiniCPM-V-4.7-1B من OpenBMB](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B)، درّبناها على جولتين باستخدام RTX 5090 واحدة، في حوالي 20 ساعة إجمالًا:

- **الجولة الأولى:** تمرير واحد على 344,139 عينة: بيانات لقطات الشاشة الخاصة بـ WebBrain، وترسيخ MolmoPoint لواجهة المستخدم، ومسارات WebChain، وإصدار Compass النصي. LoRA (رتبة 64) على كل طبقة خطية في نموذج اللغة، مع تدريب وحدة دمج الرؤية باللغة بالكامل، وتجميد برج الرؤية.
- **الجولة الثانية:** 51,811 عينة إضافية، مع إضافة بيانات قرارات حالة الصفحة من d1، ونسبة أكبر من النصوص، وإعادة تشغيل للبيانات البصرية.

النتيجة هي نقطة تحقق واحدة لثلاث مهام: الرؤية واللغة (قراءة لقطات الشاشة، والإشارة إلى العناصر)، والنص واستدعاءات الأدوات، والقرارات (هل اكتملت المهمة، وأي خيار يطابق الصفحة). هذا هو VLD في الاسم. تتضمن [بطاقة النموذج](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5) الوصفة كاملة.

## الأحجام أولًا

النموذجان ليسا بالحجم نفسه، ويوزّعان معلماتهما في أماكن مختلفة. تأتي هذه الأعداد مباشرة من أوزان كل نقطة تحقق:

| | Compass VLD Tiny v5 (MiniCPM-V-4.7-1B) | LFM3-VL-2B |
| --- | ---: | ---: |
| إجمالي المعلمات | 1.55B | 1.92B |
| نموذج اللغة، الطبقات | 498M | 1,467M |
| نموذج اللغة، التضمينات ورأس الإخراج | 508M | 262M |
| مشفر الرؤية | 522M | 164M |
| وحدة إسقاط الرؤية إلى اللغة | 26M | 25M |
| تصميم نموذج اللغة | بأسلوب Qwen3.5-0.8B: 18 طبقة Gated DeltaNet و6 طبقات انتباه | LFM3: 13 التواءً قصيرًا بوابة، و5 طبقات انتباه بنافذة منزلقة، و6 طبقات انتباه عام |

LFM3-VL-2B أكبر بحوالي الربع إجمالًا. يضع ما يقرب من ثلاثة أضعاف عدد المعلمات في طبقات نموذج اللغة، بينما يضع MiniCPM حوالي ثلاثة أضعاف ذلك في مشفر الرؤية. ضع ذلك في الحسبان أدناه: المجموعات الكثيفة النصوص تُفضّل نموذج اللغة الأكبر، والأصغر يفك التشفير أسرع.

## كيف أجرينا الاختبار

- **أداة الاختبار:** [BenchKit](https://github.com/DogukanUrker/BenchKit) الإصدار v0.2.1، بدون واجهة، ودرجة حرارة 0، و300 ثانية لكل مهمة. تسع مجموعات: أربع للرؤية (MMVP، وV* Bench، وOCRBench، وChartQA) وخمس للنص (مجموعة sanity الخاصة بـ BenchKit، وIFEval، وGSM8K، وMMLU-Pro، وBANKING77). أُنجزت ChartQA وGSM8K وMMLU-Pro وBANKING77 على شرائح ثابتة، ويوزّع BenchKit الشرائح البصرية عبر الفئات.
- **المحرك:** في يوم الإطلاق لم يستطع أي إصدار من vLLM أو SGLang تقديم خدمة LFM3-VL، وكان دعم llama.cpp مجرد طلب سحب مفتوح، [#31252](https://github.com/ggml-org/llama.cpp/pull/31252). بنينا ذلك الفرع على الـ pod؛ وقد دُمج في llama.cpp في وقت لاحق من اليوم نفسه. عمل النموذجان على هذا البناء الوحيد، بأوزان BF16 مع مشفرات رؤية F16، و16 طلبًا قيد التنفيذ. حوّلنا Compass إلى GGUF من أوزانه المدمجة باستخدام محول llama.cpp الخاص.
- **الإعدادات:** وضع التفكير مطفأ للنموذجين. لا يملك Compass وضع تفكير بينما يشغّل LFM3 ذلك افتراضيًا، فأطفأناه للمقارنة العادلة. احتفظ LFM3 بعقوبة التكرار الموصى بها من Liquid وهي 1.1؛ بينما لا يستخدم Compass أي عقوبة.
- **العتاد:** بطاقة RTX A4000 بسعة 16 GB على سحابة RunPod المجتمعية. استغرقت الجلسة بأكملها 121 دقيقة، بما في ذلك بنائين لـ llama.cpp، والتحويل، وتشغيل d1-2B الوارد أدناه، ووقت خمول في النهاية.
- **تحقق من عملية النقل:** تقع درجات LFM3 مع إيقاف التفكير ضمن نقطة واحدة تقريبًا من بطاقة نموذج Liquid نفسها: V* بدرجات 79.6 مقابل 80.6، وOCRBench بدرجات 81.5 مقابل 82.2، وChartQA بدرجات 82.0 مقابل 81.4. دعم llama.cpp السابق للإصدار يتصرف كما ينبغي.

أجاب النموذجان على المهام نفسها تمامًا، لذا نقارن بينهما مهمة بمهمة. يوضح الجدول الفرق المزدوج مع فاصل الثقة 95%، ولا تُحتسب المجموعة فوزًا إلا إذا بقي ذلك الفاصل على جانب واحد من الصفر.

## النتائج

<div class="bench-style">
<style>
.bench, .bench-fig { --m-lfm3: #8b83ff; --m-compass: #2dd4bf; --m-d1: #fbbf24; }
[data-theme="light"] .bench, [data-theme="light"] .bench-fig { --m-lfm3: #5b52e8; --m-compass: #0f766e; --m-d1: #a16207; }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; color: var(--text); }
.bench td.w-lfm3 { background: color-mix(in srgb, var(--m-lfm3) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-lfm3); }
.bench td.w-compass { background: color-mix(in srgb, var(--m-compass) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-compass); }
.bench td.w-d1 { background: color-mix(in srgb, var(--m-d1) 20%, transparent); box-shadow: inset 3px 0 0 var(--m-d1); }
.bench .pill { display: inline-block; padding: 1px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.lfm3 { color: var(--text); background: color-mix(in srgb, var(--m-lfm3) 26%, transparent); }
.bench .pill.compass { color: var(--text); background: color-mix(in srgb, var(--m-compass) 26%, transparent); }
.bench .pill.tie { color: var(--text-dim); background: var(--tint-medium); }
.bench-note { color: var(--text-dim); font-size: 13px; margin: -12px 0 24px; }
.bench-fig { margin: 28px 0 36px; }
.bench-fig h3 { margin-bottom: 6px; }
.bench-fig figcaption { color: var(--text-dim); font-size: 14px; line-height: 1.6; margin: 0 0 10px; }
.bench-legend { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 13px; color: var(--text-dim); margin: 0 0 8px; }
.bench-legend span { display: inline-flex; align-items: center; gap: 6px; }
.bench-legend i { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.bench-legend i.lfm3 { background: var(--m-lfm3); }
.bench-legend i.compass { background: var(--m-compass); }
.bench-legend i.d1 { background: var(--m-d1); }
.bench-legend i.tie { background: var(--text-dim); }
.bench-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: var(--radius); padding: 12px 8px 6px; background: var(--tint-soft-2); }
.bench-scroll svg { display: block; width: 100%; min-width: 600px; height: auto; }
.bench-fig svg text { font-family: inherit; }
.bench-fig .lab { fill: var(--text); font-size: 13px; }
.bench-fig .grp { fill: var(--text-dim); font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
.bench-fig .tick { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val.strong { fill: var(--text); font-weight: 700; }
.bench-fig .grid { stroke: var(--border); stroke-width: 1; }
.bench-fig .zero { stroke: var(--text-dim); stroke-width: 1.5; }
.bench-fig .conn { stroke: var(--text-dim); stroke-width: 1; opacity: .45; }
.bench-fig .f-lfm3 { fill: var(--m-lfm3); } .bench-fig .s-lfm3 { stroke: var(--m-lfm3); }
.bench-fig .f-compass { fill: var(--m-compass); } .bench-fig .s-compass { stroke: var(--m-compass); }
.bench-fig .f-d1 { fill: var(--m-d1); } .bench-fig .s-d1 { stroke: var(--m-d1); }
.bench-fig .f-tie { fill: var(--text-dim); } .bench-fig .s-tie { stroke: var(--text-dim); }
.bench-fig .ci { stroke-width: 2.5; stroke-linecap: round; }
.bench-fig .ci.soft { opacity: .5; }
</style>
</div>

<div class="table-wrap bench">
<table>
<thead><tr>
<th>المجموعة</th><th class="num">المهام</th><th class="num">LFM3-VL-2B</th><th class="num">Compass v5</th><th>الفرق (فاصل 95%)</th><th>الحكم</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num">300</td><td class="num">75.3</td><td class="num">73.7</td><td>+1.7 (−3.8 إلى +7.2)</td><td><span class="pill tie">متقاربان جدًا</span></td></tr>
<tr><td>V* Bench</td><td class="num">191</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td>+14.1 (+6.0 إلى +22.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>OCRBench</td><td class="num">1,000</td><td class="num win w-lfm3">81.5</td><td class="num">72.6</td><td>+8.9 (+6.1 إلى +11.7)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>ChartQA</td><td class="num">1,000</td><td class="num win w-lfm3">82.0</td><td class="num">65.6</td><td>+16.4 (+13.5 إلى +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>Sanity</td><td class="num">25</td><td class="num">64.0</td><td class="num">48.0</td><td>+16.0 (−8.5 إلى +40.5)</td><td><span class="pill tie">متقاربان جدًا</span></td></tr>
<tr><td>IFEval</td><td class="num">541</td><td class="num win w-lfm3">69.5</td><td class="num">54.9</td><td>+14.6 (+9.9 إلى +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>GSM8K</td><td class="num">500</td><td class="num">68.2</td><td class="num">70.6</td><td>−2.4 (−7.4 إلى +2.6)</td><td><span class="pill tie">متقاربان جدًا</span></td></tr>
<tr><td>MMLU-Pro</td><td class="num">300</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td>+23.7 (+17.1 إلى +30.2)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>BANKING77</td><td class="num">1,000</td><td class="num win w-lfm3">38.0</td><td class="num">31.6</td><td>+6.4 (+3.3 إلى +9.5)</td><td><span class="pill lfm3">LFM3</span></td></tr>
</tbody>
</table>
</div>

**يفوز LFM3-VL-2B في ست من تسع مجموعات، وثلاث متقاربة جدًا لا يمكن الجزم بها، ولا يفوز Compass في أي منها.** يتضمن [الملحق](#appendix-charts) هذه الأرقام على شكل رسوم بيانية.

**فجوة الرؤية حقيقية.** يتقدم LFM3 على V* Bench، الذي يسأل عن تفاصيل صغيرة في صور عالية الدقة، بفارق 14 نقطة؛ وعلى ChartQA بفارق 16؛ وعلى OCRBench بفارق 9. أما MMVP، أزواج الصور التي تختلف في تفصيل واحد، فينتهي بتعادل. داخل OCRBench يتأخر Compass أكثر في أسئلة المستندات (65.5 مقابل 80.0)، واستخراج المعلومات الرئيسية (64.5 مقابل 79.0)، والرياضيات المكتوبة بخط اليد (46.0 مقابل 70.0). وهو متقدم في النص الفني (92.0 مقابل 84.0). وفي ChartQA تكون الفجوة الأوسع في الأسئلة المولّدة آليًا (74.4 مقابل 94.2) وتبقى 13 نقطة في الأسئلة المكتوبة بشريًا (56.8 مقابل 69.8).

**فجوة النص تتبع أحجام نماذج اللغة.** يتقدم LFM3 على IFEval بفارق 14.6 نقطة، وعلى MMLU-Pro بفارق 23.7، وعلى BANKING77 بفارق 6.4. والاستثناء هو GSM8K: تعادل إحصائي، مع تقدم طفيف للـ Compass عند 70.6 مقابل 68.2.

**أثران لأداة الاختبار يعملان في الاتجاهين.** يحتسب BenchKit كليهما إجابات خاطئة. يكتب LFM3 شروحات طويلة حتى مع إيقاف التفكير، نحو 1,080 رمزًا لكل سؤال MMLU-Pro، وتجاوز 52 من إجاباته الـ 300 حدّ الـ 300 ثانية. أما Compass، وبلا عقوبة تكرار، فقد وقع في حلقات تكرار أوقفها BenchKit: 60 مرة في IFEval و24 في GSM8K. كما يجيب Compass بإيجاز شديد، 63 رمزًا لكل سؤال MMLU-Pro في المتوسط، وهو جزء من سبب انخفاض درجاته هناك وجزء من سبب سرعته.

**لكل رمز، Compass هو النموذج الأسرع.** على A4000، بطلب واحد في كل مرة، يفك تشفير 157 رمزًا في الثانية مقابل 91 لـ LFM3. وهذا نتيجة نموذج اللغة الأصغر، وعلى جهاز المستخدم يهم الأمر: يجيب Compass عن طلب قرار حالة الصفحة في نحو 0.94 ثانية في المتصفح على RTX 5090.

أبقينا وضع التفكير في LFM3 مطفأ. تُبلّغ Liquid عن درجات أعلى عند تشغيله (ChartQA بدرجات 92.7، وV* بدرجات 86.4)، مقابل عدد أكبر بكثير من الرموز المولّدة.

## هذه معايير عامة وليست مهام WebBrain

تختبر مجموعات BenchKit المهارة العامة في الرؤية والنص. أما مهام WebBrain نفسها فأضيق: تقرير ما إذا كانت الصفحة تُظهر مهمة منجزة، والإشارة إلى العنصر الصحيح، واختيار أداة المتصفح الصحيحة. ضُبط Compass تحديدًا لهذه المهام، وفي تقييماتنا الخاصة يسجل 120 من 126 في اختبار حالة الصفحة d1 مع صفر من الإكمال الخاطئ، ويضع 65.5% من نقاطه ضمن 0.05 من الهدف في مجموعة الترسيخ البصري لدينا. لم نشغّل LFM3-VL-2B على تلك الاختبارات بعد، لذا لا يحسم هذا المقال أي النموذجين أفضل داخل WebBrain.

## Compass هو أيضًا نموذج قرار

الفرق الأكبر يكمن في ما تفعله كل نقطة تحقق. Compass هو VLD: النموذج نفسه الذي يقرأ لقطات الشاشة ويستدعي الأدوات يجيب أيضًا عن أسئلة القرار في WebBrain. يمنح كل خيار درجة عبر تمرير تحقق بنعم/لا مع مجس صغير فوقه، وكل ذلك داخل المتصفح.

تفصل Liquid هذه المهام. LFM3-VL-2B هو نموذج الدردشة بين الرؤية واللغة، وتأتي القرارات من نقطة تحقق منفصلة، [d1-2B](https://huggingface.co/LiquidAI/d1-2B)، مبنية على نفس هيكل LFM3-VL-2B. يعيد احتمالات معايَرة لكل خيار في تمرير واحد، دون توليد نص. لا يوجد اليوم نموذج Liquid واحد يفعل الاثنين.

شغّلنا d1-2B أيضًا، عبر نقطة نهاية القرار في llama.cpp (`/v1/systemone`، الدعم لا يزال في طلب السحب [#31275](https://github.com/ggml-org/llama.cpp/pull/31275))، على المجموعات الأربع التي يستطيع BenchKit تقييمها في وضع القرار. المهام نفسها كما فوق:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>المجموعة</th><th class="num">d1-2B (قرار)</th><th class="num">LFM3-VL-2B (دردشة)</th><th class="num">Compass v5 (دردشة)</th><th class="num">خطأ المعايرة</th><th class="num">زمن الاستجابة الوسيط</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num win w-d1">80.7</td><td class="num">75.3</td><td class="num">73.7</td><td class="num">0.045</td><td class="num">119 ms</td></tr>
<tr><td>V* Bench</td><td class="num win w-d1">82.7</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td class="num">0.073</td><td class="num">1,930 ms</td></tr>
<tr><td>MMLU-Pro</td><td class="num">32.0</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td class="num">0.048</td><td class="num">130 ms</td></tr>
<tr><td>BANKING77</td><td class="num win w-d1">86.6</td><td class="num">38.0</td><td class="num">31.6</td><td class="num">0.058</td><td class="num">186 ms</td></tr>
</tbody>
</table>
</div>

تُبرز أعلى درجة في كل صف. وفي V* Bench يقع d1-2B وLFM3-VL-2B داخل فاصل الثقة 95% لبعضهما البعض، لذا عُلّم الاثنان.

اختيار واحد من بين الخيارات المدرجة هو ما بُني d1 لأجله، ويظهر ذلك. ففي BANKING77 يجب على نماذج الدردشة كتابة أحد أسماء النوايا الـ 77 بدقة، بينما يكفي d1 أن يختار واحدًا. احتمالاته معايَرة جيدًا، ويستغرق القرار من 120 إلى 190 مللي ثانية على A4000، ونحو 1.9 ثانية على صور V* الكبيرة. وهو يخسر أمام LFM3 الدردشة في MMLU-Pro، حيث تساعد كتابة الاستدلال.

لا يستطيع BenchKit وضع Compass في وضع القرار، لأن llama.cpp يقدّم المعماريات الأصلية للقرار فقط عبر تلك النقطة النهائية. أرقام قرارات Compass تأتي من اختبار d1 الخاص بنا الوارد أعلاه.

## ما نخرج به من ذلك

LFM3-VL-2B أساس أقوى بوضوح من MiniCPM-V-4.7-1B في الرؤية والنص العامين، مقابل ربع معلمات إضافي تقريبًا وحوالي 60% من سرعة فك التشفير. أفضلية Compass هي أنه يدمج القرارات بالفعل في النموذج نفسه، وهو ما لا تفعله تشكيلة Liquid.

إذن الخطوة التالية هي دمج الفكرتين: **VLD قائم على LFM3**، وهو LFM3-VL-2B معدّل بدقة وفق وصفة Compass (بيانات لقطات الشاشة لدينا، وإصدار Compass النصي، وبيانات قرارات d1). سنبحث في الأمر، وإذا صمد في اختبارات القرار والترسيخ والتوجيه الخاصة بنا وعمل بسرعة كافية في المتصفح، نتوقع أن نجعله نموذج WebBrain الافتراضي الذي يعمل على الجهاز بمجرد إتمام تعديلته الدقيقة. تنشر Liquid بالفعل بناء ONNX من LFM3-VL-2B، وهو ما يساعد في مسار WebGPU.

في غضون ذلك، يعمل LFM3-VL-2B بالفعل في WebBrain كنموذج محلي عبر llama.cpp.

## الملحق: الرسوم البيانية

<figure class="bench-fig" id="chart-difference">
<h3>A. الفرق لكل مجموعة</h3>
<figcaption>LFM3-VL-2B مطروحًا منه Compass v5 بالنقاط، مع فاصل الثقة 95% للفرق لكل مهمة. جهة اليمين من الصفر تُفضّل LFM3. لا تُعد المجموعة فوزًا إلا إذا بقي فاصلها على جانب واحد من الصفر.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="tie"></i>متقاربان جدًا لا يمكن الجزم</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 392" role="img" aria-label="LFM3-VL-2B مطروحًا منه Compass v5 لكل مجموعة، مع فواصل ثقة 95%" xmlns="http://www.w3.org/2000/svg"><title>LFM3-VL-2B مطروحًا منه Compass v5 لكل مجموعة، مع فواصل ثقة 95%</title>
<line class="grid" x1="118.0" x2="118.0" y1="18" y2="340"/>
<text class="tick" x="118.0" y="358" text-anchor="middle">−10</text>
<line class="zero" x1="215.8" x2="215.8" y1="18" y2="340"/>
<text class="tick" x="215.8" y="358" text-anchor="middle">0</text>
<line class="grid" x1="313.6" x2="313.6" y1="18" y2="340"/>
<text class="tick" x="313.6" y="358" text-anchor="middle">+10</text>
<line class="grid" x1="411.5" x2="411.5" y1="18" y2="340"/>
<text class="tick" x="411.5" y="358" text-anchor="middle">+20</text>
<line class="grid" x1="509.3" x2="509.3" y1="18" y2="340"/>
<text class="tick" x="509.3" y="358" text-anchor="middle">+30</text>
<line class="grid" x1="607.1" x2="607.1" y1="18" y2="340"/>
<text class="tick" x="607.1" y="358" text-anchor="middle">+40</text>
<text class="tick" x="207.8" y="380" text-anchor="end">← Compass أفضل</text>
<text class="tick" x="223.8" y="380">LFM3 أفضل →</text>
<text class="grp" x="0" y="36">الرؤية</text>
<text class="lab" x="0" y="67.0">MMVP</text>
<line class="ci s-tie" x1="178.6" x2="286.2" y1="63.0" y2="63.0"/>
<circle class="f-tie" cx="232.4" cy="63.0" r="5.5"/>
<text class="val" x="294.2" y="67.0">+1.7</text>
<text class="lab" x="0" y="97.0">V* Bench</text>
<line class="ci s-lfm3" x1="274.5" x2="434.0" y1="93.0" y2="93.0"/>
<circle class="f-lfm3" cx="353.7" cy="93.0" r="5.5"/>
<text class="val strong" x="442.0" y="97.0">+14.1</text>
<text class="lab" x="0" y="127.0">OCRBench</text>
<line class="ci s-lfm3" x1="275.5" x2="330.3" y1="123.0" y2="123.0"/>
<circle class="f-lfm3" cx="302.9" cy="123.0" r="5.5"/>
<text class="val strong" x="338.3" y="127.0">+8.9</text>
<text class="lab" x="0" y="157.0">ChartQA</text>
<line class="ci s-lfm3" x1="347.9" x2="404.6" y1="153.0" y2="153.0"/>
<circle class="f-lfm3" cx="376.2" cy="153.0" r="5.5"/>
<text class="val strong" x="412.6" y="157.0">+16.4</text>
<text class="grp" x="0" y="178">النص</text>
<text class="lab" x="0" y="209.0">Sanity</text>
<line class="ci s-tie" x1="132.7" x2="612.0" y1="205.0" y2="205.0"/>
<circle class="f-tie" cx="372.3" cy="205.0" r="5.5"/>
<text class="val" x="620.0" y="209.0">+16.0</text>
<text class="lab" x="0" y="239.0">IFEval</text>
<line class="ci s-lfm3" x1="312.7" x2="404.6" y1="235.0" y2="235.0"/>
<circle class="f-lfm3" cx="358.6" cy="235.0" r="5.5"/>
<text class="val strong" x="412.6" y="239.0">+14.6</text>
<text class="lab" x="0" y="269.0">GSM8K</text>
<line class="ci s-tie" x1="143.4" x2="241.3" y1="265.0" y2="265.0"/>
<circle class="f-tie" cx="192.3" cy="265.0" r="5.5"/>
<text class="val" x="249.3" y="269.0">−2.4</text>
<text class="lab" x="0" y="299.0">MMLU-Pro</text>
<line class="ci s-lfm3" x1="383.1" x2="511.2" y1="295.0" y2="295.0"/>
<circle class="f-lfm3" cx="447.6" cy="295.0" r="5.5"/>
<text class="val strong" x="519.2" y="299.0">+23.7</text>
<text class="lab" x="0" y="329.0">BANKING77</text>
<line class="ci s-lfm3" x1="248.1" x2="308.7" y1="325.0" y2="325.0"/>
<circle class="f-lfm3" cx="278.4" cy="325.0" r="5.5"/>
<text class="val strong" x="316.7" y="329.0">+6.4</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-scores">
<h3>B. الدرجة لكل مجموعة</h3>
<figcaption>الدقة من 100 للنموذجين، مع فواصل Wilson عند 95%. الرقمان على اليمين هما الدرجتان.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 328" role="img" aria-label="الدرجة لكل مجموعة للنموذجين، مع فواصل Wilson عند 95%" xmlns="http://www.w3.org/2000/svg"><title>الدرجة لكل مجموعة للنموذجين، مع فواصل Wilson عند 95%</title>
<line class="grid" x1="118.0" x2="118.0" y1="10" y2="298"/>
<text class="tick" x="118.0" y="316" text-anchor="middle">0</text>
<line class="grid" x1="240.5" x2="240.5" y1="10" y2="298"/>
<text class="tick" x="240.5" y="316" text-anchor="middle">25</text>
<line class="grid" x1="363.0" x2="363.0" y1="10" y2="298"/>
<text class="tick" x="363.0" y="316" text-anchor="middle">50</text>
<line class="grid" x1="485.5" x2="485.5" y1="10" y2="298"/>
<text class="tick" x="485.5" y="316" text-anchor="middle">75</text>
<line class="grid" x1="608.0" x2="608.0" y1="10" y2="298"/>
<text class="tick" x="608.0" y="316" text-anchor="middle">100</text>
<text class="lab" x="0" y="30.0">MMVP</text>
<line class="conn" x1="487.0" x2="479.1" y1="26.0" y2="26.0"/>
<line class="ci soft s-lfm3" x1="462.0" x2="509.5" y1="21.0" y2="21.0"/>
<circle class="f-lfm3" cx="487.0" cy="21.0" r="5"/>
<line class="ci soft s-compass" x1="453.2" x2="501.7" y1="31.0" y2="31.0"/>
<circle class="f-compass" cx="479.1" cy="31.0" r="5"/>
<text class="val f-lfm3" x="622" y="30.0">75.3</text>
<text class="val f-compass" x="668" y="30.0">73.7</text>
<text class="lab" x="0" y="62.0">V* Bench</text>
<line class="conn" x1="508.0" x2="438.5" y1="58.0" y2="58.0"/>
<line class="ci soft s-lfm3" x1="477.2" x2="533.0" y1="53.0" y2="53.0"/>
<circle class="f-lfm3" cx="508.0" cy="53.0" r="5"/>
<line class="ci soft s-compass" x1="404.6" x2="469.8" y1="63.0" y2="63.0"/>
<circle class="f-compass" cx="438.5" cy="63.0" r="5"/>
<text class="val f-lfm3" x="622" y="62.0">79.6</text>
<text class="val f-compass" x="668" y="62.0">65.4</text>
<text class="lab" x="0" y="94.0">OCRBench</text>
<line class="conn" x1="517.3" x2="473.7" y1="90.0" y2="90.0"/>
<line class="ci soft s-lfm3" x1="505.1" x2="528.6" y1="85.0" y2="85.0"/>
<circle class="f-lfm3" cx="517.3" cy="85.0" r="5"/>
<line class="ci soft s-compass" x1="460.0" x2="487.0" y1="95.0" y2="95.0"/>
<circle class="f-compass" cx="473.7" cy="95.0" r="5"/>
<text class="val f-lfm3" x="622" y="94.0">81.5</text>
<text class="val f-compass" x="668" y="94.0">72.6</text>
<text class="lab" x="0" y="126.0">ChartQA</text>
<line class="conn" x1="519.8" x2="439.4" y1="122.0" y2="122.0"/>
<line class="ci soft s-lfm3" x1="507.6" x2="531.1" y1="117.0" y2="117.0"/>
<circle class="f-lfm3" cx="519.8" cy="117.0" r="5"/>
<line class="ci soft s-compass" x1="424.7" x2="453.7" y1="127.0" y2="127.0"/>
<circle class="f-compass" cx="439.4" cy="127.0" r="5"/>
<text class="val f-lfm3" x="622" y="126.0">82.0</text>
<text class="val f-compass" x="668" y="126.0">65.6</text>
<text class="lab" x="0" y="158.0">Sanity</text>
<line class="conn" x1="431.6" x2="353.2" y1="154.0" y2="154.0"/>
<line class="ci soft s-lfm3" x1="336.1" x2="509.0" y1="149.0" y2="149.0"/>
<circle class="f-lfm3" cx="431.6" cy="149.0" r="5"/>
<line class="ci soft s-compass" x1="265.0" x2="443.9" y1="159.0" y2="159.0"/>
<circle class="f-compass" cx="353.2" cy="159.0" r="5"/>
<text class="val f-lfm3" x="622" y="158.0">64.0</text>
<text class="val f-compass" x="668" y="158.0">48.0</text>
<text class="lab" x="0" y="190.0">IFEval</text>
<line class="conn" x1="458.5" x2="387.0" y1="186.0" y2="186.0"/>
<line class="ci soft s-lfm3" x1="438.9" x2="476.7" y1="181.0" y2="181.0"/>
<circle class="f-lfm3" cx="458.5" cy="181.0" r="5"/>
<line class="ci soft s-compass" x1="366.4" x2="407.1" y1="191.0" y2="191.0"/>
<circle class="f-compass" cx="387.0" cy="191.0" r="5"/>
<text class="val f-lfm3" x="622" y="190.0">69.5</text>
<text class="val f-compass" x="668" y="190.0">54.9</text>
<text class="lab" x="0" y="222.0">GSM8K</text>
<line class="conn" x1="452.2" x2="463.9" y1="218.0" y2="218.0"/>
<line class="ci soft s-lfm3" x1="431.6" x2="471.3" y1="213.0" y2="213.0"/>
<circle class="f-lfm3" cx="452.2" cy="213.0" r="5"/>
<line class="ci soft s-compass" x1="443.9" x2="482.6" y1="223.0" y2="223.0"/>
<circle class="f-compass" cx="463.9" cy="223.0" r="5"/>
<text class="val f-lfm3" x="622" y="222.0">68.2</text>
<text class="val f-compass" x="668" y="222.0">70.6</text>
<text class="lab" x="0" y="254.0">MMLU-Pro</text>
<line class="conn" x1="346.8" x2="230.7" y1="250.0" y2="250.0"/>
<line class="ci soft s-lfm3" x1="319.4" x2="374.3" y1="245.0" y2="245.0"/>
<circle class="f-lfm3" cx="346.8" cy="245.0" r="5"/>
<line class="ci soft s-compass" x1="209.1" x2="255.7" y1="255.0" y2="255.0"/>
<circle class="f-compass" cx="230.7" cy="255.0" r="5"/>
<text class="val f-lfm3" x="622" y="254.0">46.7</text>
<text class="val f-compass" x="668" y="254.0">23.0</text>
<text class="lab" x="0" y="286.0">BANKING77</text>
<line class="conn" x1="304.2" x2="272.8" y1="282.0" y2="282.0"/>
<line class="ci soft s-lfm3" x1="289.5" x2="318.9" y1="277.0" y2="277.0"/>
<circle class="f-lfm3" cx="304.2" cy="277.0" r="5"/>
<line class="ci soft s-compass" x1="259.1" x2="287.0" y1="287.0" y2="287.0"/>
<circle class="f-compass" cx="272.8" cy="287.0" r="5"/>
<text class="val f-lfm3" x="622" y="286.0">38.0</text>
<text class="val f-compass" x="668" y="286.0">31.6</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-categories">
<h3>C. داخل المجموعات البصرية</h3>
<figcaption>الفئات التي تُبلّغ عنها OCRBench وChartQA وV* Bench، من 100. داخل كل مجموعة، تأتي الصفوف التي يتأخر فيها Compass أكثر أولًا.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 566" role="img" aria-label="الدرجات لكل فئة داخل OCRBench وChartQA وV* Bench للنموذجين" xmlns="http://www.w3.org/2000/svg"><title>الدرجات لكل فئة داخل OCRBench وChartQA وV* Bench للنموذجين</title>
<line class="grid" x1="206.0" x2="206.0" y1="6" y2="540"/>
<text class="tick" x="206.0" y="558" text-anchor="middle">0</text>
<line class="grid" x1="323.0" x2="323.0" y1="6" y2="540"/>
<text class="tick" x="323.0" y="558" text-anchor="middle">25</text>
<line class="grid" x1="440.0" x2="440.0" y1="6" y2="540"/>
<text class="tick" x="440.0" y="558" text-anchor="middle">50</text>
<line class="grid" x1="557.0" x2="557.0" y1="6" y2="540"/>
<text class="tick" x="557.0" y="558" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="540"/>
<text class="tick" x="674.0" y="558" text-anchor="middle">100</text>
<text class="grp" x="0" y="20">OCRBench</text>
<text class="lab" x="0" y="44.5">رياضيات مكتوبة بخط اليد</text>
<rect class="f-lfm3" x="206.0" y="30.0" width="327.6" height="9" rx="3"/>
<text class="val" x="538.6" y="38.0">70.0</text>
<rect class="f-compass" x="206.0" y="42.0" width="215.3" height="9" rx="3"/>
<text class="val" x="426.3" y="50.0">46.0</text>
<text class="lab" x="0" y="77.5">أسئلة المستندات</text>
<rect class="f-lfm3" x="206.0" y="63.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="71.0">80.0</text>
<rect class="f-compass" x="206.0" y="75.0" width="306.5" height="9" rx="3"/>
<text class="val" x="517.5" y="83.0">65.5</text>
<text class="lab" x="0" y="110.5">استخراج المعلومات الرئيسية</text>
<rect class="f-lfm3" x="206.0" y="96.0" width="369.7" height="9" rx="3"/>
<text class="val" x="580.7" y="104.0">79.0</text>
<rect class="f-compass" x="206.0" y="108.0" width="301.9" height="9" rx="3"/>
<text class="val" x="512.9" y="116.0">64.5</text>
<text class="lab" x="0" y="143.5">نص غير دلالي</text>
<rect class="f-lfm3" x="206.0" y="129.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="137.0">88.0</text>
<rect class="f-compass" x="206.0" y="141.0" width="365.0" height="9" rx="3"/>
<text class="val" x="576.0" y="149.0">78.0</text>
<text class="lab" x="0" y="176.5">الخط اليدوي</text>
<rect class="f-lfm3" x="206.0" y="162.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="170.0">80.0</text>
<rect class="f-compass" x="206.0" y="174.0" width="337.0" height="9" rx="3"/>
<text class="val" x="548.0" y="182.0">72.0</text>
<text class="lab" x="0" y="209.5">نص منتظم</text>
<rect class="f-lfm3" x="206.0" y="195.0" width="449.3" height="9" rx="3"/>
<text class="val" x="660.3" y="203.0">96.0</text>
<rect class="f-compass" x="206.0" y="207.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="215.0">90.0</text>
<text class="lab" x="0" y="242.5">نص غير منتظم</text>
<rect class="f-lfm3" x="206.0" y="228.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="236.0">90.0</text>
<rect class="f-compass" x="206.0" y="240.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="248.0">90.0</text>
<text class="lab" x="0" y="275.5">أسئلة نص المشهد</text>
<rect class="f-lfm3" x="206.0" y="261.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="269.0">82.5</text>
<rect class="f-compass" x="206.0" y="273.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="281.0">82.5</text>
<text class="lab" x="0" y="308.5">سلاسل الأرقام</text>
<rect class="f-lfm3" x="206.0" y="294.0" width="402.5" height="9" rx="3"/>
<text class="val" x="613.5" y="302.0">86.0</text>
<rect class="f-compass" x="206.0" y="306.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="314.0">88.0</text>
<text class="lab" x="0" y="341.5">نص فني</text>
<rect class="f-lfm3" x="206.0" y="327.0" width="393.1" height="9" rx="3"/>
<text class="val" x="604.1" y="335.0">84.0</text>
<rect class="f-compass" x="206.0" y="339.0" width="430.6" height="9" rx="3"/>
<text class="val" x="641.6" y="347.0">92.0</text>
<text class="grp" x="0" y="374">ChartQA</text>
<text class="lab" x="0" y="398.5">أسئلة مولّدة آليًا</text>
<rect class="f-lfm3" x="206.0" y="384.0" width="440.9" height="9" rx="3"/>
<text class="val" x="651.9" y="392.0">94.2</text>
<rect class="f-compass" x="206.0" y="396.0" width="348.2" height="9" rx="3"/>
<text class="val" x="559.2" y="404.0">74.4</text>
<text class="lab" x="0" y="431.5">أسئلة مكتوبة بشريًا</text>
<rect class="f-lfm3" x="206.0" y="417.0" width="326.7" height="9" rx="3"/>
<text class="val" x="537.7" y="425.0">69.8</text>
<rect class="f-compass" x="206.0" y="429.0" width="265.8" height="9" rx="3"/>
<text class="val" x="476.8" y="437.0">56.8</text>
<text class="grp" x="0" y="464">V* Bench</text>
<text class="lab" x="0" y="488.5">سمات الكائنات</text>
<rect class="f-lfm3" x="206.0" y="474.0" width="386.6" height="9" rx="3"/>
<text class="val" x="597.6" y="482.0">82.6</text>
<rect class="f-compass" x="206.0" y="486.0" width="313.6" height="9" rx="3"/>
<text class="val" x="524.6" y="494.0">67.0</text>
<text class="lab" x="0" y="521.5">الموضع النسبي</text>
<rect class="f-lfm3" x="206.0" y="507.0" width="351.0" height="9" rx="3"/>
<text class="val" x="562.0" y="515.0">75.0</text>
<rect class="f-compass" x="206.0" y="519.0" width="295.8" height="9" rx="3"/>
<text class="val" x="506.8" y="527.0">63.2</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-decisions">
<h3>D. d1-2B في وضع القرار</h3>
<figcaption>نموذج القرار من Liquid بجوار نموذجي الدردشة في المهام نفسها، من 100.</figcaption>
<div class="bench-legend"><span><i class="d1"></i>d1-2B (وضع القرار)</span><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 240" role="img" aria-label="d1-2B في وضع القرار بجوار LFM3-VL-2B وCompass v5 في وضع الدردشة" xmlns="http://www.w3.org/2000/svg"><title>d1-2B في وضع القرار بجوار LFM3-VL-2B وCompass v5 في وضع الدردشة</title>
<line class="grid" x1="118.0" x2="118.0" y1="6" y2="214"/>
<text class="tick" x="118.0" y="232" text-anchor="middle">0</text>
<line class="grid" x1="257.0" x2="257.0" y1="6" y2="214"/>
<text class="tick" x="257.0" y="232" text-anchor="middle">25</text>
<line class="grid" x1="396.0" x2="396.0" y1="6" y2="214"/>
<text class="tick" x="396.0" y="232" text-anchor="middle">50</text>
<line class="grid" x1="535.0" x2="535.0" y1="6" y2="214"/>
<text class="tick" x="535.0" y="232" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="214"/>
<text class="tick" x="674.0" y="232" text-anchor="middle">100</text>
<text class="lab" x="0" y="28.0">MMVP</text>
<rect class="f-d1" x="118.0" y="6.0" width="448.7" height="10" rx="3"/>
<text class="val" x="571.7" y="15.0">80.7</text>
<rect class="f-lfm3" x="118.0" y="19.0" width="418.7" height="10" rx="3"/>
<text class="val" x="541.7" y="28.0">75.3</text>
<rect class="f-compass" x="118.0" y="32.0" width="409.8" height="10" rx="3"/>
<text class="val" x="532.8" y="41.0">73.7</text>
<text class="lab" x="0" y="80.0">V* Bench</text>
<rect class="f-d1" x="118.0" y="58.0" width="459.8" height="10" rx="3"/>
<text class="val" x="582.8" y="67.0">82.7</text>
<rect class="f-lfm3" x="118.0" y="71.0" width="442.6" height="10" rx="3"/>
<text class="val" x="565.6" y="80.0">79.6</text>
<rect class="f-compass" x="118.0" y="84.0" width="363.6" height="10" rx="3"/>
<text class="val" x="486.6" y="93.0">65.4</text>
<text class="lab" x="0" y="132.0">MMLU-Pro</text>
<rect class="f-d1" x="118.0" y="110.0" width="177.9" height="10" rx="3"/>
<text class="val" x="300.9" y="119.0">32.0</text>
<rect class="f-lfm3" x="118.0" y="123.0" width="259.7" height="10" rx="3"/>
<text class="val" x="382.7" y="132.0">46.7</text>
<rect class="f-compass" x="118.0" y="136.0" width="127.9" height="10" rx="3"/>
<text class="val" x="250.9" y="145.0">23.0</text>
<text class="lab" x="0" y="184.0">BANKING77</text>
<rect class="f-d1" x="118.0" y="162.0" width="481.5" height="10" rx="3"/>
<text class="val" x="604.5" y="171.0">86.6</text>
<rect class="f-lfm3" x="118.0" y="175.0" width="211.3" height="10" rx="3"/>
<text class="val" x="334.3" y="184.0">38.0</text>
<rect class="f-compass" x="118.0" y="188.0" width="175.7" height="10" rx="3"/>
<text class="val" x="298.7" y="197.0">31.6</text>
</svg>
</div>
</figure>

الوسوم: #WebBrain #LFM3 #LiquidAI #CompassVLD #MiniCPM #BenchKit #VisionLanguage #DecisionModels #llamacpp #RunPod
