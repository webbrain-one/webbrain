---
title: >
  GLM-5.2는 아직 WebBrain의 새로운 플래너 기준이 아니다
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  NVIDIA에서 z-ai/glm-5.2를 WebBrain의 동결, 전체, 중간, 컴팩트 브라우저 에이전트 첫 도구 플래너 스위트를 통과시켰습니다. 오래된 Sonnet 기준보다 더 강한 프런티어 오픈 모델 후보여야 하지만, 이 좁은 플래너 결과는 더 신중합니다.
excerpt: >
  GLM-5.2는 재개 실행 이후 전송 오류 없이 100 케이스의 WebBrain 플래너 스위트 네 개를 완료했습니다. 동결 행은 Sonnet 정합 69%, 정확한 첫 호출 21개, 이상적 도구 이름 일치 36개에 도달합니다.
titleTag: >
  GLM-5.2는 아직 WebBrain의 새로운 플래너 기준이 아니다 - WebBrain 블로그
ogTitle: >
  GLM-5.2는 아직 WebBrain의 새로운 플래너 기준이 아니다
ogDescription: >
  z-ai/glm-5.2는 NVIDIA에서 WebBrain의 동결, 전체, 중간, 컴팩트 플래너 스위트를 완료했지만, 첫 도구 결과는 아직 그를 새로운 WebBrain 기준점으로 만들지 않습니다.
twitterTitle: >
  GLM-5.2 WebBrain 플래너 벤치마크
twitterDescription: >
  NVIDIA를 통한 GLM-5.2: 동결/전체/중간/컴팩트 WebBrain 첫 도구 플래너 결과, 동결 스위트에서 Sonnet 정합 69%, 서빙 속도 주장 없음.
keywords:
  - WebBrain
  - GLM-5.2
  - z-ai
  - NVIDIA
  - browser agent
  - planner benchmark
  - tool calling
  - frontier model
tags:
  - GLM-5.2
  - NVIDIA
  - z-ai
lede: >
  `z-ai/glm-5.2`는 WebBrain이 주목해야 할 종류의 오픈 프런티어 모델 후보입니다. 우리는 NVIDIA의 OpenAI 호환 chat-completions 엔드포인트를 사용해 동결된 WebBrain 플래너 세트와 현재의 Full, Mid, Compact 프롬프트 티어를 통과시켰습니다. 사전 기대는 높았습니다: 이 부류의 모델은 많은 일반적인 설정에서 오래된 Sonnet 기준보다 나아야 하기 때문입니다. 그러나 WebBrain의 첫 도구 브라우저 플래너 하네스에서 결과는 유용하지만 기준을 세우는 것은 아닙니다.
---

## 이 실행이 중요한 이유

[NVIDIA의 API 레퍼런스는 `z-ai/glm-5.2`](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2)를 chat-completions API를 통해 이용 가능한 Large Language Model로 목록에 올리고 있습니다. 덕분에 이는 WebBrain 플래너 점검의 손쉬운 대상이 되었습니다. 같은 러너, 같은 첫 도구 채점 관점이지만, 안정적인 기준선으로 사용해 온 오래된 Sonnet 스냅샷보다 프런티어에 더 가까워야 할 모델입니다.

마지막 문장이 중요합니다. 우리는 "Sonnet 일치"를 범용 지능 점수로 **읽지 않습니다**. 이 게시물들에서 그 의미는 더 좁습니다: 2026년 5월 23일 저장된 Claude Sonnet 4.6 행과 동일한 첫 도구 이름을 모델이 선택했는가? 그 Sonnet 행은 고정된 실제 브라우저 에이전트 행동 트레이스를 제공하므로 유용합니다. 신성불가침은 아닙니다.

여기서 질문은 단순했습니다: GLM-5.2가 더 나은 WebBrain 플래너 기준점이 될 수 있는가, 아니면 적어도 오래된 Sonnet 형태의 기준선을 분명히 밀어낼 수 있는가?

이번 실행으로는 아닙니다.

## 무엇을 실행했나

동결 실행은 최근 플래너 게시물들이 사용한 것과 동일한 2026년 5월 23일 WebBrain 기준선을 사용했습니다: Claude Sonnet 4.6의 시스템 프롬프트와 41개 도구 스키마, 시스템 해시 `5c4fac1387025050`.

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52 \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

이후 현재 도구 스키마로 현재의 WebBrain Act 프롬프트 티어를 실행했습니다:

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-full \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-mid \
  --tier mid \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-compact \
  --tier compact \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request
```

이는 OpenAI structured-tools의 네이티브 실행이었습니다. chat-template 폴백은 사용되지 않았고, 요청 페이로드도 저장되지 않았습니다.

운영 관련 참고 사항 하나: NVIDIA 무료 티어를 사용했기 때문에 전체 세트는 오랜 시간이 걸렸고 재개 실행이 필요했습니다. 이 실행을 서빙 성능 주장에 쓰지는 않겠습니다.

리포지토리의 결과 파일:

| Suite | Result directory |
| --- | --- |
| 동결 | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| 전체 | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| 중간 | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| 컴팩트 | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## 결과

| 스위트 | 케이스 | 파싱 / 유효 | 정확한 첫 호출 | 이상적 도구 이름 | Sonnet 일치 | Sonnet이 도구를 쓴 경우의 Sonnet 일치 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 동결 | 100/100 | 89/89 | 21/100 | 36/100 | 69/100 | 64/92 |
| 전체 | 100/100 | 87/87 | 20/100 | 35/100 | 66/100 | 61/92 |
| 중간 | 100/100 | 83/83 | 23/100 | 36/100 | 68/100 | 61/92 |
| 컴팩트 | 100/100 | 85/85 | 20/100 | 33/100 | 64/100 | 59/92 |

결과에서 가장 건강한 부분은 신뢰성입니다: 포함된 네 스위트 모두 100/100 케이스로 완료되었고, 파싱된 모든 첫 도구 호출은 해당 스위트의 스키마에서 유효한 도구 이름을 사용했습니다.

플래너 품질 해석은 다소 엇갈립니다. 동결 행은 오래된 Sonnet 트레이스에 대한 가장 깔끔한 동일 조건 비교이며, Sonnet 이름 정합 69/100에 도달합니다. 이는 준수하지만 GLM-5.2를 이 벤치마크의 새로운 기준으로 만들기에는 충분하지 않습니다. 현재의 전체, 중간, 컴팩트 티어 모두 대략 같은 대역에 머물러 있는데, 이는 결과가 단순한 동결 프롬프트 산물이 아님을 시사하므로 유용합니다.

정확한 호출과 이상적 이름 점수도 신중합니다. GLM-5.2는 합리적인 브라우저 도구를 선택할 수 있지만, 이 동결 케이스들에서 WebBrain의 표준 첫 동작에 일관되게 도달하지는 않습니다.

## 해석

제 해석은 이렇습니다: GLM-5.2는 WebBrain 매트릭스에 계속 유지해야 할 중요한 모델이지만, 이 결과는 오래된 Sonnet 기준을 대체하지 않습니다. 더 넓은 모델 능력 측면에서는 그 오래된 Sonnet 스냅샷보다 강해야 하며, 이 하네스는 단지 다르면서 더 좁은 질문을 하고 있을 뿐입니다.

다음에 할 더 나은 비교는 아마도 또 다른 오래된 Sonnet 행이 아닙니다. 다음 프런티어 배치입니다: ChatGPT 5.6 Sol, Claude Fable 5, 그리고 같은 스위트를 통과시키는 것이 실용적이 되는 다른 새로운 최상위 시스템들. 또한 운영 제약이 더 깔끔한 무료 티어 밖에서 GLM-5.2를 다시 실행할 수도 있습니다.

당분간 보수적인 결론은 이렇습니다:

> GLM-5.2는 진지한 WebBrain 플래너 후보이지만, 아직 WebBrain의 새로운 플래너 기준점은 아닙니다.
