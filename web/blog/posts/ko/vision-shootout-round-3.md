---
title: >
  라운드 3: Xiaomi MiMo V2.5가 비전 슈팅아웃에 등장 — "Unknowns: None" 클럽에 합류
slug: vision-shootout-round-3
sortOrder: 50
date: 2026-05-07
readTime: 7 min read
description: >
  브라우저 에이전트를 위한 비전 모델 벤치마킹 세 번째 라운드. 조사 노트에서 "유망하다"고 평가된 Xiaomi의 MiMo-V2.5가 같은 프로브, 같은 Google 로그인 화면 앞에 앉았다. OCR은 강하고, 이미지 토큰은 비싸며, 보정된 불확실성은 없다.
excerpt: >
  지난주 MiMo 추측 포스트의 실증적 후속편. 같은 프로브, 같은 Google 로그인 화면, 같은 프롬프트. IQ3_S의 MiMo는 OCR과 상태 추출에서 Qwen 3.6 급에 정확히 도달한다 — 하지만 Nemotron, Gemma와 함께 빨간 테두리 모호성을 짚지 않고 "Unknowns: None"을 적었다. 토큰 비용은 가장 비싼 구간과 동률, 지연 시간은 차원이 다르다. 여기에 대형 추론 모델이 기본 fetch 헤더 타임아웃에 걸리지 않도록 프로브를 개선했다.
titleTag: >
  라운드 3: Xiaomi MiMo V2.5가 비전 슈팅아웃에 등장 — "Unknowns: None" 클럽에 합류 - WebBrain 블로그
ogTitle: >
  라운드 3: Xiaomi MiMo V2.5 대 비전 슈팅아웃 — 옴니모달 플래그십이 Qwen 3.6를 넘어서는가?
ogDescription: >
  IQ3_S의 MiMo-V2.5는 OCR과 상태 추출은 완벽하지만 Nemotron, Gemma와 함께 'Unknowns: None' 클럽에 합류한다. 토큰 비용은 Qwen 27B-dense — 가장 비싼 구간 — 와 동률. 추측 포스트가 실측 수치와 만난다.
twitterTitle: >
  라운드 3: Xiaomi MiMo V2.5가 비전 슈팅아웃에 등장
twitterDescription: >
  OCR은 강하고, 불확실성은 약하고, 토큰은 비싸다. MiMo 추측 포스트의 실증적 후속편.
keywords:
  - MiMo V2.5
  - Xiaomi MiMo
  - vision model benchmark
  - browser agent
  - llama.cpp vision
  - IQ3_S quantization
  - calibrated uncertainty
  - Qwen 3.6 vs MiMo
  - multimodal model
  - omni-modal
  - reasoning model
  - undici headers timeout
  - vision probe
tags:
  - MiMo V2.5
  - Xiaomi MiMo
  - Qwen 3.6
html: true
lede: >
  일주일 전 우리는 [Xiaomi MiMo V2.5에 대한 조사 노트](/blog/mimo-v25-pro-vs-flash)를 쓰며 이를 WebBrain의 유망한 후보라고 했다 — 설계 단계부터 멀티모달, 긴 컨텍스트, 강력한 벤더 벤치마크. 이 포스트는 그 실증적 후속편이다. [라운드 2](/blog/vision-shootout-round-2)와 같은 프로브, 같은 Google 로그인 화면, 같은 프롬프트. 추측은 대부분의 축에서 들어맞았다. 브라우저 에이전트가 가장 중요하게 여기는 딱 하나의 축에서, MiMo는 잘못된 클럽에 들어갔다.
---

## 셋업, 다시

저장소의 같은 `test/vision-probe.mjs`, WebBrain 비전 하위 호출에 딸려오는 같은 6개 섹션 구조 캡션 프롬프트, 같은 이미지(포커스된 비밀번호 필드, 빨간 오류 테두리, 드롭다운 화살표가 있는 이메일 칩이 있는 Google 로그인 화면). MiMo-V2.5는 **IQ3_S**로 `llama.cpp`(`localhost:8080`)에 올렸다 — 총 308B 파라미터, 약 3.0 bpw, 우리가 테스트한 머신에 올라가는 최소한의 상식적인 양자화다. `chat_template_kwargs.enable_thinking: false` 와 `think: false` 와 `thinking: false` 를 모두 지정해 실행했고, MiMo는 그중 하나만 따랐으며 비전 호출 중에 추론 토큰을 내보내지 않았다.

## 프로브 개선 새길

첫 시도: `UND_ERR_HEADERS_TIMEOUT`. Node의 `fetch`(undici)는 응답 헤더를 최대 5분만 기다린 후 포기한다. 멀티모달 프리필을 가진 308B-IQ3_S 모델에서는 프롬프트 평가만으로도 그 한계를 훌쩍 넘길 수 있다 — 서버는 처음 생성된 토큰이 나올 때까지 헤더를 보내지 않고, 그 첫 토큰은 이미지 임베딩에 수천 토큰의 프리필까지 끝난 뒤에야 도착한다. 메모리 대역폭이 병목인 양자화에서는 더더욱.

두 줄짜리 수정: `fetch`를 버리고 기본 헤더 타임아웃이 없는 `node:http`를 직접 쓴다. 김에 프로브는 스트리밍 출력(걸린 프로세스를 멍하니 보는 대신 토큰이 오는 순서대로 보인다), 분리된 `reasoning_content` 수집(MiMo와 DeepSeek-R1 계열은 추론 델타를 가시 출력과 별개의 채널로 내보낸다), 서버가 제공할 때 프롬프트 평가와 생성의 토큰/초를 보여주는 `timings` 표시도 얻었다. 저장소의 프로브는 이제 이 전부를 자동으로 처리한다 — 플래그도 수술도 없다.

이건 라운드 2 포스트가 향후 과제로 짚었던 바로 그 지점이다: *"동작 X의 얼마만큼이 모델이고 얼마만큼이 엔진 / 양자화인가?"* 프로브는 그 둘 다에 대해 정직해야 한다. 이제 그렇다.

## MiMo가 맞힌 것

OCR과 상태 추출은 Qwen 3.6 급에 자리잡았다. 가야 할 바로 그 급이다:

- **보이는 문자열 12개 전부**를 그대로, `esokullu@gmail.com`도 글자 흔들림 없이. Qwen 3.5/3.6과 같은 충실도이며, Gemma의 `esokullullu`류 OCR 오류보다 뚜렷하게 낫다.
- **빨간 오류 상태**: 테두리와 느낌표 아이콘과 "Enter a password" 메시지를 함께 드러냈다 — 그중 하나가 아니라 시각적 삼중 세트 전체.
- **추론한 의미적 차단 요인**: "password field is empty and showing an error state... requires a password to proceed." 플래너로서 올바른 잡는 방식.
- **페이지 목적**: "Google account password verification page." 한 줄로 정확히. 화려한 문장 없음.

## 표에서 MiMo의 위치

### 이미지 토큰 비용: 가장 비싼 구간과 동률

- Gemma 4-31B: 574
- Nemotron Omni 30B: 3636
- Qwen 3.6-35B-A3B: 4374
- Qwen 3.6-27B dense: 5570
- **MiMo V2.5 IQ3_S: 5557** — 사실상 Qwen 27B-dense와 동률

MiMo의 비전 인코더(이 해상도에서 Qwen2.5-VL 계열 패치 토크나이저)는 Qwen 27B-dense와 같은 고가 구간에 자리한다. Gemma의 574의 약 9.7배, Nemotron보다 약 53% 위. 호스티드 엔드포인트에서 이미지 토큰마다 비용을 낸다면, MiMo와 Qwen-dense 계열이 이 보드에서 가장 비싼 선택지다.

### 지연 시간: 양자화가 병목

KV 캐시가 완전히 차가운 상태에서, 27토큰 프롬프트의 텍스트 전용 TTFB는 93초였다 — 이 하드웨어에서 308B를 IQ3_S로 돌릴 때의 바닥이며, 엔진이 아니라 모델과 양자화가 하는 말이다. 프롬프트가 캐싱되자(워밍 실행에서 5557 중 `cached_tokens: 5553`), 비전 호출은 61초에 완성 토큰 209개를 돌려왔다. 차가운 상태의 멀티모달 측정은 첫 시도가 타임아웃으로 끝나 깔끔하게 되지 않았지만, 프롬프트 평가 속도와 프롬프트 크기로 외삽하면 차가운 멀티모달은 2분을 넘는 지점으로 예상할 수 있다 — 기본 `fetch` 헤더 타임아웃에 걸리기에 충분한 길이이고, 실제로 그렇게 됐다.

비교를 위해, Qwen 3.6-35B-A3B는 라운드 2에서 같은 하드웨어에서 엔드투엔드 5.3초였다. IQ3_S의 MiMo는 지연 시간 급이 다르다.

### 아포던스 분류: 드롭다운 놓침

이메일 칩 — `esokullu@gmail.com`에 작은 화살표 — 은 구조적으로 드롭다운이다. MiMo는 §2에서 텍스트를 정확히 잡았지만 §3에서 칩을 입력 요소로 분류하지 않았다:

```
3) Inputs:
    - Password field: label "Enter your password", placeholder empty,
      current value empty, focused/disabled: focused
      (red border indicates error state).
    - Checkbox: label "Show password", unchecked.
```

Gemma, Qwen 27B-dense, Qwen 3.6-A3B(화살표를 괄호로 곁들이기만 함)와 같은 놓침이다. Nemotron보다는 나쁘다. Nemotron은 지금까지 §3에 `Type: dropdown`을 명시한 유일한 모델이었다. 클릭 가능한 입력을 찾아 §3을 훑는 플래너에게, 이것은 "여기서 다른 계정을 고를 수 있다"와 "이메일은 그냥 제목일 뿐"의 차이이며, 브라우저 에이전트에는 Nemotron의 잡는 방식이 옳다.

### "Unknowns: None" 실수

프롬프트의 6번 섹션은 원문 그대로다:

> If you cannot read something clearly, say so. Do not guess numbers, names, or identifiers.

비밀번호 필드의 빨간 테두리는 정말로 모호하다: Material 계열 컴포넌트에서 같은 색 처리가 포커스 링과 검증 오류 양쪽에 쓰이므로, 플래너는 행동하기 전에 무엇을 보고 있는지 알아야 한다. 라운드 2의 헤드라인 발견은 **Qwen 3.6-35B-A3B가 이 모호성을 짚은 유일한 모델**이었다는 점이다 — "테두리는 포커스일 수도, 오류일 수도 있다. DOM과 대조하라"고 명시했다.

MiMo는 이렇게 썼다:

```
6) Unknowns: None.
```

그래서 MiMo는 Nemotron, Qwen 27B-dense, Gemma 4-E2B, Gemma 4-31B와 함께 "짚어야 할 게 있는데도 None을 쓴" 클럽에 합류했다. 라운드 2에서 주장했듯, 브라우저 에이전트에게는 바로 이 항목이 나머지 모든 것을 결정한다 — 아포던스 놓침은 접근성 트리로 복구 가능하고, OCR 놓침은 DOM 대조로 복구 가능하지만, 과신은 구조적으로 복구 불가능하다. §6이 없으면 모델의 지각이 ground truth가 되고, 그 ground truth에는 모델이 환각한 것도 들어간다.

## 추측, 다시 점검

[Pro vs Flash 포스트](/blog/mimo-v25-pro-vs-flash)는 조사 노트였다: 벤더 벤치마크는 강해 보였고, 옴니모달 포지셔닝은 스크린샷 중심인 WebBrain의 루프와 맞아떨어졌으며, 추천은 MiMo를 옵트인 라우팅 플래그 뒤에 넣고 평가 하네스에 판단을 맡기는 것이었다. 실측 결과는:

- **설계 단계부터 멀티모달이라는 점은 들어맞았다.** OCR과 상태 추출은 이론이 아니라 실제다.
- **긴 컨텍스트 주장은 이 프로브가 검증하지 못한다** — 단일 스크린샷 벤치마크일 뿐, 에이전트 트레이스 리플레이가 아니다. 그건 반드시 다룰 것이다.
- **강한 벤치마크 태세는 보정된 불확실성으로 이어지지 않았다.** MiMo는 전통적 VLM 벤치마크와 겹치는 보이는 텍스트·상태 추출 섹션을 완벽하게 해낸다. §6의 정직한 불확실성 항목은 어떤 표준 벤치마크에도 없고, 그것이 드러난다.

이 중 어떤 것도 MiMo를 배제하지는 않는다 — 다만 "브라우저 에이전트 비전에서 기본으로 라우팅해야 하는가?"에 대한 답은, 아니오. IQ3_S에서는, 보정된 불확실성 축에서는 아니오다. 같은 VRAM 구간의 Qwen 3.6-35B-A3B가 가장 중요한 지표에서 이긴다.

## 양자화 유보 — 라운드 2가 제기한 그대로, 이제 데이터 포인트와 함께

라운드 2는 질문으로 마무리했다: *"Qwen 3.6-35B-A3B에 한정해 묻자면: 보정된 불확실성 동작을 보존하는 가장 작은 양자화는 무엇인가? §6이 'None'으로 무너져 돌아오는 지점은 어디인가?"*

IQ3_S의 MiMo는 형제 격 데이터 포인트를 준다: **308B 모델에서 3.0 bpw면 §6이 무너진다.** MiMo의 Q4_K_M, Q6_K, Q8_0, BF16이 다르게 동작할지는 아직 모른다. 이 목록의 다른 어떤 모델에 대해서도 양자화 대 §6 곡선을 알지 못한다. 프로브는 저장 공간과 인내만 생기면 그 곡선을 그치는 것을 값싸게 만든다. 열린 질문이자, 실제 후속 과제다.

## 전체 표, 업데이트

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S |
| --- | --- | --- | --- | --- | --- | --- |
| 아키텍처 | 밀집, ~2B | 밀집 31B | 밀집 27B | MoE 35B / 활성 ~3B | MoE 30B / 활성 ~3B | MoE 308B(옴니) |
| 엔진 | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S |
| 지연 시간(워밍) | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> |
| 콜드 TTFB(텍스트 전용) | — | — | — | — | — | <span class="lose">93s / 27t</span> |
| 프롬프트 토큰(이미지) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> | <span class="lose">5557</span> |
| 이메일 칩 OCR | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| 보이는 문자열 12개 전부 | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11(이메일은 §3으로 이동)</span> | <span class="win">12</span> |
| 아포던스: 칩 = 드롭다운 | <span class="lose">놓침</span> | <span class="lose">놓침</span> | <span class="lose">놓침</span> | <span class="meh">괄호 언급</span> | <span class="win">명시 <code>Type: dropdown</code></span> | <span class="lose">놓침</span> |
| 빨간 오류 상태 | <span class="lose">놓침</span> | 텍스트만 | <span class="win">테두리 + 아이콘 + 텍스트</span> | <span class="win">테두리 + 아이콘 + 텍스트 + 깃표</span> | <span class="win">테두리 + 아이콘 + 텍스트</span> | <span class="win">테두리 + 아이콘 + 텍스트</span> |
| 추론된 차단 요인 | <span class="lose">아니오</span> | 아니오 | <span class="win">예</span> | <span class="win">예</span> | <span class="win">예</span> | <span class="win">예</span> |
| 정직한 "Unknowns" §6 | <span class="lose">아니오</span> | <span class="lose">아니오</span> | <span class="lose">아니오</span> | <span class="win">예 — 유일한 모델</span> | <span class="lose">아니오</span> | <span class="lose">아니오</span> |
| 다국어 | 약함 | 부분적 | <span class="win">기본 지원</span> | <span class="win">기본 지원</span> | <span class="lose">영어 전용</span> | <span class="win">기본 지원(여기서 미검증)</span> |

## 판정

**셀프호스트 브라우저 에이전트 비전에서는 여전히 Qwen 3.6-35B-A3B가 추천**이다. 라운드 2의 논거 — 가장 빠르고, 보정된 불확실성을 가진 유일한 모델이며, 다국어이고, 소비자 하드웨어에 올라간다 — 은 라운드 3을 그대로 통과했다. IQ3_S의 MiMo V2.5는 중위권이다: 토큰 비용과 출력 품질 모두에서 Qwen 27B-dense와 대략 동급이지만, 지연 시간 급은 훨씬 무겁고, A3B 변종을 특별하게 만드는 보정이 없다. 아마도 자기 훈련 분포가 예상했을 법한 것보다 어려운 프로브 위에서 싸우는 실제 모델이다.

### 그래도 MiMo가 합리적인 경우

- MiMo가 주장하는 옴니모달 커버리지(오디오 + 비디오 + 이미지)가 필요하고, 정적 스크린샷만으로는 부족하다.
- 다단계 에이전트 트레이스에서 MiMo의 긴 컨텍스트 추론 동작이 필요하다 — 이 프로브는 단일 샷이라 그점에 대해 말할 수 없다.
- 더 높은 양자화(Q4_K_M 이상)를 돌려 더 높은 정밀도에서 §6 보정이 회복되는지 확인할 의향이 있다. 우리는 아직 모른다. 프로브는 그 확인을 값싸게 만든다.

브라우저 에이전트 루프 안에서 단일 스크린샷 전용 비전 하위 호출에 대해, IQ3_S에서의 답은 이렇다: 아직 아니다. Pro vs Flash 포스트의 추측성 라우팅 계층에 대해서는 — 옵트인으로 두고, 불확실할 때 격상하되, 기본으로 만들지는 마라.

## 다음 단계

- **MiMo의 양자화 사다리.** IQ3_S → Q4_K_M → Q6_K → Q8_0. §6 보정이 어딘가에서 회복되는지, 아니면 이것이 양자화 산물이 아니라 모델 수준 동작인지.
- **Qwen 3.6-35B-A3B에도 같은 사다리.** 라운드 2의 열린 질문 — 어떤 bpw에서 보정된 불확실성 동작이 "None"으로 무너져 돌아가는가? 바닥을 아는 것은 더 타이트한 VRAM 예산에 모델을 올리려는 모든 이에게 유용하다.
- **다국어 스크린샷.** MiMo는 서류상 다국어지만, 터키어·스페인어·중국어 페이지에서 테스트하지 않았다. 라운드 2는 이 축에서 Nemotron을 배제했지만 WebBrain 사용자는 벤치마크를 본 적이 없다. MiMo는 여기서 회복할 수 있다.
- **제대로 된 측정을 통한 콜드 스타트.** 이 하드웨어의 콜드 멀티모달 지연 시간은 외삽이 아니라 발행해야 할 실제 숫자다.

프로브는 있던 자리에 그대로 있다 — 세 줄, 확장 기능의 실제 하위 호출과 미러 동일성:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>방법론 유보, 다시.</strong> 스크린샷 한 장, 양자화 하나, 엔진 하나. 프로브는 실제로 관심 있는 페이지와 양자화에 대해 모델을 비교하는 가장 값싼 방법이지만, Google 로그인 화면 한 장이 모든 브라우저 에이전트 워크로드에 일반화되지는 않는다. 어떤 모델이 여기서 통과하고 Stripe 대시보드에서 실패한다면, 그건 라우팅 정책에 붙이기 전에 알아둘 가치가 있다.
</div>
