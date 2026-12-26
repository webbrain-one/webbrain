---
title: >
  WebBrain 现已支持 Ollama 启动交接
slug: ollama-launch-handoff
sortOrder: -10
date: 2026-07-02
readTime: 4 min read
description: >
  新的 Ollama 启动交接可以通过一条终端命令为 WebBrain 配置本地 Ollama 模型。该集成尚未进入 Ollama 上游，但在我们推进官方集成的过程中，今天已可从 esokullu/ollama 分支获取。
excerpt: >
  WebBrain 现在可由 Ollama 启动命令完成配置：选择一个本地模型，打开 WebBrain 交接页面，确认浏览器提示，扩展便会自动切换到 Ollama。它尚未进入上游 Ollama，但你今天就可以从该分支试用。
titleTag: >
  WebBrain 现已支持 Ollama 启动交接 - WebBrain 博客
ogTitle: >
  WebBrain 现已支持 Ollama 启动交接
ogDescription: >
  在我们推进上游 Ollama 集成的同时，从 Ollama 复刻分支试用新的 WebBrain 交接。
twitterTitle: >
  WebBrain 现已支持 Ollama 启动交接
twitterDescription: >
  一条命令即可把本地 Ollama 模型交接给 WebBrain，并在浏览器扩展中启用它。
keywords:
  - WebBrain
  - Ollama
  - local LLM
  - browser agent
  - open source
  - Chrome extension
  - Firefox extension
  - Ollama launch
tags:
  - Ollama
  - Firefox extension
html: true
lede: >
  我们有了首个可用的 **Ollama 启动** WebBrain 交接。从本地构建的 Ollama，你可以运行一条命令，选择一个模型，批准 WebBrain 的浏览器提示，WebBrain 就会把其本地提供方切换到该 Ollama 模型。这尚未集成进上游 Ollama。目前，你可以从 [esokullu/ollama 的 codex/ollama-webbrain-launch-handoff 分支](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff) 安装它。我们希望 Ollama 会将其集成到上游。
---

<figure>
  <img src="/assets/webbrain-ollama-heart.png" alt="WebBrain 标志、一颗心和 Ollama 标志，用于启动交接公告">
  <figcaption>WebBrain 现在可以从 Ollama 启动命令接收本地 Ollama 设置信息。</figcaption>
</figure>

## 交接做了什么

WebBrain 早已支持 Ollama 作为兼容 OpenAI 的本地提供方。新的交接消除了这一设置过程中设置页面的繁琐步骤。

不必打开 WebBrain 设置、输入本地基础 URL、挑选模型并手动检查上下文窗口，Ollama 可以打开一个已附带正确值的 WebBrain 启动 URL：

- 所选的 Ollama 模型
- 兼容 OpenAI 的本地基础 URL，例如 `http://127.0.0.1:11434/v1`
- 检测到的上下文窗口
- 一个来源标记，让 WebBrain 知道这来自 Ollama

随后 WebBrain 会请求一次浏览器确认，然后才更新本地 Ollama 提供方并将其设为活动状态。

## 从该分支试用

截至本文发布时，该集成还不是官方上游 Ollama 构建的一部分。要现在试用，请从该分支构建：

```bash
git clone https://github.com/esokullu/ollama.git
cd ollama
git switch codex/ollama-webbrain-launch-handoff
cmake -S . -B build -G Ninja -DOLLAMA_MLX_BACKENDS=
cmake --build build --parallel 8
```

在允许浏览器扩展来源的情况下启动 Ollama。这是必需的，因为 WebBrain 从 `chrome-extension://` 或 `moz-extension://` 来源运行，而 Ollama 用来源白名单保护其本地 HTTP API：

```bash
OLLAMA_ORIGINS="chrome-extension://*,moz-extension://*" ./ollama serve
```

然后，在另一个终端中：

```bash
./ollama launch webbrain --model qwen3.5:9b
```

你应当看到类似这样的输出：

```text
Opening WebBrain Ollama setup:
  https://webbrain.one/launch/ollama?baseUrl=http%3A%2F%2F127.0.0.1%3A11434%2Fv1&contextWindow=262144&model=qwen3.5%3A9b&source=ollama

Confirm the WebBrain prompt in your browser to use qwen3.5:9b via Ollama.
```

## 它看起来是什么样

启动 URL 会打开 WebBrain，并询问是否为所选的 Ollama 模型配置该扩展。

<figure>
  <img src="/assets/ollama-webbrain-confirm.png" alt="WebBrain 用于配置 qwen3.5:9b Ollama 模型的确认对话框">
  <figcaption>WebBrain 从 Ollama 启动交接中接收模型、提供方 URL 和上下文窗口。</figcaption>
</figure>

确认后，WebBrain 会在页面上显示一条成功消息。

<figure>
  <img src="/assets/ollama-webbrain-configured.png" alt="接受 Ollama 交接后的 WebBrain 配置成功消息">
  <figcaption>该扩展确认 Ollama 模型已配置完毕并准备就绪。</figcaption>
</figure>

打开 WebBrain 面板，活动提供方现在是 `Ollama (Local)`。

<figure>
  <img src="/assets/ollama-webbrain-panel-thinking.png" alt="WebBrain 侧边面板在响应时使用 Ollama 本地提供方">
  <figcaption>WebBrain 通过侧边面板使用本地 Ollama 提供方。</figcaption>
</figure>

随后模型就会从你的本地 Ollama 服务器作出响应。

<figure>
  <img src="/assets/ollama-webbrain-response.png" alt="WebBrain 侧边面板显示来自本地 qwen3.5:9b Ollama 模型的响应">
  <figcaption>交接之后，本地 Ollama 模型在 WebBrain 内作出回答。</figcaption>
</figure>

## 为什么这很重要

本地浏览器代理应当自始至终都保持本地化。如果你已经安装了 Ollama 模型，WebBrain 就不该让你复制提供方 URL 或手动匹配模型名称。交接让 Ollama 成为你选择模型的地方，让 WebBrain 成为你在浏览器中使用它的地方。

这也是一个更好的开源循环：Ollama 提供服务模型，WebBrain 控制浏览器，而用户让这两部分都可检查、可自托管。

当前实现位于 [codex/ollama-webbrain-launch-handoff 分支](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff)。我们希望它能进入 Ollama 本体，让 WebBrain 的设置成为所有人常用的 `ollama launch webbrain --model ...` 路径。
