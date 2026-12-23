---
title: >
  WebBrain for Websites 1.0.0: the WordPress plugin is out
slug: webbrain-wordpress-plugin
sortOrder: -570
date: 2026-12-23
readTime: 3 min read
description: >
  WebBrain for Websites 1.0.0 brings the AI assistant to your WordPress site. The official WordPress.org listing is still in review, but the plugin ZIP is installable today.
excerpt: >
  The AI assistant for your WordPress site is out. The store listing is still in review — but you can install the plugin from the ZIP right now. Here is how.
titleTag: >
  WebBrain for Websites 1.0.0: the WordPress plugin is out - WebBrain Blog
ogTitle: >
  WebBrain for Websites 1.0.0: the WordPress plugin is out
ogDescription: >
  WebBrain for Websites 1.0.0 puts an AI assistant on your WordPress site. Not in the WordPress.org store yet (review in progress), but the ZIP is installable now.
twitterTitle: >
  WebBrain for Websites 1.0.0: the WordPress plugin is out
twitterDescription: >
  The AI assistant for your WordPress site is out. Store listing in review — install the ZIP now.
keywords:
  - WebBrain for Websites
  - WordPress plugin
  - AI assistant
  - embed.js
  - visitor consent
  - WordPress
tags:
  - release
  - wordpress
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain for Websites — the AI assistant that runs on your own website — is now available as a WordPress plugin.** The official WordPress.org listing is still in review, but you do not have to wait for it: the plugin ZIP is ready to install today.
---

First, a clarification about what this is. This is **not** the browser extension. WebBrain for Websites is the product that puts an AI assistant on *your* site: your visitors ask it about your pages, and it answers from your content. The WordPress plugin is the simplest way to add it to a WordPress site — and it is version 1.0.0, out as of today.

## Install it now (the ZIP)

The plugin is **not in the official WordPress.org directory yet**. The listing is in review and should be up soon — but the review is not a blocker. You can install the plugin manually today:

1. Download `webbrain-ai-assistant-for-websites-1.0.0.zip` from the [release page](https://github.com/webbrain-one/webbrain/releases/tag/wordpress-v1.0.0) and verify it against `SHA256SUMS`.
2. In your WordPress admin, go to **Plugins → Add New Plugin → Upload Plugin**, upload the ZIP, and activate it.
3. Open **Settings → WebBrain**, create your site at [sites.webbrain.one](https://sites.webbrain.one/dashboard), paste your Site ID, review the hosted-processing disclosure, check the consent box, and enable.

For a first setup, **Ask only** mode is the recommended starting point — the assistant answers questions about your pages without taking any action.

## What the plugin does

- **Explicit opt-in only.** No external requests happen before you configure the plugin and give consent in the admin. Your site stays quiet until you say otherwise.
- **Official loader.** It loads `https://sites.webbrain.one/embed.js` through the WordPress script APIs (`data-site-id`, `defer`) — no third-party script tag slipped in behind your back.
- **Page targeting.** Show the assistant on all public pages, posts only, or selected pages. It skips `wp-admin`, login, previews, private and password-protected content, and WooCommerce checkout and account pages by default.
- **Ask Button and shortcode.** An optional **WebBrain Ask Button** Gutenberg block and a `[webbrain_ask]` shortcode let you place the assistant exactly where you want it. Neither fires an AI request on page load.
- **Consent gate.** An optional local visitor consent gate, with WordPress Consent API support, so you can meet ePrivacy and GDPR expectations your own way.
- **Multisite-safe.** Per-site isolation for WordPress Multisite, and a clean uninstall that leaves no traces behind.

## The honest caveats

- The WordPress.org listing is **still in review**. Until it is approved, you install the ZIP manually (the steps above). We will update this post the moment the store listing is live.
- The assistant uses **hosted processing**: your visitors' questions are processed by the WebBrain service. That is exactly why setup makes you review a disclosure and give explicit consent before enabling anything.
- This is **1.0.0** — the first stable release. It is new and it will have edges. If something breaks, please [open an issue](https://github.com/webbrain-one/webbrain/issues).

## Links

- Source: [integrations/wordpress-plugin](https://github.com/webbrain-one/webbrain/tree/5d8c9559d/integrations/wordpress-plugin)
- Documentation: [webbrain.one/docs/websites](https://www.webbrain.one/docs/websites/)
- [Privacy Policy](https://www.webbrain.one/privacy) · [Terms of Service](https://www.webbrain.one/terms)

## Bottom line

WebBrain for Websites 1.0.0 brings the AI assistant to WordPress sites today. The official store listing is still in review, but the ZIP is installable right now — opt-in only, consent-gated, and Multisite-safe. If you run a WordPress site and want an AI assistant on it, you do not have to wait for the store.