---
title: >
  LingLoop: un MoE de 8B inspirado en Inkling que supera a un modelo ternario de 27B en tool calling
slug: lingloop-inkling-8b-moe-8gb-gpus
sortOrder: 100
date: 2026-12-03
readTime: 7 min read
description: >
  Hicimos loop de las capas core de Ling-3.0-tiny igual que Thinking Machines loopa Inkling 2 Mini, entrenamos un adapter de 12.63M de parámetros con la base congelada y obtuvimos WebBrain-LingLoop-8B-A1.3B. En nuestra corrida cuantizada emparejada, la build Q4_K_M de 5.62 GB alcanzó 59.38% en nuestro promedio BFCL muestreado frente al 57.50% del Bonsai 2.5 27B ternario de 5.99 GB.
excerpt: >
  LingLoop toma una base MoE híbrida de 8B congelada y ejecuta sus 16 capas core dos veces a través de un pequeño adapter cross-pass entrenado. El resultado obtiene 61.25% en nuestro promedio BFCL muestreado de tool calling — 10.63 puntos sobre la base — y en una corrida cuantizada emparejada su build Q4_K_M de 5.62 GB supera al Bonsai 2.5 27B ternario de 5.99 GB (59.38% vs 57.50%).
titleTag: >
  LingLoop: un MoE de 8B inspirado en Inkling que supera a un modelo ternario de 27B en tool calling - Blog de WebBrain
ogTitle: >
  LingLoop: un MoE de 8B inspirado en Inkling para GPUs de 8 GB
ogDescription: >
  Profundidad en loop sobre una base MoE de 8B congelada: +10.63 puntos sobre la base en BFCL muestreado y una corrida Q4_K_M emparejada que supera al Bonsai 2.5 27B ternario de 5.99 GB.
twitterTitle: >
  LingLoop: MoE de 8B en loop, 1.3B activos, cabe en 8 GB
twitterDescription: >
  Base congelada + adapter de loop de 12.63M de parámetros. 61.25% en BFCL muestreado; supera al Bonsai 2.5 27B ternario en una corrida Q4_K_M emparejada.
keywords:
  - LingLoop
  - WebBrain
  - Inkling
  - looped transformer
  - mixture of experts
  - MoE
  - tool calling
  - BFCL
  - llama.cpp
  - 8 GB GPU
  - local LLM
  - Bonsai
tags:
  - LingLoop
  - Inkling
  - Bonsai
html: true
lede: >
  Tomamos [`inclusionAI/Ling-3.0-tiny`](https://huggingface.co/inclusionAI/Ling-3.0-tiny), hicimos que sus 16 capas core corrieran dos veces como [Inkling 2 Mini](/blog/thinking-machines-inkling-openrouter-planner-benchmark) hace loop con sus capas intermedias, y entrenamos un **adapter de 12.63M de parámetros** con los pesos de la base congelados. El resultado es [WebBrain-LingLoop-8B-A1.3B](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B): unos 8B de parámetros totales, 1.3B activos por token, alrededor de 5.3 GB cuantizado y **59.38% en nuestro promedio BFCL muestreado de tool calling en una corrida cuantizada emparejada** — por delante del Bonsai 2.5 27B ternario de 5.99 GB, que quedó en 57.50%. Publicamos todos los detalles en [r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/).
---

## Qué es LingLoop

LingLoop es nuestro primer modelo de profundidad en loop. La idea viene de Inkling 2 Mini de Thinking Machines, un transformer en loop cuyas 12 capas intermedias se ejecutan tres veces por forward pass, y que benchmarkimos antes en nuestro harness de planner sobre OpenRouter. Inkling 2 Mini es grande — 26.4B en total, 5.4B activos, unos 20 GB en precisión mixta — así que no cabe en la clase de GPUs de 8 GB a la que apunta WebBrain.

LingLoop aplica la misma idea estructural a una base pequeña y ya abierta: Ling-3.0-tiny, un modelo híbrido mixture-of-experts de 24 capas con 128 expertos (8 activos por token). Los pesos de la base quedan congelados; solo entrenamos un pequeño adapter cross-pass que permite que la segunda pasada de las capas en loop lea el estado de la primera. Unos 12.63M de parámetros entrenables hicieron el trabajo.

Esa decisión de diseño es el punto clave. La profundidad en loop suele presentarse como un cambio de arquitectura — hay que reentrenar o reimplementar el modelo. Aquí es un complemento: el checkpoint base no cambia, el adapter es pequeño y la segunda pasada corre por capas virtuales aisladas en lugar de las físicas, de modo que la primera pasada es bit a bit la primera pasada del modelo original.

## Cómo funciona el loop

Las 24 capas de Ling-3.0-tiny están organizadas en seis bloques de `[3 KDA + 1 MLA]` — tres capas de atención KDA más una capa MLA en cada uno. El layout de LingLoop es:

- **Preludio, capas 0..3:** se ejecutan una vez
- **Core, capas 4..19:** se ejecutan dos veces
- **Coda, capas 20..23:** se ejecutan una vez

La pasada 0 usa los slots físicos `4..19`. La pasada 1 vuelve a ejecutar las mismas 16 capas lógicas, pero a través de **slots virtuales aislados `24..39`** — conjuntos de pesos separados para el estado recurrente, así la segunda pasada no puede sobrescribir la primera.

Entre las dos pasadas, el estado se intercambia a través del adapter entrenado:

```
h' = h - tanh(W_f · r(h, m)) * h + tanh(W_g · r(h, m)) * m
```

Los 12.63M de parámetros añadidos son los lectores de depth-attention y las puertas zero-init de rango 64 de ese intercambio. Zero-init significa que al inicio del entrenamiento el adapter es cercano a una pasada identidad, lo que mantiene intacto el comportamiento de la base congelada mientras el loop aprende a hacer algo útil con la segunda traversía.

El modelo sigue siendo una máquina de 8B parámetros con unos 1.3B activos por token. Una pasada 2x sobre las capas core cuesta cómputo, no capacidad — que es exactamente el intercambio que una build cuantizada de 5.3 GB puede permitirse en una GPU de 8 GB.

Probamos la misma idea primero en una base más grande: [WebBrain-RingLoop-16B-A1.4B](https://huggingface.co/webbrain-one/WebBrain-RingLoop-16B-A1.4B-GGUF) hace loop de las capas 5..14 de Ring-mini-2.0 con 10.5M parámetros añadidos. LingLoop es el hermano menor, aplicado a la base híbrida KDA/MLA:

| | RingLoop-16B-A1.4B | LingLoop-8B-A1.3B |
| --- | --- | --- |
| Base | Ring-mini-2.0 | Ling-3.0-tiny |
| Total / activos | 16.4B / 1.4B | ~8B / 1.3B |
| Capas físicas | 20 | 24 |
| Capas en loop | `5..14` | `4..19` |
| Pasadas | 2 | 2 |
| Slots virtuales | `20..29` | `24..39` |
| Parámetros añadidos | 10.5M | 12.63M |
| Arquitectura GGUF | `bailingmoe2_loop` | `bailingmoe3_loop` |

## Tool calling: +10.63 puntos sobre la base

El benchmark es nuestra evaluación de tool calling BFCL muestreada: 80 casos de una sola vuelta con AST de Python y 20 casos multivuelta con simulador. Los seis modelos de abajo corrieron los mismos casos. Evaluamos LingLoop desde su checkpoint safetensors, Inkling-2-Mini como GGUF IQ4_NL y las demás baselines como GGUF Q4_K_M; la media pondera ambas suites por igual.

| Modelo | Media BFCL de dos suites |
| --- | --: |
| Qwen3.8-27B | 67.50% |
| **WebBrain-LingLoop-8B-A1.3B** | **61.25%** |
| Qwen3.6-35B-A3B | 53.13% |
| Ling-3.0-tiny | 50.63% |
| Inkling-2-Mini | 40.63% |
| SenseNova-Loop-9B | 11.88% |

El modelo en loop supera por amplio margen al MoE Qwen3.6 de 35B activos y al Inkling 2 Mini, y queda a 6.25 puntos del Qwen3.8 denso de 27B con aproximadamente un tercio de los parámetros activos por token.

El desglose es donde está lo interesante. Frente a la base Ling-3.0-tiny:

- Una vuelta: **73/80 → 74/80** — la base ya estaba cerca de su techo en tool calls de una sola pasada, así que el loop casi no aporta ahí.
- Multivuelta: **2/20 → 6/20** — el loop triplicó la finalización multivuelta.

Ese patrón es el argumento a favor de la profundidad en loop en entornos de agentes: los tool calls de una pasada son un problema resuelto para los MoE pequeños, pero el uso multivuelta de herramientas es donde los modelos de clase 8B se rompen, y una segunda pasada sobre las capas core es una forma barata de darle al modelo una segunda oportunidad de sostener el hilo de una conversación de herramientas multi-paso.

## Corrida emparejada en 8 GB: LingLoop Q4_K_M vs Bonsai 2.5 27B

Para tool calling en este tamaño de pesos, emparejamos LingLoop contra la mejor opción ternaria cuantizada actual: [Ternary Bonsai 2.5 27B PTQ1_0](https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF), que cubrimos cuando se abrió. Ambas builds GGUF corrieron los mismos casos con prompts, límites de tokens y puntuación emparejados. Los tamaños de archivo están en GB decimales.

| Benchmark emparejado | LingLoop Q4_K_M (5.62 GB) | Bonsai PTQ1_0 (5.99 GB) |
| --- | --: | --: |
| BFCL una vuelta | **75/80 (93.75%)** | 72/80 (90.00%) |
| BFCL multivuelta | 5/20 (25.00%) | 5/20 (25.00%) |
| IFEval estricto | **77/120 (64.17%)** | 73/120 (60.83%) |

LingLoop se lleva los márgenes de una vuelta e IFEval y empata en multivuelta. En nuestro promedio muestreado: **59.38% vs 57.50%** — un modelo de 8B con 1.3B parámetros activos supera a un modelo ternario de 27B que es 0.37 GB más grande, en la carga de tool calling por la que vive o muere un agente de navegador.

Dos advertencias honestas. La multivuelta sigue en 25% para ambos modelos, que es bajo en términos absolutos; el loop la duplicó para LingLoop respecto a su base, pero toda la clase de modelos aún no es buena en conversaciones sostenidas de herramientas. Y ambos números vienen de nuestro subconjunto muestreado, no de la suite BFCL completa.

## Lo que LingLoop no es

Unos límites que conviene declarar desde el principio, porque también los declaramos en la model card:

- **Solo texto.** LingLoop es un modelo de texto. Si quieres un modelo local que también pueda mirar páginas, eso es otro post.
- **Necesita una build específica de llama.cpp.** La arquitectura GGUF es `bailingmoe3_loop`, que aún no está en llama.cpp estándar. Usa una build con soporte de la familia `bailingmoe_loop` — nuestra validación dejó `test-llama-archs -a loop` en verde para `bailingmoe2_loop`, `bailingmoe3_loop` e `inkling2_loop`.
- **Las builds cuantizadas son experimentales.** Los checkpoints BF16 y cuantizados reproducen de cerca el modelo de una pasada — el PPL en un prompt de paridad de 58 tokens fue 4.326 (Python), 4.424 (GGUF BF16), 4.300 (Q6_K), 4.290 (Q4_K_M) — pero recomendamos una evaluación independiente antes de construir rutas de producción sobre ellas.

Aun así, el ajuste en 8 GB es el titular: la build Q4_K_M corre en una sola GPU de 8 GB con offload completo.

## Primeros pasos

Descargas (tamaños en GB decimales, desde la [página del modelo](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B)):

| Archivo | Tipo | Tamaño |
| --- | --- | --: |
| `WebBrain-LingLoop-8B-A1.3B.gguf` | BF16 | ~15.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q6_K.gguf` | Q6_K | ~6.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf` | Q4_K_M | ~5.3 GB |

Inicio rápido con una build de llama.cpp capaz de `bailingmoe3_loop`:

```bash
./llama-completion --no-conversation \
  -m WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf \
  -p "Question: What is 17 times 23? Answer:" \
  -n 32 --temp 0 -ngl 99 --device CUDA0
```

Esa ruta de completion es la que produjo nuestra respuesta de validación (`391` para 17 × 23). Usa `--single-turn` en lugar de `--no-conversation` para aplicar la plantilla de chat base de Ling; en la ruta de chat el modelo puede emitir una cadena de pensamiento corta antes de la respuesta final.

## Discusión comunitaria y qué estamos observando

El [hilo en r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/) es donde viven los detalles y las preguntas. Lo que observamos más de cerca son dos cosas:

1. **Llevar la arquitectura en loop upstream.** `bailingmoe3_loop` funciona en nuestra build de llama.cpp, pero el modelo no es fácil de ejecutar hasta que las arquitecturas looped-MoE lleguen a una build estándar o muy usada. Cada build adicional del ecosistema que lo soporta hace el release más real para más gente.
2. **La multivuelta es la frontera real.** 25% de multivuelta en una corrida emparejada de 8 GB es el mejor número que tenemos en este tamaño, pero sigue siendo malo en términos absolutos. El loop lo triplicó respecto a la base, lo que dice que la dirección es correcta; el tamaño de la brecha restante dice que queda mucho trabajo en entrenamiento de agentes para modelos pequeños.

Y si la historia de 8 GB se sostiene, la continuación obvia es RingLoop a 16B para la clase de 12–16 GB — mismo loop, base más grande, ya en Hugging Face.

## Conclusión

LingLoop es una apuesta pequeña sobre una idea grande: que la profundidad en loop es una mejora barata y aditiva para bases MoE abiertas pequeñas, en lugar de una reescritura completa de la arquitectura. Un modelo de 8B congelado más 12.63M de parámetros entrenables ganó 10.63 puntos de BFCL muestreado sobre su base, superó a un MoE de 35B activos y a un modelo ternario de 27B en corridas cuantizadas emparejadas, y cabe en una sola GPU de 8 GB.

Es solo texto, necesita una build específica de llama.cpp y su puntaje de multivuelta es bajo en términos absolutos. Pero con 5.3 GB, hoy es el modelo de tool calling más fuerte al que podemos apuntar una instalación de WebBrain con GPU pequeña — y es nuestro, así que podemos seguir mejorándolo.
