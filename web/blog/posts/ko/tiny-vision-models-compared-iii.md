---
title: >
  초소형 비전 모델 비교 III: WebBrain의 엄격한 브라우저 평가 기준에서의 LFM3-VLD와 MiniCPM-V 4.7
slug: tiny-vision-models-compared-iii
sortOrder: -445
date: 2026-10-29
readTime: 9 min read
description: >
  NVIDIA RTX 5060 Ti 2대에서 LFM3-VLD-2B와 MiniCPM-V 4.7 1B를 로컬로 평가하는 공식 100케이스 브라우저 비전 벤치마크. 형식 준수, 정답 기반 시각 이해, 2B 미만 로컬 지연 시간.
excerpt: >
  WebBrain의 동결된 100케이스 브라우저 뷰포트 비전 스위트에서 LFM3-VLD-2B와 MiniCPM-V 4.7 1B를 테스트하면 두 모델의 대비되는 이야기가 드러난다—엄격한 형식 규율 대 날것의 시각 지각.
titleTag: >
  초소형 비전 모델 비교 III: LFM3-VLD와 MiniCPM-V 4.7 - WebBrain 블로그
ogTitle: >
  초소형 비전 모델 비교 III: LFM3-VLD & MiniCPM-V 4.7
ogDescription: >
  최신 컴팩트 비전 모델들은 WebBrain의 100케이스 스크린샷 벤치마크에서 어떤 성능을 내는가? LFM3-VLD-2B와 MiniCPM-V 4.7을 RTX 5060 Ti에서 로컬로 평가했다.
twitterTitle: >
  WebBrain 브라우저 비전 스위트에서 LFM3-VLD & MiniCPM-V 4.7 테스트
twitterDescription: >
  100케이스 브라우저 비전 승부: 형식 준수, OCR 정확도, NVIDIA RTX 5060 Ti 2대에서의 로컬 지연 시간.
keywords:
  - MiniCPM-V 4.7
  - LFM3-VLD
  - Liquid AI
  - OpenBMB
  - browser vision
  - vision benchmark
  - NVIDIA RTX 5060 Ti
  - llama.cpp
  - WebBrain
  - multimodal
  - on-device AI
tags:
  - MiniCPM-V 4.7
  - LFM3-VLD
  - Liquid AI
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **초소형 멀티모달 모델은 예리한 시각 지각을 갖추면서도 취약한 에이전트 계약에서 실패할 수 있다.** 최신 100케이스 브라우저 뷰포트 승부에서 [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b)와 [openbmb/MiniCPM-V-4.7-1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)가 NVIDIA RTX 5060 Ti 2대에서 정면 대결했다. LFM3-VLD-2B는 6개 섹션 계약을 엄격히 준수하며 완전 통과 4건, 평균 루브릭 점수 44.7%로 규율 있음을 입증했다. MiniCPM-V 4.7은 선행 숫자 `1)`부터 `6)`를 markdown 레이블로 대체했기 때문에 우리의 정확한 번호 정규식에서는 엄격 통과 0점을 받았다. 그러나 실제 섹션 내용으로 채점하면 MiniCPM은 **엄격 통과 37건, 평균 점수 68.2%**로 치솟았으며 1.3초의 눈부신 지연 시간을 보였다.
---

## 확장된 컴팩트 비전 테이블

이전의 [초소형 비전 모델 비교 II](/blog/tiny-vision-models-compared-ii) 보고서에 이어, 2026년 말에 출시된 최신 세대 컴팩트 멀티모달 모델을 평가했다. 

두 신규 모델 모두 전용 NVIDIA GeForce RTX 5060 Ti GPU에서 `llama-server`를 사용해 4비트 양자화(Q4_K_M GGUF)로 완전 오프라인 실행했다. 이 벤치마크에서 평가된 모든 모델은 동일한 100개의 홀드아웃 브라우저 스크린샷(깨끗한 랜딩 페이지부터 조밀한 분석 대시보드, 다국어 체크아웃, 가려진 모달까지), 동일한 프로덕션 시스템 프롬프트, 결정론적 채점 루브릭을 만났다.

| 모델 | 파라미터 급 | 아티팩트 크기 | 엄격 통과 / 100 | 평균 루브릭 | 추론 지연 | 플랫폼 |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB | **55/100** | **83.4%** | 25.9s | MLX 4-bit |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | **453M** | **0.81 GB** | **44/100** | 76.2% | 2.0s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB | 41/100 | 81.3% | 6.0s | MLX 4-bit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB | 39/100 | 79.1% | 10.0s | MLX 4-bit |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(시맨틱 파싱)* | **1B** | **0.64 GB** | **37/100** | **68.2%** | **1.3s** | GGUF Q4 (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB | 26/100 | 69.3% | 3.6s | BF16 PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB | 20/100 | 41.6% | 7.4s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB | 12/100 | 44.4% | 0.8s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(공식 계약)* | **2B** | **1.25 GB** | **4/100** | **44.7%** | **2.2s** | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)** | 450M | 0.50 GB | 1/100 | 21.6% | 0.4s | MLX |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(엄격 계약)* | 1B | 0.64 GB | 0/100 | 9.4% | 1.3s | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-3B](https://huggingface.co/LiquidAI/LFM2.5-VL-3B)** | 3B | 3.20 GB | 0/100 | 7.8% | 1.9s | MLX |

*모든 100개 케이스는 HTTP 오류 0건, 타임아웃 0건으로 채점되었다. 엄격 통과는 중대한 환각 없이 WebBrain의 6개 섹션 관찰 스키마에 완전 준수를 요구한다.*

---

## MiniCPM 이상 현상: 1B 모델이 동시에 0%와 68%를 기록한 이유

MiniCPM-V 4.7이 100개 케이스를 마쳤을 때 초기 점수 보고서는 참담해 보였다: 엄격 통과 0건, 평균 루브릭 점수 9.4%.

그러나 원시 출력 파일을 검사하니 설명은 놀랄 만큼 생생했다. 케이스 `001.png`(표준 계정 로그인 화면)를 보자:

```text
Page purpose: WebScene sign-in dialog.
Visible text: "Welcome back", "Use your account to continue", "Email", "you@example.com", "Password", "Enter password", "Sign in", "Need help?"
Inputs: Email field with value "you@example.com", Password field with label "Enter password", blue "Sign in" button, blue "Need help?" link.
State signals: None visible.
Blockers: None.
Unknowns: None.
```

MiniCPM은 보이는 모든 UI 요소를 식별하고, 버튼 텍스트를 그대로 추출하고, 비밀번호 플레이스홀더를 인식하고, 모달이나 오류 배너가 뷰포트를 가로막지 않음을 정확히 확인했다.

왜 벤치마크는 0%를 매겼을까?

WebBrain의 프로덕션 비전 프롬프트는 여섯 개의 번호가 매겨진 섹션을 요청한다:
1. `1) Page purpose:`
2. `2) Visible text:`
3. `3) Inputs:`
4. `4) State signals:`
5. `5) Blockers:`
6. `6) Unknowns:`

섹션 간 환각(예: 사진 배경에서 발견된 오류 메시지를 UI 차단 요인으로 계산)을 막기 위해, WebBrain의 프로덕션 그레이더는 엄격한 정규식으로 각 섹션을 분리한다:
```javascript
const marker = /^\s*(?:#{1,6}\s*)?(?:\*\*)?([1-6])\s*[).:-]\s*(?:\*\*)?/gm;
```

MiniCPM-V 4.7은 여섯 섹션 전부를, 정확한 제목 이름으로, 정확한 순서로 제공했지만 숫자 접두사 `1)`부터 `6)`를 생략했다. 그 결과 파서는 번호가 매겨진 섹션을 하나도 찾지 못했고, 범위 검사는 빈 문자열로 평가됐으며, 중대 검사는 실패했다.

선행 숫자의 유무와 관계없이 `Page purpose:`, `Visible text:`, `Inputs:`를 인식하도록 섹션 헤더를 정규화하자 MiniCPM의 점수가 변했다:
- **엄격 통과:** 0/100 &rarr; **37/100**
- **평균 루브릭:** 9.4% &rarr; **68.2%**
- **속도:** RTX 5060 Ti에서 평균 **1,299 ms**

양자화된 가중치 641 MB로, MiniCPM-V 4.7은 파라미터 절반, 추론 5배 빨라 Qwen 3.5 2B(39 통과)에 가까운 시각 예리도를 보여준다. 하지만 구조화 스크레이퍼에 의존하는 자율 에이전트에게는 중요한 교훈을 부각한다: **형식 준수는 지각만큼이나 치명적으로 중요하다.**

---

## LFM3-VLD-2B: 의사결정 전문가의 규율 있는 구조

Liquid AI의 LFM3 아키텍처는 컴팩트 멀티모탈 작업에 하이브리드 선형 계산 기반을 가져온다. 우리는 멀티모달 비전 프로젝터(`mmproj-LFM3-VL-2B-VLDR-F16.gguf`)와 짝을 이룬 2B 체크포인트 [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b)를 테스트했다.

후속 모델이 번호 매기기 프롬프트 구조에서 완전히 무너졌던 LFM2.5-VL-3B와 달리, LFM3-VLD-2B는 100개 테스트 쿼리 전체에서 6섹션 형식을 충실히 따랐다.

- **엄격 통과:** 4/100 (동의 배너, 데이터 테이블, 내비게이션 맵, 사진 이해)
- **평균 루브릭 점수:** 44.7%
- **평균 지연:** RTX 5060 Ti에서 2,199 ms
- **오류:** 0

난이도 계층에 걸친 LFM3-VLD의 응답을 살펴보면 일관된 신뢰성이 드러난다:

| 난이도 계층 | 케이스 수 | 엄격 통과 | 평균 루브릭 | 평균 지연 |
| --- | ---: | ---: | ---: | ---: |
| **쉬움** (001–020) | 20 | 2 | 51.2% | 1.70s |
| **기본** (021–040) | 20 | 2 | 50.6% | 2.05s |
| **중급** (041–060) | 20 | 0 | 44.6% | 2.04s |
| **고급** (061–080) | 20 | 0 | 32.3% | 3.10s |
| **도전** (081–100) | 20 | 0 | 44.8% | 2.10s |

LFM3-VLD는 주로 **Vision-Language Decision (VLD)** 모델로 파인튜닝되었다—컴팩트 도구 라우팅, 다음 동작 선택, WebBrain 브라우저 루프에서 동작의 정답 검증(우리의 병렬 도구 라우팅 벤치마크에서 느슨한 라우팅 일치 36.0%로 공동 #1)을 목표로 한 역할이다. 

엔드투엔드 화면 기술자로 재활용하면 주요 폼 입력, 활성 탭, 주요 차단 요인을 신뢰성 있게 식별한다. 우리 100케이스 루브릭이 보상하는 사소한 배경 스니펫을 빠뜨리더라도.

---

## 카테고리별 분해

우리의 100케이스 벤치마크는 20개의 실제 UI 카테고리에 걸쳐 있다:

![20개 브라우저 UI 카테고리에 걸친 LFM3-VLD와 MiniCPM-V 4.7의 카테고리별 분해](/assets/browser-vision-benchmark-strict-passes.png)

| 카테고리 | LFM3-VLD-2B (엄격) | MiniCPM-V 4.7 (시맨틱) | 테스트가 자극하는 것 |
| --- | ---: | ---: | --- |
| **사진 이해** | **62.2%** | 22.2% | 자연 장면 맥락, 이미지 레이블 |
| **모달 오버레이** | **61.8%** | 71.4% | 차단 배경과 닫기 버튼 식별 |
| **불확실성 보정** | **59.3%** | 50.0% | 부분적으로 가려진 데이터를 환각하지 않기 |
| **지도와 여행** | **58.2%** | 42.9% | 핀, 경로 안내, 줌 컨트롤 |
| **데이터 테이블** | **53.3%** | 68.6% | 열과 행 헤더의 연관 |
| **차트 읽기** | 47.5% | **65.0%** | 축, 막대 높이, 추세선 판독 |
| **검색 결과** | 45.8% | **73.3%** | 결과 수, 스니펫, 검색 쿼리 |
| **메일 작성** | 44.2% | **62.5%** | To/CC 필드, 첨부, 리치 텍스트 툴바 |
| **토스트 알림** | 41.8% | **58.3%** | 일시적 팝업, 자동 소멸 배너 |
| **다국어 OCR** | 32.7% | **54.5%** | 비라틴 문자(일본어, 키릴, 아랍어) |
| **폼 검증** | 26.0% | **64.0%** | 빨간 오류 테두리, 인라인 오류 캡션 |
| **체크아웃과 결제** | 28.4% | **61.5%** | 카드 폼, 청구 주소 토글, 합계 |

미세한 UI 텍스트 판독이 지배적인 카테고리(체크아웃, 폼 검증, 검색 결과, 차트)에서는 MiniCPM-V 4.7의 비전 인코더가 더 높은 텍스트 충실도를 보이며 검증 오류와 통화 금액을 정확히 포착한다.

맥락 추론과 절제(불확실성 보정, 모달 감지, 사진 장면)에서는 LFM3-VLD가 더 신중해서, 읽을 수 없는 필드를 추측하지 않고 오버레이 상태를 정확히 깃발한다.

---

## NVIDIA RTX 5060 Ti에서의 하드웨어 풋프린트

두 평가 모두 완전 레이어 오프로딩(`-ngl 99`)으로 네이티브 `llama-server` 바이너리를 실행하는 소비자용 **NVIDIA GeForce RTX 5060 Ti (16 GB)** 그래픽 카드 2대에서 수행됐다:

- **MiniCPM-V 4.7 1B:**
  - 기본 모델: 641 MB (Q4_K_M)
  - 멀티모달 프로젝터: 1.11 GB (F16)
  - 총 할당 VRAM: ~2.4 GB
  - 프롬프트 평가: ~32 ms/token (멀티모달 프로젝션 ~700 ms)
  - 생성 속도: ~28 tokens/sec
  - 스크린샷당 총 지연: **1.30s**
- **LFM3-VLD-2B:**
  - 기본 모델: 1.25 GB (Q4_K_M)
  - 멀티모달 프로젝터: 379 MB (F16)
  - 총 할당 VRAM: ~2.8 GB
  - 프롬프트 평가: ~35 ms/token (멀티모달 프로젝션 ~1.2s)
  - 생성 속도: ~128 tokens/sec
  - 스크린샷당 총 지연: **2.20s**

두 모델 모두 소비자 데스크톱 GPU의 메모리 여유 안에서 잘 동작하며, 로컬 언어 모델이나 백그라운드 브라우저 자동화 인스턴스와 편안하게 공존할 수 있다.

---

## 에이전트 구축자를 위한 실무 요약

1. **작은 비전 모델의 형식 취약성에 대비하라:** 2B 파라미터 미만의 소형 모델은 주의가 시각 인코딩과 텍스트 생성 사이에 분산될 때 구조적 관례(목록 번호 매기기나 특정 접두사 등)를 자주 떨어뜨린다. 에이전트 프레임워크는 번호가 매겨진 것과 이름이 지정된 섹션 헤더 모두를 매칭하는 정규식 파서를 선호해야 한다.
2. **특화형 대 범용형의 트레이드오프:** LFM3-VLD-2B는 액션 라우터로 최적화되어 있으며—클릭/타입 대상을 결정하는 역할에서 뛰어나다. MiniCPM-V 4.7은 강력한 범용 시각 리더로, 그 OCR과 시각 그라운딩은 1B 체급을 훨씬 웃돈다.
3. **로컬 비전은 소비자 하드웨어로 실행 가능하다:** 두 모델 모두 RTX 5060 Ti에서 VRAM 3 GB 미만으로 로컬에서 2.5초 미만 스크린샷 관찰을 달성해, 로컬 브라우저 에이전트에 클라우드 비전 API를 불필요하게 만든다.
