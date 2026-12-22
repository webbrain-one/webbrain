---
title: >
  Comparativa de enrutamiento de herramientas Compact: 10 modelos, de 2B a 35B
slug: compact-tool-routing-models-compared
sortOrder: -282
date: 2026-09-07
readTime: 3 min read
description: >
  Tabla de benchmark WebBrain Compact actualizada que compara Compass Tiny con Gemma 4, Qwen 3.5, Qwen 3.6, Qwen 3.8, Nanbeige y el modelo base LFM2.5.
excerpt: >
  Seis nuevas ejecuciones locales amplían la comparación Compact. Qwen3.8-27B lidera la precisión estricta de acción exacta, mientras que una métrica más laxa de solo nombre inclusivo produce un ordenamiento distinto.
titleTag: >
  Comparativa de enrutamiento de herramientas Compact: 10 modelos, de 2B a 35B - Blog de WebBrain
ogTitle: >
  Enrutamiento de herramientas Compact: 10 modelos comparados
ogDescription: >
  Los últimos resultados de enrutamiento de WebBrain Compact para Compass Tiny, Gemma 4, Qwen, Nanbeige y LFM2.5.
twitterTitle: >
  Enrutamiento de herramientas Compact: la tabla actualizada de WebBrain
twitterDescription: >
  Diez modelos de 2B a 35B, medidos en la misma suite de herramientas de navegador Compact.
keywords:
  - browser agent benchmark
  - tool calling
  - WebBrain Compact
  - Gemma 4
  - Qwen 3.5
  - WebBrain Compass Tiny
tags:
  - WebBrain Compact
  - Gemma 4
  - Qwen 3.5
  - WebBrain Compass Tiny
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Hemos añadido seis modelos locales al benchmark de enrutamiento WebBrain Compact.** La tabla actualizada abarca ahora 10 modelos de 2B a 35B. Qwen3.8-27B lidera la precisión estricta de acción exacta y la cobertura de llamadas estructuradas en el primer turno. Una medida aparte, más laxa, de familia de herramientas produce un ordenamiento distinto, pero no debe leerse como un éxito de escenarios de extremo a extremo.
------

## Resultados actualizados

La suite contiene 100 prompts del primer turno y 100 escenarios con estado. Once escenarios quedan deliberadamente fuera del modo Compact, de modo que se puntúan 89 escenarios. **Acción exacta estricta** exige que coincidan el nombre de la herramienta de referencia y sus argumentos. **Coincidencia laxa de familia de herramientas** también otorga crédito a las coincidencias de solo nombre y a la prosa de terminal asignada a la familia de herramientas esperada; es una medida diagnóstica, no una puntuación de éxito de tareas.

| Modelo | Parámetros | Llamadas estructuradas del primer turno | **Acción exacta estricta (/89)** | Coincidencia laxa de familia de herramientas (/89) | Tasa de coincidencia laxa |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 | 43.8% |
| Qwen3.5-4B | 4B | 89 / 100 | 16 | 36 | 40.4% |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | 42 | 47.2% |
| Gemma 4 E4B | 7.5B | 90 / 100 | 15 | 43 | 48.3% |
| Nanbeige4.2-3B | 4.2B declarado | 89 / 100 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 / 100 | 12 | 34 | 38.2% |
| Qwen3.5-2B | 2B | 92 / 100 | 11 | 28 | 31.5% |
| Gemma 4 E2B | 4.6B | 74 / 100 | 8 | **45** | **50.6%** |
| **WebBrain Compass Tiny v1** | **2.6B** | 81 / 100 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 / 100 | 4 | 34 | 38.2% |

## Lo que destaca

- Qwen3.8-27B logra el mejor resultado de acción exacta estricta y la mayor tasa de llamadas estructuradas en el primer turno.
- Gemma 4 E2B encabeza solo la medida laxa: de sus 45 resultados acreditados, 8 son exactos, mientras que 37 son créditos de solo nombre o de prosa equivalente. Qwen3.8 registra 17 resultados exactos y 22 coincidencias laxas adicionales.
- El tamaño del modelo por sí solo no es la historia, pero tampoco lo es la clasificación laxa. Las columnas estricta y laxa miden comportamientos distintos y deben leerse juntas.

## Notas

Las seis filas nuevas —Gemma 4 E2B, Gemma 4 E4B, Gemma 4 12B QAT, Nanbeige4.2-3B, Qwen3.5-4B y Qwen3.5-2B— se ejecutaron localmente como modelos de 4 bits a través de LM Studio. La concurrencia varió de uno a cuatro, así que esta es una tabla de calidad, no una comparación de velocidad. La fila E4B mostrada corresponde a su segunda ejecución con concurrency-2; la primera produjo 13 coincidencias exactas y 42 laxas, lo que ilustra una variación modesta entre ejecuciones.

El runner registra la siguiente respuesta del modelo sin ejecutar la acción del navegador. Son resultados de enrutamiento, no tasas de finalización de tareas de extremo a extremo. La acción de referencia escrita por Sonnet es un objetivo de regresión y no un oráculo: un modelo cauteloso puede inspeccionar antes de actuar de manera razonable. En la comparación emparejada E2B/Qwen3.8, los 19 escenarios acreditados solo a E2B fueron resultados laxos `ideal_name`, no coincidencias exactas de acción y argumentos.

Etiquetas: #WebBrain #BrowserAgent #ToolCalling #CompactMode #Gemma4 #Qwen #CompassTiny
