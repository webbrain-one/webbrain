---
title: >
  Dukungan visi kini tersedia di DeepSeek V4 Flash
slug: deepseek-v4-flash-vision-support
sortOrder: -150
date: 2026-08-04
readTime: 2 min read
description: >
  Rilis NVFP4 DeepSeek V4 Flash Vision dari WebBrain menambahkan pemahaman tangkapan layar dan antarmuka pada model yang sebelumnya hanya teks.
excerpt: >
  DeepSeek V4 Flash kini dapat memeriksa tangkapan layar, antarmuka, tata letak, dan konteks visual browser lainnya—sambil mempertahankan profil harga-performa unggul yang kami lihat dalam pengujian internal kami.
titleTag: >
  Dukungan visi kini tersedia di DeepSeek V4 Flash - Blog WebBrain
ogTitle: >
  Dukungan visi kini tersedia di DeepSeek V4 Flash
ogDescription: >
  Rilis DeepSeek V4 Flash Vision NVFP4 terbaru dari WebBrain membekali model terbuka yang efisien ini dengan konteks visual yang dibutuhkan agen browser.
twitterTitle: >
  Dukungan visi kini tersedia di DeepSeek V4 Flash
twitterDescription: >
  Tangkapan layar, antarmuka, tata letak, dan konteks visual browser kini didukung dalam rilis DeepSeek V4 Flash Vision NVFP4 dari WebBrain.
keywords:
  - WebBrain
  - DeepSeek V4 Flash
  - DeepSeek V4 Flash Vision
  - NVFP4
  - vision-language model
  - multimodal model
  - browser vision
  - browser agent
  - open-weight AI
tags:
  - DeepSeek V4 Flash
  - DeepSeek V4 Flash Vision
  - NVFP4
lede: >
  **DeepSeek V4 Flash tidak lagi terbatas pada teks.** Kami telah menambahkan kemampuan visi pada model ini sehingga ia dapat memahami tangkapan layar, antarmuka, tata letak, dan konteks visual lain yang dibutuhkan agen browser.
---

## Mengapa kami menambahkan visi

Agen browser tidak dapat mengandalkan teks saja. Keadaan yang menentukan mungkin hanya terlihat pada sebuah tangkapan layar: tab yang dipilih, kontrol yang dinonaktifkan, sebuah grafik, kanvas, hubungan tata letak, atau galat yang tidak pernah sampai ke accessibility tree.

Hal itulah yang menjadikan dukungan visi sebuah kebutuhan praktis bagi DeepSeek V4 Flash. Checkpoint baru ini dapat memadukan konteks visual browser dengan kemampuan perencanaan dan penalaran model yang sudah ada, alih-alih memaksa agen bekerja dari representasi halaman yang hanya teks.

## Model

Rilis NVFP4 tersedia sekarang di Hugging Face:

[webbrain-one/DeepSeek-V4-Flash-Vision-NVFP4](https://huggingface.co/webbrain-one/DeepSeek-V4-Flash-Vision-NVFP4)

Benchmark internal kami juga menunjukkan keunggulan harga-performa yang kuat dibandingkan model lain yang kami uji. Kami akan membagikan hasil visi dan deployment yang lebih terperinci seiring perluasan set evaluasi kami.

## Gambaran model terbuka yang lebih luas

Rilis ini juga penting dalam diskusi yang lebih luas tentang frontier model terbuka Amerika-Tiongkok. [Benchmark planner tiga belas model](/blog/american-chinese-open-model-frontier-gap-benchmark) kami baru-baru ini mendapati DeepSeek V4 Flash sebagai perencana teks yang sangat murah, sekaligus mencatat bahwa rute yang diuji tidak dapat memeriksa tangkapan layar. Rilis visi ini mengatasi kesenjangan deployment tersebut; rilis ini tidak mengubah secara retroaktif rute hanya-teks maupun hasil yang dinilai dalam benchmark itu.

Masukan, hasil benchmark, dan laporan deployment sangat kami nantikan. Jika Anda menjalankan model ini—terutama pada beban kerja agen browser yang nyata—kami ingin mendengar apa yang berhasil, apa yang bermasalah, dan bagaimana profil harga-performa bertahan di stack Anda.
