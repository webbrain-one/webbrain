---
title: >
  WebBrain が医薬品棚を読む：添付文書、化合物、ヘルスケアページ向けの提案アクション
slug: medical-suggested-actions
sortOrder: -305
date: 2026-12-14
readTime: 4 min read
description: >
  DailyMed で FDA の医薬品添付文書、PubChem で化合物、MedlinePlus の疾患ページ、CDC/WHO のガイドラインを開くと、WebBrain のサイドパネルがワンクリックの医療アクションを提供します：添付文書の要約、副作用と相互作用の抽出、化合物の要約、疾患の平易な言葉での説明、公衆衛生ガイドラインの要約。
excerpt: >
  WebBrain の提案アクションピルが医療バーティカルをカバーするようになりました。DailyMed の添付文書では「この添付文書を要約」と「副作用と相互作用」が利用でき、PubChem の化合物には化学式と危険性を含む要約が、MedlinePlus のページには平易な言葉の説明が、CDC/WHO のガイドラインには日付付きの要約が表示されます — すべて読み取り専用で、医療アドバイスではないという免責事項付きです。
titleTag: >
  WebBrain が医薬品棚を読む：添付文書、化合物、ヘルスケアページ向けの提案アクション - WebBrain ブログ
ogTitle: >
  ヘルスケアの WebBrain：添付文書、化合物、疾患、ガイドライン
ogDescription: >
  ワンクリックの添付文書要約、副作用と相互作用、PubChem を経由した化合物要約、平易な言葉の疾患解説、CDC/WHO ガイドラインの要約 — 読み取り専用、Chrome と Firefox 対応。
twitterTitle: >
  WebBrain が医薬品棚を読むようになりました
twitterDescription: >
  DailyMed の添付文書、PubChem の化合物、MedlinePlus のページ、CDC/WHO のガイドラインに、ワンクリックの読み取り専用要約と解説が加わりました。Chrome と Firefox 対応。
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
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335) の 6 番目のスライスは医療リファレンス向けです。** DailyMed で FDA の医薬品添付文書を開くと、サイドパネルが**この添付文書を要約**と**副作用と相互作用**を提案します。PubChem の化合物には、無料の PubChem API から化学式と計算物性を取り出す**この化合物を要約**が提供されます。MedlinePlus の百科事典や医薬品情報ページには、平易な言葉で語る**この疾患を説明**が提供されます。CDC と WHO のページには、発行主体と日付付きの**このガイドラインを要約**が提供されます。すべて読み取り専用で — WebBrain は決して用量を決めず、処方せず、診断しません — そして各要約は、これは医療アドバイスではないとはっきり明記します。
---

## 同じパターンを、リファレンス文書に

医薬品添付文書、化合物レコード、健康百科事典のページは、長く、構造化されており、すでに開かれている — 提案アクションがまさに役立つ対象です。検出は URL の形に基づき、無料で信頼できる API が存在する場所（PubChem の PUG REST）では、プロンプトがその API を名指しします。それ以外はページを直接読み取ります。

## 医薬品添付文書（DailyMed）

- **この添付文書を要約**は添付文書を読み（PDF 添付文書は紙の PDF と同じ `read_pdf` 経路を通ります）、医薬品とその strength/剤形、承認された効能・効果、用法・用量、禁忌、主要な警告、注目すべき相互作用、特別な対象集団を、それぞれ該当セクションに紐づけて報告します。
- **副作用と相互作用**は、よくある有害事象と重篤な有害事象、ボックス警告、禁忌、そして注意すべき臨床上重要な相互作用を抽出します。

## 化合物（PubChem）

**この化合物を要約**は PubChem ページを読み取り、分子式、分子量、構造について無料の PUG REST エンドポイントを呼び出し、さらに同一性、用途、ページ上の主要な危険性を報告します — 足場となる簡便な概要であり、完全な安全データシートの代わりではありません。

## 疾患とガイドライン

- MedlinePlus の百科事典や医薬品情報ページには**この疾患を説明**が提供されます：疾患とは何か、原因とリスク要因、症状、診断と治療の方法、そしていつ医療を受診すべきか — 平易な言葉で。
- CDC と WHO のページには**このガイドラインを要約**が提供されます：発行主体と日付、対象者、主要な推奨事項、そして留意点や証拠の強さ。

## 読み取り専用で、そうでないものについては正直に

ここで扱うものは、用量を決めず、処方せず、診断しません。すべてのアクションは Ask モードで読み取り専用であり、各アクションには臨床医に確認するよう促す**医療アドバイスではない**という免責事項が付きます。ClinicalTrials.gov はすでに科学論文スライスで対応済みなので、ここでは繰り返されません。

## 提供開始

Chrome と Firefox で、WebBrain 50.10.0 以降で利用可能です。これは [issue #335](https://github.com/webbrain-one/webbrain/issues/335) の医療スライスです。科学、プログラマー、学生、法律、金融のスライスはこれより前にリリース済みで、特許スライスが同じパターンで次に予定されています。
