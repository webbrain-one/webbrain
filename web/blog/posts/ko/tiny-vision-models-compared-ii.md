---
title: >
  작은 비전 모델 비교 II: WebBrain, Gemma 4, 더 큰 Qwen 3.5 모델이 경쟁에 합류
slug: tiny-vision-models-compared-ii
sortOrder: -240
date: 2026-08-22
readTime: 8 min read
description: >
  WebBrain VL 2 450M이 Qwen 3.5 2B와 4B, Gemma 4 E4B와 함께 당사의 100개 사례 브라우저 비전 벤치마크에 합류했으며, 이전 Qwen과 LFM 기준선은 맥락을 위해 유지했습니다.
excerpt: >
  브라우저 특화 450M 파인튜닝이 Qwen 3.5 2B 및 Gemma 4 E4B와 동일한 엄격 통과 대역에 도달하면서도 WebGPU에 충분한 크기를 유지합니다. 이는 WebBrain의 기본 로컬 비전 모델이 될 것입니다.
titleTag: >
  작은 비전 모델 비교 II: WebBrain vs Qwen 3.5 및 Gemma 4 - WebBrain 블로그
ogTitle: >
  작은 비전 모델 비교 II: WebBrain이 Qwen과 Gemma에 합류
ogDescription: >
  WebBrain VL 2 450M이 100개 사례 브라우저 벤치마크에서 44회의 엄격 통과를 기록해, 훨씬 적은 파라미터로 Qwen 3.5 2B 및 Gemma 4 E4B에 근접했습니다.
twitterTitle: >
  WebBrain VL 2 450M이 작은 비전 경쟁에 합류
twitterDescription: >
  WebBrain 브라우저 비전 스위트에서 44/100 엄격 통과: 파라미터 수는 대략 4분의 1에서 9분의 1 수준으로 Qwen 3.5 2B 및 Gemma 4 E4B와 유사.
keywords:
  - WebBrain VL 2 450M
  - WebBrain
  - Qwen 3.5 4B
  - Qwen 3.5 2B
  - Qwen 3.5 0.8B
  - Gemma 4 E4B
  - LFM2.5-VL
  - WebGPU
  - browser vision
  - vision-language model
tags:
  - WebBrain VL 2 450M
  - Qwen 3.5 4B
  - Qwen 3.5 2B
  - Qwen 3.5 0.8B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **하나의 좁은 작업을 위해 훈련된 450M 모델은 그 작업에서 훨씬 큰 범용 비전 모델과 경쟁할 수 있다.** WebBrain VL 2 450M은 배포된 ONNX/WebGPU 구성으로 100개 브라우저 비전 사례 중 44개를 통과했습니다. Qwen 3.5 2B는 39개, Gemma 4 E4B는 41개를 통과했습니다. 두 모델의 평균 루브릭 점수는 여전히 더 높으므로, 450M이 두 모델을 전반적으로 이긴다는 주장은 아닙니다. 작업 특화 파인튜닝이 진정으로 작은 모델을 동일한 유용한 브라우저 관측 대역으로 옮길 수 있다는 증거입니다.
---

## 확장된 표

당사의 [첫 작은 비전 모델 비교](/blog/tiny-vision-models-qwen38-reference/)에서 기준선이 확립되었습니다. 기성 LFM2.5-VL 모델은 컴팩트했지만 WebBrain의 정확한 스크린샷 계약에서는 약했고, Qwen 3.5 0.8B는 크기 대비 의외로 유능했습니다.

이번 후속 글은 네 행을 추가합니다: **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)**, **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)**, **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)**, 그리고 **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)**. 모든 모델은 동일한 100장의 스크린샷, 동일한 프로덕션 6개 섹션 프롬프트, 동일한 결정론적 루브릭을 마주했습니다.

![webbrain-vl-2, 세 가지 Qwen 3.5 크기, gemma4-e4b, lfm-2.5-vl-1.6b의 엄격 통과 결과](/assets/browser-vision-benchmark-strict-passes.png)

*하나의 벤치마크, 하나의 프로덕션 프롬프트, 그리고 보존된 100장의 브라우저 스크린샷. 엄격 통과에는 완전한 6개 섹션 관측 계약이 필요합니다.*

| 모델 | 파라미터 급 | 엄격 통과 | 평균 루브릭 | 오류 | 해석 |
| --- | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)**, MLX | 4B | **55/100** | **83.4%** | 0 | 이 소형 모델 표에서 가장 강력한 모델 |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)**, deployed ONNX | **453M** | **44/100** | 76.2% | 0 | 최고의 엄격 통과 효율; WebGPU 준비 완료 |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)**, MLX | E4B | 41/100 | 81.3% | 0 | 부분 커버리지는 더 좋지만 완전 통과는 3개 적음 |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)**, MLX | 2B | 39/100 | 79.1% | 0 | 전반적인 브라우저 관측 대역이 유사 |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 20/100 | 41.6% | 0 | 강력한 기성 1B 미만 기준선 |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)**, MLX | 1.6B | 12/100 | 44.4% | 0 | 완전한 답변보다 부분적 증거가 더 잦음 |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)**, MLX | 450M | 1/100 | 21.6% | 0 | 기성 출발점 |

완전한 [벤치마크 소스, 스크린샷, 기대 사실, 채점 코드, 커밋된 결과 파일은 GitHub에 있습니다](https://github.com/webbrain-one/webbrain/tree/main/test/vision).

우리는 LFM2.5-VL-3B를 이 비교에서 의도적으로 제외했습니다. 그 실행은 번호가 매겨진 6개 섹션 출력 계약을 꾸준히 따르지 않았으므로, 컴팩트 모델 리더보드에 포함하면 유용한 시각적 이해가 아니라 주로 형식 실패를 재게 됩니다. 그 결과는 파인튜닝 이야기에서 별도로 다룹니다.

## 엄격 통과와 평균 루브릭은 다른 것을 잰다

엄격 통과는 WebBrain의 프로덕션 계약에 따른 완전한 답변입니다. 모델은 페이지 목적, 정확한 표시 텍스트, 입력 필드, 상태 신호, 차단 요소, 미지의 것을 다루는 6개의 번호 매겨진 섹션을 반환해야 합니다. 치명적 모순이나 자신만만한 추측 없이 그 사례의 가중 사실을 복원할 수 있어야 합니다.

평균 루브릭 점수는 부분 점수를 줍니다. 모델이 페이지 제목, 컨트롤 두 개, 오류 메시지를 올바르게 읽어도 뷰포트 전체를 막는 모달을 놓쳐 사례에 실패할 수 있습니다. 그 답변은 평균 점수에 기여하지만 엄격 통과 수에는 기여하지 않습니다.

그래서 가운데 세 행은 신중한 표현이 필요합니다:

- WebBrain V2는 Gemma E4B와 Qwen 2B보다 **완전 통과가 많다**.
- Gemma와 Qwen은 **평균 루브릭 점수가 더 높다**. 즉 100개 사례 전반에서 기대 증거를 더 많이 복원합니다.
- 공정한 결론은 셋 모두 유사한 과제 수행 대역을 차지한다는 것이지, 450M 모델이 보편적으로 더 뛰어나다는 것이 아닙니다.

## 파인튜닝이 사준 것

WebBrain V2는 한 번 통과한 기본 행과 동일한 452,847,616 파라미터의 LFM2.5-VL-450M 기반을 사용합니다. 학습 가능했던 것은 4,128,768개의 LoRA 파라미터, 모델의 약 0.91%뿐이었습니다. 병합된 체크포인트는 훈련 후 수십억 파라미터 모델이 되지 않습니다; 동작이 브라우저 스크린샷과 WebBrain의 응답 계약으로 재방향 되었을 뿐인 453M 모델로 남습니다.

배포된 패키지는 FP16 임베딩과 비전 인코더 가중치를 쓰고, 디코더는 대칭 Q4로 병합되었습니다. 완전한 브라우저 패키지는 약 **0.81 GB**입니다. 규모 감각으로, 새 비교에 쓴 로컬 산출물은 Qwen 2B MLX 4-bit 약 1.75 GB, Qwen 4B MLX 4-bit 약 3.06 GB, Gemma E4B MLX 4-bit 약 6.86 GB였습니다. 이 바이트 수는 완전히 상호 호환되지는 않습니다(WebBrain은 ONNX, 다른 행은 MLX 사용)만, 실제 다운로드와 저장소 차이를 설명합니다.

명목 파라미터 수로, WebBrain V2는 **Qwen 2B의 약 4분의 1**, **Gemma E4B의 9분의 1** 파라미터를 가집니다. 이것이 축하할 만한 효율 결과입니다.

![webbrain-vl-2, Qwen 3.5, gemma4-e4b, lfm-2.5-vl-1.6b의 성능 대 파라미터 산점도](/assets/browser-vision-model-size.png)

*X축에 파라미터, Y축에 엄격 통과의 놓으면, WebBrain V2는 좌상단의 분명한 효율 이탈점입니다. Gemma의 E4B 레이블은 실효 4B 급을 뜻합니다.*

## 그래도 이 표에서는 Qwen 4B가 선두

Qwen 3.5 4B는 여기서 모은 모델 중 가장 강력한 행입니다: 엄격 통과 55회, 평균 루브릭 83.4%. 그 우위는 더 어려운 사례까지 이어지고, 다국어 OCR에서는 더 작은 행들보다 신뢰할 수 있습니다.

배치 환경이 여유 있게 올릴 수 있다면, Qwen 4B는 이 그룹에서 더 높은 품질의 범용 선택지입니다. WebBrain의 결과는 다른 제약에 답합니다: 확장 프로그램 친화적이고 WebGPU로 실행되는 로컬 사이드카에 브라우저 특화 비전을 얼마나 많이 담을 수 있는가입니다.

## WebBrain V2가 기본이 되는 이유

WebBrain은 보통 구조화된 소스를 먼저 읽어 브라우저를 파악합니다: 페이지 텍스트, DOM 상태, 접근성 정보, URL, 도구 결과. 비전은 픽셀에 그 소스들이 놓친 정보가 담길 때 호출됩니다. 차트, canvas 내용, 선택된 상태, 오버레이, 저대비 라벨, 의미 있는 상태 변화 후의 스크린샷 등입니다.

그 아키텍처는 컴팩트한 전문가를 보상합니다. 모델은 플래너를 대체하거나 모든 멀티모달 문제를 풀 필요가 없습니다. 주 에이전트의 막힘을 풀기에 충분히 자주 브라우저 뷰포트를 신뢰할 만한 증거로 바꾸면서도, 스크린샷을 로컬로 유지하고 다운로드를 합리적인 크기로 유지하면 됩니다.

그 역할에 V2는 날것의 450M 폴백 대비 실질적인 업그레이드입니다:

- 비교 가능한 배포/기성 표에서 한 번이 아닌 44회의 엄격 통과;
- 다운로드 후 API나 이미지당 토큰 비용 없음;
- 서버 측 ONNX 추론만이 아닌 실제 Transformers.js/WebGPU 스모크 통과;
- 오픈 웨이트 체크포인트, 공개 데이터셋, 평가 산출물, 릴리스 매니페스트.

따라서 우리는 **WebBrain VL 2 450M을 WebBrain의 기본 로컬 비전 모델**로 만들어, 이 폴백 슬롯의 기성 LFM2.5-VL-450M 동작을 대체합니다. 늘 그렇듯, 에이전트는 클릭, 제출, 결제, 계정 상태 변경 전에 영향이 큰 시각적 주장을 뒷받침해야 합니다.

## 파인튜닝의 힘

WebBrain VL 2 450M은 브라우저 과제에 초점을 맞추고 WebGPU에서 실행할 수 있는 오픈 웨이트 초소형 비전 모델입니다. 이 시험에서는 파라미터를 훨씬 적게 쓰면서 Qwen 3.5 2B와 Gemma 4 E4B와 유사하게 수행했습니다. 대략 4분의 1에서 9분의 1 수준입니다.

그것이 모든 비전 문제를 450M 파라미터로 줄이지는 않습니다. 좁은 프로덕션 계약, 보존된 벤치마크, 목표된 데이터, 규율 있는 파인튜닝이 날것 체크포인트가 시사하는 것보다 작은 모델을 훨씬 멀리 옮길 수 있음을 보여줍니다.

실로, 파인튜닝의 힘입니다.

태그: #WebBrain #WebBrainVL #Qwen35 #Gemma4 #LFM25VL #WebGPU #FineTuning #BrowserAgent #LocalAI
