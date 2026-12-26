---
title: >
  WebBrain Compass Tiny v2：小型モデルでツールルーティングがより鋭く
slug: webbrain-compass-v2
sortOrder: -283
date: 2026-09-10
readTime: 2 min read
description: >
  MiniCPM5-2B ベースのツールルーティングモデル、WebBrain Compass Tiny v2 を紹介します。統合 BF16 の結果を、より大きな参照モデルを含む他の 11 モデルと比較します。
excerpt: >
  MiniCPM5-2B を基盤に、Compass Tiny v2 は 89 のシナリオ中、完全一致アクション 16 件、ツールファミリー一致 41 件を達成しました。WebBrain 統合に向けた有望な一歩です。
titleTag: >
  WebBrain Compass Tiny v2：MiniCPM5 ベースのツールルーティング - WebBrain ブログ
ogTitle: >
  WebBrain Compass Tiny v2 を紹介します
ogDescription: >
  小型で専門的なツールルーティングモデル：Compact ルーティングベンチマークで完全一致アクション 16/89、ツールファミリー一致 41/89。
author: Emre Sokullu
authorUrl: https://emresokullu.com
keywords:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
  - tool calling
  - browser agent benchmark
  - local AI
tags:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
html: true
lede: >
  **WebBrain Compass Tiny v2 を紹介します**。WebBrain のブラウザツールとその引数を選択するための新しい小型モデルです。MiniCPM5-2B を基盤に構築され、ベースモデルに対してルーティング性能で大幅な改善を示しています。実行時検証とリリースチェックを前提に、近く WebBrain に組み込む予定です。
---

## 対象を絞ったアップグレード

Compass Tiny v2 は [OpenBMB の MiniCPM5-2B](https://huggingface.co/openbmb/MiniCPM5-2B) を LoRA でファインチューニングしたモデルで、パラメータ数は約 2.6B です。レビュー済みの 7,311 件で 1 エポック学習し、213 件は検証用に保持しました。役割は専門的なツールルーティングであり、汎用プランナーの代わりではありません。

個別に検証したベースモデルとの比較では、統合 BF16 モデルは**完全一致アクションが 9 から 16**、**ツールファミリー一致が 21 から 41** に向上しました。構造化呼び出しのカバレッジは 100 中 96 から 94 にわずかに低下しています。

## 1 つの比較表に全モデル

厳密な完全一致アクション、次に緩い一致の順で並べています。より大きな Qwen モデルは参照点として含めています。両方のバー列は同じ 0–89 のスケールを使用しています。

<figure class="compass-comparison" aria-labelledby="compass-chart-caption">
<style>
.compass-comparison { margin: 24px 0; }
.compass-comparison .chart-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: 10px; }
.compass-comparison .chart-scroll:focus-visible { outline: 2px solid var(--accent2); outline-offset: 4px; }
.compass-comparison table { min-width: 900px; margin: 0; font-variant-numeric: tabular-nums; }
.compass-comparison th, .compass-comparison td { vertical-align: middle; padding: 12px 10px; }
.compass-comparison thead th { text-transform: none; line-height: 1.4; font-size: 12px; }
.compass-comparison tbody th { color: var(--text); font-size: 13px; font-weight: 500; text-transform: none; background: transparent; min-width: 208px; }
.compass-comparison tbody tr:last-child > * { border-bottom: 0; }
.compass-comparison td { font-size: 13px; white-space: nowrap; }
.compass-comparison .compass > * { background: color-mix(in srgb, var(--accent) 14%, transparent); }
.compass-comparison .compass th { font-weight: 750; border-left: 3px solid var(--accent2); }
.compass-comparison .base th { border-left: 3px solid var(--text-dim); }
.compass-comparison small { display: block; font-size: 11px; font-weight: 400; color: var(--text-dim); margin-top: 3px; }
.compass-comparison .denom { color: var(--text-dim); font-weight: 400; }
.compass-comparison .score { position: relative; display: block; width: 150px; height: 28px; background: var(--tint-soft-2); }
.compass-comparison .score i { display: block; position: absolute; inset: 0 auto 0 0; background: color-mix(in srgb, var(--accent2) 30%, transparent); border-right: 2px solid var(--accent2); }
.compass-comparison .score.loose i { background: color-mix(in srgb, #249ca3 24%, transparent); border-color: #249ca3; }
.compass-comparison .score b { position: relative; display: block; padding: 3px 8px; color: var(--text); font-weight: 600; }
.compass-comparison figcaption { color: var(--text-dim); font-size: 12px; line-height: 1.6; margin-top: 12px; }
@media (min-width: 1140px) { .compass-comparison { width: 1060px; margin-left: calc((100% - 1060px) / 2); } }
</style>
<div class="chart-scroll" role="region" tabindex="0" aria-label="モデル比較チャート。横スクロールで全列を表示できます">
<table>
<thead><tr><th scope="col">モデル</th><th scope="col">パラメータ</th><th scope="col">構造化呼び出し</th><th scope="col">厳密：完全一致アクション</th><th scope="col">緩い：ツールファミリー一致</th><th scope="col">緩い一致率</th></tr></thead>
<tbody>
<tr><th scope="row">Qwen3.8-27B</th><td>27B</td><td>99<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:19.1011%"></i><b>17<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:43.8202%"></i><b>39<span class="denom"> / 89</span></b></span></td><td>43.8%</td></tr>
<tr class="compass"><th scope="row">WebBrain Compass Tiny v2<small>統合 BF16 · 新規</small></th><td>~2.6B</td><td>94<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:46.0674%"></i><b>41<span class="denom"> / 89</span></b></span></td><td>46.1%</td></tr>
<tr><th scope="row">Qwen3.5-4B</th><td>4B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:40.4494%"></i><b>36<span class="denom"> / 89</span></b></span></td><td>40.4%</td></tr>
<tr><th scope="row">Gemma 4 E4B</th><td>7.5B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:48.3146%"></i><b>43<span class="denom"> / 89</span></b></span></td><td>48.3%</td></tr>
<tr><th scope="row">Qwen3.6-35B-A3B</th><td>35B A3B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">Nanbeige4.2-3B</th><td>4.2B（公表値）</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:14.6067%"></i><b>13<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:41.5730%"></i><b>37<span class="denom"> / 89</span></b></span></td><td>41.6%</td></tr>
<tr><th scope="row">Gemma 4 12B QAT</th><td>12B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:13.4831%"></i><b>12<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
<tr><th scope="row">Qwen3.5-2B</th><td>2B</td><td>92<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:12.3596%"></i><b>11<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:31.4607%"></i><b>28<span class="denom"> / 89</span></b></span></td><td>31.5%</td></tr>
<tr class="base"><th scope="row">MiniCPM5-2B base<small>Compass Tiny v2 のベース</small></th><td>~2.6B</td><td>96<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:10.1124%"></i><b>9<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:23.5955%"></i><b>21<span class="denom"> / 89</span></b></span></td><td>23.6%</td></tr>
<tr><th scope="row">Gemma 4 E2B</th><td>4.6B</td><td>74<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:8.9888%"></i><b>8<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:50.5618%"></i><b>45<span class="denom"> / 89</span></b></span></td><td>50.6%</td></tr>
<tr><th scope="row">WebBrain Compass Tiny v1</th><td>2.6B</td><td>81<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">LFM2.5-2.6B base</th><td>2.6B</td><td>80<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
</tbody>
</table>
</div>
<figcaption id="compass-chart-caption">ファーストターンのプロンプト 100 件、採点対象のネクストアクションシナリオ 89 件。厳密評価は参照ツールと引数の一致を要求します。緩い評価では名前のみの一致や等価なターミナルテキストも加点します。構造化呼び出しは形式を測るもので、正しさではありません。バーは実行済みのブラウザタスク成功ではなく件数を示します。狭い画面ではチャートを横にスクロールしてください。</figcaption>
</figure>

Compass Tiny v2 はこれらの実行では Qwen3.8-27B に完全一致 1 件及ばず、ツールファミリー一致では 2 件上回っています——パラメータ数が約 10 分の 1 での有望な結果であり、汎用的に 27B 級の実力を主張するものではありません。

## 今後の予定

[BF16 研究プレビュー](https://huggingface.co/webbrain-one/webbrain-compass-tiny-v2)は Hugging Face 上で非公開です。ONNX 互換性の作業が進行中で、統合は計画段階であり未提供です。実行時チェックと学習データのライセンス確認が前提条件として残っています。

結果は、[過去の比較](/blog/compact-tool-routing-models-compared)、著者による別検証の MiniCPM5 ベース実行、Compass Tiny v2 の[統合 BF16 実行と保存済み結果](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/webbrain-compass-v2-bf16-20260910.md)を組み合わせたものです。バックエンドや精度が異なるため、制御された速度比較ではありません。ブラウザ操作は実行していません。Compass Tiny v2 は不正な XML 応答を 1 件残しており、従来のアダプタ相対の緩い一致目標（41 対 43）を未達のため、実験的な位置づけのままです。

タグ: #WebBrain #CompassTinyV2 #MiniCPM5 #ToolCalling #LocalAI
