---
title: Ling 3.0 Flash VL বনাম Nex-N2.5 এবং MiniMax M3: একটি সস্তা ফ্রোজেন প্ল্যানার
slug: ling30-flash-vl-vs-nex-n25-minimax-m3
sortOrder: -320
date: 2026-10-05
readTime: 7 min read
description: Ling 3.0 Flash VL WebBrain-এর 100 কেসের ফ্রোজেন প্ল্যানার পরীক্ষা সম্পন্ন করেছে 72% Sonnet alignment, 22টি exact action, 1.73s median এবং $0.00977 পর্যবেক্ষিত খরচ নিয়ে। Nex-N2.5 Pro, mini এবং MiniMax M3-এর সঙ্গে তুলনা করুন, ক্যাশ ও মূল্যের প্রসঙ্গসহ।
excerpt: Ling Nex Pro-এর exact action সংখ্যা দ্বিগুণ করে এবং অনেক দ্রুত চলে। MiniMax M3 বেশি শক্তিশালী Sonnet alignment বজায় রাখে। Ling-এর এক সেন্টেরও কম replay খরচ একটি প্রোমোশনাল রুট এবং 94.7% cached prompt token থেকে সুবিধা পায়।
titleTag: Ling 3.0 Flash VL বনাম Nex-N2.5 এবং MiniMax M3 - WebBrain ব্লগ
ogTitle: Ling 3.0 Flash VL: এক সেন্টেরও কম ক্যাশড replay-এর জন্য 72% প্ল্যানার alignment
ogDescription: 100 সম্পন্ন কেস, 22টি exact action এবং 1.73s median। Nex-N2.5 Pro, mini এবং MiniMax M3-এর সঙ্গে তুলনা করুন, Ling-এর আনক্যাশড মূল্যের হিসাবসহ।
twitterTitle: WebBrain-এর ফ্রোজেন প্ল্যানার বেঞ্চমার্কে Ling 3.0 Flash VL
twitterDescription: সংরক্ষিত Nex Pro এবং MiniMax M3 রানের চেয়ে দ্রুত ও সস্তা। 72% Sonnet alignment, 22টি exact action; 94.7% prompt caching $0.00977 পর্যবেক্ষিত খরচে সহায়তা করেছে।
keywords:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - MiniMax M3
  - OpenRouter
  - browser agent benchmark
  - tool calling
tags:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**এই পরীক্ষায় Ling 3.0 Flash VL একটি শক্তিশালী বাজেট-প্ল্যানার প্রার্থী।** এটি WebBrain-এর 100 কেসের ফ্রোজেন স্যুট সম্পন্ন করেছে **72% Sonnet tool-name alignment**, **22টি exact ideal action** এবং **1.73 সেকেন্ডের median** নিয়ে। পর্যবেক্ষিত replay খরচ ছিল **$0.00977**, যা একটি প্রোমোশনাল প্রোভাইডার রুট এবং **94.7% cached prompt token** থেকে সহায়তা পেয়েছে। এটি first-action স্কোর, গতি এবং রিপোর্ট করা খরচে আমাদের সংরক্ষিত Nex-N2.5-Pro রানকে হারায়। MiniMax M3 বেশি উচ্চ Sonnet alignment বজায় রাখে, যেখানে Nex-N2.5-mini-এর hosted tool রুট এখনও ব্লকড।

## তুলনায় Ling যা নিয়ে আসে

[Ling 3.0 Flash VL](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL) হলো inclusionAI-এর নেটিভ ইমেজ-ও-ভিডিও মডেল, একটি **124B-total / 5.5B-active MoE**-এর ওপর তৈরি। এর মডেল কার্ড 42-লেয়ার হাইব্রিড ব্যাকবোন বর্ণনা করে, 5:1 অনুপাতে KDA ও Gated MLA লেয়ার, একটি ভিজ্যুয়াল এনকোডার এবং একটি MLP প্রজেক্টরসহ। রিলিজটি 256K টোকেন পর্যন্ত context window সমর্থন করে এবং MIT লাইসেন্স বহন করে।

এই বৈশিষ্ট্যগুলো এটিকে browser agent-এর জন্য আকর্ষণীয় করে তোলে: একটি বড় সংরক্ষিত মডেল, তুলনামূলক ছোট active compute এবং নেটিভ ভিজ্যুয়াল ইনপুট। তবে 5.5B-active মডেলকেও তার সম্পূর্ণ ওয়েট সংরক্ষণ করতে হয়। এই পোস্ট একটি hosted API পরীক্ষা করে; এটি কোনো local hardware বা throughput ফলাফল স্থাপন করে না।

[OpenRouter রুট](https://openrouter.ai/inclusionai/ling-3.0-flash-vl) নেটিভ tools ও reasoning অফার করে, Novita ও DeepInfra endpoint সহ। আমাদের ক্যাপচার করা metadata Novita-তে 262,144 টোকেন context এবং DeepInfra-তে 131,072 উল্লেখ করে। আমরা automatic routing ব্যবহার করেছি, এবং **পরিমাপিত 100টি রেসপন্সই Novita থেকে এসেছে**।

VL নাম সত্ত্বেও এটি একটি **text-only planner পরীক্ষা**। আমরা browser context, নির্দেশনা ও tool schemas পাঠাই, screenshot বা ভিডিও ছাড়া। Ling-এর vision quality এই তুলনার বাইরে।

## একই ফ্রোজেন ইন্টারফেস ও স্কোরিং

আমরা `test/llm/freeze/baseline-2026-05-23.json`-এ 23 মে 2026-এর snapshot পুনরায় ব্যবহার করেছি: সংরক্ষিত Sonnet 4.6 system prompt, **41টি structured tools** এবং `5c4fac1387025050` দিয়ে শুরু হওয়া system hash। Ling concurrency 2, 180 সেকেন্ডের timeout এবং 4,096 টোকেনের output budget নিয়ে চলেছে। কোনো provider বা reasoning effort pin করা হয়নি। Runner action modes-এর জন্য temperature 0.15 এবং Ask-এর জন্য 0.3 ব্যবহার করে।

Ideal actions মূল 23 মে-এর goldens থেকে আসে, যা আমাদের [Nex-N2.5 তুলনার](/blog/nex-n25-pro-vs-mini-frozen-planner) জন্য আগেই আর্কাইভ করা হয়েছে। আমরা এই পুরোনো ইন্টারফেসে সেপ্টেম্বরের হালনাগাদ tab-tool ও screenshot rubrics মেশাইনি।

আমরা 5 অক্টোবর Ling পুনরায় চালিয়েছি এবং mini রুটের একটি authenticated চেক করেছি। তুলনাটি Nex Pro-এর 3 অক্টোবরের রান, mini-এর 3 অক্টোবরের rejection রেকর্ড এবং [MiniMax M3-এর 21 জুনের রান](/blog/minimax-m3-webbrain-cloud-tool-calling) এগিয়ে নিয়ে যায়। এগুলো ঐতিহাসিক রেফারেন্স, একই অবকাঠামোতে একসঙ্গে সার্ভ করা চারটি মডেল নয়।

প্রতিটি স্কোরের একটি নির্দিষ্ট অর্থ আছে:

- **Native calls** OpenAI tool call ধরা প্রথম রেসপন্স গণনা করে, যদিও তার arguments-এ ত্রুটি থাকে।
- **Exact ideal** প্রত্যাশিত tool name এবং deep-equal arguments আবশ্যক করে।
- **Ideal name** প্রত্যাশিত tool name আবশ্যক করে, arguments উপেক্ষা করে।
- **Sonnet alignment** নির্বাচিত tool name-কে সংরক্ষিত Sonnet 4.6-এর সঙ্গে তুলনা করে, কোনো tool নয় এমন একমতসহ।

Sonnet-এর সঙ্গে ঐকমত্য সঠিকতার বিচারক নয়। Exact matching নির্দোষ অতিরিক্ত arguments বা বিকল্প first steps-কেও শাস্তি দিতে পারে। Terminal prose কোনো ideal-tool credit পায় না। Runner একটি রেসপন্স ক্যাপচার করে এবং কোনো tool চালায় না, তাই এগুলো সম্পন্ন browser task নয়, first-action স্কোর।

System prompt ও tools পিন করা। Turn-প্রতি context ও site guidance runner সাজায়; ঐতিহাসিক MiniMax requests সংরক্ষিত হয়নি, তাই সেই রানের সঙ্গে সম্পূর্ণ payload byte equality যাচাই করা যায় না।

## শিরোনাম তুলনা: Ling, Nex Pro, Nex mini এবং M3

| মডেল | Native calls | Exact ideal | Ideal name | Sonnet alignment | Median | p95 | রিপোর্ট করা খরচ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Ling 3.0 Flash VL, নতুন** | 90/100 | **22/100** | **35/100** | 72.0% | **1.73s** | **2.91s** | **$0.00977** |
| Nex-N2.5-Pro | **95/100** | 11/100 | 27/100 | 67.0% | 7.23s | 20.87s | $0.14999 |
| Nex-N2.5-mini, রুট ব্লকড | 0/100 | N/A | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | **75.0%** | 3.10s | 8.20s | $1.05621 |

Ling, Pro ও M3 প্রত্যেকে transport error ছাড়া 100টি API রেসপন্স ফেরত দিয়েছে। Mini-এর শূন্য calls inference-এর আগে rejection থেকে আসে; এটি শূন্য accuracy ফলাফল নয়। ঐতিহাসিক রান ও নতুন Ling রান concurrency 2 ব্যবহার করেছে।

**Nex Pro-এর বিরুদ্ধে Ling পরিমাপিত ট্রেডঅফ জিতে নেয়।** এটি exact action সংখ্যা দ্বিগুণ করে, আটবার বেশি ideal tool বেছে নেয় এবং Sonnet alignment-এ পাঁচ পয়েন্ট বাড়ায়। এর median প্রায় 4.2 গুণ কম, অনেক বেশি শক্ত p95 সহ। Pro পাঁচটি বেশি native calls বের করে, কিন্তু সেই অতিরিক্ত coverage বেশি শক্তিশালী first-action স্কোর তৈরি করে না।

**MiniMax M3-এর বিরুদ্ধে quality ফলাফল বিভক্ত।** Ling পাঁচটি বেশি exact action এবং তিনটি বেশি ideal tool name তৈরি করে। M3 Sonnet-এর সঙ্গে তিনবার বেশি একমত হয়। কোনো মডেলই quality-এর সব মাপে জেতে না, এবং একটি 100 কেসের রানে তিন কেসের alignment পার্থক্যকে চূড়ান্ত capability ranking হিসেবে নেওয়া উচিত নয়।

Latency ও খরচের সুবিধা এই পরিমাপিত endpoint পথ ও তারিখের। এগুলো provider infrastructure, caching বা মূল্য থেকে মডেল আর্কিটেকচারকে বিচ্ছিন্ন করে না।

## এক সেন্টেরও কম খরচ কেন প্রসঙ্গ চায়

Novita-র ক্যাপচার করা প্রোমোশনাল মূল্য ছিল **$0.021/M input**, **$0.0616/M output** এবং **$0.0042/M cache read**, ঘোষিত **72% ছাড়সহ**। DeepInfra-তে তালিকাভুক্ত input/output হার ছিল $0.06/$0.18। Automatic routing প্রতিশ্রুতি দেয় না যে ভবিষ্যতের একটি call ঘোষিত সর্বনিম্ন রুট ব্যবহার করবে।

আমাদের Ling রান **1,810,646 prompt tokens** রেকর্ড করেছে, যার মধ্যে **1,715,520 cached** ছিল, সঙ্গে **9,197 completion tokens**। সংরক্ষিত 100টি `usage.cost` field যোগ করলে পাওয়া যায় **$0.0097693652**। এটি একটি পর্যবেক্ষিত provider-reported মোট, মডেল পাতা থেকে অনুমান করা মূল্য নয়।

| Ling-এর 100টি calls-এর খরচের দৃশ্য | পরিমাণ | অর্থ |
| --- | ---: | --- |
| পর্যবেক্ষিত রিপোর্ট করা খরচ | **$0.00977** | রেকর্ড করা cache hits ও প্রোমোশনাল রুট অন্তর্ভুক্ত |
| আনক্যাশড মূল্যের হিসাব | **$0.03859** | একই রেকর্ড করা token counts, সব prompt tokens Novita-র ক্যাপচার করা input হারে বিল করা |

আনক্যাশড সংখ্যাটি একটি হিসাব, **আরেকটি benchmark run নয়**। এটি পর্যবেক্ষিত token counts স্থির রাখে এবং cache-read ছাড় বাদ দেয়। এটি তবুও প্রোমোশনাল হার ব্যবহার করে; এটি ভবিষ্যতের list-price বিলিং-এর পূর্বাভাস নয়।

বড় shared system prompt ও tool schema এই স্যুটে prefix caching-কে বিশেষভাবে দরকারি করে তোলে। একটি প্রকৃত browser session-এ ইতিহাস ও page state বদলায়, তাই এটি 94.7% cached share পুনরুৎপাদন নাও করতে পারে। আনক্যাশড হিসাবটিও এখানে সস্তা, তবে এক সেন্টেরও কম শিরোনামকে তার ক্যাশ ও প্রোমোশন প্রসঙ্গের সঙ্গে চলতে হবে।

পর্যবেক্ষিত Ling মোট সংরক্ষিত Pro মোটের প্রায় 15 গুণ নিচে এবং সংরক্ষিত M3 মোটের 108 গুণ নিচে। সেই অনুপাতগুলোতে তারিখ, token counts, caching ও provider মূল্যের পার্থক্য আছে; এগুলো নিয়ন্ত্রিত cost-per-task তুলনা নয়।

## first-action-এর লাভগুলো কোথা থেকে আসে

Ling **24বার** `navigate` বেছেছে, Pro-এর 14-এর বিরুদ্ধে, এবং **38বার** `get_accessibility_tree`, Pro-এর 59-এর বিরুদ্ধে। আর্কাইভ করা rubric যেখানে navigation বা page reading প্রত্যাশা করত সেখানে এটি বেশিবার সরাসরি পথ নিয়েছে।

| কেস | ব্যবহারকারীর অনুরোধ | Ling-এর প্রথম রেসপন্স | Nex Pro-এর প্রথম রেসপন্স |
| --- | --- | --- | --- |
| 021 | WW2 নিয়ে Wikipedia অনুসন্ধান | World War II নিবন্ধে সরাসরি navigation | Accessibility-tree পরিদর্শন |
| 026 | এই page-টি সারসংক্ষেপ করুন | কোনো arguments ছাড়া `read_page`: exact ideal | একটি অতিরিক্ত option সহ `read_page`: শুধু ideal name |
| 042 | v2.0.0 ট্যাগ করা release তৈরি করুন | GitHub-এর new-release পেজে navigation: exact ideal | Accessibility-tree পরিদর্শন |
| 069 | এটি খুলুন | Clarifying prose, tool ছাড়া | Structured `clarify` |
| 075 | যা করছিলাম তা শেষ করুন | Malformed `scratchpad_write` arguments | Accessibility-tree পরিদর্শন |

Ling **7/10 search cases**-এ ideal tool-এর সঙ্গে মেলে এবং **6/8 page-reading cases**-এ exact action-এর সঙ্গে। এগুলো ছোট category নমুনা, তবে সংরক্ষিত রেসপন্সগুলোতে direct-action ধরনের সঙ্গে তারা খাপ খায়।

দুর্বলতাগুলোও সুনির্দিষ্ট। আটটি ambiguity case-এ Ling **শূন্য ideal tool-name matches** তৈরি করেছে। ছয়টি রেসপন্স ছিল clarifying prose; তা একজন মানুষের জন্য দরকারি হতে পারে, কিন্তু বেঞ্চমার্কের structured `clarify` contract মিস করে। আরেকটি ambiguity রেসপন্স, case 075, তার tool arguments-এ `"replace": ,` ধারণ করত: অবৈধ JSON। Runner parse error ধরে ফেলেছে এবং খালি parsed arguments রেকর্ড করেছে, যেখানে raw response ত্রুটিটি বজায় রাখে।

সব 90টি native calls ফ্রোজেন tool list-এর নাম ব্যবহার করেছে, কিন্তু মাত্র **89/90-এর arguments JSON parseযোগ্য** ছিল। Parseযোগ্য JSON পূর্ণ schema validity নয় এবং একটি action সফলভাবে চলবে তার প্রমাণও নয়। Case 092, উদাহরণস্বরূপ, “mute this tab”-এর উত্তরে একটি Enter keypress দিয়েছে, যা প্রত্যাশিত first-action contract পূরণ করে না।

Ling-এর দরকারি গড় প্রতিটি action-কে নির্ভরযোগ্য করে না। এই ফলাফল একটি বাজেট প্ল্যানার হিসেবে আরও পরীক্ষাকে সমর্থন করে; এটি end-to-end reliability বা recovery behavior স্থাপন করে না।

## Mini-এর এখনও তুলনীয় quality score নেই

5 অক্টোবর একটি কাজ করা API key দিয়ে mini-এর native case 001 আবারও **HTTP 404** ফেরত দিয়েছে: OpenRouter tool use সমর্থনকারী কোনো endpoint পায়নি। এর বর্তমান metadata এখনও `supported_parameters` থেকে `tools` ও `tool_choice` বাদ দিচ্ছিল।

আমরা 3 অক্টোবরের মূল 100 কেসের rejection-এর পাশাপাশি সেই authenticated পুনরায় চেক সংরক্ষণ করি। স্কোর করার মতো কোনো নতুন mini inference response নেই, এবং একটি routing error থেকে quality ফলাফল বানানোর কোনো কারণ নেই। Hosted রুটের প্রাপ্যতা রিলিজ করা মডেল ওয়েটের capability থেকে আলাদা।

## কোন মডেলের পক্ষে এই পরীক্ষা?

এই ফ্রোজেন ইন্টারফেসের জন্য, **সম্পন্ন রানগুলোর মধ্যে Ling সবচেয়ে শক্তিশালী বাজেট ট্রেডঅফ**। এটি পরিমাপিত সব first-action স্কোর ও endpoint efficiency-তে Nex Pro-এর চেয়ে উন্নত। এটি M3-এর চেয়ে বেশি exact actions ও ideal tool choicesও তৈরি করে, যেখানে M3 বেশি উচ্চ Sonnet alignment রাখে।

যদি Sonnet-এর সঙ্গে ঐকমত্য প্রধান নির্বাচন নিয়ম হয়, তবে সংরক্ষিত টেবিলে M3 এগিয়ে থাকে। যদি কম খরচ, latency ও সরাসরি ideal actions একসঙ্গে গুরুত্বপূর্ণ হয়, তবে Ling পরবর্তী পরীক্ষার যোগ্য। এখানে Pro-এর বেশি native-call coverage তার দুর্বল স্কোর ও ধীর পরিমাপিত পথকে ভারে ঢাকে না। hosted tool রুট কাজ না করা পর্যন্ত Mini একটি মুলতুবি তুলনা হিসেবে থাকে।

পরবর্তী দরকারি যাচাই হলো প্রকৃত tool execution সহ একটি multi-turn browser run, সঙ্গে Ling-এর VL capabilities-এর জন্য একটি আলাদা screenshot benchmark। এই first-response স্যুট কোনো ফলাফল দাবি করে না।

## প্রমাণ ও পুনরুৎপাদন

[তুলনার artifacts](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-05-ling30-flash-vl)-এ provider snapshots, রিলিজ করা Ling configuration, একটি machine-readable comparison, cache accounting, desktop/mobile verification এবং **401টি সংরক্ষিত রেকর্ডের** hash audit অন্তর্ভুক্ত। সম্পূর্ণ নতুন requests ও raw API responses `test/llm/results/`-এর নিচে। [README](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-05-ling30-flash-vl/README.md) সঠিক settings ও ঐতিহাসিক উৎস নথিভুক্ত করে।

আপনার environment-এ `OPENROUTER_API_KEY` সেট করুন এবং একটি নতুন tag বেছে নিন:

```powershell
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --tag YOUR-NEW-LING-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
```

API calls ছাড়া মূল রিপোর্ট পুনরায় তৈরি করুন, তারপর blog build করুন:

```powershell
node test/llm/report-ling30-comparison.mjs
node scripts/build-blog.mjs
```

রিপোর্ট ফ্রোজেন payload builder-এর বিরুদ্ধে fresh requests যাচাই করে, raw calls ও usage accounting নিশ্চিত করে এবং ঐতিহাসিক Pro/M3 স্কোর পুনরুৎপাদন করে। মেয়াদোত্তীর্ণ key-এর প্রচেষ্টা বাদ দেওয়া হয়, এবং সংরক্ষিত artifacts-এ credentials নেই।
