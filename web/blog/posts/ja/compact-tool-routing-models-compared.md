---
title: >
  Compact のツールルーティング比較：2B から 35B までの 10 モデル
slug: compact-tool-routing-models-compared
sortOrder: -282
date: 2026-09-07
readTime: 3 min read
description: >
  Compass Tiny を Gemma 4、Qwen 3.5、Qwen 3.6、Qwen 3.8、Nanbeige、LFM2.5 ベースモデルと比較する、更新済みの WebBrain Compact ベンチマーク表。
excerpt: >
  6 つの新しいローカル実行により Compact の比較が拡充されました。厳密な完全一致アクション精度では Qwen3.8-27B が首位ですが、より緩い名前のみ包含の指標では異なる順位になります。
titleTag: >
  Compact のツールルーティング比較：2B から 35B までの 10 モデル - WebBrain ブログ
ogTitle: >
  Compact のツールルーティング：10 モデルを比較
ogDescription: >
  Compass Tiny、Gemma 4、Qwen、Nanbeige、LFM2.5 の最新 WebBrain Compact ルーティング結果。
twitterTitle: >
  Compact のツールルーティング：更新済みの WebBrain 表
twitterDescription: >
  2B から 35B までの 10 モデルを、同じ Compact ブラウザツールスイートで測定しました。
keywords:
  - browser agent benchmark
  - tool calling
  - WebBrain Compact
  - Gemma 4
  - Qwen 3.5
  - WebBrain Compass Tiny
tags:
  - WebBrain Compact
  - Gemma 4
  - Qwen 3.5
  - WebBrain Compass Tiny
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain Compact のルーティングベンチマークに 6 つのローカルモデルを追加しました。** 更新済みの表は現在、2B から 35B までの 10 モデルをカバーしています。厳密な完全一致アクション精度と初ターンの構造化呼び出しカバレッジでは Qwen3.8-27B が首位です。これとは別に、より緩いツールファミリー基準の測定では異なる順位になりますが、エンドツーエンドのシナリオ成功として読むべきではありません。
------

## 更新後の結果

このスイートには初ターンのプロンプト 100 件と、状態を持つシナリオ 100 件が含まれます。11 のシナリオは意図的に Compact モードの外に置いてあり、採点対象のシナリオは 89 件です。**厳密な完全一致アクション**は、参照ツールの名前とその引数の両方の一致を要求します。**緩いツールファミリー一致**は、名前のみの一致や、期待されるツールファミリーに対応付けられたターミナルの文章にも得点を与えます。これは診断的な指標であり、タスク成功のスコアではありません。

| モデル | パラメータ | 初ターンの構造化呼び出し | **厳密な完全一致アクション (/89)** | 緩いツールファミリー一致 (/89) | 緩い一致率 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 | 43.8% |
| Qwen3.5-4B | 4B | 89 / 100 | 16 | 36 | 40.4% |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | 42 | 47.2% |
| Gemma 4 E4B | 7.5B | 90 / 100 | 15 | 43 | 48.3% |
| Nanbeige4.2-3B | 4.2B 申告値 | 89 / 100 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 / 100 | 12 | 34 | 38.2% |
| Qwen3.5-2B | 2B | 92 / 100 | 11 | 28 | 31.5% |
| Gemma 4 E2B | 4.6B | 74 / 100 | 8 | **45** | **50.6%** |
| **WebBrain Compass Tiny v1** | **2.6B** | 81 / 100 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 / 100 | 4 | 34 | 38.2% |

## 目立つ点

- Qwen3.8-27B は厳密な完全一致アクションで最も強い結果を持ち、初ターンの構造化呼び出し率も最高です。
- Gemma 4 E2B は緩い指標でのみ首位です。得点を与えられた 45 の結果のうち完全一致は 8 で、37 は名前のみまたは同等の文章による得点です。Qwen3.8 は完全一致 17 に加え、緩い一致が 22 件あります。
- モデルサイズ自体が物語を決めるわけではなく、緩い順位も同様です。厳密列と緩い列は異なる挙動を測定しており、併せて読むべきです。

## 注記

新しい 6 行——Gemma 4 E2B、Gemma 4 E4B、Gemma 4 12B QAT、Nanbeige4.2-3B、Qwen3.5-4B、Qwen3.5-2B——は LM Studio 経由で 4-bit モデルとしてローカル実行しました。並列数は 1 から 4 まで変動したため、これは品質の表であり速度比較ではありません。表示されている E4B の行は 2 回目の concurrency-2 実行の結果で、1 回目は完全一致 13 件と緩い一致 42 件となり、実行間の変動が小さいことを示しています。

ランナーはブラウザアクションを実行せずに、モデルの次の応答を記録します。これらはルーティングの結果であり、エンドツーエンドのタスク完了率ではありません。Sonnet が書いた参照アクションはオラクルではなく回帰テストの目標です。慎重なモデルが行動の前に検査するのは妥当です。ペアにした E2B/Qwen3.8 の比較では、E2B のみに得点された 19 のシナリオはすべて緩い `ideal_name` の結果で、アクションと引数の完全一致ではありませんでした。

タグ：#WebBrain #BrowserAgent #ToolCalling #CompactMode #Gemma4 #Qwen #CompassTiny
