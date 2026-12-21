---
title: >
  WebBrain이 큐를 처리합니다: 지원 티켓용 추천 작업
slug: support-suggested-actions
sortOrder: -311
date: 2026-12-14
readTime: 4 min read
description: >
  Zendesk, Intercom, Freshdesk 또는 Help Scout에서 지원 티켓을 열면 WebBrain의 사이드 패널이 이제 원클릭 작업을 제공합니다: 티켓과 다음 단계 요약, 답변 초안 작성, 신고된 오류에 대한 도움말 센터 검색.
excerpt: >
  WebBrain의 추천 작업 알약이 이제 지원/헬프데스크 분야를 다룹니다. 에이전트 티켓에서 "이 티켓과 다음 단계 요약", "답변 초안 작성(텍스트만)", "도움말 센터 검색"을 사용할 수 있습니다 — 읽기 전용이며, 티켓을 대신 보내거나 배정하거나 닫지 않습니다.
titleTag: >
  지원 티켓용 추천 작업: Zendesk, Intercom, Freshdesk - WebBrain 블로그
ogTitle: >
  WebBrain이 지원 큐를 처리합니다: 티켓 요약, 답변, 도움말 센터 검색
ogDescription: >
  Zendesk, Intercom, Freshdesk, Help Scout에서 다음 단계가 포함된 원클릭 티켓 요약, 답변 초안, 도움말 센터 조회 — 읽기 전용, Chrome과 Firefox 지원.
twitterTitle: >
  WebBrain이 이제 지원 큐를 처리합니다
twitterDescription: >
  Zendesk, Intercom, Freshdesk, Help Scout 티켓에 원클릭 요약, 답변 초안, 도움말 센터 검색 작업이 추가되었습니다. 읽기 전용. Chrome과 Firefox.
keywords:
  - WebBrain
  - support
  - helpdesk
  - Zendesk
  - Intercom
  - Freshdesk
  - Help Scout
  - ticket
  - knowledge base
  - browser agent
  - Chrome extension
tags:
  - support
  - Zendesk
  - Intercom
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335)의 마지막 조각은 지원 팀을 위한 것입니다.** Zendesk, Intercom, Freshdesk 또는 Help Scout에서 티켓을 열면 사이드 패널이 **이 티켓과 다음 단계 요약** —고객의 문제, 환경, 이미 시도된 사항, 현재 상태, 그리고 단 하나의 다음 작업—, **답변 초안 작성** —마지막 메시지에 답하되 보내지는 않음—, **도움말 센터 검색** —정확한 오류나 증상 검색— 을 제공합니다. 모두 읽기 전용입니다: WebBrain은 티켓을 보내거나, 배정하거나, 태그를 붙이거나, 닫지 않으며, 요약 전에 대화 전체를 읽습니다.
---

## 같은 패턴을, 티켓 큐에서

티켓은 분류(triage)를 원하는 긴 스레드이며, 해결책은 종종 회사의 도움말 센터에 이미 있습니다. 주요 에이전트 콘솔에서의 감지는 URL 기반으로 이루어지며, 실제 티켓 경로로 제한되어 대시보드와 받은 편지함 목록이 단일 대화로 오인되지 않습니다. 작업은 `read_page`로 열려 있는 티켓을 읽고, 지식 베이스에는 `research_url`을 사용합니다.

## 얻을 수 있는 것

- **이 티켓과 다음 단계 요약**은 대화 전체를 읽고 문제, 계정 및 환경 세부 정보, 시도된 사항, 현재 상태, 그리고 단 하나의 다음 작업을 제공합니다 — 핵심 메시지를 인용하면서.
- **답변 초안 작성**은 고객의 마지막 메시지에 대한 간결하고 정중한 답변을 작성해 텍스트로 보여줍니다. 요청하지 않는 한 입력창에 타이핑하거나 보내지 않습니다.
- **도움말 센터 검색**은 티켓에서 제품과 정확한 오류나 증상을 추출해 회사 도움말 센터를 조사한 뒤, 가장 관련성 높은 기사를 링크와 짧은 답변과 함께 보고합니다.

## 읽기 전용, 큐를 건드리지 않습니다

보내기, 배정, 태그, 닫기가 전혀 일어나지 않습니다. 지원 담당자가 답변의 주도권을 유지하고, WebBrain은 스레드를 읽고, 텍스트를 초안하고, 기사를 찾기만 합니다 — 실제 판단 전에 시간을 잡아먹는 부분들입니다.

## 제공 환경

Chrome과 Firefox, WebBrain 50.10.1 이후 버전. 이로써 [issue #335](https://github.com/webbrain-one/webbrain/issues/335)의 첫 물결 분야가 마무리됩니다: 과학, 프로그래머, 학생, 법률, 의료, 금융, 특허, 채용, 부동산, 여행, 그리고 이제 지원 — 각각 동일한 패턴, 페이지 감지, 도구 지정, 읽기 전용 유지.
