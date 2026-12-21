---
title: >
  Waarom WebBrain 33.0.0 GPL is
slug: why-webbrain-33-is-gpl
sortOrder: -210
date: 2026-08-20
readTime: 2 min read
description: >
  WebBrain 33.0.0 wordt uitgebracht onder GPL-3.0-or-later omdat de extensie het Xapian/libzim WebAssembly-runtime bundelt voor volledige-tekstzoeken in Wikipedia ZIM-archieven. Releases vóór 33.0.0 blijven MIT.
excerpt: >
  33.0.0 is GPL omdat volledige-tekst Wikipedia-zoeken in de extensie een GPL-runtime in het pakket nodig heeft. Eerdere tags blijven MIT.
titleTag: >
  Waarom WebBrain 33.0.0 GPL is - WebBrain-blog
ogTitle: >
  Waarom WebBrain 33.0.0 GPL is
ogDescription: >
  We hebben 33.0.0 overgezet naar GPL-3.0-or-later na het bundelen van het Xapian/libzim Wasm-runtime voor offline Wikipedia-zoeken. Oudere releases blijven MIT.
twitterTitle: >
  Waarom WebBrain 33.0.0 GPL is
twitterDescription: >
  Volledige-tekst zoeken in Wikipedia ZIM heeft een GPL-runtime nodig in de Chrome- en Firefox-pakketten. Daarom is 33.0.0 GPL.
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
  **WebBrain 33.0.0 is GPL-3.0-or-later.** Eerdere gelabelde releases blijven MIT.
---

De Wikipedia-lezer van Apocalypse Mode had echte volledige-tekstzoeken over ZIM-archieven nodig, niet alleen titelzoeken. De werkende manier om de Xapian-index in die bestanden te bevragen, in een browser, is [libzim](https://github.com/openzim/libzim) gecompileerd naar WebAssembly. Dat runtime is GPL. Zodra het gebundeld en aangesloten is in de Chrome- en Firefox-pakketten, moet het gecombineerde werk onder compatibele GPL-voorwaarden worden uitgebracht. Een instellingenschakelaar die Apocalypse Mode verbergt, verandert de licentie van wat gedistribueerd is niet.

GPL-3.0-or-later is de versie omdat javascript-libzim GPL-3.0-or-later is terwijl libzim en Xapian GPL-2.0-or-later zijn, en "or later" stelt beide in staat om op te schalen. GPL-3.0 blijft ook compatibel met Apache-2.0-bibliotheken die we al meeleveren.

De MCP-server en de LM Studio-plugin blijven MIT. Bestanden van derden houden hun eigen vermeldingen. Elke 33.x-release publiceert de bijbehorende broncode voor het gebundelde Wasm. De volledige vastlegging staat in de [licentiebeslissing](https://github.com/webbrain-one/webbrain/blob/main/docs/offline-rag-licensing.md).
