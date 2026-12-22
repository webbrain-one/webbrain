---
title: >
  Spark-X2.6, LFM3, MiniCPM-V 4.7 y los modelos VLD de WebBrain: enrutamiento compacto de agentes en NVIDIA RTX 5060
slug: spark-x26-lfm3-minicpm-v47-tool-routing
sortOrder: -440
date: 2026-10-29
readTime: 9 min read
description: >
  Benchmark congelado de agentes compactos que compara Spark-X2.6-4B, Liquid AI LFM3-1.7B, MiniCPM-V-4.7-1B, WebBrain-Compass-VLD-Tiny-v5 y LFM3-VLD-2B en local sobre dos GPU NVIDIA RTX 5060 Ti.
excerpt: >
  Ejecuciones oficiales en Q4 GGUF de Spark-X2.6-4B, LFM3-1.7B, MiniCPM-V 4.7, WebBrain-Compass-VLD-Tiny-v5 y LFM3-VLD-2B en el benchmark de navegador congelado de WebBrain, con ejecución paralela en dos GPU RTX 5060 Ti y una tabla histórica ampliada de 20 modelos.
keywords:
  - Spark-X2.6
  - Liquid AI LFM3
  - MiniCPM-V 4.7
  - WebBrain Compass VLD
  - LFM3-VLD
  - lfm3-vld-2b
  - webbrain-compass-vld-tiny-v5
  - browser agent benchmark
  - tool calling
  - NVIDIA RTX 5060 Ti
  - llama.cpp
tags:
  - Spark-X2.6
  - Liquid AI LFM3
  - MiniCPM-V 4.7
  - WebBrain Compass VLD
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Evaluamos **Spark-X2.6-4B, Liquid AI LFM3-1.7B, MiniCPM-V-4.7-1B, WebBrain-Compass-VLD-Tiny-v5 y LFM3-VLD-2B** en local sobre dos GPU NVIDIA GeForce RTX 5060 Ti utilizando checkpoints Q4_K_M GGUF oficiales con revisión fijada. El benchmark ejecutó el contrato Compacto congelado del 7 de septiembre de WebBrain sobre 100 prompts de enrutamiento de primer turno y 100 escenarios multirturno con semilla.

Spark-X2.6-4B lidera los modelos evaluados en el emparejamiento estricto de acción exacta con **11/89 (12.4%)**. webbrain-compass-vld-tiny-v5 y lfm3-vld-2b lideran el emparejamiento más flexible por familia de herramientas con **32/89 (36.0%)**.

## Comparación: los modelos recién evaluados

La suite contiene 100 prompts de primer turno y 100 escenarios con semilla. Once escenarios Dev quedan fuera del modo Compacto, por lo que quedan **89 escenarios puntuados**. Estricto significa que la siguiente llamada a herramienta del modelo coincide con el nombre de la herramienta de referencia **y con sus argumentos**. El emparejamiento flexible además acredita coincidencias de nombre de herramienta con argumentos divergentes y prosa terminal que responde a la pregunta del usuario sin llamar a herramientas redundantes. La cobertura de llamadas estructuradas mide si el modelo emitió llamadas a herramienta JSON válidas.

| Modelo | Parámetros | Llamadas estructuradas de primer turno (/100) | Acción exacta estricta (/89) | Emparejamiento flexible por familia de herramientas (/89) | Tasa flexible |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.6-4B (nuevo Q4)** | 4B | 100 | 11 | 29 | 32.6% |
| **LFM3-1.7B (nuevo Q4)** | 1.7B | 100 | 10 | 19 | 21.3% |
| **MiniCPM-V-4.7-1B (nuevo Q4)** | 1B | 97 | 2 | 27 | 30.3% |
| **webbrain-compass-vld-tiny-v5 (nuevo Q4)** | 1B | 97 | 7 | 32 | 36.0% |
| **lfm3-vld-2b (nuevo Q4)** | 2B | 87 | 1 | 32 | 36.0% |

Todos los modelos usaron las mismas entradas congeladas, la misma cuantización (Q4_K_M), semillas de muestreo deterministas (3407) y concurrency=1 sobre hardware RTX 5060 Ti dedicado. MiniCPM-V-4.7-1B y Liquid AI LFM3-1.7B se ejecutaron en paralelo en las dos GPU RTX 5060 Ti disponibles, seguidos de Spark-X2.6-4B, WebBrain-Compass-VLD-Tiny-v5 y LFM3-VLD-2B en CUDA2. Se verificaron los resúmenes SHA-256 antes de la inferencia.

## Qué muestran las respuestas

### Preferencias de llamada a herramientas y de inspección

**Spark-X2.6-4B** y **LFM3-1.7B** alcanzaron **100/100** de validez en llamadas estructuradas a herramientas en el enrutamiento de primer turno, lo que demuestra una fuerte adhesión a los esquemas de function calling de OpenAI. Tanto **WebBrain-Compass-VLD-Tiny-v5** como **MiniCPM-V-4.7-1B** alcanzaron **97/100**, respondiendo directamente a tres consultas conversacionales sin invocar herramientas innecesarias, mientras que **LFM3-VLD-2B** alcanzó **87/100**, resolviendo 13 consultas conversacionales con texto terminal directo.

Como se observó en pruebas anteriores con modelos compactos, los modelos pequeños muestran un fuerte sesgo hacia la inspección del árbol ante tareas de navegación web:

| Modelo | Referencia exacta de primer turno (/100) | Llamadas a árbol de primer turno (/100) | Antipatrones de escenario (/89) | Errores de transporte / servidor | Límites de longitud de salida |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.6-4B | 3 | 75 | 2 | 0 | 0 |
| LFM3-1.7B | 5 | 68 | 1 | 0 | 0 |
| MiniCPM-V-4.7-1B | 1 | 53 | 4 | 1 | 0 |
| webbrain-compass-vld-tiny-v5 | 8 | 50 | 8 | 1 | 0 |
| lfm3-vld-2b | 1 | 66 | 2 | 0 | 6 |

- **Spark-X2.6-4B** llamó a `get_accessibility_tree` en 75/100 prompts de primer turno, frente a 78/100 en Spark-X2.5-4B. Emparejó 11/89 acciones estrictas y 29/89 acciones flexibles, igualando la puntuación estricta de su predecesor y mostrando una sólida resistencia a antipatrones (solo 2 veredictos de antipatrón).
- **LFM3-1.7B** mostró una mejora marcada frente a la generación LFM 2.5: su puntuación estricta subió a **10/89** (frente a 4/89 de LFM2.5-2.6B), mientras que sus llamadas de navegación de primer turno alcanzaron 27/100 con solo 1 antipatrón en toda la suite de escenarios. Con 190 ms de latencia media por paso en RTX 5060 Ti, fue el modelo más rápido de la alineación.
- **MiniCPM-V-4.7-1B** mostró mayor diversidad en la selección inicial de herramientas (llamando a fetch_url, click, read_page e inspect_viewport) y alcanzó **27/89 (30.3%)** de emparejamiento flexible por familia de herramientas, pero solo logró 2 emparejamientos estrictos debido a divergencias en los argumentos, junto con 4 antipatrones y 1 error de longitud de contexto.
- **WebBrain-Compass-VLD-Tiny-v5** logró la **mejor puntuación de emparejamiento flexible, 32/89 (36.0%)**, superando a Spark-X2.6-4B (29/89) y a MiniCPM-V-4.7-1B base (27/89). También lideró todos los modelos en emparejamiento exacto de referencia de primer turno con **8/100**, mostrando la menor dependencia de consultas al árbol (50/100). Ajustado específicamente para la fundamentación de GUI de navegador y el enrutamiento de decisiones, produjo 7 coincidencias estrictas de escenario (más del triple que las 2 de MiniCPM-V base) y favoreció la navegación directa, la entrada de formularios (`type_ax`) y los clics frente a la consulta pasiva del árbol.
- **LFM3-VLD-2B** alcanzó la **mejor puntuación de emparejamiento flexible a la par, 32/89 (36.0%)**, igualando a WebBrain-Compass-VLD-Tiny-v5. Ajustado con el método Pegasus VLD sobre la columna vertebral híbrida de convolución/atención de Liquid AI, mostró una evasión de antipatrones casi perfecta (solo 2/89 en toda la suite de escenarios) y 0 errores, demostrando que la fundamentación de decisiones específica de la tarea eleva sustancialmente la capacidad de enrutamiento compacto de Liquid AI (de 19/89 a 32/89).

## Progresión generacional: Spark, LFM, MiniCPM y WebBrain VLD

La comparación de los nuevos lanzamientos frente a sus predecesores directos en el benchmark congelado de WebBrain revela refinamientos arquitectónicos notables:

1. **Spark-X2.6 frente a Spark-X2.5**: Spark-X2.6-4B mantiene una ejecución estricta de primer nivel (11/89) y una fidelidad de llamadas estructuradas limpia del 100%, con menor sesgo de inspección de árbol y mayor rendimiento de evaluación de prompts en los núcleos tensoriales Ada/Blackwell modernos.
2. **Liquid AI LFM3 frente a LFM2.5**: LFM3-1.7B más que duplica la puntuación estricta de LFM2.5-2.6B (10/89 frente a 4/89) requiriendo un 35% menos de parámetros y funcionando con casi 500 tokens/s de rendimiento total en llama.cpp.
3. **WebBrain-Compass-VLD-Tiny-v5 frente a MiniCPM-V 4.7 base**: aunque ambos comparten la misma arquitectura compacta de 1B y los mismos pesos Q4_K_M de 672MB, el ajuste VLD alineado a la tarea de WebBrain mejora drásticamente la precisión de herramientas: el emparejamiento estricto sube de 2/89 a 7/89 y el flexible alcanza 32/89.
4. **LFM3-VLD-2B frente a LFM3-1.7B base**: aplicar el entrenamiento de decisiones VLD de WebBrain a la arquitectura híbrida de 2B de Liquid AI aumenta el emparejamiento flexible de herramientas en +14.7 puntos porcentuales (36.0% frente a 21.3%), manteniendo un perfil de ejecución excepcionalmente limpio (2 antipatrones, 0 errores). Los dos ajustes VLD de WebBrain empatan ahora en el primer lugar entre todos los modelos compactos evaluados en enrutamiento por familia de herramientas.

## Comparación completa con modelos compactos históricos

La siguiente tabla compila todos los modelos evaluados en el contrato Compacto congelado de WebBrain, ordenados por puntuación estricta y luego por puntuación flexible:

| Modelo | Parámetros | Llamadas estructuradas de primer turno (/100) | Acción exacta estricta (/89) | Emparejamiento flexible por familia de herramientas (/89) | Tasa flexible |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B reported | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| Spark-X2.5-4B | 4B | 96 | 11 | 30 | 33.7% |
| **Spark-X2.6-4B (nuevo Q4)** | 4B | 100 | 11 | 29 | 32.6% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **LFM3-1.7B (nuevo Q4)** | 1.7B | 100 | 10 | 19 | 21.3% |
| Spark-X2.5-1.7B | 1.7B | 99 | 9 | 37 | 41.6% |
| MiniCPM5-2B | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| **webbrain-compass-vld-tiny-v5 (nuevo Q4)** | 1B | 97 | 7 | 32 | 36.0% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 | 4 | 34 | 38.2% |
| **MiniCPM-V-4.7-1B (nuevo Q4)** | 1B | 97 | 2 | 27 | 30.3% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |
| **lfm3-vld-2b (nuevo Q4)** | 2B | 87 | 1 | 32 | 36.0% |

## Configuración de hardware y metodología

Las ejecuciones se realizaron en local sobre Ubuntu 24.04 con dos GPU **NVIDIA GeForce RTX 5060 Ti** (16GB de VRAM cada una). MiniCPM-V-4.7-1B se ejecutó en CUDA2 (puerto 18080) y LFM3-1.7B en CUDA1 (puerto 18081) simultáneamente, seguidos de Spark-X2.6-4B, WebBrain-Compass-VLD-Tiny-v5 y LFM3-VLD-2B en CUDA2.

El backend de serving fue la compilación b11960 de `llama.cpp` con aceleración CUDA, Flash Attention habilitado, semilla de muestreo 3407, temperatura Act 0.15, temperatura Ask 0.3, top-p 1, top-k 0, min-p 0 y penalización de repetición 1. Se usaron plantillas de chat nativas de Jinja con razonamiento/pensamiento deshabilitado para medir el enrutamiento central de agentes.

| Modelo | Repositorio GGUF oficial | Revisión fijada | GGUF SHA-256 |
| --- | --- | --- | --- |
| Spark-X2.6-4B | [XHToken/Spark-X2.6-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF) | `0e8aa39a34063946ce07bbaaff392093b11b6829` | `91cb2811aebb47ac916aa619d27d4cdd7f4143106b7917accb8ead4cd7f5cbd9` |
| LFM3-1.7B | [LiquidAI/LFM3-1.7B-GGUF](https://huggingface.co/LiquidAI/LFM3-1.7B-GGUF) | `bad5729bba61d076fff20d2548e62526665af215` | `3793e1e6e2266919d6e015287221b41100175a98eddaba92e111aed3b05c93c4` |
| MiniCPM-V-4.7-1B | [openbmb/MiniCPM-V-4.7-1B-gguf](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) | `345adbfa02c4a4671e61b7c75502dc9bf24fa93d` | `f18f594747e5317ab490cff9c06339c9cfb89acbe2f02ebc48a4e167bc23576d` |
| webbrain-compass-vld-tiny-v5 | [webbrain-one/webbrain-compass-vld-tiny-v5-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-gguf) | `5e51ae116a813baa3b39763864e6a26e0ff36fb5` | `0c86a9d444fd65b241b5daacb2f8e877637d5d8f6f3645ebcb6eba250027a8f6` |
| lfm3-vld-2b | [webbrain-one/lfm3-vld-2b-gguf](https://huggingface.co/webbrain-one/lfm3-vld-2b-gguf) | `5b541a3b2a448a72a9ac9f9aea4b04787a7590c0` | `84e7ba7b57b38523e1f90c675f614dadf7ae87af19323f2e05f6914cf1296ddc` |

Descargue los [datos de comparación completos](/blog/spark-x26-lfm3-minicpm-v47-tool-routing/comparison.json). Las trazas por caso, los registros y las auditorías de evidencia en bruto se almacenan en `test/llm/analysis/2026-10-29-spark-lfm-minicpm-compact/`.
