---
title: >
  WebBrain Compass가 라이브됐고, 다음에 벤치마킹할 로컬 모델은 이것들입니다
slug: webbrain-cloud-local-model-benchmarks
sortOrder: 1
date: 2026-06-19
readTime: 5 min read
description: >
  WebBrain Compass가 최신 main 브랜치에 배포됐으니, 로컬 LLM을 실행하거나 직접 API 키를 가져오지 않고도 WebBrain을 써볼 수 있습니다. 호스팅 경로는 요청 수 제한이 있지만, 브라우저 에이전트가 어떤 느낌인지 보기엔 충분합니다. 다음: VibeThinker-3B, Gemma 4 12B Coder, DiffusionGemma 26B, Cohere North-Mini-Code 30B를 실용적인 로컬 VRAM 대역별로 벤치마킹합니다.
excerpt: >
  WebBrain Compass가 최신 main 브랜치에 라이브됐습니다. 즉, 로컬 LLM이나 API 접근 없이도 WebBrain을 써볼 수 있습니다. 요청 수 제한은 있지만 첫 체험엔 유용합니다. 하드웨어 대역별 다음 로컬 모델 벤치마크 세트도 준비하고 있습니다: 4-12GB, 12-24GB, 24-64GB VRAM.
titleTag: >
  WebBrain Compass가 라이브됐고, 다음에 벤치마킹할 로컬 모델은 이것들입니다 - WebBrain 블로그
ogTitle: >
  WebBrain Compass가 라이브됐고, 다음 로컬 모델 벤치마크 목록도
ogDescription: >
  로컬 LLM이나 API 키 없이 최신 main 브랜치에서 WebBrain을 써보고, VRAM 티어별 실용 로컬 모델에 대한 다음 벤치마크를 팔로우하세요.
twitterTitle: >
  WebBrain Compass가 라이브됐습니다
twitterDescription: >
  제한된 첫 체험에 로컬 LLM이나 API 키가 필요 없습니다. 다음: VRAM 티어별 로컬 모델 벤치마크.
keywords:
  - WebBrain Compass
  - WebBrain
  - local LLM
  - browser agent
  - VibeThinker-3B
  - Gemma 4 12B Coder
  - DiffusionGemma
  - Cohere North-Mini-Code
  - local model benchmark
  - VRAM
tags:
  - WebBrain Compass
  - VibeThinker-3B
  - Gemma 4 12B Coder
  - DiffusionGemma
html: true
lede: >
  두 가지 소식입니다. 첫째: **WebBrain Compass가 이제 라이브입니다** 최신 `main` 브랜치에서. 그래서 로컬 LLM 없이, 자체 API 접근 없이도 WebBrain을 시작할 수 있습니다. 소량의 호스팅 요청으로 제한되지만, 제품 루프를 보고, 브라우저 에이전트 흐름을 테스트하고, 직접 로컬이나 API 기반 모델을 붙일지 결정하기엔 충분합니다. 둘째: 다음 벤치마크 패스는 사람들이 실제로 가진 하드웨어에 맞는 최고의 로컬 모델에 집중하며, VRAM별로 묶습니다.
---

## WebBrain Compass가 라이브됐습니다

지금까지 WebBrain을 진지하게 써보려면 두 가지 중 하나를 준비해야 했습니다: 로컬 모델 서버, 또는 호스팅 모델 제공자의 API 키. 꾸준한 사용엔 여전히 이게 최선의 셋업이지만, 첫 체험엔 마찰이 너무 큽니다.

새로운 클라우드 경로가 그 첫 실행의 걸림돌을 없앱니다. [WebBrain GitHub 저장소](https://github.com/webbrain-one/webbrain)에서 최신 `main` 브랜치를 받아 설치하고, 평소처럼 WebBrain을 실행하세요. 로컬 LLM이나 외부 API 제공자를 설정하지 않고도 내장 WebBrain Compass 경로로 제한된 수의 요청을 쓸 수 있습니다.

무제한 호스팅 티어를 의도한 게 아닙니다. 요점은 더 단순합니다: WebBrain을 설치하고, 브라우저 에이전트를 써보고, 모델 셋업에 시간을 쓰기 전에 워크플로우가 합당한지 확인할 수 있어야 합니다.

<div class="callout">
<strong>추천 경로:</strong> 최신 <code>main</code> 브랜치에서 설치하고, 먼저 제한된 WebBrain Compass 요청을 써본 뒤, 더 무거운 사용에 준비가 됐을 때 로컬이나 API 기반 모델로 전환하세요.
</div>

## 다음에 벤치마킹하는 것

다음 벤치마크 세트는 실용적인 로컬 배포에 관한 것입니다. "최고의 모델"은 하나의 범주가 아닙니다. 48GB 카드에서 뛰어난 모델은 노트북 GPU를 쓴 사람에겐 무의미할 수 있고, 빨라서 기분 좋을 만큼 작은 모델은 더 어려운 브라우저 에이전트 플래닝엔 너무 약할 수 있습니다.

그래서 다음 후보들을 대략적인 VRAM 대역으로 묶고 있습니다.

## 4GB부터 12GB VRAM

| 모델 | 목록에 오른 이유 |
| --- | --- |
| [VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B) | 자기 체급 이상을 할 가능성이 가장 큰 소형 모델 후보입니다. 커뮤니티의 주장은 단순합니다: 자기 크기 급 근처의 모델들을 이기고 훨씬 큰 모델들에게도 도전하고 있으며, 이전 버전은 이미 강력한 수학 벤치마크 성능을 보였습니다. WebBrain에겐 그 추론이 도구 선택과 브라우저 제어로 이어지는지가 질문입니다. |

3B 모델의 쓸모는 단순히 들어맞는다는 데만 있지 않습니다. 12B+ 모델이면 짜증나게 만들 하드웨어에서도 브라우저 에이전트 루프를 상호작용적으로 유지할 만큼 빨라질 수 있습니다. VibeThinker-3B가 툴 콜링에서 실력을 보여주면, 입문용 로컬 사용의 진지한 기본 후보가 됩니다.

## 12GB부터 24GB VRAM

| 모델 | 목록에 오른 이유 |
| --- | --- |
| [Gemma 4 12B Coder Fable5 Composer 2.5 GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF) | 이미 강력한 베이스 위에 만들어졌고, 코딩으로 튜닝됐고, 거부 응답을 줄였고, 262k 컨텍스트 윈도우 목표로 공개됐습니다. Fable 흔적은, 모델이 긴 작업 상태와 편집 의도를 메모리에 유지해야 하는 에이전트 스타일 작업에서 특히 흥미롭게 만듭니다. |

이건 단일 소비자 GPU를 쓴 WebBrain 사용자에겐 아마 가장 중요한 티어일 겁니다. 좋은 12B 코더는 지저분한 페이지에 대해 추론할 만큼 크면서도, 모든 액션을 대기로 바꾸지 않고 로컬로 돌릴 만큼 작을 수 있습니다.

## 24GB부터 64GB VRAM

| 모델 | 목록에 오른 이유 |
| --- | --- |
| [DiffusionGemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it) | Gemma 4 26B는 이미 우리 사용 사례에서 가장 쓸 만한 오픈 로컬 모델 패밀리 중 하나였습니다. 확산 변형은 소비자 하드웨어에서 매우 높은 처리량이 보고되고 있어서 흥미롭습니다. 그 속도가 도구 품질을 유지하면서 버텨낸다면, 로컬 에이전트의 트레이드오프를 바꿀 수 있습니다. |
| [Cohere North-Mini-Code 1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0) | 코드와 리트리벌을 꾸준히 진지하게 다룬 연구실의 새로운 30B 코딩 모델입니다. 이건 "로컬 코딩 천장을 밀어올리는" 후보입니다: 가장 작은 셋업용은 아니지만, 더 강한 로컬 플래닝과 코드 편집 동작을 원하는 사용자가 테스트할 가치는 충분합니다. |

이 티어는 로컬이 품질에서 소형 호스팅 모델 경로와 경쟁하기 시작하면서, 자기 하드웨어의 프라이버시와 지연 시간 프로파일을 유지하는 지점입니다. 벤치마크의 질문은 단순히 "어떤 모델이 가장 높은 점수를 받나?"가 아닙니다. "어떤 모델이 초당 최고의 액션 품질을 주나?"도 있습니다.

## 먼저 테스트하지 않는 것

0xSero의 더 넓은 추천 목록은 매우 큰 멀티-GPU 셋업용 GLM-5.2-REAP도 언급했습니다. 우리는 이번 WebBrain 로컬 벤치마크 첫 패스에서 그것을 의도적으로 뺐습니다.

그건 모델에 대한 판단이 아닙니다. 범위 결정입니다. 워크스테이션 GPU 여러 장이나 클러스터링된 소형 시스템 같은 게 필요해지는 순간, 그건 대부분의 WebBrain 사용자가 하는 질문에 답하는 걸 멈춥니다: 이미 가진 하드웨어에서 로컬로 무엇을 돌려야 하나?

## 어떻게 채점할 것인가

첫 패스는 최근 브라우저 에이전트 포스트들과 같은 기본 기준을 씁니다: 고정된 프롬프트와 툴 스키마, 첫 액션의 도구 선택, 파싱 가능성, 지연 시간, 실패 모드. 우리가 관심 갖는 건 실제 브라우저 루프와의 접촉에서 버텨내는 모델 동작이지, 리더보드 주장만이 아닙니다.

각 모델에 대한 주요 질문은:

- 도구를 신뢰성 있게 호출하나, 아니면 채팅 어시스턴트 산문으로 되밀려나?
- 올바른 첫 브라우저 액션을 고르나?
- 매번 파싱 가능한 인자를 내보내나?
- 에이전트가 여전히 쓸 만하다고 느껴질 만큼 빠른 상태를 유지하나?
- 평범한 브라우저 작업을 마땅한 빈도보다 더 자주 거부하나?

클라우드 경로는 누구나 오늘 저마찰로 WebBrain을 써볼 방법을 줍니다. 로컬 벤치마크 패스는 다음 결정을 더 분명히 해야 합니다: 제한된 호스팅 요청을 넘을 준비가 됐을 때, 자기 하드웨어에서 어떤 모델을 돌려야 하나?
