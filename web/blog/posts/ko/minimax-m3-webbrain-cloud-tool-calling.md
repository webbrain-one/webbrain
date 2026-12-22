---
title: >
  MiniMax M3와 WebBrain Compass 1.0이 동결된 WebBrain 플래너 벤치마크에 등장
slug: minimax-m3-webbrain-cloud-tool-calling
sortOrder: -10
date: 2026-06-21
readTime: 6 min read
description: >
  MiniMax M3은 OpenRouter를 통해, WebBrain Compass 1.0은 api.webbrain.one을 통해 WebBrain의 동결된 100케이스 브라우저 에이전트 첫 도구 벤치마크에서 실행한 뒤, Sonnet 4.6 비교 표를 갱신했습니다.
excerpt: >
  MiniMax M3는 Sonnet 첫 도구 정합성 75%로, 이전 MiniMax M2.7 실행보다 낮았습니다. WebBrain Compass 1.0은 훨씬 낮은 실행 비용으로 73% 정합성에 도달했지만, 이 테스트 경로에서는 지연 시간이 더 높았습니다.
titleTag: >
  MiniMax M3와 WebBrain Compass 1.0이 동결된 WebBrain 플래너 벤치마크에 등장 - WebBrain 블로그
ogTitle: >
  WebBrain의 동결된 플래너 벤치에서의 MiniMax M3와 WebBrain Compass 1.0
ogDescription: >
  OpenAI 호환 호스트형 실행 두 종이 WebBrain 첫 도구 벤치마크에 합류했습니다: OpenRouter를 통한 MiniMax M3와 api.webbrain.one을 통한 WebBrain Compass 1.0.
twitterTitle: >
  MiniMax M3와 WebBrain Compass 1.0 플래너 벤치마크
twitterDescription: >
  MiniMax M3: Sonnet 정합성 75%. WebBrain Compass 1.0: 73%. 동일한 동결된 41도구 WebBrain 하네스.
keywords:
  - WebBrain
  - MiniMax M3
  - WebBrain Compass
  - OpenRouter
  - browser agent
  - tool calling
  - Claude Sonnet
  - LLM benchmark
tags:
  - MiniMax M3
  - WebBrain Compass
  - Claude Sonnet
lede: >
  WebBrain의 동결된 첫 도구 벤치마크에 OpenAI 호환 호스트형 플래너 실행 두 종을 추가했습니다: OpenRouter를 통한 **minimax/minimax-m3**와 `https://api.webbrain.one/v1`을 통한 **webbrain-cloud 1.0**입니다. 의외인 점은 MiniMax M3가 이 하네스에서 이전 MiniMax M2.7 결과를 넘지 못한다는 것입니다. WebBrain Compass는 Sonnet 정합성에서 M3에 근소하게 뒤지며, 재실행 비용은 훨씬 낮았지만 이 엔드포인트 경로에서는 훨씬 느렸습니다.
---

## 무엇을 실행했는가

두 실행 모두 동일한 100개의 단일 턴 브라우저 에이전트 프롬프트와, 비교 가능한 플래너 결과에 사용하는 동일한 동결 기준선을 사용했습니다:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model minimax/minimax-m3 \
  --tag 2026-06-21-openrouter-minimax-m3 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json

node test/llm/run-llamacpp.mjs \
  --base https://api.webbrain.one/v1 \
  --model "webbrain-cloud 1.0" \
  --tag 2026-06-21-webbrain-cloud-final \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

호환성 앵커는 2026년 5월 23일에 동결된 Sonnet 4.6 WebBrain 프롬프트와 41도구 스키마, 시스템 해시 `5c4fac1387025050`입니다. 이 호스트형 엔드포인트 둘 다 OpenAI 구조화 도구를 네이티브로 지원하므로, 게시된 실행에서는 로컬 채팅 템플릿 호환 실험에 사용한 텍스트 호출 폴백이 아니라 오래된 동결 도구 세트를 네이티브 `tools`로 사용했습니다.

결과 파일:

```text
test/llm/results/2026-06-21-openrouter-minimax-m3_chrome_minimax_minimax-m3_frozen
test/llm/results/2026-06-21-webbrain-cloud-final_chrome_webbrain-cloud_1.0_frozen
```

## 핵심 결과

| 지표 | MiniMax M3 (OpenRouter 경유) | WebBrain Compass 1.0 |
| --- | ---: | ---: |
| 완료된 케이스 | 100/100 | 100/100 |
| 전송 오류 | 0 | 0 |
| 파싱된 도구 호출 | 85/100 | 90/100 |
| 엄격한 첫 호출 정확 일치 | 17/100 | 16/100 |
| 이상값 대비 도구 이름 일치 | 32/100 | 35/100 |
| Sonnet 일치, 전체 케이스 | 75.0% | 73.0% |
| Sonnet 일치, Sonnet이 도구를 쓴 경우 | 73.9% | 72.8% |
| 지연 시간 중앙값 | 3.1s | 8.8s |
| p95 지연 시간 | 8.2s | 47.1s |
| 총 실측 시간 | 214s (동시성 2) | 1,388s (동시성 1) |
| 보고된 실행 비용 | $1.06 | $0.12 |

명료한 해석: MiniMax M3는 확실한 호스트형 플래너이지만, 이 첫 도구 벤치마크에서 저장된 MiniMax M2.7 결과에 대한 업그레이드는 아닙니다. WebBrain Compass 1.0은 Sonnet 정합성에서 약간 약하지만, 보고된 사용량 필드에서는 더 저렴하고 파싱된 도구 호출을 더 많이 생성했습니다.

지연 시간에는 한 가지 단서가 필요합니다. MiniMax M3는 이전 OpenRouter식 실행과 동일하게 동시성 2로 실행했습니다. WebBrain Compass는 동시성 1로 실행해야 했으며, 동시성 2 시도는 이 환경에서 전송 장애를 일으켰습니다. 따라서 케이스당 지연 시간 중앙값은 직접 비교하되, 실측 시간은 엔드포인트 경로별 값으로 취급하십시오.

## MiniMax M3 대 MiniMax M2.7

제가 가장 관심 있게 본 비교입니다.

| 모델 | 파싱 호출 | 정확 | 이름 | Sonnet 전체 | Sonnet 도구 사용 시 | 중앙값 | 비용 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 77.0% | 76.1% | 3.1s | $0.16 |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |

M3는 파괴적인 후퇴를 하지 않았습니다. 여전히 대부분의 로컬 실행보다 Sonnet을 잘 따릅니다. 그러나 이전 M2.7 결과는 여기서 공개하는 모든 품질 지표에서 여전히 더 강합니다: 더 많은 파싱된 도구 호출, 더 많은 정확한 첫 동작, 더 높은 도구 이름 일치, 더 나은 Sonnet 정합성. M3는 이 재실행에서 훨씬 높은 비용도 보고했습니다.

그것이 일반적으로 M3가 더 약한 모델이라는 뜻은 아닙니다. 이것은 오래된 WebBrain 스키마에 동결된 좁은 첫 도구 브라우저 에이전트 라우팅 하네스입니다. 다만 모델 이름이 더 최신이라고 해서 플래너 표에서 M2.7을 M3로 묵묵히 대체해서는 안 된다는 뜻입니다.

## WebBrain Compass 1.0

WebBrain Compass 1.0은 Sonnet 정합성에서 MiniMax M3 바로 아래에 자리했습니다:

| 모델 | 파싱 호출 | 정확 | 이름 | Sonnet 전체 | Sonnet 도구 사용 시 | 중앙값 | 비용 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |
| WebBrain Compass 1.0 | 90/100 | 16% | 35% | 73.0% | 72.8% | 8.8s | $0.12 |

프로필은 다릅니다. WebBrain Compass는 M3보다 더 많은 도구 호출과 약간 더 나은 이상 도구 이름 점수를 생성했지만, Sonnet의 첫 도구 선택과 일치하는 빈도는 더 적었고 이 실행에서 지연 시간이 훨씬 높았습니다. 100케이스 재실행 비용도 훨씬 낮게 보고했습니다.

제품 사용에는 이것이 합리적인 기본 클라우드 프로필입니다: 저렴하고, OpenAI 호환이며, 네이티브 도구 지원이고, 유용할 만큼 상위 호스트형 플래너 등급에 가깝습니다. 벤치마크 리더보드에서는 전체 케이스 Sonnet 점수 기준으로 MiniMax M3 아래, Qwen 3.5 4B 행 위에 위치합니다.

## 갱신된 Sonnet 4.6 비교

이 표는 저장된 Claude Sonnet 4.6 실행을 첫 도구 참조로 사용합니다. 「전체 일치」는 100개 프롬프트 전체를 셉니다. 「Sonnet 도구 사용 시 일치」는 Sonnet이 도구 호출을 출력한 92개 프롬프트만 셉니다. 「정확」과 「이름」은 Sonnet 참조가 아니라 `expected/NNN.json`에 대한 더 엄격한 재실행입니다.

| # | 모델 | 전체 일치 | Sonnet 도구 사용 시 일치 | 도구 호출률 | 유효 이름률 | 정확 | 이름 | 중앙값 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ref | Claude Sonnet 4.6 | 100.0% | 100.0% | 92% | 92% | 19% | 41% | 2.8s |
| 1 | Gemma 4 31B QAT w4a16 | 77.0% | 78.3% | 95% | 95% | 19% | 37% | 0.55s |
| 2 | Qwen 3.6 27B | 77.0% | 77.2% | 92% | 92% | 18% | 37% | 10.2s |
| 3 | MiniMax M2.7 | 77.0% | 76.1% | 88% | 88% | 23% | 36% | 3.1s |
| 4 | MiniMax M3 | 75.0% | 73.9% | 85% | 85% | 17% | 32% | 3.1s |
| 5 | Intel Gemma 4 31B int4 AutoRound | 74.0% | 72.8% | 88% | 88% | 14% | 34% | 0.63s |
| 6 | WebBrain Compass 1.0 | 73.0% | 72.8% | 90% | 90% | 16% | 35% | 8.8s |
| 7 | Qwen 3.5 4B | 73.0% | 71.7% | 82% | 82% | 12% | 33% | 5.5s |
| 8 | Gemma 4 26B-A4B | 71.0% | 70.7% | 87% | 87% | 13% | 30% | 1.4s |
| 9 | Qwen 3.6 35B-A3B | 70.0% | 70.7% | 90% | 90% | 18% | 38% | 10.3s |
| 10 | Qwen 3.5 9B | 70.0% | 69.6% | 90% | 90% | 15% | 35% | 0.91s |
| 11 | Gemma 4 E4B | 68.0% | 68.5% | 87% | 87% | 14% | 35% | 4.5s |
| 12 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 93% | 16% | 36% | 2.6s |
| 13 | Gemma 4 12B QAT w4a16 | 67.0% | 67.4% | 92% | 92% | 14% | 33% | 0.43s |
| 14 | DiffusionGemma 26B-A4B | 67.0% | 64.1% | 79% | 79% | 10% | 26% | 0.35s |
| 15 | Gemma 4 E2B | 63.0% | 60.9% | 76% | 76% | 12% | 31% | 4s |
| 16 | Gemma 4 12B Coder Fable5 Composer 2.5 | 61.0% | 62.0% | 94% | 94% | 9% | 26% | 1.9s |
| 17 | Cohere North-Mini-Code 1.0 | 59.0% | 58.7% | 93% | 93% | 9% | 24% | 3.2s |
| 18 | Browser-Use Qwen 30B-A3B Q4 | 43.0% | 45.7% | 93% | 88% | 12% | 35% | 0.48s |
| 19 | LFM 2.5 | 40.0% | 38.0% | 83% | 83% | 4% | 23% | 6s |
| 20 | Qwen 3.5 0.8B | 37.0% | 34.8% | 90% | 90% | 7% | 15% | 0.45s |
| 21 | Qwen 3.5 2B | 36.0% | 34.8% | 89% | 89% | 4% | 7% | 0.78s |
| 22 | VibeThinker 3B BF16 | 33.0% | 32.6% | 84% | 83% | 2% | 19% | 5s |
| 23 | Molmo2 8B | 8.0% | 0.0% | 2% | 1% | 0% | 0% | 1.7s |

표 상단은 점점 붐비고 있지만 결론은 변하지 않았습니다. 가장 좋은 저장된 Sonnet 정합성 결과는 여전히 Gemma 4 31B QAT / Qwen 3.6 27B / MiniMax M2.7 클러스터입니다. MiniMax M3는 그 클러스터 바로 아래에 합류합니다. M3는 M2.7의 거의 두 배 크기이므로, 이 작업에서 그 결과는 정당화하기 어렵습니다: 더 크고, 더 비싸고, 동결된 플래너 실행에서 더 약한 것은 가치 있는 교환이 아닙니다.

WebBrain Compass 1.0은 한 행 더 아래에 있지만, 여기서는 더 유용한 제품 이야기입니다. 무료 티어가 있는 훌륭한 참가자이며, 로컬 LLM이 준비되지 않은 사람들에게 작동하는 WebBrain 경로를 제공합니다. 호스트형 경로 주변의 브라우저 측 최적화를 조정하면서 계속 개선될 것으로도 기대됩니다.

## 무엇이 바뀌는가

호스트형 플래너 라우팅에서는, M3가 더 최신 프롬프트나 다른 도구 형식으로 재실행에서 이길 때까지 표에서 MiniMax M2.7을 MiniMax M3 앞에 유지하겠습니다. M3는 좋지만, 동결된 WebBrain 결과는 기본 모델 변경을 정당화하지 못합니다. 특히 더 최신 모델이 약 두 배 크기일 때는 더 그렇습니다.

WebBrain Compass의 경우, 결과는 리더보드용보다 제품용에 가깝습니다. 오래된 구조화 도구 인터페이스를 문제없이 통과했고, 최종 실행에서 전송 오류 없이 100개 케이스를 모두 완료했으며, Sonnet 정합성에서 호스트형 MiniMax 등급에 가깝게 유지했습니다. 지연 시간에는 엔드포인트 작업이 필요하지만, 품질/비용 형태는 사용할 수 있고, 무료 티어는 로컬 모델을 설정하기 전에 WebBrain을 시도하려는 사람에게 실용적인 기본값이 됩니다.

다음 공정한 테스트는 5월 23일 동결본이 아니라 현재 프로덕션 프롬프트와 도구 스키마입니다. 동결 실행은 「우리의 과거 행들과 비교하면 어떤가」에 답합니다. 라이브 스키마 실행은 「오늘 WebBrain은 어디로 라우팅해야 하는가」에 답합니다.

태그: #MiniMaxM3 #WebBrainCloud #OpenRouter #ToolCalling #BrowserAgent #LLMBenchmark
