---
title: >
  OpenBonsai の紹介：小さなオンデバイスモデルのためのオープンソース三値量子化
slug: openbonsai-open-source-ternary-quantization
sortOrder: -450
date: 2026-10-29
readTime: 4 min read
description: >
  OpenBonsai は三値量子化のための Apache-2.0 オープンソースフレームワークで、Qwen3.5-9B のような 9B モデルを RTX 5090 1 枚で 18 GB から約 2 GB に圧縮します。
excerpt: >
  Prism ML は三値重みで 9B モデルを 2 GB に収められることを示しましたが、圧縮パイプラインは非公開のままでした。OpenBonsai は自分のモデルやファインチューンを三値化するための Apache-2.0 のレシピです。
titleTag: >
  OpenBonsai の紹介：小さなオンデバイスモデルのためのオープンソース三値量子化 - WebBrain ブログ
ogTitle: >
  OpenBonsai の紹介：オンデバイスモデルのためのオープンソース三値量子化
ogDescription: >
  OpenBonsai はオープンな三値量子化をローカル AI にもたらします：Qwen3.5-9B を RTX 5090 1 枚で約 18 GB から約 2 GB へ 5 時間で圧縮。
twitterTitle: >
  OpenBonsai の紹介：オープンソース三値量子化
twitterDescription: >
  オープンな三値量子化で 9B モデルを約 2 GB に圧縮。OpenBonsai なら Prism ML 互換で自分のモデルやファインチューンを三値化できます。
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
  **WebBrain の長期的な目標は、ブラウザエージェントの中核で動くオンデバイスの WebGPU モデルです。** 視覚言語と決定を組み合わせたモデルの最近の実験——[WebBrain Compass VLD Tiny](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-onnx) や [LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b) など——は、コンパクトなアーキテクチャが目標に近づいていることを示しています。しかし小さなモデルを一から学習するのが唯一の道ではありません：有能な基盤モデルを三値量子化で縮小することは、まったく別の道を開きます。
---

## 三値レシピの欠けた半分

Prism ML は Ternary Bonsai のリリースで三値量子化の可能性を示しました：重みを三値 `{-1, 0, +1}` に制限し、9B モデルを約 2 GB のメモリに詰め込む 것입니다。

重みはオープンに公開されましたが、圧縮パイプラインは非公開のままでした。既存の三値チェックポイントのファインチューンはできますが、自分の BF16 モデルや特化ファインチューンを学習した場合、それを同じ形式に圧縮する公開ツールはありませんでした。完全精度から三値重みへの変換は、プロプライエタリなブラックボックスのまま残っていました。

私たちが埋めることにしたのが、このギャップでした。

## 推論トレースによるキャリブレーション

Intel Labs China の最近の論文（Wang et al., *"Attend to Your Own Thoughts"*）が決定的な洞察を与えてくれました。

従来の学習後量子化は、汎用的なテキストコーパス上で重みの重要度を評価します。しかしモデルを三値精度まで圧縮すると、汎用キャリブレーションは段階的な推論を司る微妙な活性化経路を洗い流してしまいます。Wang et al. は別のアプローチを提案しました：モデル自身の推論トレースで圧縮をキャリブレーションするというものです。

量子化器を、実際の問題解決中に生成される内部活性化に条件付けることで、パイプラインは意思決定と計画を駆動する重みを守ります。

私たちはこのアプローチをラボで実装し、反復を重ねました。自律エージェントのワークフローを使って実験ループを加速しました。

## OpenBonsai が提供するもの

その成果が **OpenBonsai** です。任意の BF16 モデルやファインチューンを、Prism ML のランタイムと互換な三値重みに圧縮する Apache-2.0 フレームワークです。

コンシューマーハードウェアでの初期結果：

- **Qwen3.5-9B：** ~18 GB（BF16）を三値形式で約 2 GB に圧縮。
- **ランタイム：** Prism ML の `llama.cpp` フォークとの直接ドロップイン互換。
- **ハードウェアフットプリント：** エンドツーエンドの圧縮は NVIDIA GeForce RTX 5090 1 枚で約 5 時間。
- **移植性：** まったく同じパイプラインで、アーキテクチャ固有のコード調整なしに Qwen3-8B を圧縮できました。

## リサーチプレビュー

これはリサーチプレビューであり、完成した製品ではありません。圧縮モデルはメモリフットプリントを大幅に抑えつつ首尾一貫した生成を行いますが、非圧縮のベースモデルや Prism ML のプロプライエタリなリリースと比べると、測定可能な品質差が残ります。

パイプラインをあらゆるベンチマークが解決するまで非公開にするのではなく、私たちはコード、最初のチェックポイント、失敗ログを公開しています。リポジトリにはベンチマーク、既知の失敗モード、実を結ばなかったキャリブレーション実験が記録されており、コミュニティがその上に構築できる具体的なベースラインを提供します。

## リソースとチェックポイント

フレームワークと初期チェックポイントは本日利用可能です：

- 🤗 **モデルチェックポイント：** [webbrain-one/openbonsai-qwen-3.5-9b](https://huggingface.co/webbrain-one/openbonsai-qwen-3.5-9b)
- 💻 **コードとパイプライン：** [GitHub の esokullu/openbonsai](https://github.com/esokullu/openbonsai) (Apache-2.0)
- 🌐 **プロジェクトドキュメント：** [openbonsai.org](https://openbonsai.org)

極限の量子化を探求している場合や、エッジハードウェアでエージェントを動かしているなら、ぜひ試してみてください。プルリクエストや再現報告も歓迎です。

タグ: #TinyModels #TernaryQuantization #OnDeviceAI #OpenSource #LocalAI #WebBrain
