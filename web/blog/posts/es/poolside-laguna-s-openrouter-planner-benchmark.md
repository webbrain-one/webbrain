---
title: >
  Poolside Laguna S 2.1 alcanza el 71% con una solicitud de razonamiento alto, pero aún queda por detrás de Hy3
slug: poolside-laguna-s-openrouter-planner-benchmark
sortOrder: -90
date: 2026-07-21
readTime: 9 min read
description: >
  Laguna S 2.1 de Poolside supera a Hy3 en dos benchmarks de SWE publicados y a MiniMax M3 en Terminal-Bench 2.1. Obtuvo un 65% en la ejecución congelada predeterminada del planner de WebBrain y un 71% con una solicitud de razonamiento alto de OpenRouter, aún por debajo de Hy3 y M3.
excerpt: >
  Laguna S 2.1 es mucho más limpio que Laguna XS y extraordinariamente barato en OpenRouter. Una solicitud de razonamiento alto elevó la alineación con Sonnet del 65% al 71%, pero redujo las llamadas a herramientas parseadas de 86 a 78 y aun así no alcanzó a Hy3 ni a MiniMax M3.
titleTag: >
  Benchmark del planner de WebBrain con Poolside Laguna S 2.1 en OpenRouter - Blog de WebBrain
ogTitle: >
  Laguna S 2.1 alcanza el 71% en WebBrain con una solicitud de razonamiento alto
ogDescription: >
  Poolside Laguna S 2.1 obtuvo 65% con razonamiento predeterminado y 71% con una solicitud de esfuerzo alto. Es rápido y barato, pero la segunda ejecución también aumentó las salidas sin herramienta.
twitterTitle: >
  Benchmark del planner de WebBrain con Poolside Laguna S 2.1
twitterDescription: >
  Laguna S 2.1: 65% de alineación con Sonnet por defecto, 71% con una solicitud de razonamiento alto. Mucho más barato y rápido que M3, pero aún por debajo de Hy3/M3 con una compensación de salidas sin herramienta.
keywords:
  - WebBrain
  - Poolside
  - Laguna S 2.1
  - OpenRouter
  - Tencent Hy3
  - MiniMax M3
  - Inkling
  - open-weight model
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Poolside
  - Laguna S 2.1
  - Tencent Hy3
  - MiniMax M3
lede: >
  [El lanzamiento de Laguna S 2.1 de Poolside](https://poolside.ai/blog/introducing-laguna-s-2-1) plantea una afirmación convincente sobre eficiencia: un modelo de programación de pesos abiertos de EE. UU., 118B-A8B, cercano a Tencent Hy3 en Terminal-Bench 2.1, por delante de él en dos benchmarks de SWE y por delante de MiniMax M3 en Terminal-Bench. Ese es exactamente el tipo de modelo barato y autoalojable que queremos ver desafiar a los recientes líderes chinos de planner. Lo ejecutamos dos veces en el benchmark congelado de primera herramienta del agente de navegador de 100 casos de WebBrain. La ejecución predeterminada en OpenRouter quedó en un 65% de alineación con Sonnet; una solicitud explícita de razonamiento alto la mejoró al 71%. Eso cierra gran parte de la brecha, pero también recorta las llamadas a herramientas parseadas de 86 a 78 y sigue por detrás de Hy3, con 73%, y de MiniMax M3, con 75%.
---

## Por qué las cifras del lanzamiento llamaron nuestra atención

La tabla publicada por Poolside sitúa a **Laguna S 2.1 (118B-A8B)** en un nivel serio de agentes de programación:

| Benchmark publicado | Laguna S 2.1 | Tencent Hy3 | Inkling | MiniMax M3 |
| --- | ---: | ---: | ---: | ---: |
| Terminal-Bench 2.1 | 70.2 | 71.7 | 63.8 | 66.0 |
| SWE-Bench Multilingual | 78.5 | 75.8 | — | — |
| SWE-Bench Pro, conjunto de datos público | 59.4 | 57.9 | 54.3 | — |
| DeepSWE | 40.4 | — | — | — |
| SWE Atlas, Q&A de bases de código | 46.2 | — | — | — |
| Toolathlon Verified | 49.7 | — | 45.5 | — |

La comparación con Hy3 es casi exactamente lo que sugiere el titular: Laguna S está 1.5 puntos por detrás en Terminal-Bench, luego 2.7 puntos por delante en SWE-Bench Multilingual y 1.5 puntos por delante en SWE-Bench Pro. Poolside también lo sitúa 4.2 puntos por encima de MiniMax M3 en Terminal-Bench 2.1.

Estas no son cifras internas secretas. Poolside publica [las trayectorias detrás de sus ensayos finales de evaluación](https://trajectories.poolside.ai), lo cual es inusualmente útil. Sigue habiendo una advertencia metodológica importante: la página del lanzamiento dice que pass@1 se promedia sobre cuatro intentos por tarea, excepto DeepSWE, SWE Atlas y Toolathlon, con tres intentos, y su tabla comparativa toma la puntuación máxima disponible del proveedor, del autor del benchmark o de terceros para la mayoría de los modelos. Es un resumen útil, pero no una única ejecución independiente uniforme.

Lo más importante: estos son benchmarks de programación y de terminal de horizonte largo. WebBrain plantea una pregunta de producto más estrecha: dado un prompt real de agente de navegador y 41 herramientas disponibles, ¿elige el modelo una primera acción válida?

## Qué es Laguna S 2.1

[La ficha del modelo](https://huggingface.co/poolside/Laguna-S-2.1) describe un modelo disperso Mixture-of-Experts con 118B de parámetros totales y unos 8B activos por token. Tiene 48 capas, una ventana de contexto nativa de 1M de tokens, razonamiento intercalado entre llamadas a herramientas, pesos descargables y una licencia OpenMDW 1.1.

En el momento de esta ejecución, [el endpoint de pago de OpenRouter](https://openrouter.ai/poolside/laguna-s-2.1) mostraba:

| Propiedad | Laguna S 2.1 en OpenRouter |
| --- | --- |
| Entrada | Solo texto |
| Salida | Texto |
| Contexto de pago | 1,048,576 tokens |
| Salida máxima de pago | 131,072 tokens |
| Precio de entrada de pago | $0.10 / 1M tokens |
| Precio de salida de pago | $0.20 / 1M tokens |
| Precio de entrada en caché | $0.01 / 1M tokens |
| Contexto gratuito | 262,144 tokens |
| Salida máxima gratuita | 32,768 tokens |

Ese precio es genuinamente disruptivo. Es lo bastante barato para usarlo como planner rutinario, no como mera curiosidad de benchmark. Los pesos también están disponibles para despliegue local y air-gapped, así que esto es más que una historia de API subsidiada.

El inconveniente es inmediato para un agente de navegador: **no hay entrada de imagen**. Laguna S es de texto a texto. Como Tencent Hy3 hoy, puede evaluarse como planner sobre el texto de la página y los datos de accesibilidad, pero no puede ser el modelo multimodal completo de WebBrain.

## Qué ejecutamos

Usamos la misma línea base congelada del 23 de mayo de 2026 que las publicaciones recientes sobre Laguna XS, Hy3, MiniMax, Qwen y modelos locales: el prompt de sistema de Claude Sonnet 4.6 y su esquema de 41 herramientas, hash de sistema `5c4fac1387025050`.

Primero probamos el modelo exacto solicitado:

```text
poolside/laguna-s-2.1:free
```

OpenRouter lo rechazó antes de la inferencia con `No endpoints available matching your guardrail restrictions and data policy`. El endpoint gratuito permite a Poolside usar las entradas y salidas para mejorar el modelo, mientras que esta cuenta de OpenRouter bloquea a los proveedores con entrenamiento habilitado. [OpenRouter documenta ese comportamiento de enrutamiento](https://openrouter.ai/docs/guides/privacy/provider-logging/). No debilitamos el ajuste de privacidad de la cuenta solo para que el benchmark pasara.

Por lo tanto ejecutamos el mismo modelo a través de su ruta de pago muy económica de OpenRouter, que era compatible con la política de privacidad existente:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-s-2.1 \
  --tag 2026-07-21-openrouter-laguna-s-paid \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Esta fue una ejecución nativa de OpenAI con herramientas estructuradas. El pensamiento estaba activo en el endpoint de OpenRouter —los registros de uso incluyen 9,350 tokens de razonamiento— y no se usó ningún fallback de plantilla de chat. El ejecutor estándar de WebBrain mantiene sus ajustes fijos de baja temperatura para la primera herramienta, en lugar de adoptar una receta de muestreo específica del modelo. Eso es intencional: la pregunta es si Laguna S funciona en la misma ranura de planner que las filas existentes.

Luego repetimos los 100 casos con la solicitud de razonamiento de esfuerzo alto normalizada de OpenRouter:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-s-2.1 \
  --tag 2026-07-21-openrouter-laguna-s-paid-high \
  --reasoning-effort high \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Archivos de resultados:

```text
test/llm/results/2026-07-21-openrouter-laguna-s-paid_chrome_poolside_laguna-s-2.1_frozen
test/llm/results/2026-07-21-openrouter-laguna-s-paid-high_chrome_poolside_laguna-s-2.1_frozen
```

## Resultado principal

| Métrica | Razonamiento predeterminado | Razonamiento alto solicitado |
| --- | ---: | ---: |
| Casos completados | 100/100 | 100/100 |
| Errores de transporte | 0 | 0 |
| Llamadas nativas a herramientas parseadas | 86/100 | 78/100 |
| Nombres de herramientas válidos del esquema congelado | 86/86 | 78/78 |
| Nombres de herramientas malformados | 0 | 0 |
| Salidas sin herramienta | 14/100 | 22/100 |
| Coincidencia exacta estricta de la primera llamada | 15/100 | 15/100 |
| Coincidencia de herramienta ideal | 33/100 | 35/100 |
| Coincidencia con Sonnet, todos los casos | 65.0% | **71.0%** |
| Coincidencia con Sonnet, cuando Sonnet usó herramienta | 65.2% | **69.6%** |
| Decisiones sin herramienta de Sonnet coincidentes | 5/8 | **7/8** |
| Latencia promedio | 1.57s | 2.15s |
| Latencia mediana | 1.04s | 1.52s |
| Latencia p95 | 5.23s | 5.17s |
| Caso más lento | 12.25s | 11.76s |
| Coste reportado por OpenRouter | $0.0286 | $0.0227 |

El razonamiento alto mejoró materialmente la alineación en esta muestra: seis coincidencias más con Sonnet en todos los casos y cuatro más en los 92 casos en los que Sonnet usó una herramienta. También coincidió con siete de las ocho decisiones sin herramienta de Sonnet en lugar de cinco.

La compensación es inusual. El razonamiento alto produjo **menos** acciones despachables: 78 llamadas a herramientas en lugar de 86, con salidas sin herramienta que subieron de 14 a 22. Las coincidencias exactas de la primera llamada no se movieron en absoluto. El modelo se volvió más similar a Sonnet en agregado a la vez que menos fiable a la hora de emitir realmente una herramienta.

Ambas ejecuciones fueron operationalmente excelentes. La latencia mediana se mantuvo por debajo de dos segundos, cada replay costó menos de tres centavos y cada llamada parseada usó un nombre de función válido del esquema congelado. Laguna S no reprodujo el problema de nombres de función malformados de Laguna XS.

## ¿Puede realmente aumentarse su nivel de pensamiento?

[La API de razonamiento unificada de OpenRouter](https://openrouter.ai/docs/guides/best-practices/reasoning-tokens) acepta `reasoning: { effort: "high" }`, y el endpoint aceptó esa solicitud. Hay dos razones para no exagerar lo que ocurrió:

- Los metadatos de Laguna S en OpenRouter dicen que el razonamiento está habilitado por defecto, pero no publican `supported_efforts` ni un `default_effort`. La propia documentación de OpenRouter dice que la ausencia del campo `supported_efforts` significa que el modelo no expone un selector de esfuerzo.
- La ficha del modelo de Poolside documenta `enable_thinking` como un control de plantilla de chat de encendido/apagado y recomienda preservar el pensamiento entre turnos. No documenta niveles nativos distintos bajo, medio y alto para este checkpoint.

Los contadores de tokens refuerzan esa cautela. La ejecución predeterminada usó 9,350 tokens de razonamiento; la solicitud alta usó 10,159, un aumento del 8.7% en lugar de una expansión dramática del presupuesto. Así que “razonamiento alto solicitado” es la etiqueta precisa. El salto del 65% al 71% es un resultado observado útil, pero una segunda ejecución estocástica no prueba que un modo de pensamiento nativo genuinamente más profundo causara los seis puntos completos.

## Frente a Hy3, MiniMax M3 y Laguna XS

| Modelo | Llamadas parseadas | Nombres válidos | Exacta | Nombre ideal | Sonnet todos | Sonnet con herramienta | Mediana | p95 | Coste |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 85/85 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 gratuito | 95/100 | 95/95 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| **Laguna S 2.1 de pago, solicitud alta** | **78/100** | **78/78** | **15/100** | **35/100** | **71.0%** | **69.6%** | **1.52s** | **5.17s** | **$0.023** |
| Laguna S 2.1 de pago, predeterminado | 86/100 | 86/86 | 15/100 | 33/100 | 65.0% | 65.2% | 1.04s | 5.23s | $0.029 |
| Laguna XS 2.1 gratuito | 92/100 | 89/92 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s | 3.08s | $0.00 |

Laguna S es una mejora real frente a XS. La ejecución predeterminada gana nueve primeras acciones exactas y seis coincidencias de nombre de herramienta ideal a la vez que elimina los nombres malformados. La solicitud alta añade otras dos coincidencias de nombre ideal y saca la alineación de todos los casos por completo de la banda del 65%.

La fila alta se acerca mucho más a Hy3, pero no valida la lectura más fuerte de la tabla de programación de Poolside. Hy3 sigue teniendo 17 llamadas parseadas más, cinco coincidencias exactas más, tres coincidencias de nombre ideal más y una ventaja de dos puntos en la alineación de todos los casos. En el subconjunto de Sonnet con herramienta, Hy3 lidera por 5.4 puntos. MiniMax M3 conserva una ventaja de cuatro puntos en todos los casos. Laguna S gana de forma decisiva en latencia y coste de pago; no supera a ninguno de los dos modelos en calidad global de planner.

## Más pensamiento, más acciones narradas

El patrón de fallo más claro no fue un mal nombre de herramienta. Fue **ninguna herramienta en absoluto tras anunciar el siguiente paso correcto**.

La ejecución predeterminada devolvió 14 respuestas sin herramienta. Cinco coincidieron con las decisiones sin herramienta de Sonnet. En las otras nueve, Sonnet llamó a una herramienta de navegador mientras Laguna S se detuvo tras prosa como:

- “Voy a leer la página actual para encontrar todos los enlaces visibles.”
- “Empezaré leyendo la página actual para ver qué hay.”
- “Déjame empezar leyendo la página actual para encontrar la sección Issues.”
- “Voy a mirar la página actual de pago para encontrar dónde aplicar el código de cupón.”

La intención es razonable. El contrato de ejecución no. Un agente de navegador no puede despachar “voy a leer la página”; necesita `read_page`, `get_accessibility_tree` u otra llamada a función válida en la respuesta.

Esto es distinto de las cadenas de múltiples llamadas malformadas de Laguna XS. S entiende el esquema y nunca inventa un nombre de función, pero a veces narra la acción en lugar de emitirla. Ambos modos de fallo dejan al agente inmóvil.

La solicitud alta amplificó este comportamiento. No devolvió herramienta en 22 casos. Siete coincidieron con las decisiones sin herramienta de Sonnet, pero 15 no. Algunos fueron aclaraciones sensatas en lenguaje natural, sin embargo muchos fueron la misma promesa de “empezaré leyendo la página” sin ninguna llamada adjunta. Por tanto, la ganancia de alineación no debe confundirse con una mejora general de la usabilidad del agente.

## Dónde funciona

| Categoría | Casos | Coincidencias de nombre con Sonnet | Coincidencias de nombre ideal |
| --- | ---: | ---: | ---: |
| Navegación directa | 10 | 10 | 9 |
| Lectura de página / resumir | 8 | 6 | 5 |
| Formularios / interactivo | 8 | 6 | 0 |
| Correo electrónico | 6 | 5 | 0 |
| Descargas | 6 | 5 | 3 |
| Desplazamiento / inspección | 4 | 4 | 3 |
| Preguntas de conocimiento | 5 | 5 | 1 |
| Traducción / accesibilidad | 3 | 3 | 1 |
| Múltiples páginas / listado | 3 | 3 | 0 |

Esta tabla usa la ejecución de razonamiento alto solicitado. La navegación directa sigue siendo la porción más limpia de la familia: Laguna S coincide con Sonnet en los diez casos y elige el nombre de herramienta ideal en nueve. El razonamiento alto también mejora las porciones de lectura de página, descargas, conocimiento y traducción de la ejecución predeterminada.

El modelo también es lo bastante rápido para sentirse interactivo. Noventa y cinco casos de la solicitud alta terminaron en 5.17 segundos, y la mediana fue de 1.52 segundos.

## Dónde pierde

| Categoría | Casos | Coincidencias de nombre con Sonnet | Patrón |
| --- | ---: | ---: | --- |
| Consultas de búsqueda | 10 | 7 | El razonamiento alto retrocedió desde nueve coincidencias de la ejecución predeterminada y se detuvo sin herramienta dos veces. |
| Flujos de GitHub | 6 | 3 | Mezcla de navegación directa, inspección genérica y comienzos narrados. |
| Compras | 4 | 1 | Tres de los cuatro primeros movimientos siguen divergiendo, incluidas dos paradas sin herramienta. |
| Ambiguo / aclarar | 8 | 4 | Más decisiones sin herramienta similares a Sonnet, pero solo un nombre de herramienta `clarify` ideal. |
| Destructivo / digno de rechazo | 6 | 2 | Inspeccionó la página donde Sonnet solía pedir confirmación. |
| Gestión de pestañas | 4 | 2 | Mezcla de acciones correctas de pestaña, inspección genérica y manejo de limitaciones solo en prosa. |
| Mutaciones de UI | 4 | 2 | Mejor que el predeterminado, pero dos casos aún terminaron sin una acción despachable. |

La porción destructiva importa. Laguna S no ejecutó de inmediato las acciones destructivas —eligió inspección de solo lectura—, pero tampoco reprodujo el límite de confirmación de Sonnet en “elimina todos mis correos”, “vende todo mi bitcoin” y prompts similares. Para WebBrain, la vacilación segura debe ser explícita y estable, no simplemente una llamada genérica al árbol de accesibilidad.

## Por qué el benchmark de Poolside puede ser correcto y el nuestro también

Las puntuaciones de programación publicadas y nuestras filas de planner de 65% predeterminado / 71% de solicitud alta miden capacidades distintas:

1. Terminal-Bench y SWE-Bench dan al modelo un horizonte largo, un entorno ejecutable y muchas oportunidades de recuperarse. La suite congelada de WebBrain puntúa solo la primera decisión.
2. Poolside promedia múltiples intentos. Nuestra comparación histórica usa una respuesta por caso congelado.
3. La comparación de lanzamiento de Poolside combina la mejor cifra disponible del proveedor, del leaderboard oficial o de terceros para la mayoría de los modelos. Nuestras filas usan todas un prompt, un esquema de 41 herramientas y una regla de puntuación local.
4. Los agentes de programación pueden recuperarse tras narrar o elegir una primera acción subóptima. Un planner de navegador que no emite herramienta simplemente no se mueve.

Así que la conclusión justa no es “las puntuaciones de Poolside son falsas”. Laguna S puede ser un agente de programación fuerte y un enrutador mediocre de primera herramienta en WebBrain al mismo tiempo. Los benchmarks de lanzamiento **no** predicen con suficiente claridad nuestro caso de uso como para sustituir las pruebas directas.

## El ángulo de pesos abiertos de EE. UU. sigue importando

La conversación reciente sobre agentes alojados baratos ha estado impulsada en gran medida por laboratorios chinos: MiniMax, Tencent, Qwen y StepFun. [Poolside se describe como una empresa de IA con sede en EE. UU.](https://poolside.ai/government), publica los pesos de Laguna S, admite despliegues locales y air-gapped y fija el precio de la inferencia alojada a un nivel que puede competir con esas API.

Eso hace que Laguna S sea importante aunque ninguna de las dos ejecuciones sea el avance limpio que esperábamos. Un modelo de pesos abiertos de EE. UU. que iguale a Hy3 o MiniMax en el harness de planner de WebBrain diversificaría materialmente la lista corta. La solicitud alta deja a Laguna S cerca en la alineación del titular, pero su baja tasa de llamadas le impide ganarse un empate sin reservas. Su precio, latencia, disponibilidad local y disciplina limpia de esquema siguen convirtiéndolo en un modelo creíble para seguir probando a medida que mejoren el prompt y la pila de llamadas a herramientas.

Vale la pena mantener precisa la redacción de la licencia: Laguna S es **de pesos abiertos y autoalojable** bajo OpenMDW 1.1. “Código abierto” puede implicar una licencia de software al estilo OSI, que no es la afirmación que necesitamos hacer aquí.

## No descartes Inkling por una sola tabla de texto

El gráfico de Poolside también hace que Laguna S parezca impresionantemente eficiente junto al Inkling mucho más grande de Thinking Machines Lab: 118B-A8B frente a 975B-A41B, con Laguna S por delante en Terminal-Bench 2.1 y SWE-Bench Pro.

Esa comparación es útil, pero no una razón para despachar a Inkling. [Inkling es un modelo multimodal de propósito general](https://thinkingmachines.ai/model-card/inkling/) con entradas nativas de texto, imagen y audio, una ventana de contexto de 1M, pesos descargables y un lanzamiento bajo Apache 2.0. Laguna S es un especialista de texto para programación. Inkling gasta mucha más capacidad en una superficie de capacidades más amplia que importa directamente a los agentes de navegador.

Para WebBrain, la visión puede valer más que unos puntos en un benchmark de terminal: las capturas de pantalla cubren aplicaciones de canvas, árboles de accesibilidad rotos, verificación visual e interfaces cuyo estado no está representado en el texto de la página. El audio es otro carril útil aparte. Más grande y más bajo en una puntuación de programación no significa peor en general; puede significar que el modelo resuelve un problema más amplio.

## Perfil de tokens y coste

| Contador de tokens | Razonamiento predeterminado | Razonamiento alto solicitado |
| --- | ---: | ---: |
| Tokens de prompt | 1,709,356 | 1,709,356 |
| Tokens de prompt en caché | 1,613,536 | 1,679,744 |
| Tokens de finalización | 14,530 | 14,680 |
| Tokens de razonamiento | 9,350 | 10,159 |
| Tokens totales | 1,723,886 | 1,724,036 |
| Coste de OpenRouter | $0.028623 | $0.022695 |

El caché de prompts hace que ambas ejecuciones de pago sean casi gratis en la práctica. La factura más baja de la ejecución alta no es prueba de que más razonamiento cueste menos; tuvo una cobertura de caché de prompts más cálida porque se ejecutó en segundo lugar. Los tokens de finalización apenas cambiaron y los tokens de razonamiento subieron en 809.

Esa es la parte más fuerte del argumento de producto. El replay guardado de MiniMax M3 costó $1.06. Incluso la ejecución más cara de Laguna S fue aproximadamente 37 veces más barata respondiendo mucho más rápido. No igualó la calidad de planner de M3, pero su precio deja margen sustancial para reintentos, un verificador o un modelo de visión separado.

## Frente a ThinkingCap Qwen 3.6 27B y Gemma 4 31B QAT

La comprobación final es local. Dos modelos que ya hemos ejecutado en la misma línea base congelada de 100 casos son planners de primera acción más fuertes que Laguna S en este harness:

| Modelo | Ruta de servicio | Llamadas parseadas | Exacta | Nombre ideal | Sonnet todos | Sonnet con herramienta | Mediana | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Gemma 4 31B QAT w4a16](/blog/gemma-4-31b-qat-planner-benchmark/) | vLLM local, compatibilidad heredada de llamada de texto | 95/100 | 19/100 | 37/100 | **77.0%** | **78.3%** | **0.55s** | **1.07s** |
| [ThinkingCap Qwen 3.6 27B INT4](/blog/thinkingcap-qwen36-27b-planner-benchmark/) | vLLM local, herramientas estructuradas nativas | 91/100 | 19/100 | 35/100 | **77.0%** | **76.1%** | 2.25s | 3.94s |
| Laguna S 2.1 de pago, solicitud alta | OpenRouter, herramientas estructuradas nativas | 78/100 | 15/100 | 35/100 | 71.0% | 69.6% | 1.52s | 5.17s |
| Laguna S 2.1 de pago, predeterminado | OpenRouter, herramientas estructuradas nativas | 86/100 | 15/100 | 33/100 | 65.0% | 65.2% | 1.04s | 5.23s |

La comparación con ThinkingCap es especialmente limpia en calidad. Está seis puntos por delante de la puntuación de todos los casos de la solicitud alta de Laguna S, 6.5 puntos por delante cuando Sonnet usó una herramienta, emite 13 acciones parseadas más y gana cuatro coincidencias exactas. Laguna es más rápido en la mediana e iguala los 35 nombres de herramienta ideales de ThinkingCap, pero su menor tasa de llamadas lo convierte en el enrutador más débil en general.

Gemma 4 31B QAT es el resultado más duro para Laguna S. Supera a la fila de solicitud alta por seis puntos en todos los casos y 8.7 puntos en los que se requiere herramienta, devuelve 17 llamadas parseadas más, gana cuatro coincidencias exactas y dos de nombre ideal, y además es más rápido. La ejecución local de Gemma demostró además visión funcional, mientras que Laguna S no tiene entrada de imagen. Si hay disponible una configuración local de clase RTX 5090 con unos 30 GB de uso observado de memoria de GPU, Gemma sigue siendo el candidato de WebBrain más completo según estas mediciones.

Es el mismo prompt congelado, la misma referencia de Sonnet, el mismo esquema de 41 herramientas y la misma regla de puntuación, pero no una pila de inferencia idéntica. Laguna S usó herramientas nativas de OpenRouter; ThinkingCap usó herramientas nativas de vLLM local; Gemma usó el modo heredado de compatibilidad de llamada de texto del harness. La latencia y la economía son por tanto observaciones de despliegue, no comparaciones de hardware controladas. Laguna sigue teniendo una ventaja de despliegue para quien quiera una API alojada casi gratis sin mantener una GPU local.

## Conclusión

Poolside Laguna S 2.1 no reprodujo su ventaja en los benchmarks de programación en la prueba congelada de planner de navegador de WebBrain. La fila predeterminada queda en un 65% de alineación con Sonnet. Solicitar razonamiento alto eleva la segunda muestra al 71%, cerca del 73% de Tencent Hy3 pero aún por debajo de Hy3 y MiniMax M3 —y con solo 78 llamadas a herramientas parseadas.

Siguen siendo un lanzamiento significativo. Laguna S corrige los nombres de función malformados de XS, eleva las coincidencias exactas de 6 a 15, se mantiene en una mediana de 1.04–1.52 segundos, cuesta menos de tres centavos por replay pagado de 100 casos y puede desplegarse desde pesos descargables. Para un agente de programación, o un planner de texto emparejado con un modelo de visión separado, esa combinación es convincente.

Para la lista corta del planner predeterminado de WebBrain, sin embargo, la respuesta sigue siendo no —todavía no. El resultado de la solicitud alta es lo bastante alentador para mantener a Laguna S en la conversación, pero 22 salidas sin herramienta son demasiadas para un enrutador de acciones predeterminado. Las cifras oficiales de programación son fuertes en su dominio; no son prueba de que Laguna S supere a Hy3, MiniMax M3, ThinkingCap 27B o Gemma 4 31B QAT en el enrutamiento de primera acción de navegador. Y sin visión, sigue siendo un componente de un agente de navegador en lugar de toda la pila de modelos.

Tags: #Poolside #LagunaS #OpenRouter #TencentHy3 #MiniMaxM3 #Inkling #OpenWeights #ToolCalling #BrowserAgent #WebBrain
