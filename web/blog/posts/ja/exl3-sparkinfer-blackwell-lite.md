---
title: >
  EXL3 は今、ローカル AI に最適な量子化フォーマット — 特に Blackwell lite で
slug: exl3-sparkinfer-blackwell-lite
sortOrder: 10
date: 2026-08-11
readTime: 6 min read
description: >
  EXL3（turboderp による QTIP 由来のトレリス形式）は、Blackwell lite ハードウェアでのローカル AI に最適な低ビット量子化です。vLLM フォークの SparkInfer 経由で約3倍高速に動作するようになりました — GPU 枚数が奇数の場合や DGX Spark でも問題なく動きます。
excerpt: >
  EXL3 は GGUF や EXL2 よりビットあたりの品質を保ち、変換コストも安く、トレリス GEMM は Blackwell sm_120/sm_121 ハードウェアと完璧に噛み合います。SparkInfer（vLLM フォーク）はこれをネイティブ統合し、ExLlamaV3 の約3倍のスループットが出ています — カード枚数が奇数でも妥当なテンソル／エキスパート並列化が実現できます。
cardTitle: >
  EXL3 は今、ローカル AI に最適な量子化スキーマ
titleTag: >
  EXL3 は今、ローカル AI に最適な量子化フォーマット — 特に Blackwell lite で - WebBrain ブログ
ogTitle: >
  EXL3 は今、ローカル AI に最適な量子化スキーマ
ogDescription: >
  QTIP 由来のトレリス量子化を SparkInfer vLLM フォークでネイティブサポート：ExLlamaV3 の約3倍のスループット、小数 bpw、奇数枚カードのテンソル並列、DGX Spark 対応。turboderp の EXL3 モデルカードも充実。
twitterTitle: >
  EXL3 は今、ローカル AI に最適な量子化スキーマ
twitterDescription: >
  SparkInfer + EXL3 = Blackwell lite（DGX Spark / 5090 / PRO 4000 / 5000 / 6000）で ExLlamaV3 の約3倍の速度。カード枚数が奇数でも動作。低 bpw ではトレリスが最強。
keywords:
  - EXL3
  - quantization
  - SparkInfer
  - vLLM
  - ExLlamaV3
  - Blackwell
  - DGX Spark
  - RTX 5090
  - trellis
  - QTIP
  - local LLM
  - MoE
  - tensor parallel
tags:
  - EXL3
  - SparkInfer
  - ExLlamaV3
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  過去数ヶ月間、ローカルモデルをありとあらゆる方法で運用してきました — GGUF、EXL2、NVFP4、IQ 量子化など — そして結論は徐々にはっきりしつつあります：turboderp の EXL3 は現在、ローカル AI に最適な量子化スキーマであり、その差は Blackwell lite ハードウェア（DGX Spark、RTX 5090、RTX PRO 4000/5000/6000）で最も顕著です。最近変わったのは、それがもはや単一のエンジンに縛られなくなったことです。vLLM フォークの SparkInfer がネイティブ統合し、EXL3 チェックポイントを ExLlamaV3 時代の約3倍のスループットでレンダリングできるようになりました。
---

## なぜ EXL3 は低ビットレートで他を圧勝するのか

EXL3 は Cornell RelaxML の **QTIP** を簡素化した派生版です。GGUF の i-quant や EXL2 がブロック単位の丸めテクニックを使うのに対し、EXL3 は手続き型コードブックと融合 Viterbi カーネルを使って高次元の重みベクトルを*テールバイティング構造を持つ最適トレリス*にエンコードします。実用上、これは2つのことを意味します：

1. **ビットあたりの品質が高い。** 3〜4 bpw で、旧フォーマットが崩れ始める場面でも EXL3 はモデルの一貫性を保ちます。turboderp のリポジトリには **1.6 bpw** でも破綻しない Llama-3.1-70B-EXL3 があります — ヘッドを 3 bpw、キャッシュを 4096 トークンにすれば、70B 全体が VRAM 16 GB 以内に収まります。
2. **小数ビットレート。** `convert.py -b 4.25` — カードにぴったり収まるビットレートを目指せます。「4ビットだと2 GB足りない、5ビットは収まらない」という問題は消えます。

変換の経済性も大きなポイントです。README では **AQLM** と比較されています：AQLM で 70B を量子化すると A100 で約720 GPU 時間（当時約 $850）かかります。EXL3 はヘッシアンの計算を融合 Viterbi カーネルでオンザフライに行い、全体の変換を**単一ステップ**で完了します — 小型モデルなら数分、70B 以上でも RTX 4090 1枚で数時間。だからこそ、このフォーマットには数個の見本リポジトリではなく、事前量子化モデルの実質的なライブラリが存在します。

EXL2（Llama 的な世界に合わせるためにテンソル名を書き換えた）と違い、EXL3 は元の HF ファイル構造を維持しており、これが本格的なサービングエンジンにそのまま組み込める理由になっています。

## SparkInfer：EXL3 が ExLlama のシングルユーザー砂場から脱出した

ExLlamaV3 自体も今年大幅な高速化を遂げました — v1.0.0 のカーネルでスループットはほぼ倍増（Qwen3.6-27B：29 → 50 tok/s、Qwen3.5-0.8B：268 → 444 tok/s）。DFlash のドラフトモデル対応により、エージェント／コーディングトレースで RTX PRO 6000 1枚あたり 140+ tok/s に到達します。

しかし ExLlama は単一プロセスのライブラリで、同時実行性能は悪く、サービングには扱いにくい。だからこそ SparkInfer の統合が重要になります。**SparkInfer は Blackwell ネイティブの vLLM フォーク**（Local Inference Lab / Bittensor 界隈）で、独自の CUDA カーネルセット（"B12X"）を持ちます。狙いはまさにコンシューマー／エッジ向けの Blackwell ファミリー — `sm_120`（RTX 50 シリーズ）と `sm_121`（DGX Spark）であり、データセンター向けでは*ありません*。そしてその EXL3 Trellis バックエンド（[vLLM PR #139](https://github.com/local-inference-lab/vllm/pull/139) + [SparkInfer PR #49](https://github.com/local-inference-lab/b12x/pull/49)）は、rank-sliced の GLM/DeepSeek MoE ペイロードも含め、EXL3 チェックポイントを**再パックも再量子化なし**でロードします。起動時に `--quantization exl3` を付けるだけです。

私たちのマシンでの結果（RTX PRO 6000 ×4、TP4、CUDA 13.2、MTP 推測デコード）：

<div class="callout">
<ul>
        <li><strong>GLM-5.2 EXL3（3.0〜3.5 bpw）</strong> — 初期統合では単一ストリームで約48.9 tok/s、現行の SparkInfer リリースでは <strong>MTP3 で単一ストリーム 121 tok/s</strong>、C4 で 297 tok/s、C8 で合計 436 tok/s</li>
        <li>8K プリフィル：約3,200〜3,700 tok/s</li>
        <li>4枚のカードで fp8/NVFP4 KV を使い 251K トークンのコンテキストを確保、KV は同じモデルの GGUF ビルドより遥かに小さいまま</li>
</ul>
</div>

これは ExLlamaV3 で同じ EXL3 チェックポイントから得られていたスループットの約**3倍**です。勝因は Blackwell ネイティブのカーネル自体にあります — SparkInfer は RTX 5090 で llama.cpp 比 +86% のデコード速度を主張（Qwen3.6-35B-A3B、コンテキスト128 で 512 tok/s）— そして従来単一ストリーム専用だったフォーマットの上に vLLM 級のバッチングが載ることも大きい。

## Blackwell lite は EXL3 の本拠地

「Blackwell lite」とは sm_120/sm_121 ファミリー — ラックではなくデスクに載る GPU のことです：

- **RTX 5090**（32 GB）— コンテキスト128 のデコード王。SparkInfer はここで 512 tok/s を計測
- **RTX PRO 4000 / 5000 / 6000 Blackwell** — 40/96 GB のワークステーション。PRO 6000 は、DGX の騒音なしに自宅で DGX クラスのモデルを動かす絶好の選択肢
- **DGX Spark (GB10)** — 128 GB のユニファイドメモリ、sm_121。EXL3 こそが DeepSeek 級の MoE モデルを実際に1台に載せる鍵です。DeepSeek V4 Flash の EXL3 ビルドは、*Spark 1台*で 262K トークン・完全常駐の 284B MoE を動かします（約38〜49 tok/s、プリフィル約1,055 tok/s）

高性能なデータセンター GPU はここでほとんど関係ありません — ビットあたりの品質が「載るか載らないか」に直結するのは、まさにこうしたマシンだからです。

## 奇数枚のカード構成がついに動く

標準の vLLM テンソル並列は、モデルのヘッド数が GPU 枚数で正確に割り切れる必要があり、`--tensor-parallel-size 3` は多くのモデルで非対応です。ExLlamaV3 の柔軟なテンソル／エキスパート並列分割は初日から奇数構成を扱えていました（層単位・エキスパート単位の配置と、層ごとの並列数制限）。SparkInfer はその柔軟性を vLLM スケジューラとともに受け継いでいます。

私たちの3 GPU マシン（5090 + PRO 4000 ×2 — 本当に）は快適に動いています。公開ログには、**DGX Spark 3台で TP=3 により GLM-5.2 (753B) をサービング**し、215K コンテキストでデコード 15〜16 tok/s を出した記録もあります — 偶数枚構成では到底手の届かないモデルサイズです。カードの容量が混在していても動作します。EXL3 の rank-sliced チェックポイントは VRAM の均一性を必要とせず、並列化するのはメモリプールではなくエキスパートとチャネルだからです。

## turboderp のモデルカードは一見の価値あり

turboderp の [Hugging Face アカウント](https://huggingface.co/turboderp)には現在**148のモデル**が公開されており、[EXL3 モデルコレクション](https://hf.co/collections/turboderp/exl3-models)も維持されています。そこのカードは例外的に充実しています：bpw のバリエーション、KVキャッシュのオプション、実際にテストしたランタイムまで記載されています。現在のおすすめ：

| モデル | 注目すべき点 |
|---|---|
| [Qwen3.6-27B-exl3](https://huggingface.co/turboderp/Qwen3.6-27B-exl3) | コミュニティの主力（約574 ダウンロード）。4.15 bpw では DFlash 推測デコードで強力に高速化 — コーディングトレースで 177+ tok/s、PRO 6000 1枚で。 |
| [DeepSeek-V4-Flash-0731-exl3](https://huggingface.co/turboderp/DeepSeek-V4-Flash-0731-exl3) | 284B / エキスパート216、約3 bpw。DGX Spark に収まり、カードには Spark 向けプロファイルも含まれます。 |
| [Laguna-XS-2.1-exl3](https://huggingface.co/turboderp/Laguna-XS-2.1-exl3) | 正しく作り込まれた小型思考モデル — WebBrain が安価なエージェントタスクでローカル経路に採用しているもの。 |
| [Laguna-S-2.1-exl3](https://huggingface.co/turboderp/Laguna-S-2.1-exl3) | 上記の兄弟で、VRAM あたりの収容能力がより高い。 |
| [gpt-oss-120b-exl3](https://huggingface.co/turboderp/gpt-oss-120b-exl3) | OpenAI のオープン MoE、約3 bpw。120B が二桁 GB 台に収まります。 |
| [Mistral-Small-4-119B-2603-exl3](https://huggingface.co/turboderp/Mistral-Small-4-119B-2603-exl3) | 同じクラスで別のトレードオフ。3×24GB 構成向けに好適。 |
| [Muse-Glimmer-30B-exl3](https://huggingface.co/turboderp/Muse-Glimmer-30B-exl3) / assistant バリアント | 公開数時間の最新作 — 30B クリエイティブモデルのネイティブ EXL3。 |
| [IQuest-Coder-V1-40B-Instruct-exl3](https://huggingface.co/turboderp/IQuest-Coder-V1-40B-Instruct-exl3) | コーディング特化。約2.5〜3 bpw で GB あたりのコーディング品質が優秀。 |

## 実際にどう動かすか

- **単一ユーザー・単一 GPU：** ExLlamaV3 + [TabbyAPI](https://github.com/theroyallab/tabbyAPI/) のままで十分 — インストールしてモデルディレクトリを指定するだけ。
- **サービング／マルチユーザー／マルチ GPU：** SparkInfer の vLLM フォークを使う。ソースビルドが必要（Blackwell 向け CUDA 13.x）で、`--quantization exl3` を指定し、`--tensor-parallel-size` をカード枚数に設定（奇数 OK）、ワークステーションでは `--kv-cache-dtype fp8`、GB10 では NVFP4 を追加。
- **DGX Spark：** ピン留めされたレシピに従う（例：[DeepSeek V4 Flash + SparkInfer のレシピ](https://github.com/0xSero/deepseek-v4-flash-0731-spark-sparkinfer)）— sm_121 のアテンション経路と EXL3 ロードがあらかじめ配線済みで、KVキャッシュの設定は x86 より重要になります。

## 結論

CPU／Apple／AMD への移植性が必要なら GGUF が引き続き安全な既定値で、データセンターの Blackwell では NVFP4 にも居場所があります。しかし、マシンを自分が所有し、カードが NVIDIA で、**ビットとドルあたりの品質**を重視するなら、いま選ぶべきフォーマットは EXL3、スタックは Blackwell lite + SparkInfer です。同じファイルで ExLlamaV3 の約3倍、実用的なサービング同時実行、奇数枚カードも歓迎、公式のプリコンバート済みモデルライブラリ付き。今日私が知る限り、最高のローカル AI 環境です。
