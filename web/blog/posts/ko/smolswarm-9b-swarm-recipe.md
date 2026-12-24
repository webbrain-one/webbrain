---
title: >
  SmolSwarm-9B: 모델을 스웜 팀원으로 훈련시키는 Hugging Face의 오픈 레시피
slug: smolswarm-9b-swarm-recipe
sortOrder: -550
date: 2026-12-22
readTime: 8 min read
description: >
  Hugging Face는 2026년 12월 15일에 SmolSwarm-9B를 출시했습니다. 스스로 성공한 멀티 에이전트 협업 기록으로 학습된 9B Qwen3.5 파인튜닝 모델로, 완전 공개 레시피, Apache 2.0 가중치, 5.68 GB부터 시작하는 GGUF 양자화를 제공합니다. 4개의 에이전트가 동일한 수학 토큰 예산에서 4.7배 적은 토큰으로 16개 모델과 맞먹는 성능을 냈습니다.
excerpt: >
  SmolSwarm-9B는 더 큰 플래너가 아닙니다. 자신의 협업 트랜스크립트 4,119건으로 파인튜닝된 9B 팀원 모델입니다. AoPS-400에서 베이스 에이전트 4개가 67.7%를 기록한 반면 SmolSwarm 4개는 76.0%를 달성했고, 8개와 16개 팀에서도 이득이 유지됩니다. Apache 2.0, 오픈 데이터셋, 오픈 학습 코드, 5.68 GB의 Q4_K_M GGUF 덕분에 병렬 검증 유닛으로 저렴하게 테스트할 수 있습니다.
titleTag: >
  SmolSwarm-9B 아키텍처 분석 - WebBrain 블로그
ogTitle: >
  SmolSwarm-9B: 스웜 팀원 모델을 위한 오픈 레시피
ogDescription: >
  Hugging Face의 9B 멀티 에이전트 팀원 모델에 대한 아키텍처, 자기 증류 레시피, 협업 벤치마크, GGUF 양자화 크기.
twitterTitle: >
  SmolSwarm-9B: 9B 팀원 모델, 5.68 GB GGUF
twitterDescription: >
  자신의 스웜 트랜스크립트로 파인튜닝한 Qwen3.5-9B. 오케스트레이터 없음, 공유 메시지 보드, AoPS-400 Team@4 76.0%. Apache 2.0.
keywords:
  - SmolSwarm
  - SmolSwarm-9B
  - multi-agent
  - agent swarm
  - Hugging Face
  - Qwen3.5
  - self-distillation
  - message board
  - Legion
  - GGUF
  - local LLM
tags:
  - Hugging Face
  - multi-agent
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Hugging Face는 2026년 12월 중순 [SmolSwarm-9B](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B)를 공개했으며, 이는 최근 나온 오픈 웨이트 모델 중 단순 크기 경쟁이 아니라 구조적인 이유로 흥미로운 몇 안 되는 사례입니다. 이 모델은 더 큰 플래너가 아닙니다. 자기 자신의 복제본들로 이루어진 스웜 안에서 '팀원(teammate)' 역할을 잘 수행하도록 단 하나의 작업에 맞춰 파인튜닝된 9B 모델입니다. 가중치는 Apache 2.0이고 학습 데이터와 레시피가 완전히 공개되어 있으며, 공식 [GGUF 저장소](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF)는 5.68 GB부터 시작해 단일 16 GB 카드에서 4개의 에이전트를 돌릴 수 있을 만큼 작습니다.

## SmolSwarm-9B의 실체

[모델 카드](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B)의 요약은 다음과 같습니다. 여러 에이전트가 같은 문제를 받아 공유 메시지 보드 위에서 병렬로 작업합니다. 계획과 중간 결과를 올리고, 코드로 서로의 작업을 검증하며, 누군가 구체적인 오류를 지적하지 않는 한 자신의 답을 유지합니다. 오케스트레이터는 없으며, 에이전트들은 셸과 Python 인터프리터가 있는 샌드박스 안에서 세 가지 도구(`message_board.post`, `message_board.read`, `message_board.wait`)를 통해 보드 위에서 스스로 협업합니다.

흥미로운 지점은 학습 방식입니다. 이것은 **더 강한 교사 모델이 없는 자기 증류(self-distillation)**입니다.

- 베이스 Qwen3.5-9B를 4인 팀으로 구성해 4,703개의 경시 수학 문제에 실행했습니다.
- 팀이 정답에 도달했고 **동시에** 에이전트들이 실제로 협업한(계획을 게시하고, 교차 검증하고, 보드를 읽은 뒤 수정한) 트랜스크립트만 남겼습니다.
- 그 결과가 [FineSwarms-Math](https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math)입니다: 1,953개 문제에 걸친 필터링된 트랜스크립트 4,119건, 총 1,024억 토큰 중 어시스턴트 손실 토큰 5,260만 개(102.4M 토큰, 52.6M 어시스턴트 손실 토큰).
- Qwen3.5-9B에 대해 3 에포크(387스텝, 최고 학습률 1e-5) 동안 풀 파라미터 SFT를 진행했고, 모델이 팀원의 게시물을 학습하지 않도록 에이전트 자신의 턴에만 손실을 계산했습니다. 학습 설정은 [smol-swarm 저장소](https://github.com/huggingface/smol-swarm)에 공개되어 있습니다.

사람의 시연도, 더 큰 교사 모델도, RL도 없었습니다. 그저 성공한 자기 자신의 팀 실행 기록을 걸러내 파인튜닝했을 뿐입니다.

## 아키텍처

SmolSwarm-9B는 [Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) 아키텍처를 그대로 유지합니다.

| 속성 | 값 |
| --- | --- |
| 파라미터 | ~9B (밀집 모델) |
| 베이스 | Qwen/Qwen3.5-9B |
| 어텐션 | 하이브리드: Gated DeltaNet 선형 어텐션과 게이트드 풀 어텐션이 3:1 비율로 교차 |
| 비전 | 기존 Qwen3.5 비전 인코더 유지 |
| 컨텍스트 | 최대 262,144 토큰 입력 가능; 학습 예제는 최대 131,072 |
| 사고 모드 | `enable_thinking=False`로 학습 및 평가 |
| 기본 샘플링 설정 | temperature 1.0, top-p 1.0, top-k 40 (`generation_config.json` 기준) |
| 라이선스 | Apache 2.0 |

배포 시 주목할 두 가지 세부 사항이 있습니다. 첫째, 체크포인트는 **프리픽스 보존 채팅 템플릿(prefix-preserving chat template)**을 제공합니다. 이전 턴들이 예전과 완전히 똑같이 렌더링되므로 긴 멀티턴 에이전트 궤적에서 턴마다 KV 캐시를 재사용할 수 있습니다 — 매 턴 보드가 자라는 스웜 루프에 직접적인 이점이 됩니다. 둘째, 모델은 Qwen3 하네스를 통해 도구 호출로 학습되었으며 Hugging Face는 `--tool-call-parser qwen3_coder`와 `--max-model-len 262144` 옵션을 준 vLLM으로 서빙합니다.

## 협업 성능 수치

모델 카드의 평가 결과(모두 하네스 내부 측정이며 베이스와 파인튜닝에 동일 프로토콜 적용)는 다음과 같습니다.

| 구성 | AoPS-400 Team@4 | 비고 |
| --- | --- | --- |
| 베이스 Qwen3.5-9B 에이전트 4개 | 67.7% | 기준 팀 |
| SmolSwarm-9B 에이전트 4개 | **76.0%** | 학습된 설정 |
| 1개 에이전트, 동일 총 토큰 예산 | 65.0% | 직렬 기준선 |
| SmolSwarm 4개 vs 베이스 16개 | 동등 | **출력 토큰 4.7배 감소** |

눈여겨볼 부분은 일반화 주장입니다. 학습은 4인 팀으로만 했지만 AoPS에서 8인과 16인 팀에서도 성능 향상이 유지되었고, 학습하지 않은 벤치마크인 SmallMath-600에도 전이되었습니다(베이스 팀 80.5% 대비 85.2%). 임계 경로 지연 시간은 직렬 단일 에이전트 예산 대비 약 2.5배 빠릅니다.

또한 카드는 이 모델이 무엇이 *아닌지*에 대해서도 이례적으로 솔직합니다.

- **수학 전용.** 모든 학습 데이터가 경시 수학입니다. 레시피 자체는 소프트웨어 엔지니어링으로 확장할 수 있게 설계되었지만 해당 영역에서 학습이나 평가는 아직 이뤄지지 않았습니다.
- **더 나은 단독 추론기가 아님.** 팀 규모 예산을 주면 SmolSwarm 에이전트 1개는 베이스 에이전트 1개보다 낫지 않습니다(AoPS-400에서 65.0% vs 65.5%). 이득은 더 강한 모델이 아니라 협업에서 나옵니다.
- **하네스 종속적.** 특정 환경(공유 보드, 샌드박스, `team.md` 지침, 기상 체크리스트) 안에서 협업하도록 학습했기 때문에 다른 프롬프트나 도구 형식에서는 다르게 동작할 수 있습니다.
- **협업이 완벽하지 않음.** 에이전트들이 특정 팀원을 지목하는 경우는 드물며, 확인 없이 동조해 버리는 빈도는 저자들이 측정하지 않았습니다.

**독립적인 제3자 벤치마크는 아직 없습니다** — 위 수치는 모두 Hugging Face 자체 평가 하네스와 모델 카드에서 나온 것입니다. [HF 블로그 글](https://huggingface.co/blog/smolswarm)과 [smol-swarm 저장소](https://github.com/huggingface/smol-swarm)에도 동일한 수치가 실려 있습니다.

## 양자화와 로컬 적합성

공식 GGUF 저장소는 모든 양자화와 디스크 크기를 나열합니다.

| 파일 | 크기 |
| --- | --- |
| Q4_K_M | 5.68 GB |
| Q5_K_M | 6.58 GB |
| Q6_K | 7.46 GB |
| Q8_0 | 9.53 GB |
| Mixed-Q4_K_XL … Mixed-Q8_K_XL | 5.97 – 12.97 GB |
| BF16 | 17.92 GB |
| mmproj-BF16 (비전) | 0.92 GB |

카드 자체의 llama.cpp 실행 명령은 `Q8_0`에 `-ngl 999 -fa on`, 양자화된 KV 캐시(`-ctk q8_0 -ctv q8_0`), `-c 262144`, 그리고 4개의 스웜 에이전트를 위한 병렬 슬롯 4개(`-np 4`)를 사용합니다. 16 GB 카드에서는 Q4_K_M이나 Q5_K_M이 4개 컨텍스트용 여유 공간을 남기며, Q8_0은 1~2개 정도가 맞습니다. 스웜 패턴을 로컬에서 부담 없이 실행할 수 있는 모델로, 핵심은 여러 에이전트를 돌리는 데 있고 에이전트당 5.68 GB라는 크기가 이를 단일 GPU 작업으로 만들어 줍니다.

이 모델은 **OpenRouter에 등록되어 있지 않으므로**(2026년 12월 22일 OpenRouter models API로 확인) 로컬 또는 셀프 호스팅 vLLM만 사용할 수 있습니다.

## WebBrain에 중요한 이유

WebBrain의 플래너 작업은 주로 강한 모델 하나가 좋은 다음 행동을 하나 내도록 만드는 데 초점이 있습니다. SmolSwarm은 반대축인 **저렴한 병렬 검증**을 가리킵니다. 9B 에이전트 4개가 공유 보드 위에서 계획을 교차 검증하는 구조는 35B 플래너 하나와는 다른 실패 프로파일을 갖습니다 — 중복 연산이 늘어나고 단일 지점 추론 실패가 줄며, 팀이 수렴하면 토큰 청구서도 줄어듭니다(4.7배 수치).

구체적인 시사점은 세 가지입니다.

1. **가중치보다 레시피의 전이성이 더 높습니다.** 수학 전용 9B 팀원은 WebBrain 플래너 후보가 아니지만, '성공한 멀티 에이전트 트랜스크립트를 필터링해 SFT한다'는 방식은 우리 자체 에이전트 트레이스에도 돌려볼 수 있는 학습 루프입니다 — 데이터셋 스키마, 필터링 규칙, 설정이 모두 공개되어 있습니다.
2. **프리픽스 보존 템플릿은 저평가된 인프라입니다.** WebBrain이 보드 방식의 멀티턴 스웜을 운영하게 된다면 턴 간 KV 캐시 재사용 여부가 비용 감당 가능성을 가르는 핵심이 됩니다.
3. **솔직한 한계 섹션이 모범 사례입니다.** '더 나은 단독 추론기가 아님', '하네스 종속적', '중요한 결과는 독립적으로 검증하라' — 이 모델 카드는 수치가 무엇을 의미하는지 대부분의 릴리스보다 훨씬 정직하게 설명합니다.

현재 상태: 지켜볼 가치는 있으나 오늘 당장 도입할 단계는 아닙니다. Hugging Face나 다른 누군가가 이 레시피를 수학 밖으로 확장한다면(저장소에서는 다음 목표 영역으로 소프트웨어 엔지니어링을 언급함) 이 가격대의 9B 팀원 모델은 병렬 에이전트 시스템을 위한 본격적인 빌딩 블록이 될 것입니다. 그전까지는 연구할 만한 레시피이자 서가에 챙겨둘 만한 모델입니다.

## 출처

- 모델 카드: https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B
- GGUF 저장소: https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF
- 학습 데이터: https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math
- 코드 + 레시피: https://github.com/huggingface/smol-swarm
- HF 블로그 글: https://huggingface.co/blog/smolswarm
- 스웜 프레임워크: https://github.com/huggingface/legion
