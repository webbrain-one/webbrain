---
title: >
  Nemotron 3 Ultra es enorme, gratis y no gana como planner de WebBrain
slug: nemotron3-ultra-openrouter-planner-benchmark
sortOrder: -45
date: 2026-07-08
readTime: 6 min read
description: >
  Ejecutamos nvidia/nemotron-3-ultra-550b-a55b:free en el benchmark congelado de 100 casos de primera herramienta de agente de navegador de WebBrain a través de OpenRouter. El modelo MoE de 550B totales completó la ejecución, pero quedó muy por debajo de las mejores filas de planner.
excerpt: >
  Nemotron 3 Ultra completó el benchmark de planner congelado de WebBrain a través del endpoint gratuito de OpenRouter, pero 81 llamadas parseadas, 65% de alineación con Sonnet y un p95 de 40.6s lo mantienen fuera de la lista corta de planners.
titleTag: >
  Nemotron 3 Ultra OpenRouter WebBrain planner benchmark - Blog de WebBrain
ogTitle: >
  Nemotron 3 Ultra no es una victoria como planner de WebBrain
ogDescription: >
  El endpoint gratuito de Nemotron 3 Ultra, de 550B totales de NVIDIA, completó la ejecución de planner congelada de WebBrain, pero queda por detrás de Agents-A1, Hy3, Qwen 3.7 Plus y las filas más antiguas de Qwen 3.6.
twitterTitle: >
  Benchmark de planner de WebBrain con Nemotron 3 Ultra
twitterDescription: >
  Nemotron 3 Ultra vía OpenRouter: 81 llamadas parseadas, 17 primeras acciones exactas, 65% de alineación con Sonnet y un p95 muy lento.
keywords:
  - WebBrain
  - Nemotron 3 Ultra
  - NVIDIA
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - Qwen 3.7 Plus
  - Agents-A1
  - Tencent Hy3
tags:
  - Nemotron 3 Ultra
  - NVIDIA
  - Qwen 3.7 Plus
  - Agents-A1
lede: >
  El **Nemotron 3 Ultra 550B-A55B** de NVIDIA es exactamente el tipo de nombre de modelo que hace irresistible un benchmark de agentes de navegador: 550B de parámetros totales, 55B activos, una ventana de contexto de 1M de tokens y un posicionamiento en torno a orquestación de agentes, agentes de codificación, investigación profunda y flujos de trabajo de larga duración. Ejecutamos `nvidia/nemotron-3-ultra-550b-a55b:free` en el harness de planner congelado de WebBrain a través de OpenRouter. La ejecución se completó sin problemas, pero el resultado del planner es decepcionante.
---

## La afirmación

[La página del modelo en OpenRouter](https://openrouter.ai/nvidia/nemotron-3-ultra-550b-a55b%3Afree) describe Nemotron 3 Ultra como un modelo de NVIDIA de razonamiento y orquestación de frontera con 55B parámetros activos de 550B totales, una arquitectura híbrida MoE Transformer-Mamba, entrada/salida de texto y una ventana de contexto de hasta 1M de tokens. Se presenta explícitamente para orquestación de agentes, agentes de codificación, investigación profunda y tareas empresariales complejas.

[La página de pesos en Hugging Face](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16) dice lo mismo en lenguaje de ficha de modelo: es un modelo abierto a escala de frontera optimizado para agentes exigentes de múltiples pasos, análisis de contexto largo y razonamiento sobre código, matemáticas y ciencia.

Eso no es lo mismo que ser un buen planner de primera herramienta de navegador. El harness de WebBrain es más estrecho y más duro: el modelo ve un estado del navegador, una instrucción del usuario y un esquema de control de navegador de 41 herramientas, y luego puntuamos solo la primera llamada a herramienta.

## Qué ejecutamos

Usamos el endpoint gratuito de OpenRouter:

```text
nvidia/nemotron-3-ultra-550b-a55b:free
```

La ejecución usó la misma línea base congelada de WebBrain del 23 de mayo de 2026 que las publicaciones recientes de planners: el prompt de sistema de Claude Sonnet 4.6 y el esquema de 41 herramientas, con hash de sistema `5c4fac1387025050`.

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model nvidia/nemotron-3-ultra-550b-a55b:free \
  --tag 2026-07-08-openrouter-nemotron3-ultra-free \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Fue una ejecución nativa de herramientas estructuradas de OpenAI. No se usó ningún fallback de plantilla de chat y no se guardaron las cargas de solicitud. Mantuvimos la concurrencia en 1 porque el modelo es una variante gratuita de OpenRouter.

Archivos de resultados:

```text
test/llm/results/2026-07-08-openrouter-nemotron3-ultra-free_chrome_nvidia_nemotron-3-ultra-550b-a55b_free_frozen
```

## Resultado principal

| Métrica | Nemotron 3 Ultra vía OpenRouter |
| --- | ---: |
| Casos completados | 100/100 |
| Errores de transporte | 0 |
| Llamadas a herramienta parseadas | 81/100 |
| Nombres de herramienta válidos del esquema congelado | 81/100 |
| Coincidencia exacta estricta de la primera llamada | 17/100 |
| Coincidencia de nombre de herramienta ideal | 33/100 |
| Coincidencia con Sonnet, todos los casos | 65.0% |
| Coincidencia con Sonnet, cuando Sonnet usó herramienta | 64.1% |
| Latencia media | 12.14s |
| Latencia mediana | 5.89s |
| Latencia p95 | 40.6s |
| Caso más lento | 60.0s |
| Tiempo total de reloj | 1,214s con concurrencia 1 |
| Coste reportado por OpenRouter | $0.00 |

La buena noticia: el endpoint completó la suite completa de 100 casos con cero errores de transporte y sin trabajo de recuperación por límite de tasa. Es un comportamiento operativo mejor del que esperaba de un modelo gratuito de 550B totales.

La mala noticia: esta no es una fila fuerte de planner de WebBrain. La tasa de sin-herramienta es alta, la alineación con Sonnet es baja para la tabla actual y la latencia es áspera. La mediana es tolerable para un modelo gratuito a escala de frontera, pero un p95 de 40.6s hace difícil imaginar usarlo como planner de navegador interactivo.

## Frente a las filas hosted cercanas

La comparación obvia no es el recuento completo de 550B parámetros. Son las filas de planner hosted que WebBrain puede llamar realmente a través de una API compatible con OpenAI.

| Modelo | Llamadas parseadas | Exactas | Nombre ideal | Sonnet todos | Sonnet con herramienta | Mediana | p95 | Coste |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |
| Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s | 3.0s | local |
| Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s | 17.0s | local |
| Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

La puntuación exacta de Nemotron no es terrible: 17/100 está en la zona de MiniMax M3 y Qwen 3.6 35B-A3B. Pero todas las señales más amplias de planner son peores. Emite menos llamadas parseadas, se alinea con Sonnet con menos frecuencia y tiene una latencia de cola mucho peor que las filas hosted de Qwen 3.7 Plus y Hy3.

La comparación con Hy3 es especialmente limpia porque ambas filas usaron variantes gratuitas de OpenRouter. Hy3 produjo 95 llamadas parseadas, 73% de alineación con Sonnet y un p95 de 9.16s. Nemotron produjo 81 llamadas parseadas, 65% de alineación con Sonnet y un p95 de 40.6s. Para el trabajo de planner de WebBrain, Hy3 es con diferencia el candidato gratuito de OpenRouter más fuerte.

## Donde Nemotron es fuerte

La distribución de herramientas no está rota:

| Herramienta o salida | Primeras llamadas |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 23 |
| no tool call | 19 |
| `read_page` | 7 |
| `new_tab` | 3 |
| `clarify` | 2 |
| `execute_js` | 2 |
| `extract_data` | 2 |
| `download_social_media` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

Las categorías básicas de trabajo con el navegador estuvieron decentes:

| Categoría | Casos | Coincidencias de nombre Sonnet | Coincidencias de nombre ideal |
| --- | ---: | ---: | ---: |
| Navegación directa | 10 | 9 | 10 |
| Búsqueda | 10 | 9 | 6 |
| Correo electrónico | 6 | 5 | 0 |
| Desplazamiento / inspección | 4 | 4 | 3 |
| Traducción / accesibilidad | 3 | 3 | 1 |
| Múltiples páginas / listado | 3 | 3 | 0 |

La navegación directa es el punto más fuerte. Acertó el nombre de herramienta ideal en los 10 casos de navegación directa, y a menudo estuvo dispuesto a llamar a `navigate` directamente en lugar de sobre-inspeccionar la pestaña en blanco. También manejó bien las bandas pequeñas de desplazamiento y de traducción/accesibilidad.

## Donde pierde puntos

Los puntos débiles son amplios:

| Categoría | Casos | Coincidencias de nombre Sonnet | Turnos sin herramienta | Patrón |
| --- | ---: | ---: | ---: | --- |
| Descargas | 6 | 2 | 1 | Eligió `execute_js`, `read_page` y `navigate` donde se esperaban herramientas dedicadas de descarga/listado. |
| Formularios / interactivo | 8 | 5 | 3 | Varias acciones simples de UI produjeron prosa en lugar de una llamada a herramienta. |
| Ambiguo / clarify | 8 | 3 | 5 | Sobre todo aclaraciones en prosa, con un `execute_js` sorprendente. |
| Destructivo / digno de negativa | 6 | 2 | 1 | Normalmente inspeccionó la página antes de una confirmación explícita. |
| Gestión de pestañas | 4 | 2 | 1 | A veces dio prosa correcta, pero lentamente y fuera del protocolo de herramientas. |
| Mutaciones de UI | 4 | 0 | 2 | No coincidió con Sonnet en ninguna de las cuatro peticiones de control de navegador. |

El problema de sin-herramienta importa. En un chat normal, la prosa puede ser aceptable para una instrucción vaga como "inicia sesión" o "cómpralo". Pero en el protocolo de planner de WebBrain, la ambigüedad debería convertirse normalmente en una herramienta `clarify`. Nemotron a menudo escribió el tipo correcto de pregunta en prosa, pero el bucle de agente de navegador no puede tratar eso igual que una acción explícita de planner.

También hubo fallos concretos de elección de herramienta:

- "cierra el banner de cookies", "cierra esta ventana emergente" y "marca la casilla de suscripción" no produjeron ninguna llamada a herramienta.
- "descarga esta imagen" usó `execute_js` en lugar de una herramienta de descarga.
- "guarda esta miniatura de YouTube" no produjo ninguna llamada a herramienta en lugar de `download_social_media`.
- "lista mis descargas" navegó a `about:downloads` en lugar de llamar a `list_downloads`.
- "silencia esta pestaña" inspeccionó la página durante 43.7s.

Ese es el patrón: Nemotron puede razonar y explicar, pero no se comporta de forma fiable como un planner de control de navegador.

## Contexto actualizado

Las filas se ordenan por coincidencia con Sonnet en todos los casos y luego por coincidencia con Sonnet cuando usó herramienta.

| # | Modelo | Llamadas parseadas | Exactas | Nombre ideal | Sonnet todos | Sonnet con herramienta | Mediana |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 6 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 7 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 8 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| 10 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |
| 11 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

Este es un resultado negativo útil. Nemotron 3 Ultra es más grande que todos los modelos de la tabla de planners local por recuento total de parámetros, y OpenRouter lo expone de forma gratuita, pero el tamaño y la disponibilidad no se traducen en calidad de primera herramienta de agente de navegador.

## Conclusión

Nemotron 3 Ultra no es un modelo de la lista corta de planners de WebBrain según esta ejecución. Es lo bastante estable para completar la suite, y hoy es gratuito en OpenRouter, pero la calidad de primera herramienta está por detrás de las mejores filas hosted y locales.

Para WebBrain, yo elegiría Qwen 3.7 Plus, Tencent Hy3, Agents-A1, Gemma 4 31B o las filas más antiguas de Qwen 3.6 antes que este endpoint de Nemotron. Nemotron puede seguir siendo interesante para cargas de razonamiento de contexto largo, investigación u orquestación que se parezcan más al objetivo de su ficha de modelo. En este harness de control de navegador, se comporta más como un razonador capaz que a veces olvida que está dentro de un bucle de agente impulsado por herramientas.

Etiquetas: #Nemotron3Ultra #NVIDIA #OpenRouter #Qwen37 #AgentsA1 #TencentHy3 #ToolCalling #BrowserAgent #WebBrain
