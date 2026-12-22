---
title: >
  WebBrain で学ぶ：レッスン、Wikipedia、LMS ダッシュボード、講義動画向けの推奨アクション
slug: student-suggested-actions
sortOrder: -302
date: 2026-12-14
readTime: 4 min read
description: >
  Khan Academy のレッスン、Wikipedia の記事、Coursera や MIT OCW のページ、あるいは自分の Canvas/Classroom ダッシュボードを開くと、WebBrain のサイドパネルは今やワンクリックの学習アクションを提供します：わかりやすく説明、フラッシュカード作成、セルフクイズ、提出物と成績の要約、学習計画の作成、講義動画のフラッシュカード化。
excerpt: >
  WebBrain の推奨アクションピルが学生向けバーティカルをカバーしました。レッスンと Wikipedia 記事では「わかりやすく説明」「フラッシュカード作成」「クイズを出して」、Google Classroom、Canvas、Schoology、D2L、Blackboard では「提出物と成績を要約」「学習計画を作成」、講義動画には「この講義からフラッシュカード」——すべて読み取り専用です。
titleTag: >
  WebBrain で学ぶ：レッスン、Wikipedia、LMS ダッシュボード、講義動画向けの推奨アクション - WebBrain ブログ
ogTitle: >
  学生向け WebBrain：説明、フラッシュカード、クイズ、学習計画
ogDescription: >
  ワンクリックでわかりやすい説明、フラッシュカード、自己クイズ、LMS の締切と成績の要約、学習計画、講義のフラッシュカード——Chrome と Firefox で。
twitterTitle: >
  WebBrain は学習のお手伝いをします
twitterDescription: >
  Khan、Wikipedia、Coursera、MIT OCW、Google Classroom、Canvas、D2L、講義動画が、ワンクリックの説明・フラッシュカード・クイズ・学習計画アクションに対応しました。Chrome と Firefox。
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
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335) の3番目のスライスは学生向けです。** Khan Academy のレッスン、Wikipedia の記事、Coursera や MIT OpenCourseWare のページを開くと、サイドパネルが **わかりやすく説明**、**フラッシュカード作成**、**クイズを出して** を提案します。自分の Google Classroom、Canvas、Schoology、D2L、Blackboard ダッシュボードを開くと、**提出物と成績を要約** と **学習計画を作成** が得られます。収録済みの講義を見ていますか？ **この講義からフラッシュカード** は文字起こしをデッキに変換します。どれもあなたの答えを書き込むことも、課題を提出することも、ページを変えることもしません——すべてのアクションは読み取り専用です。
---

## 同じパターンを、学習に向ける

研究者向けとプログラマー向けのスライスで分かったのは、推奨アクションとはつまりこういうことだ：URL からページを見分け、そこで人が最もやりたいことを選び、使うツールを名指しするプロンプトをモデルに渡す。学生の場合、ツールはほぼ常に同梱済みのもの——レッスンには `read_page`、教材には `read_pdf`、講義には `read_youtube_transcript`——なので、このバーティカルに外部 API は一つも不要です。だからこそ、これまでで最も安価で最もリスクの低いスライスになっています。

## レッスンと記事

Khan Academy、Coursera、edX、MIT OpenCourseWare、Brilliant、Udacity のレッスンページ、および Wikipedia 記事では：

- **わかりやすく説明** は、その考えを平易な言葉で、具体的なたとえを添えて教え直し、ページが前提にしている用語を定義し、覚えておくべき 2〜3 個のポイントで締めくくります。
- **フラッシュカード作成** は、基本から難問の順に 10-15 組の問答を作り、Anki や紙にそのまま貼り付けられる形にします。
- **クイズを出して** は、想起と応用の問題を 6-10 個書き、解答は問題の**下に**置きます。のぞき込む前に本当に自分を試せるように。

## あなたの LMS ダッシュボード

Google Classroom、Canvas/Instructure、Schoology、D2L/Brightspace、Blackboard では：

- **提出物と成績を要約** は、表示されている課題、日付、成績を読み、期限切れや危険水域にあるものを指摘します。
- **学習計画を作成** は、それらの締切を日ごとのスケジュールに変換し、負荷が大きく成績が低いものを優先し、確定前に毎日何時間使えるかを尋ねます。

## 講義動画

収録済みの講義には **この講義からフラッシュカード** が付き、`read_youtube_transcript` で文字起こしを取得して同じ Q&A デッキに仕立てます——既存の *この動画を要約* の並びに仲間入りする形です。動画に文字起こしがなければ、捏造するのではなくその旨を伝えます。

## 意図的な読み取り専用

学生向けアクションはすべて Ask モードで動作し、送信もクリックも入力もページ変更も決して行いません——クイズの答えを*あなたに代わって*出し、課題で Submit を押すエージェントが欲しい人はいないからです。説明し、反復練習させ、計画を立てる。学ぶのはあなたです。

## 提供範囲

Chrome と Firefox、WebBrain 50.9.0 以降。これは [issue #335](https://github.com/webbrain-one/webbrain/issues/335) の学生向けスライスで、研究者向けとプログラマー向けのスライスは先にリリース済み。法務、金融、医療、特許が同じパターンで次に予定されています。
