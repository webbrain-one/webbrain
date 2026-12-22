---
title: >
  13 LLM, 100 tareas de navegador, dos líneas base: ¿qué modelo elige realmente la herramienta correcta?
slug: llm-tool-calling-benchmark
sortOrder: 20
date: 2026-05-23
readTime: 8 min read
description: >
  Hicimos un benchmark de 13 LLM locales y de API en 100 tareas reales de invocación de herramientas de un agente de navegador, frente a la votación por consenso y frente a Claude Sonnet 4.6. El ganador depende de qué pregunta hagas.
excerpt: >
  Hicimos un benchmark de 13 modelos locales y de API en 100 tareas reales de invocación de herramientas de un agente de navegador, frente a la votación por consenso y frente a Claude Sonnet 4.6. El ganador por consenso (Qwen 3.6-35B-A3B con 94%) no es el ganador en coincidencia con Sonnet (Qwen 3.6-27B con 77%) — y esa brecha dice algo útil sobre qué significa “correcto” en la invocación de herramientas.
titleTag: >
  13 LLM, 100 tareas de navegador, dos líneas base: ¿qué modelo elige realmente la herramienta correcta? - Blog de WebBrain
ogTitle: >
  13 LLM, 100 tareas de navegador: ¿qué modelo elige la herramienta correcta?
ogDescription: >
  Benchmark de 13 modelos en tareas reales de agente de navegador frente a la votación por consenso y a Claude Sonnet 4.6. El ganador por consenso no es el ganador en coincidencia con Sonnet.
twitterTitle: >
  13 LLM, 100 tareas de navegador: ¿qué modelo elige la herramienta correcta?
twitterDescription: >
  Ganador por consenso ≠ ganador en coincidencia con Sonnet. Datos completos y explorador interactivo incluidos.
keywords:
  - LLM benchmark
  - tool calling
  - browser agent
  - Qwen 3.6
  - Claude Sonnet
  - consensus voting
  - WebBrain
  - self-hosted LLM
  - MoE
  - Gemma 4
tags:
  - Qwen 3.6
  - Claude Sonnet
  - Gemma 4
html: true
lede: >
  Nuestras publicaciones anteriores del blog se centraron en la visión: qué modelo lee mejor una captura de pantalla. Esta trata de la otra mitad de un agente de navegador: **el uso de herramientas y el razonamiento**. Pasamos 13 modelos por 100 prompts reales de WebBrain y los puntuamos de dos formas: contra el consenso por mayoría y contra Claude Sonnet 4.6. El ganador por consenso no es el ganador en coincidencia con Sonnet — y esa brecha dice algo útil sobre qué significa “correcto” en la invocación de herramientas.
---

## La configuración

WebBrain enruta la automatización del navegador mediante llamadas a herramientas — `click`, `type`, `scroll`, `navigate`, etc. El LLM planificador ve una descripción de la página y un prompt del usuario, y luego elige una herramienta y sus argumentos. Recopilamos 100 prompts representativos de sesiones reales y los ejecutamos en 13 modelos, la mayoría autoalojados en hardware local con llama.cpp y vLLM, más un modelo de API (MiniMax M2.7 a través de OpenRouter).

Cada modelo recibió el mismo prompt de sistema, el mismo contexto de página y la misma instrucción del usuario. Registramos la primera elección de herramienta, la latencia, el conteo de tokens y el coste.

## Dos formas de puntuar

No hay ground truth etiquetado a mano para estos 100 prompts. En su lugar usamos dos señales de referencia:

- **Votación por consenso** — para cada prompt, tomar la herramienta que eligió la mayoría de los 13 modelos. Después puntuar cada modelo según cuántas veces coincidió con la mayoría.
- **Coincidencia con Sonnet 4.6** — usar Claude Sonnet 4.6 (vía API) como referencia sólida. Puntuar cada modelo según cuántas veces su elección coincidió con la de Sonnet.

Ninguna es perfecta. El consenso premia la popularidad, no la corrección — si la mayoría de los modelos comete el mismo error, el consenso es erróneo. Sonnet es un modelo potente pero no infalible, y puede tener preferencias estilísticas que difieran de alternativas igual de válidas. Usar ambas líneas base revela modelos que son *robustos* (coinciden con la multitud) frente a modelos *alineados con una referencia sólida* (siguen el criterio de Sonnet).

## Resultados: tabla de consenso

| # | Modelo | Acuerdo | Tasa de llamadas a herramientas | Tasa de herramientas válidas |
| --- | --- | --- | --- | --- |
| 1 | **Qwen 3.6-35B-A3B** | 94.2% | 93% | 93% |
| 2 | Qwen 3.6-27B | 87.0% | 87% | 87% |
| 3 | Intel Gemma 4-31B-it-int4 | 87.3% | 87% | 87% |
| 4 | Qwen 3.5-4B | 85.8% | 85% | 85% |
| 5 | MiniMax M2.7 | 84.1% | 90% | 90% |
| 6 | Gemma 4-26B-A4B | 81.7% | 89% | 89% |
| 7 | Gemma 4-E2B | 81.5% | 85% | 84% |
| 8 | Gemma 4-E4B | 80.5% | 85% | 85% |
| 9 | Qwen 3.5-9B | 80.0% | 82% | 82% |
| 10 | Browser-Use Qwen 30B-A3B | 78.2% | 84% | 84% |
| 11 | Nemotron Omni 30B | 52.8% | 76% | 75% |
| 12 | Qwen 3.5-0.8B | 48.8% | 88% | 88% |
| 13 | Qwen 3.5-2B | 43.0% | 82% | 82% |

**Ambos modelos de Qwen 3.6 son excelentes aquí.** El MoE 35B-A3B domina el consenso con 94%, y el denso 27B le sigue de cerca con 87%. La arquitectura MoE importa para el despliegue: 35B en total pero solo 3B activos significa que funciona en hardware modesto mientras se apoya en un conjunto de parámetros mucho mayor. La cuantización int4 de Gemma 4 de Intel también entra en el nivel superior. Por debajo, la mayoría de los modelos se agrupan en el rango 78–86%. Los modelos sub-4B (0.8B y 2B) se derrumban — aún *hacen* llamadas a herramientas a tasas altas, pero eligen la herramienta equivocada casi la mitad de las veces.

## Resultados: coincidencia con Sonnet 4.6

| # | Modelo | Coincidencia (todas) | Coincidencia (solo herramientas) | Tasa de llamadas a herramientas |
| --- | --- | --- | --- | --- |
| — | **Claude Sonnet 4.6** <span class="badge badge-good">referencia</span> | 100% | 100% | 92% |
| 1 | **Qwen 3.6-27B** | 77.0% | 77.2% | 90% |
| 2 | MiniMax M2.7 | 77.0% | 76.1% | 90% |
| 3 | Intel Gemma 4-31B-it-int4 | 74.0% | 72.8% | 87% |
| 4 | Qwen 3.5-4B | 73.0% | 71.7% | 85% |
| 5 | Gemma 4-26B-A4B | 71.0% | 70.7% | 89% |
| 6 | Qwen 3.6-35B-A3B | 70.0% | 70.7% | 93% |
| 7 | Qwen 3.5-9B | 70.0% | 69.6% | 82% |
| 8 | Gemma 4-E4B | 68.0% | 68.5% | 85% |
| 9 | Nemotron Omni 30B | 66.0% | 66.3% | 76% |
| 10 | Gemma 4-E2B | 60.0% | 59.7% | 85% |
| 11 | Browser-Use Qwen 30B-A3B | 59.0% | 58.7% | 84% |
| 12 | Qwen 3.5-0.8B | 53.0% | 52.2% | 88% |

Aquí la tabla se reordena. **Qwen 3.6-27B** (el modelo denso, no el MoE) toma el primer puesto con 77% de coincidencia, empatado con MiniMax — lo que convierte al 27B en el más preciso de los dos modelos Qwen medido contra una referencia de frontera. El campeón del consenso, Qwen 3.6-35B-A3B, cae al 6.º puesto con 70%.

## La brecha interesante

El mismo modelo puede quedar 1.º en consenso y 6.º en coincidencia con Sonnet. ¿Qué está pasando?

Qwen 3.6-35B-A3B es el modelo con el que más coinciden los demás — ancla el consenso. Pero Sonnet 4.6 a menudo toma decisiones *distintas* que el MoE 35B no sigue. El 27B denso sigue a Sonnet más de cerca, posiblemente porque Sonnet también es un modelo denso y comparten patrones de razonamiento similares en los casos ambiguos.

<div class="callout">
<strong>Qué significa esto en la práctica:</strong> si estás construyendo un agente de navegador autoalojado y quieres el modelo que toma las decisiones más seguras y predecibles, Qwen 3.6-35B-A3B es tu mejor opción — es con el que todos los demás coinciden. Si quieres el modelo cuyo criterio más se parece al de un modelo de API de frontera, el Qwen 3.6-27B denso está más cerca del razonamiento de Sonnet. Ambas son estrategias válidas. Elige según valores la seguridad del consenso o la alineación con la frontera.
</div>

## Otros hallazgos

### Los modelos Qwen sub-4B no están listos para la invocación de herramientas

Qwen 3.5-0.8B y 3.5-2B mantienen tasas de llamadas a herramientas por encima del 82% — *intentan* llamar herramientas. Pero eligen la equivocada entre el 43% y el 53% de las veces. Una tasa alta de llamadas con baja precisión es peor que negarse a llamar, porque el agente actúa con seguridad en la acción equivocada.

### Gemma 4 es rapidísimo

Los modelos Gemma 4 son los ganadores en latencia en todas partes. Los tiempos de respuesta medianos rondan los 450–630 ms en llama.cpp — los más rápidos de toda la prueba. Los modelos Qwen son notablemente más lentos, y el 27B denso, con ~10.3 segundos, es con diferencia el más lento. No aplicamos ninguna optimización de inferencia (decodificación especulativa, batching continuo, ajuste de cuantización) a los modelos Qwen, así que hay margen para cerrar esa brecha. Pero tal como vienen de fábrica, si necesitas enrutamiento de herramientas por debajo del segundo, Gemma 4 es la respuesta.

### MiniMax M2.7: sólido pero con contrapartidas

MiniMax M2.7 empata en el primer puesto en coincidencia con Sonnet con 77% y obtiene buenos resultados en consenso. Es un modelo de invocación de herramientas genuinamente bueno. Pero no tiene capacidad de visión y es un modelo mucho más grande en parámetros — no puedes autoalojarlo en hardware de consumo. Para un agente de navegador que necesita tanto enrutamiento de herramientas *como* comprensión de capturas de pantalla, MiniMax solo puede cubrir uno de esos roles. Costó $0.16 la ejecución completa de 100 prompts vía OpenRouter, lo cual es barato para una API pero infinitamente más que los modelos autoalojados a $0.

### Nemotron Omni 30B es sólido

El Nemotron Omni 30B-A3B de NVIDIA no encabeza ninguna tabla aquí, pero es una opción fiable de gama media con 53% de consenso y 66% de coincidencia con Sonnet. Su tasa de llamadas más baja (76%) significa que es más conservador al enrutar — a veces renuncia a elegir una herramienta antes que adivinar mal. En casos de uso donde los falsos positivos son costosos, esa cautela tiene valor.

### Qwen 3.5-4B: la mayor sorpresa del benchmark

Este es el resultado que de verdad nos sorprendió. Con solo 4B de parámetros, Qwen 3.5-4B alcanza 86% de acuerdo en consenso y 73% de coincidencia con Sonnet — competitivo con modelos 7 veces más grandes. Supera al Qwen 9B en ambas métricas. Vence a todas las variantes de Gemma 4 en consenso. Incluso supera por poco a MiniMax en coincidencia con Sonnet. Para la cantidad de VRAM que usa (≤8 GB), la calidad de invocación de herramientas es notable. Si estás construyendo un agente de navegador en hardware restringido, este modelo diminuto merece consideración seria.

### Sub-2B: Gemma 4-E2B es el mejor de los pequeños

En la categoría de peso más pequeña (menos de 2B de parámetros), Gemma 4-E2B supera claramente tanto a Qwen 3.5-0.8B como a 3.5-2B. Alcanza 82% de acuerdo en consenso donde los dos modelos Qwen sub-2B solo logran 43–49%. El E2B también tiene la latencia más rápida de todo el benchmark. No es lo bastante preciso para confiar en él sin supervisión, pero si necesitas un modelo diminuto para prefiltrado o enrutamiento especulativo en hardware muy limitado, Gemma 4-E2B es la única opción sub-2B que vale la pena considerar.

## Explora los datos brutos

Todos los datos del benchmark son abiertos. El repositorio contiene tanto hojas de cálculo como un explorador HTML interactivo que permite profundizar en las diferencias por tarea:

- [github.com/webbrain-one/webbrain/tree/main/test/llm/analysis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis)

Archivos incluidos:

- `llm_browser_agent_vs_consensus.xlsx` — benchmark de consenso completo con desgloses por tarea
- `llm_browser_agent_vs_sonnet.xlsx` — comparación con Sonnet 4.6 con desgloses por tarea
- `llm_browser_agent_vs_sonnet_simple.html` — tabla interactiva y matriz por tarea (ábrelo localmente en un navegador)

## Qué hacemos con esto

WebBrain ya usa Qwen 3.6-35B-A3B como planificador predeterminado para despliegues autoalojados. Este benchmark confirma esa elección para el enrutamiento seguro por consenso. También estamos explorando un enfoque híbrido: usar el MoE para enrutamiento rápido en prompts claros, y recurrir al 27B denso (o a una llamada a la API de Sonnet) en los casos ambiguos donde el criterio de frontera importa más que la velocidad.

Los datos por tarea también revelaron categorías específicas de prompts en las que todos los modelos locales se desvían de Sonnet — estos son candidatos a prompts de sistema mejorados o ejemplos few-shot en el pipeline de invocación de herramientas.

Tags: #LLM #Benchmark #ToolCalling #BrowserAgent
