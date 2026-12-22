---
title: 53.0.0 の新機能
slug: whats-new-in-53
date: 2026-12-19
readTime: 4 min read
description: ページ上の引用を確認する機能から、スクリーンショットのマーキングやプロンプトの再利用まで、Chrome・Firefox 版 WebBrain 53.0.0 の6つの変更点をご紹介します。
excerpt: ページ操作、翻訳、PDF ナビゲーション、スクリーンショットのマーキング、保存済みプロンプト、動画ダウンロードの新旧画面を並べて比較できます。
keywords:
  - WebBrain 53.0.0
  - page actions
  - saved prompts
  - screenshot markup
  - PDF navigation
  - translation
tags:
  - release
html: true
layout: gallery
lede: Chrome・Firefox 版 WebBrain の6つの変更点をご覧ください。スクリーンショットを選ぶと、新旧のバージョンを並べて確認できます。
---

<section id="extension" class="grid" aria-label="拡張機能の変更点">
  <section class="card" id="page-actions" aria-labelledby="page-actions-title">
    <div class="row">
      <h2 id="page-actions-title">ページ操作</h2>
      <p class="origin">サイドパネル · 「履歴」の横</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/chat-before.png" width="816" height="480" alt="「履歴」と「新しいチャット」のあるチャットツールバー" loading="lazy">
      <figcaption>以前は会話を始めると、ページに関する提案は消えていました。</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-actions.png" width="816" height="562" alt="チャットの上に開いたページ操作メニュー">
      <figcaption><h3>メニューを開く</h3><p>「履歴」の横にあるページアイコンをクリックすると、チャットから離れずにこのページ用のツールに戻れます。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/source-link.png" width="816" height="480" alt="引用付きの回答の下にある「ページ上で表示」" loading="lazy">
      <figcaption><h3>引用を探す</h3><p>回答の下で「ページ上で表示」を選ぶと、原文中の正確な表現を見つけられます。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/check-claims.png" width="816" height="510" alt="一致した文章と「これらの主張を確認」ボタン" loading="lazy">
      <figcaption><h3>主張を確認する</h3><p>一致した箇所を選ぶと、文脈の中で読めます。「これらの主張を確認」を使うと、回答の根拠について質問できます。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/saved-passages.png" width="816" height="1026" alt="比較のために選ばれた2つの保存済み箇所" loading="lazy">
      <figcaption><h3>箇所を比較する</h3><p>各サイトから保存します。「保存済みの選択項目」で2〜6件を選ぶと、違いを尋ねられます。比較に使われるのは、選んだ抜粋とその出典情報だけです。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-walkthrough.png" width="816" height="616" alt="ページのガイドツアーの最初の停止地点" loading="lazy">
      <figcaption><h3>セクション単位で読む</h3><p>「このページを案内して」を選ぶと、見出しや PDF ページ間を移動できます。どのセクションで止まって質問することもできます。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/link-preview.png" width="816" height="524" alt="遷移先アドレスと周囲のテキストを表示するプレビュー" loading="lazy">
      <figcaption><h3>リンクをプレビューする</h3><p>リンクの行き先を確認し、周辺のテキストを読んで、遷移するかどうか判断できます。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/area-preview.png" width="816" height="1110" alt="確認準備ができた交通量グラフの選択領域" loading="lazy">
      <figcaption><h3>領域を説明する</h3><p>グラフや図のまわりに枠を描きます。画像対応モデルに送信する前に、切り抜きを下書きで確認できます。</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/selection-before.png" width="668" height="660" alt="「コピーして保存」のない以前の選択メニュー" loading="lazy">
      <figcaption>以前の選択メニューでは質問や書き換えができましたが、出典付きで引用を残すには別の操作が必要でした。</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/copy-source.png" width="668" height="876" alt="選択した箇所用の「コピーして保存」メニュー" loading="lazy">
      <figcaption><h3>出典付きでコピー</h3><p>テキストを選択して「その他 → コピーして保存」を開きます。引用を出典とともに保存したり、Markdown でコピーしたり、このデバイスに保存したりできます。</p></figcaption>
    </figure>
  </section>
  <section class="card" id="language" aria-labelledby="language-title">
    <div class="row">
      <h2 id="language-title">翻訳とライティング</h2>
      <p class="origin">テキストを選択 · 「翻訳」または「校正」</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/translation-before.png" width="872" height="438" alt="結果を1つ表示していた以前の翻訳カード" loading="lazy">
      <figcaption>以前のカードは翻訳を1つと追加質問用のフィールドを表示していました。</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/alternatives.png" width="872" height="704" alt="用法メモ付きの2つの英語訳">
      <figcaption><h3>代替案</h3><p>「atmosphere」と「mood」、どちらが適切ですか。「代替案」を選ぶと、異なる翻訳とそれぞれの使いどころを確認できます。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/translation.png" width="872" height="570" alt="「スタイル」メニューのある標準翻訳" loading="lazy">
      <figcaption><h3>標準翻訳</h3><p>言語とスタイルを選んで結果をコピーします。このカードで試し済みのスタイルに戻ると、その回答を再表示できます。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/dictionary.png" width="872" height="704" alt="定義と例文のある辞書ビュー" loading="lazy">
      <figcaption><h3>辞書</h3><p>120文字以下の単語やフレーズには「辞書」を選んで、モデルに定義と例を尋ねましょう。</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/proofread-before.png" width="872" height="540" alt="書き換えを1つだけ表示していた以前の校正カード" loading="lazy">
      <figcaption>以前の「校正」は書き換えを1つ提案するだけで、文体の選択はありませんでした。</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/proofread.png" width="872" height="628" alt="公園に関する文章の短い書き換え" loading="lazy">
      <figcaption><h3>下書きを直す</h3><p>文章をより明確に、短く、フォーマルに、親しみやすく。対応するテキストフィールドでは、提案を確認している間も元の下書きはそのまま残ります。</p></figcaption>
    </figure>
  </section>
  <section class="card" id="sources" aria-labelledby="sources-title" data-prior="初期プレビュー">
    <div class="row">
      <h2 id="sources-title">出典とPDF</h2>
      <p class="origin">保存済みリンク · 参考文献 · PDFビューア</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/links-before.png" width="816" height="498" alt="チェックボックスのない以前のリンクリストプレビュー" loading="lazy">
      <figcaption>初期プレビューではリンクを検索し、遷移先を1つずつ確認できました。</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/save-links.png" width="816" height="878" alt="リストで選ばれた3つの公開リンク">
      <figcaption><h3>複数のリンクを保存</h3><p>「リンクをプレビュー」で複数のリンクを一度に選択します。このデバイスに最大100件の公開リンクを保存し、読書リストを Markdown でコピーできます。</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/references-before.png" width="816" height="662" alt="保存済み選択が1件ある以前のプレビュー" loading="lazy">
      <figcaption>保存した箇所には出典リンクが含まれていましたが、参考文献をまとめてコピーする方法はありませんでした。</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/references.png" width="816" height="978" alt="参考文献フォーマットと本文中の引用オプション" loading="lazy">
      <figcaption><h3>箇所を引用する</h3><p>参考文献を APA、MLA、BibTeX、Markdown でコピーできます。本文中の引用を作ることもできます。引用の前に名前、日付、ページ番号を確認してください。</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/pdf-before.png" width="816" height="974" alt="以前のPDFビューアに表示された図" loading="lazy">
      <figcaption>参考文献をたどった後、読んでいたページに戻るのは自分で行う必要がありました。</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/pdf-back.png" width="816" height="974" alt="3ページ目の図の下にある「1ページ目へ戻る」" loading="lazy">
      <figcaption><h3>自分のページに戻る</h3><p>図や引用をたどった後で「ページへ戻る」を選びます。100ページまでのテキストPDFでは、WebBrain は一意の番号付き参照や英語の図表ラベルも検出できます。</p></figcaption>
    </figure>
  </section>
  <section class="card" id="screenshots" aria-labelledby="screenshots-title">
    <div class="row">
      <h2 id="screenshots-title">スクリーンショットのマーキング</h2>
      <p class="origin">スクリーンショットプレビュー · マーク</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/screenshot-before.png" width="816" height="626" alt="スクリーンショットの下にある「名前を付けて保存」ボタン" loading="lazy">
      <figcaption>元のPNGを保存して別のアプリで開き、マーキングするしかありませんでした。</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/markup.png" width="816" height="922" alt="強調された合計値、矢印、塗りつぶされたアドレスのあるグラフ">
      <figcaption><h3>コピーにマーキング</h3><p>ピークを指し示し、数値を強調し、細部を隠せます。「PNGコピーをエクスポート」で編集内容を保存できます。元の画像とチャットに添付済みの画像は変更されません。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/mark-up-button.png" width="816" height="626" alt="プレビュー内の「名前を付けて保存」の横にある「マーク」" loading="lazy">
      <figcaption><h3>エディターを開く</h3><p>/screenshot を実行し、「名前を付けて保存」の横の「マーク」を選びます。矢印キーで描画し、Ctrl+Z または Cmd+Z で元に戻せます。</p></figcaption>
    </figure>
  </section>
  <section class="card" id="prompts" aria-labelledby="prompts-title">
    <div class="row">
      <h2 id="prompts-title">保存済みプロンプト</h2>
      <p class="origin">メッセージボックス · /prompts</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/commands-before.png" width="816" height="488" alt="/prに対する以前のコマンド候補" loading="lazy">
      <figcaption>/pr と入力すると progress や print などの既存コマンドが表示されるだけで、繰り返し使うプロンプトは自分で貼り付けていました。</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompt-library.png" width="816" height="832" alt="週次レポートと会議メモの保存済みプロンプト">
      <figcaption><h3>プロンプトライブラリ</h3><p>このデバイスに最大50件のプロンプトを保存できます。名前やプロンプト内のフレーズで検索し、下書きに挿入しましょう。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompts-command.png" width="816" height="488" alt="/prompts を含むコマンド候補" loading="lazy">
      <figcaption><h3>プロンプトを探す</h3><p>/prompts と入力するとライブラリが開きます。/prompts weekly のように検索語を足すと結果を絞り込めます。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/edit-prompt.png" width="816" height="828" alt="週次交通量レポートの指示を編集している様子" loading="lazy">
      <figcaption><h3>指示を編集する</h3><p>プロンプトに名前を付け、再利用する指示を保存します。後から編集や削除もできます。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/insert-prompt.png" width="816" height="436" alt="メッセージボックス内の週次レポートプロンプト" loading="lazy">
      <figcaption><h3>送信前に確認</h3><p>「挿入」を選ぶとテキストがメッセージボックスに入ります。日付を調整したり現在のページへの質問を追加したりしてから、自分で送信します。</p></figcaption>
    </figure>
  </section>
  <section class="card" id="downloads" aria-labelledby="downloads-title">
    <div class="row">
      <h2 id="downloads-title">動画ダウンロード</h2>
      <p class="origin">公開動画ページ · ダウンロードオプション</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/download-before.png" width="816" height="604" alt="メニューのないダウンロード提案" loading="lazy">
      <figcaption>以前のダウンロード提案は、ワンクリックで既定のファイルを提供するだけでした。</figcaption>
    </figure>
    <figure data-options>
      <img src="/assets/blog/53/download-options.png" width="816" height="604" alt="公開動画のダウンロードオプション">
      <figcaption><h3>品質と音声</h3><p>360p または 720p の上限を選ぶか、音声だけをリクエストできます。このプレビューでメニューをお試しください。ダウンロードは始まりません。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/download-button.png" width="816" height="604" alt="通常のダウンロード提案の横の矢印" loading="lazy">
      <figcaption><h3>既定を維持</h3><p>メインボタンは従来どおり既定のファイルをリクエストします。対応する公開投稿では、内蔵ダウンロードサービスが利用可能なときに矢印が表示されます。</p></figcaption>
    </figure>
  </section>
</section>

<section class="notes" aria-labelledby="privacy-title">
  <h2 id="privacy-title">共有に関する変更</h2>
  <p>「WebBrain の改善に協力」は既定でオフです。セットアップ中または「設定 → 詳細設定」でオプトインできます。オプトインすると、対象のスクリーンショットはマスキングなしで保存されます。WebBrain は機微なフィールドやプライベートな会話を検出するとキャプチャをスキップします。 <a href="/privacy">プライバシーポリシーを読む</a>。</p>
  <p class="origin">これらの Chrome スクリーンショットはサンプルデータとモデル回答の例を使用しています。以前の出典とPDFの画面は開発プレビューのものです。動画メニューはここで操作できますが、ファイルはダウンロードされません。</p>
</section>
