---
title: >
  Spark-X2.6, LFM3, MiniCPM-V 4.7 및 WebBrain VLD 모델: NVIDIA RTX 5060에서의 컴팩트 에이전트 라우팅
slug: spark-x26-lfm3-minicpm-v47-tool-routing
sortOrder: -440
date: 2026-10-29
readTime: 9 min read
description: >
  Spark-X2.6-4B, Liquid AI LFM3-1.7B, MiniCPM-V-4.7-1B, WebBrain-Compass-VLD-Tiny-v5, LFM3-VLD-2B를 NVIDIA RTX 5060 Ti GPU 2개로 로컬에서 비교하는 고정된 컴팩트 에이전트 벤치마크.
excerpt: >
  Spark-X2.6-4B, LFM3-1.7B, MiniCPM-V 4.7, WebBrain-Compass-VLD-Tiny-v5, LFM3-VLD-2B의 공식 Q4 GGUF 실행 결과. WebBrain의 고정된 브라우저 벤치마크에서 RTX 5060 Ti GPU 2개 병렬 실행과 20개 모델로 확장된 역대 리더보드를 담았습니다.
keywords:
  - Spark-X2.6
  - Liquid AI LFM3
  - MiniCPM-V 4.7
  - WebBrain Compass VLD
  - LFM3-VLD
  - lfm3-vld-2b
  - webbrain-compass-vld-tiny-v5
  - browser agent benchmark
  - tool calling
  - NVIDIA RTX 5060 Ti
  - llama.cpp
tags:
  - Spark-X2.6
  - Liquid AI LFM3
  - MiniCPM-V 4.7
  - WebBrain Compass VLD
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Spark-X2.6-4B, Liquid AI LFM3-1.7B, MiniCPM-V-4.7-1B, WebBrain-Compass-VLD-Tiny-v5, LFM3-VLD-2B**를 리비전이 고정된 공식 Q4_K_M GGUF 체크포인트를 사용해 NVIDIA GeForce RTX 5060 Ti GPU 2개에서 로컬로 평가했습니다. 벤치마크는 첫 턴 라우팅 프롬프트 100개와 시드가 지정된 멀티턴 시나리오 100개에 대해 WebBrain의 고정된 9월 7일 자 Compact 계약을 실행했습니다.

엄격한 완전 일치 액션 평가에서는 **Spark-X2.6-4B가 11/89 (12.4%)**로 평가 대상 모델 중 선두입니다. 느슨한 도구 가족 일치 평가에서는 **webbrain-compass-vld-tiny-v5와 lfm3-vld-2b가 32/89 (36.0%)**로 선두입니다.

## 비교: 새로 평가한 모델들

스위트에는 첫 턴 프롬프트 100개와 시드 지정 시나리오 100개가 포함됩니다. 11개의 Dev 시나리오는 Compact 모드 밖에 있어 **채점 대상 시나리오는 89개**입니다. 엄격(Strict) 일치는 모델의 다음 도구 호출이 참조 도구 이름 **및 인자**와 일치해야 함을 의미합니다. 느슨한(Loose) 일치는 인자가 다른 도구 이름 일치와, 불필요한 도구를 호출하지 않고 사용자 질문에 답하는 최종 텍스트에도 추가 점수를 부여합니다. 구조화 호출 커버리지는 모델이 유효한 JSON 도구 호출을 생성했는지를 측정합니다.

| 모델 | 파라미터 | 첫 턴 구조화 호출 (/100) | 엄격한 완전 일치 액션 (/89) | 느슨한 도구 가족 일치 (/89) | 느슨한 일치율 |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.6-4B (신규 Q4)** | 4B | 100 | 11 | 29 | 32.6% |
| **LFM3-1.7B (신규 Q4)** | 1.7B | 100 | 10 | 19 | 21.3% |
| **MiniCPM-V-4.7-1B (신규 Q4)** | 1B | 97 | 2 | 27 | 30.3% |
| **webbrain-compass-vld-tiny-v5 (신규 Q4)** | 1B | 97 | 7 | 32 | 36.0% |
| **lfm3-vld-2b (신규 Q4)** | 2B | 87 | 1 | 32 | 36.0% |

모든 모델은 동일한 고정 입력, 양자화(Q4_K_M), 결정적 샘플링 시드(3407), concurrency=1을 전용 RTX 5060 Ti 하드웨어에서 사용했습니다. MiniCPM-V-4.7-1B와 Liquid AI LFM3-1.7B는 사용 가능한 두 RTX 5060 Ti GPU에서 병렬로 실행했고, 이후 Spark-X2.6-4B, WebBrain-Compass-VLD-Tiny-v5, LFM3-VLD-2B를 CUDA2에서 실행했습니다. 추론 전에 SHA-256 다이제스트를 검증했습니다.

## 응답이 보여주는 것

### 도구 호출 및 검사 성향

**Spark-X2.6-4B**와 **LFM3-1.7B**는 첫 턴 라우팅에서 구조화 도구 호출 유효성 **100/100**을 달성해 OpenAI function calling 스키마에 대한 높은 준수를 보였습니다. **WebBrain-Compass-VLD-Tiny-v5**와 **MiniCPM-V-4.7-1B**는 모두 **97/100**을 달성해, 불필요한 도구를 호출하지 않고 3개의 대화형 질의에 직접 답변했습니다. 반면 **LFM3-VLD-2B**는 **87/100**으로, 13개의 대화형 질의를 최종 텍스트 직접 출력으로 처리했습니다.

이전 컴팩트 모델 테스트에서도 관찰된 것처럼, 소형 모델은 웹 내비게이션 작업에서 트리 검사로 강한 편향을 보입니다:

| 모델 | 첫 턴 완전 일치 (/100) | 첫 턴 트리 호출 (/100) | 시나리오 안티패턴 (/89) | 전송 / 서버 오류 | 출력 길이 제한 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.6-4B | 3 | 75 | 2 | 0 | 0 |
| LFM3-1.7B | 5 | 68 | 1 | 0 | 0 |
| MiniCPM-V-4.7-1B | 1 | 53 | 4 | 1 | 0 |
| webbrain-compass-vld-tiny-v5 | 8 | 50 | 8 | 1 | 0 |
| lfm3-vld-2b | 1 | 66 | 2 | 0 | 6 |

- **Spark-X2.6-4B**는 첫 턴 프롬프트 100개 중 75개에서 `get_accessibility_tree`를 호출했습니다(Spark-X2.5-4B의 78/100에서 감소). 엄격한 액션 11/89, 느슨한 액션 29/89를 일치시켜 이전 모델의 엄격한 점수를 유지하면서도 확실한 안티패턴 저항성(안티패턴 판정 2건)을 보였습니다.
- **LFM3-1.7B**는 LFM 2.5 세대 대비 뚜렷한 개선을 보였습니다. 엄격한 점수가 **10/89**(LFM2.5-2.6B는 4/89)로 급등했고, 첫 턴 내비게이션 호출은 27/100에 도달했으며 전체 시나리오 스위트에서 안티패턴은 1건뿐이었습니다. RTX 5060 Ti에서 단계당 평균 지연 190ms로 라인업에서 가장 빠른 모델이었습니다.
- **MiniCPM-V-4.7-1B**는 초기 도구 선택의 다양성이 더 높았고(fetch_url, click, read_page, inspect_viewport 호출) 느슨한 도구 가족 일치에서 **27/89 (30.3%)**에 도달했지만, 인자 차이로 엄격한 일치는 2건에 그쳤고 안티패턴 4건과 컨텍스트 길이 오류 1건을 동반했습니다.
- **WebBrain-Compass-VLD-Tiny-v5**는 **최고의 느슨한 일치 점수 32/89 (36.0%)**를 달성해 Spark-X2.6-4B(29/89)와 기본 MiniCPM-V-4.7-1B(27/89)를 앞질렀습니다. 첫 턴 완전 일치에서도 **8/100**으로 전 모델 중 선두였으며, 트리 조회 의존도는 가장 낮았습니다(50/100). 브라우저 GUI 그라운딩과 의사결정 라우팅을 위해 특별히 파인튜닝된 이 모델은 시나리오에서 7건의 엄격한 일치를 생성해(기본 MiniCPM-V의 2건의 3배 이상) 수동적인 트리 조회보다 직접 내비게이션, 폼 입력(`type_ax`), 클릭을 선호했습니다.
- **LFM3-VLD-2B**는 **WebBrain-Compass-VLD-Tiny-v5와 동률 최고인 느슨한 일치 점수 32/89 (36.0%)**를 달성했습니다. Liquid AI의 하이브리드 합성곱/어텐션 백본에 Pegasus VLD 방식으로 파인튜닝된 이 모델은 거의 완벽한 안티패턴 회피(전체 시나리오 스위트에서 2/89)와 0건의 오류를 보여, 과제별 의사결정 그라운딩이 Liquid AI의 컴팩트 라우팅 역량을 크게 끌어올림을 입증했습니다(19/89에서 32/89로).

## 세대별 발전: Spark, LFM, MiniCPM, 그리고 WebBrain VLD

새 릴리스를 WebBrain의 고정된 벤치마크에서 직계 이전 모델과 비교하면 주목할 만한 아키텍처 개선이 드러납니다:

1. **Spark-X2.6 대 Spark-X2.5**: Spark-X2.6-4B는 최고 수준의 엄격한 실행(11/89)과 100%의 깨끗한 구조화 호출 충실도를 유지하면서 트리 검사 편향은 줄고, 최신 Ada/Blackwell 텐서 코어에서 프롬프트 평가 처리량이 개선되었습니다.
2. **Liquid AI LFM3 대 LFM2.5**: LFM3-1.7B는 LFM2.5-2.6B의 엄격한 점수를 두 배 이상으로 끌어올렸고(10/89 대 4/89), 파라미터는 35% 적으며 llama.cpp에서 총 처리량 약 500 tokens/sec로 동작합니다.
3. **WebBrain-Compass-VLD-Tiny-v5 대 기본 MiniCPM-V 4.7**: 두 모델은 동일한 컴팩트 1B 아키텍처와 672MB Q4_K_M 가중치를 공유하지만, WebBrain의 과제 정렬 VLD 파인튜닝이 도구 정밀도를 극적으로 개선해 엄격한 일치가 2/89에서 7/89로 늘고 느슨한 일치가 32/89에 도달했습니다.
4. **LFM3-VLD-2B 대 기본 LFM3-1.7B**: WebBrain의 VLD 의사결정 학습을 Liquid AI의 2B 하이브리드 아키텍처에 적용하면 느슨한 도구 일치가 +14.7%p 상승하고(36.0% 대 21.3%), 예외적으로 깨끗한 실행 프로파일(안티패턴 2건, 오류 0건)을 유지합니다. 두 WebBrain VLD 파인튜닝은 이제 도구 가족 라우팅에서 평가된 모든 컴팩트 모델 중 공동 1위입니다.

## 이전 컴팩트 모델까지 포함한 완전 비교

아래 표는 WebBrain의 Compact 고정 계약에서 평가한 모든 모델을 엄격한 점수, 이어서 느슨한 점수 순으로 정리한 것입니다:

| 모델 | 파라미터 | 첫 턴 구조화 호출 (/100) | 엄격한 완전 일치 액션 (/89) | 느슨한 도구 가족 일치 (/89) | 느슨한 일치율 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B 보고값 | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| Spark-X2.5-4B | 4B | 96 | 11 | 30 | 33.7% |
| **Spark-X2.6-4B (신규 Q4)** | 4B | 100 | 11 | 29 | 32.6% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **LFM3-1.7B (신규 Q4)** | 1.7B | 100 | 10 | 19 | 21.3% |
| Spark-X2.5-1.7B | 1.7B | 99 | 9 | 37 | 41.6% |
| MiniCPM5-2B | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| **webbrain-compass-vld-tiny-v5 (신규 Q4)** | 1B | 97 | 7 | 32 | 36.0% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 | 4 | 34 | 38.2% |
| **MiniCPM-V-4.7-1B (신규 Q4)** | 1B | 97 | 2 | 27 | 30.3% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |
| **lfm3-vld-2b (신규 Q4)** | 2B | 87 | 1 | 32 | 36.0% |

## 하드웨어 구성 및 방법론

실행은 로컬에서 Ubuntu 24.04, **NVIDIA GeForce RTX 5060 Ti** GPU 2개(각 16GB VRAM)로 진행했습니다. MiniCPM-V-4.7-1B는 CUDA2(포트 18080), LFM3-1.7B는 CUDA1(포트 18081)에서 동시에 실행했고, 이후 Spark-X2.6-4B, WebBrain-Compass-VLD-Tiny-v5, LFM3-VLD-2B를 CUDA2에서 실행했습니다.

서빙 백엔드는 CUDA 가속과 Flash Attention을 활성화한 `llama.cpp` 빌드 b11960이며, 샘플링 시드 3407, Act 온도 0.15, Ask 온도 0.3, top-p 1, top-k 0, min-p 0, 반복 페널티 1을 사용했습니다. 에이전트 핵심 라우팅을 벤치마크하기 위해 네이티브 Jinja 채팅 템플릿을 사용하고 reasoning/thinking은 비활성화했습니다.

| 모델 | 공식 GGUF 저장소 | 고정 리비전 | GGUF SHA-256 |
| --- | --- | --- | --- |
| Spark-X2.6-4B | [XHToken/Spark-X2.6-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF) | `0e8aa39a34063946ce07bbaaff392093b11b6829` | `91cb2811aebb47ac916aa619d27d4cdd7f4143106b7917accb8ead4cd7f5cbd9` |
| LFM3-1.7B | [LiquidAI/LFM3-1.7B-GGUF](https://huggingface.co/LiquidAI/LFM3-1.7B-GGUF) | `bad5729bba61d076fff20d2548e62526665af215` | `3793e1e6e2266919d6e015287221b41100175a98eddaba92e111aed3b05c93c4` |
| MiniCPM-V-4.7-1B | [openbmb/MiniCPM-V-4.7-1B-gguf](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) | `345adbfa02c4a4671e61b7c75502dc9bf24fa93d` | `f18f594747e5317ab490cff9c06339c9cfb89acbe2f02ebc48a4e167bc23576d` |
| webbrain-compass-vld-tiny-v5 | [webbrain-one/webbrain-compass-vld-tiny-v5-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-gguf) | `5e51ae116a813baa3b39763864e6a26e0ff36fb5` | `0c86a9d444fd65b241b5daacb2f8e877637d5d8f6f3645ebcb6eba250027a8f6` |
| lfm3-vld-2b | [webbrain-one/lfm3-vld-2b-gguf](https://huggingface.co/webbrain-one/lfm3-vld-2b-gguf) | `5b541a3b2a448a72a9ac9f9aea4b04787a7590c0` | `84e7ba7b57b38523e1f90c675f614dadf7ae87af19323f2e05f6914cf1296ddc` |

[전체 비교 데이터](/blog/spark-x26-lfm3-minicpm-v47-tool-routing/comparison.json)를 다운로드하세요. 케이스별 원시 트레이스, 로그, 증적 감사는 `test/llm/analysis/2026-10-29-spark-lfm-minicpm-compact/`에 보관됩니다.
