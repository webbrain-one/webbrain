---
title: >
  WebBrainが特許を読み解く：Google Patents、Espacenet、USPTO向けの推奨アクション
slug: patent-suggested-actions
sortOrder: -306
date: 2026-12-14
readTime: 4 min read
description: >
  Google Patents、Espacenet、FreePatentsOnline、USPTOで特許を開くと、WebBrainのサイドパネルがワンクリックの特許アクションを提供します：特許の要約、先行技術と類似特許の検索、クレームと法的ステータスの抽出。
excerpt: >
  WebBrainの推奨アクションピルが特許バーティカルをカバーしました。ワンクリックで、識別子・当事者・日付・独立クレームを含む特許を要約し、EspacenetとGoogle Patentsで先行技術を検索し、クレームとページに表示される法的ステータスを列挙します——すべて読み取り専用で、「法的意見ではない」免責事項付き。
titleTag: >
  WebBrainが特許を読み解く：Google Patents、Espacenet、USPTO向けの推奨アクション - WebBrain ブログ
ogTitle: >
  WebBrainが特許を読む：要約、先行技術、クレーム、ステータス
ogDescription: >
  ワンクリックの特許要約、EspacenetとGoogle Patentsでの先行技術検索、クレーム/法的ステータスの抽出——読み取り専用、ChromeとFirefoxで。
twitterTitle: >
  WebBrainは特許を読めるようになりました
twitterDescription: >
  Google Patents、Espacenet、USPTOのページで、ワンクリックの要約・先行技術・クレーム/ステータスアクションが利用可能に。読み取り専用。ChromeとFirefox。
keywords:
  - WebBrain
  - patent
  - Google Patents
  - Espacenet
  - USPTO
  - prior art
  - claims
  - FreePatentsOnline
  - browser agent
  - Chrome extension
tags:
  - Google Patents
  - Espacenet
  - USPTO
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335) の7番目のスライスは特許向けです。** Google Patents、Espacenet、FreePatentsOnline、USPTOで特許を開くと、サイドパネルが **この特許を要約**（識別子、譲受人と発明者、日付、技術分野、解決する課題、そして独立クレームの平易な読み解き）、**先行技術と類似特許を検索**（EspacenetとGoogle Patentsのレンダリング済み検索）、**クレームと法的ステータスを抽出**（独立クレームの逐語コピーに加え、ページが報告するステータス）を提供します。すべて読み取り専用です：WebBrainは提出も編集も一切行わず、各要約は範囲や有効性について法的意見ではないことを明確に伝えます。
---

## 最も密度の高い文書で、同じパターン

特許は「この文章の壁を読んで」というページの究極の形です：識別子と日付の書誌ページ、続いて法律文書で書かれたクレームセクション、そして明細書。検出はURLの形に基づき——特許データベースとUSPTO——アクションは開いているページを読み、先行技術については、脆いJSON APIではなくブラウザがレンダリングした特許検索を利用します。

## 得られるもの

- **この特許を要約** は、タイトル、公開番号と出願番号、譲受人と発明者、出願日と優先日、技術分野、解決する課題、そして独立クレームの平易な要約を報告し、根拠としたクレーム番号を引用します。特許のPDFは、論文やラベルのPDFと同じ `read_pdf` 経路を通ります。
- **先行技術と類似特許を検索** は、タイトル、分類、クレームを取得し、EspacenetとGoogle Patentsを検索して、先行または関連する文献を公開番号とリンクでグループ化します——正式な先行技術意見ではなく、出発点となる検索として表示されます。
- **クレームと法的ステータスを抽出** は、独立クレームを全文再現し、従属クレームを要約し、ページに表示されるステータス（有効、失効、放棄、審査中）をファミリーと維持イベントとともに報告し、独立検証されていない旨を付記します。

## 読み取り専用で、限界について誠実

特許の範囲と有効性は法的な問題であるため、各アクションは法的意見ではないことを明示し、登録簿が最新だと断定するのではなくページが反映しているステータスを伝えます。提出、手数料の支払い、記録の編集は一切行いません。検索ルート（`patents.google.com/`）や酷似したホストには特許アクションは付きません。

## 提供状況

ChromeとFirefox、WebBrain 50.10.1以降で利用可能です。これは [issue #335](https://github.com/webbrain-one/webbrain/issues/335) の特許スライスです。科学、プログラマー、学生、法律、医療、金融のスライスはこれより前にリリースされ、求人、不動産、ニュース、旅行、サポートのスライスが同じパターンで次に予定されています。
