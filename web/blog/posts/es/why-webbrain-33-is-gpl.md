---
title: >
  Por qué WebBrain 33.0.0 es GPL
slug: why-webbrain-33-is-gpl
sortOrder: -210
date: 2026-08-20
readTime: 2 min read
description: >
  WebBrain 33.0.0 se publica bajo GPL-3.0-or-later porque la extensión incluye el runtime WebAssembly de Xapian/libzim para la búsqueda de texto completo en los archivos ZIM de Wikipedia. Las versiones anteriores a 33.0.0 siguen siendo MIT.
excerpt: >
  33.0.0 es GPL porque la búsqueda de texto completo de Wikipedia en la extensión necesita un runtime GPL en el paquete. Las etiquetas anteriores siguen siendo MIT.
titleTag: >
  Por qué WebBrain 33.0.0 es GPL - Blog de WebBrain
ogTitle: >
  Por qué WebBrain 33.0.0 es GPL
ogDescription: >
  Re-licenciamos 33.0.0 a GPL-3.0-or-later tras incluir el runtime Wasm de Xapian/libzim para la búsqueda sin conexión de Wikipedia. Las versiones anteriores siguen siendo MIT.
twitterTitle: >
  Por qué WebBrain 33.0.0 es GPL
twitterDescription: >
  La búsqueda de texto completo en los ZIM de Wikipedia necesita un runtime GPL en los paquetes de Chrome y Firefox. Por eso 33.0.0 es GPL.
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
  **WebBrain 33.0.0 es GPL-3.0-or-later.** Las versiones etiquetadas anteriores siguen siendo MIT.
---

El lector de Wikipedia del Modo Apocalipsis necesitaba búsqueda real de texto completo sobre archivos ZIM, no solo búsqueda por título. La forma que funciona para consultar el índice Xapian dentro de esos archivos, en un navegador, es [libzim](https://github.com/openzim/libzim) compilado a WebAssembly. Ese runtime es GPL. Una vez que se incluye y se integra en los paquetes de Chrome y Firefox, la obra combinada debe publicarse bajo términos GPL compatibles. Un interruptor de configuración que oculte el Modo Apocalipsis no cambia la licencia de lo que se distribuyó.

La versión es GPL-3.0-or-later porque javascript-libzim es GPL-3.0-or-later mientras que libzim y Xapian son GPL-2.0-or-later, y «or later» permite que ambos suban de versión. GPL-3.0 también sigue siendo compatible con las bibliotecas Apache-2.0 que ya incluimos.

El servidor MCP y el complemento de LM Studio siguen siendo MIT. Los archivos de terceros conservan sus propios avisos. Cada versión 33.x publica el código fuente correspondiente del Wasm incluido. El registro más completo está en la [decisión de licencia](https://github.com/webbrain-one/webbrain/blob/main/docs/offline-rag-licensing.md).
