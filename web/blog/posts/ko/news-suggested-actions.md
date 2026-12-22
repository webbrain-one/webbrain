---
title: >
  헤드라인 너머를 읽기: 뉴스 기사를 위한 추천 작업
slug: news-suggested-actions
sortOrder: -309
date: 2026-12-14
readTime: 4 min read
description: >
  NYT, Guardian, BBC, Reuters, AP 등 주요 매체에서 뉴스 기사를 열면 WebBrain의 사이드 패널이 이제 원클릭 작업을 제공합니다: 기사를 1차 출처까지 추적하고, 누가 후원하거나 소유하는지 확인하고, 출처가 있는 주장과 근거 없는 주장을 구분하며 요약합니다.
excerpt: >
  WebBrain의 추천 작업 알약이 이제 뉴스 및 리서치 버티컬을 다룹니다. 기사에서 '이 기사의 출처 추적', '누가 후원하거나 소유하는가', '미검증 주장을 표시하며 요약'을 이용할 수 있습니다 — 읽기 전용이며, 공식 팩트체크가 아니고, 페이지를 절대 건드리지 않습니다.
titleTag: >
  뉴스 기사를 위한 추천 작업: 출처, 후원, 주장 - WebBrain 블로그
ogTitle: >
  WebBrain은 뉴스를 비판적으로 읽습니다: 출처, 후원, 미검증 주장
ogDescription: >
  주요 뉴스 매체에서 원클릭 기사-출처 추적, 후원 및 소유 확인, 주장별 요약 — 읽기 전용, Chrome과 Firefox에서.
twitterTitle: >
  WebBrain이 이제 헤드라인 너머를 읽습니다
twitterDescription: >
  NYT, Guardian, BBC, Reuters, AP 등은 이제 원클릭 출처 추적, 후원 및 소유, 주장 표시 작업을 제공합니다. 읽기 전용. Chrome과 Firefox.
keywords:
  - WebBrain
  - news
  - media literacy
  - primary source
  - fact check
  - ownership
  - NYT
  - Guardian
  - BBC
  - Reuters
  - browser agent
  - Chrome extension
tags:
  - news
  - media
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335)의 열 번째 슬라이스는 뉴스를 비판적으로 읽기 위한 것입니다.** New York Times, Washington Post, Guardian, BBC, CNN, AP, Reuters, Bloomberg, Politico, Axios, NPR, Al Jazeera, The Atlantic, The Economist 또는 ProPublica에서 기사를 열면 사이드 패널이 **이 기사의 출처 추적** — 기사가 의존하는 연구, 제출 문서, 데이터셋 또는 보도자료을 찾아 기사와 대조 —, **누가 후원하거나 소유하는가**(후원, 공시, 매체 소유권), **미검증 주장을 표시하며 요약**을 제공하며, 주요 주장마다 출처가 있음 또는 근거 없음으로 표시합니다. 홈과 섹션 페이지는 무시되고, 그 어떤 것도 공식 팩트체크가 아닙니다: WebBrain은 주장의 출처가 어디에 없는지 보여줄 뿐 판단을 내리지는 않습니다.
---

## 뉴스 사이클에도 같은 패턴

뉴스는 '이것이 실제로 무엇에 근거하는가?'가 가장 중요하고 출처는 대개 원클릭 거리에 있는 영역입니다 — 하이퍼링크, 연구 이름, 보도자료 속에 묻혀 있죠. 탐지는 주요 매체의 큐레이션된 목록과 기사 경로 확인으로 이루어지며, 모든 작업은 열려 있는 기사를 읽고 `research_url`을 사용해 1차 출처에 도달합니다. '이것에 출처가 있는가'에 대한 신뢰할 수 있는 JSON API가 없기 때문에 의도적으로 페이지 기반으로 동작합니다.

## 얻을 수 있는 것

- **이 기사의 출처 추적**은 기사를 읽고, 그 기사가 의존하는 것을 추출하고, 그 아래에 있는 연구, 제출 문서, 데이터셋 또는 공식 문서를 조사합니다 — 그런 다음 원본 출처를 링크와 함께 보고하고, 기사의 프레이밍이 그것과 일치하는지를 적으며, 출처 없는 강한 주장을 표시합니다.
- **누가 후원하거나 소유하는가**는 후원, 스폰서십, 공시, 이해충돌 관련 문구를 표면화하고 매체의 소유권을 조사합니다. 이를 통해 그것이 뉴스인지 오피니언인지 협찬 기사인지, 그리고 그 뒤에 누가 있는지 알 수 있습니다.
- **미검증 주장을 표시하며 요약**은 중립적인 요약을 제공한 뒤 주요 주장을 나열하고 각각을 출처 있음(무엇을 인용하는지와 함께) 또는 근거 없음으로 표시하며, 논평을 덧붙이지 않고 편향된 표현이나 빠진 맥락을 적습니다.

## 팩트체크가 아니며, 그렇게 말합니다

이 작업들은 판정을 내려주지 않습니다. 무엇이 출처를 갖고 무엇이 없는지, 1차 출처가 어디 있는지를 보여주어 스스로 판단할 수 있게 합니다. 섹션, 칼럼, 주제, 저자 랜딩 페이지에는 뉴스 작업이 붙지 않고 — 기사 페이지만 — 매체가 아닌 호스트는 건드리지 않습니다.

## 읽기 전용

모든 것은 Ask mode에서 실행되며 클릭, 댓글, 페이지 변경을 절대 하지 않습니다.

## 제공 범위

Chrome과 Firefox, WebBrain 50.10.1 이후 버전에서 사용할 수 있습니다. 이는 [issue #335](https://github.com/webbrain-one/webbrain/issues/335)의 뉴스 슬라이스입니다. 과학, 프로그래머, 학생, 법률, 의료, 금융, 특허, 채용, 부동산 슬라이스가 그보다 먼저 출시되었고, 여행과 지원이 같은 패턴으로 다음에 계획되어 있습니다.
