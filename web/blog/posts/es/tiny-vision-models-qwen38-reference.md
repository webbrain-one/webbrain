---
title: >
  Modelos de visión pequeños comparados: LFM 2.5 VL vs Qwen 3.5 0.8B
slug: tiny-vision-models-qwen38-reference
sortOrder: -220
date: 2026-08-21
readTime: 7 min read
description: >
  Qwen 3.8 27B estableció una sólida referencia de 74/100 en el benchmark de visión de navegador de WebBrain, de 100 casos. Lo comparamos con Qwen 3.5 0.8B y con los VLM locales de 450M y 1.6B de Liquid AI, y explicamos por qué una puntuación baja en el benchmark aún puede describir un fallback útil.
excerpt: >
  Qwen 3.8 27B es claramente mejor. La sorpresa es que Qwen 3.5 0.8B y los diminutos modelos LFM2.5-VL aún pueden recuperar estado útil del navegador, especialmente cuando la visión es un fallback local y no el agente completo.
titleTag: >
  Modelos de visión pequeños comparados: LFM 2.5 VL vs Qwen 3.5 0.8B - Blog de WebBrain
ogTitle: >
  Modelos de visión pequeños comparados: LFM 2.5 VL vs Qwen 3.5 0.8B
ogDescription: >
  Un exigente benchmark de visión de WebBrain con 100 casos deja a Qwen 3.8 27B muy por delante, y muestra dónde los modelos locales de menos de 2B aún pueden ganarse un lugar en un agente de navegador.
twitterTitle: >
  Modelos de visión pequeños comparados: LFM 2.5 VL vs Qwen 3.5 0.8B
twitterDescription: >
  Qwen 3.8 27B obtuvo 74/100. Qwen 3.5 0.8B obtuvo 20. Los diminutos LFM2.5-VL obtuvieron menos, pero la visión de fallback es un problema de producto distinto.
keywords:
  - WebBrain
  - Qwen 3.8 27B
  - Qwen 3.5 0.8B
  - LFM2.5-VL-450M
  - LFM2.5-VL-1.6B
  - local vision model
  - WebGPU
  - browser agent
  - Apocalypse Mode
  - vision benchmark
tags:
  - Qwen 3.8 27B
  - Qwen 3.5 0.8B
  - LFM2.5-VL-450M
  - LFM2.5-VL-1.6B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Los modelos de visión pequeños no sustituyen a una API de frontera ni a un modelo local potente como Qwen 3.8 27B.** Nuestro nuevo benchmark de 100 casos lo deja claro. También muestra algo más útil: un modelo diminuto puede ser suficientemente bueno cuando la visión es un fallback local ocasional, no el cerebro responsable de toda la sesión del navegador.
---

## El resultado de un vistazo

Construimos una nueva suite de 100 casos en torno a la misma llamada de descripción de capturas que WebBrain usa para `inspect_viewport`, las herramientas de captura y el enrutamiento automático de capturas. El [benchmark completo —imágenes, rúbricas, validación y runner— está disponible en GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision). Los casos progresan desde controles grandes y evidentes hasta tablas densas, gráficos, OCR multilingüe, superposiciones, señales contradictorias, oclusión y texto deliberadamente ilegible.

[Qwen 3.8 27B NVFP4](https://huggingface.co/unsloth/Qwen3.8-27B-NVFP4) es la referencia principal. Es el resultado con el que comparar los modelos pequeños, no la afirmación de que todo despliegue de 27B o cualquier API producirá el mismo número.

| Modelo | Parámetros | Aprobados | Puntuación media de rúbrica | Lectura |
| --- | ---: | ---: | ---: | --- |
| **Qwen 3.8 27B NVFP4** | 27B | **74/100** | **93.2%** | Referencia local sólida |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | **20/100** | 41.6% | Candidato diminuto inesperadamente capaz |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | **12/100** | **44.4%** | Mejor cobertura parcial, menor tasa de aprobación estricta |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)** | 450M | **1/100** | 21.6% | Fallback muy pequeño, no un reemplazo general de VLM |

Deliberadamente no comparamos latencia aquí. Qwen 3.8 27B se ejecutó como NVFP4 mediante vLLM en una GPU remota; Qwen 3.5 0.8B se ejecutó mediante LM Studio; las filas de LFM usaron MLX. Son máquinas, cuantizaciones y stacks de inferencia distintos. La comparación de calidad sigue siendo útil porque cada fila recibió las mismas 100 imágenes, el mismo prompt de producción y el mismo evaluador determinista. Las cifras de velocidad no serían una comparación controlada de modelos.

## Qué significa “aprobado”

Esto no es una clasificación general de descripción de imágenes. Evalúa un contrato de agente de navegador estrecho pero importante.

Para cada viewport de 1280×720, el modelo debe devolver seis secciones estructuradas: propósito de la página, texto visible exacto, entradas, señales de estado, bloqueos e incógnitas. El evaluador comprueba hechos ponderados y marca errores críticos. Una respuesta fluida no aprueba si pasa por alto el modal bloqueante, cambia la etiqueta exacta de un botón, asocia un estado con la fila equivocada de una tabla, o adivina con seguridad un texto deliberadamente ilegible.

Ese rigor explica por qué la puntuación media de rúbrica importa junto a la tasa de aprobación binaria. LFM2.5-VL-450M aprobó solo un caso, pero su media del 21.6% muestra que aun así extraía piezas de evidencia útil. LFM2.5-VL-1.6B obtuvo una media ligeramente superior a la de Qwen 3.5 0.8B, pero Qwen superó el umbral de éxito completo con más frecuencia. Los hechos útiles de Qwen se concentraban más en respuestas completas; el LFM de 1.6B repartió más crédito parcial a lo largo de la suite.

## Qwen 3.8 27B es la referencia clara

Qwen 3.8 27B aprobó 74 casos y mantuvo una puntuación media de rúbrica del 93.2%. Más importante aún, siguió siendo útil a medida que la suite se endurecía: 85% en casos fáciles, 80% tanto en casos básicos como intermedios, 70% en casos avanzados y 55% en el exigente último quinto.

Barrrió varias categorías relevantes para el navegador: paneles, gráficos, tablas de datos, tableros kanban, notificaciones toast, banners de consentimiento, fotos corrientes y contenido de bajo contraste u ocluido. Esa amplitud es el aspecto que debe tener un modelo de visión local principal. No se limita a leer texto grande; preserva relaciones y estado a través de distintos tipos de interfaz.

Si puedes ejecutar Qwen 3.8 27B localmente, es la elección obvia entre estos cuatro. Una API de visión de frontera potente también es una elección razonable cuando el hardware local, el tiempo de configuración o el almacenamiento de modelos importan más que mantener las capturas en el dispositivo.

## Qwen 3.5 0.8B es la sorpresa

El resultado interesante entre los modelos pequeños es Qwen 3.5 0.8B. Veinte aprobaciones de 100 están muy lejos de la referencia de 27B, pero resultan notables para un modelo de menos de mil millones de parámetros.

Su capacidad no estaba distribuida uniformemente. Aprobó los cinco casos de tablas de datos, cuatro de cinco casos de comprensión de fotos y tres de cinco casos de mapas y viajes. Fue mucho menos fiable en autenticación, pago, modales, consentimiento, correo electrónico, kanban, OCR multilingüe y calibración de la incertidumbre.

Ese perfil lo convierte en un candidato para enrutamiento dirigido, no en un backend de visión universal. Si WebBrain ya sabe que la tarea actual es extraer filas, una foto simple o un mapa, el modelo de 0.8B puede proporcionar evidencia sorprendentemente buena. Si la tarea depende de un error transitorio, un bloqueo o texto exacto de UI pequeño, el benchmark dice que no confíes en él solo.

Todavía no hemos incluido Qwen 3.5 0.8B en la ruta WebGPU de WebBrain. Servirlo mediante LM Studio o vLLM es sencillo, pero integrar su pila multimodal completa en el runtime del navegador es otro problema de ingeniería. El resultado es lo bastante fuerte como para que creamos que vale la pena explorarlo.

## Los resultados de LFM son una línea base, no un techo

Las cifras brutas de LFM2.5-VL son modestas. El modelo de 1.6B aprobó 12 casos; el de 450M aprobó uno. El LFM más grande resultó más útil en fotos, tablas, tableros kanban y mapas. El checkpoint de 450M recuperaba con frecuencia algo de texto visible o un estado general de la página, pero fallaba el contrato completo, sobre todo en etiquetas exactas, bloqueos e incertidumbre.

Conviene ser francos al respecto. LFM2.5-VL-450M no se acerca a Qwen 3.8 27B, y esta ejecución no justifica tratarlo como un reemplazo general de un VLM de frontera.

Tampoco es el final de la historia de LFM. Liquid AI recomienda explícitamente el fine-tuning por caso de uso para los checkpoints de 450M y 1.6B y publica rutas de fine-tuning supervisado. Probamos los modelos tal cual. Aún no los hemos ajustado con fine-tuning sobre el formato de capturas de WebBrain, los estados de control, la disciplina de etiquetas exactas, la detección de bloqueos o el comportamiento de «no adivinar».

Eso convierte estos resultados en una fotografía «antes» útil. Un conjunto de entrenamiento específico de WebBrain podría atacar directamente los fallos que este benchmark expone. El fine-tuning no es una garantía, y cualquier mejora tendría que sobrevivir a la misma suite de validación retenida, pero la familia LFM es inusualmente práctica para este experimento porque los checkpoints son pequeños y están pensados explícitamente para la adaptación.

## Por qué WebBrain sigue incluyendo el fallback de 450M

WebBrain no le pide al modelo de visión que dirija todo el agente. El planificador principal sigue eligiendo herramientas, razonando sobre el historial y decidiendo qué hacer a continuación. A menudo, la mayor parte del estado del navegador puede recuperarse de la URL, el texto de la página, el DOM, el árbol de accesibilidad y los resultados de las herramientas. La visión entra cuando esas fuentes son incompletas: lienzos, gráficos, estados seleccionados, bloqueos visuales, semántica rota o una captura tras un cambio de estado importante.

Eso significa que el modelo de visión local se usa con relativa poca frecuencia. Su trabajo es añadir evidencia visual cuando la ruta normal de lectura del navegador no es suficiente.

Para ese papel, LFM2.5-VL-450M tiene tres ventajas de producto incluso cuando su puntuación estricta en el benchmark es débil:

- **Es lo bastante pequeño como fallback dentro del navegador.** El paquete ONNX de WebBrain pesa unos 770 MB y se ejecuta mediante WebGPU en sistemas Chromium compatibles.
- **Las capturas pueden permanecer en el dispositivo.** La observación visual se convierte en contexto de texto para el planificador elegido en lugar de requerir una subida remota de imágenes.
- **Comparte familia con el stack de texto sin conexión de WebBrain.** [Apocalypse Mode](/blog/why-we-built-apocalypse-mode) usa LFM2.5 2.6B para la generación local de texto y puede aumentarlo con recuperación sin conexión de índices de Wikipedia y documentos instalados. El sidecar de visión de 450M da a ese stack local resiliente un conjunto compacto de ojos.

En un escenario sin conexión o con red degradada, la comparación no siempre es «450M frente a la mejor API». Puede ser «450M frente a ningún modelo de visión». El benchmark nos dice que mantengamos estrechas sus afirmaciones y corroboradas sus salidas; no nos dice que el fallback no tenga valor.

## Un stack dividido práctico

Nuestra arquitectura preferida sigue siendo modular:

1. Usa **Qwen 3.8 27B en local** si tienes el hardware y quieres una referencia multimodal privada potente.
2. Usa una **API de visión de frontera** si prefieres calidad gestionada y aceptas la ruta de datos de imágenes del proveedor.
3. O empareja un planificador solo de texto económico —como [Laguna S 2.1 a través de OpenRouter](/blog/poolside-laguna-s-openrouter-planner-benchmark)— con el fallback local LFM2.5-VL-450M de WebBrain.

Es fácil subestimar la tercera opción. Un agente de navegador no necesita comprar una llamada con capacidad de imagen en cada turno de planificación cuando solo una minoría de estados requiere inspección de píxeles. Un modelo de texto barato puede ejecutar el bucle principal; el sidecar local puede cubrir el hueco visual solo cuando sea necesario.

WebBrain también está trabajando en rutas de visión más grandes específicas de modelo. Los checkpoints experimentales de [Laguna XS 2.1 Vision](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) y [DeepSeek V4 Flash Vision](https://huggingface.co/webbrain-one/DeepSeek-V4-Flash-Vision-NVFP4) están disponibles en nuestra página de Hugging Face. Esos proyectos buscan hacer que modelos potentes centrados en el texto resulten nativamente útiles sobre capturas, en lugar de depender para siempre de un captioner diminuto aparte.

La opción actual Bonsai 27B es independiente de esta comparación. Es una ruta beta solo de texto para el stack local de WebBrain, de modo que no reemplaza el fallback de visión ni pertenece a esta tabla de visión.

## Conclusión

Los modelos pequeños no reemplazan a las APIs de frontera ni a un modelo local nuevo como Qwen 3.8 27B. No se supone que lo hagan.

Qwen 3.8 27B es la elección clara de calidad en esta ejecución. Qwen 3.5 0.8B es el modelo pequeño más sorprendente y merece más trabajo, sobre todo si podemos hacer práctica su integración en el navegador/WebGPU. LFM2.5-VL-1.6B es un objetivo de adaptación útil. LFM2.5-VL-450M tiene hoy una tasa de éxito estricto pobre, pero sigue siendo pequeño, privado, disponible sin conexión y capaz de recuperar evidencia visual parcial cuando las herramientas normales de lectura de páginas de WebBrain no son suficientes.

Eso es lo que «funciona» significa aquí. No que un modelo de 450M se convierta en un modelo de 27B, ni que un caption afortunado lo haga fiable. Significa que el sistema puede reservar la visión costosa o pesada para los casos que la necesitan, mantener un fallback compacto en el dispositivo, corroborar sus observaciones con evidencia nativa del navegador y mejorar el checkpoint pequeño mediante fine-tuning específico de la tarea con el tiempo.

Etiquetas: #WebBrain #Qwen38 #Qwen35 #LFM25VL #WebGPU #LocalAI #VisionLanguageModel #BrowserAgent #ApocalypseMode
