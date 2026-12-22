---
title: >
  WebBrain 33.0.0이 GPL인 이유
slug: why-webbrain-33-is-gpl
sortOrder: -210
date: 2026-08-20
readTime: 2 min read
description: >
  WebBrain 33.0.0은 확장 프로그램이 Wikipedia ZIM 아카이브 전문 검색을 위해 Xapian/libzim WebAssembly 런타임을 번들하기 때문에 GPL-3.0-or-later로 배포됩니다. 33.0.0 이전 릴리스는 MIT로 유지됩니다.
excerpt: >
  33.0.0이 GPL인 이유는 확장 프로그램의 Wikipedia 전문 검색에 패키지 내 GPL 런타임이 필요하기 때문입니다. 이전 태그는 MIT로 유지됩니다.
titleTag: >
  WebBrain 33.0.0이 GPL인 이유 - WebBrain 블로그
ogTitle: >
  WebBrain 33.0.0이 GPL인 이유
ogDescription: >
  오프라인 Wikipedia 검색을 위해 Xapian/libzim Wasm 런타임을 번들한 후 33.0.0을 GPL-3.0-or-later로 재라이선스했습니다. 이전 릴리스는 MIT로 유지됩니다.
twitterTitle: >
  WebBrain 33.0.0이 GPL인 이유
twitterDescription: >
  Wikipedia ZIM 전문 검색에는 Chrome과 Firefox 패키지에 GPL 런타임이 필요합니다. 그래서 33.0.0은 GPL입니다.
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
  **WebBrain 33.0.0은 GPL-3.0-or-later입니다.** 그 이전에 태그된 릴리스는 MIT로 유지됩니다.
---

Apocalypse Mode의 Wikipedia 리더에는 제목 검색이 아니라 ZIM 아카이브에 대한 실제 전문 검색이 필요했습니다. 브라우저에서 해당 파일 내부의 Xapian 인덱스를 쿼리하는 동작하는 방법은 [libzim](https://github.com/openzim/libzim)을 WebAssembly로 컴파일하는 것입니다. 해당 런타임은 GPL입니다. 한 번 Chrome과 Firefox 패키지에 번들되어 연결되면, 결합된 저작물은 호환되는 GPL 조건에 따라 배포되어야 합니다. Apocalypse Mode를 숨기는 설정 토글은 배포된 것의 라이선스를 바꾸지 않습니다.

GPL-3.0-or-later를 선택한 이유는 javascript-libzim은 GPL-3.0-or-later인 반면 libzim과 Xapian은 GPL-2.0-or-later이며, "or later"가 양쪽 모두 상위 버전으로 이동할 수 있게 하기 때문입니다. GPL-3.0은 이미 번들하고 있는 Apache-2.0 라이브러리와도 호환성을 유지합니다.

MCP 서버와 LM Studio 플러그인은 MIT로 유지됩니다. 서드파티 파일은 각자의 고지를 유지합니다. 각 33.x 릴리스는 번들된 Wasm에 해당하는 소스 코드를 게시합니다. 더 자세한 기록은 [라이선스 결정 문서](https://github.com/webbrain-one/webbrain/blob/main/docs/offline-rag-licensing.md)에 있습니다.
