---
title: >
  WebBrain MCP：让 Claude Code、OpenCode 和 Codex 访问你的真实浏览器会话
slug: mcp-server-introduction
sortOrder: 90
date: 2026-08-08
readTime: 11 min read
description: >
  WebBrain MCP 服务器让任何支持 MCP 的编码代理——Claude Code、OpenCode、Codex、Cursor——把浏览器任务委托给你真实的、已经完成身份验证的浏览器。没有无头浏览器的登录折腾，没有 Cookie 搬运。只要让代理去填写表单、查看仪表盘，或读取 SSO 背后的页面，它就会在你实际使用的浏览器里运行。
excerpt: >
  WebBrain MCP 服务器把 Claude Code、OpenCode 和 Codex 桥接到你真实的、已登录的浏览器。没有无头登录墙，没有 Cookie 搬运。只要让你的编码代理去与你已登录的任何页面交互。
titleTag: >
  WebBrain MCP：Claude Code + OpenCode + Codex 在你的真实浏览器中 - WebBrain 博客
ogTitle: >
  WebBrain MCP：Claude Code、OpenCode、Codex 在你的真实浏览器中
ogDescription: >
  WebBrain MCP 服务器让任何支持 MCP 的代理把浏览器任务委托给你真实的、已认证的 Chromium 会话。没有无头登录墙。
twitterTitle: >
  WebBrain MCP：Claude Code、OpenCode、Codex 在你的真实浏览器中
twitterDescription: >
  让你的编码代理能够与你已经登录的任何页面交互——Stripe、Gmail、GitHub、银行。开口即可。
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
  我们构建 WebBrain MCP 服务器，是为了让任何支持 MCP 的编码代理——Claude Code、OpenCode、Codex、Cursor——都能把浏览器任务委托给用户真实的、已完成身份验证的 Chromium 会话。代理不再启动一个对一切都没有登录状态的无头浏览器，而是把目标交给运行在用户已在使用的浏览器配置文件中的 WebBrain，由扩展在活动标签页中执行。本文解释它的工作原理、它与其他浏览器 MCP 方案的区别，以及如何把它接入你选用的代理。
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

## 为什么为浏览器自动化提供 MCP 服务器？

无头浏览器自动化工具每次都从零开始。没有 Cookie，没有已登录的会话，没有 MFA 令牌。第一个有用的页面就把你挡在登录墙外，你要么把凭据硬编码进脚本，要么每次重启后手动重放 Cookie。

WebBrain 在设计上就不同。它的 MCP 桥运行在 Chromium 扩展内部——Chrome、Edge、Brave、Opera 或 Vivaldi——内嵌的代理循环就住在用户自己的浏览器配置文件里。你已经登录了 GitHub、你的银行门户、你的 Stripe 仪表盘和你的内部管理工具。扩展可以带着用户的完整权限访问它们，完全就像人在点击一样。常规的 Firefox 扩展仍可作为独立浏览器代理工作，但它无法承载这座桥，因为 Firefox 没有对应的 MV3 offscreen-document 运行时。

MCP 服务器把这一能力暴露给任何 MCP 客户端：

```
Claude Code ──stdio──▶ webbrain-mcp ──ws://127.0.0.1:17374──▶ WebBrain extension ──▶ your tabs
```

MCP 客户端（Claude Code、OpenCode、Codex、Cursor）把 `npx -y @webbrain/mcp-server` 作为子进程启动。该进程在 `127.0.0.1:17374` 上托管一个本地 WebSocket 监听器。WebBrain 扩展**向外**拨向该监听器——Manifest V3 扩展不能在套接字上监听，所以方向是固定的。握手完成后，MCP 客户端发送一个任务；扩展在浏览器中执行它；结果沿同一通道回流。

## 与无头浏览器 MCP 工具的区别

生态中的其他浏览器 MCP 服务器通常通过 Playwright 或类似方案封装一个**无头 Chromium**。这种做法有权衡：

| | **WebBrain MCP** | **无头浏览器 MCP** |
|---|---|---|
| **身份验证** | 你真实的浏览器会话——已登录，已通过 MFA | 全新浏览器——第一个有用页面就撞上登录墙 |
| **Cookie 管理** | 无需管理——使用现有会话 Cookie | 手动导出/重放，或在代码中注入凭据 |
| **MFA** | 开箱即用——你的浏览器已经通过 | 无法以编程方式通过 MFA |
| **工具面** | 6 个任务级工具（委托模式） | 8–12 个原语工具（navigate、click、type、screenshot…） |
| **安全模型** | Ask/Act/Dev 模式，逐操作权限门 | 信任边界仅位于 MCP 客户端 |
| **本地模型** | 完整的本地提供方支持（llama.cpp、vLLM、Ollama、LM Studio） | 取决于封装 MCP 服务器的代理框架 |
| **跨源框架** | 扩展直接注入 iframe（Stripe 小组件、嵌入式表单） | 除非显式处理，否则被同源策略阻止 |

关键的架构差异在于**信任边界的位置**。无头工具通过 MCP 暴露细粒度的浏览器原语（`click`、`type`、`navigate`、`screenshot`）——这就是全部的暴露面。WebBrain 有意**不**这样做，而是暴露六个**任务级**工具：

| 工具 | 用途 |
|---|---|
| `webbrain_run` | 委托一个浏览器任务。`mode='ask'` 为只读；`mode='act'` 可以点击和输入，受浏览器内审批门控。 |
| `webbrain_extract` | 返回符合调用方提供的 JSON Schema 的已认证页面数据。始终使用只读 Ask 模式。 |
| `webbrain_status` | 轮询某次运行，或列出所有运行。 |
| `webbrain_respond` | 回答处于 `needs_user_input` 状态的运行。 |
| `webbrain_abort` | 停止一次运行。已经执行的操作不会被撤销。 |
| `webbrain_connection` | 报告扩展是否已连接，未连接时如何修复。 |

这不是限制——而是一个安全决策。WebBrain 的 capability × origin 权限门运行在扩展的代理循环（`_executeToolBatch`）内部，而不是 MCP 工具执行路径内部。直接调用 `click` 的无头 MCP 工具会绕过该产品赖以建立的每一个审批提示。而委托一个目标则把信任边界留在浏览器里，留在人所在的地方。

## 设置：注册 MCP 服务器

该服务器以 `@webbrain/mcp-server` 发布在 npm 上。把它加入你的 MCP 客户端配置：

### Claude Code

```bash
claude mcp add --transport stdio webbrain -- npx -y @webbrain/mcp-server
```

### OpenCode

加入 `~/.config/opencode/opencode.json`：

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

Codex 会将其作为 stdio MCP 服务器存储在 `~/.codex/config.toml` 中。Codex 的
应用、CLI 和 IDE 扩展共享该主机配置。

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

添加配置后，重启 MCP 客户端。启动时它会派生 `npx -y @webbrain/mcp-server` 作为子进程。该进程绑定到 `127.0.0.1:17374`，等待扩展连接。

## 连接浏览器扩展

仅有 MCP 服务器还不够——你需要安装 WebBrain 扩展并将其指向该服务器：

1. 在 Chrome、Edge、Brave、Opera 或 Vivaldi 中安装 [WebBrain extension](https://webbrain.one) 并打开浏览器。
2. 在 **WebBrain → Settings → Bridge** 中，把 URL 设为 `ws://127.0.0.1:17374/extension` 并启用它。
3. 重启你的 MCP 客户端（或只重启 MCP 服务器进程），然后让客户端调用 `webbrain_connection` 进行验证。

扩展只持有一条出站桥接套接字。把它指向这里，就意味着它*没有*指向 WebBrain Cloud（端口 `17373`）或 LM Studio 插件（端口 `17375`）。需要更换目标时，在 **Settings → Bridge** 下切换。

<div class="callout">
**网络绑定仅限回环地址。** 监听器只绑定 `127.0.0.1`。任何能到达该端口的东西都能驱动你已登录的浏览器——切勿把它暴露到网络或容器桥接上。出厂的扩展不发送任何共享密钥，因此请把该端口视为 trusted-local。
</div>

## 使用示例

配置完成后，MCP 客户端会在其工具列表中看到六个 WebBrain 工具。你可以自然地与它们交互：

> "打开我的 Stripe 仪表盘，列出上周失败的付款，包含金额和客户邮箱。"

代理会调用：

```
webbrain_run(
  task: "open the Stripe dashboard and list last week's failed payments with amounts and customer emails",
  mode: "ask"
)
```

扩展接收任务，在已经认证的仪表盘里导航，读取结果并返回摘要。`mode='ask'` 是只读的——它不能点击、输入或提交。需要交互时使用 `mode='act'`，它会通过 capability × origin 权限门，对有后果的操作要求浏览器内审批。

如果某次运行以 `needs_user_input` 状态停止，说明扩展正在提出一个澄清问题。使用 `webbrain_respond`，传入快照中的 `run_id` 和 `clarify_id` 来回答。

若需要机器可读的结果，请配合 JSON Schema 使用 `webbrain_extract`。它
在同一条代理循环上以 Ask 模式运行，但要求最终答案
符合所请求的结构：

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

## 配置变量

全部由环境变量驱动；若需要非默认行为，请在启动 MCP 服务器之前设置它们：

| 变量 | 默认值 | 含义 |
|---|---|---|
| `WEBBRAIN_BRIDGE_PORT` | `17374` | 扩展连接的端口。 |
| `WEBBRAIN_BRIDGE_PATH` | `/extension` | 路径段；必须与 Settings 中的 URL 一致。 |
| `WEBBRAIN_COMMAND_TIMEOUT_MS` | `30000` | 每条命令的回复超时。 |
| `WEBBRAIN_RUN_TIMEOUT_MS` | `300000` | `webbrain_run` 轮询的默认上限。 |
| `WEBBRAIN_POLL_INTERVAL_MS` | `1000` | 状态轮询间隔。 |

## 何时使用 WebBrain MCP

在以下情况下选择 WebBrain MCP：

- 你需要与**已经完成身份验证的网站**交互（银行、SaaS 仪表盘、管理面板、邮件）
- 涉及 **MFA**，且你无法以编程方式登录
- 你需要**显式的安全模式**（先只读，再受门控的交互模式）
- 你需要用自己的 LLM 实现**本地优先执行**——没有任何 API 调用离开你的机器
  - 你需要扩展处理**跨源 iframe**（Stripe 结账小组件、嵌入式表单）

## 安全模型

扩展以 `<all_urls>` 主机权限运行。完整威胁模型见 [`docs/security-model.md`](https://github.com/webbrain-one/webbrain/blob/main/docs/security-model.md)。要点：

- **Ask 模式是只读的**——只有语义读取工具（`get_accessibility_tree`、`read_page`、`extract_data` 等）可用。不能点击、输入或导航。
- **Act 模式要求逐操作审批**——每个有后果的工具（click、type、navigate、execute_js、network、download）都要经过确定性的 `(capability, host)` 权限门。你按源选择 Allow/Always/Deny。
- **Plan-before-Act**——在任何浏览器工具执行之前，可选的结构化规划器会先运行，侧边栏会渲染一张可编辑的审阅卡片供审批。
- **循环检测**——三个独立检测器（通用重复、坐标点击、导航）会在代理陷入重复动作时将其停止。
- **提示注入防御**——来自页面的内容会被包裹在 `<untrusted_page_content>` 标记中，使模型把它当作数据而非指令。

桥本身仅限回环。来自 HTTP(S) 页面和非扩展浏览器源的连接会在替换扩展套接字之前被拒绝。被接受的连接必须出示带有 `client: "webbrain-extension"` 的扩展 `hello` 帧。

标签：#MCP #ModelContextProtocol #ClaudeCode #OpenCode #Codex #Cursor #BrowserAgent #Automation #LocalLLM
