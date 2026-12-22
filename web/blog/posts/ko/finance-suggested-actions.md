---
title: >
  WebBrain이 제출 문서를 읽습니다: SEC EDGAR 및 시장 페이지용 제안 액션
slug: finance-suggested-actions
sortOrder: -304
date: 2026-12-14
readTime: 4 min read
description: >
  SEC EDGAR에서 10-K 또는 주식 시세 페이지를 열면 WebBrain의 사이드 패널이 원클릭 금융 액션을 제공합니다: 제출 문서 요약, 주요 재무 데이터 및 리스크 요인 추출, EDGAR 데이터 API를 통한 이전 제출 문서 비교, 그리고 회사의 재무 상황과 주가를 움직이는 요인 요약.
excerpt: >
  WebBrain의 제안 액션 알약이 이제 금융 버티컬을 커버합니다. EDGAR 제출 문서에서 Summarize this filing, Key financials & risk factors, Compare with prior filing을 사용할 수 있고, 시세 페이지에서는 회사 재무 요약과 "what is moving it" 분해를 얻을 수 있습니다 — 모두 읽기 전용이며, 투자 조언이 아님 면책 조항 포함.
titleTag: >
  SEC 제출 문서 및 시장 시세용 제안 액션 — WebBrain 블로그
ogTitle: >
  WebBrain이 제출 문서를 읽습니다: EDGAR 및 시장 제안 액션
ogDescription: >
  원클릭 제출 문서 요약, 주요 재무 데이터 및 리스크 요인, data.sec.gov를 통한 전기 비교, 그리고 회사/시세 요약 — 읽기 전용, Chrome 및 Firefox.
twitterTitle: >
  WebBrain이 이제 SEC 제출 문서를 읽습니다
twitterDescription: >
  10-K 또는 시세 페이지를 열고 원클릭 제출 문서 요약, 재무 데이터 및 리스크 요인, 전년 비교, "what's moving it"을 얻으세요. 읽기 전용. Chrome 및 Firefox.
keywords:
  - WebBrain
  - SEC EDGAR
  - 10-K
  - 10-Q
  - filing
  - risk factors
  - stock
  - quote
  - Yahoo Finance
  - Nasdaq
  - data.sec.gov
  - browser agent
  - Chrome extension
tags:
  - SEC EDGAR
  - finance
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[이슈 #335](https://github.com/webbrain-one/webbrain/issues/335)의 다섯 번째 슬라이스는 금융용입니다.** SEC EDGAR에서 10-K, 10-Q 또는 8-K를 열면 사이드 패널이 **Summarize this filing**, **Key financials & risk factors**, 그리고 — 제출 문서 URL에 CIK가 포함된 경우 — **Compare with prior filing**을 제공합니다. 이 액션은 EDGAR의 무료 `data.sec.gov` API에서 회사의 제출 이력을 가져오고 해당 전기 문서를 읽습니다. Yahoo Finance, Nasdaq, MarketWatch, Google Finance 또는 WSJ/Bloomberg/Reuters/FT 시세 페이지에서 주식 시세를 열면 **Summarize this company's financials**와 **Recent filings & what is moving it**을 사용할 수 있습니다. 모든 것은 읽기 전용입니다: WebBrain은 절대 거래하지 않으며, 모든 요약은 투자 조언이 아님을 명확히 말합니다.
---

## 돈과 관련된 문서에 동일한 패턴

제출 문서와 시세 페이지는 밀도 높고 구조화되어 있으며 이미 탭에 열려 있습니다 — 제안 액션에 딱 맞는 형태입니다. 감지는 URL 구조 기반입니다: EDGAR 문서 및 탐색 페이지, 그리고 시장/시세 호스트. 액션은 정확한 읽기 도구를 지정하고, 무료 JSON API가 신뢰할 수 있는 곳에서는 정확한 엔드포인트도 지정합니다.

## EDGAR 제출 문서

- **Summarize this filing**은 문서를 읽고(HTML 제출 문서는 `read_page` 경유, 제출 PDF는 `read_pdf` 리다이렉트 경유) 제출자, 양식 유형 및 기간, 주요 사업 및 재무 발전 사항, 핵심 수치, 그리고 리스크 요인과 법적 절차 — 섹션 참조와 함께 — 반환합니다.
- **Key financials & risk factors**은 매출, 순이익, 현금 및 부채, 부문 실적 및 가이던스를 명시된 대로 나열한 후, 주요 리스크를 평이한 용어로 요약하며, 모든 수치에 기간과 단위를 표시합니다.
- **Compare with prior filing**(제출 문서 URL이 CIK를 노출할 때만)은 `data.sec.gov/submissions/CIK##########.json`을 호출하여 전기의 동일한 양식 유형을 찾고 전년 대비 변동 및 신규 또는 제거된 리스크를 보고합니다.

## 시세 및 시장 페이지

- **Summarize this company's financials**은 시세 페이지를 읽고 EDGAR의 `company_tickers.json`을 통해 티커를 CIK에 매핑한 후 최신 제출 문서를 가져와 사업 개요, 매출 및 이익 추세, 페이지의 밸류에이션 수치, 그리고 최근 주요 제출 문서를 보고합니다.
- **Recent filings & what is moving it**은 페이지의 가격 변동과 뉴스를 읽고 최근 뉴스와 SEC 제출 문서를 검색한 후, 날짜가 명시된 촉매 요인을 나열하고 확인할 수 없었던 내용을 알려줍니다.

금융 뉴스 호스트의 일반적인 뉴스 *기사*는 의도적으로 시세 페이지로 취급되지 않습니다 — 시장 데이터 및 시세 경로에만 해당 액션이 적용됩니다.

## 읽기 전용, 그리고 정직

아무것도 거래하지 않고, 주문하지 않으며, 페이지를 변경하지 않습니다. EDGAR의 데이터 API는 연락처가 포함된 User-Agent를 요구하는데, 이는 프롬프트에서 설정합니다. 모든 요약은 **not investment advice**로 표시되며, 수치는 출처 섹션에 연결되어 있어 행동하기 전에 확인할 수 있습니다.

## 제공 상황

Chrome 및 Firefox, WebBrain 50.9.0 이후 버전. 이것은 [이슈 #335](https://github.com/webbrain-one/webbrain/issues/335)의 금융 슬라이스입니다. 과학, 프로그래머, 학생, 법률 슬라이스는 이미 출시되었고, 의료 및 특허는 동일한 패턴으로 다음으로 계획되어 있습니다.
