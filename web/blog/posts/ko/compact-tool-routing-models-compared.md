---
title: >
  Compact 도구 라우팅 비교: 2B부터 35B까지 10개 모델
slug: compact-tool-routing-models-compared
sortOrder: -282
date: 2026-09-07
readTime: 3 min read
description: >
  Compass Tiny를 Gemma 4, Qwen 3.5, Qwen 3.6, Qwen 3.8, Nanbeige, LFM2.5 기본 모델과 비교하는 업데이트된 WebBrain Compact 벤치마크 표.
excerpt: >
  여섯 개의 새로운 로컬 실행이 Compact 비교를 확장합니다. 엄격한 정확 동작 정확도에서는 Qwen3.8-27B가 선두지만, 더 느슨한 이름-포함 지표는 다른 순위를 만듭니다.
titleTag: >
  Compact 도구 라우팅 비교: 2B부터 35B까지 10개 모델 - WebBrain 블로그
ogTitle: >
  Compact 도구 라우팅: 10개 모델 비교
ogDescription: >
  Compass Tiny, Gemma 4, Qwen, Nanbeige, LFM2.5에 대한 최신 WebBrain Compact 라우팅 결과.
twitterTitle: >
  Compact 도구 라우팅: 업데이트된 WebBrain 표
twitterDescription: >
  2B부터 35B까지 열 모델, 동일한 Compact 브라우저 도구 스위트에서 측정했습니다.
keywords:
  - browser agent benchmark
  - tool calling
  - WebBrain Compact
  - Gemma 4
  - Qwen 3.5
  - WebBrain Compass Tiny
tags:
  - WebBrain Compact
  - Gemma 4
  - Qwen 3.5
  - WebBrain Compass Tiny
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain Compact 라우팅 벤치마크에 로컬 모델 여섯 개를 추가했습니다.** 업데이트된 표는 이제 2B부터 35B까지 10개 모델을 다룹니다. Qwen3.8-27B는 엄격한 정확 동작 정확도와 첫 턴 구조화된 호출 커버리지에서 선두입니다. 별도의 더 느슨한 도구 패밀리 측정은 다른 순위를 만들지만, 엔드투엔드 시나리오 성공으로 읽어서는 안 됩니다.
------

## 업데이트된 결과

스위트에는 첫 턴 프롬프트 100개와 상태가 있는 시나리오 100개가 포함되어 있습니다. 열한 개 시나리오는 의도적으로 Compact 모드 밖에 두어, 채점 대상 시나리오는 89개입니다. **엄격한 정확 동작**은 참조 도구의 이름과 그 인자가 모두 일치해야 합니다. **느슨한 도구 패밀리 일치**는 이름만 일치하는 경우와 기대한 도구 패밀리로 매핑된 터미널 텍스트에도 점수를 줍니다. 이는 진단용 지표일 뿐 작업 성공 점수가 아닙니다.

| 모델 | 파라미터 | 첫 턴 구조화된 호출 | **엄격한 정확 동작 (/89)** | 느슨한 도구 패밀리 일치 (/89) | 느슨한 일치율 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 | 43.8% |
| Qwen3.5-4B | 4B | 89 / 100 | 16 | 36 | 40.4% |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | 42 | 47.2% |
| Gemma 4 E4B | 7.5B | 90 / 100 | 15 | 43 | 48.3% |
| Nanbeige4.2-3B | 4.2B 보고값 | 89 / 100 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 / 100 | 12 | 34 | 38.2% |
| Qwen3.5-2B | 2B | 92 / 100 | 11 | 28 | 31.5% |
| Gemma 4 E2B | 4.6B | 74 / 100 | 8 | **45** | **50.6%** |
| **WebBrain Compass Tiny v1** | **2.6B** | 81 / 100 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 / 100 | 4 | 34 | 38.2% |

## 눈에 띄는 점

- Qwen3.8-27B는 엄격한 정확 동작에서 가장 강한 결과를, 첫 턴 구조화된 호출율에서 가장 높은 수치를 기록했습니다.
- Gemma 4 E2B는 느슨한 측정에서만 선두입니다. 점수가 인정된 45개 결과 중 정확 일치는 8개이고, 37개는 이름만 또는 동등한 텍스트 인정입니다. Qwen3.8은 정확 일치 17개에 느슨한 일치가 22개 추가됩니다.
- 모델 크기 자체가 이야기를 결정하지 않으며, 느슨한 순위도 그렇지 않습니다. 엄격한 열과 느슨한 열은 서로 다른 행동을 측정하므로 함께 읽어야 합니다.

## 참고

새로운 여섯 행—Gemma 4 E2B, Gemma 4 E4B, Gemma 4 12B QAT, Nanbeige4.2-3B, Qwen3.5-4B, Qwen3.5-2B—은 LM Studio를 통해 4-bit 모델로 로컬에서 실행했습니다. 동시 실행 수가 1에서 4까지 변했으므로 이는 품질 표이지 속도 비교가 아닙니다. 표시된 E4B 행은 두 번째 concurrency-2 실행 결과이며, 첫 실행에서는 정확 일치 13개와 느슨한 일치 42개가 나왔습니다. 이는 실행 간 변동이 크지 않음을 보여줍니다.

러너는 브라우저 동작을 실행하지 않고 모델의 다음 응답을 기록합니다. 이들은 라우팅 결과이지 엔드투엔드 작업 완료율이 아닙니다. Sonnet이 작성한 참조 동작은 오라클이 아니라 회귀 목표입니다. 신중한 모델이 행동 전에 살펴보는 것은 합리적입니다. 짝을 이룬 E2B/Qwen3.8 비교에서 E2B에만 인정된 19개 시나리오는 모두 느슨한 `ideal_name` 결과였고, 동작과 인자의 정확 일치는 아니었습니다.

태그: #WebBrain #BrowserAgent #ToolCalling #CompactMode #Gemma4 #Qwen #CompassTiny
