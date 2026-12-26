---
title: >
  Nemotron-Labs Cascade-3 30B-A3B: NVIDIA의 오픈 에이전트 코딩 MoE에 드디어 GGUF 양자화 출시
slug: nemotron-cascade-3-30b-a3b
sortOrder: -560
date: 2026-12-23
readTime: 8 min read
description: >
  NVIDIA는 2026년 12월 18일에 Nemotron-Labs Cascade-3 30B-A3B를 출시했습니다. 3B 활성 파라미터를 가진 30B Mamba 하이브리드 MoE로 Cascade RL을 통해 에이전트 코딩용으로 사후 학습되었으며, 이제 약 16.7 GiB부터 시작하는 GGUF 양자화 모델로도 사용할 수 있습니다. SWE-bench Verified 75.7, Terminal-Bench 2.1 85.3을 기록했으나 현재까지는 모두 벤더 보고 수치입니다.
excerpt: >
  Cascade-3는 NVIDIA의 3세대 오픈 에이전트 코딩 모델입니다. 3B 활성 파라미터를 가진 31.6B Nemotron-H 하이브리드(Mamba 23층, MoE 23층, 어텐션 6층)로, 약 100만 개의 코딩 및 터미널 환경에서 학습되었습니다. 3B 활성만으로 Terminal-Bench 2.1에서 Qwen4-35B-A3B와 맞먹고 SWE-bench Verified에서 75.7을 기록했으며, 97개의 양자화 저장소 덕분에 드디어 로컬 실행이 가능해졌습니다 — 약 24.7 GB의 Q4_K_M은 32 GB 카드 한 장이나 16 GB×2 스택에 들어갑니다.
titleTag: >
  Nemotron-Labs Cascade-3 30B-A3B 아키텍처 분석 - WebBrain 블로그
ogTitle: >
  Nemotron-Labs Cascade-3 30B-A3B: NVIDIA의 오픈 에이전트 코딩 MoE
ogDescription: >
  NVIDIA의 30B-A3B Nemotron-H 하이브리드 코딩 모델에 대한 아키텍처, Cascade RL 학습, 벤더 벤치마크, GGUF 양자화 크기, 로컬 하드웨어 적합성.
twitterTitle: >
  Cascade-3 30B-A3B: 에이전트 코딩 MoE, 이제 GGUF 양자화 이용 가능
twitterDescription: >
  3B 활성 파라미터의 NVIDIA 31.6B Mamba 하이브리드 MoE: SWE-bench Verified 75.7, Terminal-Bench 2.1 85.3(벤더 보고). 97개 양자화 저장소, Q4_K_M ~24.7 GB.
keywords:
  - Nemotron-Labs Cascade-3
  - NVIDIA Nemotron
  - 30B-A3B
  - MoE
  - Mamba
  - Nemotron-H
  - agentic coding
  - SWE-bench
  - Terminal-Bench
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
  - MoE
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

NVIDIA는 2026년 12월 18일 [Nemotron-Labs Cascade-3 30B-A3B](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B)를 출시했습니다. 이는 우리가 12월 21일 스캔에서 포착했지만 당시에는 GGUF 양자화가 없어 건너뛸 수밖에 없었던 에이전트 코딩 모델입니다. 이번 주 상황이 바뀌었습니다. 현재 이 모델에는 Q2_K(~16.7 GiB)부터 Q8_0까지 97개의 양자화 저장소가 올라와 있으며, 최신 llama.cpp 빌드에는 실행에 필요한 `nemotron_h` MoE 지원이 포함되어 있습니다. 오픈 라이선스 기반 3B 활성 파라미터 코딩 모델로서 그 자체로 다룰 가치가 충분한 로컬 추론 후보입니다.

## Cascade-3의 실체

[모델 카드](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B)는 이 모델을 약 3B 활성 파라미터를 가진 오픈 30B Mixture-of-Experts 모델로 설명하며, Nemotron-Cascade 2와 동일한 베이스인 [NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16)에서 사후 학습되었습니다. 사후 학습 레시피는 Cascade RL과 다중 도메인 온폴리시 증류(MOPD)의 결합으로, 소프트웨어 엔지니어링, 터미널 사용, 프론트엔드 코딩, 사이버 보안, 3D 제작에 걸친 약 100만 개의 환경과 작업에 적용되었습니다. 라이선스는 [OpenMDW License Agreement v1.1](https://openmdw.ai/license/1-1/)로 허용적이긴 하지만 Apache/MIT는 아니며, 앞서 다룬 Nemotron 3.5 Decision 모델과 같은 계열인 'NVIDIA 약관이 적용된 오픈 웨이트'로 취급하는 편이 맞습니다.

## 아키텍처: Mamba 하이브리드 MoE

아키텍처 문자열은 `NemotronHForCausalLM`(`nemotron_h`)이며, 모델 카드의 수치는 이례적으로 구체적입니다.

| 속성 | 값 |
| --- | --- |
| 총 파라미터 | 31,577,937,344 (~31.6B) |
| 활성 파라미터 | ~3B (A3B 표기의 의미) |
| 레이어 | 52개: Mamba 23개, MoE 23개, 어텐션 6개 |
| 히든 크기 | 2,688 |
| 라우팅 전문가 | 128개 중 토큰당 6개 선택; 공유 전문가 1개 |
| 어텐션 헤드 / KV 헤드 | 32 / 2 (GQA) |
| 어휘 크기 | 131,072 |
| 설정 컨텍스트 한도 | 1,048,576 토큰 |

로컬 사용에서 중요한 구조적 세부 사항이 두 가지 있습니다. 첫째, 23개의 Mamba-2 레이어, 23개의 MoE 레이어, 단 6개의 어텐션 레이어로 이루어진 층 구성은 Nemotron-H 하이브리드 패턴입니다. 대부분 레이어가 KV 캐시를 갖지 않고 6개의 어텐션 레이어마저 KV 헤드가 2개뿐이라 긴 컨텍스트 비용이 낮게 유지됩니다. 둘째, 128개의 라우팅 전문가 중 토큰당 6개와 공유 전문가 1개만 활성화되므로 전체 가중치는 31.6B라도 토큰당 연산량은 A3B 수준에 머뭅니다. FLOPs가 아니라 메모리를 지불하는 구조입니다.

채팅 템플릿은 기본 사고 모드(`enable_thinking=True`)가 켜진 ChatML이며, 어시스턴트 턴을 빈 추론 블록으로 시작하는 instruct 모드도 지원합니다. 멀티턴 대화에서는 `truncate_history_thinking=True`를 전달하지 않는 한 이전 추론 내용을 유지합니다. 도구 호출은 Qwen3-Coder XML 형식을 사용하므로 vLLM의 `--tool-call-parser qwen3_coder`와 번들된 `nano_v3` 추론 파서가 둘 다 처리합니다.

## 벤치마크: 강력하지만 모두 벤더 보고 수치

mini-swe-agent 하네스(temperature 1.0, top_p 0.95)에서 실행된 모델 카드의 대표 표는 다음과 같습니다.

| 벤치마크 | Cascade-3 30B-A3B | Qwen4 35B-A3B | Muse Glimmer-30B | Inkling2 Mini 26B-A5B |
| --- | ---: | ---: | ---: | ---: |
| SWE-bench Verified | 75.7 | — | 76.0 | 79.2 |
| SWE Multilingual | 73.1 | — | 66.9 | 73.7 |
| SWE Pro V1 | 59.4 | 61.7 | 51.2 | — |
| SWE Pro V2 | 95.3 | — | — | — |
| DeepSWE v1.1 | 55.4 | 61.8 | — | 48.2 |
| Terminal-Bench 2.1 | 85.3 | 85.7 | 51.7 | 71.6 |
| Terminal-Bench 4.0 | 19.1 | 19.9 | — | 5.6 |
| NL2Repo | 55.6 | 51.7 | — | — |
| CyberGym | 74.5 | 38.5 | — | — |
| BrowseComp | 70.5 | 66.0 | — | — |
| Tau3 | 72.9 | 67.2 | — | — |
| AIME26 | 93.8 | 92.7 | 94.7 | — |
| GPQA-Diamond | 84.8 | 86.0 | 83.5 | — |
| HLE (no tool) | 15.4 | 21.4 | 22.0 | — |

솔직한 평가는 이렇습니다. Cascade-3는 3B 파라미터만 활성화하면서도 대부분의 에이전트 항목에서 Qwen4-35B-A3B와 대등하거나 앞섭니다(Terminal-Bench 2.1은 85.3 대 85.7로 동률, NL2Repo와 CyberGym은 명확한 우위, DeepSWE와 HLE는 열세). 브라우저 에이전트 개발자가 가장 주목해야 할 행은 BrowseComp 70.5와 Tau3 72.9입니다. 이들은 코드뿐만 아니라 일반적인 웹/도구 사용 벤치마크입니다.

**아직 독립적인 측정 결과는 없습니다.** 위 점수는 모두 NVIDIA 자체 하네스에서 나온 것이며, [Tokenstrom의 분석](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/)에서도 Artificial Analysis에 아직 점수가 등재되지 않았음이 확인되었습니다. 테크니컬 리포트도 아직 공개 대기 중이므로 누군가 재현 실험을 하기 전까지는 벤더의 주장으로 받아들여야 하며, 바로 이런 부분 때문에 WebBrain의 플래너로 신뢰하기 전에 자체 하네스에서 벤치마크를 돌려봐야 합니다.

## 양자화: 97개 저장소, 32 GB에 맞는 크기

지난 스캔에서의 제외 사유였던 GGUF 부재는 사라졌습니다. [모델 트리](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B)에는 97개의 양자화가 등록되어 있으며, 가장 많이 쓰이는 저장소는 [bartowski](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF)와 [mradermacher](https://huggingface.co/mradermacher/Nemotron-Labs-Cascade-3-30B-A3B-GGUF)입니다. 대표 크기(bartowski, 10진 GB 기준)는 다음과 같습니다.

| 양자화 | 크기 |
| --- | ---: |
| IQ2_XXS | 18.1 GB |
| Q3_K_S | 18.2 GB |
| Q4_0 | 18.3 GB |
| Q4_K_M | 24.7 GB |
| Q5_K_M | 26.2 GB |
| Q6_K | 33.6 GB |
| Q8_0 | 33.6 GB |

최소 용량 하한을 눈여겨봐야 합니다. 총 파라미터 수 31.6B는 실제 크기이기 때문에 IQ2_XXS조차 약 18 GB입니다 — 메모리는 무겁고 연산은 가벼운 모델입니다. 우리의 기준 하드웨어에 대입하면 다음과 같습니다.

- **RTX 5060 Ti / 4060 Ti 16 GB (단일 카드):** 카드 안에 통째로 들어가는 양자화는 없습니다. 약 16.7~18.2 GiB인 Q2_K/Q3_K_S는 전문가 텐서의 CPU 오프로드가 필요합니다. 다만 활성 파라미터가 3B이기 때문에 오프로드된 MoE 추론이 실제로 꽤 실용적입니다 — 가중치의 대부분은 전문가에 있고 핫 패스는 작기 때문입니다.
- **Intel Arc Pro B70 32 GB:** Q4_K_M(~24.7 GB)이 컨텍스트 여유를 남기면서 들어갑니다. 단일 카드로는 가장 자연스러운 선택입니다.
- **16 GB 2장 스택 (총 32 GB):** Q4_K_M을 두 카드에 깔끔하게 분할할 수 있습니다.

**OpenRouter:** 미등록 — 2026년 12월 23일 [models API](https://openrouter.ai/api/v1/models)를 확인한 결과 Cascade-3 항목이 없으므로 로컬 실행 또는 셀프 호스팅 vLLM만 가능합니다.

llama.cpp의 경우 `nemotron_h` MoE를 인식하는 빌드가 필요합니다. 양자화 저장소들은 2026년 12월 중순 빌드 기준으로 테스트되었으며(예: Jpluethe 저장소는 llama.cpp `59b7165` 명시), LM Studio나 Ollama 같은 앱에 번들된 구버전 빌드에는 지원이 빠져 있을 수 있습니다. vLLM 지원은 `nano_v3` 추론 파서 플러그인과 함께 `vllm>=0.25.1`부터 공식 제공됩니다.

## WebBrain 맥락

Cascade-3는 정면으로 코딩 에이전트와 터미널 에이전트 틈새 시장을 겨냥하고 있지만, BrowseComp와 Tau3 점수를 보면 **범용 플래너 후보**로서도 설득력이 있습니다. 에이전트 도구 사용 학습, 사고/인스트럭트 모드, 그리고 소비자 하드웨어에서도 지연 시간을 합리적으로 유지하는 3B 활성 디코드 경로를 갖췄기 때문입니다. Mamba 하이브리드 설계 역시 흥미로운 승부수입니다. 만약 이 레이어들이 실제로도 1M 컨텍스트까지 확장된다는 NVIDIA의 주장이 맞다면, 로컬 플래너가 밀집 30B 모델의 발목을 잡는 KV 캐시 벽 없이 긴 브라우징 기록을 유지할 수 있게 됩니다.

주의사항은 최근의 다른 NVIDIA 오픈 릴리스와 같습니다. OpenMDW-1.1은 표준 허용 라이선스가 아니며, 모든 벤치마크는 벤더 보고 수치이고, 독립 검증 커뮤니티가 아직 따라잡지 못했습니다. 테크니컬 리포트와 제3자의 SWE-bench 재실행 결과를 지켜보세요. 독립 하네스가 3B 활성에서 SWE-bench Verified 75.7에 근접한 수치를 재현한다면 이 모델은 기본 로컬 에이전트 코딩 모델이 될 것입니다. 그전까지는 '강력한 벤더 주장, 마침내 로컬 실행 가능' 단계로, 32 GB 카드에 양자화 모델을 내려받아 시험해 볼 가치는 있지만 플래너를 교체할 단계는 아닙니다.

**링크:** [모델 카드](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) · [NVIDIA 리서치 블로그](https://research.nvidia.com/labs/nemotron/nemotron-cascade-3/) · [bartowski GGUF](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) · [Tokenstrom 분석](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/)
