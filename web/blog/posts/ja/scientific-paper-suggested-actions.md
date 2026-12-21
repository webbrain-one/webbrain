---
title: >
  WebBrain が論文といっしょに読む時代へ：arXiv、PubMed、PDF 向けの提案アクション
slug: scientific-paper-suggested-actions
sortOrder: -300
date: 2026-12-14
readTime: 6 min read
description: >
  arXiv のプレプリント、PubMed のアブストラクト、論文の PDF を開くと、WebBrain のサイドパネルがワンクリックのアクションを提案します：論文の要約、h-index と SNS プロフィールを含む著者の調査、撤回の有無の確認、BibTeX の取得、関連研究を探す、コードの特定。開いている PDF でも動作します。
excerpt: >
  WebBrain の提案アクションピルが、arXiv、PubMed、bioRxiv、Semantic Scholar、OpenReview、主要出版社の論文を認識するようになりました。ワンクリックで論文を要約し、各著者の h-index と LinkedIn や X のプロフィールを調べ、撤回や訂正を確認し、BibTeX を取得し、引用している研究を見つけ、コードを特定します — 論文が素の PDF で開かれている場合でも。
titleTag: >
  arXiv、PubMed、論文 PDF 向けの提案アクション - WebBrain ブログ
ogTitle: >
  WebBrain が論文を読む：arXiv、PubMed、PDF の提案アクション
ogDescription: >
  ワンクリックの論文要約、著者の h-index と SNS 調査、撤回・通知チェック、BibTeX、関連研究、コードリンク — 論文ページと開いている PDF で、Chrome と Firefox に対応。
twitterTitle: >
  WebBrain はあなたといっしょに論文を読みます
twitterDescription: >
  arXiv のページや論文 PDF を開くと、ワンクリックの要約、著者の h-index と SNS プロフィール、撤回チェック、BibTeX、関連研究、コードリンクが得られます。Chrome と Firefox。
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
  **PubMed には同じ論文に対して 2 件の撤回通知が並んでいます。** どちらが研究全体を撤回したのか。保存や引用の前に WebBrain で確かめる方法を紹介します。
html: true
intro: |
  <figure class="intro-video">
    <video controls playsinline preload="none" width="1440" height="1080"
           aria-label="PubMed で WebBrain を使って論文の撤回状況を確認するデモ" aria-describedby="demo-caption"
           poster="/assets/pubmed-retraction.jpg">
      <source type="video/mp4" src="/assets/pubmed-retraction.mp4">
      <a href="/assets/pubmed-retraction.mp4">30 秒の PubMed デモを見る</a>
    </video>
    <figcaption id="demo-caption">30 秒 · 英語字幕 · <a href="https://pubmed.ncbi.nlm.nih.gov/9500320/">PubMed で論文を開く</a></figcaption>
  </figure>

  arXiv のプレプリント、PubMed のレコード、論文の PDF を開いてください。WebBrain のサイドパネルで **撤回と状況を確認** を選ぶと、撤回・訂正・懸念表明を探します。回答内のリンクをたどれば、通知を自分の目で読めます。

  著者の ORCID iD や h-index を調べる、BibTeX 引用を書き出す、論文を要約する、関連研究を探す、コードやデータセットを見つけることもできます。
---

## 提案アクションは、騒音ではなく文脈

WebBrain のサイドパネルを新しい会話で開くと、現在のタブを読み取り、提案アクションをピルとして提示します — 最大 4 つ、論文や PDF のタブでは取りこぼしが出ないよう 6 つ。Google Meet の通話には *この会議を記録*。GitHub の pull request には *この pull request をレビュー*。既知の店舗の商品ページには *クーポンコードを探す*。LinkedIn のプロフィールには *この人物を調査*。

この文脈認識は [issue #335](https://github.com/webbrain-one/webbrain/issues/335) のテーマで、その科学分野まわりの一部分はすでにツリーに入っています。論文ページは、「このページで何をしたいのか?」に豊かな答えがある最もよくある場所のひとつで、しかもブラウザはすでにその文書の唯一のコピーを手にしています。

## 何が論文と見なされるか

検出は URL の形に基づくため、何かをスクレイプする前に機能します：

- **arXiv**：`/abs/`、`/pdf/`（`.pdf` 接尾辞があってもなくても、版付き ID も含む）と、`/html/` 配下の HTML 表示。
- **プレプリントと索引**：bioRxiv と medRxiv、正規の `pubmed.ncbi.nlm.nih.gov/<pmid>/` 形式と旧 `/pubmed/<pmid>` パスの両方の PubMed、Europe PMC、Semantic Scholar の論文ページ、`doi.org` 経由で解決される DOI。
- **出版社**：Nature、Science、ScienceDirect、Springer、PLOS、MDPI、Frontiers、ACM Digital Library、IEEE Xplore、OpenReview、ResearchGate、Cell、The Lancet、NEJM、BMJ、Oxford と Cambridge University Press、Hindawi、Copernicus、SAGE、Taylor & Francis、Wiley、Academia.edu、eLife、ACS、PNAS、Karger、SPIE、BioMed Central、SciELO、APA PsycNet、Lens。さらに ClinicalTrials.gov の研究レコードと Connected Papers のグラフ。
- **人物**：Google Scholar のプロフィール（`citations?user=…`）、ORCID のレコード、Semantic Scholar の著者ページ、ResearchGate のプロフィール。

似たホスト名（`arxiv.org.evil.test`）や論文以外のルート（arXiv の `/list/` 索引、出版社のルートそのもの）は意図的に除外され、すべての論文アクションは、Chrome 版と Firefox 版のモジュールに対して同じ形で走る回帰テストで検証されています。

## 論文ページで使える 6 つのアクション

| ピル | 内容 |
| --- | --- |
| **この論文を要約** | ページか PDF を読み、研究課題、手法、具体的な数値を添えた主要な結果、著者が明言している限界を返します。撤回や編集上の通知があればそれを先頭に置きます。arXiv ではプロンプトが PDF と export-API のエンドポイントをすでに知っているため、遠回りしません。 |
| **著者を調査** | もっとも要望の多かったもの。著者リストを抽出し、各著者について h-index、総引用数、ORCID、所属を、まず公開の [OpenAlex 著者 API](https://api.openalex.org/authors) から、次に [Semantic Scholar](https://api.semanticscholar.org/graph/v1/author/search) から取得し、各著者の公開されている SNS やプロフィールページを探索して、Google Scholar、**X/Twitter**、LinkedIn、個人ホームページ、ORCID のリンクを列挙します。2 人の別人に属しうる名前は、事実として提示せず可能性のある一致としてラベル付けします。 |
| **撤回と状況を確認** | Asta/Scite の撤回バッジを手本にしています。OpenAlex で論文を解決し（`is_retracted`、`pull_notice_works`）、Crossref の `updates`/`update-type` 通知と突き合わせ、撤回・訂正・正誤表・懸念表明をリンク付きで報告します。記録がないソースには、推測せずその旨を伝えます。 |
| **引用と BibTeX を取得** | arXiv では `arxiv.org/bibtex/<id>` から公式の BibTeX を取得します。DOI のランディングページでは `doi.org` のコンテンツネゴシエーションを使います。それ以外では目に見えるメタデータからエントリを組み立て、取得ではなく導出したことを明示します。 |
| **関連・引用論文を探す** | Semantic Scholar の引用と参考文献のエンドポイントを使い、リンク付きでグループ化し、それぞれ 1 行でどう関わるかを添えます。 |
| **コードとデータセットを探す** | 最初にページ内のリンク — GitHub、Papers with Code、Hugging Face、補遺アーカイブ — その後に arXiv ID で Papers with Code API を参照します。すべてのリンクは、報告する前に論文と突き合わせて確認します。 |

研究者のプロフィールページには **この研究者を要約**：表示されている所属、分野、h-index と総引用数、最も引用の多い論文、そして同じ OpenAlex/Scholar/X/LinkedIn のプロフィールリンク。Google Scholar の検索ページには **この検索結果をランキング**：プレプリントと学術誌の重複をひとつにまとめ、先に読むべきものを提案します。

## なぜ Semantic Scholar だけでなく OpenAlex を最初に使うのか

著者アクションの最初のバージョンは Semantic Scholar だけに完全に依存していました。arXiv の PDF での実際のトレースがそれを物語っています：エージェントが 4 件の著者検索を同時に投げ、2 件は共有された未認証プールから **HTTP 429** を返し、エージェントは不正な形の OpenAlex 呼び出しを即興で作り **400** を返して再試行し、ループガードが実行を止めて、Google や SNS プロフィールに到達する前に終わりました。そこで指標は OpenAlex を最初に取得するようになりました — Semantic Scholar が 429 を返すところで h-index、引用数、ORCID、所属を返す信頼性があります — Semantic Scholar は二次ソースとして残し、明示的なルールを設けました：429 なら OpenAlex から得たものを保持して先へ進み、失敗したエンドポイントを再試行しない。同じ誠実さのルールが撤回チェックを形づくり、単一のソースだけで論文が「問題なし」と宣言されることはありません。

## PDF がやっかいな部分

PDF タブはブラウザ拡張機能にとって最悪のターゲットです。Chrome は今や PDF を WebBrain 自身のビューアページで開き、Firefox はコンテンツスクリプトがアクセスできない特権付きの pdf.js ドキュメントで描画します。どちらの場合も通常のページプローブは何も返さず、素朴な実装では、まさに最も提案がほしくなる場面で提案が出ません。

2 つの変更で直ります。サイドパネルは、URL 自体が文書を特定する場合 — `.pdf`、arXiv の `/pdf/` ルート、あるいは `.pdf` を含まないラップ済みリンクであっても実 URL を包む WebBrain のビューアページ — タブの URL とタイトルにフォールバックするので、素の PDF タブでも論文アクションが出ます。そしてプロンプトはエージェントの既存のリダイレクトに依存します：PDF タブでの `read_page` は `read_pdf` に引き継がれ、`read_pdf` はバイナリを取得してページごとにテキストを抽出し、`fromPage`/`toPage` でページ送りをします。抽出可能なテキストのないスキャン PDF は、ファイル名から黙って要約されるのではなくスキャンとして報告されます。他の開いた PDF — 請求書、マニュアル、契約書 — にはシンプルな **この PDF を要約** アクションが出ます。

## デフォルトは読み取り専用

すべての論文アクションは Ask モードで動きます。何もサインインせず、フォローせず、メッセージを送らず、変更もしません。プロンプトはそれを明示しています。「著者を調査」は、指示を 1 つ間違えれば LinkedIn で教授 5 人に DM を送るエージェントになるからです。実行が読むもの — ページ、PDF のバイト列、API のレスポンス — はすべて信頼できないコンテンツとして包まれるので、アブストラクトに命令文を紛れ込ませた論文がエージェントを操ることはできません。そしてプロンプトが正確なツール呼び出し（OpenAlex と Semantic Scholar のエンドポイント、arXiv の BibTeX ルート）を名指ししているため、小さなローカルモデルでもフロンティアレベルの計画なしに全フローを実行できます。

## 提供状況

最初の論文アクションは Chrome と Firefox 向けの WebBrain 50.9.0 で出荷されました。**撤回と状況を確認** には 50.10.0 以降が必要です。#335 の科学まわりの部分は段階的に実装され、検出と最初の論文アクションは [PR #728](https://github.com/esokullu/webbrain/pull/728)、OpenAlex 優先の著者調査と SNS・X リンクは [PR #730](https://github.com/esokullu/webbrain/pull/730)、撤回・状況チェックと出版社カバレッジの拡大は [PR #731](https://github.com/esokullu/webbrain/pull/731) に入りました。#335 の Stripe まわりの部分は別枠で進められています。

ブラウザで論文を読むなら、ピルの列がついに空気を読んだと感じるはずです。
