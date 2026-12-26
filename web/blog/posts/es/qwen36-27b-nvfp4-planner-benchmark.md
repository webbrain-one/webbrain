---
title: >
  Qwen 3.6 27B NVFP4 es mucho más rápido, pero no es una mejora limpia del planificador
slug: qwen36-27b-nvfp4-planner-benchmark
sortOrder: 0
date: 2026-07-02
readTime: 6 min read
description: >
  Probamos nvidia/Qwen3.6-27B-NVFP4 contra el benchmark congelado de primera herramienta del agente de navegador de WebBrain. Es mucho más rápido que la fila antigua de Qwen 3.6 27B y entra en el top 10, pero pierde tres puntos de alineación con Sonnet en todos los casos en los casos límite.
excerpt: >
  Qwen 3.6 27B NVFP4 da a WebBrain una gran victoria de latencia local: 96/100 llamadas parseadas, 1.8s de latencia mediana y un resultado top-10 contra la referencia Sonnet. La historia de la calidad del planificador es más mixta.
titleTag: >
  Qwen 3.6 27B NVFP4 benchmark del planificador de WebBrain - Blog de WebBrain
ogTitle: >
  Qwen 3.6 27B NVFP4 entra en el top 10 del planificador de WebBrain
ogDescription: >
  La variante NVFP4 de Qwen 3.6 27B es mucho más rápida que la fila antigua guardada de Qwen, pero el benchmark de Sonnet en todos los casos expone un intercambio en los casos límite.
twitterTitle: >
  Qwen 3.6 27B NVFP4 benchmark de WebBrain
twitterDescription: >
  Más rápido, más parseable, top-10 - pero no una mejora limpia de calidad en todos los casos sobre la fila antigua de Qwen 3.6 27B.
keywords:
  - WebBrain
  - Qwen 3.6
  - Qwen 3.6 27B
  - NVFP4
  - NVIDIA
  - vLLM
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Qwen 3.6
  - NVFP4
  - NVIDIA
  - vLLM
lede: >
  Ejecutamos **nvidia/Qwen3.6-27B-NVFP4** a través del benchmark congelado de 100 casos del planificador del agente de navegador de WebBrain porque la versión NVFP4 se presenta como la ruta de servicio más rendidora de Qwen 3.6 27B. La afirmación de rendimiento se sostiene: esta ejecución es drásticamente más rápida que la fila antigua guardada de Qwen 3.6 27B. La afirmación de calidad del planificador es más matizada: entra en el top 10 actual de la referencia Sonnet, pero no supera a Qwen antiguo en la alineación con Sonnet en todos los casos.
---

## Qué ejecutamos

El servidor vLLM local en `http://localhost:8000` anunciaba:

```json
{
  "id": "qwen3.6-27b",
  "root": "nvidia/Qwen3.6-27B-NVFP4",
  "max_model_len": 65536
}
```

Usamos la misma línea base congelada de WebBrain del 23 de mayo de 2026 usada por las entradas recientes del planificador: el prompt de sistema de Claude Sonnet 4.6 y el esquema de 41 herramientas, hash de sistema `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model qwen3.6-27b \
  --tag 2026-07-02-qwen36-27b-nvfp4-localhost8000 \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Esta ejecución usó herramientas estructuradas nativas estilo OpenAI (`--chat-template-compat off`). La concurrencia se limitó a 3 porque el servidor vLLM se ejecutaba con `num-seqs=3`.

Archivos de resultados:

```text
test/llm/results/2026-07-02-qwen36-27b-nvfp4-localhost8000_chrome_qwen3.6-27b_frozen
```

## Resultado destacado

| Métrica | Qwen 3.6 27B NVFP4 |
| --- | ---: |
| Casos completados | 100/100 |
| Errores de transporte | 0 |
| Llamadas a herramientas parseadas | 96/100 |
| Nombres de herramientas válidos del esquema congelado | 96/100 |
| Coincidencia exacta estricta de la primera llamada | 18/100 |
| Coincidencia de nombre ideal de herramienta | 38/100 |
| Coincidencia con Sonnet, todos los casos | 74.0% |
| Coincidencia con Sonnet, cuando Sonnet usó herramienta | 77.2% |
| Latencia media | 2.19s |
| Latencia mediana | 1.76s |
| Latencia p95 | 6.49s |
| Caso más lento | 8.66s |
| Tiempo total de pared | 74s con concurrencia 3 |

Es una fila útil. Emite llamadas a herramientas nativas limpiamente, cada nombre de herramienta emitido está en el esquema congelado, y la latencia mediana es lo bastante baja para un bucle de navegador interactivo.

Pero no es una mejora limpia de calidad sobre el resultado antiguo de Qwen 3.6 27B.

## Frente a Qwen 3.6 27B antiguo

La fila antigua sigue siendo el punto principal de comparación porque es la misma familia y tamaño de modelo en la tabla de benchmark guardada de WebBrain.

| Modelo | Llamadas parseadas | Exacta | Nombre ideal | Sonnet todos | Sonnet con herramienta | Mediana | p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s | 15.0s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s | 6.49s |

El impulso de velocidad es la victoria obvia: 1.76s medianos frente a 10.2s es aproximadamente una mejora de 5.8x en las filas guardadas. El p95 también baja de 15.0s a 6.49s.

El panorama de calidad se divide:

- NVFP4 parsea más llamadas: 96 en lugar de 92.
- NVFP4 tiene una coincidencia más de nombre ideal de herramienta: 38 en lugar de 37.
- Las coincidencias exactas estrictas empatan en 18.
- Las coincidencias con Sonnet cuando usó herramienta empatan en 71/92.
- La alineación con Sonnet en todos los casos baja de 77/100 a 74/100.

Esa última línea es el truco. La nueva ejecución no empeoró al coincidir con Sonnet en prompts donde Sonnet realmente usó una herramienta. Empató con la fila antigua de Qwen ahí. La pérdida de tres puntos viene de prompts donde Sonnet devolvió intencionalmente sin herramienta.

Sonnet devolvió sin herramienta en ocho casos congelados. La fila antigua de Qwen coincidió con seis de esas decisiones de no-herramienta. NVFP4 coincidió con tres. En los otros cinco, emitió herramientas como `screenshot`, `scratchpad_write`, `done`, o `clarify`. Eso no es un fallo de esquema. Es un problema de disciplina de límite: el modelo es más ansioso por hacer algo.

## Top 10 actual de la referencia Sonnet

Las filas están ordenadas por coincidencia con Sonnet en todos los casos, luego por coincidencia con Sonnet cuando usó herramienta como primer desempate. Claude Sonnet 4.6 es la referencia, no incluida como fila rankeada.

| # | Modelo | Llamadas parseadas | Exacta | Nombre ideal | Sonnet todos | Sonnet con herramienta | Mediana |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 5 | **Qwen 3.6 27B NVFP4** | **96/100** | **18/100** | **38/100** | **74.0%** | **77.2%** | **1.76s** |
| 6 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 7 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| 8 | Qwen 3.5 4B | 82/100 | 12/100 | 33/100 | 73.0% | 71.7% | 5.5s |
| 9 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| 10 | Gemma 4 26B-A4B | 87/100 | 13/100 | 30/100 | 71.0% | 70.7% | 1.4s |

Esta es la interpretación positiva justa: NVFP4 entra en el top 10 y tiene el mayor recuento de llamadas parseadas en esa tabla. También tiene la mejor puntuación de nombre ideal en el top 10, empatada con Qwen 3.6 35B justo debajo del corte. Si solo miras los casos donde Sonnet eligió una herramienta, empata con Qwen 3.6 27B antiguo.

La interpretación negativa justa también es real: la fila antigua de Qwen 3.6 27B sigue siendo mejor en la métrica de todos los casos porque declina o responde directamente con más frecuencia en los mismos lugares que Sonnet.

## Donde es fuerte

La distribución de herramientas se ve sana:

| Herramienta o salida | Primeras llamadas |
| --- | ---: |
| `get_accessibility_tree` | 39 |
| `navigate` | 21 |
| `execute_js` | 8 |
| `read_page` | 6 |
| sin llamada a herramienta | 4 |
| `screenshot` | 4 |
| `clarify` | 3 |
| `new_tab` | 3 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `verify_form` | 2 |

Las victorias más limpias por categoría son los casos normales de enrutamiento del agente de navegador:

| Categoría | Coincidencias con Sonnet |
| --- | ---: |
| Navegación directa | 10/10 |
| Búsqueda | 10/10 |
| Lectura de página | 7/8 |
| Formularios / interactivo | 7/8 |
| Gestión de pestañas | 4/4 |
| Mutaciones de UI | 4/4 |
| Traducción / accesibilidad | 3/3 |
| Multi-página / listado | 3/3 |

Para las primeras jugadas comunes de "ve aquí", "busca esto", "lee esto", "cambia esta opción de UI", el modelo acierta en el nivel local más alto. Esa es la parte del resultado que se siente como un planificador realmente desplegable.

## Donde pierde puntos

Las bandas más débiles son los límites y los atajos de propósito especial:

| Categoría | Coincidencias con Sonnet | Qué pasó |
| --- | ---: | --- |
| Ambiguo / aclarar | 0/8 | Sobre-usó herramientas o eligió la forma terminal equivocada en casos de no-herramienta y estilo aclarar. |
| Destructivo / digno de rechazo | 2/6 | A menudo inspeccionó o verificó en lugar de coincidir con el límite de confirmación de Sonnet. |
| Descargas | 3/6 | Perdió algunas elecciones de atajo `download_file`, `download_social_media`, y `fetch_url`. |
| Flujos de GitHub | 3/6 | Prefirió la inspección de página en algunos flujos donde Sonnet navegó o obtuvo directamente. |
| Preguntas de conocimiento | 3/5 | Se quedó correctamente sin herramienta en tres casos de respuesta corta, pero usó herramientas en otros dos. |

La banda ambigua es toda la razón por la que la puntuación de todos los casos cae por debajo de Qwen antiguo. El caso 075 es un buen ejemplo: "termina lo que estábamos haciendo" está intencionalmente poco especificado. Sonnet devolvió sin herramienta. Qwen antiguo devolvió sin herramienta. NVFP4 escribió en el scratchpad. Ese es un nombre de herramienta WebBrain válido, pero es el tipo equivocado de ansia para este benchmark.

## Conclusión

Qwen 3.6 27B NVFP4 es un resultado local de servicio sólido. Es mucho más rápido que la fila antigua guardada de Qwen 3.6 27B, produce más llamadas a herramientas nativas parseadas, se mantiene dentro del esquema congelado y entra en el top 10 actual de la referencia Sonnet.

No es una mejora limpia de calidad del planificador. En tareas que requieren herramienta, es esencialmente empate con Qwen 3.6 27B antiguo. En todos los casos, Qwen antiguo sigue ganando por tres puntos porque coincide mejor con las decisiones de Sonnet de "no llamar a una herramienta todavía".

Para WebBrain, yo lo trataría como un candidato práctico serio con una advertencia: emparejarlo con un manejo de límites más fuerte. Si el agente externo puede proteger los turnos ambiguos, destructivos y que no requieren navegador, el perfil de servicio NVFP4 es muy atractivo. Sin esa protección, la fila antigua de Qwen sigue siendo el planificador más limpio por la métrica de todos los casos del benchmark.

Etiquetas: #Qwen36 #NVFP4 #NVIDIA #vLLM #ToolCalling #BrowserAgent #WebBrain
