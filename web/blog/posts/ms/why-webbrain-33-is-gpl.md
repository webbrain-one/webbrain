---
title: >
  Mengapa WebBrain 33.0.0 Berlesen GPL
slug: why-webbrain-33-is-gpl
sortOrder: -210
date: 2026-08-20
readTime: 2 min read
description: >
  WebBrain 33.0.0 diedarkan di bawah GPL-3.0-or-later kerana sambungannya membungkus masa jalan WebAssembly Xapian/libzim untuk carian teks penuh ZIM Wikipedia. Keluaran sebelum 33.0.0 kekal MIT.
excerpt: >
  33.0.0 berlesen GPL kerana carian teks penuh Wikipedia dalam sambungan memerlukan masa jalan GPL dalam pakej. Tag lebih awal kekal MIT.
titleTag: >
  Mengapa WebBrain 33.0.0 Berlesen GPL - Blog WebBrain
ogTitle: >
  Mengapa WebBrain 33.0.0 Berlesen GPL
ogDescription: >
  Kami menukar lesen 33.0.0 kepada GPL-3.0-or-later selepas membungkus masa jalan Wasm Xapian/libzim untuk carian Wikipedia luar talian. Keluaran lama kekal MIT.
twitterTitle: >
  Mengapa WebBrain 33.0.0 Berlesen GPL
twitterDescription: >
  Carian teks penuh ZIM Wikipedia memerlukan masa jalan GPL dalam pakej Chrome dan Firefox. Itulah sebabnya 33.0.0 berlesen GPL.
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
  **WebBrain 33.0.0 berlesen GPL-3.0-or-later.** Keluaran bertag sebelum itu kekal MIT.
---

Pembaca Wikipedia mod Apocalypse Mode memerlukan carian teks penuh sebenar ke atas arkib ZIM, bukan sekadar carian tajuk. Cara yang berkesan untuk membuat pertanyaan indeks Xapian dalam fail-fail itu, dalam pelayar, ialah [libzim](https://github.com/openzim/libzim) yang dikompilasi kepada WebAssembly. Masa jalan itu berlesen GPL. Setelah dibungkus dan disambungkan ke dalam pakej Chrome dan Firefox, karya gabungan itu mesti diedarkan di bawah istilah GPL yang serasi. Togol tetapan yang menyembunyikan Apocalypse Mode tidak mengubah lesen apa yang telah diedarkan.

Versi yang dipilih ialah GPL-3.0-or-later kerana javascript-libzim berlesen GPL-3.0-or-later manakala libzim dan Xapian berlesen GPL-2.0-or-later, dan "or later" membolehkan kedua-duanya naik versi. GPL-3.0 juga kekal serasi dengan pustaka Apache-2.0 yang telah kami edarkan.

Pelayan MCP dan pemalam LM Studio kekal MIT. Fail pihak ketiga mengekalkan notis mereka sendiri. Setiap keluaran 33.x menerbitkan sumber yang sepadan untuk Wasm yang dibungkus. Rekod penuh terdapat dalam [keputusan pelesenan](https://github.com/webbrain-one/webbrain/blob/main/docs/offline-rag-licensing.md).
