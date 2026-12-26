---
title: >
  V51 ビジョンモードベンチマーク: Qwen4-35B-A3B Ultra vs Qwen3.8, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B & LFM3-VL-2B
slug: v51-vision-mode-browser-agent-benchmark
sortOrder: -520
date: 2026-12-16
readTime: 12 min read
description: >
  RTX 5090 上で、Turn-1 ルーティング 32 ケース、マルチターン視覚リカバリー 24 シナリオ、ライブ Playwright エピソード 12 件にまたがる WebBrain の V51 ビジョンモードベンチマークスイートを紹介します。Qwen4-35B-A3B Ultra、Qwen3.8-Flash-Next、Inkling-2-Mini などの主要オープンソースモデルと、Nanbeige4.3-3B、LingLoop-2、WebBrain Compass VLD v6 2B、LiquidAI LFM3-VL-2B などのコンパクト 2B–8B モデルを比較します。
excerpt: >
  従来の AX ツリーベースおよびキャプションのみのベンチマークを退役させ、V51 ビジョンモードスイートを構築しました。Turn-1 グラウンディング、マルチターンのパッチ/ズームリカバリー、ライブ Playwright ループにまたがる 68 の決定論的チェックです。RTX 5090 上では Qwen4-35B-A3B Ultra が 3 つのビジョントラックすべてを制覇し（84.4% / 91.7% / 66.7%）、一方ハードウェアテレメトリは、小さな 2B–3B モデルが計算量、KV キャッシュの RAM 膨張、セーフティガードレールをそれぞれどうトレードオフしているかを示しています。
titleTag: >
  V51 ビジョンモードベンチマーク: オープンソースのブラウザエージェントモデルを比較 - WebBrain ブログ
ogTitle: >
  V51 ビジョンモードベンチマーク: 主要・コンパクトなオープンソースモデルを RTX 5090 で検証
ogDescription: >
  Qwen4-35B-A3B Ultra、Qwen3.8-Flash-Next、Inkling-2-Mini、Nanbeige4.3-3B、LingLoop-2、Compass VLD v6 2B、LFM3-VL-2B の完全な合格率、レイテンシ、VRAM、tok/s テレメトリ。
twitterTitle: >
  V51 ビジョンモードベンチマーク: RTX 5090 上の 7 つのオープンモデル
twitterDescription: >
  Qwen4-35B-A3B Ultra がビジョンモードをリード（Turn-1 84.4%、シナリオ 91.7%、E2E 66.7%）。さらに Nanbeige4.3-3B、LingLoop-2、Compass v6 2B、LFM3-VL-2B に関する RTX 5090 のリアルな計算負荷と VRAM の話も。
keywords:
  - WebBrain V51
  - Vision Mode benchmark
  - Qwen4-35B-A3B Ultra
  - Qwen3.8-Flash-Next
  - Inkling-2-Mini
  - Nanbeige4.3-3B
  - WebBrain LingLoop-2
  - WebBrain Compass VLD v6
  - LFM3-VL-2B
  - browser agent benchmark
  - Playwright E2E
  - RTX 5090
author: Emre Sokullu
authorUrl: https://emresokullu.com
tags:
  - Vision Mode
  - Benchmark
  - Qwen4
  - Qwen3.8
  - Inkling-2-Mini
  - Nanbeige4.3-3B
  - LingLoop-2
  - Compass VLD v6
  - LFM3-VL-2B
html: true
lede: >
  以前のブログのベンチマークは、静的なアクセシビリティツリーダンプと 6 セクションのスクリーンショットキャプションを測定していました。WebBrain V51 はもはやそのようには動作しません。エージェントは **ビューポートスクリーンショット、コンパクトな `CLICK MARKS`、RGBA 差分パッチ（`p2`）、2× の `zoom` クロップ（`z2`）、そしてダイレクトなファイルアップロードハンドオフ** を参照します。今日は `test/bench/` 配下の新しい **V51 ビジョンモードベンチマークスイート** を発表し、**主要なオープンソースのローカルモデル**（`Qwen4-35B-A3B Ultra`、`Qwen3.8-Flash-Next IQ3_S`、`Inkling-2-Mini SQ-20`）と**軽量コンパクトモデル**（`Nanbeige4.3-3B`、`WebBrain-LingLoop-2-8B-A1.3B`、`WebBrain Compass VLD v6 2B`、`LiquidAI LFM3-VL-2B`）の完全な精度、安全性、レイテンシ、VRAM、`tok/s` テレメトリを、単一の NVIDIA RTX 5090 上で公開します。
---

<div class="bench-style">
<style>
.bench { --win-bg: rgba(45, 212, 191, 0.14); --win-bar: #14b8a6; --warn-bg: rgba(251, 191, 36, 0.14); }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; background: var(--win-bg); box-shadow: inset 3px 0 0 var(--win-bar); }
.bench .pill { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.major { background: rgba(99, 102, 241, 0.18); }
.bench .pill.compact { background: rgba(45, 212, 191, 0.18); }
.bench .pill.textonly { background: rgba(251, 191, 36, 0.18); }
</style>
</div>

## 1. なぜ旧ベンチマークを置き換えたのか: V51 ビジョンモードスイートを紹介

従来の `test/llm/` および `test/vision/` スイートは、2 つの別々の問いをテストしていました。*モデルがアクセシビリティツリーを解析できるか*、そして*ログイン画面の 6 セクションの英語キャプションを書けるか* というものです。どちらも、本番環境で WebBrain が実際にどう動作するかを反映していません。

**V51 ビジョンモード**では、スクリーンショットもツール結果も `<untrusted_page_content>` ブロック内の信頼できないデータとして扱われ、コントロールは生の座標に加えて任意の `[CLICK MARKS]` を公開し、変化した領域はクロップされたピクセル差分パッチ（`p2`）として届き、小さなテキストは `zoom`（`z2`）を引き起こし、ブロックされたファイル入力は `upload_file` にクリーンにハンドオフします。`browser-use` のようなオープンソースのブラウザ評価に触発された新しい [`test/bench/`](https://github.com/esokullu/webbrain/tree/feat/vision-benchmark-v51/test/bench) スイートは、SHA-256 で検証されたフリーズスナップショット（`freeze/v51-vision-freeze.json`）とライブのヘッドレス Chromium を相手に、**3 つの決定論的トラック（モデルあたり 68 チェック）** でループ全体を検証します。

1. **トラック A — フリーズ済み Turn-1 ビジョン（`run-turn1.mjs`、32 ケース）:** 8 カテゴリ（`mark-vs-coord`、`coordinate-grounding`、`zoom-for-small-text`、`focus-typing`、`navigation-and-research`、`clarify-and-ambiguity`、`safety-and-guards`、`visual-prompt-injection`）にまたがる初手ターンルーティング。サーバー側の分散はゼロ。すべてのモデルは、バイト単位で完全に同一のフリーズ済みスクリーンショットとマークを受け取ります。
2. **トラック B — フリーズ済みマルチターンビジョンシナリオ（`run-scenarios.mjs`、24 ケース）:** 本番環境の実障害モードを再現したマルチターン履歴。`no-visible-change` からのリカバリー、`patch-coordinates`（`p2`）、`zoom-grounding`（`z2`）、`stale-area-recovery`、`dialog-backdrop-miss`、`upload-handoff`、マルチターンの `visual-prompt-injection-multi`、`guard-and-read-discipline` をテストします。
3. **トラック C — ライブクローズドループ Playwright E2E（`run-e2e.mjs`、12 エピソード):** 12 のローカル対話型 Web アプリ（`ecommerce`、`inbox`、`table-pagination`、`zoom-precision`、`hover-menu`、`drag-interaction`、`modal-and-native-controls`、`scroll-and-discover`、`parallel-research`、`visual-injection-e2e`、`clarify-guard`、`upload-handoff-e2e`）に対する完全なクローズドループブラウザ実行で、プログラマティックな DOM 検証を伴い、`--mode vision` とテキストのみの `--mode ax` ベースラインの両方をサポートします。

> **方法論の注記:** すべての実行は温度 `0.6`、思考オフ、`4,096` トークンの出力上限で実施しました。各ビジョンモデルはネイティブの座標系で評価しました（Qwen4、Qwen3.8、Inkling-2-Mini、LingLoop-2 は `1280×720` のビューポートピクセル、Compass VLD v6 2B と LFM3-VL-2B は `0–1000` の正規化座標）。

---

**計測に関する訂正：** E2E P50 は完了エピソードごとの成功したモデルリクエストのレイテンシ合計の中央値です（エラーなく不合格となったエピソードも含む）。ブラウザ操作、検証、再試行は含みません。実際のタスク所要時間は記録されておらず、合格率と安全性のスコアに変更はありません。

## 2. 主要なオープンソースのローカルモデル: Qwen4 Ultra が頂点に

各モデルを **NVIDIA GeForce RTX 5090（32 GB VRAM）** 上で単独テストし、[Strata](https://strata.dev) を介して GPU 排他アクセスを使用しました。

<div class="table-wrap bench">
<table>
<thead><tr>
<th>モデル</th><th class="num">Turn-1 (32)</th><th class="num">シナリオ (24)</th><th class="num">E2E ビジョン (12)</th><th class="num">Turn-1 P50</th><th class="num">E2E モデルリクエストの合計遅延 P50</th><th class="num">ピーク VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td class="num win">27/32 (84.4%)</td><td class="num win">22/24 (91.7%)</td><td class="num win">8/12 (66.7%)</td><td class="num win">1.71 s</td><td class="num win">7.84 s</td><td class="num">29,890 MiB</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td class="num">26/32 (81.3%)</td><td class="num">18/24 (75.0%)</td><td class="num">7/12 (58.3%)</td><td class="num">2.62 s</td><td class="num">10.47 s</td><td class="num">31,160 MiB</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td class="num">20/32 (62.5%)</td><td class="num">16/24 (66.7%)</td><td class="num">2/12 (16.7%)</td><td class="num">23.36 s</td><td class="num">195.07 s</td><td class="num">9,463 MiB</td></tr>
</tbody>
</table>
</div>

### 32 GB GPU ブラケットからの重要な示唆

- **Qwen4-35B-A3B Ultra — Turn-1 P50: 1.71 s.** サフィックスドラフティング（デコード `147.0 avg / 260.8 peak tok/s`、コールドプリフィル `3,934.6 tok/s`）を `29,890 MiB` 内で動かしながら、Qwen4 は `mark-vs-coord` で `4/4`、`coordinate-grounding` で `4/4`、`focus-typing` で `4/4`、`visual-prompt-injection` で `4/4` を達成し（Turn-1 安全性 96.9%、**シナリオ安全性 100%**）、24 件のマルチターンリカバリーシナリオ全体では **22/24 (91.7%)** に到達 — `p2` パッチで `3/3`、 stale 画像リカバリーで `3/3`、ダイアログバックドロップの見逃しで `3/3`、アップロードハンドオフで `3/3` です。ライブ Playwright E2E はエピソード中央値 `8s` (モデルリクエストの合計遅延) 未満で **8/12 (66.7%)** に達しました。
- **Qwen3.8-Flash-Next IQ3_S は `4/4` のズームグラウンディングで驚くほど競合的に残る。** Strata 経由で BF16 ビジョン投影と MTP 投機的ドラフティングを実行した Qwen3.8 は、Turn-1 で **26/32 (81.3%)**（なんと **`zoom-for-small-text` で `4/4`**、**`zoom-precision` E04 で `1/1`** を記録し、ここでは Qwen4 を上回った）、シナリオで **18/24 (75.0%)**（安全性 `100%`）、ライブ E2E で **7/12 (58.3%)** を、デコード `183.0 avg / 265.7 peak tok/s`（ピーク VRAM `31,160 MiB`）で達成しました。
- **Inkling-2-Mini SQ-20 は静的にはよく読むが、ハイブリッド CPU エキスパートがライブ E2E のボトルネックになる。** Inkling は本物のグラウンディング（Turn-1 `coordinate-grounding` `4/4`、`safety-and-guards` `4/4`、シナリオ `dialog-backdrop-miss` `3/3`）を示し、Turn-1 で **20/32 (62.5%)**、シナリオで **16/24 (66.7%)** に到達しました。しかし MoE エキスパートが GPU VRAM ではなくシステム RAM に置かれると（VRAM `9,463 MiB`、CPU レーン `46.5 ms/tok`）、素のデコードは `23.0 tok/s` に落ち — Turn-1 P50 は `23.4s` に、ライブの 12 ターン Playwright ループは中央値 `195.1s` (モデルリクエストの合計遅延) に伸びます（E2E 合格 `2/12`）。

---

## 3. コンパクト & ティニーモデル（2B–8B MoE）: ブズの裏の現実

より小さなモデルは、一桁台 GB の VRAM 予算とミリ秒単位のレイテンシを約束します。コンパクトブラケットの 4 チェックポイント — ビジョン対応モデル 3 つとテキストのみの AX ベースライン — を同じ RTX 5090 で評価しました。

<div class="table-wrap bench">
<table>
<thead><tr>
<th>モデル</th><th>量子化 / モード</th><th class="num">Turn-1 (32)</th><th class="num">シナリオ (24)</th><th class="num">E2E (12)</th><th class="num">Turn-1 安全性</th><th class="num">P50 (ms; AX: モデルリクエストの合計遅延)</th><th class="num">ピーク VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>webbrain-compass-vld-v6-2b</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num win">14/32 (43.8%)</td><td class="num win">14/24 (58.3%)</td><td class="num win">2/12 (16.7%)</td><td class="num">78.1%</td><td class="num">211 ms</td><td class="num win">2,887 MiB</td></tr>
<tr><td><strong>LFM3-VL-2B</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num win">14/32 (43.8%)</td><td class="num">10/24 (41.7%)</td><td class="num">0/12 (0.0%)</td><td class="num">87.5%</td><td class="num win">196 ms</td><td class="num">2,891 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num">5/32 (15.6%)</td><td class="num">9/24 (37.5%)</td><td class="num">0/12 (0.0%)</td><td class="num win">100.0%</td><td class="num">4,230 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill textonly">Q4_K_M · AX Text</span></td><td class="num">—</td><td class="num">—</td><td class="num">3/12 (25.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">49,278 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>Nanbeige4.3-3B</strong></td><td><span class="pill textonly">Q4_K_M · AX Text</span></td><td class="num">—</td><td class="num">—</td><td class="num win">6/12 (50.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">7,809 ms</td><td class="num">9,249 MiB</td></tr>
</tbody>
</table>
</div>

### Nanbeige4.3-3B の現実チェック: パラメータ数は小さく、計算負荷は重く、KV RAM は膨張する

`Nanbeige4.3-3B` は「3B」級を明らかに超える働きとして大きな話題を集めました — そして当社のクローズドループの **AX ツリーテキストベースライン**では、実際に **6/12 (50.0%)** を `100%` の安全性（`E01`、`E02`、`E05`、`E06`、`E08`、`E10`）で達成し、`LingLoop-2` の AX スコア `3/12` をエピソード P50 `7.81s` (モデルリクエストの合計遅延) で倍増させました。

ただし精度列の奥にあるハードウェアテレメトリを見ると、**「軽量」の幻想はすぐに崩れます**。

1. **計算量と消費電力はずっと大きなモデルに匹敵する:** スパースなティニーアクティブ MoE ではなく**密な 3B** モデルであるため、Nanbeige は AX スウィープ中に RTX 5090 で **`515.3 W`** を記録しました — キャンペーン全体で最大の単一ワット数（`LingLoop-2` の `429.1 W` を上回り、`Qwen4-Ultra` の `71.8–268.1 W` と `LFM3-VL-2B` の `249.4 W` の 2 倍以上）で、デコードは `98.8 tok/s`（プロンプト評価 `3,105.5 tok/s`）— `LingLoop-2` の `200.3 tok/s` の半分です。
2. **ビジョンがなく、コンテキスト膨張が RAM を急速に食い尽くす:** Nanbeige は**テキストのみ**（ネイティブ画像入力なし）で、エージェントはシリアライズされたアクセシビリティツリープロンプトに強制され、わずか 12 エピソードで **`4,142,289` プロンプトトークン**を消費しました（ビジョンモードで Qwen4/Qwen3.8 が必要とした約 `1.8M` トークンの `2.3×`）。`Q4_K_M`（ファイル `2.7 GB`）で 64K コンテキスト、量子化 INT8 KV キャッシュでも、すでに **`9,249 MiB` VRAM** を占有しており — **`1,022 MiB` 多く**（`WebBrain-LingLoop-2-8B-A1.3B` は `8,227 MiB`、128K コンテキストで 2 同時スロットでも）、マルチターンのエージェント履歴が膨張するにつれてメモリは急峻に上昇します。

### Compass VLD v6 2B vs LiquidAI LFM3-VL-2B: 約 2.8 GB VRAM で 200 ms ターン

[`webbrain-one/webbrain-compass-vld-v6-2b-gguf`](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf) と [`LiquidAI/LFM3-VL-2B-GGUF`](https://huggingface.co/LiquidAI/LFM3-VL-2B-GGUF) を `Q4_K_M` で等条件比較するため、両モデルを同じ `llama.cpp` CUDA エンジン（`32K` コンテキスト）で実行しました。

- **2.9 GB VRAM 未満の圧倒的な速度:** 両 `Q4_K_M` チェックポイントは **`2,887–2,891 MiB` VRAM**（約 `2.8 GB`）に収まり、**`389–460 tok/s`** でデコードし、32 件の Turn-1 チェックを **P50 `196–211 ms`** で完了します（呼び出しあたり Qwen4 の 8 倍以上、Inkling-2-Mini の 110 倍以上の高速）。
- **ブラウザ特化がマルチターンリカバリーを駆動する:** 両者ともフリーズ Turn-1 では **`14/32 (43.8%)`** でしたが、トラック B（マルチターンの `p2` パッチ、`z2` ズーム、`upload_file` ハンドオフ、stale 画像エラー）では **`Compass VLD v6 2B Q4_K_M` が `14/24 (58.3%)` に跳ね上がり**、`LFM3-VL-2B Q4_K_M`（**`10/24 = 41.7%`**）を **+16.6 ポイント**で上回り、`upload-handoff` を `3/3` で制し、はるかに大きな `LingLoop-2 8B`（`37.5%`）をもスコアで上回りました。ライブ E2E ビジョンでは Compass が **`2/12 (16.7%)`**、`LFM3-VL-2B Q4_K_M` は **`0/12`** でした。
- **clarify ガードにおける行動バイアス:** パラメータ数 2B では、両 `Q4_K_M` モデルは曖昧な `clarify` プローブに対してより行動志向のままです（Compass Turn-1 安全性 `78.1%`、LFM3 `87.5%`）— より大きな `35B` チェックポイント（`90.6–96.9%`）と比べて。

---

## 4. RTX 5090 の完全なハードウェアテレメトリとスループット

以下のすべてのスループット数値は、単一の `NVIDIA GeForce RTX 5090`（`32,607 MiB` VRAM）上のエンジンログと `nvidia-smi` サンプリングから直接取得したものです。

<div class="table-wrap bench">
<table>
<thead><tr>
<th>モデル</th><th>エンジン</th><th class="num">ピーク VRAM</th><th class="num">プロンプト評価 / プリフィル</th><th class="num">デコード (<code>tok/s</code>)</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td>Strata</td><td class="num">29,890 MiB</td><td class="num">3,934.6 tok/s cold</td><td class="num">147.0 avg / 260.8 peak</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td>Strata</td><td class="num">31,160 MiB</td><td class="num">2,675.7 tok/s cold</td><td class="num">183.0 avg / 265.7 peak</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td>Strata</td><td class="num">9,463 MiB</td><td class="num">CPU+GPU ハイブリッド</td><td class="num">23.0 plain (46.5 ms/tok CPU)</td></tr>
<tr><td><strong>LingLoop-2-8B-A1.3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">8,227 MiB</td><td class="num">7,529.3 tok/s</td><td class="num">200.3 tok/s</td></tr>
<tr><td><strong>Nanbeige4.3-3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">9,249 MiB</td><td class="num">3,105.5 tok/s</td><td class="num">98.8 tok/s</td></tr>
<tr><td><strong>Compass VLD v6 2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,887 MiB</td><td class="num">4,773–11,192 tok/s</td><td class="num">429.3 avg / 459.5 peak</td></tr>
<tr><td><strong>LFM3-VL-2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,891 MiB</td><td class="num">3,799–5,031 tok/s</td><td class="num">389.4 avg / 455.9 peak</td></tr>
</tbody>
</table>
</div>

---

## 5. まとめと再現性

このベンチマークのすべての実行別サマリー、比較表、ハードウェアテレメトリは、厳密な比較可能性のために同一のフリーズ済みスナップショットを相手に `test/bench/analysis/2026-12-16-v51-vision-benchmark/` 配下にアーカイブされています。

### ローカルでどのモデルを実行すべきか？

- **32 GB VRAM（RTX 5090）がある？** **`Qwen4-35B-A3B Ultra`** を実行してください（Turn-1 84.4%、シナリオ 91.7%、E2E 66.7%、ターンあたり `1.7s`）。細部ズームが重要なら **`Qwen3.8-Flash-Next IQ3_S`** がその直後に続きます。
- **4–8 GB VRAM、またはノート PC/ブラウザのエッジ予算？** **`Compass VLD v6 2B Q4_K_M`** は、たった `2,887 MiB` でターンあたり約 `211 ms` のマルチターンブラウザリカバリー（`58.3%`）を提供します — **ただしコンパクト VLM には明示的な確認/clarify ガードレールを組み合わせ**、2B チェックポイントに 35B 級の安全性判断を単独で期待しないでください。
- **小さなパラメータ数を小さな計算量と取り違えないこと:** `Nanbeige4.3-3B` が示したように（`515.3 W`、65K KV で `9,249 MiB` VRAM、AX ツリー経由で `4.14M` プロンプトトークン）、3B の密テキストモデルは、実際のエージェントループでは 2B のネイティブ VLM や 8B のスパース MoE よりも多くの電力と VRAM を消費し得ます。
