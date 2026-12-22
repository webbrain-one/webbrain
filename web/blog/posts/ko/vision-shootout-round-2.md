---
title: >
  2라운드: Nemotron Omni 30B vs Qwen 3.6 — 더 저렴한 이미지 토큰이 캘리브레이션된 불확실성을 이길 수 있을까?
slug: vision-shootout-round-2
sortOrder: 70
date: 2026-04-29
readTime: 8 min read
description: >
  브라우저 에이전트를 위한 비전 모델 벤치마킹 2라운드. NVIDIA의 Nemotron Omni 30B-A3B-Reasoning과 밀집형 Qwen 3.6-27B가 합류했으며, 그중 하나는 이미지당 17% 더 저렴하다. 실제 브라우저 에이전트 워크로드에서 무엇이 바뀌고 무엇이 그대로인지 측정한다.
excerpt: >
  브라우저 에이전트를 위한 비전 모델 벤치마킹 2라운드. NVIDIA의 Nemotron Omni 30B-A3B-Reasoning은 이미지당 17% 더 저렴하고 Qwen 3.6-35B-A3B보다 입력 분류를 더 잘하지만 — 캘리브레이션된 불확실성에서는 지고, 영어만 지원한다. 여기에 밀집형 Qwen 3.6-27B와의 맞대결이 셀프호스팅 비전에는 MoE가 올바른 아키텍처인지 설명한다.
titleTag: >
  2라운드: Nemotron Omni 30B vs Qwen 3.6 — 더 저렴한 이미지 토큰이 캘리브레이션된 불확실성을 이길 수 있을까? - WebBrain 블로그
ogTitle: >
  2라운드: Nemotron Omni 30B vs Qwen 3.6 — 브라우저 에이전트를 위한 비전 대결
ogDescription: >
  NVIDIA의 Nemotron Omni 30B는 이미지당 17% 더 저렴하고 입력 분류도 더 잘하지만 — 브라우저 에이전트에게 가장 중요한 한 축에서는 진다. 또한: 비영어 사용자에게는 어떤 모델이 승리하는가.
twitterTitle: >
  2라운드: Nemotron Omni 30B vs Qwen 3.6 비전 대결
twitterDescription: >
  저렴한 이미지 토큰 vs 캘리브레이션된 불확실성 — 그리고 승자를 결정하는 다국어 함정.
keywords:
  - Nemotron Omni 30B
  - Qwen 3.6 35B
  - Qwen 3.6 27B
  - vision model benchmark
  - browser agent
  - MoE vision model
  - calibrated uncertainty
  - vision encoder cost
  - NVFP4
  - llama.cpp
  - vLLM
  - A3B reasoning model
tags:
  - Nemotron Omni 30B
  - Qwen 3.6 35B
  - Qwen 3.6 27B
html: true
lede: >
  지난주 [4파 비전 모델 대결](/blog/vision-model-shootout)을 진행했고 Qwen 3.6 35B-A3B가 승리를 거뒀다. 이후 두 명의 새로운 출전자가 나타났다: NVIDIA의 **Nemotron Omni 30B-A3B-Reasoning**, 그리고 같은 모델 패밀리 내에서 MoE와 비교하기 위한 밀집형 **Qwen 3.6-27B**이다. Nemotron에는 Qwen에 대한 진정한 승리 두 가지가 있다 — 그리고 크게 지는 세 번째 축도 있다. 여기에 벤치마크를 건드리지도 않고 대부분의 독자에게 이 라운드의 승자를 결정하는 다국어 함정이 있다.
---

## 다시 보는 실험 설정

같은 프로브(리포지토리의 `test/vision-probe.mjs`), 같은 프롬프트(WebBrain의 비전 하위 호출이 사용하는 6개 섹션의 구조화된 캡션), 같은 이미지(포커스된 비밀번호 필드, 빨간 오류 테두리, 드롭다운 아포던스가 있는 작은 이메일 칩이 포함된 Google 로그인 화면). 프로브는 확장 프로그램의 비전 하위 호출이 보내는 것과 완전히 동일한 시스템 프롬프트, 사용자 메시지, 매개변수를 임의의 OpenAI 호환 엔드포인트로 보낸다.

1라운드를 놓쳤다면: 우리는 Gemma 4-E2B, Gemma 4-31B, Qwen 3.5-27B, Qwen 3.6-35B-A3B를 테스트했다. 가장 큰 발견은 Qwen 3.6의 MoE 변형이 모든 축에서 밀집형 27B를 이겼다는 것이다 — 같은 VRAM, 더 나은 품질, 더 낮은 지연. [1라운드는 여기](/blog/vision-model-shootout). 이 글은 그 위에 두 모델을 추가한다.

## 추론 억제라는 우회로, 그리고 숫자

Nemotron에 대한 첫 테스트: **18.4초**. 195개의 완료 토큰을 생성한 30B-A3B로는 이상하다. 프로브는 `chat_template_kwargs.enable_thinking: false` — Qwen 스타일의 게이트 — 를 설정하지만, Nemotron은 대신 `think: false`를 사용하므로 우리의 플래그는 무시되고 있었다. 모델이 구조화된 캡션을 내보내기 전에 조용히 추론하고 있었던 것이다.

두 키를 모두 추가하면(`enable_thinking: false` AND `think: false` — 서버는 알 수 없는 kwargs를 무시하므로 둘 다 넣는 것은 무해하다) **12.0초**로 떨어졌다. NVIDIA 문서에 따라 시스템 프롬프트 접두어로 `/no_think`도 시도했지만, kwarg 위에 사실상 아무 효과가 없었다. 리포지토리의 프로브는 이제 세 키를 모두(`enable_thinking`, `think`, DeepSeek 패밀리의 `thinking`) 보내므로, 향후 추론 모델들이 수동 수술 없이 제대로 동작할 가능성이 높아진다.

게이트를 올바르게 설정하자 비교는 대기 시간의 문제가 아니라 캡션 품질의 문제가 되었다. 여기서 흥미로운 지점이 나왔다.

## Nemotron이 더 잘하는 두 가지

### 1. 이미지당 Qwen 3.6-A3B보다 17% 저렴하다

같은 스크린샷의 프롬프트 토큰 수:

- Gemma 4-31B: **574**
- Nemotron Omni 30B: **3636**
- Qwen 3.6-35B-A3B: **4374** (Nemotron 대비 +20%)
- Qwen 3.6-27B dense: **5570** (Nemotron 대비 +53%)

비전 인코더 패밀리 자체가 완전히 다르다 — Nemotron-3-Nano는 Qwen2.5-VL보다 타일 예산이 더 빡빡하다. 5090에서 로컬로 실행한다면 상관없는 문제다(지불하는 것은 프롬프트 평가 시간이지 돈이 아니다). 전용 비전 모델을 유료 엔드포인트로 향하게 하고 있다면 크게 중요하다 — Nemotron은 완전히 같은 입력에서 Qwen 변형들보다 17–53% 저렴하다.

### 2. 이메일 칩을 실제로 드롭다운으로 분류한다

테스트 이미지의 이메일 칩 — 옆에 작은 쉐브론이 있는 `esokullu@gmail.com` — 은 시각적으로 드롭다운 아포던스다. 클릭하면 계정 선택기가 나타난다. 주요 내용이 텍스트이긴 하지만, 제목도 링크도 버튼도 탭도 메뉴 항목도 아니다.

Nemotron은 올바르게 분류했다:

```
3) Inputs:
- Label: "esokullu@gmail.com", Type: dropdown, Value: "esokullu@gmail.com",
   Focused: false, Disabled: false
- Label: "Enter your password", Type: text input, Value: "",
   Focused: true, Disabled: false
```

Qwen 3.6-A3B는 같은 아포던스에 주목했지만, 구조화된 입력이 아니라 "visible text" 아래에 *괄호 안의 메타데이터*로 적었다:

```
2) Visible text:
- "esokullu@gmail.com" (with dropdown arrow)
```

`click({text: "esokullu@gmail.com"})`를 쓸지(Qwen의 프레임 → "표시되는 텍스트를 클릭" → 정의된 동작 없음), combobox 역할에 대한 `click_ax({ref_id: "..."})`를 쓸지(Nemotron의 프레임 → 클릭으로 선택기 토글)를 결정해야 하는 계획 모델에게, Nemotron의 해석이 옳다. 계획 모델이 조작 가능한 요소를 찾는 위치에 아포던스를 직접 인코딩하기 때문이다.

다만 여기에는 실제 대가가 있다: 칩을 입력으로 분류한 것으로 Nemotron은 *기술적으로 프롬프트의 2번 섹션을 위반*했다("버튼, 링크, 제목, 탭, 메뉴 항목에 적힌 EXACT한 문자열을 나열할 것"). 이메일 칩은 그중 어느 것도 아니라고 판단했기 때문에 표시되는 텍스트 목록에서 이메일을 생략한 것이다. 방어 가능한 해석이지만 — 다운스트림 코드가 이메일 주소를 찾기 위해 §2에서 `.includes("@")`를 확인한다면, Nemotron은 그것을 조용히 놓칠 것이다. 이를 승리라고 부를지는 프롬프트를 신뢰할지 모델을 신뢰할지에 달려 있다.

## Nemotron이 더 못하는 한 가지 — 그리고 그것이 중요한 이유

비전 프롬프트의 6번 섹션은 "Unknowns" 목록을 요구한다 — 모델이 명확하게 읽지 못한 텍스트, 모호한 상태, 확실하지 않은 모든 것이다. 지시문은 원문 그대로:

> 명확하게 읽을 수 없다면 그렇게 말하라. 숫자, 이름, 식별자를 추측하지 말 것.

우리가 테스트한 모든 모델에서, 이것은 가장 덜 존중되는 항목이다. 대부분의 모델은 불확실할 분명한 이유가 있었음에도 기본값으로 "None"을 쓴다. 1라운드의 가장 큰 발견은 **Qwen 3.6-35B-A3B가 실제로 6번 섹션을 정직하게 사용한 유일한 모델**이었다는 것이다 — 비밀번호 필드의 빨간 테두리를 모호한 것(포커스일 수도, 오류일 수도 있음)으로 플래그하고, 그 해석은 DOM과 교차 확인해야 한다고 적었다.

Nemotron도 "Unknowns: None"을 썼다 — 같은 빨간 테두리의 모호성을 플래그할 수 있었음에도. 밀집형 Qwen 3.6-27B도 마찬가지였다.

브라우저 에이전트에게 이것은 다른 모든 것을 결정하는 항목이다. 아포던스 오분류는 복구 가능하다 — 계획 모델은 무언가가 정말 combobox인지 교차 확인하는 `get_accessibility_tree`를 갖고 있다. OCR 오독도 복구 가능하다 — `verify_form`은 픽셀이 아니라 DOM을 읽는다. 그러나 **과신은 복구 불가능하다.** 비전 모델이 "이것은 오류가 아니라 포커스 표시기"라고 확정하고 계획 모델이 그것을 진실로 받아들이면, 뭔가 잘못됐다는 신호 없이 환각된 상태에 따라 행동하게 된다. "Unknowns" 섹션은 계획 모델의 비상구다 — 그것이 없으면 모델의 인지가 곧 진실이 된다.

따라서 Nemotron은 더 저렴한 이미지 토큰과 더 나은 아포던스 분류를 모두 갖고 있음에도, 브라우저 에이전트가 가장 중요하게 여기는 한 축에서는 진다. 두 개의 승리, 하나의 패배 — 하지만 패배는 구조적이고, 승리는 있으면 좋은 것들이다.

## 대부분의 독자에게 이 라운드의 승자를 결정하는 Nemotron의 단점

**Nemotron Omni 30B는 영어 전용이다.**

스페인어, 프랑스어, 터키어, 중국어, 독일어, 아랍어, 일본어, 한국어, 러시아어 — 자기 언어의 페이지에서 에이전트를 실행하는 모든 WebBrain 사용자는 Nemotron에서 사용할 수 없는 캡션을 받을 것이다. 페이지 텍스트는 깨지거나, 절반만 번역되거나, 음역되어 돌아온다. Qwen 3.x 패밀리는 태생적으로 다국어이며 비영어 페이지 텍스트를 네이티브로 처리한다.

유료 비전 엔드포인트와 함께 영어 페이지에서 영어 에이전트를 운영한다면, Nemotron의 17% 토큰 할인은 실질적인 근거가 된다. 그 외의 모든 사람에게는, 이미지당 얼마나 저렴하든 실질적인 선택지가 아니다.

## 전체 표

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B dense | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- | --- | --- | --- |
| 아키텍처 | 밀집형, 실효 ~2B | 밀집형 31B | 밀집형 27B | MoE 35B / 활성 ~3B | MoE 30B / 활성 ~3B, 추론 |
| 테스트한 엔진 | llama.cpp | llama.cpp | vLLM (Intel int4 AutoRound) | llama.cpp | vLLM (NVFP4) |
| 지연 | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | <span class="lose">12.0s</span> (추론 수정 후) |
| 프롬프트 토큰 (이미지) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> |
| 이메일 칩 OCR | <span class="lose">❌</span> | <span class="lose">❌</span> (`esokullullu`) | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| 표시되는 12개 문자열 전체 | <span class="lose">12개 중 5개</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">§2에 11개 (이메일은 §3 입력으로 이동)</span> |
| 아포던스 분류 (이메일 칩 = 드롭다운) | <span class="lose">놓침</span> | <span class="lose">놓침</span> | <span class="lose">놓침</span> | <span class="meh">괄호로 언급</span> | <span class="win">명시적 <code>Type: dropdown</code></span> |
| 빨간 오류 상태 포착 | <span class="lose">놓침</span> | 텍스트만 | <span class="win">테두리 + 아이콘 + 텍스트</span> | <span class="win">테두리 + 아이콘 + 텍스트 + 모호성 플래그</span> | <span class="win">테두리 + 아이콘 + 텍스트</span> |
| 추론된 의미적 차단 요소 | <span class="lose">아니오</span> | 아니오 | <span class="win">예</span> | <span class="win">예</span> | <span class="win">예</span> |
| 정직한 "Unknowns" 섹션 | <span class="lose">아니오</span> | <span class="lose">아니오</span> | <span class="lose">아니오</span> | <span class="win">YES — 그렇게 한 유일한 모델</span> | <span class="lose">아니오</span> |
| 다국어 | 약함 | 부분적 | <span class="win">네이티브</span> | <span class="win">네이티브</span> | <span class="lose">영어 전용</span> |

## 맞대결: Qwen 3.6-35B-A3B vs Nemotron Omni 30B-A3B

전용 비전 모델 자리를 현실적으로 놓고 경쟁하는 두 A3B MoE에 대해:

| 축 | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- |
| OCR 충실도 (이메일 등) | 동률 | 동률 — 둘 다 정확 |
| 상태 추출 (빨간 테두리, 오류, 포커스) | 동률 | 동률 |
| 아포던스 분류 (이메일 칩 = 드롭다운?) | 괄호 주석 | <span class="win">§3에 명시적 <code>Type: dropdown</code> ← Nemotron 우위</span> |
| 캘리브레이션된 불확실성 (§6 Unknowns) | <span class="win">✓ 빨간 테두리 모호성 플래그 ← Qwen 우위</span> | ❌ "None" |
| 이미지 토큰 비용 | 4374 | <span class="win">3636 (-17%) ← Nemotron 우위</span> |
| 지연 (추론 수정 후) | <span class="win">5.3s ← Qwen 우위</span> | 12.0s |
| 다국어 페이지 텍스트 | <span class="win">네이티브 ← Qwen 우위</span> | 영어 전용 |

## 소비자 기기에서의 판정

**Qwen 3.6-35B-A3B가 여전히 선택**이며, 2라운드는 그 근거를 약해지는 것이 아니라 더 강하게 만든다:

- **더 빠르다.** Nemotron의 추론 게이트를 고친 후에도 5.3s vs Nemotron의 12s.
- **자기 자신의 밀집형 형제 모델보다 빠르다.** 밀집형 Qwen 3.6-27B는 5.9s — MoE가 토큰당 ~3B 파라미터만 활성화하기 때문에 더 큰 35B-A3B보다 느리다. 둘 다 비슷하게 양자화하면 같은 VRAM 급이지만, 추론 비용에서는 MoE가 이긴다.
- **불확실성을 플래그하는 유일한 모델**이며, 이것은 브라우저 에이전트가 Nemotron의 어떤 있으면 좋은 특성보다 더 중요하게 여기는 것이다.
- **다국어다.** WebBrain에는 스페인어, 터키어, 프랑스어, 중국어 사용자가 있다 — Nemotron의 영어 전용 한계는 이미지당 얼마나 저렴하든 그들에게는 적용 대상에서 제외한다.

추론 + 비전 + 밀집형 27B보다 빠른 속도 + 다국어라는 조합은 소비자 하드웨어에 올라가는 단일 35B-A3B로는 놀랍다. 우리가 테스트한 5090은 이를 여유 있게 실행할 수 있고, 적절한 양자화를 쓰면 4090도 가능하다. 셀프호스팅 브라우저 에이전트의 비전에서는, 이것이 넘어서야 할 모델이다.

### 그래도 Nemotron이 합리적인 경우

다음을 모두 충족한다면:

- 영어 페이지에서만 영어로 운영한다.
- 이미지 토큰당 유료 비전 API에 비용을 지불한다 (17% 할인이 실제로 청구서에 반영된다).
- 캘리브레이션된 불확실성이라는 비상구를 포기할 의향이 있다.
- 상호작용 요소를 §2에서 §3으로 밀어내는 Nemotron의 성향을 우회할 수 있다.

그렇다면 Nemotron은 실질적인 근거가 된다. 그렇지 않다면, 흥미로운 데이터 포인트일 뿐 — 기본값은 아니다.

## Gemma 4의 위치

1라운드는 이미 Gemma에게 친절하지 않았다. 2라운드도 그것을 바꾸지 않는다 — Gemma 4-E2B와 Gemma 4-31B 모두 브라우저 에이전트에게 중요한 지표에서 Qwen과 Nemotron의 모든 변형보다 명백히 뒤처진다. Gemma의 주요 매력은 574라는 이미지 토큰 수(Qwen / Nemotron의 3636–5570 범위보다 훨씬 저렴)지만, OCR는 계속 식별자를 망가뜨리고(`esokullu` → `esokullullu`, `emreillu` 등), 6번 섹션은 항상 "None"이다. 읽은 내용에 따라 행동해야 하는 브라우저 에이전트에게는, 그것은 트레이드오프가 아니라 — 시작할 수 없는 조건이다. 이름, ID, 금액에 대한 정확도가 필요 없다면 매우 높은 수준의 페이지 목적 감지에는 Gemma도 괜찮다. 실제 폼 입력이나 로그인 화면 처리를 하는 에이전트에는 어느 변형도 경쟁력이 없다.

## 다음 계획

새 모델이 등장할 때마다 이 프로브를 계속 실행할 것이다 — 특히 소비자 GPU(8–32 GB VRAM)에 실용적인 지연으로 올라가는 것에 초점을 맞춘다. Gemma와 나머지 사이의 격차는 이미 충분히 크므로, 거기서 큰 변화가 있지 않는 한 주요 표에 Gemma를 포함하는 것을 중단할 가능성이 높다.

우리가 확정하고 싶은 다른 축: **양자화와 추론 엔진의 영향.** 아직 깔끔하게 답하지 못한 질문 몇 가지:

- 같은 모델을 llama.cpp vs vLLM vs LM Studio에서 실행하면 같은 프롬프트 토큰 수로 같은 캡션 품질이 나오는가? 아니면 엔진들이 이미지를 다르게 전처리하고 비용이 달라지는가?
- Gemma의 `esokullullu` 실패에서 모델 탓은 얼마나 되고 양자화 탓은 얼마나 되는가? Q8이 고치는가? FP16이 고치는가?
- 특히 Qwen 3.6-35B-A3B에서: 캘리브레이션된 불확실성 동작을 보존하는 가장 작은 양자화는 무엇인가? §6이 다시 "None"으로 무너지는 지점은 어디인가?
- 5090에서 NVFP4는 실제로 int4 AutoRound보다 빠른가? 아니면 실전에선 동률이거나 뒤처지는가?

이것들이 다음 글들이다. 프로브는 지금 자리에 그대로 있다 — 작고, 재현 가능하며, 매번 같은 프롬프트다. 직접 비교를 실행하고 싶다면 세 줄이면 된다:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000  nemotron-omni-30b
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>방법론상 주의.</strong> 하나의 스크린샷은 하나의 데이터 포인트일 뿐 — 1라운드와 같은 주의다. 다른 페이지는 다른 모델의 약점을 드러낸다. 프로브는 실제로 관심 있는 페이지에서 모델을 비교하는 가장 저렴한 방법이다; 후보 모델이 Google 로그인 화면에서는 통과하는데 Stripe 대시보드에서 실패한다면, 그것을 연결하기 전에 알아둘 가치가 있다. 확정하기 전에 자신의 화면에서 실행해보라.
</div>
