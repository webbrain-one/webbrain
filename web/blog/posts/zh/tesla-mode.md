---
title: >
  推出视觉模式（又称"Tesla"模式）：仅凭视觉行动的 WebBrain
slug: tesla-mode
sortOrder: -430
date: 2026-10-28
readTime: 3 min read
description: >
  视觉模式（又称"Tesla"模式）让 WebBrain 仅凭视觉行动。就像靠摄像头驾驶的 Tesla，WebBrain 的 Act 运行只把页面看作截图，并用鼠标和键盘操作。关掉它，WebBrain 就更像 Waymo，额外加上页面的无障碍树。
excerpt: >
  视觉模式（又称"Tesla"模式）让 Act 运行通过截图来看页面，就像只靠摄像头行驶的汽车。关掉它，WebBrain 就更像 Waymo，还会读取页面的结构。
titleTag: >
  推出视觉模式 - WebBrain 博客
ogTitle: >
  推出视觉模式（又称"Tesla"模式）
ogDescription: >
  WebBrain 的视觉模式（又称"Tesla"模式）：输入是截图，输出是鼠标和键盘。关掉它，它就更像 Waymo，把无障碍树当作额外的传感器。
twitterTitle: >
  在 WebBrain 中推出视觉模式
twitterDescription: >
  仅凭视觉（又称"Tesla"模式），就像靠摄像头的 Tesla。关掉它则采用 Waymo 的方式：截图加上页面的无障碍树。
keywords:
  - WebBrain
  - Tesla mode
  - vision mode
  - browser agent
  - computer use
  - screenshots
  - accessibility tree
  - vision language model
tags:
  - Tesla mode
  - vision mode
  - computer use
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **视觉模式（又称"Tesla"模式）只通过像素看网络。** 就像靠摄像头驾驶的 Tesla，WebBrain 的 Act 运行可以直接从截图操作。
---

## 两种驾驶方式

打造自动驾驶汽车有两种众所周知的方式。Tesla 押注摄像头：汽车像人一样看路，其余一切都从画面中推断。Waymo 则堆叠传感器：激光雷达、雷达和摄像头，外加详细地图，让汽车永不依赖单一类型的输入。

浏览器智能体同样面临这个选择。

开启 **视觉模式**（又称"Tesla"模式）时，一次 Act 运行只把标签页看作截图。模型的视野里没有无障碍树、没有元素引用、也没有 CSS 选择器。它在屏幕坐标上点击、输入、滚动和拖拽，就像你用鼠标和键盘那样。

**关闭**视觉模式时，WebBrain 就更像 Waymo。智能体读取页面的无障碍树，通过引用和选择器定位元素，并在需要时把截图作为又一种输入。

## 为什么只用视觉

- **它在页面结构缺失或有误导时也能工作。** Canvas 编辑器、地图、图表、游戏和自定义组件在无障碍树里常常只是一个空框，在屏幕上却一目了然。
- **它看到的和你看到的一样。** 如果 Cookie 横幅盖住了一个按钮，模型看到的是横幅，而不是 DOM 里看似可点击的按钮。
- **如今的模型擅长这个。** 当前的视觉模型指向足够精准，能命中小按钮和链接。WebBrain 会替你把它们的回答映射回页面——无论是 retina 显示屏、浏览器缩放，还是以 0–1000 坐标作答的模型。
- **它保持低成本。** 一次运行从一张完整截图开始。每次操作后，WebBrain 只发送屏幕上变化的部分；当大部分都变了时发送新的完整帧；或者发送一行 "no visible change"。模型需要时可以随时放大小字。

## Waymo 何时胜出

单靠视觉并不总是够用，而当只有页面结构才能完成任务时，WebBrain 已经会自动切换到无障碍树：

- 在文件上传前后的几步，因为原生文件选择器在页面之外打开，截图够不着它；
- 当运行某个站点工作流、其完成状态必须对照页面自身的元素列表来证明时；
- 当你要求它读取整段对话时，任务余下的部分，因为 WebBrain 必须确认它到达了最后一条消息；
- 在 WhatsApp Web 和 Telegram 上，WebBrain 通过页面结构确认聊天对象是谁。

上传完成，或运行离开工作流或聊天页面后，它会以一张新的截图回到视觉模式。

你也可以主动关闭视觉模式：当你使用一个读文本远比读像素好的小型本地模型时，或当你想在长表单的站点上获得最精确的元素定位时。如果你的模型完全不接受图像，WebBrain 会自动回退到无障碍树。

## 如何使用

视觉模式默认是 **Auto**，因此凡是模型接受图像的 Act 运行都已在用它。要更改，请打开 **Settings → Advanced → Vision mode**，选择 **Auto** 或 **Off**。旁边的 **Vision screenshot size** 在细节与 token 之间做权衡：Economy、Balanced 或 Sharp。

你的设置会延续：如果你此前关闭了视觉模式，它会保持关闭。Ask 运行和 Dev 运行不受影响，因为视觉模式只适用于 Act。

选一辆适合路况的车。我们很想听听你开的是哪一辆。

Tesla 和 Waymo 是其各自所有者的商标。WebBrain 与这两家公司均无关联；这些名称只是一种类比。

标签：#WebBrain #VisionMode #TeslaMode #BrowserAgent #ComputerUse #VisionModels #AccessibilityTree
