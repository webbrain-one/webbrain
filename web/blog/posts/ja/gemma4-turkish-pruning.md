---
title: >
  Gemma 4 26B-A4B を小さな GPU で動かすためのプルーニング
slug: gemma4-turkish-pruning
sortOrder: 30
date: 2026-05-19
readTime: 4 min read
description: >
  実用的な Gemma 4 26B-A4B のエキスパートプルーニングの実行: トルコ語+英語のワークロードで低活性化のエキスパートを除去し、短い LoRA ヒールで品質を回復する。
excerpt: >
  ルーターフック + エキスパート活性化テレメトリ + 長い尾の外科的除去 + 短い LoRA ヒール。初期実行: 1層あたり 128→101 エキスパート、26B→21B パラメータ、4-bit GGUF で約 11 GB。トルコ語の流暢さとコード性能は良好。
cardTitle: >
  小さな GPU 向けに Gemma 4 26B-A4B をプルーニング: トルコ語優先、言語非依存の MoE サージェリー
titleTag: >
  小さな GPU 向け Gemma 4 26B-A4B のプルーニング: トルコ語優先、言語非依存 - WebBrain ブログ
ogTitle: >
  小さな GPU 向け Gemma 4 26B-A4B のプルーニング
ogDescription: >
  1層あたり 128→101 エキスパート、26B→21B パラメータ、約 11 GB の 4-bit GGUF。ルーターフック + 長い尾のエキスパート除去 + 短い LoRA ヒール。
twitterTitle: >
  小さな GPU 向け Gemma 4 26B-A4B のプルーニング
twitterDescription: >
  トルコ語優先の PoC、言語非依存の方法: ルーターテレメトリ、外科的エキスパートプルーニング、短い LoRA による回復。
keywords:
  - Gemma 4
  - MoE pruning
  - expert pruning
  - Turkish LLM
  - GGUF
  - IQ4_XS
  - LoRA
  - small GPU
  - WebBrain
tags:
  - Gemma 4
  - MoE pruning
  - Turkish LLM
  - GGUF
html: true
lede: >
  Google の Gemma 4 26B-A4B をトルコ語 + 英語のデプロイ向けにプルーニングしています。概念検証はトルコ語優先ですが、手法は言語非依存です: 実際に使われるエキスパートを計測し、長い尾を除去し、その後、切断から回復するために短い LoRA ヒールを行います。
---

## MoE モデルでこれが機能する理由

MoE モデルは暗黙の専門化を形成します。実際、Gemma 4 のエキスパートは文字体系やパターンごとに静かに分担しています: CJK 文字、キリル文字、デナーガリー文字、アラビア文字、ハングルなど。トルコ語 + 英語のワークロードでは、かなりの数のエキスパートがほとんど活性化しません。

## 手法

- ルーターにフックを仕掛け、トルコ語 + コード + 数学 + Web 中心のデータでエキスパートごとの活性化統計を収集する。
- 層レベルで有用性の低い長い尾のエキスパートを外科的にプルーニングする。
- トルコ語の指示データで短い LoRA ヒールを実行し、モデルを縮小したエキスパート集合に適応させる。

## 初期の結果

<div class="callout">
<ul>
        <li><strong>128 → 101</strong> 層あたりのエキスパート数</li>
        <li><strong>26B → 21B</strong> パラメータ（約 <strong>21%</strong> 縮小）</li>
        <li>4-bit GGUF サイズ: 約 <strong>11 GB</strong></li>
        <li><strong>24 GB</strong> GPU に収まる；<strong>IQ4_XS</strong> なら <strong>12 GB</strong> でも可能</li>
        <li>実用的な確認ではトルコ語の流暢さ + コード + 一般知識がしっかり維持</li>
      </ul>
</div>

## 再学習や単なるファインチューニングでなく、プルーニング + ヒールを選ぶ理由

**スクラッチからの事前学習**は数ヶ月と大きな予算を要し、Gemma の事前学習の価値を捨ててしまいます。**ファインチューニングのみ**は重いフルモデルを残します。**プルーニング + ヒール**は価値あるベースを保ち、このデプロイが使わない部分を除去します。

## この次にこれが重要な理由

VRAM が安くなっても、並列で動く特化型の小さなモデル（プランナー、ビジョン、コーダー）を求め続けます。プルーニングは正しい運用ツールです: 強力なベースから始め、仕事に役立つものだけを残す。

モデルリンク: [huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf](https://huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf)

タグ: #LLM #MoE #Pruning
