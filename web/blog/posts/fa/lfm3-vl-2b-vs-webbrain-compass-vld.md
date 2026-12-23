---
title: >
  Liquid LFM3-VL-2B در برابر WebBrain Compass VLD: یک بنچمارک روز انتشار
slug: lfm3-vl-2b-vs-webbrain-compass-vld
sortOrder: -420
date: 2026-10-28
readTime: 8 min read
description: >
  LFM3-VL-2B جدیدِ Liquid را در شب انتشارش در برابر WebBrain Compass VLD Tiny v5، فاین‌تیون ما از MiniCPM-V-4.7-1B، با 4,857 تسک BenchKit برای هر مدل اجرا کردیم. LFM3 در ششSuite از نه مجموعه‌آزمون برنده می‌شود.
excerpt: >
  LFM3-VL-2B در ششSuite از نه مجموعه‌آزمون عمومی بینایی و متن Compass VLD Tiny v5 را می‌شکند، در سه مورد مساوی می‌شود و در هیچ‌کدام نمی‌بازد. Compass همچنان تنها یکی از این دو است که همزمان یک مدل تصمیم هم هست. قدم بعدی: یک VLD مبتنی بر LFM3.
titleTag: >
  LFM3-VL-2B در برابر WebBrain Compass VLD Tiny v5 - وبلاگ WebBrain
ogTitle: >
  Liquid LFM3-VL-2B در برابر WebBrain Compass VLD: یک بنچمارک روز انتشار
ogDescription: >
  همان تسک‌ها، همان بیلد llama.cpp، همان GPU اجاره‌ای. LFM3-VL-2B در ششSuite از نه مجموعه‌آزمون BenchKit در برابر Compass مبتنی بر MiniCPM-V ما برنده می‌شود. Compass یک مزیت را حفظ می‌کند: همزمان یک مدل تصمیم هم هست.
twitterTitle: >
  LFM3-VL-2B در برابر WebBrain Compass VLD Tiny v5
twitterDescription: >
  4,857 تسک BenchKit برای هر مدل در روز انتشار. LFM3 در بینایی و متن برنده می‌شود؛ Compass همچنان تصمیم‌ها را در همان مدل جای می‌دهد. قدم بعدی ما ساختن یک VLD مبتنی بر LFM3 است.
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
  **Liquid در 27 اکتبر LFM3 را منتشر کرد و همان شب LFM3-VL-2B را در برابر WebBrain Compass VLD Tiny v5، مدل کوچک روی‌دستگاهِ داخل WebBrain، اجرا کردیم.** همان تسک‌ها، همان موتور، همان GPU: 4,857 تسک BenchKit برای هر مدل روی یک RTX A4000 اجاره‌ای. راستش را بخواهید، Compass می‌بازد: LFM3-VL-2B در ششSuite از نه مجموعه‌آزمون برنده می‌شود و Compass در هیچ‌کدام. Compass همچنان تنها یکی از این دو است که همزمان یک مدل تصمیم هم هست، و همین شکل می‌دهد که قدم بعدی چه می‌سازیم.
---

## Compass واقعاً چیست

WebBrain Compass VLD Tiny v5 مدلی نیست که از صفر آموزش داده باشیم. این فاین‌تیون ما از [MiniCPM-V-4.7-1B محصول OpenBMB](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B) است که در دو دور روی یک RTX 5090 آموزش دیده، مجموعاً حدود 20 ساعت:

- **دور 1:** یک پاس روی 344,139 نمونه: داده‌های اسکرین‌شات خودِ WebBrain، grounding رابط کاربری MolmoPoint، مسیرهای WebChain و انتشار متنی Compass. LoRA (rank 64) روی هر لایه خطیِ مدل زبانی، merger بینایی-به-زبان کامل آموزش دید، برج بینایی فریز ماند.
- **دور 2:** 51,811 نمونه بیشتر، با افزودن داده‌های تصمیم وضعیت صفحهٔ d1، سهم بزرگ‌تر متن و یک replay از داده‌های بصری.

نتیجه یک checkpoint برای سه کار است: بینایی-زبانی (خواندن اسکرین‌شات‌ها، اشاره به المان‌ها)، متن و فراخوانی ابزار، و تصمیم‌ها (آیا تسک تمام شده، کدام گزینه با صفحه مطابقت دارد). همان VLD در نام است. [model card](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5) دستور کامل را دارد.

## اول اندازه‌ها

این دو مدل هم‌اندازه نیستند و پارامترهایشان را در جاهای مختلفی خرج می‌کنند. این شمارش‌ها مستقیماً از وزن‌های هر checkpoint می‌آیند:

| | Compass VLD Tiny v5 (MiniCPM-V-4.7-1B) | LFM3-VL-2B |
| --- | ---: | ---: |
| پارامترهای کل | 1.55B | 1.92B |
| مدل زبانی، لایه‌ها | 498M | 1,467M |
| مدل زبانی، embeddingها و سر خروجی | 508M | 262M |
| encoder بینایی | 522M | 164M |
| projector بینایی به زبان | 26M | 25M |
| طراحی مدل زبانی | به سبک Qwen3.5-0.8B: 18 لایه Gated DeltaNet + 6 لایه توجه | LFM3: 13 کانولوشن کوتاه گیت‌دار، 5 لایه توجه پنجره‌لغزان و 6 لایه توجه سراسری |

LFM3-VL-2B در مجموع حدود یک‌چهارم بزرگ‌تر است. تقریباً سه برابر پارامتر بیشتر در لایه‌های مدل زبانی‌اش جای می‌دهد، در حالی که MiniCPM حدود سه برابر بیشتر در encoder بینایی‌اش پارامتر دارد. این را در ادامه به خاطر داشته باشید: مجموعه‌آزمون‌های متن‌محور به مدل زبانی بزرگ‌تر می‌چربند و مدل کوچک‌تر سریع‌تر decode می‌کند.

## چگونه اجرا کردیم

- **Harness:** [BenchKit](https://github.com/DogukanUrker/BenchKit) v0.2.1، بدون رابط (headless)، temperature برابر 0، 300 ثانیه برای هر تسک. نه مجموعه‌آزمون: چهار بینایی (MMVP، V* Bench، OCRBench، ChartQA) و پنج متنی (مجموعه sanity خود BenchKit، IFEval، GSM8K، MMLU-Pro، BANKING77). ChartQA، GSM8K، MMLU-Pro و BANKING77 روی برش‌های ثابت اجرا شدند و BenchKit برش‌های بینایی را بین دسته‌ها پخش می‌کند.
- **موتور:** در روز انتشار هیچ نسخه vLLM یا SGLang نمی‌توانست به LFM3-VL سرو بدهد، و پشتیبانی llama.cpp یک pull request باز بود، [#31252](https://github.com/ggml-org/llama.cpp/pull/31252). آن branch را روی pod ساختیم؛ همان روز بعدتر در llama.cpp ادغام شد. هر دو مدل روی همان بیلد واحد اجرا شدند، وزن‌های BF16 با encoderهای بینایی F16، 16 درخواست همزمان. Compass را از وزن‌های ادغام‌شده‌اش با مبدل خود llama.cpp به GGUF تبدیل کردیم.
- **تنظیمات:** thinking برای هر دو خاموش. Compass حالت تفکر ندارد و LFM3 به‌طور پیش‌فرض آن را روشن می‌کند، پس خاموشش کردیم تا همتا را با همتا مقایسه کنیم. LFM3 جریمه تکرار پیشنهادی Liquid یعنی 1.1 را نگه داشت؛ Compass هیچ جریمه‌ای ندارد.
- **سخت‌افزار:** یک RTX A4000 با 16 GB روی ابر اجتماعی RunPod. کل نشست 121 دقیقه طول کشید، شامل دو بار ساخت llama.cpp، تبدیل، اجرای d1-2B که پایین‌تر می‌آید و کمی زمان بیکاری در پایان.
- **یک بررسی روی پورت:** امتیازهای LFM3 با thinking خاموش در حدود یک واحد با model card خود Liquid هم‌خوان است: V* برابر 79.6 در برابر 80.6، OCRBench برابر 81.5 در برابر 82.2، ChartQA برابر 82.0 در برابر 81.4. پشتیبانی پیش‌ازانتشار llama.cpp درست کار می‌کند.

هر دو مدل به تسک‌های یکسان پاسخ دادند، پس آن‌ها را تسک‌به‌تسک مقایسه می‌کنیم. جدول اختلاف جفتی را با بازه 95 درصدی‌اش نشان می‌دهد، و یک مجموعه‌آزمون فقط وقتی برد شمرده می‌شود که آن بازه یک‌سفرِ صفر بماند.

## نتایج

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
<th>مجموعه‌آزمون</th><th class="num">تسک‌ها</th><th class="num">LFM3-VL-2B</th><th class="num">Compass v5</th><th>اختلاف (بازه 95٪)</th><th>حکم</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num">300</td><td class="num">75.3</td><td class="num">73.7</td><td>+1.7 (−3.8 to +7.2)</td><td><span class="pill tie">خیلی نزدیک</span></td></tr>
<tr><td>V* Bench</td><td class="num">191</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td>+14.1 (+6.0 to +22.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>OCRBench</td><td class="num">1,000</td><td class="num win w-lfm3">81.5</td><td class="num">72.6</td><td>+8.9 (+6.1 to +11.7)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>ChartQA</td><td class="num">1,000</td><td class="num win w-lfm3">82.0</td><td class="num">65.6</td><td>+16.4 (+13.5 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>Sanity</td><td class="num">25</td><td class="num">64.0</td><td class="num">48.0</td><td>+16.0 (−8.5 to +40.5)</td><td><span class="pill tie">خیلی نزدیک</span></td></tr>
<tr><td>IFEval</td><td class="num">541</td><td class="num win w-lfm3">69.5</td><td class="num">54.9</td><td>+14.6 (+9.9 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>GSM8K</td><td class="num">500</td><td class="num">68.2</td><td class="num">70.6</td><td>−2.4 (−7.4 to +2.6)</td><td><span class="pill tie">خیلی نزدیک</span></td></tr>
<tr><td>MMLU-Pro</td><td class="num">300</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td>+23.7 (+17.1 to +30.2)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>BANKING77</td><td class="num">1,000</td><td class="num win w-lfm3">38.0</td><td class="num">31.6</td><td>+6.4 (+3.3 to +9.5)</td><td><span class="pill lfm3">LFM3</span></td></tr>
</tbody>
</table>
</div>

**LFM3-VL-2B در ششSuite از نه مجموعه‌آزمون برنده می‌شود، سه مورد خیلی نزدیک است که حکم قطعی نشود، و Compass در هیچ‌کدام برنده نمی‌شود.** [پیوست](#appendix-charts) این عدد را به شکل نمودار دارد.

**فاصله بینایی واقعی است.** LFM3 در V* Bench که درباره جزئیات ریز در تصاویر با وضوح بالا سؤال می‌پرسد 14 امتیاز جلو است؛ در ChartQA 16؛ در OCRBench 9. MMVP، جفت‌تصویرهایی که در یک جزئیات فرق دارند، مساوی است. داخل OCRBench، Compass در سؤالات سند (65.5 در برابر 80.0)، استخراج اطلاعات کلیدی (64.5 در برابر 79.0) و ریاضی دست‌نویس (46.0 در برابر 70.0) بیشترین عقب‌ماندگی را دارد. در متن هنری (92.0 در برابر 84.0) جلوتر است. در ChartQA فاصله در سؤالات ماشین‌ساخت بیشترین است (74.4 در برابر 94.2) و در سؤالات انسانی‌نوشته هنوز 13 امتیاز است (56.8 در برابر 69.8).

**فاصله متنی از اندازه مدل‌های زبانی پیروی می‌کند.** LFM3 در IFEval 14.6 امتیاز، در MMLU-Pro 23.7 و در BANKING77 6.4 امتیاز جلو است. GSM8K استثناست: تساوی آماری، با Compass کمی جلوتر در 70.6 در برابر 68.2.

**دو اثر harness به ضرر هر دو تمام شد.** BenchKit هر دو را پاسخ غلط می‌شمارد. LFM3 حتی با thinking خاموش توضیح‌های طولانی می‌نویسد، حدود 1,080 توکن برای هر سؤال MMLU-Pro، و 52 پاسخ از 300 پاسخش از محدودیت 300 ثانیه‌ای گذشت. Compass، بدون جریمه تکرار، در حلقه‌های تکرار افتاد که BenchKit متوقفشان کرد: 60 بار در IFEval و 24 بار در GSM8K. Compass همچنین خیلی کوتاه پاسخ می‌دهد، به‌طور میانگین 63 توکن برای هر سؤال MMLU-Pro، که بخشی از دلیل امتیاز پایینش آنجا و بخشی از دلیل سرعتش است.

**به ازای هر توکن، Compass مدل سریع‌تر است.** روی A4000، با یک درخواست همزمان، 157 توکن در ثانیه decode می‌کند در برابر 91 برای LFM3. این از مدل زبانی کوچک‌تر می‌آید، و روی دستگاه کاربر اهمیت دارد: Compass یک درخواست تصمیم وضعیت صفحه را در مرورگر روی RTX 5090 در حدود 0.94 ثانیه پاسخ می‌دهد.

حالت تفکر LFM3 را خاموش گذاشتیم. Liquid با روشن بودن آن امتیازهای بالاتری گزارش می‌کند (ChartQA برابر 92.7، V* برابر 86.4)، به بهای توکن‌های تولیدشده بسیار بیشتر.

## این‌ها بنچمارک‌های عمومی‌اند، نه تسک‌های WebBrain

مجموعه‌آزمون‌های BenchKit مهارت عمومی بینایی و متن را می‌سنجند. کارهای خود WebBrain باریک‌ترند: تشخیص اینکه آیا صفحه یک تسک تمام‌شده را نشان می‌دهد، اشاره به المان درست، انتخاب ابزار مرورگر درست. Compass دقیقاً برای همان‌ها تنظیم شده و در ارزیابی‌های خودمان در آزمون وضعیت صفحه d1 امتیاز 120 از 126 را با صفر تکمیل نادرست می‌گیرد، و 65.5% از امتیازهایش را در مجموعه grounding بصری ما در فاصله 0.05 از هدف جای می‌دهد. LFM3-VL-2B را هنوز روی آن آزمون‌ها اجرا نکرده‌ایم، پس این نوشته تعیین نمی‌کند کدام مدل داخل WebBrain بهتر است.

## Compass هم یک مدل تصمیم است

تفاوت بزرگ‌تر در کاری است که هر checkpoint انجام می‌دهد. Compass یک VLD است: همان مدلی که اسکرین‌شات‌ها را می‌خواند و ابزارها را صدا می‌زند، به سؤالات تصمیم WebBrain هم پاسخ می‌دهد. هر گزینه را با یک پاس راستی‌آزمایی بله/نه به‌علاوه یک probe کوچک روی آن امتیازدهی می‌کند، همه داخل مرورگر.

Liquid این کارها را جدا می‌کند. LFM3-VL-2B مدل چت بینایی-زبانی است و تصمیم‌ها از یک checkpoint جدا می‌آید، [d1-2B](https://huggingface.co/LiquidAI/d1-2B)، که روی همان backbone LFM3-VL-2B ساخته شده. احتمال‌های کالیبره‌شده برای هر گزینه را در یک پاس برمی‌گرداند، بدون تولید متن. امروز هیچ مدل واحد Liquid وجود ندارد که هر دو کار را بکند.

d1-2B را هم اجرا کردیم، از طریق endpoint تصمیم llama.cpp (`/v1/systemone`، پشتیبانی هنوز در pull request [#31275](https://github.com/ggml-org/llama.cpp/pull/31275) است)، روی چهار مجموعه‌آزمونی که BenchKit می‌تواند در حالت تصمیم امتیاز بدهد. همان تسک‌های بالا:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>مجموعه‌آزمون</th><th class="num">d1-2B (تصمیم)</th><th class="num">LFM3-VL-2B (چت)</th><th class="num">Compass v5 (چت)</th><th class="num">خطای کالیبراسیون</th><th class="num">میانه تأخیر</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num win w-d1">80.7</td><td class="num">75.3</td><td class="num">73.7</td><td class="num">0.045</td><td class="num">119 ms</td></tr>
<tr><td>V* Bench</td><td class="num win w-d1">82.7</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td class="num">0.073</td><td class="num">1,930 ms</td></tr>
<tr><td>MMLU-Pro</td><td class="num">32.0</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td class="num">0.048</td><td class="num">130 ms</td></tr>
<tr><td>BANKING77</td><td class="num win w-d1">86.6</td><td class="num">38.0</td><td class="num">31.6</td><td class="num">0.058</td><td class="num">186 ms</td></tr>
</tbody>
</table>
</div>

بهترین امتیاز هر ردیف برجسته شده است. در V* Bench، d1-2B و LFM3-VL-2B داخل بازه 95 درصدی یکدیگرند، پس هر دو علامت خورده‌اند.

انتخاب از بین گزینه‌های فهرست‌شده کاری است که d1 برایش ساخته شده، و این مشخص است. در BANKING77 مدل‌های چت باید دقیقاً یکی از 77 نام intent را بنویسند، در حالی که d1 فقط باید یکی را انتخاب کند. احتمال‌هایش خوب کالیبره‌اند، و یک تصمیم روی A4000 بین 120 تا 190 میلی‌ثانیه طول می‌کشد، حدود 1.9 ثانیه روی تصاویر بزرگ V*. در MMLU-Pro به LFM3 چت می‌بازد، جایی که نوشتن استدلال کمک می‌کند.

BenchKit نمی‌تواند Compass را در حالت تصمیم بگذارد، چون llama.cpp فقط معماری‌های تصمیم بومی را از طریق آن endpoint سرو می‌کند. اعداد تصمیم Compass از آزمون d1 خودمان در بالا می‌آید.

## چه برداشتی از آن داریم

LFM3-VL-2B در بینایی و متن عمومی پایه‌ای آشکارا قوی‌تر از MiniCPM-V-4.7-1B است، به بهای حدود یک‌چهارم پارامتر بیشتر و تقریباً 60% سرعت decode. مزیت Compass این است که تصمیم‌ها را از قبل در همان مدل جای می‌دهد، کاری که lineup Liquid انجام نمی‌دهد.

پس قدم بعدی ترکیب این دو ایده است: **یک VLD مبتنی بر LFM3**، یعنی LFM3-VL-2B فاین‌تیون‌شده با دستور Compass (داده‌های اسکرین‌شات ما، انتشار متنی Compass و داده‌های تصمیم d1). سراغش می‌رویم، و اگر در آزمون‌های تصمیم، grounding و routing خودمان جواب بدهد و در مرورگر به اندازه کافی سریع اجرا شود، انتظار داریم پس از فاین‌تیون آن را به مدل روی‌دستگاه پیش‌فرض WebBrain تبدیل کنیم. Liquid از قبل یک بیلد ONNX از LFM3-VL-2B منتشر می‌کند که به مسیر WebGPU کمک می‌کند.

تا آن موقع، LFM3-VL-2B همین حالا به‌عنوان مدل محلی از طریق llama.cpp در WebBrain کار می‌کند.

## پیوست: نمودارها

<figure class="bench-fig" id="chart-difference">
<h3>A. اختلاف به ازای هر مجموعه‌آزمون</h3>
<figcaption>LFM3-VL-2B منهای Compass v5 به امتیاز، با بازه 95 درصدی اختلاف هر تسک. سمت راستِ صفر به نفع LFM3 است. یک مجموعه‌آزمون فقط وقتی برد است که بازه‌اش یک‌سفرِ صفر بماند.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="tie"></i>خیلی نزدیک برای حکم</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 392" role="img" aria-label="LFM3-VL-2B minus Compass v5 per suite, with 95% intervals" xmlns="http://www.w3.org/2000/svg"><title>LFM3-VL-2B منهای Compass v5 به ازای هر مجموعه‌آزمون، با بازه‌های 95 درصدی</title>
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
<text class="tick" x="207.8" y="380" text-anchor="end">← Compass بهتر</text>
<text class="tick" x="223.8" y="380">LFM3 بهتر →</text>
<text class="grp" x="0" y="36">بینایی</text>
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
<text class="grp" x="0" y="178">متن</text>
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
<h3>B. امتیاز به ازای هر مجموعه‌آزمون</h3>
<figcaption>دقت از 100 برای هر دو مدل، با بازه‌های 95 درصدی ویلسون. عددهای سمت راست همان دو امتیازند.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 328" role="img" aria-label="Score per suite for both models, with 95% Wilson intervals" xmlns="http://www.w3.org/2000/svg"><title>امتیاز به ازای هر مجموعه‌آزمون برای هر دو مدل، با بازه‌های 95 درصدی ویلسون</title>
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
<h3>C. داخل مجموعه‌آزمون‌های بینایی</h3>
<figcaption>دسته‌هایی که OCRBench، ChartQA و V* Bench گزارش می‌کنند، از 100. داخل هر مجموعه‌آزمون، ردیف‌هایی که Compass بیشترین عقب‌ماندگی را دارد اول می‌آیند.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 566" role="img" aria-label="Per-category scores inside OCRBench, ChartQA and V* Bench for both models" xmlns="http://www.w3.org/2000/svg"><title>امتیاز هر دسته داخل OCRBench، ChartQA و V* Bench برای هر دو مدل</title>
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
<text class="lab" x="0" y="44.5">ریاضی دست‌نویس</text>
<rect class="f-lfm3" x="206.0" y="30.0" width="327.6" height="9" rx="3"/>
<text class="val" x="538.6" y="38.0">70.0</text>
<rect class="f-compass" x="206.0" y="42.0" width="215.3" height="9" rx="3"/>
<text class="val" x="426.3" y="50.0">46.0</text>
<text class="lab" x="0" y="77.5">سؤالات سند</text>
<rect class="f-lfm3" x="206.0" y="63.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="71.0">80.0</text>
<rect class="f-compass" x="206.0" y="75.0" width="306.5" height="9" rx="3"/>
<text class="val" x="517.5" y="83.0">65.5</text>
<text class="lab" x="0" y="110.5">استخراج اطلاعات کلیدی</text>
<rect class="f-lfm3" x="206.0" y="96.0" width="369.7" height="9" rx="3"/>
<text class="val" x="580.7" y="104.0">79.0</text>
<rect class="f-compass" x="206.0" y="108.0" width="301.9" height="9" rx="3"/>
<text class="val" x="512.9" y="116.0">64.5</text>
<text class="lab" x="0" y="143.5">متن غیرمعنایی</text>
<rect class="f-lfm3" x="206.0" y="129.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="137.0">88.0</text>
<rect class="f-compass" x="206.0" y="141.0" width="365.0" height="9" rx="3"/>
<text class="val" x="576.0" y="149.0">78.0</text>
<text class="lab" x="0" y="176.5">دست‌خط</text>
<rect class="f-lfm3" x="206.0" y="162.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="170.0">80.0</text>
<rect class="f-compass" x="206.0" y="174.0" width="337.0" height="9" rx="3"/>
<text class="val" x="548.0" y="182.0">72.0</text>
<text class="lab" x="0" y="209.5">متن معمولی</text>
<rect class="f-lfm3" x="206.0" y="195.0" width="449.3" height="9" rx="3"/>
<text class="val" x="660.3" y="203.0">96.0</text>
<rect class="f-compass" x="206.0" y="207.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="215.0">90.0</text>
<text class="lab" x="0" y="242.5">متن نامنظم</text>
<rect class="f-lfm3" x="206.0" y="228.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="236.0">90.0</text>
<rect class="f-compass" x="206.0" y="240.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="248.0">90.0</text>
<text class="lab" x="0" y="275.5">سؤالات متن صحنه</text>
<rect class="f-lfm3" x="206.0" y="261.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="269.0">82.5</text>
<rect class="f-compass" x="206.0" y="273.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="281.0">82.5</text>
<text class="lab" x="0" y="308.5">رشته‌های رقم</text>
<rect class="f-lfm3" x="206.0" y="294.0" width="402.5" height="9" rx="3"/>
<text class="val" x="613.5" y="302.0">86.0</text>
<rect class="f-compass" x="206.0" y="306.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="314.0">88.0</text>
<text class="lab" x="0" y="341.5">متن هنری</text>
<rect class="f-lfm3" x="206.0" y="327.0" width="393.1" height="9" rx="3"/>
<text class="val" x="604.1" y="335.0">84.0</text>
<rect class="f-compass" x="206.0" y="339.0" width="430.6" height="9" rx="3"/>
<text class="val" x="641.6" y="347.0">92.0</text>
<text class="grp" x="0" y="374">ChartQA</text>
<text class="lab" x="0" y="398.5">سؤالات ماشین‌ساخت</text>
<rect class="f-lfm3" x="206.0" y="384.0" width="440.9" height="9" rx="3"/>
<text class="val" x="651.9" y="392.0">94.2</text>
<rect class="f-compass" x="206.0" y="396.0" width="348.2" height="9" rx="3"/>
<text class="val" x="559.2" y="404.0">74.4</text>
<text class="lab" x="0" y="431.5">سؤالات انسانی‌نوشته</text>
<rect class="f-lfm3" x="206.0" y="417.0" width="326.7" height="9" rx="3"/>
<text class="val" x="537.7" y="425.0">69.8</text>
<rect class="f-compass" x="206.0" y="429.0" width="265.8" height="9" rx="3"/>
<text class="val" x="476.8" y="437.0">56.8</text>
<text class="grp" x="0" y="464">V* Bench</text>
<text class="lab" x="0" y="488.5">ویژگی‌های شیء</text>
<rect class="f-lfm3" x="206.0" y="474.0" width="386.6" height="9" rx="3"/>
<text class="val" x="597.6" y="482.0">82.6</text>
<rect class="f-compass" x="206.0" y="486.0" width="313.6" height="9" rx="3"/>
<text class="val" x="524.6" y="494.0">67.0</text>
<text class="lab" x="0" y="521.5">موقعیت نسبی</text>
<rect class="f-lfm3" x="206.0" y="507.0" width="351.0" height="9" rx="3"/>
<text class="val" x="562.0" y="515.0">75.0</text>
<rect class="f-compass" x="206.0" y="519.0" width="295.8" height="9" rx="3"/>
<text class="val" x="506.8" y="527.0">63.2</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-decisions">
<h3>D. d1-2B در حالت تصمیم</h3>
<figcaption>مدل تصمیم Liquid کنار هر دو مدل چت روی همان تسک‌ها، از 100.</figcaption>
<div class="bench-legend"><span><i class="d1"></i>d1-2B (حالت تصمیم)</span><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 240" role="img" aria-label="d1-2B in decision mode next to LFM3-VL-2B and Compass v5 in chat mode" xmlns="http://www.w3.org/2000/svg"><title>d1-2B در حالت تصمیم کنار LFM3-VL-2B و Compass v5 در حالت چت</title>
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

برچسب‌ها: #WebBrain #LFM3 #LiquidAI #CompassVLD #MiniCPM #BenchKit #VisionLanguage #DecisionModels #llamacpp #RunPod
