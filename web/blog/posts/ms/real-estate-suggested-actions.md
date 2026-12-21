---
title: >
  WebBrain membimbing anda menelusuri satu senarai: tindakan disyorkan untuk portal hartanah
slug: real-estate-suggested-actions
sortOrder: -308
date: 2026-12-14
readTime: 4 min read
description: >
  Buka senarai hartanah di Zillow, Redfin, Realtor, Rightmove, Idealista, Hepsiemlak atau Sahibinden dan panel sisi WebBrain kini menawarkan tindakan hartanah satu klik: ringkaskan senarai, anggaran nilai dan tanda amaran, bandingkan dengan senarai berdekatan, atau susun carian yang mempunyai banyak senarai.
excerpt: >
  Pil tindakan disyorkan WebBrain kini merangkumi sektor hartanah. Pada satu senarai anda dapat Ringkaskan senarai ini, Anggaran nilai & tanda amaran, dan Bandingkan dengan senarai berdekatan; pada halaman carian portal anda dapat Susun senarai ini untuk saya — semuanya baca sahaja, dan ia tidak pernah menghubungi agen bagi pihak anda.
titleTag: >
  WebBrain membimbing anda menelusuri satu senarai: tindakan disyorkan untuk portal hartanah - Blog WebBrain
ogTitle: >
  WebBrain membaca senarai hartanah: ringkasan, nilai, tanda amaran, perbandingan
ogDescription: >
  Ringkasan senarai satu klik, bacaan nilai dan tanda amaran, perbandingan berdekatan, dan susunan senarai merentasi Zillow, Redfin, Rightmove, Idealista, Hepsiemlak dan lain-lain — baca sahaja, dalam Chrome dan Firefox.
twitterTitle: >
  WebBrain kini membaca senarai hartanah
twitterDescription: >
  Senarai di Zillow, Redfin, Rightmove, Idealista, Hepsiemlak dan Sahibinden kini mendapat tindakan satu klik untuk merumuskan, nilai/tanda amaran, perbandingan dan penyusunan. Baca sahaja. Chrome dan Firefox.
keywords:
  - WebBrain
  - real estate
  - Zillow
  - Redfin
  - Realtor
  - Rightmove
  - Zoopla
  - Idealista
  - Hepsiemlak
  - Sahibinden
  - listing
  - browser agent
  - Chrome extension
tags:
  - real estate
  - Zillow
  - Rightmove
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Iris kesembilan bagi [issue #335](https://github.com/webbrain-one/webbrain/issues/335) ialah untuk mencari rumah.** Buka senarai di Zillow, Redfin, Realtor, Trulia, Rightmove, Zoopla, Idealista, SeLoger, Hepsiemlak, Sahibinden atau Emlakjet dan panel sisi menawarkan **Ringkaskan senarai ini** (harga, bilik tidur dan bilik air, keluasan, ciri, sejarah harga dan yuran, dipetik daripada halaman), **Anggaran nilai & tanda amaran** (sejarah harga, harga per keluasan, amaran keadaan dan kos, serta apa yang perlu disahkan), dan **Bandingkan dengan senarai berdekatan** (carian perbandingan yang dipaparkan pada portal yang sama). Pada halaman carian atau kategori portal anda dapat **Susun senarai ini untuk saya**. Semuanya baca sahaja: WebBrain tidak pernah menghubungi agen, menempah lawatan, atau mengubah apa-apa, dan bacaan nilai dilabel bukan penilaian.
---

## Corak yang sama, pada pembelian terbesar

Portal bersifat padat, khusus wilayah, dan kebanyakan disekat bot daripada fetch biasa — jadi tindakan ini membaca tab terbuka dengan `read_page` dan menggunakan `research_url` untuk perbandingan, bukan API JSON. Pengesanan berbentuk URL merentasi portal AS, UK, EU dan Turki, dan ia memisahkan satu senarai daripada halaman carian supaya anda mendapat saranan yang betul.

## Satu senarai

- **Ringkaskan senarai ini** melaporkan harga pertanyaan dan mata wang, jenis hartanah, bilik tidur dan bilik air, keluasan lantai dan lot, lokasi, tahun dibina, ciri utama, usia senarai dan perubahan harga, serta yuran HOA, cukai atau kos lain yang dipaparkan — dengan memetik angka tersebut.
- **Anggaran nilai & tanda amaran** membandingkan harga pertanyaan dengan sejarah harga dan harga per keluasan yang ada, menandakan lama di pasaran, pengurangan berulang, amaran penghunian atau keadaan dan penilaian khas, serta menyenaraikan apa yang perlu disahkan secara peribadi atau dengan rekod. Ia bacaan kasar, bukan penilaian.
- **Bandingkan dengan senarai berdekatan** mengambil alamat, harga, saiz dan jenis dan mencari portal untuk perbandingan terdekat, kemudian menyatakan sama ada harga pertanyaan kelihatan tinggi, selaras, atau rendah — bukan penilaian rasmi.

## Carian yang mempunyai banyak senarai

Pada halaman carian atau kategori portal, **Susun senarai ini untuk saya** mengasingkan senarai yang kelihatan mengikut padanan dengan kriteria simpanan anda (harga, saiz, bilik tidur/bilik air, kawasan, masa perjalanan), menandakan entri lapuk atau pendua, dan mengesyorkan apa yang perlu dilihat dahulu.

## Baca sahaja, dan jelas tentang had

Tiada apa-apa yang menghubungi agen, menghantar pertanyaan, atau menempah lawatan. Bacaan harga dan nilai dilabel sebagai bacaan kasar, bukan nasihat kewangan, dan akar portal atau hos yang serupa tidak mendapat tindakan hartanah.

## Ketersediaan

Chrome dan Firefox, dalam WebBrain 50.10.1 dan ke atas. Ini iris hartanah bagi [issue #335](https://github.com/webbrain-one/webbrain/issues/335); iris sains, pengatur cara, pelajar, undang-undang, perubatan, kewangan, paten dan pekerjaan dikeluarkan sebelum ini, dan berita, perjalanan dan sokongan dirancang seterusnya dengan corak yang sama.
