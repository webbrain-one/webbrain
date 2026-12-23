---
title: Memperkenalkan openfal untuk pembuatan gambar dan video lokal
slug: openfal-local-image-video-generation
date: 2026-11-26
readTime: 2 min read
description: >
  openfal menyajikan model gambar dan video pada perangkat keras lokal melalui API bergaya fal, dengan antrean permintaan, sebuah SDK Python, dan Studio berbasis browser.
excerpt: >
  Server inferensi lokal untuk Qwen-Image-2.1, Wan 2.2, dan MiniMax H3 dengan API dan antrean yang dapat digunakan aplikasi.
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

**openfal** memberi aplikasi sebuah API lokal untuk membuat gambar dan video. Proyek ini berkembang dari permintaan akan penjelasan video di WebBrain. Menangani permintaan tersebut secara luring menuntut cara untuk menjalankan pembuatan media pada mesin yang sama dengan agen browser.

## Dari prompt ke berkas

Aplikasi dapat mengirimkan pekerjaan melalui API HTTP bergaya fal atau SDK Python. Server mengembalikan ID permintaan untuk setiap pekerjaan dalam antrean. Klien dapat memeriksa status secara berkala atau berlangganan server-sent events, lalu mengambil gambar atau video yang telah selesai. Studio berbasis browser memungkinkan pengembang mencoba alur kerja yang sama secara interaktif.

API ini mencakup pembuatan dan penyuntingan gambar dengan Qwen-Image-2.1, pembuatan video dengan Wan 2.2, serta sejumlah alur kerja gambar dan video dengan MiniMax H3. Server mendengarkan pada localhost secara bawaan. Dengan berkas model dan input yang diperlukan tersedia di disk, pembuatan dapat berjalan luring.

## Cara openfal menggunakan memori

Terinspirasi sebagian oleh pendekatan Strata terhadap batasan perangkat keras, openfal dapat memindahkan blok model antara RAM sistem dan perangkat komputasi selama inferensi. Hal ini membuat lebih sedikit bobot model menempati VRAM pada satu waktu. Kebutuhan memori bervariasi menurut model dan konfigurasinya.

## Apa yang diukur oleh pengujian RTX 5090

Dalam pengujian yang dipublikasikan pada satu RTX 5090, openfal rata-rata membutuhkan **3.98 detik** untuk setiap permintaan warm Qwen-Image-2.1 Turbo pada 1344 × 768 dan delapan langkah. Benchmark ini membandingkan latensi dan puncak VRAM di antara empat beban kerja dengan ComfyUI dan vLLM-Omni. Mesin tercepat bervariasi menurut beban kerja. Laporan tersebut mencatat perbedaan dalam pengaturan mesin dan panjang keluaran video. [Laporan benchmark RTX 5090](https://github.com/webbrain-one/openfal/blob/main/docs/benchmark-rtx-5090-2026-11-18.md)

## Menjalankan openfal

- [Kode sumber dan panduan pemasangan](https://github.com/webbrain-one/openfal)
- [Situs web proyek dan panduan mulai cepat](https://openfal.org/)

openfal adalah proyek independen. Kode server berlisensi MIT, dan bobot model mempertahankan lisensi hulu masing-masing.

Ketika membagikan sebuah pelaksanaan pada GPU yang lebih kecil, sertakan model GPU, VRAM yang tersedia, checkpoint, dan pengaturan pembuatan.
