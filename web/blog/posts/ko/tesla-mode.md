---
title: >
  Vision 모드(일명 "Tesla" 모드) 소개: 시각만으로 움직이는 WebBrain
slug: tesla-mode
sortOrder: -430
date: 2026-10-28
readTime: 3 min read
description: >
  Vision 모드(일명 "Tesla" 모드)는 WebBrain이 시각만으로 행동하게 합니다. 카메라로 달리는 Tesla처럼, WebBrain의 Act 실행은 페이지를 스크린샷으로만 보고 마우스와 키보드로 조작합니다. 끄면 WebBrain은 페이지의 접근성 트리를 더해 Waymo처럼 동작합니다.
excerpt: >
  Vision 모드(일명 "Tesla" 모드)는 Act 실행이 페이지를 스크린샷 너머로 보게 합니다. 카메라만으로 달리는 차처럼요. 끄면 WebBrain은 페이지 구조도 읽으며 Waymo처럼 동작합니다.
titleTag: >
  Vision 모드 소개 - WebBrain 블로그
ogTitle: >
  Vision 모드(일명 "Tesla" 모드) 소개
ogDescription: >
  WebBrain의 Vision 모드(일명 "Tesla" 모드): 입력은 스크린샷, 출력은 마우스와 키보드. 끄면 접근성 트리를 추가 센서로 쓰는 Waymo처럼 동작합니다.
twitterTitle: >
  WebBrain에 등장한 Vision 모드
twitterDescription: >
  시각만(일명 "Tesla" 모드), 카메라로 달리는 Tesla처럼. 끄면 Waymo 방식: 스크린샷에 페이지의 접근성 트리를 더합니다.
keywords:
  - WebBrain
  - Tesla mode
  - vision mode
  - browser agent
  - computer use
  - screenshots
  - accessibility tree
  - vision language model
tags:
  - Tesla mode
  - vision mode
  - computer use
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Vision 모드(일명 "Tesla" 모드)는 웹을 픽셀로만 봅니다.** 카메라로 달리는 Tesla처럼, WebBrain의 Act 실행은 스크린샷에서 바로 조작할 수 있습니다.
---

## 운전의 두 가지 방식

자율주행차를 만드는 잘 알려진 방식은 두 가지입니다. Tesla는 카메라에 베팅했습니다: 차는 사람처럼 도로를 보고 나머지는 전부 이미지에서 알아냅니다. Waymo는 센서를 겹겹이 쌓습니다: 라이다, 레이더, 카메라에 정밀한 지도까지, 그래서 차가 어떤 한 종류의 입력에도 절대 의존하지 않습니다.

브라우저 에이전트도 같은 선택 앞에 서 있습니다.

**Vision 모드**(일명 "Tesla" 모드)를 켜면 Act 실행은 탭을 스크린샷으로만 봅니다. 모델의 시야에는 접근성 트리가 없고, 요소 참조도 CSS 선택자도 없습니다. 화면 좌표를 클릭하고, 입력하고, 스크롤하고, 드래그합니다. 당신이 마우스와 키보드로 하듯 말입니다.

Vision 모드를 **끄면**, WebBrain은 Waymo처럼 동작합니다. 에이전트는 페이지의 접근성 트리를 읽고, 참조와 선택자로 요소를 지정하며, 필요하면 스크린샷을 또 하나의 입력으로 씁니다.

## 왜 시각만 쓰는가

- **페이지 구조가 없거나 오해를 주는 곳에서 작동합니다.** Canvas 편집기, 지도, 차트, 게임, 커스텀 위젯은 접근성 트리에서 자주 빈 상자로 나타납니다. 화면에서는 완전하게 선명한데도요.
- **당신이 보는 것을 봅니다.** 쿠키 배너가 버튼을 덮고 있다면 모델은 배너를 봅니다. DOM에서 클릭 가능해 보이는 버튼이 아니라.
- **요즘 모델은 이걸 잘합니다.** 현재의 비전 모델은 작은 버튼과 링크를 맞힐 만큼 충분히 정확하게 가리킵니다. WebBrain은 그들의 답을 페이지로 다시 매핑해 줍니다. retina 디스플레이, 브라우저 확대, 0–1000 좌표로 답하는 모델을 넘나들며요.
- **계속 저렴합니다.** 실행은 전체 스크린샷 하나로 시작합니다. 각 동작 후 WebBrain은 화면에서 바뀐 부분만 보내고, 대부분이 바뀌었다면 새로운 전체 프레임을, 안 바뀌었다면 "no visible change" 한 줄을 보냅니다. 모델은 필요할 때 작은 텍스트로 확대할 수 있습니다.

## Waymo가 이기는 때

시각만으로는 늘 충분하지 않고, 페이지 구조로만 일을 할 수 있을 때 WebBrain은 이미 자동으로 접근성 트리로 전환합니다:

- 파일 업로드 전후 몇 단계. 네이티브 파일 선택 창이 페이지 밖에서 열려 스크린샷이 닿지 않기 때문입니다;
- 완료를 페이지 자체의 요소 목록에 대해 증명해야 하는 사이트 워크플로 실행 중;
- 대화 전체를 읽으라고 시켰을 때 과제의 나머지 부분. WebBrain은 마지막 메시지에 도달했음을 확인해야 하기 때문입니다;
- WhatsApp Web과 Telegram. WebBrain은 페이지 구조로 어떤 상대와의 채팅인지 확인합니다.

업로드가 끝나거나 실행이 워크플로나 채팅 페이지를 벗어나면, 새로운 스크린샷으로 시각에 돌아갑니다.

당신도 Vision 모드를 직접 끄고 싶어 할 수 있습니다: 텍스트를 픽셀보다 훨씬 잘 읽는 작은 로컬 모델을 쓸 때, 또는 긴 폼이 있는 사이트에서 가장 정밀한 요소 지정을 원할 때요. 모델이 이미지를 아예 받지 않으면 WebBrain은 자동으로 접근성 트리로 폴백합니다.

## 사용하는 법

Vision 모드는 기본값이 **Auto**입니다. 이미지를 받는 모델의 Act 실행은 이미 이를 쓰고 있습니다. 바꾸려면 **Settings → Advanced → Vision mode**를 열고 **Auto** 또는 **Off**를 선택하세요. 그 옆의 **Vision screenshot size**는 디테일과 토큰의 트레이드오프입니다: Economy, Balanced, Sharp.

설정은 그대로 이어집니다: Vision 모드를 껐었다면 꺼진 상태로 유지됩니다. Ask 실행과 Dev 실행은 변하지 않습니다. Vision 모드는 Act에만 적용되기 때문입니다.

도로에 맞는 차를 고르세요. 당신이 어떤 차로 달리는지 들려주시면 기쁘겠습니다.

Tesla와 Waymo는 각 소유자의 상표입니다. WebBrain은 두 회사와 제휴 관계가 없으며, 이름은 단순한 비유일 뿐입니다.

태그: #WebBrain #VisionMode #TeslaMode #BrowserAgent #ComputerUse #VisionModels #AccessibilityTree
