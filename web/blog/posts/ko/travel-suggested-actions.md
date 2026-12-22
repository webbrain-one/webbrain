---
title: >
  WebBrain이 여행을 계획합니다: 항공편, 호텔, 일정 추천 작업
slug: travel-suggested-actions
sortOrder: -310
date: 2026-12-14
readTime: 4 min read
description: >
  Booking.com, Expedia, Kayak, Skyscanner, Airbnb 또는 Google Travel에서 항공편, 호텔, 임대 상품을 열면 WebBrain 사이드 패널이 원클릭 여행 작업을 제공합니다: 옵션과 수수료 요약, 요금 및 취소 규정 설명, 대안과 비교, 예약 확인서와 주요 기한 요약.
excerpt: >
  WebBrain의 추천 작업 칩이 이제 여행 버티컬을 다룹니다. 항공편이나 호텔에서 이 옵션 요약, 요금 및 취소 규정 설명, 대안과 비교를 받을 수 있고, 확인 페이지에서는 전체 일정 요약과 주요 기한을 받을 수 있습니다 — 모두 읽기 전용이며, 예약이나 결제를 절대 하지 않습니다.
titleTag: >
  항공편, 호텔, 일정 추천 작업 - WebBrain 블로그
ogTitle: >
  WebBrain이 여행 정보를 읽습니다: 옵션, 요금 규정, 유사 항목, 일정
ogDescription: >
  Booking, Expedia, Kayak, Airbnb 등에서 원클릭 옵션 요약, 요금 및 취소 설명, 유사 항목 검색, 일정과 기한 요약 — 읽기 전용, Chrome과 Firefox 지원.
twitterTitle: >
  이제 WebBrain이 여행을 계획합니다
twitterDescription: >
  Booking, Expedia, Kayak, Skyscanner, Airbnb, Google Travel에서 원클릭 요약, 요금 규정, 비교, 일정 작업을 제공합니다. 읽기 전용. Chrome과 Firefox.
keywords:
  - WebBrain
  - travel
  - Booking.com
  - Expedia
  - Kayak
  - Skyscanner
  - Airbnb
  - flight
  - hotel
  - cancellation
  - itinerary
  - browser agent
  - Chrome extension
tags:
  - travel
  - Booking.com
  - Airbnb
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335)의 열한 번째 슬라이스는 여행용입니다.** Booking.com, Expedia, Kayak, Skyscanner, Airbnb, Hotels.com, TripAdvisor, Priceline, Agoda 또는 Google Travel에서 항공편, 호텔, 임대 상품을 열면 사이드 패널이 **이 옵션 요약**(가격과 포함 내용, 날짜, 경로 또는 위치, 객실 또는 좌석 유형, 결제 시 추가되는 수수료), **요금 및 취소 규정 설명**(변경 및 취소 기한과 수수료, 환불 가능성, 짐, 보증금), **대안과 비교**(같은 날짜에 대해 렌더링된 유사 항목 검색)를 제안합니다. 확인서나 일정 페이지에서는 **이 일정 요약**과 **주요 정보 및 기한**을 받을 수 있습니다. 모든 것은 읽기 전용입니다: WebBrain은 예약, 결제, 결제 정보 처리를 절대 하지 않으며, 표시된 가격이 변할 수 있음을 알려줍니다.
---

## 같은 패턴을, 결제 미로에서

여행 사이트는 표시 가격과 실제 가격이 벌어지고, 취소 약관의 작은 글씨가 여행을 좌우하는 곳입니다. 또한 일반 페치에 대해 봇 차단이 심하기 때문에, 모든 작업은 `read_page`로 열려 있는 탭을 읽고 유사 항목에는 `research_url`을 사용합니다 — JSON API는 없습니다. 감지는 단일 옵션, 검색 목록, 확인 페이지를 구분합니다.

## 옵션

- **이 옵션 요약**은 가격과 통화 및 포함 내용, 날짜나 시간, 경로 또는 위치, 경유지나 체크인 세부 정보, 객실 또는 좌석 유형, 리뷰 점수, 그리고 포함 항목과 유료 추가 항목 — 짐, 세금, 리조트 피 — 을 페이지에서 인용해 보고하고, 가격이 변할 수 있음을 덧붙입니다.
- **요금 및 취소 규정 설명**은 변경 및 취소 기한과 수수료, 환불 가능성, 노쇼 규정, 짐과 보증금 조건, 체크인 시간을 추출해 약관의 정확한 문구를 인용하고 명확하지 않은 부분을 표시합니다.
- **대안과 비교**는 같은 사이트에서 귀하의 날짜에 해당하는 유사 옵션을 검색하고 총 가격, 시간, 위치, 유연성을 저울질해 트레이드오프와 함께 가장 가치 있는 안을 추천합니다.

## 확인

예약 확인서나 일정에서 **이 일정 요약**은 각 구간 또는 숙박에 대해 날짜, 시간, 확인 번호, 합계를 나열하고, **주요 정보 및 기한**은 체크인 및 탑승 시간, 취소 및 변경 기한, 결제 납부일, 필요한 서류나 절차를 보여줍니다.

## 읽기 전용이며, 예약하지 않습니다

여기서 예약, 결제, 카드 입력을 하는 것은 없습니다 — 에이전트가 "예약"을 클릭하는 순간은 귀하가 의도하지 않은 순간입니다. 가격은 표시된 그대로이며 변동될 수 있다고 표시되고, 포털 루트와 유사해 보이는 호스트에는 여행 작업이 제공되지 않습니다.

## 제공 여부

Chrome과 Firefox, WebBrain 50.10.1 이후 버전. 이는 [issue #335](https://github.com/webbrain-one/webbrain/issues/335)의 여행 슬라이스입니다. 이전에 과학, 프로그래머, 학생, 법률, 의료, 금융, 특허, 채용, 부동산, 뉴스 슬라이스가 출시되었고, 다음 지원도 같은 패턴으로 계획되어 있습니다.
