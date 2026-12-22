---
title: >
  WebBrain merancang perjalanan: tindakan yang dicadangkan untuk penerbangan, hotel, dan itinerari
slug: travel-suggested-actions
sortOrder: -310
date: 2026-12-14
readTime: 4 min read
description: >
  Buka penerbangan, hotel, atau sewaan di Booking.com, Expedia, Kayak, Skyscanner, Airbnb atau Google Travel dan panel sisi WebBrain kini menawarkan tindakan perjalanan satu klik: ringkaskan pilihan dan yuran yang berkaitan, terangkan peraturan tambang dan pembatalan, bandingkan dengan alternatif, atau ringkaskan pengesahan dan tarikh akhirnya.
excerpt: >
  Pil tindakan yang dicadangkan WebBrain kini merangkumi menegak perjalanan. Pada penerbangan atau hotel anda mendapat Ringkaskan pilihan ini, Terangkan peraturan tambang & pembatalan, dan Bandingkan dengan alternatif; pada pengesahan anda mendapat ringkasan itinerari penuh dan tarikh akhir penting — semuanya baca sahaja, dan ia tidak pernah membuat tempahan atau pembayaran.
titleTag: >
  WebBrain merancang perjalanan: tindakan yang dicadangkan untuk penerbangan, hotel, dan itinerari - Blog WebBrain
ogTitle: >
  WebBrain membaca perjalanan anda: pilihan, peraturan tambang, pilihan sebanding, itinerari
ogDescription: >
  Ringkasan pilihan perjalanan satu klik, penerangan tambang dan pembatalan, carian pilihan sebanding, serta ringkasan itinerari/tarikh akhir merentas Booking, Expedia, Kayak, Airbnb dan banyak lagi — baca sahaja, dalam Chrome dan Firefox.
twitterTitle: >
  WebBrain kini merancang perjalanan
twitterDescription: >
  Booking, Expedia, Kayak, Skyscanner, Airbnb dan Google Travel kini mendapat tindakan satu klik untuk merangkum, peraturan tambang, membandingkan dan itinerari. Baca sahaja. Chrome dan Firefox.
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
  **Bahagian kesebelas [issue #335](https://github.com/webbrain-one/webbrain/issues/335) adalah untuk perjalanan.** Buka penerbangan, hotel atau sewaan di Booking.com, Expedia, Kayak, Skyscanner, Airbnb, Hotels.com, TripAdvisor, Priceline, Agoda atau Google Travel dan panel sisi menawarkan **Ringkaskan pilihan ini** (harga dan apa yang diliputi, tarikh, laluan atau lokasi, jenis bilik atau tempat duduk, dan yuran yang ditambah semasa pembayaran), **Terangkan peraturan tambang & pembatalan** (tarikh akhir dan yuran untuk perubahan dan pembatalan, kelayakan bayaran balik, bagasi, deposit), dan **Bandingkan dengan alternatif** (carian pilihan sebanding yang dipaparkan untuk tarikh yang sama). Pada halaman pengesahan atau itinerari anda mendapat **Ringkaskan itinerari ini** dan **Butiran & tarikh akhir penting**. Semuanya baca sahaja: WebBrain tidak pernah membuat tempahan, membayar, atau menyentuh butiran pembayaran anda, dan ia menandakan bahawa harga yang dipaparkan boleh berubah.
---

## Corak yang sama, di labirin pembayaran

Laman perjalanan ialah tempat harga pelekat dan harga sebenar berbeza, dan tempat cetak halus pembatalan menentukan perjalanan. Laman-laman ini juga sangat dikawal bot terhadap fetch biasa, jadi setiap tindakan membaca tab terbuka dengan `read_page` dan menggunakan `research_url` untuk pilihan sebanding — tiada API JSON. Pengesanan memisahkan satu pilihan, senarai carian, dan halaman pengesahan.

## Satu pilihan

- **Ringkaskan pilihan ini** melaporkan harga dan mata wang serta apa yang diliputi, tarikh atau masa, laluan atau lokasi, persinggahan atau butiran daftar masuk, jenis bilik atau tempat duduk, sebarang skor ulasan, dan ekstra termasuk versus berbayar — bagasi, cukai, yuran resort — dengan memetik halaman dan mencatat bahawa harga mungkin berubah.
- **Terangkan peraturan tambang & pembatalan** mengeluarkan tarikh akhir dan yuran untuk perubahan dan pembatalan, kelayakan bayaran balik, peraturan no-show, syarat bagasi dan deposit, serta masa daftar masuk, dengan memetik perkataan polisi yang tepat dan menandakan apa-apa yang tidak ketara.
- **Bandingkan dengan alternatif** mencari laman yang sama untuk pilihan sebanding pada tarikh anda dan menimbang jumlah harga, masa, lokasi dan fleksibiliti, serta mengesyorkan nilai terbaik dengan pertukarannya.

## Satu pengesahan

Pada pengesahan tempahan atau itinerari, **Ringkaskan itinerari ini** menyenaraikan setiap segmen atau penginapan dengan tarikh, masa, nombor pengesahan dan jumlah, dan **Butiran & tarikh akhir penting** memaparkan masa daftar masuk dan naik, tarikh akhir pembatalan dan perubahan, tarikh akhir pembayaran, serta sebarang dokumen atau tindakan yang diperlukan.

## Baca sahaja, dan ia tidak membuat tempahan

Tiada apa di sini membuat tempahan, membayar, atau memasukkan kad — saat ejen mengklik "reserve" ialah saat yang anda tidak niatkan. Harga dilabel seperti dipaparkan dan tertakluk kepada perubahan, dan root portal serta hos yang serupa tidak mendapat tindakan perjalanan.

## Ketersediaan

Chrome dan Firefox, dalam WebBrain 50.10.1 dan selepasnya. Ini ialah bahagian perjalanan bagi [issue #335](https://github.com/webbrain-one/webbrain/issues/335); bahagian sains, pengatur cara, pelajar, undang-undang, perubatan, kewangan, paten, pekerjaan, hartanah dan berita dikeluarkan sebelumnya, dan sokongan seterusnya dirancang dengan corak yang sama.
