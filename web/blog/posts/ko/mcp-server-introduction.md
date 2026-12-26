---
title: >
  WebBrain MCP: Claude Code, OpenCode, Codex에게 실제 브라우저 세션 접근 권한을 주다
slug: mcp-server-introduction
sortOrder: 90
date: 2026-08-08
readTime: 11 min read
description: >
  WebBrain MCP 서버는 MCP를 지원하는 모든 코딩 에이전트 — Claude Code, OpenCode, Codex, Cursor — 가 브라우저 작업을 이미 인증된 실제 브라우저에 위임하도록 합니다. 헤드리스 로그인 절차도, 쿠키 전송도 없습니다. 에이전트에게 양식을 작성하거나, 대시보드를 확인하거나, SSO 뒤의 페이지를 읽게 시키면 실제로 사용하는 브라우저에서 실행됩니다.
excerpt: >
  WebBrain MCP 서버는 Claude Code, OpenCode, Codex를 이미 로그인된 실제 브라우저에 연결합니다. 헤드리스 로그인 장벽도, 쿠키 전송도 없습니다. 로그인한 모든 페이지와 상호작용하도록 코딩 에이전트에게 시키기만 하면 됩니다.
titleTag: >
  WebBrain MCP: Claude Code + OpenCode + Codex를 실제 브라우저에서 - WebBrain 블로그
ogTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex를 실제 브라우저에서
ogDescription: >
  WebBrain MCP 서버는 MCP를 지원하는 모든 에이전트가 브라우저 작업을 실제 인증된 Chromium 세션에 위임하도록 합니다. 헤드리스 로그인 장벽이 없습니다.
twitterTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex를 실제 브라우저에서
twitterDescription: >
  이미 로그인한 모든 페이지 — Stripe, Gmail, GitHub, 은행 — 와 상호작용할 수 있는 능력을 코딩 에이전트에게 주세요. 시키기만 하면 됩니다.
keywords:
  - WebBrain
  - MCP
  - Model Context Protocol
  - Claude Code
  - OpenCode
  - Codex
  - Cursor
  - browser agent
  - automation
  - authentication
  - headless browser
  - local LLM
  - Chrome extension
tags:
  - MCP
  - Claude Code
  - OpenCode
html: true
lede: >
  WebBrain MCP 서버는 MCP를 지원하는 모든 코딩 에이전트 — Claude Code, OpenCode, Codex, Cursor — 가 브라우저 작업을 사용자의 실제 인증된 Chromium 세션에 위임할 수 있도록 만들었습니다. 모든 것에서 로그아웃된 상태로 시작하는 헤드리스 브라우저를 띄우는 대신, 에이전트가 목표를 사용자가 이미 쓰는 브라우저 프로파일 안에서 동작하는 WebBrain에 넘기면 확장 프로그램이 활성 탭에서 이를 수행합니다. 이 글은 작동 방식, 다른 브라우저 MCP 접근법과의 차이, 그리고 선택한 에이전트에 연결하는 방법을 설명합니다.
---

```
┌──────────┐  stdio  ┌─────────────────┐  ws://127.0.0.1:17374  ┌──────────────┐
│ Claude   │ ──────▶ │  webbrain-mcp   │ ────────────────────▶ │  Extension   │
│ Code     │  (MCP)  │     server      │    (loopback-only)     │  (authenticated)│
│ OpenCode │         └─────────────────┘                        │  browser      │
│ Codex    │                                                  └──────────────┘
└──────────┘                                                         │
                                                                     ▼
                                                            ┌────────────────┐
                                                            │  Your tabs     │
                                                            │  (signed in,   │
                                                            │   MFA passed)  │
                                                            └────────────────┘
```

## 브라우저 자동화를 위해 MCP 서버를 쓰는 이유

헤드리스 브라우저 자동화 도구는 매번 새 상태로 시작합니다. 쿠키도, 로그인된 세션도, MFA 토큰도 없습니다. 처음 의미 있는 페이지에서 로그인 장벽에 막히고, 스크립트에 자격 증명을 하드코딩하거나 재시작할 때마다 쿠키를 수동으로 재생해야 합니다.

WebBrain은 설계부터 다릅니다. MCP 브리지는 Chromium 확장 프로그램 — Chrome, Edge, Brave, Opera, Vivaldi — 안에서 동작하며, 내장된 에이전트 루프는 사용자 자신의 브라우저 프로파일 안에 있습니다. 당신은 이미 GitHub, 은행 포털, Stripe 대시보드, 내부 관리 도구에 로그인되어 있습니다. 확장 프로그램은 사용자의 완전한 권한으로 그것들에 접근하며, 마치 사람이 클릭하는 것과 똑같습니다. 일반적인 Firefox 확장 프로그램은 독립 실행형 브라우저 에이전트로 계속 동작하지만, Firefox에 대응하는 MV3 offscreen-document 런타임이 없어 이 브리지를 호스팅할 수 없습니다.

MCP 서버는 그 기능을 모든 MCP 클라이언트에 노출합니다:

```
Claude Code ──stdio──▶ webbrain-mcp ──ws://127.0.0.1:17374──▶ WebBrain extension ──▶ your tabs
```

MCP 클라이언트(Claude Code, OpenCode, Codex, Cursor)는 `npx -y @webbrain/mcp-server`를 자식 프로세스로 실행합니다. 이 프로세스는 `127.0.0.1:17374`에서 로컬 WebSocket 리스너를 호스팅합니다. WebBrain 확장 프로그램은 그 리스너로 **아웃바운드**로 연결을 시도합니다 — Manifest V3 확장 프로그램은 소켓 수신 대기를 할 수 없으므로 방향은 고정됩니다. 핸드셰이크가 끝나면 MCP 클라이언트가 작업을 보내고, 확장 프로그램이 브라우저에서 실행하며, 결과는 같은 채널을 통해 돌아옵니다.

## 헤드리스 브라우저 MCP 도구와의 차이

생태계의 다른 브라우저 MCP 서버들은 보통 Playwright 등을 통한 **헤드리스 Chromium**을 감쌉니다. 이 접근법에는 트레이드오프가 있습니다:

| | **WebBrain MCP** | **헤드리스 브라우저 MCP** |
|---|---|---|
| **인증** | 실제 브라우저 세션 — 이미 로그인됨, MFA 통과 | 새 브라우저 — 첫 의미 있는 페이지에서 로그인 장벽 |
| **쿠키 관리** | 불필요 — 기존 세션 쿠키 사용 | 수동 내보내기/재생, 또는 코드에 자격 증명 주입 |
| **MFA** | 그대로 동작 — 브라우저가 이미 통과함 | MFA를 프로그램으로 통과할 수 없음 |
| **도구 표면** | 작업 단위 도구 6개(위임 패턴) | 원시 도구 8–12개(navigate, click, type, screenshot…) |
| **안전 모델** | Ask/Act/Dev 모드, 동작 단위 권한 게이트 | 신뢰 경계가 MCP 클라이언트에만 존재 |
| **로컬 모델** | 로컬 프로바이더 완전 지원(llama.cpp, vLLM, Ollama, LM Studio) | MCP 서버를 감싸는 에이전트 프레임워크에 좌우됨 |
| **교차 출처 프레임** | 확장 프로그램이 iframe에 직접 주입(Stripe 위젯, 내장 폼) | 명시적으로 처리하지 않으면 동일 출처 정책에 차단됨 |

핵심적인 아키텍처 차이는 **신뢰 경계의 위치**입니다. 헤드리스 도구들은 `click`, `type`, `navigate`, `screenshot` 같은 세밀한 브라우저 프리미티브를 MCP를 통해 노출합니다 — 그것이 표면적의 전부입니다. WebBrain은 의도적으로 그렇게 **하지 않습니다**. 대신 여섯 개의 **작업 단위** 도구를 노출합니다:

| 도구 | 용도 |
|---|---|
| `webbrain_run` | 브라우저 작업을 위임합니다. `mode='ask'`는 읽기 전용이고, `mode='act'`는 클릭과 입력이 가능하며 브라우저 내 승인에 게이트됩니다. |
| `webbrain_extract` | 호출자가 지정한 JSON Schema에 맞는 인증된 페이지 데이터를 반환합니다. 항상 읽기 전용 Ask 모드를 사용합니다. |
| `webbrain_status` | 실행을 폴링하거나 모든 실행을 나열합니다. |
| `webbrain_respond` | `needs_user_input`에서 멈춘 실행에 응답합니다. |
| `webbrain_abort` | 실행을 중지합니다. 이미 수행된 동작은 되돌려지지 않습니다. |
| `webbrain_connection` | 확장 프로그램이 연결되어 있는지 보고하고, 아니라면 해결 방법을 안내합니다. |

이것은 제약이 아니라 안전에 관한 결정입니다. WebBrain의 capability × origin 권한 게이트는 확장 프로그램의 에이전트 루프(`_executeToolBatch`) 안에서 동작하지, MCP 도구 실행 경로 안에서 동작하지 않습니다. 헤드리스 MCP 도구가 `click`을 직접 호출하면 이 제품이 위에 세워진 모든 승인 프롬프트를 우회합니다. 대신 목표를 위임하면 신뢰 경계가 사람이 있는 브라우저 안에 유지됩니다.

## 설정: MCP 서버 등록하기

서버는 npm에 `@webbrain/mcp-server`로 게시되어 있습니다. MCP 클라이언트 설정에 추가하세요:

### Claude Code

```bash
claude mcp add --transport stdio webbrain -- npx -y @webbrain/mcp-server
```

### OpenCode

`~/.config/opencode/opencode.json`에 추가:

```json
{
  "mcp": {
    "webbrain": {
      "type": "local",
      "command": ["npx", "-y", "@webbrain/mcp-server"]
    }
  }
}
```

### Codex

```bash
codex mcp add webbrain -- npx -y @webbrain/mcp-server
```

Codex는 이를 `~/.codex/config.toml`에 stdio MCP 서버로 저장합니다. Codex의
앱, CLI, IDE 확장 프로그램이 같은 호스트 설정을 공유합니다.

### Cursor

```json
{
  "mcpServers": {
    "webbrain": {
      "command": "npx",
      "args": ["-y", "@webbrain/mcp-server"]
    }
  }
}
```

설정을 추가한 뒤 MCP 클라이언트를 재시작하세요. 시작 시 `npx -y @webbrain/mcp-server`를 자식 프로세스로 실행합니다. 이 프로세스는 `127.0.0.1:17374`에 바인딩되어 확장 프로그램의 연결을 기다립니다.

## 브라우저 확장 프로그램 연결하기

MCP 서버만으로는 부족합니다 — WebBrain 확장 프로그램을 설치하고 이를 향하도록 해야 합니다:

1. [WebBrain 확장 프로그램](https://webbrain.one)을 Chrome, Edge, Brave, Opera 또는 Vivaldi에 설치하고 브라우저를 엽니다.
2. **WebBrain → Settings → Bridge**에서 URL을 `ws://127.0.0.1:17374/extension`으로 설정하고 활성화합니다.
3. MCP 클라이언트를 재시작하거나(또는 MCP 서버 프로세스만 재시작하고) 클라이언트에게 `webbrain_connection`을 호출해 확인하게 합니다.

확장 프로그램은 정확히 하나의 아웃바운드 브리지 소켓을 유지합니다. 이곳을 향한다는 것은 WebBrain Cloud(포트 `17373`)나 LM Studio 플러그인(포트 `17375`)을 향하지 **않는다는** 뜻입니다. 연결 대상을 바꾸려면 **Settings → Bridge**에서 전환하세요.

<div class="callout">
**네트워크 바인딩은 루프백 전용입니다.** 리스너는 `127.0.0.1`에만 바인딩합니다. 이 포트에 도달할 수 있는 것은 무엇이든 로그인된 브라우저를 조작할 수 있으니, 네트워크나 컨테이너 브리지에 절대 노출하지 마세요. 출하되는 확장 프로그램은 공유 시크릿을 보내지 않으므로 이 포트를 로컬 신뢰 대상으로 취급하세요.
</div>

## 사용 예

설정 후 MCP 클라이언트는 도구 목록에서 WebBrain의 여섯 도구를 봅니다. 자연스럽게 상호작용하면 됩니다:

> "내 Stripe 대시보드를 열고 지난주 결제 실패 내역을 금액과 고객 이메일과 함께 나열해 줘."

에이전트가 호출합니다:

```
webbrain_run(
  task: "open the Stripe dashboard and list last week's failed payments with amounts and customer emails",
  mode: "ask"
)
```

확장 프로그램이 작업을 받고, 이미 인증된 대시보드로 이동해 결과를 읽고 요약을 반환합니다. `mode='ask'`는 읽기 전용이라 클릭, 입력, 제출을 할 수 없습니다. 상호작용이 필요하면 `mode='act'`를 사용하세요. 이는 영향이 큰 동작에 대해 capability × origin 권한 게이트를 통한 브라우저 내 승인을 요구합니다.

실행이 `needs_user_input` 상태로 멈추면 확장 프로그램이 확인 질문을 하고 있는 것입니다. 스냅샷의 `run_id`와 `clarify_id`를 넘겨 `webbrain_respond`로 답하세요.

기계 가독 결과를 원한다면 JSON Schema와 함께 `webbrain_extract`를 사용하세요. Ask 모드에서 같은
에이전트 루프를 거치지만, 최종 답변이 요청한 구조와 일치해야 합니다:

```
webbrain_extract(
  task: "extract each overdue invoice with customer, amount, and due date",
  output_schema: {
    type: "object",
    properties: {
      invoices: {
        type: "array",
        items: {
          type: "object",
          properties: {
            customer: { type: "string" },
            amount: { type: "number" },
            due_date: { type: "string" }
          },
          required: ["customer", "amount", "due_date"]
        }
      }
    },
    required: ["invoices"]
  }
)
```

## 설정 변수

모두 환경 변수로 제어되며, 기본값이 아닌 동작이 필요하면 MCP 서버 실행 전에 설정하세요:

| 변수 | 기본값 | 의미 |
|---|---|---|
| `WEBBRAIN_BRIDGE_PORT` | `17374` | 확장 프로그램이 연결되는 포트. |
| `WEBBRAIN_BRIDGE_PATH` | `/extension` | 경로 세그먼트. Settings의 URL과 일치해야 합니다. |
| `WEBBRAIN_COMMAND_TIMEOUT_MS` | `30000` | 명령별 응답 타임아웃. |
| `WEBBRAIN_RUN_TIMEOUT_MS` | `300000` | `webbrain_run` 폴링의 기본 상한. |
| `WEBBRAIN_POLL_INTERVAL_MS` | `1000` | 상태 폴링 간격. |

## WebBrain MCP를 언제 쓸까

다음과 같을 때 WebBrain MCP를 선택하세요:

- **이미 인증된 사이트**(은행, SaaS 대시보드, 관리 패널, 이메일)와 상호작용해야 할 때
- **MFA**가 관여되어 프로그램으로 로그인할 수 없을 때
- **명시적인 안전 모드**(먼저 읽기 전용, 그다음 게이트된 대화형 모드)를 원할 때
- 자신의 LLM으로 **로컬 우선 실행**을 원할 때 — API 호출이 기계를 벗어나지 않음
  - 확장 프로그램이 **교차 출처 iframe**(Stripe 결제 위젯, 내장 폼)을 처리해야 할 때

## 보안 모델

확장 프로그램은 `<all_urls>` 호스트 권한으로 동작합니다. 전체 위협 모델은 [`docs/security-model.md`](https://github.com/webbrain-one/webbrain/blob/main/docs/security-model.md)에 있습니다. 주요 지점:

- **Ask 모드는 읽기 전용** — 의미 기반 읽기 도구(`get_accessibility_tree`, `read_page`, `extract_data` 등)만 사용할 수 있습니다. 클릭, 입력, 이동은 없습니다.
- **Act 모드는 동작별 승인을 요구** — 영향이 큰 모든 도구(click, type, navigate, execute_js, network, download)가 결정적인 `(capability, host)` 권한 게이트를 거칩니다. 출처별로 Allow/Always/Deny를 선택합니다.
- **Plan-before-Act** — 선택적인 구조화 플래너가 브라우저 도구를 실행하기 전에 동작하고, 사이드 패널에 편집 가능한 검토 카드가 승인을 위해 렌더링됩니다.
- **루프 감지** — 세 개의 독립적인 감지기(일반 반복, 좌표 클릭, 이동)가 에이전트가 동작 반복에 갇히면 중지시킵니다.
- **프롬프트 인젝션 방어** — 페이지에서 온 내용은 `<untrusted_page_content>` 마커로 감싸져 모델이 그것을 지시가 아닌 데이터로 다루도록 합니다.

브리지는 루프백 전용입니다. HTTP(S) 페이지와 확장 프로그램이 아닌 브라우저 출처에서 오는 연결은 확장 프로그램 소켓을 대체하기 전에 거부됩니다. 허용된 연결은 확장 프로그램의 `hello` 프레임을 `client: "webbrain-extension"`과 함께 제시해야 합니다.

태그: #MCP #ModelContextProtocol #ClaudeCode #OpenCode #Codex #Cursor #BrowserAgent #Automation #LocalLLM
