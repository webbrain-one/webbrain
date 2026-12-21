---
title: >
  GLM-5.2 aún no es la nueva referencia de planificador de WebBrain
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  Ejecutamos z-ai/glm-5.2 a través de las suites de planificador de primera herramienta de browser-agent de WebBrain (congelada, completa, media y compacta) en NVIDIA. Debería ser un candidato de modelo abierto de frontera más fuerte que la antigua referencia de Sonnet, pero este resultado estrecho de planificador es más cauteloso.
excerpt: >
  GLM-5.2 completó cuatro suites de planificador de WebBrain de 100 casos con cero errores de transporte tras las pasadas reanudadas. La fila congelada se sitúa en un 69% de alineación con Sonnet, 21 primeras llamadas exactas y 36 coincidencias de nombre de herramienta ideal.
titleTag: >
  GLM-5.2 aún no es la nueva referencia de planificador de WebBrain - Blog de WebBrain
ogTitle: >
  GLM-5.2 aún no es la nueva referencia de planificador de WebBrain
ogDescription: >
  z-ai/glm-5.2 completó las suites de planificador congelada, completa, media y compacta de WebBrain en NVIDIA, pero sus resultados de primera herramienta aún no lo convierten en un nuevo punto de referencia de WebBrain.
twitterTitle: >
  GLM-5.2 benchmark del planificador de WebBrain
twitterDescription: >
  GLM-5.2 vía NVIDIA: resultados del planificador de primera herramienta de WebBrain en congelado/completo/medio/compacto, con 69% de alineación con Sonnet en la suite congelada y sin afirmaciones sobre velocidad de serving.
keywords:
  - WebBrain
  - GLM-5.2
  - z-ai
  - NVIDIA
  - browser agent
  - planner benchmark
  - tool calling
  - frontier model
tags:
  - GLM-5.2
  - NVIDIA
  - z-ai
lede: >
  `z-ai/glm-5.2` es el tipo de candidato de modelo abierto de frontera que debería llamar la atención de WebBrain. Lo ejecutamos por el conjunto congelado de planificador de WebBrain y por los niveles de prompt Full, Mid y Compact actuales usando el endpoint de chat-completions compatible con OpenAI de NVIDIA. La expectativa previa era alta: esta clase de modelo debería ser mejor que la antigua referencia de Sonnet en muchos contextos generales. Sin embargo, en el harness de planificador de navegador de primera herramienta de WebBrain, el resultado es útil pero no marca referencia.
---

## Por qué importa esta ejecución

[La referencia de API de NVIDIA enumera `z-ai/glm-5.2`](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) como un Large Language Model disponible a través de su API de chat-completions. Eso lo convirtió en un objetivo fácil para una comprobación del planificador de WebBrain: el mismo runner, la misma lente de puntuación de primera herramienta, pero un modelo que debería estar más cerca de la frontera que la antigua instantánea de Sonnet que venimos usando como línea de referencia estable.

Esa última frase es importante. **No** interpretamos la «coincidencia con Sonnet» como una puntuación universal de inteligencia. En estas publicaciones, significa algo más estrecho: ¿eligió el modelo el mismo nombre de primera herramienta que la fila guardada de Claude Sonnet 4.6 del 23 de mayo de 2026? Esa fila de Sonnet es útil porque nos da una traza de comportamiento fija y real de un browser-agent. No es sagrada.

La pregunta aquí era simple: ¿puede GLM-5.2 convertirse en un mejor punto de referencia del planificador de WebBrain, o al menos desplazar claramente la antigua línea base con forma de Sonnet?

Con esta ejecución, no.

## Qué ejecutamos

La ejecución congelada usó la misma línea base de WebBrain del 23 de mayo de 2026 usada por las publicaciones recientes sobre planificadores: el system prompt de Claude Sonnet 4.6 y su esquema de 41 herramientas, con system hash `5c4fac1387025050`.

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52 \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Luego ejecutamos los niveles de prompt actuales de WebBrain Act con los esquemas de herramientas actuales:

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-full \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-mid \
  --tier mid \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-compact \
  --tier compact \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request
```

Esta fue una ejecución nativa de OpenAI con structured-tools. No se usó ningún fallback de chat-template y no se guardaron los payloads de las peticiones.

Una nota operativa: usamos el nivel gratuito de NVIDIA, así que el conjunto completo tardó mucho y necesitó pasadas reanudadas. Yo no usaría esta ejecución para afirmar nada sobre el rendimiento de serving.

Archivos de resultados en el repositorio:

| Suite | Result directory |
| --- | --- |
| Congelada | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| Completa | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| Media | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| Compacta | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## Resultados

| Suite | Casos | Parseados / válidos | Primera llamada exacta | Nombre de herramienta ideal | Coincidencia con Sonnet | Coincidencia con Sonnet cuando Sonnet usó herramienta |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Congelada | 100/100 | 89/89 | 21/100 | 36/100 | 69/100 | 64/92 |
| Completa | 100/100 | 87/87 | 20/100 | 35/100 | 66/100 | 61/92 |
| Media | 100/100 | 83/83 | 23/100 | 36/100 | 68/100 | 61/92 |
| Compacta | 100/100 | 85/85 | 20/100 | 33/100 | 64/100 | 59/92 |

La parte más sana del resultado es la fiabilidad: las cuatro suites incluidas terminaron con 100/100 casos, y cada primera llamada a herramienta parseada usó un nombre de herramienta válido para el esquema de esa suite.

La lectura de calidad del planificador es más mixta. La fila congelada es la comparación más limpia, manzana con manzana, contra la antigua traza de Sonnet, y se sitúa en un 69/100 de alineación de nombres con Sonnet. Eso es respetable, pero no basta para convertir a GLM-5.2 en el nuevo ancla de este benchmark. Los niveles actuales Completa, Media y Compacta se mantienen todos más o menos en la misma banda, lo cual es útil porque sugiere que el resultado no es solo un artefacto del prompt congelado.

Las puntuaciones de exactitud y de nombre ideal también invitan a la cautela. GLM-5.2 puede elegir herramientas de navegador razonables, pero no aterriza de forma consistente en la primera acción canónica de WebBrain en estos casos congelados.

## Interpretación

Mi lectura es esta: GLM-5.2 sigue siendo un modelo importante para mantener en la matriz de WebBrain, pero este resultado no reemplaza la antigua referencia de Sonnet. Debería ser más fuerte que esa antigua instantánea de Sonnet en términos amplios de capacidad del modelo; este harness simplemente plantea una pregunta distinta y más estrecha.

La mejor próxima comparación probablemente no sea otra fila antigua de Sonnet. Es el siguiente lote de modelos de frontera: ChatGPT 5.6 Sol, Claude Fable 5 y otros nuevos sistemas de primer nivel a medida que resulte práctico pasarlos por la misma suite. También podríamos volver a ejecutar GLM-5.2 fuera del nivel gratuito, donde las restricciones operativas son más limpias.

Por ahora, la conclusión conservadora es:

> GLM-5.2 es un candidato serio para el planificador de WebBrain, pero aún no es el nuevo punto de referencia del planificador de WebBrain.
