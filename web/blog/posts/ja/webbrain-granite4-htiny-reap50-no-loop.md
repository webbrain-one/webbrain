---
title: >
  Granite 4.0 H-Tiny にループは不要だった：アクティブパラメータ 1B で実際のブラウザエージェントにおいて Qwen3.5-4B を上回る
slug: webbrain-granite4-htiny-reap50-no-loop
sortOrder: -580
date: 2026-12-24
readTime: 9 min read
description: >
  IBM Granite 4.0 H-Tiny（7B-A1B、Mamba-2 36層 + Attention 4層）が長文 DOM ブラウザ自動化において重み共有の深度ループを必要とするか検証しました。結論は不要でした。ループなしの LoRA SFT とドメイン校正済み REAP-50 エキスパート枝刈りにより、969 ms TTFA で Long-DOM 94.4%（64K で 83.3%）、BFCL v4 72.0%、実 WebBrain ツール精度 47.46% を達成しました。
excerpt: >
  私たちは当初、IBM Granite 4.0 H-Tiny（総パラメータ 7B、アクティブ 1B）のベース Long-DOM グラウンディングスコア 50% を克服するため、深度再帰版となる GraniteLoop の構築を目指しました。対照アブレーション実験により、4層の Attention ハイブリッド構造はボトルネックではなかったことが証明されました。標準的なシングルパス LoRA SFT だけで 2K–32K DOM にて 94.4%、64K にて 83.3%、177 の実 WebBrain ターンで 47.46%（Qwen3.5-4B および LingLoop-2 より 2×–4× 高速）を達成しました。64 エキスパート版（4.23 GB）とドメイン枝刈り済み 32 エキスパート REAP-50 版（2.39 GB）の両モデルを、BF16・LoRA・GGUF 形式で HuggingFace に公開します。
titleTag: >
  WebBrain-Granite-4.0-H-Tiny & REAP-50：ループ不要 - WebBrain ブログ
ogTitle: >
  実ブラウザエージェントに Granite 4.0 H-Tiny のループは不要だった
ogDescription: >
  ループなしの LoRA SFT とドメイン校正済み REAP-50 枝刈りにより、アクティブ 1B の Mamba-2 ハイブリッド MoE を 8 GB GPU 内で動作する 64K ブラウザエージェントへと変貌させた手法。
twitterTitle: >
  ループ不要：WebBrain-Granite-4.0-H-Tiny & REAP-50
twitterDescription: >
  Long-DOM 94.4%、64K で 83.3%、BFCL v4 72.0%、実 WebBrain ツール精度 47.46% を 969 ms TTFA で達成――標準の llama.cpp で動作。BF16、LoRA、GGUF を公開。
keywords:
  - IBM Granite 4.0 H-Tiny
  - GraniteMoeHybrid
  - Mamba-2
  - MoE
  - REAP-50
  - expert pruning
  - browser agent
  - WebBrain
  - GGUF
  - llama.cpp
  - local LLM
tags:
  - Benchmark
  - MoE
  - Release
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

私たちはこのプロジェクトを、**GraniteLoop**――すなわち [IBM Granite 4.0 H-Tiny](https://huggingface.co/ibm-granite/granite-4.0-h-tiny)（総パラメータ 7B、アクティブパラメータ 1B；Mamba-2 36層、Attention 4層、ルーティング MoE エキスパート 64個）の LingLoop 風・重み共有型深度再帰バージョンを構築するつもりで開始しました。Phase 0 のベースラインでは、未調整の Granite は Query-First Long-DOM の 13桁 `ref_id` グラウンディングでわずか **50.0%**（DOM-First で **20.8%**）、64K で **22.2%** という結果に留まりました。これは Attention 層が少なすぎることによる再帰状態圧縮の典型的な症状に見えました。

深度再帰による約 ~50% の速度低下を受け入れ、独自の `llama.cpp` フォークを維持するコストを払う前に、私たちは厳密なループなし対照実験を行いました。**枝刈りキャリブレーションを修正し、シングルパスの Granite に適切な WebBrain SFT を施したらどうなるのか？** 得られた答えは当初の仮説を覆すものでした。4層 Attention の Mamba-2 ハイブリッド構造は一度も壁ではなく、不足していたのはポストトレーニングだったのです。

## 公開モデル（Apache-2.0）

64 エキスパートのフルモデル（**4.23 GB Q4_K_M**）と、WebBrain で校正した 32 エキスパート REAP-50 枝刈りモデル（**2.39 GB Q4_K_M**、32K コンテキストでも 8 GB GPU に余裕で収まるサイズ）の両方を、標準の `llama.cpp` 向けに **BF16 マージ済みチェックポイント**、**LoRA アダプタ（`r=32`）**、および **GGUF 量子化モデル（`Q4_K_M`、`Q5_K_M`、`Q6_K`、`Q8_0`）** として一般公開しています：

| バリアント | BF16 マージ済み | LoRA アダプタ (r=32) | GGUF 量子化 |
| --- | --- | --- | --- |
| **64-Expert Full (7B-A1B)** | [webbrain-granite4-htiny-7b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b) | [webbrain-granite4-htiny-7b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-lora) | [webbrain-granite4-htiny-7b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-gguf) |
| **32-Expert REAP-50 (3.9B-A1B)** | [webbrain-granite4-htiny-reap50-4b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b) | [webbrain-granite4-htiny-reap50-4b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-lora) | [webbrain-granite4-htiny-reap50-4b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-gguf) |

## ベンチマーク結果（データリークなし）

すべてのモデルは同一の RTX 5090 CUDA ハーネス（`llama.cpp` b13361；LingLoop-2 は `llama.cpp-ringloop`）上で評価され、学習・キャリブレーションセットと `bfcl_v4_single_400`、`long_dom_eval`（2K–32K にわたる 72 ケース）、`long_dom_64k_eval`（18 ケース）、`sft-test.jsonl`（ホールドアウトされた 177 の実 WebBrain エピソード）との重複はゼロです：

| モデル | Q4_K_M サイズ | BFCL v4 (400) | Long-DOM QF (2K–32K) | Long-DOM DF (2K–32K) | 64K QF (18) | Real WB ToolAcc (177) | Real WB Ref (34) | Real WB TTFA |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain-Granite-4.0-H-Tiny (64e, v4)** | 4.23 GB | **72.00%** | **94.4%** | 66.7% | **83.3%** | **47.46%** | 20.6% | **969 ms** |
| **WebBrain-Granite-4.0-H-Tiny-REAP50 (32e, v4)** | 2.39 GB | **66.50%** | **95.8%** | 79.2% | **77.8%** | **40.11%** | 14.7% | **1,016 ms** |
| IBM Granite 4.0 H-Tiny Base (64e) | 4.23 GB | 72.75% | 50.0% | 20.8% | 22.2% | 31.07% | 8.8% | 1,058 ms |
| AMD Math-REAP-50 (32e, no SFT) | 2.39 GB | 58.50% | 29.2% | 12.5% | — | — | — | — |
| WebBrain-REAP-50 `sum` (32e, zero-shot) | 2.39 GB | 66.50% | 50.0% | — | — | — | — | — |
| Qwen3.5-4B (no-thinking, ref) | 2.62 GB | 75.50% | 98.6% | 77.8% | 61.1%* | 39.55% | 44.1% | 1,985 ms |
| WebBrain-LingLoop-2 (8B-A1.3B, ref) | 4.85 GB | 70.00% | 65.3% | 66.7% | — | 28.81% | 26.5% | 3,936 ms |

\*まったく同じ 172K 文字の 64K DOM プロンプトに対し、13桁の `ref_id` 文字列のグループ化の違いにより、Granite のトークナイザは **63,476 トークン** を生成する一方、Qwen3.5-4B は **87,104 トークン（+37.3%）** を生成します。88K コンテキスト上限では、Qwen3.5-4B は 11/18 のプロンプトしか収まらず（11/11 正解、TTFA 6.93 s）、Granite は全 18/18 ケースを **3.86–4.06 s** TTFA で処理しました。

## 実際に機能したこと（そして失敗したこと）

### 1. GraniteLoop が中止された理由

私たちの対照 `v1` 実験（4K トークン上限でわずか 1,181 サンプル、RTX 5090 で 15.8 分間の学習）において、**ループなし**の Granite は Query-First Long-DOM で **50.0% → 95.8%**（`8K=100%`、`16K=100%`、`32K=88.9%`）、DOM-First で **20.8% → 84.7%** へと急上昇し、ID のハルシネーションゼロで Qwen3.5-4B（77.8%）と LingLoop-2（66.7%）の双方を上回りました。この結果により Go/No-Go ゲートは即座に決着しました。深度再帰は推論速度を 2× 遅くし、カスタムエンジンの保守を強いるだけだったのです。

### 2. キャリブレーションデータと顕著性数式が REAP-50 の成否を分ける理由

AMD が公開している `granite-4.0-h-tiny-reap-50-llmcompressor` チェックポイントは、128 件の数学サンプルを用いて 64 エキスパートを 32 個に枝刈りしています。ブラウザタスクにおいては、これが BFCL で **-14.25 pp**（`72.75% → 58.50%`）、Query-First Long-DOM で **-20.8 pp**（`50.0% → 29.2%`）の低下を引き起こします。

私たちは 160 件の WebBrain、重複しない Long-DOM、および汎用関数呼び出しトレース（195.8K トークン）に対する単一フォワードパスで REAP-50 を再校正し、学習前の段階で 3 種類の顕著性（saliency）数式を比較しました：

- **`mean`（公式 REAP 平均）：** BFCL 60.50%、Long-DOM QF 34.7%。
- **`asst`（アシスタント/ツール呼び出し重み付け）：** BFCL は **69.50%**（AMD 比 +11.0 pp）に達しましたが、長いプロンプトの読み取りを担うエキスパートが枝刈りされたため、32K Long-DOM は 5.6% に崩壊しました。
- **`sum`（頻度重み付き活性化ノルム）：** BFCL **66.50%**（AMD 比 +8.0 pp）かつ **Long-DOM QF 50.0%**――50% 枝刈り時でも**グラウンディング損失ゼロ**（`16K=50.0%`、`32K=44.4%`）を達成しました。AMD のマスクとの層ごとの平均 Jaccard 重複率はわずか **0.472**（1層あたり ~11.5 個の異なるエキスパート）です。

さらに優れた点として、Q4_K/Q6_K GGUF ブロックはエキスパート境界を絶対に跨がないことを確認できたため、任意の 64 エキスパート Granite GGUF を正確な 2.39 GB の 32 エキスパートモデルへスライスする処理は CPU 上で **~20 秒** で完了します。

### 3. 2つの微妙な学習バグの修正（`v1 → v2 → v3 → v4`）

- **`v1` における BFCL 低下（-6.25 pp）：** 行レベルの監査により、純減の 80% が **0-call 無関係判定** と **2–4 並列ツール呼び出し** の不足に起因することが判明しました。非 BFCL の単一・並列・棄権サンプルをバランスよく追加したことで、BFCL は即座に回復しました（`v2: 71.75%`、`v3: 75.00%`）。
- **`v1–v3` における実 WebBrain `ref_id` の切り捨て：** 177 のホールドアウト実エピソードにおいて、`v3` はツール精度で Qwen3.5-4B を上回ったものの（`41.24%` vs `39.55%`）、正確な `ref_id` グラウンディングで遅れをとりました（`11.8%`）。監査の結果、2つの原因が明らかになりました。以前のコンテキストトリマーが正解の `ref_id` を含む `<tool_response>` ターンを落としてしまうことがあった点と、6 ツール構成のコンパクトなメニューが本番環境の 46–50 ツールメニューに対して分布シフトを起こしていた点です。`v4`（`2,834` サンプル、`max_seq=10,240`）では、すべてのプロンプトに正解の `ref_id` 観測結果が必ず残るように厳密に保証し、実エピソードの 35% で 46–50 ツールの完全メニューを提示した結果、**64e `v4` はツール精度 47.46%（ベース比 +16.4 pp）、ref 完全一致 20.6%、64K で 83.3%** に到達しました。

## Triton による 393× 高速な Mamba-2 学習

標準状態の HuggingFace `transformers 4.57` に含まれる素朴な `GraniteMoeHybridMambaLayer.torch_forward` は 6D の fp32 テンソルを実体化するため、RTX 5090 上でわずか 1,024 トークンの 1回のフォワードパスに **67.5 秒と 28.4 GB の VRAM** を要していました。初期状態を持たない Mamba-2 SSD はスカラーゲート付き線形アテンション（`chunk_simple_gla(q=C, k=B, v=x*dt, g=A*dt, scale=1.0)`）と数学的に等価であるため、`torch_forward` に `fla-core` の融合 Triton カーネルをパッチ適用したところ、`L=1024` のフォワード時間は **172 ms** まで短縮されました（素朴なフォワードおよびバックワード勾配との差は bf16 相対 L2 誤差 0.4–0.7% 以内）。これに MoE エキスパート用の `torch._grouped_mm` と `logits_to_keep` によるアシスタント部分のみの `lm_head` 射影を組み合わせることで、`max_seq=10,240` のフル LoRA 学習を余裕をもって **18 GB VRAM** 未満に収めました。

## 旧世代 8 GB GPU での動作（Polaris Vulkan に関する注記）

2016年製の **AMD Radeon Pro WX 5100（8 GB、Windows Vulkan）** 上で 34K コンテキストにて検証した結果：

- **Qwen3.5-4B（2.62 GB）** と **LingLoop-v1（5.13 GB）** はいずれも 16K プリフィルでタイムアウト（`>600 s`）しました。
- **Granite REAP-50（2.39 GB）** は **5.35 GB VRAM** 内で 100% GPU 上で動作し、**32K** まで一貫して **146.7–175.3 tok/s のプリフィル** と **10.0–10.3 tok/s のデコード** を維持しました。

ハードウェア上の注意点として、旧世代の **AMD Polaris（GCN 4.0）** では Vulkan の `ssm_scan` シェーダーに競合状態（race condition）があり、Granite ハイブリッドモデルで断続的に `'GGGG...'` の反復出力が発生します（未調整の IBM ベースチェックポイントでも再現）。`<2 MB` に満たない SSM のスカラー／畳み込みテンソルだけを CPU にオフロードすることでこの問題は 100% 解消され（4/4 完全一致、破損 0）、**90–100 tok/s のプリフィル** を維持できます：

```bash
llama-server -m webbrain-granite4-htiny-reap50-4b-a1b-Q4_K_M.gguf \
  -ngl 99 -c 32768 --jinja -fa on \
  -ot ssm_a=CPU -ot ssm_conv1d=CPU -ot ssm_dt=CPU -ot ssm_d=CPU
```

NVIDIA CUDA、Apple Metal、および新しい AMD RDNA Vulkan ドライバでは、`-ot` フラグなしで標準のフル GPU オフロードを実行してください：

```bash
llama-server -m webbrain-granite4-htiny-7b-a1b-Q4_K_M.gguf \
  --host 127.0.0.1 --port 8080 -ngl 99 -c 65536 --jinja -fa on
```

## 残る課題と次のステップ

49 ツールを用いた実マルチターンで JSON エスケープされた `pageContent` ターンにおいては、正確な `ref_id` のコピーで依然として Qwen3.5-4B がリードしています（`44.1%` vs `20.6%`）。これは主に、単一の `sft-train.jsonl` エピソードセットの 10K トークン未満に含まれる検証可能な `ref_id` 行がわずか ~434 件程度である状況下では、ノイズの多い JSON エスケープを跨いで生の数字をコピーする能力において密な Attention が有利なためです。検証済みマルチターン `ref_id` トレースの拡充（および `dpo-train.jsonl` を用いた DPO 選好アライメント）が次の明確な打ち手であり――その際も完全にループは不要です。
