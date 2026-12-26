---
title: >
  Mengapa WebBrain 33.0.0 Bersifat GPL
slug: why-webbrain-33-is-gpl
sortOrder: -210
date: 2026-08-20
readTime: 2 min read
description: >
  WebBrain 33.0.0 dirilis di bawah GPL-3.0-or-later karena ekstensinya menyertakan runtime WebAssembly Xapian/libzim untuk pencarian teks penuh ZIM Wikipedia. Rilis sebelum 33.0.0 tetap MIT.
excerpt: >
  33.0.0 berlisensi GPL karena pencarian teks penuh Wikipedia di ekstensi membutuhkan runtime GPL dalam paketnya. Tag sebelumnya tetap MIT.
titleTag: >
  Mengapa WebBrain 33.0.0 Bersifat GPL - Blog WebBrain
ogTitle: >
  Mengapa WebBrain 33.0.0 Bersifat GPL
ogDescription: >
  Kami mengubah lisensi 33.0.0 menjadi GPL-3.0-or-later setelah menyertakan runtime Wasm Xapian/libzim untuk pencarian Wikipedia luring. Rilis yang lebih lama tetap MIT.
twitterTitle: >
  Mengapa WebBrain 33.0.0 Bersifat GPL
twitterDescription: >
  Pencarian teks penuh ZIM Wikipedia membutuhkan runtime GPL dalam paket Chrome dan Firefox. Itulah mengapa 33.0.0 berlisensi GPL.
keywords:
  - WebBrain
  - GPL
  - GPL-3.0
  - open source license
  - Xapian
  - libzim
  - Wikipedia offline
  - Apocalypse Mode
tags:
  - GPL
  - Xapian
  - Wikipedia offline
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain 33.0.0 berlisensi GPL-3.0-or-later.** Rilis bertag sebelum itu tetap MIT.
---

Pembaca Wikipedia di Apocalypse Mode membutuhkan pencarian teks penuh sungguhan di arsip ZIM, bukan sekadar pencarian judul. Cara yang berhasil untuk mengkueri indeks Xapian di dalam file-file itu, di peramban, adalah [libzim](https://github.com/openzim/libzim) yang dikompilasi ke WebAssembly. Runtime tersebut berlisensi GPL. Setelah disertakan dan diintegrasikan ke paket Chrome dan Firefox, karya gabungan harus dirilis di bawah ketentuan GPL yang kompatibel. Sakelar pengaturan yang menyembunyikan Apocalypse Mode tidak mengubah lisensi dari apa yang telah didistribusikan.

GPL-3.0-or-later adalah versinya karena javascript-libzim berlisensi GPL-3.0-or-later sedangkan libzim dan Xapian berlisensi GPL-2.0-or-later, dan "or later" memungkinkan keduanya naik versi. GPL-3.0 juga tetap kompatibel dengan pustaka Apache-2.0 yang sudah kami sertakan.

Server MCP dan plugin LM Studio tetap MIT. File pihak ketiga tetap membawa pemberitahuan lisensinya masing-masing. Setiap rilis 33.x menerbitkan kode sumber yang sesuai untuk Wasm yang disertakan. Catatan selengkapnya ada di [keputusan lisensi](https://github.com/webbrain-one/webbrain/blob/main/docs/offline-rag-licensing.md).
