---
title: >
  WebBrain 33.0.0 Neden GPL
slug: why-webbrain-33-is-gpl
sortOrder: -210
date: 2026-08-20
readTime: 2 min read
description: >
  WebBrain 33.0.0, eklenti Wikipedia ZIM arşivlerinde tam metin arama için Xapian/libzim WebAssembly çalışma zamanını paketlediğinden GPL-3.0-or-later altında yayınlanır. 33.0.0 öncesi sürümler MIT olarak kalır.
excerpt: >
  33.0.0 GPL'dir çünkü eklentide tam metin Wikipedia araması pakette bir GPL çalışma zamanı gerektirir. Önceki etiketler MIT olarak kalır.
titleTag: >
  WebBrain 33.0.0 Neden GPL - WebBrain Blogu
ogTitle: >
  WebBrain 33.0.0 Neden GPL
ogDescription: >
  Çevrimdışı Wikipedia araması için Xapian/libzim Wasm çalışma zamanını paketledikten sonra 33.0.0'ı GPL-3.0-or-later'e yeniden lisansladık. Eski sürümler MIT olarak kalır.
twitterTitle: >
  WebBrain 33.0.0 Neden GPL
twitterDescription: >
  Tam metin Wikipedia ZIM araması, Chrome ve Firefox paketlerinde bir GPL çalışma zamanı gerektirir. 33.0.0'ın GPL olmasının nedeni budur.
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
  **WebBrain 33.0.0 GPL-3.0-or-later'dir.** Öncesinde etiketlenen sürümler MIT olarak kalır.
---

Apocalypse Mode'un Wikipedia okuyucusu, ZIM arşivlerinde gerçek tam metin arama gerektiriyordu, yalnızca başlık araması değil. Tarayıcıda bu dosyaların içindeki Xapian dizinine sorgu atmanın işe yarayan yolu, WebAssembly'ye derlenmiş [libzim](https://github.com/openzim/libzim)'dir. Bu çalışma zamanı GPL'dir. Chrome ve Firefox paketlerine bir kez paketlenip entegre edildiğinde, birleşik çalışmanın uyumlu GPL koşulları altında yayınlanması gerekir. Apocalypse Mode'u gizleyen bir ayar düğmesi, dağıtılan şeyin lisansını değiştirmez.

Sürümün GPL-3.0-or-later olmasının nedeni, javascript-libzim'in GPL-3.0-or-later, libzim ve Xapian'ın ise GPL-2.0-or-later olması ve "or later" ifadesinin ikisinin de yukarı hareket etmesine izin vermesidir. GPL-3.0 ayrıca halihazırda paketlediğimiz Apache-2.0 kütüphaneleriyle uyumlu kalır.

MCP sunucusu ve LM Studio eklentisi MIT olarak kalır. Üçüncü taraf dosyalar kendi bildirimlerini korur. Her 33.x sürümü, paketlenen Wasm'nin karşılık gelen kaynak kodunu yayınlar. Ayrıntılı kayıt [lisans kararında](https://github.com/webbrain-one/webbrain/blob/main/docs/offline-rag-licensing.md) yer alır.
