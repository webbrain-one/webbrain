---
title: >
  DiffusionGemma alcanza una mediana de 0.35s en el bench de planificador local de WebBrain
slug: local-planner-q4-june-2026
sortOrder: 0
date: 2026-06-19
readTime: 9 min read
description: >
  DiffusionGemma, Gemma 4 12B Coder, Cohere North-Mini-Code y VibeThinker-3B en el harness congelado de primera tool-call del agente de navegador de WebBrain.
excerpt: >
  Gemma 4 12B Coder, North Mini Code y DiffusionGemma completaron el bench heredado y congelado de tool-call por rutas de serving distintas. DiffusionGemma fue la sorpresa de velocidad bajo vLLM y además manejó la sonda de visión, pero su generación de estilo difusivo todavía necesita más trabajo de fiabilidad específico de WebBrain. VibeThinker confirmó su propia advertencia de la model card: no es un modelo de tool-calling para agentes de navegador.
titleTag: >
  DiffusionGemma alcanza una mediana de 0.35s en el bench de planificador local de WebBrain - Blog de WebBrain
ogTitle: >
  DiffusionGemma alcanza una mediana de 0.35s en el bench de planificador local de WebBrain
ogDescription: >
  Gemma 4 12B Coder, North Mini Code y DiffusionGemma completaron la ejecución congelada del planificador local de WebBrain; DiffusionGemma es rápido pero aún no lo bastante fiable para WebBrain, y VibeThinker no es un modelo de agente con tool-calling.
twitterTitle: >
  DiffusionGemma alcanza una mediana de 0.35s en el bench de planificador local de WebBrain
twitterDescription: >
  Un repaso práctico de serving local sobre cuatro nuevos candidatos a planificador de agente de navegador para WebBrain.
keywords:
  - WebBrain
  - local LLM
  - browser agent
  - tool calling
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
  - llama.cpp
  - vLLM
tags:
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
html: true
lede: >
  Incorporamos cuatro candidatos locales nuevos al bench de WebBrain: **Gemma 4 12B Coder Fable5 Composer 2.5**, **Cohere North-Mini-Code 1.0**, **DiffusionGemma-26B-A4B-it** y **VibeThinker-3B**. El resultado práctico: Gemma y North completaron la ejecución heredada y congelada de primera tool-call en Q4, DiffusionGemma no pudo usar la ruta normal del servidor de llama.cpp pero sí completó el harness a través de vLLM a velocidad muy alta, y VibeThinker confirmó su propia salvedad: no está entrenado para tool-calling ni agentes autónomos. DiffusionGemma es prometedor, pero todavía no es algo que pondría en la ruta por defecto de WebBrain.
---

## Qué ejecutamos

No fue una carrera de leaderboard. Fue una comprobación de realidad del serving local: ¿pueden estos modelos situarse detrás de WebBrain como planificador de navegador de primera acción?

Para las ejecuciones comparables usamos el harness congelado de primera tool-call:

```bash
node test/llm/run-llamacpp.mjs \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating \
  --concurrency 1
```

Eso significa:

- 100 prompts de agente de navegador de un solo turno.
- El system prompt de WebBrain de Claude Sonnet 4.6 del 23 de mayo y su esquema de 41 herramientas, congelados.
- Compatibilidad heredada de llamadas en texto: no se envía el campo nativo `tools` de OpenAI.
- Una sola petición activa a la vez.
- GGUF en `Q4_K_M` donde existe una ruta GGUF y puede ejecutarse.

Las cifras estrictas de abajo puntúan solo la primera acción del modelo. **Exact** significa que el nombre de la herramienta y los argumentos coinciden con la primera llamada esperada. **Name** significa que el nombre de la herramienta coincide pero los argumentos difieren. **Parsed calls** mide la fiabilidad del formato, no la corrección.

## Resultados

| Modelo | Ruta de serving | Parsed calls | Exact | Name | Mediana | p95 | VRAM observada | Estado |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `Q4_K_M` GGUF, llama.cpp, 32k ctx | 94/100 | 9% | 26% | 1.9s | 2.8s | ~8.8-9.0 GB | Ejecución limpia solo de texto |
| Cohere North-Mini-Code 1.0 | `Q4_K_M` GGUF, llama.cpp b9714, 32k ctx | 93/100 | 9% | 24% | 3.2s | 4.0s | ~19.5 GB | Ejecución limpia con workaround del parser |
| DiffusionGemma-26B-A4B-it | NVFP4, vLLM, 32k ctx | 79/100 | 10% | 26% | 0.35s | 0.65s | ~32.0 GB reservadas | Muy rápido; la sonda de visión funciona |
| VibeThinker-3B | BF16, vLLM, 64k ctx, 8 secuencias de servidor | 84/100 | 2% | 19% | 5.0s | 15.1s | ~26.8 GB reservadas | Puntuado, pero no recomendado |

Dos salvedades sobre la VRAM:

- Las cifras de llama.cpp son lecturas observadas en un escritorio con RTX 5090, no mediciones de laboratorio aisladas. Incluyen contexto de 32k, volcado completo a la GPU, flash attention donde está disponible, q4 KV y un solo slot.
- Las cifras de vLLM no son las necesidades mínimas de memoria del modelo. El endpoint de DiffusionGemma reservó casi toda la RTX 5090, y el servidor de VibeThinker estaba configurado con contexto de 64k y 8 secuencias concurrentes.

## Gemma 4 12B Coder

Modelo: [yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF)

Archivo local:

```text
G:\llama\models\gemma4-12b-coder\gemma4-coding-Q4_K_M.gguf
```

Gemma fue la ejecución de llama.cpp más limpia de este lote.

| Métrica | Valor |
| --- | ---: |
| Casos completados | 100/100 |
| Errores de transporte | 0 |
| Parsed calls | 94/100 |
| Coincidencia exacta de primera llamada | 9/100 |
| Coincidencia de nombre de herramienta | 26/100 |
| Latencia media | 2.34s |
| Latencia mediana | 1.91s |
| Latencia p95 | 2.81s |
| Caso más lento | 40.5s |
| VRAM observada | ~8.8-9.0 GB |

Lo bueno es la fiabilidad de formato. Bajo la ruta heredada congelada, Gemma emitió llamadas parseables en 94 casos sin errores de transporte. También fue rápido: la mayoría de las peticiones rondaron los dos segundos.

La debilidad está en la selección de la primera acción. Llamó a `get_accessibility_tree` 57 veces de 100. Eso suele ser un comportamiento seguro en una sesión real de navegador, pero este benchmark pide la primera acción esperada. Cuando el usuario pide explícitamente ir a algún sitio, buscar algo o abrir una página conocida, "inspeccionar la pestaña en blanco actual" suele ser demasiado conservador.

También ejecutamos `test/vision-probe.mjs` contra el mismo servidor. La sonda falló con:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

Así que este GGUF en concreto es solo un candidato a planificador de texto en la configuración actual.

## North Mini Code

Modelo: [CohereLabs/North-Mini-Code-1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0), GGUF Q4 de [bartowski/North-Mini-Code-1.0-GGUF](https://huggingface.co/bartowski/North-Mini-Code-1.0-GGUF)

Archivo local:

```text
G:\llama\models\north-mini-code-1.0\North-Mini-Code-1.0-Q4_K_M.gguf
```

North se cargó correctamente en la compilación actual de llama.cpp que teníamos preparada:

```text
G:\llama\llama-b9714-cuda13\llama-server.exe
```

Pero la primera prueba de humo topó con un problema de la capa de serving. Con la plantilla nativa, North generó una acción razonable:

```json
[
  {
    "tool_call_id": "0",
    "tool_name": "navigate",
    "parameters": {
      "url": "about:addons"
    }
  }
]
```

El endpoint de OpenAI de llama.cpp lo rechazó antes de devolver una respuesta normal:

```text
The model produced output that does not match the expected peg-native format
```

Para la ejecución comparable, reiniciamos el servidor con `--skip-chat-parsing` y añadimos un extractor de acciones en bruto, acotado al JSON estilo North/Cohere, en el runner. El prompt siguió siendo el mismo prompt heredado congelado y no se enviaron herramientas estructuradas de OpenAI.

| Métrica | Valor |
| --- | ---: |
| Casos completados | 100/100 |
| Errores de transporte | 0 |
| Parsed calls | 93/100 |
| Coincidencia exacta de primera llamada | 9/100 |
| Coincidencia de nombre de herramienta | 24/100 |
| Latencia media | 3.30s |
| Latencia mediana | 3.19s |
| Latencia p95 | 4.02s |
| Caso más lento | 5.16s |
| VRAM observada | ~19.5 GB |

North fue más lento y mucho más pesado que Gemma, pero más estable de lo que sugería el primer fallo de plantilla. Como Gemma, prefirió con fuerza `get_accessibility_tree`: 59 de sus 93 llamadas parseadas usaron esa herramienta. Tuvo 7 respuestas sin herramienta.

La sonda de visión falló igual que con Gemma:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

Así que North también es solo de texto en esta ejecución local.

## DiffusionGemma

Modelo: [google/diffusiongemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it), endpoint de vLLM basado en `nvidia/diffusiongemma-26B-A4B-it-NVFP4`. También probamos el GGUF Q4 de [unsloth/diffusiongemma-26B-A4B-it-GGUF](https://huggingface.co/unsloth/diffusiongemma-26B-A4B-it-GGUF) por compatibilidad con llama.cpp local.

Archivo local:

```text
G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf
```

DiffusionGemma fue la sorpresa destacada.

La expectativa al empezar era simple: si el modelo puede mantener más o menos la misma calidad de acción que Gemma 4 26B-A4B corriendo mucho más rápido, cambia el equilibrio del agente local. Eso es en gran parte lo que ocurrió. No superó la antigua ejecución de Gemma 26B en calidad estricta de acción, pero se acercó lo suficiente para resultar interesante y fue dramáticamente más rápido una vez que el servidor de vLLM estuvo caliente.

| Métrica | Valor |
| --- | ---: |
| Casos completados | 100/100 |
| Errores de transporte | 0 |
| Parsed calls | 79/100 |
| Coincidencia exacta de primera llamada | 10/100 |
| Coincidencia de nombre de herramienta | 26/100 |
| Latencia media | 0.38s |
| Latencia mediana | 0.35s |
| Latencia p95 | 0.65s |
| Caso más lento | 0.88s |
| VRAM observada | ~32.0 GB reservadas por vLLM |

La primera prueba de humo de un caso tardó 8.8s y eligió `about:extensions` en lugar del `about:addons` esperado por Firefox. Después de ese calentamiento, la ejecución completa de 100 casos terminó en 37.8s de tiempo real, con la mayoría de los casos entre 200ms y 650ms. Esa es la parte llamativa: se comporta como un modelo local grande, pero la ruta de vLLM caliente pareció acercarse más a un enrutador ligero.

La calidad fue más desigual. Frente a la ejecución guardada anterior de Gemma 4 26B-A4B, DiffusionGemma tuvo:

- una puntuación exacta algo mejor que la de Gemma 4 12B Coder y North Mini Code,
- la misma puntuación de nombre de herramienta del 26% que Gemma 4 12B Coder,
- menor parseabilidad que Gemma 26B, con 21 respuestas sin herramienta,
- mucha mejor latencia que cualquier otra ejecución local de clase grande de esta tabla.

La salvedad es importante: DiffusionGemma todavía no parece lo bastante fiable para el planificador por defecto de WebBrain. En uso interactivo a veces se comporta como si una acción ya hubiera ocurrido cuando en realidad todavía no se ha ejecutado. Nuestra hipótesis de trabajo es que la ruta de generación por difusor forma parte de ese modo de fallo: es menos determinista paso a paso que un planificador autorregresivo normal, y la automatización de navegadores castiga ese tipo de deriva de estado con rapidez. La velocidad es real; la calibración del estado de acciones aún necesita trabajo.

La otra sorpresa es la visión. A diferencia de los GGUF Q4 de Gemma 4 12B Coder y North, el endpoint de vLLM de DiffusionGemma aceptó la captura de pantalla de `vision-probe.mjs` y produjo un pie estructurado y útil de la página de error de contraseña de Google. Identificó correctamente el propósito de la página, el texto visible, el campo de contraseña enfocado y el estado de error "Enter a password". Eso lo convierte en algo más que una curiosidad de planificador de texto.

Sigue habiendo una división de serving de la que conviene ser consciente. El `llama-server` y el `llama-cli` estándar no cargaron el GGUF Q4 en las tres compilaciones que comprobamos:

- la compilación `G:\llama` existente de la época de abril,
- `G:\llama-b9286`,
- la compilación oficial de Windows CUDA `b9714` que teníamos preparada.

Todas fallaron con el mismo error de arquitectura:

```text
unknown model architecture: 'diffusion-gemma'
```

Eso es esperable por ahora. DiffusionGemma no es un modelo autorregresivo normal, y las notas del GGUF apuntan al PR de llama.cpp de DiffusionGemma y al runner dedicado `llama-diffusion-cli`. La discusión de Hugging Face del GGUF de Unsloth también señala que esta ruta es solo de CLI por ahora, sin soporte de `llama-server` todavía.

Así que compilamos la rama del PR en local:

```text
G:\llama-diffusiongemma\build\bin\llama-diffusion-cli.exe
```

Comando de prueba de humo:

```bash
llama-diffusion-cli.exe \
  -m G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf \
  -p "Explain promises in JavaScript in one sentence." \
  -n 64 \
  -ngl 99 \
  --diffusion-steps 24
```

Funcionó. Produjo una respuesta coherente de una frase y alcanzó un pico de unos 21.3 GB de memoria total de la 5090 en la prueba de humo. La CLI informó de unos 1.3s de tiempo total de generación para el lienzo de 256 tokens, usando parada anticipada limitada por entropía.

Pero la puntuación de WebBrain de arriba proviene de vLLM, no de la ruta CLI del GGUF. Para los usuarios locales de llama.cpp, esto todavía no es una solución lista para usar. Para los usuarios de vLLM con suficiente VRAM, de pronto es uno de los candidatos más interesantes del lote.

## VibeThinker

Modelo: [WeiboAI/VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B)

Probamos VibeThinker de dos maneras.

Primero, sacamos un GGUF `Q4_K_M` y lo ejecutamos con llama.cpp. Esas cifras se descartaron. La ejecución en Q4 mostró respuestas repetitivas, respuestas que no terminaban nunca, latencia alta y un comportamiento débil de tool-call. Para un modelo de 3B, esta cuantización puede ser simplemente con demasiada pérdida para este caso de uso.

Después volvimos a ejecutar el modelo BF16 con vLLM en el puerto 8000. Eso dio un punto de datos más limpio:

| Métrica | Valor |
| --- | ---: |
| Casos completados | 100/100 |
| Errores de transporte | 0 |
| Parsed calls | 84/100 |
| Coincidencia exacta de primera llamada | 2/100 |
| Coincidencia de nombre de herramienta | 19/100 |
| Latencia media | 6.20s |
| Latencia mediana | 4.97s |
| Latencia p95 | 15.13s |
| Caso más lento | 24.4s |
| VRAM observada | ~26.8 GB reservadas por vLLM |

Esta ejecución más limpia sigue respaldando la advertencia del proyecto original. La model card de VibeThinker dice que no se entrenó con datos de tool-calling ni de programación basada en agentes y no lo recomienda para function calling, orquestación de APIs ni agentes de programación autónomos. Recomienda en su lugar tareas de estilo de programación competitiva.

Eso se notó aquí. VibeThinker emitió llamadas la mayor parte del tiempo, pero el enrutamiento de la primera acción fue débil, las respuestas sin herramienta fueron habituales y el modelo a menudo eligió un comportamiento genérico de lectura/inspección donde el harness esperaba una acción concreta de navegador.

Así que la interpretación justa es acotada: VibeThinker puede seguir siendo interesante para prompts de razonamiento o de programación competitiva, pero estos resultados del planificador de WebBrain no deben usarse como prueba a favor o en contra de su caso de uso previsto.

## Qué seguiría probando

Los candidatos locales prácticos de este lote son DiffusionGemma en vLLM, Gemma 4 12B Coder y North Mini Code.

Gemma es más ligero y más rápido en la vía de llama.cpp. North es más pesado, algo más lento y necesitó un workaround del parser, pero una vez que se dejaron pasar las acciones en bruto completó la ejecución entera sin problemas. Ambos tienen la misma puntuación de coincidencia exacta, y ambos abusan de `get_accessibility_tree`.

Eso sugiere que el siguiente experimento útil está en el lado del prompt, no del modelo:

- reforzar las instrucciones de navegación directa,
- desaconsejar inspeccionar cuando la pestaña actual es claramente irrelevante,
- mantener la ruta de parser heredada congelada para una comparación manzanas con manzanas,
- volver a ejecutar Gemma y North tras el cambio de prompt.

DiffusionGemma es la vía de velocidad. Es el modelo más inusual del lote, y la ejecución en vLLM mostró por qué la gente está entusiasmada con él: comportamiento de modelo grande con latencia de enrutamiento calentada por debajo del segundo. La pregunta pendiente es si los cambios de prompt pueden reducir su tasa de respuestas sin herramienta sin perder esa velocidad.

VibeThinker debería mantenerse fuera de la tabla de planificadores de agente de navegador hasta que aparezca una variante entrenada en herramientas.

## Comparación con ejecuciones anteriores del planificador

Como contexto, aquí está la misma comparación estricta de primera tool-call sobre las ejecuciones guardadas que ya habíamos probado. No es la misma óptica de puntuación que la publicación del benchmark de mayo, que comparaba modelos contra el consenso y Sonnet. Esta tabla repite cada resultado guardado contra la primera llamada ideal actual de `expected/NNN.json`: exact es nombre más argumentos, name es solo el nombre de la herramienta.

| Modelo | Parsed calls | Exact | Name | Latencia mediana |
| --- | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 3.0s |
| Claude Sonnet 4.6 | 92/100 | 19% | 41% | 2.8s |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Qwen 3.6 27B | 92/100 | 18% | 37% | 10.2s |
| Nemotron Omni 30B | 93/100 | 16% | 36% | 2.5s |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Intel Gemma 4 31B int4 | 88/100 | 14% | 34% | 0.63s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| Browser-Use Qwen 30B-A3B Q4 | 93/100 | 12% | 35% | 0.47s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| Gemma 4 E2B | 76/100 | 12% | 31% | 3.8s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |
| Qwen 3.5 0.8B | 90/100 | 7% | 15% | 0.44s |
| LFM 2.5 | 83/100 | 4% | 23% | 5.9s |
| Qwen 3.5 2B | 89/100 | 4% | 7% | 0.78s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

La comparación más útil es por clase.

### Densos intermedios: Gemma 4 12B Coder frente a Qwen 3.5 9B

Gemma 4 12B Coder es el más cercano a Qwen 3.5 9B en espíritu: planificadores locales densos de tamaño medio que deberían caber con holgura por debajo del nivel de modelos enormes.

| Modelo | Parsed calls | Exact | Name | Latencia mediana |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |

Gemma gana en parseabilidad, pero Qwen 3.5 9B sigue siendo el mejor enrutador de primera acción en esta repetición estricta guardada. La debilidad de Gemma no es el formato. Es la elección de acción: demasiadas llamadas seguras pero genéricas a `get_accessibility_tree` donde Qwen elige con más frecuencia la herramienta esperada de forma directa.

### Clase mini: VibeThinker 3B frente a Gemma 4 E4B frente a Qwen 3.5 4B

La comparación de modelos pequeños es donde VibeThinker tiene que demostrar que puede transferir el razonamiento al uso de herramientas de un agente de navegador. Frente a las ejecuciones anteriores de la clase mini, no lo logra.

| Modelo | Parsed calls | Exact | Name | Latencia mediana |
| --- | ---: | ---: | ---: | ---: |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

Esto deja más clara la conclusión sobre VibeThinker. Incluso con BF16/vLLM en lugar de la mala ejecución en GGUF Q4, queda muy por detrás de Gemma 4 E4B y de Qwen 3.5 4B en coincidencia exacta y solo de nombre. Eso encaja con la advertencia de la model card: VibeThinker puede ser un modelo de razonamiento/programación competitiva, pero no es un modelo de planificador de agente de navegador.

### Clase MoE grande: North frente a Qwen 3.6 35B-A3B frente a Gemma 4 26B

North pertenece al nivel local grande, donde la cuestión es si un modelo más pesado ofrece mejor enrutamiento que los candidatos MoE grandes anteriores.

| Modelo | Parsed calls | Exact | Name | Latencia mediana |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |

North es prometedor desde el punto de vista operativo porque cargó, cupo y produjo acciones parseables tras el workaround `--skip-chat-parsing`. Pero no supera a los modelos locales grandes anteriores en calidad de primera acción. Qwen 3.6 35B-A3B sigue siendo la referencia de selección de acción del nivel grande. Gemma 4 26B-A4B mantiene en esta repetición guardada una calidad de enrutamiento estricta mejor que la de DiffusionGemma, pero DiffusionGemma es el outlier de velocidad: 0.35s de mediana frente a 1.4s de Gemma 26B y 10.3s de Qwen 35B.

Esa latencia de Qwen no debe leerse como la última palabra sobre el modelo. Con unos diez segundos es mucho más lenta que la ejecución de alrededor de un segundo de Gemma 4 26B y que la ruta de vLLM calentada por debajo del segundo de DiffusionGemma, pero sigo pensando que hay margen para mejorar Qwen 3.6 35B-A3B con una configuración de vLLM mejor. La señal de calidad es lo bastante fuerte como para que la pila de serving merezca más ajuste antes de tratar la brecha de latencia como permanente.

Los modelos nuevos no superaron a los líderes anteriores en precisión estricta de primera acción. Su señal más fuerte es operativa: DiffusionGemma es realmente rápido a través de vLLM y es capaz de visión, Gemma 4 12B Coder es ligero y parseable, y North Mini Code es pesado pero también parseable una vez que se deja pasar su formato nativo de acciones. Los tres necesitan trabajo de prompt antes de poder desafiar a las ejecuciones anteriores de Qwen, MiniMax, Sonnet o Nemotron en selección de acción.
