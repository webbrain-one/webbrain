---
title: >
  WebBrain for Websites: WordPress 플러그인이 출시되었습니다
slug: webbrain-wordpress-plugin
sortOrder: -570
date: 2026-12-23
readTime: 3 min read
description: >
  WebBrain for Websites가 여러분의 WordPress 사이트에 AI 어시스턴트를 제공합니다. 방문자 동의 제어 기능을 포함한 출시 소식과 설치 안내를 확인하세요.
excerpt: >
  WordPress 사이트용 AI 어시스턴트가 출시되었습니다. 업데이트된 플러그인 ZIP 설치 방법과 선택형 방문자 동의 게이트 설정 방법을 확인해 보세요.
titleTag: >
  WebBrain for Websites: WordPress 플러그인 출시 - WebBrain 블로그
ogTitle: >
  WebBrain for Websites: WordPress 플러그인이 출시되었습니다
ogDescription: >
  WebBrain for Websites가 WordPress 사이트에 AI 어시스턴트를 추가해 줍니다. 출시 내용과 설치 안내를 확인하세요.
twitterTitle: >
  WebBrain for Websites: WordPress 플러그인 출시
twitterDescription: >
  WordPress 사이트용 AI 어시스턴트가 출시되었습니다. 업데이트된 플러그인 설치 안내를 확인하세요.
keywords:
  - WebBrain for Websites
  - WordPress plugin
  - AI assistant
  - embed.js
  - visitor consent
  - WordPress
tags:
  - release
  - wordpress
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **자신의 웹사이트에서 직접 동작하는 AI 어시스턴트인 WebBrain for Websites가 이제 WordPress 플러그인으로 제공됩니다.** 초기 플러그인은 12월 23일에 출시되었습니다. WordPress.org 등록 심사가 진행되는 동안 아래의 업데이트된 수동 설치 안내를 참고하세요.
---

먼저 이것이 무엇인지 분명히 짚고 넘어가겠습니다. 이 플러그인은 브라우저 확장 프로그램이 **아닙니다**. WebBrain for Websites는 *여러분의* 사이트에 AI 어시스턴트를 올려주는 제품입니다. 방문자가 페이지에 대해 질문하면 사이트 콘텐츠를 바탕으로 답변합니다. 이 WordPress 플러그인은 WordPress 사이트에 이를 추가하는 가장 간단한 방법입니다.

## 업데이트된 플러그인(ZIP) 설치하기

플러그인 등록 신청은 12월 23일 WordPress.org 디렉터리에 제출되었습니다. 심사가 진행되는 동안에는 업데이트된 ZIP이 게시되는 대로 사용해 주세요. 수정된 방문자 동의 게이트를 이용하려면 초기 1.0.0 패키지 대신 **1.0.1 이상** 버전을 기다리는 것이 좋습니다.

1. [릴리스 페이지](https://github.com/webbrain-one/webbrain/releases)에서 WordPress 전용 릴리스를 찾습니다. 게시되면 `webbrain-ai-assistant-for-websites-1.0.1.zip`(또는 이후 WordPress 플러그인 버전)을 내려받고 해당 릴리스의 `SHA256SUMS`로 검증하세요. 수정 버전이 아직 목록에 없다면 출시될 때까지 기다려 주세요.
2. WordPress 관리자 화면에서 **플러그인 → 새 플러그인 추가 → 플러그인 업로드**로 이동해 ZIP을 업로드하고 활성화합니다.
3. **설정 → WebBrain**을 열고 [sites.webbrain.one](https://sites.webbrain.one/dashboard)에서 사이트를 만든 뒤 Site ID를 붙여넣고, 호스팅 처리 안내를 검토한 다음 동의 체크박스를 선택하고 활성화합니다.

첫 설정에서는 **Ask only** 모드로 시작하는 것을 권장합니다. 어시스턴트가 어떤 동작도 수행하지 않고 페이지에 대한 질문에만 답변합니다.

## 플러그인이 하는 일

- **명시적 옵트인 전용.** 플러그인을 설정하고 관리자 화면에서 동의하기 전까지는 외부 요청이 전혀 발생하지 않습니다. 여러분이 허용하기 전까지 사이트는 조용한 상태를 유지합니다.
- **공식 로더.** WordPress 스크립트 API를 통해 `https://sites.webbrain.one/embed.js`(`data-site-id`, `defer`)를 불러오므로, 모르는 사이에 서드파티 스크립트 태그가 끼어드는 일이 없습니다.
- **페이지 타기팅.** 모든 공개 페이지, 글만, 또는 선택한 페이지에만 어시스턴트를 표시할 수 있습니다. 기본적으로 `wp-admin`, 로그인, 미리보기, 비공개 및 비밀번호 보호 콘텐츠, WooCommerce 결제 및 계정 페이지는 건너뜁니다.
- **Ask Button과 쇼트코드.** 선택형 **WebBrain Ask Button** Gutenberg 블록과 `[webbrain_ask]` 쇼트코드로 원하는 위치에 정확히 어시스턴트를 배치할 수 있습니다. 두 방식 모두 페이지 로드 시 AI 요청을 보내지 않습니다.
- **동의 게이트.** 1.0.1 이상에서 선택형 방문자 동의 게이트를 켜면, 로컬 게이트는 옵트인 모드에서 방문자의 명시적 선택이나 WordPress Consent API의 적극적 동의가 있을 때까지 임베드 로드를 기다립니다. 기본 허용은 동의로 간주하지 않습니다. 업데이트 후에는 페이지 및 스크립트 캐시를 비워 주세요. 동의를 철회하면 다음 페이지 로드부터 어시스턴트가 중단됩니다.
- **멀티사이트 안전성.** WordPress 멀티사이트를 위한 사이트별 설정 격리와 제거 시 플러그인 설정의 깔끔한 삭제를 지원합니다.

## 솔직한 주의사항

- WordPress.org 등록 신청은 12월 23일에 제출되었으며 승인은 GitHub 릴리스와 별개로 진행됩니다. 업데이트된 ZIP은 사용 가능해졌을 때만 위 단계에 따라 이용해 주세요.
- 어시스턴트는 **호스팅 처리(hosted processing)**를 사용합니다. 방문자의 질문은 WebBrain 서비스에서 처리됩니다. 그래서 설정 과정에서 안내 문구를 확인하고 명시적 동의를 거치도록 설계되어 있습니다.
- 1.0.0 버전은 초기 릴리스이며, 1.0.1에 수정된 선택형 방문자 동의 게이트가 포함됩니다. 이미 1.0.0을 설치했다면 새 ZIP이 공개될 때 업데이트하세요. 문제가 발생하면 [이슈를 등록](https://github.com/webbrain-one/webbrain/issues)해 주세요.

## 링크

- 소스: [integrations/wordpress-plugin](https://github.com/webbrain-one/webbrain/tree/main/integrations/wordpress-plugin)
- 문서: [webbrain.one/docs/websites](https://www.webbrain.one/docs/websites/)
- [개인정보처리방침](https://www.webbrain.one/privacy) · [이용약관](https://www.webbrain.one/terms)

## 결론

WebBrain for Websites는 관리자 옵트인, 선택형 방문자 동의 게이팅, 멀티사이트 설정 격리를 갖추고 WordPress 사이트에 AI 어시스턴트를 제공합니다. 설치하거나 업데이트하기 전에 릴리스 페이지에서 수정된 WordPress ZIP(1.0.1 이상)을 확인하세요.
