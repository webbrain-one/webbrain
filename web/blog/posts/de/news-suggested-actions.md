---
title: >
  Über die Schlagzeile hinauslesen: vorgeschlagene Aktionen für Nachrichtenartikel
slug: news-suggested-actions
sortOrder: -309
date: 2026-12-14
readTime: 4 min read
description: >
  Öffnen Sie einen Nachrichtenartikel auf NYT, Guardian, BBC, Reuters, AP und anderen großen Medien, und das Seitenpanel von WebBrain bietet jetzt Klick-Aktionen: die Meldung bis zu ihrer Primärquelle zurückverfolgen, prüfen, wer sie finanziert oder wem sie gehört, und sie zusammenfassen, wobei belegte Behauptungen von unbelegten getrennt werden.
excerpt: >
  Die Suggested-Action-Pills von WebBrain decken jetzt einen Nachrichten-/Research-Bereich ab. In einem Artikel erhalten Sie „Diese Meldung zur Quelle zurückverfolgen“, „Wer finanziert oder besitzt das“ und „Zusammenfassen & unbelegte Behauptungen markieren“ — schreibgeschützt, kein formaler Faktencheck, und die Seite wird nicht verändert.
titleTag: >
  Vorgeschlagene Aktionen für Nachrichtenartikel: Quellen, Finanzierung und Behauptungen - WebBrain-Blog
ogTitle: >
  WebBrain liest Nachrichten kritisch: Quellen, Finanzierung, unbelegte Behauptungen
ogDescription: >
  Story-zur-Quelle-Verfolgung mit einem Klick, Prüfungen von Finanzierung und Eigentümerschaft und Behauptung-für-Behauptung-Zusammenfassungen in großen Nachrichtenmedien — schreibgeschützt, in Chrome und Firefox.
twitterTitle: >
  WebBrain liest Nachrichten jetzt über die Schlagzeile hinaus
twitterDescription: >
  NYT, Guardian, BBC, Reuters, AP und mehr erhalten jetzt Klick-Aktionen zum Zurückverfolgen zur Quelle, zu Finanzierung/Eigentum und zum Markieren von Behauptungen. Schreibgeschützt. Chrome und Firefox.
keywords:
  - WebBrain
  - news
  - media literacy
  - primary source
  - fact check
  - ownership
  - NYT
  - Guardian
  - BBC
  - Reuters
  - browser agent
  - Chrome extension
tags:
  - news
  - media
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Der zehnte Ausschnitt von [issue #335](https://github.com/webbrain-one/webbrain/issues/335) dient dem kritischen Lesen von Nachrichten.** Öffnen Sie einen Artikel auf der New York Times, Washington Post, Guardian, BBC, CNN, AP, Reuters, Bloomberg, Politico, Axios, NPR, Al Jazeera, The Atlantic, The Economist oder ProPublica, und das Seitenpanel bietet **Diese Meldung zur Quelle zurückverfolgen** — es findet die Studie, Einreichung, den Datensatz oder die Pressemitteilung, auf der die Meldung beruht, und prüft den Artikel dagegen —, **Wer finanziert oder besitzt das** (Sponsoring, Offenlegungen und Eigentümerschaft des Mediums) und **Zusammenfassen & unbelegte Behauptungen markieren**, wobei jede Kernbehauptung als belegt oder unbelegt gekennzeichnet wird. Start- und Themenseiten werden ignoriert, und nichts ist ein formaler Faktencheck: WebBrain zeigt, wo eine Behauptung nicht belegt ist, statt über sie zu urteilen.
---

## Dasselbe Muster im Nachrichtenzyklus

Bei Nachrichten ist „Worauf beruht das eigentlich?“ am wichtigsten, und die Quelle ist meist nur einen Klick entfernt — versteckt in einem Hyperlink, einem Studiennamen oder einer Pressemitteilung. Die Erkennung ist eine kuratierte Liste großer Medien plus einer Prüfung des Artikelpfads, und jede Aktion liest den geöffneten Artikel und nutzt `research_url`, um die Primärquelle zu erreichen. Es gibt keine zuverlässige JSON-API für „Ist das belegt?“, deshalb ist es bewusst seitengetrieben.

## Was Sie erhalten

- **Diese Meldung zur Quelle zurückverfolgen** liest den Artikel, arbeitet heraus, worauf er sich stützt, und recherchiert die zugrunde liegende Studie, Einreichung, den Datensatz oder das offizielle Dokument — und meldet dann die Originalquelle mit Link und vermerkt, ob die Rahmung des Artikels dazu passt, wobei starke Behauptungen ohne Quelle markiert werden.
- **Wer finanziert oder besitzt das** deckt Finanzierungs-, Sponsoring-, Offenlegungs- und Interessenkonflikt-Erklärungen auf und recherchiert die Eigentümerschaft des Mediums, damit Sie sehen können, ob es Nachricht, Meinung oder gesponsert ist und wer dahintersteht.
- **Zusammenfassen & unbelegte Behauptungen markieren** liefert eine neutrale Zusammenfassung, listet dann die Kernbehauptungen und kennzeichnet jede als belegt (mit dem, was sie anführt) oder unbelegt, und vermerkt wertende Sprache oder fehlenden Kontext, ohne zu kommentieren.

## Kein Faktencheck — und das sagt es auch

Diese Aktionen liefern kein Urteil. Sie zeigen, was belegt ist und was nicht, und wo die Primärquelle liegt, damit Sie selbst urteilen können. Auf Ressort-, Kolumnen-, Themen- und Autorenstartseiten gibt es keine Nachrichtenaktionen — nur auf Artikelseiten — und ein Host außerhalb der Liste wird nicht angefasst.

## Schreibgeschützt

Alles läuft im Ask-Modus und klickt, kommentiert oder verändert die Seite niemals.

## Verfügbarkeit

Chrome und Firefox, in WebBrain 50.10.1 und später. Dies ist der Nachrichten-Ausschnitt von [issue #335](https://github.com/webbrain-one/webbrain/issues/335); die Ausschnitte für Wissenschaft, Programmierer, Studierende, Recht, Medizin, Finanzen, Patente, Jobs und Immobilien sind davor erschienen, und Reise und Support sind als Nächste nach demselben Muster geplant.
