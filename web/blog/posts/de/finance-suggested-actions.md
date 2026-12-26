---
title: >
  WebBrain liest Ihre Einreichungen: vorgeschlagene Aktionen für SEC EDGAR und Marktseiten
slug: finance-suggested-actions
sortOrder: -304
date: 2026-12-14
readTime: 4 min read
description: >
  Öffnen Sie einen 10-K auf SEC EDGAR oder eine Aktienkursseite und das WebBrain-Seitenpanel bietet jetzt Finanz-Aktionen mit einem Klick: die Einreichung zusammenfassen, zentrale Finanzkennzahlen und Risikofaktoren herausziehen, den Vergleich mit der vorherigen Einreichung über die EDGAR-Daten-API sowie eine Zusammenfassung der Finanzkennzahlen eines Unternehmens und dessen Kursbeweger.
excerpt: >
  Die Vorschlags-Pills von WebBrain decken jetzt einen Finanzbereich ab. Bei EDGAR-Einreichungen erhalten Sie „Diese Einreichung zusammenfassen“, „Zentrale Finanzkennzahlen & Risikofaktoren“ und „Mit vorheriger Einreichung vergleichen“; bei Kursseiten eine Zusammenfassung der Finanzkennzahlen des Unternehmens und eine Aufschlüsselung „Was bewegt den Kurs“ — alles schreibgeschützt, mit dem Hinweis, dass es sich nicht um Anlageberatung handelt.
titleTag: >
  WebBrain liest Ihre Einreichungen: vorgeschlagene Aktionen für SEC EDGAR und Marktseiten - WebBrain-Blog
ogTitle: >
  WebBrain liest Ihre Einreichungen: vorgeschlagene Aktionen für EDGAR und Märkte
ogDescription: >
  Ein-Klick-Zusammenfassungen von Einreichungen, zentrale Finanzkennzahlen und Risikofaktoren, Vorperioden-Vergleich über data.sec.gov sowie Zusammenfassungen von Unternehmen und Kursseiten — schreibgeschützt, in Chrome und Firefox.
twitterTitle: >
  WebBrain liest jetzt Ihre SEC-Einreichungen
twitterDescription: >
  Öffnen Sie einen 10-K oder eine Kursseite und erhalten Sie Ein-Klick-Zusammenfassungen der Einreichung, Finanzkennzahlen und Risikofaktoren, einen Vorjahresvergleich und „Was bewegt den Kurs“. Schreibgeschützt. Chrome und Firefox.
keywords:
  - WebBrain
  - SEC EDGAR
  - 10-K
  - 10-Q
  - filing
  - risk factors
  - stock
  - quote
  - Yahoo Finance
  - Nasdaq
  - data.sec.gov
  - browser agent
  - Chrome extension
tags:
  - SEC EDGAR
  - finance
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Der fünfte Ausschnitt von [Issue #335](https://github.com/webbrain-one/webbrain/issues/335) gilt dem Finanzbereich.** Öffnen Sie einen 10-K, 10-Q oder 8-K auf SEC EDGAR und das Seitenpanel bietet **Diese Einreichung zusammenfassen**, **Zentrale Finanzkennzahlen & Risikofaktoren** und — wenn die URL der Einreichung eine CIK enthält — **Mit vorheriger Einreichung vergleichen**: Dabei wird der Einreichungsverlauf des Unternehmens aus der kostenlosen `data.sec.gov`-API von EDGAR abgerufen und das passende Dokument der Vorperiode gelesen. Öffnen Sie einen Aktienkurs auf Yahoo Finance, Nasdaq, MarketWatch, Google Finance oder einer Kursseite von WSJ/Bloomberg/Reuters/FT und Sie erhalten **Finanzkennzahlen dieses Unternehmens zusammenfassen** und **Neueste Einreichungen & was den Kurs bewegt**. Alles ist schreibgeschützt: WebBrain handelt nie, und jede Zusammenfassung sagt klar, dass sie keine Anlageberatung ist.
---

## Dasselbe Muster, bei Dokumenten, die für Geld zählen

Einreichungen und Kursseiten sind dicht, strukturiert und bereits im Tab geöffnet — genau die Form, für die vorgeschlagene Aktionen gemacht sind. Die Erkennung folgt der URL: EDGAR-Dokument- und Übersichtsseiten sowie Market-/Kurs-Hosts. Die Aktionen nennen das genaue Lesewerkzeug und, wo eine kostenlose JSON-API verlässlich ist, den genauen Endpunkt.

## EDGAR-Einreichungen

- **Diese Einreichung zusammenfassen** liest das Dokument (eine HTML-Einreichung über `read_page`, eine Einreichung als PDF über die `read_pdf`-Weiterleitung) und gibt den Einreichenden, Formulartyp und Berichtszeitraum, die wesentlichen geschäftlichen und finanziellen Entwicklungen, die zentralen Kennzahlen sowie die Risikofaktoren und Rechtsverfahren zurück — mit Verweisen auf die Abschnitte.
- **Zentrale Finanzkennzahlen & Risikofaktoren** listet Umsatz, Nettoergebnis, Barmittel und Schulden, Segmentergebnisse und Prognosen wie angegeben auf und fasst anschließend die wesentlichen Risiken in verständlicher Sprache zusammen, mit Zeitraum und Einheit bei jeder Kennzahl.
- **Mit vorheriger Einreichung vergleichen** (nur wenn die URL der Einreichung eine CIK ausweist) ruft `data.sec.gov/submissions/CIK##########.json` auf, um denselben Formulartyp für die Vorperiode zu finden, und berichtet die Veränderungen gegenüber dem Vorjahr sowie neue oder entfallene Risiken.

## Kurs- und Marktseiten

- **Finanzkennzahlen dieses Unternehmens zusammenfassen** liest die Kursseite, ordnet das Ticker-Symbol über `company_tickers.json` von EDGAR einer CIK zu und ruft anschließend die neuesten Einreichungen ab; berichtet werden das Geschäft, der Trend bei Umsatz und Gewinn, die Bewertungskennzahlen auf der Seite und die jüngsten wesentlichen Einreichungen.
- **Neueste Einreichungen & was den Kurs bewegt** liest die Kursbewegung und die Nachrichten auf der Seite und durchsucht aktuelle Nachrichten und SEC-Einreichungen und stellt anschließend die datierten Auslöser dar und benennt, was nicht bestätigt werden konnte.

Ein allgemeiner Nachrichten*artikel* auf einem Finanznews-Host wird bewusst nicht als Kursseite behandelt — nur Market-Data- und Kurs-Routen erhalten diese Aktionen.

## Schreibgeschützt und ehrlich

Nichts handelt, erteilt eine Order oder verändert eine Seite. Die Daten-API von EDGAR erwartet einen User-Agent mit Kontaktdaten, den die Prompts setzen. Und jede Zusammenfassung ist als **keine Anlageberatung** gekennzeichnet, wobei die Kennzahlen an den Abschnitt gebunden sind, aus dem sie stammen, damit Sie vor einer Entscheidung prüfen können.

## Verfügbarkeit

Chrome und Firefox, in WebBrain 50.9.0 und neuer. Dies ist der Finanz-Ausschnitt von [Issue #335](https://github.com/webbrain-one/webbrain/issues/335); die wissenschaftlichen, Programmier-, Studenten- und Rechts-Ausschnitte wurden zuvor ausgeliefert, und Medizin und Patente sind als Nächste nach demselben Muster geplant.
