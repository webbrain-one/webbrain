---
title: >
  DeepSeek V4 Flash Vision Exp 테스트: 훌륭한 플래너, 그러나 실험적인 눈
slug: deepseek-v4-flash-vision-openrouter
sortOrder: -280
date: 2026-08-27
readTime: 9 min read
description: >
  WebBrain 브라우저 에이전트 200개 케이스로 DeepSeek V4 Flash Vision Exp을 테스트했습니다. 텍스트 플래닝은 Qwen3.8 Flash와 GLM-5.3 Flash를 넘어서지만, 실험적인 비전 경로는 두 모델 모두에 뒤처집니다.
excerpt: >
  DeepSeek V4 Flash Vision Exp은 새로 내놓은 세 Flash 모델 중 최고의 첫 동작 라우팅과 2.60초 플래너 중앙값을 보여줍니다. 비전 쪽은 빠르지만, 엄격한 평가 기준을 통과한 스크린샷은 100장 중 68장에 그쳤습니다.
titleTag: >
  OpenRouter의 DeepSeek V4 Flash Vision Exp 벤치마크 - WebBrain 블로그
ogTitle: >
  DeepSeek V4 Flash Vision Exp: 브라우저 에이전트 200개 테스트
ogDescription: >
  총 284B, 활성 13B MoE가 텍스트 플래닝 비교에서 승리하지만 브라우저 비전에서는 Qwen과 GLM에 뒤처집니다. 아키텍처, 동적 가격, 지연 시간, 비용, 원시 결과.
twitterTitle: >
  DeepSeek V4 Flash Vision Exp: 빠른 플래너, 실험적인 눈
twitterDescription: >
  정규 또는 종단 플래너 결과 45개, 정확한 라우트 16개, 중앙값 2.60초. 비전은 중앙값 5.13초로 빠르지만 엄격한 통과 점수는 68/100에 그칩니다.
keywords:
  - DeepSeek V4 Flash Vision Exp
  - DeepSeek V4 Flash 0731
  - OpenRouter
  - multimodal model benchmark
  - browser agent
  - mixture of experts
  - vision language model
  - tool calling
  - AI API pricing
  - WebBrain
tags:
  - DeepSeek V4 Flash Vision Exp
  - DeepSeek V4 Flash 0731
  - AI API pricing
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **DeepSeek의 실험적 멀티모달 경로는 이름이 시사하는 것보다 더 좋은 브라우저 플래너이고, 이름이 암시할 법한 것보다 약한 비전 모델이다.** 우리는 `deepseek/deepseek-v4-flash-vision-exp`를 OpenRouter에서 WebBrain의 100개 케이스 Chrome 플래닝 코퍼스와 100장의 프로덕션 프롬프트 스크린샷에 통과시켰습니다. 200개 요청이 모두 완료되었습니다. DeepSeek은 Qwen3.8 Flash나 GLM-5.3 Flash보다 많은 정규 첫 동작을 만들어냈고, Qwen의 탁월한 플래너 지연 시간과 동률을 이루었으며, 최고의 p95를 기록했습니다. 스크린샷에서는 세 모델 중 가장 빨랐지만, 엄격한 품질 점수는 **68/100**으로 떨어져 Qwen에 11개 통과분 뒤졌습니다. 유용한 실험적 눈을 가진 강력한 에이전틱 텍스트 모델입니다—아직 최고의 범용 멀티모달 기본값은 아닙니다.
--------

## 짧은 결론

DeepSeek V4 Flash Vision Exp은 명확히 두 인격으로 나뉩니다:

| 역할 | DeepSeek 결과 | 세 Flash 모델 중 위치 |
| --- | ---: | --- |
| 텍스트 플래닝 | **45** 이상적 이름 또는 종단 결과; **16** 완전 일치 | **최고의 라우팅 준수도** |
| 플래너 지연 | 중앙값 2.60초; **p95 8.55초** | 중앙값에서 Qwen과 사실상 동률; 최고의 꼬리 지연 |
| 브라우저 비전 | 68 엄격 통과; 평균 루브릭 89.5% | 3위, Qwen의 79와 GLM의 76 뒤 |
| 비전 지연 | **중앙값 5.13초; p95 7.60초** | **가장 빠름** |
| 관측 비용 | 200개 콜 전체 $0.0942 | 우리 실행에서 Qwen보다 약간 낮음; GLM 프로모션가보다는 높음 |

텍스트, 코딩, 추론, 도구 사용이 지배적이고 스크린샷이 부수적일 때 이 경로는 타당합니다. 브라우저 비전이 1급 워크로드라면, Qwen3.8 Flash가 더 강한 단일 모델 기본값으로 남습니다. 역할을 나눌 수 있다면, DeepSeek은 더 나은 비전 전문가와 짝을 이룰 때 매력적인 플래너입니다.

## 비전 경로 뒤에는 실제로 무엇이 있는가?

[OpenRouter는 DeepSeek V4 Flash Vision Exp을](https://openrouter.ai/deepseek/deepseek-v4-flash-vision-exp)[DeepSeek V4 Flash 0731](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash-0731)의 이미지 지원 실험 버전으로 설명합니다. 텍스트와 이미지를 받고, 텍스트를 반환하며, 1,048,576 토큰 컨텍스트 윈도우를 노출하고, 툴 콜링과 함께 `low`, `high`, `max` 추론 에포트를 지원합니다.

잘 문서화된 부분은 텍스트 백본입니다. 정확한 비전 부착부는 아직 공개적으로 문서화되지 않았습니다. OpenRouter는 이 경로가 기본 모델의 텍스트 능력을 유지하면서 이미지 이해를 추가한다고 말하지만, 해당 리스팅도 DeepSeek의 공개 0731 모델 카드도 비주얼 인코더, 프로젝터, 이미지 토큰 예산, 멀티모달 학습 레시피를 특정하지 않습니다. 이런 세부를 마케팅 문구에서 역추적해서는 안 되므로, 이 글은 비전 스택을 실측된 블랙박스로 다룹니다.

### 284B 모델, 핫 경로는 13B

기반이 되는 [DeepSeek V4 아키텍처](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash)는 **핵심 파라미터 2,840억, 토큰당 활성 130억**의 희소 mixture of experts입니다. 저장 용량에서는 방대하지만 라이브 연산은 Flash 크기입니다. instruct 체크포인트는 MoE 전문가 가중치를 FP4로 저장하며, 대부분의 attention, 정규화, 라우터 파라미터는 FP8로 남습니다.

DeepSeek은 두 가지 장기 컨텍스트 메커니즘을 결합합니다:

- **Compressed Sparse Attention (CSA)**는 전체 시퀀스에 밀집 attention을 쓰는 대신 관련 위치의 작은 집합을 검색합니다.
- **Heavily Compressed Attention (HCA)**는 더 넓은 히스토리를 훨씬 작은 표현으로 유지합니다.

공식 보고서에 따르면 V4 패밀리가 100만 토큰 컨텍스트에 도달하며, Pro 모델은 그 길이에서 DeepSeek V3.2의 단일 토큰 추론 FLOPs의 27%, KV 캐시의 10%를 사용합니다. Manifold-Constrained Hyper-Connections는 레이어 간 신호 흐름을 강화하고, 학습 스택은 Muon 옵티마이저로 이동했습니다. DeepSeek은 V4를 32조 토큰 이상에서 사전 학습한 뒤, 지도 미세 조정과 GRPO로 도메인 전문가를 기르고, on-policy 증류를 통해 통합했습니다.

0731 개정은 체크포인트에 **DSpark 추측 디코딩**을 추가합니다. DeepSeek의 모델 카드는 타깃과 드래프트 구성 요소가 함께 배송되며 vLLM에서 스텝당 최대 7개의 추측 토큰을 제안할 수 있다고 말합니다. 이는 언뜻 혼란스러운 숫자 쌍도 설명합니다: OpenRouter는 코어를 284B/13B로 기술하는 반면, 0731 저장소의 Hugging Face 메타데이터는 추측 모듈 부착 후 약 304B의 저장 파라미터를 보고합니다. 그 설명은 공개된 체크포인트 구조로부터의 추론이지, DeepSeek의 별도 파라미터 주장이 아닙니다.

이것이 중요한 아키텍처 포인트입니다: DeepSeek V4 Flash는 작은 모델이 아닙니다. 용량의 작은 부분만 핫으로 유지하고, 장기 컨텍스트 메모리를 공격적으로 압축하며, 디코딩 중에 앞으로 추측하도록 설계된 매우 큰 희소 모델입니다.

## OpenRouter 가격에는 시계가 달려 있다

2026년 8월 27일, OpenRouter의 models API는 이 표준 요율을 표시했습니다:

| 모델 | 입력 / 1M | 출력 / 1M | 캐시 읽기 / 1M | 컨텍스트 |
| --- | ---: | ---: | ---: | ---: |
| `deepseek/deepseek-v4-flash-vision-exp` | $0.22 | $0.66 | **$0.007** | 1,048,576 |
| `qwen/qwen3.8-flash` | $0.15 | $0.47 | $0.016 | 1,000,000 |
| `z-ai/glm-5.3-flash` | **$0.075 프로모션** | **$0.25 프로모션** | $0.015 | 1,310,720 |

DeepSeek은 이 그룹에서 가장 싼 경로는 아닙니다. 표준 요율로 비캐시 입력은 Qwen보다 47% 비싸고 출력은 40% 비쌉니다. GLM의 임시 런칭 프로모션이 격차를 훨씬 더 크게 만듭니다.

또한 흔치 않은 시간대 오버라이드가 있습니다. OpenRouter의 라이브 모델 레코드는 DeepSeek Vision Exp의 가격을 평일 **01:00–04:00 UTC**와 **06:00–10:00 UTC**에 **백만 토큰당 입력 $0.44, 출력 $1.32, 캐시 읽기 $0.014**로 두 배 올립니다. 주말과 평일의 나머지 시간은 표준 요율을 사용합니다. 따라서 프로덕션 비용 모델에는 헤드라인 가격뿐 아니라 UTC 스케줄링이 포함되어야 합니다.

우리 테스트는 그 피크 시간대 밖에서 실행되었습니다. OpenRouter의 보고:

| 워크로드 | 프롬프트 토큰 | 완료 토큰 | 관측 비용 |
| --- | ---: | ---: | ---: |
| 텍스트 플래너 콜 100개 | 2.587M | 25.2K | $0.0495 |
| 프로덕션 비전 콜 100개 | 75.1K | 50.7K | $0.0447 |
| **합계** | **2.662M** | **76.0K** | **$0.0942** |

그 합계는 DeepSeek의 더 높은 표시 가격에도 불구하고 우리 Qwen 실행보다 약 4% 낮았습니다. 주로 제공업체들이 이미지를 서로 다르게 토큰화하고 과금하기 때문입니다. GLM의 프로모션 청구액보다는 43% 높았습니다. 이 관측 합계는 경로-및-워크로드 측정치로 받아들이고, 토큰 가격의 대체재로 보아서는 안 됩니다.

## 우리가 실행한 것

**일반 LLM 벤치마크**는 WebBrain의 100개 케이스 Chrome 첫 동작 코퍼스를 Full 티어에서 사용했습니다. 각 케이스는 현재 시스템 프롬프트, 페이지 컨텍스트, 프로덕션 OpenAI 호환 툴 스키마를 담고 있습니다. 러너는 응답 하나를 포착하고 동작을 실행하지 않습니다. Qwen3.8 Flash와 GLM-5.3 Flash 비교와 동일한 온도를 사용했고, 추론 에포트 오버라이드는 없었습니다.

정규화된 `idealFirstToolCall`은 의도적으로 라우팅 힌트이지 완전한 과제 등급이 아닙니다. 신중한 모델은 픽스처가 즉각적인 클릭을 기대하는 자리에서 접근성 트리를 조사하고도 라이브 루프에서 잘 동작할 수 있습니다. 정확 일치는 회귀 테스트에 유용하지만, 엔드투엔드 브라우저 성공과 동등하지는 않습니다.

**비전 벤치마크**는 WebBrain의 정확한 프로덕션 비전 계약—고정된 6개 섹션 시스템 프롬프트, 온도 0, 800토큰 최대값, 가중치 팩트 체크, 크리티컬 팩트 게이팅—을 통해 브라우저 스크린샷 100장을 보냈습니다. 엄격한 통과에는 점수 임계값과 모든 크리티컬 팩트가 모두 필요합니다.

DeepSeek은 가장 어려운 에이전트 과제에 온도 1.0과 더 큰 추론 예산을 권장합니다. 우리는 그 설정을 의도적으로 채택하지 않았습니다: 이 실행은 다른 두 모델과의 동등 조건에서 WebBrain의 일반적 빠른 플래너와 스크린샷 경로 아래로 모델을 측정하는 것이지, DeepSeek의 최대 추론 상한을 재는 것이 아닙니다.

200개 요청이 모두 성공적으로 반환되었습니다. 저장된 결과에는 API 키도 인증 헤더도 없습니다.

## 텍스트 플래닝: DeepSeek이 선두

| 모델 | 툴 콜 | 이상적 이름 또는 종단 답변 | 정확한 이상 | 트리 우선 | 중앙값 | p95 | 관측 비용 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 93 + 산문 응답 7 | **45** | **16** | **43** | 2.60초 | **8.55초** | $0.0495 |
| GLM-5.3 Flash | **100** | 41 | 13 | 48 | 7.24초 | 16.49초 | **$0.0446 프로모션** |
| Qwen3.8 Flash | 97 + 산문 응답 3 | 36 | 12 | 54 | **2.55초** | 11.54초 | $0.0572 |

DeepSeek은 준수도 두 열에서 모두 승리합니다. 39개 케이스에서 예상된 도구 이름을 선택했고, 여섯 개의 `done` 케이스에서 정확한 종단 산문 답변을 내놓아 45개의 이상적 이름 또는 종단 결과를 만들었습니다. 16개 콜은 정규화된 인자까지 정확히 일치했습니다. 구조화된 콜 총계가 낮은 것은 처음 보이는 것보다 덜 걱정스럽습니다: 일곱 산문 응답 중 여섯은 정확한 종단 답변이었고, 일곱 번째는 `clarify` 도구를 호출하는 대신 평범한 텍스트로 예상된 확인을 물었습니다.

또한 접근성 트리를 반사적으로 덜 읽습니다. DeepSeek은 `get_accessibility_tree`를 먼저 43번 선택했습니다. GLM의 48번, Qwen의 54번에 비해 적습니다. 직접 내비게이션이나 특화 도구가 이미 정당화될 때 정규 준수도에 도움이 되지만, 실제 브라우저 세션에서는 먼저 읽는 것이 여전히 신중할 수 있습니다.

지연 시간은 더 결정적인 승리입니다. Qwen은 중앙값에서 43밀리초 더 빠른 상태로 남습니다—기능적으로는 동률—하지만 DeepSeek은 Qwen의 p95를 3초, GLM의 p95를 거의 8초 줄였습니다. 전체 세트에서 DeepSeek의 평균은 응답당 3.46초였습니다.

이 결과는 0731 릴리스의 포지셔닝과 들어맞습니다. DeepSeek은 Flash를 에이전틱 작업을 위해 특별히 재-포스트트레이닝하고, 네이티브 툴 스키마와 추측 디코딩 모듈을 함께 배송합니다. 우리 하네스에서 그 개선들은 더 나은 첫 라우트 규율과 더 단단한 지연 꼬리 양쪽으로 나타납니다.

## 비전: 가장 빠르지만 Qwen에 11개 통과분 뒤짐

| 모델 | 엄격 통과 | 평균 루브릭 | 중앙값 | p95 | 출력 토큰 | 관측 비용 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 68 / 100 | 89.5% | **5.13초** | **7.60초** | 50.7K | $0.0447 |
| GLM-5.3 Flash | 76 / 100 | 93.8% | 5.49초 | 8.92초 | 45.1K | **$0.0211 프로모션** / 표준 ~$0.042 |
| Qwen3.8 Flash | **79 / 100** | **94.8%** | 8.42초 | 13.43초 | 45.3K | $0.0411 |

DeepSeek은 의심할 여지 없이 빠릅니다. 중앙값과 p95 모두에서 GLM을 근소하게 앞서고 Qwen보다는 극적으로 빠릅니다. 하지만 품질 격차는 임계값 노이즈로 넘겨버리기엔 너무 큽니다: DeepSeek은 GLM에 엄격 통과 8개, Qwen에 11개를 잃고, 평균 루브릭은 Qwen보다 4포인트 이상 낮아집니다.

난이도 곡선이 패턴을 드러냅니다:

| 난이도 | DeepSeek | GLM | Qwen |
| --- | ---: | ---: | ---: |
| Easy | 70% | **80%** | 70% |
| Basic | 75% | 70% | **85%** |
| Intermediate | 75% | **85%** | **85%** |
| Advanced | 65% | **80%** | **80%** |
| Challenging | 55% | 65% | **75%** |

실험적 경로는 일반적인 폼, 표, 대시보드에서는 버텨하지만, 스크린샷이 밀집되고, 다국어이고, 가려짐이 있고, 캘리브레이션 비중이 커질수록 더 빨리 저하됩니다. 토스트 알림, 동의 배너, 차트 읽기, 데이터 표, 칸반 보드에서 다섯 케이스 모두 통과했습니다. 반면 인증, 캘린더, 다국어 OCR은 2/5, 폼 검증은 1/5, 모달 오버레이는 0/5에 그쳤습니다.

그 실패 중 일부는 공통입니다. Qwen과 GLM도 같은 실행에서 모달 오버레이 0/5, 폼 검증 1/5를 기록했습니다. 비전 경로만이 거기서 깨진 것은 아닙니다. 더 날카로운 우려는 challenging 대역으로, Qwen은 15개 통과를 유지하고 GLM은 13개, DeepSeek은 11개입니다.

엄격 통과 68로 DeepSeek은 오래된 Qwen3-VL-30B-A3B 결과와 정확히 나란히 서고, [예산 비전 비교](/blog/qwen-budget-vision-openrouter)의 Qwen3-VL-32B보다 하나 뒤처집니다. 새로 부착된 실험적 능력으로는 상당한 성적 but, Qwen3.8 Flash와 GLM-5.3 Flash처럼 예산 비전 티어를 리셋하지는 못합니다.

## 올바른 배포 방법

- **DeepSeek을 선택할 최선의 이유:** 텍스트 중심 브라우저 에이전트. 정규 라우팅에서 선두이고, Qwen의 중앙값에 근접하며, 최고의 p95를 가집니다.
- **최고의 단일 멀티모달 기본값:** Qwen3.8 Flash. 플래너는 중앙값에서 그만큼 반응적이고, 비전 품질은 실질적으로 더 강합니다.
- **잦은 스크린샷에 대한 현시점 최고의 가치:** 런칭 할인이 지속되는 동안의 GLM-5.3 Flash. Qwen 품질의 대부분을 유지하고, DeepSeek의 비전 속도에 근접하며, 오늘은 훨씬 저렴합니다.
- **최고의 분할 구성:** 메인 플래너는 DeepSeek, 스크린샷 설명은 Qwen 또는 GLM. WebBrain은 두 역할을 별도로 설정할 수 있습니다.

이미지가 부수적이고 제공업체 전환을 원하지 않을 때, DeepSeek V4 Flash Vision Exp은 단일 모델 엔드포인트로 여전히 유용합니다. 이미지를 받고, 구조화된 설명을 빠르게 생성하고, 루프의 나머지에는 탁월한 V4 Flash 에이전트 백본을 유지합니다. 모델 ID의 `exp` 접미사는 말 그대로 진지하게 받아들여야 합니다: 비전 스택은 측정 가능하고 동작하지만, 텍스트 쪽만큼 아직 성숙하지는 않습니다.

## 원시 결과

```text
test/llm/results/2026-08-27-openrouter-full_chrome_deepseek_deepseek-v4-flash-vision-exp
test/vision/results/2026-08-27-openrouter-full_deepseek_deepseek-v4-flash-vision-exp_production
```

벤치마크 하네스, 스크린샷, 루브릭, 전체 결과 파일은 [`test/llm`](https://github.com/webbrain-one/webbrain/tree/main/test/llm)과 [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision)에 있습니다. 직접 비교 가능한 Qwen3.8 Flash와 GLM-5.3 Flash 분석은 [이전 포스트](/blog/qwen38-flash-vs-glm53-flash)에 있습니다.

Tags: #DeepSeekV4 #DeepSeekFlash #OpenRouter #MultimodalAI #MixtureOfExperts #VisionLanguageModel #ToolCalling #BrowserAgent #WebBrain
