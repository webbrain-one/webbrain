---
title: >
  Kennismaking met Visiemodus (ook bekend als "Tesla"-modus): WebBrain op alleen zicht
slug: tesla-mode
sortOrder: -430
date: 2026-10-28
readTime: 3 min read
description: >
  Visiemodus (ook bekend als "Tesla"-modus) laat WebBrain handelen op alleen zicht. Net als een Tesla die op camera's rijdt, zien de Act-runs van WebBrain de pagina alleen als screenshots en handelen ze met muis en toetsenbord. Zet het uit en WebBrain werkt meer als Waymo, met de toegankelijkheidsboom van de pagina erbij.
excerpt: >
  Visiemodus (ook bekend als "Tesla"-modus) laat Act-runs de pagina via screenshots zien, zoals een auto die alleen op camera's rijdt. Zet het uit en WebBrain werkt meer als Waymo, dat ook de structuur van de pagina leest.
titleTag: >
  Kennismaking met Visiemodus - WebBrain-blog
ogTitle: >
  Kennismaking met Visiemodus (ook bekend als "Tesla"-modus)
ogDescription: >
  De visiemodus van WebBrain (ook bekend als "Tesla"-modus): screenshots in, muis en toetsenbord uit. Zet het uit en het werkt meer als Waymo, met de toegankelijkheidsboom als extra sensor.
twitterTitle: >
  Kennismaking met Visiemodus in WebBrain
twitterDescription: >
  Alleen zicht (ook bekend als "Tesla"-modus), zoals een Tesla op camera's. Zet het uit voor de Waymo-aanpak: screenshots plus de toegankelijkheidsboom van de pagina.
keywords:
  - WebBrain
  - Tesla mode
  - vision mode
  - browser agent
  - computer use
  - screenshots
  - accessibility tree
  - vision language model
tags:
  - Tesla mode
  - vision mode
  - computer use
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Visiemodus (ook bekend als "Tesla"-modus) ziet het web alleen via pixels.** Net als een Tesla die op camera's rijdt, kunnen de Act-runs van WebBrain direct van screenshots werken.
---

## Twee manieren van rijden

Er zijn twee bekende manieren om een zelfrijdende auto te bouwen. Tesla koos voor camera's: de auto kijkt naar de weg zoals een mens dat doet en leidt de rest af uit de beelden. Waymo stapelt sensoren: lidar, radar en camera's, plus gedetailleerde kaarten, zodat de auto nooit van één soort input afhankelijk is.

Een browser-agent maakt dezelfde keuze.

Met **Visiemodus** (ook bekend als "Tesla"-modus) aan ziet een Act-run het tabblad alleen als screenshots. Er is geen toegankelijkheidsboom, geen elementreferentie en geen CSS-selector in het beeld van het model. Het klikt, typt, scrollt en sleept op schermcoördinaten, zoals jij met muis en toetsenbord zou doen.

Met Visiemodus **uit** werkt WebBrain meer als Waymo. De agent leest de toegankelijkheidsboom van de pagina, richt zich op elementen via referentie en selector, en gebruikt screenshots als nog een input wanneer het ze nodig heeft.

## Waarom alleen zicht

- **Het werkt waar de paginastuctuur ontbreekt of misleidend is.** Canvas-editors, kaarten, grafieken, games en custom widgets verschijnen vaak als een leeg vak in de toegankelijkheidsboom. Op het scherm zijn ze volkomen duidelijk.
- **Het ziet wat jij ziet.** Als een cookiebanner een knop bedekt, ziet het model de banner, niet een knop die in de DOM klikbaar lijkt.
- **Modellen zijn er nu goed in.** Huidige vision-modellen wijzen nauwkeurig genoeg om kleine knoppen en links te raken. WebBrain vertaalt hun antwoorden voor je terug naar de pagina, via retina-schermen, browserzoom en modellen die antwoorden in coördinaten van 0–1000.
- **Het blijft goedkoop.** Een run begint met één volledige screenshot. Na elke actie stuurt WebBrain alleen het deel van het scherm dat veranderde, een volledig nieuw beeld wanneer het meeste veranderde, of één regel "geen zichtbare verandering". Het model kan op kleine teksten inzoomen wanneer het wil.

## Wanneer Waymo wint

Alleen zicht is niet altijd genoeg, en WebBrain schakelt al vanzelf over naar de toegankelijkheidsboom wanneer alleen de paginastuctuur het werk kan doen:

- voor een paar stappen rond een bestandsupload, omdat de native bestandskiezer buiten de pagina opent, waar screenshots niet bij kunnen;
- tijdens een siteworkflow waarvan de voltooiing bewezen moet worden aan de hand van de eigen elementenlijst van de pagina;
- voor de rest van de taak wanneer je vraagt een heel gesprek te lezen, omdat WebBrain moet bevestigen dat het het laatste bericht bereikt heeft;
- op WhatsApp Web en Telegram, waar WebBrain via de paginastuctuur controleert met wie een chat is.

Als de upload klaar is, of de run verlaat de workflow of de chatpagina, dan gaat het terug naar zicht met een verse screenshot.

Misschien wil je Visiemodus zelf ook uitzetten: wanneer je een klein lokaal model gebruikt dat tekst veel beter leest dan pixels, of wanneer je de meest precieze element targeting op een site met lange formulieren wilt. Als je model helemaal geen beelden accepteert, valt WebBrain automatisch terug op de toegankelijkheidsboom.

## Hoe je het gebruikt

Visiemodus staat standaard op **Auto**, dus elke Act-run waarvan het model beelden accepteert gebruikt het al. Om dat te veranderen open je **Instellingen → Geavanceerd → Visiemodus** en kies je **Auto** of **Uit**. **Grootte van visie-screenshot**, ernaast, ruilt detail in voor tokens: Economisch, Gebalanceerd of Scherp.

Je instellingen blijven behouden: als je Visiemodus had uitgezet, blijft het uit. Ask- en Dev-runs veranderen niet, want Visiemodus geldt alleen voor Act.

Kies de auto die bij de weg past. We horen graag welke jij rijdt.

Tesla en Waymo zijn handelsmerken van hun respectievelijke eigenaars. WebBrain is niet gelieerd aan een van beide bedrijven; de namen zijn slechts een analogie.

Tags: #WebBrain #VisionMode #TeslaMode #BrowserAgent #ComputerUse #VisionModels #AccessibilityTree
