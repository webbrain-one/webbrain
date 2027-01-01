---
title: >
  Meet Murshid OS: a minimal live Linux that boots straight into the guide
slug: murshid-os-preview
sortOrder: -1130
date: 2027-01-01
readTime: 7 min read
description: >
  Murshid OS 0.2.3 is a developer-preview live Linux distribution: a read-only Debian 13 base that boots into the Murshid browser on a Wayland desktop, with the WebBrain extension, Hermes 1.1.2, Pi 1.12.0, Pi Web 0.26.1 and WebBrain Companion ready out of the box. Live images for x86-64 and ARM64 run entirely in RAM; an experimental installer exists for physical PCs.
excerpt: >
  A 1.2-1.7 GB live image that opens a dual-engine browser, an agent and a coding tool in one session — then wipes everything at shutdown. Here is what Murshid OS 0.2.3 actually ships, how its read-only security model works, and where the preview honestly stops.
titleTag: >
  Murshid OS 0.2.3 preview coverage - WebBrain Blog
ogTitle: >
  Meet Murshid OS: a minimal live Linux that boots straight into the guide
ogDescription: >
  Murshid OS 0.2.3 pairs a read-only Debian 13 live image with the Murshid browser, Hermes, Pi and WebBrain Companion. Images, security model, keyboard-first workflow and honest preview limits.
twitterTitle: >
  Murshid OS 0.2.3: a live Linux that boots into a browser, an agent and a coding tool
twitterDescription: >
  A minimal Debian 13 live distro with Murshid, Hermes, Pi and WebBrain Companion preinstalled — read-only base, RAM overlay, clean session at power-off.
keywords:
  - Murshid OS
  - live Linux
  - Debian 13
  - Salik Desktop
  - Wayland
  - labwc
  - Hermes agent
  - Pi Web
  - WebBrain Companion
  - AI-native Linux
  - minimal Linux distro
tags:
  - release
  - browsers
  - webbrain
  - ai-agents
html: true
lede: >
  Murshid OS 0.2.3 is a small live Linux distribution that starts into the Murshid browser on a Wayland desktop, with Hermes, Pi, Pi Web and WebBrain Companion ready to use — a web-first system in the spirit of Chrome OS, except the browser, the agent and the coding tool are all open source, and nothing stays behind after you shut down.
---

## What it is

Murshid OS is a developer-preview live distribution that makes one opinionated choice for you: instead of a desktop environment waiting to be configured, the system boots directly into work. The Welcome screen opens first — you can connect your existing AI plan or a local model through WebBrain Companion there, or skip straight to browsing. The desktop itself is a deliberately small Wayland stack we call Salik Desktop: labwc for windows, Waybar for the top bar, the foot terminal, NetworkManager and PipeWire. *Sālik* means the traveler on the path; the system is named for the journey, not the destination.

The base is Debian 13, but the image is not a general-purpose distro with extra apps bolted on. It is closer to an appliance: one browser, one agent, one coding tool, and a subscription bridge — booted in seconds from USB or a virtual machine.

## The images

Two architectures ship today, and both can be built locally with Docker if you would rather verify than trust:

| Target | Format | Size |
| --- | --- | --- |
| Intel & AMD PC (live) | ISO | 1.66 GB |
| Intel & AMD PC (UTM) | UTM bundle | 1.66 GB |
| Apple Silicon (UTM Fast) | UTM bundle, 6 GB VM | 1.21 GB |
| ARM64 UEFI VM | ISO | 1.26 GB |
| ARM64 UEFI (UTM) | UTM bundle with ISO attached | 1.26 GB |

All downloads carry SHA-256 checksums, and release notes live on the project's GitHub home. On an Intel or AMD PC you can additionally run an experimental installer that writes Murshid OS to disk from the Welcome screen.

## One session, four tools

Everything runs in Murshid tabs, and there is no setup wizard, package manager or installer screen in the live session. What comes preinstalled:

| Component | Version | What it does |
| --- | --- | --- |
| Murshid browser | 0.2.3 | Dual-engine browsing: Chromium fills the desktop with Blood Browser inside, Spaces, tabs and Boosts, and the WebBrain extension preinstalled. WebBrain reads the page in front of you and answers with your own AI plan or a local model. |
| Hermes agent | 1.1.2 | Open with the `H` key from the top bar. Choose the computer's own AI or sign in; new agents inherit the selected model. |
| Pi & Pi Web | 1.12.0 / 0.26.1 | A coding workspace that works without a network — run `pi` in the terminal or open Pi Web in a browser tab with `P`. Both share the Companion profile. |
| WebBrain Companion | — | Connects existing AI subscriptions into one local endpoint, shows weekly plan usage, installs local models (for example Bonsai 2 27B) in a few clicks, and adds voice: talk to the desktop and let the Companion open apps, type and act for you. |

The workflow is keyboard-first: `H` opens the agent, `Alt+T` the terminal, `P` the coding workspace, `B` shows the desktop, `Super+E` opens files, and `Space+C` cycles keyboard layouts. A shortcuts guide is one key away at any time.

## Why so little of it

The design argument is that every package, service and saved file is one more line an attacker can reach — the project even points at a whole site cataloguing glibc bugs as a reminder. So the surface stays small, and the pieces that remain are hardened in a specific way:

- **Read-only base.** The system is a SquashFS image: Debian 13, browser, Hermes, Pi and Companion. No writable system disk, no persistent layer, no swap or hibernation.
- **RAM overlay.** Chats, cookies, keys and project files live in memory. Power off and the overlay is gone; the next boot starts fresh.
- **Non-root user.** Automatic login has no administrator rights.
- **Sandboxed browser.** The Chromium sandbox stays on, and Blood runs under Bubblewrap.
- **Local only.** Hermes and Companion listen on `127.0.0.1` inside the machine.
- **No gems.** No shared folders, no shared clipboard, no baked-in keys or accounts.

That last trio matters most in a VM: the escape paths people expect from virtual machines — shared clipboards, folder sharing, injected credentials — are simply absent.

## Honest limits

This is a 0.2.3 preview, and the project says so plainly. The live session is English-only. The x64 disk installer is experimental and uses unencrypted ext4, so it is a developer toy rather than a daily-driver install; Secure Boot and dual boot are untested. Files and sign-ins from a live session do not transfer to an installed system — export anything you want to keep before shutdown. And Hermes and Pi are separate third-party projects: Murshid OS integrates them and ships them offline, but it is not affiliated with them.

The direction of travel is clear: more developer agents and OpenClaw support are planned, with the goal of a small live system where you pick your own agents without carrying the rest of a desktop distribution. The whole thing is GPL-3.0-or-later, with source browsable and issues open on GitHub.

## Bottom line

Murshid OS is the most complete expression yet of a simple idea: the browser, the agent and your AI subscriptions should be the operating system's default apps, not things you assemble yourself afterwards. As a preview it is honest about its rough edges — an experimental installer, no Secure Boot story, and a session that evaporates at power-off. But as a 1.2–1.7 GB image you can boot on a Mac, a PC or a VM, read a page in Chromium, fact-check it in Blood with WebBrain, hand work to Hermes and code offline with Pi — then walk away leaving nothing behind — it makes an unusually concrete case that an AI-native desktop is practical today, not hypothetical. If you already use [Murshid's dual-engine browsing](/blog/murshid-view-with-blood), the OS is what that looks like when the browser is the whole system.
