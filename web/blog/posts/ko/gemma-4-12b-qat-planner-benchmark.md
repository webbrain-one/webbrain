---
title: >
  Gemma 4 12B QAT는 WebBrain에 충분히 빠르지만, 라우팅은 Qwen 3.5 9B가 여전히 조금 더 낫다
slug: gemma-4-12b-qat-planner-benchmark
sortOrder: -5
date: 2026-06-20
readTime: 6 min read
description: >
  google/gemma-4-12B-it-qat-w4a16-ct를 vLLM을 통해 동시성 8의 WebBrain 고정 첫 도구 호출 브라우저 에이전트 하네스로 테스트한 뒤, 이전 로컬 모델 게시물에서 사용한 것과 같은 비전 프로브를 실행했다.
excerpt: >
  Gemma 4 12B QAT는 매우 빠른 로컬 WebBrain 플래너로 자리한다: 파싱된 호출 92/100, 정확 일치 14%, 도구 이름 일치 33%, 요청당 중앙값 0.43초, 그리고 동작하지만 완벽하지 않은 비전 프로브.
titleTag: >
  Gemma 4 12B QAT WebBrain 플래너 벤치마크 - WebBrain 블로그
ogTitle: >
  Gemma 4 12B QAT는 빠른 로컬 WebBrain 플래너
ogDescription: >
  12B QAT Gemma 실행이 이전의 Gemma 4 12B Coder Fable5 Composer 2.5 결과를 넘었지만, 라우팅 품질에서는 Qwen 3.5 9B가 여전히 근소하게 앞서 있다.
twitterTitle: >
  Gemma 4 12B QAT WebBrain 플래너 벤치마크
twitterDescription: >
  vLLM의 Gemma 4 12B QAT에서 파싱된 호출 92건, 첫 동작 정확 일치 14건, 중앙값 0.43초, 그리고 결과가 뒤섞인 비전 프로브.
keywords:
  - WebBrain
  - Gemma 4
  - Gemma 4 12B
  - QAT
  - vLLM
  - local LLM
  - browser agent
  - tool calling
  - Qwen 3.5 9B
tags:
  - Gemma 4
  - QAT
  - Qwen 3.5 9B
lede: >
  **google/gemma-4-12B-it-qat-w4a16-ct**를 포트 8000에서 현재 실행 중인 로컬 vLLM 서버의 WebBrain 고정 첫 도구 호출 플래너 하네스로 실행했다. 결과는 쓸 만한 중위 단계다: 이전 Gemma 4 12B Coder Fable5 Composer 2.5 실행보다 훨씬 빠르고 라우팅도 강하지만, 엄격한 첫 동작 품질에서는 Qwen 3.5 9B에 여전히 한 걸음 뒤처진다.
---

## 무엇을 실행했나

가동 중인 vLLM 서버가 보고한 내용:

```text
model id: gemma-4-12b
root: google/gemma-4-12B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

플래너 명령은 최근 Gemma 4 31B QAT 게시물에서 사용한 것과 동일한 고정 레거시 하네스였고, 중요한 운영상 차이 하나가 있었다: 이번 실행은 동시성 8을 사용했다. 이 vLLM 인스턴스가 현재 여덟 개의 병렬 요청을 허용하도록 설정되어 있기 때문이다.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model gemma-4-12b \
  --tag 2026-06-20-vllm-12b-qat \
  --concurrency 8 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating
```

즉 단일 턴 브라우저 에이전트 프롬프트 100개, 5월 23일 기준 Claude Sonnet 4.6 WebBrain 시스템 프롬프트와 41개 도구 스키마, 레거시 텍스트 호출 호환, OpenAI 네이티브 `tools` 필드 없음, 동시에 최대 여덟 개의 활성 요청을 의미한다.

클린 재실행은 실시간 7.7초에 전송 오류 없이 100개 케이스를 모두 마쳤다. 아래 지연 수치는 여전히 케이스당 응답 지연이며, 실시간을 100으로 나눈 값이 아니다.

결과 파일:

```text
test/llm/results/2026-06-20-vllm-12b-qat_chrome_gemma-4-12b_frozen
```

## 결과

| 지표 | Gemma 4 12B QAT w4a16 |
| --- | ---: |
| 완료 케이스 | 100/100 |
| 전송 오류 | 0 |
| 파싱된 호출 | 92/100 |
| 첫 호출 정확 일치 | 14/100 |
| 도구 이름 일치 | 33/100 |
| 평균 지연 | 0.52s |
| 중앙값 지연 | 0.43s |
| p95 지연 | 0.73s |
| 가장 느린 케이스 | 2.70s |
| 벤치마크 실시간 | 동시성 8에서 7.7s |

모델은 과감하다: 최종 실행에서 도구를 쓰지 않은 응답은 여덟 건뿐이고 요청 실패는 없다. 그래도 로컬 플래너 특유의 행동 전에 페이지를 과독하는 습관은 남아 있다: 43개 케이스에서 첫 도구가 `get_accessibility_tree`였다.

## 근접 로컬 모델 표

12B QAT 실행에 가장 쓸 만한 비교 단계다. 이 표는 이전 QAT 벤치마크와 동일한 엄격한 `idealFirstToolCall` 채점을 쓰고, 여기에 이전 로컬 리더보드가 사용하던 Sonnet 기준 도구 이름 정합을 더했다.

| 모델 | 서빙 경로 | 파싱된 호출 | 정확 일치 | 이름 일치 | Sonnet 일치 | Sonnet 도구 사용 | 중앙값 | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | vLLM QAT | 95/100 | 19% | 37% | 77.0% | 78.3% | 0.55s | 1.07s |
| Qwen 3.5 9B | vLLM int4 AutoRound | 90/100 | 15% | 35% | 70.0% | 69.6% | 0.91s | 1.65s |
| Gemma 4 12B QAT w4a16 | vLLM QAT, c=8 | 92/100 | 14% | 33% | 67.0% | 67.4% | 0.43s | 0.73s |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `llama.cpp Q4_K_M` | 94/100 | 9% | 26% | 61.0% | 62.0% | 1.91s | 2.81s |

명확한 해석:

- **Qwen 3.5 9B** 대비 Gemma 4 12B QAT는 더 빠르고 파싱된 호출이 두 개 더 많지만, 엄격한 동작 품질에서는 Qwen이 여전히 근소하게 이긴다: 정확 일치 +1, 도구 이름 일치 +2, Sonnet 기준 점수 +3.
- **Gemma 4 12B Coder Fable5 Composer 2.5** 대비 QAT 모델이 더 나은 브라우저 에이전트 플래너다: 정확 일치 +5, 도구 이름 일치 +7, Sonnet 기준 점수 +6, 중앙값 지연은 약 4.4배 낮다.
- **Gemma 4 31B QAT** 대비 12B 모델은 분명히 더 작은 단계다. 이 동시성 8 실행에서는 빠르지만, 31B 모델에는 여전히 실질적인 품질 우위가 있다: 정확 일치 +5, 도구 이름 일치 +4, Sonnet 기준 점수 +10.

따라서 12B QAT 체크포인트는 새로운 로컬 라우팅 선두가 아니다. 더 나은 소형 Gemma 플래너다.

## 동시성 8이 바꾸는 것

실행은 의도적으로 포화시켰다. `--concurrency 8`을 쓰면 하네스가 최대 여덟 개의 채팅 완성 요청을 동시에 진행 상태로 유지한다. 그래서 100개 케이스 리플레이 전체가 7.7초에 끝났고, 일반적인 WebBrain 브라우저 루프보다 GPU 사용률이 높아 보이는 것이다.

이는 처리량 테스트에는 유용하지만, 대화형 확장 탭 하나가 보통 보이는 동작 방식은 아니다. 제품 감각으로는 케이스당 중앙값 지연이 더 중요하다: 여기서 0.43초는 여유 있게 대화형이다. 서버 용량 설계에는 실시간이 중요하다: vLLM은 병렬 프롬프트를 배치로 묶으면 고정 리플레이를 매우 빠르게 처리할 수 있다.

## 비전 프로브

같은 고정 Google 비밀번호 확인 스크린샷을 `test/vision-probe.mjs`로 전송했다:

```bash
node test/vision-probe.mjs \
  test/fixtures/google-signin-password-error.jpg \
  http://127.0.0.1:8000 \
  gemma-4-12b
```

타이밍:

| 비전 프로브 지표 | 값 |
| --- | ---: |
| TTFT | 1.90s |
| 총 시간 | 3.49s |
| 프롬프트 토큰 | 595 |
| 완성 토큰 | 176 |

맞힌 것:

- Google 계정 비밀번호 확인 페이지,
- 비밀번호 필드와 빈 값,
- "Show password" 체크박스,
- "Try another way"와 "Next" 동작,
- 빨간 비밀번호 오류 상태와 "Enter a password" 텍스트.

놓친 것:

- `esokullu@gmail.com`을 `ewakullu@gmail.com`으로 오독했다.
- 확인 화면에서 빈 비밀번호 필드가 진행을 분명히 막고 있는데도 여전히 `Blockers: None`으로 썼다.

이 때문에 비전 결과는 페이지 상태 인식에는 쓸 만하지만, 식별자에 민감한 라우팅에는 충분히 깔끔하지 않다. Qwen 3.5 9B의 이전 비전 실행과 비교하면 Gemma 12B QAT 엔드포인트가 이미지 토큰에서 훨씬 저렴하고 엔드투엔드로도 빠르지만, Qwen의 UI OCR과 계정 칩 분류는 여전히 더 강하다. Gemma 4 31B QAT와 비교하면 총 시간은 거의 같지만, 12B 모델은 계정 문자열을 놓친다.

## 이것이 바꾸는 것

Gemma 4 12B QAT는 이제 31B 모델이 너무 크고 이전 12B Coder 빌드가 대안일 때 내가 쓸 로컬 Gemma 결과다. 첫 동작 라우팅에서 그 Coder 실행보다 실질적으로 낫고, 브라우저 루프가 즉각적으로 느껴질 만큼 빠르다.

더 깔끔한 라우팅 프로파일을 가진 소형 로컬 플래너로서 Qwen 3.5 9B의 자리를 대체하지는 못했다. 저장된 이 리플레이에서 Qwen은 여전히 첫 도구 선택이 조금 더 낫다. Gemma 4 12B QAT를 고를 이유는 속도, Gemma 패밀리 일관성, 그리고 동작하는 저토큰 비전 경로다. Qwen 3.5 9B를 고를 이유는 더 나은 어포던스/OCR 동작과 첫 동작 품질에서의 작지만 실질적인 우위다.
