---
title: >
  WebBrain이 매물을 안내합니다: 부동산 포털용 추천 작업
slug: real-estate-suggested-actions
sortOrder: -308
date: 2026-12-14
readTime: 4 min read
description: >
  Zillow, Redfin, Realtor, Rightmove, Idealista, Hepsiemlak 또는 Sahibinden에서 부동산 매물을 열면 WebBrain의 사이드 패널이 이제 원클릭 부동산 작업을 제공합니다: 매물 요약, 가치 추정 및 위험 신호 표시, 인근 매물과 비교, 또는 여러 매물의 검색 결과 순위 매기기.
excerpt: >
  WebBrain의 추천 작업 알약이 이제 부동산 버티컬을 다룹니다. 매물에서는 이 매물 요약, 가치 추정 및 위험 신호 표시, 인근 매물과 비교를 받고, 포털의 검색 페이지에서는 이 매물들을 나를 위해 순위 매기기를 받습니다 — 모두 읽기 전용이며, 대신 에이전트에게 연락하지 않습니다.
titleTag: >
  WebBrain이 매물을 안내합니다: 부동산 포털용 추천 작업 - WebBrain 블로그
ogTitle: >
  WebBrain이 부동산 매물을 읽습니다: 요약, 가치, 위험 신호, 비교 매물
ogDescription: >
  Zillow, Redfin, Rightmove, Idealista, Hepsiemlak 등에서 원클릭 매물 요약, 가치 및 위험 신호 판독, 인근 비교 매물, 매물 순위 매기기 — 읽기 전용, Chrome과 Firefox에서.
twitterTitle: >
  WebBrain이 이제 부동산 매물을 읽습니다
twitterDescription: >
  Zillow, Redfin, Rightmove, Idealista, Hepsiemlak, Sahibinden 매물에 이제 원클릭 요약, 가치/위험 신호, 비교 매물, 순위 매기기 작업이 제공됩니다. 읽기 전용. Chrome과 Firefox.
keywords:
  - WebBrain
  - real estate
  - Zillow
  - Redfin
  - Realtor
  - Rightmove
  - Zoopla
  - Idealista
  - Hepsiemlak
  - Sahibinden
  - listing
  - browser agent
  - Chrome extension
tags:
  - real estate
  - Zillow
  - Rightmove
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335)의 아홉 번째 슬라이스는 집 찾기를 위한 것입니다.** Zillow, Redfin, Realtor, Trulia, Rightmove, Zoopla, Idealista, SeLoger, Hepsiemlak, Sahibinden 또는 Emlakjet에서 매물을 열면 사이드 패널이 **이 매물 요약** (가격, 침실과 욕실 수, 면적, 특징, 가격 이력과 수수료, 페이지에서 인용), **가치 추정 및 위험 신호 표시** (가격 이력, 단위면적당 가격, 상태와 비용 관련 유의점, 그리고 확인할 사항), **인근 매물과 비교** (같은 포털에서 렌더링된 비교 매물 검색)를 제공합니다. 포털의 검색 또는 카테고리 페이지에서는 **이 매물들을 나를 위해 순위 매기기**를 받습니다. 모든 것은 읽기 전용입니다. WebBrain은 대신 에이전트에게 연락하거나, 견학을 예약하거나, 아무것도 변경하지 않으며, 가치 판독은 감정이 아니라고 표시됩니다.
---

## 가장 큰 구매에서도 같은 패턴

포털은 정보 밀도가 높고 지역별이며, 평범한 fetch에는 대부분 봇 차단이 걸려 있습니다 — 그래서 작업들은 JSON API가 아니라 `read_page`로 열려 있는 탭을 읽고, 비교 매물에는 `research_url`을 사용합니다. 감지는 미국, 영국, EU, 튀르키예 포털에서 URL 형태에 기반하며, 단일 매물과 검색 페이지를 구분해 적절한 기능을 제공합니다.

## 단일 매물

- **이 매물 요약**은 호가 및 통화, 부동산 유형, 침실과 욕실 수, 건물 및 대지 면적, 위치, 준공연도, 주요 특징, 매물 등록 경과와 가격 변동, 표시되는 HOA 관리비·세금·기타 비용을 숫자를 인용해 보고합니다.
- **가치 추정 및 위험 신호 표시**는 호가를 가격 이력과 단위면적당 가격과 비교하고, 장기 매물 보유, 반복적인 인하, 점유 또는 상태 관련 유의점, 특별 부과금을 표시하며, 직접 또는 기록으로 확인해야 할 사항을 나열합니다. 이는 대략적인 판독이지, 감정 평가가 아닙니다.
- **인근 매물과 비교**는 주소, 가격, 면적, 유형을 가져와 포털에서 가까운 비교 매물을 검색한 뒤, 호가가 높게, 적절하게, 아니면 낮게 보이는지 알려줍니다 — 공식 감정은 아닙니다.

## 여러 매물의 검색

포털의 검색 또는 카테고리 페이지에서 **이 매물들을 나를 위해 순위 매기기**는 보이는 매물을 저장한 조건(가격, 면적, 침실/욕실, 지역, 통근)에 대한 적합도에 따라 분류하고, 오래되었거나 중복된 항목을 표시하며, 먼저 볼 매물을 권합니다.

## 읽기 전용, 그리고 한계를 분명히

어떤 것도 에이전트에게 연락하거나, 문의를 보내거나, 견학을 예약하지 않습니다. 가격과 가치 판독은 대략적인 판독이며 금융 조언이 아니라고 표시되고, 포털 루트나 유사한 호스트에는 부동산 작업이 제공되지 않습니다.

## 제공 범위

Chrome과 Firefox, WebBrain 50.10.1 이후 버전. 이는 [issue #335](https://github.com/webbrain-one/webbrain/issues/335)의 부동산 슬라이스입니다. 과학, 프로그래머, 학생, 법률, 의료, 금융, 특허, 채용 슬라이스가 이에 앞서 출시되었고, 뉴스, 여행, 지원이 같은 패턴으로 다음에 계획되어 있습니다.
