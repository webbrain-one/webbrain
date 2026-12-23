---
title: >
  DiffusionGemma, WebBrain 로컬 플래너 벤치에서 중앙값 0.35초 기록
slug: local-planner-q4-june-2026
sortOrder: 0
date: 2026-06-19
readTime: 9 min read
description: >
  DiffusionGemma, Gemma 4 12B Coder, Cohere North-Mini-Code, VibeThinker-3B를 WebBrain의 고정된 첫 도구 호출 브라우저 에이전트 하네스로 검증했습니다.
excerpt: >
  Gemma 4 12B Coder, North Mini Code, DiffusionGemma 모두 서로 다른 서빙 경로를 통해 고정된 레거시 도구 호출 벤치를 완주했습니다. DiffusionGemma는 vLLM에서 속도의 의외의 발견이었고 비전 프로브까지 처리했지만, 확산 기반 생성은 여전히 WebBrain 특화된 신뢰성 개선이 필요합니다. VibeThinker는 자체 모델 카드 경고대로 브라우저 에이전트 도구 호출 모델이 아님을 확인했습니다.
titleTag: >
  DiffusionGemma, WebBrain 로컬 플래너 벤치에서 중앙값 0.35초 기록 - WebBrain 블로그
ogTitle: >
  DiffusionGemma, WebBrain 로컬 플래너 벤치에서 중앙값 0.35초 기록
ogDescription: >
  Gemma 4 12B Coder, North Mini Code, DiffusionGemma가 WebBrain의 고정 로컬 플래너 실행을 완주했습니다. DiffusionGemma는 빠르지만 아직 WebBrain에 쓰기엔 충분히 신뢰할 수 없고, VibeThinker는 도구 호출 에이전트 모델이 아닙니다.
twitterTitle: >
  DiffusionGemma, WebBrain 로컬 플래너 벤치에서 중앙값 0.35초 기록
twitterDescription: >
  WebBrain을 위한 네 가지 새로운 브라우저 에이전트 플래너 후보에 대한 실용적인 로컬 서빙 점검.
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
  WebBrain 벤치에 네 가지 새로운 로컬 후보를 투입했습니다: **Gemma 4 12B Coder Fable5 Composer 2.5**, **Cohere North-Mini-Code 1.0**, **DiffusionGemma-26B-A4B-it**, **VibeThinker-3B**. 실용적인 결과는 이렇습니다. Gemma와 North 모두 Q4에서 고정된 레거시 첫 도구 호출 실행을 완주했고, DiffusionGemma는 일반적인 llama.cpp 서버 경로를 쓸 수 없었지만 vLLM을 통해 매우 빠른 속도로 하네스를 완주했으며, VibeThinker는 자체 유보 사항대로 도구 호출이나 자율 에이전트용으로 학습되지 않았습니다. DiffusionGemma는 유망하지만, 아직 WebBrain의 기본 경로에 넣을 만한 모델은 아닙니다.
---

## 무엇을 실행했는가

이번 실행은 리더보드 경쟁이 아니라 로컬 서빙의 현실 점검이었습니다: 이 모델들이 WebBrain 뒤에서 첫 동작 브라우저 플래너로 설 수 있는가?

비교 가능한 실행에는 고정된 첫 도구 호출 하네스를 사용했습니다:

```bash
node test/llm/run-llamacpp.mjs \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating \
  --concurrency 1
```

즉:

- 단일 턴 브라우저 에이전트 프롬프트 100개.
- 5월 23일 자 Claude Sonnet 4.6 WebBrain 시스템 프롬프트와 41개 도구 스키마를 고정.
- 레거시 텍스트 호출 호환성: 네이티브 OpenAI `tools` 필드는 전송하지 않음.
- 한 번에 하나의 활성 요청.
- GGUF 경로가 존재하고 실행 가능한 경우 `Q4_K_M` GGUF 사용.

아래 엄격한 수치는 모델의 첫 동작만 평가합니다. **Exact**는 도구 이름과 인수가 예상된 첫 호출과 모두 일치함을 의미합니다. **Name**은 도구 이름은 일치하지만 인수가 다름을 의미합니다. **Parsed calls**는 정확성이 아니라 형식 신뢰도를 측정합니다.

## 결과

| 모델 | 서빙 경로 | 파싱된 호출 | Exact | Name | 중앙값 | p95 | 관측 VRAM | 상태 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `Q4_K_M` GGUF, llama.cpp, 32k ctx | 94/100 | 9% | 26% | 1.9s | 2.8s | ~8.8-9.0 GB | 텍스트 실행 문제없음 |
| Cohere North-Mini-Code 1.0 | `Q4_K_M` GGUF, llama.cpp b9714, 32k ctx | 93/100 | 9% | 24% | 3.2s | 4.0s | ~19.5 GB | 파서 우회책으로 문제없이 실행 |
| DiffusionGemma-26B-A4B-it | NVFP4, vLLM, 32k ctx | 79/100 | 10% | 26% | 0.35s | 0.65s | ~32.0 GB 예약 | 매우 빠름; 비전 프로브 동작 |
| VibeThinker-3B | BF16, vLLM, 64k ctx, 8 server seqs | 84/100 | 2% | 19% | 5.0s | 15.1s | ~26.8 GB 예약 | 평가되긴 했으나 권장하지 않음 |

VRAM에 관한 두 가지 주의 사항:

- llama.cpp 수치는 RTX 5090 데스크톱에서 관측한 읽기값이지, 격리된 실험실 측정이 아닙니다. 여기에는 32k 컨텍스트, 전체 GPU 오프로드, 가능한 경우 flash attention, q4 KV, 슬롯 하나가 포함됩니다.
- vLLM 수치는 모델의 최소 메모리 요구량이 아닙니다. DiffusionGemma 엔드포인트는 RTX 5090을 거의 전부 예약했고, VibeThinker 서버는 64k 컨텍스트와 8개 동시 시퀀스로 구성되었습니다.

## Gemma 4 12B Coder

모델: [yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF)

로컬 파일:

```text
G:\llama\models\gemma4-12b-coder\gemma4-coding-Q4_K_M.gguf
```

Gemma는 이번 배치에서 가장 매끄러운 llama.cpp 실행이었습니다.

| 지표 | 값 |
| --- | ---: |
| 완료된 케이스 | 100/100 |
| 전송 오류 | 0 |
| 파싱된 호출 | 94/100 |
| 첫 호출 완전 일치 | 9/100 |
| 도구 이름 일치 | 26/100 |
| 평균 지연 | 2.34s |
| 중앙값 지연 | 1.91s |
| p95 지연 | 2.81s |
| 가장 느린 케이스 | 40.5s |
| 관측 VRAM | ~8.8-9.0 GB |

좋은 부분은 형식 신뢰도입니다. 고정된 레거시 경로에서 Gemma는 전송 오류 없이 94개 케이스에서 파싱 가능한 호출을 생성했습니다. 속도도 빨라서 대부분의 요청이 2초 안팎에 처리되었습니다.

약점은 첫 동작 선택입니다. 100번 중 57번 `get_accessibility_tree`를 호출했습니다. 실제 브라우저 세션에서는 종종 안전한 동작이지만, 이 벤치는 예상된 첫 동작을 요구합니다. 사용자가 명시적으로 어딘가로 이동하거나, 무언가를 검색하거나, 알려진 페이지를 열라고 요청할 때 "현재 빈 탭을 검사"는 대체로 지나치게 보수적입니다.

같은 서버에 대해 `test/vision-probe.mjs`도 실행했습니다. 프로브는 다음 오류로 실패했습니다:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

따라서 현재 구성에서 이 특정 GGUF는 텍스트 플래너 후보에 불과합니다.

## North Mini Code

모델: [CohereLabs/North-Mini-Code-1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0), Q4 GGUF는 [bartowski/North-Mini-Code-1.0-GGUF](https://huggingface.co/bartowski/North-Mini-Code-1.0-GGUF)에서

로컬 파일:

```text
G:\llama\models\north-mini-code-1.0\North-Mini-Code-1.0-Q4_K_M.gguf
```

North는 단계해 둔 현재 llama.cpp 빌드에서 성공적으로 로드되었습니다:

```text
G:\llama\llama-b9714-cuda13\llama-server.exe
```

하지만 첫 스모크 테스트에서 서빙 계층 문제에 부딪혔습니다. 네이티브 템플릿으로 North는 그럴듯한 동작을 생성했습니다:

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

llama.cpp의 OpenAI 엔드포인트는 정상 응답을 반환하기 전에 이를 거부했습니다:

```text
The model produced output that does not match the expected peg-native format
```

비교 가능한 실행을 위해 서버를 `--skip-chat-parsing`으로 재시작하고, 러너에 North/Cohere 스타일 JSON용 좁은 원시 동작 추출기를 추가했습니다. 프롬프트는 동일한 고정 레거시 프롬프트로 유지했고, 구조화된 OpenAI 도구는 전송하지 않았습니다.

| 지표 | 값 |
| --- | ---: |
| 완료된 케이스 | 100/100 |
| 전송 오류 | 0 |
| 파싱된 호출 | 93/100 |
| 첫 호출 완전 일치 | 9/100 |
| 도구 이름 일치 | 24/100 |
| 평균 지연 | 3.30s |
| 중앙값 지연 | 3.19s |
| p95 지연 | 4.02s |
| 가장 느린 케이스 | 5.16s |
| 관측 VRAM | ~19.5 GB |

North는 Gemma보다 느리고 훨씬 무거웠지만, 첫 템플릿 실패가 시사한 것보다는 안정적이었습니다. Gemma와 마찬가지로 `get_accessibility_tree`를 강하게 선호했습니다: 파싱된 93개 호출 중 59개가 그 도구를 사용했습니다. 도구 없음 응답은 7개였습니다.

비전 프로브는 Gemma와 같은 방식으로 실패했습니다:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

따라서 North도 이 로컬 실행에서는 텍스트 전용입니다.

## DiffusionGemma

모델: [google/diffusiongemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it), vLLM 엔드포인트는 `nvidia/diffusiongemma-26B-A4B-it-NVFP4`를 기반으로 합니다. 로컬 llama.cpp 호환성을 위해 [unsloth/diffusiongemma-26B-A4B-it-GGUF](https://huggingface.co/unsloth/diffusiongemma-26B-A4B-it-GGUF)의 Q4 GGUF도 테스트했습니다.

로컬 파일:

```text
G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf
```

DiffusionGemma는 헤드라인급 의외의 발견이었습니다.

출발 전 기대는 단순했습니다: 이 모델이 Gemma 4 26B-A4B와 대략 동일한 동작 품질을 유지하면서 훨씬 빠르게 실행된다면, 로컬 에이전트의 트레이드오프가 바뀝니다. 대부분 실제로 그렇게 되었습니다. 엄격한 동작 품질에서 이전 Gemma 26B 실행을 이기지는 못했지만, 충분히 흥미로울 만큼 근접했고, vLLM 서버가 워밍업된 후에는 극적으로 빨랐습니다.

| 지표 | 값 |
| --- | ---: |
| 완료된 케이스 | 100/100 |
| 전송 오류 | 0 |
| 파싱된 호출 | 79/100 |
| 첫 호출 완전 일치 | 10/100 |
| 도구 이름 일치 | 26/100 |
| 평균 지연 | 0.38s |
| 중앙값 지연 | 0.35s |
| p95 지연 | 0.65s |
| 가장 느린 케이스 | 0.88s |
| 관측 VRAM | vLLM이 예약한 ~32.0 GB |

첫 1케이스 스모크는 8.8초가 걸렸고 Firefox의 예상값인 `about:addons` 대신 `about:extensions`를 선택했습니다. 그 워밍업 이후 전체 100케이스 실행은 37.8초(벽시계 시간)에 끝났고, 대부분 케이스는 200ms에서 650ms 사이였습니다. 이것이 화제가 되는 부분입니다: 대형 로컬 모델처럼 동작하지만, 워밍업된 vLLM 경로는 경량 라우터에 더 가까웠습니다.

품질은 더 엇갈렸습니다. 이전에 저장된 Gemma 4 26B-A4B 실행과 비교하면 DiffusionGemma는:

- Gemma 4 12B Coder와 North Mini Code보다 약간 높은 exact 점수,
- Gemma 4 12B Coder와 동일한 26% 도구 이름 점수,
- 21개의 도구 없음 응답으로 Gemma 26B보다 낮은 파싱 가능성,
- 이 표의 다른 모든 대형급 로컬 실행보다 훨씬 나은 지연 시간.

주의 사항은 중요합니다: DiffusionGemma는 아직 WebBrain의 기본 플래너로 쓰기엔 충분히 신뢰할 만하다는 느낌이 아닙니다. 대화형 사용에서는 실제로 아직 취해지지 않은 동작이 이미 일어난 것처럼 행동할 때가 있습니다. 우리의 작업 가설은 확산 생성 경로가 그 실패 모드 일부라는 것입니다: 일반적인 자기회귀 플래너보다 단계별 결정성이 떨어지고, 브라우저 자동화는 그런 상태 드리프트를 빠르게 벌줍니다. 속도는 진짜입니다; 동작-상태 보정은 아직 개선이 필요합니다.

또 다른 의외는 비전입니다. Gemma 4 12B Coder와 North의 Q4 GGUF와 달리, vLLM DiffusionGemma 엔드포인트는 `vision-probe.mjs` 스크린샷을 받아들여 Google 비밀번호 오류 페이지의 유용한 구조화된 캡션을 생성했습니다. 페이지 목적, 보이는 텍스트, 포커스된 비밀번호 입력, "Enter a password" 오류 상태를 모두 정확히 식별했습니다. 이는 이를 단순한 텍스트 플래너 호기심 그 이상으로 만듭니다.

아직 유념해야 할 서빙 분리가 있습니다. 표준 `llama-server`와 `llama-cli`는 확인한 세 빌드 모두에서 Q4 GGUF를 로드하지 못했습니다:

- 기존 4월경의 `G:\llama` 빌드,
- `G:\llama-b9286`,
- 단계해 둔 공식 Windows CUDA `b9714` 빌드.

모두 동일한 아키텍처 오류로 실패했습니다:

```text
unknown model architecture: 'diffusion-gemma'
```

현재로서는 예상된 결과입니다. DiffusionGemma는 평범한 자기회귀 모델이 아니며, GGUF 노트는 DiffusionGemma llama.cpp PR과 전용 `llama-diffusion-cli` 러너를 가리킵니다. Unsloth GGUF의 Hugging Face 토론도 이 경로가 현재는 CLI 전용이며 아직 `llama-server` 지원이 없다고 적고 있습니다.

그래서 우리는 PR 브랜치를 로컬에 빌드했습니다:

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

그것은 동작했습니다. 문장이 통하는 답변을 하나 생성했고, 스모크 실행에서 5090 총 메모리 사용량이 21.3 GB 부근에서 정점을 찍었습니다. CLI는 256토큰 캔버스에 대해 엔트로피 바운드 조기 중단으로 총 생성 시간 약 1.3초를 보고했습니다.

하지만 위의 WebBrain 점수는 GGUF CLI 경로가 아니라 vLLM에서 나온 것입니다. 로컬 llama.cpp 사용자에게는 여전히 드롭인이 아닙니다. 충분한 VRAM을 가진 vLLM 사용자에게는, 이 배치에서 가장 흥미로운 후보 중 하나가 갑자기 됩니다.

## VibeThinker

모델: [WeiboAI/VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B)

VibeThinker는 두 가지 방식으로 시도했습니다.

먼저 `Q4_K_M` GGUF를 받아 llama.cpp로 실행했습니다. 그 수치는 폐기했습니다. Q4 실행은 반복적인 답변, 끝나지 않는 응답, 높은 지연, 약한 도구 호출 동작을 보였습니다. 3B 모델에는 이 양자화가 이 사용 사례에 단순히 너무 손실이 클 수 있습니다.

그다음 BF16 모델을 포트 8000의 vLLM으로 재실행했습니다. 그러면 더 깔끔한 데이터 포인트가 나왔습니다:

| 지표 | 값 |
| --- | ---: |
| 완료된 케이스 | 100/100 |
| 전송 오류 | 0 |
| 파싱된 호출 | 84/100 |
| 첫 호출 완전 일치 | 2/100 |
| 도구 이름 일치 | 19/100 |
| 평균 지연 | 6.20s |
| 중앙값 지연 | 4.97s |
| p95 지연 | 15.13s |
| 가장 느린 케이스 | 24.4s |
| 관측 VRAM | vLLM이 예약한 ~26.8 GB |

이 더 깔끔한 실행도 업스트림 경고를 뒷받침합니다. VibeThinker 모델 카드는 도구 호출이나 에이전트 기반 프로그래밍 데이터로 학습되지 않았으며 함수 호출, API 오케스트레이션, 자율 코딩 에이전트에는 권장하지 않는다고 밝힙니다. 대신 경쟁 프로그래밍 스타일 과제를 권장합니다.

그것이 여기서 드러났습니다. VibeThinker는 대부분 호출을 생성했지만, 첫 동작 라우팅은 약했고, 도구 없음 응답이 흔했으며, 하네스가 구체적인 브라우저 동작을 예상하는 자리에서 모델이 종종 일반적인 읽기/검사 동작을 선택했습니다.

따라서 공정한 해석은 좁습니다: VibeThinker는 추론이나 경쟁 프로그래밍 프롬프트에는 여전히 흥미로울 수 있지만, 이러한 WebBrain 플래너 결과는 의도된 사용 사례에 대한 찬반 증거로 쓰면 안 됩니다.

## 계속 테스트해 볼 만한 것

이 배치의 실용적인 로컬 후보는 vLLM의 DiffusionGemma, Gemma 4 12B Coder, North Mini Code입니다.

Gemma는 llama.cpp 레인에서 더 가볍고 빠릅니다. North는 더 무겁고 약간 느리며 파서 우회책이 필요했지만, 원시 동작이 통과되자 전체 실행을 매끄럽게 완주했습니다. 둘 다 동일한 exact 매치 점수를 내고, 둘 다 `get_accessibility_tree`를 과용합니다.

이는 다음에 유용한 실험이 모델 측이 아니라 프롬프트 측임을 시사합니다:

- 직접 이동 지시를 더 강하게 만들고,
- 현재 탭이 명백히 무관할 때 검사를 줄이고,
- 사과 대 사과 비교를 위해 고정된 레거시 파서 경로를 유지하고,
- 프롬프트 변경 후 Gemma와 North를 재실행.

DiffusionGemma는 속도 트랙입니다. 이 배치에서 가장 이례적인 모델이며, vLLM 실행은 사람들이 그것에 흥분하는 이유를 보여줬습니다: 대형 모델의 동작에 서브초의 워밍업된 라우팅 지연. 남은 질문은 프롬프트 변경이 그 속도를 잃지 않고 도구 없음 비율을 낮출 수 있는가입니다.

VibeThinker는 도구 호출로 학습된 변형이 나타나기 전까지 브라우저 에이전트 플래너 표 밖에 있어야 합니다.

## 이전 플래너 실행과의 비교

맥락을 위해, 이전에 테스트한 저장된 실행 전체에 걸친 동일한 엄격한 첫 도구 비교를 제시합니다. 이는 5월 벤치마크 게시물과 동일한 채점 관점이 아니며, 그 글은 모델들을 컨센서스와 Sonnet에 대해 비교했습니다. 이 표는 각 저장된 결과를 현재 `expected/NNN.json`의 이상적인 첫 호출에 대해 재채점합니다: exact는 이름 더하기 인수, name은 도구 이름만.

| 모델 | 파싱된 호출 | Exact | Name | 중앙값 지연 |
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

더 유용한 비교는 등급별 비교입니다.

### 중형 밀집: Gemma 4 12B Coder vs Qwen 3.5 9B

Gemma 4 12B Coder는 정신적으로 Qwen 3.5 9B와 가장 가깝습니다: 초대형 모델 등급 아래에 여유 있게 들어가야 할 중형 밀집 계열 로컬 플래너.

| 모델 | 파싱된 호출 | Exact | Name | 중앙값 지연 |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |

Gemma는 파싱 가능성에서 이기지만, 이 저장된 엄격한 재채점에서 Qwen 3.5 9B는 여전히 더 나은 첫 동작 라우터입니다. Gemma의 약점은 형식이 아니라 동작 선택입니다: Qwen이 예상 도구를 더 직접 고르는 자리에서 안전하지만 일반적인 `get_accessibility_tree` 호출이 너무 많습니다.

### 미니 등급: VibeThinker 3B vs Gemma 4 E4B vs Qwen 3.5 4B

소형 모델 비교는 VibeThinker가 추론을 브라우저 에이전트 도구 사용으로 전이할 수 있음을 증명해야 하는 자리입니다. 이전 미니 등급 실행들에 비해, 그것은 그러지 못합니다.

| 모델 | 파싱된 호출 | Exact | Name | 중앙값 지연 |
| --- | ---: | ---: | ---: | ---: |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

이는 VibeThinker 결론을 더 선명하게 합니다. 나쁜 Q4 GGUF 실행 대신 BF16/vLLM을 썼음에도, exact와 name-only 매치에서 Gemma 4 E4B와 Qwen 3.5 4B 모두에 큰 격차로 뒤처집니다. 이는 모델 카드 경고와 들어맞습니다: VibeThinker는 경쟁 프로그래밍/추론 모델일 수 있지만, 브라우저 에이전트 플래너 모델은 아닙니다.

### 대형 MoE 등급: North vs Qwen 3.6 35B-A3B vs Gemma 4 26B

North는 대형 로컬 등급에 속하며, 여기서 질문은 더 무거운 모델이 이전 대형 MoE 후보보다 나은 라우팅을 주는가입니다.

| 모델 | 파싱된 호출 | Exact | Name | 중앙값 지연 |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |

North는 로드되고, 맞았고, `--skip-chat-parsing` 우회책 이후 파싱 가능한 동작을 생성했기에 운영적으로 유망합니다. 하지만 첫 동작 품질에서 이전 대형 로컬 모델들을 이기지는 못합니다. Qwen 3.6 35B-A3B는 여전히 대형 등급 동작 선택의 기준입니다. 이 저장된 재채점에서 Gemma 4 26B-A4B는 여전히 DiffusionGemma보다 엄격한 라우팅 품질이 낫지만, DiffusionGemma가 속도 이상치입니다: 중앙값 0.35s 대 Gemma 26B의 1.4s와 Qwen 35B의 10.3s.

그 Qwen 지연은 모델에 대한 최종 판단으로 읽으면 안 됩니다. 약 10초는 Gemma 4 26B의 1초대 실행과 DiffusionGemma의 서브초 워밍업 vLLM 경로보다 훨씬 느리지만, 더 나은 vLLM 구성으로 Qwen 3.6 35B-A3B를 개선할 여지가 여전히 있다고 봅니다. 품질 신호가 충분히 강해서, 지연 격차를 영구적인 것으로 취급하기 전에 서빙 스택이 더 많은 튜닝을 받을 가치가 있습니다.

새 모델들은 엄격한 첫 동작 정확도에서 이전 리더들을 이기지 못했습니다. 그것들의 더 강한 신호는 운영적인 것입니다: DiffusionGemma는 vLLM을 통해 진정으로 빠르고 비전 능력이 있으며, Gemma 4 12B Coder는 가볍고 파싱 가능하고, North Mini Code는 무겁지만 고유 동작 형식이 통과되면 역시 파싱 가능합니다. 셋 모두 동작 선택에서 이전 Qwen, MiniMax, Sonnet, Nemotron 실행에 도전하려면 프롬프트 개선이 필요합니다.
