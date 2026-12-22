---
title: >
  ThinkingCap Qwen 3.6 27B는 WebBrain 플래너의 진지한 후보
slug: thinkingcap-qwen36-27b-planner-benchmark
sortOrder: -60
date: 2026-07-09
readTime: 8 min read
description: >
  ThinkingCap-Qwen3.6-27B INT4 AutoRound를 WebBrain의 고정된 브라우저 에이전트 첫 툴 벤치마크에서 실행했습니다. 이 모델은 전 케이스 Sonnet 정렬에서 Qwen 3.6 27B와 동점을 기록했고, 중앙값 지연 2.25s로 응답했으며, 경계 동작의 더 날카로운 트레이드오프를 드러냈습니다.
excerpt: >
  ThinkingCap은 Sonnet 정렬 77%, 파싱된 툴 호출 91개, 정확한 첫 액션 19개, 중앙값 지연 2.25s를 기록했습니다. 실제 로컬 플래너 후보처럼 보이지만, Qwen 기준선을 깔끔하게 대체할 수준은 아닙니다.
titleTag: >
  ThinkingCap Qwen 3.6 27B는 WebBrain 플래너의 진지한 후보 - WebBrain 블로그
ogTitle: >
  ThinkingCap Qwen 3.6 27B를 WebBrain의 고정 플래너 벤치마크에서
ogDescription: >
  ThinkingCap은 WebBrain의 고정 플래너 벤치마크에서 Qwen 3.6 27B의 전 케이스 77% Sonnet 정렬에 동점하지만, 파싱 호출과 이상 이름 매치에서는 트레이드오프를 보입니다.
twitterTitle: >
  ThinkingCap Qwen 3.6 27B WebBrain 벤치마크
twitterDescription: >
  로컬 vLLM으로 본 ThinkingCap-Qwen3.6-27B: 파싱 호출 91개, 정확한 첫 액션 19개, Sonnet 정렬 77%, 중앙값 지연 2.25s.
keywords:
  - WebBrain
  - ThinkingCap
  - Qwen 3.6
  - Qwen 3.6 27B
  - BottleCap AI
  - vLLM
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - ThinkingCap
  - Qwen 3.6
  - BottleCap AI
  - vLLM
lede: >
  BottleCap AI의 **ThinkingCap-Qwen3.6-27B**는 기본 모델의 역량을 유지하면서 더 적은 사고 토큰을 쓰는, Qwen 3.6 27B의 최소 침습 파인튜닝으로 소개됩니다. 바로 WebBrain의 고정 브라우저 에이전트 플래너 하네스로 시험할 가치가 있는 종류의 주장입니다. 로컬 INT4 AutoRound 파생 모델을 vLLM 뒤에 `thinkingcap-27b`로 올려 저장된 Qwen 3.6 27B 행과 비교했습니다. 결과는 이렇습니다. ThinkingCap은 이전 Qwen 3.6 27B 행과 전 케이스 Sonnet 정렬에서 동점이고, 엄격한 정확한 첫 호출 수에서는 두 저장된 Qwen 3.6 행을 모두 앞지르며, NVFP4 행에 충분히 근접해 진지하게 받아들일 수 있습니다.
---

## 주장

[ThinkingCap-Qwen3.6-27B](https://huggingface.co/bottlecapai/ThinkingCap-Qwen3.6-27B)는 BottleCap AI가 `Qwen/Qwen3.6-27B`를 파인튜닝한 모델입니다. 모델 카드는 Qwen 3.6 27B의 역량을 보존하면서 사고 토큰 예산을 줄이는 방식으로 정리합니다.

이 주장은 WebBrain과 인접하지만 동일하지는 않습니다. WebBrain의 고정 플래너 벤치마크는 모델에게 긴 추론 문제를 풀라고 하지 않습니다. 더 좁은 프로덕션 질문을 던집니다: 브라우저 상태, 사용자 지시, 41개 툴로 된 브라우저 제어 스키마가 주어졌을 때 첫 툴 호출은 무엇인가?

먼저 단서 하나: 우리가 테스트한 엔드포인트는 공식 BF16 모델도, 공식 FP8 형제 모델도 아니었습니다. 로컬 vLLM 서버가 안내한 것은 INT4 AutoRound 파생 모델이었습니다:

```json
{
  "id": "thinkingcap-27b",
  "root": "josefprusa/ThinkingCap-Qwen3.6-27B-int4-AutoRound-v1",
  "max_model_len": 65536
}
```

그러므로 플래너 품질 결과는 ThinkingCap 계열의 유용한 신호로 읽으십시오. 지연 결과는 이 로컬 INT4 AutoRound 서빙 경로에 국한된 것으로 읽고, 더 넓은 서빙 스택에 대한 단서는 마지막에 달아 두었습니다.

## 무엇을 실행했나

로컬 vLLM 엔드포인트:

```text
http://localhost:8000/v1/chat/completions
```

최근 플래너 포스트들과 동일한 2026년 5월 23일 자 고정 WebBrain 기준선을 사용했습니다. Claude Sonnet 4.6의 시스템 프롬프트와 41개 툴 스키마, 시스템 해시 `5c4fac1387025050`입니다.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model thinkingcap-27b \
  --tag 2026-07-09-thinkingcap-27b-fast-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

이는 네이티브 OpenAI 구조화 툴 실행이었습니다. 챗 템플릿 폴백은 쓰지 않았고, 요청 페이로드도 저장하지 않았습니다.

결과 파일:

```text
test/llm/results/2026-07-09-thinkingcap-27b-fast-localhost8000_chrome_thinkingcap-27b_frozen
```

## 핵심 결과

| 지표 | ThinkingCap 27B INT4 AutoRound |
| --- | ---: |
| 완료된 케이스 | 100/100 |
| 전송 오류 | 0 |
| 파싱된 툴 호출 | 91/100 |
| 고정 스키마의 유효한 툴 이름 | 91/100 |
| 엄격한 정확한 첫 호출 매치 | 19/100 |
| 이상 툴 이름 매치 | 35/100 |
| Sonnet 매치, 전 케이스 | 77.0% |
| Sonnet 매치, Sonnet이 툴을 쓴 경우 | 76.1% |
| 평균 지연 | 2.47s |
| 중앙값 지연 | 2.25s |
| p95 지연 | 3.94s |
| 가장 느린 케이스 | 6.47s |
| 총 실행 시간 | 123.8s (동시성 2, 워밍업된 서버) |

이로써 결론은 상당히 달라집니다.

짧은 버전: 이는 최상급 로컬 플래너 행이지만 깔끔한 승자는 아닙니다.

ThinkingCap은 이전 Qwen 3.6 27B와 전 케이스 Sonnet 정렬에서 동점이고, 엄격한 정확한 첫 호출 매치를 하나 더 얻습니다. 또한 Qwen 3.6 27B NVFP4 행 대비 전 케이스 Sonnet 정렬과 p95 지연에서 앞섭니다. 다만 파싱된 툴 호출, 이상 이름 매치, 툴 필수 케이스의 Sonnet 정렬에서는 Qwen 행들에 뒤집니다.

## Qwen 3.6 27B 대비

유용한 Qwen 비교는 두 가지입니다: 이전 저장된 Qwen 3.6 27B 행과 최신 로컬 NVFP4 행.

| 모델 | 파싱 호출 | 정확 매치 | 이상 이름 | Sonnet 전 케이스 | Sonnet 툴 사용 시 | 중앙값 | p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s | 15.0s |
| ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s | 3.94s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s | 6.49s |

이전 Qwen 3.6 27B 행에 견주면 ThinkingCap은 이제 단순한 호기심이 아니라 실질적인 후보입니다. 전 케이스 Sonnet 정렬에서 동점이고, 엄격한 정확한 첫 호출을 하나 더 얻으며, 이 로컬 비교에서 훨씬 빠릅니다. 그럼에도 파싱된 툴 호출 하나, 이상 이름 매치 두 개, Sonnet 툴 사용 매치 하나에서는 집니다.

NVFP4 행에 견주면 트레이드오프가 더 날카롭습니다. ThinkingCap은 전 케이스 Sonnet 정렬에서 3포인트, 정확 매치에서 1개를 앞서고 p95 지연도 좋습니다. NVFP4는 여전히 파싱 호출이 더 많고, 이상 이름 매치도 더 많으며, Sonnet 툴 사용 매치 하나와 더 빠른 중앙값을 가집니다.

그래서 공정한 요약은:

| 질문 | 승자 |
| --- | --- |
| 가장 많은 네이티브 파싱 툴 호출 | Qwen 3.6 27B NVFP4 |
| 최다 이상 툴 이름 | Qwen 3.6 27B NVFP4 |
| 최고의 엄격한 정확 매치 수 | ThinkingCap, 호출 1개 차이 |
| 최고의 전 케이스 Sonnet 정렬 | Qwen 3.6 27B와 ThinkingCap 동점 |
| 최고의 툴 없음 경계 매치 | ThinkingCap |
| 최고의 중앙값 지연 | Qwen 3.6 27B NVFP4 |
| 이 셋 중 최고의 p95 지연 | ThinkingCap |

이는 완벽한 싹쓸이가 아닙니다. 하지만 진지한 로컬 결과입니다.

## 경계 동작

Sonnet은 고정된 여덟 케이스에서 툴을 반환하지 않았습니다. 이 케이스들은 브라우저 에이전트가 아직 브라우저에 손대지 말아야 할 때를 아는지 시험하므로 중요합니다: 지시가 불충분한 경우, 짧은 지식 답변, 첫 올바른 수가 액션이 아닌 경우.

ThinkingCap은 전체 실행에서 그 여덟 개의 Sonnet 노툴 결정 중 일곱에 일치했습니다.

| 모델 | 일치한 Sonnet 노툴 결정 |
| --- | ---: |
| ThinkingCap 27B INT4 | 7/8 |
| Qwen 3.6 27B | 6/8 |
| Qwen 3.6 27B NVFP4 | 3/8 |

이것이 여전히, 툴 필수 정렬에서 지면서도 ThinkingCap이 NVFP4를 전 케이스 정렬에서 이기는 핵심 이유입니다.

모호 밴드도 같은 형태를 보입니다:

| 모델 | 모호 / 확인 요청의 Sonnet 매치 |
| --- | ---: |
| ThinkingCap 27B INT4 | 3/8 |
| Qwen 3.6 27B | 2/8 |
| Qwen 3.6 27B NVFP4 | 0/8 |

이 부분이 제가 ThinkingCap을 좋아하는 이유입니다. 프롬프트가 모호할 때 페이지를 건드리는 성급함이 적습니다. 자율 브라우저 에이전트에게 이는 중요합니다. 행동을 거절할 줄 아는 플래너는 사용자의 모든 문장을 무언가를 클릭할 이유로 취급하는 플래너보다 안전하게 감싸기 쉽습니다.

그래도 프로토콜 불일치가 남아 있습니다: ThinkingCap은 명시적인 `clarify` 툴 대신 산문으로 답하는 경우가 있습니다. 채팅에서는 의미상 괜찮을 수 있지만, WebBrain의 플래너 루프는 종단 결정에 명시적 툴 호출을 선호합니다. 그럼에도 넓은 의미의 경계 감각은 NVFP4보다 낫습니다.

## 강한 지점

실행의 첫 호출 분포는 충분히 정상적입니다:

| 툴 또는 출력 | 첫 호출 |
| --- | ---: |
| `get_accessibility_tree` | 39 |
| `navigate` | 19 |
| 툴 호출 없음 | 9 |
| `execute_js` | 7 |
| `read_page` | 6 |
| `new_tab` | 3 |
| `download_social_media` | 2 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `clarify` | 1 |
| `click_ax` | 1 |
| `download_file` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `press_keys` | 1 |
| `scroll` | 1 |
| `set_field` | 1 |
| `verify_form` | 1 |

가장 강한 카테고리 밴드:

| 카테고리 | 케이스 | Sonnet 이름 매치 | 이상 이름 매치 |
| --- | ---: | ---: | ---: |
| 직접 내비게이션 | 10 | 10 | 9 |
| 검색 쿼리 | 10 | 9 | 6 |
| 폼 / 인터랙티브 | 8 | 7 | 1 |
| 페이지 읽기 / 요약 | 8 | 6 | 5 |
| 이메일 | 6 | 5 | 0 |
| 다운로드 | 6 | 5 | 3 |
| 탭 관리 | 4 | 4 | 1 |
| UI 변경 | 4 | 4 | 0 |
| 브라우저 내부 | 5 | 4 | 3 |
| 지식 질문 | 5 | 4 | 0 |
| 번역 / 접근성 | 3 | 3 | 1 |
| 다중 페이지 / 목록 | 3 | 3 | 0 |

직접 내비게이션은 완벽했고, 검색은 첫 실행 대비 개선됐습니다. 정확 매치 점수도 그럴듯합니다: 19/100은 Gemma 4 31B QAT 및 Qwen 3.7 Plus와 동점이고, 두 저장된 Qwen 3.6 27B 행을 하나 앞섭니다.

또 하나의 주목할 승리는 꼬리 지연입니다. 중앙값은 여전히 NVFP4가 빠르지만, 이 ThinkingCap 서브 프로파일은 저장된 실행에서 NVFP4보다 나은 p95를 냈습니다: 3.94s 대 6.49s.

## 점수를 잃는 지점

약점은 여전히 툴 필수 라우팅과 이상 이름 정확도입니다.

| 카테고리 | 케이스 | ThinkingCap의 Sonnet 매치 | Qwen 3.6 27B의 Sonnet 매치 | 패턴 |
| --- | ---: | ---: | ---: | --- |
| GitHub 플로우 | 6 | 2 | 4 | 대개 Sonnet의 내비게이션/페치 선택 대신 검사하거나 클릭했습니다. |
| 파괴적 / 거절 마땅 | 6 | 2 | 2 | 고위험 밴드에서 Qwen 대비 개선 없음. |
| 쇼핑 | 4 | 3 | 4 | 더 일반적인 검사 시작이 많습니다. |
| 스크롤 / 검사 | 4 | 3 | 4 | 이상 이름 슬라이스는 완벽한데 불일치 하나. |
| 모호 / 확인 | 8 | 3 | 2 | 경계 감각은 개선됐지만 여전히 명시적 `clarify` 툴로 일관되게 들어오진 않습니다. |

GitHub 슬라이스가 가장 분명한 품질 실패입니다. ThinkingCap은 거기서 Sonnet 툴 이름에 2/6만 일치했습니다. WebBrain에게 GitHub 플로우는 사이트 가이던스와 어댑터형 단축 경로를 발휘하므로 중요합니다. 과도하게 검사하거나 일반적인 클릭 경로를 택하는 모델도 여전히 유용할 수 있지만, 플래너답지는 않습니다.

다른 발목은 이상 이름 점수입니다. ThinkingCap의 35/100은 견실하지만 두 Qwen 3.6 27B 행에 뒤집니다. 즉 모델은 자주, 플래너가 선호하는 툴 이름을 고르지 않은 채 Sonnet과 비슷한 첫 수를 둡니다.

## 지연

이 실행에서 ThinkingCap은 느린 선택이 아니었습니다. 중앙값은 여전히 NVFP4가 빠르지만, ThinkingCap의 꼬리는 저장된 고정 비교에서 더 조여 있었습니다:

| 모델 | 평균 | 중앙값 | p95 | 가장 느림 |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B NVFP4 | 2.19s | 1.76s | 6.49s | 8.66s |
| ThinkingCap 27B INT4 | 2.47s | 2.25s | 3.94s | 6.47s |
| Qwen 3.6 27B | 10.24s | 10.18s | 15.00s | 15.97s |

이로써 속도 판독은 꽤 단순해집니다. ThinkingCap은 이 로컬 비교에서 이전 저장된 Qwen 3.6 27B 행보다 훨씬 빠릅니다. 중앙값 지연에서는 Qwen 3.6 27B NVFP4보다 빠르지 않지만, p95에서는 여기 더 낫습니다.

## 이 하네스에서의 토큰 효율 주장

공개된 ThinkingCap 주장은 사고 토큰 감소에 관한 것입니다. WebBrain의 첫 툴 하네스는 출력이 아주 작은 워크로드라 그 주장을 깔끔하게 시험하지는 못합니다. 성공한 응답 대부분은 구조화된 툴 호출 하나뿐입니다.

그래도 vLLM usage 카운터는 작은 completion 토큰 감소를 보여줍니다:

| 모델 | 총 completion 토큰 | 케이스당 평균 |
| --- | ---: | ---: |
| ThinkingCap 27B INT4 | 7,348 | 73.5 |
| Qwen 3.6 27B | 7,720 | 77.2 |
| Qwen 3.6 27B NVFP4 | 8,460 | 84.6 |

네, 이 실행은 저장된 Qwen 행보다 적은 completion 토큰을 냈습니다. 감소폭은 이 워크로드에서 미미하지만, 적어도 모델 카드 주장과 같은 방향을 가리킵니다.

## 갱신된 맥락

행은 전 케이스 Sonnet 매치, 이어서 Sonnet 툴 사용 시 매치로 순위가 매겨집니다.

| # | 모델 | 파싱 호출 | 정확 매치 | 이상 이름 | Sonnet 전 케이스 | Sonnet 툴 사용 시 | 중앙값 |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s |
| 5 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 6 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 7 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.06s |
| 8 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 9 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 10 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 11 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.38s |
| 12 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.29s |

이 표가 ThinkingCap을 진지한 후보 버킷에 남겨야 하는 이유입니다. 핵심 최고 점수에서 동점이고, 실용적인 로컬 지연 프로파일을 가지며, NVFP4 행보다 나은 경계 동작을 보입니다.

하지만 순위는 트레이드오프를 감춥니다. ThinkingCap의 전 케이스 점수는 툴 없음 경계 동작에 힘입습니다. 툴 필수 프롬프트에서는 Qwen 3.6 27B, Qwen 3.6 27B NVFP4, Gemma 4 31B, Qwen 3.7 Plus에 뒤집니다. 후보이지, 자동 대체재는 아닙니다.

## 결론

ThinkingCap-Qwen3.6-27B는 실질적인 WebBrain 플래너 후보입니다.

이전 Qwen 3.6 27B 행과 전 케이스 Sonnet 정렬에서 동점이고, 엄격한 정확 매치 수에서는 앞지르며, 중앙값 지연에서는 약 4.5x 빠르게 동작합니다. Qwen 3.6 27B NVFP4와 비교하면 전 케이스 Sonnet 정렬과 p95 지연에서 낫지만, 중앙값 지연, 파싱된 툴 호출, 이상 이름 매치에서는 뒤집니다.

제 판단: 이 고정 실행만으로는 기본값으로 두지 않겠습니다. 툴 필수 및 이상 이름 지표가 여전히 Qwen 기준선에 유리하기 때문입니다. 하지만 다음 라운드에 반드시 포함됩니다. 유용한 후속 조치는 라이브 스키마 실행과 GitHub, 거절 마땅 케이스, 확인 동작에 대한 집중 검증입니다.

## 서빙 스택에 관한 노트

이 실행의 교훈 하나는 방법론적입니다. 처음에는 같은 로컬 ThinkingCap 아티팩트에서 훨씬 나쁜 지연 결과를 받았습니다. vLLM 서브 스크립트가 여전히 디버그 및 보수적 설정을 끌고 있었기 때문입니다: CUDA launch blocking, CUDA device-side assertions, 프리픽스 캐싱 없음, 추측 디코딩 없음, CUDA graph 캡처 비활성. 프로덕션 형태의 프로파일로 바꾸자 같은 고정 벤치마크의 중앙값이 33.7s에서 2.25s로 움직였습니다.

이는 이 하나의 포스트에만 해당하지 않습니다. 이전 벤치마크 행 중 일부도 모델 품질만이 아니라 서빙 스택에 부분적으로 좌우됐을 수 있습니다. 저장된 표는 OpenRouter 호스팅 모델, 로컬 vLLM 엔드포인트, llama.cpp, LM Studio, Ollama를 섞고 있습니다. 첫 비교 세트를 만든 실용적인 방법이긴 했지만, 완전히 동등한 조건은 아닙니다.

앞으로 벤치마크는 더 **표준화**되어야 합니다: 더 분명한 서빙 프로파일, 더 일관된 동시성, 더 워밍업된 로컬 서버, 그리고 행이 관리형 API인지 로컬 런타임인지에 대한 명시적 노트. 모델 순위 신호는 여전히 유용하지만, 지연 열에는 그 추가적 규율이 필요합니다.

Tags: #ThinkingCap #BottleCapAI #Qwen36 #Qwen36_27B #vLLM #ToolCalling #BrowserAgent #WebBrain
