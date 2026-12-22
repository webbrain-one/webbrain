---
title: >
  WebBrain 现已成为 Stripe 副驾驶：流失、优惠券、价格与催款
slug: stripe-suggested-actions
sortOrder: -510
date: 2026-12-14
readTime: 5 min read
description: >
  打开 Stripe 控制台，WebBrain 的侧边栏现在会针对你当前所在的页面建议具体、高价值的账单操作：优化设置以减少流失，查找已流失客户的邮箱，添加产品或优惠券，更新不可变的价格，以宽松或严格的语气起草催款邮件，并跟进逾期账单 — 起草为只读，更改需经批准。
excerpt: >
  WebBrain 的建议操作现已覆盖 Stripe。它不再只是生成通用邮件草稿，而是充当账单管理的副驾驶：流失优化、挽回名单、创建产品与优惠券、更新不可变价格、带语气选项的催款邮件以及账单跟进 — 能只读时就只读，碰钱之前总会先询问。
titleTag: >
  WebBrain 现已成为 Stripe 副驾驶：流失、优惠券、价格与催款 - WebBrain 博客
ogTitle: >
  WebBrain 现已成为 Stripe 副驾驶
ogDescription: >
  在 dashboard.stripe.com 上提供一键式、感知上下文的账单操作 — 流失优化、挽回名单、优惠券、价格更新、催款邮件与账单跟进。只读或需批准。支持 Chrome 和 Firefox。
twitterTitle: >
  WebBrain 现已成为 Stripe 副驾驶
twitterDescription: >
  Stripe 控制台操作：减少流失、查找已流失客户、添加产品和优惠券、更新价格、起草催款邮件、催收账单。需经批准。支持 Chrome 和 Firefox。
keywords:
  - WebBrain
  - Stripe
  - billing
  - churn
  - dunning
  - smart retries
  - coupon
  - payment link
  - subscriptions
  - invoices
  - browser agent
  - Chrome extension
tags:
  - Stripe
  - billing
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335) 的新切片把 WebBrain 带进了 Stripe — 而且这不是通用的邮件草稿。** 在 `dashboard.stripe.com` 上，侧边栏现在会针对你所处的确切页面建议具体、高价值的操作：**优化账单以减少流失**（Smart Retries、续订与扣卡失败邮件、催款间隔、Customer Portal 取消预防）、为挽回名单**查找已流失客户的邮箱**，以及**添加新产品**。在产品页面上：**添加优惠券**、**更新此产品的价格**（Stripe 的价格不可变，因此 WebBrain 会归档旧价格并把新价格设为默认），以及**创建支付链接**。在客户或订阅页面上：以宽松友好或严格正式的语气**起草催款 / 挽回邮件**、**提供折扣以防止流失**，以及**延长试用或暂停订阅**。在账单页面上：**跟进逾期账单**以及**作废或核销该账单**。凡是读取或起草的，都是只读的 Ask 运行；凡是改变金额的，都在 Act 模式下运行，并向你展示确切的更改，在创建、保存、扣款或入账之前等待你的批准。
---

## 从草稿到副驾驶

issue #335 上反复出现的反馈是：一个支付控制台值得的远不止"起草一封通用邮件"。Stripe 是企业真正对抗流失、收取款项的地方，因此 WebBrain 现在表现得像一个运营副驾驶：它读取当前页面，并提出该页面所需要的、具体的、高价值的操作。

检测在 `dashboard.stripe.com` 上按路由形态进行 — 控制台首页与账单设置、`/products/*`、`/customers/*`、`/subscriptions/*` 和 `/invoices/*` 各自展示相应的卡片。营销站点和相似的托管域名则什么都没有。

## 按页面看它建议什么

- **控制台与账单设置** — *优化账单以减少流失* 会带你逐项完成 Smart Retries、即将续订与扣卡失败的客户邮件、合理的催款/重试间隔，以及 Customer Portal 的取消预防与暂停选项。*查找已流失客户的邮箱* 会扫描最近取消的订阅，并生成一张挽回表（邮箱、套餐、金额、流失日期、面临风险的营收）。*添加新产品* 会创建产品、其价格和支付链接。
- **产品页面** — *添加优惠券 / 促销码*（百分比或固定金额，一次性 / 重复 / 永久）、*更新此产品的价格* — 通过归档旧价格、创建新价格并将其设为默认来处理 Stripe 不可变的价格 — 以及*创建支付链接*。
- **客户或订阅页面** — 以你选择的两种语气*起草催款 / 挽回邮件*：面向消费级/SaaS 的**宽松友好**，面向企业级的**严格正式**；*提供折扣以防止流失*；以及*延长试用或暂停订阅*。
- **账单页面** — 附带金额、到期日和托管支付链接地*跟进逾期账单*，以及*作废或核销该账单*。

## 能只读就只读，不能就需批准

扫描与起草类操作（查找已流失邮箱、起草催款或账单邮件）是只读的 Ask 运行：WebBrain 用 `read_page` 读取控制台，从不发送、退款或点击。引导式更改（优化设置、添加产品或优惠券、更新价格、应用折扣、延长或暂停、作废账单）在 Act 模式下运行 — 而且每一次都会告诉你当前值、确切的更改以及即将进行的点击，然后**等待你的批准**，之后才会有任何内容被创建、保存、扣款或入账。钱始终由你决定。

## 可用性

Chrome 和 Firefox，WebBrain 50 及更高版本。这是 [issue #335](https://github.com/webbrain-one/webbrain/issues/335) 的 Stripe 切片；科研、程序员、学生、法律、医疗、金融、专利、招聘、房产、新闻、旅行和支持切片在此之前已经发布。
