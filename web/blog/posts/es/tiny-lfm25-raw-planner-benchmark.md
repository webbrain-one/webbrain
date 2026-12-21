---
title: >
  Checkpoints crudos y diminutos de LFM 2.5 en el benchmark congelado de planificador de WebBrain
slug: tiny-lfm25-raw-planner-benchmark
sortOrder: -20
date: 2026-06-26
readTime: 5 min read
description: >
  Ejecutamos dos checkpoints crudos y diminutos de Liquid LFM 2.5, 230M y 350M, en el benchmark congelado de 100 casos sobre la primera herramienta del agente de navegador de WebBrain, a través de un endpoint local compatible con OpenAI.
excerpt: >
  LFM 2.5 230M y 350M completaron la ejecución congelada del planificador de WebBrain sin errores de transporte. Los checkpoints crudos y diminutos aún no son buenos planificadores de navegador, pero su patrón de fallos es un dato útil para el fine-tuning.
titleTag: >
  Checkpoints crudos y diminutos de LFM 2.5 en el benchmark congelado de planificador de WebBrain - Blog de WebBrain
ogTitle: >
  Checkpoints crudos y diminutos de LFM 2.5 en el benchmark de planificador de WebBrain
ogDescription: >
  LFM 2.5 230M y 350M en el arnés congelado de la primera herramienta del agente de navegador de WebBrain: ejecuciones limpias de la API, enrutamiento débil del planificador y señal útil para el fine-tuning.
twitterTitle: >
  Benchmark de planificador con LFM 2.5 crudo y diminuto
twitterDescription: >
  Dos checkpoints crudos y diminutos de LFM 2.5 completaron la ejecución congelada de 100 casos de llamada a herramientas de WebBrain. Los números son pequeños, y ese es en gran medida el objetivo.
keywords:
  - WebBrain
  - LFM 2.5
  - Liquid AI
  - tiny language model
  - browser agent
  - tool calling
  - planner benchmark
  - Qwen 3.5
tags:
  - LFM 2.5
  - Liquid AI
  - Qwen 3.5
lede: >
  Ejecutamos dos checkpoints crudos y diminutos de Liquid LFM 2.5 en el benchmark congelado de la primera herramienta del agente de navegador de WebBrain: **lfm2.5-230m** y **lfm2.5-350m**, servidos localmente desde `http://localhost:8000`. Ambas ejecuciones completaron los 100 casos sin errores de transporte. Los números de calidad son bajos, pero eso no sorprende: son checkpoints crudos y diminutos, no planificadores de navegador ajustados para WebBrain. El resultado útil es la forma de los errores.
---

## Qué ejecutamos

Ambas ejecuciones usaron la misma línea base congelada de WebBrain del 23 de mayo de 2026 que emplea la tabla de planificadores publicada: el prompt de sistema de Claude Sonnet 4.6 y su esquema de 41 herramientas, con hash de sistema `5c4fac1387025050`. El endpoint era un servidor local compatible con OpenAI en `http://localhost:8000`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model lfm2.5-230m \
  --tag 2026-06-26-lfm25-230m-localhost8000 \
  --concurrency 16 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json

node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model lfm2.5-350m \
  --tag 2026-06-26-lfm25-350m-localhost8000 \
  --concurrency 16 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Un detalle de nomenclatura: el segundo servidor local anunciaba `lfm2.5-350m` con la raíz `LiquidAI/LFM2.5-350M`, así que esa es la etiqueta usada aquí.

Archivos de resultados:

```text
test/llm/results/2026-06-26-lfm25-230m-localhost8000_chrome_lfm2.5-230m_frozen
test/llm/results/2026-06-26-lfm25-350m-localhost8000_chrome_lfm2.5-350m_frozen
```

## Resultados destacados

| Métrica | LFM 2.5 230M crudo | LFM 2.5 350M crudo |
| --- | ---: | ---: |
| Casos completados | 100/100 | 100/100 |
| Errores de transporte | 0 | 0 |
| Llamadas a herramientas parseadas | 100/100 | 86/100 |
| Nombres de herramienta válidos del esquema congelado | 90/100 | 75/100 |
| Coincidencia exacta estricta de la primera llamada | 0/100 | 0/100 |
| Coincidencia con el nombre de herramienta ideal | 4/100 | 4/100 |
| Coincidencia con Sonnet, todos los casos | 19.0% | 25.0% |
| Coincidencia con Sonnet, cuando Sonnet usó herramientas | 20.7% | 22.8% |
| Latencia mediana | 1.0s | 1.1s |
| Latencia p95 | 65.5s | 5.3s |
| Tiempo total de pared con concurrencia 16 | 71s | 12s |

La señal positiva limpia: ambos modelos fueron utilizables a través de la ruta de API compatible con OpenAI. No hubo fallos de solicitud, y la ejecución de 230M emitió una llamada a herramienta parseada en cada caso.

La señal del planificador es mucho más débil. Ningún modelo produjo una coincidencia exacta con la primera llamada ideal del benchmark. Ambos coincidieron con el nombre de herramienta ideal solo cuatro veces. Frente a la referencia de primera herramienta de Sonnet 4.6, el checkpoint de 350M lo hizo mejor que el de 230M, pero ambos quedan muy por debajo de los modelos pequeños ajustados y que siguen instrucciones que ya están en la tabla.

## Cómo fallaron

El checkpoint de 230M es sintácticamente ansioso y estratégicamente estrecho. Llama a herramientas constantemente, pero colapsa hacia la inspección:

| Herramienta | Llamadas de LFM 2.5 230M |
| --- | ---: |
| `get_accessibility_tree` | 61 |
| `read_page` | 21 |
| `search_url` | 4 |
| `click` | 2 |
| todas las demás primeras herramientas | 12 |

Por eso tiene 100 llamadas a herramientas parseadas pero solo un 19% de alineación con la primera herramienta de Sonnet. A menudo sabe que un agente de navegador debería usar una herramienta, pero aún no sabe qué primera acción coincide con la intención del usuario. Los prompts de navegación directa, las páginas internas del navegador y las tareas de búsqueda se convertían con frecuencia en una inspección genérica de la página.

El checkpoint de 350M es más variado y más cercano a Sonnet, pero menos disciplinado con el esquema:

| Herramienta o salida | Llamadas de LFM 2.5 350M |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `read_page` | 15 |
| sin llamada a herramienta | 14 |
| `read_pdf` | 4 |
| `search_url` | 3 |
| `stop_recording` | 3 |
| todas las demás primeras herramientas | 18 |

Esa variedad le ayuda a alcanzar el 25% de alineación con la primera herramienta de Sonnet, pero también produce más nombres de herramienta inválidos o no congelados: `open_link`, `open_chat`, `stop_recording`, `close_popup`, `compose`, `solve_captcha` y `delete_all_emails` no forman parte del esquema congelado de 41 herramientas. Para un planificador de agente de navegador, eso es un problema de fine-tuning antes que un problema de razonamiento.

## Contexto frente a las filas del LFM anterior y del Qwen diminuto

La comparación más útil no es con la cima de la tabla de clasificación. Es con otros modelos pequeños u orientados a la eficiencia.

| Modelo | Llamadas parseadas | Nombres válidos | Nombre ideal | Sonnet todos | Sonnet con herramientas | Mediana |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| LFM 2.5-8B-A1B | 83/100 | 83/100 | 23/100 | 40.0% | 38.0% | 5.9s |
| Qwen 3.5 0.8B | 90/100 | 90/100 | 15/100 | 37.0% | 34.8% | 0.44s |
| Qwen 3.5 2B | 89/100 | 89/100 | 7/100 | 36.0% | 34.8% | 0.78s |
| LFM 2.5 350M raw | 86/100 | 75/100 | 4/100 | 25.0% | 22.8% | 1.1s |
| LFM 2.5 230M raw | 100/100 | 90/100 | 4/100 | 19.0% | 20.7% | 1.0s |

La ejecución anterior de LFM 2.5-8B-A1B sigue siendo el mejor punto de comparación de Liquid para el uso real del planificador. Coincidió con Sonnet en el 40% de todos los casos y tuvo 23 coincidencias con el nombre de herramienta ideal. Los checkpoints crudos y diminutos no alcanzan ese nivel.

Qwen 3.5 0.8B es la línea base diminuta más afilada. Incluso con menos de mil millones de parámetros, mantiene una disciplina de herramientas válidas más alta y una alineación con Sonnet claramente mejor que cualquiera de las ejecuciones crudas y diminutas de LFM. Eso no hace que los LFM diminutos sean poco interesantes. Sí muestra que la escala cruda en 230M o 350M no basta para planificar en el navegador sin post-entrenamiento específico de la tarea.

## Qué significa esto

Estas ejecuciones no deben leerse como "LFM es malo con las herramientas". Se parecen más a un diagnóstico previo al fine-tuning. El benchmark de WebBrain plantea una pregunta de planificación del primer turno muy específica: dado un estado del navegador, una instrucción del usuario y 41 herramientas disponibles, elige la primera herramienta y sus argumentos. No se espera que los modelos crudos y diminutos tengan esa política incorporada.

Lo que sí muestran es alentador de una manera más estrecha:

- La ruta de servicio local funciona limpiamente con el ejecutor compatible con OpenAI de WebBrain.
- El modelo de 230M aprendió con fuerza el comportamiento de "emitir una llamada a herramienta", aunque abuse de la inspección.
- El modelo de 350M tiene un vocabulario de acciones más amplio y una mejor alineación con Sonnet, pero necesita control del esquema.
- Ambas ejecuciones son lo bastante pequeñas como para que los experimentos de fine-tuning sean baratos y rápidos.

Para WebBrain, el siguiente experimento interesante no es seguir haciendo benchmark de estos checkpoints crudos tal cual. Es ajustarlos sobre trazas de planificador de navegador y volver a ejecutar el mismo arnés congelado. Si un modelo de 230M o 350M puede entrenarse para salir del valor por defecto `get_accessibility_tree` y lograr un seguimiento fiable del esquema, se convierte en un candidato mucho más interesante a planificador en el dispositivo.

La conclusión: los LFM crudos y diminutos no son planificadores de navegador listos. Está bien. Son el tipo de modelo que se ajusta hasta convertirlo en un planificador, y esta ejecución nos da una imagen compacta del antes. El nuevo [LFM2.5-230M](https://www.liquid.ai/blog/lfm2-5-230m) de Liquid refuerza ese argumento: si un modelo de 230M puede rendir tan bien como el checkpoint de 350M siendo aproximadamente un 33% más pequeño, debería convertirse en el objetivo LFM diminuto por defecto para los experimentos de fine-tuning. Para el uso de modelos diminutos crudos sin fine-tuning, en cambio, Qwen 3.5 0.8B sigue siendo el estándar de facto a batir.

Etiquetas: #LFM25 #LiquidAI #TinyLanguageModels #ToolCalling #BrowserAgent #WebBrain
