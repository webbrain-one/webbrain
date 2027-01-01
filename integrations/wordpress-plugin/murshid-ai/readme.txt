=== Murshid AI – AI Assistant for Websites ===
Contributors:      baracksokullu
Tags:              ai, assistant, chatbot, page assistant, murshid
Requires at least: 6.0
Tested up to:      7.2
Requires PHP:      7.4
Stable tag:        1.0.2
License:           GPLv2 or later
License URI:       https://www.gnu.org/licenses/gpl-2.0.html

Add a visitor-facing AI assistant powered by WebBrain for Websites to explain and answer questions about the page visitors are reading.

== Description ==

**Murshid AI – AI Assistant for Websites** connects your WordPress site to the official [WebBrain for Websites](https://www.webbrain.one/websites/) hosted embed service (`sites.webbrain.one/embed.js`). Once enabled by an administrator, visitors get a floating AI assistant that reads and answers questions about the page they are currently viewing—without installing a browser extension.

This plugin uses the official WebBrain embed service directly rather than bundling a separate chatbot backend, API keys, or billing system.

= Source Code =

Public development repository: https://github.com/webbrain-one/webbrain/tree/main/integrations/wordpress-plugin (alongside the open-source embed widget at https://github.com/webbrain-one/webbrain/tree/main/integrations/embed).

= Key Features =

* **Explicit opt-in only** — no external script or network request is made on activation, in wp-admin, or on the frontend until an administrator provides a valid Site ID, confirms the hosted-processing disclosure, and enables the assistant.
* **Simple 3-step onboarding** — create a site at [sites.webbrain.one](https://sites.webbrain.one/dashboard), paste your Site ID, review the disclosure, and enable. We recommend **Ask only** mode for initial setup.
* **Page targeting** — load on all public pages, single posts only, or selected published pages.
* **Safe default exclusions** — automatically excludes `wp-admin`, AJAX/REST/cron, login and registration pages, previews, draft/private posts, password-protected content, feeds, and WooCommerce checkout/account pages.
* **Duplicate script prevention** — checks queued scripts and per-request state so `sites.webbrain.one/embed.js` is not loaded twice.
* **Optional “Ask about this page” button** — includes a Gutenberg block (**Murshid AI Ask Button**) and `[murshid_ask]` shortcode (legacy `[webbrain_ask]` also supported) using WebBrain's documented `data-webbrain-ask` API. No automatic AI requests on page load.
* **Multisite ready** — settings are stored per site using native WordPress options for complete site-by-site isolation.
* **Visitor consent controls** — optional local click-to-load consent prompt and WP Consent API integration to hold back `embed.js` until visitors approve.
* **WebBrain dashboard as source of truth** — appearance, launcher position and label, greeting, starter questions, site instructions, Highlight to ask, Ask/Act mode, and Chat History saving are managed directly in the WebBrain dashboard.
* **Clean uninstall** — removes plugin options from the database on single-site and Multisite installs.

== Installation ==

1. Upload the `murshid-ai` folder to `/wp-content/plugins/`, or install the plugin ZIP via **Plugins → Add New Plugin → Upload Plugin**.
2. Activate **Murshid AI – AI Assistant for Websites** through the **Plugins** menu in WordPress.
3. Go to **Settings → Murshid AI**.
4. Create a free site in the [WebBrain dashboard](https://sites.webbrain.one/dashboard), add your domain, and keep Behavior set to **Ask only** for initial setup.
5. Copy your Site ID (for example, `site_abc123`) and paste it into **Settings → Murshid AI**.
6. Review the hosted-processing and privacy disclosure, check the external service consent checkbox, enable the assistant, choose page targeting, and click **Save Settings**.

= Migrating from the previously distributed 1.0.1 ZIP =

The new directory is a separate plugin path. Back up your site, **deactivate** the previous plugin on the site (and at network level if applicable), then install and activate Murshid AI. Do not activate both. Do not use the old plugin's Delete/uninstall action before the handoff; it removes the old settings. Murshid AI copies the previous per-site settings into its own option on activation or the first eligible request, without overwriting already migrated settings. On Multisite, verify migrated settings on each site before removing the old plugin files. Existing Ask Button blocks and `[webbrain_ask]` shortcodes continue to render. Check Settings → Murshid AI and purge page and script caches after switching. The original hosted service, Site ID, and visitor-consent settings are unchanged. No automatic WordPress.org update from the old path is assumed.

== Frequently Asked Questions ==

= Does this plugin make external requests right after activation? =

No on a fresh install. The assistant starts disabled after installation and activation. Existing administrator opt-in is preserved when migrating a previously configured installation. No external script or HTTP request is made until an administrator enters a valid Site ID, checks the external service consent box, and enables the assistant.

= Is WebBrain local-only? =

No. WebBrain for Websites is a hosted external service operated at `https://sites.webbrain.one`. See the **External Services** section below for full details on what data is sent and how chat history works.

= Should I choose Ask only or Ask + Act? =

We recommend **Ask only** for initial setup. In Ask only mode, WebBrain reads and answers questions about the page without clicking or typing. You can switch to Ask + Act later in the WebBrain dashboard if you want WebBrain to fill forms or click buttons for visitors.

= Where do I customize colors, launcher text, greeting, and starter questions? =

In the [WebBrain dashboard](https://sites.webbrain.one/dashboard). The dashboard is the single source of truth for widget appearance, starter questions, site instructions, Highlight to ask, Ask/Act mode, and Chat History saving. Changes reach your site without editing WordPress settings.

= How do I add an “Ask about this page” button? =

Insert the **Murshid AI Ask Button** Gutenberg block or use the shortcode:

`[murshid_ask label="Ask about this page" question="Summarize the key points on this page."]`

Buttons use WebBrain's documented `data-webbrain-ask` attribute and never send AI requests on page load. They are automatically hidden when the assistant is disabled or the current page is excluded.

= Does it work with WordPress Multisite? =

Yes. Each site stores its own `murshid_ai_settings` option independently, so you can connect different WebBrain Site IDs or leave the assistant disabled on individual sites.

= How does visitor consent work? =

Enable **Wait for visitor consent before loading embed.js** in **Settings → Murshid AI**. When enabled, WordPress always serves a lightweight local gate. The visitor can explicitly approve loading or grant the selected category through a WP Consent API manager in opt-in mode. Default allowances (no consent type or opt-out) do not load the service. A remembered local approval is scoped to the site and category and is not reused if the Consent API denies it. Withdrawal clears the remembered approval; reload the page to stop an already loaded assistant. Purge existing page and script caches after updating this setting or the plugin.

= Why does the widget say “This assistant only answers on its own website”? =

Make sure the domain registered in the WebBrain dashboard matches your WordPress site domain (localhost is accepted for testing).

= Does this plugin include API keys, billing, or telemetry? =

No. It does not store AI provider API keys, implement billing or subscriptions, or send plugin telemetry.

== External Services ==

This plugin connects to the **WebBrain for Websites** hosted service (`https://sites.webbrain.one`), provided by WebBrain. It is **not** a local-only widget.

* **Service URL:** `https://sites.webbrain.one/embed.js`
* **Dashboard:** `https://sites.webbrain.one/dashboard`
* **When requests are sent:**
  * Nothing is loaded or sent before an administrator enters a valid Site ID, confirms consent, and enables the plugin.
  * When **Wait for visitor consent before loading embed.js** is enabled, nothing is requested from `sites.webbrain.one` until the visitor consents.
  * On eligible public pages after opt-in, the visitor's browser loads `embed.js` and fetches public widget configuration from `sites.webbrain.one` (and may send a one-time installation-check ping if pending). No AI request is sent automatically on page load.
* **Data sent when a visitor asks a question:**
  * The visitor's question and active conversation history.
  * The current page URL and title.
  * Relevant parts of the open page read as an accessibility tree (headings, text, links, fields, and buttons). Values of password, hidden, and other credential fields are redacted before sending.
  * This data is sent from the visitor's browser to `sites.webbrain.one` and forwarded to the AI model provider configured for your site.
* **Chat history behavior:**
  * WebBrain keeps usage counts and, by default, saves visitor messages and replies so authorized site managers can review them in **Chat history** in the WebBrain dashboard.
  * Site managers can turn off future saving under **Settings → Save visitor chats** in the dashboard. While saving is on, the widget displays a notice to visitors.
* **Privacy Policy:** https://www.webbrain.one/privacy
* **Terms of Service:** https://www.webbrain.one/terms
* **Websites Privacy & Safety Documentation:** https://www.webbrain.one/docs/websites/#privacy
* **Service Documentation:** https://www.webbrain.one/docs/websites/
* **Embed Widget Source License (GPL-3.0-or-later):** https://github.com/webbrain-one/webbrain/blob/main/LICENSE

== Screenshots ==

1. Settings → Murshid AI page showing status banner, 3-step onboarding (Ask-only mode recommended), Site ID field, and explicit opt-in consent.
2. Configured public WordPress page showing an “Ask about this page” button and optional WebBrain launcher.
3. Page targeting, default exclusions, visitor consent controls, and hosted-processing privacy disclosure.

== Changelog ==

= 1.0.2 =
* Rename the WordPress plugin to Murshid AI with the requested `murshid-ai` directory, main file, and translation domain.
* Preserve per-site configuration, existing saved Ask Button blocks, and shortcodes during the documented deactivation/activation handoff.
* Keep the original hosted WebBrain service, visitor consent gate, and privacy disclosure.

= 1.0.1 =
* Fix the optional visitor consent gate: load only after an explicit visitor click or affirmative WP Consent API consent in opt-in mode, not a default allowance.
* Keep visitor-specific consent out of cacheable HTML, and scope remembered approval to the site and consent category. A denial clears the remembered local approval.
* Keep the existing administrator opt-in, page targeting, and standard embed behavior when the optional visitor gate is disabled.

= 1.0.0 =
* Initial release.
* Native WordPress settings page with 3-step onboarding, Ask-only recommendation, Site ID validation, and explicit opt-in consent.
* Official WebBrain embed loader (`https://sites.webbrain.one/embed.js`) using WordPress script APIs with `data-site-id` and `defer`.
* Page targeting (all public pages, posts only, selected pages) and default exclusions (wp-admin, login, previews, private/password-protected content, WooCommerce checkout/account pages).
* Duplicate script prevention across handles and per-request state.
* Optional visitor consent gate with WP Consent API integration.
* Optional “Murshid AI Ask Button” Gutenberg block and `[webbrain_ask]` shortcode using `data-webbrain-ask`.
* Per-site WordPress Multisite isolation, WordPress Privacy Policy Guide integration, POT translation template, and clean single-site/Multisite uninstall.

== Upgrade Notice ==

= 1.0.2 =
Deactivate the previous plugin before activating Murshid AI. Do not uninstall the previous plugin before migration. Check the copied settings and purge caches. Existing blocks and shortcodes remain supported.

= 1.0.1 =
Recommended for sites using the optional visitor consent gate. Purge page and script caches after updating. A withdrawal prevents the next page load; reload an already loaded assistant to stop it.

= 1.0.0 =
Initial release under the previous plugin name.
