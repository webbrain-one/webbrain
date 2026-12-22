---
title: >
  Je Compass-abonnement kan nu een coding-agent aansturen
slug: deepseek-harness-webbrain-compass
sortOrder: 100
date: 2026-12-13
readTime: 7 min read
description: >
  WebBrain Companion kan een Compass-abonnement beschikbaar stellen aan programma's op je computer, zodat het plan dat in je browser vragen beantwoordt nu ook het model achter DeepSeek Harness is. Eén abonnement, een browser-agent en een coding-agent.
excerpt: >
  Een Compass-abonnement betekende tot nu toe een assistent in de browser. Het betekent nu ook een model voor de coding-agent op je machine — hetzelfde plan, dezelfde weeklimit, twee taken.
titleTag: >
  Je Compass-abonnement kan nu een coding-agent aansturen - WebBrain-blog
ogTitle: >
  Je Compass-abonnement kan nu een coding-agent aansturen
ogDescription: >
  Companion stelt Compass beschikbaar als een OpenAI-compatibel model op 127.0.0.1, zodat DeepSeek Harness kan coderen met het plan waar je al voor betaalt. De browserintegratie werkt nog steeds, en hoeft niet meer te betalen voor het denken.
twitterTitle: >
  Compass-plan, coding-agent inbegrepen
twitterDescription: >
  Dezelfde weeklimit dekt nu je browser-assistent en de agent op je machine. Dit verandert erdoor, en dit niet.
keywords:
  - WebBrain Compass
  - WebBrain Companion
  - DeepSeek Harness
  - dsh
  - coding agent
  - MCP
  - browser agent
  - local model endpoint
  - OpenAI-compatible
tags:
  - WebBrain Compass
  - WebBrain Companion
  - DeepSeek Harness
  - MCP
lede: >
  Een Compass-abonnement betekende tot nu toe één ding: een assistent in je browser. De nieuwe Companion verandert dat. Met een betaald plan kan het Compass nu als een gewoon OpenAI-compatibel model aan programma's op je computer leveren, wat betekent dat het plan waarvoor je betaalt ook het model achter een coding-agent kan zijn. Dezelfde limit, hetzelfde plan, een tweede taak.
---

Dat is de kop, en hij verdient het om openlijk gezegd te worden, want hij verandert waar het abonnement voor is. Compass was vroeger begrensd door het tabblad: nuttig tijdens het browsen, inactief de rest van de dag. Het aanbieden via loopback maakt het tot het model voor alles wat je lokaal draait — en het voor de hand liggende om lokaal te draaien is een coding-agent.

## Wat er echt veranderd is

WebBrain Companion is altijd een tray-app geweest die je abonnementen op een lokaal adres zet. Sinds deze release kan het hetzelfde voor Compass zelf doen: open het paneel op een betaald plan, zet **WebBrain Compass aanbieden aan apps op deze computer** aan, en `compass` en `compass-max` verschijnen naast al het andere op `http://127.0.0.1:8327/v1`. De schakelaar staat standaard uit, luistert alleen op loopback, netwerctoegang moet uit blijven, en de service wijst gratis plannen voor dit verkeer af, dus het is een betaald-planfunctie en geen instelling die iedereen zomaar kan omzetten.

Elke OpenAI-compatibele client op de machine kan het gebruiken, niet alleen deze harness: OpenCode, Goose, Kilo Code, Aider en Pi nemen dezelfde base URL en modelnaam over, en [de gids voor coding-agents](/docs/coding-agents/) bevat de exacte instellingen voor elk. DeepSeek Harness is er een van, en het is op de eerste plaats een coding-agent: het plant, bewerkt bestanden, voert commando's en tests uit.

## Eén plan, twee taken

| Taak | Wie doet het | Wat verbruikt het |
| --- | --- | --- |
| Vragen beantwoorden over de pagina waarop je bent, formulieren lezen en invullen | WebBrain-extensie, Compass | Je weeklimit |
| Code schrijven en wijzigen, de suite draaien, de repo lezen | DeepSeek Harness, hetzelfde plan | Dezelfde weeklimit |

Vroeger betekende een coding-agent een tweede rekening: een API-sleutel, een apart abonnement, of een lokaal model dat je zelf moest dimensioneren en installeren. Nu dekt het plan dat je browser al dekt ook het dagelijkse codewerk, en de browser-assistent blijft werken terwijl je dat doet. Voor wie twijfelt over het betaalde plan is dat het argument: hetzelfde geld koopt twee oppervlakken in plaats van één.

DeepSeek Harness is hier een goede partner voor, want het is klein en eerlijk over wat het is. Alles erin is een plugin, inclusief de modeladapter, dus het richten op een lokaal OpenAI-compatibel endpoint is een instelling, geen fork. En het sessielogboek houdt elke toolaanroep controleerbaar, wat ertoe doet als het model op een verbruiksgebaseerd plan zit.

## Eerlijk over de coding-helft

Twee dingen zijn tegelijk waar. Het is echt nuttig voor een werkdag van kleine wijzigingen: scripts, een bugfix met een test, een onbekende repository lezen, twee files aan elkaar koppelen, een refactor die je in één alinea kunt beschrijven. Het is geen frontier-codingmodel, en het draagt een grote multi-file-wijziging niet zoals een specifiek coding-abonnement dat doet. Als het meeste van je werk op het tweede lijkt, richt de harness dan op een sterker model en gebruik Compass voor waar Compass goed in is.

De limit is ook gedeeld, niet verdubbeld. Betaald Compass wordt per week op verbruik gemeten, en een coding-agent stuurt zijn context bij elke beurt opnieuw, dus een lange sessie put uit dezelfde pot waar je browsen uit komt. Houd de meter in het paneel in de gaten; de 402 van de extensie is de service die zegt dat de week op is, niet een lokale gok.

Fair use blijft van toepassing, en is geformuleerd tegen ongewoon hoog volume aan geautomatiseerd gebruik. Een persoon die de hele dag met een agent werkt is niet het doelwit; een vloot van hen zou dat zijn.

## De browser-helft is nog steeds de mooiere truc

Compass als model aanbieden is het nieuwe. De oudere integratie blijft de onderschatte: een kleine plugin, `@webbrain/dsh-local`, registreert de MCP-server van WebBrain als een lokale stdio-toolset, zodat dezelfde harness de browser kan aansturen waarin je al ingelogd bent.

```
dsh plugin --profile web add @webbrain/dsh-local@0.1.0
```

Koppel het één keer in **Instellingen → Bridge → DeepSeek Harness** met de sleutel die `npx -y @webbrain/mcp-server@0.1.2 pairing-key` print, en vraag de harness dan om `mcp__webbrain__webbrain_connection` aan te roepen. Zes tools verschijnen; geen enkele is een raw click, want de toestemmingstoets en de stopknop van de extensie blijven in de lus. WebBrain voert het werk op de pagina uit met Compass, de harness leest het resultaat, en de twee helften betalen niet meer twee keer voor dezelfde pagina.

## Vijf gewoonten die de limit rekbaarder maken

1. **Eén keer extraheren, redeneren in de harness.** Vraag `webbrain_extract` aan met een schema, en vergelijk en vat dan samen in de harness. Voor elke vervolgvraag opnieuw een browserpas draaien is de dure gewoonte.
2. **Noem het tabblad.** Geef `tab_id` door zodat een run niet zoekt, raadt en de verkeerde pagina opnieuw leest.
3. **Blokkeer niet bij lange opdrachten.** Start met `wait: false`, werk door en poll `webbrain_status`.
4. **Stop op tijd.** `webbrain_abort` is goedkoper dan vijf verwarde klikken extra.
5. **Beantwoord de vraag zelf.** Als een run `needs_user_input` teruggeeft, geef het door en antwoord met `webbrain_respond`; het goedkoopste token is een menselijke zin.

## Wat nog ruw is

DeepSeek Harness is een developer-preview en zegt dat met hoofdletters: releases breken compatibiliteit, en het eigen veiligheidsdocument is bot over dat het niet geaudit is. De bedrading breekt na een upgrade, niet het model — pin de plugin, houd het goedkeuringsbeleid op `ask`, en controleer `webbrain_connection` opnieuw voordat je een geplande taak vertrouwt.

De extensie houdt bovendien precies één uitgaande bridge-socket vast: WebBrain Cloud op `17373`, MCP op `17374`, de LM Studio-plugin op `17375`. Richt hem op de harness en de andere twee zwijgen tot je terugwisselt. En een Compass-abonnement is gekoppeld aan een device-id, dus herinstalleer de extensie of wissel van machine en je koppelt een betaald plan opnieuw aan.

## Probeer het in tien minuten

```
npx @deepseek-ai/dsh web                                # 1. the harness
dsh plugin --profile web add @webbrain/dsh-local@0.1.0  # 2. the browser bridge
npx -y @webbrain/mcp-server@0.1.2 pairing-key           # 3. the pairing key
# 4. Companion panel → Serve WebBrain Compass → compass
# 5. Settings → Bridge → DeepSeek Harness → paste → Save & test
```

Vraag de harness dan iets waarvoor beide helften nodig zijn: 'lees de open issues in mijn repo, reproduceer degene over de exportknop, en schrijf een falende test.' De harness plant en codeert met Compass, WebBrain leest de pagina met hetzelfde plan, en geen van beide helften betaalt er een tweede rekening voor.

De volledige installatie, de modelopties, de guardrails en een troubleshooting-tabel staan in de gids: [DeepSeek Harness met WebBrain](/docs/deepseek-harness/).

Tags: #WebBrain #Compass #DeepSeekHarness #CodingAgent #MCP #BrowserAgent #OpenSource
