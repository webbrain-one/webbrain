---
title: >
  WebBrain kini menjadi co-pilot Stripe: churn, kupon, harga dan penagihan tertunggak
slug: stripe-suggested-actions
sortOrder: -510
date: 2026-12-14
readTime: 5 min read
description: >
  Buka papan pemuka Stripe dan panel sisi WebBrain kini mencadangkan tindakan pengebilan yang konkrit dan berimpak tinggi untuk paparan yang anda sedang lihat: optimumkan tetapan untuk mengurangkan churn, cari e-mel pelanggan yang berhenti berlangganan, tambah produk atau kupon, kemas kini harga yang tidak boleh diubah, draf e-mel penagihan dengan nada santai atau tegas, dan susul invois yang lewat — baca sahaja untuk pendraftan, perlu kelulusan untuk perubahan.
excerpt: >
  Tindakan dicadangkan WebBrain kini merangkumi Stripe. Berbanding draf e-mel generik, ia bertindak sebagai co-pilot untuk pengebilan: pengoptimuman churn, senarai win-back, penciptaan produk dan kupon, kemas kini harga tidak boleh diubah, e-mel penagihan dengan pilihan nada, dan susulan invois — baca sahaja bila mampu, dan sentiasa bertanya sebelum menyentuh wang.
titleTag: >
  WebBrain kini menjadi co-pilot Stripe: churn, kupon, harga dan penagihan tertunggak - Blog WebBrain
ogTitle: >
  WebBrain kini menjadi co-pilot Stripe
ogDescription: >
  Tindakan pengebilan sekali-klik yang sedar konteks di dashboard.stripe.com — pengoptimuman churn, senarai win-back, kupon, kemas kini harga, e-mel penagihan dan susulan invois. Baca sahaja atau perlu kelulusan. Chrome dan Firefox.
twitterTitle: >
  WebBrain kini menjadi co-pilot Stripe
twitterDescription: >
  Tindakan papan pemuka Stripe: kurangkan churn, cari pelanggan yang berhenti berlangganan, tambah produk dan kupon, kemas kini harga, draf e-mel penagihan, kejar invois. Perlu kelulusan. Chrome dan Firefox.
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
  **Irisan [isu #335](https://github.com/webbrain-one/webbrain/issues/335) baharu membawa WebBrain ke Stripe — dan ini bukan tentang draf e-mel generik.** Di `dashboard.stripe.com`, panel sisi kini mencadangkan langkah konkrit berimpak tinggi untuk paparan tepat yang anda sedang lihat: **Optimumkan pengebilan untuk mengurangkan churn** (Smart Retries, e-mel pembaharuan dan kad gagal, selang penagihan, pencegahan pembatalan Customer Portal), **Cari e-mel pelanggan yang berhenti berlangganan** untuk senarai win-back, dan **Tambah produk baharu**. Pada produk: **Tambah kupon**, **Kemas kini harga produk ini** (harga Stripe tidak boleh diubah, jadi WebBrain mengarkibkan yang lama dan menetapkan yang baharu sebagai lalai), dan **Cipta pautan pembayaran**. Pada pelanggan atau langganan: **Draf e-mel penagihan / win-back** dalam nada santai-mesra atau tegas-rasmi, **Tawarkan diskaun untuk mencegah churn**, dan **Sambung percubaan atau jeda langganan**. Pada invois: **Susul invois lewat** dan **Batalkan atau tulis buang invois**. Semua yang membaca atau mendraf ialah run Ask baca sahaja; semua yang mengubah wang berjalan dalam mod Act dan menunjukkan perubahan tepat, menunggu kelulusan anda sebelum ia mencipta, menyimpan, mengecas atau mengkreditkan apa-apa.
---

## Daripada draf kepada co-pilot

Maklum balas berulang pada isu #335 ialah papan pemuka pembayaran layak mendapat lebih daripada "draf e-mel generik." Stripe ialah tempat perniagaan benar-benar melawan churn dan mengumpul wang, jadi WebBrain kini berkelakuan seperti co-pilot operasi: ia membaca paparan semasa dan mencadangkan tindakan spesifik bernilai tinggi yang paparan itu perlukan.

Pengesanan berbentuk laluan pada `dashboard.stripe.com` — laman utama papan pemuka dan tetapan pengebilan, `/products/*`, `/customers/*`, `/subscriptions/*` dan `/invoices/*` masing-masing memaparkan kadnya sendiri. Laman pemasaran dan hos yang serupa tidak mendapat apa-apa.

## Apa yang dicadangkan, ikut skrin

- **Laman utama papan pemuka & tetapan pengebilan** — *Optimumkan pengebilan untuk mengurangkan churn* membimbing anda melalui Smart Retries, e-mel pelanggan untuk pembaharuan akan datang dan kad gagal, selang penagihan/ulangan yang munasabah, dan pilihan pencegahan pembatalan serta jeda Customer Portal. *Cari e-mel pelanggan yang berhenti berlangganan* mengimbas langganan yang baru dibatalkan dan menghasilkan jadual win-back (e-mel, pelan, jumlah, tarikh berhenti, pendapatan berisiko). *Tambah produk baharu* mencipta produk, harganya dan pautan pembayaran.
- **Satu produk** — *Tambah kupon / kod promo* (peratusan atau tetap, sekali / berulang / selamanya), *Kemas kini harga produk ini* — yang mengendalikan harga Stripe yang tidak boleh diubah dengan mengarkibkan harga lama, mencipta yang baharu dan menetapkannya sebagai lalai — dan *Cipta pautan pembayaran*.
- **Satu pelanggan atau langganan** — *Draf e-mel penagihan / win-back* dalam dua nada yang anda pilih: **santai dan mesra** untuk pengguna/SaaS, **tegas dan rasmi** untuk perusahaan; *Tawarkan diskaun untuk mencegah churn*; dan *Sambung percubaan atau jeda langganan*.
- **Satu invois** — *Susul invois lewat* dengan jumlah, tarikh luput dan pautan bayar hosting, dan *Batalkan atau tulis buang invois*.

## Baca sahaja bila mampu, perlu kelulusan bila tidak

Tindakan pengimbasan dan pendraftan (cari e-mel pelanggan yang berhenti, draf e-mel penagihan atau invois) ialah run Ask baca sahaja: WebBrain membaca papan pemuka dengan `read_page` dan tidak pernah menghantar, membayar balik atau mengklik. Perubahan berpanduan (optimumkan tetapan, tambah produk atau kupon, kemas kini harga, guna diskaun, sambung atau jeda, batalkan invois) berjalan dalam mod Act — dan setiap satunya memberitahu nilai semasa, perubahan tepat dan klik yang akan dibuat, kemudian **menunggu kelulusan anda** sebelum apa-apa dicipta, disimpan, dicas atau dikreditkan. Wang tetap keputusan anda.

## Ketersediaan

Chrome dan Firefox, dalam WebBrain 50 dan ke atas. Ini ialah irisan Stripe daripada [isu #335](https://github.com/webbrain-one/webbrain/issues/335); irisan sains, pengatur cara, pelajar, undang-undang, perubatan, kewangan, paten, pekerjaan, hartanah, berita, perjalanan dan sokongan telah dikeluarkan sebelumnya.
