---
title: >
  MiniMax M3 y WebBrain Compass 1.0 entran en el benchmark congelado del planificador de WebBrain
slug: minimax-m3-webbrain-cloud-tool-calling
sortOrder: -10
date: 2026-06-21
readTime: 6 min read
description: >
  Ejecutamos MiniMax M3 a través de OpenRouter y WebBrain Compass 1.0 a través de api.webbrain.one contra el benchmark congelado de la primera herramienta del agente de navegador de WebBrain, de 100 casos, y luego actualizamos la tabla comparativa de Sonnet 4.6.
excerpt: >
  MiniMax M3 quedó en un 75% de alineación de primera herramienta con Sonnet, por debajo de la ejecución anterior de MiniMax M2.7. WebBrain Compass 1.0 alcanzó un 73% de alineación con un coste de ejecución mucho menor, pero con mayor latencia en esta ruta de prueba.
titleTag: >
  MiniMax M3 y WebBrain Compass 1.0 benchmark del planificador de WebBrain - Blog de WebBrain
ogTitle: >
  MiniMax M3 y WebBrain Compass 1.0 en el banco de pruebas congelado del planificador de WebBrain
ogDescription: >
  Dos nuevas ejecuciones hospedadas compatibles con OpenAI se suman al benchmark de primera herramienta de WebBrain: MiniMax M3 vía OpenRouter y WebBrain Compass 1.0 vía api.webbrain.one.
twitterTitle: >
  Benchmark del planificador de MiniMax M3 y WebBrain Compass 1.0
twitterDescription: >
  MiniMax M3: 75% de alineación con Sonnet. WebBrain Compass 1.0: 73%. El mismo banco congelado de 41 herramientas de WebBrain.
keywords:
  - WebBrain
  - MiniMax M3
  - WebBrain Compass
  - OpenRouter
  - browser agent
  - tool calling
  - Claude Sonnet
  - LLM benchmark
tags:
  - MiniMax M3
  - WebBrain Compass
  - Claude Sonnet
lede: >
  Añadimos dos ejecuciones hospedadas compatibles con OpenAI del planificador al benchmark congelado de primera herramienta de WebBrain: **minimax/minimax-m3** a través de OpenRouter y **webbrain-cloud 1.0** a través de `https://api.webbrain.one/v1`. La sorpresa es que MiniMax M3 no supera el resultado anterior de MiniMax M2.7 en este banco de pruebas. WebBrain Compass queda justo detrás de M3 en alineación con Sonnet, cuesta mucho menos para la repetición, pero fue mucho más lento en esta ruta de endpoint.
---

## Qué ejecutamos

Ambas ejecuciones usaron los mismos 100 prompts de una sola vuelta del agente de navegador y la misma línea base congelada que usamos para resultados comparables del planificador:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model minimax/minimax-m3 \
  --tag 2026-06-21-openrouter-minimax-m3 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json

node test/llm/run-llamacpp.mjs \
  --base https://api.webbrain.one/v1 \
  --model "webbrain-cloud 1.0" \
  --tag 2026-06-21-webbrain-cloud-final \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

El ancla de compatibilidad es el prompt congelado de WebBrain de Sonnet 4.6 del 23 de mayo de 2026 y el esquema de 41 herramientas, con hash de sistema `5c4fac1387025050`. Ambos endpoints hospedados admiten herramientas estructuradas nativas de OpenAI, así que las ejecuciones publicadas usaron el antiguo conjunto de herramientas congelado como `tools` nativas, no el fallback de llamada de texto que usamos para los experimentos de compatibilidad de plantillas de chat locales.

Archivos de resultados:

```text
test/llm/results/2026-06-21-openrouter-minimax-m3_chrome_minimax_minimax-m3_frozen
test/llm/results/2026-06-21-webbrain-cloud-final_chrome_webbrain-cloud_1.0_frozen
```

## Resultados destacados

| Métrica | MiniMax M3 vía OpenRouter | WebBrain Compass 1.0 |
| --- | ---: | ---: |
| Casos completados | 100/100 | 100/100 |
| Errores de transporte | 0 | 0 |
| Llamadas a herramientas parseadas | 85/100 | 90/100 |
| Coincidencia exacta estricta de la primera llamada | 17/100 | 16/100 |
| Coincidencia de nombre de herramienta vs ideal | 32/100 | 35/100 |
| Coincidencia con Sonnet, todos los casos | 75.0% | 73.0% |
| Coincidencia con Sonnet, cuando Sonnet usó una herramienta | 73.9% | 72.8% |
| Latencia mediana | 3.1s | 8.8s |
| Latencia p95 | 8.2s | 47.1s |
| Tiempo total de reloj | 214s con concurrencia 2 | 1,388s con concurrencia 1 |
| Coste reportado de la ejecución | $1.06 | $0.12 |

La lectura limpia: MiniMax M3 es un planificador hospedado sólido, pero no es una mejora sobre nuestro resultado guardado de MiniMax M2.7 para este benchmark específico de primera herramienta. WebBrain Compass 1.0 es ligeramente más débil en alineación con Sonnet, pero resulta más barato en los campos de uso reportados y produjo más llamadas a herramientas parseadas.

La latencia necesita una salvedad. MiniMax M3 se ejecutó con concurrencia 2, igual que la ejecución anterior al estilo OpenRouter. WebBrain Compass tuvo que ejecutarse con concurrencia 1; un intento con concurrencia 2 produjo fallos de transporte desde este entorno. Así que compare directamente la latencia mediana por caso, pero trate el tiempo de reloj como específico de la ruta del endpoint.

## MiniMax M3 frente a MiniMax M2.7

Esta es la comparación que más me importaba.

| Modelo | Llamadas parseadas | Exacta | Nombre | Sonnet todos | Sonnet con herramienta | Mediana | Coste |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 77.0% | 76.1% | 3.1s | $0.16 |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |

M3 no sufrió una regresión catastrófica. Sigue alineándose con Sonnet mejor que la mayoría de las ejecuciones locales. Pero el resultado anterior de M2.7 sigue siendo más fuerte en cada métrica de calidad que publicamos aquí: más llamadas a herramientas parseadas, más primeras acciones exactas, mayor coincidencia de nombres de herramientas y mejor alineación con Sonnet. M3 también reportó un coste mucho mayor para esta repetición.

Eso no significa que M3 sea el modelo más débil en general. Este es un banco de pruebas estrecho de enrutamiento de primera herramienta para agentes de navegador, congelado sobre un esquema antiguo de WebBrain. Sí significa que no deberíamos sustituir M2.7 por M3 en silencio en la tabla del planificador solo porque el nombre del modelo sea más nuevo.

## WebBrain Compass 1.0

WebBrain Compass 1.0 quedó justo por debajo de MiniMax M3 en alineación con Sonnet:

| Modelo | Llamadas parseadas | Exacta | Nombre | Sonnet todos | Sonnet con herramienta | Mediana | Coste |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |
| WebBrain Compass 1.0 | 90/100 | 16% | 35% | 73.0% | 72.8% | 8.8s | $0.12 |

El perfil es distinto. WebBrain Compass produjo más llamadas a herramientas y una puntuación de nombre de herramienta ideal ligeramente mejor que M3, pero se alineó menos a menudo con las elecciones de primera herramienta de Sonnet y tuvo una latencia mucho mayor en esta ejecución. También reportó un coste mucho menor para la repetición de 100 casos.

Para uso de producto, este es un perfil de nube predeterminado razonable: barato, compatible con OpenAI, capaz de usar herramientas de forma nativa y lo bastante cerca del nivel superior de planificadores hospedados como para ser útil. En el ranking del benchmark, queda por debajo de MiniMax M3 y por encima de la fila de Qwen 3.5 4B en la puntuación de Sonnet de todos los casos.

## Comparación actualizada de Sonnet 4.6

Esta tabla usa la ejecución guardada de Claude Sonnet 4.6 como referencia de primera herramienta. "Coincidencia total" cuenta los 100 prompts. "Coincidencia cuando Sonnet usó una herramienta" cuenta solo los 92 prompts en los que Sonnet emitió una llamada a herramienta. "Exacta" y "Nombre" son la repetición más estricta contra `expected/NNN.json`, no contra la referencia de Sonnet.

| # | Modelo | Coincidencia total | Coincidencia cuando Sonnet usó una herramienta | Tasa de llamadas a herramientas | Tasa de nombres válidos | Exacta | Nombre | Mediana |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ref | Claude Sonnet 4.6 | 100.0% | 100.0% | 92% | 92% | 19% | 41% | 2.8s |
| 1 | Gemma 4 31B QAT w4a16 | 77.0% | 78.3% | 95% | 95% | 19% | 37% | 0.55s |
| 2 | Qwen 3.6 27B | 77.0% | 77.2% | 92% | 92% | 18% | 37% | 10.2s |
| 3 | MiniMax M2.7 | 77.0% | 76.1% | 88% | 88% | 23% | 36% | 3.1s |
| 4 | MiniMax M3 | 75.0% | 73.9% | 85% | 85% | 17% | 32% | 3.1s |
| 5 | Intel Gemma 4 31B int4 AutoRound | 74.0% | 72.8% | 88% | 88% | 14% | 34% | 0.63s |
| 6 | WebBrain Compass 1.0 | 73.0% | 72.8% | 90% | 90% | 16% | 35% | 8.8s |
| 7 | Qwen 3.5 4B | 73.0% | 71.7% | 82% | 82% | 12% | 33% | 5.5s |
| 8 | Gemma 4 26B-A4B | 71.0% | 70.7% | 87% | 87% | 13% | 30% | 1.4s |
| 9 | Qwen 3.6 35B-A3B | 70.0% | 70.7% | 90% | 90% | 18% | 38% | 10.3s |
| 10 | Qwen 3.5 9B | 70.0% | 69.6% | 90% | 90% | 15% | 35% | 0.91s |
| 11 | Gemma 4 E4B | 68.0% | 68.5% | 87% | 87% | 14% | 35% | 4.5s |
| 12 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 93% | 16% | 36% | 2.6s |
| 13 | Gemma 4 12B QAT w4a16 | 67.0% | 67.4% | 92% | 92% | 14% | 33% | 0.43s |
| 14 | DiffusionGemma 26B-A4B | 67.0% | 64.1% | 79% | 79% | 10% | 26% | 0.35s |
| 15 | Gemma 4 E2B | 63.0% | 60.9% | 76% | 76% | 12% | 31% | 4s |
| 16 | Gemma 4 12B Coder Fable5 Composer 2.5 | 61.0% | 62.0% | 94% | 94% | 9% | 26% | 1.9s |
| 17 | Cohere North-Mini-Code 1.0 | 59.0% | 58.7% | 93% | 93% | 9% | 24% | 3.2s |
| 18 | Browser-Use Qwen 30B-A3B Q4 | 43.0% | 45.7% | 93% | 88% | 12% | 35% | 0.48s |
| 19 | LFM 2.5 | 40.0% | 38.0% | 83% | 83% | 4% | 23% | 6s |
| 20 | Qwen 3.5 0.8B | 37.0% | 34.8% | 90% | 90% | 7% | 15% | 0.45s |
| 21 | Qwen 3.5 2B | 36.0% | 34.8% | 89% | 89% | 4% | 7% | 0.78s |
| 22 | VibeThinker 3B BF16 | 33.0% | 32.6% | 84% | 83% | 2% | 19% | 5s |
| 23 | Molmo2 8B | 8.0% | 0.0% | 2% | 1% | 0% | 0% | 1.7s |

La parte superior de la tabla se está llenando, pero la conclusión no cambió. El mejor resultado guardado de alineación con Sonnet sigue siendo el grupo de Gemma 4 31B QAT / Qwen 3.6 27B / MiniMax M2.7. MiniMax M3 se incorpora justo por debajo de ese grupo. Como M3 es aproximadamente el doble de grande que M2.7, ese resultado es difícil de justificar para este trabajo: más grande, más caro y más débil en la ejecución congelada del planificador no es un intercambio que valga la pena.

WebBrain Compass 1.0 queda una fila más abajo, pero aquí es la historia de producto más útil. Es un buen recién llegado con un nivel gratuito, y ofrece a la gente una ruta de WebBrain funcional cuando no tienen un LLM local listo. También debería seguir mejorando a medida que ajustemos las optimizaciones del lado del navegador en torno a la ruta hospedada.

## Qué cambia

Para el enrutamiento de planificadores hospedados, mantendría MiniMax M2.7 en la tabla por delante de MiniMax M3 hasta que M3 gane una repetición con un prompt más nuevo o un formato de herramientas distinto. M3 es bueno, pero el resultado congelado de WebBrain no justifica un cambio de modelo predeterminado, sobre todo cuando el modelo nuevo es aproximadamente el doble de grande.

Para WebBrain Compass, el resultado es más orientado al producto que al ranking. Pasó limpiamente la antigua interfaz estructurada de herramientas, completó los 100 casos sin errores de transporte en la ejecución final y se mantuvo cerca del nivel hospedado de MiniMax en alineación con Sonnet. La latencia necesita trabajo en el endpoint, pero la forma de coste/calidad es utilizable, y el nivel gratuito lo convierte en un predeterminado práctico para quien quiera probar WebBrain antes de configurar un modelo local.

La siguiente prueba justa es el prompt y el esquema de herramientas de producción actual, no el congelado del 23 de mayo. La ejecución congelada responde a "¿cómo se compara con nuestras filas históricas?". La ejecución con esquema en vivo responde a "¿a qué debería enrutar WebBrain hoy?".

Tags: #MiniMaxM3 #WebBrainCloud #OpenRouter #ToolCalling #BrowserAgent #LLMBenchmark
