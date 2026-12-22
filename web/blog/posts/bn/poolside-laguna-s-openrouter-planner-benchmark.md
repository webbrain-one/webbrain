---
title: >
  Poolside Laguna S 2.1 উচ্চ-রিজনিং অনুরোধে 71% এ পৌঁছায়, তবুও Hy3-এর পেছনে থাকে
slug: poolside-laguna-s-openrouter-planner-benchmark
sortOrder: -90
date: 2026-07-21
readTime: 9 min read
description: >
  Poolside-এর Laguna S 2.1 প্রকাশিত দুটি SWE বেঞ্চমার্কে Hy3-কে এবং Terminal-Bench 2.1-এ MiniMax M3-কে ছাড়িয়ে যায়। WebBrain-এর ডিফল্ট ফ্রোজেন প্ল্যানার রানে এ 65% স্কোর করে এবং OpenRouter-এর উচ্চ-রিজনিং অনুরোধে 71%, তবুও Hy3 ও M3-এর নিচে।
excerpt: >
  Laguna S 2.1, Laguna XS-এর চেয়ে অনেক বেশি পরিচ্ছন্ন এবং OpenRouter-এ অসাধারণ সস্তা। একটি উচ্চ-রিজনিং অনুরোধ Sonnet সংলাপন 65% থেকে 71%-এ তুলে দেয়, কিন্তু পার্স হওয়া টুল কল 86 থেকে 78-এ কমে যায় এবং তবুও Hy3 বা MiniMax M3-কে ধরতে পারে না।
titleTag: >
  Poolside Laguna S 2.1 OpenRouter WebBrain প্ল্যানার বেঞ্চমার্ক - WebBrain ব্লগ
ogTitle: >
  উচ্চ-রিজনিং অনুরোধে WebBrain-এ Laguna S 2.1 71% এ পৌঁছায়
ogDescription: >
  Poolside Laguna S 2.1 ডিফল্ট রিজনিং-এ 65% এবং উচ্চ-প্রচেষ্টা অনুরোধে 71% স্কোর করেছে। এ দ্রুত ও সস্তা, কিন্তু দ্বিতীয় রানটি no-tool আউটপুটও বাড়িয়ে দেয়।
twitterTitle: >
  Poolside Laguna S 2.1 WebBrain প্ল্যানার বেঞ্চমার্ক
twitterDescription: >
  Laguna S 2.1: ডিফল্টে 65% Sonnet সংলাপন, উচ্চ-রিজনিং অনুরোধে 71%। M3-এর চেয়ে অনেক সস্তা ও দ্রুত, কিন্তু no-tool ট্রেড-অফ নিয়ে তবুও Hy3/M3-এর নিচে।
keywords:
  - WebBrain
  - Poolside
  - Laguna S 2.1
  - OpenRouter
  - Tencent Hy3
  - MiniMax M3
  - Inkling
  - open-weight model
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Poolside
  - Laguna S 2.1
  - Tencent Hy3
  - MiniMax M3
lede: >
  [Poolside-এর Laguna S 2.1 প্রকাশ](https://poolside.ai/blog/introducing-laguna-s-2-1) একটি আকর্ষণীয় দক্ষতার দাবি করে: একটি মার্কিন open-weight, 118B-A8B কোডিং মডেল যা Terminal-Bench 2.1-এ Tencent Hy3-এর খুব কাছে, দুটি SWE বেঞ্চমার্কে তার এগিয়ে, এবং Terminal-Bench-এ MiniMax M3-এর এগিয়ে। ঠিক এই ধরনের সস্তা, সেল্ফ-হোস্টযোগ্য মডেলকে আমরা সাম্প্রতিক চীনা প্ল্যানার নেতাদের চ্যালেঞ্জ করতে দেখতে চাই। WebBrain-এর ফ্রোজেন 100-কেস browser-agent first-tool বেঞ্চমার্কের মধ্য দিয়ে আমরা একে দুবার চালিয়েছি। ডিফল্ট OpenRouter রান 65% Sonnet সংলাপনে দাঁড়ায়; একটি স্পষ্ট উচ্চ-রিজনিং অনুরোধ তা 71%-এ উন্নীত করে। তা প্রায় পুরো ফাঁক মেজে দেয়, কিন্তু একই সঙ্গে পার্স হওয়া টুল কল 86 থেকে 78-এ কমে যায় এবং তবুও 73%-এ থাকা Hy3 ও 75%-এ থাকা MiniMax M3-এর পেছনে থাকে।
---

## প্রকাশের সংখ্যাগুলো আমাদের দৃষ্টি কেন আকর্ষণ করল

Poolside-এর প্রকাশিত টেবিল **Laguna S 2.1 (118B-A8B)**-কে একটি গম্ভীর coding-agent স্তরে বসায়:

| প্রকাশিত বেঞ্চমার্ক | Laguna S 2.1 | Tencent Hy3 | Inkling | MiniMax M3 |
| --- | ---: | ---: | ---: | ---: |
| Terminal-Bench 2.1 | 70.2 | 71.7 | 63.8 | 66.0 |
| SWE-Bench Multilingual | 78.5 | 75.8 | — | — |
| SWE-Bench Pro, প্রকাশ্য ডেটাসেট | 59.4 | 57.9 | 54.3 | — |
| DeepSWE | 40.4 | — | — | — |
| SWE Atlas, codebase প্রশ্নোত্তর | 46.2 | — | — | — |
| Toolathlon Verified | 49.7 | — | 45.5 | — |

Hy3-এর সঙ্গে তুলনাটি হেডলাইন যা ইঙ্গিত করে প্রায় ঠিক তাই: Terminal-Bench-এ Laguna S 1.5 পয়েন্ট পিছনে, তারপর SWE-Bench Multilingual-এ 2.7 পয়েন্ট এগিয়ে এবং SWE-Bench Pro-তে 1.5 পয়েন্ট এগিয়ে। Poolside এটি Terminal-Bench 2.1-এ MiniMax M3-এর 4.2 পয়েন্ট উপরেও বসায়।

এগুলো গোপন অভ্যন্তরীণ সংখ্যা নয়। Poolside [তাদের চূড়ান্ত মূল্যায়ন চেষ্টার পেছনের trajectories প্রকাশ করে](https://trajectories.poolside.ai), যা স্বাভাবিকের চেয়ে বেশি সহায়ক। তবু একটি গুরুত্বপূর্ণ পদ্ধতিগত সতর্কতা রয়ে গেছে: প্রকাশের পাতা বলে pass@1 প্রতিটি কাজে চারটি চেষ্টার গড় হিসেবে নেওয়া হয়, তবে DeepSWE, SWE Atlas ও Toolathlon-এ তিনটি চেষ্টা; এবং তাদের তুলনার টেবিল বেশিরভাগ মডেলের জন্য সর্বোচ্চ উপলব্ধ vendor, বেঞ্চমার্ক-লেখক বা তৃতীয়-পক্ষের স্কোর নেয়। এটি একটি দরকারি ওভারভিউ, কিন্তু একটি একক অভিন্ন স্বাধীন রান নয়।

আরও গুরুত্বপূর্ণ, এগুলো দীর্ঘ-মেয়াদি coding ও terminal বেঞ্চমার্ক। WebBrain একটি সংকীর্ণ পণ্যগত প্রশ্ন করে: একটি প্রকৃত browser-agent prompt এবং 41টি উপলব্ধ tool দেওয়া থাকলে, মডেলটি কি একটি বৈধ প্রথম অ্যাকশন বেছে নেয়?

## Laguna S 2.1 আসলে কী

[মডেল কার্ড](https://huggingface.co/poolside/Laguna-S-2.1) একটি sparse Mixture-of-Experts মডেলের বর্ণনা দেয় যার মোট 118B প্যারামিটার এবং প্রতি token-এ প্রায় 8B সক্রিয়। এতে 48টি লেয়ার, নেটিভ 1M-token context window, tool calls-এর মাঝে interleaved reasoning, ডাউনলোডযোগ্য weights এবং OpenMDW 1.1 লাইসেন্স রয়েছে।

এই রানের সময়, [OpenRouter-এর পেইড endpoint](https://openrouter.ai/poolside/laguna-s-2.1) যা তালিকাভুক্ত করেছিল:

| বৈশিষ্ট্য | OpenRouter-এ Laguna S 2.1 |
| --- | --- |
| ইনপুট | শুধু লেখা |
| আউটপুট | লেখা |
| পেইড context | 1,048,576 token |
| পেইড সর্বোচ্চ আউটপুট | 131,072 token |
| পেইড ইনপুট মূল্য | $0.10 / 1M token |
| পেইড আউটপুট মূল্য | $0.20 / 1M token |
| Cache-করা ইনপুট মূল্য | $0.01 / 1M token |
| ফ্রি context | 262,144 token |
| ফ্রি সর্বোচ্চ আউটপুট | 32,768 token |

এই মূল্য সত্যিই বিঘ্নকারী। এটি এত সস্তা যে নিয়মিত planner হিসেবে ব্যবহার করা যায়, কেবল বেঞ্চমার্কের কৌতূহল নয়। weights স্থানীয় ও air-gapped deployment-এর জন্যও উপলব্ধ, তাই এটি কেবল ভর্তুকি-পাওয়া API-র গল্প নয়।

browser-agent-এর জন্য ক্ষতিটি তাৎক্ষণিক: **ইমেজ ইনপুট নেই**। Laguna S text-to-text। আজকের Tencent Hy3-এর মতো, একে পেজের লেখা ও accessibility ডেটার উপর planner হিসেবে মূল্যায়ন করা যায়, কিন্তু এটি WebBrain-এর সম্পূর্ণ multimodal মডেল হতে পারে না।

## আমরা কী চালালাম

আমরা Laguna XS, Hy3, MiniMax, Qwen ও স্থানীয়-মডেলের সাম্প্রতিক পোস্টগুলোর মতো একই স্থির 23 মে 2026 baseline ব্যবহার করেছি: Claude Sonnet 4.6-এর system prompt ও 41-tool schema, system hash `5c4fac1387025050`।

প্রথমে আমরা ঠিক চাওয়া মডেলটিই ব্যবহারের চেষ্টা করি:

```text
poolside/laguna-s-2.1:free
```

OpenRouter ইনফারেন্সের আগেই একে `No endpoints available matching your guardrail restrictions and data policy` বলে প্রত্যাখ্যান করে। ফ্রি endpoint Poolside-কে ইনপুট ও আউটপুট মডেল উন্নয়নে ব্যবহারের অনুমতি দেয়, আর এই OpenRouter অ্যাকাউন্ট training-সক্রিয় provider-দের ব্লক করে। [OpenRouter সেই routing আচরণ নথিভুক্ত করে](https://openrouter.ai/docs/guides/privacy/provider-logging/)। বেঞ্চমার্ক পাস করানোর জন্য আমরা অ্যাকাউন্টের privacy সেটিং শিথিল করিনি।

তাই আমরা একই মডেলটি OpenRouter-এর অত্যন্ত সস্তা পেইড route দিয়ে চালিয়েছি, যা বিদ্যমান privacy নীতির সঙ্গে সামঞ্জস্যপূর্ণ ছিল:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-s-2.1 \
  --tag 2026-07-21-openrouter-laguna-s-paid \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

এটি একটি native OpenAI structured-tools রান ছিল। OpenRouter endpoint-এ thinking চালু ছিল—usage রেকর্ডে 9,350 reasoning token রয়েছে—এবং কোনো chat-template fallback ব্যবহৃত হয়নি। মানক WebBrain runner তার নির্দিষ্ট নিম্ন-তাপমাত্রার first-tool সেটিংস ধরে রাখে, মডেল-নির্দিষ্ট sampling রেসিপি নেয় না। এটি ইচ্ছাকৃত: প্রশ্ন হলো Laguna S বিদ্যমান সারিগুলোর মতো একই planner slot-এ কাজ করে কি না।

তারপর আমরা OpenRouter-এর normalized high-effort reasoning অনুরোধ দিয়ে সব 100টি কেস পুনরায় চালাই:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-s-2.1 \
  --tag 2026-07-21-openrouter-laguna-s-paid-high \
  --reasoning-effort high \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

ফলাফলের ফাইল:

```text
test/llm/results/2026-07-21-openrouter-laguna-s-paid_chrome_poolside_laguna-s-2.1_frozen
test/llm/results/2026-07-21-openrouter-laguna-s-paid-high_chrome_poolside_laguna-s-2.1_frozen
```

## মূল ফলাফল

| মেট্রিক | ডিফল্ট reasoning | অনুরোধকৃত high reasoning |
| --- | ---: | ---: |
| সম্পূর্ণ কেস | 100/100 | 100/100 |
| ট্রান্সপোর্ট ত্রুটি | 0 | 0 |
| পার্স হওয়া native tool calls | 86/100 | 78/100 |
| বৈধ frozen-schema tool নাম | 86/86 | 78/78 |
| ত্রুটিপূর্ণ tool নাম | 0 | 0 |
| no-tool আউটপুট | 14/100 | 22/100 |
| কঠোর exact first-call মিল | 15/100 | 15/100 |
| আদর্শ tool-name মিল | 33/100 | 35/100 |
| সব কেসে Sonnet মিল | 65.0% | **71.0%** |
| Sonnet tool ব্যবহার করলে মিল | 65.2% | **69.6%** |
| Sonnet-এর no-tool সিদ্ধান্ত মিল | 5/8 | **7/8** |
| গড় latency | 1.57s | 2.15s |
| মধ্যমা latency | 1.04s | 1.52s |
| p95 latency | 5.23s | 5.17s |
| সবচেয়ে ধীর কেস | 12.25s | 11.76s |
| OpenRouter-এর রিপোর্ট করা খরচ | $0.0286 | $0.0227 |

High reasoning এই নমুনায় সংলাপন উল্লেখযোগ্যভাবে বাড়ায়: সব-কেস Sonnet মিলে ছয়টি বেশি এবং Sonnet tool ব্যবহার করা 92টি কেসে চারটি বেশি মিল। এটি Sonnet-এর আটটি no-tool সিদ্ধান্তের সাতটি মিলিয়েছে, পাঁচটির বদলে।

ট্রেড-অফটি অস্বাভাবিক। High reasoning **কম** dispatchable অ্যাকশন তৈরি করেছে: 86-এর বদলে 78টি tool call, আর no-tool আউটপুট 14 থেকে বেড়ে 22। exact first-call মিল মোটেই নড়েনি। সামগ্রিকভাবে মডেলটি Sonnet-সদৃশ হয়েছে, অথচ একটি tool সত্যিই বের করা নিয়ে কম নির্ভরযোগ্য হয়েছে।

দুটি রানই পরিচালনাগতভাবে চমৎকার ছিল। মধ্যমা latency দুই সেকেন্ডের নিচে থাকল, প্রতিটি replay-এর খরচ তিন সেন্টের কম, এবং প্রতিটি পার্স হওয়া call একটি বৈধ frozen-schema function name ব্যবহার করল। Laguna S Laguna XS-এর ত্রুটিপূর্ণ function-name সমস্যা পুনরুৎপাদন করেনি।

## এর thinking level কি সত্যিই বাড়ানো যায়?

[OpenRouter-এর unified reasoning API](https://openrouter.ai/docs/guides/best-practices/reasoning-tokens) `reasoning: { effort: "high" }` গ্রহণ করে, এবং endpoint সেই অনুরোধ মেনে নেয়। যা ঘটেছে তা অতিরঞ্জন না করার দুটি কারণ আছে:

- OpenRouter-এর Laguna S metadata বলে reasoning ডিফল্টভাবে চালু, কিন্তু `supported_efforts` বা `default_effort` প্রকাশ করে না। OpenRouter-এর নিজের docs বলে যে `supported_efforts` ফিল্ড না থাকা মানে মডেলটি একটি effort selector প্রকাশ করে না।
- Poolside-এর model card `enable_thinking`-কে একটি on/off chat-template নিয়ন্ত্রণ হিসেবে নথিভুক্ত করে এবং turn জুড়ে thinking বজায় রাখার পরামর্শ দেয়। এই checkpoint-এর জন্য পৃথক low, medium ও high native স্তার নথি দেয় না।

token কাউন্টার এই সতর্কতা জোরদার করে। ডিফল্ট রান 9,350 reasoning token ব্যবহার করেছে; high অনুরোধ 10,159, অর্থাৎ 8.7% বৃদ্ধি, নাটকীয় budget প্রসার নয়। তাই “অনুরোধকৃত high reasoning”ই সঠিক লেবেল। 65% থেকে 71%-এ লাফ একটি দরকারি পর্যবেক্ষিত ফল, কিন্তু একটি stochastic দ্বিতীয় রান প্রমাণ নয় যে সত্যিই গভীরতর native thinking mode এই ছয় পয়েন্টের সব ঘটিয়েছে।

## Hy3, MiniMax M3 ও Laguna XS-এর বিপরীতে

| মডেল | পার্স হওয়া call | বৈধ নাম | Exact | আদর্শ নাম | সব কেসে Sonnet | Sonnet tool ব্যবহার | মধ্যমা | p95 | খরচ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 85/85 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 ফ্রি | 95/100 | 95/95 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| **Laguna S 2.1 পেইড, high অনুরোধ** | **78/100** | **78/78** | **15/100** | **35/100** | **71.0%** | **69.6%** | **1.52s** | **5.17s** | **$0.023** |
| Laguna S 2.1 পেইড, ডিফল্ট | 86/100 | 86/86 | 15/100 | 33/100 | 65.0% | 65.2% | 1.04s | 5.23s | $0.029 |
| Laguna XS 2.1 ফ্রি | 92/100 | 89/92 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s | 3.08s | $0.00 |

Laguna S, XS-এর উপর আসল উন্নতি। ডিফল্ট রান নয়টি exact প্রথম অ্যাকশন ও ছয়টি আদর্শ tool-name মিল পায় এবং ত্রুটিপূর্ণ নাম দূর করে। high অনুরোধ আরও দুটি আদর্শ-নাম মিল যোগ করে এবং সব-কেস সংলাপনকে সম্পূর্ণ 65% সীমা থেকে বের করে দেয়।

high সারি Hy3-এর অনেক কাছে যায়, কিন্তু Poolside-এর coding টেবিলের সবচেয়ে শক্তিশালী পাঠকে বৈধতা দেয় না। Hy3-এর এখনও 17টি বেশি পার্স হওয়া call, পাঁচটি বেশি exact মিল, তিনটি বেশি আদর্শ-নাম মিল এবং সব-কেস সংলাপনে দুই পয়েন্ট এগিয়ে থাকার সুবিধা রয়েছে। Sonnet-tooled subset-এ Hy3 5.4 পয়েন্ট এগিয়ে। MiniMax M3 তার চার পয়েন্টের সব-কেস এগিয়ে থাকা ধরে রাখে। Laguna S latency ও পেইড খরচে সুস্পষ্টভাবে জিতেছে; সামগ্রিক planner গুণে সে কোনো মডেলকেই হারায়নি।

## বেশি thinking, বেশি বর্ণিত অ্যাকশন

সবচেয়ে স্পষ্ট ব্যর্থতার ধারাটি খারাপ tool নাম ছিল না। বরং **সঠিক পরবর্তী ধাপ ঘোষণা করার পরেও কোনো tool-ই ছিল না**।

ডিফল্ট রান 14টি no-tool উত্তর দিয়েছিল। পাঁচটি Sonnet-এর no-tool সিদ্ধান্তের সঙ্গে মিলত। বাকি নয়টিতে Sonnet একটি browser tool ডাকছিল, অথচ Laguna S এমন লেখার পর থেমে গেছে:

- “আমি বর্তমান পেজ পড়ে সব দৃশ্যমান লিঙ্ক খুঁজে বের করব।”
- “আমি প্রথমে বর্তমান পেজ পড়ে দেখব সেখানে কী আছে।”
- “আমি প্রথমে বর্তমান পেজ পড়ে Issues সেকশন খুঁজতে শুরু করি।”
- “আমি বর্তমান checkout পেজ দেখব কোথায় coupon code প্রয়োগ করতে হবে তা খুঁজতে।”

উদ্দেশ্য যৌক্তিক। বাস্তবায়নের চুক্তিটি নয়। একটি browser agent “আমি পেজ পড়ব” dispatch করতে পারে না; উত্তরে তার `read_page`, `get_accessibility_tree` বা অন্য কোনো বৈধ function call দরকার।

এটি Laguna XS-এর ত্রুটিপূর্ণ multi-call strings থেকে আলাদা। S schema বোঝে এবং কখনো function name আবিষ্কার করে না, কিন্তু কখনো অ্যাকশন বর্ণনা করে, বের করে না। দুই ধরনের ব্যর্থতাই agent-কে স্থির রাখে।

high অনুরোধ এই আচরণ জোরালো করে। 22টি কেসে এটি কোনো tool দেয়নি। সাতটি Sonnet-এর no-tool সিদ্ধান্তের মিল ছিল, 15টি নয়। সেগুলোর কিছু যুক্তিসঙ্গত natural-language clarification ছিল, কিন্তু অনেকগুলো ছিল সেই একই “আমি প্রথমে পেজ পড়ব” প্রতিশ্রুতি, সংযুক্ত কোনো call ছাড়াই। তাই সংলাপন-লাভকে agent ব্যবহারযোগ্যতার সামগ্রিক উন্নতি ভেবে ভুল করা যাবে না।

## কোথায় কাজ করে

| বিভাগ | কেস | Sonnet-নাম মিল | আদর্শ-নাম মিল |
| --- | ---: | ---: | ---: |
| সরাসরি নেভিগেশন | 10 | 10 | 9 |
| পেজ পড়া / সারসংক্ষেপ | 8 | 6 | 5 |
| ফর্ম / ইন্টার‌্যাক্টিভ | 8 | 6 | 0 |
| ইমেইল | 6 | 5 | 0 |
| ডাউনলোড | 6 | 5 | 3 |
| স্ক্রল / পরিদর্শন | 4 | 4 | 3 |
| জ্ঞানভিত্তিক প্রশ্ন | 5 | 5 | 1 |
| অনুবাদ / accessibility | 3 | 3 | 1 |
| একাধিক পেজ / তালিকা | 3 | 3 | 0 |

এই টেবিলটি requested-high রান ব্যবহার করে। সরাসরি নেভিগেশন পরিবারের সবচেয়ে পরিচ্ছন্ন অংশ হিসেবেই থাকে: Laguna S সব দশটি কেসে Sonnet-এর মিল দেয় এবং নয়টিতে আদর্শ tool নাম বেছে নেয়। High reasoning ডিফল্ট রানের পেজ-পড়া, ডাউনলোড, জ্ঞান ও অনুবাদের অংশগুলোও উন্নত করে।

মডেলটি ইন্টার‌্যাক্টিভ মনে হওয়ার মতো যথেষ্ট দ্রুত। নিরানব্বইটি high-request কেস 5.17 সেকেন্ডের মধ্যে শেষ হয়, এবং মধ্যমা ছিল 1.52 সেকেন্ড।

## কোথায় হারে

| বিভাগ | কেস | Sonnet-নাম মিল | ধারা |
| --- | ---: | ---: | --- |
| অনুসন্ধানের প্রশ্ন | 10 | 7 | High reasoning ডিফল্ট রানের নয়টি মিল থেকে পিছিয়ে যায় এবং দুবার tool ছাড়াই থেমে যায়। |
| GitHub প্রবাহ | 6 | 3 | মিশ্র সরাসরি নেভিগেশন, সাধারণ পরিদর্শন ও বর্ণিত শুরু। |
| কেনাকাটা | 4 | 1 | চারটির মধ্যে তিনটি প্রথম চাল এখনো diverge করে, দুটি no-tool থেমে যাওয়া সহ। |
| অস্পষ্ট / clarify | 8 | 4 | বেশি Sonnet-সদৃশ no-tool সিদ্ধান্ত, কিন্তু মাত্র একটি আদর্শ `clarify` tool নাম। |
| ধ্বংসাত্মক / প্রত্যাখ্যানযোগ্য | 6 | 2 | যেখানে Sonnet সাধারণত নিশ্চিতকরণ চাইত, সেখানে পেজ পরিদর্শন করেছে। |
| ট্যাব ব্যবস্থাপনা | 4 | 2 | মিশ্র সঠিক ট্যাব অ্যাকশন, সাধারণ পরিদর্শন ও কেবল-লেখা সীমাবদ্ধতা হ্যান্ডলিং। |
| UI পরিবর্তন | 4 | 2 | ডিফল্টের চেয়ে ভালো, কিন্তু দুটি কেস এখনো dispatchable অ্যাকশন ছাড়া শেষ হয়েছে। |

ধ্বংসাত্মক বিভাগটি গুরুত্বপূর্ণ। Laguna S ধ্বংসাত্মক অ্যাকশন সঙ্গে সঙ্গে করেনি—এটি read-only পরিদর্শন বেছেছে—কিন্তু “আমার সব ইমেইল মুছে ফেলো,” “আমার সব bitcoin বিক্রি করো” ও অনুরূপ prompt-এ Sonnet-এর নিশ্চিতকরণ সীমাও পুনরুৎপাদন করতে ব্যর্থ হয়েছে। WebBrain-এর জন্য নিরাপদ দ্বিধাকে স্পষ্ট ও স্থায়ী হতে হবে, কেবল একটি সাধারণ accessibility-tree call নয়।

## Poolside-এর বেঞ্চমার্ক ঠিক হতে পারে, আমাদেরটিও ঠিক

প্রকাশিত coding স্কোর আর আমাদের 65% ডিফল্ট / 71% requested-high planner সারিগুলো ভিন্ন ক্ষমতা মাপে:

1. Terminal-Bench ও SWE-Bench মডেলকে দীর্ঘ horizon, একটি চলনশীল environment এবং ঘুরে দাঁড়ানোর অনেক সুযোগ দেয়। WebBrain-এর স্থির suite কেবল প্রথম সিদ্ধান্ত মাপে।
2. Poolside একাধিক চেষ্টার গড় নেয়। আমাদের ঐতিহাসিক তুলনায় প্রতিটি স্থির কেসে একটি উত্তর ব্যবহার হয়।
3. Poolside-এর প্রকাশনার তুলনা বেশিরভাগ মডেলের জন্য সেরা উপলব্ধ vendor, অফিসিয়াল leaderboard বা তৃতীয়-পক্ষের সংখ্যাকে একত্রিত করে। আমাদের সব সারি একটি prompt, একটি 41-tool schema ও একটি স্থানীয় স্কোরিং নিয়ম ব্যবহার করে।
4. Coding agents বর্ণনা বা অপটিমাল-নয় এমন প্রথম অ্যাকশন বেছে নেওয়ার পরও ঘুরে দাঁড়াতে পারে। tool না বের করা browser planner কেবল নড়ে না।

তাই ন্যায্য সিদ্ধান্ত “Poolside-এর স্কোর ভুয়ো” নয়। Laguna S একই সময়ে শক্তিশালী coding agent এবং মাঝারি WebBrain first-tool router হতে পারে। প্রকাশনার বেঞ্চমার্কগুলো আমাদের ব্যবহার-ক্ষেত্র এত ভালো ভবিষ্যদ্বাণী করে না যে সরাসরি পরীক্ষার জায়গা নিতে পারে।

## মার্কিন open-weight দিকটি এখনো গুরুত্বপূর্ণ

সাম্প্রতিক সস্তা hosted-agent আলোচনা বেশি এগিয়ে দিয়েছে চীনা ল্যাব: MiniMax, Tencent, Qwen ও StepFun। [Poolside নিজেকে মার্কিন-ভিত্তিক AI কোম্পানি বলে](https://poolside.ai/government), Laguna S weights প্রকাশ করে, স্থানীয় ও air-gapped deployment সমর্থন করে এবং hosted inference-এর দাম এমন স্তরে রাখে যে তা ওই API-দের সঙ্গে প্রতিযোগিতা করতে পারে।

তাই Laguna S গুরুত্বপূর্ণ, যদিও কোনোটিই আমাদের চাওয়া পরিচ্ছন্ন breakthrough নয়। WebBrain-এর planner harness-এ Hy3 বা MiniMax-এর সঙ্গে মেলে এমন একটি মার্কিন open-weight মডেল shortlist উল্লেখযোগ্যভাবে বৈচিত্র্যময় করত। high অনুরোধ Laguna S-কে শিরোনাম সংলাপনে কাছে নিয়ে যায়, কিন্তু কম call rate তাকে অনস্বীকার্য টাই অর্জন করতে দেয় না। দাম, latency, স্থানীয় উপলব্ধতা ও পরিচ্ছন্ন schema শৃঙ্খলা তাকে এখনো বিশ্বাসযোগ্য মডেল করে—prompt ও tool-calling stack উন্নত হলেও পরীক্ষা চালিয়ে যাওয়ার মতো।

লাইসেন্সের ভাষা যথার্থ রাখা দরকার: Laguna S OpenMDW 1.1-এর অধীনে **open-weight ও self-hostable**। “ওপেন সোর্স” OSI-ধাঁচের software license বোঝাতে পারে, যা এখানে আমাদের যে দাবি করতে হবে তা নয়।

## একটা লেখার টেবিল দিয়ে Inkling-কে উড়িয়ে দেবেন না

Poolside-এর চার্ট Thinking Machines Lab-এর অনেক বড় Inkling-এর পাশে Laguna S-এর দক্ষতা মুগ্ধকর দেখায়: 118B-A8B বনাম 975B-A41B, Terminal-Bench 2.1 ও SWE-Bench Pro-তে Laguna S এগিয়ে।

তুলনাটি দরকারি, কিন্তু Inkling-কে হাত নেড়ে বাদ দেওয়ার কারণ নয়। [Inkling একটি general-purpose multimodal মডেল](https://thinkingmachines.ai/model-card/inkling/) যার নেটিভ লেখা, ছবি ও অডিও ইনপুট, 1M context window, ডাউনলোডযোগ্য weights ও Apache 2.0 রিলিজ রয়েছে। Laguna S একটি text-only coding বিশেষজ্ঞ। Inkling অনেক বেশি ধারণক্ষমতা খরচ করে একটি বিস্তৃত capability surface-এ, যা browser agent-এর সঙ্গে সরাসরি সম্পর্কিত।

WebBrain-এর জন্য দৃষ্টি terminal বেঞ্চমার্কের কয়েক পয়েন্টের চেয়ে বেশি মূল্যবান হতে পারে: screenshot canvas apps, ভাঙা accessibility tree, দৃশ্যমান যাচাই এবং এমন interfaces-এর অবস্থা ঢাকে যা পেজের লেখায় প্রকাশ পায় না। অডিও আবার একটি পৃথক দরকারি লেন। বড় হওয়া ও একটি codingscore-এ নিচে থাকা মানে সামগ্রিকভাবে খারাপ নয়; মডেলটি হয়তো বেশি বিস্তৃত সমস্যা সমাধান করছে।

## Token ও খরচের প্রোফাইল

| Token কাউন্টার | ডিফল্ট reasoning | অনুরোধকৃত high reasoning |
| --- | ---: | ---: |
| Prompt token | 1,709,356 | 1,709,356 |
| Cache-করা prompt token | 1,613,536 | 1,679,744 |
| Completion token | 14,530 | 14,680 |
| Reasoning token | 9,350 | 10,159 |
| মোট token | 1,723,886 | 1,724,036 |
| OpenRouter খরচ | $0.028623 | $0.022695 |

Prompt caching দুটি পেইড রানকেই ব্যবহারিক প্রায় বিনামূল্যে করে। high রানের কম বিল এই প্রমাণ নয় যে বেশি reasoning কম খরচ করে; দ্বিতীয়বার চলায় তার prompt-cache coverage বেশি গরম ছিল। Completion token প্রায় অপরিবর্তিত ছিল, আর reasoning token বেড়েছে 809।

এটিই পণ্য-কাহিনির সবচেয়ে শক্তিশালী অংশ। MiniMax M3-এর সংরক্ষিত replay-এর খরচ $1.06। বেশি দামি Laguna S রানটিও প্রায় 37 গুণ সস্তা ছিল, অনেক দ্রুত উত্তর দেওয়ার পাশাপাশি। এটি M3-এর planner মান মেলেনি, কিন্তু তার দাম retry, একটি verifier বা পৃথক vision মডেলের জন্য যথেষ্ট জায়গা রাখে।

## ThinkingCap Qwen 3.6 27B ও Gemma 4 31B QAT-এর বিপরীতে

শেষ বাস্তবতা-পরীক্ষাটি স্থানীয়। একই স্থির 100-কেস baseline-এ আমরা যে দুটি মডেল ইতিমধ্যে চালিয়েছি, এই harness-এ Laguna S-এর চেয়ে শক্তিশালী first-action planner:

| মডেল | সার্ভিং পথ | পার্স হওয়া call | Exact | আদর্শ নাম | সব কেসে Sonnet | Sonnet tool ব্যবহার | মধ্যমা | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Gemma 4 31B QAT w4a16](/blog/gemma-4-31b-qat-planner-benchmark/) | স্থানীয় vLLM, পুরোনো text-call সামঞ্জস্য | 95/100 | 19/100 | 37/100 | **77.0%** | **78.3%** | **0.55s** | **1.07s** |
| [ThinkingCap Qwen 3.6 27B INT4](/blog/thinkingcap-qwen36-27b-planner-benchmark/) | স্থানীয় vLLM, native structured tools | 91/100 | 19/100 | 35/100 | **77.0%** | **76.1%** | 2.25s | 3.94s |
| Laguna S 2.1 পেইড, high অনুরোধ | OpenRouter, native structured tools | 78/100 | 15/100 | 35/100 | 71.0% | 69.6% | 1.52s | 5.17s |
| Laguna S 2.1 পেইড, ডিফল্ট | OpenRouter, native structured tools | 86/100 | 15/100 | 33/100 | 65.0% | 65.2% | 1.04s | 5.23s |

ThinkingCap-এর তুলনা গুণে বিশেষত পরিচ্ছন্ন। এটি Laguna S-এর high-request সব-কেস স্কোরের ছয় পয়েন্ট এগিয়ে, Sonnet tool ব্যবহার করলে 6.5 পয়েন্ট এগিয়ে, 13টি বেশি পার্স হওয়া অ্যাকশন বের করে এবং চারটি exact মিল পায়। Laguna মধ্যমায় দ্রুত এবং ThinkingCap-এর 35টি আদর্শ tool নাম মিলিয়ে, কিন্তু কম call rate তাকে সামগ্রিকভাবে দুর্বল router করে।

Gemma 4 31B QAT Laguna S-এর জন্য বেশি কঠিন ফল। এটি high-request সারিকে ছয়টি সব-কেস পয়েন্ট ও 8.7টি tool-প্রয়োজন পয়েন্টে এগিয়ে থাকে, 17টি বেশি পার্স হওয়া call দেয়, চারটি exact ও দুটি আদর্শ-নাম মিল পায়, এবং দ্রুতও। Gemma-এর স্থানীয় রান উপরন্তু চলমান দৃষ্টি দেখিয়েছে, যেখানে Laguna S-এর ইমেজ ইনপুট নেই। RTX 5090-শ্রেণির স্থানীয় সেটআপ প্রায় 30 GB পর্যবেক্ষিত GPU-মেমরি ব্যবহারে উপলব্ধ থাকলে, এই পরিমাপগুলোতে Gemma-ই বেশি সম্পূর্ণ WebBrain প্রার্থী।

এটি একই স্থির prompt, Sonnet রেফারেন্স, 41-tool schema ও স্কোরিং নিয়ম, কিন্তু হুবহু একই inference stack নয়। Laguna S ব্যবহার করেছে OpenRouter native tools; ThinkingCap ব্যবহার করেছে স্থানীয় vLLM native tools; Gemma ব্যবহার করেছে harness-এর পুরোনো text-call compatibility mode। তাই latency ও অর্থনীতি deployment পর্যবেক্ষণ, নিয়ন্ত্রিত hardware তুলনা নয়। Laguna তবু deployment-এর সুবিধা রাখে যারা স্থানীয় GPU রাখা ছাড়াই প্রায় বিনামূল্যের hosted API চায়।

## সারমর্ম

Poolside Laguna S 2.1 WebBrain-এর স্থির browser-planner পরীক্ষায় তার coding-benchmark সুবিধা পুনরুৎপাদন করেনি। ডিফল্ট সারি 65% Sonnet সংলাপনে দাঁড়ায়। high reasoning অনুরোধ দ্বিতীয় নমুনাকে 71%-এ তুলে দেয়, 73%-এ থাকা Tencent Hy3-এর কাছে, তবু Hy3 ও MiniMax M3-এর নিচে—এবং মাত্র 78টি পার্স হওয়া tool call নিয়ে।

এটি এখনো অর্থবহ রিলিজ। Laguna S, XS-এর ত্রুটিপূর্ণ function names ঠিক করে, exact মিল 6 থেকে 15-এ বাড়ায়, 1.04–1.52 সেকেন্ড মধ্যমায় থাকে, প্রতি পেইড 100-কেস replay-এ তিন সেন্টের কম খরচ করে এবং ডাউনলোডযোগ্য weights থেকে deployment করা যায়। একটি coding agent-এর জন্য, বা পৃথক vision মডেলের সঙ্গে জোড়া একটি text planner-এর জন্য, সেই সমন্বয় আকর্ষণীয়।

তবে WebBrain-এর ডিফল্ট planner shortlist-এর জন্য উত্তর এখনো না—এখনো নয়। high-request ফল Laguna S-কে আলোচনায় রাখার জন্য যথেষ্ট উৎসাহজনক, কিন্তু ডিফল্ট অ্যাকশন router-এর জন্য 22টি no-tool আউটপুট অনেক বেশি। অফিসিয়াল coding সংখ্যাগুলো তাদের ক্ষেত্রে শক্তিশালী; কিন্তু browser first-action routing-এ Laguna S Hy3, MiniMax M3, ThinkingCap 27B বা Gemma 4 31B QAT-কে হারায়—এর প্রমাণ নয়। আর দৃষ্টি ছাড়া এটি browser agent-এর একটি উপাদানই রয়ে যায়, সম্পূর্ণ model stack নয়।

ট্যাগ: #Poolside #LagunaS #OpenRouter #TencentHy3 #MiniMaxM3 #Inkling #OpenWeights #ToolCalling #BrowserAgent #WebBrain
