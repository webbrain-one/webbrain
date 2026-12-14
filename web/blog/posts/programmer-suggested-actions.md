---
title: >
  WebBrain now reads your stack: suggested actions for package pages, Q&A, issues, CI, and errors
slug: programmer-suggested-actions
sortOrder: -301
date: 2026-12-14
readTime: 5 min read
description: >
  Open an npm, PyPI, crates.io, Go, RubyGems or Packagist page and WebBrain's side panel now offers one-click actions: summarize the library, check its versions and security advisories, and find real usage examples. Stack Overflow questions, GitHub issues and Actions runs, and any stack trace get their own actions.
excerpt: >
  WebBrain's suggested-action pills now cover a programmers vertical. One click summarizes a package with its license, popularity and maintenance health, checks versions against the GitHub Advisory Database, pulls the top-voted Stack Overflow answer, summarizes a GitHub issue, explains a failed CI run, or decodes a stack trace — all read-only.
titleTag: >
  Suggested actions for packages, Stack Overflow, GitHub issues and CI — WebBrain Blog
ogTitle: >
  WebBrain reads your stack: package, Q&A, issue, CI and error actions
ogDescription: >
  One-click library summaries, GitHub Advisory vulnerability checks, Stack Overflow answers, GitHub issue and CI explanations, and stack-trace decoding — in Chrome and Firefox.
twitterTitle: >
  WebBrain now reads your stack
twitterDescription: >
  npm/PyPI/crates/pkg.go.dev pages, Stack Overflow, GitHub issues and Actions runs, and stack traces now get one-click read-only actions. Chrome and Firefox.
keywords:
  - WebBrain
  - npm
  - PyPI
  - crates.io
  - pkg.go.dev
  - RubyGems
  - Packagist
  - GitHub Advisory Database
  - Stack Overflow
  - GitHub issue
  - GitHub Actions
  - stack trace
  - dependency
  - browser agent
  - Chrome extension
tags:
  - npm
  - PyPI
  - Stack Overflow
  - GitHub
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **The scientific-paper actions were one slice of [issue #335](https://github.com/webbrain-one/webbrain/issues/335); this is the programmers slice.** Open a package page on npm, PyPI, crates.io, docs.rs, pkg.go.dev, RubyGems or Packagist and the side panel now offers **Summarize this library**, **Check versions & vulnerabilities**, and **Find usage examples**. A Stack Overflow or Stack Exchange question gets **Explain this Q&A** with the top-voted answer. A GitHub issue gets **Summarize this issue & repro**, and a GitHub Actions run gets **Explain this failed build**. Any page whose text looks like a stack trace gets **Explain this error**. Every one is a read-only Ask action that names the exact free JSON endpoint, so even a small local model can run it — and none of them installs, runs, comments, or re-runs anything on your behalf.
---

## Same pattern, new audience

A suggested action is just three things: recognize the page from its URL, decide what a person most wants to do here, and hand the model a prompt that names the exact tools and endpoints. The scientific vertical did that for papers; this one does it for the places developers actually land — package registries, Q&A sites, issue trackers, CI logs, and the occasional wall of red stack-trace text.

## Packages: what it is, is it safe, how do I use it

| Pill | What it does |
| --- | --- |
| **Summarize this library** | Reads the registry metadata and the README and reports what the package does, its entry points and API surface, latest version and release cadence, license, popularity (downloads or stars), key dependencies, and maintenance health. |
| **Check versions & vulnerabilities** | Compares the latest version to the one on the page, then queries the free [GitHub Advisory Database](https://github.com/advisories) for security advisories with severity and the fixed version. If GitHub has nothing, it says "no advisories found," not "definitely safe." |
| **Find usage examples** | Pulls copy-pasteable import and call snippets from the README and the project's own docs, noting the version each targets and flagging deprecated calls. |

It covers **npm** (`registry.npmjs.org`), **PyPI** (`pypi.org/pypi/<pkg>/json`), **crates.io**, **docs.rs**, **pkg.go.dev** (via deps.dev), **RubyGems**, and **Packagist**. Each prompt hard-codes that ecosystem's real API and the matching GitHub Advisory Database ecosystem label (`npm`, `pip`, `rust`, `go`, `rubygems`, `composer`), so the agent does not have to guess — the same lesson from the paper actions, where guessing an API shape produced a run of 400s. The advisory lookup is deliberately a **GET** to `api.github.com/advisories`, because Ask mode treats a POST as a mutation and would refuse it; that is also why OSV.dev, whose query endpoint is POST-only, is not used here.

## Q&A, issues, and CI

- **Explain this Q&A** (Stack Overflow and the wider Stack Exchange network): reads the question and answers, and pulls the ranked answers from the [Stack Exchange API](https://api.stackexchange.com) so the accepted or top-voted solution, its caveats, and better alternatives come through cleanly. It maps each host to its API site id (`stackoverflow`, `superuser`, `serverfault`, `askubuntu`, or the `*.stackexchange.com` subdomain).
- **Summarize this issue & repro** (GitHub issues): restates the report, the reproduction steps and environment, expected versus actual behavior, current triage, and which code a fix would touch — with the structured issue from the GitHub API. It does not comment, label, or close anything.
- **Explain this failed build** (GitHub Actions runs): reads the failed job log, pins the failing step and error line, explains the likely cause, and suggests the config or code change. If the log is collapsed, it says which part it could not read.

## Any stack trace gets explained

Some errors do not live on a friendly site — they are a page full of `TypeError: … is not a function` and `at … (file:line:col)` frames. A stack-trace signal over the page text adds **Explain this error**, which identifies the exception and the deepest in-project frame, explains the root cause, and gives concrete fix steps. A normal prose page never triggers it.

## Read-only, and honest about coverage

Every action runs in Ask mode and says so: no installs, no `npm add`, no comments, no re-runs, no pushes. And where a source is incomplete — an empty advisory list, a collapsed CI log, a truncated trace — the prompt tells the model to report that plainly rather than claim safety or completeness. Because the prompts name the exact endpoints, a small local model can execute the whole flow without a frontier planner.

## Availability

Chrome and Firefox, in WebBrain 50.9.0 and later. This is the programmers slice of [issue #335](https://github.com/webbrain-one/webbrain/issues/335); the scientific slice shipped first, and the students, legal, finance, medical and patents slices are planned next on the same pattern.
