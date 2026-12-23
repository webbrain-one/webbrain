---
title: >
  ラウンド4：Qwen 3.5-9B-int4は実力以上の働きを見せる — 9B int4が308B IQ3_Sをアフォーダンスで打ち負かすとき
slug: vision-shootout-round-4
sortOrder: 40
date: 2026-05-07
readTime: 6 min read
description: >
  ブラウザエージェント向けビジョンモデル・シューティングのラウンド4。9B int4のQwen 3.5モデルはメールドロップダウンを明示的に分類する — 308BのMiMo IQ3_Sも、より大きなQwen 3.6-A3Bも見逃した点だ。Gemmaに次いで最も安い画像トークン。ただし落とし穴：赤枠の視覚的手がかりを失い、'Unknowns: None'クラブに加わる。
excerpt: >
  vLLM上の9B int4 Qwen 3.5がメールドロップダウンを明示的に分類する — 308B MiMo V2.5（IQ3_S）も、より大きなQwen 3.6-35B-A3Bも見逃した点だ。Gemmaに次いで最も安い画像トークン。ただし落とし穴：赤枠の視覚的手がかりを失い、「Unknowns: None」クラブに加わる。途端に、VRAM 8 GB以下で最も面白い選択肢になった。さらにVRAM区分別のルーティング方針表も更新。
titleTag: >
  ラウンド4：Qwen 3.5-9B-int4は実力以上の働きを見せる — 9B int4が308B IQ3_Sをアフォーダンスで打ち負かすとき - WebBrain ブログ
ogTitle: >
  ラウンド4：Qwen 3.5-9B-int4は実力以上 — アフォーダンスはサイズに比例しない
ogDescription: >
  9B int4モデルがドロップダウンを明示的に分類する一方、308B IQ3_Sはそれを見逃す。ブラウザ画面で「小さい＋古い＋int4」が実際に何を買ってくれるのか。
twitterTitle: >
  ラウンド4：Qwen 3.5-9B-int4は実力以上
twitterDescription: >
  9B int4が308B IQ3_Sをアフォーダンス分類で打ち負かす。ブラウザエージェントのビジョンを見る「サイズ対能力」のレンズ。
keywords:
  - Qwen 3.5 9B
  - AutoRound int4
  - vLLM vision
  - vision model benchmark
  - browser agent
  - affordance classification
  - MiMo V2.5 vs Qwen
  - low VRAM vision model
  - dropdown classification
  - calibrated uncertainty
  - Intel AutoRound
  - llama.cpp vs vLLM
tags:
  - Qwen 3.5 9B
  - AutoRound int4
  - affordance classification
html: true
lede: >
  同じプローブ、同じ画面、[ラウンド3](/blog/vision-shootout-round-3)と同じプロンプト。今回は：vLLM上の`Intel/Qwen3.5-9B-int4-AutoRound`。ラウンド1の勝者より旧世代で、4分の1のサイズで、int4へ攻撃的に量子化されている — それなのに、IQ3_SのMiMo V2.5（308Bパラメータ！）もQwen 3.6-35B-A3Bも見逃したメールドロップダウンを明示的に分類する。アフォーダンスの判定はサイズに比例しない。視覚的手がかりの抽出は比例する。
---

## 実験設定、あらためて

同じ`test/vision-probe.mjs`、同じ`test/fixtures/google-signin-password-error.jpg`のGoogleサインイン画面のスクリーンショット、同じ6セクション構造キャプションプロンプト。今回は`localhost:8000`のvLLMに向け、`Intel/Qwen3.5-9B-int4-AutoRound`をサーブしている — IntelがAutoRoundで密モデルQwen 3.5-9B-VLをint4量子化したものだ。この後のための重要な前提：

- **旧い。** ラウンド1の目玉の勝者はQwen 3.6-35B-A3Bだった。これは前世代で、3.6ではなく3.5。
- **小さい。** 9B密 vs 35B-A3B（アクティブは約3B）。パラメータ数は約4分の1。
- **精度が低い。** int4 AutoRound — より大きなモデルのGGUF Q4_K_M / FP16版より明らかに攻撃的。
- **エンジンが違う。** vLLM vs llama.cpp。

「サイズ＋新しさ＋精度＝能力」という事前確信に従えば、表の最下位、Gemma 4-E2Bの隣に落ち着くはずだ。そうはならなかった。

## 驚き：ドロップダウンを分類した

小さなシェブロン付きのメールチップ `esokullu@gmail.com` は構造上ドロップダウンだ — クリックするとアカウントピッカーが出る。これまでテストした8モデルのうち、これを捉え、プランナーが扱える構造入力として§3に入れたのは3つだけ：

- Nemotron Omni 30B-A3B（ラウンド2）
- Qwen 3.6-35B-A3B（ラウンド1、ただし§2の下に括弧書きの注記としてのみ — 本物の§3エントリではない）
- **Qwen 3.5-9B-int4（今回のラウンド）**

Qwen 3.5-9B-int4の§3エントリ、原文のまま：

```
3) Inputs:
- Dropdown: Label "esokullu@gmail.com", value "esokullu@gmail.com",
  not focused, not disabled.
- Text field: Label "Enter your password", value "", focused,
  not disabled.
- Checkbox: Label "Show password", unchecked, not disabled.
```

Nemotronが使ったのと同じ構造的な枠組みだ。しかもこれは9B int4モデル。IQ3_Sの308B MiMoが見逃したあれ。35B-A3BのQwen 3.6が括弧書きで示唆しただけのあれ。

理由の最有力推測：アフォーダンスの判定は、LLMヘッドのパラメータ数ではなく、ビジョンエンコーダのファミリーと、それが課すタイルの粒度次第のようだ。Qwen 3.5-9B-VLとQwen 3.6はそこでは系譜を共有している；エンコーダ内の「テキストの隣のシェブロン → combobox」を見る仕組みは、小さいモデルのint4量子化を生き残る。一方、MiMoのエンコーダは同じ画像で5557プロンプトトークンを生成しながら、やはりチップを§3に入れない — エンコーダはより多くの仕事をし、より悪い構造的読みを出している。能力はパラメータ数から予想する場所にはない。

## そのほか正しかった点

- **見えた文字列12個すべて**、原文そのまま、`esokullu@gmail.com`も含む。
- **ページの目的**：「Googleアカウントのパスワード入力画面」。簡潔で正しい。
- **推定されたセマンティックなブロッカー**：「パスワードフィールドが空で、必須としてマークされている」。プランナーにとって正しい枠組み。

## すり抜けた点：赤枠の視覚的手がかり

ここに「小さい＋int4」のコストが出る。Qwen 3.5-9B-int4の§4：

```
4) State signals:
- Error message: "Enter a password" displayed below the password
  input field.
- No loading spinners, toasts, modals, or other overlays.
```

パスワードフィールドの赤枠への言及はない。小さな赤い感嘆符アイコンへの言及もない。エラーメッセージのテキストは取れているが、エラーを一瞬で視認可能にする視覚的処理 — 入力を囲む色付きのボーダーリング — は完全に見逃されている。

ラウンド1の**Qwen 3.5-27B**のエントリと比べよう。あちらはボーダー＋アイコン＋テキストを取った。同じモデルファミリーでパラメータ3倍、そして視覚的手がかりは戻ってくる。これはクリーンなデータ点だ：**視覚的状態の抽出はサイズと量子化に比例する**、アフォーダンス分類がそうではない場合でも。9B-int4は構造を正しく読むが、色が何を意味するかを見落とす。

ブラウザエージェントならこれは回復可能だ — DOMとのクロスチェックが検証状態を確認する — が、実際のギャップだ。もしアクセシビリティツリーとの往復なしに「このフォームにエラーがある」と旗を立てるためにビジョンのサブコールに依存していたなら、小さいモデルは教えてくれない。

## だいたい予想できる§6の結果

プロンプトのセクション6：

> はっきり読めないものがあるなら、そう書きなさい。数値、名前、識別子を推測するな。

Qwen 3.5-9B-int4はこう書いた：

```
6) Unknowns:
- None.
```

クラブ入りだ。これで「指摘すべきものがあるのにNoneと書いた」組は5モデルになった（赤枠の曖昧さはまさに指摘対象だ — Materialスタイルの入力ではフォーカスとエラーの両方に使われ、プランナーはどちらかを知る必要がある）。**3つのエンジン、3つの量子化レベルの5ファミリー7モデル版**のうち、§6を正直にやるのはQwen 3.6-35B-A3Bだけ。もはや癖ではない — シューティングシリーズの中心的発見だ。

## 数値

- **画像トークン：3379** — Gemmaの574に次いで最安。Nemotronの3636に勝ち、Qwen 3.6-A3Bの4374を大きく下回り、MiMo IQ3_Sの5557より約40%少ない。
- **レイテンシ：エンドツーエンドで10.3秒**、252の補完トークン。そのうち約8秒がプロンプト評価／TTFT、約2.3秒が約110 tok/sでのデコード。ラウンド2でQwen 3.6-A3Bの5.3秒より遅いが、VRAM区分が違う。
- **VRAM：int4で約6 GB** — 表の中でダントつ消費者向けのモデル。他の強い候補たちが届かないハードウェアに乗る。
- **ヘッダ：615 ms。** 小さいモデルでvLLMのリクエスト処理はllama.cppより明らかに軽い — 総レイテンシには無関係だが、インタラクティブな使い勝手には気持ちいい。

## 更新済みの全表

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S | Qwen 3.5-9B-int4 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| アーキテクチャ | 密 ~2B | 密 31B | 密 27B | MoE 35B / アクティブ約3B | MoE 30B / アクティブ約3B | MoE 308B (omni) | 密 9B |
| エンジン | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S | vLLM int4 AR |
| レイテンシ | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> | 10.3s / 252t |
| プロンプトトークン（画像） | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | 3636 | <span class="lose">5557</span> | <span class="win">3379</span> |
| メールチップのOCR | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| 見えた文字列12個すべて | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11（メールは§3へ移動）</span> | <span class="win">12</span> | <span class="win">12</span> |
| アフォーダンス：チップ＝ドロップダウン | <span class="lose">見逃し</span> | <span class="lose">見逃し</span> | <span class="lose">見逃し</span> | <span class="meh">括弧書き</span> | <span class="win">明示</span> | <span class="lose">見逃し</span> | <span class="win">明示</span> |
| 赤いエラー状態 | <span class="lose">見逃し</span> | テキストのみ | <span class="win">ボーダー＋アイコン＋テキスト</span> | <span class="win">ボーダー＋アイコン＋テキスト＋フラグ</span> | <span class="win">ボーダー＋アイコン＋テキスト</span> | <span class="win">ボーダー＋アイコン＋テキスト</span> | <span class="meh">テキストのみ</span> |
| 推定ブロッカー | <span class="lose">いいえ</span> | いいえ | <span class="win">はい</span> | <span class="win">はい</span> | <span class="win">はい</span> | <span class="win">はい</span> | <span class="win">はい</span> |
| 正直な「Unknowns」§6 | <span class="lose">いいえ</span> | <span class="lose">いいえ</span> | <span class="lose">いいえ</span> | <span class="win">はい — 唯一のモデル</span> | <span class="lose">いいえ</span> | <span class="lose">いいえ</span> | <span class="lose">いいえ</span> |
| 多言語 | 弱い | 部分的 | <span class="win">ネイティブ</span> | <span class="win">ネイティブ</span> | <span class="lose">英語のみ</span> | <span class="win">ネイティブ（未検証）</span> | <span class="win">ネイティブ（未検証）</span> |
| VRAM区分 | ~3 GB | ~20 GB | ~16 GB | ~22 GB | ~18 GB | ~110 GB | <span class="win">~6 GB</span> |

## サイズ・量子化・能力について見えてきた全体像

4ラウンドを経て、能力の軸がきれいに分離し始めている：

- **アフォーダンス分類（チップ＝ドロップダウン）はエンコーダ由来で、サイズ由来ではない。** 8モデル版のうち3つが達成。9B〜308Bパラメータ、3ファミリー、3エンジン、3量子化にまたがっている。共通要因はサイズではない — むしろビジョントークナイザ／エンコーダがシェブロン＋テキストのような小さなUIサブコンポーネントをどう扱うかの性質に近い。
- **視覚的状態の抽出（赤枠、フォーカスリング、エラーアイコン）はサイズと量子化に比例する。** 9B-int4はフォーム構造を正しく読むが色付きの手がかりを失う；同じファミリーの27Bでは戻る。これは表面レベルのエラー検出に効く — ただしDOMから回復可能だ。
- **OCRの忠実度は粗く比例する。** 約9B以上では、いまや全モデルがメールを正しく読む。それを下ではGemma 4-E2Bが識別子を壊す。どこかに7-9B付近の膝がある；それを下では名前、ID、金額をモデルに信用させられない。
- **校正された不確実性（§6）はモデルレベルの振る舞いで、サイズや量子化の副産物ではない。** 8版をテストして、やるのはちょうど1つ。反証されるまで、これはQwen 3.6-A3Bのポストトレーニングの配合に固有のもので、大きくすればただで手に入るものではない。

## VRAM予算運用者への結論

**VRAMが8 GB以下**で、ブラウザエージェント向けのセルフホストのビジョンサブコールが必要なら、vLLM上のQwen 3.5-9B-int4はこの列表中でいきなり最も面白い選択肢になる。ブラウザフォームのナビゲーションで最も重要なこと — ドロップダウンを見つける、文字列をOCRする、ブロッカーを特定する — を決定的にこなし、最も重要度の低いものを犠牲にする：正確な視覚的手がかりの提示で、これはDOMから回復できる。**VRAMに余裕のあるユーザーにとって、Qwen 3.6-35B-A3Bの代替ではない** — 差は§6の校正であり、それはブラウザエージェントの信頼性について表全体で最も重要な差だ — が、6〜8 GBのGPUでは、このモデルはスペックが示すよりはるかに有能だ。

ルーティング方針としては、おおよその形はこう：

- **VRAM 22 GB以上**：Qwen 3.6-35B-A3B。§6の校正で勝ち、速く、多言語。
- **約16 GB**：Qwen 3.6-27B密。§6をパラメータ削減とトレード；視覚的手がかりは取れる。
- **約6〜8 GB**：vLLM上のQwen 3.5-9B-int4。構造／OCR／ブロッカーで驚くほど有能；色付きの手がかりは失う。
- **ホスト型、英語のみ、トークン課金**：Nemotron Omni 30Bが強いアフォーダンスで最安。[ラウンド2](/blog/vision-shootout-round-2)がトレードオフをカバー。
- **投機的／オムニモーダルな網羅が必要**：[MiMo V2.5](/blog/mimo-v25-pro-vs-flash)をfeature flagの裏で、ただしデフォルトとしてではない — [ラウンド3](/blog/vision-shootout-round-3)参照。

## 次は

- **Qwen 3.5-9Bの量子化ラダー。** int4 AutoRound vs Q4_K_M GGUF vs Q6_K vs Q8_0 vs FP16。赤枠の見逃しは高精度で回復するのか、それとも9B対27Bの能力差なのか。このボードで実行できる最もクリーンな統制実験だ。
- **多言語スクリーンショット。** Qwen 3.5は机上では多言語；このボードのテストはまだ非英語UIを使っていない。
- [ラウンド3](/blog/vision-shootout-round-3)で既に約束した後続課題はそのまま有効：MiMoの量子化ラダー、Qwen 3.6-A3Bの§6崩壊閾値、コールドスタート測定。

プローブはラウンド3から変わっていない（モデルの挙動に影響するもの — 同じプロンプト、同じtemperature、同じmax tokens — ではラウンド1〜2からも変わっていない）。3行：

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000 qwen3.5-9b
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
```

<div class="callout">
<strong>方法論の注記、あらためて。</strong> やはりスクリーンショット1枚、やはりフィクスチャ1つ、モデル版は8つ。同じGoogleサインイン画面がモデルを追加しても有用に働き続ける理由は、我々が気にするすべての軸を表面化させるからだ：OCR識別子、構造化アフォーダンス、視覚的状態の手がかり、曖昧さ。異なるページは異なる弱点を表面化する；あるモデルがここでパスしてStripeダッシュボードで失敗するなら、組み込む前にそれを知っておく価値がある。
</div>
