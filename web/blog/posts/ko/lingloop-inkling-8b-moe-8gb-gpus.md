---
title: >
  LingLoop: Inkling에서 영감을 받은 8B MoE, 도구 호출에서 27B 터너리 모델을 이기다
slug: lingloop-inkling-8b-moe-8gb-gpus
sortOrder: 100
date: 2026-12-03
readTime: 7 min read
description: >
  우리는 Thinking Machines가 Inkling 2 Mini를 루프화하는 방식으로 Ling-3.0-tiny의 코어 레이어를 루프화하고, 베이스를 동결한 채 12.63M 파라미터 어댑터를 훈련해 WebBrain-LingLoop-8B-A1.3B를 얻었습니다. 동일 조건 양자화 실행에서 5.62 GB Q4_K_M 빌드가 우리 표본 BFCL 평균에서 59.38%를 기록해 5.99 GB 터너리 Bonsai 2.5 27B의 57.50%를 앞섰습니다.
excerpt: >
  LingLoop은 동결된 8B 하이브리드 MoE 베이스의 16개 코어 레이어를 훈련된 작은 크로스패스 어댑터를 통해 두 번 실행합니다. 결과는 우리 표본 BFCL 도구 호출 평균 61.25% — 베이스보다 10.63점 높음 — 그리고 동일 조건 양자화 실행에서는 5.62 GB Q4_K_M 빌드가 5.99 GB 터너리 Bonsai 2.5 27B를 이깁니다(59.38% vs 57.50%).
titleTag: >
  LingLoop: Inkling에서 영감을 받은 8B MoE, 도구 호출에서 27B 터너리 모델을 이기다 - WebBrain 블로그
ogTitle: >
  LingLoop: 8 GB GPU용, Inkling에서 영감을 받은 8B MoE
ogDescription: >
  동결된 8B MoE 베이스에 더한 루프화 깊이: 표본 BFCL에서 베이스 대비 +10.63점, 그리고 5.99 GB 터너리 Bonsai 2.5 27B를 앞서는 동일 조건 Q4_K_M 실행.
twitterTitle: >
  LingLoop: 루프화한 8B MoE, 활성 1.3B, 8 GB에 적합
twitterDescription: >
  동결 베이스 + 12.63M 파라미터 루프 어댑터. 표본 BFCL 61.25%; 동일 조건 Q4_K_M 실행에서 터너리 Bonsai 2.5 27B를 이김.
keywords:
  - LingLoop
  - WebBrain
  - Inkling
  - looped transformer
  - mixture of experts
  - MoE
  - tool calling
  - BFCL
  - llama.cpp
  - 8 GB GPU
  - local LLM
  - Bonsai
tags:
  - LingLoop
  - Inkling
  - Bonsai
html: true
lede: >
  우리는 [`inclusionAI/Ling-3.0-tiny`](https://huggingface.co/inclusionAI/Ling-3.0-tiny)를 가져와 [Inkling 2 Mini](/blog/thinking-machines-inkling-openrouter-planner-benchmark)가 중간 레이어를 루프화하는 방식대로 그 16개 코어 레이어가 두 번 실행되게 하고, 베이스 가중치를 동결한 채 **12.63M 파라미터 어댑터**를 훈련했습니다. 결과가 [WebBrain-LingLoop-8B-A1.3B](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B)입니다. 총 약 8B 파라미터, 토큰당 활성 1.3B, 양자화 시 약 5.3 GB, 그리고 **동일 조건 양자화 실행에서 우리 표본 BFCL 도구 호출 평균 59.38%** — 5.99 GB 터너리 Bonsai 2.5 27B의 57.50%를 앞섭니다. 전체 세부 사항은 [r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/)에 게시했습니다.
---

## LingLoop이란

LingLoop은 우리가 만든 첫 루프화 깊이 모델입니다. 아이디어는 Thinking Machines의 Inkling 2 Mini에서 왔습니다. 12개 중간 레이어를 순방향 패스마다 세 번 실행하는 루프형 트랜스포머로, 우리는 이전에 OpenRouter 플래너 하네스에서 벤치마킹한 바 있습니다. Inkling 2 Mini는 큽니다 — 총 26.4B, 활성 5.4B, 혼합 정밀도로 약 20 GB — 그래서 WebBrain이 목표로 하는 8 GB GPU 클래스에 맞지 않습니다.

LingLoop은 같은 구조적 아이디어를 이미 공개된 작은 베이스에 적용합니다. Ling-3.0-tiny는 128개 전문가(토큰당 8개 활성)를 둔 24레이어 하이브리드 mixture-of-experts 모델입니다. 베이스 가중치는 동결된 채로, 우리는 루프화 레이어의 두 번째 패스가 첫 번째에서 상태를 읽을 수 있게 하는 작은 크로스패스 어댑터만 훈련합니다. 약 12.63M의 학습 가능 파라미터가 그 역할을 했습니다.

그 설계 선택이 요점 전체입니다. 루프화 깊이는 보통 아키텍처 변경으로 제시됩니다 — 모델을 재훈련하거나 다시 구현하는 것이죠. 여기서는 애드온입니다: 베이스 체크포인트는 그대로고, 어댑터는 작고, 두 번째 패스는 물리 레이어 대신 격리된 가상 레이어를 지나므로, 첫 번째 패스는 원본 모델의 첫 번째 패스와 비트 단위로 동일합니다.

## 루프의 작동 방식

Ling-3.0-tiny의 24개 레이어는 `[3 KDA + 1 MLA]` 여섯 블록으로 구성됩니다 — 각 블록은 KDA 어텐션 레이어 3개와 MLA 레이어 1개. LingLoop의 배치는 다음과 같습니다:

- **전주, 레이어 0..3:** 한 번 실행
- **코어, 레이어 4..19:** 두 번 실행
- **여운, 레이어 20..23:** 한 번 실행

패스 0은 물리 슬롯 `4..19`를 씁니다. 패스 1은 같은 16개 논리 레이어를 다시 실행하되, **격리된 가상 슬롯 `24..39`** 를통합니다 — 재귀 상태를 위한 별도 가중치 세트라서 두 번째 패스가 첫 번째를 덮어쓸 수 없습니다.

두 패스 사이에서 상태는 훈련된 어댑터를 통해 교환됩니다:

```
h' = h - tanh(W_f · r(h, m)) * h + tanh(W_g · r(h, m)) * m
```

추가된 12.63M 파라미터는 그 교환에서의 깊이 어텐션 리더와 rank-64 영초기화 게이트입니다. 영초기화는 훈련 시작 시 어댑터가 항등 패스에 가깝다는 뜻으로, 루프가 두 번째 순회에서 유용한 것을 배우는 동안 동결된 베이스의 행동을 그대로 유지합니다.

모델은 여전히 토큰당 약 1.3B가 활성인 8B 파라미터 기계입니다. 코어 레이어의 2배 패스는 용량이 아니라 연산 비용을 들입니다 — 바로 5.3 GB 양자화 빌드가 8 GB GPU에서 감당할 수 있는 트레이드오프입니다.

우리는 더 큰 베이스에서 같은 아이디어를 먼저 실행했습니다: [WebBrain-RingLoop-16B-A1.4B](https://huggingface.co/webbrain-one/WebBrain-RingLoop-16B-A1.4B-GGUF)는 Ring-mini-2.0의 레이어 5..14를 10.5M 추가 파라미터로 루프화합니다. LingLoop은 그 작은 형제이고, 하이브리드 KDA/MLA 베이스에 적용한 것입니다:

| | RingLoop-16B-A1.4B | LingLoop-8B-A1.3B |
| --- | --- | --- |
| 베이스 | Ring-mini-2.0 | Ling-3.0-tiny |
| 총계 / 활성 | 16.4B / 1.4B | ~8B / 1.3B |
| 물리 레이어 | 20 | 24 |
| 루프화 레이어 | `5..14` | `4..19` |
| 패스 수 | 2 | 2 |
| 가상 슬롯 | `20..29` | `24..39` |
| 추가 파라미터 | 10.5M | 12.63M |
| GGUF 아키텍처 | `bailingmoe2_loop` | `bailingmoe3_loop` |

## 도구 호출: 베이스 대비 +10.63점

벤치마크는 우리 표본 BFCL 도구 호출 평가입니다: 80개 싱글턴 Python AST 케이스와 20개 멀티턴 시뮬레이터 케이스. 아래 여섯 모델 모두 같은 케이스를 실행했습니다. LingLoop은 safetensors 체크포인트에서, Inkling-2-Mini는 IQ4_NL GGUF로, 다른 베이스라인들은 Q4_K_M GGUF로 평가했고, 평균은 두 스위트에 동등한 가중치를 줍니다.

| 모델 | BFCL 두 스위트 평균 |
| --- | --: |
| Qwen3.8-27B | 67.50% |
| **WebBrain-LingLoop-8B-A1.3B** | **61.25%** |
| Qwen3.6-35B-A3B | 53.13% |
| Ling-3.0-tiny | 50.63% |
| Inkling-2-Mini | 40.63% |
| SenseNova-Loop-9B | 11.88% |

루프화 모델은 활성 35B인 Qwen3.6 MoE와 Inkling 2 Mini를 큰 격차로 이기고, 토큰당 활성 파라미터가 약 3분의 1이면서 dense 27B Qwen3.8과 6.25점 차이로 붙습니다.

분할 내역이 진짜 흥미로운 부분입니다. Ling-3.0-tiny 베이스 대비:

- 싱글턴: **73/80 → 74/80** — 베이스는 이미 원샷 도구 호출에서 천장에 가까웠고, 루프는 거기서 거의 아무것도 벌어들이지 못합니다.
- 멀티턴: **2/20 → 6/20** — 루프는 멀티턴 완수를 세 배로 만들었습니다.

그 패턴이 에이전트 환경에서 루프화 깊이의 논거입니다. 원샷 도구 호출은 작은 MoE 모델에겐 이미 해결된 문제지만, 멀티턴 도구 사용은 8B 클래스 모델이 무너지는 지점이고, 코어 레이어의 두 번째 패스는 다단계 도구 대화의 실마리를 유지할 두 번째 기회를 모델에 주는 값싼 방법입니다.

## 동일 조건 8 GB 실행: LingLoop Q4_K_M vs Bonsai 2.5 27B

이 무게 크기의 도구 호출에서, LingLoop을 현재 최고의 터너리 양자화 옵션과 짝지었습니다: [Ternary Bonsai 2.5 27B PTQ1_0](https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF) — 오픈소스화되었을 때 우리가 다룬 적 있습니다. 두 GGUF 빌드 모두 같은 케이스를 프롬프트, 토큰 상한, 채점이 일치한 상태로 실행했습니다. 파일 크기는 10진수 GB입니다.

| 동일 조건 벤치마크 | LingLoop Q4_K_M (5.62 GB) | Bonsai PTQ1_0 (5.99 GB) |
| --- | --: | --: |
| BFCL 싱글턴 | **75/80 (93.75%)** | 72/80 (90.00%) |
| BFCL 멀티턴 | 5/20 (25.00%) | 5/20 (25.00%) |
| IFEval strict | **77/120 (64.17%)** | 73/120 (60.83%) |

LingLoop은 싱글턴과 IFEval 격차를 가져가고 멀티턴은 나눠가집니다. 우리 표본 평균에서: **59.38% vs 57.50%** — 활성 1.3B 파라미터의 8B 모델이 0.37 GB 더 큰 27B 터너리 모델을, 브라우저 에이전트의 생사가 걸린 도구 호출 워크로드에서 앞서는 것입니다.

정직한 주의점 두 가지. 멀티턴은 두 모델 모두 여전히 25%로, 절댓값으로는 낮습니다. 루프는 LingLoop에서 베이스 대비 두 배로 늘렸지만, 모델 클래스 전체가 아직 지속적인 도구 대화에 좋지 않습니다. 그리고 두 수치는 완전한 BFCL 스위트가 아니라 우리 표본 하위 집합에서 나왔습니다.

## LingLoop이 아닌 것

미리 밝혀둘 만한 경계 몇 가지 — 모델 카드에서도 밝히기 때문입니다:

- **텍스트 전용.** LingLoop은 텍스트 모델입니다. 페이지를 볼 수도 있는 로컬 모델을 원한다면, 그것은 다른 포스트입니다.
- **특정 llama.cpp 빌드가 필요합니다.** GGUF 아키텍처는 `bailingmoe3_loop`인데, 아직 표준 llama.cpp에는 없습니다. `bailingmoe_loop` 계열 지원이 있는 빌드를 쓰세요 — 우리 검증은 `bailingmoe2_loop`, `bailingmoe3_loop`, `inkling2_loop`에서 `test-llama-archs -a loop`가 green이었습니다.
- **양자화 빌드는 실험적입니다.** BF16 및 양자화 체크포인트는 싱글패스 모델을 밀접하게 재현합니다 — 58토큰 parity 프롬프트에서 PPL은 4.326 (Python), 4.424 (GGUF BF16), 4.300 (Q6_K), 4.290 (Q4_K_M) — 그러나 프로덕션 경로를 그 위에 쌓기 전에 독립 평가를 권합니다.

다만 8 GB 적합성이 헤드라인입니다: Q4_K_M 빌드는 완전 offload로 단일 8 GB GPU에서 실행됩니다.

## 시작하기

다운로드(크기는 10진수 GB, [모델 페이지](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B)에서):

| 파일 | 유형 | 크기 |
| --- | --- | --: |
| `WebBrain-LingLoop-8B-A1.3B.gguf` | BF16 | ~15.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q6_K.gguf` | Q6_K | ~6.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf` | Q4_K_M | ~5.3 GB |

`bailingmoe3_loop` 지원 llama.cpp 빌드로 빠른 시작:

```bash
./llama-completion --no-conversation \
  -m WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf \
  -p "Question: What is 17 times 23? Answer:" \
  -n 32 --temp 0 -ngl 99 --device CUDA0
```

그 completion 경로가 우리 검증 답변(17 × 23의 `391`)을 만들어냈습니다. `--no-conversation` 대신 `--single-turn`을 쓰면 베이스 Ling 챗 템플릿이 적용됩니다; 챗 경로에서는 모델이 최종 답변 앞에 짧은 chain-of-thought를 낼 수 있습니다.

## 커뮤니티 토론과 우리가 주시하는 것

[r/LocalLLaMA 스레드](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/)가 세부 사항과 질문이 있는 곳입니다. 우리가 가장 주의 깊게 보는 두 가지:

1. **루프화 아키텍처의 업스트리밍.** `bailingmoe3_loop`은 우리 llama.cpp 빌드에서 동작하지만, 루프화 MoE 아키텍처가 표준이나 널리 쓰이는 빌드에 들어오기 전까지 모델은 실행하기 쉽지 않습니다. 이를 지원하는 생태계 빌드가 하나 늘어날 때마다 릴리스는 더 많은 사람에게 현실이 됩니다.
2. **멀티턴이 진짜 프론티어입니다.** 동일 조건 8 GB 실행에서 멀티턴 25%는 이 크기에서 우리가 가진 최고 수치지만, 절댓값으로는 여전히 나쁩니다. 루프는 베이스 대비 세 배로 늘렸고, 이는 방향이 옳다는 뜻입니다. 남은 격차의 크기는 작은 모델 에이전트 훈련에 아직 할 일이 많다는 뜻입니다.

그리고 8 GB 이야기가 계속 들어맞는다면, 당연한 후속은 12–16 GB 클래스용 16B RingLoop입니다 — 같은 루프, 더 큰 베이스, 이미 Hugging Face에 올라가 있습니다.

## 결론

LingLoop은 큰 아이디어에 대한 작은 베팅입니다: 루프화 깊이는 완전한 아키텍처 재작성이 아니라 작은 공개 MoE 베이스에 대한 값싸고 추가적인 업그레이드라는 것. 동결된 8B 모델 + 12.63M 학습 가능 파라미터는 베이스 대비 표본 BFCL을 10.63점 끌어올렸고, 동일 조건 양자화 실행에서 활성 35B MoE와 27B 터너리 모델을 이겼으며, 단일 8 GB GPU에 맞습니다.

텍스트 전용이고, 특정 llama.cpp 빌드가 필요하고, 멀티턴 점수는 절댓값으로 낮습니다. 하지만 5.3 GB에서, 현재 우리가 작은 GPU WebBrain 설치를 향할 수 있는 가장 강한 도구 호출 모델입니다 — 그리고 그것은 우리의 모델이니 계속 개선할 수 있습니다.
