---
title: >
  EXL3 এখনই লোকাল AI-এর সেরা কোয়ান্টাইজেশন ফরম্যাট — বিশেষত Blackwell lite-এ
slug: exl3-sparkinfer-blackwell-lite
sortOrder: 10
date: 2026-08-11
readTime: 6 min read
description: >
  EXL3 (turboderp-এর QTIP-ভিত্তিক ট্রেলাইস ফরম্যাট) Blackwell lite হার্ডওয়্যারে লোকাল AI-এর জন্য সেরা low-bit কোয়ান্টাইজেশন। এখন SparkInfer, vLLM ফর্কের মাধ্যমে এটি ~3x দ্রুত চলে — বিজোড় GPU সংখ্যা এবং DGX Spark-এও।
excerpt: >
  GGUF বা EXL2-এর চেয়ে প্রতি বিটে বেশি মান বজায় রাখে EXL3, সস্তায় কনভার্ট হয়, আর এর ট্রেলাইস GEMM Blackwell sm_120/sm_121 হার্ডওয়্যারের সঙ্গে নিখুঁতভাবে মানানসই। SparkInfer (vLLM ফর্ক) এটি nativeভাবে ইন্টিগ্রেট করেছে এবং আমরা ExLlamaV3-এর ~3x থ্রুপুট পাচ্ছি — বিজোড় কার্ড সংখ্যায়ও সুসংগত টেনসর/এক্সপার্ট প্যারালালিজম সহ।
cardTitle: >
  EXL3 এখনই লোকাল AI-এর সেরা কোয়ান্টাইজেশন স্কিম
titleTag: >
  EXL3: Blackwell Lite-এ লোকাল AI-এর সেরা কোয়ান্টাইজেশন - WebBrain ব্লগ
ogTitle: >
  EXL3 এখনই লোকাল AI-এর সেরা কোয়ান্টাইজেশন স্কিম
ogDescription: >
  QTIP-ভিত্তিক ট্রেলাইস কোয়ান্ট, SparkInfer vLLM ফর্কে native: ExLlamaV3-এর ~3x থ্রুপুট, ভগ্নাংশ bpw, বিজোড়-কার্ড TP, DGX Spark সাপোর্ট। সঙ্গে turboderp-এর EXL3 মডেল কার্ড।
twitterTitle: >
  EXL3 এখনই লোকাল AI-এর সেরা কোয়ান্টাইজেশন স্কিম
twitterDescription: >
  SparkInfer + EXL3 = Blackwell lite-এ ExLlamaV3-এর ~3x গতি (DGX Spark / 5090 / PRO 4000 / 5000 / 6000)। বিজোড় কার্ড সংখ্যায়ও কাজ করে। কম bpw-তে trellis > সবকিছু।
keywords:
  - EXL3
  - quantization
  - SparkInfer
  - vLLM
  - ExLlamaV3
  - Blackwell
  - DGX Spark
  - RTX 5090
  - trellis
  - QTIP
  - local LLM
  - MoE
  - tensor parallel
tags:
  - EXL3
  - SparkInfer
  - ExLlamaV3
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  গত কয়েক মাস আমরা লোকাল মডেল যতভাবে সম্ভব সব রকমে চালিয়েছি — GGUF, EXL2, NVFP4, IQ কোয়ান্ট, যা খুশি — এবং রায়টি স্পষ্ট হচ্ছে: turboderp-এর EXL3 এখনই লোকাল AI-এর সেরা কোয়ান্টাইজেশন স্কিম, আর ব্যবধান সবচেয়ে বড় Blackwell lite হার্ডওয়্যারে (DGX Spark, RTX 5090, RTX PRO 4000/5000/6000)। সম্প্রতি যা বদলেছে তা হলো এটি আর একটিমাত্র engine-এ আটকে নেই: SparkInfer, vLLM ফর্ক, এটি nativeভাবে ইন্টিগ্রেট করেছে এবং এখন ExLlamaV3-এ যে থ্রুপুট পেতাম তার প্রায় 3x হারে EXL3 checkpoint রেন্ডার করছে।
---

## কম বিটরেটে বাকি সবকিছুকে কেন হারায় EXL3

EXL3 হলো Cornell RelaxML-এর **QTIP**-এর একটি স্ট্রিমলাইনড ভ্যারিয়েন্ট। যেখানে GGUF i-quants ও EXL2 প্রতি-ব্লক রাউন্ডিং কৌশল ব্যবহার করে, সেখানে EXL3 প্রসিডিউরাল কোডবুক ও একটি ফিউজড Viterbi kernel ব্যবহার করে উচ্চ-মাত্রিক ওয়েট ভেক্টরকে *অপ্টিমাল টেইল-বাইটিং ট্রেলাইস স্ট্রাকচারে* এনকোড করে। ব্যবহারিক অর্থে এর মানে দুটি জিনিস:

1. **প্রতি বিটে বেশি মান।** 3–4 bpw-তে EXL3 মডেলগুলোকে সুসংগত রাখে, যেখানে পুরনো ফরম্যাটগুলো ভেঙে পড়তে শুরু করে। turboderp-এর রেপোতে Llama-3.1-70B-EXL3 **1.6 bpw**-তে সুসংগত — 3 bpw head ও 4096-টোকেন cache সহ পুরো 70B 16 GB VRAM-এর নিচে।
2. **ভগ্নাংশ বিটরেট।** `convert.py -b 4.25` — আপনি এমন বিটরেট টার্গেট করেন যা আপনার কার্ডগুলো ঠিকভাবে পূর্ণ করে। আর "4-bit-এ 2 GB কম, 5-bit ধরে না" নয়।

কনভার্শনের অর্থনীতিও গল্পের বড় অংশ। README **AQLM**-এর সঙ্গে তুলনা করে: AQLM দিয়ে 70B কোয়ান্টাইজ করতে একটি A100-এ ~720 GPU-ঘণ্টা লাগে (সে সময় প্রায় $850)। EXL3 ফিউজড Viterbi kernel দিয়ে on the fly Hessian গণনা করে এবং পুরো কনভার্শন **এক ধাপে** সারে — ছোট মডেলে কয়েক মিনিট, 70B+ কয়েক ঘণ্টা, একটি RTX 4090-এ। তাই এই ফরম্যাটের আসলে প্রি-কোয়ান্টাইজড মডেলের লাইব্রেরি আছে, কয়েকটি showcase repo নয়।

EXL2-এর বিপরীতে (যেটি Llama-আকৃতির পৃথিবীতে মানানোর জন্য টেনসরের নাম বদলে ফেলেছিল), EXL3 মূল HF ফাইল স্ট্রাকচার বজায় রাখে, যা ঠিক এটিকে একটি আসল serving engine-এ বসানো সম্ভব করেছে।

## SparkInfer: EXL3 ExLlama-এর single-user স্যান্ডবক্স থেকে বেরিয়ে এসেছে

ExLlamaV3 নিজেও এ বছর বিশাল স্পিডআপ পেয়েছে — v1.0.0 kernelগুলো প্রায় দ্বিগুণ থ্রুপুট দেয় (Qwen3.6-27B: 29 → 50 tok/s, Qwen3.5-0.8B: 268 → 444 tok/s)। DFlash draft সাপোর্ট সহ একটি RTX PRO 6000-এ agentic/coding trace-এ 140+ tok/s ছোঁয়ে।

কিন্তু ExLlama একটি single-process লাইব্রেরি — খারাপ কনকারেন্সি, serving-এ অগোছালো। তাই SparkInfer-এর ইন্টিগ্রেশন গুরুত্বপূর্ণ। **SparkInfer হলো vLLM-এর একটি Blackwell-native ফর্ক** (Local Inference Lab / Bittensor সম্প্রদায় থেকে) নিজস্ব CUDA kernel সেট ("B12X") সহ। এটি ঠিক consumer/edge Blackwell পরিবারকে টার্গেট করে — `sm_120` (RTX 50-সিরিজ) ও `sm_121` (DGX Spark), স্পষ্টতই datacenter *নয়*। আর এর EXL3 Trellis backend ([vLLM PR #139](https://github.com/local-inference-lab/vllm/pull/139) + [SparkInfer PR #49](https://github.com/local-inference-lab/b12x/pull/49)) native EXL3 checkpoint লোড করে — rank-sliced GLM/DeepSeek MoE payload সহ — **কোনো repacking বা requantization ছাড়া**। শুধু `--quantization exl3` দিয়ে লঞ্চ করুন।

ফলাফল, আমাদের রিগ থেকে (4x RTX PRO 6000, TP4, CUDA 13.2, MTP speculative decoding):

<div class="callout">
<ul>
        <li><strong>3.0–3.5 bpw-তে GLM-5.2 EXL3</strong> — প্রথম ইন্টিগ্রেশনগুলোতে single stream-এ ~48.9 tok/s, বর্তমান SparkInfer রিলিজে <strong>MTP3 সহ single stream-এ 121 tok/s</strong>, C4-তে 297 tok/s, C8-তে 436 tok/s aggregate</li>
        <li>8K prefill: ~3,200–3,700 tok/s</li>
        <li>চারটি কার্ডে fp8/NVFP4 KV সহ 251K-টোকেন কনটেক্সট, একই মডেলের GGUF build-এর চেয়ে KV অনেক ছোট থাকে</li>
</ul>
</div>

এটি ExLlamaV3-এর নিচে একই EXL3 checkpoint থেকে আমরা যে sustained থ্রুপুট পেতাম তার প্রায় **3x**। জয়গুলো আসে Blackwell-native kernelগুলোর নিজের কাছ থেকে — SparkInfer দাবি করে RTX 5090-এ llama.cpp-এর চেয়ে +86% decode (Qwen3.6-35B-A3B-এ 128 কনটেক্সটে 512 tok/s) — সঙ্গে আগে single-stream-এর মধ্যে সীমাবদ্ধ একটি ফরম্যাটের উপর vLLM-গ্রেড batching।

## EXL3-এর প্রাকৃতিক ঠিকানা Blackwell lite

"Blackwell lite" হলো sm_120/sm_121 পরিবার — GPUগুলো যেগুলো র‍্যাকে নয়, আপনার ডেস্কে বসে:

- **RTX 5090** (32 GB) — 128 কনটেক্সট decode-এর রাজা; SparkInfer সেখানে 512 tok/s মাপে
- **RTX PRO 4000 / 5000 / 6000 Blackwell** — 40/96 GB ওয়ার্কস্টেশন; বাসায় DGX-ক্লাস মডেলের জন্য PRO 6000 sweet spot, DGX-এর শোরগোল ছাড়া
- **DGX Spark (GB10)** — 128 GB unified memory, sm_121। EXL3-ই DeepSeek-ক্লাস MoE মডেলগুলোকে একটিতে আসলে ধরতে পারে: DeepSeek V4 Flash EXL3 build একটি *মাত্র* Spark-এ 262K-টোকেন, সম্পূর্ণ resident 284B MoE চালায় (~38–49 tok/s, ~1,055 tok/s prefill)

খাটো datacenter GPU এখানে প্রায় প্রাসঙ্গিকই নয় — এই মেশিনগুলোতেই ফরম্যাটের quality-per-bit ধরে-যাওয়া বনাম না-ধরার রূপ নেয়।

## বিজোড় কার্ড সংখ্যা অবশেষে কাজ করে

Stock vLLM tensor parallel-এর শর্ত মডেলের head সংখ্যা GPU সংখ্যায় নিখুঁতভাবে ভাগ হওয়া, এবং অনেক মডেলে `--tensor-parallel-size 3` সাপোর্টেড নয়। ExLlamaV3-এর নমনীয় tensor- ও expert-parallel split প্রথম দিন থেকেই বিজোড় সেটআপ সামলেছে (প্রতি-লেয়ার, প্রতি-এক্সপার্ট প্লেসমেন্ট, প্রতি-লেয়ার প্যারালালিজম লিমিট সহ), আর SparkInfer তার উপর vLLM-এর scheduler সহ সেই নমনীয়তা উত্তরাধিকার করে।

আমাদের 3-GPU বক্স (5090 + দুটি PRO 4000 — হ্যাঁ, সত্যিই) মসৃণভাবে চলে। **তিনটি DGX Spark-এ জুড়ে TP=3 দিয়ে সার্ভ করা GLM-5.2 (753B)**-এর পাবলিক লগ আছে — 215K কনটেক্সটে 15–16 tok/s decode — এমন মডেলের সাইজ যেটি আপনি সামর্থ্যের যেকোনো জোড়-সংখ্যার কনফিগে সাধারণত নাগালের বাইরে। মিশ্র কার্ড সাইজও চলে, কারণ EXL3-এর rank-sliced checkpoint VRAM-এর সুষমতা নিয়ে মাথা ঘামায় না; আপনি memory pool নয়, expert ও channel প্যারালালাইজ করেন।

## turboderp-এর মডেল কার্ড এক ক্লিকের যোগ্য

turboderp-এর [Hugging Face অ্যাকাউন্ট](https://huggingface.co/turboderp) এখন **148টি মডেল** হোস্ট করে, একটি রক্ষিত [EXL3 মডেল কালেকশন](https://hf.co/collections/turboderp/exl3-models) সহ। সেখানকার কার্ডগুলো অস্বাভাবিকভাবে ভালো: প্রতিটি bpw ভ্যারিয়েন্ট, KV-cache অপশন, এবং কোন runtime আসলে পরীক্ষা করেছে তা নথিভুক্ত করে। বর্তমান বাছাই:

| Model | কেন আগ্রহজনক |
|---|---|
| [Qwen3.6-27B-exl3](https://huggingface.co/turboderp/Qwen3.6-27B-exl3) | কমিউনিটির ঘোড়া (~574 ডাউনলোড)। 4.15 bpw-তে DFlash speculative decoding দিয়ে টার্বোচার্জড — coding trace-এ 177+ tok/s, একটি PRO 6000-এ। |
| [DeepSeek-V4-Flash-0731-exl3](https://huggingface.co/turboderp/DeepSeek-V4-Flash-0731-exl3) | ~3 bpw-তে 284B / 216 experts। একটি DGX Spark-এ ধরে যায়; কার্ডে Spark প্রোফাইল রয়েছে। |
| [Laguna-XS-2.1-exl3](https://huggingface.co/turboderp/Laguna-XS-2.1-exl3) | ছোট thinking মডেল যথাযথভাবে — WebBrain-এর লোকাল পাথে সস্তা agentic কাজের জন্য আমরা যা চালাই। |
| [Laguna-S-2.1-exl3](https://huggingface.co/turboderp/Laguna-S-2.1-exl3) | উপরেরটির ভাই, প্রতি VRAM-এ বেশি ধারণক্ষমতা। |
| [gpt-oss-120b-exl3](https://huggingface.co/turboderp/gpt-oss-120b-exl3) | OpenAI-এর খোলা MoE, ~3 bpw; 120B দুই-অঙ্কের GB রেঞ্জে। |
| [Mistral-Small-4-119B-2603-exl3](https://huggingface.co/turboderp/Mistral-Small-4-119B-2603-exl3) | একই ওয়েট ক্লাস, ভিন্ন trade-off; 3×24GB রিগের জন্য ভালো। |
| [Muse-Glimmer-30B-exl3](https://huggingface.co/turboderp/Muse-Glimmer-30B-exl3) / assistant ভ্যারিয়েন্ট | একেবারে নতুন (কয়েক ঘণ্টার) — native EXL3-এ 30B creative মডেল। |
| [IQuest-Coder-V1-40B-Instruct-exl3](https://huggingface.co/turboderp/IQuest-Coder-V1-40B-Instruct-exl3) | Coder-বিশেষজ্ঞ; প্রতি GB-তে ~2.5–3 bpw coding মান চমৎকার। |

## আসলে কীভাবে চালান

- **এক ব্যবহারকারী, একটি GPU:** ExLlamaV3 + [TabbyAPI](https://github.com/theroyallab/tabbyAPI/)-এ থাকুন — ইনস্টল করুন, মডেল ডিরেক্টরির দিকে পয়েন্ট করুন, শেষ।
- **Serving / বহু-ব্যবহারকারী / বহু-GPU:** SparkInfer vLLM ফর্ক ব্যবহার করুন। সোর্স বিল্ড প্রত্যাশা করুন (Blackwell-এর জন্য CUDA 13.x), তারপর `--quantization exl3`, আপনার কার্ড সংখ্যা অনুযায়ী `--tensor-parallel-size` সেট করুন (বিজোড় চলবে), ওয়ার্কস্টেশনে `--kv-cache-dtype fp8` বা GB10-এ NVFP4 যোগ করুন।
- **DGX Spark:** একটি pinned রেসিপি অনুসরণ করুন (যেমন [DeepSeek V4 Flash + SparkInfer রেসিপি](https://github.com/0xSero/deepseek-v4-flash-0731-spark-sparkinfer)) — sm_121 attention পাথ ও EXL3 লোডিং প্রি-ওয়্যার্ড আসে, এবং x86-এর চেয়ে KV-cache সেটিংস বেশি গুরুত্বপূর্ণ।

## সারকথা

আপনি যদি CPU/Apple/AMD portability চান তবে GGUF এখনও নিরাপদ ডিফল্ট, আর datacenter Blackwell-এ NVFP4-এর জায়গা আছে। কিন্তু মেশিন আপনার নিজের, কার্ডগুলো NVIDIA, এবং আপনি **quality per bit per dollar** নিয়ে সিরিজ হন, তাহলে EXL3-ই ফরম্যাট আর Blackwell lite + SparkInfer-ই এখনকার স্ট্যাক। একই ফাইলে ExLlamaV3-এর ~3x, আসল serving কনকারেন্সি, বিজোড় কার্ড সংখ্যা স্বাগতম, আর রূপান্তরিত মডেলের first-party লাইব্রেরি। আজকের সবচেয়ে ভালো লোকাল-AI সেটআপ বলে আমি যা জানি, এটাই।
