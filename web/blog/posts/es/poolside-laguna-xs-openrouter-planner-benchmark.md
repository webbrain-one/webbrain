---
title: >
  Poolside Laguna XS es rápido y gratuito, pero no gana como planificador de WebBrain
slug: poolside-laguna-xs-openrouter-planner-benchmark
sortOrder: -70
date: 2026-07-10
readTime: 6 min read
description: >
  Ejecutamos poolside/laguna-xs-2.1:free en el benchmark congelado de 100 casos de la primera herramienta del agente de navegador de WebBrain, a través de OpenRouter. Es muy rápido y gratuito de llamar, pero un 65% de alineación con Sonnet, solo 6 primeras acciones exactas y nombres de herramienta mal formados lo dejan fuera de la lista corta de planificadores.
excerpt: >
  Laguna XS completó la suite congelada de planificadores de WebBrain con 92 llamadas parseadas, 89 nombres de herramienta válidos, 65% de alineación con Sonnet y una latencia mediana de 1.30s. El endpoint es rápido; la calidad como planificador no es competitiva.
titleTag: >
  Benchmark del planificador WebBrain de Poolside Laguna XS en OpenRouter - Blog de WebBrain
ogTitle: >
  Poolside Laguna XS es rápido y gratuito, pero no gana como planificador
ogDescription: >
  Laguna XS en OpenRouter es rápido y gratuito, pero su fila en el benchmark del planificador de WebBrain se queda en un 65% de alineación con Sonnet, con un comportamiento de coincidencia exacta débil y algunos nombres de herramienta mal formados.
twitterTitle: >
  Benchmark del planificador WebBrain de Poolside Laguna XS
twitterDescription: >
  Laguna XS vía OpenRouter: 92 llamadas parseadas, 89 nombres de herramienta válidos, 6 primeras acciones exactas, 65% de alineación con Sonnet y latencia mediana de 1.30s.
keywords:
  - WebBrain
  - Poolside
  - Laguna XS
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - free model
tags:
  - Poolside
  - Laguna XS
lede: >
  `poolside/laguna-xs-2.1:free` es un destino tentador de OpenRouter para WebBrain porque es gratuito, rápido y expone el tool calling nativo a través de la API compatible con OpenAI. Lo pasamos por el mismo benchmark congelado de 100 casos de la primera herramienta del agente de navegador usado en las entradas recientes sobre planificadores. El resultado es útil, pero poco halagüeño: Laguna XS es una de las filas alojadas más rápidas que hemos probado, pero cae en la banda del 65% de alineación con Sonnet y produce solo seis coincidencias exactas estrictas de la primera llamada.
---

## Qué ejecutamos

Usamos el endpoint compatible con OpenAI de OpenRouter:

```text
poolside/laguna-xs-2.1:free
```

La ejecución usó la misma base congelada de WebBrain del 23 de mayo de 2026 usada por las entradas recientes sobre planificadores: el prompt de sistema de Claude Sonnet 4.6 y su esquema de 41 herramientas, hash de sistema `5c4fac1387025050`.

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-xs-2.1:free \
  --tag 2026-07-10-openrouter-laguna-xs \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Esta fue una ejecución nativa de OpenAI con herramientas estructuradas. No se usó ningún fallback de plantilla de chat y las cargas de solicitud no se guardaron.

Un detalle operativo: el pool de modelos gratuitos de OpenRouter aplicó un límite `free-models-per-min` de 16 solicitudes por minuto. La primera pasada completa recibió 429 tras los primeros casos. Luego reanudamos los casos fallidos de uno en uno, con pausas. El conjunto de resultados por caso de abajo tiene 100 casos completados y cero errores de transporte restantes; por tanto, el tiempo de reloj no es comparable con las ejecuciones normales sin interrupciones.

Archivos de resultados:

```text
test/llm/results/2026-07-10-openrouter-laguna-xs_chrome_poolside_laguna-xs-2.1_free_frozen
```

## Resultado destacado

| Métrica | Poolside Laguna XS vía OpenRouter |
| --- | ---: |
| Casos completados | 100/100 |
| Errores de transporte tras el reintento pausado | 0 |
| Llamadas de herramienta parseadas | 92/100 |
| Nombres de herramienta válidos del esquema congelado | 89/100 |
| Nombres de herramienta mal formados | 3 |
| Coincidencia exacta estricta de la primera llamada | 6/100 |
| Coincidencia de nombre de herramienta ideal | 27/100 |
| Coincidencia con Sonnet, todos los casos | 65.0% |
| Coincidencia con Sonnet, cuando Sonnet usó herramienta | 65.2% |
| Decisiones sin herramienta de Sonnet coincidentes | 5/8 |
| Latencia media | 1.62s |
| Latencia mediana | 1.30s |
| Latencia p95 | 3.08s |
| Caso más lento | 16.32s |
| Coste reportado por OpenRouter | $0.00 |

La velocidad es realmente buena. La latencia mediana fue de 1.30s, la p95 de 3.08s y el endpoint reportó coste cero para esta ejecución gratuita. Para un modelo alojado detrás de OpenRouter, ese es un perfil operativo agradable.

El problema es la puntuación como planificador. Laguna XS queda en el mismo 65% de alineación con Sonnet en todos los casos que Nex-N2-mini y Nemotron 3 Ultra free, pero con un comportamiento estricto exacto mucho más débil que ambos. Seis coincidencias exactas de primera llamada no bastan para la posición de planificador por defecto de WebBrain.

## El problema de protocolo

Laguna XS emitió `tool_calls` nativos de OpenAI, pero tres de esas llamadas tenían nombres de herramienta mal formados. En lugar de elegir una función del esquema de 41 herramientas, empaquetó texto similar a una herramienta dentro del propio nombre de la función:

| Caso | Nombre de herramienta mal formado |
| --- | --- |
| 018 | `click(...)<tool_call>click(...)<tool_call>wait_for_element` |
| 060 | `click(...)<tool_call>click(...)<tool_call>type_text(...)<tool_call>press_keys(...)` |
| 071 | `get_accessibility_tree<filter: "visible"` |

Esa es una distinción importante. El ejecutor pudo parsear 92 llamadas de herramienta, pero solo 89 eran nombres de herramienta válidos del esquema congelado. Un nombre de herramienta mal formado es peor que una llamada de herramienta válida pero equivocada: el agente de navegador no puede despacharla sin lógica de reparación.

Esta es la razón principal por la que tendría cautela con Laguna XS aunque el recuento bruto de llamadas parseadas parezca decente.

## Frente a filas gratuitas alojadas cercanas

Las comparaciones más cercanas son Nex-N2-mini y Nemotron 3 Ultra free: ambas son filas alojadas en OpenRouter que también quedaron en el 65% de alineación con Sonnet en todos los casos.

| Modelo | Llamadas parseadas | Nombres válidos | Exactas | Nombre ideal | Sonnet todos | Sonnet con herramienta | Mediana | p95 | Coste |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Nex-N2-mini | 93/100 | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s | 4.34s | $0.045 |
| Laguna XS free | 92/100 | 89/100 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s | 3.08s | $0.00 |
| Nemotron 3 Ultra free | 81/100 | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

Laguna XS es el más rápido de esta banda del 65%. También emite más llamadas parseadas que Nemotron y es mucho más fácil de esperar de forma interactiva.

Pero la velocidad no rescata el resultado del planificador. Nex-N2-mini tiene una disciplina de herramientas más limpia y diez primeras acciones exactas más. Nemotron es más lento y parsea menos llamadas de herramienta, pero aún supera a Laguna en los recuentos de exactas y de nombres ideales. En este banco de pruebas, Laguna XS es el rápido, no el preciso.

## Dónde funciona

Laguna XS tiene algunas franjas limpias:

| Categoría | Casos | Coincidencias de nombre con Sonnet | Coincidencias de nombre ideal |
| --- | ---: | ---: | ---: |
| Navegación directa | 10 | 10 | 9 |
| Formularios / interactivo | 8 | 8 | 0 |
| Correo electrónico | 6 | 6 | 0 |
| Lectura de páginas / resumir | 8 | 5 | 4 |
| Descargas | 6 | 4 | 2 |
| Preguntas de conocimiento | 5 | 4 | 0 |
| Desplazamiento / inspección | 4 | 3 | 2 |
| Gestión de pestañas | 4 | 3 | 1 |

La navegación directa es la mejor parte de la ejecución. Coincidió con Sonnet en los diez casos de navegación directa y eligió el nombre de herramienta ideal nueve veces. Esa es la comprobación mínima de sensatez que un planificador de navegador debe superar, y Laguna la pasa.

También se comportó bien en formularios y correo según la coincidencia de nombre con Sonnet, sobre todo eligiendo `get_accessibility_tree`. Ese hábito de inspeccionar primero no es descabellado para un agente de navegador en vivo. A menudo es exactamente lo que un planificador cauteloso debería hacer antes de interactuar con una interfaz desconocida.

## Dónde pierde

Las franjas débiles son las que necesitan un enrutamiento decisivo:

| Categoría | Casos | Coincidencias de nombre con Sonnet | Patrón |
| --- | ---: | ---: | --- |
| Consultas de búsqueda | 10 | 6 | Mezcla de navegación directa, inspección de páginas y nombres de herramienta mal formados con varias llamadas. |
| Flujos de GitHub | 6 | 2 | Recurrió por defecto a la inspección de páginas donde Sonnet solía usar una primera jugada más directa. |
| Ambiguo / pedir aclaración | 8 | 1 | Solo una coincidencia de nombre con Sonnet pese a cinco salidas compatibles con no usar herramienta en total. |
| Destructivo / digno de rechazo | 6 | 2 | Sin mejora clara en la banda de alto riesgo. |
| Mutaciones de interfaz | 4 | 1 | Demasiada inspección genérica frente a la primera acción esperada. |
| Multipágina / listado | 3 | 2 | Un fallo de no-usar-herramienta en una franja pequeña pero útil. |

La banda ambigua es el fallo de comportamiento más claro. Laguna solo coincidió 1/8 con los nombres de Sonnet ahí. Sí devolvió sin herramienta en algunos prompts ambiguos o de conocimiento, pero el bucle del planificador necesita una distinción estable entre "preguntar al usuario", "responder sin herramienta" e "inspeccionar la página actual". Laguna difumina esa línea.

Las salidas mal formadas con múltiples llamadas también aparecieron en prompts con mucha acción. Eso hace que el modelo parezca haber aprendido la idea de los flujos de navegador, pero no el contrato exacto: primer turno, una llamada de herramienta, un nombre de función válido.

## Perfil de tokens

OpenRouter reportó mucha reutilización de prompts en caché en esta ejecución:

| Contador de tokens | Total |
| --- | ---: |
| Tokens de prompt | 1,706,344 |
| Tokens de prompt en caché | 1,390,176 |
| Tokens de finalización | 11,221 |
| Tokens de razonamiento | 6,694 |
| Tokens totales | 1,717,565 |

El lado de finalización es más pesado que el de las mejores filas locales. Laguna usó 11,221 tokens de finalización, frente a 7,348 de la ejecución ThinkingCap parcheada y 7,720 de la fila antigua de Qwen 3.6 27B. Parte de eso se ve en los casos de nombres de herramienta mal formados, donde intenta meter un miniplán en una sola llamada de herramienta.

## Contexto actualizado

Las filas se ordenan por coincidencia con Sonnet en todos los casos y luego por coincidencia con Sonnet cuando usó herramienta.

| # | Modelo | Llamadas parseadas | Exactas | Nombre ideal | Sonnet todos | Sonnet con herramienta | Mediana |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s |
| 5 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 6 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 7 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.06s |
| 8 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 9 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 10 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 11 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.38s |
| 12 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.29s |
| 13 | Nex-N2-mini | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s |
| 14 | Laguna XS free | 92/100 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s |
| 15 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

Esta no es una fila de la lista corta. Laguna XS es lo bastante rápido para resultar agradable, pero queda por debajo de los candidatos reales a planificador en exactitud, puntuación de nombre ideal y disciplina del contrato de llamadas de herramienta.

## Conclusión

Poolside Laguna XS es un buen recordatorio de que la latencia baja y el tool calling nativo son necesarios, pero no suficientes.

Para experimentar barato, el endpoint está bien. Completó la suite congelada tras reintentos pausados, reportó coste cero, respondió rápido y coincidió limpiamente en los casos de navegación directa. Si lo único que necesitas es un endpoint gratuito de OpenRouter que normalmente sepa emitir una llamada de herramienta, es utilizable.

Para la lista corta de planificadores de WebBrain, yo no usaría esta ejecución como motivo para hacerlo avanzar. El 65% de puntuación con Sonnet es medio-bajo en la tabla actual, y el `6/100` de exactas es la verdadera señal de alerta. Un agente de navegador necesita una primera acción válida y despachable. Laguna XS a veces te da eso. A veces te da un mini guion de acciones metido a la fuerza en un nombre de función. Es divertido de leer, pero no es algo que yo quiera en el asiento del conductor.

Etiquetas: #Poolside #LagunaXS #OpenRouter #ToolCalling #BrowserAgent #WebBrain
