---
title: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: 로컬 비전, 도구 호출, 타입 지정 결정을 위한 하나의 27B 모델
slug: qwen38-27b-perplexing-pegasus-heretic
sortOrder: -480
date: 2026-11-16
readTime: 4 min read
description: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic(Apache-2.0)을 공개했습니다: 멀티모달 비전, 도구 호출, pplx-decider 타입 지정 결정, MTP, 그리고 단일 GPU 로컬 추론을 위한 Heretic ARA 애블리터레이션을 하나로 합친 통합 27B 모델입니다.
excerpt: >
  로컬 하드웨어에서 비전, 결정, 무검열 모델을 따로 운용하는 대신, Qwen3.8-27B-Perplexing-Pegasus-Heretic은 세 가지를 모두 16GB 또는 24GB GPU에 올라가는 단일 27B 체크포인트로 압축했습니다.
cardTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic
titleTag: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: 통합 로컬 에이전트 모델 - WebBrain 블로그
ogTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: 통합 로컬 비전 + 결정 에이전트 모델
ogDescription: >
  GGUF, AutoRound INT4, NVFP4/FP8, BF16 형식의 Apache-2.0 릴리스. 멀티모달 비전, 도구 호출, pplx-decider 리드아웃, MTP, 그리고 100% 타입 지정 결정 일치율을 유지한 0/8 거부 프로브.
twitterTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: 로컬 브라우저 에이전트를 위한 하나의 27B 모델
twitterDescription: >
  멀티모달 비전, 사고, 도구 호출, pplx-decider 타입 지정 결정, MTP, Heretic ARA 애블리터레이션을 단일 27B 체크포인트에. 16GB–24GB GPU, Intel Arc XPU, Blackwell 지원.
keywords:
  - Qwen3.8-27B-Perplexing-Pegasus-Heretic
  - Qwen3.8-27B
  - pplx-decider
  - Heretic ARA
  - Multi-Token Prediction
  - local LLM
  - browser agent
  - WebBrain
  - GGUF
  - AutoRound INT4
  - NVFP4
  - vLLM
  - llama.cpp
  - Intel Arc Pro B70
  - NVIDIA Blackwell
tags:
  - Qwen 3.8-27B-Perplexing-Pegasus-Heretic
  - Qwen 3.8 27B
  - Heretic ARA
  - Multi-Token Prediction
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

자율 브라우저 에이전트를 로컬에서 실행하는 일이 훨씬 단순해졌습니다.

WebBrain을 로컬 LLM으로 구축하고 테스트할 때, 에이전트 성능의 피크는 보통 두세 개의 별도 모델을 병렬로 조합해서 나옵니다:

- UI와 브라우저 상태를 보고 추론하기 위한 **비전 지원 LLM**.
- 구조화된 라우팅과 스코어링을 위한 **빠른 Jev 스타일 / 타입 지정 결정 모델**.
- 실제 에이전트 워크플로가 오탐으로 인한 거부에 멈추지 않도록 하는 **무검열(애블리터레이트된) 정렬**.

로컬 하드웨어에서 20B 이상 모델을 여러 개 동시에 다루는 것은 VRAM과 지연 시간에 가혹합니다.

그래서 우리는 단일 소비자 GPU에서 멀티모델 스택을 대체하는 통합 모델 스위트를 만들고 공개했습니다: **`Qwen3.8-27B-Perplexing-Pegasus-Heretic`**.

## 단일 27B 체크포인트에 담은 것

- **멀티모달 비전 + 채팅 + 사고(`<think>`) + 도구 호출:** **Qwen3.8-27B** 위에 구축되어 하나의 모델에서 스크린샷 이해, 추론 추적, 네이티브 도구 호출을 지원합니다.
- **Perplexity `pplx-decider` 타입 지정 결정 리드아웃:** 온전한 `lm_head`와 함께 `decision/` 헤드를 보존하여 구조화된 라우팅과 스코어링을 수행합니다.
- **Heretic ARA 애블리터레이션:** 벤치마크 거부 프로브에서 **0/8**을 달성하면서도 원본 Pegasus 모델 대비 **100%(30/30) 타입 지정 결정 일치율**을 유지합니다.
- **멀티 토큰 예측(MTP):** 모든 15개의 `mtp.*` 텐서를 보존하며, IQ/3-bit GGUF에서 `blk.64`는 `Q8_0`으로 유지됩니다.
- **단일 GPU 로컬 실행:** **16GB VRAM**(`IQ3_XXS` / `Q3_K_M` + `mmproj`) 또는 **24GB VRAM**(`Q4_K_M` + `mmproj`)에서 실행됩니다.

## 하드웨어 준비가 완료된 네 개의 Hugging Face 리포지토리(Apache-2.0)

완전한 오픈소스 릴리스를 **Apache-2.0** 라이선스로 WebBrain 명의의 네 개 Hugging Face 리포지토리에 공개했습니다:

| 포맷 / 대상 | 런타임 및 하드웨어 | 리포지토리 |
| --- | --- | --- |
| **imatrix GGUF + mmproj F16** | `llama.cpp` / LM Studio (16GB–24GB GPU) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF) |
| **AutoRound INT4** | `vLLM` (Intel Arc Pro B70 32GB XPU 및 NVIDIA CUDA) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4) |
| **NVFP4 + FP8** | `vLLM` (MTP가 포함된 NVIDIA Blackwell `sm_100`/`sm_120`) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4) |
| **기본 BF16 가중치** | 완전 정밀도 참조 및 하위 양자화 | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic) |

## 감사의 말

기반 모델을 제공해 주신 **Alibaba Qwen 팀**, **Perplexity**, Hugging Face의 **AveLabs (AvecdrA)**에 깊이 감사드립니다.

WebBrain 워크플로든 로컬 비전 + 결정 에이전트 스택이든 구축 중이라면 한번 직접 사용해 보시고, 어떤 하드웨어에서 실행하는지 알려주세요.

태그: #OpenSourceAI #LocalLLM #AIAgents #WebBrain #vLLM #llamacpp #Qwen #ComputerUse #IntelArc #Blackwell
