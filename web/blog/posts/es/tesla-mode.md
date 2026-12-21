---
title: >
  Presentamos el modo Vision (también llamado modo "Tesla"): WebBrain solo con visión
slug: tesla-mode
sortOrder: -430
date: 2026-10-28
readTime: 3 min read
description: >
  El modo Vision (también llamado modo "Tesla") permite a WebBrain actuar solo con visión. Como un Tesla que conduce con cámaras, los Act runs de WebBrain ven la página únicamente como capturas de pantalla y actúan con el ratón y el teclado. Si lo desactivas, WebBrain funciona más bien como Waymo y añade el árbol de accesibilidad de la página.
excerpt: >
  El modo Vision (también llamado modo "Tesla") hace que los Act runs vean la página a través de capturas de pantalla, como un coche que conduce solo con cámaras. Si lo desactivas, WebBrain funciona más bien como Waymo y también lee la estructura de la página.
titleTag: >
  Presentamos el modo Vision - Blog de WebBrain
ogTitle: >
  Presentamos el modo Vision (también llamado modo "Tesla")
ogDescription: >
  El modo Vision de WebBrain (también llamado modo "Tesla"): capturas de pantalla por entrada, ratón y teclado por salida. Si lo desactivas, funciona más bien como Waymo, con el árbol de accesibilidad como sensor adicional.
twitterTitle: >
  Presentamos el modo Vision en WebBrain
twitterDescription: >
  Solo visión (también llamado modo "Tesla"), como un Tesla con cámaras. Desactívalo para el enfoque Waymo: capturas de pantalla más el árbol de accesibilidad de la página.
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
  **El modo Vision (también llamado modo "Tesla") ve la web solo a través de píxeles.** Como un Tesla que conduce con cámaras, los Act runs de WebBrain pueden funcionar directamente desde capturas de pantalla.
---

## Dos formas de conducir

Hay dos formas bien conocidas de construir un coche autónomo. Tesla apostó por las cámaras: el coche mira la carretera como lo hace una persona y deduce todo lo demás a partir de las imágenes. Waymo acumula sensores: lidar, radar y cámaras, además de mapas detallados, para que el coche nunca dependa de un solo tipo de entrada.

Un agente de navegador tiene la misma decisión que tomar.

Con el **modo Vision** (también llamado modo "Tesla") activado, un Act run ve la pestaña solo como capturas de pantalla. No hay árbol de accesibilidad, ni referencia de elementos ni selector CSS en la vista del modelo. Hace clic, escribe, desplaza y arrastra en coordenadas de pantalla, igual que tú con un ratón y un teclado.

Con el modo Vision **desactivado**, WebBrain funciona más bien como Waymo. El agente lee el árbol de accesibilidad de la página, apunta a elementos por referencia y selector, y usa las capturas de pantalla como una entrada más cuando las necesita.

## Por qué solo visión

- **Funciona donde la estructura de la página falta o engaña.** Los editores de canvas, los mapas, los gráficos, los juegos y los widgets personalizados suelen aparecer como una caja vacía en el árbol de accesibilidad. En pantalla se ven perfectamente.
- **Ve lo que tú ves.** Si un banner de cookies tapa un botón, el modelo ve el banner, no un botón que parece clicable en el DOM.
- **Los modelos ya son buenos en esto.** Los modelos de visión actuales apuntan con precisión suficiente para acertar botones y enlaces pequeños. WebBrain traduce sus respuestas a la página por ti, a través de pantallas retina, el zoom del navegador y modelos que responden en coordenadas 0–1000.
- **Sigue siendo barato.** Un run empieza con una captura de pantalla completa. Después de cada acción, WebBrain envía solo la parte de la pantalla que cambió, un fotograma completo nuevo cuando cambió la mayor parte, o una línea que dice "no visible change". El modelo puede hacer zoom en textos pequeños siempre que lo necesite.

## Cuándo gana Waymo

La visión sola no siempre basta, y WebBrain ya cambia solo al árbol de accesibilidad cuando solo la estructura de la página puede hacer el trabajo:

- durante unos pasos alrededor de una subida de archivos, porque el selector nativo de archivos se abre fuera de la página, donde las capturas de pantalla no pueden alcanzarlo;
- mientras se ejecuta un flujo de trabajo de un sitio cuyo completado debe probarse contra la propia lista de elementos de la página;
- para el resto de la tarea cuando le pides leer una conversación entera, porque WebBrain debe confirmar que llegó al último mensaje;
- en WhatsApp Web y Telegram, donde WebBrain comprueba con quién es un chat a través de la estructura de la página.

Cuando termina la subida, o el run sale del flujo de trabajo o de la página de chat, vuelve a la visión con una captura de pantalla nueva.

También puede que quieras desactivar el modo Vision tú mismo: cuando usas un modelo local pequeño que lee texto mucho mejor que píxeles, o cuando quieres el apuntado de elementos más preciso en un sitio con formularios largos. Si tu modelo no acepta imágenes en absoluto, WebBrain recurre automáticamente al árbol de accesibilidad.

## Cómo usarlo

El modo Vision está en **Auto** por defecto, así que todo Act run cuyo modelo acepta imágenes ya lo usa. Para cambiarlo, abre **Settings → Advanced → Vision mode** y elige **Auto** u **Off**. **Vision screenshot size**, justo al lado, cambia detalle por tokens: Economy, Balanced o Sharp.

Tu configuración se conserva: si habías desactivado el modo Vision, sigue desactivado. Los runs de Ask y Dev no cambian, porque el modo Vision solo se aplica a Act.

Elige el coche que convenga al camino. Nos encantaría saber cuál conduces tú.

Tesla y Waymo son marcas comerciales de sus respectivos propietarios. WebBrain no está afiliado a ninguna de las dos empresas; los nombres son solo una analogía.

Etiquetas: #WebBrain #VisionMode #TeslaMode #BrowserAgent #ComputerUse #VisionModels #AccessibilityTree
