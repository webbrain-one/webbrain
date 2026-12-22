---
title: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: লোকাল ভিশন, টুল কলিং ও টাইপড সিদ্ধান্তের জন্য একটিমাত্র 27B মডেল
slug: qwen38-27b-perplexing-pegasus-heretic
sortOrder: -480
date: 2026-11-16
readTime: 4 min read
description: >
  আমরা Qwen3.8-27B-Perplexing-Pegasus-Heretic (Apache-2.0) রিলিজ করেছি: মাল্টিমোডাল ভিশন, টুল কলিং, pplx-decider টাইপড সিদ্ধান্ত, MTP এবং Heretic ARA abliteration একত্রে সমন্বিত একটি 27B মডেল, একটি GPU-তে লোকাল ইনফারেন্সের জন্য।
excerpt: >
  লোকাল হার্ডওয়্যারে আলাদা আলাদা ভিশন, সিদ্ধান্ত ও আনসেন্সর্ড মডেল নিয়ে হিমশিম খাওয়ার বদলে Qwen3.8-27B-Perplexing-Pegasus-Heretic তিনটিকেই একটি 27B চেকপয়েন্টে গুঁজে দেয়, যা 16GB বা 24GB GPU-তে ফিট করে।
cardTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic
titleTag: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: সমন্বিত লোকাল এজেন্ট মডেল - WebBrain ব্লগ
ogTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: সমন্বিত লোকাল ভিশন + সিদ্ধান্ত এজেন্ট মডেল
ogDescription: >
  GGUF, AutoRound INT4, NVFP4/FP8 এবং BF16 জুড়ে Apache-2.0 রিলিজ। মাল্টিমোডাল ভিশন, টুল কলিং, pplx-decider রিডআউট, MTP এবং 100% টাইপড-সিদ্ধান্ত ঐকমত্যের সঙ্গে 0/8 রিফিউজাল প্রোব।
twitterTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: লোকাল ব্রাউজার এজেন্টের জন্য একটিমাত্র 27B মডেল
twitterDescription: >
  মাল্টিমোডাল ভিশন, থিংকিং, টুল কলিং, pplx-decider টাইপড সিদ্ধান্ত, MTP এবং Heretic ARA abliteration — 16GB–24GB GPU, Intel Arc XPU ও Blackwell-এর জন্য একটিমাত্র 27B চেকপয়েন্টে।
keywords:
  - Qwen3.8-27B-Perplexing-Pegasus-Heretic
  - Qwen3.8-27B
  - pplx-decider
  - Heretic ARA
  - Multi-Token Prediction
  - local LLM
  - browser agent
  - WebBrain
  - GGUF
  - AutoRound INT4
  - NVFP4
  - vLLM
  - llama.cpp
  - Intel Arc Pro B70
  - NVIDIA Blackwell
tags:
  - Qwen 3.8-27B-Perplexing-Pegasus-Heretic
  - Qwen 3.8 27B
  - Heretic ARA
  - Multi-Token Prediction
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

লোকালি স্বয়ংক্রিয় ব্রাউজার এজেন্ট চালানো এখন অনেক সহজ।

যখন আমরা লোকাল LLM-এ WebBrain তৈরি ও পরীক্ষা করি, তখন এজেন্টের সর্বোচ্চ পারফরম্যান্স সাধারণত সমান্তরালভাবে দুই বা তিনটি আলাদা মডেল জুটি বেঁধে আসে:

- একটি **ভিশন-সক্ষম LLM** UI ও ব্রাউজারের অবস্থা দেখা এবং সে নিয়ে যুক্তি করার জন্য।
- একটি **দ্রুত Jev-স্টাইল / টাইপড-সিদ্ধান্ত মডেল** কাঠামোবদ্ধ রাউটিং ও স্কোরিংয়ের জন্য।
- **আনসেন্সর্ড (abliterated) অ্যালাইনমেন্ট**, যাতে বাস্তব এজেন্ট ওয়ার্কফ্লো মিথ্যা-পজিটিভ প্রত্যাখ্যানে আটকে না যায়।

লোকাল হার্ডওয়্যারে একসাথে একাধিক 20B+ মডেল সামলানো VRAM ও ল্যাটেন্সির পক্ষে নির্মম।

তাই আমরা একটি সমন্বিত মডেল স্যুট তৈরি ও রিলিজ করেছি, যা একটি কনজিউমার GPU-তে মাল্টি-মডেল স্ট্যাকের জায়গা নেয়: **`Qwen3.8-27B-Perplexing-Pegasus-Heretic`**।

## একটিমাত্র 27B চেকপয়েন্টে যা যা আছে

- **মাল্টিমোডাল ভিশন + চ্যাট + থিংকিং (`<think>`) + টুল কলিং:** **Qwen3.8-27B**-এর ওপর গড়া, একটিই মডেলে স্ক্রিনশট বোঝা, রিজনিং ট্রেস ও নেটিভ টুল কল সমর্থন করে।
- **Perplexity `pplx-decider` টাইপড-সিদ্ধান্ত রিডআউট:** কাঠামোবদ্ধ রাউটিং ও স্কোরিংয়ের জন্য অক্ষত `lm_head`-এর পাশাপাশি `decision/` হেডকেও ধরে রাখে।
- **Heretic ARA abliteration:** মূল Pegasus মডেলের বিপরীতে **100% (30/30) টাইপড-সিদ্ধান্ত ঐকমত্য** বজায় রেখে **0/8 বেঞ্চমার্ক প্রত্যাখ্যান প্রোব** অর্জন করে।
- **Multi-Token Prediction (MTP):** সব 15টি `mtp.*` টেন্সর সংরক্ষিত, IQ/3-bit GGUF-এ `blk.64` রাখা হয়েছে `Q8_0` মানে।
- **একক GPU লোকাল ফিট:** **16GB VRAM** (`IQ3_XXS` / `Q3_K_M` + `mmproj`) বা **24GB VRAM** (`Q4_K_M` + `mmproj`)-এ চলে।

## চারটি হার্ডওয়্যার-রেডি Hugging Face রিপোজিটরি (Apache-2.0)

আমরা WebBrain-এর নিচে চারটি Hugging Face রিপোজিটরি জুড়ে **Apache-2.0**-এর অধীনে সম্পূর্ণ ওপেন-সোর্স রিলিজ প্রকাশ করেছি:

| ফরম্যাট / টার্গেট | রানটাইম ও হার্ডওয়্যার | রিপোজিটরি |
| --- | --- | --- |
| **imatrix GGUF + mmproj F16** | `llama.cpp` / LM Studio (16GB–24GB GPU) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF) |
| **AutoRound INT4** | `vLLM` (Intel Arc Pro B70 32GB XPU & NVIDIA CUDA) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4) |
| **NVFP4 + FP8** | `vLLM` (NVIDIA Blackwell `sm_100`/`sm_120` MTP-সহ) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4) |
| **বেস BF16 ওয়েট** | ফুল-প্রিসিশন রেফারেন্স ও ডাউনস্ট্রিম কোয়ান্টাইজেশন | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic) |

## কৃতজ্ঞতা

এর ভিত্তি যে মডেলগুলোর ওপর গড়া, সেইজন্য Hugging Face-এ **Alibaba Qwen টিম**, **Perplexity** এবং **AveLabs (AvecdrA)**-কে বিশেষ ধন্যবাদ।

আপনি যদি WebBrain ওয়ার্কফ্লো বা যেকোনো লোকাল ভিশন + সিদ্ধান্ত এজেন্ট স্ট্যাক তৈরি করছেন, একবার চালিয়ে দেখুন এবং কোন হার্ডওয়্যারে চালাচ্ছেন তা আমাদের জানান।

ট্যাগ: #OpenSourceAI #LocalLLM #AIAgents #WebBrain #vLLM #llamacpp #Qwen #ComputerUse #IntelArc #Blackwell
