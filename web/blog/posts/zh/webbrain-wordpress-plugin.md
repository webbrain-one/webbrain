---
title: >
  WebBrain for Websites：WordPress 插件现已发布
slug: webbrain-wordpress-plugin
sortOrder: -570
date: 2026-12-23
readTime: 3 min read
description: >
  WebBrain for Websites 将 AI 助手带到你的 WordPress 网站。查看发布公告与安装指南，包括访客同意控制说明。
excerpt: >
  面向你 WordPress 网站的 AI 助手现已推出。了解如何安装更新后的插件 ZIP 包以及配置可选的访客同意拦截机制。
titleTag: >
  WebBrain for Websites：WordPress 插件现已发布 - WebBrain 博客
ogTitle: >
  WebBrain for Websites：WordPress 插件现已发布
ogDescription: >
  WebBrain for Websites 为你的 WordPress 网站配备 AI 助手。查看发布详情与安装说明。
twitterTitle: >
  WebBrain for Websites：WordPress 插件现已发布
twitterDescription: >
  面向你 WordPress 网站的 AI 助手现已推出。查看更新后的插件安装指南。
keywords:
  - WebBrain for Websites
  - WordPress plugin
  - AI assistant
  - embed.js
  - visitor consent
  - WordPress
tags:
  - release
  - wordpress
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain for Websites —— 运行在你自己网站上的 AI 助手 —— 现已推出 WordPress 插件版。** 最初版本的插件已于 12 月 23 日上线。在 WordPress.org 目录审核期间，请参照下方更新后的手动安装步骤。
---

首先澄清一下它是什么。这**不是**浏览器扩展。WebBrain for Websites 是一款将 AI 助手放到*你自己的*网站上的产品：你的访客可以向它提问有关你网页的问题，它会根据你的内容作答。WordPress 插件是将它添加到 WordPress 网站最简单的方式。

## 安装更新后的插件（ZIP 包）

插件目录上架申请已于 12 月 23 日提交至 WordPress.org。在审核通过之前，请在更新后的 ZIP 包发布后使用该压缩包。如需获取已修复的访客同意门控（consent gate），请等待 **1.0.1 或更高版本**，而不要安装最初的 1.0.0 包：

1. 在 [releases 页面](https://github.com/webbrain-one/webbrain/releases)查找专门面向 WordPress 的发布版本。待可用时下载 `webbrain-ai-assistant-for-websites-1.0.1.zip`（或更新的 WordPress 插件版本），并对照该版本的 `SHA256SUMS` 进行校验。如果修复版尚未列出，请等待其发布。
2. 在你的 WordPress 管理后台前往 **Plugins → Add New Plugin → Upload Plugin**，上传该 ZIP 文件并启用插件。
3. 打开 **Settings → WebBrain**，在 [sites.webbrain.one](https://sites.webbrain.one/dashboard) 创建你的站点，粘贴你的 Site ID，阅读托管处理说明（hosted-processing disclosure），勾选同意框并启用。

首次配置时，建议将 **Ask only** 模式作为起点——助手会回答关于你页面的问题，但不会执行任何操作。

## 插件的功能特性

- **仅显式选择加入（opt-in）。** 在你在后台完成配置并明确表示同意之前，不会发起任何外部请求。除非你另有决定，否则你的站点不会发出任何多余动作。
- **官方加载器。** 它通过标准 WordPress 脚本 API 加载 `https://sites.webbrain.one/embed.js`（`data-site-id`、`defer`）——不会在背后私自插入第三方脚本标签。
- **页面定向显示。** 可选择在所有公开页面、仅文章页或指定页面上显示助手。默认跳过 `wp-admin`、登录页、预览页、私密及密码保护内容，以及 WooCommerce 结账和账户页面。
- **Ask Button 与简码。** 可选的 **WebBrain Ask Button** Gutenberg 区块与 `[webbrain_ask]` 简码，让你可以将助手精确放置在想要的位置。两者在页面加载时均不会触发 AI 请求。
- **同意门控。** 在 1.0.1 或更高版本中启用可选的访客同意门控后，本地门控会在 opt-in 模式下等待访客做出明确选择，或获得 WordPress Consent API 的肯定同意后，才会加载嵌入脚本。默认放行并不等同于同意。更新后请清理页面与脚本缓存；访客撤回同意将在下一次页面加载时停止助手。
- **兼容 Multisite。** 为 WordPress Multisite 提供按站点隔离的设置存储，并在卸载时彻底清理插件设置。

## 坦诚说明与注意事项

- WordPress.org 上架申请已于 12 月 23 日提交，其审核流程与 GitHub 发布相互独立。请仅在更新后的 ZIP 可用时按上述步骤使用。
- 该助手采用**托管处理（hosted processing）**：你访客的问题将由 WebBrain 服务处理。这也正是安装设置会要求你阅读披露说明并在启用任何功能前给出明确同意的原因。
- 1.0.0 为初始发布版本；1.0.1 包含修复后的可选访客同意门控。如果你已经安装了 1.0.0，请在新版 ZIP 发布后及时更新。如果遇到任何问题，欢迎[提交 issue](https://github.com/webbrain-one/webbrain/issues)。

## 相关链接

- 源码：[integrations/wordpress-plugin](https://github.com/webbrain-one/webbrain/tree/main/integrations/wordpress-plugin)
- 文档：[webbrain.one/docs/websites](https://www.webbrain.one/docs/websites/)
- [隐私政策](https://www.webbrain.one/privacy) · [服务条款](https://www.webbrain.one/terms)

## 总结

WebBrain for Websites 将 AI 助手引入 WordPress 站点，支持管理员显式 opt-in、可选访客同意门控以及 Multisite 设置隔离。安装或更新前，请先前往 releases 页面获取已修复的 WordPress ZIP（1.0.1 或更高版本）。