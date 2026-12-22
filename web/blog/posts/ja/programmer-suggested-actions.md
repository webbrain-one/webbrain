---
title: >
  WebBrain はあなたのスタックを読むようになりました: パッケージページ、Q&A、Issue、CI、エラーに対する提案アクション
slug: programmer-suggested-actions
sortOrder: -301
date: 2026-12-14
readTime: 5 min read
description: >
  npm、PyPI、crates.io、Go、RubyGems、Packagist のページを開くと、WebBrain のサイドパネルがワンクリックアクションを提供します: ライブラリの要約、バージョンとセキュリティ勧告の確認、実際の使用例を探すこと。Stack Overflow の質問、GitHub の Issue と Actions の実行、そしてあらゆるスタックトレースにも、それぞれ専用のアクションが付きます。
excerpt: >
  WebBrain の提案アクションピルが、プログラマー向けのバーティカルをカバーしました。ワンクリックで、ライセンス・人気度・メンテナンス状況を踏まえたパッケージの要約、GitHub Advisory Database とのバージョン照合、Stack Overflow の最多得票回答の取得、GitHub Issue の要約、失敗した CI 実行の説明、スタックトレースの解読 — すべて読み取り専用で行えます。
titleTag: >
  WebBrain はあなたのスタックを読むようになりました: パッケージページ、Q&A、Issue、CI、エラーに対する提案アクション - WebBrain ブログ
ogTitle: >
  WebBrain があなたのスタックを読む: パッケージ、Q&A、Issue、CI、エラーのアクション
ogDescription: >
  ワンクリックのライブラリ要約、GitHub Advisory による脆弱性チェック、Stack Overflow の回答、GitHub Issue と CI の説明、スタックトレースの解読 — Chrome と Firefox で。
twitterTitle: >
  WebBrain はあなたのスタックを読むようになりました
twitterDescription: >
  npm/PyPI/crates/pkg.go.dev のページ、Stack Overflow、GitHub の Issue と Actions の実行、スタックトレースが、ワンクリックの読み取り専用アクションに対応しました。Chrome と Firefox。
keywords:
  - WebBrain
  - npm
  - PyPI
  - crates.io
  - pkg.go.dev
  - RubyGems
  - Packagist
  - GitHub Advisory Database
  - Stack Overflow
  - GitHub issue
  - GitHub Actions
  - stack trace
  - dependency
  - browser agent
  - Chrome extension
tags:
  - npm
  - PyPI
  - Stack Overflow
  - GitHub
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **学術論文向けアクションは [Issue #335](https://github.com/webbrain-one/webbrain/issues/335) の一部にすぎず、こちらはプログラマー向けの部分です。** npm、PyPI、crates.io、docs.rs、pkg.go.dev、RubyGems、Packagist でパッケージページを開くと、サイドパネルに **このライブラリを要約**、**バージョンと脆弱性をチェック**、**使用例を探す** が表示されます。Stack Overflow や Stack Exchange の質問には **この Q&A を説明** が付き、最多得票の回答が取得されます。GitHub の Issue には **この Issue と再現手順を要約**、GitHub Actions の実行には **この失敗したビルドを説明** が付きます。テキストがスタックトレースに見えるページには **このエラーを説明** が付きます。いずれも、使う無料 JSON エンドポイントを名指しする読み取り専用の Ask アクションなので、小さなローカルモデルでも実行できます — そしてどれも、インストールも実行もコメントも再実行も、あなたの代わりに行うことはありません。
---

## 同じパターン、新しい対象者

提案アクションは、本質的に3つのことです。URL からページを見分け、そこで人が最もやりたいことを決め、使うツールとエンドポイントを名指ししたプロンプトをモデルに渡す。科学バーティカルは論文でこれをやりました。こちらは、開発者が実際にたどり着く場所 — パッケージレジストリ、Q&A サイト、Issue トラッカー、CI のログ、そして時折現れるスタックトレースの赤い文字の壁 — のためにやります。

## パッケージ: 何なのか、安全なのか、どう使うのか

| ピル | 内容 |
| --- | --- |
| **このライブラリを要約** | レジストリのメタデータと README を読み、パッケージの機能、エントリポイントと API の表面、最新バージョンとリリースの間隔、ライセンス、人気度（ダウンロード数またはスター数）、主要な依存関係、メンテナンスの健全性を報告します。 |
| **バージョンと脆弱性をチェック** | 最新バージョンをページ上のバージョンと比較し、その後、無料の [GitHub Advisory Database](https://github.com/advisories) に重大度と修正済みバージョンを伴うセキュリティ勧告を問い合わせます。GitHub に何もなければ、「勧告は見つかりませんでした」と言い、「絶対に安全」とは言いません。 |
| **使用例を探す** | README とプロジェクト自身のドキュメントから、コピペできる import と呼び出しのスニペットを取得し、それぞれが対象とするバージョンを記し、非推奨の呼び出しに印を付けます。 |

**npm** (`registry.npmjs.org`)、**PyPI** (`pypi.org/pypi/<pkg>/json`)、**crates.io**、**docs.rs**、**pkg.go.dev**（deps.dev 経由）、**RubyGems**、**Packagist** をカバーします。各プロンプトにはそのエコシステムの実際の API と、対応する GitHub Advisory Database のエコシステムラベル (`npm`、`pip`、`rust`、`go`、`rubygems`、`composer`) がハードコードされているので、エージェントは推測しなくて済みます — API の形を推測して 400 の連発を招いた、論文向けアクションから得たのと同じ教訓です。勧告の検索は、意図的に `api.github.com/advisories` への **GET** です。Ask モードは POST を変更操作とみなして拒否するからです。クエリエンドポイントが POST のみの OSV.dev がここで使われないのも同じ理由です。

## Q&A、Issue、CI

- **この Q&A を説明**（Stack Overflow と、より広い Stack Exchange ネットワーク）: 質問と回答を読み、[Stack Exchange API](https://api.stackexchange.com) からランキング付きの回答を取得して、採択されたまたは最多得票の解決策、その注意点、より良い代替案が明確に提示されます。各ホストをその API サイト ID (`stackoverflow`、`superuser`、`serverfault`、`askubuntu`、または `*.stackexchange.com` のサブドメイン) にマッピングします。
- **この Issue と再現手順を要約**（GitHub の Issue）: 報告内容、再現手順と環境、期待される挙動と実際の挙動の差異、現在のトリアージ状況、修正が触れるコードを、GitHub API の構造化された Issue を使って整理し直します。コメントもラベル付けもクローズも行いません。
- **この失敗したビルドを説明**（GitHub Actions の実行）: 失敗したジョブのログを読み、失敗したステップとエラー行を特定し、考えられる原因を説明し、設定またはコードの変更を提案します。ログが折りたたまれている場合は、読めなかった部分を明示します。

## あらゆるスタックトレースが説明される

いくつかのエラーは親切なサイト上に存在しません — `TypeError: … is not a function` と `at … (file:line:col)` のフレームで埋まったページです。ページテキストに対するスタックトレース・シグナルが **このエラーを説明** を追加し、例外と、プロジェクト内での最も深いフレームを特定し、根本原因を説明し、具体的な修正手順を示します。普通の文章からなるページがこれをトリガーすることはありません。

## 読み取り専用で、カバー範囲にも正直

すべてのアクションは Ask モードで実行され、そうであることを明示します: インストールなし、`npm add` なし、コメントなし、再実行なし、プッシュなし。そしてソースが不完全な場合 — 空の勧告リスト、折りたたまれた CI ログ、切り詰められたトレース — プロンプトは、安全や完全さを主張するのではなくそれを率直に報告するようモデルに指示します。プロンプトがエンドポイントを正確に名指ししているため、小さなローカルモデルでもフロンティアのプランナーなしで全フローを実行できます。

## 提供状況

Chrome と Firefox で、WebBrain 50.9.0 以降。これは [Issue #335](https://github.com/webbrain-one/webbrain/issues/335) のプログラマー向けの部分です。科学向けの部分が先にリリースされ、学生、法務、金融、医療、特許向けの部分は同じパターンで次に予定されています。
