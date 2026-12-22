---
title: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic：ローカルビジョン、ツール呼び出し、型付き判断を1つの27Bモデルで
slug: qwen38-27b-perplexing-pegasus-heretic
sortOrder: -480
date: 2026-11-16
readTime: 4 min read
description: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic（Apache-2.0）をリリースしました。マルチモーダルビジョン、ツール呼び出し、pplx-deciderの型付き判断、MTP、そして単一GPUでのローカル推論向けのHeretic ARAアブリテーションを統合した27Bモデルです。
excerpt: >
  ローカルハードウェアでビジョン、判断、無審査のモデルを別々に運用する代わりに、Qwen3.8-27B-Perplexing-Pegasus-Hereticは3つすべてを16GBまたは24GBのGPUに収まる単一の27Bチェックポイントにまとめました。
cardTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic
titleTag: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic：統合ローカルエージェントモデル - WebBrain ブログ
ogTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic：統合ローカルビジョン＋判断エージェントモデル
ogDescription: >
  GGUF、AutoRound INT4、NVFP4/FP8、BF16でのApache-2.0リリース。マルチモーダルビジョン、ツール呼び出し、pplx-decider読み出し、MTP、そして型付き判断100%一致を維持したままの0/8拒否プローブ。
twitterTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic：ローカルブラウザエージェントのための1つの27Bモデル
twitterDescription: >
  マルチモーダルビジョン、思考、ツール呼び出し、pplx-deciderの型付き判断、MTP、Heretic ARAアブリテーションを単一の27Bチェックポイントに。16GB–24GB GPU、Intel Arc XPU、Blackwellに対応。
keywords:
  - Qwen3.8-27B-Perplexing-Pegasus-Heretic
  - Qwen3.8-27B
  - pplx-decider
  - Heretic ARA
  - Multi-Token Prediction
  - local LLM
  - browser agent
  - WebBrain
  - GGUF
  - AutoRound INT4
  - NVFP4
  - vLLM
  - llama.cpp
  - Intel Arc Pro B70
  - NVIDIA Blackwell
tags:
  - Qwen 3.8-27B-Perplexing-Pegasus-Heretic
  - Qwen 3.8 27B
  - Heretic ARA
  - Multi-Token Prediction
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

自律ブラウザエージェントをローカルで動かすことが、ぐっと簡単になりました。

WebBrainをローカルLLMで構築・テストするとき、エージェントのピーク性能は通常、2〜3の別々のモデルを並列に組み合わせることで得られます：

- UIやブラウザの状態を見て推論するための**ビジョン対応LLM**。
- 構造化されたルーティングとスコアリングのための**高速なJevスタイル／型付き判断モデル**。
- 実世界のエージェントワークフローが誤検知による拒否で止まらないための**無審査（アブリテイト済み）アライメント**。

ローカルハードウェアで20B超のモデルを複数同時に扱うのは、VRAMとレイテンシにとって過酷です。

そこで私たちは、コンシューマーGPU1枚でマルチモデルスタックを置き換える統合モデルスイートを構築・リリースしました：**`Qwen3.8-27B-Perplexing-Pegasus-Heretic`**。

## 単一の27Bチェックポイントに詰め込んだもの

- **マルチモーダルビジョン＋チャット＋思考（`<think>`）＋ツール呼び出し：** **Qwen3.8-27B**上に構築され、単一モデルでスクリーンショット理解、推論トレース、ネイティブツール呼び出しをサポートします。
- **Perplexityの`pplx-decider`型付き判断読み出し：** 損なわれていない`lm_head`とともに`decision/`ヘッドを保持し、構造化ルーティングとスコアリングに備えます。
- **Heretic ARAアブリテーション：** ベンチマークの拒否プローブで**0/8**を達成しつつ、元のPegasusモデルに対して**100%（30/30）の型付き判断一致**を維持しています。
- **マルチトークン予測（MTP）：** すべての15個の`mtp.*`テンソルを保持。IQ/3-bit GGUFでは`blk.64`を`Q8_0`のまま維持しています。
- **単一GPUでのローカル動作：** **16GB VRAM**（`IQ3_XXS` / `Q3_K_M` + `mmproj`）または**24GB VRAM**（`Q4_K_M` + `mmproj`）で動作します。

## ハードウェア対応の4つのHugging Faceリポジトリ（Apache-2.0）

完全なオープンソースリリースを**Apache-2.0**の下、WebBrain名義の4つのHugging Faceリポジトリで公開しました：

| フォーマット / ターゲット | ランタイム＆ハードウェア | リポジトリ |
| --- | --- | --- |
| **imatrix GGUF + mmproj F16** | `llama.cpp` / LM Studio（16GB–24GB GPU） | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF) |
| **AutoRound INT4** | `vLLM`（Intel Arc Pro B70 32GB XPU＆NVIDIA CUDA） | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4) |
| **NVFP4 + FP8** | `vLLM`（MTP対応のNVIDIA Blackwell `sm_100`/`sm_120`） | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4) |
| **ベースBF16重み** | 完全精度のリファレンスと下流の量子化 | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic) |

## 謝辞

基盤モデルを提供してくださった**Alibaba Qwenチーム**、**Perplexity**、Hugging Faceの**AveLabs (AvecdrA)**に大きな感謝を。

WebBrainのワークフローやローカルのビジョン＋判断エージェントスタックを構築している方は、ぜひ試して、どのハードウェアで動かしているか教えてください。

タグ: #OpenSourceAI #LocalLLM #AIAgents #WebBrain #vLLM #llamacpp #Qwen #ComputerUse #IntelArc #Blackwell
