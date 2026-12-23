---
title: >
  WebBrain ya dispone de un traspaso de lanzamiento de Ollama
slug: ollama-launch-handoff
sortOrder: -10
date: 2026-07-02
readTime: 4 min read
description: >
  Un nuevo traspaso de lanzamiento de Ollama puede configurar WebBrain para un modelo local de Ollama desde un solo comando de terminal. La integración todavía no está en el Ollama upstream, pero ya está disponible desde la rama esokullu/ollama mientras trabajamos hacia una integración oficial.
excerpt: >
  Ahora WebBrain puede configurarse desde un comando de lanzamiento de Ollama: elige un modelo local, abre la página de traspaso de WebBrain, confirma el aviso del navegador y la extensión cambia a Ollama automáticamente. Aún no está en el Ollama upstream, pero puedes probarlo hoy desde la rama.
titleTag: >
  WebBrain ya dispone de un traspaso de lanzamiento de Ollama - Blog de WebBrain
ogTitle: >
  WebBrain ya dispone de un traspaso de lanzamiento de Ollama
ogDescription: >
  Prueba el nuevo traspaso de WebBrain desde una rama derivada de Ollama mientras trabajamos hacia la integración en el Ollama upstream.
twitterTitle: >
  WebBrain ya dispone de un traspaso de lanzamiento de Ollama
twitterDescription: >
  Un solo comando puede entregar a WebBrain un modelo local de Ollama y activarlo en la extensión del navegador.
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
  Ya tenemos un primer traspaso de WebBrain funcional para el **lanzamiento de Ollama**. Desde una compilación local de Ollama, puedes ejecutar un comando, elegir un modelo, aprobar un aviso del navegador de WebBrain y WebBrain cambiará su proveedor local a ese modelo de Ollama. Todavía no está integrado en el Ollama upstream. Por ahora, puedes instalarlo desde [la rama codex/ollama-webbrain-launch-handoff de esokullu/ollama](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). Esperamos que Ollama la integre en upstream.
---

<figure>
  <img src="/assets/webbrain-ollama-heart.png" alt="El logo de WebBrain, un corazón y el logo de Ollama para el anuncio del traspaso de lanzamiento">
  <figcaption>Ahora WebBrain puede recibir los datos de configuración local de Ollama desde un comando de lanzamiento de Ollama.</figcaption>
</figure>

## Qué hace el traspaso

WebBrain ya admite Ollama como proveedor local compatible con OpenAI. El nuevo traspaso elimina la fricción de la página de ajustes en esa configuración.

En lugar de abrir los ajustes de WebBrain, escribir una URL base local, elegir un modelo y comprobar a mano la ventana de contexto, Ollama puede abrir una URL de lanzamiento de WebBrain con los valores correctos ya adjuntos:

- el modelo de Ollama seleccionado
- la URL base local compatible con OpenAI, como `http://127.0.0.1:11434/v1`
- la ventana de contexto detectada
- un marcador de origen para que WebBrain sepa que esto viene de Ollama

Después, WebBrain pide una confirmación en el navegador antes de actualizar el proveedor local de Ollama y activarlo.

## Pruébalo desde la rama

En el momento de esta publicación, la integración no forma parte de las compilaciones oficiales de Ollama upstream. Para probarla ahora, compila desde la rama:

```bash
git clone https://github.com/esokullu/ollama.git
cd ollama
git switch codex/ollama-webbrain-launch-handoff
cmake -S . -B build -G Ninja -DOLLAMA_MLX_BACKENDS=
cmake --build build --parallel 8
```

Inicia Ollama permitiendo los orígenes de extensiones de navegador. Esto es necesario porque WebBrain se ejecuta desde un origen `chrome-extension://` o `moz-extension://`, y Ollama protege su API HTTP local con una lista blanca de orígenes:

```bash
OLLAMA_ORIGINS="chrome-extension://*,moz-extension://*" ./ollama serve
```

A continuación, en otra terminal:

```bash
./ollama launch webbrain --model qwen3.5:9b
```

Deberías ver una salida como esta:

```text
Opening WebBrain Ollama setup:
  https://webbrain.one/launch/ollama?baseUrl=http%3A%2F%2F127.0.0.1%3A11434%2Fv1&contextWindow=262144&model=qwen3.5%3A9b&source=ollama

Confirm the WebBrain prompt in your browser to use qwen3.5:9b via Ollama.
```

## Cómo se ve

La URL de lanzamiento abre WebBrain y pregunta si hay que configurar la extensión para el modelo de Ollama seleccionado.

<figure>
  <img src="/assets/ollama-webbrain-confirm.png" alt="Cuadro de confirmación de WebBrain para configurar el modelo de Ollama qwen3.5:9b">
  <figcaption>WebBrain recibe el modelo, la URL del proveedor y la ventana de contexto del traspaso de lanzamiento de Ollama.</figcaption>
</figure>

Tras la confirmación, WebBrain muestra un mensaje de éxito en la página.

<figure>
  <img src="/assets/ollama-webbrain-configured.png" alt="Mensaje de éxito de configuración de WebBrain tras aceptar el traspaso de Ollama">
  <figcaption>La extensión confirma que el modelo de Ollama está configurado y listo.</figcaption>
</figure>

Abre el panel de WebBrain y el proveedor activo ahora es `Ollama (Local)`.

<figure>
  <img src="/assets/ollama-webbrain-panel-thinking.png" alt="Panel lateral de WebBrain usando el proveedor local de Ollama mientras responde">
  <figcaption>WebBrain usa el proveedor local de Ollama desde el panel lateral.</figcaption>
</figure>

Y entonces el modelo responde desde tu servidor local de Ollama.

<figure>
  <img src="/assets/ollama-webbrain-response.png" alt="Panel lateral de WebBrain mostrando una respuesta del modelo local de Ollama qwen3.5:9b">
  <figcaption>Un modelo local de Ollama responde dentro de WebBrain después del traspaso.</figcaption>
</figure>

## Por qué importa

Los agentes locales de navegador deben sentirse locales hasta el fondo. Si ya tienes modelos de Ollama instalados, WebBrain no debería obligarte a copiar URLs de proveedores ni a hacer coincidir los nombres de los modelos manualmente. El traspaso convierte Ollama en el lugar donde eliges el modelo y WebBrain en el lugar donde lo usas en el navegador.

También es un ciclo de código abierto mejor: Ollama sirve el modelo, WebBrain controla el navegador y el usuario mantiene ambas partes inspeccionables y autoalojables.

La implementación actual vive en la [rama codex/ollama-webbrain-launch-handoff](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). Esperamos que pueda llegar a Ollama propiamente dicho, para que la configuración de WebBrain sea un camino normal de `ollama launch webbrain --model ...` para todo el mundo.
