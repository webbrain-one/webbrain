---
title: >
  WebBrain for Websites: lumabas na ang WordPress plugin
slug: webbrain-wordpress-plugin
sortOrder: -570
date: 2026-12-23
readTime: 3 min read
description: >
  Dinadala ng WebBrain for Websites ang AI assistant sa iyong WordPress site. Tingnan ang release at mga tagubilin sa pag-install, kabilang ang mga kontrol sa pahintulot ng bisita.
excerpt: >
  Lumabas na ang AI assistant para sa iyong WordPress site. Tingnan kung paano i-install ang na-update na plugin ZIP at i-configure ang opsyonal na gate ng pahintulot ng bisita.
titleTag: >
  WebBrain for Websites: lumabas na ang WordPress plugin - WebBrain Blog
ogTitle: >
  WebBrain for Websites: lumabas na ang WordPress plugin
ogDescription: >
  Naglalagay ang WebBrain for Websites ng isang AI assistant sa iyong WordPress site. Tingnan ang release at mga tagubilin sa pag-install.
twitterTitle: >
  WebBrain for Websites: lumabas na ang WordPress plugin
twitterDescription: >
  Lumabas na ang AI assistant para sa iyong WordPress site. Tingnan ang mga na-update na tagubilin sa pag-install ng plugin.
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
  **Ang WebBrain for Websites — ang AI assistant na tumatakbo sa sarili mong website — ay available na ngayon bilang WordPress plugin.** Inilunsad ang orihinal na plugin noong Disyembre 23. Tingnan ang mga na-update na tagubilin sa manu-manong pag-install sa ibaba habang sinusuri pa ang listahan sa WordPress.org.
---

Una, isang paglilinaw kung ano ito. **Hindi** ito ang browser extension. Ang WebBrain for Websites ang produktong naglalagay ng AI assistant sa *iyong* site: nagtatanong dito ang mga bisita mo tungkol sa iyong mga pahina, at sumasagot ito mula sa iyong nilalaman. Ang WordPress plugin ang pinakamadaling paraan upang idagdag ito sa isang WordPress site.

## I-install ang na-update na plugin (ang ZIP)

Isinumite ang listahan ng plugin sa direktoryo ng WordPress.org noong Disyembre 23. Habang nasa pagsusuri ito, gamitin ang na-update na ZIP kapag nailathala na. Para sa naitamang gate ng pahintulot ng bisita, maghintay ng **1.0.1 o mas bago** sa halip na i-install ang orihinal na 1.0.0 package:

1. Hanapin ang release na partikular sa WordPress sa [pahina ng mga release](https://github.com/webbrain-one/webbrain/releases). I-download ang `webbrain-ai-assistant-for-websites-1.0.1.zip` (o mas bagong bersyon ng WordPress plugin) kapag available na, at i-beripika ito laban sa `SHA256SUMS` ng release na iyon. Kung hindi pa nakalista ang naitamang bersyon, maghintay para sa release nito.
2. Sa iyong WordPress admin, pumunta sa **Plugins → Add New Plugin → Upload Plugin**, i-upload ang ZIP, at i-activate ito.
3. Buksan ang **Settings → WebBrain**, gawin ang iyong site sa [sites.webbrain.one](https://sites.webbrain.one/dashboard), i-paste ang iyong Site ID, basahin ang pagbubunyag sa hosted-processing, lagyan ng tsek ang kahon ng pahintulot, at i-enable.

Para sa unang setup, ang mode na **Ask only** ang inirerekomendang panimula — sinasagot ng assistant ang mga tanong tungkol sa iyong mga pahina nang hindi nagsasagawa ng anumang aksyon.

## Ano ang ginagawa ng plugin

- **Tahasan lamang na opt-in.** Walang panlabas na request na nangyayari bago mo i-configure ang plugin at magbigay ng pahintulot sa admin. Nananatiling tahimik ang iyong site hanggang sa iba ang sabihin mo.
- **Opisyal na loader.** Nilo-load nito ang `https://sites.webbrain.one/embed.js` sa pamamagitan ng mga WordPress script API (`data-site-id`, `defer`) — walang third-party script tag na isinisingit nang hindi mo alam.
- **Pag-target ng pahina.** Ipakita ang assistant sa lahat ng pampublikong pahina, sa mga post lamang, o sa mga piling pahina. Nilalaktawan nito ang `wp-admin`, login, mga preview, pribado at naka-password na nilalaman, at mga pahina ng WooCommerce checkout at account bilang default.
- **Ask Button at shortcode.** Ang isang opsyonal na **WebBrain Ask Button** Gutenberg block at isang `[webbrain_ask]` shortcode ay nagbibigay-daan sa iyong ilagay ang assistant nang eksakto kung saan mo gusto. Walang sinuman sa mga ito ang nagpapadala ng AI request sa pag-load ng pahina.
- **Gate ng pahintulot.** Kapag naka-enable ang opsyonal na gate ng pahintulot ng bisita sa 1.0.1 o mas bago, naghihintay ang lokal na gate ng tahasang pagpili ng bisita o apirmatibong pahintulot ng WordPress Consent API sa opt-in mode bago i-load ang embed. Hindi pahintulot ang default na pagpayag. Linisin ang mga cache ng pahina at script pagkatapos mag-update; ihihinto ng pagbawi ang assistant sa susunod na pag-load ng pahina.
- **Ligtas sa Multisite.** Paghihiwalay ng mga setting bawat site para sa WordPress Multisite, at malinis na pag-alis ng mga setting ng plugin kapag in-uninstall.

## Ang mga tapat na paalala

- Isinumite ang listahan sa WordPress.org noong Disyembre 23 at hiwalay ang pag-apruba mula sa GitHub release. Gamitin lamang ang na-update na ZIP kapag available na ito (ang mga hakbang sa itaas).
- Gumagamit ang assistant ng **hosted processing**: pinoproseso ng serbisyo ng WebBrain ang mga tanong ng iyong mga bisita. Iyan mismo ang dahilan kung bakit hinihingi ng setup na suriin mo ang isang pagbubunyag at magbigay ng tahasang pahintulot bago mag-enable ng anuman.
- Ang bersyon 1.0.0 ang orihinal na release; taglay ng 1.0.1 ang naitamang opsyonal na gate ng pahintulot ng bisita. Kung na-install mo ang 1.0.0, mag-update kapag available na ang bagong ZIP. Kung may masira, mangyaring [magbukas ng issue](https://github.com/webbrain-one/webbrain/issues).

## Mga link

- Source: [integrations/wordpress-plugin](https://github.com/webbrain-one/webbrain/tree/main/integrations/wordpress-plugin)
- Dokumentasyon: [webbrain.one/docs/websites](https://www.webbrain.one/docs/websites/)
- [Patakaran sa Privacy](https://www.webbrain.one/privacy) · [Mga Tuntunin ng Serbisyo](https://www.webbrain.one/terms)

## Kabuuang hatol

Dinadala ng WebBrain for Websites ang AI assistant sa mga WordPress site, na may opt-in ng administrator, opsyonal na gate ng pahintulot ng bisita, at paghihiwalay ng mga setting sa Multisite. Tingnan ang pahina ng mga release para sa naitamang WordPress ZIP (1.0.1 o mas bago) bago mag-install o mag-update.