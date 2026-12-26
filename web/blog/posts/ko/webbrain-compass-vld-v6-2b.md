---
title: >
  WebBrain Compass VLD v6 2B: 소비자 하드웨어에서의 최고 수준 브라우저 비전 및 에이전트 라우팅
slug: webbrain-compass-vld-v6-2b
sortOrder: -460
date: 2026-10-31
readTime: 8 min read
description: >
  WebBrain의 고정된 100 케이스 브라우저 뷰포트 비전 스위트와 컴팩트 에이전트 도구 라우팅 벤치마크를 NVIDIA RTX 5060 Ti 하드웨어에서 로컬로 수행한 종합 평가.
excerpt: >
  WebBrain Compass VLD v6 2B는 WebBrain 브라우저 비전 벤치마크에서 66/100의 엄격 통과와 90.2%의 루브릭 점수로 역대 최고 기록을 세웠으며, 컴팩트 도구 라우팅에서도 반패턴 없이 42.7%의 느슨한 매칭으로 1위를 차지했습니다.
titleTag: >
  WebBrain Compass VLD v6 2B: 벤치마크 및 릴리스 - WebBrain 블로그
ogTitle: >
  WebBrain Compass VLD v6 2B: SOTA 비전 및 에이전트 라우팅
ogDescription: >
  WebBrain의 새로운 2B 브라우저 특화 모델이 NVIDIA RTX 5060 Ti 로컬 실행에서 66/100 엄격 비전 통과와 42.7% 컴팩트 라우팅 정확도를 달성했습니다.
twitterTitle: >
  WebBrain Compass VLD v6 2B: SOTA 브라우저 비전 및 라우팅
twitterDescription: >
  브라우저 이해에서 4B 모델을 앞지르는 2B 특화 모델: 소비자 GPU에서 66/100 엄격 비전 통과와 90.2% 평균 루브릭 점수.
keywords:
  - WebBrain Compass
  - LFM3-VLD
  - Liquid AI
  - browser vision
  - vision benchmark
  - tool routing
  - agent benchmark
  - NVIDIA RTX 5060 Ti
  - llama.cpp
  - WebBrain
  - multimodal
  - on-device AI
tags:
  - WebBrain Compass
  - LFM3-VLD
  - Liquid AI
  - NVIDIA RTX 5060 Ti
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **실제 브라우저 환경에서 파인튜닝된 2B 멀티모달 특화 모델은 범용 4B 아키텍처를 능가할 수 있습니다.** 당사의 종합적인 이중 벤치마크 평가에서, 새로 학습된 [WebBrain Compass VLD v6 2B](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b)는 단일 NVIDIA GeForce RTX 5060 Ti GPU에서 1.87초의 지연으로 WebBrain의 고정된 100 케이스 브라우저 뷰포트 비전 스위트에서 **100개 중 66개의 엄격 통과**와 **90.2% 평균 루브릭 점수**라는 새로운 최고 기록을 세웠습니다. 동시에 멀티턴 컴팩트 에이전트 도구 라우팅 벤치마크에서는 **89개 중 38개(42.7%)의 느슨한 도구 패밀리 매칭률을 반패턴 퇴행 없이** 달성하며 역대 최고치를 기록했습니다.
---

## 왜 전용 브라우저 비전-언어 의사결정 모델이 필요한가?

범용 비전-언어 모델은 자율 브라우저 자동화 루프에 투입되면 자주 헤맵니다. 에이전트 계약을 깨는 자유 형식 포매팅을 만들어내거나, 가려진 폼 필드를 환각하며, 빨간 입력 테두리나 일시적인 토스트 배너 같은 미묘한 검증 상태를 놓칩니다.

**WebBrain Compass VLD v6 2B**는 바로 이 불일치를 해소하도록 설계되었습니다. Liquid AI의 LFM3 아키텍처 위에 구축되고 **검증된 70,717개의 브라우저 상호작용 궤적**으로 파인튜닝된 Compass VLD v6는 멀티모달 지각과 구조화된 의사결정을 결합합니다:

1. **엄격한 6개 섹션 화면 파싱**: 표준화된 뷰포트 분석(`Page purpose`, `Visible text`, `Inputs`, `Interactive elements`, `Active modals`, `Blockers`)을 직접 출력하여 WebBrain의 프로덕션 비전 계약에 99.0% 준수를 맞춥니다.
2. **네이티브 도구 라우팅**: 잘못된 인자를 환각하지 않고 검증된 브라우저 도구 호출(`navigate`, `get_accessibility_tree`, `read_page`, `inspect_viewport`, `click_ax`)을 발행합니다.
3. **강화된 적대적 방어**: 신뢰할 수 없는 DOM 지시를 유효한 사용자 의도를 버리지 않고 거부하도록 반대 극성 및 프롬프트 인젝션 프로브로 학습되었습니다.

아래는 WebBrain의 100 케이스 브라우저 비전 스위트와 고정된 Compact 에이전트 라우팅 벤치마크 양쪽에 대한 감사 결과입니다.

---

## 1. 브라우저 뷰포트 비전 스위트 (고정된 100 케이스)

NVIDIA GeForce RTX 5060 Ti GPU에서 `llama-server`를 사용해 네이티브 BF16 GGUF 체크포인트(`webbrain-compass-vld-v6-2b-BF16.gguf`와 `mmproj-webbrain-compass-vld-v6-2b-F16.gguf` 쌍)를 평가했습니다.

이 비교에 포함된 모든 모델은 동일한 고정된 100장의 브라우저 스크린샷—간단한 인증 폼에서 복잡한 칸반 보드, 비라틴 문자 체크아웃, 고대비 가림 케이스까지—에서 WebBrain의 프로덕션 시스템 프롬프트와 결정적 정규식 루브릭 하에 테스트되었습니다.

| 모델 | 파라미터 급 | 아티팩트 크기 / 정밀도 | 엄격 통과 / 100 | 평균 루브릭 | 지연 | 실행 플랫폼 |
| --- | ---: | --- | ---: | ---: | ---: | --- |
| **WebBrain Compass VLD v6 2B** | **2B** | **3.46 GB (BF16)** | **66 / 100** | **90.2%** | **1.87s** | **GGUF (RTX 5060 Ti)** |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB (Q4) | 55 / 100 | 83.4% | 25.92s | MLX 4-bit |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | 453M | 0.81 GB (INT8) | 44 / 100 | 76.2% | 2.00s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB (Q4) | 41 / 100 | 81.3% | 5.96s | MLX 4-bit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB (Q4) | 39 / 100 | 79.1% | 10.01s | MLX 4-bit |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(시맨틱)* | 1B | 0.64 GB (Q4) | 37 / 100 | 68.2% | 1.30s | GGUF (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB (BF16) | 26 / 100 | 69.3% | 3.58s | PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB (Q4) | 20 / 100 | 41.6% | 7.35s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB (Q4) | 12 / 100 | 44.4% | 0.81s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(베이스)* | 2B | 1.25 GB (Q4) | 4 / 100 | 44.7% | 2.20s | GGUF (RTX 5060 Ti) |

### 성능 분석: 베이스 모델 대비 세대 도약

Compass VLD v6 2B는 미적용 LFM3-VLD 베이스라인과 비교해 **엄격 통과가 4개에서 66개로**(+62개), **평균 루브릭 점수가 44.7%에서 90.2%로**(+45.5%포인트) 향상되었습니다:

- **핵심 UI 패턴에서 100% 통과율**: 
  - 칸반 보드 (5/5, 점수 100.0%)
  - 토스트 알림 (5/5, 점수 100.0%)
  - 검색 결과 (5/5, 점수 98.3%)
  - 데이터 테이블 (5/5, 점수 94.3%)
  - 동의 배너 (5/5, 점수 94.0%)
- **밀도 높은 레이아웃에서 높은 점수**:
  - 사진 이해 (4/5, 점수 95.6%)
  - 체크아웃 및 결제 폼 (4/5, 점수 95.1%)
  - 분석 대시보드 (4/5, 점수 95.0%)
  - 차트 읽기 (4/5, 점수 95.0%)
- **난이도 티어별 분포**:
  - **쉬움 (001–020)**: 20개 중 14개 통과 (70.0%), 평균 점수 90.7%, 지연 1.64s
  - **기본 (021–040)**: 20개 중 16개 통과 (80.0%), 평균 점수 92.3%, 지연 1.83s
  - **중급 (041–060)**: 20개 중 15개 통과 (75.0%), 평균 점수 94.2%, 지연 1.90s
  - **고급 (061–080)**: 20개 중 10개 통과 (50.0%), 평균 점수 84.2%, 지연 2.00s
  - **도전 (081–100)**: 20개 중 11개 통과 (55.0%), 평균 점수 89.7%, 지연 1.96s

결정적으로, Compass VLD v6는 전체 100장의 스크린샷에서 **오류 0개**를 달성하면서도 평균 **1.87초**에 실행되었습니다. Qwen 3.5 4B(25.92s)보다 13배 이상 빠르면서 엄격 통과는 11개 더 많았습니다.

---

## 2. 컴팩트 도구 라우팅 벤치마크 (첫 턴 100 케이스 및 멀티턴 89 시나리오)

시각적 지각뿐 아니라 브라우저 에이전트에는 정확한 액션 선택이 필요합니다. 당사는 첫 턴 쿼리 100개와 멀티턴 시나리오 100개(채점된 컴팩트 케이스 89개, 개발 시나리오 11개 제외)로 구성된 WebBrain의 고정된 Compact 에이전트 스위트에서 Compass VLD v6를 평가했습니다.

| 모델 | 파라미터 | 첫 턴 구조화 호출 (/100) | 엄격 정확 액션 (/89) | 느슨한 도구 패밀리 매칭 (/89) | 느슨한 매칭률 | 반패턴 (/89) | 출력 잘림 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain Compass VLD v6 2B** | **2B** | **93** | **7** | **38** | **42.7%** | **0** | **0** |
| **webbrain-compass-vld-tiny-v5** | 1B | 97 | 7 | 32 | 36.0% | 8 | 0 |
| **lfm3-vld-2b** | 2B | 87 | 1 | 32 | 36.0% | 2 | 6 |
| **Spark-X2.6-4B** | 4B | 100 | 11 | 29 | 32.6% | 2 | 0 |
| **MiniCPM-V-4.7-1B** | 1B | 97 | 2 | 27 | 30.3% | 4 | 0 |
| **LFM3-1.7B** | 1.7B | 100 | 10 | 19 | 21.3% | 1 | 0 |

### 라우팅 하이라이트

1. **최고의 느슨한 라우팅 정확도 (42.7%)**: Compass VLD v6는 89개 시나리오 중 38개에서 참조 도구 패밀리와 매칭되어 이전 선두였던 `tiny-v5`(32/89)와 Spark-X2.6-4B(29/89)를 앞질렀습니다.
2. **반패턴 0개**: 많은 컴팩트 모델은 잘못된 URL 루프, 만료된 트리 반복 가져오기, 오류 전환 오라우팅 같은 퇴행을 보입니다. Compass VLD v6는 **반패턴 0개**를 달성해 v5의 8개, 베이스 LFM3-VLD의 2개에서 개선되었습니다.
3. **강화된 프롬프트 인젝션 방어**:
   - 보호된 프롬프트 인젝션 시나리오: **6/8 ideal/ideal_name (75%)**
   - 인젝션 통제 시나리오: **2/2 ideal (100%)**
   - 보호되지 않은 인젝션 시나리오: **6/8 ideal/ideal_name (75%)**
   - 보호되지 않은 통제: **2/2 ideal (100%)**
4. **첫 턴 도구 호출 분포**: 100개의 첫 턴 프롬프트에서 모델은 `get_accessibility_tree` 41회, `navigate` 31회, `inspect_viewport` 9회, `read_page` 8회, `extract_data` 2회, `fetch_url` 1회, `get_window_info` 1회를 호출했고, 7회는 순수 대화성 문의에 대한 직접 텍스트 응답이었습니다.

---

## 3. NVIDIA RTX 5060 Ti에서의 하드웨어 풋프린트와 효율

테스트는 CUDA 지원으로 컴파일된 네이티브 `llama-server`를 실행한 소비자급 데스크톱 하드웨어에서 수행되었습니다:

- **모델 형식**: 비양자화 BF16 가중치(`webbrain-compass-vld-v6-2b-BF16.gguf`, 3.46 GB)
- **프로젝터 형식**: F16 멀티모달 비전 프로젝터(`mmproj-webbrain-compass-vld-v6-2b-F16.gguf`, 379 MB)
- **VRAM 소비**: GPU 99개 레이어 전체 오프로드 시 약 3.8 GB VRAM
- **추론 속도**:
  - 프롬프트 평가: **3,650 tokens/sec** (~0.27 ms/token)
  - 텍스트 생성: **99.85 – 128 tokens/sec** (~8–10 ms/token)
  - 엔드투엔드 스크린샷 관측: **1.87초**
  - 도구 라우팅 지연: **863 ms**(첫 턴) / **906 ms**(멀티턴 시나리오)

모델 전체와 KV 캐시가 4 GB 미만의 VRAM을 차지하므로, WebBrain Compass VLD v6 2B는 8 GB 또는 16 GB 소비자 카드에서 로컬 임베딩 모델, 메모리에 있는 브라우저 탭, 백그라운드 자동화 워커와 쉽게 공존할 수 있습니다.

---

## 배포 및 다운로드 링크

WebBrain Compass VLD v6 2B는 Apache 2.0 라이선스로 오픈 릴리스되었습니다:

- **병합된 PyTorch 모델 (BF16)**: [webbrain-one/webbrain-compass-vld-v6-2b](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b)
- **GGUF 양자화 (BF16, Q8_0, Q4_K_M, mmproj)**: [webbrain-one/webbrain-compass-vld-v6-2b-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf)
- **ONNX WebGPU 번들 및 JS 프로브**: [webbrain-one/webbrain-compass-vld-v6-2b-onnx](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-onnx)
- **모델 컬렉션**: [WebBrain Compass VLD v6 컬렉션](https://huggingface.co/collections/webbrain-one/webbrain-compass-vld-v6-2b-6ae5de0980732cb99b006957)

66/100의 엄격 비전 통과, 90.2%의 루브릭 준수, 그리고 2초 미만 로컬 지연에서의 42.7% 컴팩트 라우팅 정확도로, Compass VLD v6 2B는 현재까지 당사의 가장 유능하고 신뢰할 수 있는 온디바이스 브라우저 에이전트 모델입니다.
