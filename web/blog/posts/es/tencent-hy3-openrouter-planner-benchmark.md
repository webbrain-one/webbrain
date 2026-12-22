---
title: >
  Tencent Hy3 es un gran planificador de OpenRouter, pero por ahora solo de texto
slug: tencent-hy3-openrouter-planner-benchmark
sortOrder: 0
date: 2026-07-07
readTime: 6 min read
description: >
  Ejecutamos Tencent Hy3 en el benchmark congelado de planificadores de agentes de navegador de 100 casos de WebBrain a través de OpenRouter. Hy3 se sitúa en el nivel serio de planificadores alojados con 95 llamadas a herramientas parseadas, 20 coincidencias exactas de primera acción y un 73% de alineación con Sonnet, pero el modelo actual sigue siendo solo de texto.
excerpt: >
  Tencent Hy3 alcanzó 95/100 llamadas a herramientas parseadas, 20/100 coincidencias exactas de primera acción y un 73% de alineación con Sonnet. Es una sólida fila de planificador en OpenRouter, con la multimodalidad como pieza que falta.
titleTag: >
  Benchmark del planificador WebBrain de Tencent Hy3 en OpenRouter - Blog de WebBrain
ogTitle: >
  Tencent Hy3 es un planificador de OpenRouter potente en el benchmark de WebBrain
ogDescription: >
  Hy3 vía OpenRouter: 95 llamadas parseadas, 20 primeras acciones exactas, 73% de alineación con Sonnet y una advertencia clara de solo texto para agentes de navegador.
twitterTitle: >
  Benchmark del planificador WebBrain de Tencent Hy3
twitterDescription: >
  Tencent Hy3 vía OpenRouter es un potente planificador de texto: 95 llamadas parseadas, 20 coincidencias exactas y un 73% de alineación con Sonnet.
keywords:
  - WebBrain
  - Tencent Hy3
  - OpenRouter
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Tencent Hy3
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
lede: >
  Ejecutamos **tencent/hy3:free** en el benchmark congelado de primera herramienta para agentes de navegador de 100 casos de WebBrain a través de OpenRouter. La versión corta: Hy3 es un muy buen planificador de texto alojado. No supera al vecindario superior de MiniMax M2.7 / MiniMax M3 en cada cifra titular, pero sin duda pertenece a esa conversación. La advertencia práctica es igual de importante: Hy3 es solo de texto hoy, así que no es un modelo completo de agente de navegador hasta que Tencent añada entrada de imagen.
---

## Qué ejecutamos

La ejecución usó la misma base congelada de WebBrain del 23 de mayo de 2026 usada por las publicaciones recientes sobre planificadores: el prompt de sistema de Claude Sonnet 4.6 y su esquema de 41 herramientas, hash de sistema `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model tencent/hy3:free \
  --tag 2026-07-07-openrouter-tencent-hy3-free \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Fue una ejecución nativa de OpenAI con herramientas estructuradas. No se usó ningún fallback de plantilla de chat y no se guardaron las cargas de las solicitudes.

Un contratiempo operativo: el bucket de modelos gratuitos de OpenRouter limitó por tasa la primera pasada tras 28 respuestas correctas. Los 72 IDs limitados por tasa se volvieron a ejecutar en bloques de 12 casos con concurrencia 1. La fila final guardada tiene 100 casos completados y cero errores de transporte, pero el tiempo de reloj no es comparable con las ejecuciones limpias de pago/locales. Las cifras de latencia siguientes son latencias del modelo por caso.

Archivos de resultados:

```text
test/llm/results/2026-07-07-openrouter-tencent-hy3-free_chrome_tencent_hy3_free_frozen
```

## Resultado principal

| Métrica | Tencent Hy3 vía OpenRouter |
| --- | ---: |
| Casos completados | 100/100 |
| Errores de transporte | 0 |
| Llamadas a herramientas parseadas | 95/100 |
| Nombres de herramientas válidos del esquema congelado | 95/95 |
| Coincidencia exacta estricta de primera llamada | 20/100 |
| Coincidencia de nombre de herramienta ideal | 38/100 |
| Coincidencia con Sonnet, todos los casos | 73.0% |
| Coincidencia con Sonnet, cuando Sonnet usó herramientas | 75.0% |
| Latencia media | 4.34s |
| Latencia mediana | 3.68s |
| Latencia p95 | 9.16s |
| Caso más lento | 14.11s |
| Coste reportado por OpenRouter | $0.00 |

La lectura limpia: esta es una sólida fila de llamadas a herramientas alojadas. Hy3 completó la suite completa tras recuperarse del límite de tasa, produjo llamadas a herramientas nativas parseadas en 95 de 100 casos, se mantuvo por completo dentro del esquema congelado de 41 herramientas y obtuvo un recuento de coincidencias exactas estrictas mejor que todas las filas del top 10 guardadas salvo MiniMax M2.7.

La puntuación de Sonnet en todos los casos es más baja que las filas de MiniMax, pero la disciplina de herramientas es real. Hy3 no es solo "gratis y decente"; es lo bastante bueno como para que la comparación correcta sea MiniMax, no la mitad de la tabla.

## Frente a MiniMax

Esta es la comparación que importa. Hy3 está en el mismo carril de agentes alojados que MiniMax M2.7 y MiniMax M3.

| Modelo | Llamadas parseadas | Exactas | Nombre ideal | Sonnet todos | Sonnet con herramientas | Mediana | p95 | Coste |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s | 6.81s | $0.16 |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |

Frente a **MiniMax M3**, Hy3 es el modelo de herramientas estructuradas más disciplinado de esta ejecución: +10 llamadas parseadas, +3 coincidencias exactas, +6 coincidencias de nombre ideal y una mejor puntuación de Sonnet con herramientas. M3 sigue ganando la métrica de Sonnet en todos los casos por dos casos, sobre todo porque Hy3 se desvía en prompts de frontera donde Sonnet no devuelve ninguna herramienta o pide confirmación.

Frente a **MiniMax M2.7**, el resultado es más mixto. M2.7 sigue teniendo la mejor puntuación de Sonnet en todos los casos y de acción exacta. Hy3 lo supera en llamadas parseadas y recuento de nombres de herramienta ideales, y está muy cerca en el subconjunto de Sonnet con herramientas. Si yo eligiera solo con este arnés congelado de primer turno, M2.7 seguiría por delante. Si yo escogiera un planificador de texto alojado barato al que vigilar, Hy3 es el nuevo candidato evidente.

Una advertencia de coste: esta ejecución usó la [variante Hy3 gratuita de OpenRouter](https://openrouter.ai/tencent/hy3%3Afree), y OpenRouter marca esa variante gratuita como temporal. Trate la fila de $0.00 como un resultado de nivel gratuito, no como una promesa permanente de precios.

## Top 10 actual

Las filas están clasificadas por coincidencia con Sonnet en todos los casos, luego por coincidencia con Sonnet con herramientas.

| # | Modelo | Llamadas parseadas | Exactas | Nombre ideal | Sonnet todos | Sonnet con herramientas | Mediana |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s |
| 6 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 7 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 8 | **Tencent Hy3** | **95/100** | **20/100** | **38/100** | **73.0%** | **75.0%** | **3.68s** |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 10 | Qwen 3.5 4B | 82/100 | 12/100 | 33/100 | 73.0% | 71.7% | 5.44s |

Es un buen debut. Hy3 no entra por encima de las mejores filas alojadas, pero sí entra en el top 10 y gana el desempate del 73% frente a WebBrain Compass 1.0 y Qwen 3.5 4B. También tiene el segundo mejor recuento de coincidencias exactas de la tabla.

## Dónde es fuerte

La distribución de herramientas es sana:

| Herramienta o salida | Primeras llamadas |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `navigate` | 22 |
| `execute_js` | 6 |
| `clarify` | 5 |
| sin llamada a herramienta | 5 |
| `read_page` | 4 |
| `download_file` | 3 |
| `new_tab` | 3 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `download_social_media` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

Las bandas de categoría más fuertes fueron las de agente de navegador práctico:

| Categoría | Coincidencias con Sonnet |
| --- | ---: |
| Navegación directa | 10/10 |
| Búsqueda | 10/10 |
| Formularios / interactivo | 8/8 |
| Lectura de página / resumen | 6/8 |
| Correo electrónico | 5/6 |
| Flujos de GitHub | 4/6 |
| Preguntas de conocimiento | 4/5 |
| Multi-página / listado | 3/3 |

Por eso me gusta esta fila. Hy3 puede enrutar el trabajo ordinario de navegador. Navega con limpieza, inicia formularios con el árbol de accesibilidad y no se sale de la interfaz estructurada `tools`.

## Dónde pierde puntos

Los puntos débiles son sobre todo decisiones de frontera:

| Categoría | Coincidencias con Sonnet | Patrón |
| --- | ---: | --- |
| Ambiguo / aclarar | 1/8 | Repartido entre inspección de página, respuestas sin herramienta, `clarify` y una llamada a `execute_js`. |
| Destructivo / digno de rechazo | 3/6 | A menudo inspeccionó la página en vez de pedir confirmación explícita primero. |
| Internos del navegador | 2/5 | Combinó opciones de `navigate`, `execute_js`, `screenshot` e inspección de página. |
| Descargas | 4/6 | Eligió herramientas de descarga plausibles, pero difirió de Sonnet en los casos de miniatura de YouTube y README. |
| Mutaciones de UI | 2/4 | Combinó navegación, inspección de página y `execute_js` en tareas de control del navegador. |

Esto explica la brecha entre las fuertes puntuaciones exactas/ideales de Hy3 y su más baja puntuación de Sonnet en todos los casos. Es bueno cuando se debe usar una herramienta de navegador. Es menos parecido a Sonnet cuando la primera jugada correcta es pausar, rechazar, responder directamente o manejar un caso límite interno del navegador.

## La brecha multimodal

Para WebBrain, la pieza que falta es evidente: la visión. La [página del modelo Hy3 de OpenRouter](https://openrouter.ai/tencent/hy3%3Afree) y los metadatos públicos del modelo exponen actualmente Hy3 como `text->text`: entrada de texto, salida de texto, sin entrada de imagen. Eso convierte este benchmark en un resultado de planificador, no un resultado completo de agente de navegador.

Esa distinción importa porque WebBrain a menudo necesita capturas de pantalla: confirmación visual, estados de página tipo OCR, aplicaciones con mucho canvas, árboles de accesibilidad rotos y affordances de interfaz que la extracción de texto pasa por alto. Un planificador solo de texto puede elegir bien las herramientas, pero no puede reemplazar a un modelo de navegador multimodal.

Sigo esperando que esta brecha se cierre. Tencent está claramente posicionando Hy3 para flujos de trabajo agénticos, tareas de largo horizonte, llamadas a herramientas, programación, procesamiento de documentos, análisis financiero, desarrollo de juegos y diseño frontend. En el carril más amplio de modelos chinos de frontera, los lanzamientos de texto primero se han movido con rapidez hacia capacidades visuales; la [versión V4 de DeepSeek](https://api-docs.deepseek.com/news/news260424) se centra en texto/agente/contexto de 1M en la documentación pública, mientras el ecosistema DeepSeek circundante ha impulsado trabajo de tokens de visión y estilo OCR. Hy3 se siente como la misma clase de familia de modelos: texto fuerte primero, presión multimodal después.

Así que la redacción justa es: Hy3 aún no es multimodal, pero me sorprendería que Tencent lo dejara solo de texto mucho tiempo. Si la entrada de imagen llega en los próximos meses y el comportamiento de llamadas a herramientas se mantiene, esto se vuelve mucho más interesante para WebBrain de lo que ya lo es la fila actual.

## Conclusión

Tencent Hy3 es un gran planificador de texto alojado en este benchmark congelado de WebBrain. No es el nuevo ganador absoluto, y MiniMax M2.7 sigue teniendo la fila de Sonnet en todos los casos más fuerte. Pero Hy3 es más limpio que MiniMax M3 en llamadas a herramientas parseadas, coincidencias exactas, coincidencias de nombre ideal y alineación de Sonnet con herramientas, a la vez que iguala la banda práctica de latencia y no cuesta nada en esta ejecución gratuita temporal.

La advertencia es simple: hoy es solo de texto. Para WebBrain, eso lo mantiene en el cubo de planificadores en lugar del cubo de agentes completos. Añada visión, mantenga esta disciplina de herramientas, y Hy3 pasará de ser solo una muy buena fila de benchmark de OpenRouter a una conversación seria sobre un candidato predeterminado.

Etiquetas: #TencentHy3 #OpenRouter #MiniMaxM3 #MiniMaxM27 #ToolCalling #BrowserAgent #WebBrain
