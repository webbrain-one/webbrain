---
title: >
  Dos brechas de la IA se están cerrando: pesos abiertos estadounidenses y modelos frontera chinos
slug: american-chinese-open-model-frontier-gap-benchmark
sortOrder: -130
date: 2026-08-02
readTime: 22 min read
description: >
  Una prueba de planificador WebBrain con ranking por consenso y conciencia de coste sobre trece modelos de OpenRouter de OpenAI, Anthropic, Google, xAI, Poolside, MiniMax, Z.ai, DeepSeek, Thinking Machines, Qwen, Moonshot y Tencent.
excerpt: >
  DeepSeek V4 Flash y Tencent HY3 lideran nuestro consenso de primera acción sin modelo de referencia, mientras que Gemini 3.6 Flash logra 100 de 100 llamadas válidas y Poolside Laguna XS se convierte en un contendiente estadounidense de pesos abiertos notablemente barato. El injerto Vision NVFP4 publicado de GLM-5.2 cambia su historia de modalidades, y Qwen 3.6 27B sigue siendo nuestra opción práctica para RTX 5090.
titleTag: >
  Benchmark de modelos abiertos y frontera entre EE. UU. y China - Blog de WebBrain
ogTitle: >
  Dos brechas de la IA se están cerrando: nuestro benchmark de planificadores de trece modelos
ogDescription: >
  Trece modelos de OpenRouter, 1.300 llamadas comparables, sin juez de modelo de referencia: calidad de consenso, latencia, modalidades, arquitectura, recuento de parámetros y coste real de la prueba.
twitterTitle: >
  Prueba de planificador de trece modelos: dos brechas de la IA se están cerrando
twitterDescription: >
  DeepSeek y HY3 lideran el consenso; Gemini es impecable a nivel operativo; Laguna XS fortalece los pesos abiertos de EE. UU.; Qwen 27B sigue siendo la elección para RTX 5090.
keywords:
  - WebBrain
  - OpenRouter
  - open-weight AI
  - American AI
  - Chinese AI
  - DeepSeek V4
  - Tencent HY3
  - GLM-5.2
  - Kimi K3
  - MiniMax M3
  - Claude Sonnet 5
  - GPT-5.6
  - Qwen 3.6 27B
  - Gemini 3.6 Flash
  - Grok 4.5
  - Poolside Laguna XS
  - browser agent
  - tool calling
tags:
  - DeepSeek V4
  - Tencent HY3
  - GLM-5.2
  - Kimi K3
lede: >
  **Dos brechas se están cerrando a la vez.** Los lanzamientos estadounidenses de pesos abiertos de Thinking Machines y Poolside están haciendo por fin que la conversación sobre modelos baratos y autoalojables sea menos unidireccional. En la frontera, los laboratorios chinos están colocando modelos como Kimi K3 y GLM-5.2 mucho más cerca del territorio operativo ocupado por Claude, Gemini, Grok y GPT. Probamos trece rutas de OpenRouter con la misma carga de 100 casos del planificador de navegador WebBrain y luego los clasificamos sin tratar a Sonnet 5 —ni a ningún otro modelo único— como juez. El resultado es alentador, complicado y mucho más útil que una clasificación de un solo número: los planificadores de texto chinos económicos lideran el consenso de primera acción, Gemini 3.6 Flash es excepcionalmente limpio, el tiny-active Poolside Laguna XS es un resultado estadounidense de valor real, Kimi K3 casi iguala la fiabilidad de despacho de Sonnet 5, y Qwen 3.6 27B sigue siendo el modelo que pondríamos en una estación de trabajo con una sola RTX 5090.
---

## La versión breve

Enviamos **1.300 solicitudes comparables** —100 por modelo— a través de la misma carga del planificador WebBrain para Chrome. Los trece conjuntos de resultados se completaron sin ningún error final de API. En lugar de medir la "alineación con Claude Sonnet 5", comparamos la primera acción normalizada de cada modelo con la de los otros doce modelos en cada caso.

Los hallazgos principales:

- **DeepSeek V4 Flash 0731 queda primero por consenso entre pares de acción exacta**, seguido de Tencent HY3. Ambos son planificadores de texto puro extraordinariamente baratos en las rutas probadas, así que esto no es una clasificación completa de agentes de navegador.
- **Claude Sonnet 5 sigue siendo el despachador más limpio** por las medidas más simples del harness: 98 acciones válidas según el esquema y 47 elecciones ideales de nombre de herramienta, ambas las mejores del grupo. También costó $7.22 en este replay porque no se reportaron lecturas de caché de prompts.
- **Gemini 3.6 Flash es la sorpresa operativa.** Emitió 100 llamadas válidas según el esquema, quedó cuarto en el consenso exacto entre pares y mantuvo una mediana de 1.96 segundos mientras aceptaba texto, imagen, vídeo, audio y archivos.
- **Poolside Laguna XS 2.1 es la sorpresa estadounidense de pesos abiertos.** El modelo de texto de 33B/3B activos queda séptimo, responde con una mediana de 1.15 segundos y costó $0.073 en el replay. La precisión de sus argumentos aún necesita trabajo, pero esto ya no es una fila de curiosidad.
- **Kimi K3 sigue siendo la evidencia más sólida de que la brecha frontera de China se está cerrando.** Produjo 97 llamadas válidas y 44 elecciones ideales de herramienta, cerca de las 98 y 47 de Sonnet, y coincidió con la familia de herramientas de Sonnet en 86 casos. Fue lento aquí, y su precio de lista probado en OpenRouter no fue barato.
- **MiniMax M3 sigue siendo nuestro generalista de valor más equilibrado con comportamiento tipo Claude**, aunque no sea el modelo más cercano a Sonnet en esta medición estrecha de primera acción. Combina un contexto de 1M, entrada de imagen y vídeo, un MoE de 23B activos, una latencia mediana de 2.85 segundos y un coste de replay de $0.504.
- **GPT-5.6 necesita una prueba de dos turnos, no un descarte.** Luna y sobre todo Terra eligieron con frecuencia `get_accessibility_tree`, un paso de observación cauteloso que este harness de solo-primera-acción penaliza. Nuestra experiencia empírica con GPT-5.6 fuera de este harness ha sido bastante sólida; simplemente eliminar las filas del árbol también introduciría sesgo de selección.
- **Qwen 3.6 27B sigue siendo nuestra elección para una sola RTX 5090.** Es el único modelo denso de 27B de este grupo, es cuantizable de forma realista en una GPU de consumo de 32GB, admite visión y vídeo, y evita el coste por token de API. Su fila actual en OpenRouter tenía asperezas de esquema, así que el despliegue local sigue beneficiándose de la validación de argumentos.

Esas conclusiones dependen del despliegue. Un planificador de texto puro, un agente en la nube multimodal y un agente privado de una sola GPU son productos distintos. Un rango global oculta más de lo que revela.

## Qué son realmente los trece modelos

"Open source" se usa a menudo con ligereza en las discusiones sobre modelos. Usamos **open-weight** para checkpoints descargables y mantenemos separados los modelos cerrados alojados. Los recuentos de parámetros de abajo provienen de las model cards de los laboratorios cuando están publicados; un em dash significa que el desarrollador no ha publicado un recuento fiable para ese modelo exacto.

| Modelo | Laboratorio / acceso | Arquitectura | Parámetros totales / activos | Entradas en la ruta probada |
| --- | --- | --- | ---: | --- |
| [GPT-5.6 Luna Pro](https://developers.openai.com/api/docs/guides/latest-model) | OpenAI, EE. UU., cerrado | No revelado | — / — | Texto, imagen, archivo |
| [MiniMax M3](https://huggingface.co/MiniMaxAI/MiniMax-M3) | MiniMax, China, open-weight | MoE de atención dispersa | 428B / ~23B | Texto, imagen, vídeo |
| [Claude Sonnet 5](https://www.anthropic.com/news/claude-sonnet-5) | Anthropic, EE. UU., cerrado | No revelado | — / — | Texto, imagen, archivo |
| [Gemini 3.6 Flash](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) | Google, EE. UU., cerrado | No revelado | — / — | Texto, imagen, vídeo, audio, archivo |
| [Grok 4.5](https://x.ai/news/grok-4-5) | xAI, EE. UU., cerrado | No revelado | — / — | Texto, imagen, archivo |
| [Poolside Laguna XS 2.1](https://huggingface.co/poolside/Laguna-XS-2.1) | Poolside, EE. UU., open-weight | MoE de atención mixta | 33B / 3B | **Solo texto** |
| [GLM-5.2](https://huggingface.co/zai-org/GLM-5.2) | Z.ai, China, open-weight | MoE + MLA + DSA | 744B / 40B | **Solo texto en la ruta probada** |
| [DeepSeek V4 Flash](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash) | DeepSeek, China, open-weight | MoE | 284B / 13B | **Solo texto** |
| [Inkling Small](https://thinkingmachines.ai/news/introducing-inkling/) | Thinking Machines, EE. UU., preview alojado; pesos pendientes | MoE | 276B / 12B | Texto, imagen, audio |
| [Qwen 3.6 27B](https://huggingface.co/Qwen/Qwen3.6-27B) | Alibaba Qwen, China, open-weight | **Denso** | 27B / 27B | Texto, imagen, vídeo |
| [Kimi K3](https://huggingface.co/moonshotai/Kimi-K3) | Moonshot AI, China, open-weight | MoE | 2.8T / 104B | Texto e imagen en esta ruta; el checkpoint oficial es multimodal |
| [GPT-5.6 Terra Pro](https://developers.openai.com/api/docs/guides/latest-model) | OpenAI, EE. UU., cerrado | No revelado | — / — | Texto, imagen, archivo |
| [Tencent HY3](https://huggingface.co/tencent/Hy3) | Tencent, China, open-weight | MoE | 295B + 3.8B MTP / 21B | **Solo texto** |

La tabla de parámetros explica por qué "pequeño" puede ser engañoso. Laguna XS activa solo 3B parámetros de un checkpoint de 33B. Inkling Small es un MoE de 276B totales a pesar de activar solo 12B parámetros. DeepSeek activa 13B de 284B, HY3 activa 21B de 295B, y MiniMax M3 activa aproximadamente 23B de 428B. Kimi K3 pertenece a una clase de infraestructura distinta con 2.8 billones totales y 104B activos. Qwen es la excepción en la dirección contraria: los 27B parámetros densos participan, pero el modelo completo es suficientemente compacto para que la inferencia local en una sola máquina sea práctica tras la cuantización.

También muestra por qué no se puede declarar simplemente a DeepSeek y HY3 los dos mejores modelos de navegador. Sus rutas probadas recibieron el estado textual de la página y los esquemas de herramientas, pero no pueden inspeccionar una captura de pantalla. Laguna XS también es solo texto. La ruta probada de GLM-5.2 en OpenRouter es solo texto, aunque un checkpoint Vision NVFP4 publicado cambia su historia de despliegue más amplia. Gemini, Grok, MiniMax, Sonnet, Inkling, Qwen, Kimi y las rutas de GPT-5.6 tienen una superficie de entrada más amplia. **Este benchmark no envió imágenes, vídeo, audio ni archivos a ningún modelo**, así que la multimodalidad es contexto de producto, no una ventaja puntuada.

## Qué ejecutamos

Esta fue la suite de planificadores **de nivel completo** y no congelada tal como existía en el commit `7182c21f`: 100 casos de primera acción en Chrome por modelo, 48 herramientas Act disponibles, llamadas a herramientas estructuradas nativas y sin cuerpos de solicitud guardados. La [auditoría del replay de Ling 3.1 del 6 de octubre](/blog/ling31-flash-vs-deepseek-hy3-glm52-laguna-xs) corrigió el recuento anterior de 41 herramientas; el fuente fijado exporta 48 herramientas para estos casos en modo Act.

```text
cases per model:       100
models:                13
successful requests:   1,300
API errors:            0
retries:               0
concurrency:            3
max output:             4,096 tokens
Act temperature:        0.15
Ask temperature:        0.30
reasoning override:     none
API surface:            OpenRouter Chat Completions
code checkout tested:   7182c21f
```

El checkout importa. Ejecutamos los diez modelos originales en el commit `7182c21f` y luego avanzamos rápidamente el repositorio desde `origin/main`. Al añadir Laguna XS, Grok y Gemini, detectamos que el fuente del prompt/herramientas de Chrome había cambiado. Por eso volvimos a ejecutar esos tres en un worktree detached de `7182c21f` y usamos solo esos directorios de resultados `-7182` en la comparación de trece modelos. Los archivos crudos conservan los metadatos de la ejecución; no mezclamos muestras posteriores al pull en la clasificación.

"Sin congelar" también importa. Posts anteriores de WebBrain usaban una línea base congelada de mayo de 2026 y a menudo informaban de la coincidencia con una referencia guardada de Sonnet. Esta ejecución usa un único checkout de código fijado en lugar de esa instantánea histórica congelada. Es apropiada para comparar entre sí estas trece ejecuciones con la misma carga, no para mezclar sus porcentajes en tablas congeladas más antiguas.

Por último, esta es una prueba de primera acción. Pregunta si un modelo despacha la herramienta inicial y los argumentos correctos. No permite que un modelo navegue durante veinte turnos, se recupere de una observación cautelosa, interprete una captura de pantalla, ejecute código ni revise un plan tras ver un resultado de herramienta. Esas no son notas al pie; afectan materialmente a GPT-5.6, a los modelos multimodales y a los especialistas de agentes de horizonte largo.

## Un rango por consenso, no un rango de Sonnet

Para cada caso, comparamos un modelo con cada uno de los otros doce modelos. La puntuación principal es la proporción de esas **1.200 comparaciones por pares** en las que ambos modelos eligieron la misma acción completa normalizada: nombre de herramienta más argumentos normalizados. La puntuación secundaria compara solo el nombre de herramienta.

Esto es un consenso leave-one-out. Sonnet aporta un voto entre pares cuando se puntúa otro modelo, igual que cualquier otro modelo, y no puede autoevaluarse. Ningún modelo recibe el privilegio de ser la referencia.

| Rango | Modelo | Consenso de acción exacta | Consenso de nombre de herramienta | Válidas según esquema / emitidas | Herramienta ideal | Ideales exactos | Mediana | p95 | Coste del replay |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | **DeepSeek V4 Flash 0731** | **51.8%** | 79.8% | 90 / 90 | 39 | 18 | 1.56s | 5.24s | **$0.050** |
| 2 | **Tencent HY3** | **48.3%** | 78.3% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.246 |
| 3 | Claude Sonnet 5 | 44.0% | 74.6% | 98 / 98 | **47** | 17 | 4.06s | 8.28s | $7.222 |
| 4 | **Gemini 3.6 Flash** | **43.5%** | 74.7% | **100 / 100** | 36 | 14 | 1.96s | 3.71s | $1.209 |
| 5 | **GLM-5.2** | **43.3%** | 76.3% | 86 / 89 | 39 | **20** | 1.73s | 4.44s | $0.545 |
| 6 | MiniMax M3 | 41.6% | 74.8% | 86 / 89 | 33 | 17 | 2.85s | 7.34s | $0.504 |
| 7 | **Poolside Laguna XS 2.1** | **41.3%** | 73.5% | 88 / 89 | 31 | 5 | 1.15s | 2.15s | $0.073 |
| 8 | Kimi K3 | 41.0% | 78.4% | 97 / 97 | 44 | 18 | 7.54s | 26.15s | $1.563 |
| 9 | Qwen 3.6 27B | 38.1% | 74.3% | 83 / 92 | 36 | 17 | 2.23s | 19.36s | $0.670 |
| 10 | xAI Grok 4.5 | 34.8% | **79.7%** | 94 / 94 | 36 | 17 | 2.61s | 4.85s | $2.274 |
| 11 | Inkling Small | 34.8% | 74.2% | 84 / 84 | 32 | 15 | **1.05s** | **2.06s** | $0.243 |
| 12 | GPT-5.6 Luna Pro | 13.5% | 75.2% | 89 / 89 | 32 | 3 | 5.12s | 7.96s | $0.228 |
| 13 | GPT-5.6 Terra Pro | 8.6% | 58.8% | 94 / 94 | 12 | 2 | 4.91s | 7.69s | $2.238 |

El consenso no es la verdad fundamental. Doce modelos pueden compartir el mismo hábito débil, y un modelo genuinamente mejor puede discrepar por una buena razón. Por eso la tabla conserva las columnas deterministas del harness de herramienta ideal e ideal exacto. Aun así, el consenso es una respuesta mucho mejor a "¿qué piensan los modelos colectivamente?" que convertir silenciosamente a Sonnet 5 en la constitución.

La señal de acuerdo no es ruido. Los trece modelos seleccionaron la misma familia de herramientas en **30 de 100 casos**. Al menos diez de trece coincidieron en 73 casos. Solo un caso tuvo una familia de herramientas principal respaldada por cinco o menos modelos, y ningún caso empató en la mayoría. La mayoría plural media fue de 10.89 modelos de trece.

Algunos acuerdos por pares en familias de herramientas fueron especialmente fuertes:

| Par | Misma familia de herramientas |
| --- | ---: |
| GLM-5.2 ↔ DeepSeek V4 Flash | 87% |
| Claude Sonnet 5 ↔ Kimi K3 | 86% |
| DeepSeek V4 Flash ↔ Grok 4.5 | 86% |
| Kimi K3 ↔ Tencent HY3 | 85% |
| DeepSeek V4 Flash ↔ Tencent HY3 | 84% |

Ese es el resultado central de la frontera. Kimi K3 y Sonnet 5 eligieron de forma independiente la misma primera herramienta en 86 de 100 prompts. Grok y DeepSeek también eligieron la misma familia de herramientas 86 veces, aunque sus acciones normalizadas exactas coincidieron solo 47 veces. El consenso de familias de herramientas y la precisión de argumentos son capacidades distintas.

## DeepSeek y HY3 lideran; Gemini cambia la zona media

DeepSeek V4 Flash es la sorpresa más limpia en relación coste-rendimiento. Lidera el consenso de acción exacta, emite 90 llamadas válidas, acierta 39 nombres de herramienta ideales y termina con una mediana de 1.56 segundos. El replay completo de 100 llamadas costó cinco centavos. Su máximo de 39.63 segundos fue un único outlier de cola; la p95 se mantuvo en 5.24 segundos.

HY3 es el resultado más estable en el segundo puesto. Está 3.5 puntos de consenso por detrás de DeepSeek, selecciona 41 herramientas ideales y no tiene ninguna salida inválida según el esquema. A $0.246 por el replay, sigue siendo lo bastante barato como para ponerlo detrás de reintentos o un verificador.

Sonnet sube al tercer puesto cuando los tres modelos nuevos se unen al grupo de consenso. Aún posee la fila de despacho simple más fuerte: 98 llamadas válidas y 47 elecciones ideales de herramienta. Gemini 3.6 Flash se sitúa justo detrás en el cuarto puesto con la única tasa de llamadas 100/100 del grupo, una mediana de 1.96 segundos y una p95 de 3.71 segundos.

GLM-5.2 pasa al quinto puesto por consenso exacto pero conserva el mejor recuento de ideales exactos del grupo con 20. Es rápido con una mediana de 1.73 segundos y una p95 ajustada de 4.44 segundos. Tres llamadas fallaron la validación de esquema porque el filtro de accesibilidad contenía una comilla suelta —`visible"`—, un defecto menor de generación con una gran consecuencia en producción si el llamador no valida los argumentos.

DeepSeek y HY3 comparten el inconveniente importante: **sus rutas probadas son solo de texto**. Pueden planificar sobre URLs, árboles de accesibilidad, texto de página extraído y estado previo de herramientas, pero no pueden servir como el único modelo de WebBrain cuando una aplicación de canvas, un gráfico, un árbol de accesibilidad roto o una captura de pantalla contienen la información decisiva. Gemini sí puede. La ruta de GLM probada no puede, pero su checkpoint Vision NVFP4 aparte hace que esa limitación sea menos estructural de lo que parece a primera vista.

## Gemini 3.6 Flash y Grok 4.5

[La página del modelo de Google](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) describe Gemini 3.6 Flash como un modelo de producción con una ventana de entrada de 1.048.576 tokens, entrada de texto/imagen/vídeo/audio/PDF, function calling, salidas estructuradas, thinking y computer use en preview. Nuestra muestra de OpenRouter valida el lado del despacho de forma inusualmente limpia: 100 llamadas emitidas, 100 llamadas válidas según el esquema, 36 elecciones ideales de herramienta, 14 ideales exactos y ningún error de API.

Gemini aún eligió `get_accessibility_tree` primero en 59 casos. En sus 41 casos de acción directa, seleccionó la herramienta ideal 36 veces —87.8%—. Cuarenta y seis de sus 59 llamadas de observación coincidieron con la mayoría plural entre pares. Ese perfil se parece menos a un enrutador débil que a un modelo rápido cuya política por defecto prefiere refrescar el estado antes de actuar. Una evaluación de dos turnos podría mejorar materialmente su calidad aparente, igual que esperamos para GPT-5.6.

[Grok 4.5](https://x.ai/news/grok-4-5) es diferente. Queda décimo en consenso exacto pero segundo en consenso de nombre de herramienta con un 79.7%. Suele estar de acuerdo sobre **qué tipo de acción** tomar y luego difiere en los argumentos. La ruta produjo 94 llamadas válidas, 36 nombres de herramienta ideales, 17 ideales exactos, una mediana de 2.61 segundos y un coste de replay de $2.274. Cuarenta y cinco de sus 49 llamadas de árbol de accesibilidad coincidieron con la mayoría plural entre pares. Es un planificador frontera coherente y rápido, pero esta puntuación de argumentos de primera acción no respalda colocarlo cerca de lo más alto.

## Kimi K3 es el resultado de la brecha frontera

[Kimi K3](https://huggingface.co/moonshotai/Kimi-K3) es enorme: 2.8T de parámetros totales, 104B activos, 93 capas y una arquitectura de contexto de 1M. La ruta completó 97 de 100 casos con llamadas de herramienta válidas, seleccionó la herramienta ideal 44 veces y coincidió con la familia de herramientas de Sonnet en 86 casos.

Sonnet aún lidera en las métricas básicas de despacho —98 llamadas válidas y 47 herramientas ideales— y fue más de tres segundos más rápido en la mediana en esta muestra. La mediana de 7.54 segundos y la p95 de 26.15 segundos de Kimi fueron las más lentas del grupo. Pero la brecha de calidad ya no es categórica. En esta tarea, Kimi parece un par multimodal de frontera con un perfil de serving peor, no un nivel de modelo aparte.

El coste necesita un redactado cuidadoso. El **coste de replay observado** de Kimi fue de $1.563 frente a los $7.222 de Sonnet, pero eso no significa que Kimi tuviera el precio de lista más bajo. En el momento de la prueba, OpenRouter listaba Kimi a $3/$15 por millón de tokens de entrada/salida, mientras que Sonnet 5 tenía un precio introductorio de $2/$10. La ejecución de Kimi reportó el 91% de los tokens de prompt como lecturas de caché; Sonnet no reportó ninguno. La factura del workload favoreció a Kimi porque la ruta cacheó la entrada repetida de esquemas de herramientas, no porque su precio de tokens principal fuera más bajo.

Esa distinción es exactamente por lo que incluimos tanto el precio como el coste observado.

## MiniMax M3: sigue siendo el generalista de valor más equilibrado con estilo Claude

Nuestra visión subjetiva de producto sigue favoreciendo a MiniMax M3 como el **generalista de valor estilo Claude** más atractivo de este conjunto. Eso no es lo mismo que afirmar que ganó esta tabla.

Los datos medidos de primera acción no convierten a M3 en el modelo más cercano a Sonnet 5. Eligieron la misma familia de herramientas en 69 casos y la misma acción normalizada en 49. Kimi, GLM, HY3 y DeepSeek tuvieron un acuerdo de familias de herramientas con Sonnet más alto en esta ejecución.

El caso de M3 es más amplio:

- 428B de parámetros totales pero solo unos 23B activos por token;
- entrada de texto, imagen y vídeo en la ruta probada;
- aproximadamente un millón de tokens de contexto;
- latencia mediana de 2.85 segundos;
- 89 llamadas emitidas, 86 válidas según el esquema;
- un coste de replay observado de $0.504.

Tres fallos de esquema impiden una recomendación sin reservas: un enum inválido de `extract_data`, opciones `clarify` con valores de objeto donde se requerían cadenas, y una tecla `press_keys` inválida. Esos son solucionables con validación y reintentos. Más importante aún, M3 ofrece una superficie de capacidades mucho más amplia que los líderes de solo texto mientras cuesta alrededor de un tercio del replay observado de Kimi y devuelve su respuesta mediana 2.6 veces más rápido.

Por tanto, el redactado basado en la evidencia es: **M3 no es el ganador del consenso y no fue el más cercano a Sonnet en las primeras acciones, pero sigue siendo nuestro mejor equilibrio global de comportamiento de agente estilo Claude, multimodalidad, latencia, contexto y coste alojado.** Las trayectorias más largas, la calidad de la prosa, el trabajo visual y el comportamiento de recuperación requieren un benchmark distinto.

## GPT-5.6 está siendo cauteloso, no simplemente fallando

El rango bruto coloca a GPT-5.6 Luna y Terra al final. Así no es como se sienten en un uso más amplio. En nuestro propio trabajo empírico del día a día, GPT-5.6 se comporta muy bien —a menudo de forma sobresaliente— una vez que puede inspeccionar el estado, recibir resultados de herramientas y continuar una trayectoria. Esa observación es anecdótica más que una puntuación de benchmark, pero es un contexto importante para interpretar un harness que se detiene exactamente en la primera solicitud del modelo de más estado.

| Ruta de GPT-5.6 | `get_accessibility_tree` primero | Casos de acción directa | Herramienta ideal entre acciones directas | Ideal exacto entre acciones directas |
| --- | ---: | ---: | ---: | ---: |
| Luna Pro | 54 | 46 | 32 / 46 (69.6%) | 3 / 46 (6.5%) |
| Terra Pro | 80 | 20 | 12 / 20 (60.0%) | 2 / 20 (10.0%) |

La primera acción ideal de la suite nunca es `get_accessibility_tree`; espera que el modelo actúe desde el estado ya presente en el prompt. GPT-5.6 a menudo pide de todos modos una captura nueva del árbol de accesibilidad. Otros modelos coinciden con frecuencia: el paso de observación de Luna coincidió con la mayoría plural entre pares en 43 de sus 54 llamadas de árbol. La de Terra coincidió en 46 de 80. La de Gemini coincidió en 46 de 59, y la de Grok en 45 de 49. La cautela de árbol primero no es exclusiva de OpenAI; este diseño de prueba premia sistemáticamente a los modelos que actúan de inmediato.

¿Mejorarían los números si elimináramos esas filas? Mecánicamente, sí: la tasa de herramienta ideal de Luna pasa a 69.6% en los 46 casos en los que eligió una acción directa, y la de Terra a 60% en 20. Pero eso es **seleccionar los casos después de ver la respuesta del modelo**. Premia la baja cobertura y no revela qué haría ninguno de los dos modelos tras recibir el árbol.

El seguimiento correcto es una evaluación de dos turnos tolerante a la observación:

1. aceptar `get_accessibility_tree` como un paso de lectura provisional;
2. devolver un resultado de árbol determinista o real;
3. puntuar la siguiente acción, la latencia total, los tokens totales y si la observación adicional cambió la decisión.

También hay un desajuste de API que vale la pena divulgar. [La guía de razonamiento de OpenAI](https://developers.openai.com/api/docs/guides/reasoning) dice que los modelos de razonamiento logran mejor inteligencia y rendimiento a través de la Responses API que de Chat Completions, y recomienda pasar elementos de razonamiento entre llamadas a funciones. Probamos las rutas compatibles con Chat Completions de OpenRouter `openai/gpt-5.6-luna-pro` y `openai/gpt-5.6-terra-pro`, no usamos ninguna anulación explícita del esfuerzo de razonamiento y nos detuvimos en la primera acción. El rango bajo es real para **este slot**; no es evidencia de que GPT-5.6 funcione mal en un agente completo o en el stack directo de OpenAI. Nuestra experiencia empírica apunta en la dirección contraria.

Aun así, Luna es interesante. OpenAI posiciona el nivel Luna para trabajo eficiente de alto volumen, y su ruta de OpenRouter costó solo $0.228 por las 100 llamadas. Si la prueba de dos turnos convierte esas observaciones cautelosas en buenas acciones, Luna podría convertirse en uno de los planificadores alojados más económicos del conjunto.

## Fiabilidad: una entrega perfecta de API no es una entrega perfecta de herramientas

Los trece conjuntos de resultados comparables completaron cada solicitud HTTP sin un error final de API. Eso es inusualmente limpio. El despacho a nivel de herramienta fue menos uniforme.

| Modelo | Sin herramienta emitida | Llamadas inválidas según el esquema | Defecto principal |
| --- | ---: | ---: | --- |
| Gemini 3.6 Flash | 0 | 0 | — |
| Claude Sonnet 5 | 2 | 0 | — |
| Kimi K3 | 3 | 0 | — |
| GPT-5.6 Terra Pro | 6 | 0 | — |
| xAI Grok 4.5 | 6 | 0 | — |
| Qwen 3.6 27B | 8 | **9** | Sobre todo filtros `filter` de accesibilidad entrecomillados o malformados; una tecla inválida |
| DeepSeek V4 Flash | 10 | 0 | — |
| Tencent HY3 | 10 | 0 | — |
| GPT-5.6 Luna Pro | 11 | 0 | — |
| MiniMax M3 | 11 | 3 | Valores de enum/opciones/tecla inválidos |
| GLM-5.2 | 11 | 3 | Comilla suelta en el filtro de accesibilidad |
| Poolside Laguna XS 2.1 | 11 | 1 | Tecla `press_keys` inválida |
| Inkling Small | 16 | 0 | — |

"Sin herramienta" no es un fallo de API. Significa que el modelo respondió en prosa o se detuvo sin despachar una acción estructurada. Según el prompt, eso puede ser un comportamiento de límite sensato. Una acción inválida según el esquema es distinta: la intención puede ser obvia para una persona, pero un agente estricto no puede ejecutarla de forma segura.

Los nueve fallos de validación de Qwen son la mayor advertencia operativa de la suite. La mayoría son variantes de un filtro de accesibilidad `visible` entrecomillado, lo que sugiere que una reparación compacta en el lado del adaptador podría recuperar buena parte de la fila. Hasta que exista esa reparación, el agente debe validar, normalizar solo valores inequívocos y reintentar en lugar de pasar argumentos malformados al navegador.

## Coste: el precio de lista y el precio del workload cuentan historias distintas

Estos eran los precios de lista de OpenRouter visibles en el momento de la prueba, seguidos de la suma real de `usage.cost` en las respuestas guardadas. Los precios pueden cambiar, y el enrutamiento del proveedor o la política de caché pueden cambiar incluso cuando el slug de un modelo no lo hace.

| Modelo | Entrada / salida por 1M de tokens | Tokens de prompt reportados en caché | Coste real de 100 llamadas |
| --- | ---: | ---: | ---: |
| DeepSeek V4 Flash 0731 | $0.09 / $0.18 | 96.8% | **$0.050** |
| Poolside Laguna XS 2.1 | $0.06 / $0.12 | 98.6% | **$0.073** |
| GPT-5.6 Luna Pro | $0.10 / $0.60 | 80.0% | $0.228 |
| Inkling Small | $0.50 / $1.20 | 98.3% | $0.243 |
| Tencent HY3 | $0.132 / $0.528 | 32.6% | $0.246 |
| MiniMax M3 | $0.30 / $1.20 | 36.3% | $0.504 |
| GLM-5.2 | $0.42 / $1.32 | 91.0% | $0.545 |
| Qwen 3.6 27B | $0.30 / $2.00 | 87.4% | $0.670 |
| Gemini 3.6 Flash | $1.50 / $7.50 | 75.0% | $1.209 |
| Kimi K3 | $3.00 / $15.00 | 91.0% | $1.563 |
| GPT-5.6 Terra Pro | $1.00 / $6.00 | 80.3% | $2.238 |
| xAI Grok 4.5 | $2.00 / $6.00 | 62.9% | $2.274 |
| Claude Sonnet 5 | $2.00 / $10.00 introductorio | **0%** | **$7.222** |

Los trece replays comparables costaron **$17.065 en total**. Sonnet solo supuso el 42.3% de esa factura. DeepSeek ofreció la puntuación de consenso exacto más alta por el 0.7% del coste observado de Sonnet, pero esa ratio depende en gran medida del 96.8% de lecturas de caché de DeepSeek y del cero de Sonnet.

Las lecciones prácticas de coste son más estrechas:

- DeepSeek es asombrosamente barato para planificación de texto con esquemas repetidos en esta ruta.
- Laguna XS es casi igual de llamativo: el segundo replay más barato, una mediana de 1.15 segundos y una fila de consenso genuinamente competitiva.
- El bajo precio de lista de HY3 funciona incluso sin un enorme beneficio de caché reportado.
- Luna es una ruta económica creíble si un flujo de observación de dos turnos valida su comportamiento.
- Gemini combina el único resultado 100/100 de llamadas válidas con multimodalidad completa de entrada a un coste de workload en el medio de la tabla.
- M3 ocupa un punto medio útil: barato, multimodal y más rápido que Kimi.
- Grok es rápido y coherente a nivel de familias de herramientas, pero su replay de $2.274 no compró aquí un consenso de acción exacta de primer nivel.
- La factura observada de Kimi fue mucho más baja que la de Sonnet, pero su precio de lista era más alto bajo el precio introductorio temporal de Sonnet.
- El Qwen local tiene coste de hardware y electricidad, pero ninguna factura por tokens de API medida y ninguna ruta de datos del lado del proveedor.

## GLM-5.2 Vision es una victoria real del ecosistema

La ruta `z-ai/glm-5.2` de OpenRouter en esta prueba es solo de texto. Pero el [checkpoint GLM-5.2-Vision-NVFP4 de Baseten](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4) es más importante que una nota al pie especulativa sobre "la visión podría llegar". Es un artefacto vision-language publicado y consultable que acopla la torre MoonViT-3d de Kimi-K2.6 al backbone de texto congelado de GLM-5.2 mediante un proyector PatchMerger recién entrenado de 49.5M de parámetros. La ficha dice que no se modificó ni el backbone GLM de 744B totales/40B activos ni la torre de visión.

Eso es una victoria significativa para el ecosistema de GLM. El checkpoint tiene un ejemplo estándar de mensaje multimodal de OpenAI, un contexto máximo de 1M, licencia MIT y archivos de despliegue listos de SGLang/Baseten. Demuestra que un backbone de razonamiento fuerte de solo texto puede ganar vista sin reentrenar el modelo completo.

El despliegue sigue siendo a escala de infraestructura: aproximadamente **466GB**, solo Blackwell, con 8×B200 para 1M de contexto o 4×B200 para 256K. No es la ruta de OpenRouter que puntuamos, no es un modelo de una sola RTX 5090, y no hemos ejecutado su benchmark de visión. Por tanto, no recibe ningún crédito numérico en la tabla.

DeepSeek V4 Flash y HY3 pierden amplitud de producto frente a GLM en este aspecto: sus rutas probadas son solo de texto y no tenemos un checkpoint de visión publicado equivalente al que señalar. El método de GLM sugiere que un injerto de visión similar sobre un backbone congelado podría ser técnicamente posible para ellos. Eso es una inferencia, no una capacidad entregada. Hasta que existan un checkpoint y una evaluación, GLM posee esta ventaja de ecosistema.

## Los pesos abiertos estadounidenses vuelven a la conversación

Laguna XS 2.1 hace mucho más concreta la afirmación de los pesos abiertos estadounidenses. [La model card de Poolside](https://huggingface.co/poolside/Laguna-XS-2.1) describe un MoE de 33B totales y 3B activos con 40 capas, 256 expertos más un experto compartido, contexto de 262K, cuantizaciones descargables y operación local en un Mac con 36GB de RAM. En nuestra ejecución con la misma carga queda séptimo en consenso exacto, produce 88 llamadas válidas según el esquema, responde con una mediana de 1.15 segundos y cuesta $0.073.

Esa es una fila notablemente eficiente. Es solo un especialista en código de texto a texto, elige la herramienta ideal 31 veces y alcanza solo cinco acciones ideales exactas. Un argumento de `press_keys` es inválido según el esquema. Así que Laguna XS no es un modelo universal de navegador ni un campeón de precisión de argumentos. Sin embargo, es el primer modelo compacto estadounidense de pesos abiertos de esta cohorte que es a la vez competitivo, rápido, plausible en local y casi gratuito de alojar.

Inkling Small queda undécimo en consenso exacto, emite 84 llamadas de herramienta y no es un campeón de puntuación. Su importancia reside en una superficie de capacidades distinta: un preview de pesos abiertos de 276B totales/12B activos con entrada de texto, imagen y audio, una latencia mediana de 1.05 segundos en la ruta alojada probada y un coste de replay de $0.243. Thinking Machines dice que publicará los pesos completos cuando termine el testing.

Tampoco está solo. Nuestro [test de Inkling a tamaño completo](/blog/thinking-machines-inkling-openrouter-planner-benchmark/) anterior verificó la entrada de imagen y audio y encontró un modelo amplio y muy parseable. El [test de Laguna S 2.1](/blog/poolside-laguna-s-openrouter-planner-benchmark/) de Poolside mostró un modelo de código estadounidense extraordinariamente barato de 118B-A8B, mientras que [Laguna M.1](/blog/poolside-laguna-m1-openrouter-planner-benchmark/) corrigió buena parte del problema de falta de herramientas de S en 225B-A23B.

Las filas antiguas de Laguna S y M.1 procedían de la suite congelada y no deben insertarse numéricamente en esta tabla de consenso. Laguna XS es distinto: lo volvimos a ejecutar con la carga exacta de `7182c21f` usada aquí, así que su séptimo puesto es directamente comparable. Hace seis meses, la conversación sobre agentes baratos de pesos abiertos estaba dominada por Qwen, MiniMax, Tencent, DeepSeek, StepFun y Z.ai. Thinking Machines y Poolside ahora dan a los desarrolladores de EE. UU. opciones descargables creíbles en varias escalas y con distintos intercambios de modalidades.

La brecha se está cerrando. **No está cerrada**. Los modelos chinos de pesos abiertos ocupan las dos primeras posiciones y seis de las nueve primeras, mientras que Kimi aporta la fila frontera multimodal de pesos abiertos más fuerte. Pero Poolside ahora tiene un modelo estadounidense de $0.073 situado entre MiniMax M3 y Kimi K3 en consenso exacto entre pares. Eso habría sido difícil de imaginar en el mercado de agentes baratos hace apenas unas generaciones de modelos.

## Los modelos frontera chinos están cerrando una brecha distinta

La segunda brecha es entre los laboratorios chinos y las principales APIs frontera cerradas de EE. UU. Esta prueba aporta tres tipos distintos de evidencia:

1. **Kimi K3 casi iguala la fiabilidad de despacho de Sonnet** y coincide con su primera herramienta en el 86% de los casos manteniéndose de pesos abiertos y multimodal.
2. **GLM-5.2 lidera a todos los modelos en recuento de ideales exactos**, queda quinto en consenso entre pares y ahora tiene una vía publicada creíble hacia la visión —aunque la ruta de OpenRouter probada aquí sea solo de texto y tenga tres fallos de esquema—.
3. **DeepSeek V4 Flash y HY3 convierten un fuerte acuerdo de planificadores en inferencia a precio de commodity**, de nuevo con la limitación de solo texto.

Eso es convergencia, no equivalencia. Sonnet aún tiene el mejor recuento de nombres de herramienta ideales. Gemini es el único modelo con 100 llamadas válidas y queda cuarto; Grok es rápido y tiene un 79.7% de consenso de familias de herramientas. GPT-5.6 queda infra-medido por este diseño de un solo turno y se comporta mucho mejor en nuestro uso empírico de múltiples pasos. La visión, el audio, las trayectorias de computer use, la recuperación en código, los límites de seguridad, la prosa multilingüe y la fiabilidad del proveedor pueden invertir una decisión de despliegue.

Aun así, "los modelos chinos son más baratos pero claramente un nivel por detrás" ya no es un default útil. En la planificación de primera acción, las rutas chinas líderes de pesos abiertos son pares con compensaciones distintas de modalidades y serving. Kimi K3 y GLM-5.2 hacen visiblemente más estrecha la brecha frontera; DeepSeek y HY3 hacen más difícil la economía para cada competidor alojado.

## Qué desplegaríamos para cada trabajo

| Necesidad de despliegue | Nuestra elección de este grupo | Por qué |
| --- | --- | --- |
| Planificador de estado de texto alojado más barato | **DeepSeek V4 Flash** | Consenso exacto más alto, mediana de 1.56s, replay de $0.050 |
| Alternativa conservadora de solo texto | **Tencent HY3** | Segundo rango de consenso, 41 herramientas ideales, esquema limpio, precio de lista bajo |
| Fiabilidad de despacho multimodal cerrado | **Claude Sonnet 5** | 98 llamadas válidas y 47 elecciones ideales de herramienta |
| Bucle multimodal cerrado rápido | **Gemini 3.6 Flash** | 100 llamadas válidas, cuarto rango de consenso, mediana de 1.96s, modalidades de entrada amplias |
| Frontera multimodal de pesos abiertos | **Kimi K3** | 97 llamadas válidas, 44 herramientas ideales, 86% de acuerdo de herramientas con Sonnet |
| Generalista de valor estilo Claude mejor equilibrado | **MiniMax M3** | Imagen/vídeo, contexto de 1M, 23B activos, buena latencia y coste observado |
| Planificador compacto de texto/código de pesos abiertos de EE. UU. | **Poolside Laguna XS 2.1** | 33B/3B activos, mediana de 1.15s, replay de $0.073, cuantizaciones locales |
| Visión de pesos abiertos a escala de infraestructura | **GLM-5.2 Vision NVFP4** | Injerto de visión real publicado, pero requiere 4–8 GPUs B200 y no fue puntuado aquí |
| Ruta en preview con capacidad de audio | **Inkling Small** | Texto, imagen y audio con una huella MoE de 276B totales/12B activos; pesos pendientes |
| Ruta de alto volumen a retestear en dos turnos | **GPT-5.6 Luna** | Precio de lista muy bajo; las acciones directas solían ser sensatas al excluir la observación cautelosa |
| Una RTX 5090, privado y sin conexión | **Qwen 3.6 27B cuantizado** | Denso de 27B, multimodal, despliegue local práctico de clase 32GB |

La última fila merece énfasis. **Qwen 3.6 27B sigue siendo el mejor modelo de este conjunto para ejecutar en una máquina de consumo con RTX 5090.** Este nuevo resultado de Qwen usó OpenRouter, no nuestra GPU local, así que su latencia no es una comparación de hardware. La recomendación de hardware también se apoya en nuestra [ejecución local previa del planificador Qwen 3.6 27B NVFP4](/blog/qwen36-27b-nvfp4-planner-benchmark/), donde el modelo alcanzó una mediana de 1.76 segundos con herramientas estructuradas nativas.

El modelo no es perfecto. La fila alojada de la suite completa tiene nueve llamadas inválidas según el esquema, y un modelo denso de 27B necesita una cuantización de clase 4 bits en lugar de BF16 para dejar sitio útil en una GPU de 32GB para la KV cache y la concurrencia. Pero ninguno de los MoE de 284B–2.8T de esta tabla es una alternativa realista de una sola tarjeta. Qwen renuncia a algo de calidad frontera alojada a cambio de privacidad, disponibilidad sin conexión, coste marginal predecible, multimodalidad y un despliegue que una persona puede poseer de verdad.

## Conclusión

Este benchmark no produce un ganador universal. Produce un mapa mucho más interesante.

DeepSeek V4 Flash y Tencent HY3 lideran el consenso de primera acción sin modelo de referencia, pero sus rutas probadas son solo de texto. Claude Sonnet 5 sigue siendo el líder en herramienta ideal con el coste de replay observado más alto. Gemini 3.6 Flash es cuarto con una fila perfecta de 100 llamadas válidas y amplia multimodalidad. GLM-5.2 es quinto, lidera las acciones ideales exactas y obtiene una gran ventaja de ecosistema del injerto Vision NVFP4 publicado por Baseten. Kimi K3 está lo bastante cerca de Sonnet en comportamiento de despacho como para hacer concreta la convergencia frontera de China, aunque es más lento y no barato a precio de lista. MiniMax M3 sigue siendo nuestro generalista de valor multimodal estilo Claude mejor equilibrado.

El comportamiento cauteloso de árbol primero de GPT-5.6 exige una prueba justa de dos turnos antes de que nadie saque una conclusión amplia sobre capacidades. Esto no es relleno diplomático: GPT-5.6 se comporta muy bien en nuestro uso empírico de múltiples pasos, y OpenAI recomienda explícitamente la Responses API sobre Chat Completions para una mejor inteligencia y rendimiento de los modelos de razonamiento. El resultado de primera acción identifica un desajuste de política del harness que merece una prueba, no un veredicto sobre la familia de modelos.

La conclusión geopolítica debe ser igual de precisa. **Los ecosistemas de pesos abiertos estadounidense y chino se están acercando** porque Laguna XS ahora queda séptimo como planificador de texto de 33B/3B activos por $0.073 e Inkling aporta amplitud multimodal. El ecosistema chino aún lidera esta tabla concreta de planificadores y tiene la frontera multimodal de pesos abiertos más fuerte. Al mismo tiempo, **los laboratorios chinos están cerrando la brecha de modelos frontera**: Kimi K3 se acerca a la fiabilidad de acciones de Sonnet, mientras que GLM, DeepSeek y Tencent hacen el planificación fuerte drásticamente más barato. La excelente fila de Gemini en el cuarto puesto y el alto consenso de familias de herramientas de Grok muestran que el campo cerrado de EE. UU. no se está quedando quieto.

Para un sistema alojado, elige por modalidades, latencia, comportamiento de caché y fiabilidad de herramientas —no por nacionalidad ni por un número de benchmark—. Para una estación de trabajo de consumo, la respuesta es más simple: **Qwen 3.6 27B sigue siendo el modelo más convincente aquí para una sola RTX 5090.** No es la ruta más grande ni la de mayor puntuación. Es el modelo cuyas capacidades, modalidades, propiedad y requisitos de hardware se encuentran en una máquina que la gente puede realmente poner bajo su escritorio.

## Resultados brutos

Los directorios de resultados confirmados son:

```text
test/llm/results/2026-08-02-gpt56-luna-full_chrome_openai_gpt-5.6-luna-pro
test/llm/results/2026-08-02-minimax-m3-full_chrome_minimax_minimax-m3
test/llm/results/2026-08-02-claude-sonnet5-full_chrome_anthropic_claude-sonnet-5
test/llm/results/2026-08-02-glm52-full_chrome_z-ai_glm-5.2
test/llm/results/2026-08-02-deepseek-v4-flash-full_chrome_deepseek_deepseek-v4-flash-0731
test/llm/results/2026-08-02-inkling-small-full_chrome_thinkingmachines_inkling-small
test/llm/results/2026-08-02-qwen36-27b-full_chrome_qwen_qwen3.6-27b
test/llm/results/2026-08-02-kimi-k3-full_chrome_moonshotai_kimi-k3
test/llm/results/2026-08-02-gpt56-terra-full_chrome_openai_gpt-5.6-terra-pro
test/llm/results/2026-08-02-tencent-hy3-full_chrome_tencent_hy3
test/llm/results/2026-08-02-laguna-xs-full-7182_chrome_poolside_laguna-xs-2.1
test/llm/results/2026-08-02-grok45-full-7182_chrome_x-ai_grok-4.5
test/llm/results/2026-08-02-gemini36-flash-full-7182_chrome_google_gemini-3.6-flash
```

La clasificación derivada sin modelo de referencia, los totales de tokens, los percentiles de latencia y las sumas de coste se guardan en:

```text
test/llm/results/2026-08-02-full-suite-consensus.json
```

No se almacenan cuerpos de solicitud ni claves de API en esos archivos.

Tags: #OpenWeights #OpenRouter #DeepSeekV4 #TencentHY3 #GLM52 #KimiK3 #MiniMaxM3 #ClaudeSonnet5 #GPT56 #Gemini36 #Grok45 #Poolside #LagunaXS #Inkling #Qwen36 #RTX5090 #ToolCalling #BrowserAgent #WebBrain
