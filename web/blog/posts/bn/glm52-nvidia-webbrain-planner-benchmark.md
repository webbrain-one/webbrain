---
title: >
  GLM-5.2 এখনও WebBrain-এর নতুন প্ল্যানার রেফারেন্স নয়
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  আমরা NVIDIA-তে WebBrain-এর frozen, full, mid ও compact browser-agent first-tool planner suite-গুলোতে z-ai/glm-5.2 চালিয়েছি। এটি পুরোনো Sonnet রেফারেন্সের চেয়ে বেশি শক্তিশালী open-model frontier প্রার্থী হওয়া উচিত, কিন্তু planner-এর এই সংকীর্ণ ফলাফল বেশি সতর্ক।
excerpt: >
  GLM-5.2 পুনরায় চালানোর পরে শূন্য transport error-এর সাথে 100 কেসের চারটি WebBrain planner suite সম্পন্ন করেছে। frozen সারিটি 69% Sonnet alignment, 21টি exact first call এবং 36টি ideal tool-name match-এ অবস্থান করছে।
titleTag: >
  GLM-5.2 এখনও WebBrain-এর নতুন প্ল্যানার রেফারেন্স নয় - WebBrain ব্লগ
ogTitle: >
  GLM-5.2 এখনও WebBrain-এর নতুন প্ল্যানার রেফারেন্স নয়
ogDescription: >
  z-ai/glm-5.2 NVIDIA-তে WebBrain-এর frozen, full, mid ও compact planner suite সম্পন্ন করেছে, কিন্তু এর first-tool ফলাফল একে এখনও নতুন WebBrain রেফারেন্স বিন্দু করে না।
twitterTitle: >
  GLM-5.2 WebBrain planner benchmark
twitterDescription: >
  NVIDIA-র মাধ্যমে GLM-5.2: WebBrain-এর frozen/full/mid/compact first-tool planner ফলাফল, 69% frozen Sonnet alignment সহ, কোনো serving-speed দাবি ছাড়া।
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
  `z-ai/glm-5.2` হলো সেই ধরনের open frontier-model প্রার্থী যার জন্য WebBrain-এর মনোযোগ দেওয়া উচিত। আমরা NVIDIA-এর OpenAI-compatible chat-completions endpoint ব্যবহার করে WebBrain-এর frozen planner সেট এবং বর্তমান Full, Mid ও Compact prompt tier-এ এটি চালিয়েছি। আগে প্রত্যাশা ছিল উঁচু: সাধারণ অনেক সেটিং-এ এই শ্রেণির মডেল পুরোনো Sonnet রেফারেন্সের চেয়ে ভালো হওয়া উচিত। তবে WebBrain-এর first-tool browser planner harness-এ ফলাফলটি কাজের, কিন্তু রেফারেন্স নির্ধারণকারী নয়।
---

## এই রান কেন গুরুত্বপূর্ণ

[NVIDIA-এর API reference](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) তার chat-completions API-এর মাধ্যমে পাওয়া যায় এমন একটি Large Language Model হিসেবে `z-ai/glm-5.2`-কে তালিকাভুক্ত করে। এটি WebBrain planner পরীক্ষার জন্য একে সহজ লক্ষ্য বানায়: একই runner, একই first-tool scoring lens, কিন্তু এমন একটি মডেল যা স্থিতিশীল রেফারেন্স লাইন হিসেবে আমরা যে পুরোনো Sonnet snapshot ব্যবহার করছি তার চেয়ে frontier-এর কাছে থাকা উচিত।

শেষ বাক্যটি গুরুত্বপূর্ণ। আমরা "Sonnet match"-কে সার্বজনীন বুদ্ধিমত্তার স্কোর হিসেবে **পড়ি না**। এই পোস্টগুলোতে এর অর্থ বেশি সংকীর্ণ: 23 মে 2026-এর সংরক্ষিত Claude Sonnet 4.6 সারির সাথে মডেলটি কি একই প্রথম tool name বেছেছে? সেই Sonnet সারি কাজের কারণ এটি আমাদের একটি নির্দিষ্ট, বাস্তব browser-agent behavior trace দেয়। এটি পবিত্র কিছু নয়।

এখানে প্রশ্নটি সহজ: GLM-5.2 কি আরও ভালো WebBrain planner রেফারেন্স বিন্দু হতে পারে, বা অন্তত স্পষ্টভাবে পুরোনো Sonnet-আকৃতির baseline-কে সরিয়ে দিতে পারে?

এই রান থেকে তা হয়নি।

## আমরা কী চালিয়েছি

frozen রানটি সাম্প্রতিক planner পোস্টগুলোতে ব্যবহৃত একই 23 মে 2026 WebBrain baseline ব্যবহার করেছে: Claude Sonnet 4.6-এর system prompt ও 41-tool schema, system hash `5c4fac1387025050`।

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

এরপর আমরা বর্তমান tool schema সহ বর্তমান WebBrain Act prompt tier-গুলো চালিয়েছি:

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

এটি একটি native OpenAI structured-tools রান ছিল। কোনো chat-template fallback ব্যবহার করা হয়নি, এবং request payload সংরক্ষণ করা হয়নি।

একটি operational নোট: আমরা NVIDIA-এর free tier ব্যবহার করেছি, তাই পুরো সেট সম্পূর্ণ হতে সময় লেগেছে এবং resumed pass প্রয়োজন হয়েছিল। এই রানটি serving-performance দাবি করতে আমি ব্যবহার করব না।

রেপো-তে ফলাফলের ফাইল:

| Suite | ফলাফলের ডিরেক্টরি |
| --- | --- |
| Frozen | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| Full | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| Mid | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| Compact | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## ফলাফল

ফলাফলের সবচেয়ে সুস্থ অংশ হলো নির্ভরযোগ্যতা: অন্তর্ভুক্ত চারটি suite-ই 100/100 কেসে শেষ হয়েছে, এবং parse হওয়া প্রতিটি first tool call সেই suite-এর schema-র জন্য বৈধ tool name ব্যবহার করেছে।

planner-মানের পাঠটি বেশি মিশ্র। frozen সারিটি পুরোনো Sonnet trace-এর বিপরীতে সবচেয়ে পরিষ্কার apple-to-apple তুলনা, এবং এটি 69/100 Sonnet-name alignment-এ দাঁড়ায়। এটি সম্মানজনক, কিন্তু এই benchmark-এর নতুন অ্যাঙ্কর হিসেবে GLM-5.2-কে বসানোর জন্য যথেষ্ট নয়। বর্তমান Full, Mid ও Compact tier-গুলো প্রায় একই সীমার মধ্যে থাকে, যা কাজের কারণ এটি ইঙ্গিত দেয় যে ফলাফলটি শুধু frozen-prompt-এর artifact নয়।

exact ও ideal-name স্কোরগুলোও সতর্ক। GLM-5.2 যৌক্তিক browser tool বেছে নিতে পারে, কিন্তু এই frozen কেসগুলোতে WebBrain-এর প্রমিত প্রথম কাজে সে ধারাবাহিকভাবে পৌঁছায় না।

## পাঠ

আমার পাঠ হলো: GLM-5.2 WebBrain matrix-এ রাখার মতো গুরুত্বপূর্ণ মডেলই থাকছে, কিন্তু এই ফলাফলটি পুরোনো Sonnet রেফারেন্স প্রতিস্থাপন করে না। মডেলের সামগ্রিক ক্ষমতার দিক থেকে এটি সেই পুরোনো Sonnet snapshot-এর চেয়ে বেশি শক্তিশালী হওয়া উচিত; এই harness কেবল ভিন্ন, বেশি সংকীর্ণ প্রশ্ন জিজ্ঞেস করছে।

পরের ভালো তুলনা সম্ভবত আরেকটি পুরোনো Sonnet সারি নয়। পরবর্তী frontier ব্যাচ: ChatGPT 5.6 Sol, Claude Fable 5 এবং অন্যান্য নতুন top-tier সিস্টেম, যখন সেগুলোকে একই suite-এ চালানো ব্যবহারিক হবে। আমরা free tier-এর বাইরেও GLM-5.2 পুনরায় চালাতে পারি, যেখানে operational সীমাবদ্ধতাগুলো বেশি পরিচ্ছন্ন।

এই মুহূর্তে, রক্ষণশীল সিদ্ধান্ত হলো:

> GLM-5.2 একটি গুরুতর WebBrain planner প্রার্থী, কিন্তু এখনও WebBrain-এর নতুন planner রেফারেন্স বিন্দু নয়।
