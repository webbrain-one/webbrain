---
title: >
  Tencent Hy3는 훌륭한 OpenRouter 플래너지만, 당분간은 텍스트 전용
slug: tencent-hy3-openrouter-planner-benchmark
sortOrder: 0
date: 2026-07-07
readTime: 6 min read
description: >
  Tencent Hy3를 OpenRouter에서 WebBrain의 동결된 100 케이스 브라우저 에이전트 플래너 벤치마크로 실행했습니다. Hy3는 95개의 파싱된 도구 호출, 20개의 첫 동작 정확 일치, 73% Sonnet 정합성으로 진지한 호스팅 플래너 티어에 올라서지만, 현재 모델은 여전히 텍스트 전용입니다.
excerpt: >
  Tencent Hy3는 95/100 파싱된 도구 호출, 20/100 첫 동작 정확 일치, 73% Sonnet 정합성에 도달했습니다. 강력한 OpenRouter 플래너 행이며, 빠진 조각은 멀티모달리티입니다.
titleTag: >
  Tencent Hy3 OpenRouter WebBrain 플래너 벤치마크 - WebBrain 블로그
ogTitle: >
  WebBrain 벤치마크에서 Tencent Hy3는 강력한 OpenRouter 플래너
ogDescription: >
  OpenRouter 경유 Hy3: 95개 파싱된 호출, 20개 정확한 첫 동작, 73% Sonnet 정합성, 그리고 브라우저 에이전트를 위한 분명한 텍스트 전용 단서.
twitterTitle: >
  Tencent Hy3 WebBrain 플래너 벤치마크
twitterDescription: >
  OpenRouter 경유 Tencent Hy3는 강력한 텍스트 플래너입니다: 95개 파싱된 호출, 20개 정확 일치, 73% Sonnet 정합성.
keywords:
  - WebBrain
  - Tencent Hy3
  - OpenRouter
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Tencent Hy3
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
lede: >
  **tencent/hy3:free**를 OpenRouter의 WebBrain 동결 100 케이스 브라우저 에이전트 첫 도구 벤치마크로 실행했습니다. 짧은 버전: Hy3는 매우 좋은 호스팅 텍스트 플래너입니다. 모든 헤드라인 숫자에서 상위 MiniMax M2.7 / MiniMax M3 근처를 넘지는 않지만, 그 대화에 확실히 들어갑니다. 실용적인 단서도 마찬가지로 중요한데, Hy3는 오늘 텍스트 전용이므로 Tencent가 이미지 입력을 추가할 때까지 완전한 브라우저 에이전트 모델이 아닙니다.
---

## 무엇을 실행했나

이 실행은 최근 플래너 포스트들이 사용한 것과 동일한 2026년 5월 23일 자 WebBrain 동결 베이스라인을 사용했습니다. Claude Sonnet 4.6의 시스템 프롬프트와 41개 도구 스키마, 시스템 해시 `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model tencent/hy3:free \
  --tag 2026-07-07-openrouter-tencent-hy3-free \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

이는 네이티브 OpenAI structured-tools 실행이었습니다. chat-template 폴백은 사용하지 않았고, 요청 페이로드도 저장하지 않았습니다.

운영상의 걸림돌 하나: OpenRouter의 무료 모델 버킷 속도 제한이 28개의 정상 응답 이후 첫 패스를 제한했습니다. 속도 제한된 72개 ID는 동시성 1로 12개 케이스씩 재실행했습니다. 최종 저장된 행은 100개 완료 케이스와 0개 전송 오류를 담지만, 실측 시간은 깨끗한 유료/로컬 실행과 비교 가능하지 않습니다. 아래의 지연 수치는 케이스별 모델 지연입니다.

결과 파일:

```text
test/llm/results/2026-07-07-openrouter-tencent-hy3-free_chrome_tencent_hy3_free_frozen
```

## 헤드라인 결과

| 지표 | OpenRouter 경유 Tencent Hy3 |
| --- | ---: |
| 완료 케이스 | 100/100 |
| 전송 오류 | 0 |
| 파싱된 도구 호출 | 95/100 |
| 동결 스키마 내 유효 도구 이름 | 95/95 |
| 엄격한 첫 호출 정확 일치 | 20/100 |
| 이상적 도구 이름 일치 | 38/100 |
| Sonnet 일치, 전체 케이스 | 73.0% |
| Sonnet 일치, Sonnet이 도구를 쓴 경우 | 75.0% |
| 평균 지연 | 4.34s |
| 중앙값 지연 | 3.68s |
| p95 지연 | 9.16s |
| 가장 느린 케이스 | 14.11s |
| OpenRouter 보고 비용 | $0.00 |

깨끗한 해석: 이것은 강력한 호스팅 도구 호출 행입니다. Hy3는 속도 제한 복구 후 전체 스위트를 완수했고, 100개 중 95개 케이스에서 파싱된 네이티브 도구 호출을 생성했으며, 동결된 41개 도구 스키마 안에 완전히 머물렀고, MiniMax M2.7을 제외한 모든 저장된 상위 10개 행보다 나은 엄격한 정확 일치 수를 기록했습니다.

전체 케이스 Sonnet 점수는 MiniMax 행보다 낮지만 도구 규율은 진짜입니다. Hy3는 단순히 "무료로 쓸 만하다"가 아니라, 올바른 비교 상대가 표의 중간이 아니라 MiniMax일 만큼 좋습니다.

## MiniMax 대비

이것이 중요한 비교입니다. Hy3는 MiniMax M2.7 및 MiniMax M3와 같은 호스팅 에이전트 레인에 있습니다.

| 모델 | 파싱된 호출 | 정확 일치 | 이상적 이름 | Sonnet 전체 | Sonnet 도구 사용 시 | 중앙값 | p95 | 비용 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s | 6.81s | $0.16 |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |

**MiniMax M3** 대비, Hy3는 이 실행에서 더 규율 있는 structured-tools 모델입니다: 파싱된 호출 +10, 정확 일치 +3, 이상적 이름 일치 +6, 그리고 더 나은 Sonnet-tooled 점수. M3는 여전히 전체 케이스 Sonnet 지표에서 두 케이스 차이로 이깁니다. 주로 Sonnet이 도구를 반환하지 않거나 확인을 요청하는 경계 프롬프트에서 Hy3가 갈리기 때문입니다.

**MiniMax M2.7** 대비 결과는 더 뒤섞였습니다. M2.7은 여전히 전체 케이스 Sonnet 점수와 정확 동작 점수에서 앞섭니다. Hy3는 파싱된 호출과 이상적 도구 이름 수에서 이기고, Sonnet-tooled 하위 집합에서는 매우 근접합니다. 만약 이 동결된 첫 턴 하네스로만 고른다면 M2.7이 계속 앞서 있습니다. 주시할 저렴한 호스팅 텍스트 플래너를 고른다면 Hy3가 새로운 명백한 후보입니다.

비용 관련 단서 하나: 이 실행은 [OpenRouter의 무료 Hy3 변형](https://openrouter.ai/tencent/hy3%3Afree)을 사용했고, OpenRouter는 이 무료 변형을 일시적인 것으로 표시합니다. $0.00 행을 무료 티어 결과로 받아들이고, 영구적인 가격 약속으로는 보지 마십시오.

## 현재 상위 10개

행은 전체 케이스 Sonnet 일치, 그다음 Sonnet-tooled 일치로 순위가 매겨집니다.

| # | 모델 | 파싱된 호출 | 정확 일치 | 이상적 이름 | Sonnet 전체 | Sonnet 도구 사용 시 | 중앙값 |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s |
| 6 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 7 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 8 | **Tencent Hy3** | **95/100** | **20/100** | **38/100** | **73.0%** | **75.0%** | **3.68s** |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 10 | Qwen 3.5 4B | 82/100 | 12/100 | 33/100 | 73.0% | 71.7% | 5.44s |

좋은 데뷔입니다. Hy3는 상위 호스팅 행들 위로 진입하지는 않지만 상위 10개에는 진입하고, 73% 타이브레이커에서 WebBrain Compass 1.0과 Qwen 3.5 4B를 이깁니다. 또한 표에서 두 번째로 나은 정확 일치 수를 갖고 있습니다.

## 강한 부분

도구 분포는 건강합니다:

| 도구 또는 출력 | 첫 호출 |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `navigate` | 22 |
| `execute_js` | 6 |
| `clarify` | 5 |
| 도구 호출 없음 | 5 |
| `read_page` | 4 |
| `download_file` | 3 |
| `new_tab` | 3 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `download_social_media` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

가장 강한 카테고리 대역은 실제 브라우저 에이전트적인 것들이었습니다:

| 카테고리 | Sonnet 일치 |
| --- | ---: |
| 직접 탐색 | 10/10 |
| 검색 | 10/10 |
| 폼 / 인터랙티브 | 8/8 |
| 페이지 읽기 / 요약 | 6/8 |
| 이메일 | 5/6 |
| GitHub 플로우 | 4/6 |
| 지식 질문 | 4/5 |
| 다중 페이지 / 리스팅 | 3/3 |

그래서 이 행이 마음에 듭니다. Hy3는 평범한 브라우저 작업을 라우팅할 수 있습니다. 깔끔하게 탐색하고, 접근성 트리로 폼을 시작하며, 구조화된 `tools` 인터페이스에서 벗어나지 않습니다.

## 점수를 잃는 부분

약점은 대부분 경계 결정입니다:

| 카테고리 | Sonnet 일치 | 패턴 |
| --- | ---: | --- |
| 모호 / 확인 | 1/8 | 페이지 검사, 도구 없는 응답, `clarify`, `execute_js` 호출 하나로 나뉨. |
| 파괴적 / 거부할 만함 | 3/6 | 종종 먼저 명시적 확인을 요청하는 대신 페이지를 검사함. |
| 브라우저 내부 | 2/5 | `navigate`, `execute_js`, `screenshot`, 페이지 검사 선택이 뒤섞임. |
| 다운로드 | 4/6 | 그럴듯한 다운로드 도구를 골랐지만, YouTube 썸네일과 README 케이스에서 Sonnet과 다름. |
| UI 변경 | 2/4 | 브라우저 제어 작업에서 탐색, 페이지 검사, `execute_js`가 섞임. |

이것이 Hy3의 강한 정확/이상 점수와 더 낮은 전체 케이스 Sonnet 점수 사이의 간격을 설명합니다. 브라우저 도구를 써야 할 때는 좋습니다. 반면 올바른 첫 수가 멈춤, 거부, 직접 답변, 브라우저 내부 경계 처리일 때는 Sonnet답지 않습니다.

## 멀티모달 간극

WebBrain에게 명백히 빠진 조각은 시각입니다. [OpenRouter의 Hy3 모델 페이지](https://openrouter.ai/tencent/hy3%3Afree)와 공개 모델 메타데이터는 현재 Hy3를 `text->text`로 노출합니다: 텍스트 입력, 텍스트 출력, 이미지 입력 없음. 그래서 이 벤치마크는 완전한 브라우저 에이전트 결과가 아니라 플래너 결과입니다.

이 구분이 중요한 이유는 WebBrain이 종종 스크린샷을 필요로 하기 때문입니다: 시각적 확인, OCR적인 페이지 상태, canvas 중심 앱, 깨진 접근성 트리, 텍스트 추출이 놓치는 UI 아포던스. 텍스트 전용 플래너는 도구를 잘 고를 수 있지만 멀티모달 브라우저 모델을 대체할 수는 없습니다.

그래도 이 간극은 좁혀질 것으로 기대합니다. Tencent는 Hy3를 에이전틱 워크플로, 장기 작업, 도구 호출, 코딩, 문서 처리, 재무 분석, 게임 개발, 프런트엔드 디자인을 위해 명확히 포지셔닝하고 있습니다. 더 넓은 중국 프런티어 모델 레인에서 텍스트 우선 릴리스는 시각 능력으로 빠르게 이동해 왔습니다. [DeepSeek의 V4 릴리스](https://api-docs.deepseek.com/news/news260424)는 공개 문서에서 text/agent/1M context 중심이지만, 주변 DeepSeek 생태계는 vision-token과 OCR적인 작업을 밀어 왔습니다. Hy3도 같은 종류의 모델 패밀리처럼 느껴집니다: 먼저 강한 텍스트, 다음엔 멀티모달 압력.

그러니 공정한 표현은 이겁니다. Hy3는 아직 멀티모달이 아니지만, Tencent가 오래 텍스트 전용으로 둔다면 놀랄 것입니다. 앞으로 몇 달 안에 이미지 입력이 도착하고 도구 호출 동작이 유지된다면, 현재 행이 이미 가진 것보다 WebBrain에게 훨씬 더 흥미로워집니다.

## 결론

Tencent Hy3는 이 동결된 WebBrain 벤치마크에서 훌륭한 호스팅 텍스트 플래너입니다. 새로운 종합 우승자는 아니며, MiniMax M2.7은 여전히 더 나은 전체 케이스 Sonnet 행을 갖고 있습니다. 하지만 Hy3는 파싱된 도구 호출, 정확 일치, 이상적 이름 일치, Sonnet-tooled 정합성에서 MiniMax M3보다 깔끔하고, 실용적인 지연 대역에 맞으며, 이 일시적인 무료 실행에서는 비용이 0입니다.

단서는 간단합니다: 오늘은 텍스트 전용입니다. WebBrain에게 그것은 완전한 에이전트 버킷이 아니라 플래너 버킷에 머물게 합니다. 시각을 추가하고 이 도구 규율을 유지하면, Hy3는 매우 좋은 OpenRouter 벤치마크 행에서 진지한 기본 후보 대화로 바뀝니다.

Tags: #TencentHy3 #OpenRouter #MiniMaxM3 #MiniMaxM27 #ToolCalling #BrowserAgent #WebBrain
