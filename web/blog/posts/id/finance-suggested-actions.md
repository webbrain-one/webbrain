---
title: >
  WebBrain membaca laporan Anda: tindakan yang disarankan untuk SEC EDGAR dan halaman pasar
slug: finance-suggested-actions
sortOrder: -304
date: 2026-12-14
readTime: 4 min read
description: >
  Buka 10-K di SEC EDGAR atau halaman kutipan saham dan panel samping WebBrain kini menawarkan tindakan keuangan sekali klik: ringkas laporan, ambil data keuangan utama dan faktor risiko, bandingkan dengan laporan sebelumnya melalui API data EDGAR, serta ringkas keuangan perusahaan dan apa yang menggerakkan sahamnya.
excerpt: >
  Pil tindakan yang disarankan di WebBrain kini mencakup ranah keuangan. Pada laporan EDGAR Anda mendapat Ringkas laporan ini, Data keuangan utama & faktor risiko, dan Bandingkan dengan laporan sebelumnya; pada halaman kutipan Anda mendapat ringkasan keuangan perusahaan dan uraian "apa yang menggerakkannya" — semuanya hanya-baca, dengan disclaimer bukan-nasihat-investasi.
titleTag: >
  WebBrain membaca laporan Anda: tindakan yang disarankan untuk SEC EDGAR dan halaman pasar - Blog WebBrain
ogTitle: >
  WebBrain membaca laporan Anda: tindakan yang disarankan untuk EDGAR dan pasar
ogDescription: >
  Ringkasan laporan sekali klik, data keuangan utama dan faktor risiko, perbandingan periode sebelumnya melalui data.sec.gov, serta ringkasan perusahaan/kutipan — hanya-baca, di Chrome dan Firefox.
twitterTitle: >
  WebBrain kini membaca laporan SEC Anda
twitterDescription: >
  Buka 10-K atau halaman kutipan dan dapatkan ringkasan laporan sekali klik, data keuangan dan faktor risiko, perbandingan tahun ke tahun, dan "apa yang menggerakkannya." Hanya-baca. Chrome dan Firefox.
keywords:
  - WebBrain
  - SEC EDGAR
  - 10-K
  - 10-Q
  - filing
  - risk factors
  - stock
  - quote
  - Yahoo Finance
  - Nasdaq
  - data.sec.gov
  - browser agent
  - Chrome extension
tags:
  - SEC EDGAR
  - finance
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Bagian kelima dari [issue #335](https://github.com/webbrain-one/webbrain/issues/335) ditujukan untuk keuangan.** Buka 10-K, 10-Q atau 8-K di SEC EDGAR dan panel samping menawarkan **Ringkas laporan ini**, **Data keuangan utama & faktor risiko**, dan — ketika URL laporan memuat CIK — **Bandingkan dengan laporan sebelumnya**, yang mengambil riwayat laporan perusahaan dari API gratis `data.sec.gov` milik EDGAR dan membaca dokumen periode sebelumnya yang cocok. Buka kutipan saham di Yahoo Finance, Nasdaq, MarketWatch, Google Finance atau halaman kutipan WSJ/Bloomberg/Reuters/FT dan Anda mendapat **Ringkas keuangan perusahaan ini** dan **Laporan terbaru & apa yang menggerakkannya**. Semuanya hanya-baca: WebBrain tidak pernah melakukan perdagangan, dan setiap ringkasan menyatakan dengan jelas bahwa itu bukan nasihat investasi.
---

## Pola yang sama, pada dokumen yang penting bagi uang

Laporan dan halaman kutipan padat, terstruktur, dan sudah terbuka di tab — persis bentuk yang dituju oleh tindakan yang disarankan. Deteksi berbentuk URL: halaman dokumen dan jelajah EDGAR, serta host pasar/kutipan. Tindakan-tindakan itu menyebut alat baca yang tepat dan, ketika API JSON gratis dapat diandalkan, endpoint yang tepat.

## Laporan EDGAR

- **Ringkas laporan ini** membaca dokumen (laporan HTML melalui `read_page`, laporan PDF melalui pengalihan `read_pdf`) dan mengembalikan pihak pelapor, jenis formulir dan periodenya, perkembangan bisnis dan keuangan yang material, angka-angka kunci, serta faktor risiko dan proses hukum — dengan referensi bagian.
- **Data keuangan utama & faktor risiko** mencantumkan pendapatan, laba bersih, kas dan utang, hasil segmen dan panduan sebagaimana dinyatakan, lalu merangkum risiko utama dalam bahasa sederhana, dengan periode dan satuan pada setiap angka.
- **Bandingkan dengan laporan sebelumnya** (hanya ketika URL laporan memunculkan CIK) memanggil `data.sec.gov/submissions/CIK##########.json` untuk menemukan jenis formulir yang sama pada periode sebelumnya dan melaporkan perubahan tahun ke tahun serta risiko baru atau yang hilang.

## Halaman kutipan dan pasar

- **Ringkas keuangan perusahaan ini** membaca halaman kutipan dan memetakan ticker ke CIK melalui `company_tickers.json` milik EDGAR, lalu mengambil laporan terbaru, dan melaporkan bisnis, tren pendapatan dan laba, angka valuasi pada halaman itu, serta laporan material terbaru.
- **Laporan terbaru & apa yang menggerakkannya** membaca pergerakan harga dan berita pada halaman lalu mencari berita dan laporan SEC terbaru, kemudian memaparkan katalis bertanggal dan menyebutkan apa yang tidak dapat dikonfirmasinya.

*Artikel* berita umum di host berita keuangan sengaja tidak diperlakukan sebagai halaman kutipan — hanya rute data pasar dan kutipan yang mendapat tindakan itu.

## Hanya-baca, dan jujur

Tidak ada yang melakukan perdagangan, menempatkan order, atau mengubah halaman. API data EDGAR menghendaki User-Agent dengan kontak, yang ditetapkan oleh prompt. Dan setiap ringkasan diberi label **bukan nasihat investasi**, dengan angka-angka yang dikaitkan ke bagian asalnya, sehingga Anda dapat memverifikasi sebelum bertindak.

## Ketersediaan

Chrome dan Firefox, di WebBrain 50.9.0 ke atas. Ini adalah bagian keuangan dari [issue #335](https://github.com/webbrain-one/webbrain/issues/335); bagian ilmiah, programmer, pelajar, dan hukum telah rilis sebelumnya, dan bagian medis serta paten direncanakan berikutnya dengan pola yang sama.
