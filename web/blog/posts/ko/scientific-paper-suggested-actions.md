---
title: >
  WebBrain이 이제 논문도 함께 읽습니다: arXiv, PubMed, PDF를 위한 제안 작업
slug: scientific-paper-suggested-actions
sortOrder: -300
date: 2026-12-14
readTime: 6 min read
description: >
  arXiv 프리프린트, PubMed 초록, 논문 PDF를 열면 WebBrain 사이드 패널이 원클릭 작업을 제안합니다. 논문 요약, h-index와 소셜 프로필로 저자 조사, 철회 여부 확인, BibTeX 가져오기, 관련 연구 찾기, 코드 위치 확인까지. 열려 있는 PDF에서도 동작합니다.
excerpt: >
  WebBrain의 제안 작업 알약이 arXiv, PubMed, bioRxiv, Semantic Scholar, OpenReview와 주요 출판사의 논문을 인식합니다. 한 번의 클릭으로 논문을 요약하고, 저자별 h-index와 LinkedIn 또는 X 프로필을 파헤치고, 철회와 정정을 확인하고, BibTeX를 가져오고, 인용 연구를 찾고, 코드를 찾아냅니다 — 논문이 그냥 PDF로 열려 있을 때도 가능합니다.
titleTag: >
  arXiv, PubMed, 논문 PDF를 위한 제안 작업 - WebBrain 블로그
ogTitle: >
  WebBrain이 논문을 읽습니다: arXiv, PubMed, PDF 제안 작업
ogDescription: >
  원클릭 논문 요약, 저자 h-index와 소셜 조사, 철회 및 공지 확인, BibTeX, 관련 연구, 코드 링크 — 논문 페이지와 열려 있는 PDF에서, Chrome과 Firefox 지원.
twitterTitle: >
  WebBrain이 이제 논문도 함께 읽습니다
twitterDescription: >
  arXiv 페이지나 논문 PDF를 열면 원클릭 요약, 저자 h-index와 소셜 프로필, 철회 확인, BibTeX, 관련 연구, 코드 링크를 얻습니다. Chrome과 Firefox.
keywords:
  - WebBrain
  - arXiv
  - PubMed
  - bioRxiv
  - Semantic Scholar
  - OpenAlex
  - Crossref
  - Google Scholar
  - ORCID
  - h-index
  - BibTeX
  - retraction
  - research paper
  - PDF
  - suggested actions
  - browser agent
  - Chrome extension
tags:
  - arXiv
  - Semantic Scholar
  - Google Scholar
  - PubMed
  - OpenAlex
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **PubMed에 같은 논문에 대한 철회 공지가 두 개 올라와 있습니다.** 어느 것이 연구 전체를 철회한 걸까요? 저장하거나 인용하기 전에 WebBrain에서 확인하는 방법입니다.
html: true
intro: |
  <figure class="intro-video">
    <video controls playsinline preload="none" width="1440" height="1080"
           aria-label="PubMed에서 WebBrain으로 논문 철회 상태 확인하기" aria-describedby="demo-caption"
           poster="/assets/pubmed-retraction.jpg">
      <source type="video/mp4" src="/assets/pubmed-retraction.mp4">
      <a href="/assets/pubmed-retraction.mp4">30초 PubMed 데모 보기</a>
    </video>
    <figcaption id="demo-caption">30초 · 영어 자막 · <a href="https://pubmed.ncbi.nlm.nih.gov/9500320/">PubMed에서 논문 열기</a></figcaption>
  </figure>

  arXiv 프리프린트, PubMed 레코드, 논문 PDF를 여세요. WebBrain 사이드 패널에서 **철회 및 상태 확인**을 고르면 철회, 정정, 우려 표명을 찾아줍니다. 답변 속 링크를 따라 공지를 직접 읽어보세요.

  저자의 ORCID iD와 h-index를 찾고, BibTeX 인용을 내보내고, 논문을 요약하고, 관련 연구를 찾고, 코드와 데이터셋을 찾을 수도 있습니다.
---

## 제안 작업은 소음이 아니라 문맥입니다

WebBrain 사이드 패널을 새 대화에서 열면 현재 탭을 읽고 제안 작업을 알약 형태로 제시합니다 — 최대 4개, 논문이나 PDF 탭에서는 유용한 것을 놓치지 않도록 6개. Google Meet 통화에는 *이 회의 녹화*. GitHub의 pull request에는 *이 pull request 리뷰*. 알려진 판매자의 상품 페이지에는 *쿠폰 코드 찾기*. LinkedIn 프로필에는 *이 사람 조사*.

이 문맥 인식이 [issue #335](https://github.com/webbrain-one/webbrain/issues/335)의 주제이고, 그중 과학 분야 일부는 이제 코드 트리에 들어왔습니다. 논문 페이지는 "이 페이지로 뭘 할 수 있지?"에 대한 답이 풍부한 가장 흔한 장소 중 하나이고, 브라우저는 이미 그 문서의 유일한 사본을 손에 쥐고 있습니다.

## 무엇을 논문으로 볼까

탐지는 URL 모양으로 이루어지므로, 스크레이핑 전에 동작합니다:

- **arXiv**: `/abs/`, `/pdf/`(`.pdf` 접미사가 있어도 없고 버전이 붙은 id도 포함)와 `/html/` 아래 HTML 렌더링.
- **프리프린트와 색인**: bioRxiv와 medRxiv, 정형 `pubmed.ncbi.nlm.nih.gov/<pmid>/` 형식과 레거시 `/pubmed/<pmid>` 경로 모두의 PubMed, Europe PMC, Semantic Scholar 논문 페이지, `doi.org`로 해석되는 DOI.
- **출판사**: Nature, Science, ScienceDirect, Springer, PLOS, MDPI, Frontiers, ACM Digital Library, IEEE Xplore, OpenReview, ResearchGate, Cell, The Lancet, NEJM, BMJ, Oxford와 Cambridge University Press, Hindawi, Copernicus, SAGE, Taylor & Francis, Wiley, Academia.edu, eLife, ACS, PNAS, Karger, SPIE, BioMed Central, SciELO, APA PsycNet, Lens. 여기에 ClinicalTrials.gov 연구 레코드와 Connected Papers 그래프도 포함됩니다.
- **사람**: Google Scholar 프로필(`citations?user=…`), ORCID 레코드, Semantic Scholar 저자 페이지, ResearchGate 프로필.

비슷해 보이는 호스트(`arxiv.org.evil.test`)와 논문이 아닌 경로(arXiv `/list/` 색인, 출판사 루트 자체)는 의도적으로 거부되며, 모든 논문 작업은 Chrome과 Firefox 모듈 사본에 동일하게 실행되는 회귀 테스트로 검증됩니다.

## 논문 페이지의 여섯 가지 작업

| 알약 | 하는 일 |
| --- | --- |
| **이 논문 요약** | 페이지나 PDF를 읽고 연구 질문, 방법, 구체적인 수치가 담긴 주요 결과, 저자가 밝힌 한계를 돌려줍니다. 철회나 편집 공지가 있으면 그것을 맨 앞에 놓습니다. arXiv에서는 프롬프트가 PDF와 export-API 엔드포인트를 이미 알고 있어서 헤매지 않습니다. |
| **저자 조사** | 우리가 가장 많이 요청받은 작업입니다. 저자 목록을 추출한 뒤 각 저자에 대해 h-index, 총 인용 수, ORCID, 소속을 먼저 공개 [OpenAlex 저자 API](https://api.openalex.org/authors)에서, 다음으로 [Semantic Scholar](https://api.semanticscholar.org/graph/v1/author/search)에서 가져오고, 각 저자의 공개 소셜·프로필 페이지를 검색해 Google Scholar, **X/Twitter**, LinkedIn, 개인 홈페이지, ORCID 링크를 정리합니다. 두 다른 연구자에게 속할 수 있는 이름은 사실로 제시하지 않고 가능한 일치로 표시합니다. |
| **철회 및 상태 확인** | Asta/Scite의 철회 배지를 본떴습니다. OpenAlex에서 논문을 해석하고(`is_retracted`, `pull_notice_works`) Crossref의 `updates`/`update-type` 공지와 교차 확인한 뒤, 철회·정정·오류 정정·우려 표명을 링크와 함께 보고합니다. 어떤 출처에 기록이 없으면 추측 대신 그렇게 말합니다. |
| **인용 및 BibTeX 가져오기** | arXiv에서는 `arxiv.org/bibtex/<id>`에서 공식 BibTeX를 가져옵니다. DOI 랜딩 페이지에서는 `doi.org` 콘텐츠 네고시에이션을 씁니다. 그 외에는 보이는 메타데이터로 항목을 만들고, 가져온 것이 아니라 도출한 것임을 밝힙니다. |
| **관련 및 인용 논문 찾기** | Semantic Scholar의 인용과 참고문헌 엔드포인트를 쓰고, 링크와 함께 그룹으로 묶고 각 연구가 어떤 관련인지 한 줄씩 덧붙입니다. |
| **코드 및 데이터셋 찾기** | 먼저 페이지 안의 링크 — GitHub, Papers with Code, Hugging Face, 보충 아카이브 — 그다음 arXiv id로 Papers with Code API를 조회합니다. 모든 링크는 보고 전에 논문과 대조해 확인합니다. |

연구자 프로필 페이지에는 **이 연구자 요약**이 나옵니다: 표시된 소속, 분야, h-index와 총 인용 수, 가장 많이 인용된 논문, 그리고 같은 OpenAlex/Scholar/X/LinkedIn 프로필 링크. Google Scholar 검색 페이지에는 **이 검색 결과 순위 매기기**가 나와, 프리프린트/저널 중복을 하나로 합치고 무엇을 먼저 읽을지 권합니다.

## 왜 Semantic Scholar가 아니라 OpenAlex를 먼저 쓰는가

저자 작업의 첫 버전은 Semantic Scholar에만 전적으로 기대었습니다. arXiv PDF에서 남은 실제 트레이스가 이야기를 전해줍니다: 에이전트가 저자 검색 네 개를 한꺼번에 날렸고, 그중 둘은 인증 없는 공용 풀에서 **HTTP 429**로 돌아왔으며, 에이전트가 형식이 잘못된 OpenAlex 호출을 즉흥적으로 만들어 **400**을 받고 이를 반복했고, 루프 가드가 실행을 멈춰 Google이나 소셜 프로필에 닿기도 전에 끝났습니다. 그래서 지표는 이제 OpenAlex를 먼저 가져옵니다 — Semantic Scholar이 429를 반환하는 곳에서 h-index, 인용 수, ORCID, 소속을 반환하는 신뢰할 만한 출처이기 때문이고 — Semantic Scholar은 보조 출처로 유지하며 명시적 규칙을 둡니다: 429가 나면 OpenAlex가 준 것을 보존하고 앞으로 나아가고, 실패한 같은 엔드포인트는 절대 재시도하지 않습니다. 같은 정직성 규칙이 철회 확인도 설계합니다: 하나의 출처만으로 논문이 깨끗하다고 선언되는 일은 없습니다.

## PDF가 까다로운 부분

PDF 탭은 브라우저 확장 프로그램에게 최악의 대상입니다. Chrome은 이제 PDF를 WebBrain 자체 뷰어 페이지에서 열고, Firefox는 콘텐츠 스크립트가 접근할 수 없는 특권 pdf.js 문서로 렌더링합니다. 어느 쪽이든 평범한 페이지 프로브는 아무것도 반환하지 않아, 단순한 구현은 가장 제안이 간절할 때 제안을 보여주지 않습니다.

두 가지가 이를 고칩니다. 사이드 패널은 URL 자체가 문서를 식별할 때 — `.pdf`, arXiv `/pdf/` 경로, 또는 감싼 링크에 `.pdf`가 없어도 실제 URL을 감싸는 WebBrain 뷰어 페이지 — 탭의 URL과 제목으로 물러서므로, 그냥 PDF 탭에서도 논문 작업이 나타납니다. 그리고 프롬프트는 에이전트의 기존 리디렉션에 기대습니다: PDF 탭에서 `read_page`는 `read_pdf`로 넘기고, `read_pdf`는 바이너리를 가져와 페이지별로 텍스트를 추출하며 `fromPage`/`toPage`로 페이지를 나눕니다. 추출 가능한 텍스트가 없는 스캔 PDF는 파일명에서 조용히 요약되는 대신 스캔으로 보고됩니다. 다른 열린 PDF — 청구서, 설명서, 계약서 — 는 단순한 **이 PDF 요약** 작업을 얻습니다.

## 기본은 읽기 전용

모든 논문 작업은 Ask 모드에서 실행됩니다. 로그인도, 팔로우도, 메시지 발송도, 변경도 없습니다. 프롬프트가 그것을 명시적으로 밝히는데, "저자 조사"는 잘못된 지시 하나로 LinkedIn에서 교수 다섯 명에게 DM을 보내는 에이전트와 한끗 차이이기 때문입니다. 실행이 읽는 모든 것 — 페이지, PDF 바이트, API 응답 — 은 신뢰할 수 없는 콘텐츠로 감싸지므로, 초록에 명령문을 슬쩍 끼워 넣은 논문이 에이전트를 조종할 수 없습니다. 그리고 프롬프트가 정확한 도구 호출(OpenAlex와 Semantic Scholar 엔드포인트, arXiv BibTeX 경로)을 이름으로 지정하기 때문에, 작은 로컬 모델도 프론티어 계획 없이 전체 흐름을 실행할 수 있습니다.

## 제공 상황

첫 논문 작업은 Chrome과 Firefox용 WebBrain 50.9.0에 실렸습니다. **철회 및 상태 확인**은 50.10.0 이상이 필요합니다. #335의 과학 부분은 단계적으로 들어왔습니다: 탐지와 첫 논문 작업은 [PR #728](https://github.com/esokullu/webbrain/pull/728), OpenAlex 우선 저자 조사와 소셜·X 링크는 [PR #730](https://github.com/esokullu/webbrain/pull/730), 철회/상태 확인과 더 넓은 출판사 커버리지는 [PR #731](https://github.com/esokullu/webbrain/pull/731)에 담겼습니다. #335의 Stripe 부분은 별도로 진행 중입니다.

브라우저에서 논문을 읽는다면, 이제 알약 줄이 드디어 눈치를 챈 것처럼 느껴질 겁니다.
