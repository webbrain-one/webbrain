---
title: >
  WebBrain 開発で最大の挑戦
slug: biggest-challenge-of-developing-webbrain
sortOrder: -410
date: 2026-10-19
readTime: 2 min read
description: >
  モデルの多様性と変わり続けるウェブサイト：大小を問わないあらゆる LLM と複数のブラウザで動くブラウザエージェントを作ることが、WebBrain で最も難しい問題である理由。
excerpt: >
  最も難しい問題は何かとよく聞かれます。答えは二つあります。すべてのモデル——極小のものも含む——をサポートすることと、変わり続けるウェブサイトに対処することです。
titleTag: >
  WebBrain 開発で最大の挑戦 - WebBrain ブログ
ogTitle: >
  WebBrain 開発で最大の挑戦
ogDescription: >
  Claude for Chrome と違い、WebBrain はあらゆるモデル——大きいもの、小さいもの、極小のもの——と複数のブラウザで、進化し続けるウェブサイト上で動かなければなりません。それが挑戦です。
twitterTitle: >
  WebBrain 開発で最大の挑戦
twitterDescription: >
  すべてのモデル——極小のものも含む——を複数のブラウザでサポートすること——数週間ごとに変わるサイト上で——は、私たちの最も難しい問題です。
keywords:
  - WebBrain
  - browser agent
  - model diversity
  - tiny models
  - LLM quirks
  - cross-browser
  - web automation
  - challenge
tags:
  - model diversity
  - tiny models
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **よく聞かれる質問：WebBrain 開発で最大の挑戦は何か？** 答えは二つの部分からなり、互いに影響し合っています。
---

第一はモデルの多様性です。一つのモデルと一つのブラウザ向けに調整されている Claude for Chrome と違い、WebBrain はあらゆるモデル——大きいものも小さいものも、極小のものも含む——で動くことを保証しなければなりません。それ自体が挑戦です。LLM ごとに癖があり、あるものは過剰に推論し、あるものは手順を飛ばし、あるものはもっともらしく見えて存在しない CSS セレクターを幻覚します。だからこそ、複数のブラウザで、すべてのモデルと共存できるよう努めています。

第二は、ウェブサイトが絶えず進化することです。あるサイト向けの例外ルールを書いても、数か月持ちこたえるとは限りません。運が良ければ数週間動くものの、リデザイン、クラス名の変更、新しい同意ダイアログがそれを壊します。今日の Web にハードコードされたエージェントは、すでに古びつつあります。

それが挑戦です。モデルを一つ追加するたびに癖は倍増し、稼働の一週間ごとに前提は削られていきます。二つの軸すべてが動く的なのです。

でも私たちはこの挑戦が大好きです。そして続けていきます。

タグ：#WebBrain #BrowserAgent #TinyModels #LLMQuirks #CrossBrowser #WebAutomation
