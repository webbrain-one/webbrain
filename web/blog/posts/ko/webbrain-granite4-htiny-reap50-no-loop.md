---
title: >
  Granite 4.0 H-Tiny에 루프는 필요 없었다: 1B 활성 파라미터로 실제 브라우저 에이전트에서 Qwen3.5-4B 능가하기
slug: webbrain-granite4-htiny-reap50-no-loop
sortOrder: -580
date: 2026-12-24
readTime: 9 min read
description: >
  IBM Granite 4.0 H-Tiny(7B-A1B, Mamba-2 36개 층 + Attention 4개 층)가 긴 DOM 브라우저 자동화를 위해 가중치 공유 깊이 루핑(depth looping)이 필요한지 테스트했습니다. 결과는 불필요였습니다. 루프 없는 LoRA SFT와 도메인 보정 REAP-50 전문가 가지치기만으로 969 ms TTFA에서 Long-DOM 94.4%(64K에서 83.3%), BFCL v4 72.0%, 실제 WebBrain 도구 정확도 47.46%를 달성했습니다.
excerpt: >
  우리는 IBM Granite 4.0 H-Tiny(전체 7B, 활성 1B)의 기본 Long-DOM 그라운딩 점수 50%를 극복하기 위해 깊이 순환(depth-recurrent) 버전인 GraniteLoop를 구축하고자 했습니다. 통제된 절제 실험(ablation) 결과, 4개 어텐션 하이브리드 아키텍처는 병목이 전혀 아니었습니다. 표준 단일 패스 LoRA SFT만으로 2K–32K DOM에서 94.4%, 64K에서 83.3%, 177개 실제 WebBrain 턴에서 47.46%(Qwen3.5-4B 및 LingLoop-2보다 2×–4× 빠름)를 기록했습니다. 64-전문가(4.23 GB)와 도메인 가지치기가 적용된 32-전문가 REAP-50(2.39 GB) 모델 모두를 HuggingFace에 BF16, LoRA, GGUF 형태로 공개합니다.
titleTag: >
  WebBrain-Granite-4.0-H-Tiny & REAP-50: 루프 불필요 - WebBrain 블로그
ogTitle: >
  실제 브라우저 에이전트를 위해 Granite 4.0 H-Tiny를 루프할 필요가 없었습니다
ogDescription: >
  루프 없는 LoRA SFT와 도메인 보정 REAP-50 가지치기가 1B 활성 Mamba-2 하이브리드 MoE를 8 GB GPU 내에서 실행되는 64K 브라우저 에이전트로 탈바꿈시킨 방법.
twitterTitle: >
  루프 불필요: WebBrain-Granite-4.0-H-Tiny & REAP-50
twitterDescription: >
  969 ms TTFA에서 Long-DOM 94.4%, 64K에서 83.3%, BFCL v4 72.0%, 실제 WebBrain 도구 정확도 47.46% — 순정 llama.cpp에서 구동. BF16, LoRA, GGUF 공개.
keywords:
  - IBM Granite 4.0 H-Tiny
  - GraniteMoeHybrid
  - Mamba-2
  - MoE
  - REAP-50
  - expert pruning
  - browser agent
  - WebBrain
  - GGUF
  - llama.cpp
  - local LLM
tags:
  - Benchmark
  - MoE
  - Release
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

우리는 **GraniteLoop**—즉 LingLoop 스타일의 가중치 공유 깊이 순환 버전 [IBM Granite 4.0 H-Tiny](https://huggingface.co/ibm-granite/granite-4.0-h-tiny)(전체 7B, 활성 파라미터 1B; Mamba-2 36개 층, Attention 4개 층, 라우팅된 MoE 전문가 64개)—를 구축할 것으로 예상하며 이 프로젝트를 시작했습니다. Phase 0 베이스라인에서 튜닝되지 않은 Granite는 Query-First Long-DOM 13자리 `ref_id` 그라운딩에서 **50.0%**(DOM-First **20.8%**), 64K에서는 **22.2%**에 그쳤습니다. 이는 너무 적은 어텐션 층으로 인한 순환 상태 압축의 전형적인 증상처럼 보였습니다.

깊이 순환으로 인한 약 ~50%의 속도 저하 비용을 치르고 커스텀 `llama.cpp` 포크를 유지보수하기 전에, 우리는 엄격한 무루프(loop-free) 대조군을 실행했습니다: **가지치기 보정을 바로잡고 단일 패스 Granite에 제대로 된 WebBrain SFT를 적용하면 어떻게 될까?** 결과는 우리의 원래 가설을 완전히 뒤집었습니다. 4-어텐션 Mamba-2 하이브리드는 결코 한계가 아니었습니다. 부족했던 것은 사후 학습(post-training)이었습니다.

## 공개된 모델 (Apache-2.0)

전체 64-전문가 모델(**4.23 GB Q4_K_M**)과 WebBrain으로 보정된 32-전문가 REAP-50 가지치기 모델(**2.39 GB Q4_K_M**, 32K 컨텍스트에서 8 GB GPU 내에 여유롭게 탑재 가능) 모두 순정 `llama.cpp`용 **BF16 병합 체크포인트**, **LoRA 어댑터(`r=32`)**, **GGUF 양자화(`Q4_K_M`, `Q5_K_M`, `Q6_K`, `Q8_0`)** 형태로 공개 배포됩니다:

| 변형 | BF16 병합본 | LoRA 어댑터 (r=32) | GGUF 양자화 |
| --- | --- | --- | --- |
| **64-Expert Full (7B-A1B)** | [webbrain-granite4-htiny-7b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b) | [webbrain-granite4-htiny-7b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-lora) | [webbrain-granite4-htiny-7b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-gguf) |
| **32-Expert REAP-50 (3.9B-A1B)** | [webbrain-granite4-htiny-reap50-4b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b) | [webbrain-granite4-htiny-reap50-4b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-lora) | [webbrain-granite4-htiny-reap50-4b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-gguf) |

## 벤치마크 결과 (데이터 유출 없음)

모든 모델은 동일한 RTX 5090 CUDA 환경(`llama.cpp` b13361; LingLoop-2는 `llama.cpp-ringloop`)에서 평가되었으며, 학습/보정 데이터셋과 `bfcl_v4_single_400`, `long_dom_eval`(2K–32K 구간 72개 케이스), `long_dom_64k_eval`(18개 케이스), `sft-test.jsonl`(홀드아웃된 177개 실제 WebBrain 에피소드) 간에 중복이 전혀 없습니다:

| 모델 | Q4_K_M 크기 | BFCL v4 (400) | Long-DOM QF (2K–32K) | Long-DOM DF (2K–32K) | 64K QF (18) | Real WB ToolAcc (177) | Real WB Ref (34) | Real WB TTFA |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain-Granite-4.0-H-Tiny (64e, v4)** | 4.23 GB | **72.00%** | **94.4%** | 66.7% | **83.3%** | **47.46%** | 20.6% | **969 ms** |
| **WebBrain-Granite-4.0-H-Tiny-REAP50 (32e, v4)** | 2.39 GB | **66.50%** | **95.8%** | 79.2% | **77.8%** | **40.11%** | 14.7% | **1,016 ms** |
| IBM Granite 4.0 H-Tiny Base (64e) | 4.23 GB | 72.75% | 50.0% | 20.8% | 22.2% | 31.07% | 8.8% | 1,058 ms |
| AMD Math-REAP-50 (32e, no SFT) | 2.39 GB | 58.50% | 29.2% | 12.5% | — | — | — | — |
| WebBrain-REAP-50 `sum` (32e, zero-shot) | 2.39 GB | 66.50% | 50.0% | — | — | — | — | — |
| Qwen3.5-4B (no-thinking, ref) | 2.62 GB | 75.50% | 98.6% | 77.8% | 61.1%* | 39.55% | 44.1% | 1,985 ms |
| WebBrain-LingLoop-2 (8B-A1.3B, ref) | 4.85 GB | 70.00% | 65.3% | 66.7% | — | 28.81% | 26.5% | 3,936 ms |

\*완전히 동일한 172K 자 분량의 64K DOM 프롬프트에서 13자리 `ref_id` 문자열이 묶이는 방식의 차이로 인해 Granite의 토크나이저는 **63,476 토큰**을 생성하는 반면 Qwen3.5-4B는 **87,104 토큰(+37.3%)**을 생성합니다. 88K 컨텍스트 제한에서는 Qwen3.5-4B 프롬프트 중 11/18개만 들어갔으나(11/11 정답, TTFA 6.93 s), Granite는 18/18개 케이스 전체를 **3.86–4.06 s** TTFA로 처리했습니다.

## 실제로 효과가 있었던 것 (그리고 실패한 것)

### 1. GraniteLoop가 취소된 이유

통제된 `v1` 실행(4K 토큰으로 제한된 단 1,181개 예제, RTX 5090에서 15.8분 학습)에서 **루프 없는** Granite는 Query-First Long-DOM에서 **50.0% → 95.8%**(`8K=100%`, `16K=100%`, `32K=88.9%`), DOM-First에서 **20.8% → 84.7%**로 도약하며 ID 환각 없이 Qwen3.5-4B(77.8%)와 LingLoop-2(66.7%)를 모두 앞질렀습니다. 이로써 Go/No-Go 게이트는 즉시 결론이 났습니다. 깊이 순환은 추론 속도만 2× 늦추고 커스텀 엔진 유지보수 부담만 늘릴 뿐이었습니다.

### 2. 보정 데이터와 중요도(Saliency) 공식이 REAP-50의 성패를 좌우하는 이유

AMD가 공개한 `granite-4.0-h-tiny-reap-50-llmcompressor` 체크포인트는 128개의 수학 샘플을 사용해 64개 전문가를 32개로 가지치기합니다. 브라우저 작업에서는 이로 인해 BFCL이 **-14.25 pp**(`72.75% → 58.50%`), Query-First Long-DOM이 **-20.8 pp**(`50.0% → 29.2%`) 하락합니다.

우리는 160개의 WebBrain, 비겹침 Long-DOM, 일반 함수 호출 트레이스(195.8K 토큰)에 대한 단일 순전파로 REAP-50을 재보정하고, 학습 전에 세 가지 중요도 공식을 비교했습니다:

- **`mean` (공식 REAP 평균):** BFCL 60.50%, Long-DOM QF 34.7%.
- **`asst` (어시스턴트/도구 호출 가중):** BFCL **69.50%**(AMD 대비 +11.0 pp)를 달성했으나, 긴 프롬프트 읽기 전문가가 가지치기되면서 32K Long-DOM이 5.6%로 붕괴했습니다.
- **`sum` (빈도 가중 활성화 노름):** BFCL **66.50%**(AMD 대비 +8.0 pp) 및 **Long-DOM QF 50.0%**—50% 가지치기에서도 **그라운딩 손실 제로**(`16K=50.0%`, `32K=44.4%`)를 달성했습니다. AMD 마스크와의 층별 평균 Jaccard 중첩도는 **0.472**(층당 약 ~11.5개의 서로 다른 전문가)에 불과합니다.

더 나아가 Q4_K/Q6_K GGUF 블록이 전문가 경계를 절대 넘지 않음을 확인했으므로, 어떤 64-전문가 Granite GGUF든 CPU에서 **~20초** 만에 정확한 2.39 GB 32-전문가 모델로 슬라이싱할 수 있습니다.

### 3. 두 가지 미묘한 학습 버그 수정 (`v1 → v2 → v3 → v4`)

- **`v1`의 BFCL 하락 (-6.25 pp):** 행 단위 감사 결과 순감소의 80%가 **0-call 무관 판별**과 **2–4개 병렬 도구 호출** 부족에서 비롯된 것으로 나타났습니다. 균형 잡힌 비-BFCL 단일, 병렬, 기권(abstention) 예제를 추가하자 BFCL이 즉시 회복되었습니다(`v2: 71.75%`, `v3: 75.00%`).
- **`v1–v3`의 실제 WebBrain `ref_id` 잘림:** 홀드아웃된 177개 실제 에피소드에서 `v3`는 도구 정확도 면에서 Qwen3.5-4B를 앞섰지만(`41.24%` vs `39.55%`), 정확한 `ref_id` 그라운딩에서는 뒤처졌습니다(`11.8%`). 감사 결과 두 가지 원인이 밝혀졌습니다: 기존 컨텍스트 트리머가 정답 `ref_id`가 포함된 `<tool_response>` 턴을 가끔 삭제했던 점과, 6-도구 축약 메뉴가 프로덕션의 46–50개 도구 메뉴 대비 분포 이동을 일으켰던 점입니다. `v4`(`2,834`개 예제, `max_seq=10,240`)에서는 모든 프롬프트에 정답 `ref_id` 관찰 결과가 반드시 유지되도록 엄격히 보장하고 실제 에피소드의 35%에서 46–50개 전체 도구 메뉴를 노출하여 **64e `v4`를 도구 정확도 47.46%(베이스 대비 +16.4 pp), ref 완전 일치 20.6%, 64K에서 83.3%**로 끌어올렸습니다.

## Triton으로 393× 더 빨라진 Mamba-2 학습

기본 상태의 HuggingFace `transformers 4.57`에 있는 단순한 `GraniteMoeHybridMambaLayer.torch_forward`는 6D fp32 텐서를 구체화하여 RTX 5090에서 단 1,024-토큰 순전파 한 번에 **67.5초와 28.4 GB VRAM**을 소모했습니다. 초기 상태가 없는 Mamba-2 SSD는 스칼라 게이트 선형 어텐션(`chunk_simple_gla(q=C, k=B, v=x*dt, g=A*dt, scale=1.0)`)과 수학적으로 동일하므로, `torch_forward`를 `fla-core`의 융합 Triton 커널로 패치하자 `L=1024` 순전파 시간이 **172 ms**로 단축되었습니다(단순 구현과 비교해 순전파 및 역전파 기울기가 bf16 상대 L2 오차 0.4–0.7% 이내로 일치). 여기에 MoE 전문가를 위한 `torch._grouped_mm`과 `logits_to_keep`을 통한 어시스턴트 전용 `lm_head` 투영을 결합해 `max_seq=10,240` 전체 LoRA 학습을 여유롭게 **18 GB VRAM** 미만으로 유지했습니다.

## 구형 8 GB GPU에서 실행하기 (Polaris Vulkan 참고 사항)

2016년형 **AMD Radeon Pro WX 5100 (8 GB, Windows Vulkan)**에서 34K 컨텍스트로 테스트한 결과:

- **Qwen3.5-4B (2.62 GB)**와 **LingLoop-v1 (5.13 GB)**은 모두 16K 프리필에서 시간 초과(`>600 s`)되었습니다.
- **Granite REAP-50 (2.39 GB)**은 **5.35 GB VRAM** 내에서 100% GPU로 실행되며 **32K**까지 일관되게 **146.7–175.3 tok/s 프리필**과 **10.0–10.3 tok/s 디코드**를 유지했습니다.

실제 하드웨어 관련 주의사항 하나: 구형 **AMD Polaris (GCN 4.0)**에서는 Vulkan `ssm_scan` 셰이더의 경쟁 상태(race condition)로 인해 Granite 하이브리드 모델에서 간헐적인 `'GGGG...'` 반복 현상이 발생합니다(수정하지 않은 IBM 기본 체크포인트에서도 재현됨). `<2 MB`에 불과한 SSM 스칼라/합성곱 텐서만 CPU로 오프로드하면 이 현상이 100% 사라지며(4/4 정확 일치, 손상 0) **90–100 tok/s 프리필**을 유지할 수 있습니다:

```bash
llama-server -m webbrain-granite4-htiny-reap50-4b-a1b-Q4_K_M.gguf \
  -ngl 99 -c 32768 --jinja -fa on \
  -ot ssm_a=CPU -ot ssm_conv1d=CPU -ot ssm_dt=CPU -ot ssm_d=CPU
```

NVIDIA CUDA, Apple Metal 및 최신 AMD RDNA Vulkan 드라이버에서는 `-ot` 플래그 없이 표준 전체 GPU 오프로드로 실행하세요:

```bash
llama-server -m webbrain-granite4-htiny-7b-a1b-Q4_K_M.gguf \
  --host 127.0.0.1 --port 8080 -ngl 99 -c 65536 --jinja -fa on
```

## 남은 격차 및 다음 단계

49개 도구가 포함된 실제 멀티턴 JSON 이스케이프 `pageContent` 턴에서는 정확한 `ref_id` 복사에서 여전히 Qwen3.5-4B가 앞서고 있습니다(`44.1%` vs `20.6%`). 이는 단일 `sft-train.jsonl` 에피소드 세트에서 10K 토큰 미만의 검증 가능한 `ref_id` 행이 약 ~434개뿐인 상황에서, 밀집 어텐션(dense attention)이 노이즈가 많은 JSON 이스케이프를 건너뛰며 원시 숫자를 복사하는 데 강점을 보이기 때문입니다. 검증된 멀티턴 `ref_id` 트레이스(및 `dpo-train.jsonl` 기반 DPO 선호도 정렬)를 확장하는 것이 다음 핵심 과제이며, 물론 여전히 완전히 루프 없이 진행됩니다.
