---
title: >
  Warum WebBrain 33.0.0 GPL ist
slug: why-webbrain-33-is-gpl
sortOrder: -210
date: 2026-08-20
readTime: 2 min read
description: >
  WebBrain 33.0.0 erscheint unter GPL-3.0-or-later, weil die Erweiterung die Xapian/libzim-WebAssembly-Runtime für die Volltextsuche in Wikipedia-ZIM-Archiven bündelt. Versionen vor 33.0.0 bleiben MIT.
excerpt: >
  33.0.0 ist GPL, weil die Wikipedia-Volltextsuche in der Erweiterung eine GPL-Runtime im Paket benötigt. Frühere Tags bleiben MIT.
titleTag: >
  Warum WebBrain 33.0.0 GPL ist - WebBrain-Blog
ogTitle: >
  Warum WebBrain 33.0.0 GPL ist
ogDescription: >
  Wir haben 33.0.0 auf GPL-3.0-or-later umlizenziert, nachdem wir die Xapian/libzim-Wasm-Runtime für die Offline-Wikipedia-Suche gebündelt hatten. Ältere Versionen bleiben MIT.
twitterTitle: >
  Warum WebBrain 33.0.0 GPL ist
twitterDescription: >
  Die Wikipedia-Volltextsuche über ZIM-Archive benötigt eine GPL-Runtime in den Chrome- und Firefox-Paketen. Deshalb ist 33.0.0 GPL.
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
  **WebBrain 33.0.0 ist GPL-3.0-or-later.** Markierte Releases davor bleiben MIT.
---

Der Wikipedia-Leser des Apocalypse Mode brauchte eine echte Volltextsuche über ZIM-Archive, nicht nur eine Titelabfrage. Der funktionierende Weg, den Xapian-Index in diesen Dateien im Browser abzufragen, ist [libzim](https://github.com/openzim/libzim), kompiliert zu WebAssembly. Diese Runtime ist GPL. Sobald sie gebündelt und in die Chrome- und Firefox-Pakete eingebunden ist, muss das kombinierte Werk unter kompatiblen GPL-Bedingungen ausgeliefert werden. Ein Schalter in den Einstellungen, der den Apocalypse Mode ausblendet, ändert nichts an der Lizenz des Verteilten.

GPL-3.0-or-later ist die gewählte Version, weil javascript-libzim unter GPL-3.0-or-later steht, während libzim und Xapian unter GPL-2.0-or-later stehen, und „or later" beiden die höhere Version erlaubt. GPL-3.0 bleibt außerdem kompatibel mit Apache-2.0-Bibliotheken, die wir bereits ausliefern.

Der MCP-Server und das LM Studio-Plugin bleiben MIT. Dateien von Dritten behalten ihre eigenen Lizenzhinweise. Jedes 33.x-Release veröffentlicht den entsprechenden Quellcode der gebündelten Wasm. Die ausführlichere Dokumentation findet sich in der [Lizentscheidung](https://github.com/webbrain-one/webbrain/blob/main/docs/offline-rag-licensing.md).
