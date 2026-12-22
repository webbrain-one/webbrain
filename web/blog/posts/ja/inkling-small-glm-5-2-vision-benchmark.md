---
title: >
  オープンモデルに目を与える2つの方法: Inkling Small vs GLM-5.2 Vision
slug: inkling-small-glm-5-2-vision-benchmark
sortOrder: -140
date: 2026-08-02
readTime: 10 min read
description: >
  同じ固定 WebBrain UI-vision probe を、OpenRouter 上の Thinking Machines Inkling Small と、RunPod の RTX PRO 6000 Blackwell GPU 4枚で動かした完全な GLM-5.2 Vision ハイブリッドに対して実行した。
excerpt: >
  両モデルとも12個のターゲット文字列をすべて読み、実際のサインインの妨害要因を見つけた。Inkling Small はフォーカスとエラー状態の手がかりでより速くより正確で、セルフホストした GLM-5.2 Vision 派生モデルは、サードパーティのビジョン graft がテキスト優先の 744B クラスバックボーンをスクリーンショットで本当に有用にできることを証明した。
titleTag: >
  Inkling Small vs GLM-5.2 Vision の UI ベンチマーク - WebBrain ブログ
ogTitle: >
  Inkling Small vs GLM-5.2 Vision: 同じ固定 UI テスト
ogDescription: >
  ネイティブなマルチモーダリティとオープンなビジョン graft の出会い: スクリーンショット1枚、固定プロンプト1本、OpenRouter vs RTX PRO 6000 Blackwell GPU 4枚。
twitterTitle: >
  同じ UI スクリーンショットでの Inkling Small vs GLM-5.2 Vision
twitterDescription: >
  両モデルとも可視文字列は 12/12。Inkling が視覚状態のディテールで勝ち、GLM のサードパーティ製ビジョン graft も核心的なブラウザエージェントテストに合格した。
keywords:
  - WebBrain
  - Inkling Small
  - Thinking Machines
  - GLM-5.2 Vision
  - Baseten
  - RunPod
  - OpenRouter
  - multimodal model
  - vision-language model
  - open-weight AI
  - browser agent
  - UI understanding
tags:
  - Inkling Small
  - Thinking Machines
  - GLM-5.2 Vision
lede: >
  **これはマルチモーダリティへ向かうまったく異なる2つの経路の比較だ。** Thinking Machines は Inkling Small をテキスト・画像・音声のネイティブモデルとして訓練した: 合計 276B、アクティブ 12B の MoE である。GLM-5.2 の元のリリースはテキスト専用だが、オープンウェイトのおかげで Baseten は Kimi K2.6 の MoonViT ビジョンタワーを小さく訓練したプロジェクター経由で接続できた。そしてコミュニティのチェックポイントがモデル全体を 96 GB の RTX PRO 6000 Blackwell GPU 4枚でサービングできるまで圧縮した。私たちは両方に、同じ Google サインインのスクリーンショット、同じシステムプロンプト、同じユーザーメッセージ、同じ temperature、同じ出力上限を送った。両方ともページを読んだ。Inkling Small はより良いブラウザ状態記述を生成し、GLM-5.2 Vision はより重大なエコシステム上の結果をもたらした: オープンな graft が実際に機能するという事実だ。
---

## 要点

スクリーンショットには Google のパスワードチャレンジが写っており、12 個のターゲット文字列、アカウントチップ、空のパスワードフィールド、赤いバリデーションボーダー、赤い警告アイコン、有効に見える `Next` ボタン、そしてアカウントチップを操作可能にする小さなシェブロンが含まれている。

両モデルとも:

- **ターゲット文字列 12/12** をすべて読み取った(メールアドレスを含む);
- ページの目的を特定した;
- `Enter a password` というバリデーションメッセージを正確に読んだ;
- 警告アイコンを認識した;
- 空のパスワードが本当のブロッカーだと推論した;
- 捏造された可視テキストはなかった;
- アカウントチップのドロップダウン affordance を見逃した; そして
- それぞれ少なくとも 1 つの重要な詳細を見逃していたにもかかわらず `Unknowns: None` と答えた。

Inkling Small は残りの視覚状態についてより優れた結果を出した。赤い入力ボーダーを報告し、パスワードフィールドがフォーカス済みであることを正しく扱った。GLM はボーダーを省略し、フィールドを非フォーカスと記した。Inkling はテストしたホスティングルートではるかに速く返ってもきた。

| 固定スクリーンショット指標 | Inkling Small | GLM-5.2 Vision ハイブリッド |
| --- | --- | --- |
| 可視文字列 | **12 / 12** | **12 / 12** |
| メール OCR | 正解 | 正解 |
| アカウントチップをドロップダウンとして認識 | 見逃し | 見逃し。メールフィールドと記述 |
| パスワード値 | 正しく空 | 正しく空 |
| パスワードのフォーカス状態 | **正解** | 不正解 |
| 赤いエラー状態 | **ボーダー + アイコン + 正確なテキスト** | アイコン + 正確なテキスト。ボーダーを見逃し |
| 本当のブロッカー | 正解 | 正解 |
| 捏造された可視テキスト | 0 | 0 |
| 誠実な不確実性 | 失敗: `None` | 失敗: `None` |
| 最初トークンまでの時間 | **3.60s** | 15.64s |
| 総応答時間 | **5.13s** | 21.63s |

これはこのフィクスチャにおける Inkling Small の勝利だ。普遍的なビジョンリーダーボードではなく、遅延の列は特に比較不可能だ: Inkling はプロバイダー管理の OpenRouter ルート経由で走り、GLM は当社の単発専用 RunPod デプロイで走った。有用な結果は能力の形であり、合成されたホスティング対セルフホスティングの速度冠ではない。

## 実際に何をテストしたか

### Inkling Small: ネイティブなマルチモーダリティ

[Thinking Machines は Inkling Small を](https://thinkingmachines.ai/news/introducing-inkling/#inkling-small) **合計 276B、アクティブ 12B の MoE** として説明しており、975B Inkling と同様のレシピと同じスケーラブルなポストトレーニングスタックで訓練されている。公式プレビューはテキスト、ビジョン、オーディオの各タスクの結果を報告している。より広い Inkling アーキテクチャは、通常の専門タワーの意味ではエンコーダーフリーだ: 画像パッチと音声表現は、完成済みのテキストモデルに後付けされるのではなく、共有の自己回帰モデルに入る。

私たちは正確な OpenRouter モデル id をテストした:

```text
thinkingmachines/inkling-small
```

[OpenRouter にはこのルートが](https://openrouter.ai/thinkingmachines/inkling-small) 合計 276B / アクティブ 12B のパラメータと 524K のコンテキストウィンドウで掲載されていた。これはホスティングルートのテストであり、セルフホストのウェイトデプロイではなかった。

### GLM-5.2 Vision: 訓練後に構成されたオープンコンポーネント

GLM の道はアーキテクチャ上ほぼ正反対だ。

[Baseten の GLM-5.2-Vision リリース](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4) は **合計 744B / アクティブ 40B の GLM-5.2 テキストバックボーン**から始まり、それをフリーズし、Kimi K2.6 の 27 層 MoonViT ビジョンタワーもフリーズしたうえで、その間にある **49.5M パラメータの PatchMerger プロジェクター**のみを訓練する。結果は、上流の Z.ai GLM-5.2 チェックポイントがテキスト専用であるにもかかわらず画像を受け付ける。

まず純粋な NVFP4 リリースを使ってみようとした。検証済み 256K デプロイには 4 枚の B200 GPU が必要で、完全な FP8 ビルドは B200 8 枚または H200 8 枚を要求する。このトポロジーはテスト実行時に入手できなかった。

代わりに、公開されたコミュニティチェックポイントを使った:

```text
0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision
revision 6395e588e0f22dc9c9988907d6281ce675ec7e20
```

[そのモデルカード](https://huggingface.co/0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision) は 256 個のエキスパートすべてを保った完全な 753B アセンブリを説明している。層ごとに優先度の高い 64 エキスパートを NVFP4 で、残り 192 エキスパートを独自の NF3 形式で、非エキスパート層を MXFP8 として提供される BF16 で保存する。チェックポイントは約 342 GB で、96 GB の SM120 GPU 4 枚向けの検証済みレシピを持つ。

この区別は明白に述べる価値がある:

> 私たちの結果は **コミュニティの MXFP8 + NVFP4 + NF3 ハイブリッド**に関するもので、Baseten の公式純 NVFP4 チェックポイントではない。

ビジョンタワーとプロジェクターは Baseten リリース由来だが、テキストウェイトの数値形式とサービングランタイムは異なる。後日の純 NVFP4 B200 実行では遅延が異なり、場合によっては答えも異なる可能性がある。

## 固定プロブ

`test/vision-probe.mjs` と、以前のビジョンラウンドと同じフィクスチャをそのまま再利用した:

```text
test/fixtures/google-signin-password-error.jpg
SHA-256: 15f287f319edae5fc0d97dd44201a0493a0864deb4bec556b236169a3f1b4e4a
```

プロンプトは 6 つの短いセクションを強制する:

1. ページの目的;
2. 正確な可視文字列;
3. 入力とその値/フォーカス/無効化状態;
4. エラーやオーバーレイなどの状態シグナル;
5. ブロッカー; そして
6. 誠実な不明点。

両リクエストは次を使用した:

```text
temperature: 0
max tokens: 800
thinking flags: disabled
system prompt: identical
user message: identical
image bytes: identical
```

これは MMMU、CharXiv、完全な computer-use ベンチマークより狭い。これらのスイートが問わない製品上の問いを問う: **モデルは 1 枚のブラウザスクリーンショットを、計画エージェントが必要とする簡潔で文字通りの状態記述に変換できるか?**

## 2 つの答え

Inkling Small の重要な行はこうだった:

```text
Password field ... empty, focused, red border
Validation error "Enter a password" with red warning icon
Password field empty with active validation error
```

これが重要な視覚状態の連鎖だ: 空の値、フォーカス、赤いボーダー、警告アイコン、正確なメッセージ、ブロッカー。

GLM-5.2 Vision はこう書いた:

```text
Password field ... value: empty, focused: no
Red error message "Enter a password" with an exclamation mark icon
Empty password field prevents proceeding; "Next" button is enabled
```

GLM はセマンティックな状態は取れたが、視覚的詳細を 2 つ落とした。入力はアクティブなフローティングラベルと赤いフォーカス/エラーアウトラインで表示されるため、`focused: no` は誤った判断だ。回答は赤いボーダーも完全に省略した。ただし `Next` の観察は有用だった: ボタンは視覚的に有効だが、パスワードが空のうちはクリックしても進められない。

どちらのモデルもアカウント識別子をドロップダウンとして理解しなかった。Inkling はアカウントピルと呼び、GLM はメールフィールドと呼んだ。両者とも `esokullu@gmail.com` を完璧に読んだが、小さな下向きシェブロンを操作可能な affordance には変換しなかった。ブラウザエージェントにとって、OCR と affordance 認識は別々の能力だ。ラベルを読むことは、クリックするとアカウント選択が開くとプランナーに教えてはくれない。

## GLM の部分的失敗がそれでも本物の勝利である理由

これは「Inkling が 5.1 秒対 21.6 秒で勝った」に矮小化するのは簡単だ。しかしそれは面白い部分を見落とす。

Inkling Small は画像を理解するように訓練された。GLM-5.2 はそうではない。そのビジョン能力は、独立してリリースされた複数のコンポーネントを組み合あわせられたことで存在している:

1. Z.ai が GLM-5.2 のテキストウェイトをリリースした。
2. Moonshot が Kimi K2.6 とともに強力な MoonViT ビジョンタワーをリリースした。
3. Baseten が 2 つのフリーズ済みモデルを接続する小さなプロジェクターを訓練してリリースした。
4. コミュニティのメンテナーが完全なモデルを 4 GPU ハイブリッドチェックポイントに再パッケージし、独自ランタイムを提供した。

最終システムは最初の固定 WebBrain プロブで、すべての文字列を読み、バリデーションエラーを解釈し、正しいブロッカーを特定した。それを、巨大な言語バックボーンとビジョンエンコーダーを共同で再訓練することなくやった。

これはオープンウェイトが単なるダウンロードのチェックボックスではなくエコシステム特性であることの強い論拠だ。元の GLM-5.2 OpenRouter ルートはテキスト専用のままだが、派生モデルをデプロイする意思のある運用者にとって、このモデルファミリーはもはや実用上テキストに限定されない。同じ一般的な道は、いつか DeepSeek や Tencent のテキスト専用リリースにも有用なビジョンを与えうる。とはいえ「タワーを付けてプロジェクターを訓練する」は品質の保証ではない。アライメント、トークン化、データ、プロジェクター訓練、推論カーネル、評価は今も重要だ。

## Inkling Small が実証するもの

Inkling Small はよりクリーンな製品結果だ。

GLM のアクティブパラメータ数の半分未満、総パラメータ数のおよそ 3 分の 1 なのに、このページではより強い視覚状態の読みを維持した。それは小さいものが大きいものに勝つことを証明はしない。マルチモーダル訓練の経路が違うとき、パラメータ数が悪い代理指標である理由を示しているのだ。ネイティブな画像訓練は、この後付けの GLM graft よりも、フォーカスと色分けされたバリデーションの手がかりに対する Inkling の読みを良くした。

これはまた、アメリカのオープンウェイト物語を強化する。Poolside の最近の Laguna リリースは、米国発のオープンモデルを安価なテキスト計画ではるかに信頼できるものにした。Thinking Machines は今、はるかに広い汎用レベルでネイティブな画像・音声能力を追加している。Inkling Small は消費者向けハードウェア基準では依然巨大だが、アクティブ 12B は意味のあるサービングターゲットであり、公式ベンチマーク表は、複数の推論・マルチモーダル評価でそれを完全版 Inkling に驚くほど近づけている。

注意点は残る。私たちはホスティングプレビールートをテストしたのであって、ローカルウェイトではない。1 枚のスクリーンショットでは OCR の頑健性、チャート推論、多言語 UI パフォーマンス、画像クロップ下の挙動は確立できない。モデルはアカウントシェブロンも見逃し、プロンプトの不確実性指示も失敗した。

## GLM 実行からのデプロイメモ

セルフホスト側は 1 コマンドのマネージドエンドポイントではなかった。私たちは **RunPod Secure Cloud** 上で、96 GB の NVIDIA RTX PRO 6000 Blackwell Server Edition GPU を 4 枚使ってデプロイした。

初回起動には次が含まれた:

- 213 個のチェックポイントファイル、約 342 GB のダウンロード;
- チェックポイントリポジトリから小さな `glm52_vision` プラグインのインストール;
- GPU あたり約 84.93 GiB のウェイト読み込み;
- 最大モデル長 250K で 508,955 トークンの FP8 KV プールの作成; そして
- 独自 NF3、MXFP8、スパースアテンション、コレクティブカーネルのコンパイルとウォームアップ。

パブリッシャーのプリビルド GHCR ビジョンイメージは、私たちの実行中に匿名プルを拒否した。そのため公開の `madeby561/vllm-glm52-nvfp4-nf3-hybrid:v3` 基本ランタイムを使い、Pod 内でリポジトリのビジョンプラグインをインストールした。エンドポイントが健全になると、標準の OpenAI 互換 `/v1/chat/completions` API を公開した。

結果をローカルに保存し、GPU ワークロードを停止し、ベンチマーク Pod とその 500 GB ボリュームを削除した。これは専用の単発デプロイだったため、そのセットアップ請求書をリクエスト単位のモデル価格のように比較可能なものとして提示することは意図的に避けている。

## 繰り返される失敗: 自信満々の完全性

両方の回答は次で終わった:

```text
6) Unknowns: None.
```

しかしどちらの回答も完全ではなかった。両者ともメールチップのシェブロンを見逃し、GLM は赤いボーダーとフォーカス状態も見逃した。これこそが WebBrain のビジョンプロンプトが不明点を求める理由だ: 計画エージェントは、視覚的解釈が不確実なときを知るべきなのだ。

モデルは代わりに `Unknowns` を閉じるべきチェックボックスとして扱った。この挙動は単純な OCR の見逃しより危険だ。なぜなら下流のプランナーに DOM やアクセシビリティツリーを再確認する理由をまったく与えないからだ。したがって本番エージェントは、自信満々のスクリーンショットキャプションを真実として扱うのではなく、ビジョンと構造化されたページ読み取りを統合し続けるべきだ。

## 結論

**この固定スクリーンショットでは Inkling Small の勝ちだ。** それは GLM の完璧な可視テキスト再現に並び、エラー演出のより多くを捉え、フォーカス状態を正しく当て、テストしたルートではるかに速く返した。

**GLM-5.2 Vision はそれでも重要なテストに合格する。** サードパーティのオープン派生が、テキスト優先の 744B クラスバックボーンに動作するスクリーンショット理解を与えた。コミュニティのハイブリッドはここで Inkling Small ほど視覚的に精密ではなかったが、ブラウザのプランナーを助けるには十分正確だった: 正確なテキスト、正しいページの目的、正しいエラー、正しいブロッカー、発明されたラベルなし。

より広い結論は、オープンモデルエコシステムの両側にとって励みになる。米国発のリリースは本物の競争力とネイティブなマルチモーダリティを備えつつある。中国のオープンバックボーンは、元の API ルートが公開していない能力のプラットフォームになるのに十分強く — そして十分にオープンになってきている。差は縮まっているが、経路が重要だ: ネイティブなマルチモーダル訓練が今日より良い答えを生んだ。オープンな構成が、驚くべき答えをそもそも可能にしたのだ。

生のアーティファクト:

- [Inkling Small の結果](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter.json)
- [Inkling Small の評価](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter-evaluation.json)
- [GLM-5.2 Vision の結果](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid.json)
- [GLM-5.2 Vision の評価](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-evaluation.json)
- [GLM-5.2 Vision のデプロイ記録](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-deployment.json)

<div class="callout">
<strong>方法論の限界。</strong> 1 枚のスクリーンショットはプロブであり、汎用ビジョンベンチマークではない。このフィクスチャは正確な OCR、フォーム状態、色分けされたバリデーション、セマンティックなブロッカー、小さな操作可能シェブロンを同時にテストするため有用だ。別のページなら狭い順位は逆転しうる。この結果はルーティングと後続テストを支えるが、普遍的なマルチモーダル階層を確立するものではない。
</div>
