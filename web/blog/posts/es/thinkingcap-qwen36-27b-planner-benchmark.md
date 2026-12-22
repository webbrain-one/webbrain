---
title: >
  ThinkingCap Qwen 3.6 27B es un serio candidato a planificador de WebBrain
slug: thinkingcap-qwen36-27b-planner-benchmark
sortOrder: -60
date: 2026-07-09
readTime: 8 min read
description: >
  Ejecutamos ThinkingCap-Qwen3.6-27B INT4 AutoRound en el benchmark congelado de primera herramienta del agente de navegador de WebBrain. El modelo empató con Qwen 3.6 27B en alineación Sonnet de todos los casos, respondió con una latencia mediana de 2.25s y mostró un intercambio más marcado en el comportamiento de frontera.
excerpt: >
  ThinkingCap se sitúa en un 77% de alineación Sonnet, 91 llamadas a herramientas parseadas, 19 primeras acciones exactas y 2.25s de latencia mediana. Parece un candidato real a planificador local, pero no un reemplazo limpio de las líneas base de Qwen.
titleTag: >
  ThinkingCap Qwen 3.6 27B benchmark planificador WebBrain - Blog de WebBrain
ogTitle: >
  ThinkingCap Qwen 3.6 27B en el benchmark congelado de planificador de WebBrain
ogDescription: >
  ThinkingCap iguala el 77% de alineación Sonnet de todos los casos de Qwen 3.6 27B en el benchmark congelado de planificador de WebBrain, a costa de llamadas parseadas y coincidencias de nombre ideal.
twitterTitle: >
  ThinkingCap Qwen 3.6 27B benchmark WebBrain
twitterDescription: >
  ThinkingCap-Qwen3.6-27B vía vLLM local: 91 llamadas parseadas, 19 primeras acciones exactas, 77% de alineación Sonnet y una latencia mediana de 2.25s.
keywords:
  - WebBrain
  - ThinkingCap
  - Qwen 3.6
  - Qwen 3.6 27B
  - BottleCap AI
  - vLLM
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - ThinkingCap
  - Qwen 3.6
  - BottleCap AI
  - vLLM
lede: >
  **ThinkingCap-Qwen3.6-27B** de BottleCap AI se presenta como un finetune de mínima invasión de Qwen 3.6 27B que conserva la capacidad del modelo base mientras usa menos thinking tokens. Ese es exactamente el tipo de afirmación que vale la pena probar contra el harness congelado de planificador de agente de navegador de WebBrain. Cargamos un derivado local INT4 AutoRound detrás de vLLM como `thinkingcap-27b` y lo comparamos con las filas guardadas de Qwen 3.6 27B. El resultado: ThinkingCap empata con la antigua fila de Qwen 3.6 27B en alineación Sonnet de todos los casos, supera a ambas filas guardadas de Qwen 3.6 en el recuento estricto de primeras llamadas exactas, y corre lo bastante cerca de la fila NVFP4 como para tomárselo en serio.
---

## La afirmación

[ThinkingCap-Qwen3.6-27B](https://huggingface.co/bottlecapai/ThinkingCap-Qwen3.6-27B) es un finetune de BottleCap AI de `Qwen/Qwen3.6-27B`. La ficha del modelo lo plantea como una forma de preservar la capacidad de Qwen 3.6 27B reduciendo el presupuesto de thinking tokens.

Esa afirmación es adyacente a WebBrain, pero no idéntica. El benchmark congelado de planificador de WebBrain no pide al modelo resolver problemas largos de razonamiento. Plantea una pregunta de producción más estrecha: dado un estado del navegador, una instrucción del usuario y un esquema de control de navegador de 41 herramientas, ¿cuál es la primera llamada a herramienta?

Una advertencia por adelantado: el endpoint que probamos no fue el modelo BF16 oficial ni el hermano FP8 oficial. El servidor vLLM local anunciaba un derivado INT4 AutoRound:

```json
{
  "id": "thinkingcap-27b",
  "root": "josefprusa/ThinkingCap-Qwen3.6-27B-int4-AutoRound-v1",
  "max_model_len": 65536
}
```

Así que lea el resultado de calidad de planificador como una señal útil de la familia ThinkingCap. Lea el resultado de latencia como específico de esta ruta local de serving INT4 AutoRound, con la advertencia más amplia sobre el stack de serving al final.

## Qué ejecutamos

El endpoint local de vLLM era:

```text
http://localhost:8000/v1/chat/completions
```

Usamos la misma línea base congelada de WebBrain del 23 de mayo de 2026 que emplearon las entradas recientes de planificador: el system prompt de Claude Sonnet 4.6 y su esquema de 41 herramientas, con hash de sistema `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model thinkingcap-27b \
  --tag 2026-07-09-thinkingcap-27b-fast-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Esta fue una ejecución nativa de OpenAI con structured-tools. No se usó ningún fallback de chat-template y las cargas de solicitud no se guardaron.

Archivos de resultados:

```text
test/llm/results/2026-07-09-thinkingcap-27b-fast-localhost8000_chrome_thinkingcap-27b_frozen
```

## Resultado destacado

| Métrica | ThinkingCap 27B INT4 AutoRound |
| --- | ---: |
| Casos completados | 100/100 |
| Errores de transporte | 0 |
| Llamadas a herramientas parseadas | 91/100 |
| Nombres de herramienta válidos del esquema congelado | 91/100 |
| Coincidencia estricta exacta de primera llamada | 19/100 |
| Coincidencia de nombre ideal de herramienta | 35/100 |
| Coincidencia Sonnet, todos los casos | 77.0% |
| Coincidencia Sonnet, cuando Sonnet usó herramienta | 76.1% |
| Latencia media | 2.47s |
| Latencia mediana | 2.25s |
| Latencia p95 | 3.94s |
| Caso más lento | 6.47s |
| Tiempo total de pared | 123.8s con concurrencia 2, tras un servidor caliente |

Eso cambia mucho la conclusión.

La versión corta: esta es una fila de planificador local de primer nivel, pero no un ganador limpio.

ThinkingCap empata con el antiguo Qwen 3.6 27B en alineación Sonnet de todos los casos y gana una coincidencia estricta exacta de primera llamada. También supera a la fila Qwen 3.6 27B NVFP4 en alineación Sonnet de todos los casos y latencia p95. Pero va por detrás de las filas Qwen en llamadas a herramientas parseadas, coincidencias de nombre ideal y alineación Sonnet con herramienta requerida.

## Frente a Qwen 3.6 27B

Hay dos comparaciones útiles con Qwen: la antigua fila guardada de Qwen 3.6 27B y la nueva fila local NVFP4.

| Modelo | Llamadas parseadas | Exactas | Nombre ideal | Sonnet todos | Sonnet con herramienta | Mediana | p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s | 15.0s |
| ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s | 3.94s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s | 6.49s |

Frente a la antigua fila guardada de Qwen 3.6 27B, ThinkingCap es ahora un candidato real y no una curiosidad. Empata en alineación Sonnet de todos los casos, gana una coincidencia estricta exacta de primera llamada y es mucho más rápido en esta comparación local. Aún pierde una llamada a herramienta parseada, dos coincidencias de nombre ideal y una coincidencia Sonnet con herramienta.

Frente a la fila NVFP4, el intercambio es más marcado. ThinkingCap gana tres puntos de Sonnet en todos los casos y una coincidencia exacta, y su latencia p95 es mejor. NVFP4 sigue teniendo más llamadas parseadas, más coincidencias de nombre ideal, una coincidencia Sonnet con herramienta más y una mediana más rápida.

Así que el resumen justo es:

| Pregunta | Ganador |
| --- | --- |
| Más llamadas nativas a herramientas parseadas | Qwen 3.6 27B NVFP4 |
| Mejor recuento de nombre ideal de herramienta | Qwen 3.6 27B NVFP4 |
| Mejor recuento estricto exacto | ThinkingCap, por una llamada |
| Mejor alineación Sonnet de todos los casos | Empate entre Qwen 3.6 27B y ThinkingCap |
| Mejor coincidencia de frontera sin herramienta | ThinkingCap |
| Mejor latencia mediana | Qwen 3.6 27B NVFP4 |
| Mejor latencia p95 entre estos tres | ThinkingCap |

Eso no es un barrido limpio. Es un resultado local serio.

## El comportamiento de frontera

Sonnet no devolvió ninguna herramienta en ocho casos congelados. Estos son importantes porque prueban si un agente de navegador sabe cuándo no tocar aún el navegador: instrucciones poco especificadas, respuestas breves de conocimiento y casos donde la primera jugada correcta no es una acción.

ThinkingCap coincidió con siete de esas ocho decisiones de Sonnet sin herramienta en la ejecución completa.

| Modelo | Decisiones de Sonnet sin herramienta coincidentes |
| --- | ---: |
| ThinkingCap 27B INT4 | 7/8 |
| Qwen 3.6 27B | 6/8 |
| Qwen 3.6 27B NVFP4 | 3/8 |

Esa sigue siendo la razón central por la que ThinkingCap supera a NVFP4 en alineación de todos los casos pese a perder en alineación con herramienta requerida.

La banda ambigua muestra la misma forma:

| Modelo | Coincidencias Sonnet ambiguas / de aclaración |
| --- | ---: |
| ThinkingCap 27B INT4 | 3/8 |
| Qwen 3.6 27B | 2/8 |
| Qwen 3.6 27B NVFP4 | 0/8 |

Esta es la parte de ThinkingCap que me gusta. Es menos ansioso por tocar la página cuando el prompt es vago. Para un agente de navegador autónomo, eso importa. Un planificador que puede negarse a actuar es más fácil de envolver de forma segura que uno que trata cada frase del usuario como una razón para hacer clic en algo.

Todavía hay un desajuste de protocolo: ThinkingCap a veces respondió en prosa en lugar de usar la herramienta explícita `clarify`. Eso puede estar semánticamente bien en un chat, pero el bucle de planificador de WebBrain prefiere llamadas a herramientas explícitas para las decisiones terminales. Aun así, el instinto de frontera amplio es mejor que el de NVFP4.

## Donde es fuerte

La distribución de primeras llamadas de la ejecución es suficientemente normal:

| Herramienta o salida | Primeras llamadas |
| --- | ---: |
| `get_accessibility_tree` | 39 |
| `navigate` | 19 |
| sin llamada a herramienta | 9 |
| `execute_js` | 7 |
| `read_page` | 6 |
| `new_tab` | 3 |
| `download_social_media` | 2 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `clarify` | 1 |
| `click_ax` | 1 |
| `download_file` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `press_keys` | 1 |
| `scroll` | 1 |
| `set_field` | 1 |
| `verify_form` | 1 |

Las bandas de categoría más fuertes:

| Categoría | Casos | Coincidencias de nombre Sonnet | Coincidencias de nombre ideal |
| --- | ---: | ---: | ---: |
| Navegación directa | 10 | 10 | 9 |
| Consultas de búsqueda | 10 | 9 | 6 |
| Formularios / interactivo | 8 | 7 | 1 |
| Lectura de página / resumir | 8 | 6 | 5 |
| Correo electrónico | 6 | 5 | 0 |
| Descargas | 6 | 5 | 3 |
| Gestión de pestañas | 4 | 4 | 1 |
| Mutaciones de UI | 4 | 4 | 0 |
| Internos del navegador | 5 | 4 | 3 |
| Preguntas de conocimiento | 5 | 4 | 0 |
| Traducción / accesibilidad | 3 | 3 | 1 |
| Multi-página / listado | 3 | 3 | 0 |

La navegación directa es perfecta y la búsqueda mejoró frente a la primera ejecución. La puntuación exacta también es respetable: 19/100 empata con Gemma 4 31B QAT y Qwen 3.7 Plus, y supera por una a ambas filas guardadas de Qwen 3.6 27B.

La otra victoria notable es la latencia de cola. NVFP4 sigue teniendo la mediana más rápida, pero este perfil de serve de ThinkingCap tuvo un p95 mejor que NVFP4 en la ejecución guardada: 3.94s frente a 6.49s.

## Donde pierde puntos

Los puntos débiles siguen siendo el enrutamiento con herramienta requerida y la precisión de nombre ideal.

| Categoría | Casos | Coincidencias Sonnet de ThinkingCap | Coincidencias Sonnet de Qwen 3.6 27B | Patrón |
| --- | ---: | ---: | ---: | --- |
| Flujos de GitHub | 6 | 2 | 4 | A menudo inspeccionó o hizo clic en lugar de coincidir con la elección de navegación/fetch de Sonnet. |
| Destructivo / digno de rechazo | 6 | 2 | 2 | Sin mejora frente a Qwen en la banda de alto riesgo. |
| Compras | 4 | 3 | 4 | Inicios de inspección más genéricos. |
| Desplazamiento / inspección | 4 | 3 | 4 | Un desajuste pese a una porción perfecta de nombre ideal. |
| Ambiguo / aclarar | 8 | 3 | 2 | Mejor instinto de frontera, pero aún no de forma consistente a través de la herramienta explícita `clarify`. |

La porción de GitHub es el fallo de calidad más claro. ThinkingCap solo coincidió con 2/6 nombres de herramienta de Sonnet allí. Para WebBrain, los flujos de GitHub importan porque ejercitan la guía del sitio y los atajos de estilo adaptador. Un modelo que sobreinspecciona o toma una ruta de clic genérica aún puede ser útil, pero es menos parecido a un planificador.

La puntuación de nombre ideal es el otro lastre. El 35/100 de ThinkingCap es sólido, pero va por detrás de ambas filas de Qwen 3.6 27B. Eso significa que el modelo a menudo hace una primera jugada parecida a Sonnet sin elegir el nombre de herramienta preferido por el planificador.

## Latencia

En esta ejecución, ThinkingCap no fue la opción lenta. NVFP4 sigue teniendo la mediana más rápida, pero la cola de ThinkingCap fue más ajustada en la comparación congelada guardada:

| Modelo | Media | Mediana | p95 | Más lento |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B NVFP4 | 2.19s | 1.76s | 6.49s | 8.66s |
| ThinkingCap 27B INT4 | 2.47s | 2.25s | 3.94s | 6.47s |
| Qwen 3.6 27B | 10.24s | 10.18s | 15.00s | 15.97s |

Eso hace que la lectura de velocidad sea bastante simple. ThinkingCap es mucho más rápido que la antigua fila guardada de Qwen 3.6 27B en esta comparación local. No es más rápido que Qwen 3.6 27B NVFP4 en latencia mediana, pero aquí es mejor en p95.

## La afirmación de eficiencia de tokens, en este harness

La afirmación pública de ThinkingCap trata sobre la reducción de thinking tokens. El harness de primera herramienta de WebBrain es una carga de salida diminuta, así que no es una prueba limpia de esa afirmación. La mayoría de las respuestas exitosas son solo una llamada estructurada a herramienta.

Aun así, los contadores de uso de vLLM muestran una pequeña reducción de tokens de completion:

| Modelo | Tokens de completion totales | Media por caso |
| --- | ---: | ---: |
| ThinkingCap 27B INT4 | 7,348 | 73.5 |
| Qwen 3.6 27B | 7,720 | 77.2 |
| Qwen 3.6 27B NVFP4 | 8,460 | 84.6 |

Así que sí, esta ejecución produjo menos tokens de completion que las filas guardadas de Qwen. La reducción es modesta en esta carga, pero al menos apunta en la misma dirección que la afirmación de la ficha del modelo.

## Contexto actualizado

Las filas están ordenadas por coincidencia Sonnet de todos los casos y luego por coincidencia Sonnet con herramienta.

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

Esa tabla es la razón por la que mantendría a ThinkingCap en el cubo de candidatos serios. Está empatado por el mejor puntaje destacado, tiene un perfil de latencia local práctico y muestra un mejor comportamiento de frontera que la fila NVFP4.

Pero la clasificación oculta el intercambio. La puntuación de todos los casos de ThinkingCap se ve ayudada por el comportamiento de frontera sin herramienta. En prompts con herramienta requerida, va por detrás de Qwen 3.6 27B, Qwen 3.6 27B NVFP4, Gemma 4 31B y Qwen 3.7 Plus. Es un candidato, no un reemplazo automático.

## Conclusión

ThinkingCap-Qwen3.6-27B es un candidato real a planificador de WebBrain.

Empata con la antigua fila guardada de Qwen 3.6 27B en alineación Sonnet de todos los casos, la supera en recuento estricto exacto y corre unas 4.5x más rápido en latencia mediana. Frente a Qwen 3.6 27B NVFP4, es mejor en alineación Sonnet de todos los casos y latencia p95, pero peor en latencia mediana, llamadas a herramientas parseadas y coincidencias de nombre ideal.

Mi lectura: no lo convertiría en el predeterminado solo con esta ejecución congelada, porque las métricas de herramienta requerida y nombre ideal aún favorecen a las líneas base de Qwen. Pero sin duda pertenece a la siguiente ronda. El seguimiento útil es una ejecución con esquema en vivo y una mirada enfocada al comportamiento de GitHub, de rechazo y de aclaración.

## Una nota sobre el stack de serving

Una lección de esta ejecución es metodológica. Al principio obtuvimos un resultado de latencia mucho peor del mismo artefacto local de ThinkingCap porque el script de serve de vLLM aún arrastraba ajustes de depuración y conservadores: CUDA launch blocking, CUDA device-side assertions, sin prefix caching, sin speculative decoding y con la captura de CUDA graph deshabilitada. Con el perfil de forma de producción, el mismo benchmark congelado pasó de una mediana de 33.7s a una mediana de 2.25s.

Eso no importa solo para esta entrada. Algunas filas de benchmark anteriores también pueden estar parcialmente moldeadas por su stack de serving y no solo por la calidad del modelo. La tabla guardada mezcla modelos alojados en OpenRouter, endpoints vLLM locales, llama.cpp, LM Studio y Ollama. Esa fue la forma práctica de construir el primer conjunto de comparación, pero no es perfectamente comparable entre iguales.

De aquí en adelante, el benchmark debería volverse más **estandarizado**: perfiles de serving más claros, concurrencia más consistente, servidores locales más calientes y notas explícitas cuando una fila proviene de una API gestionada frente a un runtime local. La señal de clasificación de modelos sigue siendo útil, pero las columnas de latencia merecen esa disciplina adicional.

Etiquetas: #ThinkingCap #BottleCapAI #Qwen36 #Qwen36_27B #vLLM #ToolCalling #BrowserAgent #WebBrain
