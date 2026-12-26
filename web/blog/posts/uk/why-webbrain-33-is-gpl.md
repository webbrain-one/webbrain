---
title: >
  Чому WebBrain 33.0.0 поширюється під GPL
slug: why-webbrain-33-is-gpl
sortOrder: -210
date: 2026-08-20
readTime: 2 min read
description: >
  WebBrain 33.0.0 випускається під GPL-3.0-or-later, оскільки розширення включає рантайм WebAssembly Xapian/libzim для повнотекстового пошуку в ZIM-архівах Вікіпедії. Випуски до 33.0.0 залишаються під MIT.
excerpt: >
  33.0.0 — це GPL, бо повнотекстовий пошук Вікіпедії в розширенні потребує GPL-рантайму в пакеті. Попередні теги залишаються під MIT.
titleTag: >
  Чому WebBrain 33.0.0 поширюється під GPL - Блог WebBrain
ogTitle: >
  Чому WebBrain 33.0.0 поширюється під GPL
ogDescription: >
  Ми перелицензували 33.0.0 під GPL-3.0-or-later після включення Wasm-рантайму Xapian/libzim для автономного пошуку Вікіпедії. Старіші випуски залишаються під MIT.
twitterTitle: >
  Чому WebBrain 33.0.0 поширюється під GPL
twitterDescription: >
  Повнотекстовий пошук в ZIM-архівах Вікіпедії потребує GPL-рантайму в пакетах для Chrome і Firefox. Ось чому 33.0.0 — це GPL.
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
  **WebBrain 33.0.0 поширюється під GPL-3.0-or-later.** Випуски, позначені тегами раніше, залишаються під MIT.
---

Читалці Вікіпедії в Apocalypse Mode знадобився справжній повнотекстовий пошук по ZIM-архівах, а не лише пошук за заголовками. Робочий спосіб надіслати запит до індексу Xapian усередині цих файлів у браузері — [libzim](https://github.com/openzim/libzim), скомпільований у WebAssembly. Цей рантайм поширюється під GPL. Щойно його вбудовано й під'єднано в пакетах для Chrome і Firefox, складений твір має поширюватися на сумісних умовах GPL. Перемикач у налаштуваннях, що приховує Apocalypse Mode, не змінює ліцензії того, що було поширено.

Версію GPL-3.0-or-later обрано тому, що javascript-libzim поширюється під GPL-3.0-or-later, а libzim і Xapian — під GPL-2.0-or-later, і формулювання «or later» дозволяє обом підвищувати версію. GPL-3.0 також залишається сумісним із бібліотеками Apache-2.0, які ми вже вбудовуємо.

MCP-сервер і плагін LM Studio залишаються під MIT. Сторонні файли зберігають власні повідомлення. Кожен випуск 33.x публікує відповідний вихідний код вбудованого Wasm. Докладний запис — у [рішенні про ліцензування](https://github.com/webbrain-one/webbrain/blob/main/docs/offline-rag-licensing.md).
