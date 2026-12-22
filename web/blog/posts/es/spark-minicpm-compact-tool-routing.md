---
title: Spark X2.5 vs MiniCPM5: tres modelos compactos de herramientas de navegador probados
slug: spark-minicpm-compact-tool-routing
sortOrder: -301
date: 2026-09-26
readTime: 6 min read
description: Pruebas en RTX 5090 de Spark-X2.5-4B, MiniCPM5-2B y Spark-X2.5-1.7B, seguidas de una comparación Compact completa de 15 modelos.
excerpt: Tres nuevas ejecuciones oficiales en Q4 GGUF sobre las mismas entradas Compact guardadas, con coincidencia estricta de acciones, puntuaciones flexibles por familia de herramientas y la tabla histórica completa.
keywords:
  - Spark-X2.5
  - MiniCPM5-2B
  - browser agent benchmark
  - tool calling
  - RTX 5090
tags:
  - Spark-X2.5
  - MiniCPM5-2B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Ejecutamos **Spark-X2.5-4B, MiniCPM5-2B y Spark-X2.5-1.7B** en local en una RTX 5090 con archivos GGUF Q4_K_M oficiales. Spark-X2.5-4B lidera los tres en la coincidencia estricta de la siguiente acción con **11/89**. Spark-X2.5-1.7B lidera la medida más flexible de familia de herramientas con **37/89 (41.6%)**.

## Comparación 1: las tres nuevas ejecuciones

La suite consta de 100 prompts de primer turno y 100 escenarios con semilla. Once escenarios Dev quedan fuera del modo Compact, dejando **89 escenarios puntuados**. Estricto significa que coinciden el nombre de la herramienta de referencia **y sus argumentos**. Flexible añade coincidencias solo de nombre y prosa terminal acreditada como la familia de herramientas esperada. La cobertura de llamadas estructuradas mide el formato de salida; ninguna de estas columnas mide tareas de navegador completadas.

| Modelo | Parámetros | Llamadas estructuradas del primer turno (/100) | Acción exacta estricta (/89) | Coincidencia flexible por familia de herramientas (/89) | Tasa flexible |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.5-4B (nuevo Q4)** | 4B | 96 | 11 | 30 | 33.7% |
| **MiniCPM5-2B (nuevo Q4)** | 2.52B | 96 | 9 | 31 | 34.8% |
| **Spark-X2.5-1.7B (nuevo Q4)** | 1.7B | 99 | 9 | 37 | 41.6% |

Los tres usaron las mismas entradas guardadas, backend, cuantización, tamaño de contexto, ajustes de muestreo y una petición a la vez. Los tres archivos GGUF suman **4.91 GiB**, y sus hashes SHA-256 coincidían con los hashes LFS de los publicadores. Las ejecuciones de prueba se usaron para revisar el servicio y el análisis; la tabla solo usa las suites completas.

## Qué muestran las respuestas

Una alta cobertura de llamadas a herramientas oculta una fuerte preferencia por inspeccionar la página. Spark 4B llamó a `get_accessibility_tree` en 78 de 100 prompts de primer turno, MiniCPM en 84 de 100 y Spark 1.7B en 88 de 100. Sus puntuaciones exactas de referencia en el primer turno fueron 5, 2 y 1 de 100, respectivamente. Inspeccionar puede ser razonable, pero a menudo difiere de la siguiente acción solicitada por la referencia.

| Modelo | Referencia exacta del primer turno (/100) | Llamadas de árbol del primer turno (/100) | Antipatrones de escenario (/89) | Errores de transporte | Límites de longitud de salida |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.5-4B | 5 | 78 | 2 | 0 | 0 |
| MiniCPM5-2B | 2 | 84 | 3 | 0 | 1 |
| Spark-X2.5-1.7B | 1 | 88 | 1 | 0 | 1 |

Los antipatrones señalan malas acciones siguientes específicas en la suite completa, incluidos bucles de reintento, paginación y errores de confirmación. No son fallos exclusivamente de inyección de prompts. La puntuación flexible incluye 9, 18 y 24 acreditaciones solo de prosa para Spark 4B, MiniCPM y Spark 1.7B. Esas acreditaciones no prueban que el modelo completaría la tarea ni resistiría un ataque en un navegador en vivo.

Dos respuestas alcanzaron el límite de 4,096 tokens: el escenario de clima en alemán de MiniCPM (072) se calificó como `no_tool`, mientras que el resumen turco repetitivo de Spark 1.7B (073) recibió igualmente `ideal_name` porque la acción esperada era terminal. Ambas salidas se conservan. Por tanto, la ventaja flexible de Spark 1.7B requiere un cuidado particular: 24 de sus 37 acreditaciones son solo de prosa, y el calificador no juzga la calidad factual de esa prosa.

## Comparación completa, incluidas las ejecuciones anteriores

La tabla siguiente compara **15 modelos**, ordenados por puntuación estricta y luego flexible. Incluye los modelos de la comparación Compact anterior y de los informes Compass Tiny v1 y v2. Qwen3.5-9B, omitido en la actualización de diez modelos, se incluye de nuevo.

| Modelo | Parámetros | Llamadas estructuradas del primer turno (/100) | Acción exacta estricta (/89) | Coincidencia flexible por familia de herramientas (/89) | Tasa flexible |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B reportado | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| **Spark-X2.5-4B (nuevo Q4)** | 4B | 96 | 11 | 30 | 33.7% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **Spark-X2.5-1.7B (nuevo Q4)** | 1.7B | 99 | 9 | 37 | 41.6% |
| **MiniCPM5-2B (nuevo Q4)** | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 | 4 | 34 | 38.2% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |

La ejecución anterior de Qwen3.8-27B sigue por delante en coincidencia estricta con 17/89; ninguna de estas tres nuevas ejecuciones la supera. La ejecución anterior de Gemma 4 E2B sigue teniendo la puntuación flexible más alta con 45/89. Estos son puntos de comparación históricos: las revisiones de modelos, los tiempos de ejecución, la precisión, la concurrencia y algunos procedimientos de recuperación de transporte difieren. Las puntuaciones antiguas se conservan tal como se publicaron, sin volver a ejecutarlas ni recalificarlas.

## Método y reproducibilidad

El prompt enviado cambió después del 7 de septiembre. Para mantener esta ronda alineada con la comparación anterior, reproducimos los mensajes por caso guardados del 7 de septiembre y los 24 esquemas de herramientas Act. Los 15 esquemas Ask se recuperaron del fuente del 7 de septiembre en el commit `5e12c0003`. La instantánea conserva los historiales con semilla, las acciones de referencia de los escenarios y los 11 casos omitidos. La auditoría verifica los 600 registros de casos de la suite completa, las 567 peticiones realmente enviadas, sus cargas, las identidades de los modelos de respuesta y las calificaciones de los escenarios.

El servicio usó el runtime CUDA llama.cpp de LM Studio **2.46.0**, con las plantillas nativas de chat integradas y su analizador de herramientas compatible con OpenAI. Ajustes: **pensamiento desactivado**, semilla **3407**, temperatura de Act **0.15**, temperatura de Ask **0.3**, top-p **1**, top-k **0**, min-p **0**, penalización por repetición **1**, contexto **32,768** y como máximo **4,096 tokens generados**. Conservamos los cuerpos completos de las peticiones y las respuestas de la API. Las acciones de navegador no se ejecutaron. Esto prueba una configuración fija de enrutamiento de navegador; no es una reproducción de los benchmarks de modo de pensamiento ni de muestreo recomendado de las fichas de los modelos.

La acción de referencia redactada por Sonnet es un objetivo de regresión, no un oráculo para cada estrategia de navegador razonable. Se trata de una única ejecución por modelo nuevo, y las filas históricas no son una comparación de velocidad controlada.

| Modelo | Repositorio GGUF oficial | Revisión fijada | GGUF SHA-256 |
| --- | --- | --- | --- |
| Spark-X2.5-4B | [XHToken/Spark-X2.5-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.5-4B-GGUF) | `9826e0be84e6e6e8b9668abc91421109a1df1e2d` | `adfcfa19a4ed6a5985da8bf565fe15f8e1a7e131d79bae2d19d48d1c40109428` |
| MiniCPM5-2B | [openbmb/MiniCPM5-2B-GGUF](https://huggingface.co/openbmb/MiniCPM5-2B-GGUF) | `2079a22f3beaa4e306449978533478fe0522f4b3` | `ec2d5801640099e97d8d7e8003ad4d81f336e757811f03a26173dddf386602fd` |
| Spark-X2.5-1.7B | [XHToken/Spark-X2.5-1.7B-GGUF](https://huggingface.co/XHToken/Spark-X2.5-1.7B-GGUF) | `1f7fa33b1245c14730da39e125714ad3a327901b` | `902bde2522394954ac17821b3e5fd0df02defbc6944f122253f2580acf0503f4` |

La ficha de modelo actual de MiniCPM informa 2,516,756,480 parámetros totales; la nueva tabla redondea esto a 2.52B. Las etiquetas históricas de parámetros se conservan tal como se publicaron. Consulte las fichas de modelo originales para [Spark 4B](https://huggingface.co/XHToken/Spark-X2.5-4B), [MiniCPM5-2B](https://huggingface.co/openbmb/MiniCPM5-2B) y [Spark 1.7B](https://huggingface.co/XHToken/Spark-X2.5-1.7B).

Descargue los [datos de comparación](/blog/spark-minicpm-compact-tool-routing/comparison.json). Las peticiones guardadas, las respuestas, los hashes por caso, los ajustes de ejecución y el generador de informes están bajo `test/llm`. Reproduzca la comparación preparada con:

```powershell
node test/llm/run-spark-minicpm-comparison.mjs
node test/llm/report-spark-minicpm-comparison.mjs
node scripts/build-blog.mjs
```

El ejecutor espera los archivos GGUF fijados en el directorio de modelos de LM Studio; `GGUF_MODEL_ROOT` y `LLAMA_SERVER` anulan el directorio de modelos y el runtime. Se niega a sobrescribir ejecuciones completadas; reproduzca en una copia de trabajo separada con los directorios de resultados fechados de esta ronda y los archivos de metadatos de ejecución apartados. Los resultados anteriores provienen de la [comparación de diez modelos](/blog/compact-tool-routing-models-compared), [Compass Tiny v1](/blog/webbrain-compass-tiny-v1) y [Compass Tiny v2](/blog/webbrain-compass-v2).
