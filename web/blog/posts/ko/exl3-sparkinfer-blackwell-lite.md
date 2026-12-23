---
title: >
  EXL3는 지금 로컬 AI에 가장 적합한 양자화 포맷 — 특히 Blackwell lite에서
slug: exl3-sparkinfer-blackwell-lite
sortOrder: 10
date: 2026-08-11
readTime: 6 min read
description: >
  EXL3(turboderp의 QTIP 계열 트렐리스 포맷)는 Blackwell lite 하드웨어에서 로컬 AI를 위한 최고의 저비트 양자화다. 이제 vLLM 포크인 SparkInfer를 통해 약 3배 더 빠르게 실행된다 — 홀수 GPU 수나 DGX Spark에서도 마찬가지다.
excerpt: >
  EXL3는 GGUF나 EXL2보다 비트당 품질을 더 잘 유지하고, 변환 비용도 저렴하며, 트렐리스 GEMM은 Blackwell sm_120/sm_121 하드웨어와 완벽하게 궁합을 이룬다. SparkInfer(vLLM 포크)가 이를 네이티브로 통합해 ExLlamaV3 대비 약 3배의 처리량을 얻고 있다 — 카드 수가 홀수여도 합리적인 텐서/익스퍼트 병렬화가 가능하다.
cardTitle: >
  EXL3는 지금 로컬 AI에 가장 적합한 양자화 스키마
titleTag: >
  EXL3는 지금 로컬 AI에 가장 적합한 양자화 포맷 — 특히 Blackwell lite에서 - WebBrain 블로그
ogTitle: >
  EXL3는 지금 로컬 AI에 가장 적합한 양자화 스키마
ogDescription: >
  QTIP 계열 트렐리스 양자화를 SparkInfer vLLM 포크에서 네이티브 지원: ExLlamaV3의 약 3배 처리량, 소수점 bpw, 홀수 카드 TP, DGX Spark 지원. turboderp의 EXL3 모델 카드까지.
twitterTitle: >
  EXL3는 지금 로컬 AI에 가장 적합한 양자화 스키마
twitterDescription: >
  SparkInfer + EXL3 = Blackwell lite(DGX Spark / 5090 / PRO 4000 / 5000 / 6000)에서 ExLlamaV3의 약 3배 속도. 카드 수가 홀수여도 동작. 낮은 bpw에서는 트렐리스가 최강.
keywords:
  - EXL3
  - quantization
  - SparkInfer
  - vLLM
  - ExLlamaV3
  - Blackwell
  - DGX Spark
  - RTX 5090
  - trellis
  - QTIP
  - local LLM
  - MoE
  - tensor parallel
tags:
  - EXL3
  - SparkInfer
  - ExLlamaV3
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  지난 몇 달 동안 가능한 모든 방식으로 로컬 모델을 돌려봤다 — GGUF, EXL2, NVFP4, IQ 양자화 등 — 그리고 결론은 분명해지고 있다: turboderp의 EXL3가 지금 로컬 AI에 가장 적합한 양자화 스키마이며, 그 격차는 Blackwell lite 하드웨어(DGX Spark, RTX 5090, RTX PRO 4000/5000/6000)에서 가장 크다. 최근 바뀐 것은 더 이상 하나의 엔진에 갇혀 있지 않다는 점이다. vLLM 포크인 SparkInfer가 이를 네이티브로 통합했고, 이제 EXL3 체크포인트를 ExLlamaV3에서 얻던 처리량의 약 3배로 렌더링한다.
---

## 왜 EXL3는 저비트레이트에서 다른 모든 것을 압도하는가

EXL3는 Cornell RelaxML의 **QTIP**를 간결하게 다듬은 변형이다. GGUF i-quant와 EXL2가 블록 단위 반올림 트릭을 쓰는 반면, EXL3는 절차적 코드북과 fused Viterbi 커널을 사용해 고차원 가중치 벡터를 *최적의 테일바이트 트렐리스 구조*로 인코딩한다. 실용적으로는 이것이 두 가지를 뜻한다:

1. **비트당 더 높은 품질.** 3–4 bpw에서 EXL3는 이전 포맷이 무너지기 시작하는 지점에서도 모델의 일관성을 유지한다. turboderp 저장소에는 **1.6 bpw**에서도 일관성을 잃지 않는 Llama-3.1-70B-EXL3가 있다 — 헤드를 3 bpw, 캐시를 4096 토큰으로 잡으면 70B 전체가 VRAM 16 GB 안에 들어온다.
2. **소수점 비트레이트.** `convert.py -b 4.25` — 카드를 정확히 채우는 비트레이트를 지정할 수 있다. "4비트는 2 GB 모자라고 5비트는 안 들어간다"는 문제가 사라진다.

변환 경제성도 큰 부분이다. README는 **AQLM**과 비교한다: AQLM으로 70B를 양자화하면 A100에서 약 720 GPU-시간(당시 약 $850)이 든다. EXL3는 헤시안을 fused Viterbi 커널로 계산하면서 전체 변환을 **단일 단계**로 끝낸다 — 작은 모델은 몇 분, 70B 이상도 RTX 4090 한 장에서 몇 시간. 그래서 이 포맷에는 홍보용 저장소 두어 개가 아니라 실제로 사전 양자화된 모델 라이브러리가 존재한다.

EXL2(Llama 세계에 맞추려고 텐서 이름을 바꾼)와 달리, EXL3는 원래 HF 파일 구조를 그대로 유지하며, 바로 이것이 실제 서빙 엔진에 그대로 얹을 수 있게 만든 비결이다.

## SparkInfer: EXL3가 ExLlama의 단일 사용자 샌드박스에서 탈출하다

ExLlamaV3 자체도 올해 엄청난 속도 향상을 이뤘다 — v1.0.0 커널로 처리량이 약 두 배가 됐다(Qwen3.6-27B: 29 → 50 tok/s, Qwen3.5-0.8B: 268 → 444 tok/s). DFlash 드래프트 지원을 더하면 에이전틱/코딩 트레이스에서 RTX PRO 6000 한 장으로 140+ tok/s에 도달한다.

그러나 ExLlama는 단일 프로세스 라이브러리다 — 동시성이 나쁘고 서빙에 어색하다. 그래서 SparkInfer 통합이 중요하다. **SparkInfer는 Blackwell 네이티브 vLLM 포크**다(Local Inference Lab / Bittensor 진영). 자체 CUDA 커널 세트("B12X")를 갖고 있으며, 정확히 소비자/엣지 Blackwell 패밀리 — `sm_120`(RTX 50 시리즈)과 `sm_121`(DGX Spark) — 을 겨냥하고, 데이터센터는 명시적으로 *아니다*. 그리고 EXL3 Trellis 백엔드([vLLM PR #139](https://github.com/local-inference-lab/vllm/pull/139) + [SparkInfer PR #49](https://github.com/local-inference-lab/b12x/pull/49))는 rank-sliced GLM/DeepSeek MoE 페이로드를 포함해 네이티브 EXL3 체크포인트를 **재패킹이나 재양자화 없이** 로드한다. `--quantization exl3`로 실행하기만 하면 된다.

우리 랙의 결과(4x RTX PRO 6000, TP4, CUDA 13.2, MTP 추측 디코딩):

<div class="callout">
<ul>
        <li><strong>3.0–3.5 bpw의 GLM-5.2 EXL3</strong> — 초기 통합에서는 단일 스트림 약 48.9 tok/s, 현행 SparkInfer 릴리스에서는 <strong>MTP3로 단일 스트림 121 tok/s</strong>, C4에서 297 tok/s, C8에서 합계 436 tok/s</li>
        <li>8K 프리필: 약 3,200–3,700 tok/s</li>
        <li>네 장의 카드에서 fp8/NVFP4 KV로 251K 토큰 컨텍스트, KV는 같은 모델의 GGUF 빌드보다 훨씬 작게 유지됨</li>
</ul>
</div>

이는 ExLlamaV3에서 같은 EXL3 체크포인트로 얻던 처리량의 약 **3배**다. 승부는 Blackwell 네이티브 커널 자체에서 나온다 — SparkInfer는 RTX 5090에서 llama.cpp 대비 디코딩 +86%를 주장한다(Qwen3.6-35B-A3B, 컨텍스트 128에서 512 tok/s) — 여기에 과거 단일 스트림 전용이던 포맷 위에 vLLM급 배칭이 얹힌다.

## Blackwell lite는 EXL3의 안성맞춤 무대

"Blackwell lite"는 sm_120/sm_121 패밀리 — 랙이 아니라 책상 위에 놓이는 GPU들이다:

- **RTX 5090** (32 GB) — 컨텍스트 128 디코딩의 왕. SparkInfer가 여기서 512 tok/s를 측정했다
- **RTX PRO 4000 / 5000 / 6000 Blackwell** — 40/96 GB 워크스테이션. PRO 6000은 DGX 소음 없이 가정에서 DGX급 모델을 돌리기 딱 좋은 지점이다
- **DGX Spark (GB10)** — 128 GB 통합 메모리, sm_121. DeepSeek급 MoE 모델을 실제로 한 대에 들어가게 만드는 것이 EXL3다. DeepSeek V4 Flash EXL3 빌드는 *Spark 한 대*에서 262K 토큰 완전 상주 284B MoE를 굴린다(약 38–49 tok/s, 프리필 약 1,055 tok/s)

화려한 데이터센터 GPU는 여기서 거의 의미가 없다 — 비트당 품질이 '들어가는가 vs. 안 들어가는가'로 드러나는 기계는 바로 이런 것들이기 때문이다.

## 홀수 카드 수가 드디어 동작한다

표준 vLLM 텐서 병렬은 모델의 헤드 수가 GPU 수로 정확히 나눠져야 하며, `--tensor-parallel-size 3`은 많은 모델에서 지원되지 않는다. ExLlamaV3의 유연한 텐서·익스퍼트 병렬 분할은 첫날부터 홀수 구성을 다뤘다(레이어별·익스퍼트별 배치를 레이어별 병렬 한도와 함께 사용). SparkInfer는 그 유연성을 vLLM 스케줄러와 함께 물려받았다.

우리 3-GPU 박스(5090 + PRO 4000 두 장 — 정말로)는 매끄럽게 돌아간다. **세 대의 DGX Spark에서 TP=3으로 GLM-5.2 (753B)을 서빙**해 215K 컨텍스트로 디코딩 15–16 tok/s를 낸 공개 로그도 있다 — 감당 가능한 짝수 구성이라면 애초에 손이 닿지 않는 모델 크기다. 카드 용량이 섞여도 동작한다. EXL3의 rank-sliced 체크포인트는 균일한 VRAM을 요구하지 않고, 병렬화하는 대상은 메모리 풀이 아니라 익스퍼트와 채널이기 때문이다.

## turboderp의 모델 카드는 볼 가치가 있다

turboderp의 [Hugging Face 계정](https://huggingface.co/turboderp)은 이제 **148개 모델**을 호스팅하며, 관리되는 [EXL3 모델 컬렉션](https://hf.co/collections/turboderp/exl3-models)도 있다. 거기 카드는 예외적으로 잘 쓰여 있다: 각각 bpw 변형, KV 캐시 옵션, 실제로 테스트한 런타임을 문서화한다. 현재 눈여겨볼 모델:

| 모델 | 흥미로운 이유 |
|---|---|
| [Qwen3.6-27B-exl3](https://huggingface.co/turboderp/Qwen3.6-27B-exl3) | 커뮤니티의 주력(약 574 다운로드). 4.15 bpw에서 DFlash 추측 디코딩으로 날개를 달고 — 코딩 트레이스에서 177+ tok/s, PRO 6000 한 장. |
| [DeepSeek-V4-Flash-0731-exl3](https://huggingface.co/turboderp/DeepSeek-V4-Flash-0731-exl3) | 약 3 bpw의 284B / 216 익스퍼트. DGX Spark에 들어가며, 카드에 Spark 프로파일까지 포함된다. |
| [Laguna-XS-2.1-exl3](https://huggingface.co/turboderp/Laguna-XS-2.1-exl3) | 제대로 만든 소형 사고 모델 — WebBrain이 저렴한 에이전틱 작업을 위해 로컬 경로에서 돌리는 모델. |
| [Laguna-S-2.1-exl3](https://huggingface.co/turboderp/Laguna-S-2.1-exl3) | 위의 형제 모델로, VRAM당 수용 능력이 더 크다. |
| [gpt-oss-120b-exl3](https://huggingface.co/turboderp/gpt-oss-120b-exl3) | OpenAI의 오픈 MoE, 약 3 bpw; 120B가 두 자릿수 GB 대역에 들어온다. |
| [Mistral-Small-4-119B-2603-exl3](https://huggingface.co/turboderp/Mistral-Small-4-119B-2603-exl3) | 같은 체급, 다른 트레이드오프; 3×24GB 랙에 적합. |
| [Muse-Glimmer-30B-exl3](https://huggingface.co/turboderp/Muse-Glimmer-30B-exl3) / assistant 변형 | 완전히 신규(몇 시간 전) — 네이티브 EXL3로 나온 30B 크리에이티브 모델. |
| [IQuest-Coder-V1-40B-Instruct-exl3](https://huggingface.co/turboderp/IQuest-Coder-V1-40B-Instruct-exl3) | 코더 특화; 약 2.5–3 bpw에서 GB당 코딩 품질이 뛰어나다. |

## 실제로 돌리는 법

- **단일 사용자, GPU 한 장:** ExLlamaV3 + [TabbyAPI](https://github.com/theroyallab/tabbyAPI/)를 그대로 — 설치하고 모델 디렉터리를 가리키면 끝.
- **서빙 / 다중 사용자 / 다중 GPU:** SparkInfer vLLM 포크를 쓴다. 소스 빌드를 예상하고(Blackwell용 CUDA 13.x), `--quantization exl3`를 지정한 뒤 `--tensor-parallel-size`를 카드 수에 맞춘다(홀수 OK). 워크스테이션에서는 `--kv-cache-dtype fp8`, GB10에서는 NVFP4를 추가한다.
- **DGX Spark:** 고정된 레시피를 따른다(예: [DeepSeek V4 Flash + SparkInfer 레시피](https://github.com/0xSero/deepseek-v4-flash-0731-spark-sparkinfer)) — sm_121 어텐션 경로와 EXL3 로드가 미리 배선돼 있고, KV 캐시 설정은 x86보다 더 중요하다.

## 결론

CPU/Apple/AMD 이식성이 필요하다면 GGUF가 여전히 안전한 기본값이고, NVFP4에도 데이터센터 Blackwell에서의 자리가 있다. 하지만 기계를 내가 소유하고, 카드가 NVIDIA이고, **비트당 달러당 품질**을 따진다면, 지금의 포맷은 EXL3이고 스택은 Blackwell lite + SparkInfer다. 같은 파일에서 ExLlamaV3 대비 약 3배, 실질적인 서빙 동시성, 홀수 카드 수 환영, 이미 변환된 모델들의 공식 라이브러리까지. 오늘 내가 아는 한 최고의 로컬 AI 구성이다.
