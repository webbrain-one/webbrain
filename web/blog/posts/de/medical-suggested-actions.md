---
title: >
  WebBrain liest den Medikamentenschrank: empfohlene Aktionen für Beipackzettel, Wirkstoffe und Gesundheitsseiten
slug: medical-suggested-actions
sortOrder: -305
date: 2026-12-14
readTime: 4 min read
description: >
  Öffnen Sie einen FDA-Beipackzettel auf DailyMed, einen Wirkstoff auf PubChem, eine Krankheitsseite von MedlinePlus oder eine CDC-/WHO-Empfehlung, und das Seitenpanel von WebBrain bietet jetzt Ein-Klick-Aktionen im medizinischen Bereich: den Beipackzettel zusammenfassen, Nebenwirkungen und Wechselwirkungen herausziehen, einen Wirkstoff zusammenfassen, eine Erkrankung in verständlicher Sprache erklären oder Public-Health-Empfehlungen zusammenfassen.
excerpt: >
  Die Vorschlags-Pills von WebBrain decken jetzt einen medizinischen Bereich ab. Auf DailyMed-Beipackzetteln erhalten Sie „Diesen Beipackzettel zusammenfassen“ und „Nebenwirkungen & Wechselwirkungen“; PubChem-Wirkstoffe erhalten eine Zusammenfassung mit Summenformel und Gefahren; MedlinePlus-Seiten erhalten eine Erklärung in verständlicher Sprache; und CDC-/WHO-Empfehlungen erhalten eine datierte Zusammenfassung – alles schreibgeschützt, mit einem Disclaimer, dass es keine medizinische Beratung ist.
titleTag: >
  Empfohlene Aktionen für Beipackzettel, Wirkstoffe und Gesundheitsseiten - WebBrain-Blog
ogTitle: >
  WebBrain für Gesundheit: Beipackzettel, Wirkstoffe, Erkrankungen, Empfehlungen
ogDescription: >
  Beipackzettel-Zusammenfassungen per Klick, Nebenwirkungen und Wechselwirkungen, Wirkstoff-Zusammenfassungen über PubChem, Krankheitserklärungen in verständlicher Sprache und CDC-/WHO-Empfehlungszusammenfassungen – schreibgeschützt, in Chrome und Firefox.
twitterTitle: >
  WebBrain liest jetzt den Medikamentenschrank
twitterDescription: >
  DailyMed-Beipackzettel, PubChem-Wirkstoffe, MedlinePlus-Seiten und CDC-/WHO-Empfehlungen erhalten jetzt schreibgeschützte Zusammenfassungen und Erklärungen per Klick. Chrome und Firefox.
keywords:
  - WebBrain
  - DailyMed
  - PubChem
  - MedlinePlus
  - drug label
  - FDA
  - side effects
  - interactions
  - CDC
  - WHO
  - browser agent
  - Chrome extension
tags:
  - DailyMed
  - PubChem
  - MedlinePlus
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Der sechste Ausschnitt von [Ausgabe #335](https://github.com/webbrain-one/webbrain/issues/335) gilt medizinischen Nachschlagewerken.** Öffnen Sie einen FDA-Beipackzettel auf DailyMed, und das Seitenpanel bietet **Diesen Beipackzettel zusammenfassen** und **Nebenwirkungen & Wechselwirkungen**. Ein PubChem-Wirkstoff erhält **Diesen Wirkstoff zusammenfassen**, wobei Summenformel und berechnete Eigenschaften aus der kostenlosen PubChem-API abgerufen werden. Eine Enzyklopädie- oder Arzneimittelinformationsseite von MedlinePlus erhält **Diese Erkrankung erklären** in verständlicher Sprache. CDC- und WHO-Seiten erhalten **Diese Empfehlung zusammenfassen** mit herausgebender Stelle und Datum. Alles ist schreibgeschützt – WebBrain dosiert, verschreibt oder diagnostiziert niemals – und jede Zusammenfassung sagt klar, dass sie keine medizinische Beratung ist.
---

## Das gleiche Muster, bei Nachschlagewerken

Beipackzettel, Wirkstoffdatensätze und Seiten von Gesundheitsenzyklopädien sind lang, strukturiert und bereits geöffnet – genau dafür sind empfohlene Aktionen gedacht. Die Erkennung läuft über die URL, und wo es eine kostenlose, zuverlässige API gibt (PubChems PUG REST), nennt der Prompt sie; der Rest liest die Seite direkt.

## Beipackzettel (DailyMed)

- **Diesen Beipackzettel zusammenfassen** liest den Beipackzettel (ein PDF-Beipackzettel durchläuft denselben `read_pdf`-Pfad wie Papier-PDFs) und meldet Wirkstoff und Stärke/Darreichungsform, zugelassene Anwendungsgebiete, Dosierung, Gegenanzeigen, wichtige Warnhinweise, relevante Wechselwirkungen und besondere Patientengruppen – jeweils bezogen auf den betreffenden Abschnitt.
- **Nebenwirkungen & Wechselwirkungen** ruft die häufigen und die schwerwiegenden Nebenwirkungen ab, eine etwaige Kastenwarnung (Boxed Warning), Gegenanzeigen und die klinisch wichtigen Wechselwirkungen samt dem, worauf man achten muss.

## Wirkstoffe (PubChem)

**Diesen Wirkstoff zusammenfassen** liest die PubChem-Seite und ruft den kostenlosen PUG-REST-Endpunkt für Summenformel, Molekülmasse und Struktur auf, meldet dann Identität, Verwendungen und die wichtigsten Gefahren auf der Seite – als schnelle Orientierung, nicht als Ersatz für ein vollständiges Sicherheitsdatenblatt.

## Erkrankungen und Empfehlungen

- Eine Enzyklopädie- oder Arzneimittelinformationsseite von MedlinePlus erhält **Diese Erkrankung erklären**: was sie ist, Ursachen und Risikofaktoren, Symptome, wie sie diagnostiziert und behandelt wird und wann man ärztliche Hilfe suchen sollte – in verständlicher Sprache.
- CDC- und WHO-Seiten erhalten **Diese Empfehlung zusammenfassen**: die herausgebende Stelle und das Datum, für wen sie gilt, die zentralen Empfehlungen sowie etwaige Einschränkungen oder die Evidenzstärke.

## Schreibgeschützt, und ehrlich darüber, was es nicht ist

Nichts hier dosiert, verschreibt oder diagnostiziert. Jede Aktion ist eine Ask-Modus-Aktion und schreibgeschützt, und jede trägt einen Disclaimer **keine medizinische Beratung**, der Sie auffordert, sich bei ärztlichem Fachpersonal abzusichern. ClinicalTrials.gov wird bereits vom Ausschnitt für wissenschaftliche Arbeiten abgedeckt, daher wird es nicht wiederholt.

## Verfügbarkeit

Chrome und Firefox, in WebBrain 50.10.0 und neuer. Dies ist der medizinische Ausschnitt von [Ausgabe #335](https://github.com/webbrain-one/webbrain/issues/335); die Ausschnitte für Wissenschaft, Programmierer, Studierende, Recht und Finanzen wurden zuvor veröffentlicht, und Patente sind als Nächstes nach dem gleichen Muster geplant.
