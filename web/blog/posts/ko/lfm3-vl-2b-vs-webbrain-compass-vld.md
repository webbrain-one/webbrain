---
title: >
  Liquid LFM3-VL-2B 대 WebBrain Compass VLD: 출시 당일 벤치마크
slug: lfm3-vl-2b-vs-webbrain-compass-vld
sortOrder: -420
date: 2026-10-28
readTime: 8 min read
description: >
  우리는 Liquid의 새로운 LFM3-VL-2B를 WebBrain Compass VLD Tiny v5, 즉 우리의 MiniCPM-V-4.7-1B 파인튜닝 모델과 비교해, LFM3이 출시된 날 밤 모델당 4,857개의 BenchKit 작업을 실행했습니다. LFM3이 9개 스위트 중 6개에서 승리했습니다.
excerpt: >
  LFM3-VL-2B는 일반 비전 및 텍스트 스위트 9개 중 6개에서 Compass VLD Tiny v5를 이기고, 3개는 무승부이며, 한 개도 지지 않았습니다. Compass는 여전히 두 모델 중 의사 결정 모델이기도 한 유일한 모델입니다. 다음: LFM3 기반 VLD.
titleTag: >
  LFM3-VL-2B 대 WebBrain Compass VLD Tiny v5 - WebBrain 블로그
ogTitle: >
  Liquid LFM3-VL-2B 대 WebBrain Compass VLD: 출시 당일 벤치마크
ogDescription: >
  동일한 작업, 동일한 llama.cpp 빌드, 동일한 대여 GPU. LFM3-VL-2B가 BenchKit 스위트 9개 중 6개에서 MiniCPM 기반 Compass를 이겼습니다. Compass가 하나의 우위를 지킵니다: 의사 결정 모델이기도 하다는 점입니다.
twitterTitle: >
  LFM3-VL-2B 대 WebBrain Compass VLD Tiny v5
twitterDescription: >
  출시 당일 모델당 4,857개의 BenchKit 작업. LFM3은 비전과 텍스트에서 승리하고, Compass는 여전히 의사 결정을 동일한 모델 안에 담습니다. 다음으로 LFM3 기반 VLD를 만들겠습니다.
keywords:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
  - MiniCPM-V-4.7-1B
  - BenchKit
  - vision language model
  - decision model
  - llama.cpp
  - RunPod
tags:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  **Liquid가 10월 27일에 LFM3을 공개했고, 그날 밤 우리는 LFM3-VL-2B를 WebBrain Compass VLD Tiny v5, 즉 WebBrain 안에 있는 소형 온디바이스 모델과 비교해 실행했습니다.** 동일한 작업, 동일한 엔진, 동일한 GPU: 대여한 RTX A4000에서 모델당 4,857개의 BenchKit 작업. 솔직히 말해 Compass가 집니다. LFM3-VL-2B가 9개 스위트 중 6개에서 승리하고 Compass는 한 개도 승리하지 못했습니다. Compass는 여전히 두 모델 중 의사 결정 모델이기도 한 유일한 모델이며, 이것이 우리가 다음에 무엇을 만들지를 결정합니다.
---

## Compass가 실제로 무엇인가

WebBrain Compass VLD Tiny v5는 우리가 처음부터 학습한 모델이 아닙니다. [OpenBMB의 MiniCPM-V-4.7-1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B)를 파인튜닝한 것으로, RTX 5090 한 장에서 두 라운드로 학습했고 총 약 20시간이 걸렸습니다:

- **1라운드:** 344,139개 샘플을 한 번 통과: WebBrain 자체 스크린샷 데이터, MolmoPoint GUI 접지(grounding), WebChain 궤적, Compass 텍스트 릴리스. 언어 모델의 모든 선형 레이어에 LoRA(랭크 64), 비전-언어 머저는 전체 학습, 비전 타워는 동결.
- **2라운드:** 51,811개 샘플 추가: d1 페이지 상태 의사 결정 데이터, 더 큰 텍스트 비중, 비전 데이터 리플레이.

결과물은 세 가지 일을 하는 하나의 체크포인트입니다: 비전-언어(스크린샷 읽기, 요소 가리키기), 텍스트 및 도구 호출, 그리고 의사 결정(작업이 끝났는지, 어떤 옵션이 페이지와 일치하는지). 이름의 VLD가 바로 이것입니다. [모델 카드](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5)에 전체 레시피가 실려 있습니다.

## 먼저 크기 비교

두 모델은 크기가 같지 않고, 파라미터를 서로 다른 곳에 씁니다. 아래 수치는 각 체크포인트의 가중치에서 그대로 가져온 것입니다:

| | Compass VLD Tiny v5 (MiniCPM-V-4.7-1B) | LFM3-VL-2B |
| --- | ---: | ---: |
| 총 파라미터 | 1.55B | 1.92B |
| 언어 모델, 레이어 | 498M | 1,467M |
| 언어 모델, 임베딩 및 출력 헤드 | 508M | 262M |
| 비전 인코더 | 522M | 164M |
| 비전-언어 프로젝터 | 26M | 25M |
| 언어 모델 설계 | Qwen3.5-0.8B 스타일: Gated DeltaNet 18 + 어텐션 레이어 6 | LFM3: 게이트형 짧은 합성곱 13, 슬라이딩 윈도우 어텐션 5 및 전역 어텐션 레이어 6 |

LFM3-VL-2B는 전체적으로 약 4분의 1 더 큽니다. 언어 모델 레이어에 거의 3배 많은 파라미터를 넣고, MiniCPM은 비전 인코더에 약 3배 많은 파라미터를 넣습니다. 아래에서 이것을 염두에 두십시오: 텍스트 중심 스위트는 더 큰 언어 모델에 유리하고, 작은 모델은 디코딩이 더 빠릅니다.

## 실행 방법

- **하네스:** [BenchKit](https://github.com/DogukanUrker/BenchKit) v0.2.1, 헤드리스, 온도 0, 작업당 300초. 9개 스위트: 비전 4개(MMVP, V* Bench, OCRBench, ChartQA)와 텍스트 5개(BenchKit의 sanity 세트, IFEval, GSM8K, MMLU-Pro, BANKING77). ChartQA, GSM8K, MMLU-Pro, BANKING77은 고정 슬라이스로 실행했고, BenchKit은 비전 슬라이스를 범주에 걸쳐 분산시킵니다.
- **엔진:** 출시 당일에는 vLLM이나 SGLang 릴리스 중 LFM3-VL을 서빙할 수 있는 것이 없었고, llama.cpp 지원은 열려 있는 풀 리퀘스트 [#31252](https://github.com/ggml-org/llama.cpp/pull/31252)였습니다. 우리는 해당 브랜치를 포드에서 빌드했고, 같은 날 늦게 llama.cpp에 병합되었습니다. 두 모델 모두 그 단일 빌드에서 실행했으며, BF16 가중치에 F16 비전 인코더, 동시 16개 요청. Compass는 병합된 가중치에서 llama.cpp 자체 변환기로 GGUF로 변환했습니다.
- **설정:** 둘 다 thinking 끔. Compass에는 thinking 모드가 없고 LFM3은 기본적으로 켜져 있으므로, 같은 조건으로 비교하기 위해 껐습니다. LFM3은 Liquid가 권장하는 repeat penalty 1.1을 유지했고, Compass는 그것을 쓰지 않습니다.
- **하드웨어:** RunPod 커뮤니티 클라우드의 RTX A4000 16 GB 한 장. 전체 세션은 121분이 걸렸고, 여기에는 llama.cpp 빌드 두 번, 변환, 아래쪽의 d1-2B 실행, 끝부분의 일부 유휴 시간이 포함됩니다.
- **이식에 대한 확인:** LFM3의 thinking-꺼짐 점수는 Liquid 자체 모델 카드와 약 1점 이내입니다: V* 79.6 대 80.6, OCRBench 81.5 대 82.2, ChartQA 82.0 대 81.4. 릴리스 전 llama.cpp 지원은 정상적으로 동작합니다.

두 모델 모두 동일한 작업에 응답했으므로 작업별로 비교합니다. 표는 95% 구간과 함께 짝지어진 차이를 보여주며, 해당 구간이 영(0)의 한쪽에 머무를 때만 그 스위트를 승리로 봅니다.

## 결과

<div class="bench-style">
<style>
.bench, .bench-fig { --m-lfm3: #8b83ff; --m-compass: #2dd4bf; --m-d1: #fbbf24; }
[data-theme="light"] .bench, [data-theme="light"] .bench-fig { --m-lfm3: #5b52e8; --m-compass: #0f766e; --m-d1: #a16207; }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; color: var(--text); }
.bench td.w-lfm3 { background: color-mix(in srgb, var(--m-lfm3) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-lfm3); }
.bench td.w-compass { background: color-mix(in srgb, var(--m-compass) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-compass); }
.bench td.w-d1 { background: color-mix(in srgb, var(--m-d1) 20%, transparent); box-shadow: inset 3px 0 0 var(--m-d1); }
.bench .pill { display: inline-block; padding: 1px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.lfm3 { color: var(--text); background: color-mix(in srgb, var(--m-lfm3) 26%, transparent); }
.bench .pill.compass { color: var(--text); background: color-mix(in srgb, var(--m-compass) 26%, transparent); }
.bench .pill.tie { color: var(--text-dim); background: var(--tint-medium); }
.bench-note { color: var(--text-dim); font-size: 13px; margin: -12px 0 24px; }
.bench-fig { margin: 28px 0 36px; }
.bench-fig h3 { margin-bottom: 6px; }
.bench-fig figcaption { color: var(--text-dim); font-size: 14px; line-height: 1.6; margin: 0 0 10px; }
.bench-legend { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 13px; color: var(--text-dim); margin: 0 0 8px; }
.bench-legend span { display: inline-flex; align-items: center; gap: 6px; }
.bench-legend i { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.bench-legend i.lfm3 { background: var(--m-lfm3); }
.bench-legend i.compass { background: var(--m-compass); }
.bench-legend i.d1 { background: var(--m-d1); }
.bench-legend i.tie { background: var(--text-dim); }
.bench-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: var(--radius); padding: 12px 8px 6px; background: var(--tint-soft-2); }
.bench-scroll svg { display: block; width: 100%; min-width: 600px; height: auto; }
.bench-fig svg text { font-family: inherit; }
.bench-fig .lab { fill: var(--text); font-size: 13px; }
.bench-fig .grp { fill: var(--text-dim); font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
.bench-fig .tick { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val.strong { fill: var(--text); font-weight: 700; }
.bench-fig .grid { stroke: var(--border); stroke-width: 1; }
.bench-fig .zero { stroke: var(--text-dim); stroke-width: 1.5; }
.bench-fig .conn { stroke: var(--text-dim); stroke-width: 1; opacity: .45; }
.bench-fig .f-lfm3 { fill: var(--m-lfm3); } .bench-fig .s-lfm3 { stroke: var(--m-lfm3); }
.bench-fig .f-compass { fill: var(--m-compass); } .bench-fig .s-compass { stroke: var(--m-compass); }
.bench-fig .f-d1 { fill: var(--m-d1); } .bench-fig .s-d1 { stroke: var(--m-d1); }
.bench-fig .f-tie { fill: var(--text-dim); } .bench-fig .s-tie { stroke: var(--text-dim); }
.bench-fig .ci { stroke-width: 2.5; stroke-linecap: round; }
.bench-fig .ci.soft { opacity: .5; }
</style>
</div>

<div class="table-wrap bench">
<table>
<thead><tr>
<th>스위트</th><th class="num">작업 수</th><th class="num">LFM3-VL-2B</th><th class="num">Compass v5</th><th>차이 (95% 구간)</th><th>판정</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num">300</td><td class="num">75.3</td><td class="num">73.7</td><td>+1.7 (−3.8 to +7.2)</td><td><span class="pill tie">너무 근소</span></td></tr>
<tr><td>V* Bench</td><td class="num">191</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td>+14.1 (+6.0 to +22.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>OCRBench</td><td class="num">1,000</td><td class="num win w-lfm3">81.5</td><td class="num">72.6</td><td>+8.9 (+6.1 to +11.7)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>ChartQA</td><td class="num">1,000</td><td class="num win w-lfm3">82.0</td><td class="num">65.6</td><td>+16.4 (+13.5 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>Sanity</td><td class="num">25</td><td class="num">64.0</td><td class="num">48.0</td><td>+16.0 (−8.5 to +40.5)</td><td><span class="pill tie">너무 근소</span></td></tr>
<tr><td>IFEval</td><td class="num">541</td><td class="num win w-lfm3">69.5</td><td class="num">54.9</td><td>+14.6 (+9.9 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>GSM8K</td><td class="num">500</td><td class="num">68.2</td><td class="num">70.6</td><td>−2.4 (−7.4 to +2.6)</td><td><span class="pill tie">너무 근소</span></td></tr>
<tr><td>MMLU-Pro</td><td class="num">300</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td>+23.7 (+17.1 to +30.2)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>BANKING77</td><td class="num">1,000</td><td class="num win w-lfm3">38.0</td><td class="num">31.6</td><td>+6.4 (+3.3 to +9.5)</td><td><span class="pill lfm3">LFM3</span></td></tr>
</tbody>
</table>
</div>

**LFM3-VL-2B는 9개 스위트 중 6개에서 승리하고, 3개는 판단하기 너무 근소하며, Compass는 한 개도 승리하지 못합니다.** [부록](#appendix-charts)에는 이 수치들이 차트로 담겨 있습니다.

**비전 격차는 실질적입니다.** 고해상도 이미지의 작은 세부 사항을 묻는 V* Bench에서 LFM3이 14점 앞서고, ChartQA에서 16점, OCRBench에서 9점 앞서 있습니다. 하나의 세부 사항만 다른 이미지 쌍인 MMVP는 무승부입니다. OCRBench 안에서 Compass는 문서 질문(65.5 vs 80.0), 핵심 정보 추출(64.5 vs 79.0), 손글씨 수학(46.0 vs 70.0)에서 가장 크게 뒤처집니다. 예술적 텍스트(92.0 vs 84.0)에서는 앞서 있습니다. ChartQA에서는 기계 생성 질문(74.4 vs 94.2)에서 격차가 가장 크고, 사람이 작성한 질문에서도 여전히 13점(56.8 vs 69.8) 차이가 납니다.

**텍스트 격차는 언어 모델 크기를 따릅니다.** LFM3은 IFEval에서 14.6점, MMLU-Pro에서 23.7점, BANKING77에서 6.4점 앞서 있습니다. GSM8K는 예외입니다: 통계적으로 무승부이며, Compass가 70.6 대 68.2로 약간 앞서 있습니다.

**두 가지 하네스 효과는 양쪽으로 작용합니다.** BenchKit은 둘 다 오답으로 계산합니다. LFM3은 thinking을 껐을 때에도 긴 설명을 쓰는데, MMLU-Pro 질문당 약 1,080토큰이며 300개 응답 중 52개가 300초 한도를 넘겼습니다. repeat penalty가 없는 Compass는 BenchKit이 멈춘 반복 루프에 빠졌습니다: IFEval에서 60번, GSM8K에서 24번. Compass는 또한 매우 간결하게 답하는데, MMLU-Pro 질문당 평균 63토큰이며, 이것이 거기서 점수가 낮은 일부 이유이자 빠른 일부 이유입니다.

**토큰당으로는 Compass가 더 빠른 모델입니다.** A4000에서 한 번에 하나의 요청으로, LFM3의 91 대비 초당 157토큰을 디코딩합니다. 이는 더 작은 언어 모델에서 비롯된 것이며, 사용자의 기계에서는 중요합니다: Compass는 RTX 5090의 브라우저에서 페이지 상태 의사 결정 요청에 약 0.94초 안에 답합니다.

우리는 LFM3의 thinking 모드를 껐습니다. Liquid는 이를 켰을 때 더 높은 점수를 보고합니다(ChartQA 92.7, V* 86.4). 다만 훨씬 더 많은 생성 토큰이 대가로 따릅니다.

## 이것은 일반 벤치마크이지 WebBrain의 작업이 아닙니다

BenchKit의 스위트는 일반 비전 및 텍스트 능력을 시험합니다. WebBrain 자체의 작업은 더 좁습니다: 페이지가 끝난 작업을 보여주는지 판단하고, 올바른 요소를 가리키고, 올바른 브라우저 도구를 선택하는 것. Compass는 정확히 그것을 위해 튜닝되었으며, 자체 평가에서 d1 페이지 상태 테스트에 거짓 완료 0개로 126개 중 120점을 받고, 시각적 접지 세트에서 점수의 65.5%를 목표로부터 0.05 이내 placement합니다. 우리는 아직 LFM3-VL-2B를 그 테스트들에 실행하지 않았으므로, 이 글은 WebBrain 내부에서 어느 모델이 더 나은지를 확정하지 않습니다.

## Compass는 의사 결정 모델이기도 하다

더 큰 차이는 각 체크포인트가 하는 일에 있습니다. Compass는 VLD입니다: 스크린샷을 읽고 도구를 호출하는 동일한 모델이 WebBrain의 의사 결정 질문에 답하기도 합니다. 각 옵션을 예/아니오 검증 통과에 이은 작은 프로브로 점수 매기며, 전부 브라우저 안에서 이루어집니다.

Liquid는 이 작업들을 나눕니다. LFM3-VL-2B는 비전-언어 채팅 모델이고, 의사 결정은 동일한 LFM3-VL-2B 백본 위에 만들어진 별도 체크포인트 [d1-2B](https://huggingface.co/LiquidAI/d1-2B)에서 나옵니다. 텍스트를 생성하지 않고 한 번의 통과로 모든 옵션에 대해 보정된 확률을 반환합니다. 오늘날 둘 다 하는 단일 Liquid 모델은 없습니다.

우리도 d1-2B를 실행했습니다. llama.cpp의 의사 결정 엔드포인트(`/v1/systemone`, 지원은 여전히 풀 리퀘스트 [#31275](https://github.com/ggml-org/llama.cpp/pull/31275)에 있음)를 통해, BenchKit이 의사 결정 모드로 점수 매길 수 있는 네 개의 스위트에서입니다. 위의 동일한 작업들입니다:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>스위트</th><th class="num">d1-2B (의사 결정)</th><th class="num">LFM3-VL-2B (채팅)</th><th class="num">Compass v5 (채팅)</th><th class="num">보정 오차</th><th class="num">중앙값 지연</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num win w-d1">80.7</td><td class="num">75.3</td><td class="num">73.7</td><td class="num">0.045</td><td class="num">119 ms</td></tr>
<tr><td>V* Bench</td><td class="num win w-d1">82.7</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td class="num">0.073</td><td class="num">1,930 ms</td></tr>
<tr><td>MMLU-Pro</td><td class="num">32.0</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td class="num">0.048</td><td class="num">130 ms</td></tr>
<tr><td>BANKING77</td><td class="num win w-d1">86.6</td><td class="num">38.0</td><td class="num">31.6</td><td class="num">0.058</td><td class="num">186 ms</td></tr>
</tbody>
</table>
</div>

각 행에서 최고 점수는 강조 표시됩니다. V* Bench에서는 d1-2B와 LFM3-VL-2B가 서로의 95% 구간 안에 있으므로 둘 다 표시됩니다.

나열된 옵션 중 하나를 고르는 것은 d1이 만들어진 목적이며, 그 결과가 드러납니다. BANKING77에서 채팅 모델은 77개 의도 이름 중 하나를 정확히 작성해야 하지만, d1은 하나를 고르기만 하면 됩니다. 그 확률은 잘 보정되어 있고, 의사 결정 하나에 A4000에서 120~190밀리초, V*의 큰 이미지에서는 약 1.9초가 걸립니다. 추론을 풀어 쓰는 것이 도움이 되는 MMLU-Pro에서는 채팅 LFM3에 밀립니다.

BenchKit은 Compass를 의사 결정 모드로 넣을 수 없습니다. llama.cpp가 그 엔드포인트를 통해 네이티브 의사 결정 아키텍처만 서빙하기 때문입니다. Compass의 의사 결정 수치는 위의 우리 자체 d1 테스트에서 나왔습니다.

## 우리가 얻는 교훈

LFM3-VL-2B는 일반 비전과 텍스트에서 약 4분의 1 더 많은 파라미터와 약 60%의 디코딩 속도를 대가로, MiniCPM-V-4.7-1B보다 확실히 더 강한 기반입니다. Compass의 강점은 이미 의사 결정을 동일한 모델 안에 담고 있다는 점이고, Liquid의 라인업은 그렇지 않습니다.

그래서 다음 단계는 두 아이디어를 합치는 것입니다: **LFM3 기반 VLD**, 즉 Compass 레시피(우리 스크린샷 데이터, Compass 텍스트 릴리스, d1 의사 결정 데이터)로 파인튜닝한 LFM3-VL-2B. 우리는 이를 살펴볼 것이며, 자체 의사 결정, 접지, 라우팅 테스트에서 견디고 브라우저에서 충분히 빠르게 실행된다면, 파인튜닝이 끝나면 WebBrain의 기본 온디바이스 모델로 만들 것으로 기대합니다. Liquid는 이미 LFM3-VL-2B의 ONNX 빌드를 공개하고 있어 WebGPU 경로에 도움이 됩니다.

그동안에도 LFM3-VL-2B는 이미 llama.cpp를 통해 로컬 모델로 WebBrain에서 작동합니다.

## 부록: 차트

<figure class="bench-fig" id="chart-difference">
<h3>A. 스위트별 차이</h3>
<figcaption>점수 단위의 LFM3-VL-2B 빼기 Compass v5, 작업별 차이의 95% 구간 포함. 영의 오른쪽은 LFM3에 유리합니다. 구간이 영의 한쪽에 머무를 때만 그 스위트가 승리입니다.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="tie"></i>판단하기 너무 근소</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 392" role="img" aria-label="LFM3-VL-2B minus Compass v5 per suite, with 95% intervals" xmlns="http://www.w3.org/2000/svg"><title>LFM3-VL-2B minus Compass v5 per suite, with 95% intervals</title>
<line class="grid" x1="118.0" x2="118.0" y1="18" y2="340"/>
<text class="tick" x="118.0" y="358" text-anchor="middle">−10</text>
<line class="zero" x1="215.8" x2="215.8" y1="18" y2="340"/>
<text class="tick" x="215.8" y="358" text-anchor="middle">0</text>
<line class="grid" x1="313.6" x2="313.6" y1="18" y2="340"/>
<text class="tick" x="313.6" y="358" text-anchor="middle">+10</text>
<line class="grid" x1="411.5" x2="411.5" y1="18" y2="340"/>
<text class="tick" x="411.5" y="358" text-anchor="middle">+20</text>
<line class="grid" x1="509.3" x2="509.3" y1="18" y2="340"/>
<text class="tick" x="509.3" y="358" text-anchor="middle">+30</text>
<line class="grid" x1="607.1" x2="607.1" y1="18" y2="340"/>
<text class="tick" x="607.1" y="358" text-anchor="middle">+40</text>
<text class="tick" x="207.8" y="380" text-anchor="end">← Compass 우세</text>
<text class="tick" x="223.8" y="380">LFM3 우세 →</text>
<text class="grp" x="0" y="36">비전</text>
<text class="lab" x="0" y="67.0">MMVP</text>
<line class="ci s-tie" x1="178.6" x2="286.2" y1="63.0" y2="63.0"/>
<circle class="f-tie" cx="232.4" cy="63.0" r="5.5"/>
<text class="val" x="294.2" y="67.0">+1.7</text>
<text class="lab" x="0" y="97.0">V* Bench</text>
<line class="ci s-lfm3" x1="274.5" x2="434.0" y1="93.0" y2="93.0"/>
<circle class="f-lfm3" cx="353.7" cy="93.0" r="5.5"/>
<text class="val strong" x="442.0" y="97.0">+14.1</text>
<text class="lab" x="0" y="127.0">OCRBench</text>
<line class="ci s-lfm3" x1="275.5" x2="330.3" y1="123.0" y2="123.0"/>
<circle class="f-lfm3" cx="302.9" cy="123.0" r="5.5"/>
<text class="val strong" x="338.3" y="127.0">+8.9</text>
<text class="lab" x="0" y="157.0">ChartQA</text>
<line class="ci s-lfm3" x1="347.9" x2="404.6" y1="153.0" y2="153.0"/>
<circle class="f-lfm3" cx="376.2" cy="153.0" r="5.5"/>
<text class="val strong" x="412.6" y="157.0">+16.4</text>
<text class="grp" x="0" y="178">텍스트</text>
<text class="lab" x="0" y="209.0">Sanity</text>
<line class="ci s-tie" x1="132.7" x2="612.0" y1="205.0" y2="205.0"/>
<circle class="f-tie" cx="372.3" cy="205.0" r="5.5"/>
<text class="val" x="620.0" y="209.0">+16.0</text>
<text class="lab" x="0" y="239.0">IFEval</text>
<line class="ci s-lfm3" x1="312.7" x2="404.6" y1="235.0" y2="235.0"/>
<circle class="f-lfm3" cx="358.6" cy="235.0" r="5.5"/>
<text class="val strong" x="412.6" y="239.0">+14.6</text>
<text class="lab" x="0" y="269.0">GSM8K</text>
<line class="ci s-tie" x1="143.4" x2="241.3" y1="265.0" y2="265.0"/>
<circle class="f-tie" cx="192.3" cy="265.0" r="5.5"/>
<text class="val" x="249.3" y="269.0">−2.4</text>
<text class="lab" x="0" y="299.0">MMLU-Pro</text>
<line class="ci s-lfm3" x1="383.1" x2="511.2" y1="295.0" y2="295.0"/>
<circle class="f-lfm3" cx="447.6" cy="295.0" r="5.5"/>
<text class="val strong" x="519.2" y="299.0">+23.7</text>
<text class="lab" x="0" y="329.0">BANKING77</text>
<line class="ci s-lfm3" x1="248.1" x2="308.7" y1="325.0" y2="325.0"/>
<circle class="f-lfm3" cx="278.4" cy="325.0" r="5.5"/>
<text class="val strong" x="316.7" y="329.0">+6.4</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-scores">
<h3>B. 스위트별 점수</h3>
<figcaption>두 모델의 100점 만점 정확도, 95% Wilson 구간 포함. 오른쪽 숫자는 두 점수입니다.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 328" role="img" aria-label="Score per suite for both models, with 95% Wilson intervals" xmlns="http://www.w3.org/2000/svg"><title>Score per suite for both models, with 95% Wilson intervals</title>
<line class="grid" x1="118.0" x2="118.0" y1="10" y2="298"/>
<text class="tick" x="118.0" y="316" text-anchor="middle">0</text>
<line class="grid" x1="240.5" x2="240.5" y1="10" y2="298"/>
<text class="tick" x="240.5" y="316" text-anchor="middle">25</text>
<line class="grid" x1="363.0" x2="363.0" y1="10" y2="298"/>
<text class="tick" x="363.0" y="316" text-anchor="middle">50</text>
<line class="grid" x1="485.5" x2="485.5" y1="10" y2="298"/>
<text class="tick" x="485.5" y="316" text-anchor="middle">75</text>
<line class="grid" x1="608.0" x2="608.0" y1="10" y2="298"/>
<text class="tick" x="608.0" y="316" text-anchor="middle">100</text>
<text class="lab" x="0" y="30.0">MMVP</text>
<line class="conn" x1="487.0" x2="479.1" y1="26.0" y2="26.0"/>
<line class="ci soft s-lfm3" x1="462.0" x2="509.5" y1="21.0" y2="21.0"/>
<circle class="f-lfm3" cx="487.0" cy="21.0" r="5"/>
<line class="ci soft s-compass" x1="453.2" x2="501.7" y1="31.0" y2="31.0"/>
<circle class="f-compass" cx="479.1" cy="31.0" r="5"/>
<text class="val f-lfm3" x="622" y="30.0">75.3</text>
<text class="val f-compass" x="668" y="30.0">73.7</text>
<text class="lab" x="0" y="62.0">V* Bench</text>
<line class="conn" x1="508.0" x2="438.5" y1="58.0" y2="58.0"/>
<line class="ci soft s-lfm3" x1="477.2" x2="533.0" y1="53.0" y2="53.0"/>
<circle class="f-lfm3" cx="508.0" cy="53.0" r="5"/>
<line class="ci soft s-compass" x1="404.6" x2="469.8" y1="63.0" y2="63.0"/>
<circle class="f-compass" cx="438.5" cy="63.0" r="5"/>
<text class="val f-lfm3" x="622" y="62.0">79.6</text>
<text class="val f-compass" x="668" y="62.0">65.4</text>
<text class="lab" x="0" y="94.0">OCRBench</text>
<line class="conn" x1="517.3" x2="473.7" y1="90.0" y2="90.0"/>
<line class="ci soft s-lfm3" x1="505.1" x2="528.6" y1="85.0" y2="85.0"/>
<circle class="f-lfm3" cx="517.3" cy="85.0" r="5"/>
<line class="ci soft s-compass" x1="460.0" x2="487.0" y1="95.0" y2="95.0"/>
<circle class="f-compass" cx="473.7" cy="95.0" r="5"/>
<text class="val f-lfm3" x="622" y="94.0">81.5</text>
<text class="val f-compass" x="668" y="94.0">72.6</text>
<text class="lab" x="0" y="126.0">ChartQA</text>
<line class="conn" x1="519.8" x2="439.4" y1="122.0" y2="122.0"/>
<line class="ci soft s-lfm3" x1="507.6" x2="531.1" y1="117.0" y2="117.0"/>
<circle class="f-lfm3" cx="519.8" cy="117.0" r="5"/>
<line class="ci soft s-compass" x1="424.7" x2="453.7" y1="127.0" y2="127.0"/>
<circle class="f-compass" cx="439.4" cy="127.0" r="5"/>
<text class="val f-lfm3" x="622" y="126.0">82.0</text>
<text class="val f-compass" x="668" y="126.0">65.6</text>
<text class="lab" x="0" y="158.0">Sanity</text>
<line class="conn" x1="431.6" x2="353.2" y1="154.0" y2="154.0"/>
<line class="ci soft s-lfm3" x1="336.1" x2="509.0" y1="149.0" y2="149.0"/>
<circle class="f-lfm3" cx="431.6" cy="149.0" r="5"/>
<line class="ci soft s-compass" x1="265.0" x2="443.9" y1="159.0" y2="159.0"/>
<circle class="f-compass" cx="353.2" cy="159.0" r="5"/>
<text class="val f-lfm3" x="622" y="158.0">64.0</text>
<text class="val f-compass" x="668" y="158.0">48.0</text>
<text class="lab" x="0" y="190.0">IFEval</text>
<line class="conn" x1="458.5" x2="387.0" y1="186.0" y2="186.0"/>
<line class="ci soft s-lfm3" x1="438.9" x2="476.7" y1="181.0" y2="181.0"/>
<circle class="f-lfm3" cx="458.5" cy="181.0" r="5"/>
<line class="ci soft s-compass" x1="366.4" x2="407.1" y1="191.0" y2="191.0"/>
<circle class="f-compass" cx="387.0" cy="191.0" r="5"/>
<text class="val f-lfm3" x="622" y="190.0">69.5</text>
<text class="val f-compass" x="668" y="190.0">54.9</text>
<text class="lab" x="0" y="222.0">GSM8K</text>
<line class="conn" x1="452.2" x2="463.9" y1="218.0" y2="218.0"/>
<line class="ci soft s-lfm3" x1="431.6" x2="471.3" y1="213.0" y2="213.0"/>
<circle class="f-lfm3" cx="452.2" cy="213.0" r="5"/>
<line class="ci soft s-compass" x1="443.9" x2="482.6" y1="223.0" y2="223.0"/>
<circle class="f-compass" cx="463.9" cy="223.0" r="5"/>
<text class="val f-lfm3" x="622" y="222.0">68.2</text>
<text class="val f-compass" x="668" y="222.0">70.6</text>
<text class="lab" x="0" y="254.0">MMLU-Pro</text>
<line class="conn" x1="346.8" x2="230.7" y1="250.0" y2="250.0"/>
<line class="ci soft s-lfm3" x1="319.4" x2="374.3" y1="245.0" y2="245.0"/>
<circle class="f-lfm3" cx="346.8" cy="245.0" r="5"/>
<line class="ci soft s-compass" x1="209.1" x2="255.7" y1="255.0" y2="255.0"/>
<circle class="f-compass" cx="230.7" cy="255.0" r="5"/>
<text class="val f-lfm3" x="622" y="254.0">46.7</text>
<text class="val f-compass" x="668" y="254.0">23.0</text>
<text class="lab" x="0" y="286.0">BANKING77</text>
<line class="conn" x1="304.2" x2="272.8" y1="282.0" y2="282.0"/>
<line class="ci soft s-lfm3" x1="289.5" x2="318.9" y1="277.0" y2="277.0"/>
<circle class="f-lfm3" cx="304.2" cy="277.0" r="5"/>
<line class="ci soft s-compass" x1="259.1" x2="287.0" y1="287.0" y2="287.0"/>
<circle class="f-compass" cx="272.8" cy="287.0" r="5"/>
<text class="val f-lfm3" x="622" y="286.0">38.0</text>
<text class="val f-compass" x="668" y="286.0">31.6</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-categories">
<h3>C. 비전 스위트 내부</h3>
<figcaption>OCRBench, ChartQA, V* Bench가 보고하는 범주들, 100점 만점. 각 스위트 안에서 Compass가 가장 크게 뒤처진 행이 먼저 옵니다.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 566" role="img" aria-label="Per-category scores inside OCRBench, ChartQA and V* Bench for both models" xmlns="http://www.w3.org/2000/svg"><title>Per-category scores inside OCRBench, ChartQA and V* Bench for both models</title>
<line class="grid" x1="206.0" x2="206.0" y1="6" y2="540"/>
<text class="tick" x="206.0" y="558" text-anchor="middle">0</text>
<line class="grid" x1="323.0" x2="323.0" y1="6" y2="540"/>
<text class="tick" x="323.0" y="558" text-anchor="middle">25</text>
<line class="grid" x1="440.0" x2="440.0" y1="6" y2="540"/>
<text class="tick" x="440.0" y="558" text-anchor="middle">50</text>
<line class="grid" x1="557.0" x2="557.0" y1="6" y2="540"/>
<text class="tick" x="557.0" y="558" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="540"/>
<text class="tick" x="674.0" y="558" text-anchor="middle">100</text>
<text class="grp" x="0" y="20">OCRBench</text>
<text class="lab" x="0" y="44.5">손글씨 수학</text>
<rect class="f-lfm3" x="206.0" y="30.0" width="327.6" height="9" rx="3"/>
<text class="val" x="538.6" y="38.0">70.0</text>
<rect class="f-compass" x="206.0" y="42.0" width="215.3" height="9" rx="3"/>
<text class="val" x="426.3" y="50.0">46.0</text>
<text class="lab" x="0" y="77.5">문서 질문</text>
<rect class="f-lfm3" x="206.0" y="63.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="71.0">80.0</text>
<rect class="f-compass" x="206.0" y="75.0" width="306.5" height="9" rx="3"/>
<text class="val" x="517.5" y="83.0">65.5</text>
<text class="lab" x="0" y="110.5">핵심 정보 추출</text>
<rect class="f-lfm3" x="206.0" y="96.0" width="369.7" height="9" rx="3"/>
<text class="val" x="580.7" y="104.0">79.0</text>
<rect class="f-compass" x="206.0" y="108.0" width="301.9" height="9" rx="3"/>
<text class="val" x="512.9" y="116.0">64.5</text>
<text class="lab" x="0" y="143.5">비의미 텍스트</text>
<rect class="f-lfm3" x="206.0" y="129.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="137.0">88.0</text>
<rect class="f-compass" x="206.0" y="141.0" width="365.0" height="9" rx="3"/>
<text class="val" x="576.0" y="149.0">78.0</text>
<text class="lab" x="0" y="176.5">필기</text>
<rect class="f-lfm3" x="206.0" y="162.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="170.0">80.0</text>
<rect class="f-compass" x="206.0" y="174.0" width="337.0" height="9" rx="3"/>
<text class="val" x="548.0" y="182.0">72.0</text>
<text class="lab" x="0" y="209.5">일반 텍스트</text>
<rect class="f-lfm3" x="206.0" y="195.0" width="449.3" height="9" rx="3"/>
<text class="val" x="660.3" y="203.0">96.0</text>
<rect class="f-compass" x="206.0" y="207.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="215.0">90.0</text>
<text class="lab" x="0" y="242.5">불규칙 텍스트</text>
<rect class="f-lfm3" x="206.0" y="228.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="236.0">90.0</text>
<rect class="f-compass" x="206.0" y="240.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="248.0">90.0</text>
<text class="lab" x="0" y="275.5">장면 텍스트 질문</text>
<rect class="f-lfm3" x="206.0" y="261.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="269.0">82.5</text>
<rect class="f-compass" x="206.0" y="273.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="281.0">82.5</text>
<text class="lab" x="0" y="308.5">숫자 문자열</text>
<rect class="f-lfm3" x="206.0" y="294.0" width="402.5" height="9" rx="3"/>
<text class="val" x="613.5" y="302.0">86.0</text>
<rect class="f-compass" x="206.0" y="306.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="314.0">88.0</text>
<text class="lab" x="0" y="341.5">예술적 텍스트</text>
<rect class="f-lfm3" x="206.0" y="327.0" width="393.1" height="9" rx="3"/>
<text class="val" x="604.1" y="335.0">84.0</text>
<rect class="f-compass" x="206.0" y="339.0" width="430.6" height="9" rx="3"/>
<text class="val" x="641.6" y="347.0">92.0</text>
<text class="grp" x="0" y="374">ChartQA</text>
<text class="lab" x="0" y="398.5">기계 생성 질문</text>
<rect class="f-lfm3" x="206.0" y="384.0" width="440.9" height="9" rx="3"/>
<text class="val" x="651.9" y="392.0">94.2</text>
<rect class="f-compass" x="206.0" y="396.0" width="348.2" height="9" rx="3"/>
<text class="val" x="559.2" y="404.0">74.4</text>
<text class="lab" x="0" y="431.5">사람이 작성한 질문</text>
<rect class="f-lfm3" x="206.0" y="417.0" width="326.7" height="9" rx="3"/>
<text class="val" x="537.7" y="425.0">69.8</text>
<rect class="f-compass" x="206.0" y="429.0" width="265.8" height="9" rx="3"/>
<text class="val" x="476.8" y="437.0">56.8</text>
<text class="grp" x="0" y="464">V* Bench</text>
<text class="lab" x="0" y="488.5">객체 속성</text>
<rect class="f-lfm3" x="206.0" y="474.0" width="386.6" height="9" rx="3"/>
<text class="val" x="597.6" y="482.0">82.6</text>
<rect class="f-compass" x="206.0" y="486.0" width="313.6" height="9" rx="3"/>
<text class="val" x="524.6" y="494.0">67.0</text>
<text class="lab" x="0" y="521.5">상대 위치</text>
<rect class="f-lfm3" x="206.0" y="507.0" width="351.0" height="9" rx="3"/>
<text class="val" x="562.0" y="515.0">75.0</text>
<rect class="f-compass" x="206.0" y="519.0" width="295.8" height="9" rx="3"/>
<text class="val" x="506.8" y="527.0">63.2</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-decisions">
<h3>D. 의사 결정 모드의 d1-2B</h3>
<figcaption>동일한 작업에서 두 채팅 모델 곁에 놓은 Liquid의 의사 결정 모델, 100점 만점.</figcaption>
<div class="bench-legend"><span><i class="d1"></i>d1-2B (의사 결정 모드)</span><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 240" role="img" aria-label="d1-2B in decision mode next to LFM3-VL-2B and Compass v5 in chat mode" xmlns="http://www.w3.org/2000/svg"><title>d1-2B in decision mode next to LFM3-VL-2B and Compass v5 in chat mode</title>
<line class="grid" x1="118.0" x2="118.0" y1="6" y2="214"/>
<text class="tick" x="118.0" y="232" text-anchor="middle">0</text>
<line class="grid" x1="257.0" x2="257.0" y1="6" y2="214"/>
<text class="tick" x="257.0" y="232" text-anchor="middle">25</text>
<line class="grid" x1="396.0" x2="396.0" y1="6" y2="214"/>
<text class="tick" x="396.0" y="232" text-anchor="middle">50</text>
<line class="grid" x1="535.0" x2="535.0" y1="6" y2="214"/>
<text class="tick" x="535.0" y="232" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="214"/>
<text class="tick" x="674.0" y="232" text-anchor="middle">100</text>
<text class="lab" x="0" y="28.0">MMVP</text>
<rect class="f-d1" x="118.0" y="6.0" width="448.7" height="10" rx="3"/>
<text class="val" x="571.7" y="15.0">80.7</text>
<rect class="f-lfm3" x="118.0" y="19.0" width="418.7" height="10" rx="3"/>
<text class="val" x="541.7" y="28.0">75.3</text>
<rect class="f-compass" x="118.0" y="32.0" width="409.8" height="10" rx="3"/>
<text class="val" x="532.8" y="41.0">73.7</text>
<text class="lab" x="0" y="80.0">V* Bench</text>
<rect class="f-d1" x="118.0" y="58.0" width="459.8" height="10" rx="3"/>
<text class="val" x="582.8" y="67.0">82.7</text>
<rect class="f-lfm3" x="118.0" y="71.0" width="442.6" height="10" rx="3"/>
<text class="val" x="565.6" y="80.0">79.6</text>
<rect class="f-compass" x="118.0" y="84.0" width="363.6" height="10" rx="3"/>
<text class="val" x="486.6" y="93.0">65.4</text>
<text class="lab" x="0" y="132.0">MMLU-Pro</text>
<rect class="f-d1" x="118.0" y="110.0" width="177.9" height="10" rx="3"/>
<text class="val" x="300.9" y="119.0">32.0</text>
<rect class="f-lfm3" x="118.0" y="123.0" width="259.7" height="10" rx="3"/>
<text class="val" x="382.7" y="132.0">46.7</text>
<rect class="f-compass" x="118.0" y="136.0" width="127.9" height="10" rx="3"/>
<text class="val" x="250.9" y="145.0">23.0</text>
<text class="lab" x="0" y="184.0">BANKING77</text>
<rect class="f-d1" x="118.0" y="162.0" width="481.5" height="10" rx="3"/>
<text class="val" x="604.5" y="171.0">86.6</text>
<rect class="f-lfm3" x="118.0" y="175.0" width="211.3" height="10" rx="3"/>
<text class="val" x="334.3" y="184.0">38.0</text>
<rect class="f-compass" x="118.0" y="188.0" width="175.7" height="10" rx="3"/>
<text class="val" x="298.7" y="197.0">31.6</text>
</svg>
</div>
</figure>

태그: #WebBrain #LFM3 #LiquidAI #CompassVLD #MiniCPM #BenchKit #VisionLanguage #DecisionModels #llamacpp #RunPod
