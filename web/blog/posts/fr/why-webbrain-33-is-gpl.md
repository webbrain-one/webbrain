---
title: >
  Pourquoi WebBrain 33.0.0 est sous GPL
slug: why-webbrain-33-is-gpl
sortOrder: -210
date: 2026-08-20
readTime: 2 min read
description: >
  WebBrain 33.0.0 est publié sous GPL-3.0-or-later car l'extension embarque le runtime WebAssembly Xapian/libzim pour la recherche en texte intégral dans les archives ZIM de Wikipédia. Les versions antérieures à 33.0.0 restent sous MIT.
excerpt: >
  33.0.0 est sous GPL car la recherche en texte intégral de Wikipédia dans l'extension exige un runtime GPL dans le paquet. Les tags précédents restent sous MIT.
titleTag: >
  Pourquoi WebBrain 33.0.0 est sous GPL - Blog WebBrain
ogTitle: >
  Pourquoi WebBrain 33.0.0 est sous GPL
ogDescription: >
  Nous avons relicencié 33.0.0 sous GPL-3.0-or-later après avoir embarqué le runtime Wasm de Xapian/libzim pour la recherche Wikipédia hors ligne. Les versions plus anciennes restent sous MIT.
twitterTitle: >
  Pourquoi WebBrain 33.0.0 est sous GPL
twitterDescription: >
  La recherche en texte intégral des archives ZIM de Wikipédia exige un runtime GPL dans les paquets Chrome et Firefox. C'est pourquoi 33.0.0 est sous GPL.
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
  **WebBrain 33.0.0 est sous GPL-3.0-or-later.** Les versions étiquetées antérieures restent sous MIT.
---

Le lecteur Wikipédia du Mode Apocalypse avait besoin d'une vraie recherche en texte intégral sur les archives ZIM, pas d'une simple recherche par titre. La méthode qui fonctionne pour interroger l'index Xapian à l'intérieur de ces fichiers, dans un navigateur, est [libzim](https://github.com/openzim/libzim) compilé en WebAssembly. Ce runtime est sous GPL. Une fois embarqué et intégré dans les paquets Chrome et Firefox, l'œuvre combinée doit être distribuée sous des termes GPL compatibles. Un bouton de réglage qui masque le Mode Apocalypse ne change pas la licence de ce qui a été distribué.

La version retenue est GPL-3.0-or-later car javascript-libzim est sous GPL-3.0-or-later tandis que libzim et Xapian sont sous GPL-2.0-or-later, et « or later » permet aux deux de monter de version. GPL-3.0 reste aussi compatible avec les bibliothèques Apache-2.0 que nous embarquons déjà.

Le serveur MCP et le plugin LM Studio restent sous MIT. Les fichiers tiers conservent leurs propres mentions. Chaque version 33.x publie le code source correspondant du Wasm embarqué. L'historique détaillé se trouve dans la [décision de licence](https://github.com/webbrain-one/webbrain/blob/main/docs/offline-rag-licensing.md).
