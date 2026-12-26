---
title: >
  Nemotron-Labs Cascade-3 30B-A3B：NVIDIAのオープンなエージェントコーディングMoEについにGGUF量子化が登場
slug: nemotron-cascade-3-30b-a3b
sortOrder: -560
date: 2026-12-23
readTime: 8 min read
description: >
  NVIDIAは2026年12月18日にNemotron-Labs Cascade-3 30B-A3Bをリリースしました。アクティブパラメータ3Bの30B MambaハイブリッドMoEで、Cascade RLによりエージェントコーディング向けに事後学習され、現在は約16.7 GiBからのGGUF量子化モデルも利用可能です。SWE-bench Verified 75.7、Terminal-Bench 2.1 85.3を記録していますが、現時点ではすべてベンダー公表値です。
excerpt: >
  Cascade-3はNVIDIAの第3世代オープンエージェントコーディングモデルです。31.6BのNemotron-Hハイブリッド（Mamba 23層、MoE 23層、アテンション6層）にアクティブパラメータ3Bを備え、約100万件のコーディングおよびターミナル環境で学習されています。3BアクティブでTerminal-Bench 2.1においてQwen4-35B-A3Bに並び、SWE-bench Verifiedで75.7を達成。97個の量子化リポジトリによりついにローカル実行が可能となり、約24.7 GBのQ4_K_Mが32 GBカードまたは16 GB×2構成に収まります。
titleTag: >
  Nemotron-Labs Cascade-3 30B-A3B アーキテクチャ解説 - WebBrain ブログ
ogTitle: >
  Nemotron-Labs Cascade-3 30B-A3B：NVIDIAのオープンなエージェントコーディングMoE
ogDescription: >
  NVIDIAの30B-A3B Nemotron-Hハイブリッドコーディングモデルのアーキテクチャ、Cascade RL学習、ベンダーベンチマーク、GGUF量子化サイズ、ローカルハードウェア適合性。
twitterTitle: >
  Cascade-3 30B-A3B：エージェントコーディングMoE、GGUF量子化が利用可能に
twitterDescription: >
  アクティブパラメータ3Bの31.6B MambaハイブリッドMoE：SWE-bench Verified 75.7、Terminal-Bench 2.1 85.3（ベンダー公表値）。97個の量子化リポジトリ、Q4_K_Mは約24.7 GB。
keywords:
  - Nemotron-Labs Cascade-3
  - NVIDIA Nemotron
  - 30B-A3B
  - MoE
  - Mamba
  - Nemotron-H
  - agentic coding
  - SWE-bench
  - Terminal-Bench
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
  - MoE
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

NVIDIAは2026年12月18日に[Nemotron-Labs Cascade-3 30B-A3B](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B)をリリースしました。これは私たちが12月21日のスキャンで注目しつつも見送らざるを得なかったエージェントコーディングモデルです。当時はGGUF量子化版が存在しなかったためです。今週その状況が変わりました。現在このモデルにはQ2_K（約16.7 GiB）からQ8_0まで97個の量子化リポジトリが存在し、最近のllama.cppビルドには実行に必要な`nemotron_h` MoEサポートが組み込まれています。オープンライセンスの3Bアクティブパラメータ・コーディングモデルとして、ローカル推論の有力候補として単独で取り上げる価値があります。

## Cascade-3の正体

[モデルカード](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B)によると、これはアクティブパラメータ約3Bのオープンな30B Mixture-of-Expertsモデルであり、Nemotron-Cascade 2と同じベースモデルである[NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16)から事後学習されています。事後学習レシピはCascade RLとマルチドメイン・オンポリシー蒸留（MOPD）の組み合わせで、ソフトウェアエンジニアリング、ターミナル操作、フロントエンド開発、サイバーセキュリティ、3D制作にわたる約100万件の環境とタスクに適用されています。ライセンスは[OpenMDW License Agreement v1.1](https://openmdw.ai/license/1-1/)で、寛容ではあるもののApache/MITではなく、以前取り上げたNemotron 3.5 Decisionモデルと同系列の「NVIDIA条件付きオープンウェイト」として扱うのが適切です。

## アーキテクチャ：MambaハイブリッドMoE

アーキテクチャ文字列は`NemotronHForCausalLM`（`nemotron_h`）で、モデルカード記載の数値は非常に具体的です。

| プロパティ | 値 |
| --- | --- |
| 総パラメータ数 | 31,577,937,344（約31.6B） |
| アクティブパラメータ数 | 約3B（A3B表記の由来） |
| 層数 | 52層：Mamba 23層、MoE 23層、アテンション 6層 |
| 隠れ次元 | 2,688 |
| ルーテッドエキスパート | 128個（トークンあたり6個選択）＋ 共有エキスパート1個 |
| アテンションヘッド / KVヘッド | 32 / 2（GQA） |
| 語彙数 | 131,072 |
| 設定上のコンテキスト上限 | 1,048,576トークン |

ローカル運用で重要になる構造上の特徴が2つあります。第1に、23個のMamba-2層、23個のMoE層、わずか6個のアテンション層という層構成がNemotron-Hハイブリッドパターンであり、大半の層がKVキャッシュを持たず、6個のアテンション層もKVヘッドが2つしかないため、長いコンテキストでもコストが低く抑えられます。第2に、128個のルーテッドエキスパートからトークンごとに6個＋共有1個を有効化するため、重み自体は31.6Bあっても1トークンあたりの計算量はA3B相当にとどまります。支払うのはFLOPsではなくメモリ容量です。

チャットテンプレートはデフォルトで思考モード付きのChatML（`enable_thinking=True`）であり、空の推論ブロックでアシスタントターンを開始するinstructモードも備えています。マルチターン会話では`truncate_history_thinking=True`を渡さない限り以前の思考履歴が保持されます。ツール呼び出しはQwen3-Coder XML形式を採用しているため、vLLMの`--tool-call-parser qwen3_coder`と同梱の`nano_v3`推論パーサで両方に対応できます。

## ベンチマーク：強力だがすべてベンダー公表値

mini-swe-agentハーネス（temperature 1.0、top_p 0.95）で計測されたモデルカードの見出し表は以下のとおりです。

| ベンチマーク | Cascade-3 30B-A3B | Qwen4 35B-A3B | Muse Glimmer-30B | Inkling2 Mini 26B-A5B |
| --- | ---: | ---: | ---: | ---: |
| SWE-bench Verified | 75.7 | — | 76.0 | 79.2 |
| SWE Multilingual | 73.1 | — | 66.9 | 73.7 |
| SWE Pro V1 | 59.4 | 61.7 | 51.2 | — |
| SWE Pro V2 | 95.3 | — | — | — |
| DeepSWE v1.1 | 55.4 | 61.8 | — | 48.2 |
| Terminal-Bench 2.1 | 85.3 | 85.7 | 51.7 | 71.6 |
| Terminal-Bench 4.0 | 19.1 | 19.9 | — | 5.6 |
| NL2Repo | 55.6 | 51.7 | — | — |
| CyberGym | 74.5 | 38.5 | — | — |
| BrowseComp | 70.5 | 66.0 | — | — |
| Tau3 | 72.9 | 67.2 | — | — |
| AIME26 | 93.8 | 92.7 | 94.7 | — |
| GPQA-Diamond | 84.8 | 86.0 | 83.5 | — |
| HLE (no tool) | 15.4 | 21.4 | 22.0 | — |

率直に評価すると、Cascade-3はわずか3Bのアクティブパラメータで、エージェント系項目の大半においてQwen4-35B-A3Bと同等以上（Terminal-Bench 2.1は85.3対85.7で互角、NL2RepoとCyberGymでは明確に勝利、DeepSWEとHLEでは敗北）の結果を出しています。ブラウザエージェントの開発者が最も注目すべきはBrowseComp 70.5とTau3 72.9であり、これらはコードだけでなく汎用的なWeb／ツール利用のベンチマークです。

**ただし、独立した計測結果はまだありません。** 上記のスコアはすべてNVIDIA自身のハーネスによるものであり、[Tokenstromの分析](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/)でもArtificial Analysisがまだスコアを掲載していないことが確認されています。テクニカルレポートもまだ公開されていないため、誰かが再実験するまではベンダーの主張として扱うべきです。WebBrainでもプランナーとして信頼する前に独自のハーネスでベンチマークする必要があります。

## 量子化：97個のリポジトリがあり、32 GBに収まるサイズ感

前回のスキャンで見送った理由 — GGUFがないこと — は解消されました。[モデルツリー](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B)には97個の量子化版が並んでおり、最も利用されているのは[bartowski版](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF)と[mradermacher版](https://huggingface.co/mradermacher/Nemotron-Labs-Cascade-3-30B-A3B-GGUF)です。代表的なサイズ（bartowski、10進GB表記）は次のとおりです。

| 量子化 | サイズ |
| --- | ---: |
| IQ2_XXS | 18.1 GB |
| Q3_K_S | 18.2 GB |
| Q4_0 | 18.3 GB |
| Q4_K_M | 24.7 GB |
| Q5_K_M | 26.2 GB |
| Q6_K | 33.6 GB |
| Q8_0 | 33.6 GB |

下限に注意が必要です。総パラメータ数31.6Bは実数であるため、IQ2_XXSでも約18 GBあります。つまりメモリ消費が大きく、計算量が軽いモデルです。私たちの基準ハードウェアに当てはめると次のようになります。

- **RTX 5060 Ti / 4060 Ti 16 GB（シングルカード）：** カード上に丸ごと収まる量子化はありません。約16.7〜18.2 GiBのQ2_K/Q3_K_SではエキスパートテンソルのCPUオフロードが必要です。ただしアクティブパラメータが3Bなので、オフロードを伴うMoE推論でも十分に実用的です — 重みの大部分はエキスパートであり、ホットパスは小さいためです。
- **Intel Arc Pro B70 32 GB：** Q4_K_M（約24.7 GB）がコンテキスト用の余裕を残して収まります。シングルカードでの自然な居場所と言えます。
- **16 GB×2構成（合計32 GB）：** Q4_K_Mを両カードにきれいに分割できます。

**OpenRouter：** 未掲載 — 2026年12月23日に[models API](https://openrouter.ai/api/v1/models)を確認したところCascade-3のエントリは存在しないため、実行手段はローカルまたはセルフホストのvLLMに限られます。

llama.cppでは`nemotron_h` MoEを認識するビルドが必要です。量子化リポジトリは2026年12月中旬以降のビルドでテストされており（例としてJpluetheのリポジトリはllama.cpp `59b7165`を記載）、LM StudioやOllamaなどに同梱された古いビルドでは対応していない場合があります。vLLMのサポートは`vllm>=0.25.1`から公式に対応しており、`nano_v3`推論パーサプラグインを使用します。

## WebBrainの文脈

Cascade-3はコーディングエージェントおよびターミナルエージェントのニッチを正面から狙ったモデルですが、BrowseCompとTau3のスコアを踏まえると、**汎用プランナー候補**としても有望に見えます。エージェント向けのツール利用学習、思考／インストラクト両モード、そしてコンシューマー向けハードウェアでもレイテンシを現実的に保つ3Bアクティブのデコードパスを備えているためです。Mambaハイブリッド設計も興味深い賭けです。もしこれらの層が実運用でも1MコンテキストまでスケールするというNVIDIAの主張が成り立つなら、密な30Bモデルを阻むKVキャッシュの壁にぶつかることなく、長いブラウジング履歴を保持できるローカルプランナーが実現します。

注意点は最近のNVIDIA製オープンリリースと同じです。OpenMDW-1.1は標準的なパーミッシブライセンスではなく、ベンチマークはすべてベンダー公表値であり、独立検証コミュニティの評価もまだ追いついていません。テクニカルレポートとサードパーティによるSWE-benchの再検証に注目しましょう。もし独立ハーネスが3BアクティブでSWE-bench Verified 75.7に近い数字を再現できれば、これがローカル・エージェントコーディングの標準モデルになります。それまでは「強力なベンダー主張、ついにローカル実行が可能に」という段階であり、32 GBカード向けに量子化モデルをダウンロードして試す価値はあるものの、プランナーを移行する段階ではありません。

**リンク：** [モデルカード](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) · [NVIDIAリサーチブログ](https://research.nvidia.com/labs/nemotron/nemotron-cascade-3/) · [bartowski GGUF](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) · [Tokenstrom分析](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/)
