---
title: >
  Liquid LFM 2.5-8B-A1B en el tool calling del navegador: dónde encaja el nuevo MoE on-device
slug: liquid-lfm25-tool-calling
sortOrder: 10
date: 2026-05-31
readTime: 7 min read
description: >
  Añadimos el LFM 2.5-8B-A1B de Liquid AI (8.3B totales / 1.5B activos, MoE) a nuestro benchmark de tool calling del agente de navegador. Frente a Claude Sonnet 4.6 supera a ambos Qwen pequeños, pero pierde contra Gemma 4-E2B. Además: un bug de deriva del esquema de herramientas que cambia cómo puntuamos todo lo demás, y por qué la asimetría de licencias (el acantilado de 10 M$ de ingresos de LFM frente al Apache 2.0 a secas de Gemma 4) inclina la decisión de destilación hacia Gemma.
excerpt: >
  El recién lanzado LFM 2.5-8B-A1B de Liquid AI (8.3B totales / 1.5B activos, MoE disperso) se suma a nuestro benchmark del agente de navegador. Supera a ambos Qwen pequeños y queda al alcance de Gemma 4-E2B frente a Claude Sonnet 4.6 — pero para el hueco de destilación de modelos pequeños, el Apache 2.0 a secas sigue ganando a la licencia con acantilado de 10 M$ de ingresos de LFM. Además: un bug de deriva del esquema de herramientas que detectamos y el fix de congelación que publicamos.
titleTag: >
  Liquid LFM 2.5-8B-A1B en el tool calling del navegador: un MoE on-device se encuentra con WebBrain - Blog de WebBrain
ogTitle: >
  Liquid LFM 2.5-8B-A1B en el tool calling del navegador: dónde encaja
ogDescription: >
  El MoE on-device de 8B/1.5B activos de Liquid AI en nuestro benchmark del agente de navegador — y el bug de metodología que puso al descubierto.
twitterTitle: >
  Liquid LFM 2.5-8B-A1B en el tool calling del navegador: dónde encaja
twitterDescription: >
  Un MoE on-device de 8B/1.5B activos contra Sonnet 4.6. Además: un bug de deriva del esquema de herramientas que cambia retroactivamente cómo puntuamos todos los benchmarks futuros.
keywords:
  - LFM 2.5
  - LFM2.5-8B-A1B
  - Liquid AI
  - on-device LLM
  - MoE
  - tool calling
  - browser agent
  - Claude Sonnet 4.6
  - WebBrain
  - Liquid Foundation Model
  - sparse mixture of experts
tags:
  - LFM 2.5
  - LFM2.5-8B-A1B
  - Liquid AI
  - on-device LLM
html: true
lede: >
  Hemos añadido el **LFM 2.5-8B-A1B** de Liquid AI — su modelo disperso Mixture-of-Experts on-device recién publicado — a nuestro benchmark de tool calling del agente de navegador. Frente a Claude Sonnet 4.6 supera a ambos Qwen pequeños (0.8B y 2B) y queda al alcance de Gemma 4-E2B, pese a activar solo 1.5B parámetros por token. La misma ejecución reveló además un bug de metodología que cambia retroactivamente cómo puntuamos todos los benchmarks futuros: cuando el esquema de herramientas de WebBrain deriva entre ejecuciones, la puntuación “vs Sonnet” deja de ser justa. Lo solucionamos congelando el esquema.
---

## ¿Qué es LFM 2.5-8B-A1B?

Liquid AI publicó [LFM 2.5-8B-A1B](https://www.liquid.ai/blog/lfm2-5-8b-a1b) el 28 de mayo de 2026, unos días antes de este benchmark. Es un MoE disperso híbrido construido para el despliegue on-device: **8.3B parámetros totales, 1.5B activos por token** (el “A1B” del nombre indica aproximadamente 1B activo). La arquitectura combina la base LFM2 de Liquid (24 capas: 18 bloques de convolución corta con compuerta “LIV” y 6 bloques de atención de consultas agrupadas) con FFN MoE dispersos por capa a partir de la capa 3 — 32 expertos por capa con enrutamiento top-4 mediante gating sigmoide normalizado. La ventana de contexto es de 131.072 tokens. El preentrenamiento: 38T de tokens, más un post-entrenamiento por RL a gran escala que apunta explícitamente al seguimiento de instrucciones, el uso de herramientas, las matemáticas y el razonamiento con conocimiento.

El laboratorio nació de la investigación en redes neuronales líquidas del MIT y ha construido la serie LFM alrededor de la eficiencia en el edge — móviles, portátiles, NPU — en lugar de perseguir la precisión a escala frontier. La variante 8B-A1B es también explícitamente un modelo de *razonamiento*: produce una cadena de pensamiento explícita antes de su respuesta final. Ese detalle resulta importante para el comportamiento del modelo en tareas de navegador. Los pesos abiertos están en [Hugging Face](https://huggingface.co/LiquidAI). Lo probamos a través del paquete Ollama `maternion/lfm2.5` en `localhost:11434` — el mismo banco de pruebas que el resto de nuestro benchmark.

Qué llamó nuestra atención: Liquid AI afirma que la línea 2.5 lidera frente a modelos pequeños equivalentes en IFEval e IFBench, y destacaron el uso de herramientas como objetivo principal del entrenamiento por RL. El tool calling en navegador es una prueba más exigente: el modelo debe elegir la herramienta correcta de un esquema amplio y pasar argumentos válidos. Queríamos ver si la promesa de entrenamiento en uso de herramientas se sostiene cuando el esquema son herramientas reales de WebBrain.

## El bug que detectamos (y qué cambiamos)

La primera ejecución de LFM 2.5 parecía pésima: 34% de coincidencia con Sonnet, último puesto entre 14 modelos. Estábamos a punto de escribirlo cuando notamos algo sospechoso: el prompt de sistema y la lista de herramientas que vio LFM 2.5 no eran los mismos que había visto Sonnet una semana antes.

El esquema de herramientas de WebBrain vive en `src/chrome/src/agent/tools.js` y evoluciona entre versiones. Entre la ejecución de referencia del 23 de mayo (la definió Sonnet) y la ejecución de LFM del 30 de mayo, se eliminaron dos herramientas (`execute_js`, `download_file`) y se añadieron tres (`drag_drop`, `hover`, `wait_for_stable`). El prompt de sistema también había cambiado. Así que 8 de las 100 elecciones de Sonnet eran herramientas a las que LFM 2.5 ni siquiera tenía acceso. Puntuar la “coincidencia con Sonnet” contra un esquema distinto no es válido.

Lo arreglamos añadiendo un modo de **referencia congelada** al ejecutor del benchmark: una instantánea del prompt de sistema y del array de herramientas de la ejecución de Sonnet, reproducida literalmente en cada comparación. El ejecutor ahora acepta `--freeze freeze/baseline-2026-05-23.json` y fija el esquema. Repetimos LFM 2.5 bajo la referencia congelada:

```
node test/llm/run-llamacpp.mjs \
  --freeze freeze/baseline-2026-05-23.json \
  --base http://localhost:11434/v1 \
  --model maternion/lfm2.5
```

<div class="callout">
<strong>La congelación no es cosmética.</strong> Añadirla elevó a LFM 2.5 de <strong>34% → 40%</strong> de coincidencia con Sonnet. Seis puntos porcentuales volvieron solo con darle al modelo la misma lista de herramientas y el mismo prompt de sistema que vio la referencia. Ese es el tamaño del error metodológico que estábamos cometiendo, y se habría colado también en cualquier comparación futura. Todos los benchmarks que publicamos a partir de ahora usan la referencia congelada.
</div>

## Cómo se compara LFM 2.5

Bajo la referencia congelada, LFM 2.5 se sitúa en un 40% de coincidencia con Sonnet, 38% en la métrica más estricta “coincidencia cuando Sonnet eligió una herramienta” (que excluye los 8 casos en que Sonnet no devolvió herramienta) y un 83% de tasa de llamadas a herramientas. Así se coloca en la tabla:

| # | Modelo | Coincidencia vs Sonnet | Coincidencia (solo herramientas) | Tasa de llamadas a herramientas | Clase |
| --- | --- | --- | --- | --- | --- |
| — | **Claude Sonnet 4.6** <span class="badge badge-good">referencia</span> | 100% | 100% | 92% | API |
| 1 | Qwen 3.6-27B | 77.0% | 77.2% | 92% | 27B denso |
| 2 | MiniMax M2.7 | 77.0% | 76.1% | 88% | API |
| 3 | Intel Gemma 4-31B-it-int4 | 74.0% | 72.8% | 88% | 31B int4 |
| 4 | Qwen 3.5-4B | 73.0% | 71.7% | 82% | 4B denso |
| 5 | Gemma 4-26B-A4B | 71.0% | 70.7% | 87% | 26B / 4B-activos |
| 6 | Qwen 3.6-35B-A3B | 70.0% | 70.7% | 90% | 35B / 3B-activos |
| 7 | Qwen 3.5-9B | 70.0% | 69.6% | 90% | 9B denso |
| 8 | Gemma 4-E4B | 68.0% | 68.5% | 87% | 4.5B efectivo |
| 9 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 30B |
| 10 | Gemma 4-E2B | 63.0% | 60.9% | 76% | 2.3B efectivo |
| 11 | Browser-Use 30B-A3B | 43.0% | 45.7% | 93% | 30B / 3B-activos |
| 12 | **Liquid LFM 2.5-8B-A1B** <span class="badge badge-new">nuevo</span> | 40.0% | 38.0% | 83% | **8.3B / 1.5B-activos** |
| 13 | Qwen 3.5-0.8B | 37.0% | 34.8% | 90% | 0.8B denso |
| 14 | Qwen 3.5-2B | 36.0% | 34.8% | 89% | 2B denso |

## La comparación correcta: por cómputo activo / efectivo

El puesto bruto (12 de 14) engaña porque la columna de “parámetros totales” significa cosas muy distintas según el modelo. LFM 2.5-8B-A1B tiene 8.3B de pesos almacenados, pero solo 1.5B se activan por token. La serie E de Gemma 4 usa MatFormer + embeddings por capa, de modo que “2.3B efectivos” es de verdad el coste en tiempo de ejecución pese a un almacenamiento mayor. Los modelos pequeños de Qwen 3.5 son densos a secas. La comparación honesta es por *parámetros activos o efectivos en tiempo de inferencia*:

| Modelo | Activo / efectivo | Almacenado | Coincidencia vs Sonnet | Tasa de llamadas a herramientas |
| --- | --- | --- | --- | --- |
| Gemma 4-E2B | 2.3B efectivo | ~5.1B | 63.0% | 76% |
| Qwen 3.5-2B (denso) | 2.0B | 2.0B | 36.0% | 89% |
| **Liquid LFM 2.5-8B-A1B** | 1.5B activos | 8.3B | 40.0% | 83% |
| Qwen 3.5-0.8B (denso) | 0.8B | 0.8B | 37.0% | 90% |

En la banda de 1–2,5B de parámetros activos, Gemma 4-E2B sigue siendo el campeón claro para agente de navegador con un 63%: nada en esa categoría de peso se le acerca. LFM 2.5 queda segundo entre ellos con un 40%, superando a ambos Qwen pequeños por 3–4 puntos con cómputo activo comparable. Conviene señalarlo: LFM 2.5 tiene el mayor almacenamiento *en disco* de este grupo (8.3 GB de pesos en fp16, o unos 4.6 GB en int4), así que es pequeño en ejecución pero no en disco — el intercambio propio del MoE.

La afirmación de Liquid AI de que la línea 2.5 está afinada para el uso de herramientas está parcialmente respaldada por los datos. La tasa de llamadas a herramientas del 83% se sitúa entre los Qwen pequeños “seguros de herramienta pero equivocados” (89–90%) y el medido 92% de Sonnet. El modelo ha aprendido a *lanzarse a* usar herramientas a la tasa adecuada. Donde se queda corto es en la *selección* de herramienta: elegir la correcta para una tarea dada que manipula el DOM. Sospechamos que parte de esto se debe al entrenamiento solo-razonamiento: un modelo CoT-first gasta tokens deliberando antes de actuar, lo que en un benchmark de una sola pasada puede parecer “sin llamada a herramienta” aunque la decisión subyacente habría sido correcta en un segundo turno.

## Dónde LFM 2.5 discrepa de Sonnet

Al mirar el desglose por tarea, la divergencia es sistemática, no aleatoria. LFM 2.5 muestra un sesgo claro de preferencia de herramientas frente a Sonnet:

- **Infrausa `get_accessibility_tree`:** 18 elecciones frente a las 32 de Sonnet. El árbol de accesibilidad es la herramienta canónica de “mira la estructura de la página antes de actuar”, y Sonnet es el que más a ella recurre.
- **Infrausa `navigate`:** 14 frente a los 23 de Sonnet. LFM 2.5 a veces recurre a `new_tab` o `research_url` donde Sonnet simplemente navega en la pestaña actual.
- **Sobreusa `read_page` y `research_url`:** 13 + 9 frente a 5 + 0 de Sonnet. Sonnet nunca elige `research_url` en estos 100 casos. LFM 2.5 recurre a las herramientas de lectura de contenido como respuesta por defecto.
- **Devuelve sin-herramienta más a menudo:** 17 casos en los que LFM 2.5 emitió solo texto, frente a los 8 de Sonnet. Trece de esos coinciden con casos en los que Sonnet eligió una herramienta real.

Esto parece menos “el modelo no sabe razonar sobre acciones de navegador” y más “el modelo tiene una teoría distinta sobre qué hacer primero”. Su instinto es leer el contenido antes de actuar sobre él; el instinto de Sonnet es inspeccionar primero la estructura de la página. Ambas son estrategias coherentes. Solo que diferentes.

## Dónde encaja LFM 2.5 para WebBrain

Con 1.5B parámetros activos por token, LFM 2.5-8B-A1B ocupa un nicho útil para la inferencia on-device: coste de ejecución comparable al de Gemma 4-E2B (2.3B efectivos), pesos abiertos, diseñado desde el primer día para portátiles y NPU, y afinado para el uso de herramientas. Ya [escribimos antes](/blog/llm-tool-calling-benchmark) sobre nuestro deseo de llevar la inferencia dentro del navegador en próximas versiones de WebBrain mediante WebGPU, y el problema de selección de modelo para ese camino es fundamentalmente distinto de la pregunta “mejor modelo en una GPU potente”. Quieres algo cuyo *cómputo por token* siga siendo bajo, que quepa en los presupuestos de memoria disponibles del navegador y que degrade con elegancia cuando la máquina del usuario está saturada. Bajo esa óptica, un MoE que activa solo 1.5B a la vez es exactamente la arquitectura que buscas: pagas un coste único de carga de pesos y luego ejecutas barato.

Para el puro enrutamiento de herramientas en tareas de navegador hoy, Gemma 4-E2B sigue siendo la elección de modelo pequeño con un 63%. LFM 2.5 es el subcampeón de su categoría de cómputo con un 40%, y el modelo es recién nacido: esta es la primera medición de WebBrain que tenemos sobre él. El foco de Liquid AI en el despliegue on-device también significa que la historia de la inferencia (cuantización, rutas a NPU móvil, latencia determinista) les importa más que a los laboratorios orientados al servicio a escala cloud. Eso importa para nuestro caso de uso.

Dos cosas concretas que probaremos a continuación: (1) ajustar el prompt de sistema de WebBrain para inclinar la selección de herramientas hacia inspeccionar-primero en lugar de leer-primero — ese cambio por sí solo podría recuperar varios puntos sin reentrenar nada; (2) repetir la ejecución con un bucle de agente multi-turno en lugar de puntuar una sola pasada, porque un modelo de razonamiento CoT probablemente queda subvalorado con la evaluación de “primera llamada a herramienta”.

## Conclusión: sigue siendo Gemma 4-E2B para destilar

Para quien elija un modelo pequeño sobre el que *construir* — destilar, ajustar fino, incluir dentro de una extensión o app — la decisión hoy no está reñida. Gemma 4-E2B es la mejor opción, y no solo por la brecha de 23 puntos en tool calling de navegador (63% vs 40% frente a Sonnet).

Las licencias también importan. Gemma 4 se publica bajo [Apache 2.0 a secas](https://ai.google.dev/gemma/terms) — un cambio real frente a generaciones anteriores de Gemma, que llevaban una licencia restrictiva personalizada. Sin umbrales de ingresos, sin condiciones de uso, sin obligación de volver a renegociar. Puedes ajustar fino Gemma 4, redistribuir comercialmente el derivado e incluso competir con los propios productos de Google sin pedir permiso a nadie.

LFM 2.5 se publica bajo la [LFM Open License v1.0](https://www.liquid.ai/lfm-license), derivada de Apache-2.0 pero con una cláusula de consecuencias reales: el uso comercial es gratuito *solo mientras tu ingreso anual esté por debajo de 10 M USD*. Cruzado el umbral, la concesión comercial termina: hay que contactar con `sales@liquid.ai` para una licencia de pago. Desde el lado de Liquid tiene todo el sentido. No cuentan con el presupuesto de investigación como pérdida líder de Google, y el suelo de 10 M$ está calibrado para que aficionados, investigadores y startups pre-ingresos usen los modelos gratis mientras se monetiza la cola empresarial. Es un modelo de negocio razonable para un laboratorio joven.

Pero si eres una startup o un proyecto de código abierto decidiendo sobre qué modelo destilar a tu propio objetivo de hardware, ese acantilado de 10 M$ es un problema del yo-futuro que merece reflexión. Si tu proyecto tiene éxito y cruza el umbral dentro de tres años, estarás en la posición de renegociar a mitad de vuelo o reescribir tu stack sobre otra base. Gemma 4 no tiene ninguno de esos riesgos: la licencia con la que empiezas es la licencia con la que te quedas.

Así que: LFM 2.5 es una arquitectura on-device interesante de un laboratorio al que seguir la pista, y reevaluaremos la línea a medida que evolucione. Para el hueco de modelo pequeño de WebBrain hoy, seguimos con Gemma 4-E2B.

## Reproducibilidad

La referencia congelada (prompt de sistema + array de herramientas de la ejecución de Sonnet del 23 de mayo, 41 herramientas, hash de sistema `5c4fac1387025050`) y el parche del ejecutor están en el repositorio. Para reproducir este resultado de LFM 2.5 contra tu propia instancia de Ollama:

```
ollama pull maternion/lfm2.5
export WB_FREEZE_BASELINE=test/llm/freeze/baseline-2026-05-23.json
node test/llm/run-llamacpp.mjs \
  --base http://localhost:11434/v1 \
  --model maternion/lfm2.5
```

Deberías ver un banner como:

```
▸ FROZEN baseline loaded: test/llm/freeze/baseline-2026-05-23.json
  source: anthropic/claude-sonnet-4.6 @ 2026-05-23T18-47-31-246Z
  tools=41, systemBytes=35242, systemHash=5c4fac1387025050…
```

Si no ves ese banner, la ejecución está usando el esquema vivo (que deriva) y las cifras no son comparables.

Todos los datos y el explorador interactivo:

- [github.com/webbrain-one/webbrain/tree/main/test/llm/analysis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis) — hojas de cálculo y la matriz HTML por tarea
- [freeze/baseline-2026-05-23.json](https://github.com/webbrain-one/webbrain/blob/main/test/llm/freeze/baseline-2026-05-23.json) — la instantánea a la que se ancla el ejecutor

Etiquetas: #LFM2.5 #LiquidAI #SmallLanguageModel #ToolCalling #BrowserAgent #OnDeviceAI
