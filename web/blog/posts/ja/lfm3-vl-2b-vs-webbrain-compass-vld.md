---
title: >
  Liquid LFM3-VL-2B vs WebBrain Compass VLD：ローンチ当日のベンチマーク
slug: lfm3-vl-2b-vs-webbrain-compass-vld
sortOrder: -420
date: 2026-10-28
readTime: 8 min read
description: >
  Liquid の新しい LFM3-VL-2B を、当社の MiniCPM-V-4.7-1B ファインチューンである WebBrain Compass VLD Tiny v5 に対して、LFM3 のローンチ当日の夜に各モデル 4,857 件の BenchKit タスクで実行した。LFM3 は 9 スイート中 6 スイートで勝利した。
excerpt: >
  LFM3-VL-2B は汎用の視覚およびテキストの 9 スイート中 6 スイートで Compass VLD Tiny v5 を上回り、3 つは引き分け、敗北はない。Compass は依然として両者のうち判定モデルでもある唯一の存在だ。次は LFM3 ベースの VLD。
titleTag: >
  LFM3-VL-2B vs WebBrain Compass VLD Tiny v5 - WebBrain ブログ
ogTitle: >
  Liquid LFM3-VL-2B vs WebBrain Compass VLD：ローンチ当日のベンチマーク
ogDescription: >
  同じタスク、同じ llama.cpp ビルド、同じレンタル GPU。当社の MiniCPM-V ベースの Compass に対し、LFM3-VL-2B が BenchKit の 9 スイート中 6 スイートで勝利した。Compass が保つ一点の優位：それは判定モデルでもあることだ。
twitterTitle: >
  LFM3-VL-2B vs WebBrain Compass VLD Tiny v5
twitterDescription: >
  ローンチ当日、各モデル 4,857 件の BenchKit タスク。LFM3 は視覚とテキストで勝利。Compass は依然として同じモデルに判定を組み込んでいる。次は LFM3 ベースの VLD を構築する。
keywords:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
  - MiniCPM-V-4.7-1B
  - BenchKit
  - vision language model
  - decision model
  - llama.cpp
  - RunPod
tags:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  **Liquid は 10 月 27 日に LFM3 をリリースし、その夜、私たちは LFM3-VL-2B を WebBrain 内部の小型オンデバイスモデルである WebBrain Compass VLD Tiny v5 に対して実行した。** 同じタスク、同じエンジン、同じ GPU：レンタルした RTX A4000 上で各モデル 4,857 件の BenchKit タスク。率直に言って、Compass は負けた：LFM3-VL-2B は 9 スイート中 6 スイートで勝ち、Compass の勝利はない。Compass は依然として両者のうち判定モデルでもある唯一の存在であり、それが次に何を構築するかを形作っている。
---

## Compass の正体

WebBrain Compass VLD Tiny v5 はゼロから訓練したモデルではない。これは [OpenBMB の MiniCPM-V-4.7-1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B) の当社のファインチューンで、1 台の RTX 5090 上で 2 ラウンドにわたって訓練し、合計約 20 時間かかった：

- **ラウンド 1：** 344,139 サンプルを 1 パス：WebBrain 独自のスクリーンショットデータ、MolmoPoint の GUI グラウンディング、WebChain のトラジェクトリ、そして Compass のテキストリリース。言語モデルのすべての線形層に LoRA（ランク 64）、視覚と言語のマージャーは全体を訓練、視覚タワーは凍結。
- **ラウンド 2：** さらに 51,811 サンプルを追加し、d1 のページ状態判定データ、より大きな割合のテキスト、視覚データの再生を含めた。

結果は、3 つの仕事のための 1 つのチェックポイント：視覚言語（スクリーンショットの読み取り、要素の指摘）、テキストとツール呼び出し、そして判定（タスクが完了したか、どの選択肢がページに一致するか）。それが名前の VLD だ。完全なレシピは[モデルカード](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5)にある。

## まずサイズ

2 つのモデルは同じサイズではなく、パラメータの使い方も異なる。これらのカウントは各チェックポイントの重みから直接取った：

| | Compass VLD Tiny v5 (MiniCPM-V-4.7-1B) | LFM3-VL-2B |
| --- | ---: | ---: |
| 総パラメータ数 | 1.55B | 1.92B |
| 言語モデル、レイヤー | 498M | 1,467M |
| 言語モデル、埋め込みと出力ヘッド | 508M | 262M |
| 視覚エンコーダ | 522M | 164M |
| 視覚言語プロジェクト | 26M | 25M |
| 言語モデル設計 | Qwen3.5-0.8B 風：Gated DeltaNet 18 + 注意レイヤー 6 | LFM3：ゲート付き短畳み込み 13、スライディングウィンドウ注意 5 とグローバル注意 6 |

LFM3-VL-2B は全体で約 4 分の 1 大きい。言語モデルのレイヤーにほぼ 3 倍のパラメータを注ぎ込み、MiniCPM は視覚エンコーダに約 3 倍を注いでいる。以下を読む際に覚えておいてほしい：テキスト中心のスイートはより大きな言語モデルに有利で、より小さなモデルはより速くデコードする。

## 実行方法

- **ハーネス：** [BenchKit](https://github.com/DogukanUrker/BenchKit) v0.2.1、ヘッドレス、温度 0、1 タスク 300 秒。9 スイート：視覚 4（MMVP、V* Bench、OCRBench、ChartQA）とテキスト 5（BenchKit の sanity セット、IFEval、GSM8K、MMLU-Pro、BANKING77）。ChartQA、GSM8K、MMLU-Pro、BANKING77 は固定スライスで実行し、BenchKit は視覚スライスをカテゴリにまたがって配置する。
- **エンジン：** ローンチ当日、LFM3-VL を提供できる vLLM や SGLang のリリースはなく、llama.cpp のサポートはオープンなプルリクエスト [#31252](https://github.com/ggml-org/llama.cpp/pull/31252) だった。私たちはそのブランチをポッド上でビルドし、同日中に llama.cpp へマージされた。両モデルはその単一のビルド上で、BF16 重みに F16 の視覚エンコーダ、16 リクエストの同時実行で動作した。Compass はマージ済み重みから llama.cpp 自身のコンバータで GGUF に変換した。
- **設定：** 両者とも思考（thinking）オフ。Compass には思考モードがなく、LFM3 はデフォルトでオンにするため、同じ条件で比較するためにオフにした。LFM3 は Liquid の推奨リピートペナルティ 1.1 を維持し、Compass はペナルティなし。
- **ハードウェア：** RunPod コミュニティクラウド上の RTX A4000 16 GB を 1 台。セッション全体は 121 分かかった。そこには llama.cpp のビルド 2 回、変換、後述の d1-2B の実行、最後のアイドル時間が含まれる。
- **移植の確認：** LFM3 の思考オフのスコアは Liquid 自身のモデルカードと約 1 ポイント以内：V* 79.6 vs 80.6、OCRBench 81.5 vs 82.2、ChartQA 82.0 vs 81.4。プレリリースの llama.cpp サポートは正しく動作している。

両モデルは同一のタスクに回答したので、タスクごとに比較する。表は 95% 区間付きのペア差を示し、その区間がゼロの片側に留まるときのみスイートの勝利とみなす。

## 結果

<div class="bench-style">
<style>
.bench, .bench-fig { --m-lfm3: #8b83ff; --m-compass: #2dd4bf; --m-d1: #fbbf24; }
[data-theme="light"] .bench, [data-theme="light"] .bench-fig { --m-lfm3: #5b52e8; --m-compass: #0f766e; --m-d1: #a16207; }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; color: var(--text); }
.bench td.w-lfm3 { background: color-mix(in srgb, var(--m-lfm3) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-lfm3); }
.bench td.w-compass { background: color-mix(in srgb, var(--m-compass) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-compass); }
.bench td.w-d1 { background: color-mix(in srgb, var(--m-d1) 20%, transparent); box-shadow: inset 3px 0 0 var(--m-d1); }
.bench .pill { display: inline-block; padding: 1px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.lfm3 { color: var(--text); background: color-mix(in srgb, var(--m-lfm3) 26%, transparent); }
.bench .pill.compass { color: var(--text); background: color-mix(in srgb, var(--m-compass) 26%, transparent); }
.bench .pill.tie { color: var(--text-dim); background: var(--tint-medium); }
.bench-note { color: var(--text-dim); font-size: 13px; margin: -12px 0 24px; }
.bench-fig { margin: 28px 0 36px; }
.bench-fig h3 { margin-bottom: 6px; }
.bench-fig figcaption { color: var(--text-dim); font-size: 14px; line-height: 1.6; margin: 0 0 10px; }
.bench-legend { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 13px; color: var(--text-dim); margin: 0 0 8px; }
.bench-legend span { display: inline-flex; align-items: center; gap: 6px; }
.bench-legend i { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.bench-legend i.lfm3 { background: var(--m-lfm3); }
.bench-legend i.compass { background: var(--m-compass); }
.bench-legend i.d1 { background: var(--m-d1); }
.bench-legend i.tie { background: var(--text-dim); }
.bench-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: var(--radius); padding: 12px 8px 6px; background: var(--tint-soft-2); }
.bench-scroll svg { display: block; width: 100%; min-width: 600px; height: auto; }
.bench-fig svg text { font-family: inherit; }
.bench-fig .lab { fill: var(--text); font-size: 13px; }
.bench-fig .grp { fill: var(--text-dim); font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
.bench-fig .tick { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val.strong { fill: var(--text); font-weight: 700; }
.bench-fig .grid { stroke: var(--border); stroke-width: 1; }
.bench-fig .zero { stroke: var(--text-dim); stroke-width: 1.5; }
.bench-fig .conn { stroke: var(--text-dim); stroke-width: 1; opacity: .45; }
.bench-fig .f-lfm3 { fill: var(--m-lfm3); } .bench-fig .s-lfm3 { stroke: var(--m-lfm3); }
.bench-fig .f-compass { fill: var(--m-compass); } .bench-fig .s-compass { stroke: var(--m-compass); }
.bench-fig .f-d1 { fill: var(--m-d1); } .bench-fig .s-d1 { stroke: var(--m-d1); }
.bench-fig .f-tie { fill: var(--text-dim); } .bench-fig .s-tie { stroke: var(--text-dim); }
.bench-fig .ci { stroke-width: 2.5; stroke-linecap: round; }
.bench-fig .ci.soft { opacity: .5; }
</style>
</div>

<div class="table-wrap bench">
<table>
<thead><tr>
<th>スイート</th><th class="num">タスク</th><th class="num">LFM3-VL-2B</th><th class="num">Compass v5</th><th>差（95% 区間）</th><th>判定</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num">300</td><td class="num">75.3</td><td class="num">73.7</td><td>+1.7 (−3.8 to +7.2)</td><td><span class="pill tie">判定不能</span></td></tr>
<tr><td>V* Bench</td><td class="num">191</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td>+14.1 (+6.0 to +22.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>OCRBench</td><td class="num">1,000</td><td class="num win w-lfm3">81.5</td><td class="num">72.6</td><td>+8.9 (+6.1 to +11.7)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>ChartQA</td><td class="num">1,000</td><td class="num win w-lfm3">82.0</td><td class="num">65.6</td><td>+16.4 (+13.5 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>Sanity</td><td class="num">25</td><td class="num">64.0</td><td class="num">48.0</td><td>+16.0 (−8.5 to +40.5)</td><td><span class="pill tie">判定不能</span></td></tr>
<tr><td>IFEval</td><td class="num">541</td><td class="num win w-lfm3">69.5</td><td class="num">54.9</td><td>+14.6 (+9.9 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>GSM8K</td><td class="num">500</td><td class="num">68.2</td><td class="num">70.6</td><td>−2.4 (−7.4 to +2.6)</td><td><span class="pill tie">判定不能</span></td></tr>
<tr><td>MMLU-Pro</td><td class="num">300</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td>+23.7 (+17.1 to +30.2)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>BANKING77</td><td class="num">1,000</td><td class="num win w-lfm3">38.0</td><td class="num">31.6</td><td>+6.4 (+3.3 to +9.5)</td><td><span class="pill lfm3">LFM3</span></td></tr>
</tbody>
</table>
</div>

**LFM3-VL-2B は 9 スイート中 6 スイートで勝利し、3 つは判定不能、Compass の勝利はない。** これらの数値をチャートにしたものが[付録](#appendix-charts)にある。

**視覚の差は本物だ。** LFM3 は高解像度画像の細かい細部を問う V* Bench で 14 ポイント、ChartQA で 16、OCRBench で 9 ポイントリードしている。MMVP（1 つの細部だけが違う画像ペア）は引き分けだ。OCRBench の内部では、Compass はドキュメント質問（65.5 vs 80.0）、重要情報抽出（64.5 vs 79.0）、手書きの数式（46.0 vs 70.0）で最も大きく遅れを取っている。アートテキスト（92.0 vs 84.0）ではリードしている。ChartQA では差が最も大きいのは機械生成の質問（74.4 vs 94.2）で、人間が書いた質問でも依然 13 ポイントの差がある（56.8 vs 69.8）。

**テキストの差は言語モデルのサイズに従う。** LFM3 は IFEval で 14.6 ポイント、MMLU-Pro で 23.7、BANKING77 で 6.4 ポイントリードしている。GSM8K は例外で、統計上の引き分け、Compass が 70.6 対 68.2 でわずかにリードしている。

**ハーネスの 2 つの効果が両者に影響する。** BenchKit はどちらも誤答として数える。LFM3 は思考オフでも長い説明を書き、MMLU-Pro の 1 問あたり約 1,080 トークン、300 回答中 52 が 300 秒の制限を超えた。Compass はリピートペナルティがないため、BenchKit が停止した繰り返しループに陥った：IFEval で 60 回、GSM8K で 24 回。Compass はまた非常に短い回答もしており、MMLU-Pro の 1 問平均 63 トークンで、それはそこでスコアが低い一因であり、速い一因でもある。

**トークンあたりでは Compass の方が速いモデルだ。** A4000 上、リクエスト 1 本で、毎秒 157 トークンをデコードし、LFM3 の 91 を上回る。これはより小さな言語モデルから来ており、ユーザーのマシンでは重要だ：Compass は RTX 5090 のブラウザ内でページ状態の判定リクエストに約 0.94 秒で回答する。

私たちは LFM3 の思考モードをオフのままにした。Liquid はオンにするとより高いスコアを報告している（ChartQA 92.7、V* 86.4）が、生成トークン数の大幅な増加と引き換えだ。

## これらは汎用ベンチマークであり、WebBrain のタスクではない

BenchKit のスイートは汎用の視覚とテキストの能力をテストする。WebBrain 自身の仕事はより狭い：ページが完了したタスクを示しているかの判定、正しい要素の指摘、正しいブラウザツールの選択。Compass はまさにそれらのためにチューニングされており、当社独自の評価では d1 のページ状態テストで 126 中 120 を誤った完了ゼロで記録し、視覚グラウンディングセットではポイントの 65.5% をターゲットから 0.05 以内に置いている。私たちはこれらのテストで LFM3-VL-2B をまだ実行していないため、この記事は WebBrain 内部でどちらのモデルが優るかを決着させない。

## Compass は判定モデルでもある

より大きな違いは、各チェックポイントが何をやるかにある。Compass は VLD だ：スクリーンショットを読みツールを呼び出すのと同じモデルが、WebBrain の判定質問にも答える。各選択肢を yes/no の検証パスとその上の小さなプローブで採点し、すべてブラウザ内部で行う。

Liquid はこれらの仕事を分割する。LFM3-VL-2B は視覚言語のチャットモデルで、判定は同じ LFM3-VL-2B バックボーン上に構築された別のチェックポイント [d1-2B](https://huggingface.co/LiquidAI/d1-2B) から来る。それはテキストを生成せず、1 パスですべての選択肢の校正済み確率を返す。今日、両方をこなす単一の Liquid モデルはない。

私たちは d1-2B も実行した。llama.cpp の判定エンドポイント（`/v1/systemone`、サポートは依然プルリクエスト [#31275](https://github.com/ggml-org/llama.cpp/pull/31275) の中）経由で、BenchKit が判定モードで採点できる 4 スイートで。タスクは上記と同じ：

<div class="table-wrap bench">
<table>
<thead><tr>
<th>スイート</th><th class="num">d1-2B（判定）</th><th class="num">LFM3-VL-2B（チャット）</th><th class="num">Compass v5（チャット）</th><th class="num">校正誤差</th><th class="num">中央値レイテンシ</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num win w-d1">80.7</td><td class="num">75.3</td><td class="num">73.7</td><td class="num">0.045</td><td class="num">119 ms</td></tr>
<tr><td>V* Bench</td><td class="num win w-d1">82.7</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td class="num">0.073</td><td class="num">1,930 ms</td></tr>
<tr><td>MMLU-Pro</td><td class="num">32.0</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td class="num">0.048</td><td class="num">130 ms</td></tr>
<tr><td>BANKING77</td><td class="num win w-d1">86.6</td><td class="num">38.0</td><td class="num">31.6</td><td class="num">0.058</td><td class="num">186 ms</td></tr>
</tbody>
</table>
</div>

各行の最高スコアをハイライトしている。V* Bench では d1-2B と LFM3-VL-2B は互いの 95% 区間内なので、両方にマークを付けた。

列挙された選択肢の中から選ぶことは d1 の設計目的であり、それが結果に出ている。BANKING77 ではチャットモデルは 77 個の意図名の 1 つを正確に書かねばならないが、d1 は選ぶだけだ。その確率はよく校正されており、判定は A4000 上で 120〜190 ミリ秒、V* の大きな画像で約 1.9 秒かかる。MMLU-Pro ではチャットの LFM3 に敗れており、そこでは推論を書き出すことが役立つ。

BenchKit は Compass を判定モードにできない。llama.cpp があのエンドポイント経由でネイティブの判定アーキテクチャのみを提供するからだ。Compass の判定の数値は上記の当社独自の d1 テストから来ている。

## 得られた教訓

LFM3-VL-2B は汎用の視覚とテキストで MiniCPM-V-4.7-1B より明らかに強いベースであり、パラメータは約 4 分の 1 多く、デコード速度は約 60% だ。Compass の優位は、すでに判定を同じモデルに組み込んでいる点にあり、それは Liquid のラインナップにないものだ。

だから次のステップは 2 つの考えを統合すること：**LFM3 ベースの VLD**、Compass のレシピ（当社のスクリーンショットデータ、Compass のテキストリリース、d1 の判定データ）でファインチューンした LFM3-VL-2B だ。私たちはこれを検討し、当社独自の判定、グラウンディング、ルーティングのテストで結果が維持され、ブラウザ内で十分に速く動作するなら、ファインチューン後に WebBrain のデフォルトのオンデバイスモデルにすることを目指すと見ている。Liquid はすでに LFM3-VL-2B の ONNX ビルドを公開しており、それは WebGPU の道に役立つ。

その間、LFM3-VL-2B はすでに llama.cpp 経由のローカルモデルとして WebBrain で動作する。

## 付録：チャート

<figure class="bench-fig" id="chart-difference">
<h3>A. スイート別の差</h3>
<figcaption>スイートごとの LFM3-VL-2B − Compass v5 をポイントで示し、タスクごとの差の 95% 区間を併記。ゼロより右は LFM3 に有利。スイートの勝利は、その区間がゼロの片側に留まるときのみ。</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="tie"></i>判定不能</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 392" role="img" aria-label="スイートごとの LFM3-VL-2B − Compass v5、95% 区間付き" xmlns="http://www.w3.org/2000/svg"><title>スイートごとの LFM3-VL-2B − Compass v5、95% 区間付き</title>
<line class="grid" x1="118.0" x2="118.0" y1="18" y2="340"/>
<text class="tick" x="118.0" y="358" text-anchor="middle">−10</text>
<line class="zero" x1="215.8" x2="215.8" y1="18" y2="340"/>
<text class="tick" x="215.8" y="358" text-anchor="middle">0</text>
<line class="grid" x1="313.6" x2="313.6" y1="18" y2="340"/>
<text class="tick" x="313.6" y="358" text-anchor="middle">+10</text>
<line class="grid" x1="411.5" x2="411.5" y1="18" y2="340"/>
<text class="tick" x="411.5" y="358" text-anchor="middle">+20</text>
<line class="grid" x1="509.3" x2="509.3" y1="18" y2="340"/>
<text class="tick" x="509.3" y="358" text-anchor="middle">+30</text>
<line class="grid" x1="607.1" x2="607.1" y1="18" y2="340"/>
<text class="tick" x="607.1" y="358" text-anchor="middle">+40</text>
<text class="tick" x="207.8" y="380" text-anchor="end">← Compass が優位</text>
<text class="tick" x="223.8" y="380">LFM3 が優位 →</text>
<text class="grp" x="0" y="36">視覚</text>
<text class="lab" x="0" y="67.0">MMVP</text>
<line class="ci s-tie" x1="178.6" x2="286.2" y1="63.0" y2="63.0"/>
<circle class="f-tie" cx="232.4" cy="63.0" r="5.5"/>
<text class="val" x="294.2" y="67.0">+1.7</text>
<text class="lab" x="0" y="97.0">V* Bench</text>
<line class="ci s-lfm3" x1="274.5" x2="434.0" y1="93.0" y2="93.0"/>
<circle class="f-lfm3" cx="353.7" cy="93.0" r="5.5"/>
<text class="val strong" x="442.0" y="97.0">+14.1</text>
<text class="lab" x="0" y="127.0">OCRBench</text>
<line class="ci s-lfm3" x1="275.5" x2="330.3" y1="123.0" y2="123.0"/>
<circle class="f-lfm3" cx="302.9" cy="123.0" r="5.5"/>
<text class="val strong" x="338.3" y="127.0">+8.9</text>
<text class="lab" x="0" y="157.0">ChartQA</text>
<line class="ci s-lfm3" x1="347.9" x2="404.6" y1="153.0" y2="153.0"/>
<circle class="f-lfm3" cx="376.2" cy="153.0" r="5.5"/>
<text class="val strong" x="412.6" y="157.0">+16.4</text>
<text class="grp" x="0" y="178">テキスト</text>
<text class="lab" x="0" y="209.0">Sanity</text>
<line class="ci s-tie" x1="132.7" x2="612.0" y1="205.0" y2="205.0"/>
<circle class="f-tie" cx="372.3" cy="205.0" r="5.5"/>
<text class="val" x="620.0" y="209.0">+16.0</text>
<text class="lab" x="0" y="239.0">IFEval</text>
<line class="ci s-lfm3" x1="312.7" x2="404.6" y1="235.0" y2="235.0"/>
<circle class="f-lfm3" cx="358.6" cy="235.0" r="5.5"/>
<text class="val strong" x="412.6" y="239.0">+14.6</text>
<text class="lab" x="0" y="269.0">GSM8K</text>
<line class="ci s-tie" x1="143.4" x2="241.3" y1="265.0" y2="265.0"/>
<circle class="f-tie" cx="192.3" cy="265.0" r="5.5"/>
<text class="val" x="249.3" y="269.0">−2.4</text>
<text class="lab" x="0" y="299.0">MMLU-Pro</text>
<line class="ci s-lfm3" x1="383.1" x2="511.2" y1="295.0" y2="295.0"/>
<circle class="f-lfm3" cx="447.6" cy="295.0" r="5.5"/>
<text class="val strong" x="519.2" y="299.0">+23.7</text>
<text class="lab" x="0" y="329.0">BANKING77</text>
<line class="ci s-lfm3" x1="248.1" x2="308.7" y1="325.0" y2="325.0"/>
<circle class="f-lfm3" cx="278.4" cy="325.0" r="5.5"/>
<text class="val strong" x="316.7" y="329.0">+6.4</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-scores">
<h3>B. スイート別のスコア</h3>
<figcaption>両モデルの 100 点満点の精度、95% Wilson 区間付き。右側の数値は 2 つのスコア。</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 328" role="img" aria-label="両モデルのスイート別スコア、95% Wilson 区間付き" xmlns="http://www.w3.org/2000/svg"><title>両モデルのスイート別スコア、95% Wilson 区間付き</title>
<line class="grid" x1="118.0" x2="118.0" y1="10" y2="298"/>
<text class="tick" x="118.0" y="316" text-anchor="middle">0</text>
<line class="grid" x1="240.5" x2="240.5" y1="10" y2="298"/>
<text class="tick" x="240.5" y="316" text-anchor="middle">25</text>
<line class="grid" x1="363.0" x2="363.0" y1="10" y2="298"/>
<text class="tick" x="363.0" y="316" text-anchor="middle">50</text>
<line class="grid" x1="485.5" x2="485.5" y1="10" y2="298"/>
<text class="tick" x="485.5" y="316" text-anchor="middle">75</text>
<line class="grid" x1="608.0" x2="608.0" y1="10" y2="298"/>
<text class="tick" x="608.0" y="316" text-anchor="middle">100</text>
<text class="lab" x="0" y="30.0">MMVP</text>
<line class="conn" x1="487.0" x2="479.1" y1="26.0" y2="26.0"/>
<line class="ci soft s-lfm3" x1="462.0" x2="509.5" y1="21.0" y2="21.0"/>
<circle class="f-lfm3" cx="487.0" cy="21.0" r="5"/>
<line class="ci soft s-compass" x1="453.2" x2="501.7" y1="31.0" y2="31.0"/>
<circle class="f-compass" cx="479.1" cy="31.0" r="5"/>
<text class="val f-lfm3" x="622" y="30.0">75.3</text>
<text class="val f-compass" x="668" y="30.0">73.7</text>
<text class="lab" x="0" y="62.0">V* Bench</text>
<line class="conn" x1="508.0" x2="438.5" y1="58.0" y2="58.0"/>
<line class="ci soft s-lfm3" x1="477.2" x2="533.0" y1="53.0" y2="53.0"/>
<circle class="f-lfm3" cx="508.0" cy="53.0" r="5"/>
<line class="ci soft s-compass" x1="404.6" x2="469.8" y1="63.0" y2="63.0"/>
<circle class="f-compass" cx="438.5" cy="63.0" r="5"/>
<text class="val f-lfm3" x="622" y="62.0">79.6</text>
<text class="val f-compass" x="668" y="62.0">65.4</text>
<text class="lab" x="0" y="94.0">OCRBench</text>
<line class="conn" x1="517.3" x2="473.7" y1="90.0" y2="90.0"/>
<line class="ci soft s-lfm3" x1="505.1" x2="528.6" y1="85.0" y2="85.0"/>
<circle class="f-lfm3" cx="517.3" cy="85.0" r="5"/>
<line class="ci soft s-compass" x1="460.0" x2="487.0" y1="95.0" y2="95.0"/>
<circle class="f-compass" cx="473.7" cy="95.0" r="5"/>
<text class="val f-lfm3" x="622" y="94.0">81.5</text>
<text class="val f-compass" x="668" y="94.0">72.6</text>
<text class="lab" x="0" y="126.0">ChartQA</text>
<line class="conn" x1="519.8" x2="439.4" y1="122.0" y2="122.0"/>
<line class="ci soft s-lfm3" x1="507.6" x2="531.1" y1="117.0" y2="117.0"/>
<circle class="f-lfm3" cx="519.8" cy="117.0" r="5"/>
<line class="ci soft s-compass" x1="424.7" x2="453.7" y1="127.0" y2="127.0"/>
<circle class="f-compass" cx="439.4" cy="127.0" r="5"/>
<text class="val f-lfm3" x="622" y="126.0">82.0</text>
<text class="val f-compass" x="668" y="126.0">65.6</text>
<text class="lab" x="0" y="158.0">Sanity</text>
<line class="conn" x1="431.6" x2="353.2" y1="154.0" y2="154.0"/>
<line class="ci soft s-lfm3" x1="336.1" x2="509.0" y1="149.0" y2="149.0"/>
<circle class="f-lfm3" cx="431.6" cy="149.0" r="5"/>
<line class="ci soft s-compass" x1="265.0" x2="443.9" y1="159.0" y2="159.0"/>
<circle class="f-compass" cx="353.2" cy="159.0" r="5"/>
<text class="val f-lfm3" x="622" y="158.0">64.0</text>
<text class="val f-compass" x="668" y="158.0">48.0</text>
<text class="lab" x="0" y="190.0">IFEval</text>
<line class="conn" x1="458.5" x2="387.0" y1="186.0" y2="186.0"/>
<line class="ci soft s-lfm3" x1="438.9" x2="476.7" y1="181.0" y2="181.0"/>
<circle class="f-lfm3" cx="458.5" cy="181.0" r="5"/>
<line class="ci soft s-compass" x1="366.4" x2="407.1" y1="191.0" y2="191.0"/>
<circle class="f-compass" cx="387.0" cy="191.0" r="5"/>
<text class="val f-lfm3" x="622" y="190.0">69.5</text>
<text class="val f-compass" x="668" y="190.0">54.9</text>
<text class="lab" x="0" y="222.0">GSM8K</text>
<line class="conn" x1="452.2" x2="463.9" y1="218.0" y2="218.0"/>
<line class="ci soft s-lfm3" x1="431.6" x2="471.3" y1="213.0" y2="213.0"/>
<circle class="f-lfm3" cx="452.2" cy="213.0" r="5"/>
<line class="ci soft s-compass" x1="443.9" x2="482.6" y1="223.0" y2="223.0"/>
<circle class="f-compass" cx="463.9" cy="223.0" r="5"/>
<text class="val f-lfm3" x="622" y="222.0">68.2</text>
<text class="val f-compass" x="668" y="222.0">70.6</text>
<text class="lab" x="0" y="254.0">MMLU-Pro</text>
<line class="conn" x1="346.8" x2="230.7" y1="250.0" y2="250.0"/>
<line class="ci soft s-lfm3" x1="319.4" x2="374.3" y1="245.0" y2="245.0"/>
<circle class="f-lfm3" cx="346.8" cy="245.0" r="5"/>
<line class="ci soft s-compass" x1="209.1" x2="255.7" y1="255.0" y2="255.0"/>
<circle class="f-compass" cx="230.7" cy="255.0" r="5"/>
<text class="val f-lfm3" x="622" y="254.0">46.7</text>
<text class="val f-compass" x="668" y="254.0">23.0</text>
<text class="lab" x="0" y="286.0">BANKING77</text>
<line class="conn" x1="304.2" x2="272.8" y1="282.0" y2="282.0"/>
<line class="ci soft s-lfm3" x1="289.5" x2="318.9" y1="277.0" y2="277.0"/>
<circle class="f-lfm3" cx="304.2" cy="277.0" r="5"/>
<line class="ci soft s-compass" x1="259.1" x2="287.0" y1="287.0" y2="287.0"/>
<circle class="f-compass" cx="272.8" cy="287.0" r="5"/>
<text class="val f-lfm3" x="622" y="286.0">38.0</text>
<text class="val f-compass" x="668" y="286.0">31.6</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-categories">
<h3>C. 視覚スイートの内訳</h3>
<figcaption>OCRBench、ChartQA、V* Bench が報告するカテゴリ、100 点満点。各スイート内で Compass が最も大きく遅れを取っている行が最初に来る。</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 566" role="img" aria-label="OCRBench、ChartQA、V* Bench の内部におけるカテゴリ別スコア（両モデル）" xmlns="http://www.w3.org/2000/svg"><title>OCRBench、ChartQA、V* Bench の内部におけるカテゴリ別スコア（両モデル）</title>
<line class="grid" x1="206.0" x2="206.0" y1="6" y2="540"/>
<text class="tick" x="206.0" y="558" text-anchor="middle">0</text>
<line class="grid" x1="323.0" x2="323.0" y1="6" y2="540"/>
<text class="tick" x="323.0" y="558" text-anchor="middle">25</text>
<line class="grid" x1="440.0" x2="440.0" y1="6" y2="540"/>
<text class="tick" x="440.0" y="558" text-anchor="middle">50</text>
<line class="grid" x1="557.0" x2="557.0" y1="6" y2="540"/>
<text class="tick" x="557.0" y="558" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="540"/>
<text class="tick" x="674.0" y="558" text-anchor="middle">100</text>
<text class="grp" x="0" y="20">OCRBench</text>
<text class="lab" x="0" y="44.5">手書きの数式</text>
<rect class="f-lfm3" x="206.0" y="30.0" width="327.6" height="9" rx="3"/>
<text class="val" x="538.6" y="38.0">70.0</text>
<rect class="f-compass" x="206.0" y="42.0" width="215.3" height="9" rx="3"/>
<text class="val" x="426.3" y="50.0">46.0</text>
<text class="lab" x="0" y="77.5">ドキュメント質問</text>
<rect class="f-lfm3" x="206.0" y="63.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="71.0">80.0</text>
<rect class="f-compass" x="206.0" y="75.0" width="306.5" height="9" rx="3"/>
<text class="val" x="517.5" y="83.0">65.5</text>
<text class="lab" x="0" y="110.5">重要情報抽出</text>
<rect class="f-lfm3" x="206.0" y="96.0" width="369.7" height="9" rx="3"/>
<text class="val" x="580.7" y="104.0">79.0</text>
<rect class="f-compass" x="206.0" y="108.0" width="301.9" height="9" rx="3"/>
<text class="val" x="512.9" y="116.0">64.5</text>
<text class="lab" x="0" y="143.5">非意味的テキスト</text>
<rect class="f-lfm3" x="206.0" y="129.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="137.0">88.0</text>
<rect class="f-compass" x="206.0" y="141.0" width="365.0" height="9" rx="3"/>
<text class="val" x="576.0" y="149.0">78.0</text>
<text class="lab" x="0" y="176.5">手書き</text>
<rect class="f-lfm3" x="206.0" y="162.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="170.0">80.0</text>
<rect class="f-compass" x="206.0" y="174.0" width="337.0" height="9" rx="3"/>
<text class="val" x="548.0" y="182.0">72.0</text>
<text class="lab" x="0" y="209.5">通常のテキスト</text>
<rect class="f-lfm3" x="206.0" y="195.0" width="449.3" height="9" rx="3"/>
<text class="val" x="660.3" y="203.0">96.0</text>
<rect class="f-compass" x="206.0" y="207.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="215.0">90.0</text>
<text class="lab" x="0" y="242.5">不規則なテキスト</text>
<rect class="f-lfm3" x="206.0" y="228.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="236.0">90.0</text>
<rect class="f-compass" x="206.0" y="240.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="248.0">90.0</text>
<text class="lab" x="0" y="275.5">シーンテキスト質問</text>
<rect class="f-lfm3" x="206.0" y="261.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="269.0">82.5</text>
<rect class="f-compass" x="206.0" y="273.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="281.0">82.5</text>
<text class="lab" x="0" y="308.5">数字列</text>
<rect class="f-lfm3" x="206.0" y="294.0" width="402.5" height="9" rx="3"/>
<text class="val" x="613.5" y="302.0">86.0</text>
<rect class="f-compass" x="206.0" y="306.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="314.0">88.0</text>
<text class="lab" x="0" y="341.5">アートテキスト</text>
<rect class="f-lfm3" x="206.0" y="327.0" width="393.1" height="9" rx="3"/>
<text class="val" x="604.1" y="335.0">84.0</text>
<rect class="f-compass" x="206.0" y="339.0" width="430.6" height="9" rx="3"/>
<text class="val" x="641.6" y="347.0">92.0</text>
<text class="grp" x="0" y="374">ChartQA</text>
<text class="lab" x="0" y="398.5">機械生成の質問</text>
<rect class="f-lfm3" x="206.0" y="384.0" width="440.9" height="9" rx="3"/>
<text class="val" x="651.9" y="392.0">94.2</text>
<rect class="f-compass" x="206.0" y="396.0" width="348.2" height="9" rx="3"/>
<text class="val" x="559.2" y="404.0">74.4</text>
<text class="lab" x="0" y="431.5">人間が書いた質問</text>
<rect class="f-lfm3" x="206.0" y="417.0" width="326.7" height="9" rx="3"/>
<text class="val" x="537.7" y="425.0">69.8</text>
<rect class="f-compass" x="206.0" y="429.0" width="265.8" height="9" rx="3"/>
<text class="val" x="476.8" y="437.0">56.8</text>
<text class="grp" x="0" y="464">V* Bench</text>
<text class="lab" x="0" y="488.5">オブジェクト属性</text>
<rect class="f-lfm3" x="206.0" y="474.0" width="386.6" height="9" rx="3"/>
<text class="val" x="597.6" y="482.0">82.6</text>
<rect class="f-compass" x="206.0" y="486.0" width="313.6" height="9" rx="3"/>
<text class="val" x="524.6" y="494.0">67.0</text>
<text class="lab" x="0" y="521.5">相対位置</text>
<rect class="f-lfm3" x="206.0" y="507.0" width="351.0" height="9" rx="3"/>
<text class="val" x="562.0" y="515.0">75.0</text>
<rect class="f-compass" x="206.0" y="519.0" width="295.8" height="9" rx="3"/>
<text class="val" x="506.8" y="527.0">63.2</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-decisions">
<h3>D. 判定モードの d1-2B</h3>
<figcaption>同じタスクでの Liquid の判定モデルと両チャットモデルの比較、100 点満点。</figcaption>
<div class="bench-legend"><span><i class="d1"></i>d1-2B（判定モード）</span><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 240" role="img" aria-label="判定モードの d1-2B と、チャットモードの LFM3-VL-2B および Compass v5 の比較" xmlns="http://www.w3.org/2000/svg"><title>判定モードの d1-2B と、チャットモードの LFM3-VL-2B および Compass v5 の比較</title>
<line class="grid" x1="118.0" x2="118.0" y1="6" y2="214"/>
<text class="tick" x="118.0" y="232" text-anchor="middle">0</text>
<line class="grid" x1="257.0" x2="257.0" y1="6" y2="214"/>
<text class="tick" x="257.0" y="232" text-anchor="middle">25</text>
<line class="grid" x1="396.0" x2="396.0" y1="6" y2="214"/>
<text class="tick" x="396.0" y="232" text-anchor="middle">50</text>
<line class="grid" x1="535.0" x2="535.0" y1="6" y2="214"/>
<text class="tick" x="535.0" y="232" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="214"/>
<text class="tick" x="674.0" y="232" text-anchor="middle">100</text>
<text class="lab" x="0" y="28.0">MMVP</text>
<rect class="f-d1" x="118.0" y="6.0" width="448.7" height="10" rx="3"/>
<text class="val" x="571.7" y="15.0">80.7</text>
<rect class="f-lfm3" x="118.0" y="19.0" width="418.7" height="10" rx="3"/>
<text class="val" x="541.7" y="28.0">75.3</text>
<rect class="f-compass" x="118.0" y="32.0" width="409.8" height="10" rx="3"/>
<text class="val" x="532.8" y="41.0">73.7</text>
<text class="lab" x="0" y="80.0">V* Bench</text>
<rect class="f-d1" x="118.0" y="58.0" width="459.8" height="10" rx="3"/>
<text class="val" x="582.8" y="67.0">82.7</text>
<rect class="f-lfm3" x="118.0" y="71.0" width="442.6" height="10" rx="3"/>
<text class="val" x="565.6" y="80.0">79.6</text>
<rect class="f-compass" x="118.0" y="84.0" width="363.6" height="10" rx="3"/>
<text class="val" x="486.6" y="93.0">65.4</text>
<text class="lab" x="0" y="132.0">MMLU-Pro</text>
<rect class="f-d1" x="118.0" y="110.0" width="177.9" height="10" rx="3"/>
<text class="val" x="300.9" y="119.0">32.0</text>
<rect class="f-lfm3" x="118.0" y="123.0" width="259.7" height="10" rx="3"/>
<text class="val" x="382.7" y="132.0">46.7</text>
<rect class="f-compass" x="118.0" y="136.0" width="127.9" height="10" rx="3"/>
<text class="val" x="250.9" y="145.0">23.0</text>
<text class="lab" x="0" y="184.0">BANKING77</text>
<rect class="f-d1" x="118.0" y="162.0" width="481.5" height="10" rx="3"/>
<text class="val" x="604.5" y="171.0">86.6</text>
<rect class="f-lfm3" x="118.0" y="175.0" width="211.3" height="10" rx="3"/>
<text class="val" x="334.3" y="184.0">38.0</text>
<rect class="f-compass" x="118.0" y="188.0" width="175.7" height="10" rx="3"/>
<text class="val" x="298.7" y="197.0">31.6</text>
</svg>
</div>
</figure>

タグ: #WebBrain #LFM3 #LiquidAI #CompassVLD #MiniCPM #BenchKit #VisionLanguage #DecisionModels #llamacpp #RunPod
