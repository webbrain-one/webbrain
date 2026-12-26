---
title: >
  WebBrain-এ এখন Ollama লঞ্চ হ্যান্ডঅফ আছে
slug: ollama-launch-handoff
sortOrder: -10
date: 2026-07-02
readTime: 4 min read
description: >
  একটি নতুন Ollama লঞ্চ হ্যান্ডঅফ একটি টার্মিনাল কমান্ড থেকে একটি স্থানীয় Ollama মডেলের জন্য WebBrain কনফিগার করতে পারে। ইন্টিগ্রেশনটি এখনও Ollama-র আপস্ট্রিমে নেই, তবে আমরা অফিসিয়াল ইন্টিগ্রেশনের দিকে কাজ করার সময় এটি আজ esokullu/ollama ব্রাঞ্চ থেকে পাওয়া যাচ্ছে।
excerpt: >
  WebBrain এখন Ollama লঞ্চ কমান্ড থেকে কনফিগার করা যায়: একটি স্থানীয় মডেল বেছে নিন, WebBrain হ্যান্ডঅফ পৃষ্ঠা খুলুন, ব্রাউজার প্রম্পট নিশ্চিত করুন, এবং এক্সটেনশন স্বয়ংক্রিয়ভাবে Ollama-তে চলে যাবে। এটি এখনও আপস্ট্রিম Ollama-তে নেই, তবে আপনি আজ ব্রাঞ্চ থেকে ব্যবহার করে দেখতে পারেন।
titleTag: >
  WebBrain Ollama লঞ্চ হ্যান্ডঅফ ঘোষণা - WebBrain ব্লগ
ogTitle: >
  WebBrain-এ এখন Ollama লঞ্চ হ্যান্ডঅফ আছে
ogDescription: >
  আমরা আপস্ট্রিম Ollama ইন্টিগ্রেশনের দিকে কাজ করার সময় Ollama ফর্ক ব্রাঞ্চ থেকে নতুন WebBrain হ্যান্ডঅফ ব্যবহার করে দেখুন।
twitterTitle: >
  WebBrain-এ এখন Ollama লঞ্চ হ্যান্ডঅফ আছে
twitterDescription: >
  একটি কমান্ডই একটি স্থানীয় Ollama মডেল WebBrain-এ হস্তান্তর করতে পারে এবং ব্রাউজার এক্সটেনশনে সক্রিয় করতে পারে।
keywords:
  - WebBrain
  - Ollama
  - local LLM
  - browser agent
  - open source
  - Chrome extension
  - Firefox extension
  - Ollama launch
tags:
  - Ollama
  - Firefox extension
html: true
lede: >
  আমাদের **Ollama launch**-এর জন্য একটি প্রথম কার্যকর WebBrain হ্যান্ডঅফ রয়েছে। একটি স্থানীয় Ollama বিল্ড থেকে, আপনি একটি কমান্ড চালাতে পারেন, একটি মডেল বেছে নিতে পারেন, একটি WebBrain ব্রাউজার প্রম্পট অনুমোদন করতে পারেন, এবং WebBrain তার স্থানীয় প্রোভাইডার সেই Ollama মডেলে বদলে দেবে। এটি এখনও আপস্ট্রিম Ollama-তে একীভূত হয়নি। এই মুহূর্তে, আপনি এটি [esokullu/ollama-র codex/ollama-webbrain-launch-handoff ব্রাঞ্চ](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff) থেকে ইনস্টল করতে পারেন। আমরা আশা করি Ollama এটি আপস্ট্রিমে একীভূত করবে।
---

<figure>
  <img src="/assets/webbrain-ollama-heart.png" alt="লঞ্চ হ্যান্ডঅফ ঘোষণার জন্য WebBrain লোগো, একটি হৃদয় এবং Ollama লোগো">
  <figcaption>WebBrain এখন Ollama লঞ্চ কমান্ড থেকে স্থানীয় Ollama সেটআপের বিবরণ নিতে পারে।</figcaption>
</figure>

## হ্যান্ডঅফ যা করে

WebBrain ইতিমধ্যেই একটি স্থানীয় OpenAI-সামঞ্জস্যপূর্ণ প্রোভাইডার হিসেবে Ollama সমর্থন করে। নতুন হ্যান্ডঅফ সেই সেটআপকে ঘিরে সেটিংস-পৃষ্ঠার জটিলতা দূর করে।

WebBrain সেটিংস খোলা, একটি স্থানীয় base URL টাইপ করা, একটি মডেল বেছে নেওয়া এবং প্রাসঙ্গিক context window হাতে পরীক্ষা করার পরিবর্তে, Ollama একটি WebBrain লঞ্চ URL খুলতে পারে যেখানে সঠিক মানগুলো আগেই সংযুক্ত থাকে:

- নির্বাচিত Ollama মডেল
- স্থানীয় OpenAI-সামঞ্জস্যপূর্ণ base URL, যেমন `http://127.0.0.1:11434/v1`
- শনাক্তকৃত context window
- একটি source মার্কার যাতে WebBrain জানে এটি Ollama থেকে এসেছে

এরপর WebBrain স্থানীয় Ollama প্রোভাইডার হালনাগাদ করা এবং সক্রিয় করার আগে একটি ব্রাউজার নিশ্চিতকরণ চায়।

## ব্রাঞ্চ থেকে ব্যবহার করে দেখুন

এই পোস্ট লেখার সময় ইন্টিগ্রেশনটি অফিসিয়াল আপস্ট্রিম Ollama বিল্ডের অংশ নয়। এখন ব্যবহার করে দেখতে, ব্রাঞ্চ থেকে বিল্ড করুন:

```bash
git clone https://github.com/esokullu/ollama.git
cd ollama
git switch codex/ollama-webbrain-launch-handoff
cmake -S . -B build -G Ninja -DOLLAMA_MLX_BACKENDS=
cmake --build build --parallel 8
```

ব্রাউজার-এক্সটেনশন origin অনুমোদিত রেখে Ollama চালু করুন। এটি প্রয়োজন কারণ WebBrain একটি `chrome-extension://` বা `moz-extension://` origin থেকে চলে, এবং Ollama তার স্থানীয় HTTP API একটি origin allowlist দিয়ে রক্ষা করে:

```bash
OLLAMA_ORIGINS="chrome-extension://*,moz-extension://*" ./ollama serve
```

এরপর, অন্য একটি টার্মিনালে:

```bash
./ollama launch webbrain --model qwen3.5:9b
```

আপনি এই ধরনের আউটপুট দেখবেন:

```text
Opening WebBrain Ollama setup:
  https://webbrain.one/launch/ollama?baseUrl=http%3A%2F%2F127.0.0.1%3A11434%2Fv1&contextWindow=262144&model=qwen3.5%3A9b&source=ollama

Confirm the WebBrain prompt in your browser to use qwen3.5:9b via Ollama.
```

## এটি কেমন দেখায়

লঞ্চ URL WebBrain খোলে এবং নির্বাচিত Ollama মডেলের জন্য এক্সটেনশন কনফিগার করতে চায় কি না জিজ্ঞাসা করে।

<figure>
  <img src="/assets/ollama-webbrain-confirm.png" alt="Ollama মডেল qwen3.5:9b কনফিগার করার জন্য WebBrain নিশ্চিতকরণ ডায়ালগ">
  <figcaption>WebBrain Ollama লঞ্চ হ্যান্ডঅফ থেকে মডেল, প্রোভাইডার URL এবং context window পায়।</figcaption>
</figure>

নিশ্চিতকরণের পরে, WebBrain পৃষ্ঠায় একটি সাফল্যের বার্তা দেখায়।

<figure>
  <img src="/assets/ollama-webbrain-configured.png" alt="Ollama হ্যান্ডঅফ গ্রহণের পর WebBrain কনফিগারেশনের সাফল্যের বার্তা">
  <figcaption>এক্সটেনশন নিশ্চিত করে যে Ollama মডেলটি কনফিগার করা এবং প্রস্তুত।</figcaption>
</figure>

WebBrain প্যানেল খুলুন এবং সক্রিয় প্রোভাইডার এখন `Ollama (Local)`।

<figure>
  <img src="/assets/ollama-webbrain-panel-thinking.png" alt="সাড়া দেওয়ার সময় Ollama স্থানীয় প্রোভাইডার ব্যবহার করছে WebBrain সাইড প্যানেল">
  <figcaption>WebBrain সাইড প্যানেল থেকে স্থানীয় Ollama প্রোভাইডার ব্যবহার করে।</figcaption>
</figure>

এবং তারপর মডেলটি আপনার স্থানীয় Ollama সার্ভার থেকে সাড়া দেয়।

<figure>
  <img src="/assets/ollama-webbrain-response.png" alt="স্থানীয় Ollama মডেল qwen3.5:9b-এর সাড়া দেখাচ্ছে WebBrain সাইড প্যানেল">
  <figcaption>হ্যান্ডঅফের পর একটি স্থানীয় Ollama মডেল WebBrain-এর ভিতরে উত্তর দেয়।</figcaption>
</figure>

## কেন এটি গুরুত্বপূর্ণ

স্থানীয় ব্রাউজার এজেন্টগুলো গোড়া পর্যন্ত স্থানীয় বলে মনে হওয়া উচিত। আপনার যদি আগে থেকেই Ollama মডেল ইনস্টল করা থাকে, WebBrain-এর উচিত নয় আপনাকে প্রোভাইডার URL কপি করতে বা মডেলের নাম হাতে মেলাতে বাধ্য করা। হ্যান্ডঅফ Ollama-কে করে তোলে যেখানে আপনি মডেল বেছে নেন, আর WebBrain-কে করে তোলে যেখানে আপনি ব্রাউজারে সেটি ব্যবহার করেন।

এটি একটি আরও ভালো ওপেন-সোর্স লুপও: Ollama মডেল পরিবেশন করে, WebBrain ব্রাউজার নিয়ন্ত্রণ করে, এবং ব্যবহারকারী দুটি অংশই পরীক্ষাযোগ্য এবং self-hostable রাখেন।

বর্তমান বাস্তবায়নটি [codex/ollama-webbrain-launch-handoff ব্রাঞ্চ](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff)-এ রয়েছে। আমরা আশা করি এটি মূল Ollama-তে পৌঁছাতে পারবে, যাতে সবার জন্য WebBrain সেটআপ একটি সাধারণ `ollama launch webbrain --model ...` পথ হয়ে ওঠে।
