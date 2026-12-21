---
title: >
  WebBrain が旅行をプランニング：フライト、ホテル、旅程向けの推奨アクション
slug: travel-suggested-actions
sortOrder: -310
date: 2026-12-14
readTime: 4 min read
description: >
  Booking.com、Expedia、Kayak、Skyscanner、Airbnb、Google Travel でフライト、ホテル、レンタルを開くと、WebBrain のサイドパネルでワンクリックの旅行アクションが利用できるようになりました：オプションとその手数料の要約、運賃とキャンセルルールの説明、代替案との比較、確認書の要約と期限の提示。
excerpt: >
  WebBrain の推奨アクションピルが旅行バーティカルをカバー。フライトやホテルではこのオプションを要約、運賃とキャンセルルールを説明、代替案と比較が利用でき、確認ページでは旅程全体の要約と主要な期限が得られます——すべて読み取り専用で、予約や支払いを行うことはありません。
titleTag: >
  フライト、ホテル、旅程向けの推奨アクション - WebBrain ブログ
ogTitle: >
  WebBrain が旅を読み解く：オプション、運賃ルール、類似案、旅程
ogDescription: >
  Booking、Expedia、Kayak、Airbnb などでワンクリックのオプション要約、運賃とキャンセルの説明、類似案検索、旅程と期限の要約——読み取り専用、Chrome と Firefox 対応。
twitterTitle: >
  WebBrain が旅行プランニングに対応
twitterDescription: >
  Booking、Expedia、Kayak、Skyscanner、Airbnb、Google Travel で、ワンクリックの要約、運賃ルール、比較、旅程アクションが利用可能に。読み取り専用。Chrome と Firefox。
keywords:
  - WebBrain
  - travel
  - Booking.com
  - Expedia
  - Kayak
  - Skyscanner
  - Airbnb
  - flight
  - hotel
  - cancellation
  - itinerary
  - browser agent
  - Chrome extension
tags:
  - travel
  - Booking.com
  - Airbnb
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335) の11番目のスライスは旅行向けです。** Booking.com、Expedia、Kayak、Skyscanner、Airbnb、Hotels.com、TripAdvisor、Priceline、Agoda、Google Travel でフライト、ホテル、レンタルを開くと、サイドパネルが **このオプションを要約**（価格と内容、日程、路線または場所、客室や座席の種類、チェックアウト時に追加される手数料）、**運賃とキャンセルルールを説明**（変更・キャンセルの期限と手数料、返金の可否、手荷物、デポジット）、**代替案と比較**（同じ日程で描画される類似案検索）を提案します。確認や旅程のページでは **この旅程を要約** と **主要な情報と期限** が利用できます。すべて読み取り専用です。WebBrain は予約も支払いも決済情報の扱いも一切行わず、表示価格は変わりうると明示します。
---

## 同じパターンを、チェックアウトの迷路で

旅行サイトは、表示価格と実際の価格が乖離し、キャンセル規約の細字が旅を左右する場所です。また通常のフェッチに対してボット制限が厳しく、そのため各アクションは `read_page` で開いているタブを読み、類似案には `research_url` を使います——JSON API はありません。検出は、単一のオプション、検索結果リスト、確認ページを区別します。

## オプション

- **このオプションを要約**は、価格と通貨、その内容、日程や時刻、路線や場所、経由地やチェックインの詳細、客室や座席の種類、レビュー評価、そして含まれる特典と有料特典——手荷物、税金、リゾートフィー——をページから引用して報告し、価格は変わりうると注記します。
- **運賃とキャンセルルールを説明**は、変更とキャンセルの期限と手数料、返金の可否、ノークショールール、手荷物とデポジットの条件、チェックイン時刻を抽出し、規約の正確な文言を引用して不明瞭な点を指摘します。
- **代替案と比較**は、同じサイトであなたの日程の類似オプションを検索し、合計金額、時間帯、場所、柔軟性を比較検討して、トレードオフを添えて最も価値のある案を推奨します。

## 確認

予約確認や旅程のページでは、**この旅程を要約**が各区間や宿泊について日程、時刻、確認番号、合計を列挙し、**主要な情報と期限**がチェックインと搭乗時刻、キャンセルと変更の期限、支払期日、必要な書類や手続きを提示します。

## 読み取り専用で、予約はしません

ここで予約も支払いもカード入力も行うものはありません——エージェントが「予約」をクリックした瞬間は、あなたが意図しなかった瞬間です。価格は表示どおりと明記され変動しうるもので、ポータルのルートページや似たホストには旅行アクションは付きません。

## 提供状況

Chrome と Firefox、WebBrain 50.10.1 以降。これは [issue #335](https://github.com/webbrain-one/webbrain/issues/335) の旅行スライスです。これに先立ち科学、プログラマー、学生、法律、医療、金融、特許、求人、不動産、ニュースのスライスがリリース済みで、次の対応も同じパターンで計画中です。
