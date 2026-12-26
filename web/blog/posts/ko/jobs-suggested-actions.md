---
title: >
  WebBrain이 채용 공고를 읽습니다: Indeed, Greenhouse, Lever, Workday, LinkedIn용 추천 작업
slug: jobs-suggested-actions
sortOrder: -307
date: 2026-12-14
readTime: 4 min read
description: >
  Indeed, Greenhouse, Lever, Workday, LinkedIn Jobs 또는 Glassdoor에서 채용 공고를 열면 WebBrain의 사이드 패널이 원클릭 작업을 제공합니다: 채용 공고를 요약하여 저장된 프로필과 비교하기, 급여 및 요건 추출하기, 맞춤형 지원서 초안 작성하기, 채용 공고 목록 순위 매기기, 또는 기업 조사하기.
excerpt: >
  WebBrain의 추천 작업 알약이 이제 채용/리크루팅 분야를 다룹니다. 공고 페이지에서는 Summarize this job & match to me, Extract salary/requirements/benefits, Draft a tailored application을 얻을 수 있고, 사이트의 목록에서는 Rank these listings, 기업 또는 리뷰 페이지에서는 Research this company를 얻을 수 있습니다 — 모두 읽기 전용이며, 대신 지원하지 않습니다.
titleTag: >
  채용 공고 및 기업 페이지용 추천 작업 — WebBrain 블로그
ogTitle: >
  WebBrain이 채용 공고를 읽습니다: 매칭, 급여, 지원서, 기업 조사
ogDescription: >
  프로필과 매칭되는 원클릭 채용 공고 요약, 급여 및 요건 추출, 맞춤형 지원서 초안, 공고 순위 매기기, 기업 조사 — 읽기 전용, Chrome과 Firefox에서.
twitterTitle: >
  WebBrain이 이제 채용 공고를 읽습니다
twitterDescription: >
  Indeed, Greenhouse, Lever, Workday, LinkedIn Jobs, Glassdoor의 공고에 이제 원클릭 매칭, 급여/요건, 지원서 초안, 기업 조사 작업이 제공됩니다. 읽기 전용. Chrome과 Firefox.
keywords:
  - WebBrain
  - jobs
  - recruiting
  - Indeed
  - Greenhouse
  - Lever
  - Workday
  - LinkedIn Jobs
  - Glassdoor
  - job application
  - salary
  - browser agent
  - Chrome extension
tags:
  - jobs
  - recruiting
  - LinkedIn
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335)의 여덟 번째 슬라이스는 취업 준비생을 위한 것입니다.** Indeed, Greenhouse, Lever, Workday, LinkedIn Jobs 또는 Glassdoor에서 공고를 열면 사이드 패널이 **Summarize this job & match to me**를 제안합니다 — 직무와 요건을 읽고 저장된 프로필과 비교하여 어디가 맞고 어디가 맞지 않는지 짚어줍니다 — 그리고 **Extract salary, requirements & benefits**, 양식을 채우지 않고 경험을 상대방의 표현에 맞춰 연결하는 **Draft a tailored application**도 제공합니다. 사이트의 채용 목록이나 검색 페이지에서는 **Rank these listings for me**, 기업 또는 리뷰 페이지에서는 **Research this company**를 얻을 수 있습니다. 모든 것은 읽기 전용입니다: WebBrain은 사용자를 대신해 지원, 제출, 팔로우, 메시지 발송을 결코 하지 않습니다.
---

## 같은 패턴을, 취업 활동에서

채용 공고는 자신과 대조하고 싶은 요건으로 가득한 페이지이고, 채용 사이트는 분류하고 싶은 목록입니다. 주요 applicant tracking 사이트와 LinkedIn에서 감지는 URL 형태 기반으로 이루어지며, 모든 작업은 열려 있는 탭을 읽습니다 — 이 사이트들은 단순 fetch에 대해 봇 게이트로 막혀 있으므로, 읽기를 브라우저 세션이 한다는 것이 핵심입니다.

## 단일 공고

- **Summarize this job & match to me**는 직무, 회사, 위치 및 근무 형태, 경력 수준, 필수 요건과 우대 요건을 명시한 뒤 저장된 프로필과 비교하여 갭을 나열합니다.
- **Extract salary, requirements & benefits**는 급여 범위와 통화(또는 미기재 여부)를 추출하고, 필요한 기술과 경험, 학력, 복리후생과 주식 보상, 지원 절차나 마감일을 공고의 원문 표현을 인용하여 정리합니다.
- **Draft a tailored application**은 공고의 키워드를 사용해 경험을 상대방의 요건에 연결하는 짧은 커버 레터와 이력서 항목 몇 개를 작성합니다 — 텍스트로만. 사용자가 요청하지 않는 한 양식에 입력하거나 제출하지 않습니다.

## 목록, 또는 기업

- 사이트의 채용 목록이나 검색 페이지에서 **Rank these listings for me**는 보이는 공고를 프로필 적합성, 직무명, 위치/근무 형태, 급여를 기준으로 분류하고, 중복과 에이전시의 재게시를 표시합니다.
- LinkedIn 기업 페이지나 Glassdoor 리뷰에서 **Research this company**는 회사의 사업 내용, 규모와 펀딩, 문화와 대표적인 인용이 담긴 리뷰 평판, 면접에서 파고들어야 할 점을 요약합니다.

LinkedIn의 `/in/` 프로필 페이지는 기존 **Research this person** 작업을 유지하므로, 사람과 채용이 충돌하지 않습니다.

## 설계상 읽기 전용

여기서는 무엇도 지원, 제출, 팔로우, 메시지 발송을 하지 않습니다. 지원서는 사용자가 편집할 수 있는 초안입니다. 채용 지원서를 자동 제출하는 에이전트는 기능이 아니라 부담이기 때문입니다.

## 제공 환경

Chrome과 Firefox, WebBrain 50.10.1 이후 버전에서 사용 가능합니다. 이것은 [issue #335](https://github.com/webbrain-one/webbrain/issues/335)의 채용 슬라이스입니다. 과학, 프로그래머, 학생, 법률, 의료, 금융, 특허 슬라이스가 그보다 먼저 출시되었고, 부동산, 뉴스, 여행, 지원이 같은 패턴으로 다음에 계획되어 있습니다.
