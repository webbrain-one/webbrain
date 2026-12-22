---
title: >
  WebBrain 50 hadir: agen peramban vision-first untuk model offline generasi baru
slug: webbrain-50
sortOrder: -500
date: 2026-12-14
readTime: 4 min read
description: >
  WebBrain 50 menyesuaikan backend accessibility-tree dan efisiensi token kami pada lompatan model offline kecil. Mode vision-first kini aktif secara default — tangkapan layar berbicara dan model keputusan berjalan lebih dekat ke halaman — sementara kami tetap mempertahankan accessibility tree untuk model text-only dan prompt yang lebih ringan untuk mesin kecil dan yang sumber dayanya terbatas.
excerpt: >
  Dunia LLM offline berubah cepat dalam beberapa bulan terakhir. WebBrain 50 menemuinya: vision-first kini menjadi default, model keputusan lebih terlibat dan lebih cepat, dan backend accessibility-tree tetap ada untuk model text-only dan perangkat keras sederhana. Qwen 3.8 27B, Ternary Bonsai 2.5, LFM 2.5/3 dan Nanbeige menjadikan AI pribadi yang privat jauh lebih mampu.
titleTag: >
  WebBrain 50 hadir: agen peramban vision-first untuk model offline generasi baru - Blog WebBrain
ogTitle: >
  WebBrain 50 hadir: vision-first untuk model offline baru
ogDescription: >
  WebBrain 50 menjadikan vision-first sebagai default dan menyetel ulang backend hemat token kami untuk lompatan model offline kecil — sambil mempertahankan accessibility tree untuk model text-only dan mesin yang lebih ringan.
twitterTitle: >
  WebBrain 50 hadir
twitterDescription: >
  Vision-first secara default, disetel untuk kelas baru model offline kecil. Accessibility tree tetap ada untuk model text-only dan perangkat keras sederhana. Gratis, sumber terbuka, di dalam peramban Anda.
keywords:
  - WebBrain
  - WebBrain 50
  - vision mode
  - local LLM
  - offline AI
  - Ternary Bonsai
  - LFM
  - Nanbeige
  - Qwen
  - accessibility tree
  - browser agent
  - open source
tags:
  - release
  - local LLM
  - vision
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain 50 telah dirilis.** Pasar LLM offline berubah sangat besar dalam beberapa bulan terakhir — model seperti **Qwen 3.8 27B**, **Ternary Bonsai 2.5**, **Inkling 2 Mini**, **LFM 2.5/3** dan **Nanbeige 3.3 3B** menjadikan "AI rakyat" jauh lebih mampu daripada setahun lalu. Maka kami menyetel ulang backend accessibility-tree dan efisiensi token WebBrain untuk realitas itu: **mode vision-first kini aktif secara default.** Tangkapan layar berbicara, model keputusan berada lebih dekat ke halaman, dan seluruhnya berjalan lebih cepat. Kami tetap mempertahankan accessibility tree untuk model text-only dan prompt yang lebih ringan untuk model kecil dan mesin dengan sumber daya terbatas — dan setiap hari LingLoop 2, LFM 3 dan Nanbeige kami mendorong batasnya lebih tinggi.
---

## Lanskap model offline telah bergerak

Dua belas bulan yang lalu, agen peramban yang benar-benar berguna harus bersandar pada API cloud. Asumsi itu sudah hilang. Gelombang model kecil, terkuantisasi, dan berjalan di perangkat — Ternary Bonsai 2 Vision, LFM 2.5 dari Liquid AI dan lini vision LFM 3, Nanbeige dari Michionlion, keluarga Qwen 3.8, dan pendatang baru seperti Inkling 2 Mini — kini berjalan di dalam peramban pada perangkat keras biasa. Mereka melihat tangkapan layar, menalar tentang sebuah halaman, dan membuat panggilan decide-act-continue kecil yang dibutuhkan agen ribuan kali per tugas.

WebBrain dibangun di sekitar taruhan yang berbeda: backend **accessibility-tree** yang direkayasa untuk **efisiensi token**, karena model-modelnya kecil dan setiap token berbiaya bagi Anda. Taruhan itu masih benar — tetapi model-modelnya menjadi jauh lebih kuat, dan cara tercepat untuk memahami halaman web modern yang visual seringkali adalah dengan melihatnya. Jadi di 50, kami menyesuaikan backend dengan realitas baru alih-alih kendala lama.

## Vision-first kini menjadi default

Perubahan yang jadi judul berita: **mode vision-first aktif secara default.** Di mana WebBrain biasa membaca accessibility tree dan meraih tangkapan layar hanya ketika terpaksa, kini ia memperlakukan halaman yang dirender — tangkapan layar itu — sebagai input kelas satu. Tangkapan layar berbicara. Tata letak, warna, ikon, widget canvas, dan segala sesuatu yang diratakan habis oleh DOM tree menjadi terlihat oleh agen.

Karena model keputusan kini mampu dan murah dijalankan secara lokal, mereka **lebih terlibat**: mereka melihat, menilai, dan bertindak dengan lebih banyak konteks, dan karena penilaian itu terjadi di perangkat, ia juga **lebih cepat**. Tidak ada perjalanan pulang-pergi ke server antara "apa yang ada di layar" dan "apa yang harus saya lakukan selanjutnya."

## Kami tidak membuang accessibility tree

Vision-first adalah default, bukan satu-satunya mode. Jalur accessibility-tree masih ada, dan masih menjadi alat yang tepat di dua tempat:

- **Model text-only.** Jika model pilihan Anda tidak bisa melihat, WebBrain membaca tree terstruktur persis seperti sebelumnya.
- **Mesin kecil dan yang sumber dayanya terbatas.** Pada perangkat keras kelas lebih rendah kami turun ke prompt tingkat menengah dan bersandar pada tree, sehingga agen tetap cepat dan ringan alih-alih memaksa vision di mana-mana.

Anda bisa menguncinya di Pengaturan: mode vision adalah `auto` secara default (mode ini menyala ketika model vision yang mampu sudah siap) dan bisa dipaksa menyala atau mati.

## Apa selanjutnya, setiap hari

Model-model itu tidak diam di tempat, dan backend kami pun tidak. Build harian mendorong batas kemampuan di perangkat semakin tinggi seiring membaiknya **LingLoop 2**, **LFM 3** dan **Nanbeige 3.3 3B** — vision lebih baik, pemanggilan tool lebih baik, jejak lebih kecil. WebBrain 50 adalah taruhan kami bahwa agen peramban yang pribadi, privat, dan offline bukan lagi sebuah kompromi: ia adalah default.

WebBrain gratis dan bersumber terbuka (GPL-3.0-or-later), bekerja di Chrome, Edge dan Firefox, tidak butuh akun, dan berjalan pada model apa pun yang Anda suka — termasuk yang lokal. Perbarui ke 50 dan saksikan ia melihat.
