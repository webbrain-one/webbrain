---
title: >
  GLM-5.2 はまだ WebBrain の新しいプランナー基準ではない
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  NVIDIA 上で z-ai/glm-5.2 を WebBrain の凍結・フル・ミッド・コンパクトのブラウザエージェント最初ツールプランナースイートに通しました。古い Sonnet 基準より強いフロンティアのオープンモデル候補であるはずですが、この狭いプランナー結果はより慎重です。
excerpt: >
  GLM-5.2 は再開実行の後に転送エラーゼロで 100 ケースの WebBrain プランナースイート 4 本を完了しました。凍結行は Sonnet 整合 69%、完全一致の最初呼び出し 21 件、理想的ツール名一致 36 件です。
titleTag: >
  GLM-5.2 はまだ WebBrain の新しいプランナー基準ではない - WebBrain ブログ
ogTitle: >
  GLM-5.2 はまだ WebBrain の新しいプランナー基準ではない
ogDescription: >
  z-ai/glm-5.2 は NVIDIA 上で WebBrain の凍結・フル・ミッド・コンパクトのプランナースイートを完了しましたが、最初ツールの結果はそれをまだ新しい WebBrain 基準点にはしていません。
twitterTitle: >
  GLM-5.2 WebBrain プランナーベンチマーク
twitterDescription: >
  NVIDIA 経由の GLM-5.2：凍結/フル/ミッド/コンパクトの WebBrain 最初ツールプランナー結果。凍結での Sonnet 整合は 69%、サービング速度の主張はありません。
keywords:
  - WebBrain
  - GLM-5.2
  - z-ai
  - NVIDIA
  - browser agent
  - planner benchmark
  - tool calling
  - frontier model
tags:
  - GLM-5.2
  - NVIDIA
  - z-ai
lede: >
  `z-ai/glm-5.2` は WebBrain が注目すべき種類のオープンフロンティアモデル候補です。私たちはこれを、NVIDIA の OpenAI 互換 chat-completions エンドポイントを使い、凍結された WebBrain プランナーセットと現在の Full、Mid、Compact プロンプトティアに通しました。事前の期待は高かったです。このクラスのモデルは多くの一般的な設定で古い Sonnet 基準より優れているはずだからです。しかし WebBrain の最初ツールブラウザプランナーハーネスでは、結果は有用ですが基準を打ち立てるものではありません。
---

## この実行が重要な理由

[NVIDIA の API リファレンスは `z-ai/glm-5.2`](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) を、chat-completions API 経由で利用可能な Large Language Model として掲載しています。これにより、WebBrain のプランナー検証の容易な対象となりました。同じランナー、同じ最初ツール採点の視点で、安定した基準線として使ってしてきた古い Sonnet のスナップショットよりもフロンティアに近いはずのモデルです。

最後のこの一文が重要です。私たちは「Sonnet 一致」を汎用の知能スコアとしては **読みません**。これらの投稿では、より狭い意味を持ちます：2026 年 5 月 23 日の保存済み Claude Sonnet 4.6 の行が選んだのと同じ最初ツールの名前を、このモデルが選んだかどうか。あの Sonnet の行は、固定された実在のブラウザエージェントの行動トレースを与えるので有用です。神聖なものではありません。

ここの質問は単純でした：GLM-5.2 はより良い WebBrain プランナーの基準点になれるのか、あるいは少なくとも古い Sonnet 型のベースラインを明確に置き換えられるのか。

この実行からは、なれません。

## 実行した内容

凍結実行は、最近のプランナー投稿が使ったのと同じ 2026 年 5 月 23 日の WebBrain ベースラインを使用しました：Claude Sonnet 4.6 のシステムプロンプトと 41 ツールのスキーマ、システムハッシュ `5c4fac1387025050`。

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52 \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

続いて、現在のツールスキーマで現在の WebBrain Act プロンプトティアを実行しました：

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-full \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-mid \
  --tier mid \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-compact \
  --tier compact \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request
```

これは OpenAI structured-tools のネイティブ実行でした。chat-template のフォールバックは使わず、リクエストペイロードも保存しませんでした。

運用上の注記が一つ：NVIDIA の無料ティアを使ったため、完全なセットは長時間かかり、再開した実行が必要でした。この実行をサービング性能の主張に使うべきではありません。

リポジトリ内の結果ファイル：

| Suite | Result directory |
| --- | --- |
| 凍結 | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| フル | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| ミッド | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| コンパクト | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## 結果

| スイート | ケース | 解析 / 有効 | 完全一致の最初呼び出し | 理想的ツール名 | Sonnet 一致 | Sonnet がツールを使った場合の Sonnet 一致 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 凍結 | 100/100 | 89/89 | 21/100 | 36/100 | 69/100 | 64/92 |
| フル | 100/100 | 87/87 | 20/100 | 35/100 | 66/100 | 61/92 |
| ミッド | 100/100 | 83/83 | 23/100 | 36/100 | 68/100 | 61/92 |
| コンパクト | 100/100 | 85/85 | 20/100 | 33/100 | 64/100 | 59/92 |

結果で最も健全な部分は信頼性です：含まれた 4 つのスイートすべてが 100/100 ケースで完了し、解析されたすべての最初ツール呼び出しが、そのスイートのスキーマに対して有効なツール名を使用しました。

プランナー品質の評価はもう少し入り組んでいます。凍結行は古い Sonnet トレースに対する最もクリーンな同一条件比較で、Sonnet 名前の整合は 69/100 です。これは立派ですが、GLM-5.2 をこのベンチマークの新しい基準にするには十分ではありません。現在のフル、ミッド、コンパクトティアはいずれもほぼ同じ帯に留まっており、これは有用です。結果が単なる凍結プロンプトのアーティファクトではないことを示唆するからです。

完全一致と理想名スコアも慎重さを示します。GLM-5.2 は妥当なブラウザツールを選べますが、これらの凍結ケースでは WebBrain の正典的な最初のアクションに一貫して到達しません。

## 所見

私の読みはこうです：GLM-5.2 は WebBrain のマトリクスに保持し続けるべき重要なモデルですが、この結果は古い Sonnet 基準を置き換えるものではありません。モデルのより広範な能力という点では、あの古い Sonnet スナップショットより強いはずで、このハーネスは単に別の、より狭い問いを問うているだけです。

次に比較すべき対象はおそらく別の古い Sonnet 行ではなく、次のフロンティアの組です：ChatGPT 5.6 Sol、Claude Fable 5、そして同じスイートを通すことが実用的になるにつれて登場する他の新しい最上位システム。また、運用上の制約がよりクリーンな無料ティアの外で GLM-5.2 を再実行することも考えられます。

当面の保守的な結論は次のとおりです：

> GLM-5.2 は真面目な WebBrain プランナー候補ですが、まだ WebBrain の新しいプランナー基準点ではありません。
