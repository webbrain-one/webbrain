---
title: >
  ছোট GPU-তে চালানোর জন্য Gemma 4 26B-A4B প্রুন করা
slug: gemma4-turkish-pruning
sortOrder: 30
date: 2026-05-19
readTime: 4 min read
description: >
  Gemma 4 26B-A4B-এর expert প্রুনিং-এর একটি ব্যবহারিক রান: তুর্কি+ইংরেজি ওয়ার্কলোডের জন্য কম-সক্রিয় expert সরান, তারপর সংক্ষিপ্ত LoRA heal দিয়ে মান ফিরে পান।
excerpt: >
  রাউটার hook + expert activation টেলিমেট্রি + সার্জিক্যাল long tail অপসারণ + সংক্ষিপ্ত LoRA heal। প্রাথমিক রান: প্রতি স্তরে 128→101 expert, 26B→21B প্যারামিটার, 4-bit GGUF-এ ~11 GB, সাথে দৃঢ় তুর্কি সাবলীলতা ও কোড পারফরম্যান্স।
cardTitle: >
  ছোট GPU-র জন্য Gemma 4 26B-A4B প্রুন: তুর্কি-প্রথম, ভাষা-নিরপেক্ষ MoE সার্জারি
titleTag: >
  ছোট GPU-র জন্য Gemma 4 26B-A4B প্রুন: তুর্কি-প্রথম, ভাষা-নিরপেক্ষ - WebBrain ব্লগ
ogTitle: >
  ছোট GPU-র জন্য Gemma 4 26B-A4B প্রুন
ogDescription: >
  প্রতি লেয়ারে 128→101 expert, 26B→21B প্যারামিটার, ~11 GB 4-bit GGUF। রাউটার hook + long tail expert অপসারণ + সংক্ষিপ্ত LoRA heal।
twitterTitle: >
  ছোট GPU-র জন্য Gemma 4 26B-A4B প্রুন
twitterDescription: >
  তুর্কি-প্রথম PoC, ভাষা-নিরপেক্ষ পদ্ধতি: রাউটার টেলিমেট্রি, সার্জিক্যাল expert প্রুনিং, সংক্ষিপ্ত LoRA রিকভারি।
keywords:
  - Gemma 4
  - MoE pruning
  - expert pruning
  - Turkish LLM
  - GGUF
  - IQ4_XS
  - LoRA
  - small GPU
  - WebBrain
tags:
  - Gemma 4
  - MoE pruning
  - Turkish LLM
  - GGUF
html: true
lede: >
  আমি একটি তুর্কি + ইংরেজি ডিপ্লয়মেন্টের জন্য Google-এর Gemma 4 26B-A4B প্রুন করছি। প্রুফ-অফ-কনসেপ্ট তুর্কি-প্রথম, তবে পদ্ধতিটি ভাষা-নিরপেক্ষ: কোন expert আসলে ব্যবহৃত হয় তা মাপুন, long tail সরান, তারপর কাটার ক্ষতি পুষিয়ে নিতে সংক্ষিপ্ত LoRA heal করুন।
---

## MoE মডেলে এটি কেন কাজ করে

MoE মডেল অন্তর্নিহিত বিশেষীকরণ তৈরি করে। ব্যবহারে Gemma 4-এর expert-রা নীরবে লিপি ও প্যাটার্ন অনুযায়ী আলাদা হয়ে যায়: CJK অক্ষর, সিরিলিক, দেবনাগরী, আরবি লিপি, হ্যাঙ্গুল, আরও। তুর্কি + ইংরেজি ওয়ার্কলোডের জন্য expert-এর একটি উল্লেখযোগ্য অংশ প্রায় সক্রিয়ই হয় না।

## পদ্ধতি

- রাউটারে hook লাগান এবং তুর্কি + কোড + গণিত + ওয়েব-নির্ভর ডেটায় প্রতি-expert activation পরিসংখ্যান সংগ্রহ করুন।
- লেয়ার স্তরে কম-উপযোগী long tail expert সার্জিক্যালভাবে প্রুন করুন।
- তুর্কি instruction ডেটায় সংক্ষিপ্ত LoRA heal চালান যাতে মডেলটি কমানো expert সেটের সাথে মানিয়ে নেয়।

## প্রাথমিক ফলাফল

<div class="callout">
<ul>
        <li>প্রতি লেয়ারে <strong>128 → 101</strong> expert</li>
        <li><strong>26B → 21B</strong> প্যারামিটার (~<strong>21%</strong> ছোট)</li>
        <li>4-bit GGUF আকার: ~<strong>11 GB</strong></li>
        <li><strong>24 GB</strong> GPU-তে ফিট করে; <strong>IQ4_XS</strong> দিয়ে <strong>12 GB</strong>-ও সম্ভব</li>
        <li>ব্যবহারিক পরীক্ষায় তুর্কি সাবলীলতা + কোড + সাধারণ জ্ঞান দৃঢ় থাকে</li>
      </ul>
</div>

## কেন প্রুন + heal, রি-ট্রেন বা সাধারণ finetune নয়?

**স্ক্র্যাচ থেকে pretraining** মাস খেকে ও বিশাল বাজেট লাগে, এবং Gemma-র pretraining মূল্য নষ্ট করে। **শুধু finetuning** পুরো ভারী মডেলই রেখে দেয়। **প্রুন + heal** মূল্যবান বেস ঠিক রাখে এবং এই ডিপ্লয়মেন্ট যা ব্যবহার করে না তা সরিয়ে দেয়।

## এরপর এটি কেন গুরুত্বপূর্ণ

VRAM সস্তা হলেও আমরা পাশাপাশি চলমান বিশেষীকৃত ছোট মডেল চাই (planner, vision, coder)। প্রুনিংই সঠিক অপারেশনাল টুল: শক্তিশালী বেস থেকে শুরু করুন, শুধু কাজে লাগে তাই রাখুন।

মডেল লিঙ্ক: [huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf](https://huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf)

ট্যাগ: #LLM #MoE #Pruning
