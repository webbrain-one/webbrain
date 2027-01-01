# Murshid AI – AI Assistant for Websites (WordPress Plugin)

Official WordPress integration for [WebBrain for Websites](https://www.webbrain.one/websites/), maintained alongside [`integrations/embed/`](../embed/).

## Directory Layout

- [`murshid-ai/`](murshid-ai/) — WordPress plugin source (GPL v2 or later).
- [`assets/`](assets/) — historical 1.0.1 WordPress Plugin Directory screenshots (refresh before publishing renamed listing) (`screenshot-1.png` – `screenshot-3.png`).
- [`docs/`](docs/) — [Release checklist](docs/release-checklist.md) and [WordPress.org migration plan / inquiry draft](docs/wordpress-org-migration-plan.md).
- [`scripts/build-zip.sh`](scripts/build-zip.sh) — Builds a clean distributable ZIP at `dist/murshid-ai-<version>.zip` (ignored by git).

## Build Distributable ZIP

```bash
./integrations/wordpress-plugin/scripts/build-zip.sh
```

## Lint PHP Files

```bash
find integrations/wordpress-plugin/murshid-ai -name '*.php' -exec php -l {} +
```

## Consent regression tests (no network)

```bash
php integrations/wordpress-plugin/tests/consent-gate.php
php integrations/wordpress-plugin/tests/migration.php
node --test integrations/wordpress-plugin/tests/consent-gate.test.cjs
```

## Links

- Product page: https://www.webbrain.one/websites/
- Documentation: https://www.webbrain.one/docs/websites/
- Privacy Policy: https://www.webbrain.one/privacy
- Terms of Service: https://www.webbrain.one/terms
- Dashboard: https://sites.webbrain.one/dashboard
- Embed widget source (GPL-3.0-or-later): https://github.com/webbrain-one/webbrain/tree/main/integrations/embed
