---
title: >
  WebMCP: Websites als Werkzeuge für KI-Agenten, und warum wir begeistert sind
slug: webmcp-integration
sortOrder: -5
date: 2026-07-14
readTime: 5 min read
description: >
  WebMCP ermöglicht es Websites, strukturierte Werkzeuge für KI-Agenten bereitzustellen. Ein Gespräch mit dem Gemini-in-Chrome-Team von Google treibt uns in Richtung Integration, und wir könnten nicht begeisterter sein.
excerpt: >
  Ein neuer Browser-Standard erlaubt es Websites, KI-Agenten ein Menü an Aktionen anzubieten, statt sie zu zwingen, Screenshots zu enträtseln. Ein GitHub-Issue hat ein Gespräch angestoßen, das verändern könnte, wie WebBrain mit dem Web arbeitet.
titleTag: >
  WebMCP: Websites als Werkzeuge für KI-Agenten - WebBrain-Blog
ogTitle: >
  WebMCP: Websites als Werkzeuge für KI-Agenten, und warum wir begeistert sind
ogDescription: >
  WebMCP ermöglicht es Websites, strukturierte Werkzeuge für KI-Agenten bereitzustellen. Ein Gespräch mit dem Gemini-in-Chrome-Team von Google treibt uns in Richtung Integration.
twitterTitle: >
  WebMCP + WebBrain: Begeistert vom agentischen Web
twitterDescription: >
  WebMCP ermöglicht es Websites, strukturierte Werkzeuge für KI-Agenten bereitzustellen. Ein GitHub-Gespräch mit dem Gemini-in-Chrome-Team von Google lässt uns überdenken, wie WebBrain mit dem Web interagiert.
keywords:
  - WebMCP
  - browser agent
  - AI agent tools
  - WebBrain
  - Model Context Protocol
  - agentic web
  - W3C standard
  - web automation
tags:
  - WebMCP
  - MCP
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Wenn Sie sich heute ansehen, wie ein KI-Agent mit einer Website interagiert, werden Sie etwas Absurdes sehen: ein Milliarden-Parameter-Modell, das auf Screenshots starrt, rät, welches blaue Rechteck der Absende-Button ist, DOM-Elemente ausliest und hofft, dass sich seit der letzten Aktualisierung nichts bewegt hat. Es funktioniert, mehr oder weniger. Aber es ist das Äquivalent dazu, einem Kalligraphen einen Brief zu diktieren, indem man ihm die Form jedes Buchstabens beschreibt.

Es gibt einen besseren Weg, und er kommt in den Browser.

## Was ist WebMCP?

[WebMCP](https://github.com/webmachinelearning/webmcp) ist ein vorgeschlagener Web-Standard — mitverfasst von Ingenieuren bei Google und Microsoft, hervorgebracht in der Web Machine Learning Community Group des W3C — der es Websites ermöglicht, strukturierte „Werkzeuge“ direkt an KI-Agenten im Browser bereitzustellen.

Anstatt dass ein Agent die Benutzeroberfläche einer Seite rückwärts entschlüsselt, um herauszufinden, wie man sucht, filtert, bucht oder kauft, erklärt die Seite selbst, was sie kann: Hier sind die Werkzeuge, hier sind ihre Eingaben, hier sind die Ausgaben. Der Agent liest das Menü und ruft die Funktionen auf. Keine Screenshots. Kein Raten. Keine fragilen CSS-Selektoren, die bei jedem Redesign der Seite kaputtgehen.

Die API-Oberfläche ist klar. Eine Seite registriert Werkzeuge über `document.modelContext.registerTool()` — JavaScript-Funktionen mit Namen, Beschreibungen und JSON-Schema-Eingabedefinitionen. Ein Agent entdeckt sie, ordnet die Absicht eines Nutzers dem richtigen Werkzeug zu und ruft es auf. Der Browser vermittelt das Ganze.

## Der Origin Trial

WebMCP erschien Anfang 2026 in Chrome 146 Canary, und seit Juni 2026 gibt es für Chrome 149 einen offenen [origin trial](https://developer.chrome.com/origintrials/#/register_trial/4163014905550602241). Die Spezifikation ist noch ein Community Group Draft — noch nicht auf der formellen W3C-Standardisierungsspur — aber die Richtung ist klar. Angular hat experimentelle Unterstützung. Cloudflare Browser Run unterstützt es. Das Ökosystem bewegt sich.

Frühe Benchmarks zeigen etwa eine Reduktion des Rechenaufwands um 67 % im Vergleich zur screenshot-basierten Interaktion von Agenten. Der Token-Verbrauch sinkt drastisch — manche Schätzungen beziffern ihn als 89 % effizienter als pixelbasierte Ansätze. Das ist keine marginale Verbesserung. Das ist der Unterschied zwischen einem lokalen Modell, das tatsächlich helfen kann, und einem, das im Kontext ertrinkt, bevor es einen einzigen Button klickt.

## Warum das für WebBrain wichtig ist

WebBrain liest das DOM und den Accessibility Tree. Es macht keine Screenshots. Das bringt uns bereits in eine bessere Position als pixelbasierte Agenten, aber wir stehen weiterhin vor einem grundlegenden Problem: Die Seite wurde für menschliche Augen entworfen, nicht für ein Sprachmodell, das herausfinden muss, mit welchem Element es interagieren soll.

WebMCP verändert die Gleichung. Wenn eine Seite ihre Fähigkeiten als strukturierte Werkzeuge bereitstellt, muss unser Planner-Modell keine mehrdeutigen UI-Zustände interpretieren, um zu handeln — es muss nur das richtige Werkzeug auswählen und die Parameter ausfüllen. Das ist schneller, günstiger, zuverlässiger und sicherer, weil der Agent innerhalb einer definierten Oberfläche arbeitet, statt freie Hand über jedes Element auf der Seite zu haben.

## Das Gespräch, das alles begann

Am 8. Juli eröffnete [Dominic Farolino](https://github.com/domfarolino) — eine der treibenden Kräfte hinter WebMCP und dem Gemini-in-Chrome-Team — [issue #305](https://github.com/webbrain-one/webbrain/issues/305) in unserem Repo. Das Angebot war einfach: WebBrain könnte WebMCP-Werkzeuge über das Chrome DevTools Protocol finden und in den Kontext des Modells laden, was dem Agenten eine strukturierte Sicht darauf gibt, was die Seite kann, bevor er irgendetwas versucht.

Genau solche Gespräche lieben wir. Ein externes Team mit tiefgreifender Erfahrung mit Browser-Plattformen, das auf WebBrain schaut und fragt: Wie machen wir das besser? Die Integration könnte unkompliziert sein — Werkzeuge über CDP entdecken, sie dem Planner präsentieren, das Modell wählen lassen — aber die Implikationen sind bedeutend. Es bedeutet, dass WebBrain auf zwei Ebenen arbeiten könnte: dem generischen Fallback des DOM-Lesens, wenn nichts anderes verfügbar ist, und dem schnellen Pfad der Nutzung deklarierter Werkzeuge, wenn die Seite sie anbietet.

Wir sind begeistert davon. Ehrlich.

## Eine Einladung

Das passiert, wenn Menschen aus verschiedenen Ecken des Ökosystems aufeinandertreffen. Dominic baut browser-native KI bei Google. Wir bauen lokale Browser-Agenten. WebMCP ist die Brücke zwischen ihnen, und die Tatsache, dass jemand aus dieser Welt auf uns zugekommen ist, zeigt uns, dass wir alle dasselbe Problem aus verschiedenen Blickwinkeln lösen.

Wir wollen mehr solcher Begegnungen.

Wenn Sie an etwas arbeiten, das an Browser-Agenten grenzt — ob eine Browser-Erweiterung, ein lokales Modell, ein Accessibility-Werkzeug, ein MCP-Server oder ein Produkt, das auf Web-Automatisierung beruht — kommen Sie und sprechen Sie mit uns. Eröffnen Sie ein Issue. Starten Sie eine Diskussion. Teilen Sie Ihre „faydali“-Ideen: die nützlichen, die seltsamen, die, an die Sie nicht aufhören können zu denken.

Das agentische Web wird sich nicht von selbst bauen. Aber es könnte sich von selbst bauen, wenn genug Menschen mit verschiedenen Teilen des Puzzles anfangen, ihre Notizen zu vergleichen.

[Diskutieren Sie mit auf GitHub](https://github.com/webbrain-one/webbrain/issues/305) — und bringen Sie Ihre verrücktesten Ideen mit.
