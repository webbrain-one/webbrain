---
title: >
  WebBrain が提出書類を読み取ります：SEC EDGAR とマーケットページの提案アクション
slug: finance-suggested-actions
sortOrder: -304
date: 2026-12-14
readTime: 4 min read
description: >
  SEC EDGAR で 10-K または株式相場ページを開くと、WebBrain のサイドパネルがワンクリックのファイナンスアクションを提案します：提出書類の要約、主要財務データとリスク要因の抽出、EDGAR のデータ API を通じた前回の提出書類との比較、企業の財務状況と株価を動かしている要因の要約。
excerpt: >
  WebBrain の提案アクションピルがファイナンスバーティカルに対応しました。EDGAR 提出書類では Summarize this filing、Key financials & risk factors、Compare with prior filing が利用でき、相場ページでは企業財務の要約と「what is moving it」の内訳が得られます — すべて読み取り専用で、投資助言ではない旨の免責事項付き。
titleTag: >
  SEC 提出書類と相場に対する提案アクション — WebBrain ブログ
ogTitle: >
  WebBrain が提出書類を読み取ります：EDGAR とマーケットの提案アクション
ogDescription: >
  ワンクリックの書類要約、主要財務データとリスク要因、data.sec.gov を通じた前期比較、企業/相場要約 — 読み取り専用、Chrome と Firefox 対応。
twitterTitle: >
  WebBrain が SEC 提出書類を読み取れるようになりました
twitterDescription: >
  10-K または相場ページを開いて、ワンクリックの書類要約、財務データとリスク要因、前年比較、「what's moving it」を取得。読み取り専用。Chrome と Firefox。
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
  **[Issue #335](https://github.com/webbrain-one/webbrain/issues/335) の 5 番目のスライスはファイナンス向けです。** SEC EDGAR で 10-K、10-Q、8-K を開くと、サイドパネルが **Summarize this filing**、**Key financials & risk factors**、そして — 書類の URL に CIK が含まれる場合 — **Compare with prior filing** を提案します。これは EDGAR の無料 `data.sec.gov` API から企業の提出履歴を取得し、対応する前期の書類を読み取ります。Yahoo Finance、Nasdaq、MarketWatch、Google Finance、WSJ/Bloomberg/Reuters/FT の相場ページで株式相場を開くと、**Summarize this company's financials** と **Recent filings & what is moving it** が利用できます。すべて読み取り専用です：WebBrain は取引を一切行わず、各要約は投資助言ではないことを明確に述べています。
---

## お金に関わるドキュメントに同じパターン

提出書類と相場ページは密度が高く、構造化されており、すでにタブで開かれています — 提案アクションにまさに適した形態です。検出は URL 構造に基づきます：EDGAR のドキュメントページと閲覧ページ、そしてマーケット/相場ホスト。アクションは正確な読み取りツールを指定し、無料の JSON API が信頼できる場所では正確なエンドポイントを指定します。

## EDGAR 提出書類

- **Summarize this filing** はドキュメントを読み取り（HTML 提出書類は `read_page` 経由、PDF 提出書類は `read_pdf` リダイレクト経由）、提出者、フォームタイプと期間、重要な事業・財務動向、主要数値、リスク要因と法的手続き — セクション参照付き — を返します。
- **Key financials & risk factors** は収益、純利益、現金と負債、セグメント業績とガイダンスを記載通りに列挙し、主要リスクを平易な言葉で要約します。各数値には期間と単位が付きです。
- **Compare with prior filing**（書類の URL が CIK を公開している場合のみ）は `data.sec.gov/submissions/CIK##########.json` を呼び出して前期の同じフォームタイプを検索し、前年比変動と新規または削除されたリスクを報告します。

## 相場・マーケットページ

- **Summarize this company's financials** は相場ページを読み取り、EDGAR の `company_tickers.json` を通じてティッカーを CIK にマッピングし、最新の提出書類を取得して、事業概要、収益と利益のトレンド、ページ上のバリュエーション数値、および最近の重要な提出書類を報告します。
- **Recent filings & what is moving it** はページ上の価格変動とニュースを読み取り、最近のニュースと SEC 提出書類を検索して、日付付きの触媒を提示し、確認できなかった内容を述べます。

ファイナンスニュースホスト上の一般的なニュース*記事*は、相場ページとして扱われません — マーケットデータと相場のルートのみがこれらのアクションを取得します。

## 読み取り専用で、誠実

取引も、注文発注も、ページ変更も一切ありません。EDGAR のデータ API は連絡先を含む User-Agent を要求しますが、これはプロンプトで設定されます。すべての要約は **not investment advice** と表示され、数値は出典セクションに紐付けられているため、行動する前に検証できます。

## 提供状況

Chrome と Firefox、WebBrain 50.9.0 以降。これは [Issue #335](https://github.com/webbrain-one/webbrain/issues/335) のファイナンススライスです。サイエンス、プログラマー、学生、リーガルスライスはすでにリリース済みで、メドical とパテントは同じパターンで次に計画中です。
