---
title: >
  WebBrain heeft nu een Ollama-launchhandoff
slug: ollama-launch-handoff
sortOrder: -10
date: 2026-07-02
readTime: 4 min read
description: >
  Een nieuwe Ollama-launchhandoff kan WebBrain configureren voor een lokaal Ollama-model vanuit één terminalcommando. De integratie is nog niet upstream in Ollama, maar is vandaag al beschikbaar vanuit de esokullu/ollama-branch terwijl we naar officiële integratie werken.
excerpt: >
  WebBrain kan nu worden geconfigureerd vanuit een Ollama-launchcommando: kies een lokaal model, open de WebBrain-handoffpagina, bevestig de browserprompt, en de extensie schakelt automatisch over naar Ollama. Het zit nog niet in upstream Ollama, maar je kunt het vandaag vanuit de branch proberen.
titleTag: >
  Aankondiging WebBrain Ollama-launchhandoff - WebBrain-blog
ogTitle: >
  WebBrain heeft nu een Ollama-launchhandoff
ogDescription: >
  Probeer de nieuwe WebBrain-handoff vanuit een Ollama-forkbranch terwijl we naar upstream Ollama-integratie werken.
twitterTitle: >
  WebBrain heeft nu een Ollama-launchhandoff
twitterDescription: >
  Eén commando kan een lokaal Ollama-model aan WebBrain doorgeven en het actief maken in de browserextensie.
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
  We hebben een eerste werkende WebBrain-handoff voor **Ollama launch**. Vanaf een lokale Ollama-build kun je één commando uitvoeren, een model kiezen, een WebBrain-browserprompt goedkeuren, en WebBrain schakelt zijn lokale provider over naar dat Ollama-model. Dit is nog niet geïntegreerd in upstream Ollama. Voorlopig kun je het installeren vanaf de [codex/ollama-webbrain-launch-handoff branch van esokullu/ollama](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). We hopen dat Ollama het upstream zal integreren.
---

<figure>
  <img src="/assets/webbrain-ollama-heart.png" alt="WebBrain-logo, een hart en het Ollama-logo voor de aankondiging van de launchhandoff">
  <figcaption>WebBrain kan nu lokale Ollama-setupgegevens ontvangen vanuit een Ollama-launchcommando.</figcaption>
</figure>

## Wat de handoff doet

WebBrain ondersteunt Ollama al als lokale OpenAI-compatibele provider. De nieuwe handoff haalt de instellingenpagina-wrijving uit die setup.

In plaats van WebBrain-instellingen openen, een lokale base URL typen, een model kiezen en het contextvenster handmatig controleren, kan Ollama een WebBrain-launch-URL openen met de juiste waarden al bijgevoegd:

- het geselecteerde Ollama-model
- de lokale OpenAI-compatibele base URL, zoals `http://127.0.0.1:11434/v1`
- het gedetecteerde contextvenster
- een bronmarkering zodat WebBrain weet dat dit van Ollama kwam

WebBrain vraagt dan om één browserbevestiging voordat het de lokale Ollama-provider bijwerkt en actief maakt.

## Probeer het vanuit de branch

De integratie maakt op het moment van dit bericht geen deel uit van officiële upstream Ollama-builds. Om het nu te proberen, bouw je vanuit de branch:

```bash
git clone https://github.com/esokullu/ollama.git
cd ollama
git switch codex/ollama-webbrain-launch-handoff
cmake -S . -B build -G Ninja -DOLLAMA_MLX_BACKENDS=
cmake --build build --parallel 8
```

Start Ollama met toegestane browserextensie-origins. Dit is nodig omdat WebBrain vanuit een `chrome-extension://`- of `moz-extension://`-origin draait, en Ollama zijn lokale HTTP API beschermt met een origin-allowlist:

```bash
OLLAMA_ORIGINS="chrome-extension://*,moz-extension://*" ./ollama serve
```

Daarna, in een andere terminal:

```bash
./ollama launch webbrain --model qwen3.5:9b
```

Je zou uitvoer als deze moeten zien:

```text
Opening WebBrain Ollama setup:
  https://webbrain.one/launch/ollama?baseUrl=http%3A%2F%2F127.0.0.1%3A11434%2Fv1&contextWindow=262144&model=qwen3.5%3A9b&source=ollama

Confirm the WebBrain prompt in your browser to use qwen3.5:9b via Ollama.
```

## Hoe het eruitziet

De launch-URL opent WebBrain en vraagt of de extensie moet worden geconfigureerd voor het geselecteerde Ollama-model.

<figure>
  <img src="/assets/ollama-webbrain-confirm.png" alt="Bevestigingsdialoog van WebBrain voor het configureren van het Ollama-model qwen3.5:9b">
  <figcaption>WebBrain ontvangt het model, de provider-URL en het contextvenster van de Ollama-launchhandoff.</figcaption>
</figure>

Na bevestiging toont WebBrain een succesmelding op de pagina.

<figure>
  <img src="/assets/ollama-webbrain-configured.png" alt="Succesmelding van de WebBrain-configuratie na het accepteren van de Ollama-handoff">
  <figcaption>De extensie bevestigt dat het Ollama-model is geconfigureerd en klaar is.</figcaption>
</figure>

Open het WebBrain-paneel en de actieve provider is nu `Ollama (Local)`.

<figure>
  <img src="/assets/ollama-webbrain-panel-thinking.png" alt="Zijpaneel van WebBrain dat de lokale Ollama-provider gebruikt tijdens het antwoorden">
  <figcaption>WebBrain gebruikt de lokale Ollama-provider vanuit het zijpaneel.</figcaption>
</figure>

En dan reageert het model vanaf je lokale Ollama-server.

<figure>
  <img src="/assets/ollama-webbrain-response.png" alt="Zijpaneel van WebBrain met een antwoord van het lokale Ollama-model qwen3.5:9b">
  <figcaption>Een lokaal Ollama-model antwoordt in WebBrain na de handoff.</figcaption>
</figure>

## Waarom dit ertoe doet

Lokale browseragenten moeten helemaal lokaal aanvoelen. Als je al Ollama-modellen hebt geïnstalleerd, moet WebBrain je geen provider-URLs laten kopiëren of modelnamen handmatig laten matchen. De handoff maakt van Ollama de plek waar je het model kiest en van WebBrain de plek waar je het in de browser gebruikt.

Dit is ook een betere open-source-loop: Ollama bedient het model, WebBrain bestuurt de browser, en de gebruiker houdt beide onderdelen inspecteerbaar en zelf-hostbaar.

De huidige implementatie staat op de [codex/ollama-webbrain-launch-handoff branch](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). We hopen dat het zijn weg kan vinden naar Ollama zelf, zodat WebBrain-setup een normaal pad `ollama launch webbrain --model ...` voor iedereen wordt.
