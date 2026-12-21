---
title: >
  WebBrain に Ollama 起動ハンドオフが加わりました
slug: ollama-launch-handoff
sortOrder: -10
date: 2026-07-02
readTime: 4 min read
description: >
  新しい Ollama 起動ハンドオフなら、ターミナルのコマンド 1 つで WebBrain をローカルの Ollama モデルに設定できます。この統合はまだ Ollama のアップストリームにはありませんが、公式統合に向けた作業を進めている現在、esokullu/ollama のブランチから利用できます。
excerpt: >
  WebBrain は Ollama の起動コマンドから設定できるようになりました。ローカルモデルを選び、WebBrain のハンドオフページを開き、ブラウザのプロンプトを確認すると、拡張機能が自動的に Ollama に切り替わります。まだアップストリームの Ollama には含まれていませんが、今日はブランチから試すことができます。
titleTag: >
  WebBrain に Ollama 起動ハンドオフが加わりました - WebBrain ブログ
ogTitle: >
  WebBrain に Ollama 起動ハンドオフが加わりました
ogDescription: >
  アップストリームの Ollama 統合に向けて作業している間は、Ollama のフォークブランチから新しい WebBrain ハンドオフをお試しください。
twitterTitle: >
  WebBrain に Ollama 起動ハンドオフが加わりました
twitterDescription: >
  コマンド 1 つでローカルの Ollama モデルを WebBrain に引き渡し、ブラウザ拡張機能で有効化できます。
keywords:
  - WebBrain
  - Ollama
  - local LLM
  - browser agent
  - open source
  - Chrome extension
  - Firefox extension
  - Ollama launch
tags:
  - Ollama
  - Firefox extension
html: true
lede: >
  **Ollama 起動**向けの WebBrain ハンドオフが初めて動作する形になりました。ローカルでビルドした Ollama から、コマンドを 1 つ実行し、モデルを選び、WebBrain のブラウザプロンプトを承認すると、WebBrain はローカルのプロバイダーをその Ollama モデルに切り替えます。まだアップストリームの Ollama に統合されていません。現時点では [esokullu/ollama の codex/ollama-webbrain-launch-handoff ブランチ](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff) からインストールできます。Ollama がアップストリームに統合してくれることを期待しています。
---

<figure>
  <img src="/assets/webbrain-ollama-heart.png" alt="起動ハンドオフの発表を示す WebBrain のロゴ、ハート、Ollama のロゴ">
  <figcaption>WebBrain は Ollama の起動コマンドからローカルの Ollama 設定情報を受け取れるようになりました。</figcaption>
</figure>

## ハンドオフがやること

WebBrain はすでに OpenAI 互換のローカルプロバイダーとして Ollama をサポートしています。新しいハンドオフは、その設定まわりの設定ページのひと手間をなくします。

WebBrain の設定を開き、ローカルのベース URL を入力し、モデルを選び、コンテキストウィンドウを手で確認する代わりに、Ollama は正しい値をあらかじめ添えた WebBrain の起動 URL を開けます:

- 選択した Ollama モデル
- `http://127.0.0.1:11434/v1` のような OpenAI 互換のローカルベース URL
- 検出されたコンテキストウィンドウ
- Ollama 由来であることを WebBrain が知るためのソースマーカー

その後 WebBrain は、ローカルの Ollama プロバイダーを更新して有効化する前に、ブラウザで 1 回の確認を求めます。

## ブランチから試す

この記事の時点で、この統合は公式のアップストリーム Ollama ビルドには含まれていません。今すぐ試すにはブランチからビルドしてください:

```bash
git clone https://github.com/esokullu/ollama.git
cd ollama
git switch codex/ollama-webbrain-launch-handoff
cmake -S . -B build -G Ninja -DOLLAMA_MLX_BACKENDS=
cmake --build build --parallel 8
```

ブラウザ拡張機能のオリジンを許可した状態で Ollama を起動します。WebBrain は `chrome-extension://` または `moz-extension://` というオリジンから動作し、Ollama はローカルの HTTP API をオリジンの許可リストで保護しているため、これが必要です:

```bash
OLLAMA_ORIGINS="chrome-extension://*,moz-extension://*" ./ollama serve
```

続いて、別のターミナルで:

```bash
./ollama launch webbrain --model qwen3.5:9b
```

次のような出力が表示されるはずです:

```text
Opening WebBrain Ollama setup:
  https://webbrain.one/launch/ollama?baseUrl=http%3A%2F%2F127.0.0.1%3A11434%2Fv1&contextWindow=262144&model=qwen3.5%3A9b&source=ollama

Confirm the WebBrain prompt in your browser to use qwen3.5:9b via Ollama.
```

## 実際の表示

起動 URL は WebBrain を開き、選択した Ollama モデルのために拡張機能を設定するかを尋ねます。

<figure>
  <img src="/assets/ollama-webbrain-confirm.png" alt="qwen3.5:9b の Ollama モデルを設定するための WebBrain の確認ダイアログ">
  <figcaption>WebBrain は Ollama 起動ハンドオフからモデル、プロバイダー URL、コンテキストウィンドウを受け取ります。</figcaption>
</figure>

確認後、WebBrain はページ上に成功メッセージを表示します。

<figure>
  <img src="/assets/ollama-webbrain-configured.png" alt="Ollama ハンドオフを承認した後の WebBrain の設定成功メッセージ">
  <figcaption>拡張機能は Ollama モデルが設定済みで準備完了であることを確認します。</figcaption>
</figure>

WebBrain のパネルを開くと、アクティブなプロバイダーは現在 `Ollama (Local)` になっています。

<figure>
  <img src="/assets/ollama-webbrain-panel-thinking.png" alt="応答中に Ollama のローカルプロバイダーを使用している WebBrain のサイドパネル">
  <figcaption>WebBrain はサイドパネルからローカルの Ollama プロバイダーを使用します。</figcaption>
</figure>

そしてモデルはあなたのローカル Ollama サーバーから応答します。

<figure>
  <img src="/assets/ollama-webbrain-response.png" alt="ローカルの qwen3.5:9b Ollama モデルからの応答を表示している WebBrain のサイドパネル">
  <figcaption>ハンドオフの後、ローカルの Ollama モデルが WebBrain 内で応答します。</figcaption>
</figure>

## なぜこれが重要なのか

ローカルのブラウザエージェントは、隅々までローカルであるべきです。すでに Ollama モデルをインストールしているなら、WebBrain がプロバイダーの URL をコピーさせたり、モデル名を手で一致させたりすべきではありません。ハンドオフは、モデルを選ぶ場所を Ollama に、それをブラウザで使う場所を WebBrain にします。

これはより良いオープンソースのループでもあります: Ollama がモデルを提供し、WebBrain がブラウザを制御し、ユーザーは両方の部分を検証可能でセルフホスト可能なまま保ちます。

現在の実装は [codex/ollama-webbrain-launch-handoff ブランチ](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff) にあります。Ollama 本体に受け入れられ、WebBrain の設定が誰にとっても普通の `ollama launch webbrain --model ...` の道筋になることを期待しています。
