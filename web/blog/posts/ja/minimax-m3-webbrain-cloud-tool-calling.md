---
title: >
  MiniMax M3 と WebBrain Compass 1.0 が凍結済み WebBrain プランナーベンチマークに参入
slug: minimax-m3-webbrain-cloud-tool-calling
sortOrder: -10
date: 2026-06-21
readTime: 6 min read
description: >
  MiniMax M3 を OpenRouter 経由で、WebBrain Compass 1.0 を api.webbrain.one 経由で実行し、WebBrain の凍結済み 100 ケースのブラウザエージェント初手ツールベンチマークに挑み、Sonnet 4.6 の比較表を更新しました。
excerpt: >
  MiniMax M3 は Sonnet の初手ツールとの一致率 75% で、旧 MiniMax M2.7 の実行結果を下回りました。WebBrain Compass 1.0 は一致率 73% に達し、実行コストははるかに低いものの、このテスト経路ではレイテンシが高くなりました。
titleTag: >
  MiniMax M3 と WebBrain Compass 1.0 が凍結済み WebBrain プランナーベンチマークに参入 - WebBrain ブログ
ogTitle: >
  WebBrain の凍結済みプランナーベンチにおける MiniMax M3 と WebBrain Compass 1.0
ogDescription: >
  OpenAI 互換のホスト型実行が 2 つ、WebBrain の初手ツールベンチマークに合流しました：OpenRouter 経由の MiniMax M3 と api.webbrain.one 経由の WebBrain Compass 1.0。
twitterTitle: >
  MiniMax M3 と WebBrain Compass 1.0 のプランナーベンチマーク
twitterDescription: >
  MiniMax M3：Sonnet 一致率 75%。WebBrain Compass 1.0：73%。同じ凍結済み 41 ツールの WebBrain ハーネス。
keywords:
  - WebBrain
  - MiniMax M3
  - WebBrain Compass
  - OpenRouter
  - browser agent
  - tool calling
  - Claude Sonnet
  - LLM benchmark
tags:
  - MiniMax M3
  - WebBrain Compass
  - Claude Sonnet
lede: >
  WebBrain の凍結済み初手ツールベンチマークに、OpenAI 互換のホスト型プランナー実行を 2 つ追加しました：OpenRouter 経由の **minimax/minimax-m3** と、`https://api.webbrain.one/v1` 経由の **webbrain-cloud 1.0** です。意外なことに、MiniMax M3 はこのハーネスでは旧 MiniMax M2.7 の結果を上回りませんでした。WebBrain Compass は Sonnet 一致率で M3 に僅差で続き、リプレイのコストはずっと安いものの、このエンドポイント経路でははるかに遅くなりました。
---

## 実行したもの

両方の実行は、同じ 100 件の単一ターン ブラウザエージェントプロンプトと、比較可能なプランナー結果に使う同じ凍結済みベースラインを使用しました：

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model minimax/minimax-m3 \
  --tag 2026-06-21-openrouter-minimax-m3 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json

node test/llm/run-llamacpp.mjs \
  --base https://api.webbrain.one/v1 \
  --model "webbrain-cloud 1.0" \
  --tag 2026-06-21-webbrain-cloud-final \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

互換性の錨は、2026 年 5 月 23 日時点に凍結された Sonnet 4.6 用 WebBrain プロンプトと 41 ツールスキーマ、システムハッシュ `5c4fac1387025050` です。これらのホスト型エンドポイントはいずれも OpenAI 構造化ツールをネイティブでサポートしているため、公開された実行では、ローカルのチャットテンプレート互換実験で使われたテキスト呼び出しフォールバックではなく、古い凍結済みツールセットをネイティブの `tools` として使用しました。

結果ファイル：

```text
test/llm/results/2026-06-21-openrouter-minimax-m3_chrome_minimax_minimax-m3_frozen
test/llm/results/2026-06-21-webbrain-cloud-final_chrome_webbrain-cloud_1.0_frozen
```

## 主要な結果

| 指標 | MiniMax M3（OpenRouter 経由） | WebBrain Compass 1.0 |
| --- | ---: | ---: |
| 完了ケース数 | 100/100 | 100/100 |
| 転送エラー | 0 | 0 |
| 解析できたツール呼び出し | 85/100 | 90/100 |
| 厳密な完全一致（初手呼び出し） | 17/100 | 16/100 |
| 理想とのツール名一致 | 32/100 | 35/100 |
| Sonnet 一致率（全ケース） | 75.0% | 73.0% |
| Sonnet 一致率（Sonnet がツールを使用したケース） | 73.9% | 72.8% |
| レイテンシ中央値 | 3.1s | 8.8s |
| p95 レイテンシ | 8.2s | 47.1s |
| 総実時間 | 214s（並列度 2） | 1,388s（並列度 1） |
| 報告された実行コスト | $1.06 | $0.12 |

素直な読み取り：MiniMax M3 は堅実なホスト型プランナーですが、この初手ツールベンチマークにおいて保存済みの MiniMax M2.7 結果に対するアップグレードではありません。WebBrain Compass 1.0 は Sonnet 一致率でわずかに劣りますが、報告された使用量フィールドでは安く、解析できたツール呼び出しも更多く生成しました。

レイテンシには一つ注意が必要です。MiniMax M3 は古い OpenRouter 型の実行に合わせて並列度 2 で実行しました。WebBrain Compass は並列度 1 で実行する必要があり、並列度 2 の試行ではこの環境から転送障害が発生しました。ケースごとの中央値レイテンシは直接比較してください。ただし実時間はエンドポイント経路固有のものとして扱ってください。

## MiniMax M3 対 MiniMax M2.7

これが私が最も気にしていた比較です。

| モデル | 解析呼び出し | 完全一致 | ツール名 | Sonnet 全ケース | Sonnet ツール使用時 | 中央値 | コスト |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 77.0% | 76.1% | 3.1s | $0.16 |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |

M3 は壊滅的な後退をしていません。ほとんどのローカル実行より今も Sonnet をよく追跡しています。しかし古い M2.7 の結果は、ここで公開している品質指標のすべてで依然強力です：より多くの解析済みツール呼び出し、より多くの正確な初手アクション、より高いツール名一致率、より良い Sonnet 一致率。M3 はこのリプレイでずっと高いコストも報告しました。

それは M3 が一般的に弱いモデルという意味ではありません。これは古い WebBrain スキーマに凍結された、狭い初手ツールブラウザエージェントのルーティングハーネスです。意味するのは、モデル名が新しいというだけで、プランナー表の M2.7 を M3 に黙って置き換えるべきではないということです。

## WebBrain Compass 1.0

WebBrain Compass 1.0 は Sonnet 一致率で MiniMax M3 のすぐ下に位置しました：

| モデル | 解析呼び出し | 完全一致 | ツール名 | Sonnet 全ケース | Sonnet ツール使用時 | 中央値 | コスト |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |
| WebBrain Compass 1.0 | 90/100 | 16% | 35% | 73.0% | 72.8% | 8.8s | $0.12 |

プロファイルは異なります。WebBrain Compass は M3 より多くのツール呼び出しとわずかに良い理想ツール名スコアを生成しましたが、Sonnet の初手ツール選択との一致は少なく、この実行ではレイテンシがはるかに高くなりました。100 ケースのリプレイのコストもずっと低く報告されました。

製品利用としては、これは妥当なデフォルトクラウドプロファイルです：安い、OpenAI 互換、ネイティブツール対応、そして有用といえるほど上位ホスト型プランナー階層に近い。ベンチマークのリーダーボードでは、全ケースの Sonnet スコアで MiniMax M3 の下、Qwen 3.5 4B の行の上にあります。

## 更新された Sonnet 4.6 との比較

この表は、保存済みの Claude Sonnet 4.6 実行を初手ツールの参照として使用しています。「全一致」は 100 件すべてのプロンプトを数えます。「Sonnet ツール使用時の一致」は Sonnet がツール呼び出しを出力した 92 件のプロンプトのみを数えます。「完全一致」と「ツール名」は Sonnet 参照ではなく、`expected/NNN.json` に対するより厳しいリプレイです。

| # | モデル | 全一致 | Sonnet ツール使用時の一致 | ツール呼び出し率 | 有効名率 | 完全一致 | ツール名 | 中央値 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ref | Claude Sonnet 4.6 | 100.0% | 100.0% | 92% | 92% | 19% | 41% | 2.8s |
| 1 | Gemma 4 31B QAT w4a16 | 77.0% | 78.3% | 95% | 95% | 19% | 37% | 0.55s |
| 2 | Qwen 3.6 27B | 77.0% | 77.2% | 92% | 92% | 18% | 37% | 10.2s |
| 3 | MiniMax M2.7 | 77.0% | 76.1% | 88% | 88% | 23% | 36% | 3.1s |
| 4 | MiniMax M3 | 75.0% | 73.9% | 85% | 85% | 17% | 32% | 3.1s |
| 5 | Intel Gemma 4 31B int4 AutoRound | 74.0% | 72.8% | 88% | 88% | 14% | 34% | 0.63s |
| 6 | WebBrain Compass 1.0 | 73.0% | 72.8% | 90% | 90% | 16% | 35% | 8.8s |
| 7 | Qwen 3.5 4B | 73.0% | 71.7% | 82% | 82% | 12% | 33% | 5.5s |
| 8 | Gemma 4 26B-A4B | 71.0% | 70.7% | 87% | 87% | 13% | 30% | 1.4s |
| 9 | Qwen 3.6 35B-A3B | 70.0% | 70.7% | 90% | 90% | 18% | 38% | 10.3s |
| 10 | Qwen 3.5 9B | 70.0% | 69.6% | 90% | 90% | 15% | 35% | 0.91s |
| 11 | Gemma 4 E4B | 68.0% | 68.5% | 87% | 87% | 14% | 35% | 4.5s |
| 12 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 93% | 16% | 36% | 2.6s |
| 13 | Gemma 4 12B QAT w4a16 | 67.0% | 67.4% | 92% | 92% | 14% | 33% | 0.43s |
| 14 | DiffusionGemma 26B-A4B | 67.0% | 64.1% | 79% | 79% | 10% | 26% | 0.35s |
| 15 | Gemma 4 E2B | 63.0% | 60.9% | 76% | 76% | 12% | 31% | 4s |
| 16 | Gemma 4 12B Coder Fable5 Composer 2.5 | 61.0% | 62.0% | 94% | 94% | 9% | 26% | 1.9s |
| 17 | Cohere North-Mini-Code 1.0 | 59.0% | 58.7% | 93% | 93% | 9% | 24% | 3.2s |
| 18 | Browser-Use Qwen 30B-A3B Q4 | 43.0% | 45.7% | 93% | 88% | 12% | 35% | 0.48s |
| 19 | LFM 2.5 | 40.0% | 38.0% | 83% | 83% | 4% | 23% | 6s |
| 20 | Qwen 3.5 0.8B | 37.0% | 34.8% | 90% | 90% | 7% | 15% | 0.45s |
| 21 | Qwen 3.5 2B | 36.0% | 34.8% | 89% | 89% | 4% | 7% | 0.78s |
| 22 | VibeThinker 3B BF16 | 33.0% | 32.6% | 84% | 83% | 2% | 19% | 5s |
| 23 | Molmo2 8B | 8.0% | 0.0% | 2% | 1% | 0% | 0% | 1.7s |

表の上位は混雑してきていますが、結論は変わっていません。最高の保存済み Sonnet 一致結果は、今も Gemma 4 31B QAT / Qwen 3.6 27B / MiniMax M2.7 のクラスタです。MiniMax M3 はそのクラスタのすぐ下に合流します。M3 は M2.7 のほぼ倍のサイズであるため、この用途でその結果は正当化しにくい：大きく、高く、凍結済みプランナー実行で弱いのは、割に合う取引ではありません。

WebBrain Compass 1.0 はもう一段下に位置しますが、こちらの方が製品としては有益な話です。無料ティアを備えた良い参加者であり、ローカル LLM が用意できていない人に動く WebBrain の経路を提供します。ホスト型ルートの周りのブラウザ側最適化を調整するにつれ、今後も改善が続くはずです。

## 何が変わるか

ホスト型プランナーのルーティングとしては、M3 がより新しいプロンプトや別のツール形式での再実行に勝つまで、表では MiniMax M2.7 を MiniMax M3 より上に維持します。M3 は良いのですが、凍結済み WebBrain の結果はデフォルトモデルの変更を正当化しません。特に新しいモデルが約倍のサイズではなおさらです。

WebBrain Compass については、結果はリーダーボード向けより製品向けです。古い構造化ツールインターフェースを問題なく通過し、最終実行では転送エラーなしに 100 ケースすべてを完了し、Sonnet 一致率ではホスト型 MiniMax 階層に近い位置を保ちました。レイテンシにはエンドポイントの改善が必要ですが、品質/コストの形状は実用的で、無料ティアは、ローカルモデルをセットアップする前に WebBrain を試したい人にとって現実的なデフォルトにします。

次の公正なテストは、5 月 23 日の凍結版ではなく、現在のプロダクションプロンプトとツールスキーマです。凍結実行は「私たちの歴史的な行と比べてどうか」に答えます。ライブスキーマの実行は「今日 WebBrain はどこにルーティングすべきか」に答えます。

タグ：#MiniMaxM3 #WebBrainCloud #OpenRouter #ToolCalling #BrowserAgent #LLMBenchmark
