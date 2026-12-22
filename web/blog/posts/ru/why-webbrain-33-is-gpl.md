---
title: >
  Почему WebBrain 33.0.0 распространяется под GPL
slug: why-webbrain-33-is-gpl
sortOrder: -210
date: 2026-08-20
readTime: 2 min read
description: >
  WebBrain 33.0.0 выпускается под GPL-3.0-or-later, потому что расширение включает рантайм WebAssembly Xapian/libzim для полнотекстового поиска по ZIM-архивам Википедии. Выпуски до 33.0.0 остаются под MIT.
excerpt: >
  33.0.0 — это GPL, потому что полнотекстовый поиск по Википедии в расширении требует GPL-рантайма в пакете. Более ранние теги остаются под MIT.
titleTag: >
  Почему WebBrain 33.0.0 распространяется под GPL - Блог WebBrain
ogTitle: >
  Почему WebBrain 33.0.0 распространяется под GPL
ogDescription: >
  Мы перелицензировали 33.0.0 под GPL-3.0-or-later после включения Wasm-рантайма Xapian/libzim для автономного поиска по Википедии. Старые выпуски остаются под MIT.
twitterTitle: >
  Почему WebBrain 33.0.0 распространяется под GPL
twitterDescription: >
  Полнотекстовый поиск по ZIM-архивам Википедии требует GPL-рантайма в пакетах для Chrome и Firefox. Поэтому 33.0.0 распространяется под GPL.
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
  **WebBrain 33.0.0 распространяется под GPL-3.0-or-later.** Отмеченные тегами выпуски до него остаются под MIT.
---

Читалке Википедии в Apocalypse Mode понадобился настоящий полнотекстовый поиск по ZIM-архивам, а не только поиск по заголовкам. Рабочий способ выполнить запрос к индексу Xapian внутри этих файлов в браузере — [libzim](https://github.com/openzim/libzim), скомпилированный в WebAssembly. Этот рантайм распространяется под GPL. Когда он включён в пакеты для Chrome и Firefox и связан с ними, составная работа должна распространяться на совместимых условиях GPL. Переключатель в настройках, скрывающий Apocalypse Mode, не меняет лицензию того, что было распространено.

Версия GPL-3.0-or-later выбрана потому, что javascript-libzim распространяется под GPL-3.0-or-later, а libzim и Xapian — под GPL-2.0-or-later, и формулировка «or later» позволяет обеим сторонам повышать версию. GPL-3.0 также остаётся совместимым с библиотеками Apache-2.0, которые мы уже включаем.

MCP-сервер и плагин LM Studio остаются под MIT. Сторонние файлы сохраняют собственные уведомления. Каждый выпуск 33.x публикует соответствующий исходный код включённого Wasm. Подробная запись — в [решении о лицензировании](https://github.com/webbrain-one/webbrain/blob/main/docs/offline-rag-licensing.md).
