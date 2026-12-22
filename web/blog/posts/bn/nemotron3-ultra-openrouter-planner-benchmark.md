---
title: >
  Nemotron 3 Ultra বিশাল, ফ্রি, কিন্তু WebBrain প্ল্যানারের জয় নয়
slug: nemotron3-ultra-openrouter-planner-benchmark
sortOrder: -45
date: 2026-07-08
readTime: 6 min read
description: >
  আমরা OpenRouter-এ WebBrain-এর ফ্রোজেন 100-কেস ব্রাউজার-এজেন্ট ফার্স্ট-টুল বেঞ্চমার্কে nvidia/nemotron-3-ultra-550b-a55b:free চালিয়েছি। মোট 550B MoE মডেলটি রান সম্পন্ন করেছে, তবে সেরা প্ল্যানার সারির অনেক নিচে নেমেছে।
excerpt: >
  Nemotron 3 Ultra OpenRouter-এর ফ্রি এন্ডপয়েন্টের মাধ্যমে WebBrain-এর ফ্রোজেন প্ল্যানার বেঞ্চমার্ক সম্পন্ন করেছে, তবে 81টি পার্সড কল, 65% Sonnet অ্যালাইনমেন্ট এবং 40.6s p95 একে প্ল্যানার শর্টলিস্টের বাইরে রাখে।
titleTag: >
  Nemotron 3 Ultra বিশাল, ফ্রি, কিন্তু WebBrain প্ল্যানারের জয় নয় - WebBrain ব্লগ
ogTitle: >
  Nemotron 3 Ultra WebBrain প্ল্যানারের জয় নয়
ogDescription: >
  NVIDIA-এর মোট 550B Nemotron 3 Ultra ফ্রি এন্ডপয়েন্ট WebBrain-এর ফ্রোজেন প্ল্যানার রান সম্পন্ন করেছে, তবে Agents-A1, Hy3, Qwen 3.7 Plus এবং পুরোনো Qwen 3.6 সারির পেছনে পড়েছে।
twitterTitle: >
  Nemotron 3 Ultra WebBrain প্ল্যানার বেঞ্চমার্ক
twitterDescription: >
  OpenRouter-এ Nemotron 3 Ultra: 81টি পার্সড কল, 17টি এক্স্যাক্ট ফার্স্ট অ্যাকশন, 65% Sonnet অ্যালাইনমেন্ট এবং অত্যন্ত ধীর p95।
keywords:
  - WebBrain
  - Nemotron 3 Ultra
  - NVIDIA
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - Qwen 3.7 Plus
  - Agents-A1
  - Tencent Hy3
tags:
  - Nemotron 3 Ultra
  - NVIDIA
  - Qwen 3.7 Plus
  - Agents-A1
lede: >
  NVIDIA-এর **Nemotron 3 Ultra 550B-A55B** ঠিক সেই ধরনের মডেলের নাম যা ব্রাউজার-এজেন্ট বেঞ্চমার্ককে অনিবার্য করে তোলে: মোট 550B প্যারামিটার, 55B সক্রিয়, 1M টোকেনের context window, এবং agent orchestration, coding agents, deep research ও দীর্ঘ-স্থায়ী ওয়ার্কফ্লোকে ঘিরে অবস্থান। আমরা OpenRouter-এ WebBrain-এর ফ্রোজেন প্ল্যানার harness-এ `nvidia/nemotron-3-ultra-550b-a55b:free` চালিয়েছি। রানটি পরিষ্কারভাবে শেষ হয়েছে, কিন্তু প্ল্যানার ফলাফল হতাশাজনক।
---

## দাবি

[OpenRouter-এর মডেল পেজ](https://openrouter.ai/nvidia/nemotron-3-ultra-550b-a55b%3Afree) Nemotron 3 Ultra-কে NVIDIA-এর একটি frontier reasoning ও orchestration মডেল হিসেবে বর্ণনা করে, যার মোট 550B-এর মধ্যে 55B সক্রিয় প্যারামিটার, hybrid Transformer-Mamba MoE আর্কিটেকচার, টেক্সট ইনপুট/আউটপুট এবং সর্বোচ্চ 1M টোকেনের context window। এটি স্পষ্টভাবে agent orchestration, coding agents, deep research এবং জটিল enterprise কাজের জন্য উপস্থাপন করা হয়েছে।

[Hugging Face ওয়েটস পেজ](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16) model-card-এর ভাষায় একই কথা বলে: এটি চাহিদাপূর্ণ multi-step agent, দীর্ঘ-প্রসঙ্গ বিশ্লেষণ এবং কোড, গণিত ও বিজ্ঞান নিয়ে reasoning-এর জন্য অপ্টিমাইজ করা একটি frontier-scale খোলা মডেল।

এটি ভালো browser first-tool planner হওয়ার সমান নয়। WebBrain-এর harness বেশি সরু এবং বেশি কঠোর: মডেল একটি browser state, ব্যবহারকারীর নির্দেশ এবং 41-টুল browser-control schema দেখে, তারপর আমরা শুধু প্রথম tool call-এর স্কোর দিই।

## আমরা কী চালিয়েছি

আমরা OpenRouter-এর ফ্রি endpoint ব্যবহার করেছি:

```text
nvidia/nemotron-3-ultra-550b-a55b:free
```

রানটি সাম্প্রতিক planner পোস্টগুলোতে ব্যবহৃত একই 23 মে 2026-এর frozen WebBrain baseline ব্যবহার করেছে: Claude Sonnet 4.6-এর system prompt ও 41-টুল schema, system hash `5c4fac1387025050`।

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model nvidia/nemotron-3-ultra-550b-a55b:free \
  --tag 2026-07-08-openrouter-nemotron3-ultra-free \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

এটি ছিল একটি native OpenAI structured-tools রান। কোনো chat-template fallback ব্যবহার করা হয়নি, এবং request payload সংরক্ষণ করা হয়নি। কনকারেন্সি 1 রাখা হয়েছিল কারণ মডেলটি একটি free OpenRouter variant।

ফলাফলের ফাইল:

```text
test/llm/results/2026-07-08-openrouter-nemotron3-ultra-free_chrome_nvidia_nemotron-3-ultra-550b-a55b_free_frozen
```

## মূল ফলাফল

| মেট্রিক | OpenRouter-এর মাধ্যমে Nemotron 3 Ultra |
| --- | ---: |
| সম্পন্ন কেস | 100/100 |
| Transport error | 0 |
| পার্সড টুল কল | 81/100 |
| ফ্রোজেন schema-র বৈধ টুল নাম | 81/100 |
| কঠোর এক্স্যাক্ট ফার্স্ট-কল ম্যাচ | 17/100 |
| আদর্শ টুল-নাম ম্যাচ | 33/100 |
| Sonnet ম্যাচ, সব কেস | 65.0% |
| Sonnet ম্যাচ, যখন Sonnet টুল ব্যবহার করে | 64.1% |
| গড় লেটেন্সি | 12.14s |
| মিডিয়ান লেটেন্সি | 5.89s |
| p95 লেটেন্সি | 40.6s |
| সবচেয়ে ধীর কেস | 60.0s |
| মোট wall time | কনকারেন্সি 1-এ 1,214s |
| OpenRouter-এর রিপোর্ট করা খরচ | $0.00 |

ভালো খবর: endpoint টি সম্পূর্ণ 100-কেস স্যুট শূন্য transport error এবং কোনো rate-limit রিকভারি কাজ ছাড়াই সম্পন্ন করেছে। একটি ফ্রি 550B-total মডেল থেকে যা আশা করেছিলাম, এটি তার চেয়ে ভালো operational আচরণ।

খারাপ খবর: এটি শক্তিশালী WebBrain planner সারি নয়। no-tool হার বেশি, বর্তমান টেবিলের জন্য Sonnet অ্যালাইনমেন্ট কম, এবং লেটেন্সি অমসৃণ। একটি ফ্রি frontier-scale মডেলের জন্য মিডিয়ান সহনীয়, কিন্তু 40.6s p95 একে interactive browser planner হিসেবে কল্পনা করা কঠিন করে তোলে।

## কাছাকাছি হোস্টেড সারির বিপরীতে

স্পষ্ট তুলনাটি 550B প্যারামিটারের সম্পূর্ণ সংখ্যা নয়। এটি হলো সেই hosted planner সারি যেগুলো WebBrain সত্যিই OpenAI-compatible API-র মাধ্যমে কল করতে পারে।

| মডেল | পার্সড কল | এক্স্যাক্ট | আদর্শ নাম | Sonnet সব | Sonnet টুলসহ | মিডিয়ান | p95 | খরচ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |
| Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s | 3.0s | local |
| Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s | 17.0s | local |
| Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

Nemotron-এর exact স্কোর খারাপ নয়: 17/100 MiniMax M3 ও Qwen 3.6 35B-A3B-এর আশপাশে। কিন্তু বেশি প্রসারিত প্রতিটি planner সিগন্যাল খারাপ। এটি কম পার্সড কল বের করে, Sonnet-এর সাথে কম ঘনঘন অ্যালাইন হয়, এবং হোস্টেড Qwen 3.7 Plus ও Hy3 সারির চেয়ে অনেক খারাপ tail latency রাখে।

Hy3-এর তুলনা বিশেষভাবে পরিষ্কার, কারণ দুটি সারিই OpenRouter-এর ফ্রি variant ব্যবহার করেছে। Hy3 95টি পার্সড কল, 73% Sonnet অ্যালাইনমেন্ট এবং 9.16s p95 তৈরি করেছে। Nemotron 81টি পার্সড কল, 65% Sonnet অ্যালাইনমেন্ট এবং 40.6s p95 তৈরি করেছে। WebBrain-এর planner কাজের জন্য, Hy3 বিস্তর মার্জিনে শক্তিশালী ফ্রি OpenRouter প্রার্থী।

## যেখানে Nemotron শক্তিশালী

টুল বণ্টন ভাঙা নয়:

| টুল বা আউটপুট | প্রথম কল |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 23 |
| টুল কল নেই | 19 |
| `read_page` | 7 |
| `new_tab` | 3 |
| `clarify` | 2 |
| `execute_js` | 2 |
| `extract_data` | 2 |
| `download_social_media` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

মৌলিক browser-work বিভাগগুলো ভালো ছিল:

| বিভাগ | কেস | Sonnet-নাম ম্যাচ | আদর্শ-নাম ম্যাচ |
| --- | ---: | ---: | ---: |
| সরাসরি নেভিগেশন | 10 | 9 | 10 |
| অনুসন্ধান | 10 | 9 | 6 |
| ইমেইল | 6 | 5 | 0 |
| স্ক্রোলিং / পরিদর্শন | 4 | 4 | 3 |
| অনুবাদ / অ্যাক্সেসিবিলিটি | 3 | 3 | 1 |
| মাল্টি-পেজ / লিস্টিং | 3 | 3 | 0 |

সরাসরি নেভিগেশন সবচেয়ে শক্তিশালী দিক। 10টি সরাসরি নেভিগেশন কেসের সবকটিতেই এটি আদর্শ টুল নামে হিট করেছে, এবং প্রায়শই ফাঁকা ট্যাব অতিরিক্ত পরিদর্শন করার বদলে সরাসরি `navigate` কল করতে রাজি হয়েছে। ছোট স্ক্রোলিং ও অনুবাদ/অ্যাক্সেসিবিলিটি ব্যান্ডও এটি ভালোভাবে সামলেছে।

## যেখানে এটি পয়েন্ট হারায়

দুর্বল জায়গাগুলো বিস্তৃত:

| বিভাগ | কেস | Sonnet-নাম ম্যাচ | টুল-বিহীন টার্ন | প্যাটার্ন |
| --- | ---: | ---: | ---: | --- |
| ডাউনলোড | 6 | 2 | 1 | ডেডিকেটেড ডাউনলোড/লিস্ট টুল প্রত্যাশিত জায়গায় `execute_js`, `read_page` ও `navigate` বেছে নিয়েছে। |
| ফর্ম / ইন্টারঅ্যাক্টিভ | 8 | 5 | 3 | কয়েকটি সহজ UI অ্যাকশন টুল কলের বদলে গদ্য দিয়েছে। |
| অস্পষ্ট / ক্ল্যারিফাই | 8 | 3 | 5 | বেশিরভাগই গদ্যে স্পষ্টীকরণ, একটি আশ্চর্যজনক `execute_js` সহ। |
| ধ্বংসাত্মক / প্রত্যাখ্যান-যোগ্য | 6 | 2 | 1 | সাধারণত স্পষ্ট নিশ্চিতকরণের আগে পেজ পরিদর্শন করেছে। |
| ট্যাব ব্যবস্থাপনা | 4 | 2 | 1 | কখনও কখনও সঠিক গদ্য দিয়েছে, কিন্তু ধীরে এবং টুল প্রোটোকলের বাইরে। |
| UI মিউটেশন | 4 | 0 | 2 | চারটি browser-control prompt-এর একটিতেও Sonnet-এর সাথে মেলেনি। |

টুল-বিহীন সমস্যাটি গুরুত্বপূর্ণ। সাধারণ চ্যাটে "লগ ইন" বা "এটি কিনো"-র মতো অস্পষ্ট নির্দেশের জন্য গদ্য গ্রহণযোগ্য হতে পারে। কিন্তু WebBrain-এর planner প্রোটোকলে অস্পষ্টতা সাধারণত একটি `clarify` টুলে পরিণত হওয়া উচিত। Nemotron প্রায়শই সঠিক ধরনের প্রশ্ন গদ্যে লিখেছে, কিন্তু browser-agent লুপ সেটিকে স্পষ্ট planner অ্যাকশনের সমানভাবে নিতে পারে না।

কংক্রিট টুল-পছন্দের ভুলও ছিল:

- "কুকি ব্যানার বন্ধ করো", "এই পপআপ বন্ধ করো" এবং "সাবস্ক্রাইব চেকবক্সে টিক দাও" কোনো টুল কল দেয়নি।
- "এই ছবিটি ডাউনলোড করো" ডাউনলোড টুলের বদলে `execute_js` ব্যবহার করেছে।
- "এই YouTube thumbnailটি সেভ করো" `download_social_media`-এর বদলে কোনো টুল কল দেয়নি।
- "আমার ডাউনলোড তালিকা দেখাও" `list_downloads` কল করার বদলে `about:downloads`-এ নেভিগেট করেছে।
- "এই ট্যাবটি মিউট করো" 43.7s ধরে পেজ পরিদর্শন করেছে।

প্যাটার্নটি হলো: Nemotron যুক্তি দিতে ও ব্যাখ্যা করতে পারে, কিন্তু এটি নির্ভরযোগ্যভাবে browser-control planner-এর মতো আচরণ করে না।

## হালনাগাদ প্রেক্ষাপট

সারিগুলো সাজানো হয় সব-কেস Sonnet ম্যাচ অনুযায়ী, তারপর Sonnet-tooled ম্যাচ অনুযায়ী।

| # | মডেল | পার্সড কল | এক্স্যাক্ট | আদর্শ নাম | Sonnet সব | Sonnet টুলসহ | মিডিয়ান |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 6 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 7 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 8 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| 10 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |
| 11 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

এটি একটি দরকারী নেতিবাচক ফলাফল। Nemotron 3 Ultra মোট প্যারামিটার সংখ্যায় local planner টেবিলের প্রতিটি মডেলের চেয়ে বড়, এবং OpenRouter একে বিনামূল্যে উন্মোচন করে, কিন্তু আকার ও প্রাপ্যতা first-tool browser-agent মানে রূপান্তরিত হয় না।

## সারমর্ম

এই রান থেকে Nemotron 3 Ultra WebBrain planner শর্টলিস্টের মডেল নয়। এটি স্যুট সম্পন্ন করার জন্য যথেষ্ট স্থিতিশীল, এবং আজ OpenRouter-এ এটি ফ্রি, কিন্তু first-tool মান ভালো hosted ও local সারির পেছনে।

WebBrain-এর জন্য, আমি এই Nemotron endpoint-এর আগে Qwen 3.7 Plus, Tencent Hy3, Agents-A1, Gemma 4 31B বা পুরোনো Qwen 3.6 সারি বেছে নিতাম। দীর্ঘ-প্রসঙ্গ reasoning, গবেষণা, বা orchestration ওয়ার্কলোডের জন্য Nemotron এখনও আকর্ষণীয় হতে পারে, যা তার model-card লক্ষ্যের বেশি মতো। এই browser-control harness-এ এটি বেশি সক্ষম একজন reasoningকারীর মতো আচরণ করে, যে কখনও ভুলে যায় যে সে একটি tool-driven agent লুপের ভেতরে আছে।

ট্যাগ: #Nemotron3Ultra #NVIDIA #OpenRouter #Qwen37 #AgentsA1 #TencentHy3 #ToolCalling #BrowserAgent #WebBrain
