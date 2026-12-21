---
title: >
  WebBrain は求人広告を読む: Indeed、Greenhouse、Lever、Workday、LinkedIn 向けの提案アクション
slug: jobs-suggested-actions
sortOrder: -307
date: 2026-12-14
readTime: 4 min read
description: >
  Indeed、Greenhouse、Lever、Workday、LinkedIn Jobs、Glassdoor で求人広告を開くと、WebBrain のサイドパネルがワンクリックアクションを提供します: 求人を要約して保存済みプロフィールと照合する、給与と応募条件を抽出する、カスタマイズした応募書類の下書きを作る、求人リストをランキングする、企業をリサーチする。
excerpt: >
  WebBrain の提案アクションピルが求人/リクルーティング分野をカバーしました。求人ページでは Summarize this job & match to me、Extract salary/requirements/benefits、Draft a tailored application が利用でき、サイトのリストでは Rank these listings、企業やレビューのページでは Research this company が使えます — すべて読み取り専用で、あなたの代わりに応募することはありません。
titleTag: >
  求人広告と企業ページ向けの提案アクション — WebBrain ブログ
ogTitle: >
  WebBrain は求人広告を読む: 適性マッチ、給与、応募書類、企業リサーチ
ogDescription: >
  プロフィールと照合するワンクリック求人要約、給与と応募条件の抽出、カスタマイズした応募書類の下書き、求人ランキング、企業リサーチ — 読み取り専用、Chrome と Firefox 対応。
twitterTitle: >
  WebBrain が求人広告を読むようになりました
twitterDescription: >
  Indeed、Greenhouse、Lever、Workday、LinkedIn Jobs、Glassdoor の求人広告に、ワンクリックで適性マッチ、給与/応募条件、応募書類の下書き、企業リサーチのアクションが使えるようになりました。読み取り専用。Chrome と Firefox。
keywords:
  - WebBrain
  - jobs
  - recruiting
  - Indeed
  - Greenhouse
  - Lever
  - Workday
  - LinkedIn Jobs
  - Glassdoor
  - job application
  - salary
  - browser agent
  - Chrome extension
tags:
  - jobs
  - recruiting
  - LinkedIn
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335) の8番目のスライスは就職活動向けです。** Indeed、Greenhouse、Lever、Workday、LinkedIn Jobs、Glassdoor で求人広告を開くと、サイドパネルが **Summarize this job & match to me** を提案します — 職務内容と応募条件を読み、保存済みプロフィールと比較して、合致する点としない点を指摘します — さらに **Extract salary, requirements & benefits**、そしてフォームに入力することなくあなたの経験を相手の表現に合わせてマッピングする **Draft a tailored application**。サイトの求人リストや検索ページでは **Rank these listings for me**、企業やレビューのページでは **Research this company** が使えます。すべて読み取り専用です: WebBrain はあなたの代わりに応募、送信、フォロー、メッセージ发送を決して行いません。
---

## 同じパターンを、就職活動に

求人広告は自分と照合したい条件に満ちたページであり、求人サイトは仕分けたいリストです。主要な applicant tracking サイトと LinkedIn では URL の形状で検出し、各アクションは開いているタブを読み取ります — これらのサイトは素朴な fetch に対してボットゲートで守られているため、読み取るのがブラウザセッションであることが要点です。

## 単一の求人広告

- **Summarize this job & match to me** は、職務、企業、勤務地と勤務形態、シニアリティ、必須およびあれば望ましい条件を明示し、保存済みプロフィールと比較してギャップを列挙します。
- **Extract salary, requirements & benefits** は給与レンジと通貨 (または記載なしであること) を取り出し、必要なスキルと経験、学歴、福利厚生と株式報酬、応募手順や締切を、求人広告自身の表現を引用しつつ抽出します。
- **Draft a tailored application** は、求人広告のキーワードを使ってあなたの経験を相手の条件にマッピングする短いカバーレターと履歴書の箇条書きをいくつか作成します — テキストとしてのみ。あなたが頼まない限り、フォームへの入力や送信は行いません。

## リスト、または企業

- サイトの求人リストや検索ページでは、**Rank these listings for me** が表示中の求人を、プロフィールとの適合性、職務名、勤務地/勤務形態、給与に基づいて仕分けし、重複やエージェントの再投稿をフラグします。
- LinkedIn の企業ページや Glassdoor のレビューでは、**Research this company** が事業内容、規模と資金調達、企業文化と代表的な引用を添えたレビューの世論、面接で掘り下げるべきポイントを要約します。

LinkedIn の `/in/` プロフィールページは既存の **Research this person** アクションを維持するため、人と求人が競合しません。

## デザインによる読み取り専用

ここで何かを応募、送信、フォロー、メッセージすることは一切ありません。応募書類はあなたが編集できる下書きです。応募を自動送信するエージェントは、機能ではなくリスクだからです。

## 提供状況

Chrome と Firefox、WebBrain 50.10.1 以降で利用可能です。これは [issue #335](https://github.com/webbrain-one/webbrain/issues/335) の求人スライスです。科学、プログラマー、学生、法律、医療、金融、特許のスライスはこれより前にリリース済みで、不動産、ニュース、旅行、サポートが同じパターンで次に予定されています。
