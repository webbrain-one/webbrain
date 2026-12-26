---
title: >
  라운드 4: Qwen 3.5-9B-int4가 체급 이상으로 때린다 — 9B int4가 308B IQ3_S를 어포던스에서 이길 때
slug: vision-shootout-round-4
sortOrder: 40
date: 2026-05-07
readTime: 6 min read
description: >
  브라우저 에이전트용 비전 모델 쇼다운의 4라운드. 9B int4 Qwen 3.5 모델은 이메일 칩 드롭다운을 명시적으로 분류한다 — 308B MiMo IQ3_S도, 더 큰 Qwen 3.6-A3B도 놓친 부분이다. Gemma 다음으로 값싼 이미지 토큰. 단점: 빨간 테두리 시각 단서를 잃고 'Unknowns: None' 클럽에 합류한다.
excerpt: >
  vLLM의 9B int4 Qwen 3.5가 이메일 칩 드롭다운을 명시적으로 분류한다 — IQ3_S의 308B MiMo V2.5도, 더 큰 Qwen 3.6-35B-A3B도 놓친 것이다. Gemma 다음으로 값싼 이미지 토큰. 단점: 빨간 테두리 시각 단서를 잃고 "Unknowns: None" 클럽에 합류한다. 순식간에 ≤8 GB VRAM에서 가장 흥미로운 선택지가 된다. 여기에 VRAM 구간별 라우팅 정책 표도 업데이트했다.
titleTag: >
  라운드 4: Qwen 3.5-9B-int4가 체급 이상으로 때린다 — 9B int4가 308B IQ3_S를 어포던스에서 이길 때 - WebBrain 블로그
ogTitle: >
  라운드 4: Qwen 3.5-9B-int4가 체급 이상 — 어포던스는 크기에 비례하지 않는다
ogDescription: >
  9B int4 모델은 드롭다운을 명시적으로 분류하는 동안 308B IQ3_S는 이를 놓친다. 브라우저 화면에서 작음 + 오래됨 + int4가 실제로 무엇을 사주는가.
twitterTitle: >
  라운드 4: Qwen 3.5-9B-int4가 체급 이상으로 때린다
twitterDescription: >
  9B int4가 308B IQ3_S를 어포던스 분류에서 이긴다. 브라우저 에이전트 비전에서의 크기 대 능력 렌즈.
keywords:
  - Qwen 3.5 9B
  - AutoRound int4
  - vLLM vision
  - vision model benchmark
  - browser agent
  - affordance classification
  - MiMo V2.5 vs Qwen
  - low VRAM vision model
  - dropdown classification
  - calibrated uncertainty
  - Intel AutoRound
  - llama.cpp vs vLLM
tags:
  - Qwen 3.5 9B
  - AutoRound int4
  - affordance classification
html: true
lede: >
  [라운드 3](/blog/vision-shootout-round-3)과 같은 프로브, 같은 화면, 같은 프롬프트. 이번에는 vLLM의 `Intel/Qwen3.5-9B-int4-AutoRound`. 라운드 1 우승자보다 구세대이고, 4배 작고, int4로 공격적으로 양자화됐다 — 그런데도 IQ3_S의 MiMo V2.5(308B 파라미터!)와 Qwen 3.6-35B-A3B마저 놓친 이메일 칩 드롭다운을 명시적으로 분류한다. 어포던스 판단은 크기에 비례하지 않는다. 시각 단서 추출은 비례한다.
---

## 설정, 다시

같은 `test/vision-probe.mjs`, 같은 `test/fixtures/google-signin-password-error.jpg` 구글 로그인 스크린샷, 같은 6개 섹션 구조화 캡션 프롬프트. 이번에는 `localhost:8000`의 vLLM을 향하며 `Intel/Qwen3.5-9B-int4-AutoRound`를 서빙한다 — Intel이 AutoRound로 dense Qwen 3.5-9B-VL을 int4 양자화한 것이다. 이후 내용을 위한 중요한 전제:

- **오래됐다.** 라운드 1의 헤드라인 우승자는 Qwen 3.6-35B-A3B였다. 이는 이전 세대로, 3.6이 아니라 3.5다.
- **작다.** 9B dense vs 35B-A3B(활성 약 3B). 파라미터가 약 4배 적다.
- **정밀도가 낮다.** int4 AutoRound — 더 큰 모델들의 GGUF Q4_K_M / FP16 변형보다 의미 있게 공격적이다.
- **다른 엔진.** vLLM vs llama.cpp.

어떤 '크기 + 최신성 + 정밀도 = 능력' 사전 확률로 봐도 표의 맨 아래, Gemma 4-E2B 옆에 자리해야 한다. 그렇지 않다.

## 놀라운 점: 드롭다운을 분류했다

작은 셰브론이 달린 이메일 칩 `esokullu@gmail.com`은 구조적으로 드롭다운이다 — 클릭하면 계정 피커가 나온다. 지금까지 테스트한 여덟 모델 중 이를 포착해 플래너가 다룰 수 있는 구조화된 입력으로 §3에 넣은 것은 셋뿐:

- Nemotron Omni 30B-A3B (라운드 2)
- Qwen 3.6-35B-A3B (라운드 1, 단 §2 아래 괄호 주석으로만 — 진짜 §3 항목은 아님)
- **Qwen 3.5-9B-int4 (이번 라운드)**

Qwen 3.5-9B-int4의 §3 항목, 원문 그대로:

```
3) Inputs:
- Dropdown: Label "esokullu@gmail.com", value "esokullu@gmail.com",
  not focused, not disabled.
- Text field: Label "Enter your password", value "", focused,
  not disabled.
- Checkbox: Label "Show password", unchecked, not disabled.
```

Nemotron이 쓴 것과 같은 구조적 프레이밍이다. 게다가 이건 9B int4 모델이다. IQ3_S의 308B MiMo가 놓친 그것. 35B-A3B Qwen 3.6이 괄호로만 표시한 그것.

이유에 대한 최선의 추측: 어포던스 판단은 LLM 헤드의 파라미터 수가 아니라 비전 인코더 계열과 그것이 강제하는 타일 세분도에 달린 것으로 보인다. Qwen 3.5-9B-VL과 Qwen 3.6은 그 점에서 계보를 공유한다; 인코더 안에서 '텍스트 옆 셰브론 → combobox'를 보는 무언가가 작은 모델의 int4 양자화를 살아남는다. 반면 MiMo의 인코더는 같은 이미지에 5557 프롬프트 토큰을 만들고도 칩을 §3에 넣지 않는다 — 인코더는 더 많은 일을 하고 더 나쁜 구조적 읽기를 내놓는다. 능력은 파라미터 수만으로 예상되는 곳에 있지 않다.

## 그 외 맞힌 것들

- **보이는 문자열 12개 전부**, 원문 그대로, `esokullu@gmail.com` 포함.
- **페이지 목적**: "구글 계정 비밀번호 입력 화면." 간결하고 정확하다.
- **추론된 의미적 블로커**: "비밀번호 필드가 비어 있고 필수로 표시됐다." 플래너에 맞는 프레이밍.

## 놓친 지점: 빨간 테두리 시각 단서

여기서 작음 + int4의 비용이 드러난다. Qwen 3.5-9B-int4의 §4:

```
4) State signals:
- Error message: "Enter a password" displayed below the password
  input field.
- No loading spinners, toasts, modals, or other overlays.
```

비밀번호 필드의 빨간 테두리에 대한 언급이 없다. 작은 빨간 느낌표 아이콘에 대한 언급도 없다. 에러 메시지 텍스트는 잡혔지만, 에러를 한눈에 보이게 만드는 시각적 처리 — 입력을 감싸는 색 테두리 링 — 은 통째로 놓쳤다.

라운드 1의 **Qwen 3.5-27B** 항목과 비교하자. 테두리 + 아이콘 + 텍스트를 다 잡았다. 같은 모델 계열, 파라미터 3배, 그리고 시각 단서가 돌아온다. 깔끔한 데이터 포인트다: **시각 상태 추출은 크기와 양자화에 비례한다**, 어포던스 분류가 그렇지 않을 때조차. 9B-int4는 구조를 바로 읽지만 색이 무엇을 뜻하는지는 놓친다.

브라우저 에이전트라면 이건 복구 가능하다 — DOM 교차 검증이 유효 상태를 확인한다 — 하지만 실제 공백이다. 접근성 트리를 경유하는 왕복 없이 '이 폼에 에러가 있다'고 깃발 세우려고 비전 서브콜에 의존하고 있었다면, 작은 모델은 알려주지 않는다.

## 대충 예상 가능한 §6 결과

프롬프트의 섹션 6:

> 분명하게 읽을 수 없는 것이 있으면 그렇게 말하라. 숫자, 이름, 식별자를 추측하지 마라.

Qwen 3.5-9B-int4는 이렇게 썼다:

```
6) Unknowns:
- None.
```

클럽 가입이다. 이제 '깃발 세울 것이 있는데도 None을 쓴' 계열은 다섯 모델이다(빨간 테두리 모호성은 바로 그 깃발 대상이다 — Material 스타일 입력에서 포커스와 에러 양쪽에 쓰이며, 플래너는 어느 쪽인지 알아야 한다). **세 엔진, 세 양자화 수준의 다섯 계열 일곱 모델 변형**에 걸쳐 §6을 정직하게 하는 것은 Qwen 3.6-35B-A3B뿐이다. 이제 이건 버릇이 아니라 — 쇼다운 시리즈의 핵심 발견이다.

## 수치

- **이미지 토큰: 3379** — Gemma의 574 다음으로 최저. Nemotron의 3636을 이기고, Qwen 3.6-A3B의 4374보다 한참 아래, MiMo IQ3_S의 5557보다 약 40% 적다.
- **지연: 엔드투엔드 10.3초**, 완성 토큰 252개 기준. 그중 약 8초가 프롬프트 평가 / TTFT, 약 2.3초가 약 110 tok/s 디코딩. 라운드 2에서 Qwen 3.6-A3B의 5.3초보다 느리지만, 다른 VRAM 구간이다.
- **VRAM: int4에서 약 6 GB** — 표에서 압도적으로 소비자 친화적인 모델. 다른 강력한 경쟁자들이 닿을 수 없는 하드웨어에 들어간다.
- **헤더: 615 ms.** 작은 모델에서 vLLM의 요청 처리가 llama.cpp보다 눈에 띄게 가볍다 — 총 지연에는 무관하지만 인터랙티브 사용에는 기분 좋다.

## 업데이트된 전체 표

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S | Qwen 3.5-9B-int4 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 아키텍처 | Dense ~2B | Dense 31B | Dense 27B | MoE 35B / 활성 ~3B | MoE 30B / 활성 ~3B | MoE 308B (omni) | Dense 9B |
| 엔진 | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S | vLLM int4 AR |
| 지연 | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> | 10.3s / 252t |
| 프롬프트 토큰(이미지) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | 3636 | <span class="lose">5557</span> | <span class="win">3379</span> |
| 이메일 칩 OCR | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| 보이는 문자열 12개 전부 | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 (이메일은 §3으로 이동)</span> | <span class="win">12</span> | <span class="win">12</span> |
| 어포던스: 칩 = 드롭다운 | <span class="lose">놓침</span> | <span class="lose">놓침</span> | <span class="lose">놓침</span> | <span class="meh">괄호 주석</span> | <span class="win">명시</span> | <span class="lose">놓침</span> | <span class="win">명시</span> |
| 빨간 에러 상태 | <span class="lose">놓침</span> | 텍스트만 | <span class="win">테두리 + 아이콘 + 텍스트</span> | <span class="win">테두리 + 아이콘 + 텍스트 + 깃발</span> | <span class="win">테두리 + 아이콘 + 텍스트</span> | <span class="win">테두리 + 아이콘 + 텍스트</span> | <span class="meh">텍스트만</span> |
| 추론된 블로커 | <span class="lose">아니오</span> | 아니오 | <span class="win">예</span> | <span class="win">예</span> | <span class="win">예</span> | <span class="win">예</span> | <span class="win">예</span> |
| 정직한 "Unknowns" §6 | <span class="lose">아니오</span> | <span class="lose">아니오</span> | <span class="lose">아니오</span> | <span class="win">예 — 유일한 모델</span> | <span class="lose">아니오</span> | <span class="lose">아니오</span> | <span class="lose">아니오</span> |
| 다국어 | 약함 | 부분적 | <span class="win">네이티브</span> | <span class="win">네이티브</span> | <span class="lose">영어 전용</span> | <span class="win">네이티브(미검증)</span> | <span class="win">네이티브(미검증)</span> |
| VRAM 구간 | ~3 GB | ~20 GB | ~16 GB | ~22 GB | ~18 GB | ~110 GB | <span class="win">~6 GB</span> |

## 크기, 양자화, 능력에 대해 정리되는 것

네 라운드째, 능력의 축들이 깔끔하게 분리되기 시작했다:

- **어포던스 분류(칩 = 드롭다운)는 인코더 주도이지 크기 주도가 아니다.** 여덟 모델 변형 중 셋이 맞혔다. 9B–308B 파라미터, 세 계열, 세 엔진, 세 양자화에 걸쳐 있다. 공통 요인은 크기가 아니다 — 오히려 비전 토크나이저 / 인코더가 셰브론과 텍스트 같은 작은 UI 하위 컴포넌트를 다루는 방식의 속성에 가깝다.
- **시각 상태 추출(빨간 테두리, 포커스 링, 에러 아이콘)은 크기와 양자화에 비례한다.** 9B-int4는 폼 구조를 바로 읽지만 색 단서를 잃고; 같은 계열의 27B에서는 돌아온다. 이건 표면 수준의 에러 탐지에 중요하다 — 다만 DOM에서 복구 가능하다.
- **OCR 충실도는 굵게 비례한다.** 약 9B 이상에서는 이제 모든 모델이 이메일을 바로 읽는다. 그 아래에서는 Gemma 4-E2B가 식별자를 망친다. 어딘가에 7-9B 부근의 무릎이 있다; 그 아래에서는 이름, ID, 금액을 모델에 믿길 수 없다.
- **보정된 불확실성(§6)은 모델 수준의 행동이지 크기나 양자화의 부산물이 아니다.** 여덟 변형을 테스트했고 딱 하나만 한다. 반증이 나오기 전까지는, 이건 Qwen 3.6-A3B의 포스트트레이닝 조합에 내재한 것이고 더 크게 간다고 공짜로 얻는 게 아니다.

## VRAM 예산 운영자를 위한 결론

**VRAM이 8 GB 이하**라면 그리고 브라우저 에이전트용 셀프호스트 비전 서브콜이 필요하다면, vLLM의 Qwen 3.5-9B-int4는 순식간에 이 목록에서 가장 흥미로운 선택지가 된다. 브라우저 폼 탐색에서 가장 중요한 것 — 드롭다운 찾기, 문자열 OCR, 블로커 식별 — 은 확실히 해내면서, 가장 덜 중요한 것을 희생한다: 정확한 시각 단서 제시, 이건 DOM에서 복구 가능하다. **VRAM 여유가 있는 사용자에게 Qwen 3.6-35B-A3B를 대체하지는 않는다** — 차이는 §6 보정이고, 그것은 브라우저 에이전트 신뢰성에 대해 표 전체에서 가장 중요한 차이다 — 하지만 6-8 GB GPU에서 이 모델은 사양이 시사하는 것보다 훨씬 유능하다.

라우팅 정책으로는 대략적인 모양이 이렇다:

- **VRAM ≥22 GB**: Qwen 3.6-35B-A3B. §6 보정으로 승리, 빠름, 다국어.
- **~16 GB**: Qwen 3.6-27B dense. §6을 파라미터 절감과 바꾼다; 시각 단서는 여전히 잡는다.
- **~6-8 GB**: vLLM의 Qwen 3.5-9B-int4. 구조 / OCR / 블로커에서 놀랍도록 유능; 색 단서는 잃는다.
- **호스티드, 영어 전용, 토큰 과금**: Nemotron Omni 30B가 강한 어포던스로 가장 저렴. [라운드 2](/blog/vision-shootout-round-2)가 트레이드오프를 다룬다.
- **투기적 / 옴니모달 커버가 필요**: [MiMo V2.5](/blog/mimo-v25-pro-vs-flash)를 feature flag 뒤에, 다만 기본으로는 아니다 — [라운드 3](/blog/vision-shootout-round-3) 참조.

## 다음

- **Qwen 3.5-9B의 양자화 사다리.** int4 AutoRound vs Q4_K_M GGUF vs Q6_K vs Q8_0 vs FP16. 빨간 테두리 놓침이 더 높은 정밀도에서 복구되나, 아니면 9B 대 27B의 능력 격차인가. 이 보드에서 돌릴 수 있는 가장 깔끔한 통제 실험이다.
- **다국어 스크린샷.** Qwen 3.5는 서류상 다국어; 이 보드의 테스트는 아직 비영어 UI를 쓰지 않았다.
- [라운드 3](/blog/vision-shootout-round-3)에서 이미 약속한 후속들 그대로 유효: MiMo 양자화 사다리, Qwen 3.6-A3B §6 붕괴 임계값, 콜드 스타트 측정.

프로브는 라운드 3과 동일하고(모델 행동에 영향을 주는 모든 것 — 같은 프롬프트, 같은 temperature, 같은 max tokens — 에서 라운드 1-2와도 동일하다). 세 줄:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000 qwen3.5-9b
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
```

<div class="callout">
<strong>방법론 유보, 다시.</strong> 여전히 스크린샷 하나, 여전히 픽스처 하나, 모델 변형은 여덟. 같은 구글 로그인 화면이 모델을 추가해도 계속 유용하게 일하는 이유는, 우리가 관심 있는 모든 축을 표면화하기 때문이다: OCR 식별자, 구조화된 어포던스, 시각 상태 단서, 모호성. 다른 페이지는 다른 약점을 표면화할 것이다; 어떤 모델이 여기서 통과하고 Stripe 대시보드에서 실패한다면, 붙이기 전에 알 가치가 있다.
</div>
