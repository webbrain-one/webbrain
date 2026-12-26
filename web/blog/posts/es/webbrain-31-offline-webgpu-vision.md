---
title: >
  WebBrain 31 lleva la visión offline con WebGPU a los modelos de solo texto
slug: webbrain-31-offline-webgpu-vision
sortOrder: -170
date: 2026-08-14
readTime: 5 min read
description: >
  WebBrain 31.0.0 añade visión offline opcional impulsada por WebGPU y el LFM2.5-VL-450M de menos de 1 GB de Liquid AI, ofreciendo a los modelos de solo texto más potentes una capa visual local.
excerpt: >
  WebBrain 31.0.0 puede ejecutar un modelo de visión ligero en local mediante WebGPU y luego pasar sus observaciones visuales al planificador original de solo texto. Eso hace que modelos económicos como DeepSeek V4 Flash y Laguna S 2.1 sean más capaces sin convertirlos en checkpoints multimodales más grandes.
titleTag: >
  Visión offline con WebGPU de WebBrain 31 para modelos de solo texto - Blog de WebBrain
ogTitle: >
  WebBrain 31 lleva la visión offline con WebGPU a los modelos de solo texto
ogDescription: >
  El LFM2.5-VL-450M de menos de 1 GB de Liquid AI aporta a WebBrain una capa visual local opcional mientras el modelo de texto original del usuario sigue siendo el planificador.
twitterTitle: >
  WebBrain 31: visión offline con WebGPU para modelos de solo texto
twitterDescription: >
  Una capa de visión local ligera permite que planificadores económicos de solo texto entiendan el estado visual del navegador sin cambiar a un checkpoint multimodal más grande.
keywords:
  - WebBrain 31
  - WebGPU
  - offline vision
  - Liquid AI
  - LFM2.5-VL-450M
  - DeepSeek V4 Flash
  - Laguna S 2.1
  - local AI
  - browser agent
  - text-only model
tags:
  - WebBrain 31
  - WebGPU
  - Liquid AI
  - LFM2.5-VL-450M
html: true
lede: >
  **WebBrain 31.0.0 añade visión offline opcional impulsada por WebGPU.** Utiliza [LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M) de Liquid AI, un modelo de visión y lenguaje de 450 M de parámetros cuyos pesos ocupan menos de un gigabyte. Es lo bastante pequeño para ejecutarse como capa visual local en el navegador, y a la vez lo suficientemente capaz para la comprensión de capturas de pantalla y el anclaje visual que un agente de navegador necesita.
---

## Visión desde WebBrain, planificación desde tu modelo

La parte importante de este diseño es que el modelo de visión local no reemplaza a tu modelo principal.

WebBrain utiliza LFM2.5-VL-450M para inspeccionar el estado visual del navegador: capturas de pantalla, controles visibles, relaciones de diseño, elementos seleccionados, cuadros de diálogo, gráficos, lienzos y otros detalles que pueden no aparecer en el texto de la página ni en el árbol de accesibilidad. Luego convierte esas observaciones en texto para que el modelo principal razone sobre él.

Eso crea una división limpia del trabajo:

1. **LFM2.5-VL-450M ve la página en local.** El paso de visión se ejecuta mediante WebGPU en el dispositivo del usuario.
2. **WebBrain convierte el estado visual útil en contexto.** El planificador obtiene la información que necesita sin requerir entrada nativa de imágenes.
3. **El modelo original del usuario decide qué hacer.** Su checkpoint, su configuración de servicio y su interfaz de solo texto pueden permanecer sin cambios.

En otras palabras, WebBrain aporta los ojos mientras el modelo que elegiste sigue siendo el cerebro.

## Cómo se ve en WebBrain 31

En las versiones actuales, la opción está en **Settings → Models → Vision**. En WebBrain 31.0.0, esa pestaña se llamaba Multimodal. Activa **LFM2.5-VL local fallback** para ejecutar el modelo ONNX en tu GPU. El proveedor activo sigue encargándose de la planificación y las llamadas a herramientas; el fallback en el navegador lee las capturas de pantalla en local.

<figure>
  <img src="/assets/webbrain-31-lfm25-vl-local-fallback-settings.png" alt="Configuración Multimodal Vision de WebBrain 31.0.0 con la opción LFM2.5-VL local fallback activada" width="1586" height="1384" loading="lazy">
  <figcaption>WebBrain 31.0.0 con LFM2.5-VL local fallback activado. Las capturas de pantalla permanecen en el dispositivo, mientras el proveedor activo original sigue siendo responsable de la planificación y las llamadas a herramientas.</figcaption>
</figure>

## Por qué un modelo de visión tan pequeño es suficiente

LFM2.5-VL-450M utiliza una columna vertebral de lenguaje de 350 M con un codificador de visión SigLIP2 de 86 M de parámetros. La tarjeta del modelo de Liquid AI informa de un rendimiento de visión en el mundo real superior al de la generación anterior LFM2-VL-450M, junto con un mejor seguimiento de instrucciones, comprensión visual multilingüe, detección de objetos y predicción de cuadros delimitadores.

No está pensado para reemplazar a un planificador de frontera, y precisamente por eso encaja en esta arquitectura. WebBrain necesita que el modelo local extraiga evidencia visual útil: qué texto es visible, qué control parece seleccionado, dónde un cuadro de diálogo está bloqueando la página, si apareció un estado de error, o qué están mostrando un gráfico y un lienzo. El modelo de texto más grande puede encargarse de la planificación a más largo plazo, la selección de herramientas y el razonamiento.

El paquete ONNX que utiliza WebBrain descarga alrededor de 770 MB desde Hugging Face en el primer uso y luego lo almacena en caché en local. La descarga se ejecuta en segundo plano, así que puedes cambiar de pestaña o cerrar Settings mientras continúa: solo mantén Chrome abierto. Una vez almacenado en caché, ofrece visión sin enviar capturas de pantalla a una API de visión remota. Si el planificador principal también es local, todo el flujo de trabajo de WebBrain puede permanecer en el dispositivo.

## Esto hace que los modelos de solo texto potentes sean mucho más útiles

Nuestras pruebas de referencia recientes siguen apuntando a la misma oportunidad: algunos de los mejores resultados en relación calidad-precio provienen de modelos cuya principal limitación no es la calidad de la planificación, sino la falta de entrada de imágenes.

En nuestro [último benchmark de planificadores de trece modelos](/blog/american-chinese-open-model-frontier-gap-benchmark), **DeepSeek V4 Flash quedó primero según el consenso entre pares por acción exacta**. La repetición completa de 100 casos costó unos cinco céntimos. Fue rápido, económico y muy competitivo, pero de solo texto.

**[Poolside Laguna S 2.1 mostró un intercambio similar en su clase.](/blog/poolside-laguna-s-openrouter-planner-benchmark)** Alcanzó un 71% de alineación con Sonnet en nuestra ejecución de planificador con razonamiento alto solicitado, respondió con una mediana de 1,52 segundos y la repetición de 100 casos costó menos de tres céntimos. MiniMax M3 obtuvo cuatro puntos más en esa prueba congelada, pero su repetición guardada costó $1.06. La ruta de OpenRouter de Laguna también era de solo texto.

Estas son vistas de benchmark diferentes, por lo que los porcentajes no deben combinarse en una sola clasificación. Lo que importa es la señal de producto constante: tanto DeepSeek V4 Flash como Laguna S 2.1 se desempeñaron bien para su clase y precio respectivos, costando drásticamente menos que sus homólogos potentes. En ambos, la visión era la capacidad ausente más evidente.

Esa falta de visión importaba. Un agente de navegador a menudo puede actuar a partir de URLs, el texto de la página, el DOM y los datos de accesibilidad, pero cierta información decisiva existe solo visualmente: una interfaz renderizada en un lienzo, un árbol de accesibilidad roto, una pestaña seleccionada, un botón deshabilitado, un objetivo de arrastre, un gráfico, o el estado final tras una acción.

WebBrain 31 cambia la ecuación de selección de modelos. En lugar de pasar de un modelo de texto potente y económico a una variante multimodal más grande o cara, los usuarios pueden mantener el DeepSeek V4 Flash, Laguna S 2.1 u otro modelo de solo texto original y dejar que WebBrain proporcione en local el contexto visual que falta.

## Más barato, más privado y más flexible

Separar la visión de la planificación tiene tres ventajas prácticas:

- **Menor costo.** La comprensión visual no requiere una llamada de pago por imagen en cada captura de pantalla, y los usuarios pueden mantener una ruta económica de solo texto para el bucle principal del agente.
- **Más privacidad.** Cuando la visión offline está activada, las capturas de pantalla se procesan en el dispositivo en lugar de subirse a un proveedor de visión. Si el planificador es remoto, su contexto de texto habitual sigue la ruta de datos de ese proveedor; la imagen en sí no necesita hacerlo.
- **Más elección.** Los usuarios no tienen que esperar a un ajuste fino de visión especial ni cambiar de un modelo que ya funciona bien para sus tareas. El checkpoint de texto original y sin modificar puede permanecer en su lugar.

Esta también es una forma más sostenible de mejorar WebBrain. Una capa visual ligera puede atender a muchos planificadores distintos, de modo que cada lanzamiento potente de solo texto se convierte en una opción de agente de navegador más completa sin requerir un nuevo injerto multimodal para cada modelo.

## Disponible ahora en WebBrain 31.0.0

La visión offline con WebGPU es opcional en WebBrain 31.0.0. Los usuarios con navegador y dispositivo compatibles pueden activar el modelo local en **Settings → Models → Vision**, mientras que las configuraciones de visión local y alojada existentes siguen disponibles para quienes las prefieran o necesiten un perfil de capacidades diferente.

Seguiremos compartiendo notas de compatibilidad y resultados reales de visión de WebBrain a medida que más personas usen el fallback local.

Sobre todo, gracias a **Liquid AI** por hacer LFM2.5-VL-450M de código abierto y disponible libremente. Un modelo de visión capaz por debajo de un gigabyte es lo que hace práctica esta arquitectura dividida, y publicarlo bajo la LFM Open License da a proyectos como WebBrain una base sobre la que construir.

Etiquetas: #WebBrain #WebGPU #OfflineAI #LiquidAI #LFM25VL #LocalAI #BrowserAgent
