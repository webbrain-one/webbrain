---
title: >
  WebBrain liest Patente: vorgeschlagene Aktionen für Google Patents, Espacenet und das USPTO
slug: patent-suggested-actions
sortOrder: -306
date: 2026-12-14
readTime: 4 min read
description: >
  Öffnen Sie ein Patent auf Google Patents, Espacenet, FreePatentsOnline oder dem USPTO – das Seitenpanel von WebBrain bietet jetzt Patent-Aktionen mit einem Klick: das Patent zusammenfassen, Stand der Technik und ähnliche Patente finden sowie die Ansprüche und den Rechtsstatus extrahieren.
excerpt: >
  Die Vorschlags-Pills von WebBrain decken jetzt einen Patent-Bereich ab. Ein Klick fasst ein Patent mit seinen Kennnummern, Beteiligten, Daten und unabhängigen Ansprüchen zusammen, durchsucht Espacenet und Google Patents nach Stand der Technik oder listet die Ansprüche und den auf der Seite angezeigten Rechtsstatus auf – alles schreibgeschützt, mit dem Hinweis, dass dies keine Rechtsberatung ist.
titleTag: >
  Vorgeschlagene Aktionen für Patente: Google Patents, Espacenet, USPTO - WebBrain-Blog
ogTitle: >
  WebBrain liest Patente: Zusammenfassung, Stand der Technik, Ansprüche und Status
ogDescription: >
  Patent-Zusammenfassungen mit einem Klick, Recherchen zum Stand der Technik über Espacenet und Google Patents sowie die Extraktion von Ansprüchen und Rechtsstatus – schreibgeschützt, in Chrome und Firefox.
twitterTitle: >
  WebBrain liest jetzt Patente
twitterDescription: >
  Seiten auf Google Patents, Espacenet und dem USPTO erhalten jetzt Aktionen mit einem Klick zum Zusammenfassen sowie zur Recherche von Stand der Technik und Ansprüchen/Status. Schreibgeschützt. Chrome und Firefox.
keywords:
  - WebBrain
  - patent
  - Google Patents
  - Espacenet
  - USPTO
  - prior art
  - claims
  - FreePatentsOnline
  - browser agent
  - Chrome extension
tags:
  - Google Patents
  - Espacenet
  - USPTO
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Der siebte Ausschnitt von [Ausgabe #335](https://github.com/webbrain-one/webbrain/issues/335) gilt Patenten.** Öffnen Sie ein Patent auf Google Patents, Espacenet, FreePatentsOnline oder dem USPTO und das Seitenpanel bietet **Dieses Patent zusammenfassen** (Kennnummern, Anmelder und Erfinder, Daten, technisches Gebiet, das gelöste Problem und eine verständliche Lesart der unabhängigen Ansprüche), **Stand der Technik & ähnliche Patente finden** (eine gerenderte Suche in Espacenet und Google Patents) und **Ansprüche & Rechtsstatus extrahieren** (die unabhängigen Ansprüche im Wortlaut plus den von der Seite gemeldeten Status). Alles ist schreibgeschützt: WebBrain reicht niemals etwas ein oder bearbeitet etwas, und jede Zusammenfassung sagt klar, dass sie keine Rechtsberatung zu Umfang oder Gültigkeit ist.
---

## Dasselbe Muster, bei den dichtesten Dokumenten überhaupt

Patente sind die ultimative „Lies mir diese Textwand durch“-Seite: eine Titelseite mit Kennnummern und Daten, dann ein Anspruchsabschnitt in Juristendeutsch, dann eine Beschreibung. Die Erkennung ist URL-förmig – die Patentdatenbanken und das USPTO – und die Aktionen lesen die geöffnete Seite und nutzen für den Stand der Technik die gerenderte Patentsuche des Browsers statt einer fragilen JSON-API.

## Was Sie erhalten

- **Dieses Patent zusammenfassen** meldet den Titel, die Veröffentlichungs- und AnmeldeNummern, Anmelder und Erfinder, Anmelde- und Prioritätsdaten, das technische Gebiet, das Problem und eine verständliche Zusammenfassung der unabhängigen Ansprüche, wobei die Anspruchsnummern zitiert werden, auf die sie sich stützt. Ein Patent-PDF durchläuft denselben `read_pdf`-Pfad wie Paper- und Label-PDFs.
- **Stand der Technik & ähnliche Patente finden** ruft den Titel, die Klassifikation und die Ansprüche ab, durchsucht dann Espacenet und Google Patents und gruppiert frühere oder verwandte Dokumente mit Veröffentlichungsnummern und Links – gekennzeichnet als Ausgangssuche, nicht als formale Stellungnahme zum Stand der Technik.
- **Ansprüche & Rechtsstatus extrahieren** gibt die unabhängigen Ansprüche vollständig wieder, fasst die abhängigen zusammen und meldet den von der Seite angezeigten Status (aktiv, abgelaufen, fallen gelassen, anhängig) samt Familien- und Aufrechterhaltungsereignissen, mit dem Hinweis, dass er nicht unabhängig überprüft wurde.

## Schreibgeschützt und ehrlich über Grenzen

Umfang und Gültigkeit von Patenten sind Rechtsfragen, daher weist jede Aktion darauf hin, keine Rechtsberatung zu sein, und sagt, welchen Status die Seite widerspiegelt, statt zu behaupten, das Register sei aktuell. Nichts reicht etwas ein, zahlt eine Gebühr oder bearbeitet einen Eintrag. Suchwurzeln (`patents.google.com/`) und täuschend ähnliche Hosts erhalten keine Patent-Aktionen.

## Verfügbarkeit

Chrome und Firefox, in WebBrain 50.10.1 und neuer. Dies ist der Patent-Ausschnitt von [Ausgabe #335](https://github.com/webbrain-one/webbrain/issues/335); die wissenschaftlichen, Programmierer-, Studenten-, Rechts-, Medizin- und Finanz-Ausschnitte wurden zuvor ausgeliefert, und die Jobs-, Immobilien-, Nachrichten-, Reise- und Support-Ausschnitte sind als Nächstes nach demselben Muster geplant.
