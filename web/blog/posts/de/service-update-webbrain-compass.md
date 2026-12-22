---
title: >
  Service-Update: WebBrain Compass nach Upstream-Störungen bei Novita wiederhergestellt
slug: service-update-webbrain-compass
sortOrder: -350
date: 2026-10-14
readTime: 2 min read
description: >
  Ein kurzer Statusbericht zu vorübergehenden Störungen von WebBrain Compass aufgrund eines Infrastrukturproblems bei Novita, nun behoben.
excerpt: >
  Vereinzelte Fehler, die WebBrain Compass betrafen, wurden nach einem Upstream-Infrastrukturproblem mit Novita behoben. Der Dienst läuft wieder normal.
titleTag: >
  Service-Update: WebBrain Compass Wiederhergestellt - WebBrain-Blog
ogTitle: >
  Service-Update: WebBrain Compass wiederhergestellt
ogDescription: >
  WebBrain Compass ist nach vorübergehenden Störungen bei unserem Infrastruktur-Anbieter Novita wieder voll funktionsfähig.
twitterTitle: >
  Service-Update: WebBrain Compass wiederhergestellt
twitterDescription: >
  Vorübergehende Verbindungsprobleme von WebBrain Compass aufgrund von Upstream-Fehlern bei Novita wurden behoben.
keywords:
  - WebBrain Compass
  - service update
  - Novita
  - system status
tags:
  - WebBrain Compass
  - Novita
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  Wenn Sie in den letzten Tagen Verbindungsfehler oder Timeouts mit WebBrain Compass hatten, waren Sie nicht allein. Ein Upstream-Problem bei Novita, unserem Infrastruktur-Anbieter für gehostete Inferenz, verursachte unregelmäßige Störungen des Compass-Traffics. Das zugrunde liegende Problem wurde identifiziert und behoben, und Compass arbeitet wieder stabil und normal.
---

## Was passiert ist

WebBrain Compass ist unser gehosteter Routing-Dienst, der Nutzern ermöglichen soll, WebBrain out of the box zu testen und auszuführen, ohne lokale GPU-Hardware oder eigene API-Keys zu benötigen. Die diesem Dienst zugrunde liegende Inferenz wird auf der Infrastruktur von Novita gehostet.

Anfang dieser Woche verzeichnete Novita einen Upstream-Plattformfehler, der zu vereinzelten Verbindungsabbrüchen, verschlechterten Antwortzeiten und fehlgeschlagenen Inferenzen für über Compass geroutete Anfragen führte. Zwar gab es keinen vollständigen Ausfall, doch bedeutete das, dass mehrere Sessions mitten in einem Turn scheiterten oder keine Verbindung zum Remote-Worker herstellen konnten.

## Aktueller Status

Novita hat den Vorfall behoben, und unsere Telemetrie bestätigt, dass Erfolgsquoten der Anfragen, Fehlerzahlen und Antwortlatenzen wieder auf dem Basiswert liegen. Alle WebBrain Compass-Endpoints sind gesund.

Wenn Sie Ihren eigenen API-Key mitbringen (über OpenRouter, Anthropic, OpenAI usw.) oder WebBrain vollständig mit einem lokalen Modell über Ollama, LM Studio oder vLLM ausführen, läuft Ihr Setup lokal oder verbindet sich direkt mit dem gewählten Anbieter, sodass Sie von diesem Vorfall nie betroffen waren.

Danke für Ihre Geduld, während das Problem behoben wurde. Falls Sie noch nachwirkende Probleme feststellen, lassen Sie es uns bitte auf [GitHub](https://github.com/webbrain-one/webbrain/issues) wissen oder melden Sie sich in Discord.

Tags: #WebBrain #Compass #Novita #ServiceUpdate #Status
