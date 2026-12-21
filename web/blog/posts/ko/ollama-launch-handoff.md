---
title: >
  WebBrain에 Ollama 실행 핸드오프가 추가되었습니다
slug: ollama-launch-handoff
sortOrder: -10
date: 2026-07-02
readTime: 4 min read
description: >
  새로운 Ollama 실행 핸드오프는 터미널 명령 하나로 WebBrain을 로컬 Ollama 모델에 맞게 설정할 수 있습니다. 이 통합은 아직 Ollama 업스트림에 없지만, 공식 통합을 향해 작업하는 동안 esokullu/ollama 브랜치에서 지금 사용할 수 있습니다.
excerpt: >
  이제 WebBrain을 Ollama 실행 명령으로 설정할 수 있습니다. 로컬 모델을 선택하고, WebBrain 핸드오프 페이지를 열고, 브라우저 프롬프트를 확인하면 확장 프로그램이 자동으로 Ollama로 전환됩니다. 아직 업스트림 Ollama에는 없지만 오늘 브랜치에서 사용해 볼 수 있습니다.
titleTag: >
  WebBrain에 Ollama 실행 핸드오프가 추가되었습니다 - WebBrain 블로그
ogTitle: >
  WebBrain에 Ollama 실행 핸드오프가 추가되었습니다
ogDescription: >
  Ollama 업스트림 통합을 향해 작업하는 동안 Ollama 포크 브랜치에서 새로운 WebBrain 핸드오프를 사용해 보세요.
twitterTitle: >
  WebBrain에 Ollama 실행 핸드오프가 추가되었습니다
twitterDescription: >
  명령 하나로 로컬 Ollama 모델을 WebBrain에 넘겨 브라우저 확장 프로그램에서 활성화할 수 있습니다.
keywords:
  - WebBrain
  - Ollama
  - local LLM
  - browser agent
  - open source
  - Chrome extension
  - Firefox extension
  - Ollama launch
tags:
  - Ollama
  - Firefox extension
html: true
lede: >
  **Ollama 실행**을 위한 WebBrain 핸드오프가 처음으로 동작하는 형태가 되었습니다. 로컬 Ollama 빌드에서 명령을 하나 실행하고, 모델을 선택하고, WebBrain 브라우저 프롬프트를 승인하면 WebBrain이 로컬 제공자를 그 Ollama 모델로 전환합니다. 아직 업스트림 Ollama에 통합되지는 않았습니다. 지금은 [esokullu/ollama의 codex/ollama-webbrain-launch-handoff 브랜치](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff)에서 설치할 수 있습니다. Ollama가 업스트림에 통합해 주기를 바랍니다.
---

<figure>
  <img src="/assets/webbrain-ollama-heart.png" alt="실행 핸드오프 발표를 알리는 WebBrain 로고, 하트, Ollama 로고">
  <figcaption>이제 WebBrain은 Ollama 실행 명령에서 로컬 Ollama 설정 정보를 받을 수 있습니다.</figcaption>
</figure>

## 핸드오프가 하는 일

WebBrain은 이미 OpenAI 호환 로컬 제공자로 Ollama를 지원합니다. 새 핸드오프는 그 설정 주변의 설정 페이지 수고를 없앱니다.

WebBrain 설정을 열고, 로컬 기본 URL을 입력하고, 모델을 고르고, 컨텍스트 창을 손으로 확인하는 대신, Ollama가 올바른 값이 이미 붙어 있는 WebBrain 실행 URL을 열 수 있습니다:

- 선택한 Ollama 모델
- `http://127.0.0.1:11434/v1` 같은 OpenAI 호환 로컬 기본 URL
- 감지된 컨텍스트 창
- Ollama에서 온 것임을 WebBrain이 알 수 있는 출처 표시

이후 WebBrain은 로컬 Ollama 제공자를 갱신하고 활성화하기 전에 브라우저 확인을 한 번 요청합니다.

## 브랜치에서 사용해 보기

이 게시글 시점에서 이 통합은 공식 업스트림 Ollama 빌드의 일부가 아닙니다. 지금 사용해 보려면 브랜치에서 빌드하세요:

```bash
git clone https://github.com/esokullu/ollama.git
cd ollama
git switch codex/ollama-webbrain-launch-handoff
cmake -S . -B build -G Ninja -DOLLAMA_MLX_BACKENDS=
cmake --build build --parallel 8
```

브라우저 확장 출처를 허용한 상태로 Ollama를 시작하세요. WebBrain은 `chrome-extension://` 또는 `moz-extension://` 출처에서 실행되고, Ollama는 로컬 HTTP API를 출처 허용 목록으로 보호하기 때문에 이것이 필요합니다:

```bash
OLLAMA_ORIGINS="chrome-extension://*,moz-extension://*" ./ollama serve
```

이어서 다른 터미널에서:

```bash
./ollama launch webbrain --model qwen3.5:9b
```

다음 같은 출력이 보여야 합니다:

```text
Opening WebBrain Ollama setup:
  https://webbrain.one/launch/ollama?baseUrl=http%3A%2F%2F127.0.0.1%3A11434%2Fv1&contextWindow=262144&model=qwen3.5%3A9b&source=ollama

Confirm the WebBrain prompt in your browser to use qwen3.5:9b via Ollama.
```

## 실제 모습

실행 URL이 WebBrain을 열고 선택한 Ollama 모델에 대해 확장 프로그램을 설정할지 묻습니다.

<figure>
  <img src="/assets/ollama-webbrain-confirm.png" alt="qwen3.5:9b Ollama 모델을 설정하기 위한 WebBrain 확인 대화상자">
  <figcaption>WebBrain은 Ollama 실행 핸드오프에서 모델, 제공자 URL, 컨텍스트 창을 받습니다.</figcaption>
</figure>

확인 후 WebBrain은 페이지에 성공 메시지를 표시합니다.

<figure>
  <img src="/assets/ollama-webbrain-configured.png" alt="Ollama 핸드오프를 승인한 후의 WebBrain 설정 성공 메시지">
  <figcaption>확장 프로그램은 Ollama 모델이 설정되어 준비되었음을 확인합니다.</figcaption>
</figure>

WebBrain 패널을 열면 현재 활성 제공자가 `Ollama (Local)`입니다.

<figure>
  <img src="/assets/ollama-webbrain-panel-thinking.png" alt="응답하는 동안 Ollama 로컬 제공자를 사용하는 WebBrain 사이드 패널">
  <figcaption>WebBrain은 사이드 패널에서 로컬 Ollama 제공자를 사용합니다.</figcaption>
</figure>

그러면 모델이 사용자의 로컬 Ollama 서버에서 응답합니다.

<figure>
  <img src="/assets/ollama-webbrain-response.png" alt="로컬 qwen3.5:9b Ollama 모델의 응답을 표시하는 WebBrain 사이드 패널">
  <figcaption>핸드오프 이후 로컬 Ollama 모델이 WebBrain 안에서 응답합니다.</figcaption>
</figure>

## 이것이 중요한 이유

로컬 브라우저 에이전트는 끝까지 로컬이어야 합니다. 이미 Ollama 모델을 설치해 두었다면, WebBrain이 제공자 URL을 복사하거나 모델 이름을 손으로 맞추게 해서는 안 됩니다. 핸드오프는 모델을 고르는 곳을 Ollama로, 브라우저에서 그 모델을 쓰는 곳을 WebBrain으로 만듭니다.

이것은 더 좋은 오픈소스 순환이기도 합니다: Ollama가 모델을 서빙하고, WebBrain이 브라우저를 제어하며, 사용자는 두 부분을 모두 검사 가능하고 자체 호스팅 가능한 상태로 유지합니다.

현재 구현은 [codex/ollama-webbrain-launch-handoff 브랜치](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff)에 있습니다. 이 기능이 Ollama 본체에 들어와서, WebBrain 설정이 모두에게 평범한 `ollama launch webbrain --model ...` 경로가 되기를 바랍니다.
