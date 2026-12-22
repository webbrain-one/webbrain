---
title: >
  WebBrain führt Sie durch ein Immobilienangebot: vorgeschlagene Aktionen für Immobilienportale
slug: real-estate-suggested-actions
sortOrder: -308
date: 2026-12-14
readTime: 4 min read
description: >
  Öffnen Sie ein Immobilienangebot auf Zillow, Redfin, Realtor, Rightmove, Idealista, Hepsiemlak oder Sahibinden, und das Seitenpanel von WebBrain bietet jetzt Immobilien-Aktionen mit einem Klick: das Angebot zusammenfassen, Wert schätzen und Warnsignale erkennen, mit Angeboten in der Nähe vergleichen oder eine Suche mit vielen Angeboten in eine Rangfolge bringen.
excerpt: >
  Die Pillen für vorgeschlagene Aktionen von WebBrain decken jetzt einen Immobilienbereich ab. Bei einem Angebot erhalten Sie „Dieses Angebot zusammenfassen“, „Wert schätzen & Warnsignale erkennen“ und „Mit Angeboten in der Nähe vergleichen“; auf der Suchseite eines Portals erhalten Sie „Diese Angebote für mich rangfolgen“ — alles schreibgeschützt, und WebBrain kontaktiert niemals einen Makler für Sie.
titleTag: >
  Vorgeschlagene Aktionen für Immobilienangebote und Portale - WebBrain-Blog
ogTitle: >
  WebBrain liest Immobilienangebote: Zusammenfassung, Wert, Warnsignale, Vergleichsobjekte
ogDescription: >
  Zusammenfassungen von Angeboten mit einem Klick, Wert- und Warnsignal-Analysen, Vergleichsobjekte in der Nähe und Rangfolgen von Angeboten auf Zillow, Redfin, Rightmove, Idealista, Hepsiemlak und mehr — schreibgeschützt, in Chrome und Firefox.
twitterTitle: >
  WebBrain liest jetzt Immobilienangebote
twitterDescription: >
  Zillow-, Redfin-, Rightmove-, Idealista-, Hepsiemlak- und Sahibinden-Angebote erhalten jetzt Aktionen mit einem Klick zum Zusammenfassen, zur Wert-/Warnsignal-Analyse, zu Vergleichsobjekten und zur Rangfolge. Schreibgeschützt. Chrome und Firefox.
keywords:
  - WebBrain
  - real estate
  - Zillow
  - Redfin
  - Realtor
  - Rightmove
  - Zoopla
  - Idealista
  - Hepsiemlak
  - Sahibinden
  - listing
  - browser agent
  - Chrome extension
tags:
  - real estate
  - Zillow
  - Rightmove
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Der neunte Ausschnitt von [Issue #335](https://github.com/webbrain-one/webbrain/issues/335) richtet sich an die Wohnungssuche.** Öffnen Sie ein Angebot auf Zillow, Redfin, Realtor, Trulia, Rightmove, Zoopla, Idealista, SeLoger, Hepsiemlak, Sahibinden oder Emlakjet, und das Seitenpanel bietet **Dieses Angebot zusammenfassen** (Preis, Schlafzimmer und Bäder, Fläche, Ausstattung, Preisverlauf und Nebenkosten, vom Seiteninhalt zitiert), **Wert schätzen & Warnsignale erkennen** (Preisverlauf, Preis pro Fläche, Hinweise zu Zustand und Kosten sowie das, was zu prüfen ist) und **Mit Angeboten in der Nähe vergleichen** (eine gerenderte Suche nach Vergleichsobjekten auf demselben Portal). Auf der Such- oder Kategorieseite eines Portals erhalten Sie **Diese Angebote für mich rangfolgen**. Alles ist schreibgeschützt: WebBrain kontaktiert niemals einen Makler, bucht keine Besichtigung und ändert nichts, und die Werteinschätzung ist als keine Bewertung gekennzeichnet.
---

## Dasselbe Muster, beim größten Kauf

Portale sind informationsdicht, regional unterschiedlich und für einen einfachen Abruf meist durch Botsperren geschützt — daher lesen die Aktionen den offenen Tab mit `read_page` und nutzen `research_url` für Vergleichsobjekte, statt einer JSON-API. Die Erkennung erfolgt URL-basiert über US-, UK-, EU- und türkische Portale hinweg und unterscheidet ein einzelnes Angebot von einer Suchseite, damit Sie die passende Funktion erhalten.

## Ein einzelnes Angebot

- **Dieses Angebot zusammenfassen** meldet Aufrufpreis und Währung, Objektart, Schlafzimmer und Bäder, Wohn- und Grundstücksfläche, Lage, Baujahr, wesentliche Ausstattungsmerkmale, die Dauer des Inserats und Preisänderungen sowie die angezeigten Hausgeld-, Steuer- oder sonstigen Kosten — und zitiert die Zahlen.
- **Wert schätzen & Warnsignale erkennen** vergleicht den Aufrufpreis mit dem Preisverlauf und einem Preis pro Fläche, markiert lange Marktpräsenz, wiederholte Preissenkungen, Hinweise zu Bewohnung oder Zustand sowie Sonderumlagen und listet auf, was vor Ort oder anhand von Unterlagen zu prüfen ist. Es ist eine grobe Einschätzung, keine Bewertung.
- **Mit Angeboten in der Nähe vergleichen** ruft Adresse, Preis, Größe und Art ab und durchsucht das Portal nach ähnlichen Vergleichsobjekten, sagt dann, ob der Aufrufpreis hoch, angemessen oder niedrig erscheint — keine formale Begutachtung.

## Eine Suche mit vielen Angeboten

Auf der Such- oder Kategorieseite eines Portals sortiert **Diese Angebote für mich rangfolgen** die sichtbaren Angebote nach Übereinstimmung mit Ihren gespeicherten Kriterien (Preis, Größe, Zimmer/Bäder, Fläche, Pendelzeit), markiert veraltete oder doppelte Einträge und empfiehlt, was Sie sich zuerst ansehen sollten.

## Schreibgeschützt und klar über die Grenzen

Nichts kontaktiert einen Makler, sendet eine Anfrage oder bucht eine Besichtigung. Preis- und Werteinschätzungen sind als grobe Einschätzungen gekennzeichnet, nicht als Finanzberatung, und die Startseite eines Portals oder ein täuschend ähnlicher Host erhält keine Immobilien-Aktionen.

## Verfügbarkeit

Chrome und Firefox, in WebBrain 50.10.1 und neuer. Dies ist der Immobilien-Ausschnitt von [Issue #335](https://github.com/webbrain-one/webbrain/issues/335); die wissenschaftlichen, Programmierer-, Studenten-, Rechts-, Medizin-, Finanz-, Patent- und Job-Ausschnitte wurden zuvor ausgeliefert, und Nachrichten, Reisen und Support sind als Nächstes nach demselben Muster geplant.
