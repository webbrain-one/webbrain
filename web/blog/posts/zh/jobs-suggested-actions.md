---
title: >
  WebBrain 阅读职位发布：面向 Indeed、Greenhouse、Lever、Workday 和 LinkedIn 的建议操作
slug: jobs-suggested-actions
sortOrder: -307
date: 2026-12-14
readTime: 4 min read
description: >
  在 Indeed、Greenhouse、Lever、Workday、LinkedIn Jobs 或 Glassdoor 上打开一个职位发布，WebBrain 的侧边栏现在提供一键操作：总结职位并与你保存的个人资料匹配、提取薪资和任职要求、起草量身定制的申请、对职位列表排名，或调研公司。
excerpt: >
  WebBrain 的建议操作胶囊现已覆盖招聘垂直领域。在职位发布页上，你可以使用 Summarize this job & match to me、Extract salary/requirements/benefits 和 Draft a tailored application；在招聘网站的列表页上，你可以使用 Rank these listings；在的公司或评价页面上，你可以使用 Research this company — 全部为只读，且绝不会替你投递申请。
titleTag: >
  职位发布和公司页面的建议操作 — WebBrain 博客
ogTitle: >
  WebBrain 阅读职位发布：匹配、薪资、申请、公司调研
ogDescription: >
  一键生成与你个人资料匹配的职位摘要、提取薪资和任职要求、量身定制的申请草稿、职位列表排名和公司调研 — 只读，适用于 Chrome 和 Firefox。
twitterTitle: >
  WebBrain 现在可以阅读职位发布
twitterDescription: >
  Indeed、Greenhouse、Lever、Workday、LinkedIn Jobs 和 Glassdoor 上的职位发布现在支持一键匹配、薪资/任职要求、申请草稿和公司调研操作。只读。Chrome 和 Firefox。
keywords:
  - WebBrain
  - jobs
  - recruiting
  - Indeed
  - Greenhouse
  - Lever
  - Workday
  - LinkedIn Jobs
  - Glassdoor
  - job application
  - salary
  - browser agent
  - Chrome extension
tags:
  - jobs
  - recruiting
  - LinkedIn
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335) 的第八个切片面向求职者。** 在 Indeed、Greenhouse、Lever、Workday、LinkedIn Jobs 或 Glassdoor 上打开一个职位发布，侧边栏会提供 **Summarize this job & match to me** —— 它阅读职位要求并与你保存的个人资料对比，指出你匹配之处和不匹配之处 —— **Extract salary, requirements & benefits**，以及 **Draft a tailored application**，它把你的经验对应到对方的措辞，却从不填写任何表单。在招聘网站的职位列表或搜索页面上，你可以使用 **Rank these listings for me**；在的公司或评价页面上，你可以使用 **Research this company**。一切都是只读的：WebBrain 绝不会代表你投递、提交、关注或发送消息。
---

## 同样的模式，用在求职上

职位发布是一个满是要求、你想拿来对照自己的页面，而招聘网站是一个你想分诊处理的列表。在主要的 applicant tracking 网站和 LinkedIn 上，检测基于 URL 形态，每个操作都读取当前打开的标签页 —— 这些网站对普通 fetch 请求设有机器人拦截，所以由浏览器会话来读取正是关键所在。

## 单个职位发布

- **Summarize this job & match to me** 说明职位、公司、地点和工作方式、职级，以及必备和加分的任职要求，然后与你保存的个人资料对比并列出差距。
- **Extract salary, requirements & benefits** 提取薪资范围和货币（或说明未注明）、所需技能和经验、学历、福利和股权激励，以及任何申请步骤或截止日期，并引用发布原文的措辞。
- **Draft a tailored application** 撰写一封简短的求职信和几条简历要点，使用发布中的关键词把你的经验对应到他们的要求 —— 仅以文本形式。除非你要求，否则它不会在表单中输入或提交。

## 一个列表，或一家公司

- 在招聘网站的职位列表或搜索页面上，**Rank these listings for me** 按与你个人资料的匹配度、职位头衔、地点/工作方式薪资对可见的发布进行分诊，并标记重复项和中介的转载。
- 在 LinkedIn 公司页面或 Glassdoor 评价上，**Research this company** 总结公司的业务、规模和融资情况、企业文化和评价口碑（附代表性引用），以及面试中值得追问的内容。

LinkedIn 的 `/in/` 个人资料页面保留现有的 **Research this person** 操作，因此人物和职位不会冲突。

## 设计即只读

这里没有任何操作会替你投递、提交、关注或发送消息。申请是一份你可以编辑的草稿，因为一个自动提交职位申请的智能体是隐患，而不是功能。

## 可用性

适用于 Chrome 和 Firefox，WebBrain 50.10.1 及更高版本。这是 [issue #335](https://github.com/webbrain-one/webbrain/issues/335) 的求职切片；科学、程序员、学生、法律、医疗、金融和专利切片此前已经发布，房地产、新闻、旅行和支持将在之后按同样的模式推出。
