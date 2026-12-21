---
title: >
  Gemma 4 31B QAT se convierte, sin hacer ruido, en el mejor planificador local de Gemma que hemos probado
slug: gemma-4-31b-qat-planner-benchmark
sortOrder: 0
date: 2026-06-20
readTime: 7 min read
description: >
  Probamos google/gemma-4-31B-it-qat-w4a16-ct a través de vLLM contra el harness congelado de primera llamada de herramienta del agente de navegador de WebBrain. Supera al anterior run de Gemma 4 31B int4 y aventaja por poco a Qwen 3.6 27B en calidad estricta de primera acción mientras funciona mucho más rápido.
excerpt: >
  Gemma 4 31B QAT no se comercializa como una nueva generación, pero en el bench de planificadores locales de WebBrain se comporta como una mejora significativa: 95/100 llamadas analizadas, 19% exactas, 37% de coincidencia de nombre de herramienta y una latencia mediana de 0.55s.
titleTag: >
  Gemma 4 31B QAT benchmark de planificador WebBrain - Blog de WebBrain
ogTitle: >
  Gemma 4 31B QAT se convierte en el mejor planificador local de Gemma que hemos probado
ogDescription: >
  El run de Gemma 4 31B QAT w4a16 mejora el resultado anterior de Gemma 31B int4 y supera por poco a Qwen 3.6 27B en calidad estricta de primera acción.
twitterTitle: >
  Gemma 4 31B QAT benchmark de planificador WebBrain
twitterDescription: >
  QAT convierte a Gemma 4 31B en un planificador local de agente de navegador más potente y rápido.
keywords:
  - WebBrain
  - Gemma 4
  - Gemma 4 31B
  - QAT
  - vLLM
  - local LLM
  - browser agent
  - tool calling
  - Qwen 3.6 27B
tags:
  - Gemma 4
  - QAT
  - Qwen 3.6 27B
lede: >
  Ejecutamos **google/gemma-4-31B-it-qat-w4a16-ct** en el mismo harness congelado de primera llamada de herramienta de WebBrain que usamos para comparar planificadores locales. El resultado es modesto en marca y grande en la práctica: la build QAT mejora el resultado anterior de Gemma 4 31B int4, aventaja por poco a Qwen 3.6 27B en calidad estricta de primera acción y lo hace con una latencia mediana por debajo del segundo.
---

## Qué ejecutamos

El endpoint era un servidor vLLM local que exponía:

```text
model id: gemma-4-31b
root: google/gemma-4-31B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

Usamos el mismo harness congelado de planificador heredado que en la última publicación de modelos locales:

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model gemma-4-31b \
  --tag 2026-06-20-vllm-legacy \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating
```

Eso significa 100 prompts de una sola vuelta del agente de navegador, el system prompt de WebBrain de Claude Sonnet 4.6 del 23 de mayo y el esquema de 41 herramientas, compatibilidad heredada de llamadas de texto, sin campo `tools` nativo de OpenAI y una sola petición activa a la vez.

Los archivos de resultados están en:

```text
test/llm/results/2026-06-20-vllm-legacy_chrome_gemma-4-31b_frozen
```

## El resultado

| Métrica | Gemma 4 31B QAT w4a16 |
| --- | ---: |
| Casos completados | 100/100 |
| Errores de transporte | 0 |
| Llamadas analizadas | 95/100 |
| Coincidencia exacta de primera llamada | 19/100 |
| Coincidencia de nombre de herramienta | 37/100 |
| Latencia media | 0.67s |
| Latencia mediana | 0.55s |
| Latencia p95 | 1.07s |
| Caso más lento | 5.01s |
| Memoria GPU observada | ~30.1 GB usados en RTX 5090 |

Es el mejor resultado de planificador local de la familia Gemma que hemos guardado hasta ahora.

El run anterior de Gemma 4 31B int4 AutoRound ya era útil, pero la build QAT mejora cada métrica de primera acción que importa aquí:

| Modelo | Llamadas analizadas | Exacta | Nombre | Mediana | p95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Intel Gemma 4 31B int4 AutoRound | 88/100 | 14% | 34% | 0.63s | 1.46s |
| Gemma 4 31B QAT w4a16 | 95/100 | 19% | 37% | 0.55s | 1.07s |

La mejora no es solo una limpieza de formato. El modelo QAT redujo las respuestas sin herramienta de 12 a 5, elevó las coincidencias exactas de primera llamada en 5 puntos y redujo ligeramente el hábito excesivamente cauteloso de `get_accessibility_tree` de 45 llamadas a 41. Sigue inspeccionando páginas a menudo, pero es menos probable que se estanque antes de hacer un primer movimiento útil.

## La comparación con Qwen 3.6 27B

Esta es la parte que hace el run interesante más allá de la familia Gemma.

| Modelo | Llamadas analizadas | Exacta | Nombre | Latencia mediana |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18% | 37% | 10.2s |
| Gemma 4 31B QAT w4a16 | 95/100 | 19% | 37% | 0.55s |

Así que sí: en este replay estricto de primera acción, Gemma 4 31B QAT supera por poco a Qwen 3.6 27B en calidad. No es una paliza. Son +3 llamadas analizadas, +1 punto exacto y un empate en el puntaje de nombres de herramienta. Pero la diferencia de latencia no es nada estrecha: 0.55s de mediana frente a 10.2s.

Eso le da un perfil muy distinto al clásico intercambio de "modelo local más grande es más listo pero más lento". Aquí, el run de Gemma QAT es a la vez ligeramente mejor y drásticamente más rápido en esta configuración de vLLM.

El nombre también es refrescantemente literal. Esta mejora tiene el aspecto de algo que la gente habría llamado "Gemma 4.1 31B" de haberse publicado como una actualización convencional de checkpoint. Google nombró en cambio el mecanismo: QAT. Eso probablemente sea más honesto. El modelo no pretende ser una nueva generación; es una variante orientada a serving con cuantización consciente que se comporta como una mejora real de planificador.

La analogía con el salto de Qwen 3.5 a Qwen 3.6 es útil, pero con una salvedad: no tenemos un run guardado de Qwen 3.5 27B en este conjunto de resultados de WebBrain. Así que no es un antes/después medido al estilo Qwen. Es una analogía de comportamiento: la misma familia base de pronto se siente más útil para el enrutamiento de agentes porque la variante desplegada cambió la frontera práctica de calidad-velocidad.

## Sonnet 4.6 como referencia

El replay estricto de primera llamada ideal es útil, pero el benchmark anterior de WebBrain usaba otra referencia: tratar a Claude Sonnet 4.6 como la verdad y preguntar con qué frecuencia cada modelo eligió la misma primera herramienta.

Aquí está esa vista actualizada con los runs más recientes. Las filas originales de mayo provienen del export de Sonnet publicado. Las filas nuevas se puntuaron contra las mismas 100 elecciones de nombre de herramienta de Sonnet de ese export, así que esta tabla trata de la alineación de primera herramienta, no de la igualdad de argumentos.

| # | Modelo | Coincidencia total | Coincidencia cuando Sonnet usó herramienta | Tasa de llamadas a herramientas | Tasa de nombres válidos | Mediana |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| ref | Claude Sonnet 4.6 | 100% | 100% | 92% | 92% | 2.8s |
| 1 | Gemma 4 31B QAT w4a16 | 77.0% | 78.3% | 95% | 95% | 0.55s |
| 2 | Qwen 3.6 27B | 77.0% | 77.2% | 92% | 92% | 10.2s |
| 3 | MiniMax M2.7 | 77.0% | 76.1% | 88% | 88% | 3.1s |
| 4 | Intel Gemma 4 31B int4 AutoRound | 74.0% | 72.8% | 88% | 87% | 0.63s |
| 5 | Qwen 3.5 4B | 73.0% | 71.7% | 82% | 82% | 5.5s |
| 6 | Gemma 4 26B-A4B | 71.0% | 70.7% | 87% | 87% | 1.4s |
| 7 | Qwen 3.6 35B-A3B | 70.0% | 70.7% | 90% | 90% | 10.3s |
| 8 | Qwen 3.5 9B | 70.0% | 69.6% | 90% | 89% | 0.91s |
| 9 | Gemma 4 E4B | 68.0% | 68.5% | 87% | 87% | 4.5s |
| 10 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 93% | 2.6s |
| 11 | DiffusionGemma 26B-A4B | 67.0% | 64.1% | 79% | 79% | 0.35s |
| 12 | Gemma 4 E2B | 63.0% | 60.9% | 76% | 75% | 4.0s |
| 13 | Gemma 4 12B Coder Fable5 Composer 2.5 | 61.0% | 62.0% | 94% | 94% | 1.9s |
| 14 | Cohere North-Mini-Code 1.0 | 59.0% | 58.7% | 93% | 93% | 3.2s |
| 15 | Browser-Use Qwen 30B-A3B Q4 | 43.0% | 45.7% | 93% | 93% | 0.48s |
| 16 | LFM 2.5 | 40.0% | 38.0% | 83% | 83% | 5.9s |
| 17 | Qwen 3.5 0.8B | 37.0% | 34.8% | 90% | 90% | 0.45s |
| 18 | Qwen 3.5 2B | 36.0% | 34.8% | 89% | 89% | 0.78s |
| 19 | VibeThinker 3B BF16 | 33.0% | 32.6% | 84% | 81% | 5.0s |
| 20 | Molmo2 8B | 8.0% | 0.0% | 2% | 1% | 1.7s |

Esta es la versión más sólida del resultado QAT. En la tabla de referencia Sonnet, Gemma 4 31B QAT iguala el mejor puntaje de todos los casos del benchmark anterior y se lleva el desempate en los 92 prompts donde Sonnet realmente llamó a una herramienta. Es solo una pequeña ventaja de calidad, pero viene con un enorme abismo de latencia: 0.55s de mediana para QAT frente a 10.2s de Qwen 3.6 27B.

Los runs nuevos de modelos pequeños y especializados también cobran más sentido con esta lente. DiffusionGemma sigue siendo una historia de velocidad, no de máxima alineación con Sonnet. Gemma 4 12B Coder y North son muy analizables pero menos parecidos a Sonnet en la elección de primera herramienta. VibeThinker se mantiene cerca del fondo, lo cual coincide con la advertencia de su propia model card sobre el uso de herramientas y agentes autónomos. Molmo2 8B no es, de hecho, un planificador de llamadas a herramientas de texto en este harness.

## Prueba de visión

La prueba de visión también la superó.

Frente a la captura de la verificación de contraseña de Google, Gemma 4 31B QAT identificó correctamente:

- la página de verificación de contraseña de la cuenta de Google,
- el texto visible de la cuenta,
- el campo de contraseña y su valor vacío,
- la casilla "Show password",
- el estado de error "Enter a password".

Los tiempos también fueron sólidos:

| Métrica de la prueba de visión | Valor |
| --- | ---: |
| TTFT | 1.31s |
| Tiempo total | 3.50s |
| Tokens de prompt | 595 |
| Tokens de completado | 152 |

Un pequeño fallo: el modelo indicó "Blockers: None" aunque un prompt de autenticación es obviamente un bloque para continuar. Para WebBrain, ese es el tipo de detalle que un ajuste posterior del prompt suele poder corregir. Lo importante es que el endpoint aceptó entrada de imagen y produjo un pie de foto estructurado utilizable por el planificador.

## Qué cambia esto

Para la tabla actual de planificadores locales de WebBrain, Gemma 4 31B QAT ahora va por encima del run anterior de Gemma 31B int4 y justo por encima de Qwen 3.6 27B en calidad estricta de primera acción.

El leaderboard general sigue teniendo enrutadores de acciones más fuertes. MiniMax M2.7, Sonnet 4.6 y Qwen 3.6 35B-A3B aún lo superan en coincidencia exacta o solo por nombre en los runs guardados. Pero Gemma 4 31B QAT tiene el mejor equilibrio que hemos visto en un Gemma local: alta analizabilidad, selección de primera acción competitiva, visión funcional y una latencia que mantiene el bucle del navegador sintiéndose interactivo.

La conclusión clara: esto no es solo un archivo más pequeño ni un truco de serving más rápido. En este harness, QAT convirtió a Gemma 4 31B en un mejor planificador de agente de navegador.
