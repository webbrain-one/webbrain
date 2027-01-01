# Release Checklist — Murshid AI – AI Assistant for Websites v1.0.2

Candidate for the existing pending WordPress.org submission; requested permalink `murshid-ai` (not yet assigned). This is a WordPress-only rename, not a rebrand of the hosted WebBrain service or browser.

- Build with `scripts/build-zip.sh`; archive root `murshid-ai/`, main file `murshid-ai.php`, stable version 1.0.2 and text domain `murshid-ai`. Test the actual extracted archive before submitting.
- Run PHP lint, `msgfmt --check --check-format` on the POT, Plugin Check and PHP/Node regressions. Tests can read the exact extracted plugin with the `MURSHID_AI_TEST_PLUGIN_DIR` environment variable.
- Fresh activation must leave the plugin off. With the old verified 1.0.1 ZIP installed, configure a synthetic Site ID, opt-in, targeting and visitor consent. Confirm activation refuses the old active plugin, then deactivate (never uninstall) the old path and activate the new one. Verify settings are copied exactly once, existing block/shortcode render, no duplicate embed, and no external script while the visitor gate is required. Check opt-in, denial, withdrawal/reload and disabled behavior. On Multisite verify each site's settings before deleting old files.
- Preserve the original 1.0.1 release and checksum. Refresh old directory screenshots before publishing. Any renamed release or article updates must refer to a verified downloadable artifact, not an unpublished release.
- Only after authorization: replace the ZIP on the **existing pending submission** and reply to the Plugins Team with requested slug `murshid-ai`; disclose hosted WebBrain service and legacy block, shortcode, filter, and consent storage compatibility. Do not imply approval or upload completion. Do not create a duplicate entry or modify Picment.

### Candidate verification (2026-12-31)

- Exact ZIP built at `dist/murshid-ai-1.0.2.zip`, SHA-256 `d8a22f598a31962125e676243fc4f86a2bc56cb1a70186b3210c1ce952e02523`; archive integrity passed (35,153 bytes). PHP syntax checks passed on all five extracted PHP files. WP-CLI-generated POT matches the new domain; `msgfmt` format check passed with only normal untranslated-template header warnings.
- Official Plugin Check 2.2.0 static checks on extracted plugin: **no errors found** (legacy public filter explicitly documented and preserved). Local PHP regressions: five consent assertions, ten migration assertions; Node: eight consent tests, all on the extracted artifact.
- Isolated WordPress 7.2 / SQLite: verified the exact public 1.0.1 ZIP (SHA-256 `6428c5325752024b98f24104c690d48b1cc579fc08a67ccfb738fc22d58d5b42`); initial new activation disabled; old active conflict refused; deactivated old and activated new; all synthetic settings copied exactly. One active integration. Existing saved block and shortcode plus new shortcode rendered. Actual frontend HTML had one local consent gate and no external script; direct-mode HTML had one external script and same Site ID; disabled page contained no gate, embed or Ask button.
- Fresh headless Chromium on the same extracted WordPress fixture: no embed request before consent, Not now blocks, synthetic click blocked, trusted click loads exactly once, saved grant works on reload, withdrawal clears the grant and next reload blocks. External URLs were intercepted (embed stubbed, all others aborted); no actual hosted AI requests. CMP opt-in/opt-out paths checked with the Node mock suite; real CMP browser integration and live Multisite migration weren't exercised in this run. Multisite isolation/legacy network-active detection covered by PHP regression.
- Pending: directory reviewer slug assignment, uploaded package acceptance, refreshed screenshots, separately approved release and launch-page updates.

---

## Historical 1.0.1 checklist

The following records the previous candidate and historical test outcomes, not current 1.0.2 verification. Preserve original artifacts.

# Release Checklist — WebBrain – AI Assistant for Websites v1.0.1

**Scope:** Package the visitor-consent fix already merged in [#3557](https://github.com/webbrain-one/webbrain/pull/3557). No Picment change.
**Distributable ZIP:** `integrations/wordpress-plugin/dist/webbrain-ai-assistant-for-websites-1.0.1.zip` (git-ignored; built with `scripts/build-zip.sh`).
**SHA-256 of the exact tested ZIP:** `6428c5325752024b98f24104c690d48b1cc579fc08a67ccfb738fc22d58d5b42`
**Release state:** Release candidate only. This PR does not create a tag, upload an asset, or replace the WordPress.org submission.

## 1.0.1 verification

- [x] Plugin header, runtime constant, block version, POT project version, stable tag, changelog and upgrade notice aligned to 1.0.1.
- [x] Built ZIP using the normal build script, verified archive integrity and extracted tree equality with source. All five source and all five unpacked PHP files linted (PHP 8.4.10).
- [x] Consent regressions: 5 PHP assertions and 8 Node tests passed.
- [x] Installed the exact extracted ZIP into isolated WordPress 7.2 / WP Consent API 2.1.0 (SQLite); confirmed runtime version 1.0.1. Fourteen Chromium checks passed: permissive API-only default and opt-out fixture do not load the embed, synthetic click rejected, trusted local visitor approval requests once, remembered scoped approval, opt-in fixture default denial suppresses prior local grant, actual Consent API allow/deny events, withdrawal then reload, fresh opt-in, no external tag in cacheable HTML, fresh profile using the same warmed HTML, login exclusion.
- [x] With actual Complianz 7.5.10 activated in the same isolated site and configured for EU opt-in, with the consent-type fixture removed, four additional Chromium checks passed: default denial, native Complianz JavaScript consent grant forwarded to WP Consent API loads one embed, native denial recorded, reload remains gated. This tests CMP integration programmatically, not a completed CMP wizard or its visible banner flow.
- [x] Updated [launch post source](../../../web/blog/posts/webbrain-wordpress-plugin.md), generated [post](../../../web/blog/webbrain-wordpress-plugin/index.html), blog and tag indexes: require 1.0.1 or later, link to existing releases page rather than an unpublished release URL, describe exact optional consent behavior rather than promise regulatory compliance. `npm run build:web` completed; excluded unrelated pre-existing generated language-selector drift from the PR.

All browser validation used a loopback WordPress installation and synthetic Site ID; embed requests were intercepted and fulfilled with a harmless mock; all other external browser requests were blocked. No live site, account, or visitor data was tested. The complete historical initial-release results below remain historical, not rerun in full for this candidate.

## Release / directory follow-through (not performed by this PR)

- [ ] Review and merge this PR, then verify the plugin subtree matches the tested source; rebuild if necessary. Use the exact tested archive and matching `SHA256SUMS` for distribution. The build script does not normalize timestamps; if the hash differs on rebuild, validate the rebuilt archive and record its own checksum before distribution.
- [ ] Confirm the old 1.0.0 release stays identifiable with its original checksum. Publish a distinct `wordpress-v1.0.1` GitHub release with the tested versioned ZIP and a matching `SHA256SUMS`, only after release approval. On the old release add a recommendation to upgrade, without replacing its historical ZIP or checksum. Download the new public asset and compare its SHA-256 to the selected tested package. See [GitHub releases](https://github.com/webbrain-one/webbrain/releases).
- [ ] Inspect the **existing** [WordPress.org submission](https://wordpress.org/plugins/developers/add/) for `webbrain-ai-assistant-for-websites` and verify the current review status; when separately authorized, replace the pending submission ZIP with the validated 1.0.1 package if the portal permits it. Do not open a duplicate listing, edit Picment, or claim approval. Confirm replacement receipt / status and package version; if review has started, use the review team's permitted update route.
- [ ] After deployment, check the [launch article](https://www.webbrain.one/blog/webbrain-wordpress-plugin/) and its release link, version and precise consent text; the old package must not be recommended. Do not advertise 1.0.1 as downloadable until the verified public asset is actually available.
- [ ] Purge existing page and script caches when updating real installations. Test a real third-party CMP banner/wizard and cache plugin, a live WooCommerce environment, PHP 7.4, and a real publisher Site ID/domain when authorized. No blanket GDPR/ePrivacy assurance.

---

## Historical 1.0.0 checklist

The content below records the initial package, tests and original SHA-256. It is not the 1.0.1 artifact or a report of fresh verification.

# Release Checklist — WebBrain – AI Assistant for Websites v1.0.0

**Branch:** `feat/wordpress-plugin-and-terms` (in `webbrain-one/webbrain`)  
**Plugin directory:** `integrations/wordpress-plugin/webbrain-ai-assistant-for-websites/`  
**Distributable ZIP:** `integrations/wordpress-plugin/dist/webbrain-ai-assistant-for-websites-1.0.0.zip` (built via `scripts/build-zip.sh`, ignored by git)  
**ZIP SHA-256:** `9e0a491c1daa47579c57dc60c3a569f874e098e85a57841be432fad0d16364b8`  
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
- [x] **Dedicated Terms of Service URL:** Added `web/terms.html` (`https://www.webbrain.one/terms` and `https://www.webbrain.one/websites/terms`) and updated `includes/class-settings.php`, `readme.txt`, and `README.md` to link it.
- [ ] **Full WooCommerce plugin activation:** Checkout/account exclusions were verified using stubbed WooCommerce functions rather than a live WooCommerce installation. Verify once on a staging site with real WooCommerce active.
- [ ] **WP Consent API plugin live test:** Verify the client-side gate with an actual WP Consent API installation, both alone and with a CMP in opt-in and opt-out modes; warm the page cache as an approved visitor, then reload in a fresh profile. The isolated regression tests exercise the default and affirmative states without network traffic.
- [ ] **Gutenberg editor UI visual check:** Block registration and server-side render callback were tested; interactive block insertion in the Gutenberg editor UI was not screenshot-captured.
- [ ] **WordPress.org listing decision & `Tested up to` header:** Updated `readme.txt` to `Tested up to: 7.2` and aligned slug/text domain to `webbrain-ai-assistant-for-websites` to match WordPress.org automated plugin scanning.
- [ ] **PHP 7.4 runtime test:** Code avoids PHP 8-only syntax, but automated tests ran on PHP 8.4.10 only.
- [ ] **Translations:** POT template generated (`101` strings); no `.po`/`.mo` locale translations are bundled yet.
- [ ] **Optional screenshot polish:** Re-capture `screenshot-1.png` / `screenshot-3.png` with a slightly smaller crop break if desired so the bottom heading/disclosure card are unclipped, and add a live widget screenshot once connected to a real Site ID.
