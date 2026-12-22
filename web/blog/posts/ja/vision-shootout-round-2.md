---
title: >
  第2ラウンド: Nemotron Omni 30B vs Qwen 3.6 — 安い画像トークンは校正済み不確実性に勝てるか?
slug: vision-shootout-round-2
sortOrder: 70
date: 2026-04-29
readTime: 8 min read
description: >
  ブラウザエージェント向けの視覚モデルベンチマーク第2ラウンド。NVIDIA の Nemotron Omni 30B-A3B-Reasoning と密な Qwen 3.6-27B が参入し、その一方は画像あたり 17% 安い。実際のブラウザエージェントのワークロードで何が変わり、何が変わらないかを測定する。
excerpt: >
  ブラウザエージェント向けの視覚モデルベンチマーク第2ラウンド。NVIDIA の Nemotron Omni 30B-A3B-Reasoning は画像あたり 17% 安く、Qwen 3.6-35B-A3B よりも入力の分類が優れている — しかし校正済み不確実性で敗北し、英語のみだ。さらに密な Qwen 3.6-27B との直接対決が、セルフホストの視覚処理に MoE が正しいアーキテクチャである理由を説明する。
titleTag: >
  第2ラウンド: Nemotron Omni 30B vs Qwen 3.6 — 安い画像トークンは校正済み不確実性に勝てるか? - WebBrain ブログ
ogTitle: >
  第2ラウンド: Nemotron Omni 30B vs Qwen 3.6 — ブラウザエージェント向けの視覚モデル対決
ogDescription: >
  NVIDIA の Nemotron Omni 30B は画像あたり 17% 安く、入力の分類も優れている — しかしブラウザエージェントにとって最も重要な一点で敗北する。さらに: 非英語ユーザーにはどのモデルが勝つのか。
twitterTitle: >
  第2ラウンド: Nemotron Omni 30B vs Qwen 3.6 視覚モデル対決
twitterDescription: >
  安い画像トークン vs 校正済み不確実性 — そして勝者を決定づける多言語の落とし穴。
keywords:
  - Nemotron Omni 30B
  - Qwen 3.6 35B
  - Qwen 3.6 27B
  - vision model benchmark
  - browser agent
  - MoE vision model
  - calibrated uncertainty
  - vision encoder cost
  - NVFP4
  - llama.cpp
  - vLLM
  - A3B reasoning model
tags:
  - Nemotron Omni 30B
  - Qwen 3.6 35B
  - Qwen 3.6 27B
html: true
lede: >
  先週、[4WAY の視覚モデル対決](/blog/vision-model-shootout)を実施し、Qwen 3.6 35B-A3B が勝利を収めた。以降、2 つの新規候補が現れた: NVIDIA の **Nemotron Omni 30B-A3B-Reasoning** と、同じモデルファミリー内で密と MoE を比較するための密な **Qwen 3.6-27B** だ。Nemotron には Qwen に対する本物の勝利が 2 つある — そして大きく負ける 3 つ目の軸もある。さらに、ベンチマークに触れることなくほとんどの読者にとってこのラウンドの勝者を決定づける多言語の落とし穴がある。
---

## セットアップ(おさらい)

同じプローブ(リポジトリ内の `test/vision-probe.mjs`)、同じプロンプト(WebBrain のビジョンサブコールが使う 6 セクションの構造化キャプション)、同じ画像(フォーカスされたパスワードフィールド、赤いエラーボーダー、そしてドロップダウンのアフォーダンスを備えた小さなメールチップを含む Google サインイン画面)。このプローブは、当社の拡張機能のビジョンサブコールが送るものそのままのシステムプロンプト、ユーザーメッセージ、パラメータを、任意の OpenAI 互換エンドポイントに対して送信する。

第1ラウンドを見逃した方へ: 私たちは Gemma 4-E2B、Gemma 4-31B、Qwen 3.5-27B、Qwen 3.6-35B-A3B をテストした。最大の発見は、Qwen 3.6 の MoE バリアントがすべての軸で密な 27B に勝ったことだ — 同じ VRAM で、より良い品質、より低い遅延。[第1ラウンドはこちら](/blog/vision-model-shootout)。この記事はその上に 2 つのモデルを追加する。

## 推論抑制の寄り道、そして数値へ

Nemotron に対する最初のテスト: **18.4 秒**。195 の補完トークンを生成する 30B-A3B としては、これはおかしい。プローブは `chat_template_kwargs.enable_thinking: false` — Qwen スタイルのゲート — を設定するが、Nemotron は代わりに `think: false` を使うため、私たちのフラグは無視されていた。モデルは構造化キャプションを出力する前に静かに推論していた。

両方のキーを追加すると(`enable_thinking: false` AND `think: false` — サーバーは未知の kwargs を無視するので、両方入れるのは無害だ)、**12.0 秒**まで下がった。NVIDIA のドキュメントに従い、システムプロンプトのプレフィックスとして `/no_think` も試したが、kwarg に加えて効果はほぼなかった。リポジトリ内のプローブは現在 3 つのキーすべて(`enable_thinking`、`think`、DeepSeek ファミリー向けの `thinking`)を送信しており、将来の推論モデルが手動の手術なしに正しく振る舞う可能性を高めている。

ゲートを正しく設定すると、比較は待ち時間ではなくキャプションの品質の話になった。ここで興味深い点が出てきた。

## Nemotron が優れている 2 点

### 1. 画像あたり Qwen 3.6-A3B より 17% 安い

同じスクリーンショットでのプロンプトトークン数:

- Gemma 4-31B: **574**
- Nemotron Omni 30B: **3636**
- Qwen 3.6-35B-A3B: **4374**(Nemotron より +20%)
- Qwen 3.6-27B dense: **5570**(Nemotron より +53%)

ビジョンエンコーダーのファミリー自体がまったく異なる — Nemotron-3-Nano は Qwen2.5-VL よりタイル予算が厳しい。5090 でローカルに実行している場合は問題にならない(支払うのはプロンプト評価の時間であって、金銭ではない)。専用ビジョンモデルを有料エンドポイントに向けている場合は大きく異なる — Nemotron はまったく同じ入力で Qwen の各バリアントより 17–53% 安い。

### 2. メールチップを実際にドロップダウンとして分類する

テスト画像のメールチップ — 隣に小さなシェブロンが付いた `esokullu@gmail.com` — は、視覚的にはドロップダウンのアフォーダンスだ。クリックするとアカウントピッカーが表示される。主な内容はテキストだが、見出しでもリンクでもボタンでもタブでもメニュー項目でもない。

Nemotron は正しい方法で分類した:

```
3) Inputs:
- Label: "esokullu@gmail.com", Type: dropdown, Value: "esokullu@gmail.com",
   Focused: false, Disabled: false
- Label: "Enter your password", Type: text input, Value: "",
   Focused: true, Disabled: false
```

Qwen 3.6-A3B は同じアフォーダンスに言及したが、構造化された入力ではなく「visible text」の下に*括弧内のメタデータ*としてだった:

```
2) Visible text:
- "esokullu@gmail.com" (with dropdown arrow)
```

`click({text: "esokullu@gmail.com"})` を使うか(Qwen の枠組み → 「表示テキストをクリック」 → 定義された挙動なし)、combobox ロールに対する `click_ax({ref_id: "..."})` を使うか(Nemotron の枠組み → クリックでピッカーをトグル)を決定しなければならないプランニングモデルにとって、Nemotron の読み取りが正しい。実行可能な要素をプランナーが探す場所に、アフォーダンスを直接エンコードしているからだ。

ただし、これには実質的な代償がある: チップを入力として分類したことで、Nemotron は*技術的にプロンプトのセクション 2 に違反した*(「ボタン、リンク、見出し、タブ、メニュー項目上の EXACT な文字列を列挙すること」)。メールチップはそれらのどれでもないと同モデルが判断したため、表示テキストのリストからメールアドレスを省略したのだ。擁護可能な読み取りではある — しかしダウンストリームのコードがメールアドレスを探すために §2 に対して `.includes("@")` チェックを行う場合、Nemotron はそれを静かに見逃す。これを勝利と呼ぶかどうかは、プロンプトを信頼するかモデルを信頼するかによる。

## Nemotron が劣っている 1 点 — そしてそれが重要である理由

私たちのビジョンプロンプトのセクション 6 は「Unknowns」リストを求める — モデルが明確に読めなかったテキスト、曖昧な状態、不確かなものはすべてだ。指示は原文のままで:

> 何かを明確に読めない場合は、そう記述すること。数値、名前、識別子を推測しないこと。

テストしたすべてのモデルにおいて、これは最も軽視される項目だ。ほとんどのモデルは、不確実な明確な理由があったにもかかわらず、デフォルトで「None」と書く。第1ラウンドの最大の発見は、**Qwen 3.6-35B-A3B だけが実際にセクション 6 を正直に使っていた**ということだった — パスワードフィールドの赤いボーダーを曖昧なもの(フォーカスの可能性もエラーの可能性もある)としてフラグし、その解釈は DOM とクロスチェックすべきだと記述した。

Nemotron も「Unknowns: None」と書いた — 同じ赤いボーダーの曖昧性をフラグすべきだったにもかかわらず。密な Qwen 3.6-27B も同様だ。

ブラウザエージェントにとって、これは他のすべてを決定づける項目だ。アフォーダンスの誤分類は回復可能だ — プランナーには、何かが本当に combobox なのかをクロスチェックする `get_accessibility_tree` がある。OCR の誤読も回復可能だ — `verify_form` はピクセルではなく DOM を読む。しかし**過信は回復不可能だ。**ビジョンモデルが「これはフォーカスの指標であってエラーではない」と断定し、プランナーそれを真実として受け取ると、何かがおかしいというシグナルなしに、幻覚を見た状態に基づいて行動することになる。「Unknowns」セクションはプランナーのエスケープハッチだ — それなしでは、モデルの知覚が真実になってしまう。

つまり、Nemotron はより安い画像トークンとより良いアフォーダンス分類の両方を持っているにもかかわらず、ブラウザエージェントが最も重視する一点の軸で負けている。2 つの勝利に 1 つの敗北 — ただし敗北は構造的で、勝利はあれば望ましい程度のものだ。

## ほとんどの読者にとってこのラウンドの勝者を決定づける Nemotron の短所

**Nemotron Omni 30B は英語のみ。**

スペイン語、フランス語、トルコ語、中国語、ドイツ語、アラビア語、日本語、韓国語、ロシア語の WebBrain ユーザー — 自分の言語のページでエージェントを実行している人なら誰でも — Nemotron から使い物にならないキャプションを受け取るだろう。ページのテキストは文字化けしたり、半分翻訳されたり、音訳されて返ってくる。Qwen 3.x ファミリーは設計段階から多言語対応で、非英語のページテキストをネイティブに処理する。

有料のビジョンエンドポイントを使う英語のページ上の英語エージェントであれば、Nemotron の 17% のトークン割引は現実的な根拠になる。それ以外のすべての人にとって、画像あたりどれだけ安くても、それは現実的な選択肢ではない。

## 完全な表

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B dense | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- | --- | --- | --- |
| アーキテクチャ | 密、実効 ~2B | 密 31B | 密 27B | MoE 35B / アクティブ ~3B | MoE 30B / アクティブ ~3B、推論 |
| テストしたエンジン | llama.cpp | llama.cpp | vLLM (Intel int4 AutoRound) | llama.cpp | vLLM (NVFP4) |
| 遅延 | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | <span class="lose">12.0s</span> (推論修正後) |
| プロンプトトークン(画像) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> |
| メールチップの OCR | <span class="lose">❌</span> | <span class="lose">❌</span> (`esokullullu`) | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| 表示テキスト 12 文字すべて | <span class="lose">5 / 12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">§2 に 11(メールは §3 の入力へ移動)</span> |
| アフォーダンス分類(メールチップ = ドロップダウン) | <span class="lose">見逃し</span> | <span class="lose">見逃し</span> | <span class="lose">見逃し</span> | <span class="meh">括弧で言及</span> | <span class="win">明示的な <code>Type: dropdown</code></span> |
| 赤いエラー状態の検出 | <span class="lose">見逃し</span> | テキストのみ | <span class="win">ボーダー + アイコン + テキスト</span> | <span class="win">ボーダー + アイコン + テキスト + 曖昧性のフラグ</span> | <span class="win">ボーダー + アイコン + テキスト</span> |
| 推定されたセマンティックブロッカー | <span class="lose">いいえ</span> | いいえ | <span class="win">はい</span> | <span class="win">はい</span> | <span class="win">はい</span> |
| 正直な "Unknowns" セクション | <span class="lose">いいえ</span> | <span class="lose">いいえ</span> | <span class="lose">いいえ</span> | <span class="win">YES — 唯一の該当モデル</span> | <span class="lose">いいえ</span> |
| 多言語 | 弱い | 部分的 | <span class="win">ネイティブ</span> | <span class="win">ネイティブ</span> | <span class="lose">英語のみ</span> |

## 直接対決: Qwen 3.6-35B-A3B vs Nemotron Omni 30B-A3B

専用ビジョンモデルの座を現実的に争っている 2 つの A3B MoE について:

| 軸 | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- |
| OCR 忠実度(メールなど) | 互角 | 互角 — 両方正確 |
| 状態の抽出(赤いボーダー、エラー、フォーカス) | 互角 | 互角 |
| アフォーダンス分類(メールチップ = ドロップダウン?) | 括弧による注釈 | <span class="win">§3 に明示的な <code>Type: dropdown</code> ← Nemotron が優位</span> |
| 校正済み不確実性(§6 Unknowns) | <span class="win">✓ 赤いボーダーの曖昧性をフラグ ← Qwen が優位</span> | ❌ "None" |
| 画像トークンコスト | 4374 | <span class="win">3636 (-17%) ← Nemotron が優位</span> |
| 遅延(推論修正後) | <span class="win">5.3s ← Qwen が優位</span> | 12.0s |
| 多言語のページテキスト | <span class="win">ネイティブ ← Qwen が優位</span> | 英語のみ |

## コンシューマー機器向けの結論

**Qwen 3.6-35B-A3B が依然として最有力**であり、第2ラウンドはその根拠を弱めるどころかより強固にした:

- **より速い。** Nemotron の推論ゲートを修正した後でも、5.3s vs Nemotron の 12s。
- **同じ密な兄弟モデルよりも速い。** 密な Qwen 3.6-27B は 5.9s — MoE がトークンあたり ~3B パラメータしかアクティブにしないおかげで、より大きな 35B-A3B より遅い。両方を同程度に量子化すれば同じ VRAM 帯だが、推論コストでは MoE が勝つ。
- **不確実性をフラグする唯一のモデル**であり、これはブラウザエージェントにとって Nemotron のどの「あれば望ましい」特性よりも価値がある。
- **多言語対応だ。** WebBrain にはスペイン語、トルコ語、フランス語、中国語のユーザーがいる — Nemotron の英語のみという上限は、画像あたりどれだけ安くても、それらのユーザーすべてにとってこれを除外する。

推論 + ビジョン + 密な 27B より速い + 多言語という組み合わせは、コンシューマーハードウェアに収まる単一の 35B-A3B としては驚異的だ。テストに使った 5090 はこれを快適に実行できる。適切な量子化を施した 4090 でも可能だ。セルフホストのブラウザエージェントのビジョン処理では、これが倒すべきモデルだ。

### それでも Nemotron が理にかなる場面

以下をすべて満たすなら:

- 英語のページでのみ英語で運用している。
- 画像トークンごとに有料のビジョン API に支払っている(17% の割引が実際に請求書に現れる)。
- 校正済み不確実性というエスケープハッチを諦める用意がある。
- 対話要素を §2 から §3 へ押し出す Nemotron の傾向を、工夫で回避できる。

その場合、Nemotron は現実的な根拠になる。そうでなければ、興味深いデータポイントにすぎず — デフォルトではない。

## Gemma 4 の位置づけ

第1ラウンド時点で Gemma はすでに厳しい結果だった。第2ラウンドもそれを変えない — Gemma 4-E2B と Gemma 4-31B の両方は、ブラウザエージェントにとって重要な指標で、Qwen と Nemotron のすべてのバリアントに明確に劣っている。Gemma の主な魅力は 574 という画像トークン数(Qwen / Nemotron の 3636–5570 より桁違いに安い)だが、OCR は識別子を何度も壊し(`esokullu` → `esokullullu`、`emreillu` など)、セクション 6 は常に "None" だ。読んだ内容に基づいて行動しなければならないブラウザエージェントにとって、それはトレードオフではなく — 論外だ。名前、ID、金額に精度が不要なら、非常に高レベルなページの目的検出には Gemma で十分だ。実際のフォーム入力やログイン画面の処理を行うエージェントには、どちらのバリアントも競争力がない。

## 今後の予定

新しいモデルが登場するたびに、このプローブを実行し続ける予定だ — 特にコンシューマー GPU(8–32 GB VRAM)で実用的な遅延に収まるものに焦点を当てる。Gemma とその他との差はすでに十分大きいため、そこで大きな変化がない限り、目玉の表に Gemma を含めるのはやめるだろう。

私たちが確定させたいもう一つの軸: **量子化と推論エンジンの影響。** まだ明確に答えられていない疑問がいくつかある:

- 同じモデルを llama.cpp と vLLM と LM Studio で実行した場合、同じプロンプトトークン数で同じキャプション品質になるのか? それともエンジンが画像を異なる方法で前処理し、コストがずれるのか?
- Gemma の `esokullullu` の失敗は、どれだけモデルの責任で、どれだけ量子化の責任なのか? Q8 は直すのか? FP16 は直すのか?
- Qwen 3.6-35B-A3B について特に: 校正済み不確実性の挙動を保持する最小の量子化は何か? §6 が再び "None" に崩壊するのはどの時点か?
- NVFP4 は実際のところ 5090 で int4 AutoRound より速いのか? それとも実運用では互角か劣るのか?

これらが次の投稿だ。プローブは今の場所に留まる — 小さく、再現可能で、毎回同じプロンプト。自分で比較を実行したいなら、3 行で済む:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000  nemotron-omni-30b
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>方法論上の注意。</strong> 1 つのスクリーンショットは 1 つのデータポイントにすぎない — 第1ラウンドと同じ注意だ。異なるページは異なるモデルの弱点を顕在化させる。プローブは、実際に気にしているページでモデルを比較する最も安い方法だ; ある候補モデルが Google のログイン画面では合格するのに Stripe のダッシュボードで失敗するのなら、それを組み込む前に知っておく価値がある。採用を決める前に自分の画面で実行してほしい。
</div>
