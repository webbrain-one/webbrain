---
title: >
  WebBrain für Juristinnen und Juristen: vorgeschlagene Aktionen für Gerichtsentscheidungen, Verfahrensakten, Gesetze und Gesetzesvorlagen
slug: legal-suggested-actions
sortOrder: -303
date: 2026-12-14
readTime: 4 min read
description: >
  Öffnen Sie eine Gerichtsentscheidung, eine Verfahrensakte, ein Gesetz oder eine Gesetzesvorlage – das Seitenpanel von WebBrain bietet jetzt Legal-Aktionen mit einem Klick: den Fall zusammenfassen, Präzedenzfälle und ähnliche Entscheidungen finden, die zugrunde liegenden Fundstellen extrahieren, Verfahrensakte und Fristen zusammenfassen, den aktuellen Text eines Gesetzes prüfen oder eine Gesetzesvorlage und ihren Status zusammenfassen.
excerpt: >
  Die Vorschlags-Pills von WebBrain decken jetzt einen Legal-Bereich ab. Bei Gerichtsentscheidungen erhalten Sie „Diesen Fall zusammenfassen“, „Präzedenzfälle finden“ und „Wichtige Zitate extrahieren“; Verfahrensakten erhalten eine Fristenübersicht; Gesetze und Gesetzesvorlagen erhalten Übersichten zu aktuellem Text und Status – alles schreibgeschützt, mit einem Disclaimer, dass dies keine Rechtsberatung ist.
titleTag: >
  WebBrain für Juristinnen und Juristen: vorgeschlagene Aktionen für Gerichtsentscheidungen, Verfahrensakten, Gesetze und Gesetzesvorlagen - WebBrain-Blog
ogTitle: >
  WebBrain für Juristinnen und Juristen: Aktionen zu Fällen, Verfahrensakten, Gesetzen und Gesetzesvorlagen
ogDescription: >
  Fallszusammenfassungen mit einem Klick, Präzedenzsuche, Zitatextraktion, Verfahrensfristen, Gesetzesaktualität und Status von Gesetzesvorlagen – schreibgeschützt, in Chrome und Firefox.
twitterTitle: >
  WebBrain liest jetzt gemeinsam mit Ihnen das Gesetz
twitterDescription: >
  Gerichtsentscheidungen, Verfahrensakten, Gesetze und Gesetzesvorlagen erhalten jetzt Aktionen mit einem Klick zum Zusammenfassen sowie für Präzedenzsuche, Zitate, Fristen und Status. Schreibgeschützt. Chrome und Firefox.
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
  **Der vierte Teil von [Issue #335](https://github.com/webbrain-one/webbrain/issues/335) gilt der Arbeit im Legal-Bereich.** Öffnen Sie eine Gerichtsentscheidung auf CourtListener, Google Scholar Case Law, Cornell LII oder Justia und das Seitenpanel bietet **Diesen Fall zusammenfassen**, **Präzedenzfälle & ähnliche Fälle finden** und **Wichtige Zitate extrahieren**. Eine Verfahrensakte erhält **Verfahrensakte & Fristen zusammenfassen**. Ein Gesetz oder eine Verordnung – eCFR, Cornell LII, EUR-Lex, legislation.gov.uk, Legifrance – erhält **Dieses Gesetz & aktuellen Text zusammenfassen**. Eine Gesetzesvorlage auf congress.gov erhält **Diese Gesetzesvorlage & Status zusammenfassen**. Alles ist schreibgeschützt: WebBrain reicht niemals etwas ein, unterschreibt nichts und verändert keine Seite, und jede Zusammenfassung trägt einen schlichten Hinweis „keine Rechtsberatung“.
---

## Gleiches Muster, höhere Tragweite

Legal-Seiten passen natürlich zu vorgeschlagenen Aktionen, weil die Arbeit repetitiv ist und die Quelle bereits im Tab geöffnet ist: eine Entscheidung lesen, den Leitsatz herausziehen, finden, was sie zitiert, Fristen notieren. Die Erkennung ist URL-förmig (Gerichte, Rechtsprechungsseiten, Gesetzesportale, Legislativen), und die Aktionen benennen das exakte Lesewerkzeug, damit ein kleines Modell sie ausführen kann.

## Gerichtsentscheidungen und Rechtsprechung

- **Diesen Fall zusammenfassen** liest die Entscheidung (eine PDF-Entscheidung durchläuft denselben `read_pdf`-Pfad wie Paper-PDFs) und liefert die Parteien und den Verfahrensstand, die Rechtsfragen, den Leitsatz und die maßgebliche Begründung, abweichende oder zustimmende Voten sowie die abschließende Erledigung (Disposition) – mit Seiten- oder Abschnittsverweisen.
- **Präzedenzfälle & ähnliche Fälle finden** extrahiert Fallname, Fundstelle und Streitfragen und durchsucht dann die Rechtsprechung auf CourtListener und Google Scholar, wobei die Funde danach gruppiert werden, wie sie auf die Frage einwirken (stützend, gegensätzlich, grundlegend).
- **Wichtige Zitate extrahieren** listet die Entscheidungen, Gesetze und Verordnungen auf, auf die sich das Dokument stützt, und was jeweils belegt wird – und markiert alles, was die Seite als überstimmt (overruled), geändert oder aufgehoben kennzeichnet.

## Verfahrensakten, Gesetze und Gesetzesvorlagen

- Eine CourtListener-Verfahrensakte erhält **Verfahrensakte & Fristen zusammenfassen**: eine chronologische Lesart von Schriftsätzen und Anordnungen, der aktuelle Verfahrensstand, Parteien und Vertreter sowie anstehende Termine – mit ausdrücklich benannten Lücken, wenn die Verfahrensakte nicht vollständig geladen ist.
- Gesetze und Verordnungen erhalten **Dieses Gesetz & aktuellen Text zusammenfassen**: Zuständigkeit und Fundstelle, was die Vorschrift verlangt, definierte Begriffe, Ausnahmen und Sanktionen sowie das auf der Seite genannte Datum des Inkrafttretens oder der Änderung – und es wird gesagt, welche Version gelesen wurde, statt zu behaupten, das Gesetz sei aktuell.
- Gesetzesvorlagen erhalten **Diese Gesetzesvorlage & Status zusammenfassen**: Titel, Einbringer, Legislativstadium und letzte Maßnahme, wesentliche Bestimmungen und Verweise an Ausschüsse.

## Warum kein Citator – und warum es ehrlich ist

Die beiden schwierigen Teile der Legal-Recherche – ob eine Entscheidung noch gutes Recht ist (good law) und wie die Redaktionsgeschichten aussehen – brauchen normalerweise einen kostenpflichtigen Citator (KeyCite, Shepard's) oder die CourtListener-API, die inzwischen ein Token verlangt. WebBrain täuscht nicht. Die Präzedenzaktion nutzt die vom Browser gerenderte Rechtsprechungssuche, und die Prompts sagen offen, dass die spätere Behandlung nicht überprüft wurde und dass die Aktualität des Gesetzes nicht unabhängig geprüft wurde. Jede Zusammenfassung ist mit **keine Rechtsberatung** gekennzeichnet.

## Schreibgeschützt und sicher

Nichts reicht ein Dokument ein, unterschreibt etwas, sendet ein Formular ab oder bearbeitet eine Seite. Legal-Läufe bleiben im Ask-Modus, und alles Gelesene wird als nicht vertrauenswürdiger Inhalt behandelt, sodass ein Schriftsatz oder eine Entscheidung, die imperativen Text versteckt, den Agenten nicht steuern kann.

## Verfügbarkeit

Chrome und Firefox, in WebBrain 50.9.0 und später. Dies ist der Legal-Teil von [Issue #335](https://github.com/webbrain-one/webbrain/issues/335); die wissenschaftlichen, Programmier- und Studierenden-Teile wurden davor ausgeliefert, und Finanzen, Medizin und Patente sind als Nächstes nach demselben Muster geplant.
