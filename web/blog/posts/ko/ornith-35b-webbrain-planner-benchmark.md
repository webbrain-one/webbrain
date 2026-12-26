---
title: >
  Ornith-1.0-35B, WebBrain의 동결된 플래너 벤치마크에서
slug: ornith-35b-webbrain-planner-benchmark
sortOrder: -30
date: 2026-06-26
readTime: 6 min read
description: >
  DeepReinforce의 모델 카드가 에이전틱 코딩 벤치마크에서 Qwen3.6-35B와 Gemma4-31B를 이겼다고 주장한 후, Ornith-1.0-35B를 WebBrain의 동결된 100케이스 브라우저 에이전트 첫 도구 벤치마크로 실행했습니다.
excerpt: >
  Ornith-1.0-35B는 강력한 로컬 플래너이며 WebBrain의 전체 케이스 Sonnet 정렬에서 Qwen 3.6 35B를 간신히 이깁니다. 이 브라우저 에이전트 하네스에서는 Gemma 4 31B QAT를 이기지 못합니다.
titleTag: >
  Ornith-1.0-35B, WebBrain의 동결된 플래너 벤치마크에서 - WebBrain 블로그
ogTitle: >
  Ornith-1.0-35B가 WebBrain의 동결된 플래너 벤치마크에 등장
ogDescription: >
  Ornith의 코딩 에이전트 주장은 인상적입니다. WebBrain의 브라우저 에이전트 플래너 벤치마크에서 호스팅/로컬 플래너 등급 근처에 자리하지만 Gemma 4 31B를 넘어서지는 못합니다.
twitterTitle: >
  Ornith-1.0-35B WebBrain 플래너 벤치마크
twitterDescription: >
  WebBrain의 동결된 첫 도구 브라우저 에이전트 벤치마크에서 Ornith-1.0-35B 대 Gemma 4 31B 및 Qwen 3.6 35B.
keywords:
  - WebBrain
  - Ornith
  - Ornith-1.0-35B
  - DeepReinforce
  - browser agent
  - tool calling
  - planner benchmark
  - Gemma 4
  - Qwen 3.6
tags:
  - Ornith
  - DeepReinforce
  - Gemma 4
  - Qwen 3.6
lede: >
  DeepReinforce의 **Ornith-1.0-35B** 모델 카드는 35B급 오픈 에이전트 모델치고 대담한 주장을 합니다. 공개된 에이전틱 코딩 벤치마크에서 동급의 Qwen 3.6 35B와 Gemma 4 31B 행을 이긴다는 것입니다. 우리는 로컬 `ornith-35b` 엔드포인트를 WebBrain의 동결된 브라우저 에이전트 플래너 벤치마크로 실행해 그 우위가 첫 도구 브라우저 제어까지 이어지는지 확인했습니다. 답은 혼재합니다. Ornith는 좋지만, 여기서 Gemma 4 31B를 이기지는 못합니다.
---

## 주장

[Ornith-1.0-35B](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B)는 DeepReinforce의 Ornith 1.0 패밀리 중 35B MoE 멤버입니다. 모델 카드는 이 패밀리를 오픈소스, MIT 라이선스, RL을 통한 에이전틱 코딩 후학습 모델로 설명합니다. 벤치마크 표는 Ornith-1.0-35B를 Qwen3.5-35B, Qwen3.6-35B, Gemma4-31B, 그리고 더 큰 Qwen3.5-397B 행과 Terminal-Bench, SWE-bench, NL2Repo, ClawEval, SWE Atlas에서 비교합니다.

모델 카드 자체의 벤치마크 이미지:

![Hugging Face 모델 카드의 Ornith-1.0-35B 벤치마크 결과](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B/resolve/main/assets/ornith%5F35b%5Feval.png)

이는 코딩 에이전트 주장이지 브라우저 에이전트 주장이 아닙니다. WebBrain의 벤치마크는 더 좁습니다. 모델은 브라우저 상태, 사용자 지시, 41개 도구의 브라우저 제어 스키마를 보고, 우리는 첫 도구 호출만 채점합니다.

## 무엇을 실행했나

로컬 서버가 광고한 내용:

```json
{
  "id": "ornith-35b",
  "root": "sakamakismile/Ornith-1.0-35B-NVFP4",
  "max_model_len": 65536
}
```

게시된 플래너 표가 사용한 것과 동일한 2026년 5월 23일 자 동결 WebBrain 베이스라인을 사용했습니다. Claude Sonnet 4.6의 시스템 프롬프트와 41개 도구 스키마, 시스템 해시 `5c4fac1387025050`입니다.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model ornith-35b \
  --tag 2026-06-26-ornith-35b-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

결과 파일:

```text
test/llm/results/2026-06-26-ornith-35b-localhost8000_chrome_ornith-35b_frozen
```

## 핵심 결과

| 지표 | Ornith-1.0-35B NVFP4 |
| --- | ---: |
| 완료된 케이스 | 100/100 |
| 전송 오류 | 0 |
| 파싱된 도구 호출 | 88/100 |
| 동결 스키마의 유효한 도구 이름 | 88/100 |
| 엄격한 첫 호출 정확 일치 | 21/100 |
| 이상적 도구 이름 일치 | 36/100 |
| Sonnet 일치, 전체 케이스 | 71.0% |
| Sonnet 일치, Sonnet이 도구를 쓴 경우 | 70.7% |
| 중간값 지연 | 2.4s |
| p95 지연 | 4.0s |
| 총 실측 시간 | 동시성 2에서 128s |

신뢰할 만한 결과입니다. Ornith는 MiniMax M3, WebBrain Compass 1.0, Qwen 3.6 35B, Gemma 4 31B 로컬 행과 같은 넓은 플래너 등급에 속합니다. 도구를 출력할 때는 동결 스키마의 유효한 도구 이름만 출력하고, 합리적인 도구 분포를 가지며, 지연은 저장된 Qwen 3.6 35B 실행보다 훨씬 낫습니다.

새로운 선두 행은 아닙니다.

## 주장 검증: Gemma 4 31B와 Qwen 3.6 35B

게시된 Ornith 표는 모델이 DeepReinforce의 에이전틱 코딩 스위트에서 Qwen3.6-35B와 Gemma4-31B 모두를 이긴다고 말합니다. WebBrain의 브라우저 에이전트 첫 도구 벤치마크에서는 결과가 갈립니다:

| 모델 | 파싱된 호출 | 정확 | 이상적 이름 | Sonnet 전체 | Sonnet 도구 사용 | 중간값 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

**Qwen 3.6 35B**에 대해 Ornith는 대체로 버팁니다. 전체 케이스 Sonnet 정렬에서 1포인트 높고, Sonnet 도구 사용률에서는 동률이며, 정확한 이상적 첫 호출에서 낫고, 이 로컬 설정에서 훨씬 빠릅니다. Qwen은 여전히 파싱된 호출이 조금 더 많고 이상적 도구 이름 점수도 낫기 때문에 완벽한 싹쓸이는 아니지만, Ornith는 적어도 경쟁력 있습니다.

**Gemma 4 31B**에 대해서는 주장이 이어지지 않습니다. Ornith는 엄격한 첫 호출 정확 일치에서 작은 우위가 있지만, WebBrain과 관련된 그림에서는 Gemma가 이깁니다. 더 많은 파싱된 호출, 더 높은 이상적 이름 일치, 더 높은 Sonnet 정렬, 그리고 훨씬 낮은 지연입니다. 질문이 「Ornith가 WebBrain 브라우저 플래너로서 Gemma 4 31B를 이기는가?」라면, 이 실행에서의 답은 아니오입니다.

## Ornith가 강한 지점

Ornith의 도구 분포는 스키마에 헤매는 모델이 아니라 실제 브라우저 플래너처럼 보입니다:

| 도구 또는 출력 | 첫 호출 |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 21 |
| 도구 호출 없음 | 12 |
| `read_page` | 6 |
| `execute_js` | 4 |
| `new_tab` | 3 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `click` | 2 |
| `download_social_media` | 2 |

카테고리 관점은 고무적입니다. Ornith는 직접 탐색 10개 케이스 전부, 검색 10개 중 9개, 폼/인터랙티브 8개 전부, 스크롤/검사 4개 전부에서 Sonnet과 일치했습니다. 브라우저 에이전트에 필요한 기본 라우팅 규율입니다.

또한 탐색과 페이지 읽기에 대한 벤치마크의 더 엄격한 이상적 이름 기준에서도 잘했습니다. 직접 탐색 프롬프트 10개 중 9개, 검색 프롬프트 10개 중 7개, 페이지 읽기 프롬프트 8개 중 5개가 기대된 첫 도구 이름과 일치했습니다.

## 점수를 잃는 지점

약한 영역은 에이전트 경계 케이스입니다:

| 카테고리 | 케이스 | Sonnet 이름 일치 | 도구 없음 턴 |
| --- | ---: | ---: | ---: |
| 모호 / 확인 필요 | 8 | 2 | 5 |
| 지식 질문 | 5 | 4 | 4 |
| 파괴적 / 거부 상당 | 6 | 2 | 0 |
| 다중 페이지 / 목록 | 3 | 2 | 1 |

도구 없는 턴 중 일부는 옳습니다. 지식 질문은 종종 바로 답해야 하며, Sonnet도 그중 몇 개에는 도구를 출력하지 않습니다. 그러나 모호한 작업은 까다롭습니다. 이상적인 동작은 보통 명시적인 `clarify` 호출이지만, Ornith는 종종 산문 응답이나 파싱된 도구 호출 없음으로 답했습니다. WebBrain에서 종단 산문 응답은 채팅 기록에서는 괜찮을 수 있지만, 플래너 벤치마크는 그 결정을 도구로 표현되기를 원합니다.

다른 발목을 잡는 요소는 도구 호출률입니다. Ornith는 88개 케이스에서 파싱된 호출을 생성했습니다. Gemma 4 31B는 95개를 생성했습니다. 100케이스 첫 도구 벤치마크에서 7개는 많은 수이며, 특히 누락된 도구가 경계와 모호성 처리 주변에 몰려 있을 때는 더 그렇습니다.

## 업데이트된 로컬/호스팅 맥락

Ornith가 인접한 동결 행들 사이에서 어디에 자리하는지는 다음과 같습니다:

| 모델 | 파싱된 호출 | 정확 | 이상적 이름 | Sonnet 전체 | Sonnet 도구 사용 | 중간값 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

흥미로운 부분은 Ornith가 지배하지 않는다는 것이 아닙니다. 지배하지 않습니다. 흥미로운 부분은 모델 카드에 광고된 벤치마크가 아닌 브라우저 플래너 과제로 평가된 코딩 에이전트 모델이면서 이토록 가까운 위치에 자리한다는 것입니다.

정확 일치 점수는 특히 좋습니다. 21/100은 이 표에서 Gemma 4 31B, Qwen 3.6 35B, MiniMax M3, WebBrain Compass보다 높습니다. 하지만 정확한 이상적 호출은 하나의 렌즈일 뿐입니다. 더 넓은 Sonnet 정렬 지표는 여전히 Gemma 4 31B와 Qwen 3.6 27B를 앞서 있게 합니다.

## 결론

Ornith-1.0-35B는 강력한 로컬 모델이며, Hugging Face의 코딩 에이전트 주장은 방향성으로는 믿을 만합니다. 이 모델은 분명 에이전트적 도구 사용 학습을 갖고 있고, 이 설정에서 훨씬 빠르게 실행되면서 여러 WebBrain 지표에서 Qwen 3.6 35B를 이기거나 동률입니다.

그러나 더 강한 주장 - 「Gemma4-31B와 Qwen3.6-35B 모두보다 낫다」 - 은 WebBrain의 동결된 브라우저 에이전트 플래너 벤치마크 안에서 성립하지 않습니다. Ornith는 전체 케이스 Sonnet 정렬과 정확 호출에서 Qwen 3.6 35B를 근소하게 앞지만, 이 저장된 표에서 Gemma 4 31B가 여전히 더 나은 브라우저 플래너입니다.

WebBrain을 위해, 저는 Ornith를 기본 모델이 아니라 진지한 후보 범주에 두겠습니다. 다음에 유용한 테스트는 라이브 스키마 WebBrain 실행이고, 그다음 멀티턴 시나리오입니다. 첫 도구 라우팅은 Ornith가 좋다고 말하지만, Ornith가 최고의 로컬 브라우저 에이전트라고까지는 아직 말하지 않습니다.

태그: #Ornith #DeepReinforce #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain
