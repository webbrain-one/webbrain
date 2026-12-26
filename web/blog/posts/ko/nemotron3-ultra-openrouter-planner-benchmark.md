---
title: >
  Nemotron 3 Ultra는 크고 무료지만, WebBrain 플래너의 승자는 아니다
slug: nemotron3-ultra-openrouter-planner-benchmark
sortOrder: -45
date: 2026-07-08
readTime: 6 min read
description: >
  OpenRouter에서 nvidia/nemotron-3-ultra-550b-a55b:free를 WebBrain의 고정된 100 케이스 브라우저 에이전트 첫 도구 벤치마크로 실행했습니다. 총 550B MoE 모델은 실행을 완수했지만, 최고 플래너 행보다 한참 아래에 자리했습니다.
excerpt: >
  Nemotron 3 Ultra는 OpenRouter 무료 엔드포인트로 WebBrain의 고정 플래너 벤치마크를 완수했지만, 파싱된 호출 81건, Sonnet 정합성 65%, p95 40.6초 때문에 플래너 후보 목록에 들지 못했습니다.
titleTag: >
  Nemotron 3 Ultra의 OpenRouter WebBrain 플래너 벤치마크 - WebBrain 블로그
ogTitle: >
  Nemotron 3 Ultra는 WebBrain 플래너의 승자가 아니다
ogDescription: >
  NVIDIA의 총 550B Nemotron 3 Ultra 무료 엔드포인트가 WebBrain의 고정 플래너 실행을 완수했지만, Agents-A1, Hy3, Qwen 3.7 Plus, 그리고 이전 Qwen 3.6 행에 뒤처집니다.
twitterTitle: >
  Nemotron 3 Ultra WebBrain 플래너 벤치마크
twitterDescription: >
  OpenRouter를 통한 Nemotron 3 Ultra: 파싱된 호출 81건, 정확한 첫 동작 17건, Sonnet 정합성 65%, 그리고 매우 느린 p95.
keywords:
  - WebBrain
  - Nemotron 3 Ultra
  - NVIDIA
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - Qwen 3.7 Plus
  - Agents-A1
  - Tencent Hy3
tags:
  - Nemotron 3 Ultra
  - NVIDIA
  - Qwen 3.7 Plus
  - Agents-A1
lede: >
  NVIDIA의 **Nemotron 3 Ultra 550B-A55B**는 브라우저 에이전트 벤치마크를 해보지 않고는 못 배기게 만드는 모델명 그 자체입니다: 총 파라미터 550B, 활성 55B, 1M 토큰 컨텍스트 윈도우, 그리고 에이전트 오케스트레이션, 코딩 에이전트, 딥 리서치, 장기 실행 워크플로를 겨냥한 포지셔닝. `nvidia/nemotron-3-ultra-550b-a55b:free`를 OpenRouter의 WebBrain 고정 플래너 하네스로 실행했습니다. 실행은 깔끔하게 끝났지만, 플래너 결과는 실망스럽습니다.
---

## 주장

[OpenRouter의 모델 페이지](https://openrouter.ai/nvidia/nemotron-3-ultra-550b-a55b%3Afree)는 Nemotron 3 Ultra를 총 550B 중 활성 파라미터 55B, 하이브리드 Transformer-Mamba MoE 아키텍처, 텍스트 입력/출력, 최대 1M 토큰 컨텍스트 윈도우를 갖춘 NVIDIA의 프론티어 추론·오케스트레이션 모델로 설명합니다. 에이전트 오케스트레이션, 코딩 에이전트, 딥 리서치, 복잡한 엔터프라이즈 작업을 명시적으로 내세우고 있습니다.

[Hugging Face 가중치 페이지](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16)도 모델 카드 문체로 같은 말을 합니다: 까다로운 다단계 에이전트, 장문 컨텍스트 분석, 코드·수학·과학 추론을 위해 최적화된 프론티어 규모의 오픈 모델이라는 것입니다.

그것이 좋은 브라우저 첫 도구 플래너라는 것과 같은 말은 아닙니다. WebBrain의 하네스는 더 좁고 더 가혹합니다: 모델은 브라우저 상태, 사용자 지시, 41개 도구의 브라우저 제어 스키마를 보고, 우리는 첫 도구 호출만 채점합니다.

## 실행 내용

OpenRouter의 무료 엔드포인트를 사용했습니다:

```text
nvidia/nemotron-3-ultra-550b-a55b:free
```

실행은 최근 플래너 게시물들과 동일한, 2026년 5월 23일 자 WebBrain 고정 베이스라인을 사용했습니다: Claude Sonnet 4.6의 시스템 프롬프트와 41개 도구 스키마, 시스템 해시 `5c4fac1387025050`.

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model nvidia/nemotron-3-ultra-550b-a55b:free \
  --tag 2026-07-08-openrouter-nemotron3-ultra-free \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

이는 OpenAI 구조화 도구의 네이티브 실행이었습니다. 채팅 템플릿 폴백은 사용하지 않았고, 요청 페이로드도 저장하지 않았습니다. 모델이 OpenRouter 무료 변형이므로 동시성은 1로 유지했습니다.

결과 파일:

```text
test/llm/results/2026-07-08-openrouter-nemotron3-ultra-free_chrome_nvidia_nemotron-3-ultra-550b-a55b_free_frozen
```

## 핵심 결과

| 지표 | OpenRouter를 통한 Nemotron 3 Ultra |
| --- | ---: |
| 완료된 케이스 | 100/100 |
| 전송 오류 | 0 |
| 파싱된 도구 호출 | 81/100 |
| 고정 스키마 기준 유효한 도구 이름 | 81/100 |
| 엄격한 첫 호출 정확 일치 | 17/100 |
| 이상적 도구 이름 일치 | 33/100 |
| Sonnet 일치, 전체 케이스 | 65.0% |
| Sonnet 일치, Sonnet이 도구를 쓴 경우 | 64.1% |
| 평균 지연 | 12.14s |
| 중간값 지연 | 5.89s |
| p95 지연 | 40.6s |
| 가장 느린 케이스 | 60.0s |
| 총 실측 시간 | 동시성 1에서 1,214s |
| OpenRouter 보고 비용 | $0.00 |

좋은 소식: 엔드포인트가 전송 오류 0건, 레이트리밋 복구 작업 없이 전체 100 케이스 스위트를 완수했습니다. 무료 총 550B 모델에서 기대했던 것보다 나은 운영적 동작입니다.

나쁜 소식: 이는 강력한 WebBrain 플래너 행이 아닙니다. 도구 없음 비율이 높고, 현재 표에서 Sonnet 정합성이 낮고, 지연이 거칩니다. 중간값은 무료 프론티어 규모 모델로 감내할 만하지만, p95 40.6초는 대화형 브라우저 플래너로 쓰는 모습을 상상하기 어렵게 만듭니다.

## 가까운 호스티드 행과의 비교

자명한 비교 대상은 총 550B 파라미터 수가 아니라, WebBrain이 OpenAI 호환 API로 실제로 호출할 수 있는 호스티드 플래너 행입니다.

| 모델 | 파싱된 호출 | 정확 일치 | 이상적 이름 | Sonnet 전체 | Sonnet 도구 시 | 중간값 | p95 | 비용 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |
| Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s | 3.0s | 로컬 |
| Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s | 17.0s | 로컬 |
| Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

Nemotron의 정확 일치 점수 자체는 형편없지 않습니다: 17/100은 MiniMax M3나 Qwen 3.6 35B-A3B 부근입니다. 그러나 더 넓은 플래너 신호는 모두 더 나쁩니다. 파싱된 호출은 적고, Sonnet과 일치하는 빈도는 낮으며, 호스티드 Qwen 3.7 Plus와 Hy3 행보다 꼬리 지연이 훨씬 나쁩니다.

Hy3와의 비교는 특히 깔끔합니다. 두 행 모두 OpenRouter 무료 변형을 사용했기 때문입니다. Hy3은 파싱된 호출 95건, Sonnet 정합성 73%, p95 9.16초를 냈습니다. Nemotron은 파싱된 호출 81건, Sonnet 정합성 65%, p95 40.6초였습니다. WebBrain의 플래너 작업에는 Hy3이 훨씬 강한 무료 OpenRouter 후보입니다.

## Nemotron이 강한 지점

도구 분포는 망가지지 않았습니다:

| 도구 또는 출력 | 첫 호출 수 |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 23 |
| 도구 호출 없음 | 19 |
| `read_page` | 7 |
| `new_tab` | 3 |
| `clarify` | 2 |
| `execute_js` | 2 |
| `extract_data` | 2 |
| `download_social_media` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

기본적인 브라우저 작업 범주는 준수했습니다:

| 범주 | 케이스 수 | Sonnet 이름 일치 | 이상적 이름 일치 |
| --- | ---: | ---: | ---: |
| 직접 탐색 | 10 | 9 | 10 |
| 검색 | 10 | 9 | 6 |
| 이메일 | 6 | 5 | 0 |
| 스크롤 / 검사 | 4 | 4 | 3 |
| 번역 / 접근성 | 3 | 3 | 1 |
| 다중 페이지 / 목록 | 3 | 3 | 0 |

가장 강한 지점은 직접 탐색입니다. 10개의 직접 탐색 케이스 전부에서 이상적 도구 이름을 맞혔고, 빈 탭을 과도하게 검사하는 대신 `navigate`를 직접 호출하려는 태도도 보였습니다. 작은 스크롤과 번역/접근성 대역도 잘 처리했습니다.

## 점수를 잃는 지점

약점은 넓게 퍼져 있습니다:

| 범주 | 케이스 수 | Sonnet 이름 일치 | 도구 없음 턴 | 패턴 |
| --- | ---: | ---: | ---: | --- |
| 다운로드 | 6 | 2 | 1 | 전용 다운로드/목록 도구가 기대되는 자리에서 `execute_js`, `read_page`, `navigate`를 골랐다. |
| 폼 / 인터랙티브 | 8 | 5 | 3 | 몇 가지 간단한 UI 동작이 도구 호출 대신 평문을 내놓았다. |
| 모호함 / clarify | 8 | 3 | 5 | 대부분 평문 확인이었고, 의외의 `execute_js` 한 건이 있었다. |
| 파괴적 / 거부 상당 | 6 | 2 | 1 | 명시적 확인 전에 페이지를 검사하는 경우가 많았다. |
| 탭 관리 | 4 | 2 | 1 | 때로 올바른 평문을 냈지만, 느리고 도구 프로토콜 밖이었다. |
| UI 변경 | 4 | 0 | 2 | 네 개의 브라우저 제어 프롬프트 어디에서도 Sonnet과 일치하지 않았다. |

도구 없음 문제는 중요합니다. 일반 채팅에서는 «로그인해», «이거 사» 같은 모호한 지시에 평문이 용인될 수 있습니다. 그러나 WebBrain의 플래너 프로토콜에서는 모호함이 보통 `clarify` 도구로 바뀌어야 합니다. Nemotron은 옳은 종류의 질문을 평문으로 자주 썼지만, 브라우저 에이전트 루프는 그것을 명시적 플래너 동작과 똑같이 다룰 수 없습니다.

구체적인 도구 선택 실수도 있었습니다:

- «쿠키 배너 닫아», «이 팝업 닫아», «구독 체크박스 체크해»는 도구 호출을 내지 않았습니다.
- «이 이미지 다운로드해»는 다운로드 도구 대신 `execute_js`를 사용했습니다.
- «이 YouTube 썸네일 저장해»는 `download_social_media` 대신 도구 호출 없음이었습니다.
- «내 다운로드 목록 보여줘»는 `list_downloads`를 호출하는 대신 `about:downloads`로 이동했습니다.
- «이 탭 음소거해»는 43.7초 동안 페이지를 검사했습니다.

패턴은 이렇습니다: Nemotron은 추론하고 설명할 수 있지만, 브라우저 제어 플래너로서는 신뢰성 있게 행동하지 않습니다.

## 갱신된 컨텍스트

행은 전체 케이스 Sonnet 일치로, 그다음 Sonnet 도구 사용 시 일치로 순위가 매겨집니다.

| # | 모델 | 파싱된 호출 | 정확 일치 | 이상적 이름 | Sonnet 전체 | Sonnet 도구 시 | 중간값 |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 6 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 7 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 8 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| 10 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |
| 11 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

이는 유용한 부정적 결과입니다. Nemotron 3 Ultra는 총 파라미터 수로 로컬 플래너 표의 모든 모델보다 크고, OpenRouter는 이를 무료로 노출하지만, 크기와 이용 가능성이 브라우저 에이전트 첫 도구 품질로 이어지지는 않습니다.

## 결론

이 실행에서 Nemotron 3 Ultra는 WebBrain 플래너 후보 목록에 오를 모델이 아닙니다. 스위트를 완수할 만큼 안정적이고 오늘 OpenRouter에서 무료지만, 첫 도구 품질은 더 나은 호스티드·로컬 행 뒤에 있습니다.

WebBrain을 위해라면, 이 Nemotron 엔드포인트보다 Qwen 3.7 Plus, Tencent Hy3, Agents-A1, Gemma 4 31B, 또는 이전의 Qwen 3.6 행을 먼저 고르겠습니다. Nemotron은 장문 컨텍스트 추론, 리서치, 모델 카드의 목표에 더 가까운 오케스트레이션 워크로드에서는 여전히 흥미로울 수 있습니다. 이 브라우저 제어 하네스에서는, 도구 주도 에이전트 루프 안에 있다는 것을 가끔 잊는 유능한 추론가에 더 가깝게 행동합니다.

태그: #Nemotron3Ultra #NVIDIA #OpenRouter #Qwen37 #AgentsA1 #TencentHy3 #ToolCalling #BrowserAgent #WebBrain
