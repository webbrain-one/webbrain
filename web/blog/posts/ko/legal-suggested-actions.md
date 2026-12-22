---
title: >
  법률가를 위한 WebBrain: 판결문, 소송 기록, 법령, 법안에 대한 추천 작업
slug: legal-suggested-actions
sortOrder: -303
date: 2026-12-14
readTime: 4 min read
description: >
  법원 판결문, 소송 기록, 법령 또는 법안을 열면 WebBrain의 사이드 패널이 이제 원클릭 법률 작업을 제공합니다: 사건 요약, 판례 및 유사 판결 검색, 근거로 삼은 자료 추출, 소송 기록과 기한 요약, 법령의 현행 조문 확인, 또는 법안과 그 현황 요약.
excerpt: >
  WebBrain의 추천 작업 버튼이 이제 법률 분야를 다룹니다. 판결문에서는 Summarize this case, Find precedent, Extract key citations를 받을 수 있고, 소송 기록에서는 기한 요약을, 법령과 법안에서는 현행 조문 및 현황 요약을 받을 수 있습니다 — 모두 읽기 전용이며 '법률 자문 아님' 고지를 동반합니다.
titleTag: >
  법률가를 위한 WebBrain: 판결문, 소송 기록, 법령, 법안에 대한 추천 작업 - WebBrain 블로그
ogTitle: >
  법률가를 위한 WebBrain: 사건, 소송 기록, 법령, 법안 작업
ogDescription: >
  원클릭 사건 요약, 판례 검색, 인용 추출, 소송 기록 기한, 법령 현행성, 법안 현황 — 읽기 전용, Chrome과 Firefox에서.
twitterTitle: >
  WebBrain이 이제 당신과 함께 법률을 읽습니다
twitterDescription: >
  법원 판결문, 소송 기록, 법령, 법안에 이제 원클릭 요약·판례·인용·기한·현황 작업이 제공됩니다. 읽기 전용. Chrome과 Firefox.
keywords:
  - WebBrain
  - legal
  - court opinion
  - case law
  - CourtListener
  - Google Scholar Case Law
  - Cornell LII
  - docket
  - statute
  - bill
  - precedent
  - browser agent
  - Chrome extension
tags:
  - CourtListener
  - case law
  - legal
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[이슈 #335](https://github.com/webbrain-one/webbrain/issues/335)의 네 번째 슬라이스는 법률 업무를 위한 것입니다.** CourtListener, Google Scholar Case Law, Cornell LII 또는 Justia에서 법원 판결문을 열면 사이드 패널이 **Summarize this case**, **Find precedent & similar cases**, **Extract key citations**를 제안합니다. 소송 기록은 **Summarize the docket & deadlines**를 받습니다. 법령이나 규정 — eCFR, Cornell LII, EUR-Lex, legislation.gov.uk, Legifrance — 은 **Summarize this statute & current text**를 받습니다. congress.gov의 법안은 **Summarize this bill & status**를 받습니다. 모든 것은 읽기 전용입니다: WebBrain은 문서를 제출하거나 서명하거나 페이지를 변경하지 않으며, 모든 요약에는 분명한 '법률 자문 아님' 안내가 붙습니다.
---

## 같은 패턴, 더 큰 위험

법률 페이지는 추천 작업과 잘 맞습니다. 일이 반복적이고 출처가 이미 탭에 열려 있기 때문입니다: 판결문을 읽고, 판결 취지를 추출하고, 이를 인용하는 자료를 찾고, 기한을 메모합니다. 감지는 URL 형태(법원, 판례 사이트, 법령 호스팅 사이트, 입법부)에 기반하며, 작업은 작은 모델도 실행할 수 있도록 정확한 읽기 도구의 이름을 짚어 줍니다.

## 판결문과 판례법

- **Summarize this case**는 판결문을 읽습니다(PDF 판결문은 종이 PDF와 동일한 `read_pdf` 경로를 거칩니다)와 당사자와 소송 절차 현황, 법적 쟁점, 판결 취지와 결정적 논거, 반대의견 또는 보충의견, 그리고 최종 처분을 페이지 또는 항목 참조와 함께 돌려줍니다.
- **Find precedent & similar cases**는 사건명과 인용, 쟁점을 추출한 뒤 CourtListener와 Google Scholar에서 판례법을 검색하고, 찾은 결과가 쟁점에 어떻게 관련되는지(지지, 대비, 기초가 되는 판례)에 따라 묶어 줍니다.
- **Extract key citations**는 문서가 근거로 삼는 판례, 법령, 규정을 나열하고 각각이 무엇을 뒷받침하는지 보여주며, 페이지에서 폐기, 개정 또는 폐지로 표시된 것은 표시합니다.

## 소송 기록, 법령, 법안

- CourtListener 소송 기록은 **Summarize the docket & deadlines**를 받습니다: 제출 서류와 명령의 연대기적 읽기, 현재 소송 현황, 당사자와 대리인, 다가오는 날짜를 정리하고, 소송 기록이 완전히 로드되지 않은 경우 공백을 짚어 줍니다.
- 법령과 규정은 **Summarize this statute & current text**를 받습니다: 관할과 인용, 조항이 요구하는 내용, 정의된 용어, 예외와 제재, 페이지에 적힌 시행일 또는 개정일 — 그리고 법률이 현행이라고 주장하는 대신 어떤 버전을 읽었는지 알려 줍니다.
- 법안은 **Summarize this bill & status**를 받습니다: 제목, 발의자, 입법 단계와 최근 조치, 주요 조항, 위원회 회부 내역.

## 시테이터가 없는 이유, 그리고 정직한 이유

법률 조사의 어려운 두 부분 — 이것이 여전히 유효한 법률인지, 그리고 편집 이력은 무엇인지 — 은 보통 유료 시테이터(KeyCite, Shepard's)나 이제 토큰을 요구하는 CourtListener API가 필요합니다. WebBrain은 이를 흉내 내지 않습니다. 판례 작업은 브라우저가 렌더링한 판례법 검색을 사용하며, 프롬프트는 이후 처리를 검증하지 않았고 법령의 현행성을 독립적으로 확인하지 않았다고 분명히 말합니다. 모든 요약에는 **법률 자문 아님** 표기가 붙습니다.

## 읽기 전용, 그리고 안전

무엇도 문서를 제출하지 않고, 서명하지 않고, 폼을 보내지 않고, 페이지를 편집하지 않습니다. 법률 실행은 Ask 모드에 머무르며, 읽은 모든 것은 신뢰할 수 없는 콘텐츠로 취급되므로, 명령문을 숨긴 준비서면이나 판결문이 에이전트를 조종할 수 없습니다.

## 사용 가능 환경

Chrome과 Firefox, WebBrain 50.9.0 이후 버전에서 사용할 수 있습니다. 이는 [이슈 #335](https://github.com/webbrain-one/webbrain/issues/335)의 법률 슬라이스입니다. 과학, 개발자, 학생 슬라이스는 그보다 먼저 출시되었고, 금융, 의료, 특허는 같은 패턴으로 다음에 계획되어 있습니다.
