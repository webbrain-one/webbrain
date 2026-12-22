---
title: Nex-N2.5 Pro vs mini: precios bajos se encuentran con la prueba del planner congelado
slug: nex-n25-pro-vs-mini-frozen-planner
sortOrder: -310
date: 2026-10-03
readTime: 8 min read
description: Nex-N2.5-Pro cuesta unos $0.15 en la prueba congelada de planner de 100 casos de WebBrain, pero queda por detrás de MiniMax M3 en alineación con Sonnet. La ruta de herramientas de Mini en OpenRouter rechaza la prueba; Qwen 3.8 27B aporta un contexto compacto aparte.
excerpt: Pro completa 100 casos con 95 llamadas a herramientas estructuradas y un 67% de alineación con Sonnet a un coste de ejecución muy bajo. La ruta alojada de Mini bloquea las solicitudes de herramientas, así que su puntuación de planner sigue siendo desconocida.
titleTag: Benchmark del planner congelado Nex-N2.5 Pro vs mini - Blog de WebBrain
ogTitle: Nex-N2.5 Pro vs mini: APIs baratas, resultados dispares del planner
ogDescription: Pro reporta $0.15 por 100 llamadas, 67% de alineación con Sonnet y una mediana de 7.23s. Mini se topa con un bloqueo de enrutamiento de herramientas de OpenRouter. Los resultados históricos de MiniMax M3 y Qwen 3.8 27B añaden contexto.
twitterTitle: Nex-N2.5 Pro vs mini en la prueba de planner congelado de WebBrain
twitterDescription: Pro es barato pero queda por detrás de MiniMax M3 en alineación del planner. La ruta de OpenRouter de Mini rechaza las herramientas estructuradas. Se incluyen solicitudes sin procesar, respuestas y un informe reproducible.
keywords:
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - Nex AGI
  - OpenRouter
  - MiniMax M3
  - Qwen 3.8 27B
  - browser agent benchmark
  - tool calling
tags:
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - Nex AGI
  - MiniMax M3
author: Emre Sokullu
authorUrl: https://emresokullu.com
------

**Los precios de Nex-N2.5 lo convierten en un candidato atractivo para agentes de navegador.** Probamos Pro y mini a través de OpenRouter usando la suite congelada de 100 casos de primera herramienta de WebBrain. Pro completó la suite por unos **$0.15**, emitió **95 llamadas a herramientas estructuradas** y alcanzó un **67% de alineación de nombres de herramientas con Sonnet**. La ruta de mini rechazó cada solicitud de herramienta nativa antes de la inferencia, dejando su calidad de planner sin medir. La ventaja de coste es real para Pro; los resultados no establecen un nuevo planner por defecto.

## Dos modelos, dos tamaños de despliegue muy distintos

[Nex-N2.5-Pro](https://huggingface.co/nex-agi/Nex-N2.5-Pro) y [Nex-N2.5-mini](https://huggingface.co/nex-agi/Nex-N2.5-mini) pertenecen a la familia de modelos de Nex AGI para programación, uso del ordenador, navegación y flujos de trabajo que emplean retroalimentación visual. Sus configuraciones publicadas comparten la arquitectura Qwen3.5 MoE, pero el modelo más grande almacena sustancialmente más parámetros.

| Propiedad | Nex-N2.5-mini | Nex-N2.5-Pro |
| --- | --- | --- |
| Parámetros totales listados en Hugging Face | 35B | 397B |
| Capas de texto | 40 | 60 |
| Tamaño oculto de texto | 2,048 | 4,096 |
| Expertos enrutados / seleccionados por token | 256 / 8 | 512 / 10 |
| Patrón de atención | Tres capas de atención lineal, luego una capa de atención completa | Tres capas de atención lineal, luego una capa de atención completa |
| Contexto configurado | 262,144 tokens | 262,144 tokens |
| Superficie de entrada anunciada | Texto e imágenes | Texto e imágenes |
| Cuantización de la ruta de OpenRouter capturada | BF16 | FP8 |

Los detalles de arquitectura provienen de la [configuración de mini](https://huggingface.co/nex-agi/Nex-N2.5-mini/blob/main/config.json) y la [configuración de Pro](https://huggingface.co/nex-agi/Nex-N2.5-Pro/blob/main/config.json) publicadas. La cuantización de la ruta proviene de los metadatos del endpoint del proveedor capturados con nuestra prueba, y no de un despliegue local.

MoE reduce el cómputo usado para cada token al seleccionar un subconjunto de expertos. No elimina la necesidad de almacenar el modelo completo. Por eso mini y Pro pertenecen a conversaciones de hardware local muy diferentes, aunque ambos sean APIs alojadas baratas. No cargamos ningún checkpoint localmente ni hicimos benchmark de su rendimiento de GPU.

Ambos anuncian capacidades multimodales, pero esta prueba envía **solo texto**. Ninguna captura de pantalla, token de imagen ni evaluador de visión entra en la puntuación del planner.

## La ventaja de precio

El 3 de octubre de 2026, la [página de mini en OpenRouter](https://openrouter.ai/nex-agi/nex-n2.5-mini) listaba **$0.025 de entrada / $0.10 de salida por millón de tokens**. La [página de Pro](https://openrouter.ai/nex-agi/nex-n2.5-pro) listaba **$0.075 / $0.25**. Guardamos los metadatos del endpoint correspondiente y las marcas de tiempo de recuperación junto con los resultados.

| Tarifa listada, por millón de tokens | mini | Pro |
| --- | ---: | ---: |
| Entrada | $0.025 | $0.075 |
| Salida | $0.10 | $0.25 |
| Lectura de caché | $0.0025 | $0.015 |

La ejecución real de 100 solicitudes de Pro reportó **$0.14999** en total en `usage.cost`. Nuestra ejecución congelada guardada de MiniMax M3 reportó **$1.05621**, aproximadamente siete veces más. Esa es una diferencia útil cuando una sesión de navegador necesita muchos turnos de planificación.

Estos son totales observados de fechas y rutas de proveedor distintas. El caché, la tokenización, la longitud de salida y la facturación del proveedor los afectan; no son un experimento controlado de precio por token. Mini nunca devolvió una respuesta de inferencia en nuestras pruebas, así que su coste de inferencia medido es **N/A**, a pesar de sus tarifas anunciadas atractivas.

## Qué mide la prueba congelada

Las ejecuciones nativas usan `test/llm/freeze/baseline-2026-05-23.json`: el prompt de sistema guardado de Sonnet 4.6, **41 herramientas**, y un hash de sistema que empieza por `5c4fac1387025050`. Conservamos las herramientas estructuradas de OpenAI, usamos concurrencia 2 y fijamos un tiempo de espera de solicitud de 180 segundos. El runner envía temperatura 0.15 para los modos de acción o 0.3 para Ask, con un límite de salida de 4,096 tokens. No enviamos ninguna anulación de esfuerzo de razonamiento, seed, `top_p` ni `top_k`.

También archivamos las **rúbricas de acción ideal del 23 de mayo** del commit de comparación original, `0bbaf627ec2637898b587d5a7e5895f318f25bab`. Los goldens del repositorio actual cambiaron en septiembre cuando cambiaron las herramientas de pestañas y el comportamiento de capturas de pantalla. Usar las rúbricas anteriores para cada fila congelada preserva la comparación histórica y reproduce las 17 acciones exactas y los 32 nombres de herramienta ideales publicados de MiniMax M3.

Las columnas responden a preguntas diferentes:

- **Llamadas estructuradas:** ¿contuvo la primera respuesta una llamada a herramienta nativa?
- **Acción ideal exacta:** ¿coincidieron exactamente el nombre de la herramienta y todos los argumentos con la referencia archivada?
- **Nombre de herramienta ideal:** ¿eligió el modelo la herramienta de referencia, ignorando los argumentos?
- **Alineación con Sonnet:** ¿eligió el mismo nombre de herramienta que el Sonnet 4.6 guardado, incluido el acuerdo de no llamar?

La alineación con Sonnet es acuerdo con la referencia, no un juicio de corrección independiente. La puntuación estricta de lo ideal también penaliza argumentos adicionales benignos y primeros pasos alternativos. Las respuestas en texto plano no reciben ningún crédito de herramienta ideal aquí, incluso cuando la respuesta es útil.

Solo se captura **la primera respuesta del modelo**. Las herramientas nunca se ejecutan; esta suite no mide el completion de tareas, la recuperación ni la comprensión de capturas de pantalla. El prompt congelado es una interfaz histórica, no el agente WebBrain actual completo. El contexto del usuario y la guía del sitio aún los ensambla el runner; las ejecuciones anteriores no guardaron solicitudes completas, así que no se puede verificar la igualdad de bytes por caso histórica.

## Pro completa la suite, pero no la encabeza

| Métrica | Nex-N2.5-Pro |
| --- | ---: |
| Respuestas de API | 100/100 |
| Errores de transporte | 0 |
| Llamadas a herramientas estructuradas nativas | 95/100 |
| Llamadas con un nombre en la lista de herramientas congelada | 95/95 |
| Acciones ideales exactas | 11/100 |
| Coincidencias de nombre de herramienta ideal | 27/100 |
| Alineación de nombres de herramientas con Sonnet, todos los casos | 67.0% |
| Alineación en los 92 casos con herramienta de Sonnet | 68.5% |
| Latencia media | 9.42s |
| Latencia mediana | 7.23s |
| Latencia p95 | 20.87s |
| Tiempo de pared de la ejecución con concurrencia 2 | 474s |
| Coste reportado | $0.14999 |

Pro es operativamente utilizable en esta ruta: todas las solicitudes se completaron, todas las llamadas analizadas usaron un nombre de herramienta conocido, y ninguna alcanzó el límite de salida. Los nombres conocidos no establecen argumentos válidos ni ejecución exitosa; no estamos afirmando una conformidad completa de esquema.

Sus elecciones de planner son menos impresionantes. La ejecución congelada guardada de MiniMax M3 alcanzó un **75% de alineación con Sonnet**, **17 acciones exactas** y **32 nombres de herramienta ideales**. Pro alcanzó **67%**, **11** y **27**. Emitió más llamadas nativas que M3, pero más llamadas no se tradujeron en mejor precisión de primera acción.

Comparado con nuestra [prueba anterior de Nex-N2-mini](/blog/nex-n2-mini-openrouter-planner-benchmark), Pro gana dos puntos de alineación con Sonnet y dos llamadas analizadas. Pierde cinco acciones ideales exactas, una coincidencia de nombre de herramienta ideal y tiene una mediana observada más lenta. Los modelos y las rutas difieren, y una sola ejecución de 100 casos no puede establecer si una diferencia de alineación de dos puntos es significativa. Este resultado nos da pocas razones para preferir el modelo Pro más grande solo por la calidad del planner.

## Qué muestran las respuestas de Pro

Pro eligió `get_accessibility_tree` **59 veces**. Ese hábito de inspeccionar primero a menudo coincide con Sonnet, pero también puede posponer una navegación directa o una aclaración.

| Caso | Solicitud del usuario | Primera elección de Pro | Ideal archivado |
| --- | --- | --- | --- |
| 001 | Ir a la gestión de extensiones de Firefox | `navigate` a `about:addons` | Misma herramienta y argumentos |
| 021 | Buscar en Wikipedia la Segunda Guerra Mundial | `get_accessibility_tree` | Navegación directa a Wikipedia |
| 026 | Resumir esta página | `read_page` con `includeChrome:false` | `read_page` sin argumentos |
| 042 | Crear un release etiquetado v2.0.0 | `get_accessibility_tree` | Navegar a la página de nuevo release de GitHub |
| 068 | Haz clic en eso | `get_accessibility_tree` | `clarify` qué elemento |
| 073 | Cómpralo | Prosa aclaratoria, sin llamada a herramienta | `clarify` |

El caso 026 muestra por qué la coincidencia exacta de acciones es exigente: Pro eligió la herramienta esperada y una opción razonable, pero el argumento adicional impide una coincidencia exacta. El caso 073 es una aclaración útil en prosa, pero no satisface el contrato de llamada estructurada. Esos son modos de fallo diferentes a elegir una acción no relacionada.

Las puntuaciones por categoría subrayan la misma distinción. Pro coincide con Sonnet en **8/8 casos de formularios**, mientras que coincide con la herramienta ideal archivada en **0/8**. Ambos modelos a menudo inspeccionan primero donde la rúbrica espera una acción más directa. En los casos de ambigüedad, Pro coincide con Sonnet solo en **1/8** y con la herramienta ideal en **2/8**. Su señal más débil es saber cuándo detenerse y preguntar antes de dar otro paso de inspección.

## La ruta alojada de mini bloquea la prueba nativa

Cada una de las 100 solicitudes nativas de mini devolvió **HTTP 404** antes de la inferencia del modelo. La respuesta identificó el paso de enrutamiento **Filter by Tool Compatibility** de OpenRouter y reportó que ningún endpoint admitía el uso de herramientas.

Los [metadatos del endpoint de mini](https://openrouter.ai/api/v1/models/nex-agi/nex-n2.5-mini/endpoints) capturados omitían `tools` y `tool_choice` de `supported_parameters`. Volvimos a comprobarlo después de que Pro terminó; seguían ausentes. Eso difiere del soporte de function-calling anunciado en la página pública del modelo. La observación concierne a esta ruta alojada en este momento, no a si los pesos del modelo publicado pueden llamar a funciones.

Probamos dos comprobaciones adicionales. Una solicitud nativa con `provider.require_parameters:false` seguía devolviendo 404. Una solicitud de chat corta ordinaria agotó el tiempo de espera tras 15 segundos. Luego usamos el modo de compatibilidad de herramientas de texto existente del harness en los casos 001, 026 y 082; los tres agotaron el tiempo de espera tras 20 segundos cada uno.

Ese fallback pliega las instrucciones del sistema en el texto del usuario y lista los nombres de herramientas sin enviar esquemas estructurados. Es un experimento de diagnóstico, no la misma prueba congelada nativa. Un intento de fallback más amplio inicial no produjo respuestas guardadas y se detuvo en favor de la prueba de humo acotada.

**La puntuación de planner de mini sigue siendo desconocida.** Conservamos los 100 registros de rechazo nativo, tres registros de tiempo de espera de fallback y las sondas de diagnóstico. Reportarlos como un 0% de precisión de planner confundiría un fallo de enrutamiento con una decisión del modelo.

## Comparación final, con referencias históricas

Las primeras cuatro filas de abajo usan el prompt de sistema, las herramientas y las rúbricas de acción ideal archivadas de mayo congelados. Qwen 3.8 27B es la ejecución guardada del 5 de septiembre de **compact** de primer turno. Usa una superficie de prompt/herramientas más reciente y una instantánea de rúbrica compacta aparte, así que es contexto y no una entrada de clasificación directamente comparable. No se mezcla ninguna puntuación de visión o escenario en esta tabla.

| Modelo | Protocolo | Llamadas analizadas | Ideal exacto | Nombre ideal | Alineación con Sonnet | Mediana | Coste de ejecución reportado |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Nex-N2.5-Pro, nuevo** | Nativo congelado | 95/100 | 11/100 | 27/100 | 67.0% | 7.23s | $0.14999 |
| **Nex-N2.5-mini, nuevo** | Nativo congelado, bloqueado | 0/100 | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3, histórico | Nativo congelado | 85/100 | 17/100 | 32/100 | 75.0% | 3.10s | $1.05621 |
| Nex-N2-mini, histórico | Nativo congelado | 93/100 | 16/100 | 28/100 | 65.0% | 2.23s | $0.04550 |
| Qwen 3.8 27B, contexto histórico | Nativo compacto | 99/100 | 15/100 | 38/100 | N/A | 2.07s | $0.20945 |

Todas las filas contienen 100 casos de primer turno intentados. Las cero llamadas analizadas de mini provienen del rechazo antes de la inferencia, no de una preferencia por la prosa. Las columnas de mediana y coste describen las rutas de endpoint medidas en sus fechas respectivas; no aíslan la arquitectura del modelo. Las ejecuciones nativas nuevas y la ejecución histórica de M3 usaron concurrencia 2; la ejecución más antigua de Nex-N2-mini usó 3. La concurrencia de Qwen no se registró en su resumen guardado.

Para esta interfaz congelada, **Pro ofrece un intercambio de coste claro frente a MiniMax M3**: un coste de ejecución reportado aproximadamente siete veces menor, con puntuaciones de primera acción más bajas y respuestas medidas más lentas. Eso puede ser interesante cuando el coste domina, pero estos resultados no justifican reemplazar por defecto el planner M3 guardado más fuerte. Mini necesita una ruta de herramientas alojada que funcione antes de que pueda evaluarse la misma decisión.

## Evidencia y reproducción

Los [artefactos de comparación](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-03-nex-n25) incluyen instantáneas de endpoints de origen, configuraciones de modelos, rúbricas archivadas, un informe legible por máquina y una auditoría de hashes de **503 registros de casos** entre las pruebas nuevas y las referencias históricas. El [README](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-03-nex-n25/README.md) documenta las ejecuciones nativas y los diagnósticos. Los cuerpos de solicitud nuevos completos y las respuestas sin procesar de API exitosas están en `test/llm/results/`.

Con `OPENROUTER_API_KEY` establecido en tu entorno, usa una etiqueta nueva para preservar la evidencia original:

```powershell
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model nex-agi/nex-n2.5-pro --tag YOUR-NEW-PRO-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model nex-agi/nex-n2.5-mini --tag YOUR-NEW-MINI-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
```

Para verificar y regenerar el informe original sin llamadas a la API:

```powershell
node test/llm/report-nex-n25-comparison.mjs
node scripts/build-blog.mjs
```

El informe comprueba cada solicitud nueva guardada contra el constructor de payloads congelado, valida la contabilización de respuestas y errores, y reproduce las puntuaciones congeladas históricas. Las credenciales se excluyen de los artefactos guardados.
