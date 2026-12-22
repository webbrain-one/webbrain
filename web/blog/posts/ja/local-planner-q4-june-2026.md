---
title: >
  DiffusionGemma、WebBrainローカルプラナーベンチで中央値0.35sを記録
slug: local-planner-q4-june-2026
sortOrder: 0
date: 2026-06-19
readTime: 9 min read
description: >
  DiffusionGemma、Gemma 4 12B Coder、Cohere North-Mini-Code、VibeThinker-3Bを、凍結済みのWebBrainファーストツールコール・ブラウザエージェントハーネスで検証した。
excerpt: >
  Gemma 4 12B Coder、North Mini Code、DiffusionGemmaはいずれも、異なるサービング経路で凍結済みのレガシーツールコールベンチを完走した。vLLM上のDiffusionGemmaは速度面でサプライズをもたらし、ビジョンプローブも処理したが、その拡散スタイルの生成にはWebBrain向けの信頼性向上作業がまだ必要だ。VibeThinkerは自身のモデルカードの警告どおりの結果だった：ブラウザエージェントのツールコール用モデルではない。
titleTag: >
  DiffusionGemma、WebBrainローカルプラナーベンチで中央値0.35sを記録 - WebBrain ブログ
ogTitle: >
  DiffusionGemma、WebBrainローカルプラナーベンチで中央値0.35sを記録
ogDescription: >
  Gemma 4 12B Coder、North Mini Code、DiffusionGemmaがWebBrainの凍結済みローカルプラナー実行を完走。DiffusionGemmaは高速だがWebBrainに十分な信頼性には至っておらず、VibeThinkerはツールコール対応のエージェントモデルではない。
twitterTitle: >
  DiffusionGemma、WebBrainローカルプラナーベンチで中央値0.35sを記録
twitterDescription: >
  WebBrain向けの新しいブラウザエージェント・プラナー候補4モデルに対する、実践的なローカルサービング検証。
keywords:
  - WebBrain
  - local LLM
  - browser agent
  - tool calling
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
  - llama.cpp
  - vLLM
tags:
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
html: true
lede: >
  ローカルの新候補4つをWebBrainベンチに引き込んだ：**Gemma 4 12B Coder Fable5 Composer 2.5**、**Cohere North-Mini-Code 1.0**、**DiffusionGemma-26B-A4B-it**、**VibeThinker-3B**。実務的な結果は次のとおり。GemmaとNorthはどちらもQ4で凍結済みのレガシー・ファーストツールコール実行を完走した。DiffusionGemmaは通常のllama.cppサーバー経路は使えなかったものの、vLLM経由でハーネスを非常に高い速度で完走した。VibeThinkerは自身が掲げる注意書きどおりの結果で、ツールコールや自律エージェント向けには訓練されていない。DiffusionGemmaは有望だが、WebBrainのデフォルト経路に投入できる段階ではない。
---

## 実行した内容

これはリーダーボード争いではなかった。ローカルサービングの現実確認だ：これらのモデルを、最初のアクションを決めるブラウザプラナーとしてWebBrainの後段に置くことができるのか？

比較可能な実行では、凍結済みのファーストツールコールハーネスを用いた：

```bash
node test/llm/run-llamacpp.mjs \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating \
  --concurrency 1
```

つまり：

- ブラウザエージェントのシングルターンプロンプト100件。
- 5月23日時点のClaude Sonnet 4.6用WebBrainシステムプロンプトと41ツールスキーマを凍結したまま。
- レガシーのテキストコール互換：ネイティブのOpenAI `tools` フィールドは送信しない。
- 同時にアクティブなリクエストは1つのみ。
- GGUF経路が存在して動作する場合は `Q4_K_M` GGUF。

以下の厳密な数値は、モデルの最初のアクションだけを採点する。**Exact** はツール名と引数の両方が期待される最初のコールと一致すること。**Name** はツール名は一致するが引数が異なること。**Parsed calls** は正しさではなくフォーマットの信頼性を測る指標だ。

## 結果

| モデル | サービング経路 | Parsed calls | Exact | Name | Median | p95 | 実測VRAM | ステータス |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `Q4_K_M` GGUF, llama.cpp, 32k ctx | 94/100 | 9% | 26% | 1.9s | 2.8s | ~8.8-9.0 GB | クリーンなテキスト実行 |
| Cohere North-Mini-Code 1.0 | `Q4_K_M` GGUF, llama.cpp b9714, 32k ctx | 93/100 | 9% | 24% | 3.2s | 4.0s | ~19.5 GB | パーサ回避策付きのクリーン実行 |
| DiffusionGemma-26B-A4B-it | NVFP4, vLLM, 32k ctx | 79/100 | 10% | 26% | 0.35s | 0.65s | ~32.0 GB（vLLMが予約） | 非常に高速、ビジョンプローブ動作 |
| VibeThinker-3B | BF16, vLLM, 64k ctx, 8 server seqs | 84/100 | 2% | 19% | 5.0s | 15.1s | ~26.8 GB（vLLMが予約） | 採点済み、ただし非推奨 |

VRAMには2つの注意点がある：

- llama.cppの数値はRTX 5090上のデスクトップ実測値で、隔離された実験室計測ではない。32kコンテキスト、GPUへのフルオフロード、利用可能な場合のフラッシュアテンション、q4 KV、スロット1つを含む。
- vLLMの数値はモデルの最小メモリ要求ではない。DiffusionGemmaのエンドポイントはRTX 5090のほぼ全体を予約し、VibeThinkerのサーバーは64kコンテキストと同時8シーケンスで設定されていた。

## Gemma 4 12B Coder

モデル: [yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF)

ローカルファイル:

```text
G:\llama\models\gemma4-12b-coder\gemma4-coding-Q4_K_M.gguf
```

Gemmaはこのバッチで最もクリーンなllama.cpp実行だった。

| 指標 | 値 |
| --- | ---: |
| 完走ケース | 100/100 |
| 転送エラー | 0 |
| Parsed calls | 94/100 |
| 最初のコール完全一致 | 9/100 |
| ツール名一致 | 26/100 |
| 平均レイテンシ | 2.34s |
| 中央値レイテンシ | 1.91s |
| p95レイテンシ | 2.81s |
| 最遅ケース | 40.5s |
| 実測VRAM | ~8.8-9.0 GB |

良いのはフォーマットの信頼性だ。凍結済みのレガシー経路で、Gemmaは転送エラーゼロで94ケースで解析可能なコールを出力した。速度も速く、大半のリクエストは2秒前後で完了した。

弱点は最初のアクション選択だ。`get_accessibility_tree` を100回中57回呼んだ。実際のブラウザセッションではしばしば安全な振る舞いだが、このベンチマークが求めるのは期待される最初のアクションだ。ユーザーがどこかへ移動しろ、何かを検索しろ、既知のページを開けと明確に指示しているのに、「現在の空タブを調べる」は大抵の場合保守的すぎる。

同じサーバーに対して `test/vision-probe.mjs` も実行した。プローブは次のエラーで失敗した：

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

つまり、この特定のGGUFは現在のセットアップではテキストプラナーの候補にすぎない。

## North Mini Code

モデル: [CohereLabs/North-Mini-Code-1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0)、Q4 GGUFは [bartowski/North-Mini-Code-1.0-GGUF](https://huggingface.co/bartowski/North-Mini-Code-1.0-GGUF) から

ローカルファイル:

```text
G:\llama\models\north-mini-code-1.0\North-Mini-Code-1.0-Q4_K_M.gguf
```

Northはステージング済みの現行llama.cppビルドで正常にロードされた：

```text
G:\llama\llama-b9714-cuda13\llama-server.exe
```

ただし最初のスモークテストでサービング層の問題にぶつかった。ネイティブテンプレートでは、Northはもっともらしいアクションを生成した：

```json
[
  {
    "tool_call_id": "0",
    "tool_name": "navigate",
    "parameters": {
      "url": "about:addons"
    }
  }
]
```

llama.cppのOpenAIエンドポイントは、正常なレスポンスを返す前にこれを拒否した：

```text
The model produced output that does not match the expected peg-native format
```

比較可能な実行のため、サーバーを `--skip-chat-parsing` で再起動し、ランナー側にNorth/CohereスタイルのJSON向けの狭い生のアクション抽出器を追加した。プロンプトは同じ凍結済みレガシープロンプトのまま、構造化されたOpenAIツールは送信しなかった。

| 指標 | 値 |
| --- | ---: |
| 完走ケース | 100/100 |
| 転送エラー | 0 |
| Parsed calls | 93/100 |
| 最初のコール完全一致 | 9/100 |
| ツール名一致 | 24/100 |
| 平均レイテンシ | 3.30s |
| 中央値レイテンシ | 3.19s |
| p95レイテンシ | 4.02s |
| 最遅ケース | 5.16s |
| 実測VRAM | ~19.5 GB |

NorthはGemmaより遅く、はるかに重かったが、最初のテンプレート失敗が示唆したよりは安定していた。Gemmaと同様、`get_accessibility_tree` を強く好み、解析できた93コール中59がそのツールを使っていた。ツールなしの応答は7件あった。

ビジョンプローブはGemmaと同じ形で失敗した：

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

つまりNorthもこのローカル実行ではテキスト専用だ。

## DiffusionGemma

モデル: [google/diffusiongemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it)、vLLMエンドポイントは `nvidia/diffusiongemma-26B-A4B-it-NVFP4` をルートに構成した。ローカルllama.cpp互換性のため、[unsloth/diffusiongemma-26B-A4B-it-GGUF](https://huggingface.co/unsloth/diffusiongemma-26B-A4B-it-GGUF) のQ4 GGUFもテストした。

ローカルファイル:

```text
G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf
```

DiffusionGemmaが今回の最大のサプライズだった。

開始時点の期待は単純だった：Gemma 4 26B-A4Bとほぼ同じアクション品質を保ったまま、はるかに速く走るなら、ローカルエージェントのトレードオフが変わる。ほぼそのとおりの結果になった。厳密なアクション品質で古いGemma 26Bの実行には勝てなかったが、興味深いと言える程度には接近し、vLLMサーバーがウォームアップしてからは劇的に速かった。

| 指標 | 値 |
| --- | ---: |
| 完走ケース | 100/100 |
| 転送エラー | 0 |
| Parsed calls | 79/100 |
| 最初のコール完全一致 | 10/100 |
| ツール名一致 | 26/100 |
| 平均レイテンシ | 0.38s |
| 中央値レイテンシ | 0.35s |
| p95レイテンシ | 0.65s |
| 最遅ケース | 0.88s |
| 実測VRAM | ~32.0 GB（vLLMが予約） |

最初の1ケーススモークは8.8秒かかり、Firefoxの期待値 `about:addons` ではなく `about:extensions` を選んだ。そのウォームアップ後、100ケースのフル実行はウォールタイム37.8秒で終わり、大半のケースは200ms〜650msの間に収まった。ここが見栄えする部分だ：大規模なローカルモデルのように振る舞うが、ウォーム済みのvLLM経路は軽量ルーターに近い体感だった。

品質はもう少し入り混じっていた。先に保存しておいたGemma 4 26B-A4Bの実行と比べると、DiffusionGemmaは：

- Gemma 4 12B CoderとNorth Mini Codeよりわずかにexactスコアが高く、
- Gemma 4 12B Coderと同じ26%のツール名スコアで、
- Gemma 26Bよりの解析率は低く、ツールなし応答が21件、
- この表中の他のすべての大規模クラスのローカル実行より、はるかに優れたレイテンシ。

注意点は重要だ：DiffusionGemmaは、WebBrainのデフォルトプラナーに置くにはまだ信頼性が足りない。インタラクティブに使うと、実際にはまだ実行されていないアクションがすでに起きたかのように振る舞ることがある。私たちの作業仮説は、拡散生成経路がその失敗モードの一部だというものだ：通常の自己回帰型プラナーより段階的な決定論性が弱く、ブラウザ自動化はその種の状態ドリフトを厳しく罰する。速度は本物だ。アクション状態の校正には、まだ作業が必要だ。

もう一つの驚きはビジョンだ。Gemma 4 12B CoderとNorthのQ4 GGUFと違い、vLLMのDiffusionGemmaエンドポイントは `vision-probe.mjs` のスクリーンショットを受け付け、Googleのパスワードエラーページに関する有用な構造化キャプションを生成した。ページの目的、表示テキスト、フォーカスされたパスワード入力、"Enter a password" エラー状態を正しく識別した。これでそれはテキストプラナーの珍しさ以上に価値がある。

注意すべきサービングの分断はまだある。標準の `llama-server` と `llama-cli` は、確認した3つのビルドすべてでQ4 GGUFをロードしなかった：

- 既存の4月頃の `G:\llama` ビルド、
- `G:\llama-b9286`、
- ステージング済みの公式Windows CUDA `b9714` ビルド。

すべて同じアーキテクチャエラーで失敗した：

```text
unknown model architecture: 'diffusion-gemma'
```

それは今のところ想定どおりだ。DiffusionGemmaは通常の自己回帰モデルではなく、GGUFのノートはDiffusionGemmaのllama.cpp PRと専用の `llama-diffusion-cli` ランナーを指している。UnslothのGGUFに関するHugging Faceのディスカッションでも、この経路は現時点ではCLI専用で、`llama-server` 対応はまだないと記されている。

そこでPRブランチをローカルでビルドした：

```text
G:\llama-diffusiongemma\build\bin\llama-diffusion-cli.exe
```

スモークコマンド：

```bash
llama-diffusion-cli.exe \
  -m G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf \
  -p "Explain promises in JavaScript in one sentence." \
  -n 64 \
  -ngl 99 \
  --diffusion-steps 24
```

これは動いた。首尾一貫した一文の回答を生成し、スモーク実行では5090の合計メモリが約21.3 GBでピークを迎えた。CLIは256トークンのキャンバスに対する総生成時間を約1.3秒と報告し、エントロピー境界の早期停止を使っていた。

ただし上記のWebBrainスコアはvLLM由来で、GGUFのCLI経路ではない。ローカルのllama.cppユーザーにとって、これはまだドロップインではない。十分なVRAMを持つvLLMユーザーにとって、これは突然、このバッチで最も興味深い候補の1つになる。

## VibeThinker

モデル: [WeiboAI/VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B)

VibeThinkerは2通りの方法を試した。

まず `Q4_K_M` GGUFを取得してllama.cppで走らせた。その数値は破棄した。Q4実行では反復的な応答、終わらないレスポンス、高いレイテンシ、弱いツールコール挙動が出た。3Bモデルでは、この量子化はこの用途には単に損失が大きすぎるのかもしれない。

次にBF16モデルをvLLMでポート8000で再実行した。そちらはよりクリーンなデータポイントを与えた：

| 指標 | 値 |
| --- | ---: |
| 完走ケース | 100/100 |
| 転送エラー | 0 |
| Parsed calls | 84/100 |
| 最初のコール完全一致 | 2/100 |
| ツール名一致 | 19/100 |
| 平均レイテンシ | 6.20s |
| 中央値レイテンシ | 4.97s |
| p95レイテンシ | 15.13s |
| 最遅ケース | 24.4s |
| 実測VRAM | ~26.8 GB（vLLMが予約） |

このよりクリーンな実行でも、上流の警告は支持される。VibeThinkerのモデルカードは、ツールコールやエージェント型のプログラミングデータで訓練されておらず、関数呼び出し、APIオーケストレーション、自律コーディングエージェントには推奨しないと書いている。代わりに競技プログラミング風のタスクを推奨している。

それはここでも表れた。VibeThinkerは多くの場合コールを出力したが、最初のアクションのルーティングは弱く、ツールなしの応答が多く、ハーネスが具体的なブラウザアクションを期待する場面で、汎用的な読み取り・検査の挙動を選ぶことが多かった。

つまり公平な解釈は狭い：VibeThinkerは推論や競技プログラミング風のプロンプトでは依然興味深いかもしれないが、これらのWebBrainプラナー結果を、本来の用途に対する支持・反証の根拠として使うべきではない。

## 今後も検証を続けたいこと

このバッチで実用的なローカル候補は、vLLM上のDiffusionGemma、Gemma 4 12B Coder、North Mini Codeだ。

Gemmaはllama.cppレーンで軽く速い。Northは重く、わずかに遅く、パーサの回避策が必要だったが、生のアクションを通したあとはフル実行をクリーンに完走した。両者は同じexact一致スコアで、両者とも `get_accessibility_tree` を使いすぎている。

それは次の有用な実験がモデル側ではなくプロンプト側であることを示唆する：

- 直接ナビゲーションの指示をより強くする、
- 現在のタブが明らかに無関係なときの検査を思いとどまらせる、
- りんご同比較のために凍結済みレガシーパーサ経路を保つ、
- プロンプト変更後にGemmaとNorthを再実行する。

DiffusionGemmaは速度のトラックだ。このバッチで最も型破りなモデルで、vLLM実行は人々がそれに興奮する理由を示した：大規模モデルの挙動を、サブ秒のウォーム済みルーティングレイテンシで実現する。残る問いは、プロンプト変更がその速度を失わずにツールなし率を減らせるかどうかだ。

VibeThinkerは、ツールコール向けに訓練されたバリアントが現れるまでは、ブラウザエージェントのプラナー表に入れておくべきではない。

## 過去のプラナー実行との比較

文脈として、以前テストした保存済み実行全体にわたる同じ厳密なファーストツール比較をここに示す。これは5月のベンチマーク投稿と同じ採点の視点ではない — あの記事はモデルをコンセンサスとSonnetに対して比較した。この表は、各保存済み結果を現在の `expected/NNN.json` の理想的な最初のコールに対して再生する：exactは名前と引数の両方、nameはツール名のみ。

| モデル | Parsed calls | Exact | Name | 中央値レイテンシ |
| --- | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 3.0s |
| Claude Sonnet 4.6 | 92/100 | 19% | 41% | 2.8s |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Qwen 3.6 27B | 92/100 | 18% | 37% | 10.2s |
| Nemotron Omni 30B | 93/100 | 16% | 36% | 2.5s |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Intel Gemma 4 31B int4 | 88/100 | 14% | 34% | 0.63s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| Browser-Use Qwen 30B-A3B Q4 | 93/100 | 12% | 35% | 0.47s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| Gemma 4 E2B | 76/100 | 12% | 31% | 3.8s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |
| Qwen 3.5 0.8B | 90/100 | 7% | 15% | 0.44s |
| LFM 2.5 | 83/100 | 4% | 23% | 5.9s |
| Qwen 3.5 2B | 89/100 | 4% | 7% | 0.78s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

より有用な比較はクラス別だ。

### ミッドdense：Gemma 4 12B Coder vs Qwen 3.5 9B

Gemma 4 12B Coderは精神的にQwen 3.5 9Bに最も近い：巨大モデル層の下に余裕を置いて収まるべき、中規模のdense寄りローカルプラナーだ。

| モデル | Parsed calls | Exact | Name | 中央値レイテンシ |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |

Gemmaは解析率で勝つが、この保存済み厳密再生ではQwen 3.5 9Bの方が依然として優れた最初のアクションルーターだ。Gemmaの弱点はフォーマットではない。アクション選択だ：Qwenなら期待されるツールを直接選ぶ場面で、安全だが汎用的な `get_accessibility_tree` コールが多すぎる。

### ミニクラス：VibeThinker 3B vs Gemma 4 E4B vs Qwen 3.5 4B

小規模モデルの比較は、VibeThinkerが推論をブラウザエージェントのツール利用へ移せることを証明すべき場所だ。以前のミニクラス実行と比べると、それはできない。

| モデル | Parsed calls | Exact | Name | 中央値レイテンシ |
| --- | ---: | ---: | ---: | ---: |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

これでVibeThinkerの結論はより明確になる。まずいQ4 GGUF実行ではなくBF16/vLLMを使った場合でも、exactとname一致の両方でGemma 4 E4BとQwen 3.5 4Bに大差で及ばない。それはモデルカードの警告と整合する：VibeThinkerは競技プログラミング・推論モデルかもしれないが、ブラウザエージェントのプラナーモデルではない。

### 大規模MoEクラス：North vs Qwen 3.6 35B-A3B vs Gemma 4 26B

Northは大規模ローカル層に属する。そこでの問いは、より重いモデルが古い大規模MoE候補より優れたルーティングを与えるかどうかだ。

| モデル | Parsed calls | Exact | Name | 中央値レイテンシ |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |

Northは運用面で有望だ。ロードでき、メモリに収まり、`--skip-chat-parsing` の回避策のあとは解析可能なアクションを生成した。ただし最初のアクション品質で、古い大規模ローカルモデルには勝てない。Qwen 3.6 35B-A3Bは大規模層のアクション選択の基準のままだ。Gemma 4 26B-A4Bはこの保存済み再生ではDiffusionGemmaより厳密なルーティング品質で上回るが、DiffusionGemmaは速度の外れ値だ：中央値0.35秒に対し、Gemma 26Bは1.4秒、Qwen 35Bは10.3秒。

あのQwenのレイテンシを、そのモデルに関する最終判断と読むべきではない。約10秒はGemma 4 26Bの1秒台の実行やDiffusionGemmaのサブ秒のウォーム済みvLLM経路よりずっと遅いが、より良いvLLM設定でQwen 3.6 35B-A3Bを改善する余地はまだあると私は考えている。品質のシグナルは十分強く、レイテンシ差を固定的なものとして扱う前に、サービングスタックはさらなるチューニングに値する。

新モデルたちは、厳密な最初のアクション精度で従来のリーダーに勝てなかった。彼らのより強いシグナルは運用面にある：DiffusionGemmaはvLLM経由で本当に速くビジョンにも対応し、Gemma 4 12B Coderは軽量で解析可能、North Mini Codeは重いが、ネイティブのアクションフォーマットを通せば解析可能だ。3つとも、アクション選択で古いQwen、MiniMax、Sonnet、Nemotronの実行に挑む前にプロンプト作業が必要だ。
