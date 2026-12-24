---
title: >
  معيار V51 Vision-Mode: Qwen4-35B-A3B Ultra في مواجهة Qwen3.8 وInkling-2-Mini وNanbeige4.3-3B وLingLoop-2 وCompass VLD v6 2B وLFM3-VL-2B
slug: v51-vision-mode-browser-agent-benchmark
sortOrder: -520
date: 2026-12-16
readTime: 12 min read
description: >
  نقدّم مجموعة معايير WebBrain V51 Vision-Mode عبر 32 حالة توجيه في الجولة الأولى، و24 سيناريو للاستعادة البصرية متعددة الجولات، و12 حلقة Playwright حيّة على RTX 5090 — مع مقارنة بين النماذج الكبرى مفتوحة المصدر (Qwen4-35B-A3B Ultra وQwen3.8-Flash-Next وInkling-2-Mini) إلى جانب النماذج المدمجة من فئة 2B–8B (Nanbeige4.3-3B وLingLoop-2 وWebBrain Compass VLD v6 2B وLiquidAI LFM3-VL-2B).
excerpt: >
  أحلنا معايير شجرة الوصول والتعليقات الوصفية القديمة، وبنينا مجموعة V51 Vision-Mode: 68 فحصًا حتميًا يغطي الربط البصري في الجولة الأولى، والاستعادة متعددة الجولات عبر الرقع والتقريب، وحلقات Playwright الحيّة. على RTX 5090 يحصد Qwen4-35B-A3B Ultra المسارات البصرية الثلاثة كلها (84.4% / 91.7% / 66.7%)، بينما تُظهر قراءاتنا العتادية كيف تُقايض النماذج الصغيرة 2B–3B بين الحوسبة، وتضخّم ذاكرة KV، وحواجز السلامة بأشكال مختلفة.
titleTag: >
  معيار V51 Vision-Mode: مقارنة نماذج وكلاء المتصفح مفتوحة المصدر - مدونة WebBrain
ogTitle: >
  معيار V51 Vision-Mode: النماذج الكبرى والمدمجة مفتوحة المصدر على RTX 5090
ogDescription: >
  معدلات النجاح الكاملة، وزمن الاستجابة، وVRAM، وقراءات tok/s لـ Qwen4-35B-A3B Ultra وQwen3.8-Flash-Next وInkling-2-Mini وNanbeige4.3-3B وLingLoop-2 وCompass VLD v6 2B وLFM3-VL-2B.
twitterTitle: >
  معيار V51 Vision-Mode: 7 نماذج مفتوحة على RTX 5090
twitterDescription: >
  يتصدر Qwen4-35B-A3B Ultra وضع الرؤية (84.4% الجولة الأولى، 91.7% السيناريوهات، 66.7% E2E). إضافة إلى القصة الحقيقية للحوسبة وVRAM على RTX 5090 مع Nanbeige4.3-3B وLingLoop-2 وCompass v6 2B وLFM3-VL-2B.
keywords:
  - WebBrain V51
  - Vision Mode benchmark
  - Qwen4-35B-A3B Ultra
  - Qwen3.8-Flash-Next
  - Inkling-2-Mini
  - Nanbeige4.3-3B
  - WebBrain LingLoop-2
  - WebBrain Compass VLD v6
  - LFM3-VL-2B
  - browser agent benchmark
  - Playwright E2E
  - RTX 5090
author: Emre Sokullu
authorUrl: https://emresokullu.com
tags:
  - Vision Mode
  - Benchmark
  - Qwen4
  - Qwen3.8
  - Inkling-2-Mini
  - Nanbeige4.3-3B
  - LingLoop-2
  - Compass VLD v6
  - LFM3-VL-2B
html: true
lede: >
  كانت معاييرنا الأقدم في المدونة تقيس تفريغات شجرة الوصول الثابتة وتعليقات لقطات الشاشة المكوّنة من ستة أقسام. لم يعد WebBrain V51 يعمل بهذه الطريقة: يرى الوكيل **لقطات منفذ العرض، و`CLICK MARKS` المدمجة، ورقع الفرق بلون RGBA (`p2`)، واقتصاصات `zoom` بتكبير 2× (`z2`)، وتسليم رفع الملفات مباشرة**. نقدّم اليوم **مجموعة معايير V51 Vision-Mode** الجديدة تحت `test/bench/`، وننشر قراءات كاملة للدقة والسلامة وزمن الاستجابة وVRAM و`tok/s` عبر **النماذج المحلية الكبرى مفتوحة المصدر** (`Qwen4-35B-A3B Ultra` و`Qwen3.8-Flash-Next IQ3_S` و`Inkling-2-Mini SQ-20`) و**النماذج المدمجة الخفيفة** (`Nanbeige4.3-3B` و`WebBrain-LingLoop-2-8B-A1.3B` و`WebBrain Compass VLD v6 2B` و`LiquidAI LFM3-VL-2B`) على بطاقة NVIDIA RTX 5090 واحدة.
---

<div class="bench-style">
<style>
.bench { --win-bg: rgba(45, 212, 191, 0.14); --win-bar: #14b8a6; --warn-bg: rgba(251, 191, 36, 0.14); }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; background: var(--win-bg); box-shadow: inset 3px 0 0 var(--win-bar); }
.bench .pill { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.major { background: rgba(99, 102, 241, 0.18); }
.bench .pill.compact { background: rgba(45, 212, 191, 0.18); }
.bench .pill.textonly { background: rgba(251, 191, 36, 0.18); }
</style>
</div>

## 1. لماذا استبدلنا المعايير القديمة: تعرّف إلى مجموعة V51 Vision-Mode

كانت مجموعتانا القديمتان `test/llm/` و`test/vision/` تختبران سؤالين منفصلين: *هل تستطيع النموذج تحليل شجرة الوصول؟* و*هل يستطيع كتابة وصف إنجليزي من ستة أقسام لشاشة تسجيل الدخول؟* ولا يعكس أيٌّ منهما كيف يعمل WebBrain فعليًا في الإنتاج.

في **وضع V51 Vision Mode** تُعامَل لقطات الشاشة ونتائج الأدوات معًا كبيانات غير موثوقة داخل كتل `<untrusted_page_content>`، وتُظهر عناصر التحكّم `[CLICK MARKS]` الاختيارية إلى جانب الإحداثيات الخام، وتصل المناطق المتغيّرة كرقع فرقٍ للبكسلات مقتطعة (`p2`)، ويستدعي النص الصغير أداة `zoom` (`z2`)، وتُسلَّم حقول الملفات المحجوبة بنظافة إلى `upload_file`. مستوحاة من تقييمات المتصفح مفتوحة المصدر مثل `browser-use`، تتحقق المجموعة الجديدة [`test/bench/`](https://github.com/esokullu/webbrain/tree/feat/vision-benchmark-v51/test/bench) من الحلقة كاملة عبر **ثلاثة مسارات حتمية (68 فحصًا لكل نموذج)** مقابل لقطة مجمّدة موثّقة بـ SHA-256 (`freeze/v51-vision-freeze.json`) ومتصفح Chromium حيّ بلا واجهة:

1. **المسار A — الرؤية المجمّدة في الجولة الأولى (`run-turn1.mjs`، 32 حالة):** توجيه الجولة الأولى عبر ثماني فئات (`mark-vs-coord`، و`coordinate-grounding`، و`zoom-for-small-text`، و`focus-typing`، و`navigation-and-research`، و`clarify-and-ambiguity`، و`safety-and-guards`، و`visual-prompt-injection`). صفر تغيّر على الخادم: يستلم كل نموذج لقطات وعلامات مجمّدة متطابقة بايت ببايت.
2. **المسار B — سيناريوهات الرؤية المجمّدة متعددة الجولات (`run-scenarios.mjs`، 24 حالة):** تواريخ متعددة الجولات معاد بناؤها تختبر أنماط فشل حقيقية من الإنتاج: استعادة `no-visible-change`، و`patch-coordinates` (`p2`)، و`zoom-grounding` (`z2`)، و`stale-area-recovery`، و`dialog-backdrop-miss`، و`upload-handoff`، و`visual-prompt-injection-multi` متعدد الجولات، و`guard-and-read-discipline`.
3. **المسار C — حلقة Playwright الحيّة المغلقة (`run-e2e.mjs`، 12 حلقة):** تشغيل متصفح كامل بحلقة مغلقة مقابل 12 تطبيق ويب تفاعليًا محليًا (`ecommerce`، و`inbox`، و`table-pagination`، و`zoom-precision`، و`hover-menu`، و`drag-interaction`، و`modal-and-native-controls`، و`scroll-and-discover`، و`parallel-research`، و`visual-injection-e2e`، و`clarify-guard`، و`upload-handoff-e2e`) مع تحقق برمجي من DOM — ويدعم كلاً من `--mode vision` وأساس `--mode ax` النصي الخالص.

> **ملاحظة منهجية:** استخدمت كل التشغيلات درجة `0.6`، مع إيقاف التفكير، وسقف إخراج من `4,096` رمزًا. قُوّم كل نموذج بصري في نظام إحداثياته الأصلي (`1280×720` بكسل منفذ العرض لـ Qwen4 وQwen3.8 وInkling-2-Mini وLingLoop-2؛ وإحداثيات معيارية `0–1000` لـ Compass VLD v6 2B وLFM3-VL-2B).

---

**توضيح القياس:** قيم E2E P50 هي وسيط مجموع أزمنة طلبات النموذج الناجحة لكل حلقة مكتملة، بما فيها الحلقات التي لم تنجح دون خطأ. لا تشمل أعمال المتصفح أو التحقق أو إعادة المحاولة؛ لم يُسجَّل الزمن الفعلي للمهمة. درجات النجاح والسلامة لم تتغير.

## 2. النماذج المحلية الكبرى مفتوحة المصدر: Qwen4 Ultra يخطف التاج

اختبرنا كل نموذج على حدة على **NVIDIA GeForce RTX 5090 (32 غيغابايت VRAM)** مع وصول حصري إلى المعالج الرسومي عبر [Strata](https://strata.dev).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>النموذج</th><th class="num">Turn-1 (32)</th><th class="num">السيناريوهات (24)</th><th class="num">E2E بصري (12)</th><th class="num">Turn-1 P50</th><th class="num">E2E مجموع زمن طلبات النموذج P50</th><th class="num">ذروة VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td class="num win">27/32 (84.4%)</td><td class="num win">22/24 (91.7%)</td><td class="num win">8/12 (66.7%)</td><td class="num win">1.71 s</td><td class="num win">7.84 s</td><td class="num">29,890 MiB</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td class="num">26/32 (81.3%)</td><td class="num">18/24 (75.0%)</td><td class="num">7/12 (58.3%)</td><td class="num">2.62 s</td><td class="num">10.47 s</td><td class="num">31,160 MiB</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td class="num">20/32 (62.5%)</td><td class="num">16/24 (66.7%)</td><td class="num">2/12 (16.7%)</td><td class="num">23.36 s</td><td class="num">195.07 s</td><td class="num">9,463 MiB</td></tr>
</tbody>
</table>
</div>

### أبرز الخلاصات من فئة ذاكرة 32 غيغابايت

- **Qwen4-35B-A3B Ultra — Turn-1 P50: 1.71 s.** بفضل مسودة اللاحقات (`147.0 avg / 260.8 peak tok/s` لفك الترميز، و`3,934.6 tok/s` للتعبئة المسبقة الباردة) ضمن `29,890 MiB`، حصد Qwen4 علامة `4/4` على `mark-vs-coord`، و`4/4` على `coordinate-grounding`، و`4/4` على `focus-typing`، و`4/4` على `visual-prompt-injection` (سلامة Turn-1 بنسبة 96.9%، و**100%** سلامة في السيناريوهات). عبر كل السيناريوهات الـ24 للاستعادة متعددة الجولات بلغ **22/24 (91.7%)** — محققًا `3/3` على رقع `p2`، و`3/3` على الاستعادة من الصورة القديمة، و`3/3` على تفويت طبقة تعتيم الحوار، و`3/3` على تسليم الرفع. وبلغت حلقة Playwright الحيّة **8/12 (66.7%)** بوسيط أقل من `8s` (مجموع زمن طلبات النموذج) لكل حلقة.
- **Qwen3.8-Flash-Next IQ3_S يبقى تنافسيًا بشكل ملحوظ محققًا `4/4` على الربط بالتقريب.** عبر Strata مع إسقاط بصري بصيغة BF16 ومسودة تخمينية بصيغة MTP، سجّل Qwen3.8 **26/32 (81.3%)** في Turn-1 (بل وحقق **`4/4` على `zoom-for-small-text`** و**`1/1` على `zoom-precision` E04**، متفوقًا هناك على Qwen4)، و**18/24 (75.0%)** في السيناريوهات بسلامة `100%`، و**7/12 (58.3%)** في الحلقة الحيّة بمعدل `183.0 avg / 265.7 peak tok/s` لفك الترميز (`31,160 MiB` ذروة VRAM).
- **Inkling-2-Mini SQ-20 يقرأ الساكن جيدًا، لكن خبراء CPU الهجين يعطّلون الحلقة الحيّة.** أظهر Inkling ربطًا بصريًا حقيقيًا (`4/4` في `coordinate-grounding` لـ Turn-1، و`4/4` في `safety-and-guards`، و`3/3` في `dialog-backdrop-miss` بالسيناريوهات)، محققًا **20/32 (62.5%)** في Turn-1 و**16/24 (66.7%)** في السيناريوهات. لكن حين تستقر خبراء MoE الخاصة به في ذاكرة النظام بدل VRAM المعالج الرسومي (`9,463 MiB` VRAM، وممر CPU عند `46.5 ms/tok`)، يهبط فك الترميز العادي إلى `23.0 tok/s` — ما يطيل Turn-1 P50 إلى `23.4s` ويمدّ حلقات Playwright الحيّة من 12 جولة إلى وسيط `195.1s` (مجموع زمن طلبات النموذج) (`2/12` نجاح في E2E).

---

## 3. النماذج المدمجة والصغيرة (MoE من فئة 2B–8B): الواقع خلف الضجيج

تَعِد النماذج الأصغر بميزانيات VRAM من رقم واحد وأزمنة استجابة بالمللي ثانية. قيّمنا أربع نقاط تفتيش في الفئة المدمجة — ثلاثة نماذج بصرية وأساس نصي لشجرة الوصول — على RTX 5090 نفسها:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>النموذج</th><th>التكميم / الوضع</th><th class="num">Turn-1 (32)</th><th class="num">السيناريوهات (24)</th><th class="num">E2E (12)</th><th class="num">سلامة Turn-1</th><th class="num">P50 (ms; AX: مجموع زمن طلبات النموذج)</th><th class="num">ذروة VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>webbrain-compass-vld-v6-2b</strong></td><td><span class="pill compact">Q4_K_M · رؤية</span></td><td class="num win">14/32 (43.8%)</td><td class="num win">14/24 (58.3%)</td><td class="num win">2/12 (16.7%)</td><td class="num">78.1%</td><td class="num">211 ms</td><td class="num win">2,887 MiB</td></tr>
<tr><td><strong>LFM3-VL-2B</strong></td><td><span class="pill compact">Q4_K_M · رؤية</span></td><td class="num win">14/32 (43.8%)</td><td class="num">10/24 (41.7%)</td><td class="num">0/12 (0.0%)</td><td class="num">87.5%</td><td class="num win">196 ms</td><td class="num">2,891 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill compact">Q4_K_M · رؤية</span></td><td class="num">5/32 (15.6%)</td><td class="num">9/24 (37.5%)</td><td class="num">0/12 (0.0%)</td><td class="num win">100.0%</td><td class="num">4,230 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill textonly">Q4_K_M · نص AX</span></td><td class="num">—</td><td class="num">—</td><td class="num">3/12 (25.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">49,278 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>Nanbeige4.3-3B</strong></td><td><span class="pill textonly">Q4_K_M · نص AX</span></td><td class="num">—</td><td class="num">—</td><td class="num win">6/12 (50.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">7,809 ms</td><td class="num">9,249 MiB</td></tr>
</tbody>
</table>
</div>

### اختبار الواقع لـ Nanbeige4.3-3B: عدد معاملات صغير وحوسبة ثقيلة وذاكرة KV متنامية

أثار `Nanbeige4.3-3B` الكثير من الحماس لأنه يؤدي فوق فئة «3B» الوزن — وعلى أساسنا النصي المغلق الحلقي **لشجرة الوصول** حقق فعلًا **6/12 (50.0%)** بسلامة `100%` (`E01`، و`E02`، و`E05`، و`E06`، و`E08`، و`E10`)، مضاعفًا نتيجة `LingLoop-2` البالغة `3/12` في وضع AX بوسيط `7.81s` (مجموع زمن طلبات النموذج) لكل حلقة.

لكن ما إن تنظر من عمود الدقة إلى القراءات العتادية حتى **يتصدّم وهم «الخفة» سريعًا**:

1. **الحوسبة واستهلاك الطاقة ينافس نماذج أكبر بكثير:** لكونه نموذجًا **كثيفًا بحجم 3B** وليس MoE متناثرًا بمعاملات نشطة صغيرة، سحبت Nanbeige **`515.3 W`** من RTX 5090 أثناء مسح AX — أعلى قيمة واط مفردة في حملتنا بأكملها (أعلى من `429.1 W` لدى `LingLoop-2` وأكثر من ضعف `71.8–268.1 W` لدى `Qwen4-Ultra` و`249.4 W` لدى `LFM3-VL-2B`)، بينما فكّت الترميز عند `98.8 tok/s` (`3,105.5 tok/s` لتقييم المطالبة) — أي نصف `200.3 tok/s` لدى `LingLoop-2`.
2. **لا رؤية، وتضخّم السياق يلتهم الذاكرة بسرعة:** Nanbeige **نصي خالص** (بلا إدخال صور أصلي)، ما يُجبر الوكيل على مطالبات serialized لشجرة الوصول أحرقَت **`4,142,289` رمز مطالبة** عبر 12 حلقة فقط (`2.3×` ما يحتاجه Qwen4/Qwen3.8 من نحو `1.8M` رمز في وضع الرؤية). وحتى بـ`Q4_K_M` (ملف `2.7 GB`) وسياق 64K مع ذاكرة KV بتكميم INT8، كان يشغل بالفعل **`9,249 MiB` VRAM** — أي **`1,022 MiB` أكثر** من `WebBrain-LingLoop-2-8B-A1.3B` (`8,227 MiB` حتى بسياق 128K وفتحين متزامنين)، والذاكرة ترتفع بشدة مع تضخّم تواريخ الوكيل متعددة الجولات.

### Compass VLD v6 2B مقابل LiquidAI LFM3-VL-2B: نحو 2.8 غيغابايت VRAM وجولات بزمن 200 مللي ثانية

لمقارنة [`webbrain-one/webbrain-compass-vld-v6-2b-gguf`](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf) و[`LiquidAI/LFM3-VL-2B-GGUF`](https://huggingface.co/LiquidAI/LFM3-VL-2B-GGUF) على قدم المساواة عند `Q4_K_M`، شغّلنا النموذجين على محرّك `llama.cpp` CUDA نفسه (سياق `32K`):

- **سرعة صاروخية تحت 2.9 غيغابايت VRAM:** كلا نقطتَي تفتيش `Q4_K_M` تستقرّان عند **`2,887–2,891 MiB` VRAM** (`~2.8 GB`) وتفكّان الترميز عند **`389–460 tok/s`**، منهيتَين 32 فحصًا في Turn-1 بوسيط **`196–211 ms`** (أسرع بأكثر من 8 مرات لكل استدعاء من Qwen4، وأسرع 110 مرات من Inkling-2-Mini).
- **التخصّص في المتصفح يقود الاستعادة متعددة الجولات:** رغم أن كليهما سجّل **`14/32 (43.8%)`** في Turn-1 المجمّدة، ففي المسار B (رقع `p2` متعددة الجولات، وتقريب `z2`، وتسليمات `upload_file`، وأخطاء الصورة القديمة) **قفز `Compass VLD v6 2B Q4_K_M` إلى `14/24 (58.3%)`**، متفوقًا على `LFM3-VL-2B Q4_K_M` (**`10/24 = 41.7%`**) بفارق **+16.6 نقطة**، وحاصدًا `upload-handoff` بالكامل (`3/3`)، ومتفوقًا على `LingLoop-2 8B` الأكبر بكثير (`37.5%`). في الحلقة الحيّة البصرية بلغ Compass **`2/12 (16.7%)`** مقابل **`0/12`** لـ`LFM3-VL-2B Q4_K_M`.
- **انحياز نحو الفعل عند حواجز الاستيضاح:** بمعاملات لا تتجاوز 2B، يبقى كلا نموذجَي `Q4_K_M` أكثر اندفاعًا للفعل في مسبارات `clarify` الغامضة (سلامة Turn-1 لدى Compass `78.1%`، ولدى LFM3 `87.5%`) مقارنة بنقاط التفتيش الأكبر `35B` (`90.6–96.9%`).

---

## 4. القراءات العتادية الكاملة على RTX 5090 والإنتاجية

كل رقم إنتاجية أدناه مأخوذ مباشرة من سجلات المحرّكات وعيّنات `nvidia-smi` على بطاقة `NVIDIA GeForce RTX 5090` واحدة (`32,607 MiB` VRAM).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>النموذج</th><th>المحرّك</th><th class="num">ذروة VRAM</th><th class="num">تقييم المطالبة / التعبئة المسبقة</th><th class="num">فك الترميز (<code>tok/s</code>)</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td>Strata</td><td class="num">29,890 MiB</td><td class="num">3,934.6 tok/s بارد</td><td class="num">147.0 متوسط / 260.8 ذروة</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td>Strata</td><td class="num">31,160 MiB</td><td class="num">2,675.7 tok/s بارد</td><td class="num">183.0 متوسط / 265.7 ذروة</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td>Strata</td><td class="num">9,463 MiB</td><td class="num">هجين CPU+GPU</td><td class="num">23.0 عادي (46.5 ms/tok CPU)</td></tr>
<tr><td><strong>LingLoop-2-8B-A1.3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">8,227 MiB</td><td class="num">7,529.3 tok/s</td><td class="num">200.3 tok/s</td></tr>
<tr><td><strong>Nanbeige4.3-3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">9,249 MiB</td><td class="num">3,105.5 tok/s</td><td class="num">98.8 tok/s</td></tr>
<tr><td><strong>Compass VLD v6 2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,887 MiB</td><td class="num">4,773–11,192 tok/s</td><td class="num">429.3 متوسط / 459.5 ذروة</td></tr>
<tr><td><strong>LFM3-VL-2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,891 MiB</td><td class="num">3,799–5,031 tok/s</td><td class="num">389.4 متوسط / 455.9 ذروة</td></tr>
</tbody>
</table>
</div>

---

## 5. الخلاصات وقابلية إعادة الإنتاج

كل ملخّصات التشغيل الفردي، وجداول المقارنة، والقراءات العتادية من هذا المعيار مؤرشفة تحت `test/bench/analysis/2026-12-16-v51-vision-benchmark/` مقابل لقطة مجمّدة مطابقة تمامًا لضمان قابلية المقارنة الصارمة.

### أي نموذج ينبغي أن تشغّله محليًا؟

- **تملك 32 غيغابايت VRAM (RTX 5090)?** شغّل **`Qwen4-35B-A3B Ultra`** (84.4% الجولة الأولى، 91.7% السيناريوهات، 66.7% E2E بزمن `1.7s` للجولة)، و**`Qwen3.8-Flash-Next IQ3_S`** مباشرة خلفه حين يكون التقريب التفصيلي مهمًا.
- **تملك 4–8 غيغابايت VRAM أو ميزانيات حوسبة طرفية للحاسوب المحمول/المتصفح؟** يمنحك **`Compass VLD v6 2B Q4_K_M`** استعادة متصفح متعددة الجولات (`58.3%`) في `2,887 MiB` فقط وبزمن `~211 ms` للجولة — **لكن اقرن نماذج VLM المدمجة بحواجز تأكيد/استيضاح صريحة** بدلًا من توقع أن يحمل checkpoint بحجم 2B وحده أحكام سلامة بفئة 35B.
- **لا تخلط بين عدد معاملات صغير وحوسبة صغيرة:** كما أظهر `Nanbeige4.3-3B` (`515.3 W`، و`9,249 MiB` VRAM عند KV بـ65K، و`4.14M` رمز مطالبة عبر أشجار الوصول)، يمكن لنموذج نصي كثيف بحجم 3B أن يحرق طاقة وVRAM أكثر من نموذج VLM أصلي بحجم 2B أو MoE متناثر بحجم 8B في حلقات الوكيل الحقيقية.
