---
title: >
  Service-update: WebBrain Compass hersteld na upstream-problemen bij Novita
slug: service-update-webbrain-compass
sortOrder: -350
date: 2026-10-14
readTime: 2 min read
description: >
  Korte statusupdate over tijdelijke verstoringen van WebBrain Compass veroorzaakt door een infrastructuurprobleem bij Novita, nu opgelost.
excerpt: >
  Intermitterende fouten die WebBrain Compass troffen, zijn opgelost na een upstream-infrastructuurprobleem met Novita. De service is weer normaal.
titleTag: >
  Service-update: WebBrain Compass Hersteld - WebBrain-blog
ogTitle: >
  Service-update: WebBrain Compass hersteld
ogDescription: >
  WebBrain Compass is weer volledig operationeel na tijdelijke problemen met onze infrastructuurprovider, Novita.
twitterTitle: >
  Service-update: WebBrain Compass hersteld
twitterDescription: >
  Tijdelijke verbindingsproblemen van WebBrain Compass door upstream-fouten bij Novita zijn opgelost.
keywords:
  - WebBrain Compass
  - service update
  - Novita
  - system status
tags:
  - WebBrain Compass
  - Novita
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  Als je de afgelopen dagen verbindingsfouten of time-outs hebt ondervonden met WebBrain Compass, was je niet de enige. Een upstream-probleem bij Novita, onze infrastructuurprovider voor hosted inference, zorgde voor intermitterende verstoringen van het Compass-verkeer. Het onderliggende probleem is geïdentificeerd en opgelost, en Compass is terug in een stabiele, normale bedrijfsvoering.
---

## Wat er is gebeurd

WebBrain Compass is onze hosted routing-service, ontworpen om gebruikers WebBrain uit de doos te laten testen en draaien zonder lokale GPU-hardware of eigen API-sleutels te nodig hebben. De inference die deze service ondersteunt, wordt gehost op de infrastructuur van Novita.

Eerder deze week ondervond Novita een upstream platformfout die leidde tot sporadische verbindingsverliezen, verslechterde responstijden en mislukte inference voor verzoeken die via Compass werden gerouteerd. Hoewel het geen volledige uitval was, betekende het dat meerdere sessies midden in een beurt faalden of geen verbinding konden maken met de remote worker.

## Huidige status

Novita heeft het incident opgelost en onze telemetrie bevestigt dat de slaagcijfers van verzoeken, foutaantallen en responsvertragingen terug zijn naar het baseline-niveau. Alle WebBrain Compass-endpoints zijn gezond.

Als je je eigen API-sleutel meebrengt (via OpenRouter, Anthropic, OpenAI, enz.) of WebBrain volledig met een lokaal model draait via Ollama, LM Studio of vLLM, dan draait je setup lokaal of maakt je rechtstreeks verbinding met de provider van jouw keuze, dus je was nooit door dit incident getroffen.

Bedankt voor je geduld terwijl dit werd opgelost. Als je nog resterende problemen opmerkt, laat het ons dan weten op [GitHub](https://github.com/webbrain-one/webbrain/issues) of neem contact met ons op in Discord.

Tags: #WebBrain #Compass #Novita #ServiceUpdate #Status
