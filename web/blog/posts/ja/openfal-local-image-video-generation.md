---
title: ローカルでの画像・動画生成のための openfal を発表
slug: openfal-local-image-video-generation
date: 2026-11-26
readTime: 2 min read
description: >
  openfal は fal スタイルの API を通じてローカルハードウェア上で画像・動画モデルを提供し、リクエストキュー、Python SDK、ブラウザ版 Studio を備えます。
excerpt: >
  Qwen-Image-2.1、Wan 2.2、MiniMax H3 に対応した、アプリが使える API とキューを備えたローカル推論サーバー。
keywords:
  - openfal
  - WebBrain
  - local inference
  - image generation
  - video generation
  - self-hosting
  - RTX 5090
tags:
  - openfal
  - image generation
  - video generation
---

**openfal** は、アプリケーションに画像と動画を生成するためのローカル API を提供します。このプロジェクトは、WebBrain での動画解説を求める声から生まれました。それらのリクエストをオフラインで処理するには、ブラウザエージェントと同じマシン上でメディア生成を実行する方法が必要でした。

## プロンプトからファイルへ

アプリは fal スタイルの HTTP API または Python SDK を介してジョブを送信できます。サーバーはキューに入れられた各ジョブのリクエスト ID を返します。クライアントはステータスをポーリングするか、サーバーが送るイベントに登録して、完成した画像や動画を取得できます。ブラウザベースの Studio なら、同じワークフローをインタラクティブに試せます。

API は、Qwen-Image-2.1 による画像生成と編集、Wan 2.2 による動画生成、MiniMax H3 による一部の画像・動画ワークフローに対応しています。サーバーはデフォルトで localhost でリッスンします。必要なモデルファイルと入力がディスク上にあれば、生成はオフラインで実行できます。

## openfal のメモリ活用

Strata のハードウェア制限へのアプローチに一部インスパイアされた openfal は、推論中にモデルのブロックをシステムメモリと計算デバイスの間で移動できます。これにより、一度に VRAM を占有するモデルの重みを減らせます。メモリ要件はモデルと設定によって異なります。

## RTX 5090 のテストで計測したもの

公開されたテストでは RTX 5090 1 枚を基準に、openfal は 1344 × 768・8 ステップの設定でウォーム状態の Qwen-Image-2.1 Turbo リクエスト1件あたり平均 **3.98 秒**を記録しました。ベンチマークは ComfyUI と vLLM-Omni を対象に、4つのワークロードでレイテンシと VRAM ピーク値を比較します。最速のエンジンはワークロードによって変わりました。レポートにはエンジン設定の差異や動画の出力長が記録されています。[RTX 5090 ベンチマークレポート](https://github.com/webbrain-one/openfal/blob/main/docs/benchmark-rtx-5090-2026-11-18.md)

## openfal を実行する

- [ソースコードとセットアップガイド](https://github.com/webbrain-one/openfal)
- [プロジェクトサイトとクイックスタート](https://openfal.org/)

openfal は独立したプロジェクトです。サーバーコードは MIT ライセンスで、モデルの重みはそれぞれの上流ライセンスを維持します。

より小さい GPU での実行を共有する際は、GPU モデル、利用可能な VRAM、チェックポイント、生成設定を記載してください。
