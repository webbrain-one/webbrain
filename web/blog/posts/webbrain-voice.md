---
title: >
  WebBrain Voice: Talk to Webpages in Chrome and Command Your Mac — With Local Whisper When Speech Must Stay On-Device
slug: webbrain-voice
sortOrder: -800
date: 2026-12-26
readTime: 7 min read
description: >
  WebBrain Voice puts a hold-to-speak shortcut (Ctrl+Shift+Space) on every Chrome tab for asking about the page, and turns WebBrain Companion into a voice-command and dictation layer for Mac and Windows. Cloud speech stays opt-in with an ask-first default, Whisper runs fully on-device when you want it to, and we compare the whole approach honestly with OpenAI's new Skydive.
excerpt: >
  One shortcut, two surfaces: hold Ctrl+Shift+Space to ask a question about any page in Chrome, or speak Mac commands and dictation through WebBrain Companion. By default we ask before any audio leaves the machine; installing Whisper keeps transcription entirely local. Here is what WebBrain Voice does, where your audio actually goes, and how it differs from a full-speed desktop agent like Skydive.
titleTag: >
  WebBrain Voice: Talk to Webpages in Chrome & Command Your Mac - WebBrain Blog
ogTitle: >
  WebBrain Voice: Page Q&A in Chrome and Voice Commands on Your Mac
ogDescription: >
  Hold Ctrl+Shift+Space, speak, edit the draft, send. Cloud speech asks first; Whisper transcribes on-device when you choose it. An honest look at what WebBrain Voice is — and what it isn't.
twitterTitle: >
  WebBrain Voice Is Here
twitterDescription: >
  Ask any page in Chrome by voice, command your Mac, dictate in editors — with optional local Whisper for fully offline speech.
keywords:
  - WebBrain Voice
  - voice commands
  - speech to text
  - Whisper
  - offline dictation
  - local Whisper
  - Chrome extension
  - WebBrain Companion
  - OpenAI Skydive
  - computer use
  - browser AI
  - voice interface
  - local AI
  - privacy
html: true
lede: >
  WebBrain Voice is a hold-to-speak layer over the browser and the desktop: press Ctrl+Shift+Space on any page in Chrome to ask about what's on screen, or use the same keys through WebBrain Companion to give your Mac a command and to dictate text in editors. Transcription runs through WebBrain Cloud only after an explicit ask, or entirely on-device through Whisper — your call, per setting, not per prayer.
tags:
  - release
  - webbrain
  - webbrain-companion
  - computer-use
  - local-llm
  - offline-ai
  - privacy
---

## Why voice, and why now

Voice just became a serious computing interface. On December 14, 2026, OpenAI launched [Skydive](https://openai.com/index/meet-skydive/), a feature in the ChatGPT desktop app that watches your screen and acts on spoken instructions — clicking, typing, and navigating across apps at, by OpenAI's own numbers, more than ten times the speed of its previous computer-use capabilities ([TechCrunch measured the gap against ChatGPT's older voice-based computer use at roughly 17×](https://techcrunch.com/2026-12-14/openais-skydive-offers-high-speed-voice-controlled-computer-use/)). Within days it reached Windows as well. Reviews have been impressed and wary in equal measure: [Bloomberg's week-long test](https://www.bloomberg.com/news/articles/2026-12-22/openai-skydive-review-how-well-can-chatgpt-run-your-computer-by-voice) concluded the feature suits well-chosen tasks rather than round-the-clock assistance, citing cost caps and the privacy implications of a model that consumes a continuous video feed of your screen.

That launch validates a bet we have been making from a different angle. WebBrain Voice is not a model that drives your whole desktop on a live video feed. It is a voice layer over two surfaces you already use — the browser and the desktop companion — where the unit of work is a question about a page or a short command, and where the path your audio takes is a setting you control.

## What you actually get

### Ask about any page in Chrome

Hold `Ctrl` + `Shift` + `Space` on any webpage and speak: a question about the article you're reading, the terms in that contract PDF, the difference between the two pricing tables on the tab next to it. Release the keys and the transcription appears as a draft you can edit before it goes anywhere. `Enter` sends it, `Esc` during recording cancels. On first use, the side panel opens so you can review where your audio will go and explicitly allow microphone access.

The on-page shortcut requires WebBrain 57.0.4 or later. On older versions — or if the companion app claims the shortcut first — the microphone in the side panel does the same job.

### Command your Mac through WebBrain Companion

The companion app turns the same keystrokes into desktop commands. Install Whisper under **Local models → Offline dictation**, choose **Enable voice commands** from the menu bar, allow the microphone, then stand in Finder, hold the shortcut, say "Open Notes," and release. For editing text inside documents you need macOS 14 or later plus Accessibility access for Companion; if a command needs to see a specific window, the app additionally asks for Screen Recording access. One detail worth knowing: voice commands must be re-enabled each time you restart Companion — they are off by default on launch.

### Dictate in editors, including Windows

In a supported editor such as Notepad, hold `Ctrl` + left `Alt` + `Space` while speaking; release to insert the transcribed text locally, `Esc` to cancel. On Windows builds of Companion that offer dictation, the same local Whisper install powers it.

## Where your audio actually goes

This is the part we want to be unambiguous about, because "voice AI" means very different things depending on who is listening.

| Setting | Path of your speech | Offline? |
|---|---|---|
| Default | WebBrain **asks before** sending audio through WebBrain Cloud to OpenAI | No |
| WebBrain Companion · Whisper (Settings → Speech in the extension) | Whisper transcribes on your machine; dictation needs no pairing key | Yes |

Transcription is only half the story. Companion transcribes Mac commands locally, and simple requests like "Open Notes" execute entirely on your machine; other requests can send *text* to WebBrain Compass by default, and you choose which window previews, if any, are shared with the vision model. In Chrome, the model you selected can receive your prompt and the page context when you press send. Local transcription means your microphone never streams to a server; it does not mean the answer to your question is computed locally. The extension's consent and model settings define that boundary, and the [voice page](https://webbrain.one/voice/) documents each path.

## How WebBrain Voice differs from a Skydive-style agent

|  | WebBrain Voice | OpenAI Skydive |
|---|---|---|
| Where it lives | Chrome extension + companion desktop app | ChatGPT desktop app (macOS at launch, Windows days later) |
| What the model sees | Page context you send; window previews only when you opt in | Continuous live video of your whole screen |
| Speech path | Ask-first cloud ASR, or fully local Whisper | Proprietary multimodal pipeline |
| Interaction loop | Hold, speak, release, **edit the draft**, send | Speak, watch it act in real time, steer mid-task |
| Access and licensing | Free extension, open source under [GPL](/blog/why-webbrain-33-is-gpl); companion downloadable | Pro plans (with EEA/UK/Switzerland limits at launch) and Business Premium, with weekly usage caps |

These are different bets, not the same product with different logos. Skydive's demos show where high-speed, continuous-operation agents can go, and that is genuinely impressive. WebBrain Voice bets that most browser work wants a smaller loop: ask about what is already in front of you, edit before sending, keep the audit trail inside the browser you already use, and let the audio path — cloud or local — be an explicit user choice rather than an architectural fact.

## Caveats we are not going to paper over

- The on-page shortcut is gated on WebBrain 57.0.4+; older installs fall back to the side-panel mic.
- Voice commands reset on every Companion restart until re-enabled.
- Some Companion versions ask you to confirm dictated text before inserting it.
- The demo recordings on the voice page use synthetic speech and trimmed waits; real sessions are messier than the demos.
- Local Whisper accuracy depends on your hardware and microphone — small models on thin laptops will mishear you, especially in noisy rooms.
- Even with local Whisper, your *question* still reaches the model you selected, along with page context in Chrome.
- Windows dictation depends on your Companion build offering Offline dictation.

## Getting started

Install the extension from the [Chrome Web Store](https://chromewebstore.google.com/detail/webbrain/ljhijonmfahplgbbacgcfnaihbjljhhb), grab [WebBrain Companion](https://webbrain.one/companion/#download) for Mac, and read the step-by-step [Talk to WebBrain page](https://webbrain.one/voice/) — it covers the consent flow, the Whisper install, and every keyboard shortcut. If the phrase "open source under GPL" in the table above caught your attention, [why the extension is GPL](/blog/why-webbrain-33-is-gpl) is the companion post on exactly what that guarantees you.

## Bottom line

Voice-first computing is no longer a demo category — it has a flagship product, and reviewers are already weighing its speed against its always-on video feed and usage caps. WebBrain Voice takes the same input modality and inverts the defaults: the question is scoped to the page in front of you, the draft is editable before it sends, audio asks before it leaves, and Whisper keeps it home when you choose. It is less cinematic than a desktop agent driving your mouse at ten times human speed. It is also auditable, free, GPL-licensed, and yours to control — which is exactly the trade we have been trying to make since day one.
