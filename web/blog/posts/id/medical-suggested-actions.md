---
title: >
  WebBrain membaca kotak obat: tindakan yang disarankan untuk label obat, senyawa, dan halaman kesehatan
slug: medical-suggested-actions
sortOrder: -305
date: 2026-12-14
readTime: 4 min read
description: >
  Buka label obat FDA di DailyMed, sebuah senyawa di PubChem, halaman kondisi MedlinePlus, atau panduan CDC/WHO dan panel samping WebBrain kini menawarkan aksi medis sekali klik: ringkas label, ambil efek samping dan interaksi, ringkas sebuah senyawa, jelaskan sebuah kondisi dengan bahasa sederhana, atau ringkas panduan kesehatan masyarakat.
excerpt: >
  Pil tindakan yang disarankan WebBrain kini mencakup sebuah vertikal medis. Pada label DailyMed Anda mendapat Ringkas label obat ini dan Efek samping & interaksi; senyawa PubChem mendapat ringkasan dengan formula dan bahaya; halaman MedlinePlus mendapat penjelasan dengan bahasa sederhana; dan panduan CDC/WHO mendapat ringkasan bertanggal — semuanya hanya-baca, dengan disclaimer bukan nasihat medis.
titleTag: >
  WebBrain membaca kotak obat: tindakan yang disarankan untuk label obat, senyawa, dan halaman kesehatan - Blog WebBrain
ogTitle: >
  WebBrain untuk kesehatan: label obat, senyawa, kondisi, panduan
ogDescription: >
  Ringkasan label obat sekali klik, efek samping dan interaksi, ringkasan senyawa via PubChem, penjelasan kondisi dengan bahasa sederhana, dan ringkasan panduan CDC/WHO — hanya-baca, di Chrome dan Firefox.
twitterTitle: >
  WebBrain kini membaca kotak obat
twitterDescription: >
  Label DailyMed, senyawa PubChem, halaman MedlinePlus dan panduan CDC/WHO kini mendapat ringkasan dan penjelasan hanya-baca sekali klik. Chrome dan Firefox.
keywords:
  - WebBrain
  - DailyMed
  - PubChem
  - MedlinePlus
  - drug label
  - FDA
  - side effects
  - interactions
  - CDC
  - WHO
  - browser agent
  - Chrome extension
tags:
  - DailyMed
  - PubChem
  - MedlinePlus
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Irisan keenam dari [issue #335](https://github.com/webbrain-one/webbrain/issues/335) adalah untuk referensi medis.** Buka label obat FDA di DailyMed dan panel samping menawarkan **Ringkas label obat ini** dan **Efek samping & interaksi**. Sebuah senyawa PubChem mendapat **Ringkas senyawa ini**, yang mengambil formula dan properti terhitung dari API PubChem yang gratis. Halaman ensiklopedia atau info obat MedlinePlus mendapat **Jelaskan kondisi ini** dengan bahasa sederhana. Halaman CDC dan WHO mendapat **Ringkas panduan ini** lengkap dengan badan penerbit dan tanggal. Semuanya hanya-baca — WebBrain tidak pernah memberi dosis, meresepkan, atau mendiagnosis — dan setiap ringkasan menyatakan dengan tegas bahwa itu bukan nasihat medis.
---

## Pola yang sama, pada dokumen referensi

Label obat, catatan senyawa, dan halaman ensiklopedia kesehatan panjang, terstruktur, dan sudah terbuka — persis untuk apa tindakan yang disarankan itu. Deteksi berbentuk URL, dan ketika ada API gratis yang andal (PUG REST milik PubChem), prompt menyebutnya; sisanya membaca halaman secara langsung.

## Label obat (DailyMed)

- **Ringkas label obat ini** membaca label tersebut (label berbentuk PDF melewati jalur `read_pdf` yang sama seperti PDF kertas) dan melaporkan obat serta kekuatan/bentuknya, indikasi yang disetujui, dosis, kontraindikasi, peringatan utama, interaksi yang penting, dan populasi khusus, masing-masing dikaitkan dengan bagiannya.
- **Efek samping & interaksi** mengambil reaksi merugikan yang umum dan yang serius, setiap peringatan berbingkai (boxed warning), kontraindikasi, dan interaksi yang penting secara klinis beserta apa yang perlu diwaspadai.

## Senyawa (PubChem)

**Ringkas senyawa ini** membaca halaman PubChem dan memanggil endpoint PUG REST yang gratis untuk formula molekul, berat, dan struktur, lalu melaporkan identitas, kegunaan, dan bahaya utama pada halaman itu — sebagai orientasi cepat, bukan pengganti lembar data keselamatan yang lengkap.

## Kondisi dan panduan

- Halaman ensiklopedia atau info obat MedlinePlus mendapat **Jelaskan kondisi ini**: apa kondisinya, penyebab dan faktor risiko, gejala, bagaimana kondisi itu didiagnosis dan diobati, dan kapan harus mencari pertolongan medis — dengan bahasa sederhana.
- Halaman CDC dan WHO mendapat **Ringkas panduan ini**: badan penerbit dan tanggalnya, untuk siapa panduan itu berlaku, rekomendasi-rekomendasi utamanya, dan setiap catatan atau kekuatan bukti.

## Hanya-baca, dan jujur tentang apa yang bukan

Tidak ada satu pun di sini yang memberi dosis, meresepkan, atau mendiagnosis. Setiap aksi adalah Ask-mode dan hanya-baca, dan masing-masing membawa disclaimer **bukan nasihat medis** yang meminta Anda untuk memastikannya dengan seorang klinisi. ClinicalTrials.gov sudah ditangani oleh irisan makalah ilmiah, jadi tidak diulang di sini.

## Ketersediaan

Chrome dan Firefox, di WebBrain 50.10.0 dan setelahnya. Ini adalah irisan medis dari [issue #335](https://github.com/webbrain-one/webbrain/issues/335); irisan sains, programmer, pelajar, hukum, dan keuangan rilis sebelumnya, dan patents direncanakan berikutnya dengan pola yang sama.
