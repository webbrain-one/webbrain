---
title: >
  WebBrain merencanakan perjalanan: tindakan yang disarankan untuk penerbangan, hotel, dan rencana perjalanan
slug: travel-suggested-actions
sortOrder: -310
date: 2026-12-14
readTime: 4 min read
description: >
  Buka penerbangan, hotel, atau sewaan di Booking.com, Expedia, Kayak, Skyscanner, Airbnb, atau Google Travel dan panel samping WebBrain kini menawarkan tindakan perjalanan sekali klik: ringkas opsi beserta biayanya, jelaskan aturan tarif dan pembatalan, bandingkan dengan alternatif, atau ringkas konfirmasi beserta tenggatnya.
excerpt: >
  Pil tindakan yang disarankan dari WebBrain kini mencakup lini perjalanan. Pada halaman penerbangan atau hotel Anda mendapatkan Ringkas opsi ini, Jelaskan aturan tarif & pembatalan, dan Bandingkan dengan alternatif; pada halaman konfirmasi Anda mendapatkan ringkasan rencana perjalanan lengkap dan tenggat-tenggat penting — semuanya hanya-baca, dan WebBrain tidak pernah memesan atau membayar.
titleTag: >
  WebBrain merencanakan perjalanan: tindakan yang disarankan untuk penerbangan, hotel, dan rencana perjalanan - Blog WebBrain
ogTitle: >
  WebBrain membaca perjalanan Anda: opsi, aturan tarif, pembanding, rencana perjalanan
ogDescription: >
  Ringkasan opsi perjalanan sekali klik, penjelasan tarif dan pembatalan, pencarian pembanding, serta ringkasan rencana perjalanan/tenggat di Booking, Expedia, Kayak, Airbnb, dan lainnya — hanya-baca, di Chrome dan Firefox.
twitterTitle: >
  WebBrain kini merencanakan perjalanan
twitterDescription: >
  Booking, Expedia, Kayak, Skyscanner, Airbnb, dan Google Travel kini mendapatkan tindakan sekali klik untuk merangkum, aturan tarif, membandingkan, dan rencana perjalanan. Hanya-baca. Chrome dan Firefox.
keywords:
  - WebBrain
  - travel
  - Booking.com
  - Expedia
  - Kayak
  - Skyscanner
  - Airbnb
  - flight
  - hotel
  - cancellation
  - itinerary
  - browser agent
  - Chrome extension
tags:
  - travel
  - Booking.com
  - Airbnb
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Irisan kesebelas dari [issue #335](https://github.com/webbrain-one/webbrain/issues/335) adalah untuk perjalanan.** Buka penerbangan, hotel, atau sewaan di Booking.com, Expedia, Kayak, Skyscanner, Airbnb, Hotels.com, TripAdvisor, Priceline, Agoda, atau Google Travel dan panel samping menawarkan **Ringkas opsi ini** (harga dan apa yang dicakup, tanggal, rute atau lokasi, tipe kamar atau kursi, serta biaya yang ditambahkan saat checkout), **Jelaskan aturan tarif & pembatalan** (tenggat dan biaya perubahan serta pembatalan, pengembalian dana, bagasi, deposit), dan **Bandingkan dengan alternatif** (pencarian pembanding yang ditampilkan untuk tanggal yang sama). Pada halaman konfirmasi atau rencana perjalanan Anda mendapatkan **Ringkas rencana perjalanan ini** dan **Detail & tenggat penting**. Semuanya hanya-baca: WebBrain tidak pernah memesan, membayar, atau menyentuh detail pembayaran Anda, dan menandai bahwa harga yang ditampilkan dapat berubah.
---

## Pola yang sama, di labirin checkout

Situs perjalanan adalah tempat di mana harga tempel dan harga sesungguhnya berbeda, dan di mana cetak halus pembatalan menentukan perjalanan. Situs-situs itu juga sangat dibatasi bot terhadap fetch biasa, jadi setiap tindakan membaca tab yang terbuka dengan `read_page` dan menggunakan `research_url` untuk pembanding — tanpa API JSON. Deteksi memisahkan satu opsi, daftar pencarian, dan halaman konfirmasi.

## Sebuah opsi

- **Ringkas opsi ini** melaporkan harga dan mata uang serta apa yang dicakupnya, tanggal atau waktu, rute atau lokasi, transit atau detail check-in, tipe kamar atau kursi, skor ulasan apa pun, dan ekstra yang termasuk versus berbayar — bagasi, pajak, biaya resor — dengan mengutip halaman dan mencatat bahwa harga dapat berubah.
- **Jelaskan aturan tarif & pembatalan** mengambil tenggat dan biaya perubahan serta pembatalan, kelayakan pengembalian dana, aturan no-show, ketentuan bagasi dan deposit, serta waktu check-in, dengan mengutip wording kebijakan yang persis dan menandai apa pun yang tidak jelas.
- **Bandingkan dengan alternatif** mencari situs yang sama untuk opsi yang sebanding pada tanggal Anda dan menimbang total harga, waktu, lokasi, dan fleksibilitas, serta merekomendasikan nilai terbaik beserta komprominya.

## Sebuah konfirmasi

Pada konfirmasi pemesanan atau rencana perjalanan, **Ringkas rencana perjalanan ini** mencantumkan setiap segmen atau menginap beserta tanggal, waktu, nomor konfirmasi, dan total, dan **Detail & tenggat penting** memunculkan waktu check-in dan boarding, tenggat pembatalan dan perubahan, tanggal jatuh tempo pembayaran, serta dokumen atau tindakan yang diperlukan.

## Hanya-baca, dan tidak akan memesan

Tidak ada di sini yang memesan, membayar, atau memasukkan kartu — momen saat agen mengklik "reserve" adalah momen yang tidak Anda maksudkan. Harga diberi label sesuai tampilan dan dapat berubah, dan root portal serta host yang mirip tidak mendapatkan tindakan perjalanan.

## Ketersediaan

Chrome dan Firefox, di WebBrain 50.10.1 ke atas. Ini adalah irisan perjalanan dari [issue #335](https://github.com/webbrain-one/webbrain/issues/335); irisan ilmiah, programmer, pelajar, hukum, medis, keuangan, paten, pekerjaan, real estat, dan berita telah dirilis sebelumnya, dan dukungan berikutnya direncanakan dengan pola yang sama.
