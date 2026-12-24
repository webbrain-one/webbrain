---
title: >
  WebBrain for Websites: de WordPress-plugin is uit
slug: webbrain-wordpress-plugin
sortOrder: -570
date: 2026-12-23
readTime: 3 min read
description: >
  WebBrain for Websites brengt de AI-assistent naar uw WordPress-site. Bekijk de release- en installatie-instructies, inclusief bediening voor bezoekerstoestemming.
excerpt: >
  De AI-assistent voor uw WordPress-site is uit. Bekijk hoe u de bijgewerkte plugin-ZIP installeert en de optionele toestemmingspoort voor bezoekers configureert.
titleTag: >
  WebBrain for Websites: de WordPress-plugin is uit - WebBrain-blog
ogTitle: >
  WebBrain for Websites: de WordPress-plugin is uit
ogDescription: >
  WebBrain for Websites plaatst een AI-assistent op uw WordPress-site. Bekijk de release- en installatie-instructies.
twitterTitle: >
  WebBrain for Websites: de WordPress-plugin is uit
twitterDescription: >
  De AI-assistent voor uw WordPress-site is uit. Bekijk de bijgewerkte installatie-instructies voor de plugin.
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
  **WebBrain for Websites — de AI-assistent die op uw eigen website draait — is nu beschikbaar als WordPress-plugin.** De oorspronkelijke plugin verscheen op 23 december. Bekijk de bijgewerkte handmatige installatie-instructies hieronder zolang de vermelding op WordPress.org nog wordt beoordeeld.
---

Allereerst een verduidelijking over wat dit is. Dit is **niet** de browserextensie. WebBrain for Websites is het product dat een AI-assistent op *uw* site plaatst: uw bezoekers stellen vragen over uw pagina's, en hij antwoordt op basis van uw inhoud. De WordPress-plugin is de eenvoudigste manier om dit toe te voegen aan een WordPress-site.

## De bijgewerkte plugin installeren (de ZIP)

De pluginvermelding is op 23 december ingediend bij de WordPress.org-directory. Zolang deze in beoordeling is, gebruikt u de bijgewerkte ZIP zodra die gepubliceerd is. Voor de gecorrigeerde toestemmingspoort voor bezoekers wacht u op **1.0.1 of nieuwer** in plaats van het oorspronkelijke 1.0.0-pakket te installeren:

1. Zoek de WordPress-specifieke release op de [releases-pagina](https://github.com/webbrain-one/webbrain/releases). Download `webbrain-ai-assistant-for-websites-1.0.1.zip` (of een nieuwere versie van de WordPress-plugin) zodra beschikbaar, en verifieer deze aan de hand van de `SHA256SUMS` van die release. Als de gecorrigeerde versie nog niet wordt vermeld, wacht dan op de uitgave ervan.
2. Ga in uw WordPress-beheer naar **Plugins → Nieuwe plugin toevoegen → Plugin uploaden**, upload de ZIP en activeer deze.
3. Open **Instellingen → WebBrain**, maak uw site aan op [sites.webbrain.one](https://sites.webbrain.one/dashboard), plak uw Site ID, bekijk de verklaring over gehoste verwerking, vink het toestemmingsvakje aan en schakel in.

Voor een eerste configuratie is de modus **Alleen vragen** het aanbevolen startpunt — de assistent beantwoordt vragen over uw pagina's zonder acties uit te voeren.

## Wat de plugin doet

- **Alleen expliciete opt-in.** Er vinden geen externe verzoeken plaats voordat u de plugin configureert en in het beheer toestemming geeft. Uw site blijft stil totdat u anders aangeeft.
- **Officiële loader.** Hij laadt `https://sites.webbrain.one/embed.js` via de WordPress script-API's (`data-site-id`, `defer`) — er wordt geen scripttag van derden stiekem tussengeschoven.
- **Paginatargeting.** Toon de assistent op alle openbare pagina's, alleen berichten of geselecteerde pagina's. Hij slaat standaard `wp-admin`, login, voorvertoningen, privé- en met wachtwoord beveiligde inhoud, en WooCommerce-afreken- en accountpagina's over.
- **Ask Button en shortcode.** Een optioneel Gutenberg-blok **WebBrain Ask Button** en een `[webbrain_ask]`-shortcode laten u de assistent precies plaatsen waar u wilt. Geen van beide verstuurt een AI-verzoek bij het laden van de pagina.
- **Toestemmingspoort.** Met de optionele toestemmingspoort voor bezoekers ingeschakeld in 1.0.1 of nieuwer wacht de lokale poort op een expliciete keuze van de bezoeker of bevestigende WordPress Consent API-toestemming in opt-in-modus voordat de embed wordt geladen. Een standaard toestaan geldt niet als toestemming. Leeg pagina- en scriptcaches na het updaten; intrekking stopt de assistent bij het volgende laden van de pagina.
- **Multisite-veilig.** Isolatie van instellingen per site voor WordPress Multisite, en schone verwijdering van de plugin-instellingen bij de-installatie.

## De eerlijke kanttekeningen

- De vermelding op WordPress.org is op 23 december ingediend en goedkeuring staat los van de GitHub-release. Gebruik de bijgewerkte ZIP pas zodra deze beschikbaar is (de stappen hierboven).
- De assistent maakt gebruik van **gehoste verwerking**: de vragen van uw bezoekers worden verwerkt door de WebBrain-service. Precies daarom laat de installatie u een verklaring doornemen en expliciet toestemming geven voordat u iets inschakelt.
- Versie 1.0.0 was de oorspronkelijke release; 1.0.1 bevat de gecorrigeerde optionele toestemmingspoort voor bezoekers. Als u 1.0.0 hebt geïnstalleerd, werk dan bij zodra de nieuwe ZIP beschikbaar is. Als er iets kapotgaat, [open dan een issue](https://github.com/webbrain-one/webbrain/issues).

## Links

- Broncode: [integrations/wordpress-plugin](https://github.com/webbrain-one/webbrain/tree/main/integrations/wordpress-plugin)
- Documentatie: [webbrain.one/docs/websites](https://www.webbrain.one/docs/websites/)
- [Privacybeleid](https://www.webbrain.one/privacy) · [Servicevoorwaarden](https://www.webbrain.one/terms)

## Conclusie

WebBrain for Websites brengt de AI-assistent naar WordPress-sites, met opt-in door de beheerder, optionele toestemmingspoort voor bezoekers en Multisite-isolatie van instellingen. Controleer de releases-pagina op de gecorrigeerde WordPress-ZIP (1.0.1 of nieuwer) voordat u installeert of bijwerkt.