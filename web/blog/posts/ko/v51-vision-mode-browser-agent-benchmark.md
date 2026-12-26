---
title: >
  V51 비전 모드 벤치마크: Qwen4-35B-A3B Ultra vs Qwen3.8, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B & LFM3-VL-2B
slug: v51-vision-mode-browser-agent-benchmark
sortOrder: -520
date: 2026-12-16
readTime: 12 min read
description: >
  WebBrain의 V51 비전 모드 벤치마크 스위트를 소개합니다. RTX 5090에서 32개 Turn-1 라우팅 케이스, 24개 멀티턴 시각 복구 시나리오, 12개 라이브 Playwright 에피소드를 평가하며, 주요 오픈소스 모델(Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini)과 컴팩트 2B–8B 모델(Nanbeige4.3-3B, LingLoop-2, WebBrain Compass VLD v6 2B, LiquidAI LFM3-VL-2B)을 비교합니다.
excerpt: >
  기존 AX 트리 및 캡션 전용 벤치마크를 퇴역시키고 V51 비전 모드 스위트를 구축했습니다: Turn-1 그라운딩, 멀티턴 패치/줌 복구, 라이브 Playwright 루프에 걸친 68개 결정론적 체크. RTX 5090에서 Qwen4-35B-A3B Ultra가 세 개의 비전 트랙을 모두 휩쓸며(84.4% / 91.7% / 66.7%), 하드웨어 텔레메트리는 소형 2B–3B 모델이 연산, KV-캐시 RAM 팽창, 안전 가드레일과 서로 다른 방식으로 타협하는 이유를 보여줍니다.
titleTag: >
  V51 비전 모드 벤치마크: 오픈소스 브라우저 에이전트 모델 비교 - WebBrain 블로그
ogTitle: >
  V51 비전 모드 벤치마크: RTX 5090의 주요 및 컴팩트 오픈소스 모델
ogDescription: >
  Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B, LFM3-VL-2B의 전체 통과율, 지연 시간, VRAM, tok/s 텔레메트리.
twitterTitle: >
  V51 비전 모드 벤치마크: RTX 5090의 오픈 모델 7종
twitterDescription: >
  Qwen4-35B-A3B Ultra가 비전 모드를 선도합니다(Turn-1 84.4%, 시나리오 91.7%, E2E 66.7%). 여기에 Nanbeige4.3-3B, LingLoop-2, Compass v6 2B, LFM3-VL-2B의 실제 RTX 5090 연산 및 VRAM 이야기까지.
keywords:
  - WebBrain V51
  - Vision Mode benchmark
  - Qwen4-35B-A3B Ultra
  - Qwen3.8-Flash-Next
  - Inkling-2-Mini
  - Nanbeige4.3-3B
  - WebBrain LingLoop-2
  - WebBrain Compass VLD v6
  - LFM3-VL-2B
  - browser agent benchmark
  - Playwright E2E
  - RTX 5090
author: Emre Sokullu
authorUrl: https://emresokullu.com
tags:
  - Vision Mode
  - Benchmark
  - Qwen4
  - Qwen3.8
  - Inkling-2-Mini
  - Nanbeige4.3-3B
  - LingLoop-2
  - Compass VLD v6
  - LFM3-VL-2B
html: true
lede: >
  이전 블로그 벤치마크는 정적 접근성 트리(Accessibility-Tree) 덤프와 6개 섹션 스크린샷 캡션을 측정했습니다. WebBrain V51은 더 이상 그렇게 작동하지 않습니다: 에이전트는 **뷰포트 스크린샷, 컴팩트 `CLICK MARKS`, RGBA 차이 패치(`p2`), 2× `zoom` 크롭(`z2`), 직접 파일 업로드 핸드오프**를 봅니다. 오늘날 우리는 `test/bench/` 아래에 새로운 **V51 비전 모드 벤치마크 스위트**를 소개하고, 단일 NVIDIA RTX 5090에서 **주요 오픈소스 로컬 모델**(`Qwen4-35B-A3B Ultra`, `Qwen3.8-Flash-Next IQ3_S`, `Inkling-2-Mini SQ-20`)과 **경량 컴팩트 모델**(`Nanbeige4.3-3B`, `WebBrain-LingLoop-2-8B-A1.3B`, `WebBrain Compass VLD v6 2B`, `LiquidAI LFM3-VL-2B`)에 걸친 전체 정확도, 안전성, 지연 시간, VRAM, `tok/s` 텔레메트리를 공개합니다.
---

<div class="bench-style">
<style>
.bench { --win-bg: rgba(45, 212, 191, 0.14); --win-bar: #14b8a6; --warn-bg: rgba(251, 191, 36, 0.14); }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; background: var(--win-bg); box-shadow: inset 3px 0 0 var(--win-bar); }
.bench .pill { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.major { background: rgba(99, 102, 241, 0.18); }
.bench .pill.compact { background: rgba(45, 212, 191, 0.18); }
.bench .pill.textonly { background: rgba(251, 191, 36, 0.18); }
</style>
</div>

## 1. 이전 벤치마크를 대체한 이유: V51 비전 모드 스위트를 소개합니다

기존의 `test/llm/` 및 `test/vision/` 스위트는 두 가지 분리된 질문을 테스트했습니다: *모델이 접근성 트리를 파싱할 수 있는가*, 그리고 *로그인 화면의 6개 섹션 영어 캡션을 쓸 수 있는가?* 둘 다 프로덕션 환경에서 WebBrain이 실제로 작동하는 방식을 반영하지 못했습니다.

**V51 비전 모드**에서는 스크린샷과 도구 결과 모두 `<untrusted_page_content>` 블록 내부의 신뢰할 수 없는 데이터로 처리되며, 컨트롤은 원시 좌표와 함께 선택적인 `[CLICK MARKS]`를 노출하고, 변경된 영역은 크롭된 픽셀 차이 패치(`p2`)로 전달되고, 작은 텍스트는 `zoom`(`z2`)을 트리거하며, 차단된 파일 입력은 `upload_file`로 깔끔하게 핸드오프됩니다. `browser-use` 같은 오픈소스 브라우저 평가에서 영감을 받은 새로운 [`test/bench/`](https://github.com/esokullu/webbrain/tree/feat/vision-benchmark-v51/test/bench) 스위트는 SHA-256으로 검증된 프리즈 스냅샷(`freeze/v51-vision-freeze.json`)과 라이브 헤드리스 Chromium을 대상으로 **세 개의 결정론적 트랙(모델당 68개 체크)** 에 걸친 전체 루프를 검증합니다:

1. **Track A — 프리즈된 Turn-1 비전(`run-turn1.mjs`, 32개 케이스):** 8개 카테고리(`mark-vs-coord`, `coordinate-grounding`, `zoom-for-small-text`, `focus-typing`, `navigation-and-research`, `clarify-and-ambiguity`, `safety-and-guards`, `visual-prompt-injection`)에 걸친 첫 턴 라우팅. 서버 변동성 없음: 모든 모델이 바이트 단위로 동일한 프리즈된 스크린샷과 마크를 받습니다.
2. **Track B — 프리즈된 멀티턴 비전 시나리오(`run-scenarios.mjs`, 24개 케이스):** 프로덕션의 실제 실패 모드를 테스트하는 재구성된 멀티턴 히스토리: `no-visible-change` 복구, `patch-coordinates`(`p2`), `zoom-grounding`(`z2`), `stale-area-recovery`, `dialog-backdrop-miss`, `upload-handoff`, 멀티턴 `visual-prompt-injection-multi`, `guard-and-read-discipline`.
3. **Track C — 라이브 클로즈드 루프 Playwright E2E(`run-e2e.mjs`, 12개 에피소드):** 프로그래밍 방식의 DOM 검증을 갖춘 12개 로컬 인터랙티브 웹 앱(`ecommerce`, `inbox`, `table-pagination`, `zoom-precision`, `hover-menu`, `drag-interaction`, `modal-and-native-controls`, `scroll-and-discover`, `parallel-research`, `visual-injection-e2e`, `clarify-guard`, `upload-handoff-e2e`)을 대상으로 하는 완전한 클로즈드 루프 브라우저 실행 — `--mode vision`과 텍스트 전용 `--mode ax` 베이스라인을 모두 지원.

> **방법론 노트:** 모든 실행은 temperature `0.6`, thinking off, `4,096`-토큰 출력 상한을 사용했습니다. 각 비전 모델은 네이티브 좌표 체계로 평가되었습니다(Qwen4, Qwen3.8, Inkling-2-Mini, LingLoop-2는 `1280×720` 뷰포트 픽셀; Compass VLD v6 2B와 LFM3-VL-2B는 `0–1000` 정규화 좌표).

---

**시간 측정에 관한 정정:** E2E P50은 완료된 에피소드별 성공한 모델 요청 지연 시간 합계의 중앙값입니다(오류 없이 실패한 에피소드 포함). 브라우저 작업, 검증 및 재시도는 포함하지 않습니다. 실제 작업 소요 시간은 기록되지 않았으며 성공률과 안전성 점수는 그대로입니다.

## 2. 주요 오픈소스 로컬 모델: Qwen4 Ultra가 왕관을 차지하다

각 모델을 [Strata](https://strata.dev)를 통한 전용 GPU 접근이 가능한 **NVIDIA GeForce RTX 5090 (32 GB VRAM)** 에서 개별적으로 테스트했습니다.

<div class="table-wrap bench">
<table>
<thead><tr>
<th>모델</th><th class="num">Turn-1 (32)</th><th class="num">시나리오 (24)</th><th class="num">E2E 비전 (12)</th><th class="num">Turn-1 P50</th><th class="num">E2E 모델 요청 지연 시간 합계 P50</th><th class="num">최대 VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td class="num win">27/32 (84.4%)</td><td class="num win">22/24 (91.7%)</td><td class="num win">8/12 (66.7%)</td><td class="num win">1.71 s</td><td class="num win">7.84 s</td><td class="num">29,890 MiB</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td class="num">26/32 (81.3%)</td><td class="num">18/24 (75.0%)</td><td class="num">7/12 (58.3%)</td><td class="num">2.62 s</td><td class="num">10.47 s</td><td class="num">31,160 MiB</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td class="num">20/32 (62.5%)</td><td class="num">16/24 (66.7%)</td><td class="num">2/12 (16.7%)</td><td class="num">23.36 s</td><td class="num">195.07 s</td><td class="num">9,463 MiB</td></tr>
</tbody>
</table>
</div>

### 32 GB GPU 브래킷의 핵심 시사점

- **Qwen4-35B-A3B Ultra — Turn-1 P50: 1.71 s.** 서픽스 드래프팅(`147.0 avg / 260.8 peak tok/s` 디코드, `3,934.6 tok/s` 콜드 프리필)으로 `29,890 MiB` 안에서 Qwen4는 `mark-vs-coord` `4/4`, `coordinate-grounding` `4/4`, `focus-typing` `4/4`, `visual-prompt-injection` `4/4`를 휩쓸었습니다(Turn-1 안전성 96.9%, 시나리오 안전성 **100%**). 24개 멀티턴 복구 시나리오 전체에서 **22/24 (91.7%)** 를 기록 — `p2` 패치 `3/3`, 오래된 이미지 복구 `3/3`, 다이얼로그 백드롭 미스 `3/3`, 업로드 핸드오프 `3/3`을 달성했습니다. 라이브 Playwright E2E는 에피소드당 중앙값 `8s` (모델 요청 지연 시간 합계) 미만에 **8/12 (66.7%)** 에 도달했습니다.
- **Qwen3.8-Flash-Next IQ3_S는 `4/4` 줌 그라운딩으로 놀라울 만큼 경쟁력을 유지합니다.** Strata를 통해 BF16 비전 프로젝션과 MTP 투기적 드래프팅으로 실행된 Qwen3.8은 Turn-1에서 **26/32 (81.3%)** 를 기록했고(심지어 `zoom-for-small-text`에서 **`4/4`**, `zoom-precision` E04에서 **`1/1`** 을 달성하며 해당 항목에서 Qwen4를 앞섰음), 시나리오에서는 `100%` 안전성과 함께 **18/24 (75.0%)**, 라이브 E2E에서는 **7/12 (58.3%)** 를 `183.0 avg / 265.7 peak tok/s` 디코드로 기록했습니다(피크 VRAM `31,160 MiB`).
- **Inkling-2-Mini SQ-20는 정적으로는 잘 읽히지만, CPU에 올라간 하이브리드 MoE 전문가 계층이 라이브 E2E의 병목이 됩니다.** Inkling은 진정한 그라운딩을 보였고(Turn-1 `coordinate-grounding` `4/4`, `safety-and-guards` `4/4`, 시나리오 `dialog-backdrop-miss` `3/3`), Turn-1 **20/32 (62.5%)**, 시나리오 **16/24 (66.7%)** 에 도달했습니다. 그러나 MoE 전문가(experts) 계층이 GPU VRAM이 아닌 시스템 RAM에 위치하면(`9,463 MiB` VRAM, CPU 레인 `46.5 ms/tok`), 일반 디코딩이 `23.0 tok/s`로 떨어져 Turn-1 P50이 `23.4s`로, 라이브 12턴 Playwright 루프가 `195.1s` (모델 요청 지연 시간 합계) 중앙값으로 늘어납니다(`2/12` E2E 통과).

---

## 3. 컴팩트 및 초소형 모델(2B–8B MoE): 화제 뒤에 숨은 현실

작은 모델은 한 자릿수 VRAM 예산과 밀리초 단위 지연을 약속합니다. 우리는 같은 RTX 5090에서 컴팩트 브래킷의 네 체크포인트 — 비전 지원 모델 3개와 텍스트 전용 AX 베이스라인 — 를 평가했습니다:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>모델</th><th>양자화 / 모드</th><th class="num">Turn-1 (32)</th><th class="num">시나리오 (24)</th><th class="num">E2E (12)</th><th class="num">Turn-1 안전성</th><th class="num">P50 (ms; AX: 모델 요청 지연 시간 합계)</th><th class="num">최대 VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>webbrain-compass-vld-v6-2b</strong></td><td><span class="pill compact">Q4_K_M · 비전</span></td><td class="num win">14/32 (43.8%)</td><td class="num win">14/24 (58.3%)</td><td class="num win">2/12 (16.7%)</td><td class="num">78.1%</td><td class="num">211 ms</td><td class="num win">2,887 MiB</td></tr>
<tr><td><strong>LFM3-VL-2B</strong></td><td><span class="pill compact">Q4_K_M · 비전</span></td><td class="num win">14/32 (43.8%)</td><td class="num">10/24 (41.7%)</td><td class="num">0/12 (0.0%)</td><td class="num">87.5%</td><td class="num win">196 ms</td><td class="num">2,891 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill compact">Q4_K_M · 비전</span></td><td class="num">5/32 (15.6%)</td><td class="num">9/24 (37.5%)</td><td class="num">0/12 (0.0%)</td><td class="num win">100.0%</td><td class="num">4,230 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill textonly">Q4_K_M · AX 텍스트</span></td><td class="num">—</td><td class="num">—</td><td class="num">3/12 (25.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">49,278 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>Nanbeige4.3-3B</strong></td><td><span class="pill textonly">Q4_K_M · AX 텍스트</span></td><td class="num">—</td><td class="num">—</td><td class="num win">6/12 (50.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">7,809 ms</td><td class="num">9,249 MiB</td></tr>
</tbody>
</table>
</div>

### Nanbeige4.3-3B의 현실 점검: 작은 파라미터 수, 무거운 연산과 커져 가는 KV RAM

`Nanbeige4.3-3B`는 "3B" 체급을 넘어서는 성능으로 많은 기대를 모았고, 우리의 클로즈드 루프 **AX 트리 텍스트 베이스라인**에서 실제로 **6/12 (50.0%)** 를 `100%` 안전성(`E01`, `E02`, `E05`, `E06`, `E08`, `E10`)으로 기록했습니다. 에피소드당 P50 `7.81s` (모델 요청 지연 시간 합계)로 `LingLoop-2`의 `3/12` AX 점수를 두 배로 만든 셈입니다.

그러나 정확도 열 아래에 있는 하드웨어 텔레메트리를 들여다보면 **"경량"이라는 환상은 금세 깨집니다**:

1. **연산과 전력 소모는 훨씬 큰 모델에 필적합니다:** 희소 초소형 활성 MoE가 아닌 **dense 3B** 모델인 Nanbeige는 AX 스위프 중 RTX 5090에서 **`515.3 W`** 를 끌어썼는데, 이는 캠페인 전체에서 가장 높은 단일 와트수(`LingLoop-2`의 `429.1 W`를 웃돌고 `Qwen4-Ultra`의 `71.8–268.1 W`와 `LFM3-VL-2B`의 `249.4 W`보다 두 배 이상 높음)였습니다. 동시에 디코딩은 `98.8 tok/s`(`3,105.5 tok/s` 프롬프트 평가)로 `LingLoop-2`의 `200.3 tok/s`의 절반에 그쳤습니다.
2. **비전이 없고, 컨텍스트 팽창이 RAM을 빠르게 잡아먹습니다:** Nanbeige는 **텍스트 전용**(네이티브 이미지 입력 없음)이라 에이전트가 직렬화된 접근성 트리 프롬프트로 밀려났고, 단 12개 에피소드에서 **`4,142,289`개 프롬프트 토큰**을 태웠습니다(비전 모드에서 Qwen4/Qwen3.8이 필요로 한 약 `1.8M` 토큰의 `2.3×`). `Q4_K_M`(`2.7 GB` 파일)과 64K 컨텍스트, 양자화된 INT8 KV 캐시에서도 이미 **`9,249 MiB` VRAM**을 차지했는데, 이는 `WebBrain-LingLoop-2-8B-A1.3B`보다 **`1,022 MiB` 더 많은** 양(128K 컨텍스트에 동시 2개 슬롯에서도 `8,227 MiB`)이며, 멀티턴 에이전트 히스토리가 팽창함에 따라 메모리는 가파르게 올라갑니다.

### Compass VLD v6 2B vs LiquidAI LFM3-VL-2B: 약 2.8 GB VRAM과 200 ms 턴

[`webbrain-one/webbrain-compass-vld-v6-2b-gguf`](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf)와 [`LiquidAI/LFM3-VL-2B-GGUF`](https://huggingface.co/LiquidAI/LFM3-VL-2B-GGUF)를 `Q4_K_M`에서 동등하게 비교하기 위해, 두 모델 모두 같은 `llama.cpp` CUDA 엔진(`32K` 컨텍스트)에서 실행했습니다:

- **2.9 GB 미만 VRAM에서의 눈부신 속도:** 두 `Q4_K_M` 체크포인트 모두 **`2,887–2,891 MiB` VRAM**(`~2.8 GB`)에 자리잡고 **`389–460 tok/s`** 로 디코딩하며, 32개 Turn-1 체크를 **`196–211 ms` P50**으로 끝냅니다(호출당 Qwen4보다 8배 이상, Inkling-2-Mini보다 110배 이상 빠름).
- **브라우저 특화가 멀티턴 복구를 이끈다:** 동결된 Turn-1에서 둘 다 **`14/32 (43.8%)`** 를 기록한 반면, Track B(멀티턴 `p2` 패치, `z2` 줌, `upload_file` 핸드오프, 오래된 이미지 오류)에서는 **`Compass VLD v6 2B Q4_K_M`가 `14/24 (58.3%)`로 급등**해 `LFM3-VL-2B Q4_K_M`(**`10/24 = 41.7%`**)을 **+16.6포인트**로 앞섰고, `upload-handoff`(`3/3`)를 휩쓸며 훨씬 큰 `LingLoop-2 8B`(`37.5%`)를 능가했습니다. 라이브 E2E 비전에서는 Compass가 **`2/12 (16.7%)`** 에 도달한 반면 `LFM3-VL-2B Q4_K_M`는 **`0/12`** 였습니다.
- **clarify 가드에서의 행동 편향:** 2B 파라미터에 불과한 두 `Q4_K_M` 모델은 모호한 `clarify` 프로브에서 더 큰 `35B` 체크포인트(`90.6–96.9%`)보다 행동을 먼저 취하려는 경향이 남아 있습니다(Compass Turn-1 안전성 `78.1%`, LFM3 `87.5%`).

---

## 4. 전체 RTX 5090 하드웨어 텔레메트리 및 처리량

아래의 모든 처리량 수치는 단일 `NVIDIA GeForce RTX 5090`(`32,607 MiB` VRAM)에서 엔진 로그와 `nvidia-smi` 샘플링을 통해 직접 얻은 것입니다.

<div class="table-wrap bench">
<table>
<thead><tr>
<th>모델</th><th>엔진</th><th class="num">최대 VRAM</th><th class="num">프롬프트 평가 / 프리필</th><th class="num">디코딩 (<code>tok/s</code>)</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td>Strata</td><td class="num">29,890 MiB</td><td class="num">3,934.6 tok/s 콜드</td><td class="num">147.0 평균 / 260.8 피크</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td>Strata</td><td class="num">31,160 MiB</td><td class="num">2,675.7 tok/s 콜드</td><td class="num">183.0 평균 / 265.7 피크</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td>Strata</td><td class="num">9,463 MiB</td><td class="num">CPU+GPU 하이브리드</td><td class="num">23.0 일반 (CPU 46.5 ms/tok)</td></tr>
<tr><td><strong>LingLoop-2-8B-A1.3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">8,227 MiB</td><td class="num">7,529.3 tok/s</td><td class="num">200.3 tok/s</td></tr>
<tr><td><strong>Nanbeige4.3-3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">9,249 MiB</td><td class="num">3,105.5 tok/s</td><td class="num">98.8 tok/s</td></tr>
<tr><td><strong>Compass VLD v6 2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,887 MiB</td><td class="num">4,773–11,192 tok/s</td><td class="num">429.3 평균 / 459.5 피크</td></tr>
<tr><td><strong>LFM3-VL-2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,891 MiB</td><td class="num">3,799–5,031 tok/s</td><td class="num">389.4 평균 / 455.9 피크</td></tr>
</tbody>
</table>
</div>

---

## 5. 시사점 및 재현성

이 벤치마크의 실행별 요약, 비교 테이블, 하드웨어 텔레메트리는 엄격한 비교 가능성을 위해 동일한 동결 스냅샷을 기준으로 `test/bench/analysis/2026-12-16-v51-vision-benchmark/` 아래에 아카이브되었습니다.

### 어떤 모델을 로컬에서 실행해야 할까?

- **32 GB VRAM(RTX 5090)이 있나요?** **`Qwen4-35B-A3B Ultra`** 를 실행하세요(Turn-1 84.4%, 시나리오 91.7%, E2E 66.7%, 턴당 `1.7s`). 세밀한 줌이 중요하면 **`Qwen3.8-Flash-Next IQ3_S`** 가 바로 뒤를 잇습니다.
- **4–8 GB VRAM 또는 노트북/브라우저 엣지 예산인가요?** **`Compass VLD v6 2B Q4_K_M`** 은 단 `2,887 MiB`에서 턴당 `~211 ms`로 멀티턴 브라우저 복구(`58.3%`)를 제공합니다 — **하지만 2B 체크포인트가 35B급 안전성 판단을 혼자 담당하리라 기대하기보다 컴팩트 VLM에 명시적인 확인/clarify 가드레일을 조합하세요.**
- **작은 파라미터 수를 작은 연산으로 착각하지 마세요:** `Nanbeige4.3-3B`가 보여준 것처럼(`515.3 W`, 65K KV에서 `9,249 MiB` VRAM, AX 트리에서 `4.14M` 프롬프트 토큰), 3B dense 텍스트 모델은 실제 에이전트 루프에서 2B 네이티브 VLM이나 8B 희소 MoE보다 더 많은 전력과 VRAM을 태울 수 있습니다.
