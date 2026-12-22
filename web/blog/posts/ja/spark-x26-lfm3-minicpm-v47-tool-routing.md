---
title: >
  Spark-X2.6、LFM3、MiniCPM-V 4.7、そしてWebBrain VLDモデル：NVIDIA RTX 5060でのコンパクトエージェントルーティング
slug: spark-x26-lfm3-minicpm-v47-tool-routing
sortOrder: -440
date: 2026-10-29
readTime: 9 min read
description: >
  Spark-X2.6-4B、Liquid AI LFM3-1.7B、MiniCPM-V-4.7-1B、WebBrain-Compass-VLD-Tiny-v5、LFM3-VLD-2BをNVIDIA RTX 5060 Ti GPU2枚でローカルに比較する、凍結済みコンパクトエージェントベンチマーク。
excerpt: >
  Spark-X2.6-4B、LFM3-1.7B、MiniCPM-V 4.7、WebBrain-Compass-VLD-Tiny-v5、LFM3-VLD-2Bの公式Q4 GGUF実行結果。WebBrainの凍結済みブラウザベンチマーク上でRTX 5060 Ti GPU2枚による並列実行と、20モデルに拡張した過去リーダーボードを掲載。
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

**Spark-X2.6-4B、Liquid AI LFM3-1.7B、MiniCPM-V-4.7-1B、WebBrain-Compass-VLD-Tiny-v5、LFM3-VLD-2B**を、リビジョン固定の公式Q4_K_M GGUFチェックポイントを用いてNVIDIA GeForce RTX 5060 Ti GPU2枚でローカルに評価しました。ベンチマークは、最初のターンのルーティングプロンプト100件とシード付きマルチターンシナリオ100件に対し、WebBrainの凍結済み9月7日版Compact契約を実行しました。

Spark-X2.6-4Bは、厳密な完全一致アクションで**11/89 (12.4%)**を記録し、評価したモデルの中でトップです。webbrain-compass-vld-tiny-v5とlfm3-vld-2bは、より緩いツールファミリー一致で**32/89 (36.0%)**を記録しトップです。

## 比較：新たに評価したモデル

本スイートは最初のターンのプロンプト100件とシード付きシナリオ100件で構成されています。11件のDevシナリオはCompactモードの対象外のため、**採点対象は89シナリオ**です。厳密一致（Strict）は、モデルの次のツール呼び出しが参照ツールの名前**および引数**と一致することを意味します。緩い一致（Loose）では、引数が異なるツール名一致や、冗長なツールを呼び出さずにユーザーの質問に答える最終テキストも加点対象になります。構造化呼び出しカバレッジは、モデルが有効なJSONツール呼び出しを出力したかどうかを測定します。

| モデル | パラメータ | 最初のターンの構造化呼び出し (/100) | 厳密な完全一致アクション (/89) | 緩いツールファミリー一致 (/89) | 緩い一致率 |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.6-4B (新規Q4)** | 4B | 100 | 11 | 29 | 32.6% |
| **LFM3-1.7B (新規Q4)** | 1.7B | 100 | 10 | 19 | 21.3% |
| **MiniCPM-V-4.7-1B (新規Q4)** | 1B | 97 | 2 | 27 | 30.3% |
| **webbrain-compass-vld-tiny-v5 (新規Q4)** | 1B | 97 | 7 | 32 | 36.0% |
| **lfm3-vld-2b (新規Q4)** | 2B | 87 | 1 | 32 | 36.0% |

すべてのモデルで同一の凍結済み入力、量子化（Q4_K_M）、決定論的サンプリングシード（3407）、concurrency=1を使用し、専用RTX 5060 Tiハードウェア上で実行しました。MiniCPM-V-4.7-1BとLiquid AI LFM3-1.7Bは利用可能な2枚のRTX 5060 Ti GPUで並列実行し、続いてSpark-X2.6-4B、WebBrain-Compass-VLD-Tiny-v5、LFM3-VLD-2BをCUDA2で実行しました。推論の前にSHA-256ダイジェストを検証しています。

## 応答が示すもの

### ツール呼び出しと検査の傾向

**Spark-X2.6-4B**と**LFM3-1.7B**は最初のターンのルーティングで構造化ツール呼び出しの有効性**100/100**を達成し、OpenAIのfunction callingスキーマへの高い準拠を示しました。**WebBrain-Compass-VLD-Tiny-v5**と**MiniCPM-V-4.7-1B**はいずれも**97/100**を達成し、不要なツールを呼び出さずに3件の会話的クエリに直接回答しました。一方**LFM3-VLD-2B**は**87/100**で、13件の会話的クエリを最終テキストの直接出力で処理しました。

過去のコンパクトモデルテストでも観察されたように、小型モデルはWebナビゲーション課題に直面するとツリー検査へ強く偏ります：

| モデル | 最初のターンの完全一致 (/100) | 最初のターンのツリー呼び出し (/100) | シナリオのアンチパターン (/89) | 転送 / サーバーエラー | 出力長さ上限 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.6-4B | 3 | 75 | 2 | 0 | 0 |
| LFM3-1.7B | 5 | 68 | 1 | 0 | 0 |
| MiniCPM-V-4.7-1B | 1 | 53 | 4 | 1 | 0 |
| webbrain-compass-vld-tiny-v5 | 8 | 50 | 8 | 1 | 0 |
| lfm3-vld-2b | 1 | 66 | 2 | 0 | 6 |

- **Spark-X2.6-4B**は最初のターンのプロンプト100件中75件で`get_accessibility_tree`を呼び出しました（Spark-X2.5-4Bの78/100から低下）。厳密一致は11/89、緩い一致は29/89で、先行モデルの厳密スコアを維持しつつ、確かなアンチパターン耐性（アンチパターン判定は2件のみ）を示しました。
- **LFM3-1.7B**はLFM 2.5世代から顕著に改善しました。厳密スコアは**10/89**（LFM2.5-2.6Bの4/89に対し）に上昇し、最初のターンのナビゲーション呼び出しは27/100で、全シナリオスイートを通じてアンチパターンはわずか1件でした。RTX 5060 Tiでの平均ステップ遅延190msで、ラインナップ中最速のモデルでした。
- **MiniCPM-V-4.7-1B**は初期ツール選択の多様性が高く（fetch_url、click、read_page、inspect_viewportを呼び出し）、緩いツールファミリー一致で**27/89 (30.3%)**に達しましたが、引数の差異により厳密一致は2件のみにとどまり、4件のアンチパターンと1件のコンテキスト長さエラーを伴いました。
- **WebBrain-Compass-VLD-Tiny-v5**は**最高となる緩い一致スコア32/89 (36.0%)**を達成し、Spark-X2.6-4B（29/89）やベースのMiniCPM-V-4.7-1B（27/89）を上回りました。最初のターンの完全一致でも**8/100**で全モデル中トップとなり、ツリー参照への依存は最も低く（50/100）なりました。ブラウザGUIのグラウンディングと意思決定ルーティングに特化してファインチューニングされた同モデルは、シナリオで7件の厳密一致（ベースMiniCPM-Vの2件の3倍超）を生成し、パッシブなツリー参照よりも直接ナビゲーション、フォーム入力（`type_ax`）、クリックを優先しました。
- **LFM3-VLD-2B**は**WebBrain-Compass-VLD-Tiny-v5と並ぶ最高タイの緩い一致スコア32/89 (36.0%)**を達成しました。Liquid AIのハイブリッド畳み込み/attentionバックボーンにPegasus VLD手法でファインチューニングした同モデルは、ほぼ完全なアンチパターン回避（全シナリオスイートで2/89のみ）と0エラーを示し、課題特化の意思決定グラウンディングがLiquid AIのコンパクトなルーティング能力を大幅に高めることを実証しました（19/89から32/89へ）。

## 世代間の進化：Spark、LFM、MiniCPM、そしてWebBrain VLD

新しいリリースをWebBrainの凍結済みベンチマーク上の直接の先行モデルと比較すると、注目すべきアーキテクチャ上の改良が明らかになります：

1. **Spark-X2.6対Spark-X2.5**：Spark-X2.6-4Bは最高水準の厳密実行（11/89）と100%のクリーンな構造化呼び出し忠実性を維持し、ツリー検査への偏りが低下し、最新のAda/Blackwellテンソルコアでのプロンプト評価スループットも向上しました。
2. **Liquid AI LFM3対LFM2.5**：LFM3-1.7BはLFM2.5-2.6Bの厳密スコアを2倍超に向上させ（10/89対4/89）、パラメータは35%少なく、llama.cppで合計スループット約500トークン/秒で動作します。
3. **WebBrain-Compass-VLD-Tiny-v5対ベースのMiniCPM-V 4.7**：両モデルは同一のコンパクトな1Bアーキテクチャと672MBのQ4_K_M重みを共有しますが、WebBrainの課題整合型VLDファインチューンによりツール精度が劇的に向上し、厳密一致は2/89から7/89へ、緩い一致は32/89に達しました。
4. **LFM3-VLD-2B対ベースのLFM3-1.7B**：WebBrainのVLD意思決定学習をLiquid AIの2Bハイブリッドアーキテクチャに適用すると、緩いツール一致が+14.7ポイント（36.0%対21.3%）向上し、卓越してクリーンな実行プロファイル（アンチパターン2件、エラー0件）を維持します。両WebBrain VLDファインチューンは、評価した全コンパクトモデル中、ツールファミリールーティングで首位に並びました。

## 過去のコンパクトモデルを含む完全比較

下表はWebBrainのCompact凍結契約で評価した全モデルを、厳密スコア、次に緩いスコアの順に並べて集計したものです：

| モデル | パラメータ | 最初のターンの構造化呼び出し (/100) | 厳密な完全一致アクション (/89) | 緩いツールファミリー一致 (/89) | 緩い一致率 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B（公称） | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| Spark-X2.5-4B | 4B | 96 | 11 | 30 | 33.7% |
| **Spark-X2.6-4B (新規Q4)** | 4B | 100 | 11 | 29 | 32.6% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **LFM3-1.7B (新規Q4)** | 1.7B | 100 | 10 | 19 | 21.3% |
| Spark-X2.5-1.7B | 1.7B | 99 | 9 | 37 | 41.6% |
| MiniCPM5-2B | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| **webbrain-compass-vld-tiny-v5 (新規Q4)** | 1B | 97 | 7 | 32 | 36.0% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 | 4 | 34 | 38.2% |
| **MiniCPM-V-4.7-1B (新規Q4)** | 1B | 97 | 2 | 27 | 30.3% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |
| **lfm3-vld-2b (新規Q4)** | 2B | 87 | 1 | 32 | 36.0% |

## ハードウェア構成と手法

実行はローカルでUbuntu 24.04上、**NVIDIA GeForce RTX 5060 Ti** GPU2枚（各16GB VRAM）で行いました。MiniCPM-V-4.7-1BはCUDA2（ポート18080）、LFM3-1.7BはCUDA1（ポート18081）で同時に動作させ、続いてSpark-X2.6-4B、WebBrain-Compass-VLD-Tiny-v5、LFM3-VLD-2BをCUDA2で実行しました。

サービングバックエンドはCUDAアクセラレーションとFlash Attentionを有効化した`llama.cpp`ビルドb11960で、サンプリングシード3407、Act温度0.15、Ask温度0.3、top-p 1、top-k 0、min-p 0、繰り返しペナルティ1を設定しました。エージェントの中核ルーティングをベンチマークするため、ネイティブのJinjaチャットテンプレートを用い、reasoning/thinkingは無効化しました。

| モデル | 公式GGUFリポジトリ | 固定リビジョン | GGUF SHA-256 |
| --- | --- | --- | --- |
| Spark-X2.6-4B | [XHToken/Spark-X2.6-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF) | `0e8aa39a34063946ce07bbaaff392093b11b6829` | `91cb2811aebb47ac916aa619d27d4cdd7f4143106b7917accb8ead4cd7f5cbd9` |
| LFM3-1.7B | [LiquidAI/LFM3-1.7B-GGUF](https://huggingface.co/LiquidAI/LFM3-1.7B-GGUF) | `bad5729bba61d076fff20d2548e62526665af215` | `3793e1e6e2266919d6e015287221b41100175a98eddaba92e111aed3b05c93c4` |
| MiniCPM-V-4.7-1B | [openbmb/MiniCPM-V-4.7-1B-gguf](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) | `345adbfa02c4a4671e61b7c75502dc9bf24fa93d` | `f18f594747e5317ab490cff9c06339c9cfb89acbe2f02ebc48a4e167bc23576d` |
| webbrain-compass-vld-tiny-v5 | [webbrain-one/webbrain-compass-vld-tiny-v5-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-gguf) | `5e51ae116a813baa3b39763864e6a26e0ff36fb5` | `0c86a9d444fd65b241b5daacb2f8e877637d5d8f6f3645ebcb6eba250027a8f6` |
| lfm3-vld-2b | [webbrain-one/lfm3-vld-2b-gguf](https://huggingface.co/webbrain-one/lfm3-vld-2b-gguf) | `5b541a3b2a448a72a9ac9f9aea4b04787a7590c0` | `84e7ba7b57b38523e1f90c675f614dadf7ae87af19323f2e05f6914cf1296ddc` |

[比較データ一式](/blog/spark-x26-lfm3-minicpm-v47-tool-routing/comparison.json)をダウンロードできます。ケースごとの生トレース、ログ、証跡監査は`test/llm/analysis/2026-10-29-spark-lfm-minicpm-compact/`に保存されています。
