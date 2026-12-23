---
title: >
  Qwen3.8 Flash vs GLM-5.3 Flash: la gama multimodal económica acaba de reiniciarse
slug: qwen38-flash-vs-glm53-flash
sortOrder: -270
date: 2026-08-27
readTime: 9 min read
description: >
  Probamos Qwen3.8 Flash y GLM-5.3 Flash en 400 casos del agente de navegador de WebBrain. Ambos son enormes MoE multimodales con rutas activas pequeñas, contexto de un millón de tokens y precios de lista casi idénticos. Qwen gana en visión; GLM gana en coste bajo un descuento temporal de lanzamiento.
excerpt: >
  Qwen3.8 Flash alcanza 79 aprobaciones estrictas de visión y una mediana de 2.55 segundos en el planificador. GLM-5.3 Flash se queda en 76 aprobaciones de visión, sigue con más frecuencia la primera ruta canónica y cuesta la mitad solo mientras dure su promoción de lanzamiento del 50%.
titleTag: >
  Qwen3.8 Flash vs GLM-5.3 Flash benchmark de navegador - Blog de WebBrain
ogTitle: >
  Qwen3.8 Flash vs GLM-5.3 Flash: 400 pruebas del agente de navegador
ogDescription: >
  Dos nuevos MoE multimodales, 400 casos de WebBrain, cero errores finales. Qwen gana en calidad de visión y velocidad de texto; GLM gana en coste promocional y latencia de visión.
twitterTitle: >
  Qwen3.8 Flash vs GLM-5.3 Flash: la gama económica acaba de reiniciarse
twitterDescription: >
  Qwen: 79/100 en visión y mediana de 2.55s en el planificador. GLM: 76/100 en visión y una ventaja temporal de precio del 50%. Arquitectura, precios y resultados completos de WebBrain.
keywords:
  - Qwen3.8 Flash
  - GLM-5.3 Flash
  - OpenRouter
  - multimodal model benchmark
  - browser agent
  - mixture of experts
  - vision language model
  - tool calling
  - cheap AI API
  - WebBrain
tags:
  - Qwen 3.8 Flash
  - GLM-5.3 Flash
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Dos lanzamientos que llegaron en cuestión de horas hicieron parecer anticuada la vieja lista de multimodales económicos.** Qwen3.8 Flash y GLM-5.3 Flash no son modelos pequeños. Son sistemas dispersos enormes que ejecutan solo una pequeña fracción de sus pesos para cada token, aceptan texto, imágenes y vídeo, y exponen ventanas de contexto de aproximadamente un millón de tokens. En OpenRouter sus precios normales por token son casi idénticos. Enviamos ambos por la suite de planificador de texto de 100 casos y la suite de visión de producción de 100 casos de WebBrain: **400 resultados de casos finales, cero errores**. Qwen ganó en calidad de visión y velocidad de texto. GLM siguió nuestra pista canónica de primera acción con más frecuencia, respondió a las capturas de pantalla más rápido y fue más barato solo porque su precio de lanzamiento está temporalmente reducido a la mitad.
---

## El veredicto breve

Ambos son backends de un solo modelo creíbles para un agente de navegador. Ninguno se comporta como un checkpoint de saldo.

| Modelo | Planificador de texto | Visión de navegador | Mejor razón para elegirlo |
| --- | --- | --- | --- |
| **Qwen3.8 Flash** | 97 llamadas a herramientas + 3 respuestas finales en prosa; mediana de 2.55s | **79 aprobaciones estrictas**, **94.8%** de rúbrica media | Mejor visión global y planificación de texto mucho más rápida |
| **GLM-5.3 Flash** | **100 llamadas a herramientas**; más primeras rutas canónicas | 76 aprobaciones estrictas, 93.8% de rúbrica media; **mediana de 5.49s** | Capturas más rápidas y precio promocional excepcional |

La palabra importante sobre el precio es **promocional**. El 27 de agosto de 2026, [OpenRouter listó GLM-5.3 Flash](https://openrouter.ai/z-ai/glm-5.3-flash) a **$0.075 por millón de tokens de entrada y $0.25 por millón de tokens de salida**. Es un descuento temporal del 50% programado hasta el 9 de septiembre de 2026. Su precio de lista previsto es $0.15/$0.50, casi lo mismo que [Qwen3.8 Flash](https://openrouter.ai/qwen/qwen3.8-flash) a $0.16/$0.47.

Así que GLM no es fundamentalmente un modelo de mitad de precio junto a Qwen. Es un modelo de precio similar que ahora lleva una pegatina de lanzamiento de mitad de precio.

## Dos maneras distintas de abaratar un modelo gigante

"Flash" solía implicar un checkpoint denso pequeño o un hermano destilado agresivamente. Estos dos lanzamientos toman una ruta más interesante: mantener un gran conjunto de capacidad y luego hacer que el cómputo activo por token sea mucho menor.

| Modelo | Arquitectura de lenguaje divulgada | Activo por token | Capas | Diseño de contexto largo | Contexto en OpenRouter |
| --- | --- | ---: | ---: | --- | ---: |
| Qwen3.8 Flash | Modelo principal de 125B, más incrustaciones n-gram de 51B y un cabezal de predicción multi-token de 4B | **6B** | 48 | Gated DeltaNet + Qwen Sparse Attention | 1,000,000 |
| GLM-5.3 Flash | MoE disperso de 320B | **18B** | 45 | atención lineal + atención dispersa + IndexPool | 1,310,720 anunciados; la ruta del proveedor llega a cerca de 1M |

Esos totales requieren contexto. “6B activos” no significa que Qwen sea una descarga de 6B, y “18B activos” no convierten a GLM en un checkpoint de tamaño de consumo de 18B. Los pesos siguen siendo grandes. Lo que se vuelve pequeño es la **ruta caliente**: los parámetros y el trabajo de atención que se tocan al generar cada token. Eso es lo que hace barata la inferencia alojada y lo que hace interesante el despliegue local no convencional: descargar la capacidad fría manteniendo rápida la ruta activa.

### Qwen: 6B activos, con la memoria sacada de la ruta caliente

La ruta de producción `qwen/qwen3.8-flash` se basa en la versión abierta [Qwen3.8-Flash-Next](https://huggingface.co/Qwen/Qwen3.8-Flash-Next), con funciones de producción como un contexto predeterminado de 1M y herramientas integradas. Qwen llama a Flash-Next una vista previa temprana de la arquitectura detrás de Qwen4.

Sus 48 capas repiten un patrón 3:1: tres capas Gated DeltaNet seguidas de una capa Qwen Sparse Attention, con bloques MoE después de ambas. DeltaNet comprime el historial en curso en un estado de tamaño fijo; la atención dispersa recupera periódicamente información precisa del contexto más amplio. Solo 6B de los parámetros del modelo principal de 125B se activan por token.

La idea más extraña es la **tabla de incrustaciones n-gram de 51B parámetros** adicional. Qwen almacena patrones útiles de frases cortas en una gran estructura de búsqueda que es barata de indexar y más fácil de descargar que el cómputo normal de un transformer. La capacidad crece sin forzar que cada parámetro pase por el acelerador en cada token. Este no es un modelo pequeño. Es un modelo grande diseñado para que la mayor parte de su tamaño esté computacionalmente en silencio.

### GLM: una ruta activa mayor, pero la mitad de capas que su ancestro

[GLM-5.3 Flash](https://huggingface.co/zai-org/GLM-5.3-Flash) es el primer modelo nativamente multimodal de la familia GLM-5. Tiene 320B parámetros totales, 18B activos por token y 45 capas. Z.ai lo compara con GLM-4.5: 355B totales, 32B activos y 92 capas: capacidad almacenada similar, casi la mitad de parámetros activos y aproximadamente la mitad de profundidad.

GLM también mezcla atención lineal y dispersa. La atención lineal mantiene el estado local de forma barata; la atención dispersa alcanza hacia atrás para el contexto global. IndexPool reduce la memoria y la latencia del propio indexador disperso agrupando sus claves, mientras que Manifold-Constrained Hyper-Connections ensanchan la ruta residual sin pagar la penalización de escalado habitual. [Z.ai informa](https://z.ai/blog/glm-5.3-flash) de 3× menos cómputo de atención y una caché KV media 4.4× menor que GLM-5.3 completo.

Ambas arquitecturas llegan a la misma propuesta de producto: mantener suficiente capacidad total para la codificación moderna, el trabajo de agentes y el visual, pero dejar de pagar precios de modelo denso por usarla.

## Precios de OpenRouter: casi iguales tras la oferta

OpenRouter fija precios por millón de tokens el 27 de agosto:

| Modelo | Entrada ahora | Salida ahora | Lectura de caché ahora | Entrada normal/de lista | Salida normal/de lista |
| --- | ---: | ---: | ---: | ---: | ---: |
| `z-ai/glm-5.3-flash` | **$0.075** | **$0.25** | $0.015 | $0.15 | $0.50 |
| `qwen/qwen3.8-flash` | $0.16 | $0.47 | $0.016 | $0.16 | $0.47 |

A precio de lista, la entrada de GLM es un seis por ciento más barata y la salida un seis por ciento más cara. Para la mayoría de cargas de trabajo reales, es la misma banda de precio. La brecha actual de dos a uno es una promoción de lanzamiento, no una ley arquitectónica; las decisiones de presupuesto tomadas desde la columna con descuento deben incluir una fecha de caducidad.

Nuestras ejecuciones también muestran por qué las tarifas de lista no son toda la factura. Ambas ejecuciones de texto informaron más de 2.4M de tokens de prompt cacheados porque el prompt del sistema de WebBrain y los esquemas de herramientas se repiten. Qwen emitió menos tokens de finalización del planificador de texto, mientras que las dos ejecuciones de visión emitieron casi exactamente el mismo número. La mezcla exacta de la carga de trabajo decide cuál de los precios de lista casi idénticos es más barato.

## Qué ejecutamos

Ambos IDs de modelo se sirvieron mediante la misma cuenta de OpenRouter el 27 de agosto de 2026.

La **ejecución LLM normal** usó el corpus de primera acción en Chrome de 100 casos de WebBrain en el nivel Full: prompts Act/Ask actuales, esquemas de herramientas nativos compatibles con OpenAI, temperatura 0.15 y sin anulación de esfuerzo de razonamiento. Captura una respuesta y no ejecuta la herramienta. El `idealFirstToolCall` canónico es una pista de enrutamiento determinista, no una calificación de éxito de extremo a extremo; un modelo que lee con seguridad el árbol de accesibilidad antes de hacer clic puede perder la pista y aun así terminar correctamente la tarea en vivo.

La **ejecución de visión** usó las 100 capturas de navegador de WebBrain y el contrato exacto de visión de producción: el prompt de seis secciones enviado, temperatura 0, máximo de 800 tokens, comprobaciones de hechos ponderadas y filtrado de hechos críticos. Una aprobación estricta requiere suficiente evidencia ponderada y todos los hechos críticos.

Dos solicitudes de texto de Qwen y dos de visión de Qwen alcanzaron límites de frecuencia transitorios 429 aguas arriba. Las cuatro tuvieron éxito al reintentar. Cada archivo de caso final está completo y ninguna clave de API se almacenó en los resultados.

No incluimos la suite separada de recuperación multi-turno de 100 casos en esta pasada.

## Visión: Qwen gana por tres, GLM gana el reloj

| Modelo | Aprobaciones estrictas | Rúbrica media | Mediana | p95 | Tokens de salida | Coste observado |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Qwen3.8 Flash** | **79 / 100** | **94.8%** | 8.42s | 13.43s | 45.3K | $0.041 |
| **GLM-5.3 Flash** | 76 / 100 | 93.8% | **5.49s** | **8.92s** | 45.1K | **$0.021 promo** / ~$0.042 lista |

La ventaja de calidad de Qwen es real pero estrecha: tres aprobaciones estrictas y algo menos de un punto de rúbrica. La ventaja de latencia de GLM es mayor. Respondió a una captura de pantalla unos tres segundos antes en la mediana y mantuvo su p95 por debajo de la mediana de Qwen más medio segundo.

La curva de dificultad muestra de dónde viene la diferencia de tres aprobaciones:

| Banda de dificultad | Qwen3.8 Flash | GLM-5.3 Flash |
| --- | ---: | ---: |
| Fácil | 70% | **80%** |
| Básico | **85%** | 70% |
| Intermedio | 85% | 85% |
| Avanzado | 80% | 80% |
| Exigente | **75%** | 65% |

Qwen es más fuerte en el extremo difícil y mucho mejor en pantallas de autenticación: 5/5 aprobaciones estrictas frente a 2/5 de GLM. GLM gana en comprensión de fotos 5/5 a 4/5, OCR multilingüe 3/5 a 2/5 y resultados de búsqueda 5/5 a 4/5.

Su solapamiento es revelador. Ambos aprueban 72 casos. Qwen aprueba siete solo; GLM aprueba cuatro solo; ambos fallan 17. Los puntos ciegos compartidos son los mismos que han sobrevivido a varias generaciones de modelos: **ambos obtienen 0/5 en superposiciones modales y 1/5 en validación de formularios**. Más parámetros y atención más nueva no arreglan automáticamente un pequeño error en línea asociado al campo equivocado o un diálogo cuyo bloqueador debe describirse con precisión.

## Planificación de texto: Qwen es más rápido, GLM sigue la pista con más frecuencia

| Modelo | Llamadas a herramientas | Nombre ideal o respuesta final | Ideal exacto | Árbol primero | Mediana | p95 | Coste observado |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **GLM-5.3 Flash** | **100** | **41** | **13** | 48 | 7.24s | 16.49s | **$0.045 promo** / ~$0.089 lista |
| **Qwen3.8 Flash** | 97 + 3 prosa final | 36 | 12 | 54 | **2.55s** | **11.54s** | $0.057 |

Las tres respuestas en prosa de Qwen fueron preguntas de conocimiento donde la acción final esperada era `done`; tratarlas como respuestas finales aceptables le da 36 resultados de nombre ideal o final. GLM emite una herramienta estructurada en cada caso y alcanza 41 nombres de herramientas canónicos.

Los totales exactos bajos requieren la misma cautela que todos nuestros artículos de primera acción. Muchos fallos son diferencias inofensivas de argumentos, como una barra final, un límite de lectura explícito o una codificación URL equivalente. Más importante aún, ambos modelos a menudo eligen `get_accessibility_tree` donde la pista determinista espera un clic inmediato. GLM lo hace 48 veces y Qwen 54. En un bucle de navegador en vivo, leer antes de actuar suele ser prudente; este banco de pruebas mide la conformidad de despacho, no la finalización de la tarea.

La distinción operativa más limpia es la velocidad. La mediana de 2.55 segundos de Qwen es excelente para un modelo multimodal de 6B activos que carga con el prompt y el conjunto de herramientas completos de WebBrain. GLM es más del doble de lento en texto, aunque es sustancialmente más rápido en la ruta de capturas que probamos. La programación del proveedor, el preprocesamiento de visión, el comportamiento de la caché y la arquitectura del modelo contribuyen todos; “Flash” no es una clase de latencia universal.

## La vieja lista económica de Qwen está obsoleta

Hace cinco días, nuestra [comparación de presupuestos Qwen de seis modelos](/blog/qwen-budget-vision-openrouter) terminó con Qwen3-VL-32B Instruct en 69 aprobaciones estrictas y Qwen3-VL-30B-A3B Instruct en 68. Esos fueron buenos resultados. Ya los han superado dos modelos de propósito general que también manejan planificación de texto seria, contexto de un millón de tokens, entrada de imágenes y entrada de vídeo.

| Modelo | Aprobaciones de visión | Rúbrica media | Latencia media | Coste / 100 casos de visión |
| --- | ---: | ---: | ---: | ---: |
| **Qwen3.8 Flash** | **79** | **94.8%** | 8.8s | $0.041 |
| **GLM-5.3 Flash** | 76 | 93.8% | 5.9s | **$0.021 promo** / ~$0.042 lista |
| Muse Glimmer 30B | 73 | 93.3% | 16.1s | $0.098 |
| Qwen3-VL-32B Instruct | 69 | 91.9% | 4.6s | $0.022 |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2s** | $0.024 |

Al precio promocional actual de GLM, el modelo 320B-A18B más nuevo es **más barato por token que todas las rutas de Qwen en esa vieja tabla de presupuesto**, y supera su mejor puntuación de aprobaciones estrictas en siete. Qwen3.8 Flash cuesta unos dos centavos más por 100 capturas que los viejos especialistas instruct, pero compra diez aprobaciones extra sobre el líder de 32B y sustituye una decisión de compra solo de visión por un generalista multimodal moderno.

Ya no hay una buena razón para acudir primero a las rutas arcaicas Qwen3-VL de presupuesto en OpenRouter. Las excepciones son estrechas y medibles: Qwen3-VL-30B-A3B sigue siendo el ganador en latencia con 2.2 segundos, y Qwen3-VL-32B sigue siendo la opción de dos centavos absoluta. Si esos últimos milisegundos o centavos son la restricción vinculante, consérvelos. Para un nuevo despliegue de agente de navegador de propósito general, la generación Flash actual le ofrece una superficie de capacidad mayor y una visión materialmente mejor sin salir de la gama económica.

## ¿A cuál deberías llamar?

- **Mejor predeterminado alojado único:** Qwen3.8 Flash. Gana en calidad de visión estricta, tiene el suelo más fuerte en casos exigentes y su mediana del planificador de texto es menos de la mitad que la de GLM.
- **Mejor valor durante la promoción de lanzamiento:** GLM-5.3 Flash. Va ligeramente por detrás en calidad de visión pero es más rápido en capturas, emite una herramienta en cada caso del planificador y actualmente cuesta la mitad de su tarifa de lista prevista.
- **Mejor elección tras la promoción:** trátalos como casi iguales en precio por token. Elija Qwen por tasa de acierto en visión y latencia de texto; elija GLM por latencia de capturas y una conformidad algo mejor de la primera ruta canónica.
- **Mejor configuración dividida de WebBrain hoy:** Qwen es el planificador de texto más rápido; GLM es la subllamada de visión más rápida. WebBrain puede configurar esos roles por separado si la latencia importa más que usar un solo ID de modelo en todas partes.

La lección más grande es arquitectónica. La métrica útil de modelo pequeño ya no es el número en el nombre del modelo. Qwen carga con más de cien mil millones de parámetros del modelo principal mientras activa seis mil millones. GLM almacena 320 mil millones mientras activa dieciocho. Ambos pueden ser mucho más capaces que los checkpoints económicos de 8B y 30B de ayer sin hacer que cada token generado recorra todo el modelo.

La gama económica no mejoró solo un poco. Se volvió mucho más grande, mucho más moderna y, en el caso temporal de GLM, incluso más barata.

## Resultados en bruto

```text
test/llm/results/2026-08-27-openrouter-full_chrome_qwen_qwen3.8-flash
test/llm/results/2026-08-27-openrouter-full_chrome_z-ai_glm-5.3-flash
test/vision/results/2026-08-27-openrouter-full_qwen_qwen3.8-flash_production
test/vision/results/2026-08-27-openrouter-full_z-ai_glm-5.3-flash_production
```

El banco de pruebas de referencia, las capturas de pantalla, las rúbricas y los archivos de resultados viven en [`test/llm`](https://github.com/webbrain-one/webbrain/tree/main/test/llm) y [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision).

Etiquetas: #Qwen38Flash #GLM53Flash #OpenRouter #MultimodalAI #MixtureOfExperts #VisionLanguageModel #ToolCalling #BrowserAgent #LocalAI #WebBrain
