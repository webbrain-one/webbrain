---
title: >
  কেন WebBrain 33.0.0 GPL
slug: why-webbrain-33-is-gpl
sortOrder: -210
date: 2026-08-20
readTime: 2 min read
description: >
  WebBrain 33.0.0 GPL-3.0-or-later-এর অধীনে প্রকাশিত হয় কারণ এক্সটেনশনটি Wikipedia-এর ZIM আর্কাইভে পূর্ণ-পাঠ্য অনুসন্ধানে Xapian/libzim WebAssembly রানটাইম বান্ডেল করে। 33.0.0-এর আগের রিলিজগুলো MIT-এই থাকে।
excerpt: >
  33.0.0 GPL কারণ এক্সটেনশনে পূর্ণ-পাঠ্য Wikipedia অনুসন্ধানে প্যাকেজে একটি GPL রানটাইম প্রয়োজন। আগের ট্যাগগুলো MIT-এই থাকে।
titleTag: >
  কেন WebBrain 33.0.0 GPL - WebBrain ব্লগ
ogTitle: >
  কেন WebBrain 33.0.0 GPL
ogDescription: >
  অফলাইন Wikipedia অনুসন্ধানে Xapian/libzim Wasm রানটাইম বান্ডেল করার পর আমরা 33.0.0-এর লাইসেন্স GPL-3.0-or-later-এ বদলে দিয়েছি। পুরোনো রিলিজগুলো MIT-এই থাকে।
twitterTitle: >
  কেন WebBrain 33.0.0 GPL
twitterDescription: >
  Chrome ও Firefox প্যাকেজে পূর্ণ-পাঠ্য Wikipedia ZIM অনুসন্ধানে একটি GPL রানটাইম প্রয়োজন। তাই 33.0.0 GPL।
keywords:
  - WebBrain
  - GPL
  - GPL-3.0
  - open source license
  - Xapian
  - libzim
  - Wikipedia offline
  - Apocalypse Mode
tags:
  - GPL
  - Xapian
  - Wikipedia offline
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain 33.0.0 হলো GPL-3.0-or-later।** তার আগের ট্যাগ করা রিলিজগুলো MIT-এই থাকে।
---

Apocalypse Mode-এর Wikipedia রিডারের ZIM আর্কাইভে সত্যিকারের পূর্ণ-পাঠ্য অনুসন্ধানে প্রয়োজন ছিল, শুধু শিরোনাম খোঁজা নয়। ব্রাউজারে সেই ফাইলের ভেতরের Xapian ইনডেক্সে প্রশ্ন করার যে পদ্ধতি কাজ করে, তা হলো WebAssembly-এ কম্পাইল করা [libzim](https://github.com/openzim/libzim)। সেই রানটাইম GPL। একবার এটি বান্ডেল হয়ে Chrome ও Firefox প্যাকেজে যুক্ত হলে, সম্মিলিত কাজটি সামঞ্জস্যপূর্ণ GPL শর্তের অধীনে প্রকাশ করতেই হবে। Apocalypse Mode লুকানোর একটি সেটিংস টগল বিতরণ করা জিনিসের লাইসেন্স বদলায় না।

সংস্করণ হিসেবে GPL-3.0-or-later বেছে নেওয়া হয়েছে কারণ javascript-libzim হলো GPL-3.0-or-later, যেখানে libzim ও Xapian হলো GPL-2.0-or-later, আর "or later" দুটোকেই ওঠার সুযোগ দেয়। GPL-3.0 এছাড়াও আমাদের আগে থেকে থাকা Apache-2.0 লাইব্রেরির সঙ্গে সামঞ্জস্যপূর্ণ থাকে।

MCP সার্ভার ও LM Studio প্লাগইন MIT-ই থাকে। থার্ড-পার্টি ফাইলগুলো তাদের নিজস্ব নোটিশ বজায় রাখে। প্রতিটি 33.x রিলিজ বান্ডেল করা Wasm-এর অনুরূপ সোর্স প্রকাশ করে। বিস্তারিত রেকর্ড আছে [লাইসেন্সিং সিদ্ধান্তে](https://github.com/webbrain-one/webbrain/blob/main/docs/offline-rag-licensing.md)।
