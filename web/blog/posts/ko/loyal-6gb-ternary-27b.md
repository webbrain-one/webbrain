---
title: >
  Loyal 6GB: 로컬 플래너를 위한 6.16 GB 크기의 27B 삼진(ternary) 모델
slug: loyal-6gb-ternary-27b
sortOrder: -540
date: 2026-12-21
readTime: 6 min read
description: >
  Loyal AI는 2026년 12월 16일에 Loyal 6GB를 출시했습니다. Qwen3.8-27B를 기반으로 한 26.90B 삼진 모델로 단일 6.16 GB GGUF 파일에 들어갑니다. 262K 전체 컨텍스트, 사고(thinking), 도구 호출을 모두 유지하며 벤더 벤치마크에서 16비트 베이스 모델과 Ternary Bonsai 2.5를 모두 앞섭니다.
excerpt: >
  Loyal 6GB는 27B Qwen3.8 기반 모델을 삼진 가중치로 단일 6.16 GB 파일에 담아내면서도 262K 전체 컨텍스트 윈도우, 사고 기능, 도구 호출을 유지합니다. 벤더 발표 점수에서는 지시 이행과 도구 호출 부문에서 Ternary Bonsai 2.5를 앞섭니다. 다만 패치된 llama.cpp 빌드가 필요하며 아직 독립적인 벤치마크는 없습니다.
titleTag: >
  Loyal 6GB: 6.16 GB에 들어가는 27B 삼진 모델 - WebBrain 블로그
ogTitle: >
  Loyal 6GB: 로컬 플래너를 위한 6.16 GB 크기의 27B 삼진 모델
ogDescription: >
  Loyal AI의 첫 번째 체크포인트는 Qwen3.8-27B를 6.16 GB GGUF로 삼진 양자화하면서도 262K 전체 컨텍스트, 사고, 도구 호출을 그대로 유지합니다. 벤더 벤치마크는 Bonsai 2.5를 앞서지만 독립 검증은 아직 진행 전입니다.
twitterTitle: >
  Loyal 6GB: 6.16 GB 27B 삼진 모델
twitterDescription: >
  Loyal AI가 Qwen3.8-27B를 6.16 GB GGUF로 삼진화 — 262K 컨텍스트, 사고, 도구 호출 지원. 벤더 점수는 Bonsai 2.5를 선도하며 독립 벤치마크는 아직 없음.
keywords:
  - Loyal 6GB
  - ternary quantization
  - Qwen3.8-27B
  - local LLM
  - GGUF
  - tool calling
  - planner benchmark
tags:
  - Loyal AI
  - ternary quantization
  - local LLM
  - Qwen 3.8
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Loyal AI는 2026년 12월 16일 Hugging Face에 [Loyal 6GB](https://huggingface.co/LoyalAI/loyal-6gb)를 공개했고, 그 이후로 트렌딩 차트를 빠르게 오르고 있습니다. 닷새 만에 약 265,000회 다운로드와 650개의 좋아요를 기록했습니다. 핵심만 요약하면 Qwen3.8-27B를 기반으로 만든 26.90B 파라미터 모델로, 거의 모든 가중치를 `-1`, `0`, `+1`로 저장해 단일 6.16 GB GGUF 파일에 담았습니다. 동일한 모델의 16비트 버전(53.8 GB)보다 8.7배 작습니다. 262K 전체 컨텍스트 윈도우를 유지하고, 응답 전에 사고(thinking)하며, 도구 호출도 지원합니다. 또한 벤더가 보고한 벤치마크에서는 지시 이행과 도구 호출 모두에서 16비트 베이스 모델과 Prism ML의 Ternary Bonsai 2.5 27B를 앞섭니다. 16 GB GPU에서 로컬 플래너를 실행하는 사람들에게 이 모델은 우리가 계속 추적해 온 삼진 27B 틈새 시장의 최신 도전자입니다.

## Loyal 6GB란 무엇인가

Loyal 6GB는 [Loyal AI](https://loyal.ai/)의 첫 번째 체크포인트이며(모델 개요는 loyal.ai/6gb), 모델 카드에도 아직 진행 중인 작업임이 명시되어 있습니다. "이것은 Loyal 6GB의 첫 번째 체크포인트입니다. 우리는 여전히 학습을 진행 중입니다." 포지셔닝은 개인 비서용 로컬 AI — 지시를 따르고, 적절한 도구를 호출하며, 작업을 끝까지 완수하는 것 — 이며 프라이버시 측면의 이유도 분명히 밝히고 있습니다. 질문하는 내용은 당신의 머신 밖으로 나가지 않습니다.

에이전트 작업에 중요한 세 가지 기능이 모두 이 단일 체크포인트에 포함되어 있습니다.

- **262,144 토큰 전체 컨텍스트** — 삼진 압축으로 인해 컨텍스트 윈도우가 줄어들지 않습니다.
- **기본 활성화된 사고 기능** — 요청별로 `chat_template_kwargs: {"enable_thinking": false}`를 전달해 추론 출력을 끌 수 있습니다.
- **도구 호출** — llama-server를 통한 OpenAI 호환 함수 호출을 지원하며, 도구를 많이 쓰는 대화에서는 presence penalty 1.5가 권장됩니다.

## 아키텍처: 삼진 Qwen3.8-27B

[모델 카드](https://huggingface.co/LoyalAI/loyal-6gb)는 이 모델을 "하이브리드 선형 및 전체 어텐션(hybrid linear and full attention)"을 사용하는 [Qwen3.8-27B](https://huggingface.co/Qwen/Qwen3.8-27B)(Apache 2.0) 기반의 밀집(dense) 27B급 Transformer로 설명합니다. 삼진 방식은 디코더 가중치를 `{-1, 0, +1}`로 제한하며, 카드의 파일 표는 정확한 구성을 보여줍니다.

| 구성 요소 | 포맷 | 크기 |
| --- | --- | --- |
| 디코더 가중치 | ternary (TQ1_0) | 5.13 GB |
| 출력 헤드 | Q3_K | 0.55 GB |
| 토큰 임베딩 | Q2_K | 0.42 GB |
| **전체 파일** | `loyal-6gb.gguf` | **6.16 GB** (6,163,839,520바이트) |

전체 모델 — 가중치, 토크나이저, 채팅 템플릿 — 이 단일 GGUF 파일에 들어 있으며 SHA-256 해시는 `fd6c4ab8bad7bd626b70c14fe139818b2501c54ced96130672afc01aed8ec079`(`SHA256SUMS`에 공개)입니다. 가중치 자체가 6.16 GB만 차지하므로 16 GB 카드에서는 KV 캐시용으로 약 9 GB의 여유 공간이 남아 모델을 분할하지 않고도 긴 컨텍스트를 실행할 수 있습니다. 모델 카드에는 `--gpu-layers 0`으로 CPU 전용 실행도 가능하다고 적혀 있습니다.

## 런타임: 패치된 llama.cpp 필요

이 부분이 도입 시 가장 큰 주의사항입니다. 삼진 가중치가 **회전 기저(rotated basis)**로 저장되어 있어 일반 llama.cpp에서는 파일이 실행되지 않습니다. 고정된 커밋 `1f1e6cb26a478c772d8d1c1d456f62ecd1a3be6c`에서 llama.cpp를 빌드하고 모델 저장소의 `runtime/llama-cpp-explicit-post.patch`를 적용한 다음 아래와 같이 서빙해야 합니다.

```bash
./build/bin/llama-server \
  --model loyal-6gb.gguf \
  --ctx-size 262144 \
  --gpu-layers 99 \
  --flash-attn on \
  --jinja \
  --reasoning-format deepseek \
  --temp 1.0 --top-p 0.95 --top-k 20 --min-p 0 \
  --presence-penalty 1.5
```

이렇게 하면 `http://127.0.0.1:8080/v1`에서 OpenAI 호환 API가 열립니다. 샘플링 레시피는 모델 카드 그대로이며, presence penalty는 모델이 정확히 반복해야 할 이름이나 코드를 변형하는 것을 억제합니다. 반대로 그런 현상이 발생하면 0 쪽으로 낮출 수 있습니다.

## 벤치마크: 벤더 보고 기준 강력한 성능

아래 수치는 모두 Loyal AI가 모델 카드에서 직접 공개한 수치이며, 두 가지 비교 기준(풀 16비트 Qwen3.8-27B와 같은 베이스를 쓴 또 다른 삼진 27B 모델인 Prism ML의 Ternary Bonsai 2.5 27B)과 나란히 놓았습니다.

| 역량 | 벤치마크 | Qwen3.8-27B (16-bit) | Bonsai 2.5 27B | Loyal 6GB |
| --- | --- | ---: | ---: | ---: |
| 지시 이행 | IFEval | 91.3 | 90.8 | **91.8** |
| 지시 이행 (새 규칙) | IFBench | 71.0 | 71.0 | **75.9** |
| 사용자 문제 해결 | τ²-bench | 80.6 | 82.0 | **82.4** |
| 도구 호출 | BFCL v3 | 71.2 | 72.6 | **76.2** |
| 도구와 메모리 | BFCL v4 | 70.8 | 67.2 | **75.0** |
| 작업 완료 | τ³-bench | 72.8 | 73.9 | **84.2** |

자체 보고 점수에서 Loyal 6GB는 6개 행 모두 선두를 차지하며, τ³-bench 작업 완료에서는 Bonsai 2.5보다 10.3점 앞섭니다. BFCL v4 세부 점수는 non-live AST 84.4, live 78.2, irrelevance detection 77.9, memory 69.3, multi-turn 53.0입니다. 멀티턴 점수가 가장 약한 항목이므로 긴 에이전트 세션에 신뢰하고 투입하기 전에 반드시 테스트해 볼 만한 지점입니다.

## 독립 벤치마크: 아직 없음

모델이 나온 지 닷새밖에 되지 않아 **제3자 벤치마크는 아직 없습니다** — 위 점수는 모두 벤더가 보고한 것입니다. 패치된 런타임의 엔드투엔드 검증이 끝나면 동결된 브라우저 플래너 하네스에서 직접 실행해 보고, Bonsai 2.5 27B(16 GB GPU 비교에서 이미 측정함) 및 우리의 LingLoop 빌드와 동일 조건에서 비교한 결과로 이 글을 업데이트할 예정입니다.

## OpenRouter: 미등록

2026년 12월 21일 기준 OpenRouter 모델 API를 확인한 결과 Loyal 6GB는 **OpenRouter에 등록되어 있지 않습니다**. 이 모델은 로컬 우선 릴리스로, 다운로드 파일 자체가 제품이며 6.16 GB 파일이 다른 앱들과 나란히 사용자 머신 위에서 돌아가도록 설계되었습니다.

## WebBrain 맥락: 삼진 27B 틈새 시장에 세 번째 이름 등장

우리는 이 틈새 시장을 면밀히 추적해 왔습니다. Prism ML의 Ternary Bonsai 2/2.5 27B(약 6 GB, 동일한 Qwen3.8-27B 베이스)는 [LFM 2.5 / Gemma 4 / Qwen 3.5 비교](/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu)에서 16 GB GPU용 첫 번째 플래너 추천 모델이 되었고, [OpenBonsai](/blog/openbonsai-open-source-ternary-quantization)는 삼진 양자화 레시피를 오픈소스로 공개했습니다. Loyal 6GB는 같은 베이스 모델 위에 나온 세 번째 본격 주자로, WebBrain 관점에서 중요한 두 가지 차이점이 있습니다.

1. **Bonsai 2.5보다 나은 도구 호출 점수를 주장합니다** (BFCL v3/v4, τ-bench) — 독립 실행에서 그 격차의 절반만 재현되더라도 서류상 현재 1순위 플래너 후보를 앞섭니다.
2. **런타임이 걸림돌입니다.** Bonsai는 Prism ML의 런타임에서 실행되지만 Loyal은 고정된 llama.cpp 커밋과 패치가 필요합니다. WebBrain의 오프라인 모델 마켓플레이스가 이 모델을 바로 쓸 수 있는 후보로 제공하려면 해당 커스텀 빌드를 함께 배포해야 하며, 그전까지는 추천 모델이 아니라 '지켜보고 벤치마크할' 모델입니다.

긍정적인 점으로는 6.16 GB 가중치가 RTX 5060 Ti 16 GB와 RTX 4060 Ti 16 GB 모두에서 넉넉한 KV 캐시 여유를 남기며, 사고와 도구 호출이 사후 파인튜닝이 아니라 기본 내장되어 있고, Apache 2.0 라이선스 덕분에 라이선스 체인도 깔끔하다는 점입니다(베이스 Qwen3.8-27B 역시 Apache 2.0입니다).

이 연구소의 행보도 빠릅니다. Apache 2.0 라이선스의 Qwen4-35B-A3B 파인튜닝 모델인 [Pack-of-Pups](https://huggingface.co/LoyalAI/Pack-of-Pups)가 Loyal 6GB 바로 다음 날 공개되어 이미 트렌딩에 올랐습니다. 이 모델도 주목할 만하지만, 16 GB GPU 플래너 논의를 바꾸는 모델은 Loyal 6GB입니다.

## 주의사항

- **첫 번째 체크포인트이며 여전히 학습 중** — 모델 카드에 명시되어 있으므로 수치가 바뀔 수 있습니다.
- **벤더 벤치마크만 존재** — 아직 독립 검증이 없으므로 우리가 직접 측정하기 전까지는 벤더의 주장으로 받아들이세요.
- **패치된 llama.cpp 필수** — 아직 기본 런타임 지원이 없어 대부분의 로컬 스택에서 바로 쓰기 어렵습니다.
- **멀티턴 도구 호출(BFCL v4 기준 53.0)** 은 모델 카드 자체 수치 중 가장 약한 부분입니다.
