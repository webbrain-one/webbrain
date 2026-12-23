---
title: >
  Studeren met WebBrain: voorgestelde acties voor lessen, Wikipedia, LMS-dashboards en collegevideo's
slug: student-suggested-actions
sortOrder: -302
date: 2026-12-14
readTime: 4 min read
description: >
  Open een les op Khan Academy, een Wikipedia-artikel, een pagina van Coursera of MIT OCW, of je Canvas/Classroom-dashboard en het zijpaneel van WebBrain biedt nu one-click studeeracties: leg het eenvoudig uit, maak flashcards, test jezelf, vat in te leveren opdrachten en cijfers samen, bouw een studieplan, of zet een collegevideo om in flashcards.
excerpt: >
  De pills voor voorgestelde acties van WebBrain dekken nu een studentenvertical. Op lessen en Wikipedia-artikelen krijg je Leg het eenvoudig uit, Maak flashcards en Test mij; op Google Classroom, Canvas, Schoology, D2L en Blackboard krijg je Vat in te leveren opdrachten en cijfers samen en Bouw een studieplan; en een collegevideo krijgt Flashcards van dit college — alles alleen-lezen.
titleTag: >
  Studeren met WebBrain: voorgestelde acties voor lessen, Wikipedia, LMS-dashboards en collegevideo's - WebBrain-blog
ogTitle: >
  WebBrain voor studenten: uitleg, flashcards, quizzen en studieplannen
ogDescription: >
  One-click eenvoudige uitleg, flashcards, zelfquizzen, overzichten van LMS-deadlines en cijfers, studieplannen en college-flashcards — in Chrome en Firefox.
twitterTitle: >
  WebBrain helpt je nu te studeren
twitterDescription: >
  Khan, Wikipedia, Coursera, MIT OCW, Google Classroom, Canvas, D2L en collegevideo's krijgen nu one-click acties voor uitleg, flashcards, quiz en studieplan. Chrome en Firefox.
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
  **Het derde onderdeel van [issue #335](https://github.com/webbrain-one/webbrain/issues/335) is voor studenten.** Open een les op Khan Academy, een Wikipedia-artikel, een pagina van Coursera of MIT OpenCourseWare, en het zijpaneel biedt **Leg het eenvoudig uit**, **Maak flashcards** en **Test mij**. Open je dashboard in Google Classroom, Canvas, Schoology, D2L of Blackboard en je krijgt **Vat in te leveren opdrachten en cijfers samen** en **Bouw een studieplan**. Een opgenomen college aan het kijken? **Flashcards van dit college** maakt van het transcript een kaartenset. Niets daarvan schrijft in jouw antwoord, levert een opdracht in of verandert een pagina — elke actie is alleen-lezen.
---

## Zelfde patroon, gericht op leren

De onderzoekers- en programmeursonderdelen lieten zien dat een voorgestelde actie simpelweg is: herken de pagina aan de URL, kies wat iemand daar het meest wil doen, en geef het model een prompt die de exacte tools noemt. Voor studenten zijn de tools bijna altijd degene die al in de doos zitten — `read_page` voor de les, `read_pdf` voor een leestekst, `read_youtube_transcript` voor een college — dus dit vertical heeft helemaal geen externe API nodig. Dat maakt het het goedkoopste en minst risicovolle onderdeel tot nu toe.

## Lessen en artikelen

Op lespagina's van Khan Academy, Coursera, edX, MIT OpenCourseWare, Brilliant en Udacity, en op Wikipedia-artikelen:

- **Leg het eenvoudig uit** heronderwijst het idee in gewone taal, met een concrete analogie, definieert de voorvereiste termen die de pagina aanneemt, en eindigt met de twee of drie dingen die het onthouden waard zijn.
- **Maak flashcards** produceert 10-15 vraag-en-antwoordparen, gerangschikt van basis naar moeilijker, klaar om te plakken in Anki of op papier.
- **Test mij** schrijft 6-10 vragen over terughalen en toepassen en zet de antwoordsleutel **onder** die vragen, zodat je jezelf echt kunt testen voordat je gluurt.

## Je LMS-dashboard

Op Google Classroom, Canvas/Instructure, Schoology, D2L/Brightspace en Blackboard:

- **Vat in te leveren opdrachten en cijfers samen** leest de zichtbare opdrachten, data en cijfers, en markeert wat te laat of in gevaar is.
- **Bouw een studieplan** zet die deadlines om in een dag-na-dagschema, met zwaardere en lager gewaardeerde opdrachten eerst, en vraagt hoeveel uur per dag je hebt voordat het definitief wordt.

## Collegevideo's

Een opgenomen college krijgt **Flashcards van dit college**, dat het transcript ophaalt met `read_youtube_transcript` en er dezelfde vraag-en-antwoordset van maakt — naast het bestaande *Vat deze video samen*. Als een video geen transcript heeft, zegt het dat in plaats van er een te verzinnen.

## Alleen-lezen, met opzet

Elke studentenactie draait in Ask-modus en submit, klikt, typt of verandert nooit een pagina — want het laatste wat je wilt is een agent die een quiz *voor* je beantwoordt of op Submit drukt bij een opdracht. Het legt uit, het laat oefenen, het plant; jij leert.

## Beschikbaarheid

Chrome en Firefox, in WebBrain 50.9.0 en later. Dit is het studentenonderdeel van [issue #335](https://github.com/webbrain-one/webbrain/issues/335); het onderzoekers- en programmeursonderdeel werden eerder uitgebracht, en juridisch, finance, medisch en octrooien zijn als volgende gepland op hetzelfde patroon.
