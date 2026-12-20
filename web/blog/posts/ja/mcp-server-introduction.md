---
title: >
  WebBrain MCP: Claude Code、OpenCode、Codexに実際のブラウザセッションへのアクセスを与える
slug: mcp-server-introduction
sortOrder: 90
date: 2026-08-08
readTime: 11 min read
description: >
  WebBrain MCPサーバーを使えば、MCP対応のあらゆるコーディングエージェント — Claude Code、OpenCode、Codex、Cursor — がブラウザのタスクを、すでに認証済みの実際のブラウザに委任できます。ヘッドレスでのログイン作業も、Cookieの転送も不要です。フォームへの入力、ダッシュボードの確認、SSOの向こう側のページ閲覧をエージェントに頼めば、あなたが実際に使っているブラウザで実行されます。
excerpt: >
  WebBrain MCPサーバーは、Claude Code、OpenCode、Codexを、すでにサインイン済みの実際のブラウザに橋渡しします。ヘッドレスのログインの壁はありません。Cookieの転送もありません。ログイン済みのあらゆるページと操作するよう、コーディングエージェントに頼むだけです。
titleTag: >
  WebBrain MCP: Claude Code + OpenCode + Codexを実際のブラウザで - WebBrain ブログ
ogTitle: >
  WebBrain MCP: Claude Code、OpenCode、Codexを実際のブラウザで
ogDescription: >
  WebBrain MCPサーバーは、MCP対応のあらゆるエージェントに対して、ブラウザのタスクを実際で認証済みのChromiumセッションに委任できるようにします。ヘッドレスのログインの壁はありません。
twitterTitle: >
  WebBrain MCP: Claude Code、OpenCode、Codexを実際のブラウザで
twitterDescription: >
  コーディングエージェントに、すでにログイン済みのあらゆるページ — Stripe、Gmail、GitHub、銀行 — を操作する能力を与えます。頼むだけです。
keywords:
  - WebBrain
  - MCP
  - Model Context Protocol
  - Claude Code
  - OpenCode
  - Codex
  - Cursor
  - browser agent
  - automation
  - authentication
  - headless browser
  - local LLM
  - Chrome extension
tags:
  - MCP
  - Claude Code
  - OpenCode
html: true
lede: >
  WebBrain MCPサーバーは、MCP対応のあらゆるコーディングエージェント — Claude Code、OpenCode、Codex、Cursor — が、ユーザーの実際で認証済みのChromiumセッションにブラウザのタスクを委任できるようにするために作りました。すべてからログアウトした状態で始まるヘッドレスブラウザを起動する代わりに、エージェントはユーザーが普段使っているブラウザプロファイルの中で動くWebBrainに目的を渡し、拡張機能がアクティブなタブでそれを実行します。この記事では、その仕組み、他のブラウザMCPアプローチとの違い、そして任意のエージェントへの接続方法を説明します。
---

```
┌──────────┐  stdio  ┌─────────────────┐  ws://127.0.0.1:17374  ┌──────────────┐
│ Claude   │ ──────▶ │  webbrain-mcp   │ ────────────────────▶ │  Extension   │
│ Code     │  (MCP)  │     server      │    (loopback-only)     │  (authenticated)│
│ OpenCode │         └─────────────────┘                        │  browser      │
│ Codex    │                                                  └──────────────┘
└──────────┘                                                         │
                                                                     ▼
                                                            ┌────────────────┐
                                                            │  Your tabs     │
                                                            │  (signed in,   │
                                                            │   MFA passed)  │
                                                            └────────────────┘
```

## なぜブラウザ自動化にMCPサーバーを？

ヘッドレスのブラウザ自動化ツールは、毎回まっさらな状態から始まります。Cookieもなく、サインインしたセッションもなく、MFAトークンもない。最初に役に立つページを開いた瞬間にログインの壁が現れ、スクリプトに認証情報をハードコードするか、再起動のたびにCookieを手動で再生するしかありません。

WebBrainは設計段階から違います。そのMCPブリッジはChromium拡張機能 — Chrome、Edge、Brave、Opera、Vivaldi — の中で動き、組み込まれたエージェントループはユーザー自身のブラウザプロファイル内に存在します。あなたはすでにGitHub、銀行のポータル、Stripeのダッシュボード、社内の管理ツールにサインイン済みです。拡張機能はユーザーの完全な権限でそれらにアクセスでき、まるで人間がクリックしているのと同じです。通常のFirefox拡張機能はスタンドアロンのブラウザエージェントとして引き続き動作しますが、Firefoxに対応するMV3のoffscreen-documentランタイムがないため、このブリッジをホストできません。

MCPサーバーはその能力をあらゆるMCPクライアントに公開します：

```
Claude Code ──stdio──▶ webbrain-mcp ──ws://127.0.0.1:17374──▶ WebBrain extension ──▶ your tabs
```

MCPクライアント（Claude Code、OpenCode、Codex、Cursor）は`npx -y @webbrain/mcp-server`を子プロセスとして起動します。このプロセスは`127.0.0.1:17374`でローカルのWebSocketリスナーをホストします。WebBrain拡張機能はそのリスナーへ**外向け**に接続します — Manifest V3拡張機能はソケットで受信待ちできないため、方向は固定です。ハンドシェイクが完了すると、MCPクライアントがタスクを送り、拡張機能がブラウザでそれを実行し、結果は同じチャネルを戻ってきます。

## ヘッドレスブラウザMCPツールとの違い

エコシステム内の他のブラウザMCPサーバーは、通常Playwrightなど経由の**ヘッドレスChromium**をラップしています。このアプローチにはトレードオフがあります：

| | **WebBrain MCP** | **ヘッドレスブラウザMCP** |
|---|---|---|
| **認証** | あなたの実際のブラウザセッション — サインイン済みでMFA通過済み | まっさらなブラウザ — 最初の役に立つページでログインの壁 |
| **Cookie管理** | 不要 — 既存のセッションCookieを使用 | 手動でのエクスポート/再生、またはコードへの認証情報注入 |
| **MFA** | そのまま機能 — ブラウザはすでに通過済み | MFAをプログラムで通過できない |
| **ツール面** | タスクレベルの6ツール（委任パターン） | プリミティブな8〜12ツール（navigate、click、type、screenshot…） |
| **安全モデル** | Ask/Act/Devモード、アクション単位の権限ゲート | 信頼境界はMCPクライアント側にのみ |
| **ローカルモデル** | ローカルプロバイダーの完全サポート（llama.cpp、vLLM、Ollama、LM Studio） | MCPサーバーをラップするエージェントフレームワークに依存 |
| **クロスオリジンフレーム** | 拡張機能がiframeへ直接注入（Stripeウィジェット、埋め込みフォーム） | 明示的に対応しない限りSame-Origin Policyにブロックされる |

アーキテクチャ上の決定的な違いは**信頼境界の置き場所**です。ヘッドレスツールは`click`、`type`、`navigate`、`screenshot`といった細粒度のブラウザプリミティブをMCP経由で公開します — それがツール面のすべてです。WebBrainは意図的にそう**しません**。代わりに6つの**タスクレベル**ツールを公開します：

| ツール | 目的 |
|---|---|
| `webbrain_run` | ブラウザのタスクを委任します。`mode='ask'`は読み取り専用。`mode='act'`はクリックや入力が可能で、ブラウザ内での承認がゲートになります。 |
| `webbrain_extract` | 呼び出し側が渡したJSON Schemaに一致する、認証済みページのデータを返します。必ず読み取り専用のAskモードを使用します。 |
| `webbrain_status` | 実行をポーリングする、またはすべての実行を一覧表示します。 |
| `webbrain_respond` | `needs_user_input`で止まっている実行に回答します。 |
| `webbrain_abort` | 実行を停止します。すでに実行されたアクションは取り消されません。 |
| `webbrain_connection` | 拡張機能が接続されているかを報告し、接続されていない場合の対処方法を示します。 |

これは制限ではなく、安全性に関する判断です。WebBrainのcapability × origin権限ゲートは、拡張機能のエージェントループ内（`_executeToolBatch`）で動作し、MCPツール実行パスの中ではありません。ヘッドレスのMCPツールが`click`を直接呼び出すと、この製品がその上に築かれているすべての承認プロンプトを素通りしてしまいます。目的を委任する方式なら、信頼境界は人間のいるブラウザ内に保たれます。

## セットアップ：MCPサーバーを登録する

サーバーはnpmに`@webbrain/mcp-server`として公開されています。MCPクライアントの設定に追加してください：

### Claude Code

```bash
claude mcp add --transport stdio webbrain -- npx -y @webbrain/mcp-server
```

### OpenCode

`~/.config/opencode/opencode.json` に追加：

```json
{
  "mcp": {
    "webbrain": {
      "type": "local",
      "command": ["npx", "-y", "@webbrain/mcp-server"]
    }
  }
}
```

### Codex

```bash
codex mcp add webbrain -- npx -y @webbrain/mcp-server
```

Codexはこれを`~/.codex/config.toml`内のstdio MCPサーバーとして保存します。Codexの
アプリ、CLI、IDE拡張機能は同じホスト設定を共有します。

### Cursor

```json
{
  "mcpServers": {
    "webbrain": {
      "command": "npx",
      "args": ["-y", "@webbrain/mcp-server"]
    }
  }
}
```

設定を追加したら、MCPクライアントを再起動してください。起動時に`npx -y @webbrain/mcp-server`を子プロセスとして起動します。このプロセスは`127.0.0.1:17374`にバインドし、拡張機能の接続を待ちます。

## ブラウザ拡張機能を接続する

MCPサーバーだけでは不十分です — WebBrain拡張機能をインストールし、それを向ける必要があります：

1. [WebBrain拡張機能](https://webbrain.one)をChrome、Edge、Brave、Opera、Vivaldiのいずれかにインストールしてブラウザを開きます。
2. **WebBrain → Settings → Bridge** でURLを`ws://127.0.0.1:17374/extension`に設定し、有効化します。
3. MCPクライアントを再起動し（またはMCPサーバープロセスだけ再起動し）、クライアントに`webbrain_connection`を呼び出させて確認します。

拡張機能が保持する外向けブリッジソケットはちょうど1本です。ここに向けるということは、WebBrain Cloud（ポート`17373`）やLM Studioプラグイン（ポート`17375`）には向いて**いない**ということです。接続先を変えたいときは**Settings → Bridge**で切り替えてください。

<div class="callout">
**ネットワークバインドはループバックのみ。** リスナーは`127.0.0.1`にのみバインドします。このポートに到達できるものは何でも、サインイン済みのブラウザを操作できます — 絶対にネットワークやコンテナブリッジへ公開しないでください。出荷時の拡張機能は共有シークレットを送らないため、このポートはローカル信頼済みとして扱ってください。
</div>

## 使用例

設定が済めば、MCPクライアントのツールリストにWebBrainの6ツールが表示されます。あとは自然な形でやり取りします：

> 「Stripeのダッシュボードを開いて、先週の支払い失敗を金額と顧客のメールアドレス付きで一覧して。」

エージェントは次のように呼び出します：

```
webbrain_run(
  task: "open the Stripe dashboard and list last week's failed payments with amounts and customer emails",
  mode: "ask"
)
```

拡張機能がタスクを受け取り、すでに認証済みのダッシュボードを遷移して結果を読み取り、要約を返します。`mode='ask'`は読み取り専用で、クリックも入力も送信もできません。操作が必要なら`mode='act'`を使います。これは影響のあるアクションについて、capability × originの権限ゲートを通じたブラウザ内での承認を要求します。

実行が`needs_user_input`の状態で止まった場合、拡張機能は確認の質問をしています。スナップショットから`run_id`と`clarify_id`を渡して`webbrain_respond`で回答してください。

機械可読な結果が欲しい場合は、JSON Schemaを指定して`webbrain_extract`を使います。Askモードで同じエージェント
ループを通りますが、最終回答が要求した構造に一致することが必要になります：

```
webbrain_extract(
  task: "extract each overdue invoice with customer, amount, and due date",
  output_schema: {
    type: "object",
    properties: {
      invoices: {
        type: "array",
        items: {
          type: "object",
          properties: {
            customer: { type: "string" },
            amount: { type: "number" },
            due_date: { type: "string" }
          },
          required: ["customer", "amount", "due_date"]
        }
      }
    },
    required: ["invoices"]
  }
)
```

## 設定変数

いずれも環境変数で制御され、デフォルト以外の動作が必要ならMCPサーバーの起動前に設定してください：

| 変数 | デフォルト | 意味 |
|---|---|---|
| `WEBBRAIN_BRIDGE_PORT` | `17374` | 拡張機能が接続するポート。 |
| `WEBBRAIN_BRIDGE_PATH` | `/extension` | パスセグメント。Settings内のURLと一致する必要があります。 |
| `WEBBRAIN_COMMAND_TIMEOUT_MS` | `30000` | コマンド単位の応答タイムアウト。 |
| `WEBBRAIN_RUN_TIMEOUT_MS` | `300000` | `webbrain_run`ポーリングのデフォルト上限。 |
| `WEBBRAIN_POLL_INTERVAL_MS` | `1000` | ステータスポーリングの間隔。 |

## WebBrain MCPを使うべきとき

次の場合にはWebBrain MCPを選んでください：

- **すでに認証済みのサイト**（銀行、SaaSダッシュボード、管理パネル、メール）を操作する必要がある
- **MFA**が絡み、プログラムでログインできない
- **明確な安全モード**が欲しい（まず読み取り専用、その後にゲート付きの対話モード）
- 自分のLLMによる**ローカルファーストの実行**が欲しい — API呼び出しがマシン外に出ない
  - 拡張機能が**クロスオリジンのiframe**（Stripeチェックアウトウィジェット、埋め込みフォーム）を処理する必要がある

## セキュリティモデル

拡張機能は`<all_urls>`のホスト権限で動作します。完全な脅威モデルは[`docs/security-model.md`](https://github.com/webbrain-one/webbrain/blob/main/docs/security-model.md)にあります。要点：

- **Askモードは読み取り専用** — 意味的な読み取りツール（`get_accessibility_tree`、`read_page`、`extract_data`など）のみ利用可能です。クリック、入力、遷移はできません。
- **Actモードはアクション単位の承認を要求** — 影響のあるすべてのツール（click、type、navigate、execute_js、network、download）が決定的な`(capability, host)`権限ゲートを通ります。オリジンごとにAllow/Always/Denyを選択します。
- **Plan-before-Act** — 任意の構造化プランナーがブラウザツールを実行する前に動き、サイドパネルに編集できる確認カードが承認用に表示されます。
- **ループ検出** — 3つの独立した検出器（一般的な繰り返し、座標クリック、遷移）が、エージェントが同じアクションの繰り返しに詰まった場合に停止させます。
- **プロンプトインジェクション防御** — ページ由来の内容は`<untrusted_page_content>`マーカーで囲まれ、モデルがそれを命令ではなくデータとして扱うようにします。

ブリッジ自体はループバック専用です。HTTP(S)ページや拡張機能以外のブラウザオリジンからの接続は、拡張機能のソケットを置き換える前に拒否されます。承認された接続は、拡張機能の`hello`フレームを`client: "webbrain-extension"`付きで提示する必要があります。

タグ: #MCP #ModelContextProtocol #ClaudeCode #OpenCode #Codex #Cursor #BrowserAgent #Automation #LocalLLM
