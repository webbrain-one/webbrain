---
title: >
  작은 GPU에서 실행하기 위해 Gemma 4 26B-A4B 가지치기하기
slug: gemma4-turkish-pruning
sortOrder: 30
date: 2026-05-19
readTime: 4 min read
description: >
  실용적인 Gemma 4 26B-A4B 전문가 가지치기 실행: 터키어+영어 워크로드를 위해 활성화가 낮은 전문가를 제거하고, 짧은 LoRA 힐로 품질을 되찾는다.
excerpt: >
  라우터 훅 + 전문가 활성화 텔레메트리 + 외과적 롱테일 제거 + 짧은 LoRA 힐. 초기 실행: 레이어당 128→101 전문가, 26B→21B 파라미터, 4-bit GGUF에서 약 11 GB. 터키어 유창성과 코드 성능은 견고함.
cardTitle: >
  작은 GPU를 위한 Gemma 4 26B-A4B 가지치기: 터키어 우선, 언어 비의존 MoE 수술
titleTag: >
  작은 GPU를 위한 Gemma 4 26B-A4B 가지치기: 터키어 우선, 언어 비의존 - WebBrain 블로그
ogTitle: >
  작은 GPU를 위한 Gemma 4 26B-A4B 가지치기
ogDescription: >
  레이어당 128→101 전문가, 26B→21B 파라미터, 약 11 GB 4-bit GGUF. 라우터 훅 + 롱테일 전문가 제거 + 짧은 LoRA 힐.
twitterTitle: >
  작은 GPU를 위한 Gemma 4 26B-A4B 가지치기
twitterDescription: >
  터키어 우선 PoC, 언어 비의존 방법: 라우터 텔레메트리, 외과적 전문가 가지치기, 짧은 LoRA 회복.
keywords:
  - Gemma 4
  - MoE pruning
  - expert pruning
  - Turkish LLM
  - GGUF
  - IQ4_XS
  - LoRA
  - small GPU
  - WebBrain
tags:
  - Gemma 4
  - MoE pruning
  - Turkish LLM
  - GGUF
html: true
lede: >
  터키어 + 영어 배포를 위해 Google의 Gemma 4 26B-A4B를 가지치기하고 있습니다. 개념 검증은 터키어 우선이지만 방법은 언어 비의존적입니다: 실제로 어떤 전문가가 쓰이는지 측정하고, 롱테일을 제거한 뒤, 컷에 대한 회복으로 짧은 LoRA 힐을 수행합니다.
---

## MoE 모델에서 이것이 작동하는 이유

MoE 모델은 암묵적인 전문화를 발전시킵니다. 실제로 Gemma 4의 전문가는 문자 체계와 패턴에 따라 조용히 나뉩니다: CJK 문자, 키릴 문자, 데바나가리 문자, 아랍 문자, 한글 등. 터키어 + 영어 워크로드에서는 상당한 수의 전문가가 거의 활성화되지 않습니다.

## 방법

- 라우터에 훅을 걸어 터키어 + 코드 + 수학 + 웹 중심 데이터에서 전문가별 활성화 통계를 수집합니다.
- 레이어 수준에서 유용성이 낮은 롱테일 전문가를 외과적으로 가지치기합니다.
- 터키어 지시 데이터에서 짧은 LoRA 힐을 실행해 모델이 축소된 전문가 집합에 적응하도록 합니다.

## 초기 결과

<div class="callout">
<ul>
        <li><strong>128 → 101</strong> 레이어당 전문가</li>
        <li><strong>26B → 21B</strong> 파라미터 (약 <strong>21%</strong> 축소)</li>
        <li>4-bit GGUF 크기: 약 <strong>11 GB</strong></li>
        <li><strong>24 GB</strong> GPU에 적합; <strong>IQ4_XS</strong>로 <strong>12 GB</strong>에서도 가능</li>
        <li>실용적 점검에서 터키어 유창성 + 코드 + 일반 지식이 견고하게 유지됨</li>
      </ul>
</div>

## 재학습이나 단순 파인튜닝이 아니라 가지치기 + 힐을 선택하는 이유

**처음부터 사전 학습**은 수개월과 큰 예산이 들고, Gemma의 사전 학습 가치를 버립니다. **파인튜닝만**은 무거운 전체 모델을 그대로 둡니다. **가지치기 + 힐**은 가치 있는 베이스를 보존하고 이 배포가 사용하지 않는 것을 제거합니다.

## 다음에 이것이 중요한 이유

VRAM이 싸져도 우리는 나란히 실행되는 특화된 소형 모델을 원합니다(플래너, 비전, 코더). 가지치기는 올바른 운영 도구입니다: 강력한 베이스에서 시작해 작업에 필요한 것만 남깁니다.

모델 링크: [huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf](https://huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf)

태그: #LLM #MoE #Pruning
