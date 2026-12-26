---
title: >
  WebBrain이 특허를 읽습니다: Google Patents, Espacenet, USPTO용 추천 작업
slug: patent-suggested-actions
sortOrder: -306
date: 2026-12-14
readTime: 4 min read
description: >
  Google Patents, Espacenet, FreePatentsOnline 또는 USPTO에서 특허를 열면 WebBrain의 사이드 패널이 원클릭 특허 작업을 제공합니다: 특허 요약, 선행 기술 및 유사 특허 검색, 청구항 및 법적 상태 추출.
excerpt: >
  WebBrain의 추천 작업 알약이 이제 특허 버티컬을 다룹니다. 원클릭으로 식별자, 당사자, 날짜, 독립 청구항과 함께 특허를 요약하고, Espacenet와 Google Patents에서 선행 기술을 검색하거나, 페이지에 표시되는 청구항과 법적 상태를 나열합니다 — 모두 읽기 전용이며, 법적 의견이 아니라는 면책 고지와 함께.
titleTag: >
  WebBrain이 특허를 읽습니다: Google Patents, Espacenet, USPTO용 추천 작업 - WebBrain 블로그
ogTitle: >
  WebBrain이 특허를 읽습니다: 요약, 선행 기술, 청구항, 상태
ogDescription: >
  원클릭 특허 요약, Espacenet와 Google Patents 전반의 선행 기술 검색, 그리고 청구항/법적 상태 추출 — 읽기 전용, Chrome과 Firefox에서.
twitterTitle: >
  WebBrain이 이제 특허를 읽습니다
twitterDescription: >
  Google Patents, Espacenet, USPTO 페이지에 이제 원클릭 요약, 선행 기술, 청구항/상태 작업이 제공됩니다. 읽기 전용. Chrome과 Firefox.
keywords:
  - WebBrain
  - patent
  - Google Patents
  - Espacenet
  - USPTO
  - prior art
  - claims
  - FreePatentsOnline
  - browser agent
  - Chrome extension
tags:
  - Google Patents
  - Espacenet
  - USPTO
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335)의 일곱 번째 슬라이스는 특허용입니다.** Google Patents, Espacenet, FreePatentsOnline 또는 USPTO에서 특허를 열면 사이드 패널이 **이 특허 요약** (식별자, 양수인과 발명자, 날짜, 기술 분야, 해결하는 문제, 그리고 독립 청구항의 평이한 해석), **선행 기술 및 유사 특허 검색** (Espacenet와 Google Patents의 렌더링된 검색), **청구항 및 법적 상태 추출** (독립 청구항 원문 그대로 plus 페이지가 보고하는 상태)을 제공합니다. 모두 읽기 전용입니다: WebBrain은 결코 제출하거나 편집하지 않으며, 각 요약은 범위나 유효성에 대한 법적 의견이 아님을 분명히 밝힙니다.
---

## 가장 밀도 높은 문서에서 같은 패턴을

특허는 "이 글 벽을 대신 읽어줘" 페이지의 극치입니다: 식별자와 날짜의 서지 페이지, 이어서 법률 용어로 쓰인 청구항 섹션, 그리고 명세서. 감지는 URL 형태입니다 — 특허 데이터베이스와 USPTO — 그리고 작업들은 열린 페이지를 읽으며, 선행 기술의 경우 취약한 JSON API 대신 브라우저가 렌더링한 특허 검색을 사용합니다.

## 얻을 수 있는 것

- **이 특허 요약** 은 제목, 공개 번호와 출원 번호, 양수인과 발명자, 출원일과 우선일, 기술 분야, 해결하는 문제, 그리고 독립 청구항의 평이한 요약을 보고하며, 근거로 삼은 청구항 번호를 인용합니다. 특허 PDF는 논문 및 라벨 PDF와 동일한 `read_pdf` 경로를 거칩니다.
- **선행 기술 및 유사 특허 검색** 은 제목, 분류, 청구항을 가져온 뒤 Espacenet와 Google Patents에서 검색하고, 선행되거나 관련된 문서를 공개 번호와 링크로 그룹화합니다 — 정식 선행 기술 의견이 아닌 출발 검색으로 표기됩니다.
- **청구항 및 법적 상태 추출** 은 독립 청구항을 전문 그대로 재현하고, 종속 청구항을 요약하며, 페이지에 표시되는 상태(유효, 만료, 포기, 심사 중)를 패밀리 및 유지 이벤트와 함께 보고하고, 독립적으로 검증되지 않았음을 기재합니다.

## 읽기 전용이며 한계에 대해 정직

특허의 범위와 유효성은 법적 문제이므로, 모든 작업은 법적 의견이 아님을 명시하고, 등록부가 최신이라고 단정하는 대신 페이지가 반영하는 상태를 알려줍니다. 아무것도 제출하거나, 수수료를 내거나, 기록을 편집하지 않습니다. 검색 루트(`patents.google.com/`)와 유사해 보이는 호스트에는 특허 작업이 적용되지 않습니다.

## 제공 상황

Chrome과 Firefox, WebBrain 50.10.1 이후 버전에서 이용 가능합니다. 이는 [issue #335](https://github.com/webbrain-one/webbrain/issues/335)의 특허 슬라이스입니다. 과학, 프로그래머, 학생, 법률, 의료, 금융 슬라이스가 앞서 출시되었고, 채용, 부동산, 뉴스, 여행, 지원 슬라이스가 같은 패턴으로 다음에 계획되어 있습니다.
