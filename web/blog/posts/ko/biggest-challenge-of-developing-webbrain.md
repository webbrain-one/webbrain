---
title: >
  WebBrain 개발에서 가장 큰 도전
slug: biggest-challenge-of-developing-webbrain
sortOrder: -410
date: 2026-10-19
readTime: 2 min read
description: >
  모델 다양성과 끊임없이 변하는 웹사이트: 크든 작든 모든 LLM과 여러 브라우저에서 동작하는 브라우저 에이전트를 만드는 것이 WebBrain에서 가장 어려운 문제인 이유.
excerpt: >
  가장 어려운 문제가 무엇이냐는 질문을 자주 받습니다. 답은 두 가지입니다. 모든 모델 — 아주 작은 모델까지 — 을 지원하는 것, 그리고 멈추지 않고 변하는 웹사이트에 대응하는 것.
titleTag: >
  WebBrain 개발에서 가장 큰 도전 - WebBrain 블로그
ogTitle: >
  WebBrain 개발에서 가장 큰 도전
ogDescription: >
  Claude for Chrome과 달리, WebBrain은 모든 모델 — 크고 작고 아주 작은 것까지 — 과 여러 브라우저에서, 계속 진화하는 사이트 위에서 동작해야 합니다. 그것이 도전입니다.
twitterTitle: >
  WebBrain 개발에서 가장 큰 도전
twitterDescription: >
  모든 모델을, 아주 작은 모델까지 포함해, 여러 브라우저에서 — 몇 주마다 변하는 사이트에서 — 지원하는 것은 우리 가장 어려운 문제입니다.
keywords:
  - WebBrain
  - browser agent
  - model diversity
  - tiny models
  - LLM quirks
  - cross-browser
  - web automation
  - challenge
tags:
  - model diversity
  - tiny models
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **자주 받는 질문: WebBrain 개발에서 가장 큰 도전은 무엇인가?** 답은 두 부분으로 나뉘며, 서로를 증폭시킵니다.
---

첫 부분은 모델 다양성입니다. 하나의 모델과 하나의 브라우저에 맞춰진 Claude for Chrome과 달리, WebBrain은 모든 모델 — 크고 작은 것, 아주 작은 것까지 — 과 함께 동작해야 합니다. 그것만으로도 도전입니다. LLM마다 고유의 버릇이 있어, 어떤 것은 과도하게 추론하고, 어떤 것은 단계를 건너뛰고, 어떤 것은 그럴듯하지만 존재하지 않는 CSS 선택자를 환각합니다. 그래서 우리는 여러 브라우저에서 모든 모델과 함께 동작하도록 노력합니다.

두 부분은 웹사이트가 끊임없이 진화한다는 점입니다. 한 사이트에 대해 예외 규칙을 하나 작성했다고 몇 달간 유지되리라 기대할 수 없습니다. 운이 좋으면 몇 주간 작동하다가, 리디자인, 이름이 바뀐 클래스, 새 동의 창이 그것을 무너뜨립니다. 오늘의 웹에 하드코딩된 에이전트는 이미 늙어가고 있습니다.

그것이 도전입니다. 모델을 하나 추가할 때마다 버릇은 곱으로 늘고, 운영되는 매주마다 가정은 깎여 나갑니다. 두 축 모두에서 움직이는 과녁입니다.

하지만 우리는 이것을 사랑합니다. 그리고 계속할 것입니다.

태그: #WebBrain #BrowserAgent #TinyModels #LLMQuirks #CrossBrowser #WebAutomation
