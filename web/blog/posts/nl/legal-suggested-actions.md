---
title: >
  WebBrain voor advocaten: voorgestelde acties voor arresten, dossiers, wetten en wetsvoorstellen
slug: legal-suggested-actions
sortOrder: -303
date: 2026-12-14
readTime: 4 min read
description: >
  Open een arrest, een dossier, een wet of een wetsvoorstel en het zijpaneel van WebBrain biedt nu juridische acties met één klik: vat de zaak samen, vind jurisprudentie en vergelijkbare uitspraken, extraheer de bronnen waarop het leunt, vat het dossier en de deadlines samen, controleer de actuele tekst van een wet, of vat een wetsvoorstel en de status ervan samen.
excerpt: >
  De suggested-action-pills van WebBrain dekken nu een juridische vertical. Op arresten krijg je Vat deze zaak samen, Zoek jurisprudentie en Extraheer belangrijke verwijzingen; dossiers krijgen een samenvatting van deadlines; wetten en wetsvoorstellen krijgen samenvattingen van actuele tekst en status — alles alleen-lezen, met een disclaimer geen juridisch advies.
titleTag: >
  WebBrain voor advocaten: voorgestelde acties voor arresten, dossiers, wetten en wetsvoorstellen - WebBrain-blog
ogTitle: >
  WebBrain voor advocaten: zaak-, dossier-, wet- en wetsvoorstelacties
ogDescription: >
  Samenvattingen van zaken met één klik, jurisprudentie zoeken, verwijzingen extraheren, dossierdeadlines, actualiteit van wetten en status van wetsvoorstellen — alleen-lezen, in Chrome en Firefox.
twitterTitle: >
  WebBrain leest nu het recht met je mee
twitterDescription: >
  Arresten, dossiers, wetten en wetsvoorstellen krijgen nu acties met één klik voor samenvatting, jurisprudentie, verwijzingen, deadlines en status. Alleen-lezen. Chrome en Firefox.
keywords:
  - WebBrain
  - legal
  - court opinion
  - case law
  - CourtListener
  - Google Scholar Case Law
  - Cornell LII
  - docket
  - statute
  - bill
  - precedent
  - browser agent
  - Chrome extension
tags:
  - CourtListener
  - case law
  - legal
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Het vierde deel van [issue #335](https://github.com/webbrain-one/webbrain/issues/335) is voor juridisch werk.** Open een arrest op CourtListener, Google Scholar Case Law, Cornell LII of Justia en het zijpaneel biedt **Vat deze zaak samen**, **Zoek jurisprudentie & vergelijkbare zaken** en **Extraheer belangrijke verwijzingen**. Een dossier krijgt **Vat het dossier & deadlines samen**. Een wet of regelgeving — eCFR, Cornell LII, EUR-Lex, legislation.gov.uk, Legifrance — krijgt **Vat deze wet & actuele tekst samen**. Een wetsvoorstel op congress.gov krijgt **Vat dit wetsvoorstel & status samen**. Alles is alleen-lezen: WebBrain dient nooit in, tekent nooit en verandert nooit een pagina, en elke samenvatting draagt een eenvoudige noot "geen juridisch advies".
---

## Zelfde patroon, hoger risico

Juridische pagina's lenen zich natuurlijk voor voorgestelde acties omdat het werk repetitief is en de bron al openstaat in het tabblad: lees een arrest, haal de uitspraak eruit, vind wat ernaar verwijst, noteer de deadlines. De detectie is URL-vormig (rechtbanken, jurisprudentiesites, wettenhosts, wetgevers), en de acties noemen de exacte lees-tool zodat een klein model ze kan uitvoeren.

## Arresten en jurisprudentie

- **Vat deze zaak samen** leest het arrest (een PDF-arrest doorloopt hetzelfde `read_pdf`-pad als paper PDF's) en geeft de partijen en de procesgang, de juridische vragen, de uitspraak en de bepalende redenering, eventuele dissent of concurrence, en de beschikking — met pagina- of sectieverwijzingen.
- **Zoek jurisprudentie & vergelijkbare zaken** haalt de zaaknaam, verwijzing en kwesties op, zoekt dan jurisprudentie op CourtListener en Google Scholar, en groepeert wat het vindt op hoe het de kwestie raakt (ondersteunend, tegenstrijdig, grondleggend).
- **Extraheer belangrijke verwijzingen** somt de zaken, wetten en regelgeving op waarop het document leunt en wat elk ondersteunt, en markeert alles wat de pagina als overruled, gewijzigd of ingetrokken aanduidt.

## Dossiers, wetten en wetsvoorstellen

- Een CourtListener-dossier krijgt **Vat het dossier & deadlines samen**: een chronologische lezing van stukken en beschikkingen, huidige processtand, partijen en advocaten, en aankomende data, met gaten benoemd wanneer het dossier niet volledig is geladen.
- Wetten en regelgeving krijgen **Vat deze wet & actuele tekst samen**: rechtsgebied en verwijzing, wat de bepaling vereist, gedefinieerde termen, uitzonderingen en straffen, en de datum van inwerkingtreding of wijziging op de pagina — en het zegt welke versie het las in plaats van te beweren dat de wet actueel is.
- Wetsvoorstellen krijgen **Vat dit wetsvoorstel & status samen**: titel, indieners, wetgevingsfase en laatste actie, hoofdlijnen van de bepalingen, en verwijzingen naar commissies.

## Waarom geen citator, en waarom het eerlijk is

De twee moeilijke onderdelen van juridisch onderzoek — geldt dit nog als goed recht, en wat zijn de redactionele geschiedenissen — vereisen normaal een betaalde citator (KeyCite, Shepard's) of de CourtListener API, die nu een token vereist. WebBrain doet niet alsof. De jurisprudentieactie gebruikt de door de browser getoonde jurisprudentiezoeking, en de prompts zeggen expliciet dat latere behandeling niet geverifieerd is en dat de actualiteit van de wet niet onafhankelijk gecontroleerd is. Elke samenvatting is gelabeld **geen juridisch advies**.

## Alleen-lezen, en veilig

Niets dient een document in, tekent iets, verzendt een formulier of bewerkt een pagina. Juridische runs blijven in Ask-modus, en alles wat gelezen wordt behandeld als niet-vertrouwde inhoud, zodat een pleitnota of arrest met verborgen imperatieve tekst de agent niet kan sturen.

## Beschikbaarheid

Chrome en Firefox, in WebBrain 50.9.0 en later. Dit is het juridische deel van [issue #335](https://github.com/webbrain-one/webbrain/issues/335); de wetenschappelijke, programmeurs- en studentenparts zijn ervoor uitgekomen, en finance, medisch en octrooien zijn als volgende gepland op hetzelfde patroon.
