# Release Checklist — WebBrain – AI Assistant for Websites v1.0.0

**Branch:** `feat/wordpress-plugin` (in `webbrain-one/webbrain`)  
**Plugin directory:** `integrations/wordpress-plugin/webbrain-ai-assistant/`  
**Distributable ZIP:** `integrations/wordpress-plugin/dist/webbrain-ai-assistant-1.0.0.zip` (built via `scripts/build-zip.sh`, ignored by git)  
**Screenshots:** `integrations/wordpress-plugin/assets/screenshot-1.png`, `screenshot-2.png`, `screenshot-3.png`

---

## Automated Verification Completed

- [x] **PHP Syntax Lint** (`php -l` on all 5 PHP files in `webbrain-ai-assistant/` and after unzipping `dist/webbrain-ai-assistant-1.0.0.zip`): **0 errors** (PHP 8.4.10).
- [x] **WordPress Plugin Check (PCP)** on WordPress 7.2 (official `plugin-check` plugin):
  - Default check: **No errors found** (after moving 3 `/* translators: ... */` comments directly above `__()` in `includes/class-settings.php`).
  - Extended check (`--categories=general,plugin_repo,security,performance,accessibility --include-experimental`): **No errors found**.
- [x] **Single-Site Integration Tests** (WordPress 7.2 + SQLite): **41 passed, 0 failed**
  - Fresh install & activation with no configuration (disabled, unconsented, empty Site ID, zero `embed.js` tags, shortcode hidden).
  - Settings validation blocks enabling without Site ID, without explicit consent, or with pasted `<script>` tags.
  - Configured public post emits `https://sites.webbrain.one/embed.js` once with `data-site-id` and `defer`, and no automatic AI request on page load.
  - Gutenberg block & `[webbrain_ask]` shortcode render read-only `data-webbrain-ask` buttons (never `data-webbrain-act`).
  - Disabled state and withdrawn consent suppress `embed.js` and hide Ask buttons.
  - Page targeting verified for `all`, `posts`, and `selected`.
  - Default exclusions verified for private posts, password-protected posts, draft posts, previews, `wp-login.php`, and `wp-admin`.
  - Duplicate script prevention verified for repeated enqueue calls and pre-enqueued third-party `sites.webbrain.one/embed.js`.
  - Visitor consent gate suppresses `embed.js` before visitor opt-in and loads local `consent-gate.js` with localized config.
  - Clean single-site uninstall removes `webbrain_ai_assistant_settings`.
- [x] **WooCommerce Exclusion Tests** (stubbed `is_checkout()`, `is_account_page()`, `wc_get_page_id()`): **5 passed, 0 failed**.
- [x] **Real WordPress Multisite Tests** (WordPress 7.2 Multisite + SQLite, 2 sites): **11 passed, 0 failed**
  - Per-site isolation of `webbrain_ai_assistant_settings`, Site ID, targeting, and consent gate.
  - Multisite uninstall deletes `webbrain_ai_assistant_settings` across all sites.
- [x] **Live HTTP Checks** (`php -S` + `curl` against WordPress 7.2 + Twenty Twenty-Four):
  - With consent gate ON: serves `consent-gate.js` and `data-webbrain-ask`, zero `sites.webbrain.one/embed.js` tag.
  - With standard embed ON: serves exact `<script data-site-id="site_example_demo" data-wp-strategy="defer" defer id="webbrain-ai-assistant-embed-js" src="https://sites.webbrain.one/embed.js"></script>`.
- [x] **WP Debug Log Check:** 0 WebBrain warnings/errors (only expected `WP_HTTP_BLOCK_EXTERNAL` core update-check warnings in the offline test harness).
- [x] **Visual Screenshot Inspection:** Reviewed `screenshot-1.png`, `screenshot-2.png`, and `screenshot-3.png` directly.
- [x] **Distributable ZIP Check:** Verified clean archive contents (23 entries, `webbrain-ai-assistant/` root, no `.DS_Store`, `.git`, or test files), unzip integrity, and SHA-256.
- [x] **Picment Preservation:** Confirmed zero edits to `picment-ai-featured-image-generator.php`, `includes/class-billing.php`, `assets/`, `languages/`, `readme.txt`, and `uninstall.php`.

---

## Items That Could Not Be Verified Locally / Pre-Submission To-Dos

- [ ] **Live public-domain end-to-end test:** Testing against `https://sites.webbrain.one/embed.js` with a real publisher Site ID, domain allowlist enforcement, live launcher rendering, dashboard config changes, and Chat History saving notice. (Local test environment used `WP_HTTP_BLOCK_EXTERNAL = true` and a placeholder `site_example_demo` ID.)
- [ ] **Dedicated Terms of Service URL:** Live checks found `https://sites.webbrain.one/terms` returns `404` and `https://www.webbrain.one/terms` serves the homepage content. Publish a dedicated WebBrain for Websites Terms of Service page and add its URL to `includes/class-settings.php` and `readme.txt` before WordPress.org submission.
- [ ] **Full WooCommerce plugin activation:** Checkout/account exclusions were verified using stubbed WooCommerce functions rather than a live WooCommerce installation. Verify once on a staging site with real WooCommerce active.
- [ ] **WP Consent API plugin live test:** Category lookup (`wp_has_consent()`) and event listener (`wp_listen_for_consent_change`) follow WP Consent API conventions, but were not tested against the live WP Consent API plugin.
- [ ] **Gutenberg editor UI visual check:** Block registration and server-side render callback were tested; interactive block insertion in the Gutenberg editor UI was not screenshot-captured.
- [ ] **WordPress.org listing decision & `Tested up to` header:** Send the inquiry draft in `integrations/wordpress-plugin/docs/wordpress-org-migration-plan.md` to `plugins@wordpress.org` (or submit directly as a new `webbrain-ai-assistant` listing), and verify `Tested up to` matches your target WordPress.org directory version before upload. (Local test ran on WordPress 7.2; `readme.txt` currently lists `Tested up to: 6.9` to match Picment's header — update after testing on the latest stable public release.)
- [ ] **PHP 7.4 runtime test:** Code avoids PHP 8-only syntax, but automated tests ran on PHP 8.4.10 only.
- [ ] **Translations:** POT template generated (`101` strings); no `.po`/`.mo` locale translations are bundled yet.
- [ ] **Optional screenshot polish:** Re-capture `screenshot-1.png` / `screenshot-3.png` with a slightly smaller crop break if desired so the bottom heading/disclosure card are unclipped, and add a live widget screenshot once connected to a real Site ID.
