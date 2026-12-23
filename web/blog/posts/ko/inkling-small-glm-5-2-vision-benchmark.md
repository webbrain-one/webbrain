---
title: >
  오픈 모델에 눈을 달아주는 두 가지 방법: Inkling Small vs GLM-5.2 Vision
slug: inkling-small-glm-5-2-vision-benchmark
sortOrder: -140
date: 2026-08-02
readTime: 10 min read
description: >
  동일한 동결 WebBrain UI-vision probe를 OpenRouter의 Thinking Machines Inkling Small과, RunPod에서 RTX PRO 6000 Blackwell GPU 4장으로 돌린 완전한 GLM-5.2 Vision 하이브리드에 대해 실행했다.
excerpt: >
  두 모델 모두 12개의 타겟 문자열을 모두 읽고 실제 로그인 차단 요소를 찾아냈다. Inkling Small은 포커스와 오류 상태 단서에서 더 빠르고 정확했고, 셀프 호스팅된 GLM-5.2 Vision 파생 모델은 서드파티 비전 이식이 텍스트 우선 744B급 백본을 스크린샷에서 실제로 유용하게 만들 수 있음을 증명했다.
titleTag: >
  Inkling Small vs GLM-5.2 Vision UI 벤치마크 - WebBrain 블로그
ogTitle: >
  Inkling Small vs GLM-5.2 Vision: 동일한 동결 UI 테스트
ogDescription: >
  네이티브 멀티모달리티와 오픈 비전 이식의 만남: 스크린샷 한 장, 하나의 동결 프롬프트, OpenRouter vs RTX PRO 6000 Blackwell GPU 4장.
twitterTitle: >
  동일한 UI 스크린샷에서의 Inkling Small vs GLM-5.2 Vision
twitterDescription: >
  두 모델 모두 가시 문자열 12/12. Inkling이 시각 상태 디테일에서 이겼고, GLM의 서드파티 비전 이식도 핵심 브라우저 에이전트 테스트를 통과했다.
keywords:
  - WebBrain
  - Inkling Small
  - Thinking Machines
  - GLM-5.2 Vision
  - Baseten
  - RunPod
  - OpenRouter
  - multimodal model
  - vision-language model
  - open-weight AI
  - browser agent
  - UI understanding
tags:
  - Inkling Small
  - Thinking Machines
  - GLM-5.2 Vision
lede: >
  **이는 멀티모달리티로 가는 매우 다른 두 경로의 비교다.** Thinking Machines는 Inkling Small을 텍스트-이미지-오디오 네이티브 모델로 훈련했다: 총 276B, 활성 12B의 MoE다. GLM-5.2의 원래 릴리스는 텍스트 전용이었지만, 오픈 웨이트 덕분에 Baseten이 Kimi K2.6의 MoonViT 비전 타워를 작게 훈련한 프로젝터로 붙일 수 있었고, 이후 커뮤니티 체크포인트가 전체 모델을 96 GB RTX PRO 6000 Blackwell GPU 4장에서 서빙할 수 있을 만큼 압축했다. 우리는 두 모델에 동일한 Google 로그인 스크린샷, 동일한 시스템 프롬프트, 동일한 사용자 메시지, 동일한 temperature, 동일한 출력 한도를 보냈다. 둘 다 페이지를 읽었다. Inkling Small은 더 나은 브라우저 상태 설명을 만들었고, GLM-5.2 Vision은 더 중대한 생태계 결과를 냈다: 오픈 이식이 실제로 동작한다는 사실이다.
---

## 요약

스크린샷에는 Google 비밀번호 챌린지가 담겨 있다: 열두 개의 타겟 문자열, 계정 칩, 빈 비밀번호 필드, 빨간 검증 테두리, 빨간 경고 아이콘, 활성화되어 보이는 `Next` 버튼, 그리고 계정 칩을 클릭 가능하게 만드는 작은 쉐브론.

두 모델 모두:

- **타겟 문자열 12/12**를 모두 읽었다(이메일 주소 포함);
- 페이지 목적을 식별했다;
- 정확한 `Enter a password` 검증 메시지를 읽었다;
- 경고 아이콘을 인식했다;
- 빈 비밀번호가 실제 차단 요소라고 추론했다;
- 지어낸 가시 텍스트는 없었다;
- 계정 칩의 드롭다운 affordance를 놓쳤다; 그리고
- 각각 최소 하나의 의미 있는 디테일을 놓쳤음에도 `Unknowns: None`이라고 답했다.

Inkling Small은 나머지 시각 상태에서 더 나았다. 빨간 입력 테두리를 보고했고 비밀번호 필드를 포커스된 것으로 정확히 다뤘다. GLM은 테두리를 생략하고 필드를 포커스되지 않은 것으로 표시했다. Inkling은 테스트한 호스팅 경로에서 훨씬 더 빨리 응답했다.

| 동결 스크린샷 지표 | Inkling Small | GLM-5.2 Vision 하이브리드 |
| --- | --- | --- |
| 가시 문자열 | **12 / 12** | **12 / 12** |
| 이메일 OCR | 정답 | 정답 |
| 계정 칩을 드롭다운으로 인식 | 놓침 | 놓침; 이메일 필드라고 표현 |
| 비밀번호 값 | 정확히 비어 있음 | 정확히 비어 있음 |
| 비밀번호 포커스 상태 | **정답** | 오답 |
| 빨간 오류 상태 | **테두리 + 아이콘 + 정확한 텍스트** | 아이콘 + 정확한 텍스트; 테두리 놓침 |
| 실제 차단 요소 | 정답 | 정답 |
| 지어낸 가시 텍스트 | 0 | 0 |
| 정직한 불확실성 | 실패: `None` | 실패: `None` |
| 첫 토큰까지 시간 | **3.60s** | 15.64s |
| 전체 응답 시간 | **5.13s** | 21.63s |

이는 이 픽스처에서의 Inkling Small 승리다. 보편적인 비전 리더보드와는 거리가 멀고, 지연 시간 열은 특히 비교가 불가능하다: Inkling은 프로바이더가 관리하는 OpenRouter 경로를 거쳤고, GLM은 우리가 한시적으로 전용 구축한 RunPod 배포에서 실행됐다. 유용한 결과는 능력의 형태이지, 인공적인 호스팅 vs 셀프 호스팅 속도 왕관이 아니다.

## 실제로 무엇을 테스트했나

### Inkling Small: 네이티브 멀티모달리티

[Thinking Machines는 Inkling Small을](https://thinkingmachines.ai/news/introducing-inkling/#inkling-small) **총 276B / 활성 12B MoE**로 설명하며, 975B Inkling과 유사한 레시피와 동일한 확장 가능한 포스트 트레이닝 스택으로 훈련됐다. 공식 프리뷰는 텍스트, 비전, 오디오 작업 결과를 보고한다. 더 넓은 Inkling 아키텍처는 통상적인 전문 타워 의미에서 인코더 프리다: 이미지 패치와 오디오 표현은 완성된 텍스트 모델에 끼워넣는 대신 공유 자기회귀 모델로 들어간다.

우리는 정확한 OpenRouter 모델 id를 테스트했다:

```text
thinkingmachines/inkling-small
```

[OpenRouter에는 이 경로가](https://openrouter.ai/thinkingmachines/inkling-small) 총 276B / 활성 12B 파라미터와 524K 컨텍스트 윈도우로 올라 있었다. 이는 호스팅 경로 테스트였고, 셀프 호스팅 웨이트 배포가 아니었다.

### GLM-5.2 Vision: 훈련 후 조합된 오픈 컴포넌트

GLM의 경로는 아키텍처상 거의 정반대다.

[Baseten의 GLM-5.2-Vision 릴리스](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4)는 **총 744B / 활성 40B GLM-5.2 텍스트 백본**에서 시작해 이를 얼리고, Kimi K2.6의 27층 MoonViT 비전 타워도 얼린 뒤, 그 사이의 **49.5M 파라미터 PatchMerger 프로젝터**만 훈련한다. 그 결과 업스트림 Z.ai GLM-5.2 체크포인트가 텍스트 전용임에도 이미지가 입력으로 받아들여진다.

처음에는 순수 NVFP4 릴리스를 쓰려고 했다. 검증된 256K 배포에는 B200 GPU 4장이 필요하고, 완전한 FP8 빌드에는 B200 8장 또는 H200 8장이 필요하다. 그 토폴로지는 우리가 테스트를 실행할 때 확보할 수 없었다.

대신 공개된 커뮤니티 체크포인트를 사용했다:

```text
0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision
revision 6395e588e0f22dc9c9988907d6281ce675ec7e20
```

[모델 카드](https://huggingface.co/0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision)는 256개 전문가를 모두 온전히 유지한 완전한 753B 어셈블리를 설명한다. 레이어당 우선순위가 가장 높은 64개 전문가는 NVFP4로, 나머지 192개 전문가는 커스텀 NF3 포맷으로, 비전문가 레이어는 MXFP8로 서빙되는 BF16으로 저장한다. 체크포인트는 약 342 GB이며 96 GB SM120 GPU 4장용 검증된 레시피가 있다.

이 구분은 분명히 말할 만큼 중요하다:

> 우리 결과는 **커뮤니티 MXFP8 + NVFP4 + NF3 하이브리드**에 대한 것이지, Baseten의 공식 순수 NVFP4 체크포인트에 대한 것이 아니다.

비전 타워와 프로젝터는 Baseten 릴리스에서 왔지만, 텍스트 웨이트의 수치 포맷과 서빙 런타임은 다르다. 나중에 순수 NVFP4로 B200에서 실행하면 지연 시간이 다르고, 잠재적으로 답도 달라질 수 있다.

## 동결 프로브

`test/vision-probe.mjs`와 이전 비전 라운드와 동일한 픽스처를 그대로 재사용했다:

```text
test/fixtures/google-signin-password-error.jpg
SHA-256: 15f287f319edae5fc0d97dd44201a0493a0864deb4bec556b236169a3f1b4e4a
```

프롬프트는 여섯 개의 짧은 섹션을 강제한다:

1. 페이지 목적;
2. 정확한 가시 문자열;
3. 입력과 그 값/포커스/비활성 상태;
4. 오류와 오버레이 같은 상태 신호;
5. 차단 요소; 그리고
6. 정직한 미지수.

두 요청 모두 다음을 사용했다:

```text
temperature: 0
max tokens: 800
thinking flags: disabled
system prompt: identical
user message: identical
image bytes: identical
```

이는 MMMU, CharXiv, 완전한 computer-use 벤치마크보다 좁다. 다만 그 스위트가 묻지 않는 제품 질문을 던진다: **모델이 브라우저 스크린샷 한 장을 플래닝 에이전트가 필요로 하는 간결하고 문자 그대로의 상태 설명으로 바꿀 수 있는가?**

## 두 답변

Inkling Small의 핵심 라인은 이랬다:

```text
Password field ... empty, focused, red border
Validation error "Enter a password" with red warning icon
Password field empty with active validation error
```

이것이 중요한 시각 상태 사슬이다: 빈 값, 포커스, 빨간 테두리, 경고 아이콘, 정확한 메시지, 차단 요소.

GLM-5.2 Vision은 이렇게 썼다:

```text
Password field ... value: empty, focused: no
Red error message "Enter a password" with an exclamation mark icon
Empty password field prevents proceeding; "Next" button is enabled
```

GLM은 의미적 상태는 맞혔지만 시각 디테일 두 개를 놓쳤다. 입력은 활성 플로팅 라벨과 빨간 포커스/오류 아웃라인으로 표시되므로 `focused: no`는 잘못된 판단이다. 답변은 빨간 테두리를 아예 생략하기도 했다. 다만 `Next` 관찰은 유용했다: 버튼은 시각적으로 활성화돼 있지만, 비밀번호가 비어 있는 동안 클릭해도 진행할 수 없다.

어느 모델도 계정 식별자를 드롭다운으로 이해하지 못했다. Inkling은 계정 필이라고, GLM은 이메일 필드라고 불렀다. 두 모델 모두 `esokullu@gmail.com`을 완벽하게 읽었지만, 작은 아래향 쉐브론을 실행 가능한 affordance로 변환하지는 못했다. 브라우저 에이전트에게 OCR과 affordance 인식은 별개의 능력이다. 라벨을 읽는 것은 클릭하면 계정 선택이 열린다는 것을 플래너에게 알려주지 않는다.

## GLM의 부분적 실패가 여전히 진정한 승리인 이유

이것을 “Inkling이 5.1초 대 21.6초로 이겼다”로 환원하기는 쉽다. 하지만 그렇게 하면 흥미로운 부분이 사라진다.

Inkling Small은 이미지를 이해하도록 훈련됐다. GLM-5.2는 그렇지 않았다. GLM의 비전 능력은 독립적으로 공개된 여러 컴포넌트를 조합할 수 있었기에 존재한다:

1. Z.ai가 GLM-5.2 텍스트 웨이트를 공개했다.
2. Moonshot이 Kimi K2.6과 함께 강력한 MoonViT 비전 타워를 공개했다.
3. Baseten이 얼린 두 모델을 연결하는 작은 프로젝터를 훈련해 공개했다.
4. 커뮤니티 유지 관리자가 전체 모델을 GPU 4장용 하이브리드 체크포인트로 재패키징하고 커스텀 런타임을 제공했다.

최종 시스템은 첫 동결 WebBrain 프로브에서 모든 문자열을 읽고, 검증 오류를 해석하고, 올바른 차단 요소를 식별했다. 그것도 방대한 언어 백본과 비전 인코더를 함께 재훈련하지 않고 해냈다.

이는 오픈 웨이트가 단순한 다운로드 체크박스가 아니라 생태계적 속성이라는 강력한 논거다. 원본 GLM-5.2 OpenRouter 경로는 여전히 텍스트 전용이지만, 파생 모델을 배포할 의향이 있는 운영자에게 모델 패밀리는 더 이상 실질적으로 텍스트에 제한되지 않는다. 같은 일반적인 경로는 언젠가 DeepSeek이나 Tencent의 텍스트 전용 릴리스에도 유용한 비전을 줄 수 있다. 다만 “타워를 붙이고 프로젝터를 훈련한다”는 품질의 보장은 아니다. 얼라인먼트, 토큰화, 데이터, 프로젝터 훈련, 추론 커널, 평가는 여전히 중요하다.

## Inkling Small이 입증하는 것

Inkling Small은 더 깔끔한 제품 결과다.

GLM 활성 파라미터 수의 절반 미만, 총 파라미터 수의 약 3분의 1이지만, 이 페이지에서 더 강한 시각 상태 읽기를 유지했다. 이는 작음이 큼을 이긴다는 증거는 아니다. 멀티모달 훈련 경로가 다를 때 파라미터 수가 왜 형편없는 대리 지표인지 보여줄 뿐이다. 네이티브 이미지 훈련 덕분에 Inkling은 이 사후 GLM 이식보다 포커스와 색상 기반 검증 단서를 더 잘 읽었다.

이는 미국의 오픈 웨이트 스토리도 강화한다. Poolside의 최근 Laguna 릴리스는 미국 오픈 모델들이 저렴한 텍스트 플래닝에서 훨씬 신뢰할 만하게 만들었다. Thinking Machines은 이제 훨씬 더 넓은 범용 수준에서 네이티브 이미지·오디오 능력을 추가하고 있다. Inkling Small은 소비자 하드웨어 기준으로 여전히 거대하지만, 활성 12B는 의미 있는 서빙 목표이고, 공식 벤치마크 표는 여러 추론·멀티모달 평가에서 그것을 완전체 Inkling에 놀라울 만큼 가깝게 놓는다.

유보점은 여전히 있다. 우리는 호스팅 프리뷰 경로를 테스트했을 뿐 로컬 웨이트가 아니다. 스크린샷 한 장으로는 OCR 견고성, 차트 추론, 다국어 UI 성능, 이미지 크롭에서의 동작을 확립할 수 없다. 모델은 또한 계정 쉐브론을 놓쳤고 프롬프트의 불확실성 지시를 실패했다.

## GLM 실행에서 얻은 배포 노트

셀프 호스팅 쪽은 원커맨드 관리형 엔드포인트가 아니었다. 우리는 각 96 GB짜리 NVIDIA RTX PRO 6000 Blackwell Server Edition GPU 4장으로 **RunPod Secure Cloud**에 배포했다.

첫 부팅에는 다음이 포함됐다:

- 체크포인트 파일 213개, 약 342 GB 다운로드;
- 체크포인트 저장소에서 작은 `glm52_vision` 플러그인 설치;
- GPU당 약 84.93 GiB 웨이트 로드;
- 최대 모델 길이 250K에서 508,955토큰 FP8 KV 풀 생성; 그리고
- 커스텀 NF3, MXFP8, 스파스 어텐션, 컬렉티브 커널의 컴파일 및 워밍업.

퍼블리셔의 사전 빌드된 GHCR 비전 이미지는 우리 실행 중에 익명 풀을 거부했다. 그래서 공개된 `madeby561/vllm-glm52-nvfp4-nf3-hybrid:v3` 기본 런타임을 쓰고 Pod 안에서 저장소의 비전 플러그인을 설치했다. 엔드포인트가 정상 상태가 되자 표준 OpenAI 호환 `/v1/chat/completions` API를 노출했다.

우리는 결과를 로컬에 저장하고, GPU 워크로드를 중지하고, 벤치마크 Pod와 그 500 GB 볼륨을 삭제했다. 이는 전용 원스톱 배포였기 때문에, 셋업 비용을 요청당 모델 가격처럼 비교 가능한 것으로 의도적으로 제시하지 않는다.

## 반복되는 실패: 확신에 찬 완전성

두 답변 모두 이렇게 끝났다:

```text
6) Unknowns: None.
```

그러나 두 답변 모두 완전하지 않았다. 둘 다 이메일 칩의 쉐브론을 놓쳤고, GLM은 빨간 테두리와 포커스 상태도 놓쳤다. WebBrain의 비전 프롬프트가 정확히 미지수를 요구하는 이유다: 플래닝 에이전트는 시각 해석이 불확실할 때를 알아야 한다.

모델들은 대신 `Unknowns`를 닫아야 할 체크박스로 취급했다. 이 동작은 단순한 OCR 누락보다 위험하다. 다운스트림 플래너가 DOM이나 접근성 트리를 교차 확인할 이유를 전혀 주지 않기 때문이다. 따라서 프로덕션 에이전트는 확신에 찬 스크린샷 캡션을 진실로 취급하기보다 비전과 구조화된 페이지 읽기를 계속 병합해야 한다.

## 최종 판정

**이 동결 스크린샷에서는 Inkling Small의 승리다.** GLM의 완벽한 가시 텍스트 리콜에 필적했고, 오류 표현의 더 많은 부분을 포착했으며, 포커스 상태를 맞혔고, 우리가 테스트한 경로에서 훨씬 빨리 돌아왔다.

**GLM-5.2 Vision은 여전히 중대한 테스트를 통과한다.** 서드파티 오픈 파생 모델이 텍스트 우선 744B급 백본에 동작하는 스크린샷 이해를 부여했다. 커뮤니티 하이브리드는 여기에서 Inkling Small만큼 시각적으로 정밀하지는 않았지만, 브라우저 플래너를 도울 만큼 정확했다: 정확한 텍스트, 올바른 페이지 목적, 올바른 오류, 올바른 차단 요소, 지어낸 라벨 없음.

더 넓은 결론은 오픈 모델 생태계의 양쪽 모두에 고무적이다. 미국 릴리스는 진정으로 경쟁력 있고 네이티브 멀티모달이 되어 간다. 중국 오픈 백본은 갈수록 강해지고 — 충분히 개방돼 — 원래의 API 경로가 노출하지 않는 능력들의 플랫폼이 될 수 있다. 격차는 좁혀지고 있지만, 경로가 중요하다: 네이티브 멀티모달 훈련이 오늘 더 나은 답을 만들었고, 오픈 조합이 그 놀라운 답을 애초에 가능하게 했다.

원시 아티팩트:

- [Inkling Small 결과](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter.json)
- [Inkling Small 평가](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter-evaluation.json)
- [GLM-5.2 Vision 결과](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid.json)
- [GLM-5.2 Vision 평가](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-evaluation.json)
- [GLM-5.2 Vision 배포 기록](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-deployment.json)

<div class="callout">
<strong>방법론적 한계.</strong> 스크린샷 한 장은 프로브이지 일반 비전 벤치마크가 아니다. 이 픽스처는 정확한 OCR, 폼 상태, 색상 기반 검증, 의미적 차단 요소, 작은 실행 가능 쉐브론을 동시에 테스트하기 때문에 유용하다. 다른 페이지는 좁은 순위를 뒤집을 수 있다. 이 결과는 라우팅과 후속 테스트를 지지하지, 보편적인 멀티모달 서열을 확립하지는 않는다.
</div>
