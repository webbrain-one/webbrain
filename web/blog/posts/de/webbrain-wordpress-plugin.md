---
title: >
  WebBrain for Websites: Das WordPress-Plugin ist da
slug: webbrain-wordpress-plugin
sortOrder: -570
date: 2026-12-23
readTime: 3 min read
description: >
  WebBrain for Websites bringt den KI-Assistenten auf deine WordPress-Website. Sieh dir die Veröffentlichung und Installationsanleitung an, einschließlich Kontrollen für die Besuchereinwilligung.
excerpt: >
  Der KI-Assistent für deine WordPress-Website ist da. Erfahre, wie du die aktualisierte Plugin-ZIP installierst und das optionale Gate für die Besuchereinwilligung konfigurierst.
titleTag: >
  WebBrain for Websites: Das WordPress-Plugin ist da - WebBrain-Blog
ogTitle: >
  WebBrain for Websites: Das WordPress-Plugin ist da
ogDescription: >
  WebBrain for Websites bringt einen KI-Assistenten auf deine WordPress-Website. Sieh dir die Veröffentlichung und Installationsanleitung an.
twitterTitle: >
  WebBrain for Websites: Das WordPress-Plugin ist da
twitterDescription: >
  Der KI-Assistent für deine WordPress-Website ist da. Sieh dir die aktualisierte Anleitung zur Plugin-Installation an.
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
  **WebBrain for Websites — der KI-Assistent, der auf deiner eigenen Website läuft — ist jetzt als WordPress-Plugin verfügbar.** Das ursprüngliche Plugin ist am 23. Dezember erschienen. Sieh dir unten die aktualisierte manuelle Installationsanleitung an, während der Eintrag auf WordPress.org noch geprüft wird.
---

Zunächst eine Klarstellung, was das ist. Dies ist **nicht** die Browser-Erweiterung. WebBrain for Websites ist das Produkt, das einen KI-Assistenten auf *deiner* Website einbindet: Deine Besucher stellen ihm Fragen zu deinen Seiten, und er antwortet aus deinen Inhalten. Das WordPress-Plugin ist der einfachste Weg, ihn zu einer WordPress-Website hinzuzufügen.

## Das aktualisierte Plugin (die ZIP-Datei) installieren

Der Plugin-Eintrag wurde am 23. Dezember beim Verzeichnis von WordPress.org eingereicht. Während die Prüfung läuft, verwende die aktualisierte ZIP-Datei, sobald sie veröffentlicht ist. Für das korrigierte Gate zur Besuchereinwilligung warte auf **1.0.1 oder neuer**, statt das ursprüngliche 1.0.0-Paket zu installieren:

1. Finde das WordPress-spezifische Release auf der [Releases-Seite](https://github.com/webbrain-one/webbrain/releases). Lade `webbrain-ai-assistant-for-websites-1.0.1.zip` (oder eine neuere WordPress-Plugin-Version) herunter, sobald verfügbar, und prüfe es gegen die `SHA256SUMS` dieses Releases. Falls die korrigierte Version noch nicht gelistet ist, warte auf ihre Veröffentlichung.
2. Gehe in deinem WordPress-Adminbereich zu **Plugins → Add New Plugin → Upload Plugin**, lade die ZIP-Datei hoch und aktiviere sie.
3. Öffne **Settings → WebBrain**, erstelle deine Site unter [sites.webbrain.one](https://sites.webbrain.one/dashboard), füge deine Site ID ein, prüfe den Hinweis zum Hosted Processing, hake das Einwilligungsfeld an und aktiviere das Plugin.

Für eine erste Einrichtung ist der Modus **Ask only** der empfohlene Startpunkt — der Assistent beantwortet Fragen zu deinen Seiten, ohne Aktionen auszuführen.

## Was das Plugin macht

- **Nur explizites Opt-in.** Es finden keine externen Anfragen statt, bevor du das Plugin konfigurierst und im Adminbereich einwilligst. Deine Website bleibt ruhig, bis du es anders bestimmst.
- **Offizieller Loader.** Es lädt `https://sites.webbrain.one/embed.js` über die WordPress-Script-APIs (`data-site-id`, `defer`) — kein Drittanbieter-Script-Tag, das dir heimlich untergeschoben wird.
- **Seitenzielsteuerung.** Zeige den Assistenten auf allen öffentlichen Seiten, nur auf Beiträgen oder auf ausgewählten Seiten. Standardmäßig überspringt er `wp-admin`, Login, Vorschauen, private und passwortgeschützte Inhalte sowie WooCommerce-Kassen- und Kontoseiten.
- **Ask Button und Shortcode.** Ein optionaler Gutenberg-Block **WebBrain Ask Button** und ein `[webbrain_ask]`-Shortcode lassen dich den Assistenten genau dort platzieren, wo du ihn haben möchtest. Keiner von beiden löst beim Laden der Seite eine KI-Anfrage aus.
- **Consent-Gate.** Wenn das optionale Gate zur Besuchereinwilligung in 1.0.1 oder neuer aktiviert ist, wartet das lokale Gate vor dem Laden des Embeds auf eine explizite Besucherauswahl oder eine positive Einwilligung über die WordPress Consent API im Opt-in-Modus. Eine Standardfreigabe ist keine Einwilligung. Leere nach der Aktualisierung Seiten- und Script-Caches; ein Widerruf stoppt den Assistenten beim nächsten Seitenaufruf.
- **Multisite-sicher.** Isolation der Einstellungen pro Site für WordPress Multisite und sauberes Entfernen der Plugin-Einstellungen bei der Deinstallation.

## Die ehrlichen Hinweise

- Der Eintrag auf WordPress.org wurde am 23. Dezember eingereicht, und die Freigabe erfolgt unabhängig vom GitHub-Release. Verwende die aktualisierte ZIP-Datei erst, wenn sie verfügbar ist (die Schritte oben).
- Der Assistent nutzt **Hosted Processing**: Die Fragen deiner Besucher werden vom WebBrain-Dienst verarbeitet. Genau deshalb verlangt die Einrichtung, dass du einen Hinweis liest und explizit zustimmst, bevor irgendetwas aktiviert wird.
- Version 1.0.0 war das ursprüngliche Release; 1.0.1 enthält das korrigierte optionale Gate zur Besuchereinwilligung. Falls du 1.0.0 installiert hast, aktualisiere, sobald die neue ZIP-Datei verfügbar ist. Wenn etwas nicht funktioniert, erstelle bitte [ein Issue](https://github.com/webbrain-one/webbrain/issues).

## Links

- Quellcode: [integrations/wordpress-plugin](https://github.com/webbrain-one/webbrain/tree/main/integrations/wordpress-plugin)
- Dokumentation: [webbrain.one/docs/websites](https://www.webbrain.one/docs/websites/)
- [Datenschutzerklärung](https://www.webbrain.one/privacy) · [Nutzungsbedingungen](https://www.webbrain.one/terms)

## Fazit

WebBrain for Websites bringt den KI-Assistenten auf WordPress-Websites — mit Administrator-Opt-in, optionalem Gate für die Besuchereinwilligung und Multisite-Einstellungsisolation. Prüfe vor der Installation oder Aktualisierung die Releases-Seite auf die korrigierte WordPress-ZIP-Datei (1.0.1 oder neuer).