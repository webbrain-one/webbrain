---
title: >
  Ya está aquí WebBrain 50: un agente de navegador con prioridad visual para los nuevos modelos sin conexión
slug: webbrain-50
sortOrder: -500
date: 2026-12-14
readTime: 4 min read
description: >
  WebBrain 50 adapta nuestro backend de accessibility-tree y eficiencia de tokens al salto de los pequeños modelos sin conexión. El modo con prioridad visual ahora está activado de forma predeterminada: las capturas de pantalla hablan y los modelos de decisión operan más cerca de la página, mientras conservamos el accessibility tree para los modelos solo de texto y prompts más ligeros para máquinas pequeñas y con recursos limitados.
excerpt: >
  El mundo de los LLM sin conexión cambió rápido en los últimos meses. WebBrain 50 está a la altura: la prioridad visual es ahora lo predeterminado, los modelos de decisión participan más y son más rápidos, y el backend de accessibility-tree se mantiene para los modelos solo de texto y el hardware modesto. Qwen 3.8 27B, Ternary Bonsai 2.5, LFM 2.5/3 y Nanbeige hacen que una IA personal y privada sea mucho más capaz.
titleTag: >
  Ya está aquí WebBrain 50 — prioridad visual, creado para los modelos sin conexión de hoy - Blog de WebBrain
ogTitle: >
  Ya está aquí WebBrain 50: prioridad visual para los nuevos modelos sin conexión
ogDescription: >
  WebBrain 50 convierte la prioridad visual en lo predeterminado y reajusta nuestro backend de eficiencia de tokens para el salto de los pequeños modelos sin conexión, manteniendo el accessibility tree para los modelos solo de texto y las máquinas más ligeras.
twitterTitle: >
  Ya está aquí WebBrain 50
twitterDescription: >
  Prioridad visual de forma predeterminada, ajustado para la nueva clase de pequeños modelos sin conexión. El accessibility tree se mantiene para el texto puro y el hardware modesto. Gratis, de código abierto, en tu navegador.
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
  **WebBrain 50 ya está disponible.** El mercado de los LLM sin conexión ha cambiado muchísimo en los últimos meses: modelos como **Qwen 3.8 27B**, **Ternary Bonsai 2.5**, **Inkling 2 Mini**, **LFM 2.5/3** y **Nanbeige 3.3 3B** han hecho que la "IA de la gente" sea mucho más capaz que hace un año. Por eso reajustamos el backend de accessibility-tree y eficiencia de tokens de WebBrain para esa nueva realidad: **el modo con prioridad visual ahora está activado de forma predeterminada.** Las capturas de pantalla hablan, los modelos de decisión se sientan más cerca de la página y todo funciona más rápido. Seguimos conservando el accessibility tree para los modelos solo de texto y prompts más ligeros para los modelos pequeños y las máquinas con recursos limitados, y cada día nuestro LingLoop 2, LFM 3 y Nanbeige elevan más el techo.
---

## El panorama de los modelos sin conexión cambió

Hace doce meses, un agente de navegador realmente útil tenía que apoyarse en una API de la nube. Esa premisa ya no existe. Una oleada de modelos pequeños, cuantizados y de ejecución en el dispositivo — Ternary Bonsai 2 Vision, LFM 2.5 de Liquid AI y la línea de visión LFM 3, Nanbeige de Michionlion, la familia Qwen 3.8 y recién llegados como Inkling 2 Mini — ahora se ejecutan en el navegador sobre hardware corriente. Ven capturas de pantalla, razonan sobre una página y toman las pequeñas llamadas de decidir-actuar-continuar que un agente necesita miles de veces por tarea.

WebBrain se construyó alrededor de una apuesta distinta: un backend de **accessibility-tree** diseñado para la **eficiencia de tokens**, porque los modelos eran pequeños y cada token te costaba. Esa apuesta sigue siendo acertada, pero los modelos se volvieron mucho más potentes, y la forma más rápida de entender una página web moderna y visual suele ser simplemente mirarla. Así que en 50 adaptamos el backend a la nueva realidad en lugar de a la antigua restricción.

## La prioridad visual es ahora lo predeterminado

El cambio estrella: **el modo con prioridad visual está activado de forma predeterminada.** Donde WebBrain leía el accessibility tree y acudía a una captura de pantalla solo cuando no tenía más remedio, ahora trata la página renderizada — la captura — como una entrada de primera clase. Las capturas de pantalla hablan. El diseño, el color, los iconos, los widgets de canvas y todo lo que un árbol del DOM aplana se vuelven visibles para el agente.

Como los modelos de decisión ahora son capaces y baratos de ejecutar localmente, están **más implicados**: miran, juzgan y actúan con más contexto, y como ese juicio ocurre en el dispositivo, también son **más rápidos**. No hay ninguna ida y vuelta a un servidor entre "qué hay en pantalla" y "qué debo hacer a continuación".

## No hemos tirado el accessibility tree

La prioridad visual es lo predeterminado, no el único modo. La ruta del accessibility-tree sigue ahí y sigue siendo la herramienta adecuada en dos casos:

- **Modelos solo de texto.** Si el modelo que has elegido no puede ver, WebBrain lee el árbol estructurado exactamente como antes.
- **Máquinas pequeñas y con recursos limitados.** En hardware de gama baja pasamos a prompts de nivel medio y nos apoyamos en el árbol, de modo que el agente se mantiene rápido y ligero en vez de imponer la visión en todas partes.

Puedes fijar esto en Ajustes: el modo de visión está en `auto` de forma predeterminada (se activa cuando hay un modelo de visión capaz listo) y puede forzarse activado o desactivado.

## Qué sigue, cada día

Los modelos no se quedan quietos, y nuestro backend tampoco. Las compilaciones diarias elevan el techo de la ejecución en el dispositivo a medida que **LingLoop 2**, **LFM 3** y **Nanbeige 3.3 3B** mejoran: mejor visión, mejor invocación de herramientas y huellas más pequeñas. WebBrain 50 es nuestra apuesta de que el agente de navegador personal, privado y sin conexión ya no es un compromiso: es lo predeterminado.

WebBrain es gratis y de código abierto (GPL-3.0-or-later), funciona en Chrome, Edge y Firefox, no necesita cuenta y se ejecuta con el modelo que prefieras, incluido uno local. Actualiza a 50 y mira cómo ve.
