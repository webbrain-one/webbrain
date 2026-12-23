---
title: Mengenalkan openfal untuk penjanaan imej dan video setempat
slug: openfal-local-image-video-generation
date: 2026-11-26
readTime: 2 min read
description: >
  openfal menghidangkan model imej dan video pada perkakasan setempat melalui API gaya fal, dengan baris permintaan, SDK Python, dan Studio berasaskan pelayar.
excerpt: >
  Pelayan inferensi setempat untuk Qwen-Image-2.1, Wan 2.2, dan MiniMax H3 dengan API dan baris yang boleh digunakan oleh aplikasi.
keywords:
  - openfal
  - WebBrain
  - local inference
  - image generation
  - video generation
  - self-hosting
  - RTX 5090
tags:
  - openfal
  - image generation
  - video generation
---

**openfal** membekalkan aplikasi dengan API setempat untuk menjana imej dan video. Projek ini berkembang daripada permintaan untuk penjelasan video dalam WebBrain. Mengendalikan permintaan tersebut secara luar talian memerlukan cara untuk menjalankan penjanaan media pada mesin yang sama dengan agen pelayar.

## Dari prompt kepada fail

Aplikasi boleh menghantar kerja melalui API HTTP gaya fal atau SDK Python. Pelayan memulangkan ID permintaan bagi setiap kerja dalam baris. Klien boleh menyoal status atau melanggan server-sent events, kemudian mendapatkan imej atau video yang telah selesai. Studio berasaskan pelayar membolehkan pembangun mencuba alur kerja yang sama secara interaktif.

API ini merangkumi penjanaan dan penyuntingan imej dengan Qwen-Image-2.1, penjanaan video dengan Wan 2.2, dan alur kerja imej serta video terpilih dengan MiniMax H3. Pelayan mendengar pada localhost secara lalai. Dengan fail model dan input yang diperlukan berada pada cakera, penjanaan boleh dijalankan secara luar talian.

## Cara openfal menggunakan memori

Terinspirasi sebahagian oleh pendekatan Strata terhadap had perkakasan, openfal boleh memindahkan blok model antara RAM sistem dan peranti pengiraan semasa inferensi. Ini membolehkan lebih sedikit berat model menduduki VRAM pada satu masa. Keperluan memori berbeza mengikut model dan konfigurasi.

## Apa yang diukur oleh ujian RTX 5090

Dalam ujian yang diterbitkan pada satu RTX 5090, openfal mengambil masa purata **3.98 saat** bagi setiap permintaan warm Qwen-Image-2.1 Turbo pada 1344 × 768 dan lapan langkah. Penanda aras ini membandingkan latensi dan VRAM puncak merentas empat beban kerja dengan ComfyUI dan vLLM-Omni. Enjin terpantas berbeza mengikut beban kerja. Laporan itu merekodkan perbezaan dalam tetapan enjin dan panjang output video. [Laporan penanda aras RTX 5090](https://github.com/webbrain-one/openfal/blob/main/docs/benchmark-rtx-5090-2026-11-18.md)

## Jalankan openfal

- [Kod sumber dan panduan penyediaan](https://github.com/webbrain-one/openfal)
- [Laman web projek dan panduan mula pantas](https://openfal.org/)

openfal ialah projek bebas. Kod pelayan berlesen MIT, dan berat model mengekalkan lesen hulu masing-masing.

Apabila berkongsi sesuatu pelaksanaan pada GPU yang lebih kecil, sertakan model GPU, VRAM yang tersedia, checkpoint, dan tetapan penjanaan.
