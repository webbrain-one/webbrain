---
title: >
  WebBrain plant die Reise: vorgeschlagene Aktionen für Flüge, Hotels und Reiserouten
slug: travel-suggested-actions
sortOrder: -310
date: 2026-12-14
readTime: 4 min read
description: >
  Öffnen Sie einen Flug, ein Hotel oder eine Unterkunft auf Booking.com, Expedia, Kayak, Skyscanner, Airbnb oder Google Travel und das Seitenpanel von WebBrain bietet jetzt Reise-Aktionen mit einem Klick: das Angebot und seine Gebühren zusammenfassen, Tarif- und Stornierungsbedingungen erklären, mit Alternativen vergleichen oder eine Buchungsbestätigung und ihre Fristen zusammenfassen.
excerpt: >
  Die Vorschlags-Pills von WebBrain decken jetzt einen Reisebereich ab. Bei einem Flug oder Hotel erhalten Sie „Dieses Angebot zusammenfassen“, „Tarif- & Stornierungsbedingungen erklären“ und „Mit Alternativen vergleichen“; bei einer Bestätigung eine vollständige Zusammenfassung der Reiseroute und die wichtigsten Fristen — alles schreibgeschützt, und es bucht oder zahlt nie.
titleTag: >
  WebBrain plant die Reise: vorgeschlagene Aktionen für Flüge, Hotels und Reiserouten - WebBrain-Blog
ogTitle: >
  WebBrain liest Ihre Reise: Angebote, Tarifregeln, Vergleiche, Reiserouten
ogDescription: >
  Angebotszusammenfassungen, Erklärungen zu Tarifen und Stornierungen, Vergleichssuchen sowie Reiserouten- und Fristenübersichten mit einem Klick auf Booking, Expedia, Kayak, Airbnb und mehr — schreibgeschützt, in Chrome und Firefox.
twitterTitle: >
  WebBrain plant jetzt die Reise
twitterDescription: >
  Booking, Expedia, Kayak, Skyscanner, Airbnb und Google Travel erhalten jetzt Aktionen mit einem Klick zum Zusammenfassen, zu Tarifregeln, zum Vergleichen und zur Reiseroute. Schreibgeschützt. Chrome und Firefox.
keywords:
  - WebBrain
  - travel
  - Booking.com
  - Expedia
  - Kayak
  - Skyscanner
  - Airbnb
  - flight
  - hotel
  - cancellation
  - itinerary
  - browser agent
  - Chrome extension
tags:
  - travel
  - Booking.com
  - Airbnb
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Der elfte Ausschnitt von [Issue #335](https://github.com/webbrain-one/webbrain/issues/335) gilt dem Reisen.** Öffnen Sie einen Flug, ein Hotel oder eine Unterkunft auf Booking.com, Expedia, Kayak, Skyscanner, Airbnb, Hotels.com, TripAdvisor, Priceline, Agoda oder Google Travel und das Seitenpanel bietet **Dieses Angebot zusammenfassen** (Preis und was er abdeckt, Daten, Route oder Lage, Zimmer- oder Sitzplatztyp und die Gebühren, die beim Checkout hinzukommen), **Tarif- & Stornierungsbedingungen erklären** (Fristen und Gebühren für Umbuchung und Stornierung, Erstattbarkeit, Gepäck, Kautionen) und **Mit Alternativen vergleichen** (eine gerenderte Vergleichssuche für dieselben Termine). Auf einer Bestätigungs- oder Reiseroutenseite erhalten Sie **Diese Reiseroute zusammenfassen** und **Wichtige Details & Fristen**. Alles ist schreibgeschützt: WebBrain bucht nie, zahlt nie und fasst Ihre Zahlungsdaten nie an, und es weist darauf hin, dass angezeigte Preise sich ändern können.
---

## Dasselbe Muster, im Checkout-Labyrinth

Reiseseiten sind der Ort, an dem der ausgewiesene und der tatsächliche Preis auseinanderdriften, und wo das Kleingedruckte zu Stornierungen über die Reise entscheidet. Sie sind zudem gegen einfache Abrufe stark bot-gated, daher liest jede Aktion den offenen Tab mit `read_page` und nutzt `research_url` für vergleichbare Angebote — keine JSON-API. Die Erkennung trennt ein einzelnes Angebot, eine Suchliste und eine Bestätigungsseite.

## Ein Angebot

- **Dieses Angebot zusammenfassen** meldet den Preis und die Währung und was er abdeckt, die Daten oder Zeiten, Route oder Lage, Zwischenstopps oder Check-in-Details, den Zimmer- oder Sitzplatztyp, etwaige Bewertungspunktzahlen sowie enthaltene gegen kostenpflichtige Extras — Gepäck, Steuern, Resortgebühren — und zitiert dazu die Seite mit dem Hinweis, dass sich der Preis ändern kann.
- **Tarif- & Stornierungsbedingungen erklären** ruft die Fristen und Gebühren für Umbuchung und Stornierung, die Erstattbarkeit, No-Show-Regeln, Gepäck- und Kautionsbedingungen sowie die Check-in-Zeiten ab, zitiert den genauen Wortlaut der Bedingungen und markiert alles Nichtoffensichtliche.
- **Mit Alternativen vergleichen** durchsucht dieselbe Seite nach vergleichbaren Angeboten für Ihre Termine und gewichtet Gesamtpreis, Timing, Lage und Flexibilität, mit einer Empfehlung für das beste Preis-Leistungs-Verhältnis samt der Abwägungen.

## Eine Bestätigung

In einer Buchungsbestätigung oder Reiseroute listet **Diese Reiseroute zusammenfassen** jeden Flugabschnitt oder Aufenthalt mit Daten, Zeiten, Buchungsnummern und Gesamtsummen auf, und **Wichtige Details & Fristen** hebt die Check-in- und Boardingzeiten, die Fristen für Stornierung und Umbuchung, die Zahlungsfristen sowie alle erforderlichen Dokumente oder Aktionen hervor.

## Schreibgeschützt, und es bucht nicht

Nichts hier bucht, zahlt oder gibt eine Kartennummer ein — der Moment, in dem ein Agent auf „reservieren“ klickt, ist der Moment, den Sie nicht beabsichtigt haben. Preise werden wie angezeigt gekennzeichnet und gelten als änderbar, und Portal-Startseiten und täuschend ähnliche Hosts erhalten keine Reise-Aktionen.

## Verfügbarkeit

Chrome und Firefox, in WebBrain 50.10.1 und später. Dies ist der Reise-Ausschnitt von [Issue #335](https://github.com/webbrain-one/webbrain/issues/335); die wissenschaftlichen, Programmierer-, Studenten-, Rechts-, Medizin-, Finanz-, Patent-, Jobs-, Immobilien- und Nachrichten-Ausschnitte wurden davor ausgeliefert, und als Nächstes ist Unterstützung nach demselben Muster geplant.
