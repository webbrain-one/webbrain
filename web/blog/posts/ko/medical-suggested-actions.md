---
title: >
  WebBrain이 약장을 읽습니다: 약물 라벨, 화합물, 건강 페이지용 제안 작업
slug: medical-suggested-actions
sortOrder: -305
date: 2026-12-14
readTime: 4 min read
description: >
  DailyMed에서 FDA 약물 라벨, PubChem에서 화합물, MedlinePlus 질환 페이지 또는 CDC/WHO 지침을 열면 WebBrain의 사이드 패널이 이제 원클릭 의료 작업을 제공합니다: 라벨 요약, 부작용 및 상호작용 추출, 화합물 요약, 질환을 평이한 언어로 설명, 공중보건 지침 요약.
excerpt: >
  WebBrain의 제안 작업 알약 버튼이 이제 의료 버티컬을 다룹니다. DailyMed 라벨에서는 '이 약물 라벨 요약'과 '부작용 및 상호작용'을 제공하고, PubChem 화합물은 화학식과 위험 요소를 포함한 요약을, MedlinePlus 페이지는 평이한 언어 설명을, CDC/WHO 지침은 날짜가 표시된 요약을 제공합니다 — 모두 읽기 전용이며, 의료 조언이 아니라는 면책 조항과 함께.
titleTag: >
  WebBrain이 약장을 읽습니다: 약물 라벨, 화합물, 건강 페이지용 제안 작업 - WebBrain 블로그
ogTitle: >
  건강을 위한 WebBrain: 약물 라벨, 화합물, 질환, 지침
ogDescription: >
  원클릭 약물 라벨 요약, 부작용 및 상호작용, PubChem을 통한 화합물 요약, 평이한 언어의 질환 해설, CDC/WHO 지침 요약 — 읽기 전용, Chrome과 Firefox에서.
twitterTitle: >
  WebBrain이 이제 약장을 읽습니다
twitterDescription: >
  DailyMed 라벨, PubChem 화합물, MedlinePlus 페이지, CDC/WHO 지침에 이제 원클릭 읽기 전용 요약과 해설이 추가되었습니다. Chrome과 Firefox.
keywords:
  - WebBrain
  - DailyMed
  - PubChem
  - MedlinePlus
  - drug label
  - FDA
  - side effects
  - interactions
  - CDC
  - WHO
  - browser agent
  - Chrome extension
tags:
  - DailyMed
  - PubChem
  - MedlinePlus
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335)의 여섯 번째 슬라이스는 의료 참고 자료용입니다.** DailyMed에서 FDA 약물 라벨을 열면 사이드 패널이 **이 약물 라벨 요약**과 **부작용 및 상호작용**을 제안합니다. PubChem 화합물은 무료 PubChem API에서 화학식과 계산된 물성을 가져오는 **이 화합물 요약**을 받습니다. MedlinePlus 백과사전이나 약물 정보 페이지는 평이한 언어의 **이 질환 설명**을 받습니다. CDC와 WHO 페이지는 발행 기관과 날짜가 표시된 **이 지침 요약**을 받습니다. 모든 작업은 읽기 전용이며 — WebBrain은 결코 용량을 정하거나 처방하거나 진단하지 않습니다 — 그리고 모든 요약은 이것이 의료 조언이 아니라고 분명히 밝힙니다.
---

## 동일한 패턴을 참고 문서에 적용

약물 라벨, 화합물 기록, 건강 백과사전 페이지는 길고 구조화되어 있으며 이미 열려 있습니다 — 바로 제안 작업이 필요한 대상입니다. 감지는 URL 형태로 이루어지며, 무료이고 신뢰할 수 있는 API가 있는 곳(PubChem의 PUG REST)에서는 프롬프트가 해당 API를 이름으로 지정합니다. 나머지는 페이지를 직접 읽습니다.

## 약물 라벨 (DailyMed)

- **이 약물 라벨 요약**은 라벨을 읽고(PDF 라벨은 종이 PDF와 동일한 `read_pdf` 경로를 거칩니다), 약물과 함량/제형, 승인된 적응증, 용법·용량, 금기, 주요 경고, 주목할 만한 상호작용, 특수 집단을 각각 해당 섹션에 연결하여 보고합니다.
- **부작용 및 상호작용**은 흔한 및 중대한 이상 반응, 박스 경고, 금기, 그리고 주의 깊게 살펴봐야 할 임상적으로 중요한 상호작용을 추출합니다.

## 화합물 (PubChem)

**이 화합물 요약**은 PubChem 페이지를 읽고 분자식, 분자량, 구조에 대해 무료 PUG REST 엔드포인트를 호출한 뒤, 동일성, 용도, 페이지의 주요 위험 요소를 보고합니다 — 빠른 안내일 뿐, 완전한 안전 데이터 시트를 대체하지는 않습니다.

## 질환과 지침

- MedlinePlus 백과사전이나 약물 정보 페이지는 **이 질환 설명**을 받습니다: 질환이 무엇인지, 원인과 위험 요인, 증상, 진단 및 치료 방법, 언제 진료를 받아야 하는지 — 평이한 언어로.
- CDC와 WHO 페이지는 **이 지침 요약**을 받습니다: 발행 기관과 날짜, 적용 대상, 주요 권고 사항, 그리고 유의 사항이나 근거의 강도.

## 읽기 전용이며, 그렇지 않은 것에 대해 솔직하게

여기서는 그 무엇도 용량을 정하거나 처방하거나 진단하지 않습니다. 모든 작업은 Ask 모드이며 읽기 전용이고, 각 작업에는 임상의와 확인할 것을 안내하는 **의료 조언 아님** 면책 조항이 붙습니다. ClinicalTrials.gov는 이미 과학 논문 슬라이스에서 처리하므로 중복되지 않습니다.

## 제공 범위

Chrome과 Firefox에서, WebBrain 50.10.0 이후 버전에서 사용할 수 있습니다. 이는 [issue #335](https://github.com/webbrain-one/webbrain/issues/335)의 의료 슬라이스입니다. 과학, 프로그래머, 학생, 법률, 금융 슬라이스는 그보다 앞서 출시되었으며, 특허 슬라이스가 동일한 패턴으로 다음에 계획되어 있습니다.
