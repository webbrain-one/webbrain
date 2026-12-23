---
title: >
  Presentamos WebBrain Compass Tiny: enrutamiento Compact de herramientas a escala edge para WebBrain
slug: webbrain-compass-tiny-v1
sortOrder: -281
date: 2026-09-05
readTime: 6 min read
description: >
  WebBrain Compass Tiny v1 es una vista previa privada de un modelo de 2.6B creado para el bucle de herramientas Compact de WebBrain. En nuestra primera batería de enrutamiento iguala a Qwen3.6-35B-A3B en conformidad con el nombre de herramienta esperado y supera en ocho resultados de enrutamiento al modelo base LFM2.5 local con el que fue entrenado, en un tamaño pensado para el despliegue en el edge.
excerpt: >
  Un modelo de 2.6B no reemplaza a uno de 35B en el razonamiento general. Pero dentro del bucle de enrutamiento Compact, estrecho y con forma de producción, de WebBrain, Compass Tiny v1 alcanza la misma conformidad de nombre de herramienta que Qwen3.6-35B-A3B y supera a su modelo base local equivalente en ocho resultados de enrutamiento.
titleTag: >
  Presentamos WebBrain Compass Tiny v1 - Blog de WebBrain
ogTitle: >
  WebBrain Compass Tiny v1: enrutamiento Compact de herramientas de navegador en el edge
ogDescription: >
  Un primer vistazo a la vista previa del modelo Compact de 2.6B de WebBrain, su benchmark de enrutamiento de herramientas y lo que exigiría un lanzamiento de pesos abiertos.
twitterTitle: >
  WebBrain Compass Tiny v1: un modelo Compact a escala edge
twitterDescription: >
  Compass Tiny v1 iguala a un modelo Qwen de 35B en el enrutamiento por nombre de herramienta de WebBrain Compact. Llegan más pruebas y el trabajo de v1.1/v2.
keywords:
  - WebBrain Compass Tiny
  - browser agent
  - tool calling
  - compact mode
  - edge AI
  - LFM2.5
  - Qwen
tags:
  - WebBrain Compass Tiny
  - edge AI
  - LFM 2.5
  - Qwen
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain Compass Tiny v1 es nuestro primer modelo a escala edge construido para el bucle de herramientas de navegador Compact.** No afirmamos que 2.6B parámetros igualen a un modelo de 35B en razonamiento general. Lo que muestra esta primera batería es más acotado: una política de enrutamiento enfocada y con fundamento puede hacer que un modelo pequeño sea útil dentro de un agente de navegador real. Compass iguala a Qwen3.6-35B-A3B a la hora de elegir el nombre de herramienta esperado y supera en ocho resultados de enrutamiento al modelo base LFM2.5-2.6B con el que fue entrenado. Qwen3.8-27B sigue siendo el líder de calidad allí donde su coste y su huella encajan.
---

## La versión corta

Compass Tiny v1 es hoy una vista previa privada. Estamos preparando un lanzamiento de pesos abiertos para que pueda descargarse y ejecutarse en local, una vez que se completen las comprobaciones restantes de lanzamiento, procedencia y empaquetado. Hasta que ese trabajo termine, no es una descarga pública, y este artículo no es un anuncio de lanzamiento.

El modelo está ajustado para tres comportamientos Compact en WebBrain:

1. Responder o hacer una pregunta aclaratoria cuando ese es el siguiente paso justificado.
2. Emitir una llamada a herramienta Compact fundamentada cuando el contexto de la página la respalda.
3. Abstenerse o escalar cuando la ejecución directa no estaría justificada.

Eso es más estrecho que "ser un modelo universalmente más inteligente", y esa estrechez es el punto. Un agente de navegador tiene que elegir su siguiente acción dentro de un conjunto de herramientas restringido.

## Qué medimos

Ejecutamos la batería actual de Compact para Chrome: 100 casos de primera acción y 100 escenarios con estado. Once de los escenarios están deliberadamente fuera del alcance de Compact, así que se excluyen del denominador de calidad de escenarios. Eso deja 89 escenarios puntuados.

La tabla informa dos señales distintas. Acción de referencia exacta significa que la herramienta y los argumentos coincidieron con la acción canónica siguiente. Nombre de herramienta esperado acredita al modelo por recurrir a la herramienta correcta incluso cuando los argumentos difieren, lo que mide el enrutamiento y no una tarea de navegador completada.

La acción canónica siguiente fue redactada por Sonnet. Funciona como referencia de regresión, no como oráculo para toda estrategia razonable en un navegador en vivo: un modelo cuidadoso podría inspeccionar algo antes de hacer clic directamente en ello. Tenlo presente al leer la columna de referencia exacta.

| Modelo | Parámetros | Llamadas estructuradas en el primer turno | Acción de referencia exacta (de 89) | Nombre de herramienta esperado (de 89) |
| --- | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | **42** |
| **WebBrain Compass Tiny v1** | **2.6B** | **81 / 100** | 4 | **42** |
| LFM2.5-2.6B base (local) | 2.6B | 80 / 100 | 4 | 34 |
| Qwen3.5-9B | 9B | 84 / 100 | 2 | 12 |

Así que Compass no supera al modelo de 35B en la referencia estricta. Lo iguala en enrutamiento por nombre de herramienta en esta batería Compact. También queda 30 resultados de nombre de herramienta esperado por encima del Qwen de 9B y ocho por encima del modelo base LFM local. Para un modelo pensado para ejecutarse cerca del borde del producto, donde el tamaño, la VRAM, la latencia y la controlabilidad pesan tanto como la capacidad general bruta, esa es una buena posición de partida.

## La comparación controlada con el modelo base

La fila del modelo base es la comparación que más nos importa. Servimos la revisión base fijada de `LiquidAI/LFM2.5-2.6B` en local a través de la misma versión de vLLM, el mismo analizador LFM2, el mismo tokenizador, la misma precisión BF16, la misma ventana de contexto de 32K, el mismo prompt Compact, las mismas herramientas y el mismo banco de pruebas que usamos para Compass.

El modelo base produjo 80 llamadas estructuradas en el primer turno, cuatro acciones de escenario de referencia exacta y 34 resultados de nombre de herramienta esperado. Compass produjo 81, cuatro y 42. En esta medición deliberadamente estrecha, el ajuste fino deja el recuento de referencia exacta donde estaba y añade ocho resultados de enrutamiento Compact esperado.

Ese es un resultado acotado y preferimos informarlo como tal. Compass no da un salto amplio de inteligencia general sobre su base. El entrenamiento específico de WebBrain movió la política de enrutamiento de la siguiente acción en la dirección que queríamos, sin hacer el modelo más grande.

## Dónde siguen ganando los modelos más grandes

Qwen3.8-27B es el mejor modelo de esta comparación si su presupuesto y su huella de despliegue son aceptables. Tiene la puntuación más alta de referencia exacta, emite una llamada a herramienta en el primer turno casi todas las veces y completó los escenarios con rapidez en esta ejecución.

Compass no se posiciona como reemplazo de esa clase. La afirmación es más pequeña: un especialista de 2.6B ya puede manejar una decisión WebBrain Compact bien delimitada, de modo que cada paso de navegador de bajo riesgo ya no tiene que pasar por un planificador mucho más grande.

Qwen3.6-35B-A3B es también un punto de referencia importante, y su empate con Compass en nombre de herramienta esperado no debe leerse en exceso como una inteligencia general equivalente. Es evidencia de especialización en la tarea. No dice nada sobre razonamiento amplio, programación, conocimiento, amplitud multilingüe ni fiabilidad de navegador a largo plazo.

## Qué pasa después

La evaluación apenas está comenzando. Estamos añadiendo más superficies de navegador, trayectorias más largas, recuperación de resultados de herramientas, comportamiento de escalado calibrado y casos multilingües más amplios.

La hoja de ruta de trabajo tiene Compass v1.1 y eventualmente v2, con más datos, evaluaciones más dirigidas y artefactos de lanzamiento más claros. Si ese trabajo se materializa, esta vista previa privada se convertirá en una opción de pesos abiertos para equipos que quieran comportamiento Compact nativo de WebBrain sin enrutar cada acción a través de un modelo grande de la nube.

## Notas de reproducibilidad

Todos los modelos de la tabla se ejecutaron contra el mismo banco Compact de Chrome y los mismos esquemas estructurados de herramientas. El ejecutor captura la siguiente respuesta y no ejecuta la acción de navegador, así que estas cifras son métricas de enrutamiento y no tasas de éxito de extremo a extremo. Las rutas de proveedor, el comportamiento de muestreo y las revisiones de los modelos cambian con el tiempo, así que leed esto como una instantánea fechada de un benchmark y no como una clasificación permanente.

Etiquetas: #WebBrain #CompassTiny #BrowserAgent #ToolCalling #EdgeAI #CompactMode #LFM25 #OpenWeights
