---
title: >
  저가 Qwen 비전 모델 6종 비교: 600개 요청, OpenRouter에서 54센트
slug: qwen-budget-vision-openrouter
sortOrder: -250
date: 2026-08-22
readTime: 7 min read
description: >
  OpenRouter에서 제공되는 1달러 미만 Qwen 비전 모델 전부를 WebBrain의 100케이스 브라우저 비전 벤치마크로 돌렸습니다. 품질은 Qwen3-VL-32B Instruct가 우승했고, MoE 30B-A3B은 두 배 속도로 맞먹었으며, thinking 변형은 출력 토큰을 네다섯 배 청구하고도 얻은 것이 거의 없었습니다.
excerpt: >
  Dense 32B Instruct가 strict pass 69로 품질 왕좌에. MoE 30B-A3B은 pass 1개 차이, 지연시간은 절반. thinking 변형 두 종은 출력 토큰을 4-5배 쓰면서도 instruct 형제를 넘지 못했습니다 — 다만 8B에서만 thinking이 13 pass의 값어치를 했습니다.
titleTag: >
  저가 Qwen 비전 모델 6종, OpenRouter로 비교 - WebBrain 블로그
ogTitle: >
  저가 Qwen 비전 모델 6종을 OpenRouter로 비교
ogDescription: >
  이미지 요청 600개, 오류 0개, 총 54센트. Qwen의 저렴한 비전 모델이 실제로 갈리는 지점: 지연시간, 출력 토큰 소모, 그리고 30B 미만의 가파른 절벽.
twitterTitle: >
  저가 Qwen 비전 모델 6종을 OpenRouter로 비교
twitterDescription: >
  Qwen3-VL-32B Instruct가 100케이스 브라우저 벤치마크에서 1회 실행 $0.02로 우승. thinking 변형은 토큰을 4-5배 청구합니다. 전체 표는 본문에.
keywords:
  - Qwen3-VL
  - OpenRouter
  - vision model benchmark
  - browser agent
  - qwen3.5-35b-a3b
  - Qwen3-VL-32B Instruct
  - Qwen3-VL-30B-A3B
  - reasoning models
  - vision language model
  - WebBrain
tags:
  - Qwen3-VL
  - Qwen 3.5-35B-A3B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **브라우저 에이전트에 눈을 달아주려면 비싼 API가 필요하지 않습니다.** OpenRouter의 1달러 미만 비전 대응 Qwen 모델 6종 전부를 당사의 [100케이스 브라우저 비전 벤치마크](https://github.com/webbrain-one/webbrain/tree/main/test/vision)에 통과시켰습니다 — 같은 스크린샷, 같은 프로덕션 6섹션 프롬프트, WebBrain 자체 비전 서브시스템 평가에 쓰는 같은 엄격한 루브릭. 600개 요청 모두 오류 없이 끝났고, 전체 스윕 비용은 **$0.53**이었습니다. Dense Qwen3-VL-32B Instruct가 품질에서 이겼고, MoE 형제는 두 배 속도로 맞먹었습니다. 두 'thinking' 변형은 손으로 셀 수 있는 이득에 출력 토큰을 네다섯 배 청구했습니다.
---

## 출전 모델

모델 ID 여섯 종, 모두 같은 OpenRouter 계정으로 2026년 8월 22일에 서빙했습니다. 가격은 OpenRouter 백만 토큰당 정가입니다:

| 모델 | 아키텍처 | 입력 / 1M 토큰 | 출력 / 1M 토큰 |
| --- | --- | ---: | ---: |
| `qwen/qwen3-vl-8b-instruct` | dense VL, 8B | $0.117 | $0.455 |
| `qwen/qwen3-vl-8b-thinking` | dense VL, 8B + 추론 | $0.18 | $2.10 |
| `qwen/qwen3-vl-30b-a3b-instruct` | MoE VL, 활성 약 3B | $0.13 | $0.52 |
| `qwen/qwen3-vl-30b-a3b-thinking` | MoE VL, 활성 약 3B + 추론 | $0.20 | $2.40 |
| `qwen/qwen3-vl-32b-instruct` | dense VL, 32B | $0.104 | $0.416 |
| `qwen/qwen3.5-35b-a3b` | MoE 범용(텍스트+이미지+비디오) | $0.25 | $1.25 |

이 표에 없는 것을 주목하세요: 비싼 모델이 하나도 없습니다. 가장 비싼 줄도 입력 1K 토큰에 4분의 1센트. 이것이 버짓 티어이고, 질문은 이 가격대에서 능력이 얼마나 살아남느냐입니다.

## 결과

모든 모델이 WebBrain의 프로덕션 스크린샷 계약으로 100케이스를 모두 봤습니다: temperature 0, 최대 800 토큰, 필수 6섹션, 기대 사실에 대한 엄격한 루브릭 채점. strict pass는 완전한 계약-plus-케이스의 가중치 적용된 사실이 치명적 모순 없이 회복됨을 뜻합니다.

| 모델 | Strict pass | 평균 루브릭 | 평균 지연 | 출력 토큰 | 100케이스 실행당 비용 |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Qwen3-VL-32B Instruct** | **69** | **91.9%** | 4.6 s | 22.2K | **$0.022** |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2 s** | 17.1K | $0.024 |
| Qwen3.5-35B-A3B | 67 | 90.8% | 5.2 s | 55.4K | $0.099 |
| Qwen3-VL-30B-A3B Thinking | 62 | 88.9% | 6.3 s | 68.5K | $0.188 |
| Qwen3-VL-8B Thinking | 61 | 86.7% | 6.4 s | 75.5K | $0.180 |
| Qwen3-VL-8B Instruct | 48 | 84.0% | 2.1 s | 14.9K | $0.021 |

눈에 띄는 세 가지.

**1위는 변장한 동점입니다.** Dense 32B는 MoE 30B-A3B보다 strict pass 1개, 루브릭 0.5점 위입니다. 하지만 MoE는 2.2초에 답하고 dense는 4.6초가 걸립니다. 자기 스크린샷을 지켜보는 인터랙티브 브라우저 에이전트에게 지연은 태스크의 모든 스텝에 복리로 쌓입니다. 프로덕션 루프에는 MoE, 요청당 최대 정확도를 원한다면 dense를 고르겠습니다.

**범용은 전문가를 이기지 못합니다.** Qwen3.5-35B-A3B는 플래그십다운 선택지 — 더 큰 컨텍스트 클래스, 비디오 입력, 최신 세대. 브라우저 화면에서는 3위, 두 전용 VL 형제 뒤에 처지면서 출력 토큰을 2-4배 태웠습니다. 일이 스크린샷이라면 VL 튜닝 행이 단순히 더 좋고 더 쌉니다.

**8B instruct는 다른 제품입니다.** strict pass 48로 선두 그룹에 20점 뒤지고, 평균보다 실패 곡선의 모양이 더 중요합니다 — 아래에서 다룹니다.

## 추가 비용이 사는 것

난이도 밴드별 strict pass율 (각 20케이스):

| 밴드 | 8B Inst | 8B Think | 30B MoE Inst | 30B MoE Think | 32B Inst | 35B A3B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 쉬움 | 60% | 65% | 70% | 65% | 70% | 80% |
| 기본 | 65% | 70% | 80% | 80% | 75% | 70% |
| 중간 | 50% | 65% | 70% | 65% | 80% | 60% |
| 고급 | 35% | 55% | 60% | 50% | 65% | 70% |
| 도전적 | 30% | 50% | 60% | 50% | 55% | 55% |

8B instruct는 브라우저 에이전트가 가장 도움이 필요한 곳에서 정확히 절벽으로 떨어집니다: 복잡한 오버레이, 가려진 컨트롤, 모호한 상태. 30B 이상 모든 모델은 다섯 밴드 전체에서 대략 55-70% 바닥을 지킵니다. 30B 아래에서는 thinking 변형만이 그 모양을 유지합니다.

## Thinking: 8B에서는 가치 있음, 30B에서는 글쎄

이 실험이 세트에서 가장 깔끔한 이유는 두 크기 모두 instruct/thinking 체크포인트가 짝으로 출하되기 때문입니다:

- **8B에서:** thinking은 **+13 strict pass**를 더합니다(61 vs 48). 작은 모델에 묶여 있다면 추론 체크포인트가 어려운 케이스를 실제로 구합니다 — 고급 밴드가 35%에서 55%로 뜁니다.
- **30B에서:** thinking은 6 pass를 *잃습니다*(62 vs 68). 추가 토큰이 무엇을 사든, 쉬운 화면의 과잉 사고도 함께 삽니다.

어느 쪽이든 대가는 치릅니다: thinking 변형은 instruct 형제의 **4-5배 completion 토큰**을 내뿜었고(8B에서 75.5K vs 14.9K, 30B에서 68.5K vs 17.1K), 약 3배 느리게 달렸고, 정가 기준 실행당 약 8배 더 비쌌습니다.

재현하는 사람을 위한 측정 주의사항 하나: 당사의 하네스는 OpenAI 스타일 `reasoning_content`를 기록하지만 OpenRouter는 자체 `reasoning` 필드로 추론을 스트리밍하므로, 잡힌 추론 텍스트는 비어 있습니다 — 토큰 사용량이 추론이 일어났고 과금됐음을 분명히 보이는데도. 점수는 최종 콘텐츠만으로 계산했고 그것은 공정합니다 — 다만 커밋된 결과의 'reasoning chars' 필드는 관찰이 아닌 관례에 의한 0으로 취급하세요.

## 모두가 무너지는 지점

카테고리별 strict pass율은 이 티어에서 파라미터 수로는 어쩔 수 없는 공통 맹점을 드러냅니다:

| 카테고리 | 6종 중 최고 | 6종 중 최저 |
| --- | ---: | ---: |
| form-validation | 20% (모델 2종) | 0% (모델 4종) |
| modal-overlay | 20% (모델 2종) | 0% (모델 4종) |
| multilingual-OCR | 40% (35B 범용) | 0% (모델 3종) |
| calendar | 100% | 20% (8B instruct) |
| checkout | 80% | 20% (8B instruct) |
| consent-banner | 100% | 0% (8B instruct) |

폼 검증과 모달 오버레이는 전반적으로 가혹합니다 — 자동화 에이전트가 신뢰할 수 있는 시각을 가장 필요로 하는 바로 그 상태이고, 버짓 티어 전체가 대부분 놓칩니다. 반면 토스트 알림, 데이터 테이블, 차트 읽기는 거의 모든 곳에서 100%의 공짜 승리입니다.

100케이스 중 18케이스는 **6종 모두**에서 실패했습니다. 이것이 오늘 이 가격대의 정직한 바닥이고, [당사의 450M 브라우저 특화 모델](/blog/tiny-vision-models-compared-ii) 같은 파인튜닝에 유용한 타깃 목록입니다.

마지막으로 하나: 케이스 001 — 평범한 로그인 화면 — 에서 만점을 받은 *유일한* 모델은 종합 최악인 8B instruct였습니다. 더 큰 형제들은 모두 디테일을 흘렸습니다. 작은 모델은 신뢰할 수 없습니다. 랭킹도 그렇습니다.

## 무엇을 호출할까

- **프로덕션 브라우저 에이전트:** Qwen3-VL-30B-A3B Instruct — 중앙값 2.2 s에 90퍼센타일 정확도, 스크린샷 천 장당 약 $0.24.
- **요청당 최대 정확도:** Qwen3-VL-32B Instruct, pass 하나 더, 속도는 절반.
- **10B 미만에서 막혀 있다면:** 죄책감 없이 thinking 변형을 — 어려운 페이지에서 무너지지 않는 유일한 소형 모델입니다.
- **비전 작업에서는 건너뛰기:** Qwen3.5-35B-A3B(좋은 모델, 잘못된 도구)와 30B 이상 thinking 변형 두 종(더 내고 더 적게).

완전한 하네스 — 스크린샷, 기대 사실, 채점 코드, 커밋된 여섯 결과 디렉터리 — 는 GitHub의 [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision)에 있습니다.
