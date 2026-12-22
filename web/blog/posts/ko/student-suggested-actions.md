---
title: >
  WebBrain으로 공부하기: 강의, Wikipedia, LMS 대시보드, 강의 동영상용 추천 작업
slug: student-suggested-actions
sortOrder: -302
date: 2026-12-14
readTime: 4 min read
description: >
  Khan Academy 강의, Wikipedia 문서, Coursera 또는 MIT OCW 페이지, 또는 당신의 Canvas/Classroom 대시보드를 열면 WebBrain 사이드 패널이 이제 원클릭 학습 작업을 제공합니다: 쉽게 설명하기, 플래시카드 만들기, 셀프 퀴즈, 마감 과제와 성적 요약, 학습 계획 세우기, 강의 동영상을 플래시카드로 변환하기.
excerpt: >
  WebBrain의 추천 작업 알약이 이제 학생 버티컬을 지원합니다. 강의와 Wikipedia 문서에서는 쉽게 설명하기, 플래시카드 만들기, 퀴즈 내기를 받고; Google Classroom, Canvas, Schoology, D2L, Blackboard에서는 마감 과제와 성적 요약과 학습 계획 세우기를; 강의 동영상에는 이 강의에서 플래시카드를 얻습니다 — 모두 읽기 전용입니다.
titleTag: >
  WebBrain으로 공부하기: 강의, Wikipedia, LMS 대시보드, 강의 동영상용 추천 작업 - WebBrain 블로그
ogTitle: >
  학생용 WebBrain: 설명, 플래시카드, 퀴즈, 학습 계획
ogDescription: >
  원클릭 쉬운 설명, 플래시카드, 자기 퀴즈, LMS 마감과 성적 요약, 학습 계획, 강의 플래시카드 — Chrome과 Firefox에서.
twitterTitle: >
  WebBrain이 이제 공부를 돕습니다
twitterDescription: >
  Khan, Wikipedia, Coursera, MIT OCW, Google Classroom, Canvas, D2L, 강의 동영상이 이제 원클릭 설명·플래시카드·퀴즈·학습 계획 작업을 지원합니다. Chrome과 Firefox.
keywords:
  - WebBrain
  - students
  - Khan Academy
  - Wikipedia
  - Coursera
  - edX
  - MIT OpenCourseWare
  - Google Classroom
  - Canvas
  - flashcards
  - study plan
  - browser agent
  - Chrome extension
tags:
  - Khan Academy
  - Wikipedia
  - Google Classroom
  - Canvas
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[이슈 #335](https://github.com/webbrain-one/webbrain/issues/335)의 세 번째 슬라이스는 학생들을 위한 것입니다.** Khan Academy 강의, Wikipedia 문서, Coursera 또는 MIT OpenCourseWare 페이지를 열면 사이드 패널이 **쉽게 설명하기**, **플래시카드 만들기**, **퀴즈 내기**를 제안합니다. Google Classroom, Canvas, Schoology, D2L 또는 Blackboard 대시보드를 열면 **마감 과제와 성적 요약**과 **학습 계획 세우기**를 얻습니다. 녹화된 강의를 보고 계신가요? **이 강의에서 플래시카드**는 전사문을 카드로 만듭니다. 그 어떤 것도 당신의 답을 쓰지 않고, 과제를 제출하지 않고, 페이지를 바꾸지 않습니다 — 모든 작업은 읽기 전용입니다.
---

## 같은 패턴을 학습에 겨누다

연구자용과 프로그래머용 슬라이스에서 확인된 것은, 추천 작업이란 결국 이것이라는 점입니다: URL로 페이지를 알아보고, 그 페이지에서 사람이 가장 하고 싶어 할 일을 고르고, 쓸 도구를 정확히 이름으로 지정한 프롬프트를 모델에 넘기는 것. 학생의 경우 도구는 거의 언제나 이미 기본 제공되는 것들입니다 — 강의에는 `read_page`, 읽을 자료에는 `read_pdf`, 강의에는 `read_youtube_transcript` — 그래서 이 버티컬은 외부 API가 아예 필요 없습니다. 그래서 지금까지 중 가장 저렴하고 가장 위험이 낮은 슬라이스입니다.

## 강의와 문서

Khan Academy, Coursera, edX, MIT OpenCourseWare, Brilliant, Udacity의 강의 페이지와 Wikipedia 문서에서:

- **쉽게 설명하기**는 그 개념을 평이한 말로, 구체적인 비유를 곁들어 다시 가르치고, 페이지가 이미 안다고 가정하는 선행 용어를 정의하며, 기억할 만한 두세 가지로 마무리합니다.
- **플래시카드 만들기**는 기본에서 어려운 순서로 10-15개의 문답 쌍을 만들어 Anki나 종이에 바로 붙일 수 있게 합니다.
- **퀴즈 내기**는 기억과 적용 문제 6-10개를 쓰고 정답은 문제 **아래에** 둡니다, 몰래 보기 전에 실제로 스스로 시험해 볼 수 있도록.

## 당신의 LMS 대시보드

Google Classroom, Canvas/Instructure, Schoology, D2L/Brightspace, Blackboard에서:

- **마감 과제와 성적 요약**은 보이는 과제, 날짜, 성적을 읽고 지연되었거나 위험한 것을 표시합니다.
- **학습 계획 세우기**는 그 마감들을 하루 단위의 일정으로 바꾸고, 분량이 크고 성적이 낮은 일을 먼저 배치하며, 확정하기 전에 하루 몇 시간을 쓸 수 있는지 묻습니다.

## 강의 동영상

녹화된 강의에는 **이 강의에서 플래시카드**가 붙습니다. `read_youtube_transcript`로 전사문을 가져와 같은 Q&A 덱으로 만드는 작업으로, 기존 *이 동영상 요약하기*와 나란히 놓입니다. 동영상에 전사문이 없으면 지어내는 대신 그렇게 알려줍니다.

## 의도적으로 읽기 전용

모든 학생 작업은 Ask 모드로 실행되며 절대 제출하지 않고, 클릭하지 않고, 입력하지 않고, 페이지를 바꾸지 않습니다 — 퀴즈를 *당신 대신* 풀거나 과제에서 Submit을 누르는 에이전트는 당신이 가장 원치 않는 것이니까요. 설명하고, 연습시키고, 계획합니다. 배우는 건 당신이 합니다.

## 제공 범위

Chrome과 Firefox, WebBrain 50.9.0 이후 버전. 이는 [이슈 #335](https://github.com/webbrain-one/webbrain/issues/335)의 학생용 슬라이스이며, 연구자용과 프로그래머용 슬라이스는 그보다 먼저 출시됐습니다. 법률, 금융, 의료, 특허가 같은 패턴으로 다음에 계획되어 있습니다.
