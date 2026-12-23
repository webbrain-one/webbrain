---
title: >
  Mozilla-র Developer Spotlight-এ WebBrain
slug: mozilla-developer-spotlight
sortOrder: -490
date: 2026-11-20
readTime: 3 min read
description: >
  Mozilla তাদের Developer Spotlight-এ WebBrain-কে তুলে ধরেছে, যেখানে ব্রাউজারে লোকাল AI, অফলাইন মডেলের গোপনীয়তার যুক্তি এবং Apocalypse Mode নিয়ে আলোচনা।
excerpt: >
  Scott DeVaney, Emre Sokullu-র সঙ্গে ব্রাউজারে লোকালভাবে AI চালানো, আপনার ডিভাইসে পৃষ্ঠার বিষবস্তু কেন থাকবে এবং সবচেয়ে বেশি জিজ্ঞাসিত ফিচার Apocalypse Mode নিয়ে কথা বলেছেন।
titleTag: >
  Mozilla-র Developer Spotlight-এ WebBrain - WebBrain ব্লগ
ogTitle: >
  Mozilla-র Developer Spotlight-এ WebBrain
ogDescription: >
  Mozilla-র Developer Spotlight-এ WebBrain-এর ব্রাউজারে AI-র local-first পদ্ধতি, সঙ্গে অফলাইন Wikipedia এবং Apocalypse Mode।
twitterTitle: >
  Mozilla-র Developer Spotlight-এ WebBrain
twitterDescription: >
  Mozilla তাদের Developer Spotlight-এ WebBrain-কে তুলে ধরেছে: লোকাল মডেল, ব্যক্তিগত ব্রাউজিং ডেটা, এবং অফলাইন জরুরি অবস্থার জন্য Apocalypse Mode।
keywords:
  - WebBrain
  - Mozilla
  - Firefox
  - Developer Spotlight
  - local LLM
  - browser agent
  - privacy
  - Apocalypse Mode
  - open source
tags:
  - Mozilla
  - Firefox
  - Developer Spotlight
lede: >
  Mozilla এবারের সপ্তাহে [WebBrain নিয়ে একটি Developer Spotlight](https://blog.mozilla.org/addons/2026-11-20/developer-spotlight-webbrain/) প্রকাশ করেছে। Scott DeVaney, Emre Sokullu-র সঙ্গে ব্রাউজারে লোকালভাবে AI চালানো, অফলাইন মডেলের গোপনীয়তার যুক্তি এবং সবচেয়ে বেশি জিজ্ঞাসিত ফিচার Apocalypse Mode নিয়ে কথা বলেছেন।
---

## Spotlight যা নিয়ে লিখেছে

পোস্টটি শুরু হয় WebBrain-এর পেছনের গোপনীয়তার যুক্তি দিয়ে। এক্সটেনশনটি লোকাল LLM চালায়, তাই পৃষ্ঠার বিষবস্তু এবং আপনি যে ব্যক্তিগত তথ্য শেয়ার করেন তা ক্লাউড প্রোভাইডারের কাছে যাওয়ার বদলে আপনার ডিভাইসেই থাকে। Mozilla উল্লেখ করে যে WebBrain অন্তত 16 GB RAM বা 16 GB VRAM-এর GPU থাকা মেশিনের জন্য ডিজাইন করা, এবং পূর্ণ গোপনীয়তা ডকুমেন্টেশনের জন্য পাঠকদের [GitHub repo](https://github.com/webbrain-one/webbrain)-তে পাঠায়।

> আপনি যখন ক্লাউড প্রোভাইডারকে কিছু জিজ্ঞেস করেন, তা end-to-end এনক্রিপ্টেড নয় এবং আপনি যা শেয়ার করেন তা অত্যন্ত ব্যক্তিগত ও ইন্টিমেট হতে পারে। এটা খারাপ। স্বাস্থ্যের তথ্য, আর্থিক তথ্য, ব্যক্তিগত জীবন।
>
> *Emre Sokullu, Mozilla-র Developer Spotlight-এ*

সেখান থেকে Scott দেখান WebBrain একটি সাধারণ পেজে কী কী করে। এটি দীর্ঘ প্রবন্ধ সারসংক্ষেপ করতে পারে, ছবির বিশ্লেষণ করতে পারে, ভিডিও সাইটে মিডিয়া ডাউনলোডের প্রস্তাব দিতে পারে, এবং GitHub ও সোশ্যাল মিডিয়ার মিথস্ক্রিয়ায় পুনরাবৃত্তিমূলক পেজ কাজ সামলাতে পারে। এটি ফর্মে আপনার পছন্দের তথ্য—যেমন ইউজারনেম বা ইমেইল ঠিকানা—শেখে, এবং সেই স্মৃতিও লোকাল রাখে।

Mozilla ফ্রি টিয়ার এবং আপনি ইতিমধ্যে ব্যবহার করা পেইড AI অ্যাকাউন্ট সংযোগের অপশনেরও কথা বলে। এবং Apocalypse Mode-এর একটি যথাযথ পরিচয় করিয়ে দেয়: একটি অফলাইন LLM চ্যাট, অফলাইন Wikipedia ও চিকিৎসা সংক্রান্ত সোর্সের সঙ্গে, জরুরি অবস্থা, ইন্টারনেট বিঘ্ন এবং যেসব জায়গায় নেটওয়ার্ক নেই সেগুলোর জন্য তৈরি।

## কেন এটি গুরুত্বপূর্ণ

WebBrain তৈরি শুরু করার সময় আমরা এই ধারণাটি চ্যালেঞ্জ করতে চেয়েছিলাম যে শক্তিশালী AI এজেন্টকে ক্লাউডে চলতেই হবে। আমরা বিশ্বাস করি AI ব্রাউজিংয়ের ভবিষ্যৎ open source, local-first এবং গোপনীয়তা-সচেতন হতে পারে, এজেন্ট যা অর্জন করতে পারে তাতে আপস না করে।

Mozilla-কে নিজের add-ons কমিউনিটির কাছে এই ধারণা ব্যাখ্যা করতে দেখা প্রকল্পের জন্য গর্বের মুহূর্ত। এটি Firefox এক্সটেনশনকে মুক্ত ওয়েবকে নিয়ে যত্নশীল মানুষের সামনেও নিয়ে যায়, যা ঠিক যেখানে আমরা থাকতে চাই।

Scott এবং Mozilla টিমকে এই ফিচারের জন্য এবং WebBrain-এ অবদান রাখা সবার কাছে বিশেষ ধন্যবাদ।

গল্পটি পড়ুন: [Developer Spotlight: WebBrain](https://blog.mozilla.org/addons/2026-11-20/developer-spotlight-webbrain/) Mozilla Add-ons Blog-এ।
