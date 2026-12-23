---
title: >
  Bakit GPL ang WebBrain 33.0.0
slug: why-webbrain-33-is-gpl
sortOrder: -210
date: 2026-08-20
readTime: 2 min read
description: >
  Ang WebBrain 33.0.0 ay ipinamamahagi sa ilalim ng GPL-3.0-or-later dahil kasama sa extension ang Xapian/libzim WebAssembly runtime para sa buong-text na paghahanap sa ZIM ng Wikipedia. Ang mga bersyon bago ang 33.0.0 ay nanatiling MIT.
excerpt: >
  GPL ang 33.0.0 dahil ang buong-text na paghahanap ng Wikipedia sa extension ay nangangailangan ng GPL runtime sa package. Ang mga naunang tag ay nanatiling MIT.
titleTag: >
  Bakit GPL ang WebBrain 33.0.0 - WebBrain Blog
ogTitle: >
  Bakit GPL ang WebBrain 33.0.0
ogDescription: >
  Ginpalit namin ang lisensya ng 33.0.0 sa GPL-3.0-or-later pagkatapos isama ang Xapian/libzim Wasm runtime para sa offline na paghahanap ng Wikipedia. Ang mga mas lumang bersyon ay nanatiling MIT.
twitterTitle: >
  Bakit GPL ang WebBrain 33.0.0
twitterDescription: >
  Ang buong-text na paghahanap sa ZIM ng Wikipedia ay nangangailangan ng GPL runtime sa mga package ng Chrome at Firefox. Kaya GPL ang 33.0.0.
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
  **Ang WebBrain 33.0.0 ay GPL-3.0-or-later.** Ang mga na-tag na bersyon bago ito ay nanatiling MIT.
---

Ang reader ng Wikipedia ng Apocalypse Mode ay nangailangan ng tunay na buong-text na paghahanap sa mga ZIM archive, hindi lamang paghahanap ng pamagat. Ang gumagana na paraan upang i-query ang Xapian index sa mga file na iyon, sa browser, ay ang [libzim](https://github.com/openzim/libzim) na isinalin sa WebAssembly. GPL ang runtime na iyon. Kapag isinama na ito at ikinabit sa mga package ng Chrome at Firefox, ang pinagsamang gawa ay dapat ipamahagi sa ilalim ng katugmang mga tuntunin ng GPL. Ang toggle ng setting na nagtatago ng Apocalypse Mode ay hindi nagbabago ng lisensya ng naipamahagi na.

GPL-3.0-or-later ang bersyon dahil ang javascript-libzim ay GPL-3.0-or-later samantalang ang libzim at Xapian ay GPL-2.0-or-later, at ang "or later" ay nagbibigay-daan sa pareho na umahon. Nanatiling katugma ang GPL-3.0 sa mga Apache-2.0 library na ipinamamahagi na namin.

Nanatiling MIT ang MCP server at ang LM Studio plugin. Ang mga third-party na file ay may sariling mga paalala. Ang bawat bersyon ng 33.x ay nagpublis ng katugmang source para sa isinama na Wasm. Ang mas mahabang tala ay nasa [desisyon sa lisensya](https://github.com/webbrain-one/webbrain/blob/main/docs/offline-rag-licensing.md).
