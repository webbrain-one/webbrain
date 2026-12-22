---
title: >
  WebBrain-এর জন্য Gemma 4 12B QAT যথেষ্ট দ্রুত, তবে Qwen 3.5 9B এখনও সামান্য ভালো route করে
slug: gemma-4-12b-qat-planner-benchmark
sortOrder: -5
date: 2026-06-20
readTime: 6 min read
description: >
  আমরা google/gemma-4-12B-it-qat-w4a16-ct-কে vLLM-এর মাধ্যমে concurrency 8-এ WebBrain-এর ফ্রোজেন first-tool-call browser-agent harness-এর বিপরীতে পরীক্ষা করেছি, তারপর আগের লোকাল-মডেল পোস্টগুলোতে ব্যবহৃত একই vision probe চালিয়েছি।
excerpt: >
  Gemma 4 12B QAT একটি অত্যন্ত দ্রুত লোকাল WebBrain planner হিসেবে আবির্ভূত হয়েছে: 92/100 বিশ্লেষিত কল, 14% এক্স্যাক্ট, 33% টুল-নাম মিল, প্রতি রিকোয়েস্টে 0.43s মিডিয়ান, এবং কাজ করা কিন্তু অসম্পূর্ণ একটি vision probe।
titleTag: >
  Gemma 4 12B QAT WebBrain planner benchmark - WebBrain ব্লগ
ogTitle: >
  Gemma 4 12B QAT একটি দ্রুত লোকাল WebBrain planner
ogDescription: >
  12B QAT Gemma রান পুরোনো Gemma 4 12B Coder Fable5 Composer 2.5 ফলাফলকে ছাড়িয়ে যায়, তবে routing-এর মানের দিক থেকে Qwen 3.5 9B-এর এখনও সামান্য এগিয়ে থাকা রয়েছে।
twitterTitle: >
  Gemma 4 12B QAT WebBrain planner benchmark
twitterDescription: >
  vLLM-এ Gemma 4 12B QAT-এর জন্য 92 বিশ্লেষিত কল, 14 এক্স্যাক্ট first-action, 0.43s মিডিয়ান এবং মিশ্র ফলাফলের vision probe।
keywords:
  - WebBrain
  - Gemma 4
  - Gemma 4 12B
  - QAT
  - vLLM
  - local LLM
  - browser agent
  - tool calling
  - Qwen 3.5 9B
tags:
  - Gemma 4
  - QAT
  - Qwen 3.5 9B
lede: >
  আমরা **google/gemma-4-12B-it-qat-w4a16-ct**-কে 8000 পোর্টে চলমান লোকাল vLLM সার্ভারে WebBrain-এর ফ্রোজেন first-tool-call planner harness-এর মাধ্যমে চালিয়েছি। ফলাফলটি একটি কাজের মিডল টিয়ার: পুরোনো Gemma 4 12B Coder Fable5 Composer 2.5 রান থেকে অনেক দ্রুত এবং routing-এ বেশি শক্তিশালী, কিন্তু কঠোর first-action মানের দিক থেকে Qwen 3.5 9B-এর চেয়ে এখনও সামান্য পিছিয়ে।
---

## আমরা কী চালিয়েছি

লাইভ vLLM সার্ভার যা রিপোর্ট করেছে:

```text
model id: gemma-4-12b
root: google/gemma-4-12B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

planner কমান্ডটি ছিল সাম্প্রতিক Gemma 4 31B QAT পোস্টে ব্যবহৃত একই ফ্রোজেন legacy harness, একটি গুরুত্বপূর্ণ পরিচালনাগত পার্থক্য বাদে: এই রানটিতে concurrency 8 ব্যবহার করা হয়েছে, কারণ এই vLLM instanceটি বর্তমানে আটটি সমান্তরাল রিকোয়েস্টের অনুমতি দেওয়ার জন্য কনফিগার করা।

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model gemma-4-12b \
  --tag 2026-06-20-vllm-12b-qat \
  --concurrency 8 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating
```

অর্থাৎ 100টি single-turn browser-agent prompt, 23 মে-এর Claude Sonnet 4.6 WebBrain system prompt ও 41-tool schema, legacy text-call compatibility, OpenAI-এর নেটিভ `tools` ফিল্ড ছাড়া, এবং একসাথে সর্বোচ্চ আটটি সক্রিয় রিকোয়েস্ট।

পরিষ্কার rerunটি 7.7 সেকেন্ড wall time-এ সব 100টি কেস ট্রান্সপোর্ট এরর ছাড়াই সম্পন্ন করেছে। নিচের latency সংখ্যাগুলো এখনও কেস-প্রতি রেসপন্স latency, wall time-কে 100 দিয়ে ভাগ করা নয়।

ফলাফলের ফাইল:

```text
test/llm/results/2026-06-20-vllm-12b-qat_chrome_gemma-4-12b_frozen
```

## ফলাফল

| মেট্রিক | Gemma 4 12B QAT w4a16 |
| --- | ---: |
| সম্পন্ন কেস | 100/100 |
| ট্রান্সপোর্ট এরর | 0 |
| বিশ্লেষিত কল | 92/100 |
| প্রথম কলের এক্স্যাক্ট মিল | 14/100 |
| টুল-নাম মিল | 33/100 |
| গড় latency | 0.52s |
| মিডিয়ান latency | 0.43s |
| p95 latency | 0.73s |
| সবচেয়ে ধীর কেস | 2.70s |
| benchmark wall time | concurrency 8-এ 7.7s |

মডেলটি সিদ্ধান্তে দৃঢ়: মাত্র আটটি no-tool উত্তর, এবং চূড়ান্ত রানে কোনো রিকোয়েস্ট ব্যর্থ হয়নি। তবুও এতে লোকাল planner-দের পরিচিত অভ্যাস রয়ে গেছে: কাজ করার আগে পৃষ্ঠা অতিরিক্ত পড়ে নেওয়া — 43টি কেসে প্রথম tool ছিল `get_accessibility_tree`।

## কাছের লোকাল-মডেল টেবিল

12B QAT রানের জন্য এটিই সবচেয়ে কাজের তুলনা-টিয়ার। টেবিলটি আগের QAT benchmark-এর একই কঠোর `idealFirstToolCall` স্কোরিং ব্যবহার করে, সেই সঙ্গে পুরোনো লোকাল লিডারবোর্ডে ব্যবহৃত Sonnet-reference tool-name alignment-ও।

| মডেল | সার্ভিং পাথ | বিশ্লেষিত কল | এক্স্যাক্ট | নাম | Sonnet মিল | Sonnet টুল সহ | মিডিয়ান | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | vLLM QAT | 95/100 | 19% | 37% | 77.0% | 78.3% | 0.55s | 1.07s |
| Qwen 3.5 9B | vLLM int4 AutoRound | 90/100 | 15% | 35% | 70.0% | 69.6% | 0.91s | 1.65s |
| Gemma 4 12B QAT w4a16 | vLLM QAT, c=8 | 92/100 | 14% | 33% | 67.0% | 67.4% | 0.43s | 0.73s |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `llama.cpp Q4_K_M` | 94/100 | 9% | 26% | 61.0% | 62.0% | 1.91s | 2.81s |

পরিষ্কার পড়া:

- **Qwen 3.5 9B**-এর বিপরীতে, Gemma 4 12B QAT দ্রুত এবং এর দুটি বেশি বিশ্লেষিত কল আছে, কিন্তু কঠোর action-এর মানের দিক থেকে Qwen এখনও জয়ী, সামান্য ব্যবধানে: +1 এক্স্যাক্ট মিল, +2 টুল-নাম মিল, এবং +3 Sonnet-reference পয়েন্ট।
- **Gemma 4 12B Coder Fable5 Composer 2.5**-এর বিপরীতে, QAT মডেলটিই ভালো browser-agent planner: +5 এক্স্যাক্ট মিল, +7 টুল-নাম মিল, +6 Sonnet-reference পয়েন্ট, এবং প্রায় 4.4x কম মিডিয়ান latency।
- **Gemma 4 31B QAT**-এর বিপরীতে, 12B মডেলটি স্পষ্টতই ছোট টিয়ার। এই concurrency-8 রানে এটি দ্রুত, কিন্তু 31B মডেলের মানের প্রকৃত এগিয়ে থাকা রয়েছে: +5 এক্স্যাক্ট মিল, +4 টুল-নাম মিল, এবং +10 Sonnet-reference পয়েন্ট।

তাই 12B QAT checkpoint নতুন লোকাল routing লিডার নয়। এটিই ভালো ছোট Gemma planner।

## concurrency 8 কী বদলায়

রানটি ইচ্ছাকৃতভাবে saturated করা হয়েছিল। `--concurrency 8` দিয়ে harness একসাথে সর্বোচ্চ আটটি chat-completion রিকোয়েস্ট চালু রাখে, তাতেই পুরো 100-কেস replay 7.7 সেকেন্ডে শেষ হয়েছে এবং সাধারণ WebBrain browser loop-এর চেয়ে GPU utilization বেশি দেখাচ্ছে।

এটি throughput পরীক্ষার জন্য কাজের, কিন্তু একটি ইন্টারঅ্যাক্টিভ extension tab সাধারণত এভাবে আচরণ করে না। প্রোডাক্টের অনুভূতির জন্য কেস-প্রতি মিডিয়ান latency বেশি গুরুত্বপূর্ণ: এখানে 0.43s আরামদায়কভাবে ইন্টারঅ্যাক্টিভ। সার্ভার সাইজিং-এর জন্য wall time গুরুত্বপূর্ণ: সমান্তরাল prompt ব্যাচ করার সময় vLLM ফ্রোজেন replayটি খুব দ্রুত শেষ করে ফেলতে পারে।

## Vision probe

Google-এর password-verification স্ক্রিনশটের একই স্থির ছবিটি `test/vision-probe.mjs`-এর মাধ্যমে পাঠানো হয়েছিল:

```bash
node test/vision-probe.mjs \
  test/fixtures/google-signin-password-error.jpg \
  http://127.0.0.1:8000 \
  gemma-4-12b
```

সময়:

| vision probe মেট্রিক | মান |
| --- | ---: |
| TTFT | 1.90s |
| মোট সময় | 3.49s |
| prompt token | 595 |
| completion token | 176 |

যা ঠিক ছিল:

- Google অ্যাকাউন্টের password verification পৃষ্ঠা,
- password ফিল্ড ও খালি মান,
- "Show password" checkbox,
- "Try another way" ও "Next" অ্যাকশন,
- লাল password error state এবং "Enter a password" টেক্সট।

যা মিস করেছে:

- এটি `esokullu@gmail.com`-কে ভুল পড়ে `ewakullu@gmail.com` লিখেছে।
- এটি তবুও `Blockers: None` লিখেছে, যদিও verification স্ক্রিনে খালি password ফিল্ড স্পষ্টভাবে অগ্রগতি আটকাচ্ছে।

এতে vision ফলাফলটি page-state সচেতনতার জন্য ব্যবহারযোগ্য, কিন্তু identifier-সংবেদনশীল routing-এর জন্য যথেষ্ট পরিষ্কার নয়। Qwen 3.5 9B-এর আগের vision রানের তুলনায় Gemma 12B QAT endpoint image token-এ অনেক সস্তা এবং end-to-end দ্রুত, কিন্তু Qwen-এর UI OCR ও account-chip শ্রেণিবিন্যাস এখনও বেশি শক্তিশালী। Gemma 4 31B QAT-এর তুলনায় মোট সময় প্রায় একই, কিন্তু 12B মডেলটি অ্যাকাউন্টের স্ট্রিংটি হারায়।

## এটি কী বদলায়

31B মডেলটি যখন খুব বড় এবং পুরোনো 12B Coder build যখন বিকল্প, তখন Gemma 4 12B QAT এখন আমার ব্যবহার করার মতো লোকাল Gemma ফলাফল। first-action routing-এর দিক থেকে সেই Coder রানের চেয়ে এটি উল্লেখযোগ্যভাবে ভালো এবং এতটাই দ্রুত যে browser loop-এর তাত্ক্ষণিক মনে হওয়া উচিত।

এটি পরিষ্কার routing প্রোফাইলসহ ছোট লোকাল planner হিসেবে Qwen 3.5 9B-এর জায়গা নিতে পারে না। সংরক্ষিত replay-টিতে Qwen এখনও সামান্য ভালো first-tool বেছে নেয়। Gemma 4 12B QAT বেছে নেওয়ার কারণ হলো গতি, Gemma-পরিবারের ধারাবাহিকতা, এবং কাজ করা একটি low-token vision path। Qwen 3.5 9B বেছে নেওয়ার কারণ হলো ভালো affordance/OCR আচরণ এবং first-action-এর মানের দিকে সামান্য কিন্তু প্রকৃত এগিয়ে থাকা।
