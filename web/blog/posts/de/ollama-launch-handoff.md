---
title: >
  WebBrain bietet jetzt ein Ollama-Launch-Handoff
slug: ollama-launch-handoff
sortOrder: -10
date: 2026-07-02
readTime: 4 min read
description: >
  Ein neues Ollama-Launch-Handoff kann WebBrain mit einem einzigen Terminal-Befehl für ein lokales Ollama-Modell konfigurieren. Die Integration ist in Ollama noch nicht upstream enthalten, aber bereits heute über den esokullu/ollama-Zweig verfügbar, während wir auf eine offizielle Integration hinarbeiten.
excerpt: >
  WebBrain lässt sich jetzt über einen Ollama-Launch-Befehl konfigurieren: lokales Modell auswählen, die WebBrain-Handoff-Seite öffnen, die Browser-Eingabeaufforderung bestätigen, und die Erweiterung wechselt automatisch zu Ollama. Es ist noch nicht in upstream Ollama enthalten, aber Sie können es heute schon über den Zweig ausprobieren.
titleTag: >
  Ankündigung des WebBrain Ollama-Launch-Handoff - WebBrain-Blog
ogTitle: >
  WebBrain bietet jetzt ein Ollama-Launch-Handoff
ogDescription: >
  Testen Sie das neue WebBrain-Handoff über einen Ollama-Fork-Zweig, während wir auf die Integration in upstream Ollama hinarbeiten.
twitterTitle: >
  WebBrain bietet jetzt ein Ollama-Launch-Handoff
twitterDescription: >
  Ein Befehl kann ein lokales Ollama-Modell an WebBrain übergeben und es in der Browser-Erweiterung aktiv machen.
keywords:
  - WebBrain
  - Ollama
  - local LLM
  - browser agent
  - open source
  - Chrome extension
  - Firefox extension
  - Ollama launch
tags:
  - Ollama
  - Firefox extension
html: true
lede: >
  Wir haben ein erstes funktionierendes WebBrain-Handoff für **Ollama launch**. Von einem lokalen Ollama-Build aus können Sie einen Befehl ausführen, ein Modell auswählen, eine WebBrain-Browser-Eingabeaufforderung bestätigen, und WebBrain stellt seinen lokalen Anbieter auf dieses Ollama-Modell um. Dies ist noch nicht in upstream Ollama integriert. Bis dahin können Sie es über den [Zweig codex/ollama-webbrain-launch-handoff von esokullu/ollama](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff) installieren. Wir hoffen, dass Ollama es upstream integrieren wird.
---

<figure>
  <img src="/assets/webbrain-ollama-heart.png" alt="WebBrain-Logo, ein Herz und das Ollama-Logo zur Ankündigung des Launch-Handoff">
  <figcaption>WebBrain kann jetzt lokale Ollama-Einrichtungsdetails über einen Ollama-Launch-Befehl empfangen.</figcaption>
</figure>

## Was das Handoff leistet

WebBrain unterstützt Ollama bereits als lokalen OpenAI-kompatiblen Anbieter. Das neue Handoff beseitigt die Hürden auf der Einstellungsseite bei dieser Einrichtung.

Statt die WebBrain-Einstellungen zu öffnen, eine lokale Basis-URL einzutippen, ein Modell auszuwählen und das Kontextfenster manuell zu prüfen, kann Ollama eine WebBrain-Launch-URL mit den richtigen, bereits angehängten Werten öffnen:

- das ausgewählte Ollama-Modell
- die lokale OpenAI-kompatible Basis-URL, etwa `http://127.0.0.1:11434/v1`
- das erkannte Kontextfenster
- eine Quellenmarkierung, damit WebBrain weiß, dass dies von Ollama stammt

WebBrain bittet dann um eine einzige Browser-Bestätigung, bevor es den lokalen Ollama-Anbieter aktualisiert und aktiv macht.

## Testen Sie es über den Zweig

Zum Zeitpunkt dieses Beitrags ist die Integration nicht Teil der offiziellen upstream Ollama-Builds. Um sie jetzt zu testen, bauen Sie aus dem Zweig:

```bash
git clone https://github.com/esokullu/ollama.git
cd ollama
git switch codex/ollama-webbrain-launch-handoff
cmake -S . -B build -G Ninja -DOLLAMA_MLX_BACKENDS=
cmake --build build --parallel 8
```

Starten Sie Ollama mit erlaubten Browser-Erweiterungs-Origin. Das ist nötig, weil WebBrain von einem `chrome-extension://`- oder `moz-extension://`-Origin aus läuft und Ollama seine lokale HTTP-API mit einer Origin-Allowlist schützt:

```bash
OLLAMA_ORIGINS="chrome-extension://*,moz-extension://*" ./ollama serve
```

Dann in einem anderen Terminal:

```bash
./ollama launch webbrain --model qwen3.5:9b
```

Sie sollten eine Ausgabe wie diese sehen:

```text
Opening WebBrain Ollama setup:
  https://webbrain.one/launch/ollama?baseUrl=http%3A%2F%2F127.0.0.1%3A11434%2Fv1&contextWindow=262144&model=qwen3.5%3A9b&source=ollama

Confirm the WebBrain prompt in your browser to use qwen3.5:9b via Ollama.
```

## Wie es aussieht

Die Launch-URL öffnet WebBrain und fragt, ob die Erweiterung für das ausgewählte Ollama-Modell konfiguriert werden soll.

<figure>
  <img src="/assets/ollama-webbrain-confirm.png" alt="WebBrain-Bestätigungsdialog zum Konfigurieren des Ollama-Modells qwen3.5:9b">
  <figcaption>WebBrain empfängt Modell, Anbieter-URL und Kontextfenster vom Ollama-Launch-Handoff.</figcaption>
</figure>

Nach der Bestätigung zeigt WebBrain eine Erfolgsmeldung auf der Seite an.

<figure>
  <img src="/assets/ollama-webbrain-configured.png" alt="WebBrain-Erfolgsmeldung nach Annahme des Ollama-Handoff">
  <figcaption>Die Erweiterung bestätigt, dass das Ollama-Modell konfiguriert und bereit ist.</figcaption>
</figure>

Öffnen Sie das WebBrain-Panel, und der aktive Anbieter ist jetzt `Ollama (Local)`.

<figure>
  <img src="/assets/ollama-webbrain-panel-thinking.png" alt="WebBrain-Seitenpanel mit dem lokalen Ollama-Anbieter während der Antwort">
  <figcaption>WebBrain nutzt den lokalen Ollama-Anbieter aus dem Seitenpanel.</figcaption>
</figure>

Und dann antwortet das Modell von Ihrem lokalen Ollama-Server.

<figure>
  <img src="/assets/ollama-webbrain-response.png" alt="WebBrain-Seitenpanel mit einer Antwort des lokalen Ollama-Modells qwen3.5:9b">
  <figcaption>Ein lokales Ollama-Modell antwortet nach dem Handoff in WebBrain.</figcaption>
</figure>

## Warum das wichtig ist

Lokale Browser-Agenten sollten sich bis ganz nach unten lokal anfühlen. Wenn Sie bereits Ollama-Modelle installiert haben, sollte WebBrain Sie nicht zwingen, Anbieter-URLs zu kopieren oder Modellnamen manuell abzugleichen. Das Handoff macht Ollama zum Ort, an dem Sie das Modell wählen, und WebBrain zum Ort, an dem Sie es im Browser nutzen.

Das ist außerdem ein besserer Open-Source-Kreislauf: Ollama stellt das Modell bereit, WebBrain steuert den Browser, und der Nutzer behält beide Teile überprüfbar und selbst gehostet.

Die aktuelle Implementierung befindet sich auf dem [Zweig codex/ollama-webbrain-launch-handoff](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). Wir hoffen, dass sie ihren Weg in Ollama selbst findet, damit die WebBrain-Einrichtung für alle zu einem normalen `ollama launch webbrain --model ...`-Pfad wird.
