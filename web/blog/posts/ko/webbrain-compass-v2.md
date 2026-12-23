---
title: >
  WebBrain Compass Tiny v2: 작은 모델, 더 날카로운 툴 라우팅
slug: webbrain-compass-v2
sortOrder: -283
date: 2026-09-10
readTime: 2 min read
description: >
  MiniCPM5-2B 기반 툴 라우팅 모델 WebBrain Compass Tiny v2를 소개합니다. 병합 BF16 결과를 더 큰 참조 모델을 포함한 다른 11개 모델과 비교하세요.
excerpt: >
  MiniCPM5-2B를 기반으로, Compass Tiny v2는 89개 시나리오 중 정확 일치 액션 16개, 툴 패밀리 일치 41개를 달성했습니다. WebBrain 통합을 향한 유망한 한 걸음입니다.
titleTag: >
  WebBrain Compass Tiny v2: MiniCPM5 기반 툴 라우팅 - WebBrain 블로그
ogTitle: >
  WebBrain Compass Tiny v2를 소개합니다
ogDescription: >
  작고 특화된 툴 라우팅 모델: Compact 라우팅 벤치마크에서 정확 일치 액션 16/89, 툴 패밀리 일치 41/89.
author: Emre Sokullu
authorUrl: https://emresokullu.com
keywords:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
  - tool calling
  - browser agent benchmark
  - local AI
tags:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
html: true
lede: >
  **WebBrain Compass Tiny v2를 소개합니다.** WebBrain 브라우저 툴과 그 인자를 선택하는 새로운 소형 모델입니다. MiniCPM5-2B를 기반으로 구축되어 기본 모델 대비 상당한 라우팅 개선을 보입니다. 런타임 검증과 릴리스 점검을 전제로, 조만간 WebBrain에 통합할 예정입니다.
---

## 집중된 업그레이드

Compass Tiny v2는 [OpenBMB의 MiniCPM5-2B](https://huggingface.co/openbmb/MiniCPM5-2B)를 LoRA로 미세 조정한 모델로, 매개변수 수는 약 2.6B입니다. 검토된 7,311개 예시로 1개 에포크 학습했으며, 213개는 검증용으로 분리했습니다. 역할은 특화된 툴 라우팅이지, 범용 플래너의 대체가 아닙니다.

별도로 테스트한 기본 모델과 비교하면, 병합 BF16 모델은 **정확 일치 액션이 9에서 16으로**, **툴 패밀리 일치가 21에서 41로** 향상되었습니다. 구조화 호출 커버리지는 100개 중 96에서 94로 다소 떨어집니다.

## 하나의 비교, 모든 모델

엄격한 정확 일치 액션, 이어서 느슨한 일치 순으로 정렬했습니다. 더 큰 Qwen 모델은 참조점으로 포함했습니다. 두 막대 열 모두 동일한 0–89 스케일을 사용합니다.

<figure class="compass-comparison" aria-labelledby="compass-chart-caption">
<style>
.compass-comparison { margin: 24px 0; }
.compass-comparison .chart-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: 10px; }
.compass-comparison .chart-scroll:focus-visible { outline: 2px solid var(--accent2); outline-offset: 4px; }
.compass-comparison table { min-width: 900px; margin: 0; font-variant-numeric: tabular-nums; }
.compass-comparison th, .compass-comparison td { vertical-align: middle; padding: 12px 10px; }
.compass-comparison thead th { text-transform: none; line-height: 1.4; font-size: 12px; }
.compass-comparison tbody th { color: var(--text); font-size: 13px; font-weight: 500; text-transform: none; background: transparent; min-width: 208px; }
.compass-comparison tbody tr:last-child > * { border-bottom: 0; }
.compass-comparison td { font-size: 13px; white-space: nowrap; }
.compass-comparison .compass > * { background: color-mix(in srgb, var(--accent) 14%, transparent); }
.compass-comparison .compass th { font-weight: 750; border-left: 3px solid var(--accent2); }
.compass-comparison .base th { border-left: 3px solid var(--text-dim); }
.compass-comparison small { display: block; font-size: 11px; font-weight: 400; color: var(--text-dim); margin-top: 3px; }
.compass-comparison .denom { color: var(--text-dim); font-weight: 400; }
.compass-comparison .score { position: relative; display: block; width: 150px; height: 28px; background: var(--tint-soft-2); }
.compass-comparison .score i { display: block; position: absolute; inset: 0 auto 0 0; background: color-mix(in srgb, var(--accent2) 30%, transparent); border-right: 2px solid var(--accent2); }
.compass-comparison .score.loose i { background: color-mix(in srgb, #249ca3 24%, transparent); border-color: #249ca3; }
.compass-comparison .score b { position: relative; display: block; padding: 3px 8px; color: var(--text); font-weight: 600; }
.compass-comparison figcaption { color: var(--text-dim); font-size: 12px; line-height: 1.6; margin-top: 12px; }
@media (min-width: 1140px) { .compass-comparison { width: 1060px; margin-left: calc((100% - 1060px) / 2); } }
</style>
<div class="chart-scroll" role="region" tabindex="0" aria-label="모델 비교 차트; 모든 열을 보려면 가로로 스크롤하세요">
<table>
<thead><tr><th scope="col">모델</th><th scope="col">매개변수</th><th scope="col">구조화 호출</th><th scope="col">엄격 정확 일치 액션</th><th scope="col">느슨한 툴 패밀리 일치</th><th scope="col">느슨한 일치율</th></tr></thead>
<tbody>
<tr><th scope="row">Qwen3.8-27B</th><td>27B</td><td>99<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:19.1011%"></i><b>17<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:43.8202%"></i><b>39<span class="denom"> / 89</span></b></span></td><td>43.8%</td></tr>
<tr class="compass"><th scope="row">WebBrain Compass Tiny v2<small>병합 BF16 · 신규</small></th><td>~2.6B</td><td>94<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:46.0674%"></i><b>41<span class="denom"> / 89</span></b></span></td><td>46.1%</td></tr>
<tr><th scope="row">Qwen3.5-4B</th><td>4B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:40.4494%"></i><b>36<span class="denom"> / 89</span></b></span></td><td>40.4%</td></tr>
<tr><th scope="row">Gemma 4 E4B</th><td>7.5B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:48.3146%"></i><b>43<span class="denom"> / 89</span></b></span></td><td>48.3%</td></tr>
<tr><th scope="row">Qwen3.6-35B-A3B</th><td>35B A3B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">Nanbeige4.2-3B</th><td>4.2B(보고값)</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:14.6067%"></i><b>13<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:41.5730%"></i><b>37<span class="denom"> / 89</span></b></span></td><td>41.6%</td></tr>
<tr><th scope="row">Gemma 4 12B QAT</th><td>12B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:13.4831%"></i><b>12<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
<tr><th scope="row">Qwen3.5-2B</th><td>2B</td><td>92<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:12.3596%"></i><b>11<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:31.4607%"></i><b>28<span class="denom"> / 89</span></b></span></td><td>31.5%</td></tr>
<tr class="base"><th scope="row">MiniCPM5-2B base<small>Compass Tiny v2의 기본 모델</small></th><td>~2.6B</td><td>96<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:10.1124%"></i><b>9<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:23.5955%"></i><b>21<span class="denom"> / 89</span></b></span></td><td>23.6%</td></tr>
<tr><th scope="row">Gemma 4 E2B</th><td>4.6B</td><td>74<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:8.9888%"></i><b>8<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:50.5618%"></i><b>45<span class="denom"> / 89</span></b></span></td><td>50.6%</td></tr>
<tr><th scope="row">WebBrain Compass Tiny v1</th><td>2.6B</td><td>81<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">LFM2.5-2.6B base</th><td>2.6B</td><td>80<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
</tbody>
</table>
</div>
<figcaption id="compass-chart-caption">첫 턴 프롬프트 100개, 채점된 다음 액션 시나리오 89개. 엄격 평가는 참조 툴과 인자를 요구합니다. 느슨한 평가는 이름만 일치하는 경우와 동등한 터미널 텍스트에도 점수를 부여합니다. 구조화 호출은 형식을 측정하며 정확도를 측정하지는 않습니다. 막대는 실행된 브라우저 작업 성공이 아니라 건수를 나타냅니다. 좁은 화면에서는 차트를 가로로 스크롤하세요.</figcaption>
</figure>

Compass Tiny v2는 이번 실행들에서 Qwen3.8-27B에 정확 일치 1건 뒤지고, 툴 패밀리 일치에서는 2건 앞서 있습니다 — 매개변수 수가 약 10분의 1인 데 나온 유망한 결과이지, 일반적으로 27B급 성능이라고 주장하는 것이 아닙니다.

## 다음 단계

[BF16 리서치 프리뷰](https://huggingface.co/webbrain-one/webbrain-compass-tiny-v2)는 Hugging Face에서 비공개입니다. ONNX 호환성 작업이 진행 중이며, 통합은 계획 단계일 뿐 아직 출시되지 않았습니다. 런타임 검사와 학습 데이터 라이선스 확인이 여전히 선결 조건입니다.

결과에는 [이전 비교](/blog/compact-tool-routing-models-compared), 저자가 별도로 진행한 MiniCPM5 기본 모델 실행, Compass Tiny v2의 [병합 BF16 실행과 저장된 결과](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/webbrain-compass-v2-bf16-20260910.md)가 함께 쓰였습니다. 백엔드와 정밀도가 다르므로 제어된 속도 비교가 아닙니다. 브라우저 작업은 실행하지 않았습니다. Compass Tiny v2는 잘못된 XML 응답 하나를 남겼고, 이전 어댑터 기준 느슨한 일치 목표(41 대 43)에 미치지 못했으므로 계속 실험 단계로 남습니다.

태그: #WebBrain #CompassTinyV2 #MiniCPM5 #ToolCalling #LocalAI
