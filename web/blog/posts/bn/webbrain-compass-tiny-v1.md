---
title: >
  WebBrain Compass Tiny-এর পরিচিতি: WebBrain-এর জন্য edge-আকারের Compact টুল রাউটিং
slug: webbrain-compass-tiny-v1
sortOrder: -281
date: 2026-09-05
readTime: 6 min read
description: >
  WebBrain Compass Tiny v1 হল WebBrain-এর Compact টুল লুপের জন্য তৈরি 2.6B মডেলের একটি private preview। আমাদের প্রথম রাউটিং সুটে এটি টুল-নাম অনুরূপতায় Qwen3.6-35B-A3B-এর সঙ্গে মিলে যায় এবং edge deployment-এর জন্য নির্ধারিত আকারে এটি যে local LFM2.5 base model থেকে প্রশিক্ষিত, তাকে আটটি রাউটিং ফলাফলে ছাড়িয়ে যায়।
excerpt: >
  একটি 2.6B মডেল সাধারণ যুক্তিতে 35B মডেলকে প্রতিস্থাপন করে না। কিন্তু WebBrain-এর সংকীর্ণ, production-আকৃতির Compact রাউটিং লুপের ভিতরে, Compass Tiny v1 Qwen3.6-35B-A3B-এর সঙ্গে একই টুল-নাম অনুরূপতা অর্জন করে এবং তার সমমানের local base model-কে আটটি রাউটিং ফলাফলে ছাড়িয়ে যায়।
titleTag: >
  WebBrain Compass Tiny v1-এর পরিচিতি - WebBrain ব্লগ
ogTitle: >
  WebBrain Compass Tiny v1: edge-এ Compact browser-tool রাউটিং
ogDescription: >
  WebBrain-এর 2.6B Compact মডেল preview, তার টুল-রাউটিং benchmark এবং একটি open-weights release কী প্রয়োজন—সে সম্পর্কে প্রথম ঝলক।
twitterTitle: >
  WebBrain Compass Tiny v1: একটি edge-আকারের Compact মডেল
twitterDescription: >
  Compass Tiny v1 WebBrain Compact টুল-নাম রাউটিং-এ 35B Qwen মডেলের সঙ্গে মিলে যায়। আরও পরীক্ষা এবং v1.1/v2-এর কাজ আসছে।
keywords:
  - WebBrain Compass Tiny
  - browser agent
  - tool calling
  - compact mode
  - edge AI
  - LFM2.5
  - Qwen
tags:
  - WebBrain Compass Tiny
  - edge AI
  - LFM 2.5
  - Qwen
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain Compass Tiny v1 হল Compact browser-tool লুপের জন্য তৈরি আমাদের প্রথম edge-আকারের মডেল।** আমরা দাবি করছি না যে 2.6B parameter সাধারণ যুক্তিতে একটি 35B মডেলের সমান। এই প্রথম সুট যা দেখায় তা বেশি সংকীর্ণ: একটি focused, grounded রাউটিং নীতি একটি ছোট মডেলকে প্রকৃত browser agent-এর ভিতরে দরকারি করে তুলতে পারে। Compass প্রত্যাশিত টুল-নাম বেছে নিতে Qwen3.6-35B-A3B-এর সঙ্গে মিলে যায়, এবং যে LFM2.5-2.6B base model থেকে এটি প্রশিক্ষিত তাকে আটটি রাউটিং ফলাফলে ছাড়িয়ে যায়। Qwen3.8-27B যেখানে তার খরচ ও footprint মানানসই, সেখানে এখনও মানের নেতা।
---

## সংক্ষিপ্ত সংস্করণ

Compass Tiny v1 আজ একটি private preview। আমরা একটি open-weights release-এর প্রস্তুতি নিচ্ছি যাতে বাকি release, provenance ও packaging পরীক্ষা শেষ হলে একে download করে local-এ চালানো যায়। সেই কাজ শেষ না হওয়া পর্যন্ত এটি public download নয়, এবং এই নিবন্ধটি একটি release ঘোষণা নয়।

মডেলটি WebBrain-এ তিনটি Compact আচরণের জন্য tuned:

1. যখন যৌক্তিক পরবর্তী পদক্ষেপ হয় উত্তর দেওয়া বা স্পষ্টকরণমূলক প্রশ্ন করা, তখন তা করে।
2. যখন পৃষ্ঠার প্রেক্ষাপট সমর্থন করে, তখন একটি grounded Compact tool call নির্গত করে।
3. যখন সরাসরি execution যৌক্তিক নয়, তখন বিরত থাকে বা escalate করে।

এটি "সার্বজনীনভাবে বেশি বুদ্ধিমান মডেল হওয়া"-র চেয়ে সংকীর্ণ, এবং এই সংকীর্ণতাই মূল কথা। একটি browser agent-কে সীমাবদ্ধ toolset থেকে তার পরবর্তী action বেছে নিতে হয়।

## আমরা কী মেপেছি

আমরা বর্তমান Compact Chrome suite চালিয়েছি: 100টি first-action কেস এবং 100টি stateful পরিস্থিতি। পরিস্থিতিগুলোর মধ্যে এগারোটি ইচ্ছাকৃতভাবে Compact-এর scope-এর বাইরে, তাই পরিস্থিতি-মানের denominator থেকে সেগুলো বাদ। ফলে scored পরিস্থিতি থাকে 89টি।

টেবিলটি দুটি ভিন্ন সংকেত রিপোর্ট করে। Exact reference action মানে হল টুল ও arguments প্রমিত পরবর্তী action-এর সঙ্গে মিলে গেছে। Expected tool name মডেলকে কৃতিত্ব দেয় যখন এটি সঠিক টুলের দিকে যায়, যদিও arguments আলাদা—এটি সম্পন্ন browser task নয়, রাউটিং মাপে।

প্রমিত পরবর্তী action লিখেছে Sonnet। এটি regression reference হিসেবে কাজ করে, যেকোনো যৌক্তিক live-browser কৌশলের oracle হিসেবে নয়: একটি সতর্ক মডেল সরাসরি click করার আগে কিছু পরীক্ষা করতে পারে। exact-reference কলাম পড়ার সময় সেটি মাথায় রাখুন।

| মডেল | Parameter | প্রথম-টার্নের structured call | Exact reference action (89-এর মধ্যে) | Expected tool name (89-এর মধ্যে) |
| --- | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | **42** |
| **WebBrain Compass Tiny v1** | **2.6B** | **81 / 100** | 4 | **42** |
| LFM2.5-2.6B বেস (লোকাল) | 2.6B | 80 / 100 | 4 | 34 |
| Qwen3.5-9B | 9B | 84 / 100 | 2 | 12 |

সুতরাং Compass কঠোর reference-এ 35B মডেলকে ছাড়ায় না। এই Compact suite-এ টুল-নাম রাউটিং-এ তার সঙ্গে মেলে। এটি 9B Qwen-এর চেয়ে 30টি expected-tool-name ফলাফল বেশি এবং local LFM base model-এর চেয়ে আটটি বেশি দেয়। পণ্যের প্রান্তের কাছে চলার জন্য নির্ধারিত মডেলের ক্ষেত্রে, যেখানে আকার, VRAM, latency ও নিয়ন্ত্রণযোগ্যতা কাঁচা সাধারণ সামর্থ্যের সমান গুরুত্বপূর্ণ, এটি ভালো শুরুর অবস্থান।

## নিয়ন্ত্রিত base-model তুলনা

base-model সারিটিই আমাদের সবচেয়ে গুরুত্বপূর্ণ তুলনা। আমরা pinned `LiquidAI/LFM2.5-2.6B` base revision local-এ পরিবেশন করেছি একই vLLM সংস্করণ, LFM2 parser, tokenizer, BF16 precision, 32K context window, Compact prompt, tools এবং benchmark harness-এর মাধ্যমে যা Compass-এর জন্য ব্যবহার করেছি।

base model প্রথম-টার্নে 80টি structured call, চারটি exact-reference পরিস্থিতি action এবং 34টি expected-tool-name ফলাফল তৈরি করেছে। Compass তৈরি করেছে 81, চার এবং 42। ইচ্ছাকৃতভাবে সংকীর্ণ এই পরিমাপে fine-tune exact-reference সংখ্যা যেখানে ছিল সেখানেই রেখে আটটি expected Compact রাউটিং ফলাফল যোগ করে।

এটি একটি সীমাবদ্ধ ফলাফল এবং আমরা সেভাবেই রিপোর্ট করতে চাই। Compass তার base-এর চেয়ে ব্যাপক সাধারণ-বুদ্ধির লাফ দিচ্ছে না। WebBrain-নির্দিষ্ট প্রশিক্ষণ পরবর্তী-action রাউটিং নীতিকে যেদিকে চেয়েছিলাম সেদিকে সরিয়েছে, মডেলকে একটুও বড় না করে।

## বড় মডেলরা যেখানে এখনও জিতে

Qwen3.8-27B এই তুলনায় সেরা মডেল যদি তার budget ও deployment footprint মেনে নেওয়া যায়। তার সর্বোচ্চ exact-reference স্কোর, প্রায় প্রতিবারই সে প্রথম-টার্নে tool call নির্গত করে, এবং এই run-এ পরিস্থিতিগুলো দ্রুত সম্পন্ন করেছে।

Compass সেই শ্রেণির প্রতিস্থাপক হিসেবে অবস্থিত নয়। দাবিটি ছোট: একটি 2.6B বিশেষজ্ঞ ইতিমধ্যেই ভালোভাবে scope-নির্ধারিত WebBrain Compact সিদ্ধান্ত সামলাতে পারে, তাই প্রতিটি কম-ঝুঁকির browser ধাপকে আর অনেক বড় planner-এর মধ্য দিয়ে যেতে হয় না।

Qwen3.6-35B-A3Bও একটি গুরুত্বপূর্ণ reference point, এবং expected tool name-এ Compass-এর সঙ্গে তার টাইকে সমান সাধারণ বুদ্ধি হিসেবে অতিরঞ্জন করে পড়া উচিত নয়। এটি task specialization-এর প্রমাণ। এটি বিস্তৃত যুক্তি, coding, জ্ঞান, বহুভাষিক প্রসাধ বা দীর্ঘমেয়াদি browser নির্ভরযোগ্যতা সম্পর্কে কিছুই বলে না।

## এর পর কী হবে

মূল্যায়ন এখনও শুরু হয়েছে মাত্র। আমরা আরও browser surface, দীর্ঘতর trajectory, tool-result recovery, calibrated escalation আচরণ এবং আরও বিস্তৃত বহুভাষিক কেস যোগ করছি।

কাজের roadmap-এ Compass v1.1 এবং শেষ পর্যন্ত v2 রয়েছে, আরও data, আরও লক্ষ্যনির্ধারিত মূল্যায়ন এবং স্পষ্ট release artifact-সহ। সেই কাজ সম্পন্ন হলে, এই private preview একটি open-weights বিকল্প হয়ে যাবে তাদের জন্য যারা WebBrain-native Compact আচরণ চায়, প্রতিটি action একটি বড় cloud model-এর মধ্য দিয়ে না পাঠিয়ে।

## পুনরুৎপাদনযোগ্যতার নোট

টেবিলের প্রতিটি মডেল একই Compact Chrome harness এবং একই structured tool schema-এর বিরুদ্ধে চলেছে। runner পরবর্তী response ধরে কিন্তু browser action চালানো নয়, তাই এই সংখ্যাগুলো end-to-end success rate নয়, রাউটিং metric। Provider route, sampling আচরণ ও model revision সবই সময়ের সঙ্গে বদলায়, তাই এটিকে একটি dated benchmark snapshot হিসেবে পড়ুন, স্থায়ী leaderboard হিসেবে নয়।

ট্যাগ: #WebBrain #CompassTiny #BrowserAgent #ToolCalling #EdgeAI #CompactMode #LFM25 #OpenWeights
