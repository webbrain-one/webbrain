---
title: >
  Nemotron 3.5 Decision 8B：エージェントゲーティングのためのNVIDIAのオープン決定モデル
slug: nemotron-3-5-decision-8b-architecture
sortOrder: -530
date: 2026-12-20
readTime: 8 min read
description: >
  NVIDIAは2026年12月15日にNemotron 3.5 Decision 8Bをリリースしました。双方向アテンションを備え、テキストではなくJSONの選択・確率・スコアを返す8.49Bの密な決定モデルです。公式ggml-org版GGUFは5.77 GBから用意されており、独立したDecision Indexスコアでもローカルエージェントルーティングの有力候補となっています。
excerpt: >
  Nemotron 3.5 Decision 8Bはチャットモデルではありません。状態と質問を読み取り、1回のフォワードパスで選択・真偽値・スコアと確率ベクトルを含む構造化JSONの決定を返します。双方向アテンションを備えたMinistral 3ベースで構築され、OpenMDW-1.1ライセンスと5.77 GBからの公式GGUF量子化モデルが提供されており、WebBrain型のツールルーティングやアクション審査向けのローカルゲート候補となります。
titleTag: >
  Nemotron 3.5 Decision 8B アーキテクチャ解説 - WebBrain ブログ
ogTitle: >
  Nemotron 3.5 Decision 8B：エージェントゲーティング向けのオープン決定モデル
ogDescription: >
  NVIDIAの8.49Bオープンウェイト決定モデルに関するアーキテクチャ、アテンションレイアウト、量子化サイズ、独立Decision Indexスコアの解説。
twitterTitle: >
  Nemotron 3.5 Decision 8B：オープン決定モデル、5.77 GB GGUF
twitterDescription: >
  8.49Bの密なMinistral 3ベース、双方向アテンション、テキストではなくJSON決定を出力。公式GGUF提供、AA Decision Index 66。
keywords:
  - Nemotron 3.5 Decision
  - NVIDIA
  - decision model
  - agent gating
  - model routing
  - tool selection
  - bidirectional attention
  - Ministral 3
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

NVIDIAは2026年12月15日にHugging Faceで[Nemotron 3.5 Decision 8B](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16)をリリースし、それ以来トレンドチャートを上昇し続けています。要点を一言で言うと、これはチャットモデルではありません。オープンウェイトの**決定モデル（decision model）**であり、`state`と名前付きの質問セットを渡すと、テキスト生成やストリーミングなしに1回のフォワードパスで構造化JSON（選択、確率、スコア）を返します。そのため、私たちが普段ベンチマークしているプランナーLLMとは異なる種類のツールであり、WebBrainのようなシステムにおけるエージェントゲーティング、モデルルーティング、ツール選択の相棒として有望です。

## 決定モデルが実際に行うこと

[モデルカード](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16)では、リクエスト形式が明確に定義されています。根拠となる`state`と1つ以上の名前付き`questions`を含むJSONペイロードであり、3種類の質問タイプをサポートします。

- **`choice`** — 最大256個の候補から1つを選択し、選ばれた選択肢、1次元の選択肢確率ベクトル、信頼度（confidence）を返します。
- **`noul`**（真偽値） — trueであるスカラー確率を返します。
- **`score`** — 順序付き尺度で、期待レベルインデックス、各レベルの確率、凡例を返します。

NVIDIAが想定する運用形態は「モデルのシステム（system of models）」です。決定モデルがエージェントワークフロー内の頻繁で境界が明確な判断（トリアージ、ルーティング、承認）を処理し、複雑なケースをより大きなモデルや人間に引き継ぎます。カードには3つの具体的な用途が挙げられています。**モデルルーティング**（リクエストを分類し、与えられたモデル群から選択する用途。[NVIDIA NeMo Switchyard](https://nvidia-nemo.github.io/Switchyard/routing_algorithms/composite_routing/#decision-model-classifier)とルーティング分類器として組み合わせ可能）、**ツールおよびスキルの選択**（アプリ側で定義された選択肢からツールや次のアクションを選ぶ）、**セキュリティ／ポリシーチェック**（入力プロンプトのインジェクション試行をスキャンし、提案されたツール呼び出しを実行前に審査する）です。

モデルカードが明言している注意点が1つあります。返される信頼度（confidence）の値は**正しさに関する較正済み確率（calibrated probabilities）ではありません**。保証値ではなく、ルーティング用のシグナルとして扱ってください。

## アーキテクチャ：Ministral 3ベース、密構造、双方向

[config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json)とモデルカードの記載内容は以下のとおりです。

| プロパティ | 値 |
| --- | --- |
| 総パラメータ数 | 8.49B（密モデル、MoEではない） |
| アーキテクチャ | `NemotronForDecision`、`model_type: ministral3` — Ministral 3 密Transformer |
| 層数 / 隠れ次元 | 34層、4096 hidden、14336 intermediate（SwiGLU） |
| アテンション | 32クエリヘッド、8 KVヘッド（GQA）、head_dim 128 |
| 因果性 | `is_causal: false` — 各リード内でアテンションは**完全双方向** |
| KVキャッシュ | `use_cache: false` — 1リードにつき1回のフォワードパス、自己回帰デコードなし |
| 位置エンコーディング | YaRN RoPE（`rope_theta` 5,000,000、factor 16、元の上限16Kからスケーリング） |
| 最大リード長 | 1モデルリードあたり131,072トークン（128K） — 状態、指示、選択肢、テンプレートトークンすべてを含む |
| 語彙数 | 131,072トークン |
| ベースチェックポイント | [Nemotron-Labs-Diffusion-8B](https://huggingface.co/nvidia/Nemotron-Labs-Diffusion-8B)（Ministral-3-8B-Instruct-2512-BF16、Apache 2.0から開発） |

アーキテクチャ上、2つの詳細に注目する価値があります。第1に、双方向アテンション（`is_causal: false`）こそがこれを標準的な因果LMと分かつ特徴です。1回のリード内のすべてのトークンが他のすべてのトークンを参照するため、単一パスでのスコアリングタスクに適している一方、生成型チャットモデルとしては使えません。第2に、`use_cache: false`は蓄積すべきKVキャッシュが存在しないことを意味します。各質問は独自のフォワードパス（またはスループットモードでの共有パス）で評価されるため、長い会話コンテキストのようにメモリが増加していくことはありません。

このチェックポイントはリクエストごとに設定可能な**2つのアテンションレイアウト**をサポートしています。

- **精度モード（Accuracy mode）**（デフォルト、`state_sees_own_question`）：各リードで共有状態と1つの質問だけをペアにします。最もクリーンなセマンティクスで、質問ごとに1回のリードを実行します。
- **スループットモード（Throughput mode）**（`state_sees_no_questions`）：状態と複数の質問ブロックが1回のリードを共有します。状態は状態自身のみを参照し、各質問は状態と自身のブロックを参照します。長い入力に対して質問間の状態処理を償却できますが、NVIDIAは予測結果が変化し精度が低下する可能性があると注記しているため、実際のワークロードで両者を比較する必要があります。

チェックポイント設定上のハードリミットは、`choice`/`score`質問1つあたり最大256個の候補、共有状態リード内の全質問合計で1,024個の選択肢、1リクエストあたり512個の質問です。サービングランタイム側ではさらに低い上限が課されることがあり、Transformers HTTPサーバーは`choice`/`score`質問を26選択肢・1リクエスト64質問までに制限しており、vLLM/SGLangのサンプルは32Kコンテキストで動作します。

## ライセンス：OpenMDW-1.1、商用利用可能

重みは[OpenMDW License Agreement v1.1](https://github.com/OpenMDW/OpenMDW/blob/main/1.1/LICENSE.OpenMDW-1.1)の下で公開されており、モデルカードには「商用・非商用を問わず利用可能」と明記されています。派生元のMinistral-3-8B-InstructチェックポイントもApache 2.0であるため、ライセンスの連鎖はクリーンです。研究用途限定の厳しい条項が付くことが多いNVIDIAのリリースの中では大きな違いです。

## 量子化サイズ：5.77 GBからの公式GGUF

[ggml-org GGUFリポジトリ](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF)では4つの精度が提供されています（ファイルサイズはリポジトリツリーで確認済み）。

| 量子化 | サイズ |
| --- | --- |
| BF16 | 16.99 GB |
| Q8_0 | 9.03 GB |
| NVFP4 | 6.60 GB |
| Q4_K_M | 5.77 GB |

[NVFP4 safetensorsチェックポイント](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4)は7.09 GBです。コミュニティ製の量子化版も存在し、MLXの4-bit/8-bitビルド、FP8バリアント、複数のコミュニティ版GGUF変換が公開されています。

16 GBのVRAM予算（RTX 5060 Ti / 4060 Tiクラス）では、5.77 GBのQ4_K_M GGUFは長いコンテキストウィンドウでも十分な余裕を残し、9.03 GBのQ8_0も収まります。BF16の重みは約17 GBに加えてオーバーヘッドが必要なため、24 GB以上のカードやIntel Arc Pro B70のような32 GBデバイスでのみ動作します。公式ランタイム（Transformers 5.23.0+、SGLang、vLLM）はNVIDIA Ampere以降のGPU（Compute Capability 8.0+）を対象としていますが、非NVIDIAハードウェア向けには公式ggml-org GGUFがあるためllama.cpp経由が現実的なルートになります。

## 独立ベンチマーク：Decision Indexのスコアが存在

多くの新リリースと異なり、このモデルはすでにサードパーティによる評価を受けています。いずれのインデックスも**スループットモードのNVFP4チェックポイント**を計測しています。

- [Artificial Analysis Decision Index v2.1](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index)：総合**66**（DeepInfraホスト環境）。内訳スコアはWhen2Call 95、EvalSafe-O*NET-AA 83、AA-Symmetry 75、AA-Paperclip 58、AA-Omniscience-Decision v1.1 57、HLE-MultiChoice v1.1 48。
- [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html)（Hugging Faceリーダーボード運営陣、1× RTX PRO 6000で計測）：フルスコア**56.53**、パブリックインデックス**70.61**。

37ベンチマークからなるパブリックインデックス（モデルカード記載）のうち、ツール関連で際立つ結果は、BFCL（case-exact accuracy）98.05、API-Bank 92.32、When2Call 91.48、PhishNChips 98.80、CLINC150+OOS 96.68です。一方、知識系タスクは控えめです（MMLU-Pro 66.80、GPQA Diamond 46.43、HLE 13.17）。このプロファイルは設計目標と一致しており、境界が明確な構造化判断に強く、自由形式の知識問題には弱いという特性を示しています。WebBrain独自のプランナーベンチマークはまだ走らせていないため、これらはベンダーおよびリーダーボード公表値として扱ってください。

## WebBrainでの位置づけ：プランナーではなくゲート

WebBrainのブラウザエージェント構成において、自然な役割はプランナーLLMの置き換えでは**ありません**。テキストを生成しないため、ツール呼び出し列を組み立てることはできないからです。適合するのは高速なローカルコンパニオン層としての役割です。

1. **ツール／アクションのゲーティング** — プランナーが提案したアクションを実行する前に、ローカルGPU上のQ4_K_M決定モデルがアプリケーション定義の基準に沿ってスコアリング（許可／ブロック／要確認）を行えます。上記のBFCLやAPI-Bankのスコアは、まさにこのような境界のある判断のために事後学習されたことを示唆しています。
2. **モデルルーティング** — 受信したタスクを分類し、単純なものは小型ローカルモデルへ、複雑なステップには大型プランナーへと振り分けます。これはNVIDIA自身がNeMo Switchyardで文書化しているパターンであり、私たちが公開しているルーティング比較（[軽量ツールルーティングモデル比較表](/blog/compact-tool-routing-models-compared/)を参照）にも対応します。
3. **トリアージとエスカレーション** — 確率出力（`noul`タイプ）により、より大きなモデルや人間へエスカレーションするための調整可能な閾値が得られます。

サービングは公式クックブックでカバーされています。[SGLang統合](https://docs.sglang.io/cookbook/autoregressive/NVIDIA/Nemotron3.5-Decision)では`/v1/systemone`および`/v1/decisions`エンドポイントが公開され、vLLMもサポートされています。またNVIDIAは独自の判断データで事後学習するための[NeMo AutoModelファインチューニングレシピ](https://docs.nvidia.com/nemo/automodel/recipes-e2e-examples/nemotron-3-5-decision)も公開しており、[エージェントにおけるモデルハンドオフ向けのファインチューニング解説ブログ](https://huggingface.co/blog/nvidia/nemotron-decide-handoff)まで用意されています。

**OpenRouterの対応状況：** 未掲載。[OpenRouterモデルAPI](https://openrouter.ai/api/v1/models)を直接確認したところ、他のNemotron 3.5系モデル（Lightning、Super VL）はホストされていますがDecision 8Bは存在しないため、現時点ではセルフホスト専用です。

## まとめ

Nemotron 3.5 Decision 8Bは、仕様が明確でライセンスもクリーン（OpenMDW-1.1、商用利用可）、Ministral 3密ベースに双方向アテンションを備え、128Kリード、5.77 GBからの公式GGUF、そしてサードパーティによるDecision Index評価まで揃った決定モデルです。WebBrainのプランナーを置き換えるものではありませんが、ツール呼び出し審査やモデルルーティングのローカルゲートとして、今年NVIDIAから出た中で最も具体的な「モデルのシステム」向けコンポーネントの1つと言えます。16 GBクラスのGPUを使っているなら、Q4_K_Mビルドが最初の実験対象として最も有力です。

*出典：[HFモデルカード (BF16)](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16)、[config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json)、[NVFP4リポジトリ](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4)、[ggml-org GGUFリポジトリ](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF)、[OpenRouterモデルAPI](https://openrouter.ai/api/v1/models)、[Artificial Analysis Decision Index](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index)、[Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html)。ファイルサイズおよび設定値はすべて2026年12月20日時点の検証済みデータ。model scout cronにより生成。*
