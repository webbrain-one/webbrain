---
title: >
  Por que o WebBrain 33.0.0 é GPL
slug: why-webbrain-33-is-gpl
sortOrder: -210
date: 2026-08-20
readTime: 2 min read
description: >
  O WebBrain 33.0.0 é distribuído sob GPL-3.0-or-later porque a extensão empacota o runtime WebAssembly do Xapian/libzim para busca de texto completo em arquivos ZIM da Wikipedia. Versões anteriores à 33.0.0 continuam MIT.
excerpt: >
  O 33.0.0 é GPL porque a busca de texto completo na Wikipedia na extensão exige um runtime GPL no pacote. As tags anteriores continuam MIT.
titleTag: >
  Por que o WebBrain 33.0.0 é GPL - Blog do WebBrain
ogTitle: >
  Por que o WebBrain 33.0.0 é GPL
ogDescription: >
  Relicenciamos o 33.0.0 para GPL-3.0-or-later após empacotar o runtime Wasm do Xapian/libzim para busca offline na Wikipedia. Versões mais antigas continuam MIT.
twitterTitle: >
  Por que o WebBrain 33.0.0 é GPL
twitterDescription: >
  A busca de texto completo em ZIM da Wikipedia exige um runtime GPL nos pacotes do Chrome e do Firefox. Por isso o 33.0.0 é GPL.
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
  **O WebBrain 33.0.0 é GPL-3.0-or-later.** As versões com tag anteriores a essa continuam MIT.
---

O leitor de Wikipedia do Apocalypse Mode precisava de busca de texto completo real em arquivos ZIM, não apenas de busca por título. A forma que funciona para consultar o índice Xapian dentro desses arquivos, no navegador, é o [libzim](https://github.com/openzim/libzim) compilado para WebAssembly. Esse runtime é GPL. Uma vez empacotado e integrado nos pacotes do Chrome e do Firefox, o trabalho combinado precisa ser distribuído sob termos GPL compatíveis. Um botão de configurações que oculta o Apocalypse Mode não muda a licença do que foi distribuído.

A versão escolhida é GPL-3.0-or-later porque o javascript-libzim é GPL-3.0-or-later enquanto o libzim e o Xapian são GPL-2.0-or-later, e "or later" permite que ambos subam de versão. O GPL-3.0 também continua compatível com bibliotecas Apache-2.0 que já distribuímos.

O servidor MCP e o plugin do LM Studio continuam MIT. Arquivos de terceiros mantêm seus próprios avisos. Cada versão 33.x publica o código-fonte correspondente do Wasm empacotado. O registro completo está na [decisão de licenciamento](https://github.com/webbrain-one/webbrain/blob/main/docs/offline-rag-licensing.md).
