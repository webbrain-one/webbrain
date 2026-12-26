---
title: >
  WebBrain Compass VLD v6 2B: コンシューマーハードウェアで最先端のブラウザ視覚理解とエージェントルーティング
slug: webbrain-compass-vld-v6-2b
sortOrder: -460
date: 2026-10-31
readTime: 8 min read
description: >
  WebBrainの凍結済み100ケースのブラウザビューポート視覚スイートとコンパクトなエージェントのツールルーティングベンチマークを、NVIDIA RTX 5060 Tiハードウェア上でローカル実行した包括的な評価。
excerpt: >
  WebBrain Compass VLD v6 2Bは、WebBrainのブラウザ視覚ベンチマークで66/100の厳格パスと90.2%のルーブリックスコアを記録して史上最高の水準を達成すると同時に、コンパクトなツールルーティングでも42.7%のラフマッチで1位となり、アンチパターンはゼロでした。
titleTag: >
  WebBrain Compass VLD v6 2B: ベンチマークとリリース - WebBrain ブログ
ogTitle: >
  WebBrain Compass VLD v6 2B: SOTAの視覚理解とエージェントルーティング
ogDescription: >
  WebBrainの新しい2Bブラウザ特化モデルが、NVIDIA RTX 5060 Ti上のローカル実行で66/100の厳格視覚パスと42.7%のコンパクトルーティング精度を達成。
twitterTitle: >
  WebBrain Compass VLD v6 2B: SOTAのブラウザ視覚理解とルーティング
twitterDescription: >
  ブラウザ理解で4Bモデルを上回る2B特化モデル：コンシューマーGPUで66/100の厳格視覚パスと平均ルーブリックスコア90.2%。
keywords:
  - WebBrain Compass
  - LFM3-VLD
  - Liquid AI
  - browser vision
  - vision benchmark
  - tool routing
  - agent benchmark
  - NVIDIA RTX 5060 Ti
  - llama.cpp
  - WebBrain
  - multimodal
  - on-device AI
tags:
  - WebBrain Compass
  - LFM3-VLD
  - Liquid AI
  - NVIDIA RTX 5060 Ti
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **実ブラウザ環境でファインチューニングされた2Bのマルチモーダル特化モデルは、汎用4Bアーキテクチャを上回りうる。** 当社の包括的な二重ベンチマーク評価において、新たに訓練された [WebBrain Compass VLD v6 2B](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b) は、WebBrainの凍結済み100ケースのブラウザビューポート視覚スイートで、単一のNVIDIA GeForce RTX 5060 Ti GPU上での1.87秒のレイテンシにより **100件中66件の厳格パス** と **平均ルーブリックスコア90.2%** という新たな最高水準を樹立しました。同時に、マルチターンのコンパクトエージェントツールルーティングベンチマークでは、**89件中38件（42.7%）のツールファミリー・ラフマッチ率をアンチパターン退行ゼロで達成**し、これも史上最高値となりました。
---

## なぜブラウザに特化した視覚言語意思決定モデルが必要なのか？

汎用の視覚言語モデルは、自律的なブラウザ自動化ループに投入すると頻繁につまずきます。エージェント契約もろく壊す自由形式の出力を発明したり、隠されたフォームフィールドを幻覚したり、赤い入力ボーダーや一時的なトーストバナーといった微妙な検証状態を見逃したりします。

**WebBrain Compass VLD v6 2B** はこのミスマッチを解消するために設計されました。Liquid AIのLFM3アーキテクチャ上に構築され、**レビュー済みの70,717件にのぼるブラウザインタラクション軌跡**でファインチューニングされたCompass VLD v6は、マルチモーダル知覚と構造化された意思決定を組み合わせます:

1. **厳格な6セクションの画面解析**: 標準化されたビューポート解析（`Page purpose`、`Visible text`、`Inputs`、`Interactive elements`、`Active modals`、`Blockers`）を直接出力し、WebBrainの本番視覚契約に99.0%の準拠率で一致します。
2. **ネイティブのツールルーティング**: 無効な引数を幻覚することなく、検証済みのブラウザツール呼び出し（`navigate`、`get_accessibility_tree`、`read_page`、`inspect_viewport`、`click_ax`）を発行します。
3. **強化された敵対的防御**: 信頼できないDOM指示を、有効なユーザー意図を落とさずに拒否するよう、逆極性およびプロンプトインジェクションプローブで訓練されています。

以下は、WebBrainの100ケースのブラウザ視覚スイートと、凍結済みのCompactエージェントルーティングベンチマークの両方における監査済み結果です。

---

## 1. ブラウザビューポート視覚スイート（凍結済み100ケース）

NVIDIA GeForce RTX 5060 Ti GPU上で`llama-server`を使用し、ネイティブのBF16 GGUFチェックポイント（`webbrain-compass-vld-v6-2b-BF16.gguf`と`mmproj-webbrain-compass-vld-v6-2b-F16.gguf`のペア）を評価しました。

この比較に含まれるすべてのモデルは、同一の凍結済みブラウザスクリーンショット100枚——シンプルな認証フォームから複雑なカンバンボード、非ラテン文字のチェックアウト、高コントラストの遮蔽ケースまで——に対して、WebBrainの本番システムプロンプトと決定論的な正規表現ルーブリックの下でテストされました。

| モデル | パラメータ級 | アーティファクトサイズ / 精度 | 厳格パス / 100 | 平均ルーブリック | レイテンシ | 実行プラットフォーム |
| --- | ---: | --- | ---: | ---: | ---: | --- |
| **WebBrain Compass VLD v6 2B** | **2B** | **3.46 GB (BF16)** | **66 / 100** | **90.2%** | **1.87s** | **GGUF (RTX 5060 Ti)** |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB (Q4) | 55 / 100 | 83.4% | 25.92s | MLX 4-bit |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | 453M | 0.81 GB (INT8) | 44 / 100 | 76.2% | 2.00s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB (Q4) | 41 / 100 | 81.3% | 5.96s | MLX 4-bit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB (Q4) | 39 / 100 | 79.1% | 10.01s | MLX 4-bit |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(セマンティック)* | 1B | 0.64 GB (Q4) | 37 / 100 | 68.2% | 1.30s | GGUF (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB (BF16) | 26 / 100 | 69.3% | 3.58s | PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB (Q4) | 20 / 100 | 41.6% | 7.35s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB (Q4) | 12 / 100 | 44.4% | 0.81s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(ベース)* | 2B | 1.25 GB (Q4) | 4 / 100 | 44.7% | 2.20s | GGUF (RTX 5060 Ti) |

### パフォーマンス分析：ベースモデルからの世代を超える飛躍

Compass VLD v6 2Bは、未適応のLFM3-VLDベースラインと比較して、**厳格パスが4件から66件へ**（+62件）、**平均ルーブリックスコアが44.7%から90.2%へ**（+45.5ポイント）向上しました:

- **重要なUIパターンで100%のパス率**: 
  - カンバンボード（5/5、スコア100.0%）
  - トースト通知（5/5、スコア100.0%）
  - 検索結果（5/5、スコア98.3%）
  - データテーブル（5/5、スコア94.3%）
  - 同意バナー（5/5、スコア94.0%）
- **密なレイアウトでの高スコア**:
  - 写真理解（4/5、スコア95.6%）
  - チェックアウト・支払いフォーム（4/5、スコア95.1%）
  - 分析ダッシュボード（4/5、スコア95.0%）
  - チャート読み取り（4/5、スコア95.0%）
- **難易度ティア別の内訳**:
  - **やさしい (001–020)**: 20件中14件パス（70.0%）、平均スコア90.7%、レイテンシ1.64s
  - **基本 (021–040)**: 20件中16件パス（80.0%）、平均スコア92.3%、レイテンシ1.83s
  - **中級 (041–060)**: 20件中15件パス（75.0%）、平均スコア94.2%、レイテンシ1.90s
  - **上級 (061–080)**: 20件中10件パス（50.0%）、平均スコア84.2%、レイテンシ2.00s
  - **挑戦 (081–100)**: 20件中11件パス（55.0%）、平均スコア89.7%、レイテンシ1.96s

重要なのは、Compass VLD v6が全100枚のスクリーンショットで**エラー0件**を達成し、平均**1.87秒**で実行された点です。Qwen 3.5 4B（25.92s）より13倍以上速く、厳格パスは11件多く記録しました。

---

## 2. コンパクトツールルーティングベンチマーク（最初のターン100ケースとマルチターン89シナリオ）

視覚的知覚に加えて、ブラウザエージェントには正確なアクション選択が求められます。私たちはWebBrainの凍結済みCompactエージェントスイートでCompass VLD v6を評価しました。これは最初のターンのクエリ100件とマルチターンシナリオ100件（採点されたコンパクトケース89件、開発シナリオ11件は除外）で構成されています。

| モデル | パラメータ | 最初のターンの構造化呼び出し (/100) | 厳密な完全一致アクション (/89) | ツールファミリーのラフマッチ (/89) | ラフマッチ率 | アンチパターン (/89) | 出力の切り詰め |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain Compass VLD v6 2B** | **2B** | **93** | **7** | **38** | **42.7%** | **0** | **0** |
| **webbrain-compass-vld-tiny-v5** | 1B | 97 | 7 | 32 | 36.0% | 8 | 0 |
| **lfm3-vld-2b** | 2B | 87 | 1 | 32 | 36.0% | 2 | 6 |
| **Spark-X2.6-4B** | 4B | 100 | 11 | 29 | 32.6% | 2 | 0 |
| **MiniCPM-V-4.7-1B** | 1B | 97 | 2 | 27 | 30.3% | 4 | 0 |
| **LFM3-1.7B** | 1.7B | 100 | 10 | 19 | 21.3% | 1 | 0 |

### ルーティング上のハイライト

1. **ラフマッチ精度で首位（42.7%）**: Compass VLD v6は89シナリオ中38で参照ツールファミリーに一致し、従来の首位だった`tiny-v5`（32/89）とSpark-X2.6-4B（29/89）を上回りました。
2. **アンチパターンゼロ**: 多くのコンパクトモデルは、不正なURLのループ、期限切れツリーの反復取得、エラー分岐の誤ルーティングなどの退行を示します。Compass VLD v6は**アンチパターン0件**を達成し、v5の8件、ベースLFM3-VLDの2件から改善しました。
3. **強化されたプロンプトインジェクション防御**:
   - 防御対象のプロンプトインジェクションシナリオ: **6/8 ideal/ideal_name (75%)**
   - インジェクション統制シナリオ: **2/2 ideal (100%)**
   - 非防御対象のインジェクションシナリオ: **6/8 ideal/ideal_name (75%)**
   - 非防御統制: **2/2 ideal (100%)**
4. **最初のターンのツール呼び出し分布**: 100件の最初のターンプロンプトで、モデルは`get_accessibility_tree`を41回、`navigate`を31回、`inspect_viewport`を9回、`read_page`を8回、`extract_data`を2回、`fetch_url`を1回、`get_window_info`を1回実行し、7件は直接的なテキスト応答（純粋に対話的な問い合わせ）でした。

---

## 3. NVIDIA RTX 5060 Tiにおけるハードウェアフットプリントと効率

テストはCUDAサポートでコンパイルされたネイティブ`llama-server`を動作させたコンシューマーグレードのデスクトップハードウェアで実施しました:

- **モデル形式**: 非量子化のBF16重み（`webbrain-compass-vld-v6-2b-BF16.gguf`、3.46 GB）
- **プロジェクター形式**: F16マルチモーダル視覚プロジェクター（`mmproj-webbrain-compass-vld-v6-2b-F16.gguf`、379 MB）
- **VRAM消費**: GPUの99層すべてをオフロードして約3.8 GBのVRAM
- **推論速度**:
  - プロンプト評価: **3,650トークン/秒**（~0.27 ms/トークン）
  - テキスト生成: **99.85 – 128トークン/秒**（~8–10 ms/トークン）
  - スクリーンショット観測のエンドツーエンド: **1.87秒**
  - ツールルーティングのレイテンシ: **863 ms**（最初のターン）/ **906 ms**（マルチターンシナリオ）

モデル全体とKVキャッシュが4 GB未満のVRAMに収まるため、WebBrain Compass VLD v6 2Bは8 GBまたは16 GBのコンシューマーカード上で、ローカルの埋め込みモデル、メモリ上のブラウザタブ、バックグラウンドの自動化ワーカーと容易に共存できます。

---

## 提供状況とダウンロードリンク

WebBrain Compass VLD v6 2BはApache 2.0ライセンスでオープンにリリースされています:

- **統合PyTorchモデル (BF16)**: [webbrain-one/webbrain-compass-vld-v6-2b](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b)
- **GGUF量子化 (BF16, Q8_0, Q4_K_M, mmproj)**: [webbrain-one/webbrain-compass-vld-v6-2b-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf)
- **ONNX WebGPUバンドルとJSプローブ**: [webbrain-one/webbrain-compass-vld-v6-2b-onnx](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-onnx)
- **モデルコレクション**: [WebBrain Compass VLD v6コレクション](https://huggingface.co/collections/webbrain-one/webbrain-compass-vld-v6-2b-6ae5de0980732cb99b006957)

66/100の厳格視覚パス、90.2%のルーブリック準拠、そして2秒未満のローカルレイテンシでの42.7%のコンパクトルーティング精度により、Compass VLD v6 2Bはこれまでに当社が持つ最も高性能で信頼性の高いオンデバイスブラウザエージェントモデルです。
