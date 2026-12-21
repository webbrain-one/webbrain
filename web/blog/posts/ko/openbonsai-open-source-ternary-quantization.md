---
title: >
  OpenBonsai 소개: 소형 온디바이스 모델을 위한 오픈소스 3값 양자화
slug: openbonsai-open-source-ternary-quantization
sortOrder: -450
date: 2026-10-29
readTime: 4 min read
description: >
  OpenBonsai는 3값 양자화를 위한 Apache-2.0 오픈소스 프레임워크로, Qwen3.5-9B 같은 9B 모델을 RTX 5090 한 장에서 18 GB에서 ~2 GB로 압축합니다.
excerpt: >
  Prism ML은 3값 가중치로 9B 모델을 2 GB에 담을 수 있음을 보였지만, 압축 파이프라인은 비공개로 남았습니다. OpenBonsai는 자신의 모델과 파인튜닝을 3값화하기 위한 Apache-2.0 레시피입니다.
titleTag: >
  OpenBonsai 소개: 오픈소스 3값 양자화 - WebBrain 블로그
ogTitle: >
  OpenBonsai 소개: 온디바이스 모델을 위한 오픈소스 3값 양자화
ogDescription: >
  OpenBonsai가 오픈 3값 양자화를 로컬 AI로 가져옵니다: RTX 5090 한 장에서 5시간 만에 Qwen3.5-9B를 ~18 GB에서 ~2 GB로 압축하세요.
twitterTitle: >
  OpenBonsai 소개: 오픈소스 3값 양자화
twitterDescription: >
  오픈 3값 양자화로 9B 모델을 ~2 GB로 압축하세요. OpenBonsai를 사용하면 Prism ML 호환으로 자신의 모델과 파인튜닝을 3값화할 수 있습니다.
keywords:
  - OpenBonsai
  - ternary quantization
  - tiny models
  - on-device AI
  - WebBrain
  - Qwen3.5-9B
  - Prism ML
  - Ternary Bonsai
  - llama.cpp
  - local AI
tags:
  - OpenBonsai
  - Qwen 3.5 9B
  - Prism ML
  - Ternary Bonsai
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain의 장기 목표는 브라우저 에이전트의 핵심에서 실행되는 온디바이스 WebGPU 모델입니다.** 비전-언어와 의사결정 모델을 결합한 최근 실험들 — [WebBrain Compass VLD Tiny](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-onnx)와 [LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b) 포함 — 은 컴팩트한 아키텍처가 그 목표에 가까워지고 있음을 보여줍니다. 하지만 작은 모델을 처음부터 학습하는 것이 유일한 길은 아닙니다. 유능한 파운데이션 모델을 3값 양자화로 축소하는 길이 완전히 다른 경로를 엽니다.
---

## 3값 레시피의 빠진 절반

Prism ML은 Ternary Bonsai 릴리스로 3값 양자화가 무엇을 할 수 있는지 보여줬습니다. 가중치를 3값 `{-1, 0, +1}`으로 제한해 9B 모델을 대략 2 GB 메모리에 담는 것이었습니다.

가중치는 공개적으로 릴리스됐지만, 압축 파이프라인은 비공개로 남았습니다. 기존 3값 체크포인트를 파인튜닝할 수는 있었지만, 직접 BF16 모델이나 특화된 파인튜닝을 학습했다면 그것을 같은 형식으로 압축할 수 있는 공개 도구는 없었습니다. 완전 정밀도에서 3값 가중치로 가는 길은 독점 블랙박스로 남았습니다.

우리가 메우기로 한 것이 바로 그 공백이었습니다.

## 추론 트레이스에 대한 캘리브레이션

Intel Labs China의 최근 논문(Wang 등, *"Attend to Your Own Thoughts"*)이 핵심 통찰을 제공했습니다.

전통적인 학습 후 양자화는 일반적인 텍스트 코퍼스에서 가중치의 중요도를 평가합니다. 하지만 모델을 3값 정밀도까지 압축하면, 일반적인 캘리브레이션은 단계적 추론을 지배하는 미묘한 활성화 경로를 씻어냅니다. Wang 등은 다른 접근을 제안했습니다. 모델 자신의 추론 트레이스를 사용해 압축을 캘리브레이션하는 것입니다.

양자화기를 실제 문제 해결 중에 생성되는 내부 활성화에 조건화하면, 파이프라인은 의사결정과 계획을 이끄는 가중치를 보호합니다.

우리는 이 접근을 실험실에서 구현하고 반복했으며, 실험 루프를 가속하기 위해 자율 에이전트 워크플로를 사용했습니다.

## OpenBonsai가 제공하는 것

그 결과가 **OpenBonsai**입니다. 임의의 BF16 모델과 파인튜닝을 Prism ML 런타임과 호환되는 3값 가중치로 압축하는 Apache-2.0 프레임워크입니다.

소비자용 하드웨어에서의 초기 결과:

- **Qwen3.5-9B:** ~18 GB(BF16)를 3값 형식으로 ~2 GB까지 압축.
- **런타임:** Prism ML의 `llama.cpp` 포크와의 직접 드롭인 호환.
- **하드웨어 풋프린트:** 엔드투엔드 압축은 NVIDIA GeForce RTX 5090 한 장에서 ~5시간.
- **이식성:** 동일한 파이프라인이 아키텍처별 코드 수정 없이 Qwen3-8B도 압축했습니다.

## 리서치 프리뷰

이는 완성된 제품이 아니라 리서치 프리뷰입니다. 압축된 모델은 메모리 풋프린트의 일부로 일관된 생성을 만들어내지만, 압축되지 않은 베이스 모델 및 Prism ML의 독점 릴리스와 비교하면 측정 가능한 품질 격차가 남아 있습니다.

모든 벤치마크가 해결될 때까지 파이프라인을 비공개로 두는 대신, 우리는 코드와 첫 체크포인트, 그리고 실패 로그를 공개합니다. 저장소에는 벤치마크, 알려진 실패 모드, 그리고 성과를 내지 못한 캘리브레이션 실험이 문서화되어 있어, 커뮤니티가 그 위에 구축할 수 있는 구체적인 기준선을 제공합니다.

## 리소스와 체크포인트

프레임워크와 초기 체크포인트는 오늘부터 사용 가능합니다:

- 🤗 **모델 체크포인트:** [webbrain-one/openbonsai-qwen-3.5-9b](https://huggingface.co/webbrain-one/openbonsai-qwen-3.5-9b)
- 💻 **코드와 파이프라인:** [GitHub의 esokullu/openbonsai](https://github.com/esokullu/openbonsai) (Apache-2.0)
- 🌐 **프로젝트 문서:** [openbonsai.org](https://openbonsai.org)

극한 양자화를 탐색 중이거나 엣지 하드웨어에서 에이전트를 실행하고 있다면 한 번 써보세요. 풀 리퀘스트와 재현 보고를 환영합니다.

태그: #TinyModels #TernaryQuantization #OnDeviceAI #OpenSource #LocalAI #WebBrain
