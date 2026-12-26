---
title: >
  DeepSeek V4 Flash ya admite visión
slug: deepseek-v4-flash-vision-support
sortOrder: -150
date: 2026-08-04
readTime: 2 min read
description: >
  La versión NVFP4 de DeepSeek V4 Flash Vision de WebBrain añade comprensión de capturas de pantalla e interfaces a un modelo que antes era solo de texto.
excerpt: >
  DeepSeek V4 Flash ahora puede inspeccionar capturas de pantalla, interfaces, diseños y otro contexto visual del navegador, manteniendo el sólido perfil de relación calidad-precio que observamos en nuestras pruebas internas.
titleTag: >
  DeepSeek V4 Flash ya admite visión - Blog de WebBrain
ogTitle: >
  DeepSeek V4 Flash ya admite visión
ogDescription: >
  La nueva versión NVFP4 de DeepSeek V4 Flash Vision de WebBrain aporta al eficiente modelo abierto el contexto visual que necesitan los agentes de navegador.
twitterTitle: >
  DeepSeek V4 Flash ya admite visión
twitterDescription: >
  Las capturas de pantalla, las interfaces, los diseños y el contexto visual del navegador ya son compatibles con la versión NVFP4 de DeepSeek V4 Flash Vision de WebBrain.
keywords:
  - WebBrain
  - DeepSeek V4 Flash
  - DeepSeek V4 Flash Vision
  - NVFP4
  - vision-language model
  - multimodal model
  - browser vision
  - browser agent
  - open-weight AI
tags:
  - DeepSeek V4 Flash
  - DeepSeek V4 Flash Vision
  - NVFP4
lede: >
  **DeepSeek V4 Flash ya no se limita al texto.** Hemos añadido capacidades de visión al modelo para que pueda entender capturas de pantalla, interfaces, diseños y el resto del contexto visual que necesita un agente de navegador.
---

## Por qué añadimos visión

Los agentes de navegador no pueden depender solo del texto. El estado decisivo puede ser visible únicamente en una captura de pantalla: una pestaña seleccionada, un control deshabilitado, un gráfico, un lienzo, una relación de diseño o un error que nunca llega al árbol de accesibilidad.

Eso convirtió la compatibilidad con visión en un requisito práctico para DeepSeek V4 Flash. El nuevo checkpoint puede combinar el contexto visual del navegador con las capacidades existentes de planificación y razonamiento del modelo, en lugar de obligar a un agente a trabajar a partir de una representación solo de texto de la página.

## El modelo

La versión NVFP4 ya está disponible en Hugging Face:

[webbrain-one/DeepSeek-V4-Flash-Vision-NVFP4](https://huggingface.co/webbrain-one/DeepSeek-V4-Flash-Vision-NVFP4)

Nuestros benchmarks internos también mostraron una sólida ventaja en relación calidad-precio frente a los demás modelos que probamos. Compartiremos resultados más detallados de visión y despliegue a medida que ampliemos el conjunto de evaluación.

## El panorama más amplio de los modelos abiertos

Esta versión también importa en el debate más amplio sobre la frontera de modelos abiertos entre Estados Unidos y China. Nuestro reciente [benchmark de planificadores de trece modelos](/blog/american-chinese-open-model-frontier-gap-benchmark) descubrió que DeepSeek V4 Flash es un planificador de texto extraordinariamente económico, y a la vez señaló que la ruta probada no podía inspeccionar capturas de pantalla. Esta versión con visión cubre ese vacío de despliegue; no cambia retroactivamente la ruta solo de texto ni los resultados puntuados en ese benchmark.

Agradecemos comentarios, resultados de benchmarks e informes de despliegue. Si ejecutas el modelo —sobre todo en cargas de trabajo reales de agentes de navegador— nos encantaría saber qué funciona, qué se rompe y cómo se sostiene el perfil de relación calidad-precio en tu stack.
