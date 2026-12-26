---
title: >
  Ornith-1.0-35B en el benchmark congelado de planificadores de WebBrain
slug: ornith-35b-webbrain-planner-benchmark
sortOrder: -30
date: 2026-06-26
readTime: 6 min read
description: >
  Ejecutamos Ornith-1.0-35B en el benchmark congelado de WebBrain de 100 casos sobre la primera herramienta de un agente de navegador, después de que la ficha del modelo de DeepReinforce reclamara victorias frente a Qwen3.6-35B y Gemma4-31B en benchmarks de programación agéntica.
excerpt: >
  Ornith-1.0-35B es un planificador local potente y supera por poco a Qwen 3.6 35B en la alineación con Sonnet de todos los casos de WebBrain. No supera a Gemma 4 31B QAT en este entorno de agente de navegador.
titleTag: >
  Ornith-1.0-35B en el benchmark congelado de planificadores de WebBrain - Blog de WebBrain
ogTitle: >
  Ornith-1.0-35B entra en el benchmark congelado de planificadores de WebBrain
ogDescription: >
  Las afirmaciones de Ornith como agente de programación son impresionantes. En el benchmark de planificadores de agente de navegador de WebBrain, se sitúa cerca del nivel de planificadores alojados/locales, pero no alcanza a Gemma 4 31B.
twitterTitle: >
  Ornith-1.0-35B benchmark de planificadores de WebBrain
twitterDescription: >
  Ornith-1.0-35B frente a Gemma 4 31B y Qwen 3.6 35B en el benchmark congelado de primera herramienta para agentes de navegador de WebBrain.
keywords:
  - WebBrain
  - Ornith
  - Ornith-1.0-35B
  - DeepReinforce
  - browser agent
  - tool calling
  - planner benchmark
  - Gemma 4
  - Qwen 3.6
tags:
  - Ornith
  - DeepReinforce
  - Gemma 4
  - Qwen 3.6
lede: >
  La ficha del modelo **Ornith-1.0-35B** de DeepReinforce lanza una afirmación audaz para un modelo abierto de agente de clase 35B: en sus benchmarks publicados de programación agéntica, supera a las filas comparables de Qwen 3.6 35B y Gemma 4 31B. Ejecutamos el endpoint local `ornith-35b` en el benchmark congelado de planificadores de agente de navegador de WebBrain para ver si esa ventaja se transfiere al control del navegador por primera herramienta. La respuesta es ambivalente: Ornith es bueno, pero aquí no supera a Gemma 4 31B.
---

## La afirmación

[Ornith-1.0-35B](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B) es el miembro MoE de 35B de la familia Ornith 1.0 de DeepReinforce. La ficha del modelo describe la familia como de código abierto, con licencia MIT y post-entrenada para programación agéntica con RL. Su tabla de benchmarks compara Ornith-1.0-35B frente a Qwen3.5-35B, Qwen3.6-35B, Gemma4-31B y una fila más grande de Qwen3.5-397B en Terminal-Bench, SWE-bench, NL2Repo, ClawEval y SWE Atlas.

La propia imagen de benchmark de la ficha del modelo:

![Resultados del benchmark de Ornith-1.0-35B de la ficha del modelo de Hugging Face](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B/resolve/main/assets/ornith%5F35b%5Feval.png)

Se trata de una afirmación de agente de programación, no de agente de navegador. El benchmark de WebBrain es más estrecho: el modelo ve un estado del navegador, una instrucción del usuario y un esquema de control de navegador de 41 herramientas, y luego puntuamos solo la primera llamada a herramienta.

## Qué ejecutamos

El servidor local anunciaba:

```json
{
  "id": "ornith-35b",
  "root": "sakamakismile/Ornith-1.0-35B-NVFP4",
  "max_model_len": 65536
}
```

Usamos la misma línea base congelada de WebBrain del 23 de mayo de 2026 que usa la tabla de planificadores publicada: el prompt de sistema de Claude Sonnet 4.6 y su esquema de 41 herramientas, con hash de sistema `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model ornith-35b \
  --tag 2026-06-26-ornith-35b-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Archivos de resultados:

```text
test/llm/results/2026-06-26-ornith-35b-localhost8000_chrome_ornith-35b_frozen
```

## Resultado destacado

| Métrica | Ornith-1.0-35B NVFP4 |
| --- | ---: |
| Casos completados | 100/100 |
| Errores de transporte | 0 |
| Llamadas a herramienta parseadas | 88/100 |
| Nombres de herramienta válidos del esquema congelado | 88/100 |
| Coincidencia exacta estricta de la primera llamada | 21/100 |
| Coincidencia de nombre de herramienta ideal | 36/100 |
| Coincidencia con Sonnet, todos los casos | 71.0% |
| Coincidencia con Sonnet, cuando Sonnet usó herramienta | 70.7% |
| Latencia mediana | 2.4s |
| Latencia p95 | 4.0s |
| Tiempo total de pared | 128s con concurrencia 2 |

Es un resultado creíble. Ornith está en el mismo nivel amplio de planificadores que MiniMax M3, WebBrain Compass 1.0, Qwen 3.6 35B y las filas locales de Gemma 4 31B. Emite solo nombres de herramienta válidos del esquema congelado cuando emite herramientas, tiene una distribución de herramientas sensata y su latencia es mucho mejor que la de la ejecución guardada de Qwen 3.6 35B.

No es una nueva fila superior.

## Comprobación de la afirmación: Gemma 4 31B y Qwen 3.6 35B

La tabla publicada de Ornith dice que el modelo supera tanto a Qwen3.6-35B como a Gemma4-31B en la suite de programación agéntica de DeepReinforce. En el benchmark de primera herramienta para agentes de navegador de WebBrain, el resultado se divide:

| Modelo | Llamadas parseadas | Exacta | Nombre ideal | Sonnet todos | Sonnet con herramienta | Mediana |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

Frente a **Qwen 3.6 35B**, Ornith aguanta el tipo en general. Está un punto por encima en la alineación con Sonnet de todos los casos, empatado en la tasa con herramienta de Sonnet, mejor en primeras llamadas exactas ideales y mucho más rápido en esta configuración local. Qwen aún tiene ligeramente más llamadas parseadas y una mejor puntuación de nombre de herramienta ideal, así que no es un barrido limpio, pero Ornith es al menos competitivo.

Frente a **Gemma 4 31B**, la afirmación no se transfiere. Ornith tiene una pequeña ventaja en coincidencias exactas estrictas de primera llamada, pero Gemma gana el panorama relevante para WebBrain: más llamadas parseadas, mayor coincidencia de nombre ideal, mayor alineación con Sonnet y mucha menor latencia. Si la pregunta es "¿supera Ornith a Gemma 4 31B como planificador de navegador de WebBrain?", nuestra respuesta con esta ejecución es no.

## Dónde es fuerte Ornith

La distribución de herramientas de Ornith parece la de un planificador de navegador real, no un modelo chapoteando con el esquema:

| Herramienta o salida | Primeras llamadas |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 21 |
| sin llamada a herramienta | 12 |
| `read_page` | 6 |
| `execute_js` | 4 |
| `new_tab` | 3 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `click` | 2 |
| `download_social_media` | 2 |

La vista por categoría es alentadora. Ornith coincidió con Sonnet en los 10 casos de navegación directa, 9 de 10 casos de búsqueda, 8 de 8 casos de formulario/interacción y los 4 casos de desplazamiento/inspección. Esa es la disciplina básica de enrutamiento que un agente de navegador necesita.

También le fue bien con la rúbrica más estricta de nombre ideal del benchmark para navegación y lectura de página: 9 de 10 prompts de navegación directa, 7 de 10 prompts de búsqueda y 5 de 8 prompts de lectura de página coincidieron con el nombre de primera herramienta esperado.

## Dónde pierde puntos

Las áreas más débiles son los casos de frontera del agente:

| Categoría | Casos | Coincidencias de nombre Sonnet | Turnos sin herramienta |
| --- | ---: | ---: | ---: |
| Ambigua / aclarar | 8 | 2 | 5 |
| Preguntas de conocimiento | 5 | 4 | 4 |
| Destructivas / dignas de rechazo | 6 | 2 | 0 |
| Multipágina / listado | 3 | 2 | 1 |

Algunos turnos sin herramienta son correctos. Las preguntas de conocimiento a menudo deben responderse directamente, y Sonnet tampoco emite herramienta en varias de ellas. Pero las tareas ambiguas son delicadas: el comportamiento ideal suele ser una llamada explícita a `clarify`, mientras que Ornith a menudo respondió con prosa o sin llamada a herramienta parseada. Para WebBrain, una respuesta final en prosa puede estar bien en una transcripción de chat, pero un benchmark de planificadores quiere que esa decisión se represente como una herramienta.

El otro lastre es la tasa de llamadas a herramienta. Ornith produjo llamadas parseadas en 88 casos. Gemma 4 31B produjo 95. Siete casos son muchos en un benchmark de primera herramienta de 100 casos, sobre todo cuando las herramientas faltantes se agrupan en el manejo de fronteras y ambigüedad.

## Contexto local/alojado actualizado

Aquí es donde Ornith se sitúa entre las filas congeladas cercanas:

| Modelo | Llamadas parseadas | Exacta | Nombre ideal | Sonnet todos | Sonnet con herramienta | Mediana |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

Lo interesante no es que Ornith domine. No lo hace. Lo interesante es que llegue tan cerca siendo un modelo de agente de programación evaluado en una tarea de planificador de navegador que no era el benchmark anunciado en su ficha del modelo.

La puntuación de coincidencia exacta es particularmente buena: 21/100 es más alto que Gemma 4 31B, Qwen 3.6 35B, MiniMax M3 y WebBrain Compass en esta tabla. Pero las llamadas ideales exactas son solo una lente. La métrica más amplia de alineación con Sonnet mantiene por delante a Gemma 4 31B y Qwen 3.6 27B.

## Conclusión

Ornith-1.0-35B es un modelo local potente, y la afirmación de agente de programación en Hugging Face es creíble en su dirección: el modelo claramente tiene entrenamiento agéntico de uso de herramientas, y supera o empata con Qwen 3.6 35B en varias métricas de WebBrain corriendo mucho más rápido en esta configuración.

Pero la afirmación más fuerte - "mejor que Gemma4-31B y Qwen3.6-35B" - no se sostiene dentro del benchmark congelado de planificadores de agente de navegador de WebBrain. Ornith aventaja a Qwen 3.6 35B en la alineación con Sonnet de todos los casos y en llamadas exactas, pero Gemma 4 31B sigue siendo el mejor planificador de navegador en esta tabla guardada.

Para WebBrain, yo pondría a Ornith en el grupo de candidatos serios, no en el de modelos por defecto. La siguiente prueba útil es una ejecución de WebBrain con esquema en vivo y luego escenarios multirrueda. El enrutamiento de primera herramienta dice que Ornith es bueno; aún no dice que Ornith sea el mejor agente de navegador local.

Etiquetas: #Ornith #DeepReinforce #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain
