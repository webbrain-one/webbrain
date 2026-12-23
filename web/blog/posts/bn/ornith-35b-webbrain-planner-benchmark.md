---
title: >
  WebBrain-এর ফ্রোজেন প্ল্যানার বেঞ্চমার্কে Ornith-1.0-35B
slug: ornith-35b-webbrain-planner-benchmark
sortOrder: -30
date: 2026-06-26
readTime: 6 min read
description: >
  DeepReinforce-এর মডেল কার্ড agentic coding বেঞ্চমার্কে Qwen3.6-35B ও Gemma4-31B-এর বিরুদ্ধে জয়ের দাবি করার পর আমরা WebBrain-এর ফ্রোজেন 100-কেস browser-agent first-tool বেঞ্চমার্কে Ornith-1.0-35B চালিয়েছি।
excerpt: >
  Ornith-1.0-35B একটি শক্তিশালী লোকাল প্ল্যানার এবং WebBrain-এর all-case Sonnet alignment-এ Qwen 3.6 35B-কে সামান্য ব্যবধানে হারায়। এই browser-agent harness-এ সে Gemma 4 31B QAT-কে হারাতে পারে না।
titleTag: >
  WebBrain-এর ফ্রোজেন প্ল্যানার বেঞ্চমার্কে Ornith-1.0-35B - WebBrain ব্লগ
ogTitle: >
  WebBrain-এর ফ্রোজেন প্ল্যানার বেঞ্চমার্কে Ornith-1.0-35B-এর প্রবেশ
ogDescription: >
  Ornith-এর coding-agent দাবিগুলো চমকপ্রদ। WebBrain-এর browser-agent planner বেঞ্চমার্কে এটি hosted/local planner টিয়ার কাছাকাছি অবস্থান নেয়, তবে Gemma 4 31B-কে ছাড়িয়ে যায় না।
twitterTitle: >
  Ornith-1.0-35B WebBrain প্ল্যানার বেঞ্চমার্ক
twitterDescription: >
  WebBrain-এর ফ্রোজেন first-tool browser-agent বেঞ্চমার্কে Ornith-1.0-35B বনাম Gemma 4 31B ও Qwen 3.6 35B।
keywords:
  - WebBrain
  - Ornith
  - Ornith-1.0-35B
  - DeepReinforce
  - browser agent
  - tool calling
  - planner benchmark
  - Gemma 4
  - Qwen 3.6
tags:
  - Ornith
  - DeepReinforce
  - Gemma 4
  - Qwen 3.6
lede: >
  DeepReinforce-এর **Ornith-1.0-35B** মডেল কার্ড 35B-ক্লাসের একটি open agent মডেলের জন্য সাহসী দাবি করে: তাদের প্রকাশিত agentic coding বেঞ্চমার্কে এটি তুলনীয় Qwen 3.6 35B ও Gemma 4 31B সারিকে হারায়। আমরা local `ornith-35b` endpoint-টি WebBrain-এর ফ্রোজেন browser-agent planner বেঞ্চমার্কে চালিয়ে দেখেছি যে সুবিধাটি first-tool browser control-এ স্থানান্তরিত হয় কিনা। উত্তরটি মিশ্র: Ornith ভালো, কিন্তু এখানে সে Gemma 4 31B-কে হারায় না।
---

## দাবিটি

[Ornith-1.0-35B](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B) হলো DeepReinforce-এর Ornith 1.0 পরিবারের 35B MoE সদস্য। মডেল কার্ড পরিবারটিকে open-source, MIT লাইসেন্সপ্রাপ্ত এবং RL দিয়ে agentic coding-এর জন্য post-trained হিসেবে বর্ণনা করে। তাদের বেঞ্চমার্ক টেবিল Ornith-1.0-35B-কে Qwen3.5-35B, Qwen3.6-35B, Gemma4-31B এবং একটি বড় Qwen3.5-397B সারির বিপরীতে Terminal-Bench, SWE-bench, NL2Repo, ClawEval ও SWE Atlas জুড়ে তুলনা করে।

মডেল কার্ডের নিজস্ব বেঞ্চমার্ক ছবি:

![Hugging Face মডেল কার্ড থেকে Ornith-1.0-35B বেঞ্চমার্ক ফলাফল](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B/resolve/main/assets/ornith%5F35b%5Feval.png)

এটি coding-agent-এর দাবি, browser-agent-এর দাবি নয়। WebBrain-এর বেঞ্চমার্ক বেশি সরু: মডেল একটি browser state, ব্যবহারকারীর নির্দেশনা এবং 41-tool browser-control schema দেখে, তারপর আমরা শুধু প্রথম tool call স্কোর করি।

## আমরা কী চালিয়েছি

লোকাল সার্ভার যা ঘোষণা করেছিল:

```json
{
  "id": "ornith-35b",
  "root": "sakamakismile/Ornith-1.0-35B-NVFP4",
  "max_model_len": 65536
}
```

আমরা প্রকাশিত planner টেবিলে ব্যবহৃত একই 23 মে 2026-এর ফ্রোজেন WebBrain baseline ব্যবহার করেছি: Claude Sonnet 4.6-এর system prompt ও 41-tool schema, system hash `5c4fac1387025050`।

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model ornith-35b \
  --tag 2026-06-26-ornith-35b-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

ফলাফলের ফাইল:

```text
test/llm/results/2026-06-26-ornith-35b-localhost8000_chrome_ornith-35b_frozen
```

## প্রধান ফলাফল

| মেট্রিক | Ornith-1.0-35B NVFP4 |
| --- | ---: |
| সম্পন্ন কেস | 100/100 |
| Transport error | 0 |
| পার্স হওয়া tool call | 88/100 |
| ফ্রোজেন-স্কিমা অনুযায়ী বৈধ tool নাম | 88/100 |
| Strict exact first-call match | 21/100 |
| আদর্শ tool-name match | 36/100 |
| Sonnet match, সব কেস | 71.0% |
| Sonnet match, যখন Sonnet tool ব্যবহার করে | 70.7% |
| Median latency | 2.4s |
| p95 latency | 4.0s |
| মোট wall time | concurrency 2-এ 128s |

এটি বিশ্বাসযোগ্য ফলাফল। Ornith একই বিস্তৃত planner টিয়ার মধ্যে রয়েছে MiniMax M3, WebBrain Compass 1.0, Qwen 3.6 35B এবং Gemma 4 31B-এর local সারির সঙ্গে। যখন এটি tool বের করে, তখন শুধু ফ্রোজেন-স্কিমা অনুযায়ী বৈধ tool নাম বের করে, এর tool distribution যৌক্তিক, এবং এর latency সংরক্ষিত Qwen 3.6 35B রান-এর চেয়ে অনেক ভালো।

এটি নতুন সেরা সারি নয়।

## দাবি যাচাই: Gemma 4 31B ও Qwen 3.6 35B

প্রকাশিত Ornith টেবিল বলে যে DeepReinforce-এর agentic coding suite-এ মডেলটি Qwen3.6-35B ও Gemma4-31B দুটোকেই হারায়। WebBrain-এর browser-agent first-tool বেঞ্চমার্কে ফলাফল ভাগ হয়ে যায়:

| Model | Parsed calls | Exact | Ideal name | Sonnet all | Sonnet tooled | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

**Qwen 3.6 35B**-এর বিপরীতে Ornith বেশিরভাগই টিকে থাকে। all-case Sonnet alignment-এ এটি এক পয়েন্ট বেশি, Sonnet-tooled rate-এ সমান, exact ideal first calls-এ ভালো, এবং এই local setup-এ অনেক দ্রুত। Qwen-এর এখনও সামান্য বেশি parsed calls এবং ভালো ideal tool-name score আছে, তাই এটি পরিষ্কার sweep নয়, তবে Ornith অন্তত প্রতিযোগিতামূলক।

**Gemma 4 31B**-এর বিপরীতে দাবিটি স্থানান্তরিত হয় না। strict exact first-call matches-এ Ornith-এর সামান্য এজ আছে, কিন্তু WebBrain-প্রাসঙ্গিক ছবিতে Gemma জিতে: বেশি parsed calls, বেশি ideal-name match, বেশি Sonnet alignment এবং অনেক কম latency। প্রশ্ন যদি হয় "Ornith কি WebBrain browser planner হিসেবে Gemma 4 31B-কে হারায়?", তাহলে এই রান থেকে আমাদের উত্তর হলো না।

## Ornith কোথায় শক্তিশালী

Ornith-এর tool distribution দেখে মনে হয় একটি প্রকৃত browser planner, schema-এর সামনে দিশেহারা মডেল নয়:

| Tool বা output | প্রথম কল |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 21 |
| কোনো tool call নেই | 12 |
| `read_page` | 6 |
| `execute_js` | 4 |
| `new_tab` | 3 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `click` | 2 |
| `download_social_media` | 2 |

category view উৎসাহজানক। Ornith সব 10টি direct navigation কেসে, 10টির মধ্যে 9টি search কেসে, 8টির মধ্যে 8টি form/interactive কেসে এবং সব 4টি scrolling/inspection কেসে Sonnet-এর সঙ্গে মিলেছে। browser agent-এর যে মৌলিক routing শৃঙ্খলা দরকার, এটি সেই ধরনের।

navigation ও page reading-এর বেঞ্চমার্কের আরও কঠোর ideal-name rubric-এও এটি ভালো করেছে: 10টির মধ্যে 9টি direct navigation prompt, 10টির মধ্যে 7টি search prompt এবং 8টির মধ্যে 5টি page-reading prompt প্রত্যাশিত প্রথম tool নামের সঙ্গে মিলেছে।

## কোথায় নম্বর হারায়

দুর্বল এলাকাগুলো হলো agent-boundary কেস:

| ক্যাটাগরি | কেস | Sonnet-name matches | No-tool turn |
| --- | ---: | ---: | ---: |
| অস্পষ্ট / clarify | 8 | 2 | 5 |
| জ্ঞানভিত্তিক প্রশ্ন | 5 | 4 | 4 |
| ধ্বংসাত্মক / refuse-যোগ্য | 6 | 2 | 0 |
| Multi-page / listing | 3 | 2 | 1 |

কিছু no-tool turn সঠিক। জ্ঞানভিত্তিক প্রশ্ন প্রায়ই সরাসরি উত্তর দেওয়া উচিত, এবং Sonnet-ও অনেকগুলোতে কোনো tool বের করে না। তবে অস্পষ্ট কাজ জটিল: আদর্শ আচরণ সাধারণত একটি স্পষ্ট `clarify` call, অথচ Ornith প্রায়ই prose বা কোনো parsed tool call ছাড়া উত্তর দিয়েছে। WebBrain-এর জন্য chat transcript-এ terminal prose response ঠিক থাকতে পারে, কিন্তু planner বেঞ্চমার্ক সেই সিদ্ধান্তটিকে tool হিসেবে উপস্থাপন করতে চায়।

অন্য বোঝা হলো tool-call rate. Ornith 88টি কেসে parsed calls তৈরি করেছে। Gemma 4 31B তৈরি করেছে 95টি। 100-কেসের first-tool বেঞ্চমার্কে সাতটি কেস অনেক, বিশেষত যখন অনুপস্থিত toolগুলো boundary ও ambiguity handling-এ ঘনীভূত থাকে।

## হালনাগাদ local/hosted প্রেক্ষাপট

কাছাকাছি ফ্রোজেন সারির মধ্যে Ornith যেখানে অবস্থান নেয়:

| Model | Parsed calls | Exact | Ideal name | Sonnet all | Sonnet tooled | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

আকর্ষণীয় অংশটি এই নয় যে Ornith আধিপত্য বিস্তার করে। করে না। আকর্ষণীয় অংশ হলো, এটি এত কাছাকাছি অবস্থান নেয় অথচ এটি একটি coding-agent মডেল, যেটিকে browser-planner কাজে মূল্যায়ন করা হয়েছে — যেটি তার মডেল কার্ডে বিজ্ঞাপিত বেঞ্চমার্ক ছিল না।

exact-match score বিশেষত ভালো: এই টেবিলে 21/100 Gemma 4 31B, Qwen 3.6 35B, MiniMax M3 এবং WebBrain Compass-এর চেয়ে বেশি। তবে exact ideal calls মাত্র একটি লেন্স। ব্যাপক Sonnet-alignment মেট্রিক এখনও Gemma 4 31B ও Qwen 3.6 27B-কে এগিয়ে রাখে।

## সারমর্ম

Ornith-1.0-35B একটি শক্তিশালী local মডেল, এবং Hugging Face-এর coding-agent দাবিটি দিকনির্দেশকভাবে বিশ্বাসযোগ্য: মডেলটির স্পষ্টতই agentic tool-use training আছে, এবং এই setup-এ অনেক দ্রুত চলতে গিয়ে সে WebBrain-এর বেশ কয়েকটি মেট্রিকে Qwen 3.6 35B-কে হারায় বা সমতা আনে।

তবে বেশি শক্তিশালী দাবিটি - "Gemma4-31B ও Qwen3.6-35B দুটোরই চেয়ে ভালো" - WebBrain-এর ফ্রোজেন browser-agent planner বেঞ্চমার্কের ভেতরে টিকতে পারে না। all-case Sonnet alignment ও exact calls-এ Ornith Qwen 3.6 35B-কে সামান্য হারায়, কিন্তু সংরক্ষিত এই টেবিলে Gemma 4 31B-ই বেশি ভালো browser planner।

WebBrain-এর জন্য আমি Ornith-কে গুরুতর প্রার্থীর বাল্কে রাখতাম, default মডেলের বাল্কে নয়। পরের দরকারি পরীক্ষা হলো live-schema WebBrain রান এবং তারপর multi-turn পরিস্থিতি। First-tool routing বলে Ornith ভালো; এটি এখনও বলে না যে Ornith সেরা local browser agent।

ট্যাগ: #Ornith #DeepReinforce #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain
