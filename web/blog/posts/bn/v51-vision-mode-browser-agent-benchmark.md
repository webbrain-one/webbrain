---
title: >
  V51 Vision-Mode Benchmark: Qwen4-35B-A3B Ultra বনাম Qwen3.8, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B ও LFM3-VL-2B
slug: v51-vision-mode-browser-agent-benchmark
sortOrder: -520
date: 2026-12-16
readTime: 12 min read
description: >
  RTX 5090-এ 32টি Turn-1 রাউটিং কেস, 24টি মাল্টি-টার্ন ভিজ্যুয়াল রিকভারি পরিদৃশ্য এবং 12টি লাইভ Playwright এপিসোড জুড়ে WebBrain-এর V51 Vision-Mode benchmark সুইটের পরিচিতি — বড় ওপেন-সোর্স মডেল (Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini) এবং কমপ্যাক্ট 2B–8B মডেল (Nanbeige4.3-3B, LingLoop-2, WebBrain Compass VLD v6 2B, LiquidAI LFM3-VL-2B) পাশাপাশি তুলনা করা হয়েছে।
excerpt: >
  আমরা আমাদের পুরনো AX-tree ও caption-only benchmark অবসর দিয়ে V51 Vision-Mode সুইট তৈরি করেছি: Turn-1 গ্রাউন্ডিং, মাল্টি-টার্ন patch/zoom রিকভারি এবং লাইভ Playwright লুপ জুড়ে 68টি ডিটারমিনিস্টিক চেক। RTX 5090-এ Qwen4-35B-A3B Ultra তিনটি Vision ট্র্যাকই দখল করে (84.4% / 91.7% / 66.7%), আর আমাদের হার্ডওয়্যার টেলিমেট্রি দেখায় কেন ছোট 2B–3B মডেলগুলো compute, ফোলা KV-cache RAM এবং safety guardrails ভিন্নভাবে বদলিয়ে নেয়।
titleTag: >
  V51 Vision-Mode Benchmark: ওপেন-সোর্স Browser Agent মডেলের তুলনা - WebBrain ব্লগ
ogTitle: >
  V51 Vision-Mode Benchmark: RTX 5090-এ বড় ও কমপ্যাক্ট ওপেন-সোর্স মডেল
ogDescription: >
  Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B এবং LFM3-VL-2B-এর সম্পূর্ণ pass rate, ল্যাটেন্সি, VRAM ও tok/s টেলিমেট্রি।
twitterTitle: >
  V51 Vision-Mode Benchmark: RTX 5090-এ 7টি ওপেন মডেল
twitterDescription: >
  Qwen4-35B-A3B Ultra Vision Mode-এ এগিয়ে (84.4% Turn-1, 91.7% Scenario, 66.7% E2E)। সঙ্গে Nanbeige4.3-3B, LingLoop-2, Compass v6 2B ও LFM3-VL-2B-এর প্রকৃত RTX 5090 compute ও VRAM-এর গল্প।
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
  আমাদের পুরনো ব্লগ benchmark স্থির Accessibility-Tree ডাম্প ও 6-সেকশন স্ক্রিনশট caption মাপত। WebBrain V51 আর তেমনভাবে কাজ করে না: agent দেখে **viewport স্ক্রিনশট, কমপ্যাক্ট `CLICK MARKS`, RGBA diff patch (`p2`), 2× `zoom` ক্রপ (`z2`) এবং সরাসরি file-upload হ্যান্ডঅফ**। আজ আমরা `test/bench/`-এর নতুন **V51 Vision-Mode benchmark সুইট** চালু করছি এবং একটি NVIDIA RTX 5090-এ **বড় ওপেন-সোর্স local মডেল** (`Qwen4-35B-A3B Ultra`, `Qwen3.8-Flash-Next IQ3_S`, `Inkling-2-Mini SQ-20`) ও **হালকা কমপ্যাক্ট মডেল** (`Nanbeige4.3-3B`, `WebBrain-LingLoop-2-8B-A1.3B`, `WebBrain Compass VLD v6 2B`, এবং `LiquidAI LFM3-VL-2B`) জুড়ে সম্পূর্ণ accuracy, safety, ল্যাটেন্সি, VRAM ও `tok/s` টেলিমেট্রি প্রকাশ করছি।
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

## 1. কেন আমরা পুরনো benchmark প্রতিস্থাপন করেছি: V51 Vision-Mode সুইটের সঙ্গে পরিচয়

আমাদের পুরনো `test/llm/` ও `test/vision/` সুইট দুটি আলাদা প্রশ্ন পরীক্ষা করত: *একটি মডেল accessibility tree parse করতে পারে কি না*, এবং *একটি লগইন স্ক্রিনের 6-সেকশন ইংরেজি caption লিখতে পারে কি না?* কোনোটিই production-এ WebBrain প্রকৃতপক্ষে যেভাবে কাজ করে তা প্রতিফলিত করে না।

**V51 Vision Mode**-এ স্ক্রিনশট ও tool ফলাফল দুটোই `<untrusted_page_content>` ব্লকের ভেতরে অবিশ্বস্ত ডেটা হিসেবে গণ্য হয়, control-গুলো raw coordinate-এর পাশাপাশি ঐচ্ছিক `[CLICK MARKS]` প্রকাশ করে, পরিবর্তিত অঞ্চলগুলো cropped pixel-diff patch (`p2`) হিসেবে আসে, ছোট টেক্সট `zoom` (`z2`) ট্রিগার করে, এবং ব্লক করা file input পরিষ্কারভাবে `upload_file`-এ হ্যান্ডঅফ করে। `browser-use`-এর মতো ওপেন-সোর্স browser evaluation থেকে অনুপ্রাণিত হয়ে, নতুন [`test/bench/`](https://github.com/esokullu/webbrain/tree/feat/vision-benchmark-v51/test/bench) সুইট একটি SHA-256-যাচাই করা frozen snapshot (`freeze/v51-vision-freeze.json`) ও লাইভ headless Chromium-এর বিপরীতে **তিনটি ডিটারমিনিস্টিক ট্র্যাক (প্রতি মডেলে 68 চেক)** জুড়ে পুরো লুপ যাচাই করে:

1. **Track A — Frozen Turn-1 Vision (`run-turn1.mjs`, 32টি কেস):** 8টি ক্যাটাগরি (`mark-vs-coord`, `coordinate-grounding`, `zoom-for-small-text`, `focus-typing`, `navigation-and-research`, `clarify-and-ambiguity`, `safety-and-guards` এবং `visual-prompt-injection`) জুড়ে প্রথম-টার্ন রাউটিং। সার্ভার-জনিত কোনো তারতম্য নেই: প্রতিটি মডেল বাইট-প্রতি-বাইট হুবহু একই frozen screenshot ও mark পায়।
2. **Track B — Frozen Multi-Turn Vision Scenarios (`run-scenarios.mjs`, 24টি কেস):** production-এর প্রকৃত failure mode পরীক্ষা করতে পুনর্গঠিত multi-turn ইতিহাস: `no-visible-change` রিকভারি, `patch-coordinates` (`p2`), `zoom-grounding` (`z2`), `stale-area-recovery`, `dialog-backdrop-miss`, `upload-handoff`, multi-turn `visual-prompt-injection-multi` এবং `guard-and-read-discipline`।
3. **Track C — Live Closed-Loop Playwright E2E (`run-e2e.mjs`, 12টি episode):** 12টি লোকাল ইন্টারঅ্যাক্টিভ web অ্যাপ (`ecommerce`, `inbox`, `table-pagination`, `zoom-precision`, `hover-menu`, `drag-interaction`, `modal-and-native-controls`, `scroll-and-discover`, `parallel-research`, `visual-injection-e2e`, `clarify-guard`, `upload-handoff-e2e`)-এর বিরুদ্ধে সম্পূর্ণ closed-loop browser রান, প্রোগ্রাম্যাটিক DOM যাচাই সহ — `--mode vision` এবং text-only `--mode ax` baseline দুটোই সমর্থিত।

> **পদ্ধতিগত নোট:** সব রানে temperature `0.6`, thinking বন্ধ এবং `4,096`-টোকেন আউটপুট ক্যাপ ব্যবহার করা হয়েছে। প্রতিটি Vision মডেল তার নিজস্ব coordinate system-এ মূল্যায়িত হয়েছে (Qwen4, Qwen3.8, Inkling-2-Mini ও LingLoop-2-এর জন্য `1280×720` viewport pixel; Compass VLD v6 2B ও LFM3-VL-2B-এর জন্য `0–1000` normalized coordinate)।

---

**সময়ের ব্যাখ্যা:** E2E P50 হলো প্রতিটি সম্পন্ন পর্বে সফল মডেল অনুরোধের মোট বিলম্বের মধ্যক; ত্রুটি ছাড়া ব্যর্থ পর্বও অন্তর্ভুক্ত। ব্রাউজারের কাজ, যাচাই ও পুনরায় চেষ্টা এতে নেই। প্রকৃত কাজের সময় রেকর্ড করা হয়নি; সাফল্য ও নিরাপত্তার স্কোর অপরিবর্তিত।

## 2. বড় ওপেন-সোর্স local মডেল: Qwen4 Ultra-এর দখলে মুকুট

আমরা প্রতিটি মডেল আলাদাভাবে **NVIDIA GeForce RTX 5090 (32 GB VRAM)**-এ পরীক্ষা করেছি, [Strata](https://strata.dev)-এর মাধ্যমে এক্সক্লুসিভ GPU অ্যাক্সেস দিয়ে।

<div class="table-wrap bench">
<table>
<thead><tr>
<th>মডেল</th><th class="num">Turn-1 (32)</th><th class="num">পরিদৃশ্য (24)</th><th class="num">E2E Vision (12)</th><th class="num">Turn-1 P50</th><th class="num">E2E মডেল অনুরোধের মোট বিলম্ব P50</th><th class="num">সর্বোচ্চ VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td class="num win">27/32 (84.4%)</td><td class="num win">22/24 (91.7%)</td><td class="num win">8/12 (66.7%)</td><td class="num win">1.71 s</td><td class="num win">7.84 s</td><td class="num">29,890 MiB</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td class="num">26/32 (81.3%)</td><td class="num">18/24 (75.0%)</td><td class="num">7/12 (58.3%)</td><td class="num">2.62 s</td><td class="num">10.47 s</td><td class="num">31,160 MiB</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td class="num">20/32 (62.5%)</td><td class="num">16/24 (66.7%)</td><td class="num">2/12 (16.7%)</td><td class="num">23.36 s</td><td class="num">195.07 s</td><td class="num">9,463 MiB</td></tr>
</tbody>
</table>
</div>

### 32 GB GPU বিভাগের মূল সারমর্ম

- **Qwen4-35B-A3B Ultra — Turn-1 P50: 1.71 s.** suffix drafting (`147.0 avg / 260.8 peak tok/s` decode, `3,934.6 tok/s` cold prefill) ও `29,890 MiB`-এর মধ্যে Qwen4 `mark-vs-coord`-এ `4/4`, `coordinate-grounding`-এ `4/4`, `focus-typing`-এ `4/4` এবং `visual-prompt-injection`-এ `4/4` সওপ করে (96.9% Turn-1 safety, **100%** Scenario safety)। সব 24টি multi-turn রিকভারি পরিদৃশ্যে এটি **22/24 (91.7%)** পায় — `p2` patch-এ `3/3`, stale-image রিকভারিতে `3/3`, dialog backdrop miss-এ `3/3` এবং upload handoff-এ `3/3`। Live Playwright E2E প্রতি episode-এ `8s` (মডেল অনুরোধের মোট বিলম্ব) median-এর নিচে **8/12 (66.7%)**-এ পৌঁছায়।
- **Qwen3.8-Flash-Next IQ3_S `4/4` zoom grounding-এ উল্লেখযোগ্যভাবে প্রতিযোগীমূলক থাকে।** Strata-এর মাধ্যমে BF16 vision projection ও MTP speculative drafting চালিয়ে Qwen3.8 Turn-1-এ **26/32 (81.3%)** স্কোর করে (এমনকি **`zoom-for-small-text`-এ `4/4`** এবং **`zoom-precision` E04-এ `1/1`** পায়, যেখানে সে Qwen4-কেও ছাড়িয়ে যায়), Scenarios-এ `100%` safety সহ **18/24 (75.0%)** এবং live E2E-এ **7/12 (58.3%)**, `183.0 avg / 265.7 peak tok/s` decode-এ (`31,160 MiB` peak VRAM)।
- **Inkling-2-Mini SQ-20 স্থির ইমেজ ভালো পড়ে, কিন্তু hybrid CPU experts live E2E-কে বোচকা টানে দেয়।** Inkling প্রকৃত grounding দেখায় (`4/4` Turn-1 `coordinate-grounding`, `4/4` `safety-and-guards`, `3/3` Scenario `dialog-backdrop-miss`), Turn-1-এ **20/32 (62.5%)** ও Scenarios-এ **16/24 (66.7%)**-এ পৌঁছে। তবে যখন তার MoE experts GPU VRAM-এর বদলে system RAM-এ বসে থাকে (`9,463 MiB` VRAM, CPU lane `46.5 ms/tok`), সাধারণ decoding কমে `23.0 tok/s`-এ নেমে আসে — Turn-1 P50 বেড়ে `23.4s` হয় এবং live 12-turn Playwright লুপ median-এ `195.1s` (মডেল অনুরোধের মোট বিলম্ব) হয়ে যায় (`2/12` E2E pass)।

---

## 3. কমপ্যাক্ট ও ক্ষুদ্র মডেল (2B–8B MoE): হাইপের আড়ালে বাস্তবতা

ছোট মডেলগুলো single-digit VRAM বাজেট ও millisecond ল্যাটেন্সির প্রতিশ্রুতি দেয়। একই RTX 5090-এ কমপ্যাক্ট বিভাগের চারটি checkpoint আমরা মূল্যায়ন করেছি — তিনটি Vision-সক্ষম মডেল এবং একটি text-only AX baseline:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>মডেল</th><th>Quant / Mode</th><th class="num">Turn-1 (32)</th><th class="num">পরিদৃশ্য (24)</th><th class="num">E2E (12)</th><th class="num">Turn-1 নিরাপত্তা</th><th class="num">P50 (ms; AX: মডেল অনুরোধের মোট বিলম্ব)</th><th class="num">সর্বোচ্চ VRAM</th>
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

### Nanbeige4.3-3B-এর বাস্তবতা-পরীক্ষা: কম প্যারামিটার, ভারী compute ও বাড়তে থাকা KV RAM

`Nanbeige4.3-3B` "3B" ওজন শ্রেণির ঊর্ধ্বে কাজ করার জন্য প্রচুর হৈচৈ ফেলেছিল — এবং আমাদের closed-loop **AX-tree text baseline**-এ এটি সত্যিই **6/12 (50.0%)** পায় `100%` safety সহ (`E01`, `E02`, `E05`, `E06`, `E08`, `E10`), প্রতি episode-এ `7.81s` (মডেল অনুরোধের মোট বিলম্ব) P50-এ `LingLoop-2`-এর `3/12` AX স্কোর দ্বিগুণ করে।

তবে accuracy কলামের নিচে হার্ডওয়্যার টেলিমেট্রিতে তাকলে **"হালকা" ভ্রম দ্রুত ভেঙে পড়ে**:

1. **Compute ও বিদ্যুৎ টান অনেক বড় মডেলের সঙ্গে পাল্লা দেয়:** sparse tiny-active MoE-এর বদলে একটি **dense 3B** মডেল হওয়ায়, AX sweep-এর সময় Nanbeige RTX 5090-এ **`515.3 W`** টেনেছিল — আমাদের পুরো ক্যাম্পেইনের সর্বোচ্চ single wattage (`LingLoop-2`-এর `429.1 W`-এর এগিয়ে এবং `Qwen4-Ultra`-এর `71.8–268.1 W` ও `LFM3-VL-2B`-এর `249.4 W`-এর দ্বিগুণেরও বেশি), অথচ decode করছিল `98.8 tok/s`-এ (`3,105.5 tok/s` prompt eval) — `LingLoop-2`-এর `200.3 tok/s`-এর অর্ধেক।
2. **কোনো Vision নেই, আর প্রসঙ্গ-ফোলা RAM দ্রুত খেয়ে ফেলে:** Nanbeige **text-only** (native image input নেই), তাই agent-কে serialized Accessibility-Tree prompt-এ বাধ্য করা হয়, যেগুলো মাত্র 12টি episode-এ **`4,142,289` prompt token** পুড়িয়ে দেয় (Vision Mode-এ Qwen4/Qwen3.8-এর প্রয়োজন হওয়া ~`1.8M` token-এর `2.3×`)। এমনকি `Q4_K_M`-এ (`2.7 GB` ফাইল) ও 64K context-এ quantized INT8 KV cache দিয়েও এটি ইতিমধ্যেই **`9,249 MiB` VRAM** দখল করে — `WebBrain-LingLoop-2-8B-A1.3B`-এর চেয়ে **`1,022 MiB` বেশি** (`8,227 MiB`, এমনকি 128K context ও দুটি concurrent slot-এ), আর multi-turn agent ইতিহাস ফোলার সঙ্গে সঙ্গে স্মৃতি খাড়া চড়ে।

### Compass VLD v6 2B বনাম LiquidAI LFM3-VL-2B: ~2.8 GB VRAM আর 200 ms টার্ন

`Q4_K_M`-এ [`webbrain-one/webbrain-compass-vld-v6-2b-gguf`](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf) ও [`LiquidAI/LFM3-VL-2B-GGUF`](https://huggingface.co/LiquidAI/LFM3-VL-2B-GGUF)-কে সমতুল্যভাবে তুলনা করার জন্য, আমরা দুটি মডেলই একই `llama.cpp` CUDA engine-এ (`32K` context) চালিয়েছি:

- **2.9 GB VRAM-এর নিচে তীব্র গতি:** দুটি `Q4_K_M` checkpoint-ই **`2,887–2,891 MiB` VRAM** (`~2.8 GB`)-এ বসে এবং **`389–460 tok/s`**-এ decode করে, 32টি Turn-1 চেক শেষ করে **`196–211 ms` P50**-এ (Qwen4-এর চেয়ে প্রতি কলে 8× দ্রুত এবং Inkling-2-Mini-এর চেয়ে 110× দ্রুত)।
- **Browser specialization multi-turn রিকভারিকে চালিত করে:** দুটিই frozen Turn-1-এ **`14/32 (43.8%)`** পেলেও, Track B-তে (multi-turn `p2` patch, `z2` zoom, `upload_file` handoff, stale image error) **`Compass VLD v6 2B Q4_K_M` লাফিয়ে `14/24 (58.3%)`-এ যায়**, `LFM3-VL-2B Q4_K_M`-কে (**`10/24 = 41.7%`**) **+16.6 পয়েন্টে** ছাড়িয়ে, `upload-handoff` সওপ করে (`3/3`), এবং অনেক বড় `LingLoop-2 8B`-কেও (`37.5%`) ছাড়িয়ে যায়। Live E2E Vision-এ Compass **`2/12 (16.7%)`**-এ পৌঁছায়, `LFM3-VL-2B Q4_K_M`-এর **`0/12`**-এর বিপরীতে।
- **clarify guard-এ action bias:** মাত্র 2B প্যারামিটার হওয়ায়, অস্পষ্ট `clarify` probe-এ দুটি `Q4_K_M` মডেলই বেশি action-eager থাকে (Compass Turn-1 safety `78.1%`, LFM3 `87.5%`), বড় `35B` checkpoint-এর (`90.6–96.9%`) তুলনায়।

---

## 4. সম্পূর্ণ RTX 5090 হার্ডওয়্যার টেলিমেট্রি ও থ্রুপুট

নিচের প্রতিটি থ্রুপুট সংখ্যা সরাসরি engine log এবং একটি `NVIDIA GeForce RTX 5090` (`32,607 MiB` VRAM)-এ `nvidia-smi` স্যাম্পলিং থেকে এসেছে।

<div class="table-wrap bench">
<table>
<thead><tr>
<th>মডেল</th><th>Engine</th><th class="num">সর্বোচ্চ VRAM</th><th class="num">Prompt Eval / Prefill</th><th class="num">ডিকোড (<code>tok/s</code>)</th>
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

## 5. সারমর্ম ও পুনরুত্পাদনযোগ্যতা

এই benchmark-এর প্রতি-রান সারাংশ, তুলনা টেবিল ও হার্ডওয়্যার টেলিমেট্রি সবকিছু `test/bench/analysis/2026-12-16-v51-vision-benchmark/`-এ সংরক্ষিত হয়েছে, কঠোর তুলনীয়তার জন্য হুবহু একই frozen snapshot-এর বিপরীতে।

### কোন মডেলটি আপনি লোকালি চালাবেন?

- **32 GB VRAM আছে (RTX 5090)?** চালান **`Qwen4-35B-A3B Ultra`** (84.4% Turn-1, 91.7% Scenarios, প্রতি টার্নে `1.7s`-এ 66.7% E2E), আর ঠিক পেছনেই থাকবে **`Qwen3.8-Flash-Next IQ3_S`** যখন fine-detail zoom গুরুত্বপূর্ণ।
- **4–8 GB VRAM আছে বা laptop/browser edge বাজেট?** **`Compass VLD v6 2B Q4_K_M`** মাত্র `2,887 MiB`-এ `~211 ms` প্রতি টার্নে multi-turn browser রিকভারি (`58.3%`) দেয় — **তবে compact VLM-গুলোকে স্পষ্ট confirmation/clarify guardrails-এর সঙ্গে জোড়া দিন**, 2B checkpoint একাই 35B-শ্রেণির safety বিচার বহন করবে বলে আশা না করে।
- **ছোট প্যারামিটার সংখ্যাকে ছোট compute ভুলবেন না:** `Nanbeige4.3-3B` যেমন দেখিয়েছে (`515.3 W`, 65K KV-তে `9,249 MiB` VRAM, AX tree-তে `4.14M` prompt token), একটি 3B dense text মডেল প্রকৃত agent লুপে একটি 2B native VLM বা 8B sparse MoE-এর চেয়ে বেশি বিদ্যুৎ ও VRAM পুড়িয়ে দিতে পারে।
