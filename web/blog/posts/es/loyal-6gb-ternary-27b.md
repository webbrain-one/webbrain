---
title: >
  Loyal 6GB: un modelo ternario de 27B en 6.16 GB para planificadores locales
slug: loyal-6gb-ternary-27b
sortOrder: -540
date: 2026-12-21
readTime: 6 min read
description: >
  Loyal AI lanzó Loyal 6GB el 16 de diciembre de 2026: un modelo ternario de 26.90B basado en Qwen3.8-27B que cabe en un único archivo GGUF de 6.16 GB. Contexto completo de 262K, razonamiento y llamadas a herramientas, con benchmarks del proveedor que superan tanto al modelo base de 16 bits como a Ternary Bonsai 2.5.
excerpt: >
  Loyal 6GB empaqueta un modelo de 27B basado en Qwen3.8 en un solo archivo de 6.16 GB con pesos ternarios, conservando la ventana de contexto completa de 262K además de razonamiento y llamadas a herramientas. Las puntuaciones reportadas por el proveedor superan a Ternary Bonsai 2.5 en seguimiento de instrucciones y uso de herramientas. El inconveniente: requiere una compilación parcheada de llama.cpp y aún no existen benchmarks independientes.
titleTag: >
  Loyal 6GB: un modelo ternario de 27B en 6.16 GB - Blog de WebBrain
ogTitle: >
  Loyal 6GB: un modelo ternario de 27B en 6.16 GB para planificadores locales
ogDescription: >
  El primer checkpoint de Loyal AI ternariza Qwen3.8-27B hasta un GGUF de 6.16 GB manteniendo el contexto completo de 262K, el razonamiento y las llamadas a herramientas intactos. Los benchmarks del proveedor superan a Bonsai 2.5; la verificación independiente sigue pendiente.
twitterTitle: >
  Loyal 6GB: modelo ternario de 27B en 6.16 GB
twitterDescription: >
  Loyal AI ternarizó Qwen3.8-27B en un GGUF de 6.16 GB: contexto de 262K, razonamiento y llamadas a herramientas. Sus métricas superan a Bonsai 2.5; aún sin benchmarks independientes.
keywords:
  - Loyal 6GB
  - ternary quantization
  - Qwen3.8-27B
  - local LLM
  - GGUF
  - tool calling
  - planner benchmark
tags:
  - Loyal AI
  - ternary quantization
  - local LLM
  - Qwen 3.8
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Loyal AI lanzó [Loyal 6GB](https://huggingface.co/LoyalAI/loyal-6gb) en Hugging Face el 16 de diciembre de 2026 y desde entonces ha escalado en las listas de tendencias: alrededor de 265,000 descargas y 650 «me gusta» en cinco días. La versión corta: un modelo de 26.90B parámetros basado en Qwen3.8-27B, con casi todos los pesos almacenados como `-1`, `0` o `+1`, empaquetado en un único GGUF de 6.16 GB — 8.7 veces más pequeño que el mismo modelo a 16 bits (53.8 GB). Mantiene la ventana de contexto completa de 262K, razona antes de responder y realiza llamadas a herramientas, y sus benchmarks reportados por el proveedor superan tanto al modelo base de 16 bits como a Ternary Bonsai 2.5 27B de Prism ML en seguimiento de instrucciones y uso de herramientas. Para cualquiera que ejecute un planificador local en una GPU de 16 GB, este es el retador más reciente en el nicho de modelos ternarios de 27B que venimos siguiendo.

## Qué es Loyal 6GB

Loyal 6GB es el primer checkpoint de [Loyal AI](https://loyal.ai/) (resumen del modelo en loyal.ai/6gb), y la ficha técnica deja explícito que está en desarrollo: «Este es el primer checkpoint de Loyal 6GB. Todavía lo estamos entrenando». El posicionamiento apunta a una IA local de asistente personal — seguir instrucciones, invocar las herramientas adecuadas y completar tareas — con el argumento de privacidad expresado sin rodeos: lo que preguntas se queda en tu máquina.

Tres capacidades importan para el trabajo con agentes, todas presentes en este único checkpoint:

- **Contexto completo de 262,144 tokens**: la compresión ternaria no acorta la ventana de contexto.
- **Razonamiento activado por defecto**: la salida de razonamiento puede desactivarse por petición con `chat_template_kwargs: {"enable_thinking": false}`.
- **Llamadas a herramientas**: llamadas a funciones compatibles con OpenAI mediante llama-server, con una penalización de presencia recomendada de 1.5 para conversaciones con uso intensivo de herramientas.

## Arquitectura: Qwen3.8-27B ternario

La [ficha del modelo](https://huggingface.co/LoyalAI/loyal-6gb) describe el modelo como un Transformer denso de clase 27B basado en [Qwen3.8-27B](https://huggingface.co/Qwen/Qwen3.8-27B) (Apache 2.0), que utiliza «atención híbrida lineal y completa». El esquema ternario restringe los pesos del decodificador a `{-1, 0, +1}`; la tabla de archivos de la ficha detalla la distribución exacta:

| Componente | Formato | Tamaño |
| --- | --- | --- |
| Pesos del decodificador | ternario (TQ1_0) | 5.13 GB |
| Cabeza de salida | Q3_K | 0.55 GB |
| Embeddings de tokens | Q2_K | 0.42 GB |
| **Archivo total** | `loyal-6gb.gguf` | **6.16 GB** (6,163,839,520 bytes) |

Todo el modelo — pesos, tokenizador y plantilla de chat — es un único archivo GGUF con SHA-256 `fd6c4ab8bad7bd626b70c14fe139818b2501c54ced96130672afc01aed8ec079` (publicado en `SHA256SUMS`). Dado que los pesos ocupan 6.16 GB por sí solos, una tarjeta de 16 GB conserva unos 9 GB de margen para la caché KV, suficiente para ejecutar contextos largos sin dividir el modelo. La ficha señala que también puedes ejecutarlo solo en CPU con `--gpu-layers 0`.

## Entorno de ejecución: se requiere un llama.cpp parcheado

Esta es la principal salvedad para adoptarlo. Los pesos ternarios se almacenan en una **base rotada**, por lo que el archivo no funciona en llama.cpp estándar. Debes compilar llama.cpp en el commit fijado `1f1e6cb26a478c772d8d1c1d456f62ecd1a3be6c` y aplicar `runtime/llama-cpp-explicit-post.patch` del repositorio del modelo, y luego servirlo con:

```bash
./build/bin/llama-server \
  --model loyal-6gb.gguf \
  --ctx-size 262144 \
  --gpu-layers 99 \
  --flash-attn on \
  --jinja \
  --reasoning-format deepseek \
  --temp 1.0 --top-p 0.95 --top-k 20 --min-p 0 \
  --presence-penalty 1.5
```

Eso expone una API compatible con OpenAI en `http://127.0.0.1:8080/v1`. La receta de muestreo proviene directamente de la ficha; la penalización de presencia disuade al modelo de alterar nombres o código que debe repetir exactamente, y puede reducirse hacia 0 cuando eso ocurra.

## Benchmarks: reportados por el proveedor y sólidos

Todos los números siguientes pertenecen a Loyal AI y provienen de la ficha del modelo, junto a los dos puntos de referencia: Qwen3.8-27B completo de 16 bits y Ternary Bonsai 2.5 27B de Prism ML (el otro modelo ternario de 27B construido sobre la misma base):

| Capacidad | Benchmark | Qwen3.8-27B (16-bit) | Bonsai 2.5 27B | Loyal 6GB |
| --- | --- | ---: | ---: | ---: |
| Seguimiento de instrucciones | IFEval | 91.3 | 90.8 | **91.8** |
| Seguimiento de instrucciones (reglas nuevas) | IFBench | 71.0 | 71.0 | **75.9** |
| Resolución de problemas del usuario | τ²-bench | 80.6 | 82.0 | **82.4** |
| Llamadas a herramientas | BFCL v3 | 71.2 | 72.6 | **76.2** |
| Herramientas y memoria | BFCL v4 | 70.8 | 67.2 | **75.0** |
| Completado de tareas | τ³-bench | 72.8 | 73.9 | **84.2** |

Loyal 6GB lidera las seis filas en estas cifras autodeclaradas, incluido un salto de 10.3 puntos sobre Bonsai 2.5 en el completado de tareas de τ³-bench. El desglose de BFCL v4: AST no en vivo 84.4, en vivo 78.2, detección de irrelevancia 77.9, memoria 69.3 y multiturno 53.0 — la puntuación multiturno es la celda más débil y un buen aspecto que conviene probar antes de confiar en él para sesiones agénticas largas.

## Benchmarks independientes: ninguno todavía

El modelo tiene cinco días de vida, así que **todavía no hay benchmarks de terceros**: cada puntuación anterior ha sido reportada por el proveedor. Lo pasaremos por nuestro banco de pruebas congelado para planificadores de navegador cuando el entorno parcheado esté verificado de extremo a extremo, y actualizaremos esta entrada con resultados comparables frente a Bonsai 2.5 27B (que ya medimos en nuestra comparativa de GPU de 16 GB) y nuestras compilaciones de LingLoop.

## OpenRouter: no listado

Comprobado en la API de modelos de OpenRouter el 21 de diciembre de 2026: Loyal 6GB **no está listado en OpenRouter**. Es un lanzamiento centrado en ejecución local: la descarga es el producto, y el archivo de 6.16 GB está pensado para vivir en tu propia máquina junto al resto de tus aplicaciones.

## Contexto WebBrain: el nicho ternario de 27B suma un tercer nombre

Nuestra cobertura ha seguido este nicho muy de cerca: Ternary Bonsai 2/2.5 27B de Prism ML (~6 GB, misma base Qwen3.8-27B) se convirtió en nuestra primera recomendación de planificador para GPU de 16 GB en la [comparativa LFM 2.5 / Gemma 4 / Qwen 3.5](https://www.webbrain.one/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu), y [OpenBonsai](https://www.webbrain.one/blog/openbonsai-open-source-ternary-quantization) liberó en código abierto la receta de ternarización. Loyal 6GB es el tercer competidor serio sobre el mismo modelo base, con dos diferencias que importan para WebBrain:

1. **Afirma mejores cifras en llamadas a herramientas que Bonsai 2.5** (BFCL v3/v4, τ-bench): si las ejecuciones independientes confirman siquiera la mitad de ese margen, supera sobre el papel al actual candidato principal a planificador.
2. **El entorno de ejecución es la fricción.** Bonsai se ejecuta en el runtime de Prism ML; Loyal necesita un commit fijado de llama.cpp más un parche. El marketplace de modelos offline de WebBrain tendría que distribuir esa compilación personalizada antes de que este modelo sea un candidato directo; hasta entonces es un modelo para «observar y medir», no una recomendación.

En el lado positivo: 6.16 GB de pesos dejan un margen cómodo de caché KV tanto en RTX 5060 Ti 16 GB como en RTX 4060 Ti 16 GB, el razonamiento y las llamadas a herramientas vienen integrados de serie en lugar de ajustarse después, y Apache 2.0 mantiene limpia la cadena de licencias (el modelo base Qwen3.8-27B también es Apache 2.0).

El laboratorio no frena el ritmo: [Pack-of-Pups](https://huggingface.co/LoyalAI/Pack-of-Pups), un ajuste fino de Qwen4-35B-A3B bajo Apache 2.0, llegó un día después de Loyal 6GB y ya está en tendencias. Vale la pena seguirlo, pero Loyal 6GB es el que cambia la conversación sobre planificadores en GPU de 16 GB.

## Salvedades

- **Primer checkpoint, aún en entrenamiento**: la ficha lo dice explícitamente; es de esperar que las cifras cambien.
- **Solo benchmarks del proveedor**: nada independiente todavía; trata la tabla como una afirmación del proveedor hasta que la midamos.
- **Requiere llama.cpp parcheado**: aún sin soporte en el runtime oficial; esto bloquea su uso inmediato en la mayoría de pilas locales.
- **Las llamadas a herramientas multiturno (53.0 en BFCL v4)** son el punto más flojo en las propias cifras de la ficha.
