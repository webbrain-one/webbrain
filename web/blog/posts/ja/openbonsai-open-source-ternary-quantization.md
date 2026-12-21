---
title: >
  OpenBonsai の紹介：小さなオンデバイスモデルのためのオープンソース三値量子化
slug: openbonsai-open-source-ternary-quantization
sortOrder: -450
date: 2026-10-29
readTime: 4 min read
description: >
  OpenBonsai は三値量子化のための Apache-2.0 オープンソースフレームワークで、Qwen3.5-9B のような 9B モデルを RTX 5090 1枚で 18 GB から ~2 GB に圧縮します。
excerpt: >
  Prism ML は三値重みで 9B モデルを 2 GB に収められることを示しましたが、圧縮パイプラインは非公開のままでした。OpenBonsai は、自分のモデルやファインチューンを三値化するための Apache-2.0 のレシピです。
titleTag: >
  OpenBonsai の紹介：オープンソース三値量子化 - WebBrain ブログ
ogTitle: >
  OpenBonsai の紹介：オンデバイスモデルのためのオープンソース三値量子化
ogDescription: >
  OpenBonsai がオープンな三値量子化をローカル AI へ：RTX 5090 1枚で 5 時間、Qwen3.5-9B を ~18 GB から ~2 GB に圧縮。
twitterTitle: >
  OpenBonsai の紹介：オープンソース三値量子化
twitterDescription: >
  オープンな三値量子化で 9B モデルを ~2 GB に圧縮。OpenBonsai なら Prism ML 互換で自分のモデルやファインチューンを三値化できます。
keywords:
  - OpenBonsai
  - ternary quantization
  - tiny models
  - on-device AI
  - WebBrain
  - Qwen3.5-9B
  - Prism ML
  - Ternary Bonsai
  - llama.cpp
  - local AI
tags:
  - OpenBonsai
  - Qwen 3.5 9B
  - Prism ML
  - Ternary Bonsai
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain の長期的な目標は、ブラウザエージェントの中核で動くオンデバイスの WebGPU モデルです。** 視覚言語モデルと意思決定モデルを組み合わせた最近の実験 — [WebBrain Compass VLD Tiny](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-onnx) や [LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b) など — は、コンパクトなアーキテクチャがそれに近づいていることを示しています。ただし小さなモデルを一から学習することが唯一の道ではありません。有能な基盤モデルを三値量子化で縮小することは、まったく別のルートを開きます。
---

## 三値レシピの欠けた半分

Prism ML は Ternary Bonsai のリリースで、三値量子化が何ができるかを示しました。重みを三値 `{-1, 0, +1}` に制限することで、9B モデルをおよそ 2 GB のメモリに詰め込みました。

重みはオープンに公開されましたが、圧縮パイプラインは非公開のまま残りました。既存の三値チェックポイントをファインチューニングすることはできましたが、自分で BF16 モデルや特化型のファインチューンを学習した場合、それを同じ形式に圧縮する公開ツールはありませんでした。フル精度から三値重みへ至る道は、プロプライエタリなブラックボックスのままでした。

私たちが埋めようとしたのは、まさにこのギャップでした。

## 推論トレースによるキャリブレーション

Intel Labs China の最近の論文（Wang ら、*"Attend to Your Own Thoughts"*）が鍵となる洞察を与えてくれました。

従来のポストトレーニング量子化は、汎用のテキストコーパス上で重みの重要度を評価します。しかしモデルを三値精度まで圧縮すると、汎用的なキャリブレーションは、段階的な推論を司る微妙な活性化経路を洗い流してしまいます。Wang らは別のアプローチを提案しました。モデル自身の推論トレースを使って圧縮をキャリブレーションするというものです。

量子化器を、本当の問題解決の過程で生じる内部活性化に条件付けることで、パイプラインは意思決定と計画を駆動する重みを守ります。

私たちはこのアプローチをラボで実装し、反復を重ねました。実験ループを加速するために自律エージェントワークフローも活用しました。

## OpenBonsai が提供するもの

その成果が **OpenBonsai** です。任意の BF16 モデルやファインチューンを、Prism ML のランタイムと互換性のある三値重みに圧縮する Apache-2.0 のフレームワークです。

コンシューマーハードウェアでの初期結果：

- **Qwen3.5-9B:** ~18 GB（BF16）を三値形式で ~2 GB に圧縮。
- **ランタイム:** Prism ML の `llama.cpp` フォークへの直接ドロップイン互換。
- **ハードウェアフットプリント:** エンドツーエンドの圧縮は NVIDIA GeForce RTX 5090 1枚で ~5 時間。
- **移植性:** 同じパイプラインで、アーキテクチャ固有のコード調整なしに Qwen3-8B も圧縮できました。

## リサーチプレビュー

これは完成品ではなく、リサーチプレビューです。圧縮後のモデルはメモリフットプリントのごく一部で首尾一貫した生成を行いますが、圧縮前のベースモデルや Prism ML のプロプライエタリなリリースと比べれば、計測可能な品質差は残っています。

すべてのベンチマークが解決するまでパイプラインを非公開にしておくのではなく、私たちはコード、最初のチェックポイント、そして失敗ログを公開します。リポジトリにはベンチマーク、既知の失敗モード、そしてうまくいかなかったキャリブレーション実験が記録されており、コミュニティがその上に構築するための具体的なベースラインになります。

## リソースとチェックポイント

フレームワークと初期チェックポイントは本日すでに利用可能です：

- 🤗 **モデルチェックポイント:** [webbrain-one/openbonsai-qwen-3.5-9b](https://huggingface.co/webbrain-one/openbonsai-qwen-3.5-9b)
- 💻 **コードとパイプライン:** [GitHub の esokullu/openbonsai](https://github.com/esokullu/openbonsai) (Apache-2.0)
- 🌐 **プロジェクトドキュメント:** [openbonsai.org](https://openbonsai.org)

極限の量子化を探求している場合や、エッジハードウェアでエージェントを動かしているなら、ぜひ試してみてください。プルリクエストや再現レポートも歓迎します。

タグ: #TinyModels #TernaryQuantization #OnDeviceAI #OpenSource #LocalAI #WebBrain
