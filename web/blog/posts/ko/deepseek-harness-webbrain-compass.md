---
title: >
  Compass 플랜으로 이제 코딩 에이전트를 실행할 수 있습니다
slug: deepseek-harness-webbrain-compass
sortOrder: 100
date: 2026-12-13
readTime: 7 min read
description: >
  WebBrain Companion은 Compass 구독을 컴퓨터의 프로그램에 제공할 수 있습니다. 그래서 브라우저에서 질문에 답하던 플랜이 DeepSeek Harness를 뒷받침하는 모델이 되기도 합니다. 하나의 구독으로 브라우저 에이전트와 코딩 에이전트를 함께.
excerpt: >
  지금까지 Compass 구독은 브라우저 속 어시스턴트를 뜻했습니다. 이제 그것은 내 머신의 코딩 에이전트를 위한 모델도 뜻합니다 — 같은 플랜, 같은 주간 사용량, 두 가지 일.
titleTag: >
  Compass 플랜으로 이제 코딩 에이전트를 실행할 수 있습니다 - WebBrain 블로그
ogTitle: >
  Compass 플랜으로 이제 코딩 에이전트를 실행할 수 있습니다
ogDescription: >
  Companion이 Compass를 127.0.0.1의 OpenAI 호환 모델로 제공하므로, DeepSeek Harness가 이미 내는 플랜으로 코딩할 수 있습니다. 브라우저 통합은 계속 동작하고, 이제 추론 비용을 따로 내지 않습니다.
twitterTitle: >
  Compass 플랜, 코딩 에이전트 포함
twitterDescription: >
  같은 주간 사용량이 이제 브라우저 어시스턴트와 내 머신의 에이전트를 모두 커버합니다. 무엇이 바뀌고 무엇이 안 바뀌는지 보여줍니다.
keywords:
  - WebBrain Compass
  - WebBrain Companion
  - DeepSeek Harness
  - dsh
  - coding agent
  - MCP
  - browser agent
  - local model endpoint
  - OpenAI-compatible
tags:
  - WebBrain Compass
  - WebBrain Companion
  - DeepSeek Harness
  - MCP
lede: >
  지금까지 Compass 구독은 한 가지를 뜻했습니다. 브라우저 속 어시스턴트. 새 Companion이 그것을 바꿉니다. 유료 플랜에서는 Compass를 컴퓨터의 프로그램에 평범한 OpenAI 호환 모델로 제공할 수 있게 되어, 내는 플랜이 코딩 에이전트를 뒷받침하는 모델이 되기도 합니다. 같은 사용량, 같은 플랜, 두 번째 일.
---

이것이 헤드라인이고, 구독의 용도를 바꾸기에 직설적으로 말할 가치가 있습니다. 예전 Compass는 탭에 묶여 있었습니다. 탐색하는 동안엔 유용하고 나머지 하루는 놀고. 그것을 루프백으로 제공하면 로컬에서 실행하는 모든 것의 모델이 되고, 로컬에서 실행할 obvious한 것은 코딩 에이전트입니다.

## 실제로 바뀐 것

WebBrain Companion은 예전부터 구독을 로컬 주소에 올려주는 트레이 앱이었습니다. 이번 릴리스부터 Compass 자체에도 같은 일을 할 수 있습니다. 유료 플랜에서 패널을 열고 **Serve WebBrain Compass to apps on this computer**를 켜면, `compass`와 `compass-max`가 `http://127.0.0.1:8327/v1`에 다른 모든 것과 나란히 나타납니다. 스위치는 기본이 꺼져 있고, 루프백에서만 수신하며, 네트워크 접근은 계속 꺼져 있어야 하고, 이 트래픽에 무료 플랜을 거부하므로, 누구나 켤 수 있는 설정이 아니라 유료 플랜 기능입니다.

머신 위의 어떤 OpenAI 호환 클라이언트든 이를 쓸 수 있습니다. 이 하네스만이 아니라 OpenCode, Goose, Kilo Code, Aider, Pi도 같은 base URL과 모델 이름을 받고, [코딩 에이전트 가이드](/docs/coding-agents/)에 각각의 정확한 설정이 있습니다. DeepSeek Harness도 그중 하나이고, 우선 코딩 에이전트입니다. 계획하고, 파일을 편집하고, 명령과 테스트를 실행합니다.

## 하나의 플랜, 두 가지 일

| 일 | 누가 하는가 | 무엇을 소비하는가 |
| --- | --- | --- |
| 현재 페이지에 대한 질문 답변, 폼 읽기와 작성 | WebBrain 확장, Compass | 주간 사용량 |
| 코드 작성과 변경, 스위트 실행, 저장소 읽기 | DeepSeek Harness, 같은 플랜 | 같은 주간 사용량 |

예전엔 코딩 에이전트가 두 번째 청구서를 뜻했습니다. API 키, 별도 구독, 혹은 크기를 정해 설치해야 하는 로컬 모델. 이제 브라우저를 이미 커버하는 플랜이 일상적인 코딩 작업도 커버하고, 그 동안 브라우저 어시스턴트는 계속 동작합니다. 유료 플랜을 망설이는 사람에게 그것이 논거입니다. 같은 돈으로 하나가 아니라 두 개의 접점을 삽니다.

DeepSeek Harness는 작고 자기 자신에 대해 정직해서 이 일의 좋은 파트너입니다. 그 안의 모든 것이 플러그인이고 모델 어댑터도 그렇습니다. 그래서 로컬 OpenAI 호환 엔드포인트를 가리키는 것은 포크가 아니라 설정 변경입니다. 그리고 세션 로그는 모든 도구 호출을 검사 가능한 상태로 보존하므로, 모델이 종량제 플랜에 있을 때 중요합니다.

## 코딩 반에 대해 정직하기

두 가지가 동시에 참입니다. 작은 변경으로 채워지는 하루의 일에는 정말 유용합니다. 스크립트, 테스트가 있는 버그 수정, 낯선 저장소 읽기, 두 파일 잇기, 단락 하나로 설명할 수 있는 리팩터링. 반면 최전선 코딩 모델은 아니고, 전용 코딩 구독처럼 큰 다중 파일 변경을 감당하지는 않습니다. 일의 대부분이 둘째 유형이라면, 하네스는 더 강한 모델을 가리킨 채 두고 Compass는 Compass가 잘하는 일에 쓰십시오.

사용량은 공유이지 두 배가 아닙니다. 유료 Compass는 주간 단위로 계량되고, 코딩 에이전트는 턴마다 컨텍스트를 다시 보내므로, 긴 세션은 탐색이 나오는 같은 항아리를 소비합니다. 패널의 미터를 보세요. 확장의 402는 지역 추측이 아니라 그 주가 끝났음을 서비스가 알려주는 것입니다.

공정한 사용은 여전히 적용되고, 비정상적으로 대용량의 자동화된 사용을 겨냥해 문구가 정해져 있습니다. 하루 종일 에이전트와 일하는 사람이 대상이 아니라, 그런 것들의 군단이 대상입니다.

## 브라우저 반은 여전히 더 멋진 기술

Compass를 모델로 제공하는 것이 새 것입니다. 더 오래된 통합은 여전히 사람들이 과소평가하는 것입니다. 작은 플러그인 `@webbrain/dsh-local`이 WebBrain의 MCP 서버를 로컬 stdio 도구 세트로 등록하므로, 같은 하네스가 이미 로그인한 브라우저를 조종할 수 있습니다.

```
dsh plugin --profile web add @webbrain/dsh-local@0.1.0
```

**Settings → Bridge → DeepSeek Harness**에서 `npx -y @webbrain/mcp-server@0.1.2 pairing-key`가 출력하는 키로 한 번 페어링한 뒤, 하네스에 `mcp__webbrain__webbrain_connection`을 호출하도록 요청합니다. 여섯 개의 도구가 나타나고, 그중 원시 클릭은 없습니다. 확장의 권한 게이트와 중지 버튼이 루프에 남기 때문입니다. WebBrain이 Compass로 페이지 작업을 실행하고, 하네스가 결과를 읽으며, 두 반이 같은 페이지에 두 번 돈을 내는 것을 멈춥니다.

## 사용량을 늘리는 다섯 가지 습관

1. **한 번 추출하고, 하네스에서 추론하라.** 스키마와 함께 `webbrain_extract`를 요청한 뒤, 하네스에서 비교하고 요약하라. 후속 질문마다 브라우저 패스를 다시 실행하는 것이 비싼 습관이다.
2. **탭을 지명하라.** `tab_id`를 전달해 실행이 검색하고 추측하고 잘못된 페이지를 다시 읽지 않게 하라.
3. **긴 작업에 막히지 마라.** `wait: false`로 시작하고, 계속 일하고, `webbrain_status`를 폴링하라.
4. **이르게 멈춰라.** `webbrain_abort`이 다섯 번의 헤매는 클릭보다 싸다.
5. **질문에는 스스로 답하라.** 실행이 `needs_user_input`을 반환하면, 그것을 전달하고 `webbrain_respond`로 답하라. 가장 싼 토큰은 사람의 한 문장이다.

## 아직 거친 부분

DeepSeek Harness는 개발자 프리뷰이며 그것을 대문자로 말합니다. 릴리스는 호환성을 깨고, 자체 보안 문서는 감사되지 않았다고 단도직입적입니다. 업그레이드 뒤에 깨지는 것은 모델이 아니라 배선입니다. 플러그인을 고정하고, 승인 정책을 `ask`로 유지하고, 예약 작업을 신뢰하기 전에 `webbrain_connection`을 다시 확인하십시오.

확장은 아웃바운드 브리지 소켓을 정확히 하나만 유지합니다. `17373`의 WebBrain Cloud, `17374`의 MCP, `17375`의 LM Studio 플러그인. 하네스를 가리키면 나머지 둘은 되돌릴 때까지 조용해집니다. 그리고 Compass 구독은 디바이스 id에 묶여 있어, 확장을 다시 설치하거나 기계를 옮기면 유료 플랜을 다시 연결하는 셈입니다.

## 10분에 시도하기

```
npx @deepseek-ai/dsh web                                # 1. the harness
dsh plugin --profile web add @webbrain/dsh-local@0.1.0  # 2. the browser bridge
npx -y @webbrain/mcp-server@0.1.2 pairing-key           # 3. the pairing key
# 4. Companion panel → Serve WebBrain Compass → compass
# 5. Settings → Bridge → DeepSeek Harness → paste → Save & test
```

그 다음 하네스에 두 반이 모두 필요한 것을 요청하십시오. "내 저장소의 open issue를 읽고, 내보내기 버튼에 관한 것을 재현하고, 실패하는 테스트를 작성해." 하네스는 Compass로 계획하고 코딩하고, WebBrain은 같은 플랜으로 페이지를 읽으며, 어느 반도 그것을 위해 두 번째 청구서를 내지 않습니다.

전체 설정, 모델 옵션, 가드레일, 문제 해결 표는 가이드에 있습니다: [DeepSeek Harness와 WebBrain](/docs/deepseek-harness/).

태그: #WebBrain #Compass #DeepSeekHarness #CodingAgent #MCP #BrowserAgent #OpenSource
