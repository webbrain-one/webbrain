---
title: >
  DiffusionGemma, WebBrain 로컬 플래너 벤치에서 중앙값 0.35s 기록
slug: local-planner-q4-june-2026
sortOrder: 0
date: 2026-06-19
readTime: 9 min read
description: >
  DiffusionGemma, Gemma 4 12B Coder, Cohere North-Mini-Code, VibeThinker-3B를 WebBrain의 고정된 첫 도구 호출 브라우저 에이전트 하네스로 검증했다.
excerpt: >
  Gemma 4 12B Coder, North Mini Code, DiffusionGemma 모두 서로 다른 서빙 경로를 통해 고정된 레거시 도구 호출 벤치를 완주했다. DiffusionGemma는 vLLM 밑에서 속도 놀라움이었고 비전 프로브까지 처리했지만, 확산 스타일 생성은 여전히 WebBrain 특화 신뢰성 노력이 필요하다. VibeThinker는 자체 모델 카드 경고를 확인시켰다: 브라우저 에이전트 도구 호출 모델이 아니다.
titleTag: >
  DiffusionGemma, WebBrain 로컬 플래너 벤치에서 중앙값 0.35s 기록 - WebBrain 블로그
ogTitle: >
  DiffusionGemma, WebBrain 로컬 플래너 벤치에서 중앙값 0.35s 기록
ogDescription: >
  Gemma 4 12B Coder, North Mini Code, DiffusionGemma가 WebBrain의 고정된 로컬 플래너 실행을 완주했다; DiffusionGemma는 빠르지만 아직 WebBrain에 충분히 신뢰할 만하지 않고, VibeThinker는 도구 호출 에이전트 모델이 아니다.
twitterTitle: >
  DiffusionGemma, WebBrain 로컬 플래너 벤치에서 중앙값 0.35s 기록
twitterDescription: >
  WebBrain을 위한 새로운 브라우저 에이전트 플래너 후보 네 종에 대한 실질적인 로컬 서빙 점검.
keywords:
  - WebBrain
  - local LLM
  - browser agent
  - tool calling
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
  - llama.cpp
  - vLLM
tags:
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
html: true
lede: >
  이번 벤치에는 새로운 로컬 후보 네 종을 투입했다: **Gemma 4 12B Coder Fable5 Composer 2.5**, **Cohere North-Mini-Code 1.0**, **DiffusionGemma-26B-A4B-it**, **VibeThinker-3B**. 실질적 결과: Gemma와 North 모두 Q4에서 고정된 레거시 첫 도구 호출 실행을 완주했고, DiffusionGemma는 일반적인 llama.cpp 서버 경로를 쓸 수 없었지만 vLLM을 통해 매우 높은 속도로 하네스를 완주했으며, VibeThinker는 자체 단서와 일치했다: 도구 호출이나 자율 에이전트를 위해 훈련되지 않았다. DiffusionGemma는 유망하지만, 아직 내가 WebBrain 기본 경로에 넣을 정도는 아니다.
---

## 우리가 실행한 것

이번 실행은 리더보드 경쟁이 아니었다. 로컬 서빙의 현실 점검이었다: 이 모델들이 WebBrain 뒤에서 첫 동작 브라우저 플래너로 자리할 수 있는가?

비교 가능한 실행을 위해, 고정된 첫 도구 호출 하네스를 사용했다:

```bash
node test/llm/run-llamacpp.mjs \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating \
  --concurrency 1
```

즉 이런 의미다:

- 단일 턴 브라우저 에이전트 프롬프트 100개.
- 5월 23일의 Claude Sonnet 4.6 WebBrain 시스템 프롬프트와 41개 도구 스키마, 고정 상태.
- 레거시 텍스트 호출 호환: 네이티브 OpenAI `tools` 필드는 전송하지 않는다.
- 한 번에 활성 요청 하나.
- GGUF 경로가 존재하고 실행 가능한 경우 `Q4_K_M` GGUF.

아래의 엄격한 수치는 모델의 첫 동작만 채점한다. **정확 일치**는 도구 이름과 인자가 기대되는 첫 호출과 일치한다는 뜻이다. **이름 일치**는 도구 이름은 맞지만 인자가 다르다는 뜻이다. **파싱된 호출**은 정확성이 아니라 형식 신뢰도를 측정한다.

## 결과

| 모델 | 서빙 경로 | 파싱된 호출 | 정확 일치 | 이름 일치 | 중앙값 | p95 | 관측 VRAM | 상태 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `Q4_K_M` GGUF, llama.cpp, 32k ctx | 94/100 | 9% | 26% | 1.9s | 2.8s | ~8.8-9.0 GB | 깨끗한 텍스트 실행 |
| Cohere North-Mini-Code 1.0 | `Q4_K_M` GGUF, llama.cpp b9714, 32k ctx | 93/100 | 9% | 24% | 3.2s | 4.0s | ~19.5 GB | 파서 우회책으로 깨끗한 실행 |
| DiffusionGemma-26B-A4B-it | NVFP4, vLLM, 32k ctx | 79/100 | 10% | 26% | 0.35s | 0.65s | ~32.0 GB 예약 | 매우 빠름; 비전 프로브 동작 |
| VibeThinker-3B | BF16, vLLM, 64k ctx, 8 server seqs | 84/100 | 2% | 19% | 5.0s | 15.1s | ~26.8 GB 예약 | 점수 측정됨, 그러나 권장하지 않음 |

VRAM에 관한 두 가지 단서:

- llama.cpp 수치는 RTX 5090에서 관측한 데스크톱 측정값이며, 격리된 실험실 측정이 아니다. 여기에는 32k 컨텍스트, 전체 GPU 오프로드, 가능한 경우 플래시 어텐션, q4 KV, 슬롯 하나가 포함된다.
- vLLM 수치는 모델의 최소 메모리 요구량이 아니다. DiffusionGemma 엔드포인트는 RTX 5090의 거의 전부를 예약했고, VibeThinker 서버는 64k 컨텍스트와 동시 시퀀스 8개로 설정되었다.

## Gemma 4 12B Coder

모델: [yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF)

로컬 파일:

```text
G:\llama\models\gemma4-12b-coder\gemma4-coding-Q4_K_M.gguf
```

Gemma는 이번 배치에서 가장 깨끗한 llama.cpp 실행이었다.

| 지표 | 값 |
| --- | ---: |
| 완료된 사례 | 100/100 |
| 전송 오류 | 0 |
| 파싱된 호출 | 94/100 |
| 첫 호출 정확 일치 | 9/100 |
| 도구 이름 일치 | 26/100 |
| 평균 지연 | 2.34s |
| 중앙값 지연 | 1.91s |
| p95 지연 | 2.81s |
| 가장 느린 사례 | 40.5s |
| 관측 VRAM | ~8.8-9.0 GB |

좋은 부분은 형식 신뢰도다. 고정된 레거시 경로에서 Gemma는 전송 오류 없이 94개 사례에서 파싱 가능한 호출을 생성했다. 또한 빨랐다: 대부분의 요청은 2초 안팎에 처리됐다.

약점은 첫 동작 선택이다. 100번 중 57번 `get_accessibility_tree`를 호출했다. 실제 브라우저 세션에서는 종종 안전한 동작이지만, 이 벤치마크는 기대되는 첫 동작을 요구한다. 사용자가 명시적으로 어딘가로 이동하거나, 무언가를 검색하거나, 알려진 페이지를 열라고 요청할 때 "현재 빈 탭을 검사"는 보통 지나치게 보수적이다.

우리는 같은 서버에 대해 `test/vision-probe.mjs`도 실행했다. 프로브는 실패했다:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

따라서 현재 설정에서 이 특정 GGUF는 텍스트 플래너 후보일 뿐이다.

## North Mini Code

모델: [CohereLabs/North-Mini-Code-1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0), Q4 GGUF는 [bartowski/North-Mini-Code-1.0-GGUF](https://huggingface.co/bartowski/North-Mini-Code-1.0-GGUF)에서

로컬 파일:

```text
G:\llama\models\north-mini-code-1.0\North-Mini-Code-1.0-Q4_K_M.gguf
```

North는 스테이징된 현재 llama.cpp 빌드에서 성공적으로 로드됐다:

```text
G:\llama\llama-b9714-cuda13\llama-server.exe
```

하지만 첫 스모크 테스트는 서빙 계층 문제에 부딪혔다. 네이티브 템플릿으로 North는 합리적인 동작을 생성했다:

```json
[
  {
    "tool_call_id": "0",
    "tool_name": "navigate",
    "parameters": {
      "url": "about:addons"
    }
  }
]
```

llama.cpp의 OpenAI 엔드포인트는 정상 응답을 반환하기 전에 이를 거부했다:

```text
The model produced output that does not match the expected peg-native format
```

비교 가능한 실행을 위해 서버를 `--skip-chat-parsing`으로 재시작하고, 러너에 North/Cohere 스타일 JSON용 좁은 원시 동작 추출기를 추가했다. 프롬프트는 동일한 고정 레거시 프롬프트로 유지했고, 구조화된 OpenAI 도구는 전송하지 않았다.

| 지표 | 값 |
| --- | ---: |
| 완료된 사례 | 100/100 |
| 전송 오류 | 0 |
| 파싱된 호출 | 93/100 |
| 첫 호출 정확 일치 | 9/100 |
| 도구 이름 일치 | 24/100 |
| 평균 지연 | 3.30s |
| 중앙값 지연 | 3.19s |
| p95 지연 | 4.02s |
| 가장 느린 사례 | 5.16s |
| 관측 VRAM | ~19.5 GB |

North는 Gemma보다 느리고 훨씬 무거웠지만, 첫 템플릿 실패가 시사한 것보다는 더 안정적이었다. Gemma와 마찬가지로 `get_accessibility_tree`를 강하게 선호했다: 파싱된 호출 93개 중 59개가 그 도구를 사용했다. 도구 없는 응답은 7개였다.

비전 프로브는 Gemma와 같은 방식으로 실패했다:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

따라서 North도 이 로컬 실행에서는 텍스트 전용이다.

## DiffusionGemma

모델: [google/diffusiongemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it), vLLM 엔드포인트는 `nvidia/diffusiongemma-26B-A4B-it-NVFP4`를 루트로 한다. 로컬 llama.cpp 호환성을 위해 [unsloth/diffusiongemma-26B-A4B-it-GGUF](https://huggingface.co/unsloth/diffusiongemma-26B-A4B-it-GGUF)의 Q4 GGUF도 테스트했다.

로컬 파일:

```text
G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf
```

DiffusionGemma는 헤드라인급 놀라움이었다.

출발 전 기대는 단순했다: 이 모델이 Gemma 4 26B-A4B와 대략 동일한 동작 품질을 유지하면서 훨씬 빠르게 실행할 수 있다면, 로컬 에이전트의 트레이드오프가 바뀐다는 것. 대부분 실제로 그렇게 됐다. 이전 Gemma 26B 실행을 엄격한 동작 품질에서 이기지는 못했지만, 흥미로울 만큼 근접했고, vLLM 서버가 워밍업된 후에는 극적으로 빨랐다.

| 지표 | 값 |
| --- | ---: |
| 완료된 사례 | 100/100 |
| 전송 오류 | 0 |
| 파싱된 호출 | 79/100 |
| 첫 호출 정확 일치 | 10/100 |
| 도구 이름 일치 | 26/100 |
| 평균 지연 | 0.38s |
| 중앙값 지연 | 0.35s |
| p95 지연 | 0.65s |
| 가장 느린 사례 | 0.88s |
| 관측 VRAM | ~32.0 GB (vLLM이 예약) |

첫 한 사례 스모크는 8.8초가 걸렸고, Firefox가 기대하는 `about:addons` 대신 `about:extensions`를 선택했다. 그 워밍업 이후, 전체 100사례 실행은 실시간 37.8초에 끝났고, 대부분 사례는 200ms와 650ms 사이였다. 이것이 화제인 부분이다: 대형 로컬 모델처럼 동작하지만, 워밍업된 vLLM 경로는 경량 라우터에 더 가까웠다.

품질은 더 혼재됐다. 이전에 저장된 Gemma 4 26B-A4B 실행과 비교하면 DiffusionGemma는:

- Gemma 4 12B Coder와 North Mini Code보다 약간 높은 정확 일치 점수,
- Gemma 4 12B Coder와 동일한 26% 도구 이름 점수,
- Gemma 26B보다 낮은 파싱 가능성, 도구 없는 응답 21개,
- 이 표의 다른 모든 대형급 로컬 실행보다 훨씬 나은 지연.

단서는 중요하다: DiffusionGemma는 아직 WebBrain의 기본 플래너에 넣기에는 충분히 신뢰할 수 있다고 느껴지지 않는다. 대화형 사용에서는 실제로 아직 취해지지 않은 동작이 이미 실행된 것처럼 행동할 때가 있다. 우리의 작업 가설은 확산 생성 경로가 그 실패 모드의 일부라는 것이다: 일반적인 자기회귀 플래너보다 단계별 결정론적이지 않고, 브라우저 자동화는 그런 상태 드리프트를 빠르게 벌준다. 속도는 실재한다; 동작-상태 보정은 여전히 노력이 필요하다.

또 다른 놀라움은 비전이다. Gemma 4 12B Coder와 North Q4 GGUF와 달리, vLLM DiffusionGemma 엔드포인트는 `vision-probe.mjs` 스크린샷을 받아들여 Google 비밀번호 오류 페이지의 유용한 구조화된 캡션을 생성했다. 페이지 목적, 보이는 텍스트, 포커스된 비밀번호 입력, "Enter a password" 오류 상태를 올바르게 식별했다. 이는 그것을 단순한 텍스트 플래너 호기심 그 이상으로 만든다.

알아두어야 할 서빙 분리도 있다. 표준 `llama-server`와 `llama-cli`는 우리가 확인한 세 빌드에서 Q4 GGUF를 로드하지 못했다:

- 기존 4월경의 `G:\llama` 빌드,
- `G:\llama-b9286`,
- 스테이징된 공식 Windows CUDA `b9714` 빌드.

모두 동일한 아키텍처 오류로 실패했다:

```text
unknown model architecture: 'diffusion-gemma'
```

이는 현재로서는 예상된 것이다. DiffusionGemma는 평범한 자기회귀 모델이 아니며, GGUF 노트는 DiffusionGemma llama.cpp PR과 전용 `llama-diffusion-cli` 러너를 가리킨다. Unsloth GGUF의 Hugging Face 토론도 이 경로가 현재 CLI 전용이며 아직 `llama-server` 지원이 없다고 밝힌다.

그래서 우리는 PR 브랜치를 로컬에서 빌드했다:

```text
G:\llama-diffusiongemma\build\bin\llama-diffusion-cli.exe
```

스모크 명령:

```bash
llama-diffusion-cli.exe \
  -m G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf \
  -p "Explain promises in JavaScript in one sentence." \
  -n 64 \
  -ngl 99 \
  --diffusion-steps 24
```

그것은 동작했다. 일관된 한 문장 답변을 생성했고, 스모크 실행에서 5090 총 메모리 약 21.3 GB에서 정점을 찍었다. CLI는 256토큰 캔버스에 대해 총 생성 시간 약 1.3초를 보고했으며, 엔트로피 바운드 조기 중지를 사용했다.

하지만 위의 WebBrain 점수는 GGUF CLI 경로가 아니라 vLLM에서 나온 것이다. 로컬 llama.cpp 사용자에게는 여전히 드롭인이 아니다. 충분한 VRAM을 가진 vLLM 사용자에게는, 갑자기 이번 배치에서 가장 흥미로운 후보 중 하나가 된다.

## VibeThinker

모델: [WeiboAI/VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B)

우리는 VibeThinker를 두 가지 방법으로 시도했다.

먼저 `Q4_K_M` GGUF를 받아 llama.cpp로 실행했다. 그 수치는 폐기했다. Q4 실행은 반복적인 답변, 끝나지 않는 응답, 높은 지연, 약한 도구 호출 동작을 보였다. 3B 모델에게 이 양자화는 이 사용 사례에는 단순히 너무 손실적일 수 있다.

그런 다음 BF16 모델을 포트 8000의 vLLM으로 재실행했다. 더 깔끔한 데이터 포인트를 얻었다:

| 지표 | 값 |
| --- | ---: |
| 완료된 사례 | 100/100 |
| 전송 오류 | 0 |
| 파싱된 호출 | 84/100 |
| 첫 호출 정확 일치 | 2/100 |
| 도구 이름 일치 | 19/100 |
| 평균 지연 | 6.20s |
| 중앙값 지연 | 4.97s |
| p95 지연 | 15.13s |
| 가장 느린 사례 | 24.4s |
| 관측 VRAM | ~26.8 GB (vLLM이 예약) |

더 깔끔한 이 실행도 상단 경고를 뒷받침한다. VibeThinker 모델 카드에는 도구 호출 또는 에이전트 기반 프로그래밍 데이터로 훈련되지 않았으며 함수 호출, API 오케스트레이션, 자율 코딩 에이전트에는 권장하지 않는다고 적혀 있다. 대신 경쟁 프로그래밍 스타일 과제를 권장한다.

여기서 그것이 드러났다. VibeThinker는 대부분의 경우 호출을 생성했지만, 첫 동작 라우팅은 약했고, 도구 없는 응답이 흔했으며, 하네스가 구체적인 브라우저 동작을 기대하는 곳에서 모델이 종종 일반적인 읽기/검사 동작을 선택했다.

따라서 공정한 해석은 좁다: VibeThinker는 추론이나 경쟁 프로그래밍 프롬프트에는 여전히 흥미로울 수 있지만, 이러한 WebBrain 플래너 결과는 의도된 사용 사례에 대한 찬반 증거로 사용되어서는 안 된다.

## 계속 테스트하고 싶은 것

이번 배치의 실질적인 로컬 후보는 vLLM의 DiffusionGemma, Gemma 4 12B Coder, North Mini Code다.

Gemma는 llama.cpp 레인에서 더 가볍고 빠르다. North는 더 무겁고 약간 느리며 파서 우회책이 필요했지만, 원시 동작이 통과되자 전체 실행을 깨끗하게 마쳤다. 둘 다 동일한 정확 일치 점수를 가지고, 둘 다 `get_accessibility_tree`를 과용한다.

그것은 다음에 유용한 실험이 모델 측이 아니라 프롬프트 측임을 시사한다:

- 직접 이동 지시를 더 강하게 만들고,
- 현재 탭이 분명히 무관할 때 검사를 줄이고,
- 사과 대 사과 비교를 위해 고정된 레거시 파서 경로를 유지하고,
- 프롬프트 변경 후 Gemma와 North를 재실행.

DiffusionGemma는 속도 트랙이다. 이번 배치에서 가장 이례적인 모델이며, vLLM 실행은 사람들이 그것에 흥분하는 이유를 보여줬다: 대형 모델의 동작에 서브초의 워밍업된 라우팅 지연. 남은 질문은 프롬프트 변경이 그 속도를 잃지 않고 도구 없음 비율을 줄일 수 있는지다.

VibeThinker는 도구로 훈련된 변형이 나타날 때까지 브라우저 에이전트 플래너 표 밖에 있어야 한다.

## 이전 플래너 실행과의 비교

맥락을 위해, 이전에 테스트한 저장된 실행 전체에 걸친 동일한 엄격한 첫 도구 비교를 제시한다. 이는 5월 벤치마크 게시물과 동일한 채점 관점이 아닌데, 그 게시물은 모델들을 컨센서스와 Sonnet에 대해 비교했다. 이 표는 각 저장된 결과를 현재의 `expected/NNN.json` 이상적인 첫 호출에 대해 재채점한다: 정확 일치는 이름과 인자, 이름 일치는 도구 이름만 본다.

| 모델 | 파싱된 호출 | 정확 일치 | 이름 일치 | 중앙값 지연 |
| --- | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 3.0s |
| Claude Sonnet 4.6 | 92/100 | 19% | 41% | 2.8s |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Qwen 3.6 27B | 92/100 | 18% | 37% | 10.2s |
| Nemotron Omni 30B | 93/100 | 16% | 36% | 2.5s |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Intel Gemma 4 31B int4 | 88/100 | 14% | 34% | 0.63s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| Browser-Use Qwen 30B-A3B Q4 | 93/100 | 12% | 35% | 0.47s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| Gemma 4 E2B | 76/100 | 12% | 31% | 3.8s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |
| Qwen 3.5 0.8B | 90/100 | 7% | 15% | 0.44s |
| LFM 2.5 | 83/100 | 4% | 23% | 5.9s |
| Qwen 3.5 2B | 89/100 | 4% | 7% | 0.78s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

더 유용한 비교는 등급별 비교다.

### 미드 데이스: Gemma 4 12B Coder vs Qwen 3.5 9B

Gemma 4 12B Coder는 정신적으로 Qwen 3.5 9B에 가장 가깝다: 초대형 모델 등급 아래에 여유 있게 자리해야 하는 중간 크기의 데이스 계열 로컬 플래너.

| 모델 | 파싱된 호출 | 정확 일치 | 이름 일치 | 중앙값 지연 |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |

Gemma는 파싱 가능성에서 이기지만, 이 저장된 엄격한 재실행에서 Qwen 3.5 9B는 여전히 더 나은 첫 동작 라우터다. Gemma의 약점은 형식이 아니다. 동작 선택이다: Qwen이 기대되는 도구를 더 자주 직접 고르는 곳에서, 지나치게 많고 안전하지만 일반적인 `get_accessibility_tree` 호출.

### 미니 등급: VibeThinker 3B vs Gemma 4 E4B vs Qwen 3.5 4B

소형 모델 비교는 VibeThinker가 추론을 브라우저 에이전트 도구 사용으로 이전할 수 있음을 증명해야 하는 지점이다. 이전 미니 등급 실행에 대해 그것은 그러지 못한다.

| 모델 | 파싱된 호출 | 정확 일치 | 이름 일치 | 중앙값 지연 |
| --- | ---: | ---: | ---: | ---: |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

이것은 VibeThinker 결론을 더 분명하게 만든다. 나쁜 Q4 GGUF 실행 대신 BF16/vLLM을 사용했음에도, 정확 일치와 이름만 일치 모두에서 Gemma 4 E4B와 Qwen 3.5 4B 모두에 큰 격차로 뒤처진다. 그것은 모델 카드 경고와 들어맞는다: VibeThinker는 경쟁 프로그래밍/추론 모델일 수 있지만, 브라우저 에이전트 플래너 모델은 아니다.

### 대형 MoE 등급: North vs Qwen 3.6 35B-A3B vs Gemma 4 26B

North는 대형 로컬 등급에 속하며, 여기서 질문은 더 무거운 모델이 이전 대형 MoE 후보보다 나은 라우팅을 주는가다.

| 모델 | 파싱된 호출 | 정확 일치 | 이름 일치 | 중앙값 지연 |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |

North는 운영적으로 유망하다. `--skip-chat-parsing` 우회책 이후 로드되고, 자리 잡고, 파싱 가능한 동작을 생성했기 때문이다. 하지만 첫 동작 품질에서 이전 대형 로컬 모델들을 이기지는 못한다. Qwen 3.6 35B-A3B는 대형 등급 동작 선택의 기준점으로 남는다. Gemma 4 26B-A4B는 이 저장된 재실행에서 여전히 DiffusionGemma보다 나은 엄격한 라우팅 품질을 가지지만, DiffusionGemma는 속도 이탈값이다: 중앙값 0.35s vs Gemma 26B의 1.4s와 Qwen 35B의 10.3s.

그 Qwen 지연은 모델에 대한 최종 결론으로 읽혀서는 안 된다. 대략 10초는 Gemma 4 26B의 1초대 실행과 DiffusionGemma의 서브초 워밍업 vLLM 경로보다 훨씬 느리지만, 나는 여전히 더 나은 vLLM 설정으로 Qwen 3.6 35B-A3B를 개선할 여지가 있다고 생각한다. 품질 신호는 충분히 강해서, 지연 격차를 영구적인 것으로 취급하기 전에 서빙 스택이 더 많은 튜닝을 받을 가치가 있다.

새 모델들은 엄격한 첫 동작 정확도에서 이전 선두주자들을 이기지 못했다. 그것들의 더 강한 신호는 운영적이다: DiffusionGemma는 vLLM을 통해 진짜로 빠르고 비전 능력을 갖췄고, Gemma 4 12B Coder는 가볍고 파싱 가능하며, North Mini Code는 무거우나 네이티브 동작 형식이 통과되면 역시 파싱 가능하다. 셋 모두 동작 선택에서 이전 Qwen, MiniMax, Sonnet, Nemotron 실행에 도전하려면 프롬프트 작업이 필요하다.
