---
title: >
  WebBrain membaca paten: tindakan yang dicadangkan untuk Google Patents, Espacenet dan USPTO
slug: patent-suggested-actions
sortOrder: -306
date: 2026-12-14
readTime: 4 min read
description: >
  Buka paten pada Google Patents, Espacenet, FreePatentsOnline atau USPTO dan panel sisi WebBrain kini menawarkan tindakan paten satu klik: ringkaskan paten, cari prior art dan paten serupa, serta ekstrak tuntutan dan status undang-undang.
excerpt: >
  Pil tindakan dicadangkan WebBrain kini merangkumi menegak paten. Satu klik meringkaskan paten dengan pengecam, pihak, tarikh dan tuntutan bebasnya, mencari prior art di Espacenet dan Google Patents, atau menyenaraikan tuntutan dan status undang-undang yang dipaparkan halaman — semuanya baca sahaja, dengan penafian bahawa ia bukan pendapat undang-undang.
titleTag: >
  WebBrain membaca paten: tindakan yang dicadangkan untuk Google Patents, Espacenet dan USPTO - Blog WebBrain
ogTitle: >
  WebBrain membaca paten: ringkasan, prior art, tuntutan dan status
ogDescription: >
  Ringkasan paten satu klik, carian prior art merentas Espacenet dan Google Patents, serta pengekstrakan tuntutan/status undang-undang — baca sahaja, dalam Chrome dan Firefox.
twitterTitle: >
  WebBrain kini membaca paten
twitterDescription: >
  Halaman Google Patents, Espacenet dan USPTO kini mendapat tindakan satu klik untuk ringkasan, prior art dan tuntutan/status. Baca sahaja. Chrome dan Firefox.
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
  **Irisan ketujuh [issue #335](https://github.com/webbrain-one/webbrain/issues/335) adalah untuk paten.** Buka paten pada Google Patents, Espacenet, FreePatentsOnline atau USPTO dan panel sisi menawarkan **Ringkaskan paten ini** (pengecam, pemegang dan inventor, tarikh, bidang teknikal, masalah yang diselesaikan, dan bacaan bahasa mudah tuntutan bebas), **Cari prior art & paten serupa** (carian Espacenet dan Google Patents yang dipaparkan), dan **Ekstrak tuntutan & status undang-undang** (tuntutan bebas kata demi kata serta status yang dilaporkan halaman). Semuanya baca sahaja: WebBrain tidak pernah memfailkan atau mengubah apa-apa, dan setiap ringkasan menyatakan dengan jelas bahawa ia bukan pendapat undang-undang mengenai skop atau kesahihan.
---

## Corak yang sama, pada dokumen paling tumpat

Paten ialah halaman "baca dinding teks ini untuk saya" yang paling melampau: halaman depan berisi pengecam dan tarikh, kemudian bahagian tuntutan yang ditulis dalam bahasa undang-undang, kemudian spesifikasi. Pengesanan berbentuk URL — pangkalan data paten dan USPTO — dan tindakan membaca halaman yang dibuka dan, untuk prior art, menggunakan carian paten yang dipaparkan pelayar dan bukan API JSON yang rapuh.

## Apa yang anda peroleh

- **Ringkaskan paten ini** melaporkan tajuk, nombor penerbitan dan permohonan, pemegang dan inventor, tarikh fail dan keutamaan, bidang teknikal, masalah, dan ringkasan bahasa mudah tuntutan bebas, dengan memetik nombor tuntutan yang digunakannya. PDF paten melalui laluan `read_pdf` yang sama seperti PDF kertas kerja dan label.
- **Cari prior art & paten serupa** mengambil tajuk, klasifikasi dan tuntutan, kemudian mencari di Espacenet dan Google Patents dan mengumpulkan dokumen lebih awal atau berkaitan dengan nombor penerbitan dan pautan — dilabelkan sebagai carian permulaan, bukan pendapat prior art rasmi.
- **Ekstrak tuntutan & status undang-undang** menghasilkan semula tuntutan bebas secara penuh, meringkaskan tuntutan bersandar, dan melaporkan status yang dipaparkan halaman (aktif, luput, ditinggalkan, tertunggak) bersama peristiwa keluarga dan penyelenggaraan, dengan nota bahawa ia tidak disahkan secara bebas.

## Baca sahaja, dan jujur tentang had

Skop dan kesahihan paten ialah persoalan undang-undang, jadi setiap tindakan menafikan menjadi pendapat undang-undang dan menyatakan status yang dipantulkan halaman dan bukan menegaskan bahawa daftar itu semasa. Tiada apa yang memfailkan, membayar yuran, atau mengubah rekod. Root carian (`patents.google.com/`) dan host serupa tidak mendapat tindakan paten.

## Ketersediaan

Chrome dan Firefox, dalam WebBrain 50.10.1 dan terkini. Ini ialah irisan paten bagi [issue #335](https://github.com/webbrain-one/webbrain/issues/335); irisan saintifik, pengatur cara, pelajar, undang-undang, perubatan dan kewangan dikeluarkan sebelumnya, dan irisan pekerjaan, hartanah, berita, perjalanan dan sokongan dirancang seterusnya dengan corak yang sama.
