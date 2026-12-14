---
title: >
  Study with WebBrain: suggested actions for lessons, Wikipedia, LMS dashboards, and lecture videos
slug: student-suggested-actions
sortOrder: -302
date: 2026-12-14
readTime: 4 min read
description: >
  Open a Khan Academy lesson, a Wikipedia article, a Coursera or MIT OCW page, or your Canvas/Classroom dashboard and WebBrain's side panel now offers one-click study actions: explain it simply, make flashcards, quiz yourself, summarize due work and grades, build a study plan, or turn a lecture video into flashcards.
excerpt: >
  WebBrain's suggested-action pills now cover a students vertical. On lessons and Wikipedia articles you get Explain this simply, Make flashcards, and Quiz me; on Google Classroom, Canvas, Schoology, D2L and Blackboard you get Summarize due work & grades and Build a study plan; and a lecture video gets Flashcards from this lecture — all read-only.
titleTag: >
  Suggested actions for students: lessons, Wikipedia, LMS and lectures — WebBrain Blog
ogTitle: >
  WebBrain for students: explain, flashcards, quizzes, and study plans
ogDescription: >
  One-click explain-simply, flashcards, self-quizzes, LMS deadline and grade summaries, study plans, and lecture flashcards — in Chrome and Firefox.
twitterTitle: >
  WebBrain now helps you study
twitterDescription: >
  Khan, Wikipedia, Coursera, MIT OCW, Google Classroom, Canvas, D2L and lecture videos now get one-click explain, flashcard, quiz, and study-plan actions. Chrome and Firefox.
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
  **The third slice of [issue #335](https://github.com/webbrain-one/webbrain/issues/335) is for students.** Open a Khan Academy lesson, a Wikipedia article, a Coursera or MIT OpenCourseWare page, and the side panel offers **Explain this simply**, **Make flashcards**, and **Quiz me**. Open your Google Classroom, Canvas, Schoology, D2L or Blackboard dashboard and you get **Summarize due work & grades** and **Build a study plan**. Watching a recorded lecture? **Flashcards from this lecture** turns the transcript into a deck. None of it writes in your answer, submits an assignment, or changes a page — every action is read-only.
---

## The same pattern, aimed at learning

The scientific and programmer slices showed that a suggested action is just: recognize the page from its URL, pick what a person most wants to do there, and hand the model a prompt that names the exact tools. For students the tools are almost always the ones already in the box — `read_page` for the lesson, `read_pdf` for a reading, `read_youtube_transcript` for a lecture — so this vertical needs no external API at all. That makes it the cheapest and lowest-risk slice yet.

## Lessons and articles

On Khan Academy, Coursera, edX, MIT OpenCourseWare, Brilliant and Udacity lesson pages, and on Wikipedia articles:

- **Explain this simply** re-teaches the idea in plain language, with a concrete analogy, defines the prerequisite terms the page assumes, and ends with the two or three things worth remembering.
- **Make flashcards** produces 10-15 question-and-answer pairs, ordered basics-to-harder, ready to paste into Anki or a paper.
- **Quiz me** writes 6-10 recall-and-application questions and puts the answer key **below** them, so you can actually test yourself before peeking.

## Your LMS dashboard

On Google Classroom, Canvas/Instructure, Schoology, D2L/Brightspace and Blackboard:

- **Summarize due work & grades** reads the visible assignments, dates and grades, and flags what is overdue or at risk.
- **Build a study plan** turns those deadlines into a day-by-day schedule, heavier and lower-graded work first, and asks how many hours a day you have before it finalizes.

## Lecture videos

A recorded lecture gets **Flashcards from this lecture**, which pulls the transcript with `read_youtube_transcript` and turns it into the same Q&A deck — sitting alongside the existing *Summarize this video*. If a video has no transcript, it says so instead of inventing one.

## Read-only, on purpose

Every student action runs in Ask mode and never submits, clicks, types, or changes a page — because the last thing you want is an agent that answers a quiz *for* you or hits Submit on an assignment. It explains, it drills, it plans; you do the learning.

## Availability

Chrome and Firefox, in WebBrain 50.9.0 and later. This is the students slice of [issue #335](https://github.com/webbrain-one/webbrain/issues/335); the scientific and programmer slices shipped before it, and legal, finance, medical and patents are planned next on the same pattern.
