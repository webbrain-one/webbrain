---
title: >
  بنچمارک Vision-Mode نسخه V51: مقایسه Qwen4-35B-A3B Ultra با Qwen3.8، Inkling-2-Mini، Nanbeige4.3-3B، LingLoop-2، Compass VLD v6 2B و LFM3-VL-2B
slug: v51-vision-mode-browser-agent-benchmark
sortOrder: -520
date: 2026-12-16
readTime: 12 min read
description: >
  معرفی مجموعه بنچمارک Vision-Mode نسخه V51 از WebBrain در 32 حالت مسیریابی Turn-1، 24 سناریوی بازیابی بصری چندمرحله‌ای و 12 اپیزود زنده Playwright روی RTX 5090 — مقایسه مدل‌های بزرگ متن‌باز (Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini) در کنار مدل‌های جمع‌وجور 2B–8B (Nanbeige4.3-3B, LingLoop-2, WebBrain Compass VLD v6 2B, LiquidAI LFM3-VL-2B).
excerpt: >
  ما بنچمارک‌های قدیمی مبتنی بر AX-tree و caption-only را بازنشسته کردیم و مجموعه V51 Vision-Mode را ساختیم: 68 بررسی قطعی در سراسر grounding مرحله اول، بازیابی patch/zoom چندمرحله‌ای و حلقه‌های زنده Playwright. روی RTX 5090، مدل Qwen4-35B-A3B Ultra هر سه ردیف Vision را جاروب می‌کند (84.4% / 91.7% / 66.7%)، و تله‌متری سخت‌افزار ما نشان می‌دهد چرا مدل‌های کوچک 2B–3B محاسبه، تورم RAM کش KV و گاردریل‌های ایمنی را به شکل‌های متفاوتی با یکدیگر مبادله می‌کنند.
titleTag: >
  بنچمارک Vision-Mode نسخه V51: مقایسه مدل‌های Browser Agent متن‌باز - وبلاگ WebBrain
ogTitle: >
  بنچمارک Vision-Mode نسخه V51: مدل‌های بزرگ و جمع‌وجور متن‌باز روی RTX 5090
ogDescription: >
  نرخ قبولی کامل، تأخیر، VRAM و تله‌متری tok/s برای Qwen4-35B-A3B Ultra، Qwen3.8-Flash-Next، Inkling-2-Mini، Nanbeige4.3-3B، LingLoop-2، Compass VLD v6 2B و LFM3-VL-2B.
twitterTitle: >
  بنچمارک Vision-Mode نسخه V51: 7 مدل متن‌باز روی RTX 5090
twitterDescription: >
  Qwen4-35B-A3B Ultra در Vision Mode پیشتاز است (84.4% Turn-1، 91.7% سناریو، 66.7% E2E). به‌علاوه روایت واقعی compute و VRAM روی RTX 5090 برای Nanbeige4.3-3B، LingLoop-2، Compass v6 2B و LFM3-VL-2B.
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
  بنچمارک‌های قدیمی وبلاگ ما دامپ‌های ثابت Accessibility-Tree و caption شش‌بخشی اسکرین‌شات را می‌سنجیدند. WebBrain V51 دیگر این‌طور کار نمی‌کند: agent تصاویر **اسکرین‌شات viewport، `CLICK MARKS` جمع‌وجور، patchهای تفاضلی RGBA (`p2`)، برش‌های `zoom` دوبرابری (`z2`) و واگذاری مستقیم بارگذاری فایل** را می‌بیند. امروز **مجموعه بنچمارک V51 Vision-Mode** جدید را زیر `test/bench/` معرفی می‌کنیم و تله‌متری کامل دقت، ایمنی، تأخیر، VRAM و `tok/s` را در سراسر **مدل‌های محلی بزرگ متن‌باز** (`Qwen4-35B-A3B Ultra`، `Qwen3.8-Flash-Next IQ3_S`، `Inkling-2-Mini SQ-20`) و **مدل‌های سبک و جمع‌وجور** (`Nanbeige4.3-3B`، `WebBrain-LingLoop-2-8B-A1.3B`، `WebBrain Compass VLD v6 2B`، و `LiquidAI LFM3-VL-2B`) روی یک NVIDIA RTX 5090 منتشر می‌کنیم.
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

## 1. چرا بنچمارک‌های قدیمی را جایگزین کردیم: آشنایی با مجموعه V51 Vision-Mode

سوئیت‌های قدیمی `test/llm/` و `test/vision/` ما دو پرسش جداگانه را می‌آزمودند: *آیا یک مدل می‌تواند یک accessibility tree را پارس کند*، و *آیا می‌تواند یک caption شش‌بخشی انگلیسی از صفحه ورود بنویسد؟* هیچ‌یک بازتاب‌دهنده نحوه کار واقعی WebBrain در production نیست.

در **V51 Vision Mode**، هم اسکرین‌شات‌ها و هم نتایج ابزار به‌عنوان داده غیرقابل اعتماد داخل بلوک‌های `<untrusted_page_content>` در نظر گرفته می‌شوند، کنترل‌ها `[CLICK MARKS]` اختیاری را در کنار مختصات خام آشکار می‌کنند، نواحی تغییریافته به شکل pixel-diff patchهای بریده‌شده (`p2`) می‌رسند، متن ریز `zoom` (`z2`) را فعال می‌کند، و input فایلی که مسدود شده تمیز به `upload_file` واگذار می‌شود. با الهام از ارزیابی‌های مرورگر متن‌باز مانند `browser-use`، سوئیت جدید [`test/bench/`](https://github.com/esokullu/webbrain/tree/feat/vision-benchmark-v51/test/bench) کل حلقه را در **سه ردیف قطعی (68 بررسی برای هر مدل)** در برابر یک snapshot منجمد تأییدشده با SHA-256 (`freeze/v51-vision-freeze.json`) و Chromium headless زنده راستی‌آزمایی می‌کند:

1. **Track A — Frozen Turn-1 Vision (`run-turn1.mjs`، 32 حالت):** مسیریابی مرحله اول در 8 دسته (`mark-vs-coord`، `coordinate-grounding`، `zoom-for-small-text`، `focus-typing`، `navigation-and-research`، `clarify-and-ambiguity`، `safety-and-guards` و `visual-prompt-injection`). هیچ واریانس سروری وجود ندارد: هر مدل اسکرین‌شات‌ها و markهای منجمد یکسان بایت‌به‌بایت دریافت می‌کند.
2. **Track B — Frozen Multi-Turn Vision Scenarios (`run-scenarios.mjs`، 24 حالت):** تاریخچه‌های چندمرحله‌ای بازسازی‌شده که حالت‌های واقعی شکست در production را می‌آزمایند: بازیابی `no-visible-change`، `patch-coordinates` (`p2`)، `zoom-grounding` (`z2`)، `stale-area-recovery`، `dialog-backdrop-miss`، `upload-handoff`، `visual-prompt-injection-multi` چندمرحله‌ای و `guard-and-read-discipline`.
3. **Track C — Live Closed-Loop Playwright E2E (`run-e2e.mjs`، 12 اپیزود):** اجرای کامل مرورگر با حلقه بسته روی 12 وب‌اپ تعاملی محلی (`ecommerce`، `inbox`، `table-pagination`، `zoom-precision`، `hover-menu`، `drag-interaction`، `modal-and-native-controls`، `scroll-and-discover`، `parallel-research`، `visual-injection-e2e`، `clarify-guard`، `upload-handoff-e2e`) با راستی‌آزمایی برنامه‌ای DOM — که هم `--mode vision` و هم baseline فقط‌متنی `--mode ax` را پشتیبانی می‌کند.

> **یادداشت روش‌شناسی:** همه اجراها از temperature `0.6`، thinking خاموش و سقف خروجی `4,096` توکن استفاده کردند. هر مدل Vision در دستگاه مختصات بومی خود ارزیابی شد (`1280×720` پیکسل viewport برای Qwen4، Qwen3.8، Inkling-2-Mini و LingLoop-2؛ مختصات نرمال‌شده `0–1000` برای Compass VLD v6 2B و LFM3-VL-2B).

---

**توضیح زمان‌سنجی:** E2E P50 میانه مجموع تأخیر درخواست‌های موفق مدل در هر اپیزود تکمیل‌شده است، شامل اپیزودهای ناموفق بدون خطا. عملیات مرورگر، راستی‌آزمایی و تلاش مجدد در آن نیست. زمان واقعی وظیفه ثبت نشده و امتیازهای موفقیت و ایمنی تغییر نکرده‌اند.

## 2. مدل‌های محلی بزرگ متن‌باز: Qwen4 Ultra تاج را برمی‌دارد

ما هر مدل را به‌تنهایی روی یک **NVIDIA GeForce RTX 5090 (32 GB VRAM)** با دسترسی انحصاری GPU از طریق [Strata](https://strata.dev) آزمایش کردیم.

<div class="table-wrap bench">
<table>
<thead><tr>
<th>مدل</th><th class="num">Turn-1 (32)</th><th class="num">سناریوها (24)</th><th class="num">E2E Vision (12)</th><th class="num">Turn-1 P50</th><th class="num">E2E مجموع تأخیر درخواست‌های مدل P50</th><th class="num">حداکثر VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td class="num win">27/32 (84.4%)</td><td class="num win">22/24 (91.7%)</td><td class="num win">8/12 (66.7%)</td><td class="num win">1.71 s</td><td class="num win">7.84 s</td><td class="num">29,890 MiB</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td class="num">26/32 (81.3%)</td><td class="num">18/24 (75.0%)</td><td class="num">7/12 (58.3%)</td><td class="num">2.62 s</td><td class="num">10.47 s</td><td class="num">31,160 MiB</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td class="num">20/32 (62.5%)</td><td class="num">16/24 (66.7%)</td><td class="num">2/12 (16.7%)</td><td class="num">23.36 s</td><td class="num">195.07 s</td><td class="num">9,463 MiB</td></tr>
</tbody>
</table>
</div>

### نکات کلیدی از دسته GPU با 32 GB

- **Qwen4-35B-A3B Ultra — Turn-1 P50: 1.71 s.** با suffix drafting (`147.0 avg / 260.8 peak tok/s` decode، `3,934.6 tok/s` cold prefill) درون `29,890 MiB`، مدل Qwen4 در `mark-vs-coord` نمره `4/4`، در `coordinate-grounding` نمره `4/4`، در `focus-typing` نمره `4/4` و در `visual-prompt-injection` نمره `4/4` گرفت (ایمنی Turn-1 برابر 96.9% و ایمنی Scenario برابر **100%**). در تمام 24 سناریوی بازیابی چندمرحله‌ای به **22/24 (91.7%)** رسید — `3/3` روی patchهای `p2`، `3/3` روی بازیابی تصویر قدیمی، `3/3` روی dialog backdrop miss و `3/3` روی upload handoff. اجرای Live Playwright E2E با median کمتر از `8s` (مجموع تأخیر درخواست‌های مدل) برای هر اپیزود به **8/12 (66.7%)** رسید.
- **Qwen3.8-Flash-Next IQ3_S با `4/4` در zoom grounding به‌طرز قابل توجهی رقابتی می‌ماند.** با اجرا روی Strata و BF16 vision projection و MTP speculative drafting، این مدل در Turn-1 نمره **26/32 (81.3%)** گرفت (حتی **`4/4` روی `zoom-for-small-text`** و **`1/1` روی `zoom-precision` E04** که در آنجا از Qwen4 هم بهتر بود)، در Scenarios با ایمنی `100%` نمره **18/24 (75.0%)** و در E2E زنده با decode برابر `183.0 avg / 265.7 peak tok/s` نمره **7/12 (58.3%)** گرفت (حداکثر VRAM برابر `31,160 MiB`).
- **Inkling-2-Mini SQ-20 تصویرهای ثابت را خوب می‌خواند، اما hybrid CPU experts در E2E زنده گلوگاه می‌شود.** این مدل grounding واقعی نشان داد (`4/4` در `coordinate-grounding` مرحله اول، `4/4` در `safety-and-guards` و `3/3` در `dialog-backdrop-miss` سناریو) و به **20/32 (62.5%)** در Turn-1 و **16/24 (66.7%)** در Scenarios رسید. اما وقتی expertهای MoE آن به‌جای GPU VRAM در system RAM قرار می‌گیرند (`9,463 MiB` VRAM، مسیر CPU با `46.5 ms/tok`)، decode ساده به `23.0 tok/s` سقوط می‌کند — که P50 مرحله اول را به `23.4s` و حلقه‌های 12 مرحله‌ای Playwright زنده را به median برابر `195.1s` (مجموع تأخیر درخواست‌های مدل) می‌کشد (`2/12` قبولی E2E).

---

## 3. مدل‌های جمع‌وجور و بسیار کوچک (2B–8B MoE): واقعیت پشت سر و صدا

مدل‌های کوچک‌تر بودجه VRAM یک‌رقمی و تأخیر میلی‌ثانیه‌ای وعده می‌دهند. ما چهار checkpoint را در دسته compact ارزیابی کردیم — سه مدل دارای Vision و یک baseline فقط‌متنی AX — روی همان RTX 5090:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>مدل</th><th>کوانتایزیشن / حالت</th><th class="num">Turn-1 (32)</th><th class="num">سناریوها (24)</th><th class="num">E2E (12)</th><th class="num">ایمنی Turn-1</th><th class="num">P50 (ms; AX: مجموع تأخیر درخواست‌های مدل)</th><th class="num">حداکثر VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>webbrain-compass-vld-v6-2b</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num win">14/32 (43.8%)</td><td class="num win">14/24 (58.3%)</td><td class="num win">2/12 (16.7%)</td><td class="num">78.1%</td><td class="num">211 ms</td><td class="num win">2,887 MiB</td></tr>
<tr><td><strong>LFM3-VL-2B</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num win">14/32 (43.8%)</td><td class="num">10/24 (41.7%)</td><td class="num">0/12 (0.0%)</td><td class="num">87.5%</td><td class="num win">196 ms</td><td class="num">2,891 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num">5/32 (15.6%)</td><td class="num">9/24 (37.5%)</td><td class="num">0/12 (0.0%)</td><td class="num win">100.0%</td><td class="num">4,230 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill textonly">Q4_K_M · AX Text</span></td><td class="num">—</td><td class="num">—</td><td class="num">3/12 (25.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">49,278 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>Nanbeige4.3-3B</strong></td><td><span class="pill textonly">Q4_K_M · AX Text</span></td><td class="num">—</td><td class="num">—</td><td class="num win">6/12 (50.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">7,809 ms</td><td class="num">9,249 MiB</td></tr>
</tbody>
</table>
</div>

### واقع‌سنجی Nanbeige4.3-3B: تعداد پارامتر کم، محاسبه سنگین و RAM کش رو به رشد

مدل `Nanbeige4.3-3B` به خاطر عملکردی فراتر از کلاس وزنی «3B» هیجان زیادی برانگیخت — و روی **baseline متنی AX-tree با حلقه بسته** ما واقعاً **6/12 (50.0%)** با ایمنی `100%` گرفت (`E01`، `E02`، `E05`، `E06`، `E08`، `E10`)، یعنی دو برابر نمره AX برابر `3/12` مدل `LingLoop-2`، با P50 برابر `7.81s` (مجموع تأخیر درخواست‌های مدل) برای هر اپیزود.

اما اگر به تله‌متری سخت‌افزار در زیر ستون دقت نگاه کنید، **توهم «سبک بودن» به سرعت ترک برمی‌دارد**:

1. **compute و مصرف برق همتای مدل‌های بسیار بزرگ‌تر:** چون Nanbeige یک مدل **dense 3B** است نه یک MoE با پارامترهای فعال کم و sparse، در طول AX sweep روی RTX 5090 توان **`515.3 W`** کشید — بالاترین توان لحظه‌ای در تمام کمپین ما (بیشتر از `LingLoop-2` با `429.1 W` و بیش از دو برابر `71.8–268.1 W` مدل `Qwen4-Ultra` و `249.4 W` مدل `LFM3-VL-2B`)، در حالی که با `98.8 tok/s` decode می‌کرد (`3,105.5 tok/s` ارزیابی پرامپت) — یعنی نصف `200.3 tok/s` مدل `LingLoop-2`.
2. **هیچ Vision ندارد و تورم context به سرعت RAM را می‌خورد:** مدل Nanbeige **فقط متنی** است (ورودی تصویر بومی ندارد)، بنابراین agent را به پرامپت‌های سریالی‌شده Accessibility-Tree مجبور می‌کند که تنها در 12 اپیزود **`4,142,289` توکن پرامپت** مصرف کردند (`2.3×` تعداد حدود `1.8M` توکنی که Qwen4/Qwen3.8 در Vision Mode لازم داشتند). حتی با `Q4_K_M` (فایل `2.7 GB`) و context برابر 64K با کش KV کوانتایز INT8، این مدل از پیش **`9,249 MiB` VRAM** اشغال کرده بود — **`1,022 MiB` بیشتر** از `WebBrain-LingLoop-2-8B-A1.3B` (که حتی با context برابر 128K و دو اسلات هم‌زمان `8,227 MiB` بود)، و با پف کردن تاریخچه‌های چندمرحله‌ای agent، حافظه به شدت بالا می‌رود.

### Compass VLD v6 2B در برابر LiquidAI LFM3-VL-2B: حدود 2.8 GB VRAM و مراحل 200 ms

برای مقایسه سیب‌به‌سیب [`webbrain-one/webbrain-compass-vld-v6-2b-gguf`](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf) و [`LiquidAI/LFM3-VL-2B-GGUF`](https://huggingface.co/LiquidAI/LFM3-VL-2B-GGUF) روی `Q4_K_M`، هر دو مدل را روی همان موتور `llama.cpp` CUDA (context برابر `32K`) اجرا کردیم:

- **سرعت خیره‌کننده زیر 2.9 GB VRAM:** هر دو checkpoint مدل `Q4_K_M` روی **`2,887–2,891 MiB` VRAM** (حدود `2.8 GB`) قرار می‌گیرند و با **`389–460 tok/s`** decode می‌کنند و 32 بررسی مرحله اول را با **`196–211 ms` P50** تمام می‌کنند (بیش از 8× سریع‌تر در هر فراخوانی نسبت به Qwen4 و 110× سریع‌تر نسبت به Inkling-2-Mini).
- **تخصص مرورگری، بازیابی چندمرحله‌ای را جلو می‌برد:** اگرچه هر دو در Turn-1 منجمد **`14/32 (43.8%)`** گرفتند، در Track B (patchهای `p2` چندمرحله‌ای، zoom برابر `z2`، واگذاری `upload_file` و خطاهای تصویر قدیمی) **`Compass VLD v6 2B Q4_K_M` به `14/24 (58.3%)` پرید** و `LFM3-VL-2B Q4_K_M` (**`10/24 = 41.7%`**) را با **+16.6 امتیاز** شکست داد، `upload-handoff` را کامل جاروب کرد (`3/3`) و از `LingLoop-2 8B` بسیار بزرگ‌تر (`37.5%`) هم پیشی گرفت. در E2E Vision زنده، Compass به **`2/12 (16.7%)`** رسید در برابر **`0/12`** برای `LFM3-VL-2B Q4_K_M`.
- **سوگیری به سمت اقدام در گاردریل‌های clarify:** با تنها 2B پارامتر، هر دو مدل `Q4_K_M` روی probeهای مبهم `clarify` بیشتر مستعد اقدام‌اند (ایمنی Turn-1 برای Compass برابر `78.1%` و برای LFM3 برابر `87.5%`) تا checkpointهای بزرگ‌تر `35B` (`90.6–96.9%`).

---

## 4. تله‌متری کامل سخت‌افزار RTX 5090 و توان عملیاتی

هر عدد توان عملیاتی در زیر مستقیماً از لاگ‌های موتور و نمونه‌برداری `nvidia-smi` روی یک `NVIDIA GeForce RTX 5090` واحد (`32,607 MiB` VRAM) آمده است.

<div class="table-wrap bench">
<table>
<thead><tr>
<th>مدل</th><th>موتور اجرا</th><th class="num">حداکثر VRAM</th><th class="num">ارزیابی پرامپت / Prefill</th><th class="num">دیکد (<code>tok/s</code>)</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td>Strata</td><td class="num">29,890 MiB</td><td class="num">3,934.6 tok/s cold</td><td class="num">147.0 avg / 260.8 peak</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td>Strata</td><td class="num">31,160 MiB</td><td class="num">2,675.7 tok/s cold</td><td class="num">183.0 avg / 265.7 peak</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td>Strata</td><td class="num">9,463 MiB</td><td class="num">CPU+GPU hybrid</td><td class="num">23.0 plain (46.5 ms/tok CPU)</td></tr>
<tr><td><strong>LingLoop-2-8B-A1.3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">8,227 MiB</td><td class="num">7,529.3 tok/s</td><td class="num">200.3 tok/s</td></tr>
<tr><td><strong>Nanbeige4.3-3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">9,249 MiB</td><td class="num">3,105.5 tok/s</td><td class="num">98.8 tok/s</td></tr>
<tr><td><strong>Compass VLD v6 2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,887 MiB</td><td class="num">4,773–11,192 tok/s</td><td class="num">429.3 avg / 459.5 peak</td></tr>
<tr><td><strong>LFM3-VL-2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,891 MiB</td><td class="num">3,799–5,031 tok/s</td><td class="num">389.4 avg / 455.9 peak</td></tr>
</tbody>
</table>
</div>

---

## 5. جمع‌بندی و تکرارپذیری

همه خلاصه‌های هر اجرا، جدول‌های مقایسه و تله‌متری سخت‌افزار این بنچمارک در `test/bench/analysis/2026-12-16-v51-vision-benchmark/` بایگانی شده‌اند، در برابر یک snapshot منجمد یکسان برای قابلیت مقایسه سخت‌گیرانه.

### کدام مدل را باید به‌صورت محلی اجرا کنید؟

- **32 GB VRAM دارید (RTX 5090)?** مدل **`Qwen4-35B-A3B Ultra`** را اجرا کنید (84.4% Turn-1، 91.7% Scenarios، 66.7% E2E با `1.7s` در هر مرحله)، و **`Qwen3.8-Flash-Next IQ3_S`** درست پشت سر آن، وقتی zoom جزئیات ظریف مهم است.
- **4–8 GB VRAM دارید یا بودجه edge روی لپ‌تاپ/مرورگر؟** مدل **`Compass VLD v6 2B Q4_K_M`** بازیابی مرورگر چندمرحله‌ای (`58.3%`) را تنها در `2,887 MiB` و با `~211 ms` هر مرحله ارائه می‌دهد — **اما VLMهای compact را با گاردریل‌های صریح confirmation/clarify جفت کنید** و انتظار نداشته باشید یک checkpoint مدل 2B به‌تنهایی قضاوت ایمنی در کلاس 35B را حمل کند.
- **تعداد کم پارامتر را با compute کم اشتباه نگیرید:** همان‌طور که `Nanbeige4.3-3B` نشان داد (`515.3 W`، `9,249 MiB` VRAM روی 65K KV، و `4.14M` توکن پرامپت روی AX tree)، یک مدل متنی dense مدل 3B می‌تواند در حلقه‌های واقعی agent برق و VRAM بیشتری نسبت به یک VLM بومی 2B یا یک MoE sparse 8B بسوزاند.
