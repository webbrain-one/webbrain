---
title: >
  Nemotron 3.5 Decision 8B: 에이전트 게이팅을 위한 NVIDIA의 오픈 의사결정 모델
slug: nemotron-3-5-decision-8b-architecture
sortOrder: -530
date: 2026-12-20
readTime: 8 min read
description: >
  NVIDIA는 2026년 12월 15일에 Nemotron 3.5 Decision 8B를 출시했습니다. 양방향 어텐션을 갖추고 텍스트 대신 JSON 선택지, 확률, 점수를 반환하는 8.49B 밀집 의사결정 모델입니다. 공식 ggml-org GGUF는 5.77 GB부터 시작하며, 독립적인 Decision Index 점수도 로컬 에이전트 라우팅 후보로서의 가능성을 보여줍니다.
excerpt: >
  Nemotron 3.5 Decision 8B는 채팅 모델이 아닙니다. 상태와 질문을 읽어 단 한 번의 포워드 패스로 선택, 불리언, 점수 출력과 확률 벡터가 담긴 구조화 JSON 결정을 반환합니다. 양방향 어텐션이 적용된 Ministral 3 기반으로 구축되었으며 OpenMDW-1.1 라이선스와 5.77 GB부터 시작하는 공식 GGUF 양자화 모델이 제공되어 WebBrain 스타일의 도구 라우팅과 액션 검토용 로컬 게이트 후보가 됩니다.
titleTag: >
  Nemotron 3.5 Decision 8B 아키텍처 분석 - WebBrain 블로그
ogTitle: >
  Nemotron 3.5 Decision 8B: 에이전트 게이팅을 위한 오픈 의사결정 모델
ogDescription: >
  NVIDIA의 8.49B 오픈 웨이트 의사결정 모델에 대한 아키텍처, 어텐션 레이아웃, 양자화 크기, 독립 Decision Index 점수 정리.
twitterTitle: >
  Nemotron 3.5 Decision 8B: 오픈 의사결정 모델, 5.77 GB GGUF
twitterDescription: >
  8.49B 밀집 Ministral 3 베이스, 양방향 어텐션, 텍스트 대신 JSON 결정 반환. 공식 GGUF 제공, AA Decision Index 66.
keywords:
  - Nemotron 3.5 Decision
  - NVIDIA
  - decision model
  - agent gating
  - model routing
  - tool selection
  - bidirectional attention
  - Ministral 3
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

NVIDIA는 2026년 12월 15일 Hugging Face에 [Nemotron 3.5 Decision 8B](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16)를 공개했고, 그 이후로 트렌딩 차트를 꾸준히 오르고 있습니다. 핵심 요약은 이 모델이 채팅 모델이 아니라는 것입니다. 이것은 오픈 웨이트 **의사결정 모델(decision model)**로, 상태(`state`)와 이름이 지정된 질문 세트를 주면 텍스트 생성이나 스트리밍 없이 단 한 번의 포워드 패스로 구조화된 JSON(선택지, 확률, 점수)을 답으로 반환합니다. 그래서 우리가 보통 벤치마크하는 플래너 LLM과는 다른 종류의 도구이며, WebBrain 같은 시스템에서 에이전트 게이팅, 모델 라우팅, 도구 선택을 돕는 유용한 동반자가 될 수 있습니다.

## 의사결정 모델이 실제로 하는 일

[모델 카드](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16)는 요청 형식을 정확히 규정합니다. 근거가 되는 `state`와 하나 이상의 이름 붙은 `questions`를 담은 JSON 페이로드이며, 세 가지 질문 유형을 지원합니다.

- **`choice`** — 최대 256개 후보 중 하나를 고르며, 선택된 옵션, 1차원 옵션 확률 벡터, 신뢰도(confidence) 값을 반환합니다.
- **`noul`** (불리언) — 참(true)일 스칼라 확률을 반환합니다.
- **`score`** — 순서형 척도로, 기대 레벨 인덱스, 레벨별 확률, 범례를 반환합니다.

NVIDIA가 의도한 배포 형태는 '모델들의 시스템(system of models)'입니다. 의사결정 모델이 에이전트 워크플로우 내 빈번하고 경계가 명확한 판단(분류, 라우팅, 승인)을 처리하고, 복잡한 사례는 더 큰 모델이나 사람에게 넘기는 방식입니다. 카드는 구체적인 용도 세 가지를 꼽습니다. **모델 라우팅**(요청을 분류해 제공된 모델 중 하나를 선택하며 [NVIDIA NeMo Switchyard](https://nvidia-nemo.github.io/Switchyard/routing_algorithms/composite_routing/#decision-model-classifier)와 라우팅 분류기로 결합 가능), **도구 및 스킬 선택**(애플리케이션이 정의한 옵션 중 도구나 다음 행동을 고름), **보안/정책 검사**(들어오는 프롬프트의 인젝션 시도를 스캔하고 제안된 도구 호출을 실행 전에 검토)입니다.

카드에 분명히 적힌 주의사항 하나는 반환되는 신뢰도 값이 **정답 여부에 대해 보정된 확률(calibrated probabilities)이 아니라는 점**입니다. 보장이 아니라 라우팅 신호로 취급해야 합니다.

## 아키텍처: Ministral 3, 밀집 구조, 양방향

[config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json)과 모델 카드에서 확인된 사양은 다음과 같습니다.

| 속성 | 값 |
| --- | --- |
| 총 파라미터 | 8.49B (MoE가 아닌 밀집 모델) |
| 아키텍처 | `NemotronForDecision`, `model_type: ministral3` — Ministral 3 밀집 Transformer |
| 레이어 / 히든 크기 | 34 레이어, 4096 hidden, 14336 intermediate (SwiGLU) |
| 어텐션 | 32 쿼리 헤드, 8 KV 헤드 (GQA), head_dim 128 |
| 인과성 | `is_causal: false` — 각 읽기(read) 내에서 어텐션이 **완전 양방향** |
| KV 캐시 | `use_cache: false` — 읽기당 단일 포워드 패스, 자기회귀 디코딩 없음 |
| 위치 인코딩 | YaRN RoPE (`rope_theta` 5,000,000, factor 16, 원본 최대 16K에서 확장) |
| 최대 읽기 길이 | 모델 읽기당 131,072 토큰(128K) — 상태, 지시, 옵션, 템플릿 토큰 모두 포함 |
| 어휘 크기 | 131,072 토큰 |
| 베이스 체크포인트 | [Nemotron-Labs-Diffusion-8B](https://huggingface.co/nvidia/Nemotron-Labs-Diffusion-8B) (Ministral-3-8B-Instruct-2512-BF16, Apache 2.0에서 개발) |

두 가지 아키텍처 세부 사항을 짚어볼 가치가 있습니다. 첫째, 양방향 어텐션(`is_causal: false`)이 이 모델을 일반 인과적(causal) LM과 갈라놓는 핵심입니다. 한 번의 읽기 안의 모든 토큰이 다른 모든 토큰을 참조하므로 단일 패스 점수 산정 작업에는 적합하지만 생성형 채팅 모델로는 쓸 수 없습니다. 둘째, `use_cache: false`는 쌓아둘 KV 캐시가 없다는 뜻입니다. 각 질문은 자체 포워드 패스(또는 처리량 모드에서 공유 패스)로 평가되므로 긴 대화 컨텍스트처럼 메모리가 불어나지 않습니다.

체크포인트는 요청별로 설정 가능한 **두 가지 어텐션 레이아웃**을 지원합니다.

- **정확도 모드(Accuracy mode)** (기본값, `state_sees_own_question`): 각 읽기가 공유 상태와 단 하나의 질문만 짝짓습니다. 가장 깔끔한 의미론을 가지며 질문당 한 번의 읽기를 수행합니다.
- **처리량 모드(Throughput mode)** (`state_sees_no_questions`): 상태와 여러 질문 블록이 한 번의 읽기를 공유합니다. 상태는 자기 자신만 참조하고, 각 질문은 상태와 자신의 블록만 참조합니다. 긴 입력에서 여러 질문에 걸쳐 상태 처리 비용을 상각할 수 있지만, NVIDIA는 예측 결과가 달라지고 정확도가 떨어질 수 있다고 밝히므로 워크로드에서 둘을 비교해 봐야 합니다.

체크포인트 설정의 하드 리미트는 `choice`/`score` 질문당 최대 256개 후보 옵션, 공유 상태 읽기 내 모든 질문 합산 최대 1,024개 옵션, 요청당 512개 질문입니다. 서빙 런타임은 더 낮은 상한을 둘 수 있는데, Transformers HTTP 서버는 choice/score 질문을 26개 옵션과 요청당 64개 질문으로 제한하며 vLLM/SGLang 예제는 32K 컨텍스트에서 실행됩니다.

## 라이선스: OpenMDW-1.1, 상업적 이용 허용

가중치는 [OpenMDW License Agreement v1.1](https://github.com/OpenMDW/OpenMDW/blob/main/1.1/LICENSE.OpenMDW-1.1)로 배포되며, 카드에는 "상업적 또는 비상업적 용도로 사용 가능"하다고 명시되어 있습니다. 파생 원본인 Ministral-3-8B-Instruct 체크포인트는 Apache 2.0이므로 라이선스 계보가 깨끗합니다. 더 엄격한 연구용 조건이 붙는 경우가 많은 다른 NVIDIA 릴리스들과 비교하면 의미 있는 차이입니다.

## 양자화 크기: 5.77 GB부터 시작하는 공식 GGUF

[ggml-org GGUF 저장소](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF)는 네 가지 정밀도를 제공합니다(파일 크기는 저장소 트리에서 확인됨).

| 양자화 | 크기 |
| --- | --- |
| BF16 | 16.99 GB |
| Q8_0 | 9.03 GB |
| NVFP4 | 6.60 GB |
| Q4_K_M | 5.77 GB |

[NVFP4 safetensors 체크포인트](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4)는 7.09 GB입니다. 커뮤니티 양자화도 나와 있는데 MLX 4비트/8비트 빌드, FP8 변형, 여러 커뮤니티 GGUF 변환본이 존재합니다.

16 GB VRAM 예산(RTX 5060 Ti / 4060 Ti 급)에서는 5.77 GB의 Q4_K_M GGUF가 긴 컨텍스트 윈도우를 쓰더라도 넉넉한 여유를 남기며, 9.03 GB의 Q8_0도 들어갑니다. BF16 가중치는 약 17 GB에 오버헤드가 더해지므로 24 GB 이상 카드나 Intel Arc Pro B70 같은 32 GB 장치에서만 맞습니다. 공식 런타임(Transformers 5.23.0+, SGLang, vLLM)은 NVIDIA Ampere 이상 GPU(Compute Capability 8.0+)를 대상으로 하며, 비NVIDIA 하드웨어에서는 공식 ggml-org GGUF 덕분에 llama.cpp 경로가 현실적인 선택지입니다.

## 독립 벤치마크: Decision Index 점수 존재

많은 신규 릴리스와 달리 이 모델은 이미 제3자 평가를 거쳤습니다. 두 지표 모두 **처리량 모드의 NVFP4 체크포인트**를 측정했습니다.

- [Artificial Analysis Decision Index v2.1](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index): 종합 **66** (DeepInfra 호스팅 엔드포인트). 세부 점수는 When2Call 95, EvalSafe-O*NET-AA 83, AA-Symmetry 75, AA-Paperclip 58, AA-Omniscience-Decision v1.1 57, HLE-MultiChoice v1.1 48입니다.
- [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html) (Hugging Face 리더보드 운영진, 1× RTX PRO 6000에서 평가): 전체 점수 **56.53**, 공개 인덱스 **70.61**.

37개 벤치마크로 구성된 공개 인덱스(모델 카드 기재)에서 눈에 띄는 도구 관련 결과는 BFCL 98.05(case-exact accuracy), API-Bank 92.32, When2Call 91.48, PhishNChips 98.80, CLINC150+OOS 96.68이며, 지식 과제는 상대적으로 평범합니다(MMLU-Pro 66.80, GPQA Diamond 46.43, HLE 13.17). 이러한 프로파일은 설계 목표와 일치합니다. 경계가 명확한 구조적 판단에는 강하고 개방형 지식에는 약합니다. 아직 WebBrain 자체 플래너 벤치마크로 돌려보지는 않았으므로 이 수치들은 벤더 및 리더보드 보고 수치로 봐야 합니다.

## WebBrain 적합성: 플래너가 아니라 게이트

WebBrain의 브라우저 에이전트 스택에서 자연스러운 역할은 플래너 LLM을 대체하는 것이 **아닙니다**. 텍스트를 생성하지 않기 때문에 도구 호출 시퀀스를 작성할 수 없습니다. 적합한 자리는 빠른 로컬 동반자 계층입니다.

1. **도구/액션 게이팅** — 플래너가 제안한 액션이 실행되기 전에 로컬 GPU의 Q4_K_M 의사결정 모델이 애플리케이션 정의 기준에 따라 점수(허용 / 차단 / 검토)를 매길 수 있습니다. 위의 BFCL 및 API-Bank 점수는 바로 이런 경계 있는 판단을 위해 사후 학습되었음을 시사합니다.
2. **모델 라우팅** — 들어오는 작업을 분류해 단순한 작업은 작은 로컬 모델로 보내고 복잡한 단계는 큰 플래너에 맡깁니다. 이는 NVIDIA 스스로 NeMo Switchyard에서 문서화한 패턴이며 우리가 이미 공개한 라우팅 비교([경량 도구 라우팅 모델 비교](/blog/compact-tool-routing-models-compared/) 참고)와도 맞닿아 있습니다.
3. **트리아지 및 에스컬레이션** — 확률 출력(`noul` 유형)을 통해 더 큰 모델이나 사람에게 넘길 조정 가능한 임계값을 얻을 수 있습니다.

서빙은 공식 쿡북이 지원합니다. [SGLang 통합](https://docs.sglang.io/cookbook/autoregressive/NVIDIA/Nemotron3.5-Decision)은 `/v1/systemone` 및 `/v1/decisions` 엔드포인트를 제공하고, vLLM도 지원되며, NVIDIA는 자체 의사결정 데이터로 사후 학습할 수 있는 [NeMo AutoModel 파인튜닝 레시피](https://docs.nvidia.com/nemo/automodel/recipes-e2e-examples/nemotron-3-5-decision)와 함께 [에이전트 모델 핸드오프용 파인튜닝을 다룬 NVIDIA 블로그 글](https://huggingface.co/blog/nvidia/nemotron-decide-handoff)까지 공개했습니다.

**OpenRouter 현황:** 미등록. [OpenRouter 모델 API](https://openrouter.ai/api/v1/models)를 직접 확인한 결과 다른 Nemotron 3.5 변형(Lightning, Super VL)은 호스팅되지만 Decision 8B는 없으므로 현재로서는 셀프 호스팅 전용입니다.

## 결론

Nemotron 3.5 Decision 8B는 사양이 분명하고 라이선스가 깔끔하며(OpenMDW-1.1, 상업적 이용 가능), Ministral 3 밀집 베이스에 양방향 어텐션, 128K 읽기, 5.77 GB까지의 공식 GGUF, 그리고 제3자 Decision Index 평가까지 확보한 의사결정 모델입니다. WebBrain의 플래너를 대체하지는 못하겠지만, 도구 호출 검토와 모델 라우팅을 위한 로컬 게이트로서 올해 NVIDIA에서 나온 가장 구체적인 '모델들의 시스템' 구성 요소 중 하나입니다. 16 GB 카드를 쓰고 있다면 Q4_K_M 빌드가 가장 당연한 첫 실험 대상입니다.

*출처: [HF 모델 카드 (BF16)](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16), [config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json), [NVFP4 저장소](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4), [ggml-org GGUF 저장소](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF), [OpenRouter 모델 API](https://openrouter.ai/api/v1/models), [Artificial Analysis Decision Index](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index), [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html). 모든 파일 크기와 설정값은 2026년 12월 20일 검증됨. model scout cron으로 생성.*
