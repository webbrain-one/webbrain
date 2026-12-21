---
title: >
  WebBrain membaca dokumen Anda: saran tindakan untuk SEC EDGAR dan halaman pasar
slug: finance-suggested-actions
sortOrder: -304
date: 2026-12-14
readTime: 4 min read
description: >
  Buka 10-K di SEC EDGAR atau halaman kutipan saham dan panel samping WebBrain kini menawarkan tindakan keuangan sekali klik: ringkas dokumen tersebut, ambil data keuangan utama dan faktor risiko, bandingkan dengan dokumen periode sebelumnya melalui API data EDGAR, serta ringkas keuangan perusahaan dan apa yang menggerakkan sahamnya.
excerpt: >
  Pil saran tindakan WebBrain kini mencakup vertikal keuangan. Pada dokumen EDGAR Anda mendapatkan Summarize this filing, Key financials & risk factors, dan Compare with prior filing; pada halaman kutipan Anda mendapatkan ringkasan keuangan perusahaan dan uraian "what is moving it" — semuanya hanya-baca, dengan pernyataan bahwa ini bukan saran investasi.
titleTag: >
  WebBrain membaca dokumen Anda: saran tindakan untuk SEC EDGAR dan halaman pasar - Blog WebBrain
ogTitle: >
  WebBrain membaca dokumen Anda: saran tindakan EDGAR dan pasar
ogDescription: >
  Ringkasan dokumen sekali klik, data keuangan utama dan faktor risiko, perbandingan dengan periode sebelumnya melalui data.sec.gov, serta ringkasan perusahaan/kutipan — hanya-baca, di Chrome dan Firefox.
twitterTitle: >
  WebBrain kini membaca dokumen SEC Anda
twitterDescription: >
  Buka 10-K atau halaman kutipan dan dapatkan ringkasan dokumen sekali klik, data keuangan dan faktor risiko, perbandingan dengan tahun sebelumnya, dan "what's moving it." Hanya-baca. Chrome dan Firefox.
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
  **Bagian kelima dari [issue #335](https://github.com/webbrain-one/webbrain/issues/335) adalah untuk keuangan.** Buka 10-K, 10-Q atau 8-K di SEC EDGAR dan panel samping menawarkan **Summarize this filing**, **Key financials & risk factors**, dan — ketika URL dokumen memuat CIK — **Compare with prior filing**, yang mengambil riwayat dokumen perusahaan dari API gratis `data.sec.gov` milik EDGAR dan membaca dokumen periode sebelumnya yang cocok. Buka kutipan saham di Yahoo Finance, Nasdaq, MarketWatch, Google Finance atau halaman kutipan WSJ/Bloomberg/Reuters/FT dan Anda mendapatkan **Summarize this company's financials** dan **Recent filings & what is moving it**. Semuanya hanya-baca: WebBrain tidak pernah melakukan perdagangan, dan setiap ringkasan menyatakan dengan jelas bahwa itu bukan saran investasi.
---

## Pola yang sama, pada dokumen yang penting bagi uang

Dokumen pengajuan dan halaman kutipan padat, terstruktur, dan sudah terbuka di tab — persis bentuk yang cocok untuk saran tindakan. Deteksi berbasis URL: halaman dokumen dan halaman jelajah EDGAR, serta host pasar/kutipan. Tindakan-tindakan itu menyebut alat baca yang tepat dan, ketika API JSON gratis dapat diandalkan, endpoint yang tepat.

## Dokumen EDGAR

- **Summarize this filing** membaca dokumen (file HTML melalui `read_page`, PDF dokumen melalui redirect `read_pdf`) dan mengembalikan pihak pengaju, jenis formulir dan periodenya, perkembangan bisnis dan keuangan yang material, angka-angka kunci, serta faktor risiko dan proses hukum — dengan referensi bagian.
- **Key financials & risk factors** mencantumkan pendapatan, laba bersih, kas dan utang, hasil segmen dan panduan sebagaimana dinyatakan, lalu merangkum risiko utama dengan bahasa sederhana, dengan periode dan satuan pada setiap angka.
- **Compare with prior filing** (hanya ketika URL dokumen memunculkan CIK) memanggil `data.sec.gov/submissions/CIK##########.json` untuk menemukan jenis formulir yang sama pada periode sebelumnya dan melaporkan perubahan tahun ke tahun serta risiko baru atau yang hilang.

## Halaman kutipan dan pasar

- **Summarize this company's financials** membaca halaman kutipan dan memetakan ticker ke CIK melalui `company_tickers.json` milik EDGAR, lalu mengambil dokumen-dokumen terbaru, dan melaporkan bisnis, tren pendapatan dan laba, angka valuasi pada halaman tersebut, serta dokumen material terkini.
- **Recent filings & what is moving it** membaca pergerakan harga dan berita pada halaman lalu mencari berita dan dokumen SEC terbaru, kemudian menyajikan katalis bertanggal dan menyebutkan apa yang tidak dapat dikonfirmasinya.

*Artikel* berita umum di host berita keuangan sengaja tidak diperlakukan sebagai halaman kutipan — hanya rute data pasar dan kutipan yang mendapatkan tindakan itu.

## Hanya-baca, dan jujur

Tidak ada yang melakukan perdagangan, memasang order, atau mengubah halaman. API data EDGAR menginginkan User-Agent dengan kontak, yang diatur oleh prompt tersebut. Dan setiap ringkasan diberi label **not investment advice**, dengan angka-angka yang dikaitkan ke bagian asalnya, sehingga Anda dapat memverifikasi sebelum bertindak.

## Ketersediaan

Chrome dan Firefox, di WebBrain 50.9.0 ke atas. Ini adalah bagian keuangan dari [issue #335](https://github.com/webbrain-one/webbrain/issues/335); bagian ilmiah, programmer, mahasiswa, dan hukum telah rilis sebelumnya, dan bagian medis serta paten direncanakan berikutnya dengan pola yang sama.
