---
title: >
  Einführung des Vision-Modus (auch "Tesla"-Modus genannt): WebBrain allein auf visueller Basis
slug: tesla-mode
sortOrder: -430
date: 2026-10-28
readTime: 3 min read
description: >
  Der Vision-Modus (auch "Tesla"-Modus) lässt WebBrain allein auf visueller Basis handeln. Wie ein Tesla, der auf Kameras fährt, sehen WebBrains Act-Läufe die Seite nur als Screenshots und handeln mit Maus und Tastatur. Schaltet man ihn aus, arbeitet WebBrain eher wie Waymo und ergänzt den Accessibility-Baum der Seite.
excerpt: >
  Der Vision-Modus (auch "Tesla"-Modus) lässt Act-Läufe die Seite durch Screenshots sehen, wie ein Auto, das nur auf Kameras fährt. Schaltet man ihn aus, arbeitet WebBrain eher wie Waymo und liest auch die Struktur der Seite.
titleTag: >
  Einführung des Vision-Modus - WebBrain-Blog
ogTitle: >
  Einführung des Vision-Modus (auch "Tesla"-Modus genannt)
ogDescription: >
  WebBrains Vision-Modus (auch "Tesla"-Modus): Screenshots rein, Maus und Tastatur raus. Schaltet man ihn aus, arbeitet er eher wie Waymo, mit dem Accessibility-Baum als zusätzlichem Sensor.
twitterTitle: >
  Einführung des Vision-Modus in WebBrain
twitterDescription: >
  Nur visuell (auch "Tesla"-Modus), wie ein Tesla auf Kameras. Schaltet man ihn aus, ergibt sich der Waymo-Ansatz: Screenshots plus der Accessibility-Baum der Seite.
keywords:
  - WebBrain
  - Tesla mode
  - vision mode
  - browser agent
  - computer use
  - screenshots
  - accessibility tree
  - vision language model
tags:
  - Tesla mode
  - vision mode
  - computer use
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Der Vision-Modus (auch "Tesla"-Modus) sieht das Web nur über Pixel.** Wie ein Tesla, der auf Kameras fährt, können WebBrains Act-Läufe direkt aus Screenshots heraus arbeiten.
---

## Zwei Arten zu fahren

Es gibt zwei bekannte Wege, ein selbstfahrendes Auto zu bauen. Tesla setzte auf Kameras: Das Auto schaut auf die Straße wie ein Mensch und leitet alles Weitere aus den Bildern ab. Waymo stapelt Sensoren: Lidar, Radar und Kameras, dazu detaillierte Karten, damit das Auto nie von einer Art Eingang abhängt.

Ein Browser-Agent steht vor derselben Wahl.

Mit **Vision-Modus** (auch "Tesla"-Modus) aktiv sieht ein Act-Lauf den Tab nur als Screenshots. Es gibt keinen Accessibility-Baum, keine Elementreferenz und keinen CSS-Selektor in der Sicht des Modells. Es klickt, tippt, scrollt und zieht auf Bildschirmkoordinaten, so wie man es mit Maus und Tastatur täte.

Mit Vision-Modus **aus** arbeitet WebBrain eher wie Waymo. Der Agent liest den Accessibility-Baum der Seite, zielt auf Elemente über Referenz und Selektor und nutzt Screenshots als weiteren Eingang, wenn er sie braucht.

## Warum nur visuell

- **Es funktioniert, wo die Seitenstruktur fehlt oder irreführend ist.** Canvas-Editoren, Karten, Diagramme, Spiele und eigene Widgets erscheinen im Accessibility-Baum oft als leere Box. Auf dem Bildschirm sind sie völlig klar.
- **Es sieht, was du siehst.** Wenn ein Cookie-Banner einen Button verdeckt, sieht das Modell das Banner, nicht einen Button, der im DOM klickbar aussieht.
- **Modelle sind heute gut darin.** Aktuelle Vision-Modelle zeigen genau genug, um kleine Buttons und Links zu treffen. WebBrain übersetzt ihre Antworten für dich zurück auf die Seite, über Retina-Displays, Browser-Zoom und Modelle, die in 0–1000-Koordinaten antworten.
- **Es bleibt günstig.** Ein Lauf startet mit einem vollständigen Screenshot. Nach jeder Aktion sendet WebBrain nur den Teil des Bildschirms, der sich geändert hat, einen neuen vollständigen Frame, wenn es der Großteil war, oder eine einzeilige "keine sichtbare Änderung". Das Modell kann bei Bedarf in kleine Texte zoomen.

## Wann Waymo gewinnt

Nur visuell reicht nicht immer, und WebBrain wechselt bereits von selbst zum Accessibility-Baum, wenn nur die Seitenstruktur die Aufgabe erfüllen kann:

- für einige Schritte um einen Datei-Upload herum, weil der native Dateiauswahl-Dialog sich außerhalb der Seite öffnet, wo Screenshots ihn nicht erreichen;
- während ein Site-Workflow läuft, dessen Abschluss gegen die eigene Elementliste der Seite bewiesen werden muss;
- für den Rest der Aufgabe, wenn du ihn bittest, ein ganzes Gespräch zu lesen, weil WebBrain bestätigen muss, die letzte Nachricht erreicht zu haben;
- auf WhatsApp Web und Telegram, wo WebBrain über die Seitenstruktur prüft, mit wem ein Chat geführt wird.

Wenn der Upload erledigt ist oder der Lauf den Workflow oder die Chat-Seite verlässt, kehrt er auf einem frischen Screenshot zum Visuellen zurück.

Vielleicht möchtest du den Vision-Modus auch selbst ausschalten: wenn du ein kleines lokales Modell nutzt, das Text viel besser liest als Pixel, oder wenn du die präziseste Elementzielauswahl auf einer Seite mit langen Formularen willst. Wenn dein Modell gar keine Bilder annimmt, fällt WebBrain automatisch auf den Accessibility-Baum zurück.

## Wie man ihn nutzt

Der Vision-Modus ist standardmäßig **Auto**, daher nutzt ihn bereits jeder Act-Lauf, dessen Modell Bilder annimmt. Um das zu ändern, öffne **Settings → Advanced → Vision mode** und wähle **Auto** oder **Off**. **Vision screenshot size**, daneben, tauscht Detail gegen Tokens: Economy, Balanced oder Sharp.

Deine Einstellungen bleiben erhalten: Wenn du den Vision-Modus ausgeschaltet hattest, bleibt er aus. Ask- und Dev-Läufe bleiben unverändert, weil der Vision-Modus nur für Act gilt.

Wähle das Auto, das zur Straße passt. Wir hören gern, mit welchem du fährst.

Tesla und Waymo sind Marken ihrer jeweiligen Inhaber. WebBrain steht zu keinem der beiden Unternehmen in Verbindung; die Namen sind nur eine Analogie.

Tags: #WebBrain #VisionMode #TeslaMode #BrowserAgent #ComputerUse #VisionModels #AccessibilityTree
