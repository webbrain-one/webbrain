---
title: >
  Liquid LFM 2.5-8B-A1B와 브라우저 도구 호출: 새 온디바이스 MoE가 자리할 곳
slug: liquid-lfm25-tool-calling
sortOrder: 10
date: 2026-05-31
readTime: 7 min read
description: >
  Liquid AI의 LFM 2.5-8B-A1B(전체 8.3B / 활성 1.5B MoE)를 브라우저 에이전트 도구 호출 벤치마크에 추가했습니다. Claude Sonnet 4.6 기준으로는 작은 Qwen 두 모델에 이기지만 Gemma 4-E2B에는 밀립니다. 여기에, 모든 채점 방식을 다시 바꾸는 도구 스키마 드리프트 버그와, 라이선스 비대칭(LFM의 $10M 매출 절벽 vs Gemma 4의 순수 Apache 2.0)이 증류 판단을 Gemma로 기울이는 이유까지.
excerpt: >
  Liquid AI가 방금 내놓은 LFM 2.5-8B-A1B(전체 8.3B / 활성 1.5B 희소 MoE)가 브라우저 에이전트 벤치마크에 합류했습니다. Claude Sonnet 4.6 앞에서 작은 Qwen 둘을 넘고 Gemma 4-E2B에 근접한 거리까지 갑니다 — 다만 소형 모델 증류 자리에서는, 순수 Apache 2.0이 여전히 $10M 매출 절벽이 붙은 LFM 라이선스를 이깁니다. 또한 우리가 잡아낸 도구 스키마 드리프트 버그와 내놓은 동결(freeze) 수정에 대해.
titleTag: >
  Liquid LFM 2.5-8B-A1B와 브라우저 도구 호출: 새 온디바이스 MoE가 자리할 곳 - WebBrain 블로그
ogTitle: >
  Liquid LFM 2.5-8B-A1B와 브라우저 도구 호출: 어디에 놓이나
ogDescription: >
  Liquid AI의 온디바이스 MoE(전체 8B / 활성 1.5B)를 브라우저 에이전트 벤치마크로 검증하고, 그 과정에서 잡아낸 방법론 버그.
twitterTitle: >
  Liquid LFM 2.5-8B-A1B와 브라우저 도구 호출: 어디에 놓이나
twitterDescription: >
  온디바이스 8B/활성 1.5B MoE vs Sonnet 4.6. 여기에, 앞으로의 모든 벤치마크 채점을 소급해 바꾸는 도구 스키마 드리프트 버그까지.
keywords:
  - LFM 2.5
  - LFM2.5-8B-A1B
  - Liquid AI
  - on-device LLM
  - MoE
  - tool calling
  - browser agent
  - Claude Sonnet 4.6
  - WebBrain
  - Liquid Foundation Model
  - sparse mixture of experts
tags:
  - LFM 2.5
  - LFM2.5-8B-A1B
  - Liquid AI
  - on-device LLM
html: true
lede: >
  우리는 Liquid AI의 **LFM 2.5-8B-A1B** — 방금 공개된 온디바이스 희소 Mixture-of-Experts 모델 — 를 브라우저 에이전트 도구 호출 벤치마크에 추가했습니다. Claude Sonnet 4.6 기준으로는 작은 Qwen 두 모델(0.8B와 2B)에 이기고, 토큰당 1.5B 파라미터만 활성화하면서도 Gemma 4-E2B에 근접한 위치에 옵니다. 같은 실행은 앞으로의 모든 벤치마크 채점을 소급해 바꾸는 방법론 버그도 드러냈습니다. WebBrain 도구 스키마가 실행 사이에漂移하면 “Sonnet 대비” 점수가 불공정해집니다. 우리는 스키마를 동결해 이를 고쳤습니다.
---

## LFM 2.5-8B-A1B란 무엇인가

Liquid AI는 2026년 5월 28일에 [LFM 2.5-8B-A1B](https://www.liquid.ai/blog/lfm2-5-8b-a1b)를 출시했습니다 — 이 벤치마크 불과 며칠 전입니다. 온디바이스 배포를 위해 만들어진 하이브리드 희소 MoE로, **전체 파라미터 8.3B, 토큰당 활성 1.5B**입니다(이름의 “A1B”는 활성이 대략 1B임을 나타냅니다). 아키텍처는 Liquid의 LFM2 본체(24개 레이어: 18개의 게이티드 짧은 컨볼루션 “LIV” 블록과 6개의 그룹드 쿼리 어텐션 블록)에 3번째 레이어부터 레이어별 희소 MoE FFN을 짝짓습니다 — 레이어당 32개 전문가를 normalized-sigmoid 게이팅 기반 top-4 라우팅으로 고릅니다. 컨텍스트 윈도우는 131,072 토큰. 사전 학습은 38T 토큰이며, 지시 따르기·도구 사용·수학·지식 추론을 명시적으로 겨냥한 대규모 RL 사후 학습이 뒤따릅니다.

이 연구소는 MIT의 liquid-neural-networks 연구에서 독립한 곳으로, 프런티어급 정확도를 좇기보다 엣지 — 스마트폰, 노트북, NPU — 에서의 효율 중심으로 LFM 시리즈를 쌓아 왔습니다. 8B-A1B 변형은 또한 명시적인 *추론* 모델이기도 합니다 — 최종 답 앞에 명확한 chain of thought를 만듭니다. 이細節는 브라우저 작업에서 모델이 어떻게 행동하는지에 중요한 것으로 드러났습니다. 오픈 웨이트는 [Hugging Face](https://huggingface.co/LiquidAI)에 있습니다. 우리는 Ollama의 `maternion/lfm2.5` 패키지를 통해 `localhost:11434`에서 테스트했습니다 — 벤치마크 나머지 부분과 동일한 하네스입니다.

우리의 시선을 잡은 것은, Liquid AI가 2.5 라인이 IFEval과 IFBench에서 동급 소형 모델을 앞선다고 주장하고, 도구 사용을 RL 학습의 1급 목표로 내세웠다는 점입니다. 브라우저 도구 호출은 더 엄격한 시험입니다 — 모델은 큰 스키마에서 올바른 도구를 골라 유효한 인자를 넘겨야 합니다. 스키마가 실제 WebBrain 도구일 때 도구 사용 학습 주장이 얼마나 버티는지 보고 싶었습니다.

## 우리가 잡아낸 버그(그리고 바꾼 것)

LFM 2.5의 첫 실행은 형편없이 보였습니다 — Sonnet과 일치율 34%, 14개 모델 중 꼴찌. 우리는 그대로 쓰려다 수상한 점을 발견했습니다. LFM 2.5가 본 시스템 프롬프트와 도구 목록은, 일주일 전 Sonnet이 본 것과 같지 않았던 것입니다.

WebBrain의 도구 스키마는 `src/chrome/src/agent/tools.js`에 있으며 릴리스 사이에 계속 바뀝니다. 5월 23일 기준선 실행(Sonnet이 정의한 것)과 5월 30일 LFM 실행 사이에 두 도구가 사라졌고(`execute_js`, `download_file`) 세 도구가 추가됐습니다(`drag_drop`, `hover`, `wait_for_stable`). 시스템 프롬프트도 바뀌었습니다. 그래서 Sonnet의 100개 선택 중 8개는 LFM 2.5가 접근조차 할 수 없는 도구였습니다. 다른 스키마를 상대로 “Sonnet과 일치”를 채점하는 것은 무효입니다.

우리는 벤치마크 러너에 **frozen baseline** 모드를 추가해 이를 고쳤습니다. Sonnet 실행 당시의 시스템 프롬프트와 도구 배열 스냅샷을 모든 비교에 그대로 재생하는 방식입니다. 러너는 이제 `--freeze freeze/baseline-2026-05-23.json`을 받아 스키마를 고정합니다. frozen baseline으로 LFM 2.5를 다시 돌리면:

```
node test/llm/run-llamacpp.mjs \
  --freeze freeze/baseline-2026-05-23.json \
  --base http://localhost:11434/v1 \
  --model maternion/lfm2.5
```

<div class="callout">
<strong>동결은 겉치레가 아닙니다.</strong> 이를 추가하자 LFM 2.5의 Sonnet과 일치율이 <strong>34% → 40%</strong>로 올라갔습니다. 6%포인트는 참조 실행이 본 것과 같은 도구 목록과 같은 시스템 프롬프트를 모델에 주기만 해도 되돌아왔습니다. 이것이 우리가 그동안 안고 있던 방법론 오차의 크기이며, 앞으로의 어떤 비교에도 그대로 스며들었을 것입니다. 이 시점 이후 우리가 공개하는 모든 벤치마크는 frozen baseline을 사용합니다.
</div>

## LFM 2.5 비교

frozen baseline에서 LFM 2.5는 Sonnet과 일치율 40%, 더 엄격한 “Sonnet이 도구를 골랐을 때 일치” 지표에서 38%(Sonnet이 도구를 반환하지 않은 8개 사례를 제외한 값), 도구 호출률 83%를 기록했습니다. 리더보드에서의 자리는 다음과 같습니다:

| # | 모델 | Sonnet 대비 일치 | 일치(도구 선택 시만) | 도구 호출률 | 분류 |
| --- | --- | --- | --- | --- | --- |
| — | **Claude Sonnet 4.6** <span class="badge badge-good">기준</span> | 100% | 100% | 92% | API |
| 1 | Qwen 3.6-27B | 77.0% | 77.2% | 92% | 27B 밀집 |
| 2 | MiniMax M2.7 | 77.0% | 76.1% | 88% | API |
| 3 | Intel Gemma 4-31B-it-int4 | 74.0% | 72.8% | 88% | 31B int4 |
| 4 | Qwen 3.5-4B | 73.0% | 71.7% | 82% | 4B 밀집 |
| 5 | Gemma 4-26B-A4B | 71.0% | 70.7% | 87% | 26B / 4B 활성 |
| 6 | Qwen 3.6-35B-A3B | 70.0% | 70.7% | 90% | 35B / 3B 활성 |
| 7 | Qwen 3.5-9B | 70.0% | 69.6% | 90% | 9B 밀집 |
| 8 | Gemma 4-E4B | 68.0% | 68.5% | 87% | 4.5B 실효 |
| 9 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 30B |
| 10 | Gemma 4-E2B | 63.0% | 60.9% | 76% | 2.3B 실효 |
| 11 | Browser-Use 30B-A3B | 43.0% | 45.7% | 93% | 30B / 3B 활성 |
| 12 | **Liquid LFM 2.5-8B-A1B** <span class="badge badge-new">신규</span> | 40.0% | 38.0% | 83% | **8.3B / 1.5B 활성** |
| 13 | Qwen 3.5-0.8B | 37.0% | 34.8% | 90% | 0.8B 밀집 |
| 14 | Qwen 3.5-2B | 36.0% | 34.8% | 89% | 2B 밀집 |

## 올바른 비교: 활성 / 실효 연산량 기준

생 순위(14개 중 12위)는 오해를 부릅니다. “전체 파라미터” 열이 이 모델들에서 서로 아주 다른 의미를 갖기 때문입니다. LFM 2.5-8B-A1B는 8.3B 웨이트를 저장하지만 토큰당 발화하는 것은 1.5B뿐입니다. Gemma 4 E 시리즈는 MatFormer + Per-Layer Embeddings를 써서, 저장 부피는 더 크더라도 “2.3B 실효”가 실제 런타임 비용을 뜻합니다. Qwen 3.5 소형 모델은 평범한 밀집형입니다. 정직한 비교는 *추론 시점의 활성 또는 실효 파라미터* 기준입니다:

| 모델 | 활성 / 실효 | 저장 | Sonnet 대비 일치 | 도구 호출률 |
| --- | --- | --- | --- | --- |
| Gemma 4-E2B | 2.3B 실효 | ~5.1B | 63.0% | 76% |
| Qwen 3.5-2B (밀집) | 2.0B | 2.0B | 36.0% | 89% |
| **Liquid LFM 2.5-8B-A1B** | 1.5B 활성 | 8.3B | 40.0% | 83% |
| Qwen 3.5-0.8B (밀집) | 0.8B | 0.8B | 37.0% | 90% |

활성 파라미터 1–2.5B 대역에서 Gemma 4-E2B는 63%로 여전히 브라우저 에이전트의 확고한 챔피언입니다 — 이 체급에는 근접한 것도 없습니다. LFM 2.5는 40%로 그중 2위이며, 비슷한 활성 연산량으로 작은 Qwen 둘을 3–4포인트 앞섭니다. 짚어 둘 것은, LFM 2.5가 이 그룹에서 가장 큰 *저장* 부피를 가진다는 점입니다(fp16에서 8.3 GB 웨이트, int4에서 약 4.6 GB). 즉 런타임에는 작아도 디스크에서는 작지 않습니다 — MoE의 트레이드오프입니다.

2.5 라인이 도구 사용에 맞춰 튜닝됐다는 Liquid AI의 주장은 데이터로 부분적으로 뒷받침됩니다. 도구 호출률 83%는 “도구는 확실히 부르되 틀리는” 소형 Qwen(89–90%)과 좀 더 신중한 Sonnet의 92% 사이에 놓입니다. 모델은 *올바른 빈도로* 도구를 손을 뻗는 것을 배웠습니다. 밀리는 지점은 도구 *선택* — 주어진 DOM 조작 작업에 맞는 도구를 고르는 부분입니다. 우리는 그 일부가 추론 전용 학습 탓이라 봅니다: CoT 우선 모델은 행동 전에 숙고로 토큰을 태우기 때문에, 한 번의 샷 벤치마크에서는 “도구 호출 없음”으로 보이지만 두 번째 턴에서라면 맞는 판단이었을 경우가 있을 수 있습니다.

## LFM 2.5가 Sonnet과 갈리는 지점

작업별 분해를 보면 차이는 무작위가 아니라 체계적입니다. LFM 2.5는 Sonnet과 견줘 뚜렷한 도구 선호 편향을 보입니다:

- **`get_accessibility_tree`를 적게 씁니다:** 18번 선택 vs Sonnet의 32번. 접근성 트리는 “행동 전에 페이지 구조를 살피라”는 표준 도구이며, Sonnet은 다른 어떤 도구보다 자주 부릅니다.
- **`navigate`를 적게 씁니다:** 14 vs Sonnet의 23. LFM 2.5는 Sonnet이 그냥 현재 탭에서 이동하는 상황에서 `new_tab`이나 `research_url`로 갈 때가 있습니다.
- **`read_page`와 `research_url`를 과하게 씁니다:** 13 + 9 vs Sonnet의 5 + 0. Sonnet은 이 100개 사례에서 `research_url`을 한 번도 고르지 않았습니다. LFM 2.5는 콘텐츠 읽기 도구를 기본 반응으로 집어 듭니다.
- **도구 없음 응답이 더 많습니다:** LFM 2.5가 텍스트만 낸 사례 17개, Sonnet은 8개. 그중 열세 개는 Sonnet이 실제 도구를 고른 사례와 겹칩니다.

이건 “모델이 브라우저 행위에 대해 추론하지 못한다”보다 “모델은 무엇을 먼저 해야 하는지에 대해 다른 이론을 갖고 있다”로 읽힙니다. 그 본능은 콘텐츠에 행동하기 전에 먼저 읽는 것; Sonnet의 본능은 먼저 페이지 구조를 살펴보는 것. 둘 다 정합적인 전략입니다. 다만 다를 뿐입니다.

## WebBrain에서 LFM 2.5의 자리

토큰당 활성 파라미터 1.5B로, LFM 2.5-8B-A1B는 온디바이스 추론에서 쓸모 있는 틈에 앉습니다: Gemma 4-E2B(2.3B 실효)와 비슷한 런타임 비용, 오픈 웨이트, 첫날부터 노트북과 NPU를 겨냥해 설계됨, 도구 사용 튜닝. 우리는 앞서 [쓴 적](/blog/llm-tool-calling-benchmark)이 있듯 앞으로의 WebBrain 릴리스에서 WebGPU로 브라우저 내 추론을 실으려 하며, 그 경로에서의 모델 선택 문제는 “성능 좋은 GPU에서의 최고 모델”이라는 질문과 근본적으로 다릅니다. *토큰당 연산 비용*이 낮게 유지되고, 브라우저에 주어진 메모리 예산에 들어가고, 사용자 기계에 부하가 걸려도 우아하게 성능이 내려가는 모델이 필요합니다. 그 관점 보면 한 번에 1.5B만 활성화하는 MoE는 바로 원하는 아키텍처입니다 — 웨이트 로딩 비용은 한 번만 내고 이후엔 싸게 돕니다.

오늘 브라우저 작업의 순수 도구 라우팅에서는 여전히 Gemma 4-E2B가 63%로 소형 모델 1순위입니다. LFM 2.5는 그 연산 클래스에서 40%로 차순위이며, 모델은 완전히 새로 — 이것은 우리가 가진 이 모델에 대한 첫 WebBrain 측정입니다. Liquid AI의 온디바이스 배포 집중은 또한, 추론 이야기(양자화, 모바일 NPU 경로, 결정론적 지연)를 클라우드 스케일 서빙을 겨냥한 연구실들보다 더 진지하게 다룬다는 뜻이기도 합니다. 우리 사용 사례에는 이것이 중요합니다.

다음에 시도할 두 가지 구체적인 일: (1) WebBrain 시스템 프롬프트를 조정해 읽기 우선이 아니라 검사 우선으로 도구 선택을 밀기 — 이 변화만으로도 재학습 없이 몇 포인트를 되찾을 수 있을지 모릅니다; (2) 한 번의 샷 채점 대신 멀티턴 에이전트 루프로 재실행 — CoT 추론 모델은 “첫 도구 호출” 평가에서 아마 과소 채점됩니다.

## 결론: 증류에는 여전히 Gemma 4-E2B

소형 모델을 골라 그 위에 *무언가를 builds* — 증류, 파인튜닝, 확장 프로그램이나 앱에 동봉 — 하려는 사람 입장에서 지금 판단은 접전이 아닙니다. Gemma 4-E2B가 더 나은 선택이며, 그것은 브라우저 도구 호출에서 23포인트 차이(Sonnet 대비 63% vs 40%) 때문만도 아닙니다.

라이선스도 중요합니다. Gemma 4는 [순수 Apache 2.0](https://ai.google.dev/gemma/terms)으로 나옵니다 — 자체적인 제한적 라이선스를 실었던 이전 Gemma 세대에서의 분명한 변화입니다. 매출 임계값도, 사용 조건 단서도, 나중에 와서 다시 협상할 의무도 없습니다. Gemma 4를 파인튜닝하고, 파생 모델을 상업적으로 재배포하고, Google 자체 제품과 경쟁하는 것까지 누구에게도 묻지 않고 할 수 있습니다.

LFM 2.5는 [LFM Open License v1.0](https://www.liquid.ai/lfm-license)으로 나옵니다. Apache-2.0에서 파생됐지만 결과가 따르는 조항 하나를 덧붙입니다: 상업적 사용은 *연간 매출이 $10M USD 미만인 동안에만* 무료라는 것입니다. 임계값을 넘기면 상업적 허용이 종료되고 — 유료 라이선스를 위해 `sales@liquid.ai`에 연락해야 합니다. Liquid 쪽에서 보면 이건 완전히 당연합니다. 그에겐 Google 같은 “연구를 손실 리더로 감수하는” 예산이 없고, $10M 하한은 취미 사용자·연구자·매출 이전 스타트업이 모델을 자유롭게 쓰게 하면서 엔터프라이즈 끝부분에서 수익화하도록 조정된 값입니다. 젊은 연구실로선 합리적인 비즈니스 모델입니다.

하지만 당신이 하드웨어 타깃에 자체 증류할 모델을 정하는 스타트업이나 오픈소스 프로젝트라면, 그 $10M 절벽은 미래의 내가 짊어질 문제로서值得 생각합니다. 프로젝트가 성공해 3년 뒤 임계값을 넘으면, 도중에 재협상하거나 스택을 다른 기반으로 다시 쓰는 처지에 놓이게 됩니다. Gemma 4에는 그런 리스크가 없습니다 — 시작할 때의 라이선스가 그대로 유지되는 라이선스입니다.

정리하면: LFM 2.5는 지켜볼 만한 연구실이 낸 흥미로운 온디바이스 아키텍처이고, 라인이 진화하면 다시 측정하겠습니다. 오늘의 WebBrain 소형 모델 자리에는 Gemma 4-E2B를 그대로 씁니다.

## 재현성

frozen baseline(Sonnet의 5월 23일 실행에서 온 시스템 프롬프트 + 도구 배열, 41개 도구, 시스템 해시 `5c4fac1387025050`)과 러너 패치는 리포지토리에 있습니다. 자신의 Ollama 인스턴스에서 이 LFM 2.5 결과를 재현하려면:

```
ollama pull maternion/lfm2.5
export WB_FREEZE_BASELINE=test/llm/freeze/baseline-2026-05-23.json
node test/llm/run-llamacpp.mjs \
  --base http://localhost:11434/v1 \
  --model maternion/lfm2.5
```

이런 배너가 보여야 합니다:

```
▸ FROZEN baseline loaded: test/llm/freeze/baseline-2026-05-23.json
  source: anthropic/claude-sonnet-4.6 @ 2026-05-23T18-47-31-246Z
  tools=41, systemBytes=35242, systemHash=5c4fac1387025050…
```

그 배너가 보이지 않으면, 실행은 라이브(드리프트하는) 스키마 위이며 숫자들은 비교 가능하지 않습니다.

모든 데이터와 인터랙티브 탐색기:

- [github.com/webbrain-one/webbrain/tree/main/test/llm/analysis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis) — 스프레드시트와 작업별 HTML 매트릭스
- [freeze/baseline-2026-05-23.json](https://github.com/webbrain-one/webbrain/blob/main/test/llm/freeze/baseline-2026-05-23.json) — 러너가 고정하는 스냅샷

Tags: #LFM2.5 #LiquidAI #SmallLanguageModel #ToolCalling #BrowserAgent #OnDeviceAI
