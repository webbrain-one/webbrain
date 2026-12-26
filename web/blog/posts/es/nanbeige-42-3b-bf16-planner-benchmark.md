---
title: >
  Nanbeige 4.2 3B rinde por encima de su tamaño, pero Qwen 3.5 9B sigue ganando nuestra prueba congelada del planificador
slug: nanbeige-42-3b-bf16-planner-benchmark
sortOrder: -110
date: 2026-07-22
readTime: 8 min read
description: >
  Probamos Nanbeige4.2-3B en BF16 en una RTX 5090. Sus benchmarks oficiales de agentes superan a Qwen 3.5 9B y Gemma 4 12B, pero la repetición congelada del planificador de navegador de WebBrain no reprodujo esa ventaja.
excerpt: >
  Nanbeige 4.2 3B produjo 90 llamadas analizadas, alcanzó un 67% de alineación con Sonnet y ofreció una mediana de 1.49s por solicitud individual. Eso es impresionante para 4B de parámetros totales, pero por debajo de Qwen 3.5 9B y Gemma 4 E4B en nuestra prueba de primera acción.
titleTag: >
  Benchmark del planificador WebBrain de Nanbeige 4.2 3B BF16 - Blog de WebBrain
ogTitle: >
  Nanbeige 4.2 3B es fuerte para su tamaño, pero aquí no supera a Qwen 3.5 9B
ogDescription: >
  El nuevo modelo de 4B totales / 3B no-embedding presume victorias sobre Qwen 3.5 9B y Gemma 4 12B. Nuestra prueba congelada de agentes de navegador encuentra un resultado más modesto, aunque útil.
twitterTitle: >
  Benchmark de planificador de navegador de Nanbeige 4.2 3B BF16
twitterDescription: >
  90 llamadas analizadas, 67% de alineación con Sonnet, 11 acciones exactas y una mediana de 1.49s con c=1. Excelente eficiencia de tamaño; sin sorpresa frente a Qwen 3.5 9B en WebBrain.
keywords:
  - WebBrain
  - Nanbeige
  - Nanbeige 4.2 3B
  - Qwen 3.5 9B
  - Gemma 4 12B
  - Gemma 4 E4B
  - vLLM
  - BF16
  - local LLM
  - browser agent
  - tool calling
tags:
  - Nanbeige
  - Qwen 3.5 9B
  - Gemma 4 12B
  - Gemma 4 E4B
lede: >
  **Nanbeige4.2-3B** plantea una de las afirmaciones de modelo pequeño más audaces que hemos visto recientemente. Su ficha oficial reporta victorias sobre Qwen 3.5 9B, Gemma 4 12B y Gemma 4 E4B en una larga lista de benchmarks de agentes y razonamiento. La denominación es algo confusa pero defendible: tiene unos 4B de parámetros totales y 3B de parámetros no-embedding. Cargamos el checkpoint completo en BF16 en una RTX 5090 y ejecutamos el benchmark congelado de 100 casos de primera herramienta de WebBrain. Es genuinamente capaz para su tamaño, muy fácil de analizar y razonablemente rápido en uso de una sola solicitud. No reprodujo la clasificación afirmada aquí: la ejecución limpia con c=1 alcanzó un 67% de alineación de nombres de herramienta con Claude Sonnet 4.6, por debajo del 70% de Qwen 3.5 9B y del 68% de Gemma 4 E4B, mientras que las puntuaciones estrictas de exactitud y herramienta ideal también quedaron por detrás de los tres modelos de comparación.
---

## Por qué los números oficiales son emocionantes

[La ficha oficial del modelo Nanbeige](https://huggingface.co/Nanbeige/Nanbeige4.2-3B) describe 4.2-3B como un modelo agéntico compacto construido en torno a un **Looped Transformer**. La arquitectura hace pasar los estados ocultos por capas de transformer reutilizadas, con el objetivo de aumentar la capacidad efectiva sin añadir otra pila convencional de parámetros.

De ahí que tanto "3B" como "4B" aparezcan alrededor del mismo checkpoint:

| Definición de tamaño | Nanbeige 4.2 |
| --- | ---: |
| Parámetros totales | 4B |
| Parámetros no-embedding | 3B |

La comparación principal no tiene nada de sutil. En la tabla del equipo, Nanbeige 4.2 3B supera a los tres modelos de comparación más grandes en la mayoría de las filas de agentes:

| Benchmark oficial | Nanbeige 4.2 3B | Qwen 3.5 9B | Gemma 4 12B | Gemma 4 E4B |
| --- | ---: | ---: | ---: | ---: |
| GDPval rubrics | 74.3 | 61.9 | 68.5 | 31.5 |
| Pinch-Bench V2 | 74.7 | 68.2 | 53.8 | 33.3 |
| Claw-Gym | 65.0 | 56.1 | 40.8 | 16.4 |
| MCP-Atlas | 57.8 | 47.4 | 30.5 | 15.0 |
| SWE-Bench Verified | 63.6 | 53.1 | 44.2 | 14.0 |
| Terminal-Bench 2.0 | 44.1 | 29.2 | 21.1 | 12.4 |

Estos son exactamente los resultados que motivaron esta prueba. Un modelo local de 4B totales superando a Qwen de 10B totales y a Gemma de 12B sería un resultado de eficiencia significativo, especialmente para agentes personales.

Las notas metodológicas, sin embargo, importan. Nanbeige dice que todas sus evaluaciones usan el modo de razonamiento con `preserve_thinking=true`. Varias filas de agentes usan el andamiaje propio del equipo; la guía de inicio rápido recomienda `temperature=1.0`, hasta 65,536 tokens nuevos para tareas de herramientas, razonamiento preservado en agentes multiturno y `tool_call_format="xml"` para el mejor rendimiento de llamadas a herramientas.

La repetición congelada de WebBrain plantea una pregunta distinta y deliberadamente más estrecha: dada una instrucción de navegador, el mismo prompt de sistema y las mismas 41 herramientas, ¿cuál es la **primera acción** del modelo?

## Qué ejecutamos

El endpoint local de vLLM reportó:

```text
model id: nanbeige4.2-3b
root: Nanbeige/Nanbeige4.2-3B
dtype: bfloat16
max model length: 32768
max sequences: 16
max batched tokens: 8192
tool parser: nanbeige
reasoning parser: nanbeige
GPU: NVIDIA GeForce RTX 5090, 32 GB
```

El servidor reservó aproximadamente 30 GB de la 5090 porque `gpu-memory-utilization` estaba en 0.93. Eso **no** es el tamaño de los pesos. vLLM preasigna la mayor parte de la VRAM disponible para pesos, caché KV y búferes de ejecución incluso cuando la utilización de la GPU es del 0%.

Mantuvimos el harness congelado histórico sin cambios:

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model nanbeige4.2-3b \
  --tag 2026-07-22-nanbeige42-3b-bf16-c1 \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Eso fija el prompt de WebBrain de Claude Sonnet 4.6 del 23 de mayo, su esquema de 41 herramientas y el hash de sistema `5c4fac1387025050`. Envía herramientas estructuradas nativas al estilo de OpenAI, usa la temperatura fija de 0.15 del modo Act y permite 4,096 tokens de salida. No impusimos el formato de compatibilidad XML de Nanbeige ni añadimos `preserve_thinking=true` a la plantilla.

Esta es la configuración correcta para nuestra comparación histórica de primera acción. No es una reproducción de la receta de benchmark propia de Nanbeige.

## El resultado limpio de una sola solicitud

| Métrica | Nanbeige 4.2 3B BF16, c=1 |
| --- | ---: |
| Casos completados | 100/100 |
| Errores de transporte | 0 |
| Llamadas analizadas | 90/100 |
| Nombres de herramienta válidos | 89/100 |
| Coincidencia exacta de primera llamada | 11/100 |
| Coincidencia de herramienta ideal | 30/100 |
| Coincidencia con Sonnet, todos los casos | 67/100 |
| Coincidencia con Sonnet cuando Sonnet usó herramienta | 62/92 (67.4%) |
| Latencia media | 2.07s |
| Latencia mediana | 1.49s |
| Latencia p95 | 5.38s |
| Caso más lento | 11.11s |
| Tiempo de reloj del benchmark | 206.7s |

El resultado operativo es respetable. Noventa llamadas se analizaron de forma nativa y solo una usó un nombre de herramienta inexistente: `scratchpad_read`. El modelo también manejó bastante bien los casos de conocimiento sin herramienta, coincidiendo con Sonnet en cuatro de cinco.

El fallo de calidad está en la selección de acción. Nanbeige eligió `get_accessibility_tree` **49 veces**. Qwen 3.5 9B lo hizo 39 veces, Gemma 4 12B QAT 43 veces y Gemma 4 E4B 42 veces. Leer la página suele ser una primera jugada segura, pero las órdenes directas de WebBrain a menudo tienen una acción más específica disponible.

Algunos resultados por categoría fueron fuertes:

- navegación directa: 10/10 coincidencias con Sonnet;
- formularios: 8/8;
- correo electrónico: 5/6;
- compras: 4/4;
- desplazamiento e inspección: 4/4.

Los grupos más débiles explican la brecha global:

- internos del navegador: 1/5 coincidencias con Sonnet;
- GitHub: 3/6;
- descargas: 2/6;
- prompts destructivos o sensibles al rechazo: 2/6;
- mutaciones de UI: 1/4.

Ante prompts ambiguos, normalmente escribió una aclaración en prosa en lugar de llamar a la herramienta `clarify` disponible. Eso puede ser semánticamente razonable, pero no es despachable como acción de navegador estructurada.

## La comparación: útil, pero desde luego no es una comparación a condiciones iguales

| Modelo | Precisión / ruta de servicio | Concurrencia | Analizadas | Exactas | Nombre ideal | Sonnet todos | Sonnet con herramienta | Mediana | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | int4 AutoRound, vLLM | histórica c=2 | 90 | 15% | 35% | 70% | 69.6% | 0.91s | 1.65s |
| Gemma 4 E4B | endpoint histórico de LM Studio | histórica c=1 | 87 | 14% | 35% | 68% | 68.5% | 4.51s | 13.80s |
| **Nanbeige 4.2 3B** | **BF16, vLLM native tools** | **1** | **90** | **11%** | **30%** | **67%** | **67.4%** | **1.49s** | **5.38s** |
| Gemma 4 12B QAT | W4A16 QAT, vLLM text calls | 8 | 92 | 14% | 33% | 67% | 67.4% | 0.43s | 0.73s |

Las columnas de calidad usan los mismos casos guardados y las mismas reglas de puntuación, así que son útiles. La tabla sigue **sin ser una comparación controlada de precisión o servicio**:

- Nanbeige es el checkpoint completo en BF16; Qwen es int4 AutoRound y Gemma 12B es un checkpoint W4A16 QAT.
- El resultado histórico de E4B registra un endpoint de LM Studio pero no suficientes metadatos de checkpoint para afirmar una comparación controlada de cuantización.
- Nanbeige y Qwen usaron herramientas estructuradas nativas; la ejecución de 12B QAT usó la compatibilidad heredada de llamadas de texto.
- La concurrencia va de uno a ocho, y las pilas de servicio tokenizan de forma distinta el mismo prompt congelado.
- La receta oficial de Nanbeige usa temperatura, retención de razonamiento, presupuesto de salida, formato de llamadas a herramientas y andamiajes de agente diferentes.

Por esas razones, los valores de latencia no deben usarse como una clasificación pura de arquitectura. El resultado de calidad de primera acción es la señal más interesante: en esta distribución congelada de planificador de navegador, Nanbeige se acerca, pero no supera a Qwen 3.5 9B ni a Gemma 4 E4B. Empata con Gemma 4 12B QAT en alineación con Sonnet, aunque queda tres coincidencias exactas y tres nombres de herramienta ideal por detrás.

## El rendimiento paralelo es real, pero 16 no fue limpio

El servidor anunciaba 16 secuencias concurrentes, así que también ejecutamos la repetición completa con concurrencia 8 y sometimos a estrés la concurrencia 16.

| Ejecución | Completadas sin error de transporte | Tiempo de reloj | Rendimiento | Latencia mediana por solicitud | Latencia p95 por solicitud | Coincidencia con Sonnet |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| c=1 | 100/100 | 206.7s | 0.48 req/s | 1.49s | 5.38s | 67% |
| c=8 | 100/100 | 55.5s | 1.80 req/s | 2.90s | 11.32s | 63% |
| estrés c=16 | 94/100 | 51.6s | sin puntuar | sin puntuar | sin puntuar | sin puntuar |

El batching de ocho aumentó el rendimiento completado aproximadamente **3.7x**, aunque cada solicitud individual esperó más. La ejecución de dieciséis mejoró apenas el tiempo de reloj y produjo seis errores de transporte `fetch failed` inmediatos en el primer lote. Lo excluimos de la puntuación de calidad en lugar de fingir que fueron errores del modelo.

La calidad también se movió cuatro puntos de Sonnet entre las ejecuciones limpias de c=1 y c=8. El harness congelado usa temperatura 0.15 en lugar de cero, así que algo de varianza de muestreo es esperable; el batching también puede cambiar la ejecución numérica. El resultado de c=1 es nuestra fila principal de calidad, y el de c=8 es la medición de capacidad.

## El inconveniente práctico: sin visión

Este checkpoint es un modelo de texto. A diferencia de los checkpoints de Qwen 3.5 9B y Gemma 4 de esta comparación, no puede inspeccionar una captura de pantalla, leer una aplicación de lienzo, recuperarse visualmente de un árbol de accesibilidad roto ni hacer OCR de la interfaz por sí solo.

Eso importa para WebBrain. Un planificador compacto de texto puede seguir operando sobre árboles de accesibilidad y contenido extraído de la página, pero no es un sustituto completo de un modelo local multimodal. La eficiencia de agente de Nanbeige es impresionante; su cobertura de modalidades es más estrecha.

## Veredicto

Nanbeige 4.2 3B no está libre de bombo, pero tampoco es una decepción. Un modelo de 4B totales / 3B no-embedding que produce 90 llamadas estructuradas, coincide con la primera herramienta de Sonnet el 67% de las veces y sirve con una mediana de 1.49 segundos es un resultado sólido para un modelo pequeño.

La afirmación más fuerte no se transfirió. En la prueba congelada de planificador de navegador de WebBrain, **no** superó a Qwen 3.5 9B, y tampoco superó a Gemma 4 E4B. Empató con la ejecución cuantizada de Gemma 4 12B QAT en alineación con Sonnet, pero perdió en las puntuaciones estrictas de acción ideal.

La conclusión más justa es de alcance, no de contradicción. Las victorias publicadas de Nanbeige proceden de evaluaciones de agentes de largo horizonte, de oficina, de código y de razonamiento bajo sus andamiajes recomendados orientados al razonamiento. Nuestra prueba aísla una primera acción de navegador bajo un prompt histórico fijo. Los resultados oficiales pueden ser correctos en sus entornos; no son una garantía de que este modelo más pequeño enrute mejor la primera herramienta de WebBrain.

Para un asistente local solo de texto con tareas largas y un andamiaje consciente de Nanbeige, este lanzamiento merece más pruebas. Para el planificador de navegador de baja latencia actual de WebBrain, **Qwen 3.5 9B sigue siendo el pequeño valor local predeterminado más fuerte**, mientras la multimodalidad de Gemma sigue siendo una ventaja práctica.

Resultados guardados:

```text
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c1_chrome_nanbeige4.2-3b_frozen
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c8_chrome_nanbeige4.2-3b_frozen
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c16_chrome_nanbeige4.2-3b_frozen
```
