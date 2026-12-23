---
title: >
  GLM-5.2 এখনও WebBrain-এর নতুন প্ল্যানার রেফারেন্স নয়
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  আমরা NVIDIA-তে WebBrain-এর frozen, full, mid ও compact ব্রাউজার-এজেন্ট ফার্স্ট-টুল প্ল্যানার সুইটে z-ai/glm-5.2 চালিয়েছি। এটি পুরোনো Sonnet রেফারেন্সের চেয়ে বেশি শক্তিশালী ফ্রন্টিয়ার ওপেন-মডেল প্রার্থী হওয়া উচিত, কিন্তু এই সংকীর্ণ প্ল্যানার ফলাফল বেশি সতর্ক।
excerpt: >
  পুনরায় চালানো রানের পর GLM-5.2 চারটি 100-কেসের WebBrain প্ল্যানার সুইট শূন্য ট্রান্সপোর্ট ত্রুটিতে সম্পন্ন করেছে। ফ্রোজেন সারি 69% Sonnet সারিবদ্ধতা, 21টি সঠিক ফার্স্ট কল এবং 36টি আদর্শ টুল-নাম মিলে অবস্থান করছে।
titleTag: >
  GLM-5.2 এখনও WebBrain-এর নতুন প্ল্যানার রেফারেন্স নয় - WebBrain ব্লগ
ogTitle: >
  GLM-5.2 এখনও WebBrain-এর নতুন প্ল্যানার রেফারেন্স নয়
ogDescription: >
  z-ai/glm-5.2 NVIDIA-তে WebBrain-এর frozen, full, mid ও compact প্ল্যানার সুইট সম্পন্ন করেছে, কিন্তু এর ফার্স্ট-টুল ফলাফল এটিকে এখনও WebBrain-এর নতুন রেফারেন্স বিন্দু করে তোলে না।
twitterTitle: >
  GLM-5.2 WebBrain প্ল্যানার বেঞ্চমার্ক
twitterDescription: >
  NVIDIA-র মাধ্যমে GLM-5.2: WebBrain-এর frozen/full/mid/compact ফার্স্ট-টুল প্ল্যানার ফলাফল, 69% ফ্রোজেন Sonnet সারিবদ্ধতা সহ, কোনো সার্ভিং-গতির দাবি ছাড়া।
keywords:
  - WebBrain
  - GLM-5.2
  - z-ai
  - NVIDIA
  - browser agent
  - planner benchmark
  - tool calling
  - frontier model
tags:
  - GLM-5.2
  - NVIDIA
  - z-ai
lede: >
  `z-ai/glm-5.2` হলো সেই ধরনের ফ্রন্টিয়ার ওপেন-মডেল প্রার্থী যার জন্য WebBrain-এর নজর দেওয়া উচিত। আমরা একে WebBrain-এর frozen প্ল্যানার সেট এবং বর্তমান Full, Mid ও Compact prompt tier-এর মধ্য দিয়ে NVIDIA-র OpenAI-compatible chat-completions endpoint ব্যবহার করে চালিয়েছি। আগে প্রত্যাশা ছিল বেশি: এই শ্রেণির মডেল সাধারণ অনেক সেটিংয়ে পুরোনো Sonnet রেফারেন্সের চেয়ে ভালো হওয়া উচিত। তবে WebBrain-এর ফার্স্ট-টুল ব্রাউজার প্ল্যানার harness-এ ফলাফলটি দরকারি, কিন্তু রেফারেন্স নির্ধারণকারী নয়।
---

## এই রান কেন গুরুত্বপূর্ণ

[NVIDIA-র API রেফারেন্স `z-ai/glm-5.2`-কে তালিকাভুক্ত করে](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) একটি Large Language Model হিসেবে, যা তাদের chat-completions API-এর মাধ্যমে পাওয়া যায়। এটি WebBrain প্ল্যানার পরীক্ষার জন্য একে সহজ লক্ষ্য বানিয়েছে: একই runner, একই ফার্স্ট-টুল স্কোরিং লেন্স, কিন্তু একটি মডেল যা স্থিতিশীল রেফারেন্স লাইন হিসেবে আমরা যে পুরোনো Sonnet স্ন্যাপশট ব্যবহার করছি তার চেয়ে ফ্রন্টিয়ারের বেশি কাছাকাছি হওয়া উচিত।

শেষ বাক্যটি গুরুত্বপূর্ণ। আমরা "Sonnet match"-কে সার্বজনীন বুদ্ধিমত্তার স্কোর হিসেবে **পড়ি না**। এই পোস্টগুলোতে এর অর্থ বেশি সংকীর্ণ: মডেলটি কি 23 মে 2026-এ সংরক্ষিত Claude Sonnet 4.6 সারির সঙ্গে একই ফার্স্ট টুল-নাম বেছে নিয়েছে? সেই Sonnet সারি দরকারি কারণ এটি আমাদের একটি স্থির, প্রকৃত ব্রাউজার-এজেন্ট আচরণ-ট্রেস দেয়। এটি পবিত্র কিছু নয়।

এখানে প্রশ্নটি সহজ ছিল: GLM-5.2 কি WebBrain-এর আর ভালো প্ল্যানার রেফারেন্স বিন্দু হতে পারে, অথবা অন্তত স্পষ্টভাবে পুরোনো Sonnet-আকৃতির baseline-কে সরিয়ে দিতে পারে?

এই রান থেকে নয়।

## আমরা কী চালিয়েছি

ফ্রোজেন রানটি সাম্প্রতিক প্ল্যানার পোস্টগুলো যে 23 মে 2026 WebBrain baseline ব্যবহার করেছে সেই একইটি ব্যবহার করেছে: Claude Sonnet 4.6-এর system prompt ও 41-টুল schema, system hash `5c4fac1387025050`।

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52 \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

তারপর আমরা বর্তমান tool schema দিয়ে বর্তমান WebBrain Act prompt tier-গুলো চালিয়েছি:

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-full \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-mid \
  --tier mid \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-compact \
  --tier compact \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request
```

এটি একটি native OpenAI structured-tools রান ছিল। কোনো chat-template fallback ব্যবহৃত হয়নি, এবং request payload সংরক্ষিত হয়নি।

একটি পরিচালনাগত নোট: আমরা NVIDIA-র ফ্রি tier ব্যবহার করেছি, তাই সম্পূর্ণ সেটটি অনেক সময় নিয়েছে এবং পুনরায় চালানোর প্রয়োজন হয়েছে। এই রান দিয়ে আমি কোনো serving-performance দাবি করতাম না।

রেপোতে ফলাফলের ফাইল:

| সুইট | ফলাফলের ডিরেক্টরি |
| --- | --- |
| Frozen | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| Full | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| Mid | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| Compact | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## ফলাফল

| সুইট | কেস | পার্স / বৈধ | সঠিক ফার্স্ট কল | আদর্শ টুল-নাম | Sonnet মিল | Sonnet টুল ব্যবহার করলে Sonnet মিল |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Frozen | 100/100 | 89/89 | 21/100 | 36/100 | 69/100 | 64/92 |
| Full | 100/100 | 87/87 | 20/100 | 35/100 | 66/100 | 61/92 |
| Mid | 100/100 | 83/83 | 23/100 | 36/100 | 68/100 | 61/92 |
| Compact | 100/100 | 85/85 | 20/100 | 33/100 | 64/100 | 59/92 |

ফলাফলের সবচেয়ে সুস্থ অংশটি হলো নির্ভরযোগ্যতা: অন্তর্ভুক্ত চারটি সুইটই 100/100 কেসে শেষ হয়েছে, এবং প্রতিটি পার্স হওয়া ফার্স্ট টুল কল সেই সুইটের schema-র একটি বৈধ টুল-নাম ব্যবহার করেছে।

প্ল্যানার-মানের পাঠটি বেশি মিশ্র। ফ্রোজেন সারিটি পুরোনো Sonnet ট্রেসের বিরুদ্ধে সবচেয়ে পরিষ্কার apple-to-apple তুলনা, এবং এটি 69/100 Sonnet-নাম সারিবদ্ধতায় অবস্থান করছে। তা সম্মানজনক, কিন্তু এই বেঞ্চমার্কের নতুন অ্যাংকর হিসেবে GLM-5.2-কে বসানোর পক্ষে যথেষ্ট নয়। বর্তমান Full, Mid ও Compact tier-গুলো প্রায় একই সীমার মধ্যে থাকে, যা দরকারি কারণ এটি নির্দেশ করে যে ফলাফলটি কেবল ফ্রোজেন-prompt-এর একটি artifact নয়।

সঠিক ও আদর্শ-নাম স্কোরগুলোও সতর্ক। GLM-5.2 যৌক্তিক ব্রাউজার টুল বেছে নিতে পারে, কিন্তু এই ফ্রোজেন কেসগুলোতে এটি WebBrain-এর প্রামাণিক প্রথম অ্যাকশনে ধারাবাহিকভাবে পৌঁছায় না।

## বিশ্লেষণ

আমার পাঠ: GLM-5.2 WebBrain ম্যাট্রিক্সে রাখার মতো গুরুত্বপূর্ণ মডেল হিসেবেই থাকে, কিন্তু এই ফলাফল পুরোনো Sonnet রেফারেন্সকে প্রতিস্থাপন করে না। মডেল-ক্ষমতার বিস্তৃত প্রেক্ষিতে এ সেই পুরোনো Sonnet স্ন্যাপশটের চেয়ে বেশি শক্তিশালী হওয়া উচিত; এই harness কেবল অন্য, বেশি সংকীর্ণ প্রশ্ন জিজ্ঞাসা করছে।

পরবর্তী ভালো তুলনা সম্ভবত আরেকটি পুরোনো Sonnet সারি নয়। সেটি হলো পরবর্তী ফ্রন্টিয়ার ব্যাচ: ChatGPT 5.6 Sol, Claude Fable 5 এবং অন্যান্য নতুন top-tier সিস্টেম, যেগুলো একই সুইটের মধ্য দিয়ে চালানোর ক্ষেত্রে ব্যবহারিক হয়ে ওঠে। আমরা ফ্রি tier-এর বাইরে GLM-5.2 আবারও চালাতে পারি, যেখানে পরিচালনাগত সীমাবদ্ধতাগুলো বেশি পরিচ্ছন্ন।

এখন জন্য, রক্ষণশীল সিদ্ধান্তটি হলো:

> GLM-5.2 একটি গুরুতর WebBrain প্ল্যানার প্রার্থী, কিন্তু এখনও WebBrain-এর নতুন প্ল্যানার রেফারেন্স বিন্দু নয়।
