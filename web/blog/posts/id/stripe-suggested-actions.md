---
title: >
  WebBrain kini menjadi co-pilot Stripe: churn, kupon, harga, dan penagihan tunggakan
slug: stripe-suggested-actions
sortOrder: -510
date: 2026-12-14
readTime: 5 min read
description: >
  Buka dasbor Stripe dan panel samping WebBrain kini menyarankan tindakan penagihan yang konkret dan berdampak tinggi untuk tampilan yang sedang Anda buka: optimalkan pengaturan untuk mengurangi churn, cari email pelanggan yang berhenti berlangganan, tambahkan produk atau kupon, perbarui harga yang tidak dapat diubah, draf email penagihan dengan nada santai atau tegas, dan tindak lanjuti invoice yang jatuh tempo — hanya-baca untuk draf, butuh persetujuan untuk perubahan.
excerpt: >
  Suggested actions WebBrain kini mencakup Stripe. Alih-alih draf email generik, WebBrain bertindak sebagai co-pilot untuk penagihan: optimasi churn, daftar win-back, pembuatan produk dan kupon, pembaruan harga yang tidak dapat diubah, email penagihan dengan pilihan nada, dan tindak lanjut invoice — hanya-baca sejauh memungkinkan, dan selalu meminta izin sebelum menyentuh uang.
titleTag: >
  WebBrain kini menjadi co-pilot Stripe: churn, kupon, harga, dan penagihan tunggakan - Blog WebBrain
ogTitle: >
  WebBrain kini menjadi co-pilot Stripe
ogDescription: >
  Tindakan penagihan sekali-klik yang sadar konteks di dashboard.stripe.com — optimasi churn, daftar win-back, kupon, pembaruan harga, email penagihan, dan tindak lanjut invoice. Hanya-baca atau butuh persetujuan. Chrome dan Firefox.
twitterTitle: >
  WebBrain kini menjadi co-pilot Stripe
twitterDescription: >
  Tindakan di dasbor Stripe: kurangi churn, temukan pelanggan yang berhenti berlangganan, tambahkan produk dan kupon, perbarui harga, draf email penagihan, kejar invoice. Butuh persetujuan. Chrome dan Firefox.
keywords:
  - WebBrain
  - Stripe
  - billing
  - churn
  - dunning
  - smart retries
  - coupon
  - payment link
  - subscriptions
  - invoices
  - browser agent
  - Chrome extension
tags:
  - Stripe
  - billing
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Slice [issue #335](https://github.com/webbrain-one/webbrain/issues/335) yang baru membawa WebBrain ke Stripe — dan ini bukan soal draf email generik.** Di `dashboard.stripe.com`, panel samping kini menyarankan langkah konkret berdampak tinggi untuk persis tampilan yang sedang Anda buka: **Optimalkan penagihan untuk mengurangi churn** (Smart Retries, email perpanjangan dan kartu gagal, interval penagihan, pencegahan pembatalan di Customer Portal), **Temukan email pelanggan yang berhenti berlangganan** untuk daftar win-back, dan **Tambahkan produk baru**. Pada produk: **Tambahkan kupon**, **Perbarui harga produk ini** (harga Stripe tidak dapat diubah, jadi WebBrain mengarsipkan yang lama dan menetapkan yang baru sebagai default), dan **Buat tautan pembayaran**. Pada pelanggan atau langganan: **Draf email penagihan / win-back** dengan nada santai-ramah atau tegas-formal, **Tawarkan diskon untuk mencegah churn**, dan **Perpanjang trial atau jeda langganan**. Pada invoice: **Tindak lanjuti invoice yang jatuh tempo** dan **Batalkan atau hapus tagihan invoice**. Semua yang membaca atau membuat draf adalah run Ask hanya-baca; semua yang mengubah uang berjalan dalam mode Act dan menampilkan perubahan persisnya, lalu menunggu persetujuan Anda sebelum membuat, menyimpan, menagih, atau mengkreditkan apa pun.
---

## Dari draf menjadi co-pilot

Umpan balik yang berulang pada issue #335 adalah bahwa dasbor pembayaran layak mendapat lebih dari "draf email generik." Stripe adalah tempat bisnis benar-benar melawan churn dan mengumpulkan uang, jadi WebBrain kini berperilaku seperti co-pilot operasional: ia membaca tampilan saat ini dan mengusulkan tindakan spesifik bernilai tinggi yang memang dibutuhkan tampilan itu.

Deteksinya berbentuk rute di `dashboard.stripe.com` — beranda dasbor dan pengaturan penagihan, `/products/*`, `/customers/*`, `/subscriptions/*` dan `/invoices/*` masing-masing memunculkan kartunya sendiri. Situs pemasaran dan host yang mirip tidak mendapat apa pun.

## Yang disarankan, per layar

- **Beranda dasbor & pengaturan penagihan** — *Optimalkan penagihan untuk mengurangi churn* memandu Anda melalui Smart Retries, email pelanggan untuk perpanjangan yang akan datang dan kartu yang gagal, interval penagihan/ulang yang wajar, serta opsi pencegahan pembatalan dan jeda di Customer Portal. *Temukan email pelanggan yang berhenti berlangganan* memindai langganan yang baru dibatalkan dan menghasilkan tabel win-back (email, paket, jumlah, tanggal churn, pendapatan yang berisiko). *Tambahkan produk baru* membuat produk, harganya, dan tautan pembayaran.
- **Sebuah produk** — *Tambahkan kupon / kode promo* (persentase atau nominal tetap, sekali / berulang / selamanya), *Perbarui harga produk ini* — yang menangani harga Stripe yang tidak dapat diubah dengan mengarsipkan harga lama, membuat yang baru dan menetapkannya sebagai default — dan *Buat tautan pembayaran*.
- **Seorang pelanggan atau langganan** — *Draf email penagihan / win-back* dalam dua nada yang Anda pilih: **santai dan ramah** untuk konsumen/SaaS, **tegas dan formal** untuk enterprise; *Tawarkan diskon untuk mencegah churn*; dan *Perpanjang trial atau jeda langganan*.
- **Sebuah invoice** — *Tindak lanjuti invoice yang jatuh tempo* dengan jumlah, tanggal jatuh tempo dan tautan bayar yang di-host, dan *Batalkan atau hapus tagihan invoice*.

## Hanya-baca bila bisa, butuh persetujuan bila tidak

Aksi pemindaian dan pendraftan (temukan email pelanggan yang berhenti, draf email penagihan atau invoice) adalah run Ask hanya-baca: WebBrain membaca dasbor dengan `read_page` dan tidak pernah mengirim, mengembalikan dana, atau mengklik. Perubahan terpandu (optimalkan pengaturan, tambahkan produk atau kupon, perbarui harga, terapkan diskon, perpanjang atau jeda, batalkan invoice) berjalan dalam mode Act — dan masing-masing memberi tahu nilai saat ini, perubahan persisnya dan klik yang akan dilakukan, lalu **menunggu persetujuan Anda** sebelum apa pun dibuat, disimpan, ditagih, atau dikreditkan. Uang tetap keputusan Anda.

## Ketersediaan

Chrome dan Firefox, di WebBrain 50 ke atas. Ini adalah slice Stripe dari [issue #335](https://github.com/webbrain-one/webbrain/issues/335); slice ilmiah, programmer, pelajar, hukum, medis, keuangan, paten, lowongan, real estat, berita, perjalanan, dan dukungan sudah dirilis sebelumnya.
