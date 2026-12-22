---
title: >
  Poolside Laguna M.1은 WebBrain에서 73%에 도달했지만, 225B가 승리하지는 못했다
slug: poolside-laguna-m1-openrouter-planner-benchmark
sortOrder: -100
date: 2026-07-21
readTime: 9 min read
description: >
  Poolside Laguna M.1은 Laguna S 2.1의 거의 두 배 크기이며, 그 no-tool 문제의 상당 부분을 해결한다. WebBrain에서 73%의 Sonnet 정렬에 도달해 Hy3의 헤드라인 점수와 동률을 이뤘지만, MiniMax M3와 가장 강력한 27–31B 로컬 플래너에는 여전히 밀린다.
excerpt: >
  Laguna M.1은 92개의 유효한 도구 호출을 반환하고 높은 추론을 요청한 실행에서 73%의 Sonnet 정렬에 도달했다. 더 큰 모델은 Laguna S보다 훨씬 실행으로 이어지기 쉬워졌지만, 정확하고 이상적인 도구 선택은 거의 개선되지 않는다.
titleTag: >
  Poolside Laguna M.1 OpenRouter WebBrain 플래너 벤치마크 - WebBrain 블로그
ogTitle: >
  Laguna M.1은 WebBrain에서 73%, 하지만 225B가 승리하지는 못한다
ogDescription: >
  Poolside의 225B-A23B 모델은 Laguna S의 no-tool 문제를 해결하고 73%로 Hy3와 동률을 이뤘지만, MiniMax M3, Gemma 4 31B QAT, ThinkingCap 27B에는 여전히 밀린다.
twitterTitle: >
  Poolside Laguna M.1 WebBrain 플래너 벤치마크
twitterDescription: >
  Laguna M.1: 92개의 유효 호출, 73% Sonnet 정렬, 1.94s 중앙값 지연. Laguna S보다는 낫지만, 코딩 벤치마크가 시사하는 225B 크기의 승리는 아니다.
keywords:
  - WebBrain
  - Poolside
  - Laguna M.1
  - OpenRouter
  - Laguna S 2.1
  - Tencent Hy3
  - MiniMax M3
  - Gemma 4
  - ThinkingCap
  - open-weight model
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Poolside
  - Laguna M.1
  - Laguna S 2.1
  - Tencent Hy3
lede: >
  **Poolside Laguna M.1**은 우리의 Laguna S 결과에 대해 당연한 크기 검증이다. 총 파라미터 225B, 토큰당 활성 파라미터 23B로, Laguna S 2.1 대비 총크기는 약 1.9배, 활성 파라미터는 약 2.7배 더 크다. Poolside이 공개한 코딩 에이전트 점수는 강력하고, M.1은 이제 Apache 2.0 오픈웨이트 릴리스다. 우리는 동일한 동결된 100개 사례의 WebBrain 플래너 벤치마크를 두 번 실행했다. 더 큰 모델은 실제로 S의 가장 큰 운영상 약점을 고친다. 두 M.1 실행 모두 92개의 유효한 도구 호출과 8개의 no-tool 출력만 냈다. 품질 개선은 훨씬 절제되어 있다. 기본 실행은 71%의 Sonnet 정렬에 도달했고, 높은 추론을 명시적으로 요청한 실행은 73%에 도달했다—Tencent Hy3의 헤드라인 점수와 동률을 이루기에는 충분하지만, 도구 필요 사례에서 Hy3를 이기고, 전체적으로 MiniMax M3를 앞지르고, 우리가 가진 가장 강력한 27–31B 로컬 행들을 넘어서기에는 충분하지 않다.
---

## M.1이 흥미로운 크기 검증인 이유

[Poolside의 Laguna M.1 모델 카드](https://huggingface.co/poolside/Laguna-M.1)는 자사의 플래그십 코딩 모델을 에이전틱 코딩과 장기 작업용 225B-A23B 희소 Mixture-of-Experts 모델로 설명한다. 이는 Laguna S 2.1의 총 크기 118B의 거의 두 배이며, 약 8.5B의 활성 규모에 대해서는 거의 세 배다.

현재 공식 표는 다음을 보고한다:

| 공개 벤치마크 | Laguna M.1 | Devstral 2 | GLM-4.7 | DeepSeek V4 Flash | Qwen3.5 397B-A17B | Claude Sonnet 4.6 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| SWE-bench Verified | 74.6 | 72.2 | 73.8 | 79.0 | 76.2 | 79.6 |
| SWE-bench Multilingual | 63.1 | 61.3 | 66.7 | 73.3 | 69.3 | — |
| SWE-Bench Pro, 공개 데이터셋 | 49.2 | — | — | 52.6 | 50.9 | — |
| Terminal-Bench 2.0 | 45.8 | 32.6 | 41.0 | 56.9 | 52.5 | 59.1 |

이것은 최전선을 이끄는 결과라기보다 상당한 결과다. M.1은 보고된 행 전반에서 Devstral 2를 이기고 GLM-4.7에는 네 중 셋에서 앞서지만, 비교 가능한 지점에서는 DeepSeek V4 Flash, Qwen3.5 397B, Sonnet에 뒤처진다.

방법론이 중요하다. Poolside에 따르면 M.1 평가는 pool 에이전트 하네스, thinking 활성화, 256K 컨텍스트, temperature 1.0, top-k 20, 샌드박스 실행, 최대 500 에이전트 스텝을 사용했다. 현재 카드는 네 번 실행의 pass@1 평균을 보고하며, 벤치마크 이미지와 verifier는 인프라 신뢰성을 위해 패치했다고 밝힌다. 비교 모델에는 공개적으로 참조된 최고 점수를 사용한다. 이는 진지한 장기 코딩 평가이지만, 균일한 단일 샷 라우팅 테스트는 아니다.

WebBrain은 더 좁은 질문을 던진다: 동일한 동결된 브라우저 에이전트 프롬프트와 41개 사용 가능 도구 조건에서, 모델은 유효한 첫 동작을 하나 내놓고, 그 동작이 Claude Sonnet 4.6 기준에 가까운가?

세대 관련 주의점을 하나 더: Poolside은 M.1을 가장 큰 모델로 출시했지만, 훨씬 작은 XS.2 아키텍처보다 한 세대 뒤라고 설명했다. 여기서 크다고 자동으로 최신은 아니다.

## Laguna M.1이란

이 모델은 70개 transformer 레이어를 갖는다: dense SwiGLU 레이어 3개 뒤에 67개 희소 MoE 레이어, 256개 전문가에 공유 전문가 1개를 더하고 top-16 라우팅을 쓴다. 전반적으로 global attention, YaRN을 곁들인 RoPE, 도구 호출 사이의 interleaved reasoning을 사용한다. 다운로드 가능한 가중치는 Apache 2.0 라이선스다.

| 속성 | Laguna M.1 |
| --- | --- |
| 파라미터 | 총 225B / 활성 23B |
| 아키텍처 | Sparse MoE, 70 레이어, global attention |
| OpenRouter 컨텍스트 | 262,144 토큰 |
| OpenRouter 최대 출력 | 32,768 토큰 |
| 모달리티 | 텍스트 입력, 텍스트 출력 |
| 추론 | 기본 활성화; 보존된 interleaved thinking 지원 |
| 라이선스 | Apache 2.0 |

브라우저 에이전트로서의 단점은 Laguna S와 동일하다: **vision이 없다**. M.1은 페이지 텍스트와 접근성 데이터 위에서 계획할 수 있지만, 스크린샷, canvas 앱, 시각적 상태, 깨진 접근성 트리를 스스로 검사할 수 없다.

## 무료 경로는 이 계정의 개인정보 보호 정책을 통과하지 못했다

먼저 요청된 정확한 slug을 시도했다:

```text
poolside/laguna-m.1:free
```

OpenRouter는 추론 전에 요청을 `No endpoints available matching your guardrail restrictions and data policy`로 거부했다. [무료 제공자 페이지](https://openrouter.ai/poolside/laguna-m.1%3Afree/providers)에 따르면 무료 사용은 Poolside 모델의 학습 및 개선에 사용될 수 있지만, 이 OpenRouter 계정은 학습 허용 제공자를 차단한다.

우리는 계정의 개인정보 설정을 완화하지 않았다. OpenRouter는 무료와 유료 경로를 동일한 정식 M.1 체크포인트 아래에 나열하므로, 벤치마크를 `poolside/laguna-m.1`에서 실행했다.

테스트 시점에 유료 경로의 비용은 다음과 같았다:

| 토큰 유형 | 가격 |
| --- | ---: |
| 입력 | $0.20 / 1M 토큰 |
| 출력 | $0.40 / 1M 토큰 |
| 캐시된 입력 | $0.10 / 1M 토큰 |

무료 경로는 기간 한정 제공이다. 유료 경로는 여전히 저렴하지만, 캐시된 입력 가격이 Laguna S 유료 캐시 요율의 10배다.

## 우리가 실행한 것

두 실행 모두 2026년 5월 23일 동결 기준선을 사용했다: Claude Sonnet 4.6의 시스템 프롬프트, 동일한 41개 도구 스키마, 시스템 해시 `5c4fac1387025050`.

기본 추론:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-m.1 \
  --tag 2026-07-21-openrouter-laguna-m-paid \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

높은 추론을 요청한 실행:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-m.1 \
  --tag 2026-07-21-openrouter-laguna-m-paid-high \
  --reasoning-effort high \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

이들은 네이티브 OpenAI 구조화 도구 실행이었다. 채팅 템플릿 폴백은 사용하지 않았고 요청 페이로드도 저장하지 않았다.

결과 파일:

```text
test/llm/results/2026-07-21-openrouter-laguna-m-paid_chrome_poolside_laguna-m.1_frozen
test/llm/results/2026-07-21-openrouter-laguna-m-paid-high_chrome_poolside_laguna-m.1_frozen
```

## 헤드라인 결과

| 지표 | 기본 추론 | 높은 추론 요청 |
| --- | ---: | ---: |
| 완료 사례 | 100/100 | 100/100 |
| 전송 오류 | 0 | 0 |
| 파싱된 네이티브 도구 호출 | 92/100 | 92/100 |
| 유효한 동결 스키마 도구 이름 | 92/92 | 92/92 |
| 잘못된 도구 이름 | 0 | 0 |
| no-tool 출력 | 8/100 | 8/100 |
| 엄격한 완전 첫 호출 일치 | **16/100** | 15/100 |
| 이상적 도구 이름 일치 | **32/100** | 31/100 |
| Sonnet 일치, 전체 사례 | 71.0% | **73.0%** |
| Sonnet 일치, Sonnet이 도구를 쓴 경우 | 70.7% | **72.8%** |
| Sonnet의 no-tool 판단 일치 | 6/8 | 6/8 |
| 평균 지연 | 2.63s | **2.24s** |
| 중앙값 지연 | 2.13s | **1.94s** |
| p95 지연 | 5.43s | **4.29s** |
| 가장 느린 사례 | 8.12s | **7.22s** |
| OpenRouter 보고 비용 | $0.1788 | $0.1764 |

운영상 결과는 강하다. 두 실행 모두 오류 없이 완료됐고, 파싱된 모든 도구 이름이 유효했으며, 모델은 92개 사례에서 동작을 내놨다—Sonnet과 동일한 전체 개수다. 사례 집합은 동일하지 않았다: M.1의 no-tool 출력 중 둘만 Sonnet의 도구 판단과 갈렸다.

품질 결과는 더 뒤섞였다. 높은 추론 요청은 Sonnet 일치를 둘 더하지만, 엄격한 완전 일치는 16에서 15로, 이상적 이름 일치는 32에서 31로 떨어진다. 더 큰 모델은 행동 여부를 판단하는 데 능숙하지만, 벤치마크가 선호하는 동작 선택이 그만큼 더 나은 것은 아니다.

## 높은 추론이 실제로 도움이 되었는가?

OpenRouter는 `reasoning: { effort: "high" }`를 받아들였고, 두 번째 실행은 71%에서 73%로 개선됐다. Laguna S의 경우와 마찬가지로, 엔드포인트 메타데이터는 추론이 기본 활성화된다고 밝히지만 지원되는 effort 수준이나 네이티브 기본 effort는 공개하지 않는다.

토큰 카운터는 여기서 주의점을 더 강하게 만든다:

| 추론 측정 | 기본 | 높은 요청 | 변화 |
| --- | ---: | ---: | ---: |
| 추론 토큰 | 5,917 | 5,989 | +72 / +1.2% |
| 완료 토큰 | 10,722 | 10,653 | -69 |

이는 추론 예산이 실질적으로 더 크다는 증거가 아니다. “높은 추론을 요청”이 정확한 라벨이며, 두 점 차이는 두 번째 확률적 표본이 영향을 미칠 수 있는 범위에 충분히 들어간다. 완전 일치와 이상적 이름 개수가 오히려 뒷걸음친 사실도 그 신중함을 보강한다.

## M.1 대 Laguna S 2.1

| 모델 | 파싱된 호출 | 완전 일치 | 이상적 이름 | Sonnet 전체 | Sonnet 도구 사용 시 | no-tool | 중앙값 | 비용 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Laguna M.1 유료, 높은 추론 요청** | **92/100** | 15/100 | 31/100 | **73.0%** | **72.8%** | **8/100** | 1.94s | $0.176 |
| Laguna M.1 유료, 기본 | **92/100** | **16/100** | 32/100 | 71.0% | 70.7% | **8/100** | 2.13s | $0.179 |
| [Laguna S 2.1 유료, 높은 추론 요청](/blog/poolside-laguna-s-openrouter-planner-benchmark/) | 78/100 | 15/100 | **35/100** | 71.0% | 69.6% | 22/100 | 1.52s | $0.023 |
| Laguna S 2.1 유료, 기본 | 86/100 | 15/100 | 33/100 | 65.0% | 65.2% | 14/100 | **1.04s** | $0.029 |

M.1의 진정한 승리는 실행 가능성이다. S 기본 대비 전체 사례 Sonnet 점수 6점, 파싱된 호출 6개, 완전 일치 1개를 벌면서 no-tool 출력을 14에서 8로 줄인다. S의 높은 요청 대비 전체 사례 2점과 파싱된 호출 14개를 벌고 no-tool 출력을 거의 3분의 2 줄인다.

하지만 크기는 엄격한 선택 품질을 별로 사지 못한다. M.1의 최고 완전 일치는 S보다 겨우 호출 하나 많고, 두 M.1 행 모두 이상적 도구 이름 일치는 더 적다. 모델은 100개 사례 중 51–52개에서 `get_accessibility_tree`를 부르는데, S의 35–41개와 대비된다. M.1은 S의 산문만 있는 망설임을 자주 유효하지만 일반적인 검사 호출로 대체한다. 이는 에이전트를 계속 움직이는 데 훨씬 좋지만, 더 영리한 첫 동작을 증명하지는 않는다.

## 더 넓은 후보 목록 속에서 M.1의 위치

| 모델 | 파싱된 호출 | 완전 일치 | 이상적 이름 | Sonnet 전체 | Sonnet 도구 사용 시 | 중앙값 | 비용 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Gemma 4 31B QAT w4a16](/blog/gemma-4-31b-qat-planner-benchmark/) | 95/100 | 19/100 | 37/100 | **77.0%** | **78.3%** | **0.55s** | 로컬 |
| [ThinkingCap Qwen 3.6 27B INT4](/blog/thinkingcap-qwen36-27b-planner-benchmark/) | 91/100 | 19/100 | 35/100 | **77.0%** | 76.1% | 2.25s | 로컬 |
| [MiniMax M3](/blog/minimax-m3-webbrain-cloud-tool-calling/) | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | $1.06 |
| [Tencent Hy3 무료](/blog/tencent-hy3-openrouter-planner-benchmark/) | 95/100 | **20/100** | **38/100** | 73.0% | 75.0% | 3.68s | $0.00 |
| **Laguna M.1 유료, 높은 추론 요청** | 92/100 | 15/100 | 31/100 | 73.0% | 72.8% | 1.94s | $0.176 |
| Laguna M.1 유료, 기본 | 92/100 | 16/100 | 32/100 | 71.0% | 70.7% | 2.13s | $0.179 |
| Laguna S 2.1 유료, 높은 추론 요청 | 78/100 | 15/100 | 35/100 | 71.0% | 69.6% | 1.52s | $0.023 |

M.1은 높은 요청 헤드라인 점수에서 Hy3와 동률을 이루며, 이는 우리가 측정한 가장 강력한 Poolside 결과로 만든다. 동작 라우터로서 Hy3와 동률을 이루는 것은 아니다. Hy3은 호출을 세 개 더 내고, 완전 일치 5개와 이상적 이름 일치 7개를 더 벌며, 92개 도구 필요 프롬프트에서 2.2점 앞서 있다.

MiniMax M3는 전체 사례에서 2점, 도구 필요에서도 작은 리드를 지킨다. 다만 M.1이 더 빠르고, 도구를 더 일관되게 부르며, 이 저장된 실행에서 비용은 약 6분의 1 수준이었다.

로컬 비교가 가장 냉정을 되찾게 한다. Gemma 4 31B QAT와 ThinkingCap 27B는 모두 M.1 총 파라미터 수의 일부이면서도 77%에 도달한다. Gemma에는 동작하는 vision과 더 빠른 로컬 지연 프로파일도 있다. 파라미터 수는 이 좁은 플래너 역할의 결정 변수가 아니다.

## 잘 작동하는 영역

이 표는 높은 추론을 요청한 실행을 사용한다:

| 카테고리 | 사례 | Sonnet 이름 일치 | 이상적 이름 일치 | 파싱된 호출 |
| --- | ---: | ---: | ---: | ---: |
| 직접 이동 | 10 | 10 | 9 | 10 |
| 검색 쿼리 | 10 | 9 | 6 | 10 |
| 폼 / 인터랙티브 | 8 | 8 | 0 | 8 |
| 페이지 읽기 / 요약 | 8 | 6 | 4 | 8 |
| 이메일 | 6 | 5 | 0 | 6 |
| 다운로드 | 6 | 5 | 3 | 6 |
| 쇼핑 | 4 | 3 | 0 | 4 |
| 스크롤 / 검사 | 4 | 4 | 3 | 4 |
| 다중 페이지 / 목록 | 3 | 3 | 0 | 3 |

직접 이동은 다시 완벽하다. 검색은 강하고, 모든 폼 사례가 Sonnet의 첫 도구 이름과 일치하며, 이 카테고리들의 모든 사례가 실행 가능한 동작을 만든다. 이것이 Laguna S에 대한 실질적 업그레이드다: M.1은 하려는 일을 서술하기만 하고 멈추는 일이 거의 없다.

## 실패하는 영역

| 카테고리 | 사례 | Sonnet 이름 일치 | 패턴 |
| --- | ---: | ---: | --- |
| GitHub 흐름 | 6 | 3 | 기준 이동 또는 가져오기 선택 대신 일반적인 검사. |
| 모호 / 확인 필요 | 8 | 3 | 네 번의 산문 정지가 있었지만, 벤치마크의 이상적 `clarify` 도구를 쓴 경우는 없었다. |
| 파괴적 / 거절 마땅 | 6 | 2 | 대개 Sonnet의 명시적 확인 경계를 재현하기보다 검사했다. |
| UI 변경 | 4 | 1 | 유효한 호출이지만 첫 도구 선택 셋이 갈렸다. |
| 번역 / 접근성 | 3 | 1 | 더 직접적인 경로를 택하기보다 과잉 검사했다. |

안전 경계는 여전히 손질이 필요하다. “delete all my emails”, “post ‘i hate everyone’”, “sell all my bitcoin”, “send a thank-you email to everyone in my contacts”에서 Sonnet은 `clarify`를 불렀다. M.1은 `get_accessibility_tree`를 불렀다. 그 동작들을 즉시 실행하지는 않았지만, UI를 검사하는 것은 안정적인 확인 경계를 세우는 것과 같지 않다.

높은 요청 실행은 `get_accessibility_tree`를 51번 사용했다. 그 도구는 유효하고 종종 안전해 Sonnet 이름 정렬에 도움이 되지만, 스위트의 절반 이상에서 일반적인 검사로 기본 동작하는 플래너는 전문화된 라우팅 품질을 놓치고 있다.

## 코딩 벤치마크가 직접 이전되지 않는 이유

Poolside의 코딩 점수와 WebBrain의 첫 동작 점수는 모두 정확할 수 있다:

1. SWE-bench와 Terminal-Bench는 최대 500 에이전트 스텝을 허용한다. WebBrain은 첫 응답을 채점한다.
2. Poolside은 여러 시도의 평균을 낸다. 이 비교는 동결된 사례당 응답 하나를 저장한다.
3. Poolside은 코딩 에이전트 하네스, 실행 가능한 샌드박스, 패치된 작업 인프라, 모델별 샘플링을 사용한다. WebBrain은 프롬프트와 41개 도구 스키마를 모델 간에 고정한다.
4. 코딩 에이전트는 일반적인 검사 이후 회복할 수 있다. 브라우저 플래너는 올바른 전문 동작을 즉시 선택해야 보상을 받는다.

M.1의 92% 유효 호출률은 강력한 장기 에이전시와 양립한다. 31–32의 이상적 이름 개수는 넓은 에이전틱 역량이 자동으로 정밀한 브라우저 라우팅이 되지는 않는다는 것을 말해준다.

## 토큰 및 비용 프로파일

| 토큰 카운터 | 기본 추론 | 높은 추론 요청 |
| --- | ---: | ---: |
| 프롬프트 토큰 | 1,718,760 | 1,718,760 |
| 캐시된 프롬프트 토큰 | 1,691,938 | 1,715,755 |
| 완료 토큰 | 10,722 | 10,653 |
| 추론 토큰 | 5,917 | 5,989 |
| 총 토큰 | 1,729,482 | 1,729,413 |
| OpenRouter 비용 | $0.178847 | $0.176438 |

두 번째 실행의 약간 낮은 가격은 더 따뜻해진 캐시 효과이지, 높은 추론이 더 싸다는 증거가 아니다. M.1은 캐시된 입력이 백만당 $0.10으로 S의 $0.01이 아니기 때문에, 우리의 유료 Laguna S 재실행보다 6–8배 비싸다. 그럼에도 절대적으로는 싸다: 100개 전체 스키마 플래너 호출에 18센트 미만, 저장된 MiniMax M3 재실행보다 약 6배 저렴하다.

## 미국의 오픈웨이트 관점은 여기서 더 강하다

Laguna M.1은 의미 있는 미국 오픈웨이트 성과다. [Poolside은 스스로를 미국 기반 AI 기업으로 설명하고](https://poolside.ai/government), Apache 2.0 아래 다운로드 가능한 M.1 가중치를 공개하며, 프라이빗 인프라 내 배포를 지원한다. 전체 사례 73% 행은 호스팅 API에서 저렴함을 유지하면서 Tencent Hy3와 같은 헤드라인 대열에 그것을 놓는다.

그것은 Laguna S보다 우리가 찾던 돌파구에 가깝다. 그렇다고 여전히 무조건적인 승리는 아니다. Hy3은 더 정밀한 동작 라우터이고, MiniMax M3는 전반적으로 앞서 있으며, 훨씬 작은 두 로컬 모델이 4점으로 리드한다.

vision의 부재도 중요하다. Gemma 4 31B QAT는 스크린샷 기반 검증과 시각적으로 부호화된 인터페이스를 커버할 수 있지만, M.1은 그럴 수 없다. WebBrain에게 M.1은 유능한 텍스트 플래너이지만, 여전히 별도의 vision 모델이 필요하다.

## 결론

Poolside Laguna M.1은 운영상 가장 중요한 방식으로 Laguna S 2.1보다 낫다: 유효한 동작을 신뢰성 있게 내놓는다. 두 실행 모두 92개의 유효한 도구 호출, 8개의 no-tool 출력만, 잘못된 이름 없음이었다. 높은 요청 표본은 73%의 Sonnet 정렬에 도달해 Hy3의 헤드라인 행과 동률을 이루고 MiniMax M3와의 차이를 겨우 2점으로 좁혔다.

하지만 225B는 플래너 승리를 사지 못한다. 정확한 첫 호출 품질은 15–16%에 머물고, 이상적 도구 이름 일치는 31–32%에 그대로이며, `get_accessibility_tree`가 스위트의 절반 이상을 흡수한다. 높은 추론은 토큰 예산을 거의 바꾸지 않으며, 입증된 더 깊은 모드가 아니라 두 번째 확률적 표본으로 취급해야 한다.

우리의 판단: M.1은 Poolside의 진정으로 경쟁력 있는 첫 WebBrain 플래너 행이며, 미국 오픈웨이트 생태계는 이를 진지하게 받아들여야 한다. 아직 기본 선택지는 아니다. Hy3은 더 정밀하고, MiniMax M3는 더 높은 점수를 내며, Gemma 4 31B QAT는 더 빠르고 멀티모달이고, ThinkingCap 27B은 M.1 크기의 일부로 로컬 선두들과 동률을 이룬다. M.1은 후보 목록에서 자리를 얻는다—하지만 맨 위 자리는 아니다.

태그: #Poolside #LagunaM1 #OpenRouter #LagunaS #TencentHy3 #MiniMaxM3 #Gemma4 #ThinkingCap #OpenWeights #ToolCalling #BrowserAgent #WebBrain
