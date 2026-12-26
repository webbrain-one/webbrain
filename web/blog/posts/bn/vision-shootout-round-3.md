---
title: >
  রাউন্ড 3: Xiaomi MiMo V2.5 ভিশন শুটআউটে প্রবেশ করল — এবং "Unknowns: None" ক্লাবে যোগ দিল
slug: vision-shootout-round-3
sortOrder: 50
date: 2026-05-07
readTime: 7 min read
description: >
  ব্রাউজার এজেন্টের জন্য ভিশন-মডেল বেঞ্চমার্কিংয়ের তৃতীয় রাউন্ড। Xiaomi-এর MiMo-V2.5 — আমাদের রিসার্চ নোটে "প্রত্যাশা জাগায়" বলে চিহ্নিত মডেলটি — একই Google সাইন-ইন স্ক্রিন নিয়ে একই probe-এ বসল। শক্তিশালী OCR, দামি ইমেজ টোকেন, আর ক্যালিব্রেটেট অনিশ্চয়তা নেই।
excerpt: >
  গত সপ্তাহের MiMo স্পেকুলেশন পোস্টের এম্পিরিক্যাল ফলো-আপ। একই probe, একই Google সাইন-ইন স্ক্রিন, একই prompt। IQ3_S-এ MiMo OCR ও স্টেট এক্সট্রাকশনে Qwen 3.6 টিয়ার মতো ফল দেয় — কিন্তু লাল-বর্ডারের অস্পষ্টতা ফ্ল্যাগ না করে Nemotron ও Gemma-র সঙ্গে "Unknowns: None" লেখে। টোকেন খরচ সবচেয়ে দামি বাকেটের সঙ্গে টাই; লেটেন্সি সম্পূর্ণ ভিন্ন ক্লাসে। সঙ্গে probe-এর এমন একটি উন্নয়ন যাতে বড় রিজনিং মডেল ডিফল্ট fetch headers টাইমআউটে আটকে না যায়।
titleTag: >
  রাউন্ড 3: Xiaomi MiMo V2.5 ভিশন শুটআউটে প্রবেশ করল — এবং "Unknowns: None" ক্লাবে যোগ দিল - WebBrain ব্লগ
ogTitle: >
  রাউন্ড 3: Xiaomi MiMo V2.5 বনাম ভিশন শুটআউট — omni-modal ফ্ল্যাগশিপ কি Qwen 3.6-কে সিংহাসনচ্যুত করবে?
ogDescription: >
  IQ3_S-এ MiMo-V2.5 OCR ও স্টেট এক্সট্রাকশনে দারুণ, কিন্তু Nemotron ও Gemma-র সঙ্গে 'Unknowns: None' ক্লাবে যোগ দিল। টোকেন খরচ Qwen 27B-dense-এর সঙ্গে টাই — সবচেয়ে দামি বাকেট। স্পেকুলেশন পোস্টের মুখোমুখি এম্পিরিক্যাল সংখ্যা।
twitterTitle: >
  রাউন্ড 3: Xiaomi MiMo V2.5 ভিশন শুটআউটে প্রবেশ করল
twitterDescription: >
  OCR-এ শক্তিশালী, অনিশ্চয়তায় দুর্বল, টোকেনে দামি। MiMo স্পেকুলেশন পোস্টের এম্পিরিক্যাল ফলো-আপ।
keywords:
  - MiMo V2.5
  - Xiaomi MiMo
  - vision model benchmark
  - browser agent
  - llama.cpp vision
  - IQ3_S quantization
  - calibrated uncertainty
  - Qwen 3.6 vs MiMo
  - multimodal model
  - omni-modal
  - reasoning model
  - undici headers timeout
  - vision probe
tags:
  - MiMo V2.5
  - Xiaomi MiMo
  - Qwen 3.6
html: true
lede: >
  এক সপ্তাহ আগে আমরা [Xiaomi-এর MiMo V2.5 নিয়ে একটি রিসার্চ নোট](/blog/mimo-v25-pro-vs-flash) লিখেছিলাম, যেখানে একে WebBrain-এর জন্য প্রতিশ্রুতিশীল প্রার্থী বলা হয়েছিল — ডিজাইন থেকেই multimodal, দীর্ঘ কনটেক্সট, ভেন্ডরের বেঞ্চমার্ক শক্তিশালী। এই পোস্টটি সেই এম্পিরিক্যাল ফলো-আপ: [রাউন্ড 2](/blog/vision-shootout-round-2)-এর একই probe, একই Google সাইন-ইন স্ক্রিন, একই prompt। বেশিরভাগ অক্ষেই স্পেকুলেশন মাটি টিকেছিল। যে একটি অক্ষ ব্রাউজার এজেন্ট সবচেয়ে বেশি মূল্য দেয়, সেই অক্ষে MiMo ভুল ক্লাবে যোগ দিল।
---

## সেটআপ, আবার

repo-তে সেই একই `test/vision-probe.mjs`, WebBrain-এর ভিশন sub-call-এর সঙ্গে যে ৬-সেকশনের স্ট্রাকচার্ড ক্যাপশন prompt আসে সেটিও একই, ছবিটিও একই (Google সাইন-ইন, ফোকাসড পাসওয়ার্ড ফিল্ড, লাল এরর বর্ডার, আর ছোট chevron-সহ ইমেইল chip)। MiMo-V2.5-কে `llama.cpp`-তে (`localhost:8080`) **IQ3_S**-এ লোড করা হয়, ~3.0 bpw-তে মোট 308B প্যারামিটার — যে মেশিনে আমরা পরীক্ষা করেছি সেই মেশিনে ধারণক্ষমতার দিক থেকে সবচেয়ে ছোট যৌক্তিক quant। চালানো হয় `chat_template_kwargs.enable_thinking: false` এবং `think: false` এবং `thinking: false` দিয়ে; MiMo তার একটি মেনে চলে এবং ভিশন কলের সময় কোনো reasoning token বের করে না।

## probe উন্নয়নের পাশ কাটা পথ

প্রথম চেষ্টায়: `UND_ERR_HEADERS_TIMEOUT`। Node-এর `fetch` (undici) রেসপন্স headers-এর জন্য সর্বোচ্চ ৫ মিনিট অপেক্ষা করে, তারপর হাল ছেড়ে দেয়। multimodal prefill-সহ একটি 308B-IQ3_S মডেলের ক্ষেত্রে শুধু prompt-eval-ই সেই সীমা পেরিয়ে যেতে পারে — প্রথম generated token না আসা পর্যন্ত সার্ভার headers বের করে না, আর প্রথম generated token আসে ইমেজ embedding-এর পরে এবং এমন একটি quant-এ কয়েক হাজার টোকেনের prefill শেষ হওয়ার পর, যার bottleneck হলো মেমরি ব্যান্ডউইথ।

দুই লাইনের সমাধান: `fetch` বাদ দিয়ে সরাসরি `node:http` ব্যবহার, যার কোনো ডিফল্ট headers timeout নেই। সেখানে হাত দেওয়ার সুবাদে probe-এ যুক্ত হয় streaming output (ফলে টোকেন আসার সঙ্গে সঙ্গে আপনি দেখতে পান, ঝুলে থাকা একটি process-এর দিকে তাকিয়ে থাকার বদলে), আলাদা `reasoning_content` ক্যাপচার (MiMo ও DeepSeek-R1 পরিবার তাদের নিজস্ব চ্যানেলে reasoning delta বের করে, দৃশ্যমান আউটপুট থেকে আলাদা), এবং `timings`-এর একটি রিডআউট যা সার্ভার সাপোর্ট করলে prompt-eval ও predict-এর tokens-per-second দেখায়। এখন repo-র probe এগুলোর সবই স্বয়ংক্রিয়ভাবে সামলানো — কোনো flag নেই, কোনো সার্জারি নেই।

এটি সেই ধরনের বিষয় যেটি রাউন্ড 2-এর পোস্ট future work হিসেবে তুলে ধরেছিল: *"behavior X-এর কতটা মডেল থেকে আসে আর কতটা engine / quant থেকে?"* probe-কে দুটো বিষয়েই সৎ হতে হবে। এখন সে সৎ।

## MiMo যা ঠিক করেছে

OCR ও স্টেট এক্সট্রাকশন Qwen 3.6 টিয়ার মধ্যে পড়ল, আর পড়ার জন্য এটিই সঠিক টিয়ার:

- **দৃশ্যমান সব 12টি string**, হুবহু, `esokullu@gmail.com`-সহ কোনো character drift ছাড়াই। Qwen 3.5/3.6-এর সমান fidelity — Gemma-র `esokullullu`-জাতীয় OCR ভুলের চেয়ে উল্লেখযোগ্যভাবে ভালো।
- **লাল এরর স্টেট**: বর্ডার, এক্সক্লামেশন আইকন এবং "Enter a password" বার্তাটি একসঙ্গে তুলে ধরে — পুরো ভিজ্যুয়াল ট্রিপল, শুধু একটি নয়।
- **অনুমানকৃত semantic blocker**: "password field is empty and showing an error state... requires a password to proceed." একজন planner-এর জন্য সঠিক ফ্রেমিং।
- **পেজের উদ্দেশ্য**: "Google account password verification page." এক লাইনে, সঠিক। কোনো ফুলকোপি নেই।

## টেবিলে MiMo যেখানে এল

### ইমেজ টোকেন খরচ: সবচেয়ে দামি বাকেটের সঙ্গে টাই

- Gemma 4-31B: 574
- Nemotron Omni 30B: 3636
- Qwen 3.6-35B-A3B: 4374
- Qwen 3.6-27B dense: 5570
- **MiMo V2.5 IQ3_S: 5557** — প্রায় হুবহু টাই Qwen 27B-dense-এর সঙ্গে

MiMo-র ভিশন এনকোডার (এই রেজল্যুশনে Qwen2.5-VL-থেকে-আসা একটি patch tokenizer) Qwen 27B-dense-এর সঙ্গে একই দামি ব্র্যাকেটে পড়ে। Gemma-র 574-এর ~9.7×, Nemotron-এর চেয়ে ~53% বেশি। আপনি যদি হোস্টেড এন্ডপয়েন্টে প্রতি ইমেজ টোকেনের জন্য পেমেন্ট করেন, তাহলে এই বোর্ডে MiMo ও Qwen-dense পরিবারই সবচেয়ে দামি অপশন।

### লেটেন্সি: আটকে আছে quant-এর কারণে

সম্পূর্ণ ঠান্ডা KV cache-এ, 27-token prompt-এর জন্য text-only TTFB ছিল 93 সেকেন্ড — এই হার্ডওয়্যারে 308B IQ3_S চালানোর ক্ষেত্রে এটিই ফ্লোর, আর এখানে যেটা কথা বলছে সেটা মডেল/quant, engine নয়। prompt একবার cache হলে (`cached_tokens: 5553` / 5557, warm run-এ) ভিশন কল 61 সেকেন্ডে 209টি completion token ফেরত দেয়। ঠান্ডা cache-এর ভিশন পরিমাপ পরিষ্কারভাবে করা যায়নি, কারণ প্রথম চেষ্টাটি timeout-এ পড়ে গিয়েছিল; তবে prompt-eval rate ও prompt size থেকে এক্সট্রাপোলেট করলে ঠান্ডা multimodal-এর জন্য দুই মিনিটের বেশি কিছু প্রত্যাশা করা যায় — ডিফল্ট `fetch` headers টাইমআউটে আটকানোর জন্য তা যথেষ্ট, আর ঠিক সেটাই ঘটেছিল।

তুলনার জন্য, রাউন্ড 2-এ একই হার্ডওয়্যারে Qwen 3.6-35B-A3B-এর end-to-end সময় ছিল 5.3s। IQ3_S-এ MiMo লেটেন্সির অন্য ক্লাসে।

### Affordance শ্রেণিবিন্যাস: dropdown মিস

ইমেইল chip-টি — `esokullu@gmail.com`, ছোট একটি chevron সহ — গঠনগতভাবে একটি dropdown। MiMo §2-তে টেক্সট ঠিকভাবে ধরেছে, কিন্তু §3-তে chip-টিকে input হিসেবে শ্রেণিবদ্ধ করেনি:

```
3) Inputs:
    - Password field: label "Enter your password", placeholder empty,
      current value empty, focused/disabled: focused
      (red border indicates error state).
    - Checkbox: label "Show password", unchecked.
```

Gemma, Qwen 27B-dense ও Qwen 3.6-A3B-এর সঙ্গে একই মিস (শেষটি chevron-কে শুধু বন্ধনীতে উল্লেখ করেছিল)। Nemotron-এর চেয়ে খারাপ, যেটি এ পর্যন্ত একমাত্র মডেল যে §3-তে স্পষ্টভাবে `Type: dropdown` লিখেছে। যে planner clickable input খুঁজতে §3 স্ক্যান করে, তার কাছে এটিই হলো "এখানে আমি অন্য অ্যাকাউন্ট বেছে নিতে পারি" বনাম "ইমেইলটা শুধু একটি শিরোনাম" — ব্রাউজার এজেন্টের জন্য সঠিক ফ্রেমিংটি Nemotron-এর।

### "Unknowns: None" মিস

prompt-এর সেকশন 6 হুবহু:

> If you cannot read something clearly, say so. Do not guess numbers, names, or identifiers.

পাসওয়ার্ড ফিল্ডের লাল বর্ডার সত্যিই অস্পষ্ট: Material-স্টাইলের কম্পোনেন্টে focus ring এবং validation error — দুটোতেই একই রঙের ব্যবহার হয়, আর কাজে নামার আগে planner-এর জানা দরকার সে কোনটি দেখছে। রাউন্ড 2-এর মূল ফলাফল ছিল যে **এই অস্পষ্টতা যে ফ্ল্যাগ করেছে, সেই একমাত্র মডেল Qwen 3.6-35B-A3B** — সে স্পষ্টভাবেই বলেছিল "border could mean focus, could mean error; cross-check with DOM."

MiMo লিখল:

```
6) Unknowns: None.
```

তাই MiMo যোগ দিল Nemotron, Qwen 27B-dense, Gemma 4-E2B ও Gemma 4-31B-এর সঙ্গে — "কিছু ফ্ল্যাগ করার থাকলেও None লেখে" সেই ক্লাবে। রাউন্ড 2-এ যুক্তি দেখানো হয়েছিল যে ব্রাউজার এজেন্টের ক্ষেত্রে বাকি সবকিছুই নির্ধারণ করে এই বুলেটটি — affordance মিস accessibility tree দিয়ে ভরাট করা যায়, OCR মিস DOM cross-check দিয়ে ভরাট করা যায়, কিন্তু অতিরিক্ত আত্মবিশ্বাস কাঠামোগতভাবে অ-ভরাটযোগ্য। §6 ছাড়া মডেলের ধারণাই হয়ে যায় ground truth, আর সেই ground truth-এর মধ্যে ঢুকে যায় মডেল যা কিছু hallucinate করেছে।

## স্পেকুলেশন, পুনর্বিবেচনা

[Pro vs Flash পোস্ট](/blog/mimo-v25-pro-vs-flash) ছিল একটি রিসার্চ নোট: ভেন্ডরের বেঞ্চমার্ক শক্তিশালী দেখাচ্ছিল, omni-modal অবস্থান WebBrain-এর স্ক্রিনশট-বহুল লুপের সঙ্গে মেলে, আর সুপারিশ ছিল একটি opt-in routing flag-এর আড়ালে MiMo-কে যোগ করা এবং সিদ্ধান্ত eval harness-কে ছেড়ে দেওয়া। এম্পিরিক্যালভাবে:

- **"ডিজাইন থেকেই multimodal" প্রমাণিত হয়েছে।** OCR ও স্টেট এক্সট্রাকশন বাস্তব, তাত্ত্বিক নয়।
- **দীর্ঘ কনটেক্সটের দাবিগুলো এই probe-এ পরীক্ষা করা হয়নি** — এটি একটি single-screenshot বেঞ্চমার্ক, agent-trace replay নয়। সেখানে আমরা আসব।
- **শক্তিশালী বেঞ্চমার্কের ভঙ্গিমা ক্যালিব্রেটেট অনিশ্চয়তায় রূপান্তরিত হয়নি।** ঐতিহ্যবাহী VLM বেঞ্চমার্কের সঙ্গে যেসব সেকশন ওভারল্যাপ করে — দৃশ্যমান টেক্সট ও স্টেট এক্সট্রাকশন — সেগুলোতে MiMo দারুণ। §6-এর honest-uncertainty বুলেটটি কোনো স্ট্যান্ডার্ড বেঞ্চমার্কের মধ্যে নেই, এবং তা স্পষ্ট দেখা যাচ্ছে।

এগুলোর কোনোটিই MiMo-কে বাদ দেয় না — কিন্তু "ব্রাউজার-এজেন্ট ভিশনের জন্য কি আমরা ডিফল্টভাবে এর দিকে route করব?" প্রশ্নের উত্তর হলো না, IQ3_S-এ নয়, ক্যালিব্রেটেট অনিশ্চয়তার অক্ষে নয়। একই VRAM ব্র্যাকেটে Qwen 3.6-35B-A3B সেই মেট্রিকেই একে হারায়, যেটি সবচেয়ে বেশি গুরুত্বপূর্ণ।

## কোয়ান্টাইজেশনের সতর্কতা — রাউন্ড 2-এর সেই একই, এবার একটি ডেটা পয়েন্টসহ

রাউন্ড 2 শেষ হয়েছিল একটি প্রশ্ন নিয়ে: *"বিশেষভাবে Qwen 3.6-35B-A3B-এর ক্ষেত্রে: তার ক্যালিব্রেটেট-অনিশ্চয়তা আচরণ বজায় রাখা সবচেয়ে ছোট quant কোনটি? কোন বিন্দুতে §6 আবার 'None'-এ ধসে পড়ে?"*

IQ3_S-এ MiMo আমাদের একটি ভাই-ডেটা পয়েন্ট দেয়: **308B মডেলে 3.0 bpw-তে §6 ধসে পড়ে।** MiMo-র Q4_K_M, Q6_K, Q8_0 বা BF16 ভিন্ন আচরণ করবে কি না, তা আমরা এখনও জানি না। এই তালিকার অন্য কোনো মডেলের জন্য সংশ্লিষ্ট quant-vs-§6 কার্ভও আমরা জানি না। রান করার জন্য স্টোরেজ ও ধৈর্য হাতে এলে probe এই কার্ভ ম্যাপ করা সহজ করে দেয়। খোলা প্রশ্ন, বাস্তব ফলো-আপ।

## সম্পূর্ণ টেবিল, হালনাগাদ

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S |
| --- | --- | --- | --- | --- | --- | --- |
| আর্কিটেকচার | Dense, ~2B | Dense 31B | Dense 27B | MoE 35B / ~3B সক্রিয় | MoE 30B / ~3B সক্রিয় | MoE 308B (omni) |
| ইঞ্জিন | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S |
| লেটেন্সি (গরম) | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> |
| ঠান্ডা TTFB (শুধু টেক্সট) | — | — | — | — | — | <span class="lose">93s / 27t</span> |
| Prompt টোকেন (ইমেজ) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> | <span class="lose">5557</span> |
| ইমেইল chip OCR | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| দৃশ্যমান সব 12টি string | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 (ইমেইল §3-তে চলে গেছে)</span> | <span class="win">12</span> |
| Affordance: chip = dropdown | <span class="lose">মিস</span> | <span class="lose">মিস</span> | <span class="lose">মিস</span> | <span class="meh">বন্ধনীতে</span> | <span class="win">স্পষ্ট <code>Type: dropdown</code></span> | <span class="lose">মিস</span> |
| লাল এরর স্টেট | <span class="lose">মিস</span> | শুধু টেক্সট | <span class="win">বর্ডার + আইকন + টেক্সট</span> | <span class="win">বর্ডার + আইকন + টেক্সট + ফ্ল্যাগ</span> | <span class="win">বর্ডার + আইকন + টেক্সট</span> | <span class="win">বর্ডার + আইকন + টেক্সট</span> |
| অনুমানকৃত blocker | <span class="lose">না</span> | না | <span class="win">হ্যাঁ</span> | <span class="win">হ্যাঁ</span> | <span class="win">হ্যাঁ</span> | <span class="win">হ্যাঁ</span> |
| সৎ "Unknowns" §6 | <span class="lose">না</span> | <span class="lose">না</span> | <span class="lose">না</span> | <span class="win">হ্যাঁ — একমাত্র মডেল</span> | <span class="lose">না</span> | <span class="lose">না</span> |
| বহুভাষিক | দুর্বল | আংশিক | <span class="win">native</span> | <span class="win">native</span> | <span class="lose">শুধু ইংরেজি</span> | <span class="win">native (এখানে পরীক্ষা করা হয়নি)</span> |

## রায়

**সেলফ-হোস্টেড ব্রাউজার-এজেন্ট ভিশনের জন্য পছন্দ এখনও Qwen 3.6-35B-A3B**। রাউন্ড 2-এর যুক্তি — সবচেয়ে দ্রুতগতির, ক্যালিব্রেটেট অনিশ্চয়তা থাকা একমাত্র মডেল, বহুভাষিক, কনজিউমার হার্ডওয়্যারে ধরে যায় — রাউন্ড 3-এর পরেও অপরিবর্তিত টিকে আছে। IQ3_S-এ MiMo V2.5 মধ্যসারির: টোকেন খরচে এবং আউটপুট মানের প্রায় তুলনীয় Qwen 27B-dense-এর সঙ্গে, কিন্তু অনেক ভারী লেটেন্সি ক্লাসে এবং সেই ক্যালিব্রেশন ছাড়া, যেটি A3B ভ্যারিয়েন্টকে বিশেষ করে তোলে। এটি একটি বাস্তব মডেল, একটি probe-এর ওপর, যেটি তার training distribution সম্ভবত প্রত্যাশা করেনি।

### যেসব ক্ষেত্রে MiMo তবুও যৌক্তিক

- আপনাকে MiMo-র দাবিকৃত omni-modal কভারেজ চাই (audio + video + image), শুধু স্ট্যাটিক স্ক্রিনশট নয়।
- আপনাকে multi-step agent trace-এ MiMo-র দীর্ঘ-কনটেক্সট রিজনিং আচরণ চাই — এই probe single-shot, সে বিষয়ে কিছু বলতে পারে না।
- আপনি বেশি উচ্চমানের quant (Q4_K_M বা তার ঊর্ধ্বে) চালাতে রাজি, যাতে জানা যায় বেশি precision-এ §6 ক্যালিব্রেশন ফিরে পায় কি না। এখনও জানি না। probe খুঁজে বের করা সহজ করে দেয়।

ব্রাউজার-এজেন্ট লুপের ভেতরের নিবেদিত single-screenshot ভিশন sub-call-এর জন্য IQ3_S-এর উত্তর: এখনও নয়। Pro vs Flash পোস্টের স্পেকুলেটিভ routing লেয়ারের জন্য — opt-in রাখুন, অনিশ্চয়তা হলে এর দিকে উন্নীত করুন, কিন্তু ডিফল্ট বানাবেন না।

## পরে যা

- **MiMo-র জন্য quant সিঁড়ি।** IQ3_S → Q4_K_M → Q6_K → Q8_0। কোনো বিন্দুতে কি §6 ক্যালিব্রেশন ফিরে পায়, না এটি মডেল-স্তরের আচরণ, quant-এর artefact নয়?
- **Qwen 3.6-35B-A3B-এর জন্য সেই একই সিঁড়ি।** রাউন্ড 2-এর খোলা প্রশ্ন — কোন bpw-তে ক্যালিব্রেটেট-অনিশ্চয়তা আচরণ আবার "None"-এ ধসে পড়ে? যিনি কম VRAM বাজেটে মডেল ফিট করতে চান, তাঁর কাছে ফ্লোর জানা কাজে লাগবে।
- **বহুভাষিক স্ক্রিনশট।** কাগজে-কলমে MiMo বহুভাষিক; Turkish, Spanish বা Chinese পেজে আমরা এখনও পরীক্ষা করিনি। রাউন্ড 2 এই অক্ষে Nemotron-কে বাদ দিয়েছিল, WebBrain ব্যবহারকারীরা কোনো বেঞ্চমার্ক দেখার আগেই; MiMo এখানে ঘুরে দাঁড়াতে পারে।
- **সঠিক পরিমাপসহ cold-start।** এই হার্ডওয়্যারে ঠান্ডা multimodal লেটেন্সি একটি বাস্তব সংখ্যা, যেটি আমাদের এক্সট্রাপোলেট নয়, প্রকাশ করা উচিত।

probe যেখানে আছে সেখানেই থাকে — তিন লাইন, extension-এর প্রকৃত sub-call-এর আয়না-সদৃশ মিল:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>পদ্ধতিগত সতর্কতা, আবারও।</strong> একটি স্ক্রিনশট, একটি quant, একটি engine। probe হলো যেসব পেজ ও quant নিয়ে আপনি সত্যিই সোচ্চার, সেগুলোতে মডেল তুলনা করার সবচেয়ে সস্তা উপায় — কিন্তু একটি মাত্র Google সাইন-ইন স্ক্রিন যেকোনো browser-agent workload-এর জন্য সাধারণীকরণযোগ্য নয়। কোনো মডেল এখানে পাস করে Stripe-এর একটি ড্যাশবোর্ডে ব্যর্থ হলে, routing policy-তে যুক্ত করার আগে সেটা জানা দরকার।
</div>
