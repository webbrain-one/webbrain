---
title: WebBrain Float leaves more room for your page
slug: webbrain-float
sortOrder: -1080
date: 2026-12-30
readTime: 2 min read
description: >
  Try WebBrain Float, our experimental bar for asking questions without narrowing the page. You can switch back to the more stable sidebar at any time.
excerpt: >
  A quick question shouldn’t cost you a column of the table you’re reading. Float keeps the page at full width. Here’s how to try it and when to use the sidebar.
keywords:
  - WebBrain Float
  - floating command bar
  - browser sidebar
  - browser extension
tags:
  - release
  - browser extension
author: Emre Sokullu
authorUrl: https://emresokullu.com
layout: guide
html: true
---

**We’ve released Float, WebBrain’s new experimental interface.** A small command bar floats at the bottom of your tab so you can ask a question without narrowing the page.

<figure>
  <a href="/assets/blog/webbrain-float/bar-en.webp" target="_blank" rel="noopener"><img src="/assets/blog/webbrain-float/bar-en.webp" width="2160" height="1288" alt="WebBrain Float below a four-column comparison table, with the question “Which models can read screenshots?” in the bar."></a>
  <figcaption>The model names on the left and the answers on the right stay in view as you type.</figcaption>
</figure>

Try it on [our model comparison table](/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu#four-models-two-routes-to-a-smaller-deployment). Click the WebBrain icon in your browser’s toolbar or press **Alt+Shift+W**. Ask which models can read screenshots. The conversation opens over the page. When you’re done, press **Esc** and pick up where you left off.

On a laptop, opening a sidebar can push the last column of a table out of view or make a paragraph wrap just as you’re reading it. We want WebBrain to take up less space and interrupt you less. **We’re designing future versions of WebBrain around Float.**

## When the sidebar is still the better choice

Float has fewer features today, and **the right-hand sidebar is still more stable**. The `/schedule` command is a good example. In Float, you can ask WebBrain to check the current tab in five minutes. In the sidebar, you can also name the task, choose a different URL and set an exact time.

<figure>
  <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:16px">
    <a style="flex:2.25 1 360px; min-width:0" href="/assets/blog/webbrain-float/schedule-float.webp" target="_blank" rel="noopener"><img src="/assets/blog/webbrain-float/schedule-float.webp" width="1494" height="1076" loading="lazy" alt="Float’s schedule form with a five-minute delay, an optional repeat interval and a mode selector."></a>
    <a style="flex:1 1 160px; min-width:0; max-width:320px" href="/assets/blog/webbrain-float/schedule-sidebar.webp" target="_blank" rel="noopener"><img src="/assets/blog/webbrain-float/schedule-sidebar.webp" width="986" height="1594" loading="lazy" alt="The full sidebar schedule form, including the task title, timing and target URL."></a>
  </div>
  <figcaption>The same command in Float and in the sidebar. Select either screenshot to see it at full size.</figcaption>
</figure>

You can switch at any time. Click the split-panel icon next to the **×** in Float (**Open full Side Panel**). Your unsent question comes with you. To open the sidebar every time, go to **Settings → General** and turn off **In-page floating overlay**.

## Try Float and tell us what you think

Try Float on a site you use every day. What felt easier? Was there a moment you wanted the sidebar back? [Tell us on GitHub](https://github.com/webbrain-one/webbrain/issues) which browser and site you were using and what you were trying to do. That will help us decide what to bring to Float next.
