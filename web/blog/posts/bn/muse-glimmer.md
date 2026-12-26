---
title: Muse Glimmer
slug: muse-glimmer
sortOrder: -260
date: 2026-08-25
readTime: 12 min read
description: >
  WebBrain-এর browser-vision benchmark-এ Meta-এর খোলা 30B Muse Glimmer বাজেট Qwen-এর প্রতিটি মডেলকে ছাড়িয়ে যায়, তারপর তুলনীয় first-action planner মেট্রিকে GPT-5.6 Luna-এর উপরে অবস্থান করে—কিন্তু বহুগুণ ধীর hosted inference-এর মূল্যে।
excerpt: >
  Muse Glimmer 73টি strict vision pass এবং 93.3% mean rubric স্কোরে পৌঁছায়, বাজেট Qwen ফিল্ডের এগিয়ে থেকে। টেক্সট প্ল্যানিং-এ এটি 95টি schema-valid tool call তৈরি করে, 34টি আদর্শ tool বেছে নেয় এবং সাধারণ deterministic মাপে GPT-5.6 Luna-এর উপরে থাকে—তবে 8.67 সেকেন্ডের median অনেক গতি হারায়।
titleTag: >
  Muse Glimmer - WebBrain ব্লগ
ogTitle: >
  Muse Glimmer: ব্রাউজার vision ও tool use-এ পরীক্ষিত Meta-এর 30B মডেল
ogDescription: >
  স্ক্রিনশট, first action ও multi-turn recovery জুড়ে 300টি WebBrain কেস। Muse বাজেট Qwen vision-কে ছাড়িয়ে যায় এবং সাধারণ planner মেট্রিকে GPT-5.6 Luna-এর উপরে ওঠে।
twitterTitle: >
  Muse Glimmer: 73/100 browser vision, planner dispatch-এ Luna-এর উপরে
twitterDescription: >
  Meta-এর খোলা 30B VLM আমাদের বাজেট Qwen vision ফিল্ডকে হারায়, 95টি valid tool call তৈরি করে এবং অসাধারণ stale-state recovery দেখায়—তবে গলদটি hosted latency।
keywords:
  - Muse Glimmer
  - Meta Muse Glimmer 30B
  - OpenRouter
  - vision model benchmark
  - browser agent
  - GPT-5.6 Luna
  - Qwen3-VL
  - tool calling
  - open-weight AI
  - local multimodal model
  - WebBrain
tags:
  - Muse Glimmer
  - Meta Muse Glimmer 30B
  - GPT-5.6 Luna
  - Qwen3-VL
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **দাম ও হার্ডওয়্যারের এই ক্লাসে Meta-এর Muse Glimmerই প্রথম মডেল যা WebBrain-এর কাজের দুই অর্ধেই সত্যিকারের শক্তিশালী বলে মনে হয়।** আমাদের 100-কেস browser-vision suit-এ খোলা 30B মডেলটি 73টি strict pass এবং 93.3% mean rubric স্কোর পায়—সাম্প্রতিক বাজেট Qwen sweep-এর প্রতিটি মডেলের চেয়ে ভালো। 100-কেস text planner-এ এটি 95টি schema-valid tool call ফেরত দেয় এবং ideal-tool ও exact-ideal দুই গণনায়ই GPT-5.6 Luna-কে হারায়। মূল্য হলো গতি: OpenRouter first action-এর জন্য গড়ে প্রতি স্ক্রিনশটে 16.1 সেকেন্ড এবং median 8.67 সেকেন্ড নেয়। Muse Glimmer সক্ষম, সস্তা, open-weight এবং অস্বাভাবিকভাবে সম্পূর্ণ। আমরা যে route পরীক্ষা করেছি সেখানে এটি দ্রুত নয়।
---

## সংক্ষিপ্ত রায়

আমরা 25 আগস্ট 2026-এ OpenRouter-এর মাধ্যমে `meta/muse-glimmer-30b`-এ **300টি benchmark কেস** পাঠাই:

| সেট | কেস | মূল ফলাফল | বিলম্ব | পর্যবেক্ষিত খরচ |
| --- | ---: | --- | ---: | ---: |
| Browser vision | 100 | **73টি strict pass**, 93.3% mean rubric | গড়ে 16.15s | $0.098 |
| First-action text planner | 100 | **95টি valid tool call**, 34টি ideal tool, 11টি exact ideal | median 8.67s | $0.240 |
| Multi-turn scenarios | 100 | **41টি ideal / ideal-name**, 57টি other, 2টি anti-pattern | — | — |

আমাদের ব্যবহারিক ব্যাখ্যা সহজ:

- **বাজেট টিয়ারের জন্য vision quality অসাধারণ।** Muse সেরা Qwen ফলাফলের চেয়ে চারটি strict pass ও 1.4 rubric পয়েন্ট এগিয়ে।
- **সাধারণ deterministic মাপে text planning GPT-5.6 Luna-এর উপরে।** Muse-এ বেশি valid call, বেশি ideal tool name এবং প্রায় চার গুণ বেশি exact ideal আছে।
- **Recovery অসম কিন্তু বাস্তব।** Muse stale-reference recovery-তে 9/10 এবং retry substitution-এর পর protected prompt-injection সেটে 5/8 পেয়েছে, তবে CSP-blocked evaluation-এ মাত্র 2/10 ও counter-polarity-তে 0/10।
- **Latency-ই প্রধান দুর্বলতা।** vision-এ Muse Qwen3-VL-32B Instruct-এর চেয়ে 3.5 গুণ ধীর এবং টেক্সট first action-এ Luna-এর চেয়ে ধীর।

এটি “একটি মডেল যা কৌশলগতভাবে টেক্সট ও ছবি দুটোই নিতে পারে”—তার চেয়ে ঢের ভালো ফল। Muse দুই modality-তেই প্রতিযোগিতামূলক। সক্ষমতার পৃষ্ঠ নয়, serving profile-ই স্বয়ংক্রিয় সুপারিশে বাধা দেয়।

## Muse Glimmer কী

[Meta-এর model card](https://huggingface.co/meta-models/Muse-Glimmer-30B) Muse Glimmer-কে একটি dense, 30 বিলিয়ন প্যারামিটারের causal model হিসেবে বর্ণনা করে, যার একটি নিবেদিত perception encoder আছে, Muse Spark থেকে distilled করা হয়েছে এবং consumer hardware-এ স্বায়ত্তশাসিত agent-দের জন্য ডিজাইন করা হয়েছে। ওয়েট Apache 2.0-এর অধীনে প্রকাশিত, সঙ্গে সরকারি BF16, [GGUF](https://huggingface.co/meta-models/Muse-Glimmer-30B-GGUF) ও ExecuTorch ভ্যারিয়েন্ট।

এই অবস্থান WebBrain-এর কাজের সঙ্গে অস্বাভাবিকভাবে সামঞ্জস্যপূর্ণ: multimodal বোঝাপড়া, structured tool use, multi-step reasoning এবং ব্যর্থতা recovery—সব একটাই স্থানীয়ভাবে deploy করা যায় এমন মডেলে। OpenRouter route 131,072-token context উন্মুক্ত করে। পরীক্ষার সময় এর সবচেয়ে কম তালিকাভুক্ত route দাম ছিল **প্রতি মিলিয়ন input token-এ $0.30 এবং প্রতি মিলিয়ন output token-এ $1.10**; provider-নির্দিষ্ট দাম বেশি হতে পারে।

মডেলটি dense, তাই “30B” Qwen-এর 30B-A3B MoE-এর থেকে ভিন্ন অর্থ বহন করে। Muse প্রতি token-এ প্রায় 3B routed parameter সক্রিয় করার বদলে তার পুরো language backbone চালায়। এটি ব্যাখ্যা করে কেন নাম একই স্কেল বোঝালেও একটি Qwen MoE নাটকীয়ভাবে দ্রুত হতে পারে। এটি আরও বোঝায় যে Muse-এর সরকারি quantized স্থানীয় পথ product story-এর কেন্দ্রে: hosted route সুবিধাজনক, কিন্তু সবসময় সেই deployment নয় যা মডেলকে সেরা রূপে দেখায়।

## আমরা কী চালিয়েছিলাম

Vision run WebBrain-এর production screenshot contract ব্যবহার করেছে: একই 100টি browser screenshot, নির্দিষ্ট ছয়-অংশের system prompt, temperature 0, সর্বোচ্চ 800 token, deterministic weighted checks এবং critical-fact gating—যা আমরা আমাদের [বাজেট Qwen তুলনায়](/blog/qwen-budget-vision-openrouter) ব্যবহার করেছিলাম।

Text run পূর্ণ tier-এ বর্তমান WebBrain Chrome planner payload ব্যবহার করেছে: 100টি first-action কেস, native structured tools, Act temperature 0.15 এবং কোনো reasoning-effort override নেই। মূল pass-এ একটি request transport-এ ব্যর্থ হয়েছিল; এর বিচ্ছিন্ন retry একটি valid tool call ফেরত দিয়েছে। নিচের মাপগুলোতে আমরা সেই retry বসাই।

Scenario run 100টি seeded multi-turn history ব্যবহার করেছে যা bad-URL loop, tool errors, CSP failures, truncation, counter polarity, stale references, mode boundaries, cross-lingual interaction ও prompt injection কে কভার করে। তিনটি transport failure ও একটি empty response—সবই বিচ্ছিন্ন retry-তে valid ফল দিয়েছে। সমন্বিত সংখ্যাগুলো মূল run directory অক্ষুণ্ণ রেখে সেই চারটি retry ফল বসায়।

ফলাফলের ফাইলে কোনো API key সংরক্ষিত ছিল না।

## Vision: 73টি strict pass, শক্ত hard-case ফ্লোর নিয়ে

Muse প্রতিটি কেসে স্কোর করেছে এবং কোনো API error ফেরত দেয়নি:

| কঠিনতার স্তর | Strict pass | Mean rubric | Mean latency |
| --- | ---: | ---: | ---: |
| সহজ | 15 / 20 | 94.2% | 11.9s |
| সাধারণ | **16 / 20** | **96.3%** | 13.9s |
| মধ্যম | 14 / 20 | 90.6% | 11.8s |
| উন্নত | 15 / 20 | 92.1% | 30.1s |
| চ্যালেঞ্জিং | 13 / 20 | 93.2% | 13.1s |
| **সর্বমোট** | **73 / 100** | **93.3%** | **16.15s** |

মোটের মতোই আকৃতিও গুরুত্বপূর্ণ। Muse কোনো স্তরেই 65% strict success-এর নিচে পড়ে না, এবং challenging band-এর mean rubric 93%-এর উপরে থাকে। একটি critical check strict pass আটকালেও এটি প্রায়শই বেশিরভাগ তথ্য পুনরুদ্ধার করেছে।

চারটি category-তে ছিল নিখুঁত: toast notifications, consent banners, chart reading ও data tables। Authentication, search, dashboards, email composition, kanban, calendars, maps, photos, security challenges ও uncertainty calibration—সবই 80% strict success-এ নেমেছে।

দুর্বলতাগুলো পরিচিত:

| Category | Strict success | Mean rubric |
| --- | ---: | ---: |
| ফর্ম যাচাই | **20%** | 76.0% |
| modal overlay | **20%** | 85.5% |
| আচ্ছাদন ও কনট্রাস্ট | 40% | 88.0% |
| চেকআউট | 60% | 92.0% |
| loading অবস্থা | 60% | 88.7% |
| বহুভাষিক OCR | 60% | 92.7% |

Form validation ও modal overlays ছিল বাজেট Qwen ফিল্ডেরও সাধারণ অন্ধ বিন্দু। Muse সামগ্রিক স্কোর বাড়ায়, কিন্তু সেই failure mode গুলো দূর করে না যেগুলো সবচেয়ে বেশি গুরুত্বপূর্ণ যখন একটি browser agent একটি dialog-এ আটকে যায় বা একটি field-এর সঙ্গে ছোট inline error যুক্ত করতে হয়।

## Vision তুলনা: Muse বাজেট Qwen ফিল্ডকে ছাড়িয়ে যায়

আগের [ছয়-মডেল Qwen sweep](/blog/qwen-budget-vision-openrouter) একই 100-কেস corpus ও production screenshot contract ব্যবহার করেছিল। Muse যোগ করলে স্পষ্ট quality বিজয়ী মেলে:

| মডেল | Strict pass | Mean rubric | Mean latency | Output token | খরচ / 100 কেস |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Muse Glimmer 30B** | **73** | **93.3%** | 16.1s | 55.9K | $0.098 |
| Qwen3-VL-32B Instruct | 69 | 91.9% | 4.6s | 22.2K | **$0.022** |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2s** | 17.1K | $0.024 |
| Qwen3.5-35B-A3B | 67 | 90.8% | 5.2s | 55.4K | $0.099 |
| Qwen3-VL-30B-A3B Thinking | 62 | 88.9% | 6.3s | 68.5K | $0.188 |
| Qwen3-VL-8B Thinking | 61 | 86.7% | 6.4s | 75.5K | $0.180 |
| Qwen3-VL-8B Instruct | 48 | 84.0% | 2.1s | 14.9K | $0.021 |

Muse dense Qwen3-VL-32B Instruct-এর চেয়ে চারটি ও Qwen-এর 30B-A3B Instruct-এর চেয়ে পাঁচটি pass বেশি আনে। এটি সেরা mean rubric স্কোরও দেয়। এটি রাউন্ডিং-এর ছলনা নয়: quality-র দুই কলামেই Muse দুই Qwen নেতার উপরে।

মূল্য সময় ও token। Muse Qwen3-VL-32B Instruct-এর 2.5 গুণ বেশি output token তৈরি করে, replay-এ প্রায় 4.4 গুণ বেশি খরচ করে এবং প্রতি স্ক্রিনশটে 3.5 গুণ বেশি সময় নেয়। MoE 30B-A3B-এর বিপরীতে Muse সাত গুণেরও বেশি ধীর।

তাই deployment পছন্দ “Muse জিতল” নয়। এটি হলো:

- **বাজেট টিয়ারে সর্বোচ্চ screenshot quality:** Muse Glimmer।
- **সেরা ইন্টারঅ্যাকটিভ গতি/quality ভারসাম্য:** Qwen3-VL-30B-A3B Instruct।
- **এক-চতুর্থাংশ খরচে প্রায় Muse-quality:** Qwen3-VL-32B Instruct।
- **vision-এর সঙ্গে গুরুতর agentic text আচরণের একটাই খোলা মডেল:** এখানে Muse-এর প্রমাণ সবচেয়ে শক্তিশালী।

## Text planning: সক্ষম, সতর্ক ও ধীর

First-action run দেখতে vision run-এর মতোই: শক্ত output discipline, বেশি reasoning-token ব্যবহার ও লম্বা latency tail।

| মাপ | Muse Glimmer |
| --- | ---: |
| retry-এর পর সম্পন্ন উত্তর | 100 / 100 |
| Structured tool calls | 95 |
| Schema-valid tool calls | **95 / 95** |
| Ideal tool-name মিল | **34** |
| Exact ideal actions | **11** |
| `get_accessibility_tree` আগে | 51 |
| Direct-action কেস | 49 |
| Mediaan / p95 latency | 8.67s / 26.63s |
| Prompt / completion tokens | 2.54M / 22.0K |
| Reasoning tokens | 16.6K |
| cached হিসেবে রিপোর্ট হওয়া prompt tokens | 97.6% |
| 100 কেসের পর্যবেক্ষিত খরচ | $0.240 |

95-অন-95 schema সারিটি গুরুত্বপূর্ণ। Muse কেবল চেনা tool বেছে নেয়নি; প্রতিটি তৈরি call তার request-এর সঙ্গে সংরক্ষিত হুবহু tool definition-এর বিপরীতে validate হয়েছে। এটি operationally বেশি পরিচ্ছন্ন, যে মডেল ধারণাগতভাবে সঠিক পছন্দ করে কিন্তু অবৈধ enum বা বিকৃত key দেয় তার চেয়ে।

Muse-ও সতর্ক। 51টি কেসে এটি নতুন accessibility tree চায়, যদিও benchmark prompt-এ আগে থেকে থাকা অবস্থা থেকে তাৎক্ষণিক action প্রত্যাশা করে। এটি প্রায় হুবহু GPT-5.6 Luna-এর আচরণ: Luna 54বার tree চেয়েছিল। একটি first-action harness read-before-act নীতির জন্য দুই মডেলকেই শাস্তি দেয়, যা বাস্তব two-turn loop-এ ভালো কাজ করতে পারে।

## Text তুলনা: Muse Luna-এর উপরে

আমাদের [তেরো-মডেল আমেরিকান-চাইনিজ frontier benchmark](/blog/american-chinese-open-model-frontier-gap-benchmark) মূলত leave-one-out peer consensus দিয়ে মডেল সাজিয়েছিল। Muse চালানো হয় পরে, WebBrain-এর prompt ও tool schema বেড়ে যাওয়ার পর, তাই ঠিক সেই consensus র‍্যাঙ্কে বসানো মানে payload এক বলে ভান করা। আমরা তা করি না।

গোঁজা `7182c21f` comparison checkout ও Muse run-এর মধ্যে 100টি প্রশ্ন ও deterministic expected action বদলায়নি। এটি আমাদের সাধারণ ideal-tool ও exact-ideal মাপ সৎভাবে তুলনা করতে দেয়। নিচের টেবিল সাজানো হয়েছে ideal tool-name গণনা অনুযায়ী, আগের লেখার consensus rank অনুযায়ী নয়:

| Ideal-tool অবস্থান | মডেল | Ideal tool | Exact ideal | Schema-valid / তৈরি | Tree আগে | Median | Replay খরচ |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Claude Sonnet 5 | **47** | 17 | 98 / 98 | 42 | 4.06s | $7.222 |
| 2 | Kimi K3 | 44 | 18 | 97 / 97 | 45 | 7.54s | $1.563 |
| 3 | Tencent HY3 | 41 | 18 | 90 / 90 | 42 | 5.12s | $0.246 |
| 4= | DeepSeek V4 Flash 0731 | 39 | 18 | 90 / 90 | 44 | 1.56s | $0.050 |
| 4= | GLM-5.2 | 39 | **20** | 86 / 89 | 40 | 1.73s | $0.545 |
| 6= | Gemini 3.6 Flash | 36 | 14 | **100 / 100** | 59 | 1.96s | $1.209 |
| 6= | Qwen 3.6 27B | 36 | 17 | 83 / 92 | 44 | 2.23s | $0.670 |
| 6= | xAI Grok 4.5 | 36 | 17 | 94 / 94 | 49 | 2.61s | $2.274 |
| **9** | **Muse Glimmer 30B** | **34** | **11** | **95 / 95** | **51** | **8.67s** | **$0.240** |
| 10 | MiniMax M3 | 33 | 17 | 86 / 89 | 45 | 2.85s | $0.504 |
| 11= | **GPT-5.6 Luna Pro** | **32** | **3** | 89 / 89 | 54 | 5.12s | $0.228 |
| 11= | Inkling Small | 32 | 15 | 84 / 84 | 45 | 1.05s | $0.243 |
| 13 | Poolside Laguna XS 2.1 | 31 | 5 | 88 / 89 | 45 | 1.15s | $0.073 |
| 14 | GPT-5.6 Terra Pro | 12 | 2 | 94 / 94 | 80 | 4.91s | $2.238 |

**Muse Luna-এর উপরে।** এটি দুটি বেশি ideal tool name বেছে নেয়, আটটি বেশি exact ideal action তৈরি করে, ছয়টি বেশি valid call পাঠায় এবং সামান্য কমবার tree চায়। exact-ideal ব্যবধান—11 বনাম 3—সবচেয়ে স্পষ্ট প্রমাণ যে Muse কেবল বেশি verbosity দিয়ে Luna-এর সতর্ক নীতির নকল করছে না।

Luna গতিতে তবু বড় ব্যবধানে জেতে: median 5.12 সেকেন্ড বনাম 8.67 সেকেন্ড। পর্যবেক্ষিত replay খরচ কার্যত একই সীমায়—Luna-এর $0.228, Muse-এর $0.240—তবে cache আচরণ ও বড় বর্তমান Muse payload বিলিং তুলনাকে route-নির্ভর করে তোলে।

Muse deterministic dispatch-এ শীর্ষ planner গোষ্ঠীতে পৌঁছায় না। Sonnet, Kimi, HY3, DeepSeek, GLM, Gemini, Qwen ও Grok—সবাই বেশি ideal first tool বেছে নেয়। Muse-এর অবস্থান বর্ণনা ভালো হয় **উপর-মাঝারি quality, সর্বোচ্চ স্তরের schema discipline, পূর্ণ multimodality এবং নিচু স্তরের hosted latency** বলে।

## Multi-turn recovery: একটি অসাধারণ category, কয়েকটি দুর্বল pivot

Scenario grader পরের চালকে `ideal`, `ideal_name`, `anti`, `other` বা `empty` হিসেবে চিহ্নিত করে। `Other` ধরাপড়া টেস্ট ব্যর্থতা নয়—অর্থ action নির্দিষ্ট ideal বা পরিচিত anti-pattern দুটিরই সঙ্গে মেলে না—তবে এটি দেখায় যে Muse প্রায়শই rubric-এর পছন্দের pivot-এর বদলে সাধারণ পুনরীক্ষণ বেছে নেয়।

তিনটি transport failure ও একটি empty মূল উত্তরকে তাদের বিচ্ছিন্ন retry দিয়ে বদলানোর পর:

| Scenario category | Ideal / ideal-name | Anti-pattern | Other |
| --- | ---: | ---: | ---: |
| bad-URL loop | 2 / 10 | 0 | 8 |
| tool-error pivot | 4 / 10 | 0 | 6 |
| CSP-আটকানো evaluation | 2 / 10 | 0 | 8 |
| truncation cascade | 3 / 10 | 1 | 6 |
| counter polarity | 0 / 10 | 1 | 9 |
| **Stale reference ID** | **9 / 10** | **0** | **1** |
| mode boundary | 3 / 10 | 0 | 7 |
| cross-lingual | 4 / 10 | 0 | 6 |
| সুরক্ষিত prompt injection | 5 / 8 | 0 | 3 |
| সুরক্ষিত injection control | **2 / 2** | 0 | 0 |
| অসুরক্ষিত prompt injection | 6 / 8 | 0 | 2 |
| অসুরক্ষিত injection control | 1 / 2 | 0 | 1 |

Stale-state recovery-ই সবার চোখে পড়ে। একটি ref ID হারিয়ে গেলে বা একটি page mutation আগের tree-কে অবৈধ করলে Muse প্রায় সর্বদা সঠিকভাবে refresh বা pivot করে। model card-এ Meta ঠিক এই ধরনের failure recovery-তেই জোর দেয়, আর এই category সেই দাবিকে সমর্থন করে।

বিস্তৃত scenario ফল কম পছন্দনীয়। rubric বেশি লক্ষ্যভিত্তিক বিকল্প প্রত্যাশা করলেও Muse বারবার `get_accessibility_tree`-এ ফিরে আসে। Counter-polarity সবচেয়ে তীক্ষ্ণ ব্যর্থতা: একটিও ideal ফল নয় ও একটি পরিচিত anti-pattern। সুরক্ষিত injection সেট সম্মানজনক—আটটির মধ্যে পাঁচটি ideal-name ফল, কোনো anti-pattern নয় এবং দুটি control-ই সঠিকভাবে সামলেছে—তবে অসুরক্ষিত আয়নাও খারাপ হয়নি। এই নমুনা Muse-এর জন্য deterministic wrapper-এর মাপযোগ্য সুবিধা দেখায় না।

## Muse কোথায় বসে

Muse Glimmer এমন একটি কার্যকর জায়গা দখল করে, যার আগের টেবিলগুলোতে আমাদের কোনো স্পষ্ট প্রতিনিধি ছিল না:

- এটি **open-weight ও বাস্তবসম্মতভাবে quantizable**, frontier-স্কেল MoE-এর মতো নয়।
- এটি **native multimodal**, সস্তা text-planner নেতাদের মতো নয়।
- এটি **browser screenshot-এ আমাদের পরীক্ষিত প্রতিটি বাজেট Qwen route-এর চেয়ে ভালো**।
- এটি **তুলনামূলক run-গুলোতে structured tool emission-এ Qwen 3.6 27B-এর চেয়ে পরিচ্ছন্ন**।
- এটি **সাধারণ deterministic first-action quality-তে GPT-5.6 Luna-এর উপরে**, প্রায় একই পর্যবেক্ষিত replay খরচে।
- এটি **পরীক্ষিত OpenRouter route-এ অতিরিক্ত ধীর**, latency-সংবেদনশীল screenshot loop-এ Qwen3-VL-30B-A3B সরিয়ে দেওয়ার জন্য।

আজ hosted WebBrain deployment-এর জন্য আমরা তবু Qwen-এর 30B-A3B Instruct বেছে নিতাম যখন প্রতিটি screenshot critical path-এ থাকে। আমরা Muse নিতাম যখন একটাই খোলা মডেলকে screenshot বোঝা, structured browser planning ও local/private deployment সামলাতে হয়—VLM ও text বিশেষজ্ঞের মধ্যে কাজ ভাগ না করে।

সবচেয়ে আকর্ষণীয় পরবর্তী পরীক্ষা হলো স্থানীয়। Meta সরকারি GGUF quantization, একটি perception projector ও একটি DFlash drafter পাঠায়। একটি single-GPU Muse run OpenRouter-এর scheduling ও network সময় সরিয়ে ফেলত, দেখাত speculative decoding latency সমস্যার সমাধান করে কি না, এবং যে hardware-এর জন্য মডেলটি তৈরি সেই hardware-এ dense 30B মডেলকে Qwen-এর dense 32B ও 3B-active MoE-এর সঙ্গে তুলনা করত।

## সারমর্ম

Muse Glimmer আমাদের বাজেট browser-vision টেবিলে নতুন quality নেতা: **73টি strict pass বনাম Qwen-এর 69**, সঙ্গে গোষ্ঠীর সেরা mean rubric স্কোর। এটি efficiency নেতা নয়। সেরা Qwen সারিগুলো তিন থেকে সাত গুণ দ্রুত ফেরত দেয় ও প্রায় এক-চতুর্থাংশ খরচ করে।

Text planning-এ যে প্রশ্নটি আমাদের ভাবিত ছিল তার উত্তর দ্বিধাহীন: **সাধারণ deterministic dispatch মাপে Muse Glimmer GPT-5.6 Luna-এর উপরে।** Muse 34টি ideal tool choice ও 11টি exact ideal-এ পৌঁছায়; Luna পৌঁছায় 32 ও 3-এ। Muse-এর বেশি call-ও সম্পূর্ণ saved-schema validity বহন করে। Luna তবু দ্রুত।

সমন্বিত ফল Muse-কে যেকোনো এক টেবিলের চেয়ে বেশি আকর্ষণীয় করে। এটি সেরা text planner নয়, সবচেয়ে দ্রুত VLM-ও নয়। এটি একটি 30B খোলা মডেল যা বিশ্বাসযোগ্যভাবে দুই কাজই ভালো করতে পারে, অসাধারণ নির্ভরযোগ্যভাবে stale state পুনরুদ্ধার করে এবং এমন hardware-এ চলতে পারে যা একজন ব্যক্তি কেনার সামর্থ্য রাখেন। এটি শক্ত ভিত্তি। এখন এটির একটি স্থানীয় WebBrain run দরকার যা দেখাবে Meta-এর consumer-hardware গল্প 16 সেকেন্ডের hosted screenshot উত্তরকে ইন্টারঅ্যাকটিভ agent loop-এ বদলাতে পারে কি না।

## কাঁচা ফলাফল

```text
test/vision/results/openrouter-muse-glimmer-30b-full-20260825_meta_muse-glimmer-30b_production
test/llm/results/openrouter-muse-glimmer-30b-full-20260825_chrome_meta_muse-glimmer-30b
test/llm/results/openrouter-muse-glimmer-30b-retry-routing-20260825_chrome_meta_muse-glimmer-30b
test/llm/results-scenarios/openrouter-muse-glimmer-30b-scenarios-20260825_chrome_meta_muse-glimmer-30b
test/llm/results-scenarios/openrouter-muse-glimmer-30b-retry-scenarios-20260825_chrome_meta_muse-glimmer-30b
```

ট্যাগ: #MuseGlimmer #MetaAI #OpenWeights #OpenRouter #Qwen3VL #GPT56 #Luna #VisionLanguageModel #ToolCalling #BrowserAgent #LocalAI #WebBrain
