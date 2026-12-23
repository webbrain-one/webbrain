---
title: >
  WebMCP: Websites als gereedschap voor AI-agenten, en waarom wij enthousiast zijn
slug: webmcp-integration
sortOrder: -5
date: 2026-07-14
readTime: 5 min read
description: >
  WebMCP stelt websites in staat gestructureerde tools bloot te stellen aan AI-agenten. Een gesprek met het Gemini-in-Chrome-team van Google duwt ons richting integratie, en we kunnen niet enthousiaster zijn.
excerpt: >
  Een nieuwe browserstandaard laat websites AI-agenten een menu met acties aanreiken in plaats van ze te dwingen te knijpen naar screenshots. Eén GitHub-issue ontstak een gesprek dat kan veranderen hoe WebBrain met het web werkt.
titleTag: >
  WebMCP: Websites als gereedschap voor AI-agenten - WebBrain-blog
ogTitle: >
  WebMCP: Websites als gereedschap voor AI-agenten, en waarom wij enthousiast zijn
ogDescription: >
  WebMCP stelt websites in staat gestructureerde tools bloot te stellen aan AI-agenten. Een gesprek met het Gemini-in-Chrome-team van Google duwt ons richting integratie.
twitterTitle: >
  WebMCP + WebBrain: Enthousiast over het agentische web
twitterDescription: >
  WebMCP stelt websites in staat gestructureerde tools bloot te stellen aan AI-agenten. Een GitHub-gesprek met het Gemini-in-Chrome-team van Google laat ons herdenken hoe WebBrain met het web omgaat.
keywords:
  - WebMCP
  - browser agent
  - AI agent tools
  - WebBrain
  - Model Context Protocol
  - agentic web
  - W3C standard
  - web automation
tags:
  - WebMCP
  - MCP
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Op dit moment, als je een AI-agent met een website ziet interacteren, zie je iets absurds: een model van een miljard parameters dat naar screenshots staat te knijpen, raadt welk blauw rechthoekje de verzendknop is, DOM-elementen staat te schrapen, en hoopt dat er sinds de laatste vernieuwing niets is verschoven. Het werkt, een beetje. Maar het is het equivalent van een brief dicteren door de vorm van elke letter aan een kalligraaf te beschrijven.

Er is een betere manier, en die komt naar de browser.

## Wat is WebMCP?

[WebMCP](https://github.com/webmachinelearning/webmcp) is een voorgestelde webstandaard — mede geschreven door engineers bij Google en Microsoft, geïncubeerd via de W3C's Web Machine Learning Community Group — die websites toestaat gestructureerde "tools" direct bloot te stellen aan AI-agenten die in de browser draaien.

In plaats van dat de agent de UI van een pagina terugengineert om te achterhalen hoe je zoekt, filtert, boekt of koopt, verklaart de pagina zelf wat hij kan: hier zijn de tools, hier zijn de inputs, hier zijn de outputs. De agent leest het menu en roept de functies aan. Geen screenshots. Geen geraden. Geen breekbare CSS-selectors die elke keer sneuvelen wanneer de site een redesign uitrolt.

Het API-oppervlak is schoon. Een pagina registreert tools via `document.modelContext.registerTool()` — JavaScript-functies met namen, beschrijvingen en JSON Schema-inputdefinities. Een agent ontdekt ze, matcht de bedoeling van de gebruiker aan de juiste tool, en roept hem aan. De browser bemiddelt het hele proces.

## De origin trial

WebMCP verscheen in Chrome 146 Canary begin 2026, en sinds juni 2026 heeft Chrome 149 een open [origin trial](https://developer.chrome.com/origintrials/#/register_trial/4163014905550602241). De specificatie is nog een Community Group Draft — nog niet op het formele W3C-standaardpad — maar het traject is duidelijk. Angular heeft experimentele ondersteuning. Cloudflare Browser Run ondersteunt het. Het ecosysteem beweegt.

Vroege benchmarks laten zo'n 67% reductie in computationele overhead zien vergeleken met screenshotgebaseerde agentinteractie. Het tokengebruik daalt dramatisch — sommige schattingen zeggen 89% efficiënter dan pixelgebaseerde aanpakken. Dat is geen marginale verbetering. Dat is het verschil tussen een lokaal model dat echt kan helpen en een model dat verdrinkt in context voordat het één knop indrukt.

## Waarom dit ertoe doet voor WebBrain

WebBrain leest de DOM en de toegankelijkheidsboom. Het maakt geen screenshots. Dat plaatst ons al in een betere positie dan pixelgebaseerde agenten, maar we staan nog steeds voor een fundamenteel probleem: de pagina is ontworpen voor menselijke ogen, niet voor een taalmodel dat probeert te doorgronden met welk element het moet interacteren.

WebMCP verandert de vergelijking. Als een pagina zijn mogelijkheden als gestructureerde tools blootstelt, hoeft ons plannermodel geen ambigue UI-statussen te interpreteren om te handelen — het hoeft alleen de juiste tool te kiezen en de parameters in te vullen. Dat is sneller, goedkoper, betrouwbaarder en veiliger, omdat de agent binnen een afgebakend oppervlak werkt in plaats van vrije handhaving over elk element op de pagina te hebben.

## Het gesprek dat het begon

Op 8 juli opende [Dominic Farolino](https://github.com/domfarolino) — een van de drijvende krachten achter WebMCP en het Gemini-in-Chrome-team — [issue #305](https://github.com/webbrain-one/webbrain/issues/305) in onze repo. Het voorstel was simpel: WebBrain kon WebMCP-tools vinden via het Chrome DevTools Protocol en ze in de context van het model laden, zodat de agent een gestructureerd beeld krijgt van wat de pagina kan voordat hij iets probeert te doen.

Dit is precies het soort gesprek waar we van houden. Een extern team met diepe ervaring met het browserplatform, dat naar WebBrain kijkt en vraagt: hoe maken we dit beter? De integratie zou voor de hand kunnen liggen — tools ontdekken via CDP, ze aan de planner presenteren, het model laten kiezen — maar de implicaties zijn significant. Het betekent dat WebBrain op twee niveaus zou kunnen werken: de general-purpose fallback van het DOM lezen wanneer niets anders beschikbaar is, en het snelle pad van gedeclareerde tools gebruiken wanneer de pagina ze biedt.

We zijn hier enthousiast over. Echt.

## Een uitnodiging

Dit gebeurt wanneer mensen uit verschillende hoeken van het ecosysteem botsen. Dominic bouwt browser-native AI bij Google. Wij bouwen local-first browseragenten. WebMCP is de brug tussen hen, en het feit dat iemand uit die wereld ons benaderde zegt ons dat we allemaal hetzelfde probleem vanuit verschillende hoeken oplossen.

We willen meer van dit soort botsingen.

Als je werkt aan iets naast browseragenten — of het nu een browserextensie is, een lokaal model, een toegankelijkheidstool, een MCP-server, of een product dat leunt op webautomatisering — kom dan met ons praten. Open een issue. Start een discussie. Deel je "faydali"-ideeën: de nuttige, de vreemde, de waar je niet meer over kunt stoppen denken.

Het agentische web bouwt zichzelf niet. Maar misschien bouwt het zichzelf wel als genoeg mensen met verschillende puzzelstukken beginnen noten met elkaar te vergelijken.

[Sluit je aan bij het gesprek op GitHub](https://github.com/webbrain-one/webbrain/issues/305) — en neem je wildste ideeën mee.
