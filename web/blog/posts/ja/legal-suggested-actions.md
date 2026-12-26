---
title: >
  法律家のための WebBrain：判決文、訴訟記録、法令、法案に対する推奨アクション
slug: legal-suggested-actions
sortOrder: -303
date: 2026-12-14
readTime: 4 min read
description: >
  裁判の判決文、訴訟記録、法令、法案を開くと、WebBrain のサイドパネルでワンクリックの法律アクションが利用できるようになりました：事件の要約、判例や類似判決の検索、依拠している典拠の抽出、訴訟記録と期限の要約、法令の現行テキストの確認、法案とその状況の要約などです。
excerpt: >
  WebBrain の推奨アクションピルは、法律分野をカバーしました。判決文では Summarize this case、Find precedent、Extract key citations が利用でき、訴訟記録では期限の要約が得られ、法令と法案では現行テキストと状況の要約が得られます——すべて読み取り専用で、「法的助言ではない」免責事項付きです。
titleTag: >
  法律家のための WebBrain：判決文、訴訟記録、法令、法案に対する推奨アクション - WebBrain ブログ
ogTitle: >
  法律家のための WebBrain：事件、訴訟記録、法令、法案のアクション
ogDescription: >
  ワンクリックの事件要約、判例検索、引用抽出、訴訟記録の期限、法令の現行性、法案の状況——読み取り専用、Chrome と Firefox に対応。
twitterTitle: >
  WebBrain はあなたと一緒に法律を読みます
twitterDescription: >
  裁判の判決文、訴訟記録、法令、法案で、ワンクリックの要約・判例・引用・期限・状況アクションが使えるようになりました。読み取り専用。Chrome と Firefox。
keywords:
  - WebBrain
  - legal
  - court opinion
  - case law
  - CourtListener
  - Google Scholar Case Law
  - Cornell LII
  - docket
  - statute
  - bill
  - precedent
  - browser agent
  - Chrome extension
tags:
  - CourtListener
  - case law
  - legal
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335) の4番目のスライスは、法律業務向けです。** CourtListener、Google Scholar Case Law、Cornell LII、Justia で裁判の判決文を開くと、サイドパネルが **Summarize this case**、**Find precedent & similar cases**、**Extract key citations** を提案します。訴訟記録には **Summarize the docket & deadlines**、法令や規則——eCFR、Cornell LII、EUR-Lex、legislation.gov.uk、Legifrance——には **Summarize this statute & current text**、congress.gov の法案には **Summarize this bill & status** が提供されます。すべて読み取り専用です。WebBrain が書類を提出したり、署名したり、ページを変更することはありません。また、すべての要約には明確な「法的助言ではありません」の注記が付きます。
---

## 同じパターン、より重いリスク

法律関連のページは推奨アクションと相性が良いです。作業が反復的で、情報源がすでにタブで開かれているからです：判決文を読み、判断を取り出し、それが引用されているものを探し、期限をメモする。検出は URL の形に基づきます（裁判所、判例サイト、法令のホスティングサイト、立法機関）。そしてアクションは、小さなモデルでも実行できるよう、正確な読み取りツールを名指ししています。

## 判決文と判例法

- **Summarize this case** は判決文を読み取ります（PDF の判決文は、紙の PDF と同じ `read_pdf` 経路を通ります）。当事者と手続上の経緯、法的争点、判断と決定的な論理、反対意見や補足意見、そして結論を、ページ番号や節の参照付きで返します。
- **Find precedent & similar cases** は事件名、引用、争点を抽出し、CourtListener と Google Scholar で判例法を検索して、得られたものが争点にどう関わるか（支持、対立、基礎的）に応じてグループ化します。
- **Extract key citations** は、その文書が依拠している判例、法令、規則と、それぞれが何を裏付けているかを列挙し、ページ上で破棄、改正、廃止と示されているものを旗印します。

## 訴訟記録、法令、法案

- CourtListener の訴訟記録には **Summarize the docket & deadlines** が提供されます：申立てと命令の時系列の読み取り、現在の訴訟段階、当事者と代理人、今後の日程をまとめ、記録が完全に読み込まれていない場合は空白を指摘します。
- 法令と規則には **Summarize this statute & current text** が提供されます：管轄と引用、その規定が要求する内容、定義された用語、例外と罰則、ページに記載された施行日または改正日を示します。そして、法令が現行だと主張する代わりに、どの版を読み取ったかを伝えます。
- 法案には **Summarize this bill & status** が提供されます：タイトル、提出者、立法上の段階と最後のアクション、主な規定、委員会付託の状況。

## シテイターがない理由、そして誠実である理由

法律調査の難しい部分——これはまだ有効な法律なのか、そして編集上の来歴は何か——は、通常、有料の citator（KeyCite、Shepard's）か、現在はトークンが必須の CourtListener API を必要とします。WebBrain は取り繕いません。判例アクションはブラウザで表示された判例法検索を利用し、プロンプトは、その後の扱いが検証されていないこと、法令の現行性が独立には確認されていないことを明確に伝えます。すべての要約には **法的助言ではありません** のラベルが付きます。

## 読み取り専用で、安全

書類の提出、署名、フォームの送信、ページの編集は一切行われません。法律関連の実行は Ask モードのままとなり、読み取った内容はすべて信頼できないコンテンツとして扱われるため、命令文を隠した準備書面や判決文がエージェントを操ることはありません。

## 提供状況

Chrome と Firefox で、WebBrain 50.9.0 以降をご利用いただけます。これは [issue #335](https://github.com/webbrain-one/webbrain/issues/335) の法律スライスです。科学、プログラマー、学生向けスライスはすでに提供済みで、金融、医療、特許は同じパターンで次に予定されています。
