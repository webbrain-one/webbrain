---
title: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision: ¿qué LLM local es mejor?
slug: qwen36-27b-vs-laguna-xs-21-vision
sortOrder: -160
date: 2026-08-05
readTime: 11 min read
description: >
  Qwen 3.6 27B y Laguna XS 2.1 toman rutas radicalmente distintas hacia la IA multimodal local. Comparamos sus arquitecturas, los resultados del planificador de WebBrain, los compromisos de hardware y el nuevo checkpoint experimental de visión de Laguna.
excerpt: >
  Qwen sigue siendo el modelo multimodal local más seguro y listo para ejecutar, pero el nuevo puente de visión MoonViT de Laguna XS 2.1 convierte al MoE de 3B activos de Poolside en un serio contendiente—y acerca mucho a los modelos de pesos abiertos estadounidenses y chinos a un cara a cara.
titleTag: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision - Blog de WebBrain
ogTitle: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision: ¿qué modelo local gana?
ogDescription: >
  Multimodalidad nativa densa frente a un MoE de 3B activos con un nuevo puente de visión MoonViT: arquitectura, datos del benchmark de WebBrain y el veredicto de despliegue local.
twitterTitle: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision
twitterDescription: >
  Qwen sigue siendo el VLM local más seguro hoy. El nuevo puente de visión de Laguna convierte al MoE estadounidense de 3B activos en un serio desafiante.
keywords:
  - WebBrain
  - Qwen 3.6 27B
  - Laguna XS 2.1
  - Laguna XS 2.1 Vision
  - Poolside
  - local LLM
  - local VLM
  - NVFP4
  - MoonViT
  - mixture of experts
  - open-weight AI
  - browser agent
tags:
  - Qwen 3.6 27B
  - Laguna XS 2.1
  - Laguna XS 2.1 Vision
  - Poolside
lede: >
  **Hasta ahora, Qwen 3.6 27B era la respuesta fácil.** Es denso, nativamente multimodal, cuantizable de forma realista para una RTX 5090, y ya se sirve con éxito en nuestra prueba local del planificador. Laguna XS 2.1 fue más rápido y barato en nuestra comparación alojada más reciente, pero el modelo upstream era solo de texto. El nuevo [Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) cambia la forma de esa decisión: Laguna es ahora un contendiente multimodal local real, aunque su paquete de visión sigue siendo experimental y aún no es una versión de servicio lista para usar.
---

## La respuesta corta

Si quieres un modelo local probado para texto, capturas de pantalla y vídeo **hoy**, elige [Qwen 3.6 27B](https://huggingface.co/Qwen/Qwen3.6-27B). Tiene integración multimodal nativa, instrucciones de servicio maduras y una ruta NVFP4 práctica para una RTX 5090 de 32GB.

Si te importan sobre todo la velocidad, la eficiencia agéntica y el potencial de un modelo de código de pesos abiertos estadounidense al que ahora se le puede dar vista, [Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) es de repente un contendiente fuerte. Su arquitectura MoE es una gran ventaja: el modelo almacena 33B parámetros pero activa solo 3B por token, así que puede usar mucha menos computación por token que el Qwen denso. Nuestro benchmark de texto con la misma carga ya puso a Laguna por delante en consenso de pares de acción exacta, latencia mediana y coste de replay alojado.

Pero este no es un nuevo benchmark de visión. Nuestra fila medida de Laguna fue **sin visión**: la ruta de OpenRouter probada aceptaba solo texto, y la suite no envió imágenes a ningún modelo. El nuevo checkpoint cambia la superficie de capacidades de Laguna, no las puntuaciones históricas. La inferencia de imagen de extremo a extremo y la equivalencia NVFP4 del paquete de visión también siguen pendientes.

Por lo tanto, nuestro veredicto es:

- **Mejor modelo multimodal local listo para usar:** Qwen 3.6 27B.
- **Mejor arquitectura para el potencial de velocidad bruta:** Laguna XS 2.1 Vision.
- **Posible ganador tras la validación de servicio y de agente visual:** genuinamente abierto.

## Dos arquitecturas muy distintas

Estos modelos ocupan una conversación de despliegue local similar, pero no gastan la computación de la misma manera.

| | Qwen 3.6 27B | Laguna XS 2.1 Vision NVFP4 |
| --- | --- | --- |
| Columna vertebral de lenguaje | Transformador híbrido denso | Transformador de mezcla de expertos |
| Parámetros totales / activos | 27B / 27B | 33B / 3B por token |
| Profundidad de lenguaje | 64 capas | 40 capas |
| Tamaño oculto | 5,120 | 2,048 |
| Mezcla de secuencia | Tres capas de atención lineal Gated DeltaNet por cada capa de atención completa | Tres capas de atención de ventana deslizante de 512 tokens por cada capa de atención global |
| Distribución de expertos | Ninguna; cada parámetro de lenguaje forma parte del modelo denso | 256 expertos enrutados más un experto compartido; se seleccionan ocho expertos enrutados por token |
| Contexto nativo | 262,144 tokens | 262,144 tokens |
| Ruta de visión | Codificador de visión Qwen integrado de 27 capas y 1,152 dimensiones | Torre MoonViT congelada de 27 capas y 1,152 dimensiones de Kimi K2.6 más un proyector PatchMerger entrenado |
| Puente de visión a lenguaje | Integrado en la arquitectura de generación condicional liberada de Qwen | 30,679,808 parámetros BF16 recién entrenados que mapean características visuales fusionadas de 4,608 dimensiones al espacio de tokens de 2,048 dimensiones de Laguna |
| Superficie de entrada liberada | Texto, imagen y vídeo | Paquete experimental de imagen-texto; integración de servicio y validación final de imagen pendientes |
| Forma de licencia | Apache 2.0 | Columna vertebral OpenMDW-1.1 más términos Modified MIT de Kimi K2.6 para la torre de visión |

La [tarjeta del modelo Qwen](https://huggingface.co/Qwen/Qwen3.6-27B) describe un modelo de lenguaje denso de 27B con 64 capas. Su patrón repetitivo es tres capas Gated DeltaNet seguidas de una capa de atención completa con compuerta. Ese híbrido recorta el coste del procesamiento de secuencias largas sin enrutar tokens a través de distintos expertos feed-forward. Cada token sigue usando la columna vertebral densa de 27B.

La multimodalidad de Qwen forma parte de la arquitectura del modelo liberado. Su codificador de visión de 27 capas usa estados ocultos de 1,152 dimensiones, parches de 16 píxeles, fusión espacial 2x2 y una salida de 5,120 dimensiones que coincide con la columna vertebral de lenguaje. Los IDs de tokens de imagen y vídeo, el comportamiento del procesador y los ejemplos de servicio ya están conectados en el checkpoint.

[Laguna XS 2.1 de Poolside](https://huggingface.co/poolside/Laguna-XS-2.1) ataca la eficiencia desde la otra dirección. Almacena 33B parámetros totales pero activa solo 3B por token. Treinta de sus 40 capas usan una ventana deslizante de 512 tokens; diez usan atención global. Sus 256 expertos enrutados dan al modelo mucha más especialización almacenada de la que sugiere su computación activa.

**Ese diseño MoE es un punto a favor, sobre todo para la velocidad.** Qwen debe ejecutar su columna vertebral densa de 27B para cada token; Laguna enruta cada token a través de un subconjunto pequeño de expertos y activa solo 3B parámetros. Con un motor de servicio que tenga enrutamiento y kernels MoE eficientes, Laguna debería necesitar mucha menos computación de modelo de lenguaje por token generado y puede ofrecer menor latencia o mayor rendimiento. Nuestra medición alojada es coherente con esa ventaja arquitectónica: Laguna alcanzó una mediana de 1.15 segundos frente a los 2.23 segundos de Qwen, con un p95 mucho más ajustado.

Esos números de latencia provinieron de rutas en la nube, no de la misma GPU física. A nuestro juicio, la diferencia podría ser aún mayor en una sola RTX 5090 una vez que Laguna tenga un runtime local optimizado: Qwen tiene que ejecutar un modelo de lenguaje denso de 27B para cada token generado, mientras que el enrutador de Laguna activa aproximadamente 3B. Un cara a cara local también eliminaría la programación, la agrupación por lotes, la red y las diferencias de ruta del proveedor de la nube. Eso es una expectativa arquitectónica, no un resultado que hayamos medido todavía; el paquete Laguna Vision aún necesita su ruta de servicio de extremo a extremo en la 5090.

El nuevo checkpoint de visión de WebBrain deja esa columna vertebral de Laguna congelada. También congela una torre MoonViT de 27 capas de [Kimi K2.6 de Moonshot AI](https://huggingface.co/moonshotai/Kimi-K2.6). El único componente recién entrenado es un proyector de 30.68M parámetros: normalización de capas, una fusión de parches 2x2 y luego dos transformaciones lineales con GELU para convertir las características de MoonViT en tokens de Laguna. El proyector se entrenó con 100,000 ejemplos, con hasta 512 tokens de imagen fusionados dentro de secuencias de entrenamiento de 2,048 tokens.

Esa distinción importa. Qwen es una liberación multimodal integrada. Laguna Vision es un injerto modular: una columna vertebral de texto estadounidense eficiente, una torre de visión china y un puente compacto entrenado por WebBrain entre ambos.

## Lo que realmente dice el benchmark de WebBrain

Nuestro [benchmark de la frontera de modelos abiertos entre EE. UU. y China](/blog/american-chinese-open-model-frontier-gap-benchmark) envió los mismos 100 casos de primera acción de WebBrain a trece rutas de OpenRouter. La puntuación principal comparó la acción normalizada de cada modelo con los doce pares; ningún modelo de referencia único actuó como juez.

Aquí están las filas directamente comparables de Qwen y Laguna:

| Métrica | Laguna XS 2.1 | Qwen 3.6 27B |
| --- | ---: | ---: |
| Consenso de pares de acción exacta | **41.3%** | 38.1% |
| Consenso de pares de nombre de herramienta | 73.5% | **74.3%** |
| Llamadas válidas de esquema / emitidas | **88 / 89** | 83 / 92 |
| Elecciones ideales de nombre de herramienta | 31 | **36** |
| Acciones ideales exactas | 5 | **17** |
| Latencia mediana | **1.15s** | 2.23s |
| Latencia p95 | **2.15s** | 19.36s |
| Coste de replay de 100 llamadas observado | **$0.073** | $0.670 |
| Entradas en la ruta probada | **Solo texto** | Texto, imagen, vídeo |

Esta es una decisión dividida.

Laguna fue más rápido, más barato, más fiable en esquema y tres puestos más alto en el consenso de acción exacta: séptimo frente a noveno. Qwen eligió la herramienta ideal del benchmark con más frecuencia y produjo más acciones ideales exactas. Qwen también tuvo nueve llamadas no válidas de esquema, en su mayoría filtros de accesibilidad mal formados, mientras que Laguna tuvo un argumento `press_keys` no válido.

La tabla puede en realidad subestimar la ventaja de velocidad local de Laguna. Compara dos rutas en la nube alojadas de forma independiente, así que no puede aislar la arquitectura de la infraestructura del proveedor. En un hardware RTX 5090 idéntico con kernels NVFP4 igual de maduros, esperaríamos que el MoE de 3B activos de Laguna se separara aún más del Qwen denso de 27B en la velocidad de generación de tokens. La calificación necesaria es igual de importante: la ruta local de Qwen ya funciona, mientras que esa medición de Laguna no se ha ejecutado.

Nuestra prueba anterior de Laguna con referencia Sonnet congelada fue más negativa: 65% de alineación con Sonnet en todos los casos, seis primeras acciones exactas y tres nombres de herramienta mal formados. Ese veredicto fue justo para esa ruta y ese arnés, pero nunca fue un resultado de visión. El modelo Laguna upstream era de texto a texto, el endpoint no exponía entrada de imagen y la prueba de primera acción no medía la comprensión de capturas de pantalla. La reejecución más reciente de trece modelos también siguió siendo solo de texto para Laguna, pero su resultado de consenso de pares mostró que el modelo era más competitivo de lo que sugería el encuadre original de una sola referencia.

Así que la lectura justa no es "Laguna venció a Qwen." Es esta: **la columna vertebral de texto de Laguna ya tenía suficiente calidad y eficiencia de planificador como para pertenecer a la conversación, mientras que Qwen conservó el paquete multimodal más maduro y más preciso.** Añadir una ruta de visión elimina el mayor punto en contra estructural de Laguna.

## Por qué el checkpoint de visión lo cambia todo

Un agente de navegador no puede vivir solo de texto. Los árboles de accesibilidad y el texto de página extraído pasan por alto lienzos, gráficos, estados de error visuales, controles seleccionados, relaciones de diseño e interfaces con semántica deficiente. Una ruta Laguna solo de texto podía ser un planificador eficiente, pero no podía ser el único modelo local de WebBrain.

[Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) cambia esa ecuación de producto. El repositorio ahora contiene:

- la columna vertebral exacta fijada de Poolside Laguna XS 2.1 NVFP4;
- una torre de visión MoonViT congelada de 416.9M parámetros;
- el proyector PatchMerger final de 30.68M parámetros entrenado con 100,000 ejemplos;
- huellas y procedencia legible por máquina para los artefactos empaquetados.

En términos arquitectónicos, el puente que faltaba ahora existe. Laguna ya no queda descalificado de la lista corta de modelos locales multimodales simplemente porque el checkpoint upstream no puede ver.

Eso **no** significa que el trabajo esté terminado. La tarjeta del modelo no publica a propósito un comando de servicio todavía. La configuración multimodal, la integración del procesador y del servicio, la equivalencia NVFP4, la carga en una sola GPU y la validación final de la inferencia de imagen siguen abiertas. La receta de servicio objetivo es actualmente una configuración Blackwell RTX PRO 6000 96GB, no la ruta de estación de trabajo de Qwen de 32GB ya demostrada. El OCR fino, los controles pequeños, la localización GUI y la calibración de alucinaciones también necesitan una evaluación más amplia.

"Lo cambia todo" significa por lo tanto que **Laguna ha pasado de estar estructuralmente incompleto a ser técnicamente plausible como modelo de navegador completo**. No significa que un checkpoint de desarrollo no validado ya haya derrotado a Qwen.

## ¿Cuál deberías ejecutar?

| Tu prioridad | Mejor opción ahora | Por qué |
| --- | --- | --- |
| Un modelo multimodal privado en una RTX 5090 | **Qwen 3.6 27B NVFP4** | Ruta de servicio local probada, soporte nativo de imagen/vídeo y una mediana de 1.76s en nuestra prueba anterior del planificador local |
| La mayor velocidad de tokens esperada en la misma RTX 5090 | **Laguna XS 2.1 Vision, una vez optimizado** | Solo 3B parámetros de lenguaje activos por token; probable que amplíe la ventaja de velocidad en la nube, pero aún no medido localmente |
| La menor computación activa para texto y código | **Laguna XS 2.1** | Solo 3B de 33B parámetros activos por token; cuantizaciones upstream y una ruta documentada de 36GB en Mac |
| Visión de navegador local experimental en hardware Blackwell más grande | **Laguna XS 2.1 Vision NVFP4** | Columna vertebral agéntica eficiente más la vista MoonViT, si puedes ayudar a terminar y validar la integración de servicio |
| Comprensión visual y de vídeo madura | **Qwen 3.6 27B** | La multimodalidad es nativa, está documentada y la evaluó Qwen en tareas de imagen, espacial, documento, agente visual y vídeo |
| La mejor eficiencia de texto alojado de WebBrain medida | **Laguna XS 2.1** | Mayor consenso de acción exacta, menor latencia mediana y p95, y menor coste de replay observado en la ejecución con la misma carga |
| La mejor precisión de acción ideal de WebBrain entre los dos | **Qwen 3.6 27B** | 36 nombres de herramienta ideales y 17 ideales exactos frente a los 31 y 5 de Laguna |

La distinción de hardware importa. Un MoE de 3B activos no significa que solo haya que almacenar 3B parámetros. Laguna sigue llevando una columna vertebral de 33B, y la torre de visión, el proyector, la caché KV, el motor de servicio y la longitud de contexto consumen memoria. Pero una vez que el paquete está residente, el bajo recuento de parámetros activos es una ventaja real de computación y velocidad. La cuantización y el diseño de runtime consciente de MoE determinan cuánto de esa ventaja teórica aparece en una máquina concreta.

## Los pesos abiertos de EE. UU. y China están casi cara a cara

El panorama geopolítico ha cambiado rápido. En nuestro benchmark de trece modelos, los modelos de pesos abiertos chinos aún mantenían los dos primeros puestos y seis de los nueve primeros. Qwen siguió siendo nuestra mejor recomendación de una sola RTX 5090 porque combinaba propiedad, multimodalidad y despliegue práctico mejor que cualquier otra cosa del conjunto.

Laguna XS 2.1 redujo el lado estadounidense de la brecha incluso antes de la visión: un modelo de 33B/3B activos se colocó séptimo, respondió en 1.15 segundos en la mediana y costó siete centavos el replay. Dar a esa columna vertebral una ruta creíble hacia la comprensión visual hace del modelo de Poolside un competidor real, no un especialista solo de texto ingenioso.

Los modelos de pesos abiertos estadounidenses y chinos están ahora casi cara a cara en la conversación del agente local: Qwen lidera en madurez multimodal integrada y preparación para GPU de consumo; Laguna desafía en eficiencia de computación activa, latencia, coste alojado y especialización agéntica. Si el paquete de visión de Laguna pasa sus puertas restantes de servicio y calidad visual, la elección se reducirá a la carga de trabajo y el hardware en lugar de una brecha de capacidad categórica.

También hay una complicación útil: Laguna Vision en sí cruza la frontera nacional. Poolside aporta la columna vertebral de lenguaje estadounidense, Moonshot aporta la torre MoonViT china y WebBrain aporta el proyector y el empaquetado. El progreso de pesos abiertos se vuelve competitivo y colaborativo al mismo tiempo.

## Conclusión

**Qwen 3.6 27B sigue siendo mejor para la mayoría de las personas hoy.** Es el modelo a elegir cuando quieres un VLM local probado e integrado en una GPU de clase 32GB y no puedes dedicar tiempo a terminar una pila de servicio.

**Laguna XS 2.1 es ahora un contendiente genuinamente fuerte.** Su arquitectura MoE no es meramente un truco de tamaño: activar 3B en lugar de 27B parámetros de lenguaje le da una ruta real para superar a Qwen en latencia y rendimiento. Su fila de planificador con la misma carga ya era más rápida y barata que la de Qwen, y el nuevo proyector MoonViT elimina la mayor razón por la que antes no podíamos recomendarlo como modelo de navegador completo.

La siguiente prueba decisiva ya no es otra reejecución de primera acción solo de texto. Es un benchmark de agente visual controlado y de extremo a extremo sobre el paquete NVFP4 terminado: capturas de pantalla, OCR, gráficos, editores ricos, localización espacial, validez de llamadas a herramientas, latencia y memoria en hardware local real. Hasta entonces, Qwen gana la decisión de despliegue—pero Laguna ha hecho la carrera real.

Tags: #Qwen36 #LagunaXS #Poolside #MoonViT #NVFP4 #LocalLLM #LocalVLM #OpenWeights #BrowserAgent #WebBrain
