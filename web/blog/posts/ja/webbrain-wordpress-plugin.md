---
title: >
  WebBrain for Websites：WordPressプラグインを公開しました
slug: webbrain-wordpress-plugin
sortOrder: -570
date: 2026-12-23
readTime: 3 min read
description: >
  WebBrain for WebsitesがあなたのWordPressサイトにAIアシスタントをもたらします。リリース情報と、訪問者同意制御を含むインストール手順をご確認ください。
excerpt: >
  あなたのWordPressサイト向けAIアシスタントが登場しました。更新版プラグインZIPのインストール方法と、オプションの訪問者同意ゲートの設定方法をご覧ください。
titleTag: >
  WebBrain for Websites：WordPressプラグインを公開しました - WebBrain ブログ
ogTitle: >
  WebBrain for Websites：WordPressプラグインを公開しました
ogDescription: >
  WebBrain for WebsitesはあなたのWordPressサイトにAIアシスタントを設置します。リリース内容とインストール手順をご確認ください。
twitterTitle: >
  WebBrain for Websites：WordPressプラグインを公開しました
twitterDescription: >
  あなたのWordPressサイト向けAIアシスタントが登場。更新版プラグインのインストール手順をご覧ください。
keywords:
  - WebBrain for Websites
  - WordPress plugin
  - AI assistant
  - embed.js
  - visitor consent
  - WordPress
tags:
  - release
  - wordpress
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain for Websites — あなた自身のWebサイト上で動作するAIアシスタント — がWordPressプラグインとして利用可能になりました。** 初回版プラグインは12月23日に公開されています。WordPress.orgの審査完了までの間は、以下の更新版手動インストール手順をご参照ください。
---

最初にこれが何であるかを明確にしておきます。これはブラウザ拡張機能では**ありません**。WebBrain for Websitesは*あなた*のサイト上にAIアシスタントを設置する製品です。サイトの訪問者がページについて質問すると、あなたのコンテンツをもとに回答します。このWordPressプラグインは、WordPressサイトにそれを追加するための最もシンプルな方法です。

## 更新版プラグイン（ZIP）のインストール

プラグインの掲載申請は12月23日にWordPress.orgディレクトリへ提出されました。審査中は、公開され次第更新版のZIPをご利用ください。修正済みの訪問者同意ゲートを利用するには、初版の1.0.0パッケージではなく**1.0.1以降**をお待ちください。

1. [リリースページ](https://github.com/webbrain-one/webbrain/releases)でWordPress専用のリリースを探します。公開され次第`webbrain-ai-assistant-for-websites-1.0.1.zip`（またはそれ以降のWordPressプラグイン版）をダウンロードし、そのリリースの`SHA256SUMS`と照合してください。修正版がまだ掲載されていない場合はリリースをお待ちください。
2. WordPress管理画面で **プラグイン → 新規プラグインを追加 → プラグインのアップロード** に進み、ZIPをアップロードして有効化します。
3. **設定 → WebBrain** を開き、[sites.webbrain.one](https://sites.webbrain.one/dashboard)でサイトを作成してSite IDを貼り付け、ホスト型処理に関する開示事項を確認のうえ同意チェックを入れて有効化します。

初回セットアップでは、**Ask only**モードから始めることを推奨します。アシスタントが操作を実行することなく、ページに関する質問への回答のみを行います。

## プラグインの機能

- **明示的なオプトインのみ。** プラグインを設定して管理画面で同意を与えるまで、外部リクエストは一切発生しません。あなたが許可するまでサイトは静かなままです。
- **公式ローダー。** WordPressのScript API経由で`https://sites.webbrain.one/embed.js`（`data-site-id`、`defer`付き）を読み込みます。知らないうちにサードパーティのスクリプトタグが紛れ込むことはありません。
- **表示ページの対象指定。** すべての公開ページ、投稿のみ、または選択したページにアシスタントを表示できます。デフォルトでは`wp-admin`、ログイン画面、プレビュー、非公開およびパスワード保護コンテンツ、WooCommerceのチェックアウト・アカウントページは除外されます。
- **Ask Buttonとショートコード。** オプションの**WebBrain Ask Button** Gutenbergブロックと`[webbrain_ask]`ショートコードにより、好きな場所にアシスタントを配置できます。どちらもページ読み込み時にAIリクエストを発行することはありません。
- **同意ゲート。** 1.0.1以降でオプションの訪問者同意ゲートを有効にすると、ローカルゲートはオプトインモードにおいて訪問者の明示的な選択またはWordPress Consent APIでの明示的同意が得られるまで埋め込みスクリプトの読み込みを待機します。デフォルトでの許可は同意とはみなされません。更新後はページキャッシュとスクリプトキャッシュをクリアしてください。同意を取り消すと次のページ読み込み時からアシスタントが停止します。
- **マルチサイト対応。** WordPressマルチサイト環境でのサイト単位の設定分離と、アンインストール時のプラグイン設定のクリーンな削除に対応しています。

## 正直な注意点

- WordPress.orgへの掲載申請は12月23日に提出済みですが、承認プロセスはGitHubリリースとは別に行われます。利用可能になり次第、上記の更新版ZIP手順をご利用ください。
- アシスタントは**ホスト型処理**を使用します。訪問者の質問はWebBrainサービスによって処理されます。そのため、セットアップ時に開示内容を確認し明示的な同意を与える手順が組み込まれています。
- バージョン1.0.0が初回リリースであり、1.0.1には修正済みのオプション訪問者同意ゲートが含まれます。すでに1.0.0をインストールした場合は、新しいZIPが公開されたら更新してください。不具合が見つかった場合は[Issueを作成](https://github.com/webbrain-one/webbrain/issues)してお知らせください。

## リンク

- ソースコード：[integrations/wordpress-plugin](https://github.com/webbrain-one/webbrain/tree/main/integrations/wordpress-plugin)
- ドキュメント：[webbrain.one/docs/websites](https://www.webbrain.one/docs/websites/)
- [プライバシーポリシー](https://www.webbrain.one/privacy) · [利用規約](https://www.webbrain.one/terms)

## まとめ

WebBrain for Websitesは、管理者によるオプトイン、オプションの訪問者同意ゲーティング、マルチサイト設定分離を備えた形でWordPressサイトにAIアシスタントをもたらします。インストールや更新の前に、リリースページで修正済みWordPress ZIP（1.0.1以降）が公開されているかご確認ください。
