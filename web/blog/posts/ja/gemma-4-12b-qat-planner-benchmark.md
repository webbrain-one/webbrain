---
title: >
  Gemma 4 12B QAT は WebBrain に十分速いが、ルーティングでは Qwen 3.5 9B がまだわずかに上
slug: gemma-4-12b-qat-planner-benchmark
sortOrder: -5
date: 2026-06-20
readTime: 6 min read
description: >
  google/gemma-4-12B-it-qat-w4a16-ct を vLLM 経由で、並行度 8 の WebBrain の凍結済み初回ツール呼び出しブラウザエージェントハーネスに対してテストし、過去のローカルモデル記事と同じビジョンプローブを実行した。
excerpt: >
  Gemma 4 12B QAT は非常に高速なローカル WebBrain プランナーとして位置づく: パース済み呼び出し 92/100、完全一致 14%、ツール名一致 33%、1 リクエスト中央値 0.43 秒、動作するが不完全なビジョンプローブ。
titleTag: >
  Gemma 4 12B QAT WebBrain プランナーベンチマーク - WebBrain ブログ
ogTitle: >
  Gemma 4 12B QAT は高速なローカル WebBrain プランナー
ogDescription: >
  12B QAT の Gemma 実行は古い Gemma 4 12B Coder Fable5 Composer 2.5 の結果を上回ったが、ルーティング品質では Qwen 3.5 9B がまだわずかにリードしている。
twitterTitle: >
  Gemma 4 12B QAT WebBrain プランナーベンチマーク
twitterDescription: >
  vLLM 上の Gemma 4 12B QAT で、パース済み呼び出し 92 件、初回アクション完全一致 14 件、中央値 0.43 秒、結果の混在したビジョンプローブ。
keywords:
  - WebBrain
  - Gemma 4
  - Gemma 4 12B
  - QAT
  - vLLM
  - local LLM
  - browser agent
  - tool calling
  - Qwen 3.5 9B
tags:
  - Gemma 4
  - QAT
  - Qwen 3.5 9B
lede: >
  **google/gemma-4-12B-it-qat-w4a16-ct** を、ポート 8000 で稼働中のローカル vLLM サーバー上の WebBrain の凍結済み初回ツール呼び出しプランナーハーネスで実行した。結果は有用な中位クラスだ: 古い Gemma 4 12B Coder Fable5 Composer 2.5 の実行よりずっと速くルーティングも強いが、厳格な初回アクション品質では Qwen 3.5 9B にまだ一歩及ばない。
---

## 実行内容

稼働中の vLLM サーバーは次のとおり報告した:

```text
model id: gemma-4-12b
root: google/gemma-4-12B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

プランナーのコマンドは、最近の Gemma 4 31B QAT 記事で使ったものと同じ凍結済みレガシーハーネスで、重要な運用上の違いが 1 つあった: 今回の実行は並行度 8 を使った。この vLLM インスタンスは現在 8 本の並列リクエストを許可する設定になっているためだ。

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model gemma-4-12b \
  --tag 2026-06-20-vllm-12b-qat \
  --concurrency 8 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating
```

つまり、単一ターンのブラウザエージェントプロンプト 100 件、5 月 23 日時点の Claude Sonnet 4.6 WebBrain システムプロンプトと 41 ツールのスキーマ、レガシーのテキスト呼び出し互換、OpenAI ネイティブの `tools` フィールドなし、同時アクティブリクエストは最大 8 本、ということだ。

クリーンな再実行は、実時間 7.7 秒で 100 件すべてを転送エラーなしで完了した。以下のレイテンシ数値は依然としてケース単位の応答レイテンシであり、実時間を 100 で割った値ではない。

結果ファイル:

```text
test/llm/results/2026-06-20-vllm-12b-qat_chrome_gemma-4-12b_frozen
```

## 結果

| 指標 | Gemma 4 12B QAT w4a16 |
| --- | ---: |
| 完了ケース | 100/100 |
| 転送エラー | 0 |
| パース済み呼び出し | 92/100 |
| 初回呼び出し完全一致 | 14/100 |
| ツール名一致 | 33/100 |
| 平均レイテンシ | 0.52s |
| 中央値レイテンシ | 0.43s |
| p95 レイテンシ | 0.73s |
| 最遅ケース | 2.70s |
| ベンチマーク実時間 | 並行度 8 で 7.7s |

モデルは決断力がある: 最終実行でツールなしの回答は 8 件のみで、リクエスト失敗はゼロ。それでもローカルプランナーおなじみの「行動前にページを読みすぎる」癖は残っている: 43 ケースで最初のツールは `get_accessibility_tree` だった。

## 近隣のローカルモデル比較表

12B QAT の実行にとって最も有用な比較ティアだ。この表は前回の QAT ベンチマークと同じ厳格な `idealFirstToolCall` スコアリングを使い、さらに古いローカルリーダーボードが使っていた Sonnet 参照のツール名整合も併記している。

| モデル | サービング経路 | パース済み呼び出し | 完全一致 | 名前一致 | Sonnet 一致 | Sonnet ツール実行 | 中央値 | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | vLLM QAT | 95/100 | 19% | 37% | 77.0% | 78.3% | 0.55s | 1.07s |
| Qwen 3.5 9B | vLLM int4 AutoRound | 90/100 | 15% | 35% | 70.0% | 69.6% | 0.91s | 1.65s |
| Gemma 4 12B QAT w4a16 | vLLM QAT, c=8 | 92/100 | 14% | 33% | 67.0% | 67.4% | 0.43s | 0.73s |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `llama.cpp Q4_K_M` | 94/100 | 9% | 26% | 61.0% | 62.0% | 1.91s | 2.81s |

読み取りポイントは明確だ:

- **Qwen 3.5 9B** に対して、Gemma 4 12B QAT は速く、パース済み呼び出しは 2 件多い。ただし厳格なアクション品質では Qwen がわずかに勝ったままだ: 完全一致 +1、ツール名一致 +2、Sonnet 参照ポイント +3。
- **Gemma 4 12B Coder Fable5 Composer 2.5** に対して、QAT モデルのほうが優れたブラウザエージェントプランナーだ: 完全一致 +5、ツール名一致 +7、Sonnet 参照ポイント +6、中央値レイテンシは約 4.4 倍低い。
- **Gemma 4 31B QAT** に対して、12B モデルは明らかに下位のティアだ。この並行度 8 の実行では速いが、31B モデルには実質的な品質リードが残っている: 完全一致 +5、ツール名一致 +4、Sonnet 参照ポイント +10。

つまり、12B QAT チェックポイントは新しいローカルルーティング王者ではない。より優れた小型 Gemma プランナーという位置づけだ。

## 並行度 8 が変えるもの

この実行は意図的に飽和させた。`--concurrency 8` では、ハーネスは最大 8 本のチャット補完リクエストを同时在行させる。だから 100 ケースのリプレイ全体が 7.7 秒で終わり、通常の WebBrain ブラウザループより GPU 使用率が高く見える。

これはスループットテストには有用だが、インタラクティブな拡張機能タブ 1 つの通常の振る舞いではない。製品の感触としては、ケース単位の中央値レイテンシのほうが重要で、ここでの 0.43 秒は快適にインタラクティブな水準だ。サーバーサイジングとしては実時間が重要で、vLLM は並列プロンプトをバッチ処理すれば凍結リプレイを非常に速くこなせる。

## ビジョンプローブ

同じ固定の Google パスワード確認スクリーンショットを `test/vision-probe.mjs` 経由で送信した:

```bash
node test/vision-probe.mjs \
  test/fixtures/google-signin-password-error.jpg \
  http://127.0.0.1:8000 \
  gemma-4-12b
```

タイミング:

| ビジョンプローブ指標 | 値 |
| --- | ---: |
| TTFT | 1.90s |
| 総時間 | 3.49s |
| プロンプトトークン | 595 |
| 補完トークン | 176 |

正しかった点:

- Google アカウントのパスワード確認ページ、
- パスワードフィールドとその空の値、
- "Show password" チェックボックス、
- "Try another way" と "Next" の操作、
- 赤いパスワードエラー状態と "Enter a password" テキスト。

取り逃した点:

- `esokullu@gmail.com` を `ewakullu@gmail.com` と誤読した。
- 確認画面でパスワードフィールドが空なのは進行を明らかに妨げているのに、依然 `Blockers: None` と書いた。

このためビジョン結果はページ状態の把握には使えるが、識別子に敏感なルーティングには十分クリーンではない。Qwen 3.5 9B の前回のビジョン実行と比べると、Gemma 12B QAT エンドポイントは画像トークンではるかに安価でエンドツーエンドでも速いが、Qwen の UI OCR とアカウントチップ分類は依然強い。Gemma 4 31B QAT と比べると総時間はほぼ同じだが、12B モデルはアカウント文字列を失う。

## これが変えること

Gemma 4 12B QAT は、31B モデルが大きすぎ、旧来の 12B Coder ビルドが選択肢になる場合に自分が使うローカル Gemma の結果になった。初回アクションルーティングではあの Coder 実行より明確に優れ、ブラウザループが即時に感じられるほど速い。

よりクリーンなルーティングプロファイルを持つ小型ローカルプランナーとして、Qwen 3.5 9B の地位を奪うには至っていない。保存済みのこのリプレイでは、Qwen の初回ツール選択はまだわずかに優れている。Gemma 4 12B QAT を選ぶ理由は速度、Gemma ファミリーの一貫性、そして動作する低トークンのビジョン経路だ。Qwen 3.5 9B を選ぶ理由は、より優れたアフォーダンス/OCR 挙動と、初回アクション品質における小さいが実在するリードだ。
