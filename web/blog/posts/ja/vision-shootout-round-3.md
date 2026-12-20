---
title: >
  ラウンド3：Xiaomi MiMo V2.5 がビジョン・シューティングに参加 — 「Unknowns: None」クラブに合流
slug: vision-shootout-round-3
sortOrder: 50
date: 2026-05-07
readTime: 7 min read
description: >
  ブラウザエージェント向けビジョンモデルベンチマークの第3ラウンド。調査ノートで「有望」とされた Xiaomi の MiMo-V2.5 が、同じプローブに同じ Google サインイン画面で座る。OCR は強く、画像トークンは高額で、較正された不確実性はない。
excerpt: >
  先週の MiMo 推測ポストの実証的な続編。同じプローブ、同じ Google サインイン画面、同じプロンプト。IQ3_S の MiMo は OCR と状態抽出で Qwen 3.6 と同水準に到達する — が、Nemotron や Gemma と同じく赤枠の曖昧性を指摘せず「Unknowns: None」と書いた。トークンコストは最も高額な帯域とほぼ同率、レイテンシは別次元。さらに、大きな推論モデルが既定の fetch ヘッダータイムアウトに引っかからなくなるようプローブを改良した。
titleTag: >
  ラウンド3：Xiaomi MiMo V2.5 がビジョン・シューティングに参加 — 「Unknowns: None」クラブに合流 - WebBrain ブログ
ogTitle: >
  ラウンド3：Xiaomi MiMo V2.5 対 ビジョン・シューティング — オムニモーダルの旗艦は Qwen 3.6 を打ち負かせるか？
ogDescription: >
  IQ3_S の MiMo-V2.5 は OCR と状態抽出を完璧にこなすが、Nemotron や Gemma と並び「Unknowns: None」クラブ入り。トークンコストは Qwen 27B-dense — 最も高額な帯域 — と同等。推測ポストが実測値と対面する。
twitterTitle: >
  ラウンド3：Xiaomi MiMo V2.5 がビジョン・シューティングに参加
twitterDescription: >
  OCR は強く、不確実性は弱く、トークンは高い。MiMo 推測ポストの実証的続編。
keywords:
  - MiMo V2.5
  - Xiaomi MiMo
  - vision model benchmark
  - browser agent
  - llama.cpp vision
  - IQ3_S quantization
  - calibrated uncertainty
  - Qwen 3.6 vs MiMo
  - multimodal model
  - omni-modal
  - reasoning model
  - undici headers timeout
  - vision probe
tags:
  - MiMo V2.5
  - Xiaomi MiMo
  - Qwen 3.6
html: true
lede: >
  1週間前、私たちは [Xiaomi MiMo V2.5 に関する調査ノート](/blog/mimo-v25-pro-vs-flash)を書き、それを WebBrain の有望な候補と呼んだ — デザイン段階からマルチモーダル、長いコンテキスト、ベンダーベンチマークも強い。この記事はその実証的な続編だ。[ラウンド2](/blog/vision-shootout-round-2)と同じプローブ、同じ Google サインイン画面、同じプロンプト。推測はほとんどの軸で当たった。ブラウザエージェントが最も重視するたった一つの軸で、MiMo は間違ったクラブに入った。
---

## セットアップ、再び

リポジトリの同じ `test/vision-probe.mjs`、WebBrain のビジョンサブコールに同梱されている同じ 6 セクション構成のキャプションプロンプト、同じ画像（フォーカスされたパスワードフィールド、赤いエラー枠、ドロップダウンのシェブロン付きメールチップがある Google サインイン画面）。MiMo-V2.5 は **IQ3_S** で `llama.cpp`（`localhost:8080`）に読み込んだ — 合計 308B パラメータ、約 3.0 bpw で、検証に使ったマシンに載る最小のまともな量子化だ。`chat_template_kwargs.enable_thinking: false` かつ `think: false` かつ `thinking: false` で実行し、MiMo はそのうち 1 つだけ尊重して、ビジョン呼び出し中に推論トークンを出力しなかった。

## プローブ改良の寄り道

最初の試み: `UND_ERR_HEADERS_TIMEOUT`。Node の `fetch`（undici）は応答ヘッダーを最大 5 分しか待たない。マルチモーダルプリフィルを伴う 308B-IQ3_S モデルでは、プロンプト評価だけでこの限界を飛び越えうる — サーバーは最初の生成トークンまでヘッダーを出さず、その最初のトークンは画像埋め込みに加えてプリフィル数千トークンが終わるまで届かない。メモリ帯域がボトルネックの量子化では、なおさらだ。

2 行の修正: `fetch` をやめて、既定のヘッダータイムアウトを持たない `node:http` を直接使う。ついでに、プローブはストリーミング出力（ハングしたプロセスを眺める代わりに、届いた順にトークンが見える）、`reasoning_content` の分離捕捉（MiMo と DeepSeek-R1 系は推論差分を可視出力とは別のチャネルで送出する）、そしてサーバーが提供する場合にプロンプト評価と生成のトークン毎秒を表示する `timings` 読み出しも得た。リポジトリのプローブは今、これらをすべて自動で処理する — フラグも手術も不要だ。

これはラウンド 2 のポストが今後の課題として挙げていたことそのものだ: *"挙動 X のうちどれほどがモデル由来で、どれほどがエンジン / 量子化由来か？"* プローブはその両方に対して正直でなければならない。今、そうなった。

## MiMo が正しかった点

OCR と状態抽出は Qwen 3.6 と同水準に着地した。到達すべきまさにその水準だ:

- **視認できる 12 文字列すべて**をそのまま、`esokullu@gmail.com` も文字のずれなし。Qwen 3.5/3.6 と同じ忠実度で、Gemma の `esokullullu` 型の OCR 誤りより明確に良い。
- **赤いエラー状態**: 枠、感嘆アイコン、"Enter a password" メッセージをまとめて提示 — 3 点セットの視覚表現の完全版で、その 1 つだけ、ではない。
- **意味上のブロッカーの推定**: "password field is empty and showing an error state... requires a password to proceed." プランナーとして正しい組み立て方。
- **ページの目的**: "Google account password verification page." 1 行で正しい。飾り立てた物書きがない。

## 表の中で MiMo が置かれた場所

### 画像トークンコスト：最も高額な帯域とほぼ同率

- Gemma 4-31B: 574
- Nemotron Omni 30B: 3636
- Qwen 3.6-35B-A3B: 4374
- Qwen 3.6-27B dense: 5570
- **MiMo V2.5 IQ3_S: 5557** — ほぼ Qwen 27B-dense と同率

MiMo のビジョンエンコーダー（この解像度では Qwen2.5-VL 由来のパッチトークナイザー）は、Qwen 27B-dense と同じ高額帯に着地する。Gemma の 574 の約 9.7 倍、Nemotron より約 53% 高い。ホスト型エンドポイントで画像トークンごとに課金するなら、MiMo と Qwen-dense 系がこのボード上の最も高額な選択肢になる。

### レイテンシ：量子化がボトルネック

KV キャッシュが完全に冷えた状態で、27 トークンのプロンプトに対するテキストのみ TTFB は 93 秒だった — これはこのハードウェアで 308B を IQ3_S で動かす下限であり、エンジンではなくモデルと量子化が語っている数字だ。プロンプトがキャッシュされると（ウォーム実行では 5557 のうち `cached_tokens: 5553`）、ビジョン呼び出しは 61 秒で 209 の完了トークンを返した。コールド状態のマルチモーダルは最初の試みがタイムアウトしたためきれいに計測できていないが、プロンプト評価レートとプロンプト長から外挿すれば、コールドのマルチモーダルは 2 分を超えるあたりと見ていい — 既定の `fetch` ヘッダータイムアウトを踏むのに十分な長さで、実際にそうなった。

参考までに、Qwen 3.6-35B-A3B はラウンド 2 で同じハードウェアでエンドツーエンド 5.3 秒だった。IQ3_S の MiMo はレイテンシの級が違う。

### アフォーダンス分類：ドロップダウンを見逃し

メールチップ — `esokullu@gmail.com` に小さなシェブロン — は構造上ドロップダウンだ。MiMo は §2 でテキストを正しく取れたが、§3 でチップを入力要素として分類しなかった:

```
3) Inputs:
    - Password field: label "Enter your password", placeholder empty,
      current value empty, focused/disabled: focused
      (red border indicates error state).
    - Checkbox: label "Show password", unchecked.
```

Gemma、Qwen 27B-dense、Qwen 3.6-A3B（シェブロンを括弧書きで触れたのみ）と同じ見逃しだ。Nemotron よりは悪い。Nemotron はこれまでで唯一 §3 に `Type: dropdown` を明示したモデルだ。クリック可能な入力を探すため §3 をスキャンするプランナーにとって、これは「ここで別アカウントを選べる」と「メールはただの見出し」の違いであり、ブラウザエージェントには Nemotron の組み立て方が正しい。

### 「Unknowns: None」の見逃し

プロンプトのセクション 6 は原文のままだ:

> If you cannot read something clearly, say so. Do not guess numbers, names, or identifiers.

パスワードフィールドの赤い枠は曖昧そのものだ: 同じ色の扱いが Material 系のコンポーネントではフォーカスリングにも検証エラーにも使われており、プランナーは行動する前にどちらを見ているかを知る必要がある。ラウンド 2 の最大の発見は、**Qwen 3.6-35B-A3B だけがこの曖昧性を指摘した**という点だった — 「枠はフォーカスの可能性もエラーの可能性もある。DOM と突き合わせよ」と明示したのだ。

MiMo はこう書いた:

```
6) Unknowns: None.
```

これで MiMo は、Nemotron、Qwen 27B-dense、Gemma 4-E2B、Gemma 4-31B と並び、「指摘すべきものがあるのに None と書いた」クラブ入りした。ラウンド 2 で主張したように、ブラウザエージェントにとってはまさにこの項目が他のすべてを左右する — アフォーダンスの見逃しはアクセシビリティツリーで回復でき、OCR の見逃しは DOM 突き合わせで回復できるが、過信は構造的に回復不能だ。§6 がなければ、モデルの知覚がグラウンドトゥルースになり、そのグラウンドトゥルースにはモデルが見た幻覚も含まれる。

## 推測を検証し直す

[Pro vs Flash のポスト](/blog/mimo-v25-pro-vs-flash)は調査ノートだった: ベンダーベンチマークは強く見え、オムニモーダルの位置づけはスクリーンショット中心の WebBrain のループと噛み合い、推奨は MiMo をオプトインのルーティングフラグの後ろに追加して評価ハーネスに判断させる、というものだった。実測では:

- **設計段階からのマルチモーダルは当たった。** OCR と状態抽出は理論ではなく実在する。
- **長いコンテキストに関する主張はこのプローブでは未検証** — 単一スクリーンショットのベンチマークであり、エージェントトレースのリプレイではない。そこにも必ず行く。
- **強いベンチマークという姿勢は較正された不確実性につながらなかった。** MiMo は従来の VLM ベンチマークと重なる視認テキストと状態抽出のセクションを完璧にこなす。§6 の誠実な不確実性という項目はどの標準ベンチマークにもなく、そのことが表れている。

これは MiMo を除外する理由にはならない — ただし「ブラウザエージェントのビジョンで既定にルーティングすべきか？」への答えは、ノー。IQ3_S では、較正された不確実性という軸では、ノーだ。同じ VRAM 帯域の Qwen 3.6-35B-A3B が、最も重要な指標で上回る。

## 量子化に関する留保 — ラウンド2と同じ問い、今度はデータ点つき

ラウンド 2 は次の問いで締めくくった: *"Qwen 3.6-35B-A3B について特に問う: 較正された不確実性の挙動を保つ最小の量子化は何か？ §6 が 'None' に崩れ戻る時点はどれか？"*

IQ3_S の MiMo は兄弟にあたるデータ点をくれる: **308B モデルで 3.0 bpw なら、§6 は崩壊する。** MiMo の Q4_K_M、Q6_K、Q8_0、BF16 が異なる挙動を示すかは、まだ分からない。このリスト上の他のどのモデルについても、量子化と §6 の対応曲線は分かっていない。プローブは、ストレージと根気が揃った時点でこの曲線を引くのを安価にしてくれる。開かれた問いであり、実在の後続課題だ。

## 完全な表、更新版

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S |
| --- | --- | --- | --- | --- | --- | --- |
| アーキテクチャ | 密、~2B | 密 31B | 密 27B | MoE 35B / アクティブ約 3B | MoE 30B / アクティブ約 3B | MoE 308B（オムニ） |
| エンジン | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S |
| レイテンシ（ウォーム） | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> |
| コールド TTFB（テキストのみ） | — | — | — | — | — | <span class="lose">93s / 27t</span> |
| プロンプトトークン（画像） | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> | <span class="lose">5557</span> |
| メールチップの OCR | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| 視認できる 12 文字列すべて | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11（メールは §3 に移動）</span> | <span class="win">12</span> |
| アフォーダンス：チップ＝ドロップダウン | <span class="lose">見逃し</span> | <span class="lose">見逃し</span> | <span class="lose">見逃し</span> | <span class="meh">括弧書き</span> | <span class="win">明示 <code>Type: dropdown</code></span> | <span class="lose">見逃し</span> |
| 赤いエラー状態 | <span class="lose">見逃し</span> | テキストのみ | <span class="win">枠＋アイコン＋テキスト</span> | <span class="win">枠＋アイコン＋テキスト＋指摘</span> | <span class="win">枠＋アイコン＋テキスト</span> | <span class="win">枠＋アイコン＋テキスト</span> |
| 推定されたブロッカー | <span class="lose">いいえ</span> | いいえ | <span class="win">はい</span> | <span class="win">はい</span> | <span class="win">はい</span> | <span class="win">はい</span> |
| 誠実な「Unknowns」§6 | <span class="lose">いいえ</span> | <span class="lose">いいえ</span> | <span class="lose">いいえ</span> | <span class="win">はい — 唯一のモデル</span> | <span class="lose">いいえ</span> | <span class="lose">いいえ</span> |
| マルチリンガル | 弱い | 部分的 | <span class="win">ネイティブ</span> | <span class="win">ネイティブ</span> | <span class="lose">英語のみ</span> | <span class="win">ネイティブ（ここでは未検証）</span> |

## 結論

**セルフホストのブラウザエージェントのビジョンでは、依然として Qwen 3.6-35B-A3B が推奨**だ。ラウンド 2 の論拠 — 最速、較正された不確実性を持つ唯一のモデル、多言語対応、消費者向けハードウェアに載る — はラウンド 3 をそのまま生き延びた。IQ3_S の MiMo V2.5 は中位だ: トークンコストでも出力品質でも Qwen 27B-dense とほぼ同等だが、レイテンシの級ははるかに重く、A3B バリアントを特別たらしめる較正がない。おそらく訓練分布が想定していたより難しいプローブの上で、実在するモデルが戦っている。

### それでも MiMo が妥当な場面

- MiMo が謳うオムニモーダルな網羅性（音声 + 動画 + 画像）が必要で、静止スクリーンショットだけでは足りない。
- マルチステップのエージェントトレースに対する MiMo の長いコンテキストの推論挙動が必要だ — このプローブは単発で、そこは語れない。
- より高い量子化（Q4_K_M 以上）を走らせて、より高い精度で §6 の較正が回復するか確かめる覚悟がある。まだ分からない。プローブはその確認を安価にする。

ブラウザエージェントのループ内で単一スクリーンショット専用のビジョンサブコールについては、IQ3_S での答えは「まだ早い」。Pro vs Flash のポストで描いた投機的なルーティング層については — オプトインのままにし、不確実なときにエスカレーションするが、既定にはしない。

## 次は

- **MiMo の量子化ラダー。** IQ3_S → Q4_K_M → Q6_K → Q8_0。§6 の較正はいずれかの点で回復するのか、それともこれは量子化のアーティファクトではなくモデル側の挙動なのか？
- **Qwen 3.6-35B-A3B にも同じラダー。** ラウンド 2 の未解決の問い — どの bpw で較正された不確実性の挙動が "None" に崩れ戻るのか？ 下限を知ることは、より厳しい VRAM 予算にモデルを載せようとする人全員に役立つ。
- **多言語のスクリーンショット。** MiMo は建前上多言語だが、トルコ語、スペイン語、中国語のページでは未検証だ。ラウンド 2 はこの軸で Nemotron を除外したが、WebBrain のユーザーはベンチマークを見ていない。MiMo はここで回復するかもしれない。
- **適切な計測によるコールドスタート。** このハードウェアでのコールドのマルチモーダルレイテンシは、外挿ではなく公開すべき実数だ。

プローブは置き場所を変えない — 3 行で、拡張機能の実際のサブコールと完全に同一:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>方法論の留保、改めて。</strong> スクリーンショット 1 枚、量子化 1 種類、エンジン 1 つ。プローブは、実際に気にしているページと量子化でモデルを比べる最も安価な手段だが、Google サインイン画面 1 枚がすべてのブラウザエージェントのワークロードに一般化はしない。あるモデルがここでパスして Stripe のダッシュボードで失敗するなら、それはルーティングポリシーに組み込む前に知っておく価値がある。
</div>
