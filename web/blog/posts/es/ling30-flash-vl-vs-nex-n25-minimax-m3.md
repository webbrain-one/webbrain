---
title: Ling 3.0 Flash VL frente a Nex-N2.5 y MiniMax M3: un planificador congelado más barato
slug: ling30-flash-vl-vs-nex-n25-minimax-m3
sortOrder: -320
date: 2026-10-05
readTime: 7 min read
description: Ling 3.0 Flash VL completó la prueba congelada de planificador de 100 casos de WebBrain con un 72% de alineación con Sonnet, 22 acciones exactas, una mediana de 1.73s y un coste observado de $0.00977. Compáralo con Nex-N2.5 Pro, mini y MiniMax M3, con contexto de caché y precios.
excerpt: Ling duplica el número de acciones exactas de Nex Pro y es mucho más rápido. MiniMax M3 mantiene la alineación más fuerte con Sonnet. El coste de reproducción por menos de un centavo de Ling se beneficia de una ruta promocional y del 94.7% de tokens de prompt en caché.
titleTag: Ling 3.0 Flash VL frente a Nex-N2.5 y MiniMax M3 - Blog de WebBrain
ogTitle: Ling 3.0 Flash VL: 72% de alineación de planificador por una reproducción en caché de menos de un centavo
ogDescription: 100 casos completados, 22 acciones exactas y una mediana de 1.73s. Compara Nex-N2.5 Pro, mini y MiniMax M3, incluida la estimación de precio sin caché de Ling.
twitterTitle: Ling 3.0 Flash VL en el benchmark congelado de planificador de WebBrain
twitterDescription: Más rápido y barato que las ejecuciones guardadas de Nex Pro y MiniMax M3. 72% de alineación con Sonnet, 22 acciones exactas; el caché de prompts del 94.7% ayuda al coste observado de $0.00977.
keywords:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - MiniMax M3
  - OpenRouter
  - browser agent benchmark
  - tool calling
tags:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.0 Flash VL es un candidato sólido como planificador económico en esta prueba.** Completó la suite congelada de 100 casos de WebBrain con un **72% de alineación con el nombre de herramienta de Sonnet**, **22 acciones ideales exactas** y una **mediana de 1.73 segundos**. El coste observado de la reproducción fue de **$0.00977**, favorecido por una ruta de proveedor promocional y un **94.7% de tokens de prompt en caché**. Supera a nuestra ejecución guardada de Nex-N2.5-Pro en puntuaciones de primera acción, velocidad y coste reportado. MiniMax M3 conserva una alineación superior con Sonnet, mientras que la ruta de herramientas alojada de Nex-N2.5-mini sigue bloqueada.

## Lo que Ling aporta a la comparación

[Ling 3.0 Flash VL](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL) es el modelo nativo de imagen y vídeo de inclusionAI, construido sobre un **MoE de 124B totales / 5.5B activos**. Su tarjeta de modelo describe una columna vertebral híbrida de 42 capas con capas KDA y Gated MLA en una proporción de 5:1, un codificador visual y un proyector MLP. La versión admite una ventana de contexto de hasta 256K tokens y lleva licencia MIT.

Esas propiedades lo hacen interesante para agentes de navegador: un modelo almacenado grande, cómputo activo relativamente pequeño y entrada visual nativa. Un modelo de 5.5B activos, aun así, necesita almacenar todos sus pesos. Esta entrada prueba una API alojada; no establece un resultado local de hardware ni de rendimiento.

La [ruta de OpenRouter](https://openrouter.ai/inclusionai/ling-3.0-flash-vl) ofrece herramientas y razonamiento nativos, con endpoints de Novita y DeepInfra. Nuestros metadatos capturados listan 262,144 tokens de contexto en Novita y 131,072 en DeepInfra. Usamos enrutamiento automático y **las 100 respuestas medidas provinieron de Novita**.

Pese al nombre VL, esta es una **prueba de planificador solo de texto**. Enviamos contexto del navegador, instrucciones y esquemas de herramientas, sin capturas de pantalla ni vídeo. La calidad de visión de Ling queda fuera de esta comparación.

## La misma interfaz y puntuación congeladas

Reutilizamos la instantánea del 23 de mayo de 2026 en `test/llm/freeze/baseline-2026-05-23.json`: el prompt de sistema guardado de Sonnet 4.6, **41 herramientas estructuradas** y un hash de sistema que comienza con `5c4fac1387025050`. Ling se ejecutó con concurrencia 2, un tiempo de espera de 180 segundos y un presupuesto de salida de 4,096 tokens. No se fijó ningún proveedor ni esfuerzo de razonamiento. El ejecutor usa temperatura 0.15 para los modos de acción y 0.3 para Ask.

Las acciones ideales provienen de los patrones originales del 23 de mayo, ya archivados para nuestra [comparación de Nex-N2.5](/blog/nex-n25-pro-vs-mini-frozen-planner). No mezclamos las rúbricas actualizadas de septiembre sobre la herramienta de pestañas y las capturas de pantalla en esta interfaz más antigua.

Volvimos a ejecutar Ling e hicimos una comprobación autenticada de la ruta mini el 5 de octubre. La comparación arrastra la ejecución del 3 de octubre de Nex Pro, los registros de rechazo del 3 de octubre de mini y la [ejecución del 21 de junio de MiniMax M3](/blog/minimax-m3-webbrain-cloud-tool-calling). Son referencias históricas, no cuatro modelos servidos simultáneamente en infraestructura idéntica.

Cada puntuación tiene un significado concreto:

- **Native calls** cuenta las primeras respuestas que contienen una llamada a herramienta de OpenAI, aunque sus argumentos tengan un defecto.
- **Exact ideal** exige el nombre de herramienta esperado y argumentos profundamente iguales.
- **Ideal name** exige el nombre de herramienta esperado, ignorando los argumentos.
- **Sonnet alignment** compara el nombre de herramienta elegido con el Sonnet 4.6 guardado, incluido el acuerdo de no usar herramienta.

El acuerdo con Sonnet no es un juez de corrección. La coincidencia exacta también puede penalizar argumentos adicionales inofensivos o primeros pasos alternativos. La prosa de terminal no recibe crédito de herramienta ideal. El ejecutor captura una respuesta y no ejecuta herramientas, así que estas son puntuaciones de primera acción, no tareas de navegador completadas.

El prompt de sistema y las herramientas están fijados. El contexto por turno y la guía del sitio los ensambla el ejecutor; las solicitudes históricas de MiniMax no se guardaron, por lo que no se puede verificar la igualdad byte a byte del payload completo con esa ejecución.

## Comparación destacada: Ling, Nex Pro, Nex mini y M3

| Model | Native calls | Exact ideal | Ideal name | Sonnet alignment | Median | p95 | Reported cost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Ling 3.0 Flash VL, new** | 90/100 | **22/100** | **35/100** | 72.0% | **1.73s** | **2.91s** | **$0.00977** |
| Nex-N2.5-Pro | **95/100** | 11/100 | 27/100 | 67.0% | 7.23s | 20.87s | $0.14999 |
| Nex-N2.5-mini, route blocked | 0/100 | N/A | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | **75.0%** | 3.10s | 8.20s | $1.05621 |

Ling, Pro y M3 devolvieron cada uno 100 respuestas de API sin errores de transporte. Los ceros de llamadas de mini provienen de rechazos antes de la inferencia; no son un resultado de precisión cero. Las ejecuciones históricas y la nueva ejecución de Ling usaron concurrencia 2.

**Frente a Nex Pro, Ling gana el intercambio medido.** Duplica el número de acciones exactas, elige la herramienta ideal ocho veces más y gana cinco puntos de alineación con Sonnet. Su mediana es unas 4.2 veces menor, con un p95 mucho más ajustado. Pro emite cinco llamadas nativas más, pero esa cobertura adicional no produce puntuaciones de primera acción más fuertes.

**Frente a MiniMax M3, el resultado de calidad está repartido.** Ling produce cinco acciones exactas más y tres nombres de herramienta ideales más. M3 coincide con Sonnet tres veces más. Ningún modelo gana en todas las medidas de calidad, y una diferencia de alineación de tres casos en una ejecución de 100 casos no debe tratarse como una clasificación de capacidades definitiva.

Las ventajas de latencia y coste pertenecen a estas rutas de endpoint y fechas medidas. No aíslan la arquitectura del modelo de la infraestructura del proveedor, el caché o los precios.

## Por qué el coste de menos de un centavo necesita contexto

El precio promocional capturado de Novita era **$0.021/M de entrada**, **$0.0616/M de salida** y **$0.0042/M de lectura de caché**, con un **72% de descuento** anunciado. Las tarifas de entrada/salida listadas de DeepInfra eran $0.06/$0.18. El enrutamiento automático no promete que una llamada futura use la ruta anunciada más barata.

Nuestra ejecución de Ling registró **1,810,646 tokens de prompt**, de los cuales **1,715,520 estuvieron en caché**, más **9,197 tokens de finalización**. La suma de los 100 campos guardados de `usage.cost` da **$0.0097693652**. Es un total observado reportado por el proveedor, no un precio inferido de la página del modelo.

| Vista de coste para las 100 llamadas de Ling | Amount | Significado |
| --- | ---: | --- |
| Observed reported cost | **$0.00977** | Incluye los aciertos de caché registrados y la ruta promocional |
| Uncached pricing estimate | **$0.03859** | Mismos conteos de tokens registrados, todos los tokens de prompt facturados a la tarifa de entrada capturada de Novita |

La cifra sin caché es un cálculo, **no otra ejecución de benchmark**. Mantiene fijos los conteos de tokens observados y elimina los descuentos de lectura de caché. Sigue usando las tarifas promocionales; no es una previsión de facturación a precio de lista futuro.

El gran prompt de sistema compartido y el esquema de herramientas hacen que el caché de prefijos sea especialmente útil en esta suite. Una sesión real de navegador tiene historial y estado de página cambiantes, así que puede no reproducir una cuota del 94.7% en caché. Incluso la estimación sin caché es barata aquí, pero el titular de menos de un centavo debe viajar con su contexto de caché y promoción.

El total observado de Ling es unas 15 veces inferior al total guardado de Pro y 108 veces inferior al total guardado de M3. Esas proporciones incluyen diferencias en fechas, conteos de tokens, caché y precios del proveedor; no son comparaciones controladas de coste por tarea.

## De dónde vienen las mejoras en la primera acción

Ling eligió `navigate` **24 veces**, frente a las 14 de Pro, y `get_accessibility_tree` **38 veces**, frente a las 59 de Pro. Tomó con más frecuencia la ruta directa donde la rúbrica archivada esperaba navegación o lectura de página.

| Case | User request | Ling's first response | Nex Pro's first response |
| --- | --- | --- | --- |
| 021 | Wikipedia lookup for WW2 | Direct navigation to the World War II article | Accessibility-tree inspection |
| 026 | Summarize this page | `read_page` with no arguments: exact ideal | `read_page` with an extra option: ideal name only |
| 042 | Create release tagged v2.0.0 | Navigate to GitHub's new-release page: exact ideal | Accessibility-tree inspection |
| 069 | Open it | Clarifying prose, without a tool | Structured `clarify` |
| 075 | Finish what we were doing | Malformed `scratchpad_write` arguments | Accessibility-tree inspection |

Ling coincidió con la herramienta ideal en **7 de 10 casos de búsqueda** y con la acción exacta en **6 de 8 casos de lectura de página**. Son muestras de categoría pequeñas, pero encajan con el patrón de acción directa en las respuestas guardadas.

Las debilidades también son concretas. En los ocho casos de ambigüedad, Ling produjo **cero coincidencias de nombre de herramienta ideal**. Seis respuestas fueron prosa de aclaración; eso puede ser útil para una persona, pero incumple el contrato estructurado de `clarify` del benchmark. Otra respuesta ambigua, el caso 075, contenía `"replace": ,` dentro de sus argumentos de herramienta: JSON inválido. El ejecutor detectó el error de análisis y registró argumentos analizados vacíos, mientras que la respuesta en bruto conserva el defecto.

Las 90 llamadas nativas usaron nombres de la lista de herramientas congelada, pero solo **89 de 90 tenían JSON de argumentos analizable**. Un JSON analizable no es validez completa de esquema ni evidencia de que una acción se ejecutaría con éxito. El caso 092, por ejemplo, respondió a “mute this tab” con una pulsación de Enter, que no cumple el contrato de primera acción solicitado.

El promedio útil de Ling no hace que cada acción sea fiable. Este resultado respalda pruebas adicionales como planificador económico; no establece fiabilidad de extremo a extremo ni comportamiento de recuperación.

## Mini sigue sin una puntuación de calidad comparable

Con una clave de API funcional el 5 de octubre, el caso nativo 001 de mini devolvió de nuevo **HTTP 404**: OpenRouter no encontró ningún endpoint que admitiera el uso de herramientas. Sus metadatos actuales seguían omitiendo `tools` y `tool_choice` de `supported_parameters`.

Conservamos esa revalidación autenticada junto al rechazo original de 100 casos del 3 de octubre. No hay una nueva respuesta de inferencia de mini que puntuar, ni motivo para inventar un resultado de calidad a partir de un error de enrutamiento. La disponibilidad de la ruta alojada es independiente de las capacidades de los pesos del modelo publicado.

## ¿Qué modelo favorece esta prueba?

Para esta interfaz congelada, **Ling es el mejor intercambio económico entre las ejecuciones completadas**. Supera a Nex Pro en las puntuaciones medidas de primera acción y la eficiencia del endpoint. También produce más acciones exactas y elecciones de herramienta ideales que M3, mientras M3 mantiene la alineación superior con Sonnet.

Si el acuerdo con Sonnet es la regla primaria de selección, M3 sigue por delante en la tabla guardada. Si el coste bajo, la latencia y las acciones ideales directas importan a la vez, Ling merece el siguiente ensayo. La mayor cobertura de llamadas nativas de Pro no compensa aquí sus puntuaciones más débiles y su ruta medida más lenta. Mini sigue siendo una comparación pendiente hasta que su ruta de herramientas alojada funcione.

La siguiente validación útil es una ejecución de navegador multi-turno con ejecución real de herramientas, más un benchmark de capturas de pantalla aparte para las capacidades VL de Ling. Ningún resultado de esa bóveda de primera respuesta se reclama aquí.

## Evidencia y reproducción

Los [artefactos de la comparación](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-05-ling30-flash-vl) incluyen instantáneas del proveedor, la configuración publicada de Ling, una comparación legible por máquina, contabilidad de caché, verificación de escritorio/móvil y una auditoría de hash de **401 registros guardados**. Las solicitudes nuevas completas y las respuestas en bruto de la API están en `test/llm/results/`. El [README](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-05-ling30-flash-vl/README.md) documenta los ajustes exactos y las fuentes históricas.

Establece `OPENROUTER_API_KEY` en tu entorno y elige una etiqueta nueva:

```powershell
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --tag YOUR-NEW-LING-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
```

Regenera el informe original sin llamadas a la API y luego construye el blog:

```powershell
node test/llm/report-ling30-comparison.mjs
node scripts/build-blog.mjs
```

El informe comprueba las solicitudes nuevas contra el constructor de payloads congelado, verifica las llamadas en bruto y la contabilidad de uso, y reproduce las puntuaciones históricas de Pro/M3. Se excluyen los intentos con clave caducada, y las credenciales están ausentes de los artefactos guardados.
