---
title: Ling 3.1 Flash frente a DeepSeek, HY3, GLM-5.2 y Laguna XS: inferencia gratuita, reintentos costosos
slug: ling31-flash-vs-deepseek-hy3-glm52-laguna-xs
sortOrder: -330
date: 2026-10-06
readTime: 8 min read
description: Ling 3.1 Flash completa 100 casos de planificador fijados con un 80.7% de consenso de familia de herramientas, un 32.8% de consenso exacto, 92 llamadas válidas y coste reportado cero, tras una amplia recuperación de límites de tasa de Novita.
excerpt: Ling lidera el acuerdo de familia de herramientas y supera a las cuatro referencias solo de texto en el recuento de herramientas ideales, pero queda por detrás en el consenso de acción exacta. Su ruta gratuita de Novita requirió 298 respuestas de límite de tasa en toda la campaña de referencia y diagnóstico.
titleTag: Benchmark del planificador Ling 3.1 Flash frente a DeepSeek, HY3, GLM y Laguna XS - Blog de WebBrain
ogTitle: Ling 3.1 Flash en el benchmark del planificador solo de texto de WebBrain
ogDescription: Una prueba de llamada a herramientas de nivel completo fijada frente a DeepSeek V4 Flash, Tencent HY3, GLM-5.2 y Laguna XS 2.1, con cobertura, latencia y coste medidos.
twitterTitle: Ling 3.1 Flash frente a cuatro planificadores de navegador solo de texto
twitterDescription: Los mismos insumos de planificador fijados, pares históricos y evidencia sin procesar de OpenRouter. El acuerdo de primera acción y la validez de los argumentos se miden por separado.
keywords:
  - Ling 3.1 Flash
  - inclusionAI
  - DeepSeek V4 Flash
  - Tencent HY3
  - GLM-5.2
  - Poolside Laguna XS 2.1
  - Ling 3.0 Flash VL
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - MiniMax M3
  - OpenRouter
  - browser agent benchmark
  - tool calling
tags:
  - Ling 3.1 Flash
  - inclusionAI
  - DeepSeek V4 Flash
  - Tencent HY3
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.1 Flash completó los 100 casos de planificador con un coste de inferencia reportado de cero, pero obtener esas respuestas fue difícil.** Lidera el grupo ampliado de catorce modelos en **consenso de familia de herramientas con un 80.7%**, produce **92 llamadas válidas según el esquema** y elige **42 herramientas ideales**. Su **consenso de acción exacta del 32.8%** queda por detrás de las cuatro referencias solo de texto, y sus solicitudes exitosas tienen una **mediana de 3.19 segundos**. La primera pasada devolvió solo 15 respuestas; se necesitaron reintentos extensos para terminar. Este es un resultado útil de planificador de texto con una limitación grave de servicio en la ruta gratuita probada.

## Una nueva ruta solo de texto

[OpenRouter lista Ling 3.1 Flash](https://openrouter.ai/inclusionai/ling-3.1-flash) como el **MoE de razonamiento híbrido de 560B total / 25B activo** de inclusionAI, publicado el 2 de octubre. La ruta acepta texto y devuelve texto, con **262,144 tokens de contexto** y llamada a funciones nativa. Su endpoint de Novita capturado el 6 de octubre lista **precios de tokens de entrada y salida en cero**. Admite `tools` y `tool_choice`, pero no `response_format`.

Eso lo convierte en un candidato interesante para un planificador de navegador que trabaje con árboles de accesibilidad y texto extraído. Esta ruta no puede aceptar capturas de pantalla. El recuento de 25B activo describe el cómputo por token; el modelo completo de 560B todavía necesita almacenamiento y memoria sustanciales.

Nuestra comparación se centra en las cuatro rutas solo de texto del [benchmark de modelos abiertos estadounidenses y chinos](/blog/american-chinese-open-model-frontier-gap-benchmark): **DeepSeek V4 Flash 0731, Tencent HY3, GLM-5.2 y Poolside Laguna XS 2.1**. MiniMax M3 sigue siendo una referencia adicional útil para un agente más amplio, aunque su ruta probada también acepta entrada visual. Cada solicitud en esta suite de planificador contiene texto; ningún modelo recibe una captura de pantalla o video.

## Reconstrucción de la prueba coincidente

La clasificación principal usa el **checkout de nivel completo de agosto `7182c21f`**. También incluimos los modelos de nuestra [comparación de Ling 3.0 Flash VL](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) en una tabla histórica separada más abajo. Esa prueba usa la interfaz congelada de mayo, por lo que sus porcentajes no entran en la clasificación de agosto ni en el grupo de consenso de catorce modelos.

Las ejecuciones de agosto omitieron los cuerpos de las solicitudes. Reconstruimos los 100 mensajes y sus esquemas de herramientas a partir del constructor de cargas fijado exacto, los adaptadores de sitio, las definiciones de herramientas y las preguntas, y luego guardamos una instantánea de reproducción. También archivamos las rúbricas de acción ideal de ese checkout. Los nuevos archivos de casos sin procesar de Ling conservan tanto su solicitud como la respuesta de la API. No se puede probar la igualdad total de bytes de las solicitudes históricas porque esos cuerpos nunca se almacenaron.

**Solo Ling es una ejecución nueva del 6 de octubre.** Los modelos de comparación conservan sus resultados del 2 de agosto. Se trata de insumos reconstruidos coincidentes en distintas fechas de servicio, con infraestructura, estado de caché y precios posiblemente diferentes.

La auditoría de la fuente encontró **48 herramientas Act**, corrigiendo el recuento de 41 del artículo anterior. Las 100 preguntas son casos en modo Act, por lo que cada nueva solicitud usa **temperature 0.15** y un **presupuesto de salida de 4,096 tokens**. Enviamos herramientas estructuradas nativas a través de OpenRouter Chat Completions, sin una anulación de esfuerzo de razonamiento ni un prompt de compatibilidad. El tiempo de espera por solicitud es de 180 segundos.

La prueba captura una respuesta y no ejecuta ninguna herramienta. Un modelo puede elegir una observación sensata antes de actuar y aun así perderse el primer paso canónico de la rúbrica. Esta es una comparación de planificadores de primera acción, no una medida de tareas de navegador completadas, razonamiento visual o recuperación en una sesión larga.

## Qué significa cada puntuación

El **consenso de acción exacta** compara el primer nombre de herramienta y los argumentos con los de los demás modelos en el mismo caso. La normalización ordena las claves de los objetos de forma recursiva; conserva los valores de los argumentos, el orden de las matrices, los argumentos adicionales y los valores predeterminados explícitos. Dos respuestas sin herramienta coinciden entre sí. Un fallo de solicitud no aporta ninguna acción del modelo.

El **consenso de nombre de herramienta** elimina los argumentos y compara solo la familia de herramientas inicial. **Herramienta ideal** y **ideal exacto** usan la rúbrica determinista archivada, independientemente del grupo de pares. Las respuestas en prosa no reciben crédito de herramienta ideal. **Válido según el esquema / emitido** comprueba si la herramienta existe y sus argumentos satisfacen el JSON Schema archivado; despachar una llamada por sí solo no establece validez.

Antes de introducir Ling, reprodujimos los porcentajes de consenso de acción exacta y de nombre de herramienta de los trece modelos originales y sus recuentos de emitidos, válidos, nombres ideales e ideales exactos a partir de los 1,300 archivos de casos guardados. El consenso mide el acuerdo más que la corrección: un hábito ampliamente compartido puede seguir siendo un primer paso débil.

## La comparación: selección de herramientas sólida, acuerdo exacto más débil

Añadimos Ling al grupo de pares original de trece modelos y recalculamos cada fila. Ahora cada modelo tiene **trece pares adicionales y 1,300 comparaciones**, en lugar de los doce pares y 1,200 originales. Los catorce modelos siguen siendo pares, incluidos los que están fuera de la tabla solo de texto. Por lo tanto, estos porcentajes de consenso actualizados difieren del artículo anterior. Las medianas también se recalculan de forma coherente como el promedio de las dos observaciones centrales; p95 usa el método de rango más cercano.

| Modelo | Consenso exacto | Consenso de herramientas | Válidas / emitidas | Herramienta ideal | Ideal exacto | Mediana | p95 | Coste reportado |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Ling 3.1 Flash, nuevo** | 32.8% | **80.7%** | **92 / 93** | **42** | 15 | 3.19s | 10.18s | **$0.000** |
| DeepSeek V4 Flash 0731 | **50.9%** | 80.5% | 90 / 90 | 39 | 18 | 1.58s | 5.24s | $0.050 |
| Tencent HY3 | 47.2% | 78.7% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.246 |
| GLM-5.2 | 43.2% | 77.0% | 86 / 89 | 39 | **20** | 1.73s | 4.44s | $0.545 |
| Poolside Laguna XS 2.1 | 40.6% | 74.0% | 88 / 89 | 31 | 5 | **1.15s** | **2.15s** | $0.073 |
| MiniMax M3, referencia multimodal | 40.9% | 75.2% | 86 / 89 | 33 | 17 | 2.86s | 7.34s | $0.504 |

Cada fila tiene 100 respuestas de inferencia. Las 93 llamadas emitidas de Ling son todas nativas; siete respuestas no contienen ninguna llamada de herramienta analizada. Ninguna alcanza el límite de tokens de salida. El coste suma los campos `usage.cost` a nivel de respuesta guardados; Ling tiene un registro de coste para cada respuesta. MiniMax se muestra como una referencia adicional, no como una de las cuatro rutas solo de texto.

**Ling ocupa el puesto doce de catorce por consenso exacto, mientras lidera el consenso de familia de herramientas.** Esos resultados pueden coexistir. Normalmente elige la familia de acción que eligen sus pares, y luego suministra argumentos diferentes. También tiene el mayor recuento de herramientas ideales entre estas cinco rutas solo de texto, aunque una ventaja de un caso sobre HY3 es demasiado pequeña para respaldar una afirmación amplia de capacidad. GLM conserva el resultado de ideal exacto más sólido con 20 frente a los 15 de Ling.

Los resultados por pares hacen más fácil ver la distinción:

| Ling comparado con | Misma familia de herramientas, /100 | Misma acción exacta, /100 |
| --- | ---: | ---: |
| DeepSeek V4 Flash | **88** | 41 |
| Tencent HY3 | 83 | 33 |
| GLM-5.2 | 86 | 41 |
| Poolside Laguna XS 2.1 | 80 | 33 |
| MiniMax M3 | 80 | 33 |

Una fuente importante de desacuerdo es la profundidad del árbol de accesibilidad. Ling abre con `get_accessibility_tree` en 43 casos. Usa solo `filter: "visible"` en ocho de esas llamadas, mientras que diecinueve también especifican `maxDepth: 10` y otras eligen profundidades o filtros diferentes. Los argumentos válidos adicionales pueden reducir el acuerdo exacto sin hacer una llamada insegura. La puntuación mide toda la acción propuesta, incluidas esas decisiones.

Hay un defecto real del esquema: **el caso 092 emite `press_keys({key: "m"})`**, pero `m` está fuera del enum de teclas en la definición de herramienta enviada. Conservamos la respuesta sin procesar y marcamos esa llamada como inválida. Las otras 92 llamadas emitidas satisfacen el esquema archivado. Esto respalda la validación de argumentos en un agente incluso cuando la cobertura de despacho nativo es alta.

## Disponibilidad: 100 respuestas requirieron 398 solicitudes registradas

La nueva clave se autenticó correctamente. Los errores de OpenRouter identificaron el **grupo compartido aguas arriba** de Novita como temporalmente limitado por tasa. Una sonda de texto mínima y una comprobación de conexión nueva también devolvieron HTTP 429, por lo que el problema iba más allá de una pregunta concreta del navegador.

La primera pasada de la suite usó concurrencia tres y la opción de retardo nominal de 10 segundos posterior al caso del ejecutor. Archivamos los 100 resultados y luego reanudamos los casos fallidos con **retrocesos de 30 segundos y hasta diez reintentos por caso**. La primera ronda de recuperación elevó la cobertura a 91 casos. Una pasada final recuperó los nueve restantes. Cada caso conserva su primera inferencia exitosa; los reintentos apuntan a las solicitudes rechazadas.

| Etapa de la campaña | Solicitudes HTTP | Respuestas de inferencia | Respuestas HTTP 429 |
| --- | ---: | ---: | ---: |
| Primera pasada de la suite | 100 | **15** | **85** |
| Toda la referencia más diagnósticos de disponibilidad | **398** | **100** | **298** |

De las 398 solicitudes registradas, **390 pertenecen a las pasadas de la referencia y ocho a los diagnósticos de disponibilidad**. Las tres pasadas cronometradas de la referencia suman **41.2 minutos**, incluidos los retardos del ejecutor y los retrocesos de reintento, pero excluyendo la configuración, los diagnósticos y las brechas entre procesos. La mediana de 3.19 segundos de la tabla mide solo los intentos HTTP finales exitosos, incluidos el tiempo de red y de generación. No describe cuánto tiempo espera un llamador a través de fallos repetidos.

Esta es la limitación práctica más grande del resultado. Un precio de tokens gratuito ayuda a un experimento por lotes, pero un agente de navegador aún necesita respuestas oportunas. Las ejecuciones de comparación históricas se completaron sin errores de API ni reintentos en su fecha de prueba. Esa es una observación a través de fechas e infraestructura diferentes, no una clasificación permanente de fiabilidad de los modelos.

## El coste cero aún necesita contexto de servicio y caché

Las 100 respuestas de Ling reportan **2,444,290 tokens de prompt**, **19,095 tokens de finalización** y **14,888 tokens de razonamiento** dentro del uso de finalización. La API reporta **2,308,288 tokens de prompt en caché**, es decir, el **94.4%** del total de prompts. Todas las respuestas identifican a Novita como proveedor, y su `usage.cost` sumado es **$0**.

La ruta capturada lista tarifas de prompt y finalización en cero el 6 de octubre. Por lo tanto, el resultado de precio gratuito proviene de las tarifas del endpoint ofrecido, mientras que la gran proporción de caché reportada sigue siendo relevante para la latencia. No establece una medición de velocidad sin caché ni una garantía de precio futuro. Las facturas históricas de la comparación también reflejan sus propias condiciones de caché y los precios de agosto.

Entre las referencias, DeepSeek sigue siendo barato con cinco céntimos por su reproducción guardada de 100 respuestas y tiene un consenso exacto más sólido con una mediana menor. Laguna XS es el más rápido con 1.15 segundos y cuesta siete céntimos en su ejecución guardada. Ling elige más herramientas ideales y emite más llamadas válidas según el esquema que ambas, pero su acuerdo de acción exacta es menor y su ruta probada requiere una recuperación de reintentos sustancial. HY3 es más lento en la mediana, mientras que GLM produce más acciones ideales exactas.

El resultado da a Ling una razón clara para seguir probándolo: **buena selección de familia de herramientas y despacho nativo amplio con una factura de tokens observada de cero**. También plantea una pregunta clara de despliegue: si una ruta con capacidad más estable conserva ese comportamiento. Esta ejecución gratuita de grupo compartido proporciona evidencia de planificador alentadora, pero su disponibilidad en la primera pasada es demasiado débil para recomendarla como el único endpoint síncrono de agente de navegador.

## Ling 3.0 Flash VL, Nex y la ejecución anterior de MiniMax

**Actualizado el 7 de octubre:** estos son los resultados guardados de la comparación anterior de Ling/Nex, añadidos aquí para los lectores que evalúan ambas generaciones. Usan **100 casos de planificador solo de texto, el prompt congelado del 23 de mayo, 41 herramientas y las rúbricas de acción ideal de mayo archivadas**. No se enviaron capturas de pantalla, incluidas las de Ling 3.0 Flash VL. Su columna de acuerdo de referencia compara nombres de herramientas con **un modelo, Claude Sonnet 4.6**, en lugar del consenso por pares de catorce modelos de arriba.

| Modelo | Fecha de ejecución | Llamadas nativas / 100 | Ideal exacto / 100 | Herramienta ideal / 100 | Alineación de nombre de herramienta con Sonnet | Mediana | Coste reportado / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Ling 3.0 Flash VL | 5 oct | 90 | **22** | **35** | 72% | **1.73s** | **$0.0098** |
| Nex-N2.5-Pro | 3 oct | **95** | 11 | 27 | 67% | 7.23s | $0.1500 |
| Nex-N2.5-mini | 3 oct | N/A | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3, ejecución con mayo congelado | 21 jun | 85 | 17 | 32 | **75%** | 3.10s | $1.0562 |

Dentro de este protocolo de mayo, Ling 3.0 VL ofrece más acciones ideales exactas y nombres de herramientas ideales que Nex Pro o MiniMax, con la mediana y la factura observadas más bajas. Nex Pro emite más llamadas nativas, mientras que MiniMax se alinea con más frecuencia con la selección de herramientas de Sonnet. La factura de Ling incluye caché de prompts sustancial y las tarifas promocionales de Novita; no es una comparación de precios sin caché.

La ruta de Nex mini rechazó **todas las 100 solicitudes con HTTP 404 antes de la inferencia** porque no podía aceptar las herramientas estructuradas. Una comprobación autenticada del 5 de octubre reprodujo el rechazo. Su calidad, latencia de inferencia y factura quedan **sin puntuar**, en lugar de contar esos errores de enrutamiento como respuestas incorrectas del modelo.

Los recuentos de llamadas nativas en esta tabla anterior son cobertura de despacho, no los recuentos válidos según el esquema de la tabla de agosto: Ling 3.0 tiene un JSON de argumento malformado guardado en sus 90 llamadas nativas. Las dos filas de MiniMax representan ejecuciones de fechas diferentes e interfaces diferentes. Por lo tanto, comparar directamente las 15 acciones ideales exactas de Ling 3.1 con las 22 de Ling 3.0 no establecería una regresión entre generaciones de modelos.

El [informe de comparación de mayo y la procedencia de la ejecución sin procesar](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-05-ling30-flash-vl/comparison.json) reproducen esta tabla. La discusión completa del protocolo sigue en el [artículo de Ling 3.0, Nex y MiniMax](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3).

## Evidencia y reproducción

Los [casos sin procesar de Ling](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-10-06-openrouter-ling31-flash-full-7182_chrome_inclusionai_ling-3.1-flash) y los [artefactos de análisis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-06-ling31-flash) acompañan a esta publicación. Los insumos completos se guardan en `test/llm/freeze/full-replay-7182c21f.json`. El script de preparación los reconstruye a partir de la revisión de Git fijada y registra hashes SHA-256 de los archivos fuente, las preguntas y las rúbricas.

```powershell
node test/llm/prepare-frontier-replay.mjs
node test/llm/report-ling31-comparison.mjs --historical-only
```

Tras establecer `OPENROUTER_API_KEY` en el entorno del proceso, el ejecutor puede reproducir esos insumos. El README del análisis registra el ritmo y la configuración de reintentos de la ejecución en vivo. Las credenciales de la API están ausentes de las solicitudes y los informes guardados.

```text
Raw Ling cases and summary:
test/llm/results/2026-10-06-openrouter-ling31-flash-full-7182_chrome_inclusionai_ling-3.1-flash/

Comparison, provenance, rubrics, endpoint metadata, and availability evidence:
test/llm/analysis/2026-10-06-ling31-flash/

Offline report generator:
test/llm/report-ling31-comparison.mjs
```

```powershell
node test/llm/report-ling31-comparison.mjs
node scripts/build-blog.mjs
```

Etiquetas: #Ling31Flash #Ling30FlashVL #NexN25 #inclusionAI #DeepSeekV4 #TencentHY3 #GLM52 #Poolside #LagunaXS #MiniMaxM3 #OpenRouter #ToolCalling #BrowserAgent #WebBrain
