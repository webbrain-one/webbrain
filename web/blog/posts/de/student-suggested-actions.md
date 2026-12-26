---
title: >
  Lernen mit WebBrain: vorgeschlagene Aktionen für Lektionen, Wikipedia, LMS-Dashboards und Vorlesungsvideos
slug: student-suggested-actions
sortOrder: -302
date: 2026-12-14
readTime: 4 min read
description: >
  Öffnen Sie eine Khan-Academy-Lektion, einen Wikipedia-Artikel, eine Coursera- oder MIT-OCW-Seite oder Ihr Canvas-/Classroom-Dashboard, und das Seitenpanel von WebBrain bietet jetzt Lernaktionen mit einem Klick: einfach erklären, Karteikarten erstellen, sich selbst abfragen, fällige Aufgaben und Noten zusammenfassen, einen Lernplan erstellen oder ein Vorlesungsvideo in Karteikarten verwandeln.
excerpt: >
  Die Pillen für vorgeschlagene Aktionen von WebBrain decken jetzt einen Bereich für Studierende ab. Bei Lektionen und Wikipedia-Artikeln erhalten Sie „Erkläre das einfach“, „Karteikarten erstellen“ und „Quizze mich“; bei Google Classroom, Canvas, Schoology, D2L und Blackboard erhalten Sie „Fällige Aufgaben & Noten zusammenfassen“ und „Lernplan erstellen“; und ein Vorlesungsvideo bekommt „Karteikarten aus dieser Vorlesung“ — alles schreibgeschützt.
titleTag: >
  Vorgeschlagene Aktionen für Studierende: Lektionen, Wikipedia, LMS und Vorlesungen - WebBrain-Blog
ogTitle: >
  WebBrain für Studierende: Erklärungen, Karteikarten, Quizze und Lernpläne
ogDescription: >
  Erklären-mit-einem-Klick, Karteikarten, Selbsttests, Zusammenfassungen von Abgabefristen und Noten im LMS, Lernpläne und Karteikarten aus Vorlesungen — in Chrome und Firefox.
twitterTitle: >
  WebBrain unterstützt Sie jetzt beim Lernen
twitterDescription: >
  Khan, Wikipedia, Coursera, MIT OCW, Google Classroom, Canvas, D2L und Vorlesungsvideos erhalten jetzt Aktionen mit einem Klick zum Erklären sowie für Karteikarten, Quizze und Lernpläne. Chrome und Firefox.
keywords:
  - WebBrain
  - students
  - Khan Academy
  - Wikipedia
  - Coursera
  - edX
  - MIT OpenCourseWare
  - Google Classroom
  - Canvas
  - flashcards
  - study plan
  - browser agent
  - Chrome extension
tags:
  - Khan Academy
  - Wikipedia
  - Google Classroom
  - Canvas
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Der dritte Ausschnitt von [issue #335](https://github.com/webbrain-one/webbrain/issues/335) gilt Studierenden.** Öffnen Sie eine Khan-Academy-Lektion, einen Wikipedia-Artikel, eine Coursera- oder MIT-OpenCourseWare-Seite, und das Seitenpanel bietet **Erkläre das einfach**, **Karteikarten erstellen** und **Quizze mich**. Öffnen Sie Ihr Dashboard von Google Classroom, Canvas, Schoology, D2L oder Blackboard, und Sie erhalten **Fällige Aufgaben & Noten zusammenfassen** und **Lernplan erstellen**. Sie sehen eine aufgezeichnete Vorlesung? **Karteikarten aus dieser Vorlesung** verwandelt das Transkript in ein Kartenset. Nichts davon schreibt in Ihre Antwort, reicht eine Aufgabe ein oder verändert eine Seite — jede Aktion ist schreibgeschützt.
---

## Dasselbe Muster, aufs Lernen ausgerichtet

Die wissenschaftlichen und Programmier-Ausschnitte haben gezeigt, dass eine vorgeschlagene Aktion einfach darin besteht: die Seite anhand ihrer URL erkennen, auswählen, was eine Person dort am meisten tun möchte, und dem Modell einen Prompt mit den exakten Tools übergeben. Für Studierende sind es fast immer die Tools, die ohnehin schon im Paket stecken — `read_page` für die Lektion, `read_pdf` für eine Lektüre, `read_youtube_transcript` für eine Vorlesung — dieser Bereich braucht also gar keine externe API. Das macht ihn zum günstigsten und risikoärmsten Ausschnitt bislang.

## Lektionen und Artikel

Auf Lektionsseiten von Khan Academy, Coursera, edX, MIT OpenCourseWare, Brilliant und Udacity sowie auf Wikipedia-Artikeln:

- **Erkläre das einfach** vermittelt die Idee noch einmal in klarer Sprache, mit einer konkreten Analogie, definiert die Voraussetzungs-Begriffe, die die Seite annimmt, und endet mit den zwei oder drei Dingen, die man sich merken sollte.
- **Karteikarten erstellen** erzeugt 10-15 Frage-Antwort-Paare, geordnet von Grundlagen zu Schwierigerem, bereit zum Einfügen in Anki oder auf Papier.
- **Quizze mich** schreibt 6-10 Abruf- und Anwendungsfragen und setzt den Lösungsschlüssel **unter** sie, damit Sie sich wirklich testen können, bevor Sie nachsehen.

## Ihr LMS-Dashboard

Auf Google Classroom, Canvas/Instructure, Schoology, D2L/Brightspace und Blackboard:

- **Fällige Aufgaben & Noten zusammenfassen** liest die sichtbaren Aufgaben, Termine und Noten und markiert, was überfällig oder gefährdet ist.
- **Lernplan erstellen** verwandelt diese Fristen in einen Tag-für-Tag-Plan, beginnend mit aufwendigeren und schlechter bewerteten Aufgaben, und fragt, wie viele Stunden pro Tag Sie haben, bevor er finalisiert wird.

## Vorlesungsvideos

Eine aufgezeichnete Vorlesung erhält **Karteikarten aus dieser Vorlesung**, was das Transkript mit `read_youtube_transcript` holt und in dasselbe Frage-Antwort-Kartenset verwandelt — neben dem bestehenden *Fasse dieses Video zusammen*. Wenn ein Video kein Transkript hat, sagt es das, statt eines zu erfinden.

## Bewusst schreibgeschützt

Jede Aktion für Studierende läuft im Ask-Modus und reicht nie etwas ein, klickt, tippt oder verändert eine Seite — denn das Letzte, was Sie wollen, ist ein Agent, der ein Quiz *für* Sie beantwortet oder bei einer Aufgabe auf Einreichen drückt. Er erklärt, er übt mit Ihnen, er plant; Sie tun das Lernen.

## Verfügbarkeit

Chrome und Firefox, in WebBrain 50.9.0 und später. Dies ist der Studierenden-Ausschnitt von [issue #335](https://github.com/webbrain-one/webbrain/issues/335); die wissenschaftlichen und Programmier-Ausschnitte erschienen davor, und Recht, Finanzen, Medizin und Patente sind als Nächste nach demselben Muster geplant.
