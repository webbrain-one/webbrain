# WebBrain – AI Assistant for Websites (WordPress Plugin)

Official WordPress integration for [WebBrain for Websites](https://www.webbrain.one/websites/), maintained alongside [`integrations/embed/`](../embed/).

## Directory Layout

- [`webbrain-ai-assistant-for-websites/`](webbrain-ai-assistant-for-websites/) — WordPress plugin source (GPL v2 or later).
- [`assets/`](assets/) — WordPress.org Plugin Directory screenshots (`screenshot-1.png` – `screenshot-3.png`).
- [`docs/`](docs/) — [Release checklist](docs/release-checklist.md) and [WordPress.org migration plan / inquiry draft](docs/wordpress-org-migration-plan.md).
- [`scripts/build-zip.sh`](scripts/build-zip.sh) — Builds a clean distributable ZIP at `dist/webbrain-ai-assistant-for-websites-<version>.zip` (ignored by git).

## Build Distributable ZIP

```bash
./integrations/wordpress-plugin/scripts/build-zip.sh
```

## Lint PHP Files

```bash
find integrations/wordpress-plugin/webbrain-ai-assistant-for-websites -name '*.php' -exec php -l {} +
```

## Consent regression tests (no network)

```bash
php integrations/wordpress-plugin/tests/consent-gate.php
node --test integrations/wordpress-plugin/tests/consent-gate.test.cjs
```

## Links

- Product page: https://www.webbrain.one/websites/
- Documentation: https://www.webbrain.one/docs/websites/
- Privacy Policy: https://www.webbrain.one/privacy
- Terms of Service: https://www.webbrain.one/terms
- Dashboard: https://sites.webbrain.one/dashboard
- Embed widget source (GPL-3.0-or-later): https://github.com/webbrain-one/webbrain/tree/main/integrations/embed
