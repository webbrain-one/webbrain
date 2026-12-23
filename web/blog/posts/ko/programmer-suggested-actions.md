---
title: >
  WebBrain이 이제 여러분의 스택을 읽습니다: 패키지 페이지, Q&A, 이슈, CI, 오류를 위한 추천 작업
slug: programmer-suggested-actions
sortOrder: -301
date: 2026-12-14
readTime: 5 min read
description: >
  npm, PyPI, crates.io, Go, RubyGems, Packagist 페이지를 열면 WebBrain의 사이드 패널이 원클릭 작업을 제공합니다: 라이브러리 요약, 버전 및 보안 권고 확인, 실제 사용 예시 찾기. Stack Overflow 질문, GitHub 이슈와 Actions 실행, 그리고 모든 스택 트레이스에도 각각의 작업이 붙습니다.
excerpt: >
  WebBrain의 추천 작업 알약이 이제 개발자 버티컬을 다룹니다. 한 번의 클릭으로 라이선스·인기도·유지보수 상태를 포함한 패키지를 요약하고, GitHub Advisory Database와 버전을 대조하고, Stack Overflow의 최고 득표 답변을 가져오고, GitHub 이슈를 요약하고, 실패한 CI 실행을 설명하고, 스택 트레이스를 해독합니다 — 모두 읽기 전용입니다.
titleTag: >
  WebBrain이 이제 여러분의 스택을 읽습니다: 패키지 페이지, Q&A, 이슈, CI, 오류를 위한 추천 작업 - WebBrain 블로그
ogTitle: >
  WebBrain이 여러분의 스택을 읽습니다: 패키지, Q&A, 이슈, CI, 오류 작업
ogDescription: >
  원클릭 라이브러리 요약, GitHub Advisory 취약점 확인, Stack Overflow 답변, GitHub 이슈 및 CI 설명, 스택 트레이스 해독 — Chrome과 Firefox에서.
twitterTitle: >
  WebBrain이 이제 여러분의 스택을 읽습니다
twitterDescription: >
  npm/PyPI/crates/pkg.go.dev 페이지, Stack Overflow, GitHub 이슈와 Actions 실행, 스택 트레이스가 이제 원클릭 읽기 전용 작업을 제공합니다. Chrome과 Firefox.
keywords:
  - WebBrain
  - npm
  - PyPI
  - crates.io
  - pkg.go.dev
  - RubyGems
  - Packagist
  - GitHub Advisory Database
  - Stack Overflow
  - GitHub issue
  - GitHub Actions
  - stack trace
  - dependency
  - browser agent
  - Chrome extension
tags:
  - npm
  - PyPI
  - Stack Overflow
  - GitHub
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **과학 논문 관련 작업은 [이슈 #335](https://github.com/webbrain-one/webbrain/issues/335)의 일부였을 뿐이고, 여기는 개발자 부분입니다.** npm, PyPI, crates.io, docs.rs, pkg.go.dev, RubyGems, Packagist에서 패키지 페이지를 열면 사이드 패널에 **이 라이브러리 요약**, **버전 및 취약점 확인**, **사용 예시 찾기**가 표시됩니다. Stack Overflow나 Stack Exchange 질문에는 최고 득표 답변과 함께 **이 Q&A 설명하기**가 붙습니다. GitHub 이슈에는 **이 이슈와 재현 요약**, GitHub Actions 실행에는 **이 실패한 빌드 설명**이 붙습니다. 텍스트가 스택 트레이스처럼 보이는 모든 페이지에는 **이 오류 설명**이 붙습니다. 각각이 사용할 무료 JSON 엔드포인트를 정확히 지정하는 읽기 전용 Ask 작업이므로, 작은 로컬 모델도 실행할 수 있습니다 — 그리고 그 어느 것도 여러분의 대신 설치하거나, 실행하거나, 댓글을 달거나, 재실행하지 않습니다.
---

## 같은 패턴, 새로운 독자

추천 작업은 본질적으로 세 가지뿐입니다. URL로 페이지를 알아보고, 여기서 사람이 가장 하고 싶은 일이 무엇인지 정하고, 정확한 도구와 엔드포인트를 이름으로 지정하는 프롬프트를 모델에 넘기는 것. 과학 버티컬은 논문에서 이걸 했습니다. 이것은 개발자가 실제로 도착하는 장소들 — 패키지 레지스트리, Q&A 사이트, 이슈 트래커, CI 로그, 그리고 가끔 나타나는 스택 트레이스 텍스트의 붉은 벽 — 을 위해 그렇게 합니다.

## 패키지: 무엇인가, 안전한가, 어떻게 쓰는가

| 알약 | 하는 일 |
| --- | --- |
| **이 라이브러리 요약** | 레지스트리 메타데이터와 README를 읽어, 패키지의 기능, 진입 지점과 API 표면, 최신 버전과 릴리스 주기, 라이선스, 인기도(다운로드 수 또는 스타 수), 주요 의존성, 유지보수 상태를 보고합니다. |
| **버전 및 취약점 확인** | 최신 버전을 페이지에 표시된 버전과 비교한 뒤, 무료 [GitHub Advisory Database](https://github.com/advisories)에 심각도와 수정 버전이 포함된 보안 권고를 조회합니다. GitHub에 아무것도 없으면 "권고 없음"이라고 말하지 "확실히 안전"이라고 말하지는 않습니다. |
| **사용 예시 찾기** | README와 프로젝트 자체 문서에서 바로 복붙할 수 있는 import 및 호출 스니펫을 가져오되, 각각이 대상으로 하는 버전을 표시하고 권장되지 않는 호출에는 플래그를 붙입니다. |

**npm** (`registry.npmjs.org`), **PyPI** (`pypi.org/pypi/<pkg>/json`), **crates.io**, **docs.rs**, **pkg.go.dev**(deps.dev 경유), **RubyGems**, **Packagist**를 다룹니다. 각 프롬프트에는 해당 생태계의 실제 API와 이에 대응하는 GitHub Advisory Database 생태계 라벨(`npm`, `pip`, `rust`, `go`, `rubygems`, `composer`)이 하드코딩되어 있어 에이전트가 추측할 필요가 없습니다 — API 모양을 추측했다가 400 오류가 연달아 나왔던 논문 작업에서 얻은 바로 그 교훈입니다. 권고 조회는 의도적으로 `api.github.com/advisories`에 대한 **GET**입니다. Ask 모드는 POST를 변경 작업으로 간주해 거부하기 때문입니다. 쿼리 엔드포인트가 POST 전용인 OSV.dev가 여기서 쓰이지 않는 것도 같은 이유입니다.

## Q&A, 이슈, CI

- **이 Q&A 설명하기**(Stack Overflow와 더 넓은 Stack Exchange 네트워크): 질문과 답변을 읽고 [Stack Exchange API](https://api.stackexchange.com)에서 순위가 매겨진 답변을 가져와, 채택되었거나 최고 득표한 해결책과 그 주의 사항, 더 나은 대안이 또렷하게 나오도록 합니다. 각 호스트를 해당 API 사이트 id(`stackoverflow`, `superuser`, `serverfault`, `askubuntu`, 또는 `*.stackexchange.com` 하위 도메인)에 매핑합니다.
- **이 이슈와 재현 요약**(GitHub 이슈): 보고 내용, 재현 단계와 환경, 기대 동작과 실제 동작, 현재 트리아지 상태, 수정이 건드릴 코드를 GitHub API의 구조화된 이슈를 바탕으로 다시 정리합니다. 댓글도 라벨도 닫기도 하지 않습니다.
- **이 실패한 빌드 설명**(GitHub Actions 실행): 실패한 잡의 로그를 읽고 실패한 단계와 오류 줄을 짚고, 가능성 높은 원인을 설명하고, 설정이나 코드 변경을 제안합니다. 로그가 접혀 있으면 읽지 못한 부분이 어디인지 알려줍니다.

## 모든 스택 트레이스가 설명됩니다

일부 오류는 친절한 사이트에 살지 않습니다 — `TypeError: … is not a function`과 `at … (file:line:col)` 프레임으로 가득 찬 페이지죠. 페이지 텍스트에 대한 스택 트레이스 신호가 **이 오류 설명**을 추가하며, 예외와 프로젝트 안에서 가장 깊은 프레임을 식별하고 근본 원인을 설명하고 구체적인 수정 단계를 제시합니다. 평범한 산문 페이지는 이것을 절대 트리거하지 않습니다.

## 읽기 전용, 그리고 커버리지에 대해 정직하게

모든 작업은 Ask 모드로 실행되며 그렇게 말합니다: 설치 없음, `npm add` 없음, 댓글 없음, 재실행 없음, 푸시 없음. 그리고 소스가 불완전할 때 — 빈 권고 목록, 접힌 CI 로그, 잘린 트레이스 — 프롬프트는 안전이나 완전성을 주장하는 대신 그 사실을 있는 그대로 보고하도록 모델에 지시합니다. 프롬프트가 엔드포인트를 정확히 지정하기 때문에, 작은 로컬 모델도 프런티어 플래너 없이 전체 흐름을 실행할 수 있습니다.

## 제공 범위

Chrome과 Firefox에서, WebBrain 50.9.0 이상. 이것은 [이슈 #335](https://github.com/webbrain-one/webbrain/issues/335)의 개발자 부분입니다. 과학 부분은 먼저 출시되었고, 학생·법률·금융·의료·특허 부분은 같은 패턴으로 다음에 계획되어 있습니다.
