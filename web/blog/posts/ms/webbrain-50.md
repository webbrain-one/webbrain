---
title: >
  WebBrain 50 telah tiba: agen pelayar vision-first untuk model offline baharu
slug: webbrain-50
sortOrder: -500
date: 2026-12-14
readTime: 4 min read
description: >
  WebBrain 50 menyesuaikan backend accessibility-tree dan kecekapan token kami kepada lonjakan model offline kecil. Mod vision-first kini dihiduskan secara lalai — tangkapan skrin berbicara dan model keputusan berjalan lebih dekat dengan halaman — sementara kami mengekalkan accessibility tree untuk model teks sahaja dan prompt yang lebih ringan untuk mesin kecil dan yang terhad sumber.
excerpt: >
  Dunia LLM offline berubah dengan pantas dalam beberapa bulan lalu. WebBrain 50 menyambutnya: vision-first kini menjadi lalai, model keputusan lebih terlibat dan lebih pantas, dan backend accessibility-tree kekal untuk model teks sahaja dan perkakasan sederhana. Qwen 3.8 27B, Ternary Bonsai 2.5, LFM 2.5/3 dan Nanbeige menjadikan AI peribadi yang privat jauh lebih mampu.
titleTag: >
  WebBrain 50 telah tiba: agen pelayar vision-first untuk model offline baharu - Blog WebBrain
ogTitle: >
  WebBrain 50 telah tiba: vision-first untuk model offline baharu
ogDescription: >
  WebBrain 50 menjadikan vision-first sebagai lalai dan menala semula backend cekap token kami untuk lonjakan model offline kecil — sambil mengekalkan accessibility tree untuk model teks sahaja dan mesin yang lebih ringan.
twitterTitle: >
  WebBrain 50 telah tiba
twitterDescription: >
  Vision-first secara lalai, ditala untuk kelas baharu model offline kecil. Accessibility tree kekal untuk teks sahaja dan perkakasan sederhana. Percuma, sumber terbuka, dalam pelayar anda.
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
  **WebBrain 50 telah dikeluarkan.** Pasaran LLM offline berubah banyak dalam beberapa bulan lalu — model seperti **Qwen 3.8 27B**, **Ternary Bonsai 2.5**, **Inkling 2 Mini**, **LFM 2.5/3** dan **Nanbeige 3.3 3B** menjadikan "AI rakyat" jauh lebih mampu berbanding setahun lalu. Jadi kami menala semula backend accessibility-tree dan kecekapan token WebBrain untuk realiti itu: **mod vision-first kini dihiduskan secara lalai.** Tangkapan skrin berbicara, model keputusan berada lebih dekat dengan halaman, dan semuanya berjalan lebih pantas. Kami masih mengekalkan accessibility tree untuk model teks sahaja dan prompt yang lebih ringan untuk model kecil dan mesin yang terhad sumber — dan setiap hari LingLoop 2, LFM 3 dan Nanbeige kami menolak siling lebih tinggi.
---

## Landskap model offline telah bergerak

Dua belas bulan lalu, agen pelayar yang benar-benar berguna terpaksa bersandar pada API awan. Anggapan itu sudah tiada. Gelombang model kecil, terkuantum dan berjalan atas peranti — Ternary Bonsai 2 Vision, LFM 2.5 daripada Liquid AI dan barisan vision LFM 3, Nanbeige daripada Michionlion, keluarga Qwen 3.8, dan pendatang baharu seperti Inkling 2 Mini — kini berjalan dalam pelayar pada perkakasan biasa. Mereka melihat tangkapan skrin, menaakul tentang sesuatu halaman, dan membuat panggilan decide-act-continue kecil yang diperlukan agen beribu kali setiap tugas.

WebBrain dibina sekitar pertaruhan yang berbeza: backend **accessibility-tree** yang direka bentuk untuk **kecekapan token**, kerana modelnya kecil dan setiap token menelan kos. Pertaruhan itu masih betul — tetapi model menjadi jauh lebih kuat, dan cara terpantas untuk memahami halaman web moden yang visual selalunya adalah dengan melihatnya. Jadi dalam 50, kami menyesuaikan backend kepada realiti baharu dan bukan kekangan lama.

## Vision-first kini menjadi lalai

Perubahan yang menjadi berita utama: **mod vision-first dihiduskan secara lalai.** Di mana WebBrain dahulu membaca accessibility tree dan mencapai tangkapan skrin hanya apabila terpaksa, kini ia melayan halaman terrender — tangkapan skrin itu — sebagai input kelas pertama. Tangkapan skrin berbicara. Susun atur, warna, ikon, widget kanvas, dan segala yang diratakan oleh pokok DOM menjadi kelihatan kepada agen.

Oleh kerana model keputusan kini mampu dan murah dijalankan secara setempat, mereka **lebih terlibat**: mereka melihat, menilai dan bertindak dengan lebih banyak konteks, dan kerana penilaian itu berlaku atas peranti, ia juga **lebih pantas**. Tiada perjalanan pergi-balik ke pelayan antara "apa yang ada pada skrin" dan "apa yang patut saya lakukan seterusnya."

## Kami tidak membuang accessibility tree

Vision-first adalah lalai, bukan satu-satunya mod. Laluan accessibility-tree masih ada, dan masih alat yang betul dalam dua keadaan:

- **Model teks sahaja.** Jika model pilihan anda tidak dapat melihat, WebBrain membaca pokok berstruktur tepat seperti dahulu.
- **Mesin kecil dan yang terhad sumber.** Pada perkakasan kelas lebih rendah kami turun kepada prompt pertengahan dan bersandar pada pokok, supaya agen kekal pantas dan ringan dan bukan memaksa vision di setiap tempat.

Anda boleh menetapkannya dalam Tetapan: mod vision ialah `auto` secara lalai (ia menyala apabila model vision yang mampu sedia) dan boleh dipaksa menyala atau mati.

## Apa seterusnya, setiap hari

Model tidak berdiri diam, dan backend kami juga tidak. Binaan harian menolak siling atas peranti lebih tinggi apabila **LingLoop 2**, **LFM 3** dan **Nanbeige 3.3 3B** bertambah baik — vision lebih baik, pemanggilan alat lebih baik, jejak lebih kecil. WebBrain 50 ialah pertaruhan kami bahawa agen pelayar peribadi, privat dan offline bukan lagi kompromi: ia adalah lalai.

WebBrain percuma dan sumber terbuka (GPL-3.0-or-later), berfungsi dalam Chrome, Edge dan Firefox, tidak memerlukan akaun, dan berjalan pada mana-mana model yang anda suka — termasuk yang setempat. Kemas kini ke 50 dan lihat ia memandang.
