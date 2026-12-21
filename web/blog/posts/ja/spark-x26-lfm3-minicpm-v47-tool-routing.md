---
title: >
  Spark-X2.6、LFM3、MiniCPM-V 4.7、そして WebBrain VLD モデル:NVIDIA RTX 5060 でのコンパクトエージェントルーティング
slug: spark-x26-lfm3-minicpm-v47-tool-routing
sortOrder: -440
date: 2026-10-29
readTime: 9 min read
description: >
  Spark-X2.6-4B、Liquid AI LFM3-1.7B、MiniCPM-V-4.7-1B、WebBrain-Compass-VLD-Tiny-v5、LFM3-VLD-2B を NVIDIA RTX 5060 Ti GPU 2 枚でローカルに比較した、凍結済みのコンパクトエージェントベンチマーク。
excerpt: >
  Spark-X2.6-4B、LFM3-1.7B、MiniCPM-V 4.7、WebBrain-Compass-VLD-Tiny-v5、LFM3-VLD-2B の公式 Q4 GGUF 実行を WebBrain の凍結済みブラウザベンチマークで実施。RTX 5060 Ti GPU 2 枚での並列実行と、20 モデルに拡充した歴代リーダーボードを収録。
keywords:
  - Spark-X2.6
  - Liquid AI LFM3
  - MiniCPM-V 4.7
  - WebBrain Compass VLD
  - LFM3-VLD
  - lfm3-vld-2b
  - webbrain-compass-vld-tiny-v5
  - browser agent benchmark
  - tool calling
  - NVIDIA RTX 5060 Ti
  - llama.cpp
tags:
  - Spark-X2.6
  - Liquid AI LFM3
  - MiniCPM-V 4.7
  - WebBrain Compass VLD
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Spark-X2.6-4B、Liquid AI LFM3-1.7B、MiniCPM-V-4.7-1B、WebBrain-Compass-VLD-Tiny-v5、LFM3-VLD-2B** を、リビジョン固定の公式 Q4_K_M GGUF チェックポイントを用いて NVIDIA GeForce RTX 5060 Ti GPU 2 枚でローカルに評価しました。ベンチマークは WebBrain の凍結済み 9 月 7 日版 Compact コントラクトに従い、第 1 ターンのルーティングプロンプト 100 件と、シード固定のマルチターンシナリオ 100 件を実行しました。

厳密な完全一致アクションでは **Spark-X2.6-4B** が評価モデル中トップで、**11/89 (12.4%)** です。ツールファミリ一致では webbrain-compass-vld-tiny-v5 と lfm3-vld-2b が **32/89 (36.0%)** で首位です。

## 比較: 新たに評価したモデル

このスイートは第 1 ターンのプロンプト 100 件とシード固定のシナリオ 100 件で構成されています。Dev シナリオのうち 11 件は Compact モードの外にあるため、**採点対象は 89 シナリオ**です。厳密一致とは、モデルの次のツール呼び出しが参照ツールの名前**および引数**と一致することです。寛容な一致では、引数が異なるツール名の一致や、冗長なツールを呼ばずにユーザーの質問に答える最終テキストも加点されます。構造化呼び出しカバレッジは、モデルが有効な JSON ツール呼び出しを出力したかどうかを測ります。

| モデル | パラメータ数 | 第 1 ターンの構造化呼び出し (/100) | 厳密な完全一致アクション (/89) | 寛容なツールファミリ一致 (/89) | 寛容一致率 |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.6-4B (新規 Q4)** | 4B | 100 | 11 | 29 | 32.6% |
| **LFM3-1.7B (新規 Q4)** | 1.7B | 100 | 10 | 19 | 21.3% |
| **MiniCPM-V-4.7-1B (新規 Q4)** | 1B | 97 | 2 | 27 | 30.3% |
| **webbrain-compass-vld-tiny-v5 (新規 Q4)** | 1B | 97 | 7 | 32 | 36.0% |
| **lfm3-vld-2b (新規 Q4)** | 2B | 87 | 1 | 32 | 36.0% |

すべてのモデルで同一の凍結入力、量子化 (Q4_K_M)、決定論的なサンプリングシード (3407)、専用 RTX 5060 Ti ハードウェアでの concurrency=1 を使用しました。MiniCPM-V-4.7-1B と Liquid AI LFM3-1.7B は利用可能な 2 枚の RTX 5060 Ti GPU で並列実行し、続けて Spark-X2.6-4B、WebBrain-Compass-VLD-Tiny-v5、LFM3-VLD-2B を CUDA2 上で実行しました。推論前に SHA-256 ダイジェストを検証しています。

## レスポンスが示すもの

### ツール呼び出しとツリー検査の傾向

**Spark-X2.6-4B** と **LFM3-1.7B** は第 1 ターンのルーティングで **100/100** の構造化ツール呼び出し妥当性を達成し、OpenAI の function calling スキーマへの高い準拠を示しました。**WebBrain-Compass-VLD-Tiny-v5** と **MiniCPM-V-4.7-1B** はいずれも **97/100** を記録し、不要なツールを呼び出さずに会話的なクエリ 3 件に直接回答しました。一方 **LFM3-VLD-2B** は **87/100** で、会話的なクエリ 13 件を最終テキストの直接回答で処理しました。

過去のコンパクトモデルのテストでも見られたように、小型モデルは Web ナビゲーションの課題に直面すると、ツリー検査へ強く偏る傾向を示します:

| モデル | 第 1 ターンの参照完全一致 (/100) | 第 1 ターンのツリー呼び出し (/100) | シナリオ内のアンチパターン (/89) | 転送 / サーバーエラー | 出力長さ制限 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.6-4B | 3 | 75 | 2 | 0 | 0 |
| LFM3-1.7B | 5 | 68 | 1 | 0 | 0 |
| MiniCPM-V-4.7-1B | 1 | 53 | 4 | 1 | 0 |
| webbrain-compass-vld-tiny-v5 | 8 | 50 | 8 | 1 | 0 |
| lfm3-vld-2b | 1 | 66 | 2 | 0 | 6 |

- **Spark-X2.6-4B** は第 1 ターンのプロンプト 100 件中 75 件で `get_accessibility_tree` を呼び出しました(Spark-X2.5-4B の 78/100 から減少)。厳密アクションで 11/89、寛容一致で 29/89 を達成し、先行モデルと同じ厳密スコアを維持しつつ、アンチパターンへの堅実な耐性も示しました(アンチパターン判定はわずか 2 件)。
- **LFM3-1.7B** は LFM 2.5 世代から顕著に改善しました。厳密スコアは **10/89**(LFM2.5-2.6B の 4/89 に対し)に跳ね上がり、第 1 ターンのナビゲーション呼び出しは 27/100 に達して、シナリオスイート全体でのアンチパターンは 1 件だけでした。RTX 5060 Ti での平均ステップ遅延 190ms は、ラインナップ中最速でした。
- **MiniCPM-V-4.7-1B** は最初のツール選択により大きな多様性を見せ(fetch_url、click、read_page、inspect_viewport を呼び出し)、寛容なツールファミリ一致で **27/89 (30.3%)** に達しましたが、引数の差異により厳密一致は 2 件にとどまり、アンチパターン 4 件とコンテキスト長エラー 1 件を併発しました。
- **WebBrain-Compass-VLD-Tiny-v5** は**最高となる寛容一致 32/89 (36.0%)** を達成し、Spark-X2.6-4B (29/89) やベースの MiniCPM-V-4.7-1B (27/89) を上回りました。第 1 ターンの参照完全一致でも **8/100** で全モデル中トップ、同時にツリー参照への依存は最小(50/100)でした。ブラウザ GUI のグラウンディングと意思決定ルーティングに特化してファインチューニングされた同モデルは、厳密なシナリオ一致を 7 件(ベース MiniCPM-V の 2 件の 3 倍超)生み出し、パッシブなツリー参照よりも直接ナビゲーション、フォーム入力 (`type_ax`)、クリックを優先しました。
- **LFM3-VLD-2B** は**寛容一致 32/89 (36.0%) で首位タイ**となり、WebBrain-Compass-VLD-Tiny-v5 と並びました。Liquid AI のハイブリッドな畳み込み/アテンションバックボーンに Pegasus VLD 手法でファインチューニングした同モデルは、ほぼ完璧なアンチパターン回避(シナリオスイート全体で 2/89 のみ)と 0 エラーを示し、タスク特化の意思決定グラウンディングが Liquid AI のコンパクトなルーティング能力を大きく引き上げることを実証しました(19/89 から 32/89 へ)。

## 世代間の進化: Spark、LFM、MiniCPM、そして WebBrain VLD

新リリースを WebBrain の凍結済みベンチマーク上の直接の先行モデルと比較すると、目立ったアーキテクチャ上の改良が明らかになります:

1. **Spark-X2.6 と Spark-X2.5**: Spark-X2.6-4B はトップクラスの厳密実行 (11/89) と 100% の構造化呼び出し忠実度を維持し、ツリー検査への偏りが減少、最新の Ada/Blackwell テンソルコアでのプロンプト評価スループットも向上しました。
2. **Liquid AI LFM3 と LFM2.5**: LFM3-1.7B は LFM2.5-2.6B の厳密スコア (10/89 対 4/89) を 2 倍以上に向上させ、パラメータ数は 35% 少なく、llama.cpp では合計スループットがほぼ 500 tokens/sec で動作します。
3. **WebBrain-Compass-VLD-Tiny-v5 とベースの MiniCPM-V 4.7**: 両者は同じコンパクトな 1B アーキテクチャと 672MB の Q4_K_M 重みを共有しますが、WebBrain のタスク整合 VLD ファインチューニングによりツール精度が劇的に向上し、厳密一致は 2/89 から 7/89 へ、寛容一致は 32/89 まで上昇しました。
4. **LFM3-VLD-2B とベースの LFM3-1.7B**: WebBrain の VLD 意思決定学習を Liquid AI の 2B ハイブリッドアーキテクチャに適用すると、寛容なツール一致が +14.7 パーセントポイント (36.0% 対 21.3%) 向上し、実行プロファイルは例外的にクリーン(アンチパターン 2 件、エラー 0 件)です。2 つの WebBrain VLD ファインチューニングは現在、評価した全コンパクトモデル中、ツールファミリルーティングで首位タイです。

## 歴代のコンパクトモデルを含む完全比較

下表は WebBrain の Compact 凍結コントラクトで評価した全モデルをまとめ、厳密スコア、次に寛容スコアの順に並べています:

| モデル | パラメータ数 | 第 1 ターンの構造化呼び出し (/100) | 厳密な完全一致アクション (/89) | 寛容なツールファミリ一致 (/89) | 寛容一致率 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B と報告 | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| Spark-X2.5-4B | 4B | 96 | 11 | 30 | 33.7% |
| **Spark-X2.6-4B (新規 Q4)** | 4B | 100 | 11 | 29 | 32.6% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **LFM3-1.7B (新規 Q4)** | 1.7B | 100 | 10 | 19 | 21.3% |
| Spark-X2.5-1.7B | 1.7B | 99 | 9 | 37 | 41.6% |
| MiniCPM5-2B | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| **webbrain-compass-vld-tiny-v5 (新規 Q4)** | 1B | 97 | 7 | 32 | 36.0% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B (ベース) | 2.6B | 80 | 4 | 34 | 38.2% |
| **MiniCPM-V-4.7-1B (新規 Q4)** | 1B | 97 | 2 | 27 | 30.3% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |
| **lfm3-vld-2b (新規 Q4)** | 2B | 87 | 1 | 32 | 36.0% |

## ハードウェア構成と手法

実行はローカルで、Ubuntu 24.04 上の **NVIDIA GeForce RTX 5060 Ti** GPU 2 枚(VRAM 各 16GB)で行いました。MiniCPM-V-4.7-1B は CUDA2 (ポート 18080)、LFM3-1.7B は CUDA1 (ポート 18081) で同時に動作させ、続けて Spark-X2.6-4B、WebBrain-Compass-VLD-Tiny-v5、LFM3-VLD-2B を CUDA2 上で実行しました。

サービングバックエンドは CUDA アクセラレーションと Flash Attention を有効にした `llama.cpp` ビルド b11960 で、サンプリングシード 3407、Act 温度 0.15、Ask 温度 0.3、top-p 1、top-k 0、min-p 0、繰り返しペナルティ 1 を使用しました。エージェントルーティングの中核をベンチマークするため、reasoning/thinking を無効にしたネイティブの Jinja チャットテンプレートを用いました。

| モデル | 公式 GGUF リポジトリ | 固定リビジョン | GGUF SHA-256 |
| --- | --- | --- | --- |
| Spark-X2.6-4B | [XHToken/Spark-X2.6-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF) | `0e8aa39a34063946ce07bbaaff392093b11b6829` | `91cb2811aebb47ac916aa619d27d4cdd7f4143106b7917accb8ead4cd7f5cbd9` |
| LFM3-1.7B | [LiquidAI/LFM3-1.7B-GGUF](https://huggingface.co/LiquidAI/LFM3-1.7B-GGUF) | `bad5729bba61d076fff20d2548e62526665af215` | `3793e1e6e2266919d6e015287221b41100175a98eddaba92e111aed3b05c93c4` |
| MiniCPM-V-4.7-1B | [openbmb/MiniCPM-V-4.7-1B-gguf](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) | `345adbfa02c4a4671e61b7c75502dc9bf24fa93d` | `f18f594747e5317ab490cff9c06339c9cfb89acbe2f02ebc48a4e167bc23576d` |
| webbrain-compass-vld-tiny-v5 | [webbrain-one/webbrain-compass-vld-tiny-v5-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-gguf) | `5e51ae116a813baa3b39763864e6a26e0ff36fb5` | `0c86a9d444fd65b241b5daacb2f8e877637d5d8f6f3645ebcb6eba250027a8f6` |
| lfm3-vld-2b | [webbrain-one/lfm3-vld-2b-gguf](https://huggingface.co/webbrain-one/lfm3-vld-2b-gguf) | `5b541a3b2a448a72a9ac9f9aea4b04787a7590c0` | `84e7ba7b57b38523e1f90c675f614dadf7ae87af19323f2e05f6914cf1296ddc` |

完全な[比較データ](/blog/spark-x26-lfm3-minicpm-v47-tool-routing/comparison.json)をダウンロードできます。ケース単位の生トレース、ログ、証拠監査は `test/llm/analysis/2026-10-29-spark-lfm-minicpm-compact/` に保存されています。
