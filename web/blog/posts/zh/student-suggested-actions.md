---
title: >
  用 WebBrain 学习：面向课程、Wikipedia、LMS 仪表盘和讲座视频的推荐操作
slug: student-suggested-actions
sortOrder: -302
date: 2026-12-14
readTime: 4 min read
description: >
  打开一节 Khan Academy 课程、一篇 Wikipedia 条目、一个 Coursera 或 MIT OCW 页面，或你的 Canvas/Classroom 仪表盘，WebBrain 的侧边栏现在提供一键学习操作：简单解释、制作抽认卡、自测问答、汇总待交作业与成绩、制定学习计划，或把讲座视频变成抽认卡。
excerpt: >
  WebBrain 的推荐操作按钮现已覆盖学生垂直场景。在课程和 Wikipedia 条目上你会得到简单解释、制作抽认卡和考考我；在 Google Classroom、Canvas、Schoology、D2L 和 Blackboard 上你会得到汇总待交作业与成绩和制定学习计划；讲座视频则得到从这节讲座生成抽认卡——全部为只读。
titleTag: >
  用 WebBrain 学习：面向课程、Wikipedia、LMS 仪表盘和讲座视频的推荐操作 - WebBrain 博客
ogTitle: >
  WebBrain 学生版：解释、抽认卡、测验和学习计划
ogDescription: >
  一键简单解释、抽认卡、自测问答、LMS 截止日期与成绩汇总、学习计划以及讲座抽认卡——支持 Chrome 和 Firefox。
twitterTitle: >
  WebBrain 现在帮你学习
twitterDescription: >
  Khan、Wikipedia、Coursera、MIT OCW、Google Classroom、Canvas、D2L 和讲座视频现在都支持一键解释、抽认卡、测验和学习计划操作。Chrome 和 Firefox。
keywords:
  - WebBrain
  - students
  - Khan Academy
  - Wikipedia
  - Coursera
  - edX
  - MIT OpenCourseWare
  - Google Classroom
  - Canvas
  - flashcards
  - study plan
  - browser agent
  - Chrome extension
tags:
  - Khan Academy
  - Wikipedia
  - Google Classroom
  - Canvas
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335) 的第三个切片是为学生准备的。** 打开一节 Khan Academy 课程、一篇 Wikipedia 条目、一个 Coursera 或 MIT OpenCourseWare 页面，侧边栏就会提供 **简单解释**、**制作抽认卡** 和 **考考我**。打开你的 Google Classroom、Canvas、Schoology、D2L 或 Blackboard 仪表盘，你会得到 **汇总待交作业与成绩** 和 **制定学习计划**。在看录播讲座？**从这节讲座生成抽认卡** 会把字幕稿变成一个卡组。这些操作都不会替你写答案、提交作业或改动页面——每个操作都是只读的。
---

## 同样的模式，瞄准学习

科研和程序员切片表明，一个推荐操作无非是：从 URL 识别页面，选出人们在那里最想做的事，然后给模型一个点名具体工具的提示词。对学生来说，这些工具几乎都是产品里现成的——用 `read_page` 读课程，用 `read_pdf` 读阅读材料，用 `read_youtube_transcript` 读讲座——所以这个垂直场景完全不需要外部 API。这让它成为迄今成本最低、风险最小的切片。

## 课程与条目

在 Khan Academy、Coursera、edX、MIT OpenCourseWare、Brilliant 和 Udacity 的课程页面，以及 Wikipedia 条目上：

- **简单解释** 用平实语言重讲这个概念，配一个具体类比，解释页面默认你已经懂的前置术语，最后给出两三点值得记住的内容。
- **制作抽认卡** 生成 10-15 组问答，从基础到进阶排序，可直接粘贴进 Anki 或写在纸上。
- **考考我** 写出 6-10 道记忆与应用题，并把答案放在题目**下方**，这样你可以先真正自测再偷看答案。

## 你的 LMS 仪表盘

在 Google Classroom、Canvas/Instructure、Schoology、D2L/Brightspace 和 Blackboard 上：

- **汇总待交作业与成绩** 读取可见的作业、日期和成绩，并标出已逾期或有风险的项目。
- **制定学习计划** 把这些截止日期变成逐日安排，优先处理任务量大、成绩偏低的部分，并在最终确定前询问你每天有多少小时。

## 讲座视频

一段录播讲座会得到 **从这节讲座生成抽认卡**，它用 `read_youtube_transcript` 抓取字幕稿，并把它做成同样的问答卡组——与已有的 *总结这个视频* 并列。如果某个视频没有字幕稿，它会直说，而不是编造一份。

## 有意保持只读

每个学生操作都在 Ask 模式下运行，绝不提交、点击、输入或改动页面——因为你最不想看到的就是一个替你答完测验、或在作业上按下 Submit 的智能体。它负责解释、练习和规划；学习由你来完成。

## 可用性

Chrome 和 Firefox，WebBrain 50.9.0 及以后版本。这是 [issue #335](https://github.com/webbrain-one/webbrain/issues/335) 的学生切片；科研与程序员切片已先于它发布，法律、金融、医疗和专利将按同一模式随后推出。
