---
title: >
  Probamos DeepSeek V4 Flash Vision Exp: un gran planificador con ojos experimentales
slug: deepseek-v4-flash-vision-openrouter
sortOrder: -280
date: 2026-08-27
readTime: 9 min read
description: >
  Probamos DeepSeek V4 Flash Vision Exp en 200 casos del agente de navegador de WebBrain. Su planificación de texto supera a Qwen3.8 Flash y GLM-5.3 Flash, pero su ruta de visión experimental queda por detrás de ambas.
excerpt: >
  DeepSeek V4 Flash Vision Exp ofrece el mejor enrutamiento de primera acción de nuestros tres nuevos modelos Flash y una mediana de 2.60 segundos en el planificador. Su lado de visión es rápido, pero solo 68 de 100 capturas de pantalla superan la rúbrica estricta.
titleTag: >
  Benchmark de DeepSeek V4 Flash Vision Exp en OpenRouter - Blog de WebBrain
ogTitle: >
  DeepSeek V4 Flash Vision Exp: 200 pruebas de agente de navegador
ogDescription: >
  Un MoE de 284B totales y 13B activos gana nuestra comparación de planificación de texto, pero va por detrás de Qwen y GLM en visión de navegador. Arquitectura, precios dinámicos, latencia, coste y resultados brutos.
twitterTitle: >
  DeepSeek V4 Flash Vision Exp: planificador rápido, ojos experimentales
twitterDescription: >
  45 resultados de planificador canónicos o terminales, 16 rutas exactas y una mediana de 2.60s. La visión es rápida con una mediana de 5.13s, pero solo alcanza 68/100 aprobaciones estrictas.
keywords:
  - DeepSeek V4 Flash Vision Exp
  - DeepSeek V4 Flash 0731
  - OpenRouter
  - multimodal model benchmark
  - browser agent
  - mixture of experts
  - vision language model
  - tool calling
  - AI API pricing
  - WebBrain
tags:
  - DeepSeek V4 Flash Vision Exp
  - DeepSeek V4 Flash 0731
  - AI API pricing
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **La ruta multimodal experimental de DeepSeek es un planificador de navegador mejor de lo que su nombre sugiere, y un modelo de visión más débil de lo que el nombre podría dar a entender.** Enviamos `deepseek/deepseek-v4-flash-vision-exp` por el corpus de planificación de Chrome de 100 casos de WebBrain y 100 capturas de pantalla con prompts de producción en OpenRouter. Los 200 requests se completaron. DeepSeek produjo más primeras acciones canónicas que Qwen3.8 Flash o GLM-5.3 Flash, igualó la excelente latencia del planificador de Qwen y ofreció el mejor p95. En capturas fue el más rápido de los tres, pero la calidad estricta cayó a **68/100**, once aprobaciones por detrás de Qwen. Es un potente modelo de texto agéntico con ojos experimentales útiles, aunque todavía no el mejor multimodal de propósito general.
---

## El veredicto breve

DeepSeek V4 Flash Vision Exp se divide con claridad en dos personalidades:

| Rol | Resultado de DeepSeek | Posición entre los tres modelos Flash |
| --- | ---: | --- |
| Planificación de texto | **45** resultados de nombre ideal o terminal; **16** ideales exactos | **Mejor conformidad de enrutamiento** |
| Latencia del planificador | mediana de 2.60s; **p95 de 8.55s** | Esencialmente empatado con Qwen en la mediana; mejor latencia de cola |
| Visión de navegador | 68 aprobaciones estrictas; rúbrica media del 89.5% | Tercero, tras los 79 de Qwen y los 76 de GLM |
| Latencia de visión | **mediana de 5.13s; p95 de 7.60s** | **La más rápida** |
| Coste observado | $0.0942 por las 200 llamadas | Ligeramente por debajo de Qwen en nuestra ejecución; por encima del GLM promocional |

La ruta tiene sentido cuando el texto, la programación, el razonamiento o el uso de herramientas dominan y las capturas de pantalla son ocasionales. Si la visión de navegador es una carga de trabajo de primer orden, Qwen3.8 Flash sigue siendo el valor por defecto de un solo modelo más fuerte. Si los roles pueden dividirse, DeepSeek es un planificador atractivo junto a un especialista en visión mejor.

## ¿Qué hay realmente detrás de la ruta de visión?

[OpenRouter describe DeepSeek V4 Flash Vision Exp](https://openrouter.ai/deepseek/deepseek-v4-flash-vision-exp) como una versión experimental con soporte de imágenes de [DeepSeek V4 Flash 0731](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash-0731). Acepta texto e imágenes, devuelve texto, expone una ventana de contexto de 1,048,576 tokens y admite tool calling además de esfuerzo de razonamiento `low`, `high` y `max`.

La parte bien documentada es la columna vertebral de texto. El complemento de visión exacto aún no está documentado públicamente. OpenRouter afirma que la ruta añade comprensión de imágenes conservando las capacidades de texto del modelo base, pero ni su ficha ni la tarjeta de modelo pública de DeepSeek 0731 especifican el codificador visual, el proyector, el presupuesto de tokens de imagen ni la receta de entrenamiento multimodal. Esos detalles no deben reverse-engineerarse desde el texto de marketing, así que este artículo trata la pila de visión como una caja negra medida.

### Un modelo de 284B con una ruta caliente de 13B

La [arquitectura de DeepSeek V4](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash) subyacente es una mezcla dispersa de expertos con **284 mil millones de parámetros base y 13 mil millones activados por token**. Es enorme en capacidad almacenada pero del tamaño de Flash en cómputo en vivo. El checkpoint instruct almacena los pesos de los expertos MoE en FP4 mientras la mayoría de los parámetros de atención, normalización y enrutador siguen en FP8.

DeepSeek combina dos mecanismos de contexto largo:

- **Compressed Sparse Attention (CSA)** recupera un pequeño conjunto de posiciones relevantes en lugar de atender de forma densa a toda la secuencia.
- **Heavily Compressed Attention (HCA)** mantiene una representación mucho más pequeña del historial amplio.

El informe oficial señala que la familia V4 alcanza un contexto de un millón de tokens mientras su modelo Pro usa el 27% de los FLOPs de inferencia por token de DeepSeek V3.2 y el 10% de su KV cache en esa longitud. Las Manifold-Constrained Hyper-Connections refuerzan el flujo de señal entre capas, y la pila de entrenamiento adopta el optimizador Muon. DeepSeek preentrenó V4 con más de 32 billones de tokens, cultivó expertos específicos de dominio con fine-tuning supervisado y GRPO, y luego los consolidó mediante destilación on-policy.

La revisión 0731 añade **decodificación especulativa DSpark** al checkpoint. La tarjeta de modelo de DeepSeek indica que los componentes objetivo y borrador se distribuyen juntos y pueden proponer siete tokens especulativos por paso en vLLM. Esto también explica un par de cifras por lo demás confuso: OpenRouter describe el núcleo como 284B/13B, mientras los metadatos de Hugging Face del repositorio 0731 reportan alrededor de 304B parámetros almacenados tras el módulo especulativo adjunto. Esa explicación es una inferencia a partir de la estructura publicada del checkpoint, no una afirmación de parámetros aparte de DeepSeek.

Este es el punto arquitectónico importante: DeepSeek V4 Flash no es un modelo pequeño. Es un modelo disperso muy grande diseñado para mantener solo una pequeña parte de su capacidad caliente, comprimir agresivamente la memoria de contexto largo y especular por adelantado durante la decodificación.

## Los precios de OpenRouter traen un reloj adjunto

El 27 de agosto de 2026, la API de modelos de OpenRouter listaba estas tarifas estándar:

| Modelo | Entrada / 1M | Salida / 1M | Lectura de caché / 1M | Contexto |
| --- | ---: | ---: | ---: | ---: |
| `deepseek/deepseek-v4-flash-vision-exp` | $0.22 | $0.66 | **$0.007** | 1,048,576 |
| `qwen/qwen3.8-flash` | $0.15 | $0.47 | $0.016 | 1,000,000 |
| `z-ai/glm-5.3-flash` | **$0.075 promocional** | **$0.25 promocional** | $0.015 | 1,310,720 |

DeepSeek no es la ruta más barata de este grupo. A tarifas estándar, su entrada sin caché cuesta un 47% más que la de Qwen y su salida un 40% más. La promoción temporal de lanzamiento de GLM hace la brecha mucho mayor.

Hay además una inusual anulación por franja horaria. El registro en vivo del modelo en OpenRouter duplica DeepSeek Vision Exp a **$0.44 de entrada, $1.32 de salida y $0.014 de lectura de caché por millón de tokens** los días laborables de **01:00–04:00 UTC** y **06:00–10:00 UTC**. Los fines de semana y las horas restantes de los días laborables usan la tarifa estándar. Un modelo de costes de producción debe incluir, por tanto, la programación en UTC, no solo el precio de titular.

Nuestras pruebas se ejecutaron fuera de esas franjas punta. OpenRouter informó:

| Carga de trabajo | Tokens de prompt | Tokens de finalización | Coste observado |
| --- | ---: | ---: | ---: |
| 100 llamadas de planificador de texto | 2.587M | 25.2K | $0.0495 |
| 100 llamadas de visión de producción | 75.1K | 50.7K | $0.0447 |
| **Total** | **2.662M** | **76.0K** | **$0.0942** |

Ese total fue unos cuatro por ciento inferior al de nuestra ejecución de Qwen a pesar de las tarifas listadas más altas de DeepSeek, en gran parte porque los proveedores tokenizan y miden las imágenes de forma distinta. Quedó un 43% por encima de la factura promocional de GLM. Trate esos totales observados como mediciones de ruta y carga de trabajo, no un sustituto del precio por token.

## Qué ejecutamos

El **benchmark LLM habitual** usó el corpus de primera acción de Chrome de 100 casos de WebBrain en el nivel Full. Cada caso lleva el prompt de sistema actual, el contexto de la página y los esquemas de herramientas OpenAI-compatible de producción. El ejecutor captura una respuesta y no ejecuta la acción. Usamos la misma temperatura y ninguna anulación del esfuerzo de razonamiento, igual que en la comparación de Qwen3.8 Flash y GLM-5.3 Flash.

El `idealFirstToolCall` canónico es a propósito una pista de enrutamiento, no una nota completa de la tarea. Un modelo cauteloso puede inspeccionar el árbol de accesibilidad donde el fixture espera un clic inmediato y aun así comportarse bien en un bucle en vivo. Las coincidencias exactas son útiles para pruebas de regresión, pero no equivalen al éxito del navegador de extremo a extremo.

El **benchmark de visión** envió 100 capturas de navegador a través del contrato de visión de producción exacto de WebBrain: prompt de sistema fijo de seis secciones, temperatura 0, un máximo de 800 tokens, comprobaciones de hechos ponderadas y filtrado de hechos críticos. Una aprobación estricta exige tanto el umbral de puntuación como cada hecho crítico.

DeepSeek recomienda temperatura 1.0 y presupuestos de razonamiento mayores para sus tareas de agente más difíciles. No adoptamos esas configuraciones a propósito: esta ejecución mide el modelo bajo el planificador rápido y las rutas de captura habituales de WebBrain, comparando de forma equivalente con los otros dos modelos, no el techo de razonamiento máximo de DeepSeek.

Todas las 200 solicitudes se completaron correctamente. No hay ninguna API key ni cabecera de autorización en los resultados guardados.

## Planificación de texto: DeepSeek toma la delantera

| Modelo | Llamadas a herramientas | Nombre ideal o respuesta terminal | Ideal exacto | Árbol primero | Mediana | p95 | Coste observado |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 93 + 7 respuestas en prosa | **45** | **16** | **43** | 2.60s | **8.55s** | $0.0495 |
| GLM-5.3 Flash | **100** | 41 | 13 | 48 | 7.24s | 16.49s | **$0.0446 promocional** |
| Qwen3.8 Flash | 97 + 3 respuestas en prosa | 36 | 12 | 54 | **2.55s** | 11.54s | $0.0572 |

DeepSeek gana ambas columnas de conformidad. Seleccionó el nombre de herramienta esperado en 39 casos y dio una respuesta terminal en prosa correcta en seis casos `done`, lo que produce 45 resultados de nombre ideal o terminal. Dieciséis llamadas también coincidieron exactamente con los argumentos canónicos. El total menor de llamadas estructuradas preocupa menos de lo que parece a primera vista: seis de las siete respuestas en prosa eran la respuesta terminal correcta, mientras la séptima pidió la aclaración esperada en texto ordinario en lugar de invocar la herramienta `clarify`.

También lee el árbol de accesibilidad con menos reflejo. DeepSeek eligió `get_accessibility_tree` primero 43 veces, frente a 48 de GLM y 54 de Qwen. Eso ayuda a la conformidad canónica cuando una navegación directa o una herramienta especializada ya están justificadas, aunque leer primero puede seguir siendo prudente en una sesión de navegador real.

La latencia es la victoria más decisiva. Qwen sigue siendo 43 milisegundos más rápido en la mediana—funcionalmente un empate—, pero DeepSeek recorta el p95 de Qwen en tres segundos y el de GLM en casi ocho. En todo el conjunto, DeepSeek promedió 3.46 segundos por respuesta.

El resultado encaja con el posicionamiento del lanzamiento 0731. DeepSeek reentrenó Flash específicamente para trabajo agéntico y distribuye esquemas de herramientas nativos además de un módulo de decodificación especulativa. En nuestro harness, esas mejoras se manifiestan tanto en una mejor disciplina de primera ruta como en una cola de latencia más ajustada.

## Visión: la más rápida, pero once aprobaciones por detrás de Qwen

| Modelo | Aprobaciones estrictas | Rúbrica media | Mediana | p95 | Tokens de salida | Coste observado |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 68 / 100 | 89.5% | **5.13s** | **7.60s** | 50.7K | $0.0447 |
| GLM-5.3 Flash | 76 / 100 | 93.8% | 5.49s | 8.92s | 45.1K | **$0.0211 promocional** / ~$0.042 tarifa lista |
| Qwen3.8 Flash | **79 / 100** | **94.8%** | 8.42s | 13.43s | 45.3K | $0.0411 |

DeepSeek es indudablemente rápido. Supera ligeramente a GLM tanto en la mediana como en el p95 y es drásticamente más veloz que Qwen. Pero la brecha de calidad es demasiado grande para descartarla como ruido de umbral: DeepSeek pierde ocho aprobaciones estrictas frente a GLM y once frente a Qwen, y su rúbrica media queda más de cuatro puntos por debajo de la de Qwen.

La curva de dificultad hace visible el patrón:

| Dificultad | DeepSeek | GLM | Qwen |
| --- | ---: | ---: | ---: |
| Fácil | 70% | **80%** | 70% |
| Básica | 75% | 70% | **85%** |
| Intermedia | 75% | **85%** | **85%** |
| Avanzada | 65% | **80%** | **80%** |
| Exigente | 55% | 65% | **75%** |

La ruta experimental aguanta formularios, tablas y paneles corrientes, y luego se degrada más rápido a medida que las capturas se vuelven densas, multilingües, ocluidas o con mucha calibración. Pasó los cinco casos de notificaciones toast, banners de consentimiento, lectura de gráficos, tablas de datos y tableros kanban. Solo logró 2/5 en autenticación, calendario y OCR multilingüe, 1/5 en validación de formularios y 0/5 en superposiciones modales.

Algunos de esos fallos son compartidos. Qwen y GLM también obtuvieron 0/5 en superposiciones modales y 1/5 en validación de formularios en la misma ejecución. La ruta de visión no está rota de forma exclusiva ahí. La preocupación más aguda es la banda exigente, donde Qwen conserva 15 aprobaciones, GLM 13 y DeepSeek 11.

Con 68 aprobaciones estrictas, DeepSeek queda exactamente al lado del resultado más antiguo de Qwen3-VL-30B-A3B y uno por detrás de Qwen3-VL-32B de nuestra [comparación de visión económica](/blog/qwen-budget-vision-openrouter). Eso es respetable para una capacidad experimental recién adjunta, pero no reinicia el nivel de visión económica como lo hicieron Qwen3.8 Flash y GLM-5.3 Flash.

## La forma correcta de desplegarlo

- **La mejor razón para elegir DeepSeek:** agentes de navegador con mucho texto. Lidera el enrutamiento canónico, iguala casi la mediana de Qwen y tiene el mejor p95.
- **Mejor valor por defecto multimodal de un solo modelo:** Qwen3.8 Flash. Su planificador es igual de rápido en la mediana y su calidad de visión es notablemente superior.
- **Mejor valor actual para capturas frecuentes:** GLM-5.3 Flash mientras dure el descuento de lanzamiento. Conserva buena parte de la calidad de Qwen, se acerca a la velocidad de visión de DeepSeek y hoy cuesta mucho menos.
- **Mejor configuración dividida:** DeepSeek como planificador principal, con Qwen o GLM encargándose de la descripción de capturas. WebBrain puede configurar ambos roles por separado.

DeepSeek V4 Flash Vision Exp sigue siendo útil como endpoint de un solo modelo cuando las imágenes son ocasionales y cambiar de proveedor no es deseable. Acepta la imagen, produce una descripción estructurada con rapidez y mantiene disponible la excelente columna vertebral de agente V4 Flash para el resto del bucle. El sufijo `exp` del ID de modelo simplemente debe tomarse en serio: la pila de visión es medible y funcional, pero aún no está tan madura como el lado de texto.

## Resultados brutos

```text
test/llm/results/2026-08-27-openrouter-full_chrome_deepseek_deepseek-v4-flash-vision-exp
test/vision/results/2026-08-27-openrouter-full_deepseek_deepseek-v4-flash-vision-exp_production
```

El harness del benchmark, las capturas, las rúbricas y los archivos de resultados completos están en [`test/llm`](https://github.com/webbrain-one/webbrain/tree/main/test/llm) y [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision). El análisis directamente comparable de Qwen3.8 Flash y GLM-5.3 Flash está en [nuestra publicación anterior](/blog/qwen38-flash-vs-glm53-flash).

Etiquetas: #DeepSeekV4 #DeepSeekFlash #OpenRouter #MultimodalAI #MixtureOfExperts #VisionLanguageModel #ToolCalling #BrowserAgent #WebBrain
