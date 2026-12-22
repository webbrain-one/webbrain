---
title: >
  WebBrain 50 ist da: ein vision-first Browser-Agent für die neuen Offline-Modelle
slug: webbrain-50
sortOrder: -500
date: 2026-12-14
readTime: 4 min read
description: >
  WebBrain 50 passt unser Accessibility-Tree-Backend für Token-Effizienz an den Sprung bei kleinen Offline-Modellen an. Der Vision-first-Modus ist jetzt standardmäßig aktiviert — Screenshots sprechen, und die Entscheidungsmodelle laufen näher an der Seite — während wir den Accessibility Tree für reine Textmodelle und leichtere Prompts für kleine und ressourcenbeschränkte Maschinen beibehalten.
excerpt: >
  Die Welt der Offline-LLMs hat sich in den letzten Monaten rasant verändert. WebBrain 50 stellt sich ihr: Vision-first ist jetzt der Standard, die Entscheidungsmodelle sind engagierter und schneller, und das Accessibility-Tree-Backend bleibt für reine Textmodelle und bescheidene Hardware erhalten. Qwen 3.8 27B, Ternary Bonsai 2.5, LFM 2.5/3 und Nanbeige machen eine persönliche, private KI deutlich leistungsfähiger.
titleTag: >
  WebBrain 50 ist da — vision-first, gebaut für die heutigen Offline-Modelle - WebBrain-Blog
ogTitle: >
  WebBrain 50 ist da: vision-first für die neuen Offline-Modelle
ogDescription: >
  WebBrain 50 macht vision-first zum Standard und stimmt unser token-effizientes Backend auf den Sprung bei kleinen Offline-Modellen ab — und behält dabei den Accessibility Tree für reine Textmodelle und leichtere Maschinen bei.
twitterTitle: >
  WebBrain 50 ist da
twitterDescription: >
  Standardmäßig vision-first, abgestimmt auf die neue Klasse kleiner Offline-Modelle. Der Accessibility Tree bleibt für reine Textmodelle und bescheidene Hardware. Kostenlos, Open Source, in deinem Browser.
keywords:
  - WebBrain
  - WebBrain 50
  - vision mode
  - local LLM
  - offline AI
  - Ternary Bonsai
  - LFM
  - Nanbeige
  - Qwen
  - accessibility tree
  - browser agent
  - open source
tags:
  - release
  - local LLM
  - vision
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain 50 ist erschienen.** Der Offline-LLM-Markt hat sich in den letzten Monaten stark verändert — Modelle wie **Qwen 3.8 27B**, **Ternary Bonsai 2.5**, **Inkling 2 Mini**, **LFM 2.5/3** und **Nanbeige 3.3 3B** haben die „KI der Menschen" deutlich leistungsfähiger gemacht als noch vor einem Jahr. Deshalb haben wir WebBrains Accessibility-Tree-Backend für Token-Effizienz auf diese Realität abgestimmt: **Der Vision-first-Modus ist jetzt standardmäßig aktiviert.** Screenshots sprechen, die Entscheidungsmodelle sitzen näher an der Seite, und das Ganze läuft schneller. Wir behalten weiterhin den Accessibility Tree für reine Textmodelle und leichtere Prompts für kleine Modelle und ressourcenbeschränkte Maschinen bei — und jeden Tag schieben unser eigenes LingLoop 2, LFM 3 und Nanbeige die Obergrenze höher.
---

## Die Landschaft der Offline-Modelle hat sich verschoben

Vor zwölf Monaten musste ein wirklich nützlicher Browser-Agent auf eine Cloud-API setzen. Diese Annahme ist verschwunden. Eine Welle kleiner, quantisierter On-Device-Modelle — Ternary Bonsai 2 Vision, Liquid AIs LFM 2.5 und die LFM-3-Vision-Linie, Michionlions Nanbeige, die Qwen-3.8-Familie und neuere Teilnehmer wie Inkling 2 Mini — laufen jetzt im Browser auf gewöhnlicher Hardware. Sie sehen Screenshots, sie schließen über eine Seite, und sie treffen die kleinen Decide-Act-Continue-Entscheidungen, die ein Agent tausende Male pro Aufgabe braucht.

WebBrain wurde um eine andere Wette herum gebaut: ein **Accessibility-Tree**-Backend, konstruiert für **Token-Effizienz**, weil die Modelle klein waren und jedes Token dich etwas kostete. Diese Wette ist immer noch richtig — aber die Modelle sind viel stärker geworden, und der schnellste Weg, eine moderne, visuelle Webseite zu verstehen, ist oft, sie anzuschauen. Also haben wir in 50 das Backend an die neue Realität angepasst statt an die alte Beschränkung.

## Vision-first ist jetzt der Standard

Die wichtigste Änderung: **Der Vision-first-Modus ist standardmäßig aktiviert.** Wo WebBrain früher den Accessibility Tree las und nur dann zu einem Screenshot griff, wenn es musste, behandelt es jetzt die gerenderte Seite — den Screenshot — als gleichwertige Eingabe. Screenshots sprechen. Layout, Farbe, Icons, Canvas-Widgets und alles, was ein DOM-Baum plattwalzt, werden für den Agenten sichtbar.

Weil die Entscheidungsmodelle jetzt leistungsfähig und günstig lokal auszuführen sind, sind sie **engagierter**: Sie schauen, urteilen und handeln mit mehr Kontext, und weil dieses Urteilen auf dem Gerät geschieht, sind sie auch **schneller**. Es gibt keinen Hin-und-her-Transfer zu einem Server zwischen „was ist auf dem Bildschirm" und „was sollte ich als Nächstes tun".

## Wir haben den Accessibility Tree nicht weggeworfen

Vision-first ist der Standard, nicht der einzige Modus. Der Accessibility-Tree-Pfad ist weiterhin da und an zwei Stellen immer noch das richtige Werkzeug:

- **Reine Textmodelle.** Wenn dein gewähltes Modell nicht sehen kann, liest WebBrain den strukturierten Baum genau wie zuvor.
- **Kleine und ressourcenbeschränkte Maschinen.** Auf schwächerer Hardware fallen wir auf Mittelklasse-Prompts zurück und stützen uns auf den Baum, damit der Agent schnell und leicht bleibt, statt Vision überall zu erzwingen.

Du kannst das in den Einstellungen festlegen: Der Vision-Modus ist standardmäßig `auto` (er schaltet sich ein, wenn ein leistungsfähiges Vision-Modell bereit ist) und kann erzwungen ein- oder ausgeschaltet werden.

## Was als Nächstes kommt, jeden Tag

Die Modelle stehen nicht still, und unser Backend auch nicht. Tägliche Builds schieben die On-Device-Obergrenze höher, während **LingLoop 2**, **LFM 3** und **Nanbeige 3.3 3B** besser werden — besseres Sehen, besseres Tool-Calling, kleinere Footprints. WebBrain 50 ist unsere Wette, dass der persönliche, private, Offline-Browser-Agent kein Kompromiss mehr ist: Er ist der Standard.

WebBrain ist kostenlos und Open Source (GPL-3.0-or-later), funktioniert in Chrome, Edge und Firefox, braucht kein Konto und läuft mit jedem Modell, das du magst — auch mit einem lokalen. Aktualisiere auf 50 und sieh zu, wie es hinschaut.
