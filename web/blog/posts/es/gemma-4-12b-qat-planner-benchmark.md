---
title: >
  Gemma 4 12B QAT es lo suficientemente rápido para WebBrain, pero Qwen 3.5 9B aún enruta un poco mejor
slug: gemma-4-12b-qat-planner-benchmark
sortOrder: -5
date: 2026-06-20
readTime: 6 min read
description: >
  Probamos google/gemma-4-12B-it-qat-w4a16-ct a través de vLLM contra el harness congelado de primera llamada a herramienta del agente de navegador de WebBrain con concurrencia 8, y luego ejecutamos la misma sonda de visión usada en publicaciones anteriores sobre modelos locales.
excerpt: >
  Gemma 4 12B QAT se posiciona como un planificador local de WebBrain muy rápido: 92/100 llamadas analizadas, 14% exactas, 33% de coincidencia de nombre de herramienta, 0.43s de mediana por solicitud y una sonda de visión funcional pero imperfecta.
titleTag: >
  Benchmark del planificador WebBrain Gemma 4 12B QAT - Blog de WebBrain
ogTitle: >
  Gemma 4 12B QAT es un planificador local de WebBrain rápido
ogDescription: >
  La ejecución de Gemma 12B QAT supera el resultado anterior de Gemma 4 12B Coder Fable5 Composer 2.5, pero Qwen 3.5 9B mantiene una pequeña ventaja en calidad de enrutamiento.
twitterTitle: >
  Benchmark del planificador WebBrain Gemma 4 12B QAT
twitterDescription: >
  92 llamadas analizadas, 14 primeras acciones exactas, 0.43s de mediana y una sonda de visión mixta para Gemma 4 12B QAT en vLLM.
keywords:
  - WebBrain
  - Gemma 4
  - Gemma 4 12B
  - QAT
  - vLLM
  - local LLM
  - browser agent
  - tool calling
  - Qwen 3.5 9B
tags:
  - Gemma 4
  - QAT
  - Qwen 3.5 9B
lede: >
  Ejecutamos **google/gemma-4-12B-it-qat-w4a16-ct** a través del harness congelado de planificador de primera llamada a herramienta de WebBrain en el servidor vLLM local en ejecución en el puerto 8000. El resultado es un nivel intermedio útil: mucho más rápido que la ejecución anterior de Gemma 4 12B Coder Fable5 Composer 2.5 y más fuerte en enrutamiento, pero todavía un pequeño paso por detrás de Qwen 3.5 9B en calidad estricta de primera acción.
---

## Qué ejecutamos

El servidor vLLM en vivo reportó:

```text
model id: gemma-4-12b
root: google/gemma-4-12B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

El comando del planificador fue el mismo harness heredado congelado usado en la publicación reciente de Gemma 4 31B QAT, con una diferencia operativa importante: esta ejecución usó concurrencia 8 porque esta instancia de vLLM está configurada actualmente para permitir ocho solicitudes paralelas.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model gemma-4-12b \
  --tag 2026-06-20-vllm-12b-qat \
  --concurrency 8 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating
```

Eso significa 100 prompts de agente de navegador de turno único, el system prompt de WebBrain de Claude Sonnet 4.6 del 23 de mayo y el esquema de 41 herramientas, compatibilidad heredada de llamadas de texto, sin campo `tools` nativo de OpenAI y hasta ocho solicitudes activas a la vez.

La reejecución limpia completó los 100 casos sin errores de transporte en 7.7 segundos de tiempo real. Las cifras de latencia siguientes siguen siendo latencias de respuesta por caso, no el tiempo real dividido entre 100.

Archivos de resultados:

```text
test/llm/results/2026-06-20-vllm-12b-qat_chrome_gemma-4-12b_frozen
```

## El resultado

| Métrica | Gemma 4 12B QAT w4a16 |
| --- | ---: |
| Casos completados | 100/100 |
| Errores de transporte | 0 |
| Llamadas analizadas | 92/100 |
| Coincidencia exacta de primera llamada | 14/100 |
| Coincidencia de nombre de herramienta | 33/100 |
| Latencia media | 0.52s |
| Latencia mediana | 0.43s |
| Latencia p95 | 0.73s |
| Caso más lento | 2.70s |
| Tiempo real del benchmark | 7.7s con concurrencia 8 |

El modelo es decisivo: solo ocho respuestas sin herramienta y ninguna falla de solicitud en la ejecución final. Todavía tiene el hábito conocido de los planificadores locales de sobreleer la página antes de actuar: `get_accessibility_tree` fue la primera herramienta en 43 casos.

## La tabla de modelos locales cercanos

Esta es la capa de comparación más útil para la ejecución de 12B QAT. La tabla usa la misma puntuación estricta `idealFirstToolCall` que el benchmark QAT anterior, más la alineación de nombres de herramienta con referencia Sonnet que usaba el leaderboard local anterior.

| Modelo | Ruta de serving | Llamadas analizadas | Exacta | Nombre | Coincidencia Sonnet | Sonnet con herramientas | Mediana | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | vLLM QAT | 95/100 | 19% | 37% | 77.0% | 78.3% | 0.55s | 1.07s |
| Qwen 3.5 9B | vLLM int4 AutoRound | 90/100 | 15% | 35% | 70.0% | 69.6% | 0.91s | 1.65s |
| Gemma 4 12B QAT w4a16 | vLLM QAT, c=8 | 92/100 | 14% | 33% | 67.0% | 67.4% | 0.43s | 0.73s |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `llama.cpp Q4_K_M` | 94/100 | 9% | 26% | 61.0% | 62.0% | 1.91s | 2.81s |

La lectura limpia:

- Frente a **Qwen 3.5 9B**, Gemma 4 12B QAT es más rápido y tiene dos llamadas analizadas más, pero Qwen sigue ganando en calidad estricta de acción por un margen pequeño: +1 coincidencia exacta, +2 coincidencias de nombre de herramienta y +3 puntos de referencia Sonnet.
- Frente a **Gemma 4 12B Coder Fable5 Composer 2.5**, el modelo QAT es un mejor planificador de agente de navegador: +5 coincidencias exactas, +7 coincidencias de nombre de herramienta, +6 puntos de referencia Sonnet y una latencia mediana unas 4.4x menor.
- Frente a **Gemma 4 31B QAT**, el modelo de 12B es claramente el nivel más pequeño. Es más rápido en esta ejecución con concurrencia 8, pero el modelo de 31B mantiene una ventaja real en calidad: +5 coincidencias exactas, +4 coincidencias de nombre de herramienta y +10 puntos de referencia Sonnet.

Así que el checkpoint 12B QAT no es el nuevo líder local de enrutamiento. Es el mejor planificador Gemma pequeño.

## Qué cambia la concurrencia 8

La ejecución se saturó a propósito. Con `--concurrency 8`, el harness mantiene hasta ocho solicitudes de chat-completion en vuelo, y por eso la repetición completa de 100 casos terminó en 7.7 segundos y por eso la utilización de la GPU parece más alta que en un bucle de navegador normal de WebBrain.

Eso es útil para pruebas de rendimiento, pero no es cómo se comporta normalmente una pestaña de extensión interactiva. Para la sensación del producto importa más la latencia mediana por caso: 0.43s aquí es cómodamente interactivo. Para dimensionar el servidor importa el tiempo real: vLLM puede devorar la repetición congelada muy rápido al agrupar prompts paralelos.

## Sonda de visión

La misma captura fija de verificación de contraseña de Google se envió a través de `test/vision-probe.mjs`:

```bash
node test/vision-probe.mjs \
  test/fixtures/google-signin-password-error.jpg \
  http://127.0.0.1:8000 \
  gemma-4-12b
```

Tiempos:

| Métrica de la sonda de visión | Valor |
| --- | ---: |
| TTFT | 1.90s |
| Tiempo total | 3.49s |
| Tokens de prompt | 595 |
| Tokens de completion | 176 |

Lo que acertó:

- la página de verificación de contraseña de la cuenta de Google,
- el campo de contraseña y su valor vacío,
- la casilla "Show password",
- las acciones "Try another way" y "Next",
- el estado de error de contraseña en rojo y el texto "Enter a password".

Lo que falló:

- Leyó mal `esokullu@gmail.com` como `ewakullu@gmail.com`.
- Escribió igualmente `Blockers: None`, aunque un campo de contraseña vacío en una pantalla de verificación bloquea claramente el progreso.

Eso hace que el resultado de visión sea útil para la conciencia del estado de la página, pero no lo bastante limpio para un enrutamiento sensible a identificadores. Comparado con la ejecución de visión anterior de Qwen 3.5 9B, el endpoint Gemma 12B QAT es mucho más barato en tokens de imagen y más rápido de extremo a extremo, pero el OCR de interfaz y la clasificación del chip de cuenta de Qwen siguen siendo más fuertes. Comparado con Gemma 4 31B QAT, el tiempo total es casi idéntico, pero el modelo de 12B pierde la cadena de la cuenta.

## Qué cambia esto

Gemma 4 12B QAT es ahora el resultado local de Gemma que usaría cuando el modelo de 31B es demasiado grande y la alternativa es la build 12B Coder anterior. Es claramente mejor que esa ejecución Coder para el enrutamiento de primera acción y lo bastante rápido para que el bucle del navegador se sienta inmediato.

No desplaza a Qwen 3.5 9B como el planificador local pequeño con el perfil de enrutamiento más limpio. Qwen sigue tomando decisiones de primera herramienta ligeramente mejores en esta repetición guardada. La razón para elegir Gemma 4 12B QAT es la velocidad, la consistencia de la familia Gemma y una ruta de visión funcional de bajo consumo de tokens. La razón para elegir Qwen 3.5 9B es un mejor comportamiento de affordance/OCR y una ventaja pequeña pero real en calidad de primera acción.
