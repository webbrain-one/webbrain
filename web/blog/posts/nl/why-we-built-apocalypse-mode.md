---
title: >
  De wereld heeft offline toegang nodig. Daarom bouwden we Apocalypse Mode.
slug: why-we-built-apocalypse-mode
sortOrder: -200
date: 2026-08-17
readTime: 6 min read
description: >
  Rampen, oorlogen, infrastructuuruitval en het onverwachte kunnen het internet afpakken. Apocalypse Mode van WebBrain houdt lokale AI, Wikipedia en praktische naslagwerken klaar in de browser.
excerpt: >
  Het internet voelt permanent totdat het dat niet is. Apocalypse Mode bereidt een self-contained lokale kern voor—WebGPU tekst- en visiemodellen, offline Wikipedia en een Emergency Box met praktische documenten—voordat de connectie verdwijnt.
titleTag: >
  Waarom we Apocalypse Mode bouwden voor offline toegang - WebBrain-blog
ogTitle: >
  De wereld heeft offline toegang nodig. Daarom bouwden we Apocalypse Mode.
ogDescription: >
  Bereid lokale AI, offline Wikipedia en praktische naslagwerken voor voordat rampen, oorlogen, infrastructuuruitval of het onverwachte het netwerk afpakken.
twitterTitle: >
  Waarom WebBrain Apocalypse Mode bouwde
twitterDescription: >
  Lokale WebGPU-inferentie, offline Wikipedia en een Emergency Box—gedownload voordat het netwerk het probleem wordt.
keywords:
  - Apocalypse Mode
  - offline access
  - offline AI
  - WebGPU
  - disaster preparedness
  - Wikipedia offline
  - local LLM
  - Emergency Box
  - WebBrain
tags:
  - Apocalypse Mode
  - offline AI
  - WebGPU
  - Wikipedia offline
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Het internet voelt permanent totdat het dat niet is.** Een ramp legt stroom en glasvezel stil. Een oorlog isoleert een regio. Een overheid blokkeert de toegang. Een storm overstroomt een datacenter. Een kabel breekt, een provider faalt, of een gewoon gezin verliest simpelweg de connectie waarop het vertrouwde. Het onverwachte plant geen afspraak—en nuttige kennis mag niet verdwijnen met het signaal.
---

## Het netwerk is krachtig, niet gegarandeerd

Moderne software gaat stilzwijgend ervan uit dat het netwerk altijd antwoordt. Onze documenten leven in de cloud. Onze zoekvelden staan elders. Onze AI-assistenten sturen elke vraag naar een datacenter. Zelfs eenvoudig referentiemateriaal wordt vaak verpakt in een applicatie die een lege huls wordt als haar servers niet bereikbaar zijn.

Op de meeste dagen is dat ontwerp handig. Op de slechtste dagen is het een single point of failure.

Rampen en oorlogen zijn de scherpste voorbeelden, maar niet de enige. Connectiviteit kan verdwijnen tijdens reizen, in landelijke gebieden, na infrastructuurschade, onder censuur, of omdat een huishouden zich geen betrouwbare verbinding kan veroorloven. Soms duurt de storing minuten. Soms veel langer. Wat de oorzaak ook is, toegang tot basiskennis en redeneertools mag niet volledig afhangen van een actief account, een gezond routeerpad en de computer van iemand anders.

Daarom creëerden we **Apocalypse Mode**.

## Een kleine, self-contained kern

Apocalypse Mode bereidt een werkende lokale kern in WebBrain voor, nog voordat je hem nodig hebt:

- Een **tekstmodel met 2.6 miljard parameters** voor lokaal gesprek en redeneren.
- Een compact **visiemodel** dat screenshots op het apparaat kan begrijpen.
- Een doorzoekbaar **Wikipedia-archief** dat volledige artikelen opent zonder web.
- Een **Emergency Box** met OpenStax-schoolboeken, referenties voor gezondheid in noodsituaties, veldhandleidingen en andere praktische PDF's.

Op ondersteunde Chromium-systemen draaien de twee modellen via **WebGPU**. De browser gebruikt de GPU die al in de computer zit; er is geen aparte inferentieserver te installeren en geen extern model-endpoint nodig voor de lokale run. Screenshots kunnen op het apparaat blijven. Wikipedia en gedownloade documenten worden gelezen uit browserbeheerde opslag.

Zodra die bronnen gedownload zijn, is de kern self-contained in het browserprofiel. Lokale inferentie, archiefzoeken, artikel lezen en geïnstalleerde PDF's hebben geen internetverbinding nodig.

De voorbereidingsstap wel. Modellen, archieven en boeken kunnen niet meer arriveren als de route ernaartoe weg is. Dat is het punt van de modus: zet de nuttige bytes op hardware die jij bestuurt, zolang het netwerk nog normaal is.

## Waarom WebGPU verandert wat een browser kan vasthouden

Offline kennis alleen is waardevol, maar een stapel bestanden vraagt de persoon onder druk nog steeds om precies te weten waar te zoeken en wat ze vinden te interpreteren.

Lokale inferentie voegt een extra laag toe. Het tekstmodel kan antwoorden uit de informatie die het al beschikbaar heeft en compacte, toegeschreven passages ophalen uit het geïnstalleerde Wikipedia-archief. Het visiemodel kan een screenshot lokaal inspecteren. Samen bieden ze een bescheiden maar bruikbaar redeneeroppervlak zonder elke vraag in een netwerkverzoek te veranderen.

We kozen bewust modellen die klein genoeg zijn voor consumentenhardware. Het zijn geen frontier-datacentersystemen, en zo presenteren we ze niet. Hun taak is veerkracht: aanwezig, privé en bruikbaar wanneer het alternatief geen enkel model is.

WebGPU stelt ons in staat die mogelijkheid via de browser te leveren. Het houdt de setup toegankelijk—open WebBrain, schakel de modus in, laat de downloads voltooien—terwijl het on-device-versnelling voor inferentie gebruikt. Geen cloud-token. Geen API-saldo. Geen round trip.

## Kennis moet leesbaar zijn, niet alleen opgeslagen

“Gedownload” is niet hetzelfde als “klaar”. Een back-up die niemand geopend heeft, is een hoop, geen plan.

Apocalypse Mode bevat een offline Wikipedia-lezer, want een archief is alleen nuttig als iemand erin kan zoeken en een artikel kan openen. De basissetup begint met een kleinere Simple English, alleen-tekst editie. Wie meer ruimte heeft, kan een andere taal, een vollere editie of een archief met afbeeldingen toevoegen. WebBrain controleert de actuele archiefmetadata en verifieert een vervanger voordat de oudere werkende kopie wordt verwijderd.

De Emergency Box past hetzelfde principe toe op documenten. Hij organiseert een samengesteld schap met onderwijs-, gezondheids- en veldreferenties; downloadt PDF's naar lokale opslag; en geeft ze een offline-lezer. Downloads kunnen worden gepauzeerd en hervat. Bronnen kunnen worden verwijderd wanneer opslag belangrijker is.

Geen enkele verzameling kan elke noodsituatie voorzien, en een document is geen vervanging voor een arts, getrainde hulpverlener of lokale autoriteit. Medische richtlijnen verouderen ook. De Emergency Box zegt dit openlijk, want veerkracht vraagt eerlijke grenzen, geen fantasie.

## Offline betekent niet onbreekbaar

Apocalypse Mode haalt het live netwerk na de setup uit het kernpad. Het kan niet elke afhankelijkheid uit de fysieke wereld halen.

Het apparaat heeft nog steeds stroom nodig. Het browserprofiel en zijn opslag moeten blijven bestaan. Het wissen van extensiegegevens kan de kit wissen. Hardware kan falen. Live nieuws, actuele waarschuwingen, gehoste providers en websites die je nooit downloadde hebben nog steeds connectiviteit nodig. Firefox biedt de offline-bibliotheek en de Emergency Box, maar maakt de WebGPU-modelstack van Chromium niet beschikbaar.

Dit zijn redenen om te oefenen, geen redenen om op te geven. Open de lokale chat met het netwerk losgekoppeld. Zoek in Wikipedia. Lees een geïnstalleerde PDF. Controleer de kit opnieuw na browsermigraties en opslagopschoning. Houd externe kopieën van bronbestanden waar licenties en omstandigheden dat toestaan. Beschouw WebBrain als één laag in een groter paraatheidsplan dat stroom, communicatie, voorraden en menselijke expertise omvat.

## Download het nu het kan

Software vraagt je normaal om het te downloaden omdat een lancering spannend is. Apocalypse Mode vraagt om een serieuzere reden: **beschikbaarheid morgen hangt af van voorbereiding vandaag**.

Installeer WebBrain. Open Apocalypse Mode. Laat het tekstmodel, visiemodel en Wikipedia-archief de status Ready bereiken. Kies de boeken en veldreferenties die zinvol zijn voor jouw taal, regio, gezin en werk. Test ze daarna offline.

De wereld heeft toegang nodig die rampen, oorlogen, infrastructuuruitval, censuur en het onverwachte overleeft. Ze heeft tools nodig die bruikbaar kunnen blijven wanneer een server niet te bereiken is. Dit is ons eerste praktische antwoord: lokale inferentie via WebGPU, lokale kennis in open formaten en een browserervaring die ontworpen is om beide dichtbij te houden.

[Lees de volledige setupgids voor Apocalypse Mode](/docs/apocalypse-mode/), en [download WebBrain nu het kan](/#download).

Houd WebBrain in je browser. Houd het klaar.

Tags: #WebBrain #ApocalypseMode #OfflineAI #WebGPU #OfflineAccess #LocalAI #Wikipedia #Preparedness
