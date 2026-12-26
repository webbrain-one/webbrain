---
title: >
  Comparativa de modelos de visión diminutos II: WebBrain, Gemma 4 y modelos Qwen 3.5 más grandes se suman a la carrera
slug: tiny-vision-models-compared-ii
sortOrder: -240
date: 2026-08-22
readTime: 8 min read
description: >
  WebBrain VL 2 450M se une a nuestro benchmark de visión de navegador de 100 casos junto a Qwen 3.5 2B y 4B y Gemma 4 E4B, manteniendo las líneas base anteriores de Qwen y LFM para dar contexto.
excerpt: >
  Un ajuste fino de 450M específico del navegador alcanza la misma franja de aprobaciones estrictas que Qwen 3.5 2B y Gemma 4 E4B, manteniéndose lo bastante pequeño para WebGPU. Pasará a ser el modelo de visión local predeterminado de WebBrain.
titleTag: >
  Comparativa de modelos de visión diminutos II: WebBrain vs Qwen 3.5 y Gemma 4 - Blog de WebBrain
ogTitle: >
  Comparativa de modelos de visión diminutos II: WebBrain se une a Qwen y Gemma
ogDescription: >
  WebBrain VL 2 450M logra 44 aprobaciones estrictas en un benchmark de navegador de 100 casos, cerca de Qwen 3.5 2B y Gemma 4 E4B con muchos menos parámetros.
twitterTitle: >
  WebBrain VL 2 450M se une a la carrera de la visión diminuta
twitterDescription: >
  44/100 aprobaciones estrictas en la suite de visión de navegador de WebBrain: similar a Qwen 3.5 2B y Gemma 4 E4B con aproximadamente una cuarta parte a una novena parte de parámetros.
keywords:
  - WebBrain VL 2 450M
  - WebBrain
  - Qwen 3.5 4B
  - Qwen 3.5 2B
  - Qwen 3.5 0.8B
  - Gemma 4 E4B
  - LFM2.5-VL
  - WebGPU
  - browser vision
  - vision-language model
tags:
  - WebBrain VL 2 450M
  - Qwen 3.5 4B
  - Qwen 3.5 2B
  - Qwen 3.5 0.8B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Un modelo de 450M entrenado para una tarea estrecha puede competir con modelos de visión de propósito general mucho más grandes en esa tarea.** WebBrain VL 2 450M superó 44 de nuestros 100 casos de visión de navegador en su configuración desplegada ONNX/WebGPU. Qwen 3.5 2B superó 39 y Gemma 4 E4B superó 41. Sus puntuaciones medias de rúbrica siguen siendo más altas, así que esto no es una afirmación de que 450M supere ampliamente a ninguno de los modelos. Es evidencia de que el ajuste fino específico de la tarea puede llevar a un modelo genuinamente diminuto a la misma franja útil de observación del navegador.
---

## La tabla ampliada

Nuestra [primera comparativa de visión diminuta](/blog/tiny-vision-models-qwen38-reference/) estableció la línea base: los modelos LFM2.5-VL comerciales eran compactos pero débiles bajo el contrato exacto de capturas de pantalla de WebBrain, mientras que Qwen 3.5 0.8B resultó inesperadamente capaz para su tamaño.

Esta entrega añade cuatro filas: **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)**, **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)**, **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** y **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)**. Todos los modelos vieron las mismas 100 capturas de pantalla, el mismo prompt de producción de seis secciones y la misma rúbrica determinista.

![Resultados de aprobaciones estrictas para webbrain-vl-2, tres tamaños de Qwen 3.5, gemma4-e4b y lfm-2.5-vl-1.6b](/assets/browser-vision-benchmark-strict-passes.png)

*Un benchmark, un prompt de producción y 100 capturas de navegador reservadas. Una aprobación estricta exige el contrato completo de observación de seis secciones.*

| Modelo | Clase de parámetros | Aprobaciones estrictas | Rúbrica media | Errores | Lectura |
| --- | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)**, MLX | 4B | **55/100** | **83.4%** | 0 | El modelo más potente de esta tabla de modelos pequeños |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)**, ONNX desplegado | **453M** | **44/100** | 76.2% | 0 | Mejor eficiencia en aprobaciones estrictas; listo para WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)**, MLX | E4B | 41/100 | 81.3% | 0 | Mejor cobertura parcial, tres aprobaciones completas menos |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)**, MLX | 2B | 39/100 | 79.1% | 0 | Franja similar de observación del navegador en general |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 20/100 | 41.6% | 0 | Línea base comercial sólida por debajo de 1B |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)**, MLX | 1.6B | 12/100 | 44.4% | 0 | Evidencia parcial con más frecuencia que respuestas completas |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)**, MLX | 450M | 1/100 | 21.6% | 0 | El punto de partida comercial |

La [fuente del benchmark, las capturas, los hechos esperados, el código de puntuación y los archivos de resultados confirmados están completos en GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision).

Dejamos intencionadamente LFM2.5-VL-3B fuera de esta comparativa. Su ejecución no siguió de forma fiable el contrato de salida numerado de seis secciones, así que incluirlo en una clasificación de modelos compactos mediría sobre todo fallos de formato más que una comprensión visual útil. Comentamos ese resultado por separado en la historia del ajuste fino.

## La aprobación estricta y la rúbrica media miden cosas distintas

Una aprobación estricta es una respuesta completa bajo el contrato de producción de WebBrain. El modelo debe devolver seis secciones numeradas que cubran el propósito de la página, el texto visible exacto, los campos de entrada, las señales de estado, los bloqueos y las incógnitas. Debe recuperar los hechos ponderados de ese caso sin una contradicción crítica ni una suposición confiada.

La puntuación media de la rúbrica otorga crédito parcial. Un modelo puede leer correctamente el título de una página, dos controles y un mensaje de error y aun así suspender el caso porque pasó por alto el modal que bloquea todo el viewport. Esa respuesta contribuye a la puntuación media pero no al recuento de aprobaciones estrictas.

Por eso las tres filas intermedias necesitan un lenguaje cuidadoso:

- WebBrain V2 tiene **más aprobaciones completas** que Gemma E4B y Qwen 2B.
- Gemma y Qwen tienen **puntuaciones medias de rúbrica más altas**, lo que significa que recuperan más de la evidencia esperada en los 100 casos.
- La conclusión justa es que los tres ocupan una franja de rendimiento en la tarea similar, no que el modelo de 450M sea universalmente mejor.

## Qué compró el ajuste fino

WebBrain V2 usa la misma base LFM2.5-VL-450M de 452,847,616 parámetros que la fila base de una sola aprobación. Solo 4,128,768 parámetros LoRA —alrededor del 0.91% del modelo— eran entrenables. El checkpoint fusionado no se convierte en un modelo de miles de millones de parámetros tras el entrenamiento; sigue siendo un modelo de 453M cuyo comportamiento se ha reorientado hacia las capturas de navegador y el contrato de respuesta de WebBrain.

El paquete desplegado usa incrustaciones FP16 y pesos del codificador de visión con un decodificador fusionado symmetric-Q4. Su paquete completo de navegador ronda los **0.81 GB**. Para dar escala, los artefactos locales usados en la nueva comparativa eran aproximadamente 1.75 GB para Qwen 2B MLX 4-bit, 3.06 GB para Qwen 4B MLX 4-bit y 6.86 GB para Gemma E4B MLX 4-bit. Esos recuentos de bytes no son perfectamente intercambiables —WebBrain usa ONNX mientras las otras filas usan MLX—, pero describen la diferencia práctica de descarga y almacenamiento.

Por recuento nominal de parámetros, WebBrain V2 tiene aproximadamente **una cuarta parte de parámetros que Qwen 2B** y **una novena parte que Gemma E4B**. Ese es el resultado de eficiencia que merece celebrarse.

![Gráfico de dispersión de rendimiento frente a parámetros para webbrain-vl-2, Qwen 3.5, gemma4-e4b y lfm-2.5-vl-1.6b](/assets/browser-vision-model-size.png)

*Con los parámetros en X y las aprobaciones estrictas en Y, WebBrain V2 es el claro valor atípico de eficiencia en la esquina superior izquierda. La etiqueta E4B de Gemma denota su clase efectiva de 4B.*

## Qwen 4B sigue liderando esta tabla

Qwen 3.5 4B es la fila más potente entre los modelos recopilados aquí: 55 aprobaciones estrictas y una puntuación media de rúbrica del 83.4%. Su ventaja persiste en los casos más difíciles y es más fiable en OCR multilingüe que las filas más pequeñas.

Si su despliegue puede alojarlo con holgura, Qwen 4B es la opción de propósito general de mayor calidad de este grupo. El resultado de WebBrain aborda una restricción distinta: cuánta visión específica del navegador cabe en un sidecar local amigable con extensiones que se ejecuta mediante WebGPU.

## Por qué WebBrain V2 pasa a ser el predeterminado

WebBrain normalmente lee primero el navegador a través de fuentes estructuradas: texto de la página, estado del DOM, información de accesibilidad, URLs y resultados de herramientas. La visión se invoca cuando los píxeles contienen información que esas fuentes pasaron por alto —gráficos, contenido de canvas, estados seleccionados, superposiciones, etiquetas de bajo contraste o una captura tras un cambio de estado significativo.

Esa arquitectura recompensa a un especialista compacto. El modelo no necesita reemplazar al planificador ni resolver todos los problemas multimodales. Necesita convertir un viewport del navegador en evidencia fiable con la frecuencia suficiente para desbloquear al agente principal, manteniendo las capturas locales y la descarga razonable.

Para ese papel, V2 es una mejora sustancial frente al fallback bruto de 450M:

- 44 aprobaciones estrictas en lugar de una en la tabla comparable desplegada/comercial;
- sin API ni coste de tokens por imagen tras la descarga;
- una prueba de humo real de Transformers.js/WebGPU, no solo inferencia ONNX en el servidor;
- un checkpoint de pesos abiertos, un conjunto de datos público, artefactos de evaluación y manifiestos de versión.

Por ello estamos convirtiendo **WebBrain VL 2 450M en el modelo de visión local predeterminado de WebBrain**, sustituyendo el comportamiento comercial de LFM2.5-VL-450M para esta ranura de fallback. Como siempre, el agente debe corroborar las afirmaciones visuales de alto impacto antes de hacer clic, enviar, pagar o cambiar el estado de la cuenta.

## El poder del ajuste fino

WebBrain VL 2 450M es un modelo de visión diminuto de pesos abiertos centrado en tareas de navegador y ejecutable en WebGPU. En esta prueba tuvo un rendimiento similar al de Qwen 3.5 2B y Gemma 4 E4B usando muchos menos parámetros —aproximadamente una cuarta parte a una novena parte.

Eso no reduce todos los problemas de visión a 450M parámetros. Muestra que un contrato de producción estrecho, un benchmark reservado, datos dirigidos y un ajuste fino disciplinado pueden llevar a un modelo pequeño mucho más allá de lo que su checkpoint bruto sugiere.

El poder del ajuste fino, en realidad.

Etiquetas: #WebBrain #WebBrainVL #Qwen35 #Gemma4 #LFM25VL #WebGPU #FineTuning #BrowserAgent #LocalAI
