---
title: >
  WebBrain Compass Tiny v2: مدل کوچک، مسیریابی ابزار تیزتر
slug: webbrain-compass-v2
sortOrder: -283
date: 2026-09-10
readTime: 2 min read
description: >
  با WebBrain Compass Tiny v2 آشنا شوید، مدل مسیریابی ابزار ما بر پایه MiniCPM5-2B. نتایج مدل ادغام‌یافته BF16 را با 11 مدل دیگر، از جمله مدل‌های مرجع بزرگ‌تر، مقایسه کنید.
excerpt: >
  Compass Tiny v2 که بر پایه MiniCPM5-2B ساخته شده، از 89 سناریو در 16 کنش دقیق و 41 تطابق خانواده ابزار به نتیجه می‌رسد. گامی امیدبخش به سوی یکپارچه‌سازی در WebBrain.
titleTag: >
  WebBrain Compass Tiny v2: مسیریابی ابزار بر پایه MiniCPM5 - وبلاگ WebBrain
ogTitle: >
  با WebBrain Compass Tiny v2 آشنا شوید
ogDescription: >
  یک مدل کوچک و تخصصی مسیریابی ابزار: 16/89 کنش دقیق و 41/89 تطابق خانواده ابزار در معیار سنجش مسیریابی Compact ما.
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
  **با WebBrain Compass Tiny v2 آشنا شوید**، مدل کوچک جدید ما برای انتخاب ابزارهای مرورگر WebBrain و آرگومان‌های آن‌ها. این مدل که بر پایه MiniCPM5-2B ساخته شده، بهبود چشمگیر مسیریابی را نسبت به مدل پایه خود نشان می‌دهد. انتظار داریم به‌زودی آن را در WebBrain به کار بگیریم، مشروط بر اعتبارسنجی زمان اجرا و بررسی‌های انتشار.
---

## ارتقای متمرکز

Compass Tiny v2 یک فاین‌تیون LoRA از [MiniCPM5-2B محصول OpenBMB](https://huggingface.co/openbmb/MiniCPM5-2B) با حدود 2.6B پارامتر است. ما آن را در یک epoch روی 7,311 نمونه بازبینی‌شده آموزش دادیم و 213 نمونه را برای اعتبارسنجی کنار گذاشتیم. وظیفه آن مسیریابی تخصصی ابزار است—نه جایگزینی برای یک برنامه‌ریز عمومی.

در برابر مدل پایه که جداگانه آزمایش شده، مدل ادغام‌یافته BF16 از **9 به 16 کنش دقیق** و از **21 به 41 تطابق خانواده ابزار** می‌رسد. پوشش فراخوان‌های ساختاریافته از 96 به 94 از 100 کاهش می‌یابد.

## یک مقایسه، همه مدل‌ها

مرتب‌شده بر اساس کنش دقیق سخت‌گیرانه و سپس تطابق آزاد. مدل‌های بزرگ‌تر Qwen به‌عنوان نقاط مرجع گنجانده شده‌اند. هر دو ستون میله‌ای از همان مقیاس 0–89 استفاده می‌کنند.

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
<div class="chart-scroll" role="region" tabindex="0" aria-label="Model comparison chart; scroll horizontally to see all columns">
<table>
<thead><tr><th scope="col">مدل</th><th scope="col">پارامترها</th><th scope="col">فراخوان‌های ساختاریافته</th><th scope="col">کنش دقیق سخت‌گیرانه</th><th scope="col">تطابق آزاد خانواده ابزار</th><th scope="col">نرخ آزاد</th></tr></thead>
<tbody>
<tr><th scope="row">Qwen3.8-27B</th><td>27B</td><td>99<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:19.1011%"></i><b>17<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:43.8202%"></i><b>39<span class="denom"> / 89</span></b></span></td><td>43.8%</td></tr>
<tr class="compass"><th scope="row">WebBrain Compass Tiny v2<small>BF16 ادغام‌یافته · جدید</small></th><td>~2.6B</td><td>94<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:46.0674%"></i><b>41<span class="denom"> / 89</span></b></span></td><td>46.1%</td></tr>
<tr><th scope="row">Qwen3.5-4B</th><td>4B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:40.4494%"></i><b>36<span class="denom"> / 89</span></b></span></td><td>40.4%</td></tr>
<tr><th scope="row">Gemma 4 E4B</th><td>7.5B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:48.3146%"></i><b>43<span class="denom"> / 89</span></b></span></td><td>48.3%</td></tr>
<tr><th scope="row">Qwen3.6-35B-A3B</th><td>35B A3B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">Nanbeige4.2-3B</th><td>4.2B گزارش‌شده</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:14.6067%"></i><b>13<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:41.5730%"></i><b>37<span class="denom"> / 89</span></b></span></td><td>41.6%</td></tr>
<tr><th scope="row">Gemma 4 12B QAT</th><td>12B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:13.4831%"></i><b>12<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
<tr><th scope="row">Qwen3.5-2B</th><td>2B</td><td>92<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:12.3596%"></i><b>11<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:31.4607%"></i><b>28<span class="denom"> / 89</span></b></span></td><td>31.5%</td></tr>
<tr class="base"><th scope="row">پایه MiniCPM5-2B<small>پایه Compass Tiny v2</small></th><td>~2.6B</td><td>96<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:10.1124%"></i><b>9<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:23.5955%"></i><b>21<span class="denom"> / 89</span></b></span></td><td>23.6%</td></tr>
<tr><th scope="row">Gemma 4 E2B</th><td>4.6B</td><td>74<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:8.9888%"></i><b>8<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:50.5618%"></i><b>45<span class="denom"> / 89</span></b></span></td><td>50.6%</td></tr>
<tr><th scope="row">WebBrain Compass Tiny v1</th><td>2.6B</td><td>81<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">پایه LFM2.5-2.6B</th><td>2.6B</td><td>80<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
</tbody>
</table>
</div>
<figcaption id="compass-chart-caption">100 پرامپت در نوبت نخست؛ 89 سناریوی اقدام بعدی که امتیازدهی شده‌اند. حالت سخت‌گیرانه ابزار مرجع و آرگومان‌ها را می‌طلبد. حالت آزاد تطابق‌های تنها بر پایه نام و متن معادل پایانه‌ای را نیز می‌پذیرد. فراخوان‌های ساختاریافته قالب را می‌سنجند، نه صحت را. میله‌ها شمارها را نشان می‌دهند، نه موفقیت وظایف اجراشده مرورگر را. در صفحه‌های باریک، نمودار را به‌صورت افقی جابه‌جا کنید.</figcaption>
</figure>

Compass Tiny v2 در این اجراها تنها یک کنش دقیق با Qwen3.8-27B فاصله دارد و در تطابق خانواده ابزار دو مورد از آن جلوتر است—نتیجه‌ای امیدبخش با تقریباً یک‌دهم تعداد پارامترها، نه ادعای توانایی عمومی در سطح 27B.

## قدم بعدی

[پیش‌نمایش پژوهشی BF16](https://huggingface.co/webbrain-one/webbrain-compass-tiny-v2) در Hugging Face خصوصی است. کار روی سازگاری ONNX در جریان است؛ یکپارچه‌سازی برنامه‌ریزی شده، اما عرضه نشده است. بررسی‌های زمان اجرا و رفع موانع مجوز داده‌های آموزش همچنان پیش‌نیاز هستند.

نتایج، [مقایسه پیشین](/blog/compact-tool-routing-models-compared) ما، اجرای جداگانه نویسنده از پایه MiniCPM5 و [اجرای BF16 ادغام‌یافته و نتایج ذخیره‌شده](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/webbrain-compass-v2-bf16-20260910.md) Compass Tiny v2 را کنار هم می‌گذارند. بک‌اند‌ها و دقت متفاوت‌اند؛ این یک مقایسه کنترل‌شده سرعت نیست. اقدامات مرورگر اجرا نشده‌اند. Compass Tiny v2 یک پاسخ XML نادرست را حفظ کرد و به هدف تطابق آزاد نسبت‌به‌آداپتور ما در مقایسه پیشین (41 در برابر 43) نرسید، بنابراین همچنان آزمایشی است.

برچسب‌ها: #WebBrain #CompassTinyV2 #MiniCPM5 #ToolCalling #LocalAI
