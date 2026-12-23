---
title: >
  WebBrain membaca paten: tindakan yang disarankan untuk Google Patents, Espacenet, dan USPTO
slug: patent-suggested-actions
sortOrder: -306
date: 2026-12-14
readTime: 4 min read
description: >
  Buka paten di Google Patents, Espacenet, FreePatentsOnline atau USPTO dan panel samping WebBrain kini menawarkan tindakan paten sekali klik: ringkas paten, temukan prior art dan paten serupa, serta ekstrak klaim dan status hukumnya.
excerpt: >
  Pil tindakan yang disarankan WebBrain kini mencakup vertikal paten. Satu klik meringkas paten beserta identifier, pihak, tanggal, dan klaim independennya, mencari prior art di Espacenet dan Google Patents, atau menampilkan daftar klaim dan status hukum yang ditunjukkan halaman — semuanya hanya-baca, dengan disclaimer bahwa ini bukan pendapat hukum.
titleTag: >
  WebBrain membaca paten: tindakan yang disarankan untuk Google Patents, Espacenet, dan USPTO - Blog WebBrain
ogTitle: >
  WebBrain membaca paten: ringkasan, prior art, klaim, dan status
ogDescription: >
  Ringkasan paten sekali klik, pencarian prior art di Espacenet dan Google Patents, serta ekstraksi klaim/status hukum — hanya-baca, di Chrome dan Firefox.
twitterTitle: >
  WebBrain kini membaca paten
twitterDescription: >
  Halaman Google Patents, Espacenet, dan USPTO kini memiliki tindakan sekali klik untuk ringkasan, prior art, dan klaim/status. Hanya-baca. Chrome dan Firefox.
keywords:
  - WebBrain
  - patent
  - Google Patents
  - Espacenet
  - USPTO
  - prior art
  - claims
  - FreePatentsOnline
  - browser agent
  - Chrome extension
tags:
  - Google Patents
  - Espacenet
  - USPTO
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Irisan ketujuh dari [issue #335](https://github.com/webbrain-one/webbrain/issues/335) adalah untuk paten.** Buka paten di Google Patents, Espacenet, FreePatentsOnline atau USPTO dan panel samping menawarkan **Ringkas paten ini** (identifier, penerima hak dan penemu, tanggal, bidang teknis, masalah yang dipecahkan, dan pembacaan berbahasa sederhana atas klaim independen), **Temukan prior art & paten serupa** (pencarian Espacenet dan Google Patents yang dirender), dan **Ekstrak klaim & status hukum** (klaim independen persis seperti teks ditambah status yang dilaporkan halaman). Semuanya hanya-baca: WebBrain tidak pernah mengajukan atau mengubah apa pun, dan setiap ringkasan menyatakan dengan jelas bahwa ini bukan pendapat hukum mengenai cakupan atau keabsahan.
---

## Pola yang sama, pada dokumen yang paling padat

Paten adalah halaman "baca dinding teks ini untuk saya" yang paling ekstrem: halaman depan berisi identifier dan tanggal, lalu bagian klaim yang ditulis dalam bahasa hukum, lalu spesifikasi. Deteksinya berbentuk URL — basis data paten dan USPTO — dan tindakan membaca halaman yang terbuka lalu, untuk prior art, menggunakan pencarian paten yang dirender browser alih-alih API JSON yang rapuh.

## Yang Anda dapatkan

- **Ringkas paten ini** menampilkan judul, nomor publikasi dan permohonan, penerima hak dan penemu, tanggal pengajuan dan prioritas, bidang teknis, masalahnya, dan ringkasan berbahasa sederhana dari klaim independen, dengan mengutip nomor klaim yang menjadi dasarnya. PDF paten melewati jalur `read_pdf` yang sama seperti PDF makalah dan label.
- **Temukan prior art & paten serupa** mengambil judul, klasifikasi, dan klaim, lalu mencari di Espacenet dan Google Patents dan mengelompokkan dokumen yang lebih awal atau terkait dengan nomor publikasi dan tautan — diberi label sebagai pencarian awal, bukan pendapat prior art formal.
- **Ekstrak klaim & status hukum** menampilkan ulang klaim independen secara lengkap, meringkas klaim dependen, dan melaporkan status yang ditunjukkan halaman (aktif, kedaluwarsa, ditinggalkan, menunggu) beserta peristiwa keluarga dan pemeliharaan, dengan catatan bahwa status itu tidak diverifikasi secara independen.

## Hanya-baca, dan jujur tentang batasan

Cakupan dan keabsahan paten adalah pertanyaan hukum, jadi setiap tindakan menyatakan bukan pendapat hukum dan menyebutkan status yang tercermin dari halaman, bukan menegaskan bahwa register sudah mutakhir. Tidak ada yang mengajukan, membayar biaya, atau mengubah catatan. Akar pencarian (`patents.google.com/`) dan host yang mirip tidak mendapat tindakan paten.

## Ketersediaan

Chrome dan Firefox, di WebBrain 50.10.1 ke atas. Ini adalah irisan paten dari [issue #335](https://github.com/webbrain-one/webbrain/issues/335); irisan ilmiah, programmer, pelajar, hukum, medis, dan keuangan dirilis sebelumnya, dan irisan lowongan kerja, real estat, berita, perjalanan, dan dukungan direncanakan berikutnya dengan pola yang sama.
