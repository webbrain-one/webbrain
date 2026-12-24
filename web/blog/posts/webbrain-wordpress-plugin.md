---
title: >
  WebBrain for Websites: the WordPress plugin is out
slug: webbrain-wordpress-plugin
sortOrder: -570
date: 2026-12-23
readTime: 3 min read
description: >
  WebBrain for Websites brings the AI assistant to your WordPress site. See the release and installation instructions, including visitor consent controls.
excerpt: >
  The AI assistant for your WordPress site is out. See how to install the updated plugin ZIP and configure the optional visitor consent gate.
titleTag: >
  WebBrain for Websites: the WordPress plugin is out - WebBrain Blog
ogTitle: >
  WebBrain for Websites: the WordPress plugin is out
ogDescription: >
  WebBrain for Websites puts an AI assistant on your WordPress site. See the release and installation instructions.
twitterTitle: >
  WebBrain for Websites: the WordPress plugin is out
twitterDescription: >
  The AI assistant for your WordPress site is out. See the updated plugin installation instructions.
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
  **WebBrain for Websites — the AI assistant that runs on your own website — is now available as a WordPress plugin.** The original plugin launched on December 23. See the updated manual installation instructions below while the WordPress.org listing is in review.
---

First, a clarification about what this is. This is **not** the browser extension. WebBrain for Websites is the product that puts an AI assistant on *your* site: your visitors ask it about your pages, and it answers from your content. The WordPress plugin is the simplest way to add it to a WordPress site.

## Install the updated plugin (the ZIP)

The plugin listing was submitted to the WordPress.org directory on December 23. While it is in review, use the updated ZIP once published. For the corrected visitor consent gate, wait for **1.0.1 or later** rather than installing the original 1.0.0 package:

1. Find the WordPress-specific release on the [releases page](https://github.com/webbrain-one/webbrain/releases). Download `webbrain-ai-assistant-for-websites-1.0.1.zip` (or a later WordPress plugin version) when available, and verify it against that release’s `SHA256SUMS`. If the corrected version is not yet listed, wait for its release.
2. In your WordPress admin, go to **Plugins → Add New Plugin → Upload Plugin**, upload the ZIP, and activate it.
3. Open **Settings → WebBrain**, create your site at [sites.webbrain.one](https://sites.webbrain.one/dashboard), paste your Site ID, review the hosted-processing disclosure, check the consent box, and enable.

For a first setup, **Ask only** mode is the recommended starting point — the assistant answers questions about your pages without taking any action.

## What the plugin does

- **Explicit opt-in only.** No external requests happen before you configure the plugin and give consent in the admin. Your site stays quiet until you say otherwise.
- **Official loader.** It loads `https://sites.webbrain.one/embed.js` through the WordPress script APIs (`data-site-id`, `defer`) — no third-party script tag slipped in behind your back.
- **Page targeting.** Show the assistant on all public pages, posts only, or selected pages. It skips `wp-admin`, login, previews, private and password-protected content, and WooCommerce checkout and account pages by default.
- **Ask Button and shortcode.** An optional **WebBrain Ask Button** Gutenberg block and a `[webbrain_ask]` shortcode let you place the assistant exactly where you want it. Neither fires an AI request on page load.
- **Consent gate.** With the optional visitor consent gate enabled in 1.0.1 or later, the local gate waits for an explicit visitor choice or affirmative WordPress Consent API consent in opt-in mode before loading the embed. A default allowance is not consent. Purge page and script caches after updating; withdrawal stops the assistant on the next page load.
- **Multisite-safe.** Per-site settings isolation for WordPress Multisite, and clean removal of the plugin settings on uninstall.

## The honest caveats

- The WordPress.org listing was submitted on December 23 and approval is separate from the GitHub release. Use the updated ZIP only when it is available (the steps above).
- The assistant uses **hosted processing**: your visitors' questions are processed by the WebBrain service. That is exactly why setup makes you review a disclosure and give explicit consent before enabling anything.
- Version 1.0.0 was the original release; 1.0.1 contains the corrected optional visitor consent gate. If you installed 1.0.0, update when the new ZIP is available. If something breaks, please [open an issue](https://github.com/webbrain-one/webbrain/issues).

## Links

- Source: [integrations/wordpress-plugin](https://github.com/webbrain-one/webbrain/tree/main/integrations/wordpress-plugin)
- Documentation: [webbrain.one/docs/websites](https://www.webbrain.one/docs/websites/)
- [Privacy Policy](https://www.webbrain.one/privacy) · [Terms of Service](https://www.webbrain.one/terms)

## Bottom line

WebBrain for Websites brings the AI assistant to WordPress sites, with administrator opt-in, optional visitor consent gating, and Multisite settings isolation. Check the releases page for the corrected WordPress ZIP (1.0.1 or later) before installing or updating.
