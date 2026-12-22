---
title: >
  WebBrain Compass Tiny v2: ছোট মডেল, আরও তীক্ষ্ণ টুল রাউটিং
slug: webbrain-compass-v2
sortOrder: -283
date: 2026-09-10
readTime: 2 min read
description: >
  WebBrain Compass Tiny v2-এর সঙ্গে পরিচিত হোন, আমাদের MiniCPM5-2B-ভিত্তিক টুল-রাউটিং মডেল। এর মার্জড BF16 ফলাফল অন্য 11টি মডেলের সঙ্গে তুলনা করুন, বড় রেফারেন্স মডেলসহ।
excerpt: >
  MiniCPM5-2B-এর ওপর গড়া Compass Tiny v2, 89টি পরিস্থিতির মধ্যে 16টি সুনির্দিষ্ট অ্যাকশন এবং 41টি টুল-ফ্যামিলি ম্যাচ অর্জন করে। WebBrain সংযুক্তির পথে একটি আশাজাগানিয়া পদক্ষেপ।
titleTag: >
  WebBrain Compass Tiny v2: ছোট মডেল, আরও তীক্ষ্ণ টুল রাউটিং - WebBrain ব্লগ
ogTitle: >
  WebBrain Compass Tiny v2-এর সঙ্গে পরিচিত হোন
ogDescription: >
  একটি ছোট, বিশেষায়িত টুল-রাউটিং মডেল: আমাদের Compact রাউটিং বেঞ্চমার্কে 16/89 সুনির্দিষ্ট অ্যাকশন এবং 41/89 টুল-ফ্যামিলি ম্যাচ।
author: Emre Sokullu
authorUrl: https://emresokullu.com
keywords:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
  - tool calling
  - browser agent benchmark
  - local AI
tags:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
html: true
lede: >
  **WebBrain Compass Tiny v2-এর সঙ্গে পরিচিত হোন**, WebBrain-এর ব্রাউজার টুল এবং সেগুলোর আর্গুমেন্ট বেছে নেওয়ার আমাদের নতুন ছোট মডেল। MiniCPM5-2B-এর ওপর গড়া এটি তার বেসের তুলনায় উল্লেখযোগ্য রাউটিং উন্নতি দেখায়। রানটাইম যাচাই ও রিলিজ চেকের সাপেক্ষে, এটি শীঘ্রই WebBrain-এ অন্তর্ভুক্ত করার প্রত্যাশা করছি।
---

## একটি ফোকাসড আপগ্রেড

Compass Tiny v2 হলো [OpenBMB-এর MiniCPM5-2B](https://huggingface.co/openbmb/MiniCPM5-2B)-এর একটি LoRA fine-tune, প্রায় 2.6B প্যারামিটার। আমরা এটি 7,311টি পর্যালোচিত উদাহরণের ওপর একটি epoch ধরে প্রশিক্ষণ দিয়েছি, যাচাইয়ের জন্য 213টি আলাদা রেখে। এর কাজ বিশেষায়িত টুল রাউটিং—সাধারণ-উদ্দেশ্য প্ল্যানারকে প্রতিস্থাপন নয়।

আলাদাভাবে পরীক্ষিত বেসের বিপরীতে, মার্জড BF16 মডেলটি **9 থেকে 16 সুনির্দিষ্ট অ্যাকশন** এবং **21 থেকে 41 টুল-ফ্যামিলি ম্যাচ**-এ উন্নীত হয়েছে। স্ট্রাকচার্ড-কল কভারেজ 100-এর মধ্যে 96 থেকে কমে 94 হয়েছে।

## একটি তুলনা, সব মডেল

কঠোর সুনির্দিষ্ট অ্যাকশন অনুযায়ী সাজানো, তারপর শিথিল ম্যাচ অনুযায়ী। বড় Qwen মডেলগুলোকে রেফারেন্স পয়েন্ট হিসেবে অন্তর্ভুক্ত করা হয়েছে। দুটি বার কলামই একই 0–89 স্কেল ব্যবহার করে।

<figure class="compass-comparison" aria-labelledby="compass-chart-caption">
<style>
.compass-comparison { margin: 24px 0; }
.compass-comparison .chart-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: 10px; }
.compass-comparison .chart-scroll:focus-visible { outline: 2px solid var(--accent2); outline-offset: 4px; }
.compass-comparison table { min-width: 900px; margin: 0; font-variant-numeric: tabular-nums; }
.compass-comparison th, .compass-comparison td { vertical-align: middle; padding: 12px 10px; }
.compass-comparison thead th { text-transform: none; line-height: 1.4; font-size: 12px; }
.compass-comparison tbody th { color: var(--text); font-size: 13px; font-weight: 500; text-transform: none; background: transparent; min-width: 208px; }
.compass-comparison tbody tr:last-child > * { border-bottom: 0; }
.compass-comparison td { font-size: 13px; white-space: nowrap; }
.compass-comparison .compass > * { background: color-mix(in srgb, var(--accent) 14%, transparent); }
.compass-comparison .compass th { font-weight: 750; border-left: 3px solid var(--accent2); }
.compass-comparison .base th { border-left: 3px solid var(--text-dim); }
.compass-comparison small { display: block; font-size: 11px; font-weight: 400; color: var(--text-dim); margin-top: 3px; }
.compass-comparison .denom { color: var(--text-dim); font-weight: 400; }
.compass-comparison .score { position: relative; display: block; width: 150px; height: 28px; background: var(--tint-soft-2); }
.compass-comparison .score i { display: block; position: absolute; inset: 0 auto 0 0; background: color-mix(in srgb, var(--accent2) 30%, transparent); border-right: 2px solid var(--accent2); }
.compass-comparison .score.loose i { background: color-mix(in srgb, #249ca3 24%, transparent); border-color: #249ca3; }
.compass-comparison .score b { position: relative; display: block; padding: 3px 8px; color: var(--text); font-weight: 600; }
.compass-comparison figcaption { color: var(--text-dim); font-size: 12px; line-height: 1.6; margin-top: 12px; }
@media (min-width: 1140px) { .compass-comparison { width: 1060px; margin-left: calc((100% - 1060px) / 2); } }
</style>
<div class="chart-scroll" role="region" tabindex="0" aria-label="Model comparison chart; scroll horizontally to see all columns">
<table>
<thead><tr><th scope="col">মডেল</th><th scope="col">প্যারামিটার</th><th scope="col">স্ট্রাকচার্ড কল</th><th scope="col">কঠোর সুনির্দিষ্ট অ্যাকশন</th><th scope="col">শিথিল টুল-ফ্যামিলি ম্যাচ</th><th scope="col">শিথিল হার</th></tr></thead>
<tbody>
<tr><th scope="row">Qwen3.8-27B</th><td>27B</td><td>99<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:19.1011%"></i><b>17<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:43.8202%"></i><b>39<span class="denom"> / 89</span></b></span></td><td>43.8%</td></tr>
<tr class="compass"><th scope="row">WebBrain Compass Tiny v2<small>মার্জড BF16 · নতুন</small></th><td>~2.6B</td><td>94<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:46.0674%"></i><b>41<span class="denom"> / 89</span></b></span></td><td>46.1%</td></tr>
<tr><th scope="row">Qwen3.5-4B</th><td>4B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:40.4494%"></i><b>36<span class="denom"> / 89</span></b></span></td><td>40.4%</td></tr>
<tr><th scope="row">Gemma 4 E4B</th><td>7.5B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:48.3146%"></i><b>43<span class="denom"> / 89</span></b></span></td><td>48.3%</td></tr>
<tr><th scope="row">Qwen3.6-35B-A3B</th><td>35B A3B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">Nanbeige4.2-3B</th><td>4.2B রিপোর্ট করা</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:14.6067%"></i><b>13<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:41.5730%"></i><b>37<span class="denom"> / 89</span></b></span></td><td>41.6%</td></tr>
<tr><th scope="row">Gemma 4 12B QAT</th><td>12B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:13.4831%"></i><b>12<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
<tr><th scope="row">Qwen3.5-2B</th><td>2B</td><td>92<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:12.3596%"></i><b>11<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:31.4607%"></i><b>28<span class="denom"> / 89</span></b></span></td><td>31.5%</td></tr>
<tr class="base"><th scope="row">MiniCPM5-2B বেস<small>Compass Tiny v2-এর বেস</small></th><td>~2.6B</td><td>96<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:10.1124%"></i><b>9<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:23.5955%"></i><b>21<span class="denom"> / 89</span></b></span></td><td>23.6%</td></tr>
<tr><th scope="row">Gemma 4 E2B</th><td>4.6B</td><td>74<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:8.9888%"></i><b>8<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:50.5618%"></i><b>45<span class="denom"> / 89</span></b></span></td><td>50.6%</td></tr>
<tr><th scope="row">WebBrain Compass Tiny v1</th><td>2.6B</td><td>81<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">LFM2.5-2.6B বেস</th><td>2.6B</td><td>80<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
</tbody>
</table>
</div>
<figcaption id="compass-chart-caption">100টি প্রথম-টার্ন প্রম্পট; 89টি স্কোরড পরবর্তী-অ্যাকশন পরিস্থিতি। কঠোর পদ্ধতিতে রেফারেন্স টুল ও আর্গুমেন্ট প্রয়োজন। শিথিল পদ্ধতিতে শুধু নামের ম্যাচ এবং সমতুল্য টার্মিনাল প্রোজাও ক্রেডিট পায়। স্ট্রাকচার্ড কল ফরম্যাট মাপে, সঠিকতা নয়। বারগুলো গণনা দেখায়, সম্পাদিত ব্রাউজার-টাস্ক সাফল্য নয়। সরু স্ক্রিনে চার্টটি পাশে স্ক্রোল করুন।</figcaption>
</figure>

এই রানগুলোতে Compass Tiny v2, Qwen3.8-27B-এর মাত্র একটি সুনির্দিষ্ট ম্যাচ পেছনে এবং দুটি টুল-ফ্যামিলি ম্যাচ এগিয়ে—প্রায় এক দশমাংশ প্যারামিটার সংখ্যায় একটি আশাজাগানিয়া ফলাফল, 27B-স্তরের সামর্থ্যের সাধারণ দাবি নয়।

## পরবর্তী পদক্ষেপ

[BF16 রিসার্চ প্রিভিউ](https://huggingface.co/webbrain-one/webbrain-compass-tiny-v2)টি Hugging Face-এ গোপন। ONNX সামঞ্জস্যের কাজ চলছে; সংযুক্তি পরিকল্পিত, এখনও মুক্তি পায়নি। রানটাইম চেক এবং প্রশিক্ষণ-তথ্য লাইসেন্সিং ক্লিয়ারেন্স পূর্বশর্ত হিসেবে বজায় আছে।

ফলাফলগুলো আমাদের [আগের তুলনা](/blog/compact-tool-routing-models-compared), লেখকের আলাদা MiniCPM5 বেস রান, এবং Compass Tiny v2-এর [মার্জড BF16 রান ও সংরক্ষিত ফলাফল](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/webbrain-compass-v2-bf16-20260910.md)-এর সমন্বয়। ব্যাকএন্ড ও প্রিসিশন আলাদা; এটি নিয়ন্ত্রিত গতির তুলনা নয়। ব্রাউজার অ্যাকশনগুলো সম্পাদন করা হয়নি। Compass Tiny v2-এ একটি malformed-XML রেসপন্স থেকে গেছে এবং আমাদের আগের অ্যাডাপ্টার-আপেক্ষিক শিথিল-ম্যাচ লক্ষ্য (41 বনাম 43) মিস হয়েছে, তাই এটি পরীক্ষামূলকই রয়ে গেছে।

ট্যাগ: #WebBrain #CompassTinyV2 #MiniCPM5 #ToolCalling #LocalAI
