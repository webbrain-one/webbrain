# Murshid AI – AI Assistant for Websites (WordPress Plugin)

A production-ready WordPress plugin that integrates the official [WebBrain for Websites](https://www.webbrain.one/websites/) hosted embed service (`https://sites.webbrain.one/embed.js`) so visitors can ask questions about the page they are reading.

> **Hosted Service Notice:** This plugin is **not** local-only. When explicitly enabled by an administrator (and after visitor consent if configured), it loads `embed.js` from `https://sites.webbrain.one/embed.js` and sends visitor questions, conversation context, and accessibility-tree page context to `sites.webbrain.one` and its configured AI model provider.

## Features

- **Opt-in on fresh install:** Zero external requests on installation, activation, `wp-admin`, or before explicit admin opt-in.
- **Simple onboarding:** Create a site at [sites.webbrain.one](https://sites.webbrain.one/dashboard) (Ask-only mode recommended initially), paste your Site ID, confirm disclosure, and enable.
- **Targeting & exclusions:** All public pages, posts only, or selected pages. Excludes `wp-admin`, AJAX/cron/REST, login/register screens, previews, private/password-protected posts, feeds, and WooCommerce checkout/account pages by default.
- **Duplicate script prevention:** Checks per-request state and queued script URLs before enqueueing `embed.js`.
- **Optional Ask Button:** Gutenberg block (`webbrain-ai-assistant/ask-button`) and `[murshid_ask]` shortcode (legacy `[webbrain_ask]`) using WebBrain's documented `data-webbrain-ask` attribute (no automatic AI requests on page load).
- **Visitor consent gate:** Optional explicit local click-to-load prompt and affirmative WP Consent API opt-in integration.
- **Multisite safe:** Settings are stored per site (`murshid_ai_settings`).
- **Clean uninstall:** Removes plugin options on single-site and Multisite installs.
- **No billing, no API keys, no telemetry:** Appearance, greeting, starter questions, Ask/Act mode, and Chat History saving stay in the WebBrain dashboard.

## Migration from the 1.0.1 ZIP

Back up the site, deactivate the previous plugin without deleting it, and activate Murshid AI. The first eligible run copies `webbrain_ai_assistant_settings` to `murshid_ai_settings` once; the old key is left intact. On Multisite verify each site's migrated settings before uninstalling the previous plugin. Existing serialized blocks, legacy shortcode and public filter continue to work, and the original visitor-consent storage key is unchanged. The new bootstrap refuses to run with the previous package active. Purge caches after switching. No automatic updates across plugin paths are assumed.

## Structure

- `murshid-ai.php` — Plugin header, constants, activation hook, bootstrap.
- `includes/class-settings.php` — Native Settings API page, onboarding, validation, privacy policy guide content.
- `includes/class-embed.php` — Script registration/enqueuing, exclusions, targeting, deduplication, consent gate loader.
- `includes/class-ask-button.php` — Gutenberg block and `[webbrain_ask]` shortcode renderer.
- `blocks/ask-button/` — `block.json`, editor script (`index.js`), shared button stylesheet (`style.css`).
- `assets/css/` & `assets/js/` — Admin settings UI and local visitor consent gate.
- `languages/murshid-ai.pot` — Translation template.
- `uninstall.php` — Single-site and Multisite cleanup.
- `readme.txt` — WordPress.org directory readme.

## Shortcode Usage

```text
[murshid_ask label="Ask about this page" question="Summarize the key points on this page."]
```

Optional `class` attribute accepts extra CSS classes.

## Development & Verification

Syntax check:

```bash
find murshid-ai -name '*.php' -exec php -l {} +
```

Filter hook for overriding targeting on eligible public pages (cannot bypass missing consent or excluded contexts):

```php
add_filter( 'murshid_ai_should_load', function ( $should_load, $settings ) {
    return $should_load;
}, 10, 2 );
```

## Links

- Product page: https://www.webbrain.one/websites/
- Documentation: https://www.webbrain.one/docs/websites/
- Privacy & safety docs: https://www.webbrain.one/docs/websites/#privacy
- Privacy Policy: https://www.webbrain.one/privacy
- Terms of Service: https://www.webbrain.one/terms
- Dashboard: https://sites.webbrain.one/dashboard
- Embed widget license (GPL-3.0-or-later): https://github.com/webbrain-one/webbrain/blob/main/LICENSE
