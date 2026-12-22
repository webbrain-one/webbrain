---
title: >
  WebMCP: AI 에이전트를 위한 도구로서의 웹사이트, 그리고 우리가 흥분하는 이유
slug: webmcp-integration
sortOrder: -5
date: 2026-07-14
readTime: 5 min read
description: >
  WebMCP는 웹사이트가 AI 에이전트에게 구조화된 도구를 노출할 수 있게 합니다. Google의 Gemini-in-Chrome 팀과의 대화가 우리를 통합으로 이끌고 있고, 우리는 그 어느 때보다 흥분되어 있습니다.
excerpt: >
  새로운 브라우저 표준으로 웹사이트는 AI 에이전트를 스크린샷에 눈 가늘게 뜨게 강요하는 대신 행동 메뉴를 내밀 수 있습니다. GitHub 이슈 하나가 WebBrain이 웹과 작동하는 방식을 바꿀 수 있는 대화를 촉발했습니다.
titleTag: >
  WebMCP: AI 에이전트를 위한 도구로서의 웹사이트, 그리고 우리가 흥분하는 이유 - WebBrain 블로그
ogTitle: >
  WebMCP: AI 에이전트를 위한 도구로서의 웹사이트, 그리고 우리가 흥분하는 이유
ogDescription: >
  WebMCP는 웹사이트가 AI 에이전트에게 구조화된 도구를 노출할 수 있게 합니다. Google의 Gemini-in-Chrome 팀과의 대화가 우리를 통합으로 이끌고 있습니다.
twitterTitle: >
  WebMCP + WebBrain: 에이전틱 웹에 대한 기대
twitterDescription: >
  WebMCP는 웹사이트가 AI 에이전트에게 구조화된 도구를 노출할 수 있게 합니다. Google의 Gemini-in-Chrome 팀과의 GitHub 대화가 WebBrain의 웹 상호작용 방식을 다시 생각하게 만듭니다.
keywords:
  - WebMCP
  - browser agent
  - AI agent tools
  - WebBrain
  - Model Context Protocol
  - agentic web
  - W3C standard
  - web automation
tags:
  - WebMCP
  - MCP
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

지금 AI 에이전트가 웹사이트와 상호작용하는 모습을 지켜보면 터무니없는 장면을 보게 됩니다: 수십억 파라미터의 모델이 스크린샷을 가늘게 뜬 눈으로 들여다보고, 어떤 파란 사각형이 제출 버튼인지 추측하고, DOM 요소를 긁어모으고, 마지막 새로고침 이후 아무것도 움직이지 않았기를 바라고 있습니다. 작동하긴 합니다, 어찌어찌. 하지만 이는 서예가에게 편지를 불러주며 글자마다의 형태를 설명하는 것과 같습니다.

더 나은 방법이 있고, 그것은 브라우저에 오고 있습니다.

## WebMCP란?

[WebMCP](https://github.com/webmachinelearning/webmcp)는 Google과 Microsoft 엔지니어가 공동 작성하고 W3C의 Web Machine Learning Community Group을 통해 인큐베이션된 제안된 웹 표준으로, 웹사이트가 브라우저에서 실행되는 AI 에이전트에게 직접 구조화된 "도구"를 노출할 수 있게 합니다.

에이전트가 페이지의 UI를 역공학해 검색, 필터, 예약, 구매 방법을 알아내려 하는 대신, 페이지 자체가 무엇을 할 수 있는지 선언합니다: 여기 도구들이 있고, 여기 입력값이 있고, 여기 출력값이 있다고. 에이전트는 메뉴를 읽고 함수를 호출합니다. 스크린샷 없음. 추측 없음. 사이트가 리디자인을 출시할 때마다 깨지는 취약한 CSS 선택자도 없음.

API 표면은 깔끔합니다. 페이지는 `document.modelContext.registerTool()`을 통해 도구를 등록합니다 — 이름, 설명, JSON Schema 입력 정의를 갖춘 JavaScript 함수들입니다. 에이전트는 이를 발견하고, 사용자의 의도를 올바른 도구와 매칭하고, 호출합니다. 브라우저가 전체 과정을 중재합니다.

## Origin Trial

WebMCP는 2026년 초 Chrome 146 Canary에 출시되었고, 2026년 6월 현재 Chrome 149에는 열린 [Origin Trial](https://developer.chrome.com/origintrials/#/register_trial/4163014905550602241)이 있습니다. 사양은 여전히 Community Group Draft로 — 아직 W3C 공식 표준화 트랙에 오르지는 않았지만 — 방향은 분명합니다. Angular에는 실험적 지원이 있습니다. Cloudflare Browser Run은 이를 지원합니다. 생태계가 움직이고 있습니다.

초기 벤치마크는 스크린샷 기반 에이전트 상호작용과 비교해 연산 오버헤드가 약 67% 감소함을 보여줍니다. 토큰 사용량은 극적으로 줄어 — 어떤 추정에 따르면 픽셀 기반 접근 방식보다 89% 더 효율적입니다. 이는 미미한 개선이 아닙니다. 이는 실제로 도움을 줄 수 있는 로컬 모델과, 버튼 하나를 클릭하기 전에 컨텍스트에 묻혀 버리는 모델 사이의 차이입니다.

## WebBrain에 이것이 중요한 이유

WebBrain은 DOM과 접근성 트리를 읽습니다. 스크린샷을 찍지 않습니다. 이것만으로 우리는 픽셀 기반 에이전트보다 나은 위치에 있지만, 근본적인 문제는 여전히 남아 있습니다: 페이지는 사람의 눈을 위해 설계되었지, 어떤 요소와 상호작용할지 알아내려는 언어 모델을 위해 설계된 것이 아니라는 점입니다.

WebMCP는 이 방정식을 바꿉니다. 페이지가 자신의 역량을 구조화된 도구로 노출한다면, 우리의 플래너 모델은 행동하기 위해 모호한 UI 상태를 해석할 필요가 없습니다 — 올바른 도구를 고르고 매개변수를 채우기만 하면 됩니다. 이는 더 빠르고, 더 저렴하고, 더 신뢰할 수 있으며, 더 안전합니다. 에이전트가 페이지의 모든 요소에 대해 자유재량으로 행동하는 대신 정의된 표면 안에서 작동하기 때문입니다.

## 모든 것을 시작하게 한 대화

7월 8일, WebMCP와 Gemini-in-Chrome 팀 뒤의 추진력 중 하나인 [Dominic Farolino](https://github.com/domfarolino)가 우리 저장소에 [issue #305](https://github.com/webbrain-one/webbrain/issues/305)를 열었습니다. 제안은 단순했습니다: WebBrain은 Chrome DevTools Protocol을 통해 WebMCP 도구를 찾고 이를 모델의 컨텍스트에 로드할 수 있으며, 그러면 에이전트가 무언가를 시도하기 전에 페이지가 무엇을 할 수 있는지 구조화된 그림을 가질 수 있다는 것이었습니다.

우리가 사랑하는 바로 그런 대화입니다. 브라우저 플랫폼에 깊은 경험을 가진 외부 팀이 WebBrain을 보며 묻고 있습니다: 이것을 더 잘 작동하게 하려면 어떻게 할까? 통합은 단순할 수 있습니다 — CDP로 도구를 발견하고, 플래너에게 제시하고, 모델로 하여금 선택하게 하는 것 — 하지만 그 함의는 중대합니다. 이는 WebBrain이 두 수준으로 작동할 수 있음을 의미합니다: 다른 것이 아무것도 없을 때 DOM을 읽는 범용 폴백과, 페이지가 선언된 도구를 제공할 때 그것을 사용하는 빠른 길.

우리는 이것에 대해 흥분되어 있습니다. 진심으로.

## 초대

생태계의 서로 다른 구석에서 온 사람들이 충돌하면 이런 일이 벌어집니다. Dominic은 Google에서 브라우저 네이티브 AI를 만들고 있습니다. 우리는 로컬 퍼스트 브라우저 에이전트를 만들고 있습니다. WebMCP는 그들 사이의 다리이며, 그 세계에서 누군가 우리에게 손을 내밀었다는 사실은 우리가 모두 같은 문제를 다른 각도에서 풀고 있음을 말해줍니다.

이런 충돌을 더 많이 원합니다.

브라우저 에이전트와 인접한 무언가를 만들고 계신다면 — 브라우저 확장 프로그램이든, 로컬 모델이든, 접근성 도구가든, MCP 서버든, 웹 자동화에 의존하는 제품이든 — 와서 이야기를 나눕시다. 이슈를 열고, 논의를 시작하고, "faydali" 아이디어를 공유하세요: 유용한 것, 이상한 것, 잊을 수 없는 것들을.

에이전틱 웹은 저절로 지어지지 않을 것입니다. 하지만 퍼즐의 서로 다른 조각을 가진 충분한 수의 사람들이 서로 메모를 맞춰보기 시작한다면, 어쩌면 저절로 지어질지도 모릅니다.

[GitHub의 대화에 참여하세요](https://github.com/webbrain-one/webbrain/issues/305) — 가장 대담한 아이디어를 가져오세요.
