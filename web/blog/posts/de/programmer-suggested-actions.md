---
title: >
  WebBrain liest jetzt Ihren Stack: vorgeschlagene Aktionen für Paketseiten, Q&A, Issues, CI und Fehler
slug: programmer-suggested-actions
sortOrder: -301
date: 2026-12-14
readTime: 5 min read
description: >
  Öffnen Sie eine npm-, PyPI-, crates.io-, Go-, RubyGems- oder Packagist-Seite und das Seitenpanel von WebBrain bietet jetzt One-Click-Aktionen: die Bibliothek zusammenfassen, ihre Versionen und Sicherheitshinweise prüfen und echte Verwendungsbeispiele finden. Stack-Overflow-Fragen, GitHub-Issues und Actions-Läufe sowie jeder Stack Trace erhalten eigene Aktionen.
excerpt: >
  Die Pillen für vorgeschlagene Aktionen von WebBrain decken jetzt einen Programmierer-Bereich ab. Ein Klick fasst ein Paket samt Lizenz, Beliebtheit und Wartungszustand zusammen, prüft Versionen gegen die GitHub Advisory Database, ruft die am besten bewertete Stack-Overflow-Antwort ab, fasst ein GitHub-Issue zusammen, erklärt einen fehlgeschlagenen CI-Lauf oder entschlüsselt einen Stack Trace — alles schreibgeschützt.
titleTag: >
  WebBrain liest jetzt Ihren Stack: vorgeschlagene Aktionen für Paketseiten, Q&A, Issues, CI und Fehler - WebBrain-Blog
ogTitle: >
  WebBrain liest Ihren Stack: Paket-, Q&A-, Issue-, CI- und Fehler-Aktionen
ogDescription: >
  One-Click-Zusammenfassungen von Bibliotheken, Schwachstellen-Prüfung über die GitHub Advisory Database, Stack-Overflow-Antworten, Erklärungen zu GitHub-Issues und CI sowie die Entschlüsselung von Stack Traces — in Chrome und Firefox.
twitterTitle: >
  WebBrain liest jetzt Ihren Stack
twitterDescription: >
  npm-/PyPI-/crates-/pkg.go.dev-Seiten, Stack Overflow, GitHub-Issues und Actions-Läufe sowie Stack Traces erhalten jetzt One-Click-Aktionen im schreibgeschützten Modus. Chrome und Firefox.
keywords:
  - WebBrain
  - npm
  - PyPI
  - crates.io
  - pkg.go.dev
  - RubyGems
  - Packagist
  - GitHub Advisory Database
  - Stack Overflow
  - GitHub issue
  - GitHub Actions
  - stack trace
  - dependency
  - browser agent
  - Chrome extension
tags:
  - npm
  - PyPI
  - Stack Overflow
  - GitHub
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Die Aktionen für wissenschaftliche Paper waren ein Teil von [issue #335](https://github.com/webbrain-one/webbrain/issues/335); dies ist der Programmierer-Teil.** Öffnen Sie eine Paketseite auf npm, PyPI, crates.io, docs.rs, pkg.go.dev, RubyGems oder Packagist und das Seitenpanel bietet jetzt **Diese Bibliothek zusammenfassen**, **Versionen & Schwachstellen prüfen** und **Verwendungsbeispiele finden**. Eine Stack-Overflow- oder Stack-Exchange-Frage erhält **Dieses Q&A erklären** mit der am besten bewerteten Antwort. Ein GitHub-Issue erhält **Dieses Issue & Reproduktion zusammenfassen**, und ein GitHub-Actions-Lauf erhält **Diesen fehlgeschlagenen Build erklären**. Jede Seite, deren Text wie ein Stack Trace aussieht, erhält **Diesen Fehler erklären**. Jede davon ist eine schreibgeschützte Ask-Aktion, die den exakten kostenlosen JSON-Endpunkt benennt, sodass sogar ein kleines lokales Modell sie ausführen kann — und keine davon installiert, führt, kommentiert oder startet etwas in Ihrem Namen.
---

## Gleiches Muster, neues Publikum

Eine vorgeschlagene Aktion besteht aus nur drei Dingen: die Seite anhand ihrer URL erkennen, entscheiden, was eine Person hier am meisten tun möchte, und dem Modell einen Prompt übergeben, der die exakten Tools und Endpunkte benennt. Der wissenschaftliche Bereich hat das für Paper getan; dieser tut es für die Orte, an denen Entwickler tatsächlich landen — Paket-Registries, Q&A-Seiten, Issue-Tracker, CI-Logs und gelegentlich eine Wand aus roten Stack-Trace-Texten.

## Pakete: was es ist, ob es sicher ist, wie ich es verwende

| Pille | Was sie tut |
| --- | --- |
| **Diese Bibliothek zusammenfassen** | Liest die Registry-Metadaten und die README und berichtet, was das Paket tut, seine Einstiegspunkte und API-Oberfläche, neueste Version und Veröffentlichungsrhythmus, Lizenz, Beliebtheit (Downloads oder Sterne), wichtige Abhängigkeiten und Wartungszustand. |
| **Versionen & Schwachstellen prüfen** | Vergleicht die neueste Version mit der auf der Seite, fragt dann die kostenlose [GitHub Advisory Database](https://github.com/advisories) nach Sicherheitshinweisen mit Schweregrad und behobener Version. Wenn GitHub nichts hat, sagt es "keine Hinweise gefunden", nicht "definitiv sicher". |
| **Verwendungsbeispiele finden** | Ruft kopierbare Import- und Aufruf-Snippets aus der README und der eigenen Dokumentation des Projekts ab, vermerkt die Version, auf die sich jedes bezieht, und markiert veraltete Aufrufe. |

Es deckt **npm** (`registry.npmjs.org`), **PyPI** (`pypi.org/pypi/<pkg>/json`), **crates.io**, **docs.rs**, **pkg.go.dev** (über deps.dev), **RubyGems** und **Packagist** ab. Jeder Prompt kodiert die echte API dieses Ökosystems und das passende GitHub-Advisory-Database-Ökosystem-Label (`npm`, `pip`, `rust`, `go`, `rubygems`, `composer`) fest ein, sodass der Agent nicht raten muss — dieselbe Lektion aus den Paper-Aktionen, wo das Raten einer API-Form eine Serie von 400ern erzeugte. Die Advisory-Suche ist bewusst ein **GET** auf `api.github.com/advisories`, weil der Ask-Modus ein POST als Mutation behandelt und es ablehnen würde; deshalb wird auch OSV.dev, dessen Abfrage-Endpunkt nur POST ist, hier nicht verwendet.

## Q&A, Issues und CI

- **Dieses Q&A erklären** (Stack Overflow und das breitere Stack-Exchange-Netzwerk): liest die Frage und die Antworten und ruft die rangfolgenden Antworten aus der [Stack Exchange API](https://api.stackexchange.com) ab, sodass die akzeptierte oder am besten bewertete Lösung, ihre Vorbehalte und bessere Alternativen sauber durchkommen. Es bildet jeden Host auf seine API-Site-ID ab (`stackoverflow`, `superuser`, `serverfault`, `askubuntu` oder die `*.stackexchange.com`-Subdomain).
- **Dieses Issue & Reproduktion zusammenfassen** (GitHub-Issues): gibt den Bericht, die Reproduktionsschritte und die Umgebung, erwartetes versus tatsächliches Verhalten, das aktuelle Triage und welchen Code eine Behebung betreffen würde, erneut wieder — mit dem strukturierten Issue aus der GitHub API. Es kommentiert, labelt und schließt nichts.
- **Diesen fehlgeschlagenen Build erklären** (GitHub-Actions-Läufe): liest das fehlgeschlagene Job-Log, lokalisiert den fehlgeschlagenen Schritt und die Fehlerzeile, erklärt die wahrscheinliche Ursache und schlägt die Konfigurations- oder Code-Änderung vor. Wenn das Log eingeklappt ist, sagt es, welchen Teil es nicht lesen konnte.

## Jeder Stack Trace wird erklärt

Manche Fehler leben nicht auf einer freundlichen Seite — sie sind eine Seite voll `TypeError: … is not a function` und `at … (file:line:col)`-Frames. Ein Stack-Trace-Signal über dem Seitentext fügt **Diesen Fehler erklären** hinzu, das die Ausnahme und den tiefsten Frame im Projekt identifiziert, die Grundursache erklärt und konkrete Schritte zur Behebung gibt. Eine normale Prosa-Seite löst es nie aus.

## Schreibgeschützt und ehrlich über die Abdeckung

Jede Aktion läuft im Ask-Modus und sagt das auch: keine Installationen, kein `npm add`, keine Kommentare, keine erneuten Läufe, keine Pushes. Und wo eine Quelle unvollständig ist — eine leere Advisory-Liste, ein eingeklapptes CI-Log, ein abgeschnittener Trace — sagt der Prompt dem Modell, das offen zu berichten, statt Sicherheit oder Vollständigkeit zu behaupten. Weil die Prompts die exakten Endpunkte benennen, kann ein kleines lokales Modell den gesamten Ablauf ohne einen Frontier-Planner ausführen.

## Verfügbarkeit

Chrome und Firefox, in WebBrain 50.9.0 und später. Dies ist der Programmierer-Teil von [issue #335](https://github.com/webbrain-one/webbrain/issues/335); der wissenschaftliche Teil wurde zuerst ausgeliefert, und die Teile für Studenten, Recht, Finanzen, Medizin und Patente sind als nächstes nach demselben Muster geplant.
