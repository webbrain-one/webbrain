---
title: >
  你的 Compass 套餐现在可以运行一个编码智能体
slug: deepseek-harness-webbrain-compass
sortOrder: 100
date: 2026-12-13
readTime: 7 min read
description: >
  WebBrain Companion 可以把 Compass 订阅提供给计算机上的程序，因此在浏览器里回答问题的套餐，现在也成了 DeepSeek Harness 背后的模型。一个订阅，一个浏览器智能体和一个编码智能体。
excerpt: >
  过去，一份 Compass 订阅意味着浏览器里的一个助手。现在它还意味着为你机器上的编码智能体提供一个模型——同一个套餐，同一份每周额度，两份工作。
titleTag: >
  你的 Compass 套餐现在可以运行一个编码智能体 - WebBrain 博客
ogTitle: >
  你的 Compass 套餐现在可以运行一个编码智能体
ogDescription: >
  Companion 在 127.0.0.1 上以 OpenAI 兼容模型的形式提供 Compass，因此 DeepSeek Harness 可以用你已经在付费的套餐来写代码。浏览器集成仍然有效，而且它不再需要为思考额外付费。
twitterTitle: >
  Compass 套餐，附含编码智能体
twitterDescription: >
  同一份每周额度现在同时覆盖你的浏览器助手和你机器上的智能体。以下是这会改变什么，以及不会改变什么。
keywords:
  - WebBrain Compass
  - WebBrain Companion
  - DeepSeek Harness
  - dsh
  - coding agent
  - MCP
  - browser agent
  - local model endpoint
  - OpenAI-compatible
tags:
  - WebBrain Compass
  - WebBrain Companion
  - DeepSeek Harness
  - MCP
lede: >
  到目前为止，一份 Compass 订阅只意味着一件事：浏览器里的一个助手。新的 Companion 改变了这一点。在付费套餐上，它现在可以把 Compass 作为一个普通的 OpenAI 兼容模型提供给计算机上的程序，这意味着你付费的套餐也可以成为编码智能体背后的模型。同样的额度，同样的套餐，第二份工作。
---

这就是要点，值得直说，因为它改变了订阅的用途。过去 Compass 被限制在标签页里：浏览时有用，一天其余时间闲置。在回环地址上提供服务使它成为你本地运行任何事物的模型——而本地运行最显而易见的事物就是编码智能体。

## 实际改变了什么

WebBrain Companion 一直是一个托盘应用，把你的订阅放在一个本地地址上。从这个版本起，它也能对 Compass 本身做同样的事：在付费套餐上打开面板，开启 **向本计算机上的应用提供 WebBrain Compass**，`compass` 和 `compass-max` 就会出现在 `http://127.0.0.1:8327/v1` 上，与其他一切并列。该开关默认关闭，只监听回环地址，网络访问必须保持关闭，而且该服务对这类流量拒绝免费套餐，所以它是付费套餐的功能，而不是任何人都能拨动的设置。

机器上任何 OpenAI 兼容客户端都能使用它，不只是这个 harness：OpenCode、Goose、Kilo Code、Aider 和 Pi 使用相同的 base URL 和模型名，[编码智能体指南](/docs/coding-agents/)给出了每个的精确设置。DeepSeek Harness 是其中之一，而且它首先是一个编码智能体：它做规划、编辑文件、运行命令和测试。

## 一个套餐，两份工作

| 工作 | 由谁完成 | 消耗什么 |
| --- | --- | --- |
| 回答你所在页面的问题、读取表单、填写表单 | WebBrain 扩展、Compass | 你的每周额度 |
| 编写和修改代码、运行测试套件、读取仓库 | DeepSeek Harness，同一套餐 | 同一份每周额度 |

过去，一个编码智能体意味着第二张账单：一个 API 密钥、一份单独的订阅，或一个你必须自行配置和安装的本地模型。现在，已经覆盖你浏览器的套餐也覆盖了日常编码工作，而在你做这件事时浏览器助手继续工作。对于还在付费套餐上犹豫的人，这就是理由：同样的钱买到两个界面而不是一个。

DeepSeek Harness 是这件事的好搭档，因为它小巧且对自身坦率。它里面的一切都是插件，包括模型适配器，因此把它指向一个本地 OpenAI 兼容端点是一次设置更改，而不是一个 fork。而且它的会话日志让每一次工具调用都可被检视，这在模型处于计量套餐时尤为重要。

## 对编码那一半要诚实

两件事同时成立。对于由小改动构成的一天工作，它确实有用：脚本、带测试的 bug 修复、阅读一个陌生的仓库、把两个文件接在一起、一段你能用一句话描述的重构。它不是一个前沿编码模型，也不会像专门的编码订阅那样扛起一次大型多文件改动。如果你大部分工作属于第二类，就把 harness 指向更强的模型，并把 Compass 用在 Compass 擅长的地方。

额度也是共享的，而非翻倍。付费 Compass 按周计量，而一个编码智能体每一轮都会重发它的上下文，所以一次长会话消耗的是你浏览所出自的同一个池子。留意面板里的计量；扩展的 402 是服务在告诉你本周已用完，而不是一个本地猜测。

公平使用仍然适用，而且它的措辞针对异常高量的自动化使用。整天与一个智能体协作的人不是目标；一群这样的智能体才是。

## 浏览器那一半仍是更妙的招法

把 Compass 作为模型提供服务是新事物。较早的集成仍是人们低估的那个：一个小插件 `@webbrain/dsh-local`，把 WebBrain 的 MCP 服务器注册为一组本地 stdio 工具，因此同一个 harness 就能驱动你已经登录的浏览器。

```
dsh plugin --profile web add @webbrain/dsh-local@0.1.0
```

在 **设置 → Bridge → DeepSeek Harness** 中，用 `npx -y @webbrain/mcp-server@0.1.2 pairing-key` 打印出的密钥配对一次，然后让 harness 调用 `mcp__webbrain__webbrain_connection`。会出现六个工具；其中没有一个是原始点击，因为扩展的权限闸门和停止按钮始终在回路里。WebBrain 用 Compass 执行页面工作，harness 读取结果，两半不再为同一页面付两次钱。

## 拉伸额度的五个习惯

1. **提取一次，在 harness 里推理。** 用一个 schema 请求 `webbrain_extract`，然后在 harness 里比较和总结。为每次追问重跑一次浏览器流程是昂贵的习惯。
2. **点名标签页。** 传入 `tab_id`，这样一次运行不会去搜索、猜测并重新读错页面。
3. **不要在长任务上阻塞。** 以 `wait: false` 开始，继续工作，轮询 `webbrain_status`。
4. **尽早停止。** `webbrain_abort` 比再来五次糊涂点击更便宜。
5. **自己回答问题。** 当一次运行返回 `needs_user_input` 时，转达它并用 `webbrain_respond` 回复；最便宜的 token 是一句人话。

## 仍然粗糙的地方

DeepSeek Harness 是一个开发者预览版，并且用大写字母明说：版本会破坏兼容性，而它自己的安全文档直言它尚未经过审计。升级后断裂的是接线，而不是模型——固定插件，把审批策略保持在 `ask`，并在信任一个计划任务之前重新检查 `webbrain_connection`。

该扩展也恰好只持有一个出站桥接套接字：`17373` 上的 WebBrain Cloud、`17374` 上的 MCP、`17375` 上的 LM Studio 插件。把它指向 harness，另外两个就会安静下来，直到你切回去。而且一份 Compass 订阅绑定到一个设备 id，所以重装扩展或换机器，你就是在重新挂接一个付费套餐。

## 十分钟上手

```
npx @deepseek-ai/dsh web                                # 1. the harness
dsh plugin --profile web add @webbrain/dsh-local@0.1.0  # 2. the browser bridge
npx -y @webbrain/mcp-server@0.1.2 pairing-key           # 3. the pairing key
# 4. Companion panel → Serve WebBrain Compass → compass
# 5. Settings → Bridge → DeepSeek Harness → paste → Save & test
```

然后向 harness 要一件两半都用得上的事："读取我仓库里开放的 issue，复现那个关于导出按钮的，并写一个会失败的测试。" harness 用 Compass 规划和编码，WebBrain 用同一套餐读取页面，两半都不为此付第二张账单。

完整设置、模型选项、护栏和一张排错表格都在指南里：[配合 WebBrain 的 DeepSeek Harness](/docs/deepseek-harness/)。

标签：#WebBrain #Compass #DeepSeekHarness #CodingAgent #MCP #BrowserAgent #OpenSource
