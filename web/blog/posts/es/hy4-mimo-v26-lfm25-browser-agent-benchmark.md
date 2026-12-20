---
title: HY4, MiMo V2.6 y Liquid LFM2.5: 600 pruebas de agentes de navegador
slug: hy4-mimo-v26-lfm25-browser-agent-benchmark
sortOrder: -350
date: 2026-10-14
readTime: 9 min read
description: Cuatro planificadores nuevos de OpenRouter y dos series de capturas de pantalla: HY4 Preview, MiMo V2.6 Pro y Flash, y Liquid LFM2.5. Entradas fijas, consenso de diecisiete modelos, latencia y coste medidos, y resultados brutos confirmados.
excerpt: MiMo Pro lidera los cuatro planificadores nuevos en consenso y elección de herramienta ideal. Flash alcanza 81 capturas aprobadas con una mediana de planificación de 1,20 segundos y una factura de un centavo. HY4 y Liquid quedan por detrás en coincidencia de acción exacta.
titleTag: Prueba de navegador HY4, MiMo V2.6 y Liquid LFM2.5 - Blog de WebBrain
ogTitle: HY4, MiMo V2.6 y Liquid LFM2.5: 600 pruebas de agentes de navegador
ogDescription: 400 casos de planificador y 200 capturas de pantalla, cero errores de API. Las mismas entradas archivadas, referencias históricas fechadas, facturas de uso reales y toda la evidencia bruta.
twitterTitle: HY4 vs MiMo V2.6 vs Liquid LFM2.5 en WebBrain
twitterDescription: Consenso de planificadores de diecisiete modelos más resultados de capturas de MiMo frente a Qwen3.8 y GLM-5.3 Flash. Calidad de la primera acción, visión, latencia y coste medidos por separado.
keywords:
  - Tencent HY4 Preview
  - MiMo V2.6 Pro
  - MiMo V2.6 Flash
  - Liquid LFM2.5-24B-A2B
  - OpenRouter
  - browser agent benchmark
  - tool calling
  - vision model
  - open weights
tags:
  - Tencent HY4 Preview
  - MiMo V2.6 Pro
  - MiMo V2.6 Flash
  - Liquid LFM2.5-24B-A2B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**MiMo-V2.6-Flash es el resultado de presupuesto más claro de este nuevo lote:** 81 aprobaciones estrictas de capturas, una **mediana de planificación de 1.20s** y una **factura de $0.0110 por 100 solicitudes de planificador**. Lo probamos junto con Tencent HY4 Preview, MiMo-V2.6-Pro y Liquid LFM2.5-24B-A2B: **400 casos nuevos de primera acción de planificador y 200 capturas de pantalla nuevas**, todos completados sin un error de API ni un reintento. Sus fortalezas distintas tienen más sentido cuando planificación, visión, latencia de servicio y coste se mantienen en columnas separadas.

**Pro lidera los planificadores nuevos en consenso y número de herramientas ideales; Flash gana el intercambio medido entre presupuesto y capturas.** HY4 emite las primeras llamadas más válidas según el esquema del grupo nuevo, mientras que Liquid despacha con rapidez desde un modelo mucho más pequeño. Ambos quedan por detrás del par MiMo en coincidencia de acción exacta, así que ninguno se convierte en un reemplazo automático de los planificadores históricos más fuertes en esta prueba.

## Cuatro modelos muy diferentes

Esta publicación amplía nuestra [prueba de planificadores frontera de Estados Unidos y China](/blog/american-chinese-open-model-frontier-gap-benchmark) y la [comparación Qwen3.8 Flash vs GLM-5.3 Flash](/blog/qwen38-flash-vs-glm53-flash). Las cuatro rutas nuevas de OpenRouter admiten herramientas nativas; solo el par MiMo acepta capturas de pantalla.

| Modelo | Total declarado / parámetros activos | Entradas en la ruta solicitada | Contexto anunciado |
| --- | --- | --- | ---: |
| Tencent HY4 Preview | backbone de 770B / 49B | Texto | 1,048,576 |
| MiMo-V2.6-Pro | 1.02T / 42B | Texto, imagen, vídeo, audio | Hasta 1,050,000 |
| MiMo-V2.6-Flash | 309B / 15B | Texto, imagen, vídeo, audio | Hasta 1,050,000 |
| Liquid LFM2.5-24B-A2B | 24B / unos 2B | Texto | 128,000 en esta ruta |

[La ficha de HY4 de Tencent](https://huggingface.co/tencent/Hy4-preview) describe un MoE de 78 capas con atención dispersa con puerta y reutilización de índices entre capas. Sus recuentos de backbone excluyen una capa aparte de predicción de multitokens de 10B. Tencent también señala el exceso de razonamiento y la sobreverificación como limitaciones de la versión preview. Una prueba de primera acción puede evaluar su despacho inicial, pero no puede establecer cuánto trabajo completa en una sesión larga.

Las fichas de [MiMo Pro](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Pro-RL) y [MiMo Flash](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Flash-RL) describen backbones de lenguaje dispersos, componentes visuales y de audio nativos y aprendizaje por refuerzo en dominios y entornos de agentes. Pro tiene mucha más capacidad almacenada. Eso no implica que deba ganar una prueba acotada de descripción de capturas ni responder más rápido a través de un proveedor concreto.

[El lanzamiento de Liquid del 13 de octubre](https://www.liquid.ai/blog/lfm2-5-24b-a2b) es un modelo de pesos abiertos más pequeño para agentes locales. Combina convoluciones cortas con puerta, atención de consultas agrupadas y expertos dispersos; a diferencia de su predecesor, es solo de razonamiento. Liquid anuncia un contexto de 131,072 para el checkpoint, mientras que este endpoint de OpenRouter lista 128,000. Probamos su ruta alojada, así que estas mediciones no son resultados de velocidad ni de memoria de un dispositivo local. Los recuentos activos describen el trabajo por token, no el total de pesos que hay que cargar.

## Igualar las entradas antes de comparar las puntuaciones

Los cuatro planificadores reproducen la fuente de nivel completo de agosto **`7182c21f`**: **100 casos de Chrome Act, 48 herramientas nativas, temperature 0.15 y max_tokens 4,096**. No aplicamos ninguna anulación de reasoning-effort, plegado de prompt ni sintaxis de compatibilidad. Solo cambia el ID de modelo solicitado. Los archivos nuevos guardan tanto la solicitud como la respuesta bruta de la API.

La auditoría sin conexión reproduce primero el consenso, las llamadas válidas según el esquema, la herramienta ideal y los recuentos de ideal exacto de los trece modelos originales a partir de **1,300 respuestas históricas**. Después añadimos estas cuatro series completas y recalificamos todo el **conjunto de diecisiete modelos**, con dieciséis pares y **1,600 comparaciones por modelo**. Los porcentajes antiguos de trece modelos no se copian sin cambios a la tabla nueva.

El consenso exacto compara la primera herramienta propuesta y sus argumentos tras ordenar recursivamente las claves del objeto. Los valores, los valores por defecto y los argumentos adicionales siguen siendo significativos. El consenso de herramientas ignora los argumentos. La validez del esquema y la acción ideal canónica archivada son comprobaciones distintas. Las respuestas sin herramienta pueden coincidir entre sí; el consenso mide la coincidencia, no la verdad de referencia. No se ejecuta ninguna herramienta de navegador.

**Solo los cuatro planificadores nuevos y las dos series de capturas de MiMo son inferencia del 14 de octubre.** Los pares de planificadores conservan los resultados del 2 de agosto, las referencias de capturas de Qwen/GLM conservan los resultados del 27 de agosto y la fila de capturas de Ling reutiliza su serie del 7 de octubre. Su infraestructura, precios, cachés y fechas de servicio difieren. Se omitieron los cuerpos antiguos de los planificadores; la reconstrucción de la fuente verifica la carga útil prevista coincidente sin demostrar la igualdad de bytes histórica completa. Las marcas de tiempo UTC sin procesar empiezan el 13 de octubre; la fecha local de la prueba es el 14 de octubre en Estambul.

## Calidad del planificador, velocidad y la factura real

Los rangos de abajo provienen de los diecisiete modelos; la tabla muestra las cuatro rutas nuevas y cinco referencias históricas útiles. El conjunto completo sigue en el informe guardado.

| Rango | Modelo | Consenso exacto | Consenso de herramientas | Válidas / emitidas | Herramienta ideal | Ideal exacto | Mediana | p95 | Coste / 100 |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | DeepSeek V4 Flash 0731 | 50.9% | 79.6% | 90 / 90 | 39 | 18 | 1.58s | 5.24s | $0.0504 |
| 2 | Tencent HY3 | 47.4% | 77.8% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.2459 |
| 3 | MiMo-V2.6-Pro | 43.6% | 78.6% | 95 / 95 | 44 | 16 | 6.12s | 46.68s | $0.1246 |
| 6 | GLM-5.2 | 42.8% | 75.9% | 86 / 89 | 39 | 20 | 1.73s | 4.44s | $0.5452 |
| 7 | MiMo-V2.6-Flash | 41.9% | 73.0% | 96 / 97 | 37 | 17 | 1.20s | 4.26s | $0.0110 |
| 9 | MiniMax M3 | 40.6% | 74.6% | 86 / 89 | 33 | 17 | 2.86s | 7.34s | $0.5038 |
| 10 | Poolside Laguna XS 2.1 | 39.6% | 73.2% | 88 / 89 | 31 | 5 | 1.15s | 2.15s | $0.0729 |
| 14 | Tencent HY4 Preview | 27.5% | 78.6% | 98 / 98 | 36 | 16 | 5.81s | 11.64s | $0.2961 |
| 15 | Liquid LFM2.5-24B-A2B | 24.9% | 68.2% | 94 / 95 | 23 | 6 | 1.83s | 6.68s | $0.0829 |

HY4 emite **98 primeras llamadas nativas**, de las cuales **98** cumplen el esquema archivado, y alcanza **36 nombres de herramienta ideal**. Su mediana de 5.81s y su factura de $0.2961 corresponden a la ruta de Tencent probada. El modelo más pequeño de HY3 conserva su propio resultado fechado; la recalificación compartida de diecisiete modelos hace comparables sus columnas de coincidencia sin implicar condiciones de servicio idénticas.

El **consenso exacto del 27.5%** de HY4 queda muy por debajo del 47.4% de HY3, aunque su **consenso de herramientas del 78.6%** supera ligeramente el 77.8% de HY3. A menudo elige la misma familia amplia de herramientas con argumentos diferentes. Este resultado aporta una evidencia limpia de despacho, pero no establece una mejora de planificador frente a HY3 ni respalda ninguna afirmación sobre la calidad del razonamiento en tareas largas.

MiMo Pro ocupa el **tercer puesto del conjunto completo de diecisiete modelos** y lidera los cuatro modelos nuevos con un **43.6% de consenso exacto, 44 herramientas ideales y 95 primeras llamadas válidas**. Su posición queda solo ligeramente por encima de la puntuación de coincidencia de Sonnet, así que el rango no es evidencia de una ventaja amplia de capacidad. Su **p95 de 46.68s** es una limitación de servicio importante para un planificador interactivo. En el caso 070, el usuario simplemente dice “log in” en una página Nueva pestaña en blanco. Pro pregunta qué sitio usar, lo que coincide con la familia de herramienta ideal; su pregunta más larga, las opciones y la explicación no coinciden con la cadena de argumentos exacta de la rúbrica. Esa es una aclaración útil, incluso cuando discrepa de un par que primero lee la página vacía. Ni la discrepancia ni la latencia identifican por sí solas la causa subyacente.

Flash emite **97 primeras llamadas nativas**, de las cuales **96 son válidas según el esquema**, con la factura y la mediana más bajas de las series nuevas. Liquid emite **95 primeras llamadas nativas**, de las cuales **94 son válidas**, y responde con una **mediana de 1.83s**. La ruta activa diminuta de Liquid hace interesante su resultado alojado, pero Flash es más rápido y más barato en estas series; el precio alojado no depende solo del recuento de parámetros activos.

Liquid también queda por detrás en conformidad de enrutamiento: **23 herramientas ideales, seis ideales exactos y un 24.9% de consenso exacto**. Lee el árbol de accesibilidad primero en 56 casos. Eso puede ser un paso de observación útil, pero esta suite no lo ejecuta ni comprueba si el modelo se recupera para terminar la tarea. Una cobertura nativa alta no borra los resultados más bajos de coincidencia y de acción ideal.

Quedan dos defectos concretos de primera llamada: el **caso 058 de Flash** emite `extract_data({headings: ""})` sin el campo `type` obligatorio; el **caso 092 de Liquid** emite `press_keys({key: "m"})`, fuera del enum de teclas enviado. Marcamos ambos como no válidos y conservamos las respuestas originales. Las primeras llamadas de HY4 y Pro no tienen defectos de esquema en esta serie. La llamada a funciones nativas sigue beneficiándose de la validación de argumentos antes de la ejecución.

También hay respuestas legítimas en prosa. El caso 082 pide la capital de Francia; una respuesta correcta “Paris” sin herramienta reduce la cobertura de llamadas nativas y pasa por alto la acción `done` canónica. No convertimos esas respuestas en llamadas de herramienta para mejorar las puntuaciones. Las series nuevas tienen **2, 5, 3 y 5 respuestas sin herramienta**, respectivamente, en orden HY4/Pro/Flash/Liquid. Ninguna es un fallo de API.

Las respuestas con varias llamadas requieren el mismo cuidado: **6, 3, 11 y 1 respuestas** contienen varias llamadas nativas. La prueba compara y valida solo su **primera** llamada. Las demás llamadas siguen en la evidencia bruta y no se ejecutan ni se califican. La validez de la primera llamada no afirma que cada acción propuesta en una respuesta sea válida.

## Visión: Flash lidera esta cohorte pequeña

Ambas rutas de MiMo reciben **100 capturas reales de 1280×720**, el prompt original de producción de seis secciones, texto de usuario fijo, temperature **0** y un máximo de **800 tokens**. Se conservan los kwargs originales de desactivación del razonamiento, sin una anulación de razonamiento extra ni fijación de proveedor. HY4 y Liquid no reciben imágenes y quedan sin calificar en visión.

El informe comprueba la paridad de imagen/prompt/pregunta/rúbrica/evaluador y reproduce las **300 calificaciones guardadas de Qwen/GLM/Ling**. Una aprobación estricta combina suficiente evidencia ponderada de subcadenas con el umbral del caso y la barrera de comprobaciones críticas. Las seis secciones numeradas son una medida de cobertura aparte, no un requisito independiente de aprobación estricta. La coincidencia literal puede rechazar un sinónimo reconocido, y la puntuación no es una medida humana de inteligencia visual general.

| Modelo | Aprobaciones estrictas / 100 | Rúbrica media | Mediana | p95 | Coste / 100 |
| --- | ---: | ---: | ---: | ---: | ---: |
| MiMo-V2.6-Flash | 81 | 94.3% | 1.91s | 4.59s | $0.0214 |
| Qwen3.8 Flash | 79 | 94.8% | 8.49s | 13.43s | $0.0411 |
| MiMo-V2.6-Pro | 77 | 94.0% | 5.73s | 11.59s | $0.0645 |
| GLM-5.3 Flash | 76 | 93.8% | 5.49s | 8.92s | $0.0211 |
| Ling 3.0 Flash VL | 65 | 88.1% | 3.46s | 4.88s | $0.0054 |

Las **81 aprobaciones** de Flash lideran las cinco filas, frente a las **77** de Pro. Su mediana de capturas es de **1.91s**, comparada con los **5.73s** de Pro, y su factura de $0.0214 es aproximadamente un tercio de los $0.0645 de Pro. Qwen y GLM siguen siendo referencias fechadas; la factura antigua de GLM refleja su promoción de lanzamiento de agosto, no la afirmación de que ese precio siga disponible hoy. Las pequeñas diferencias de aprobaciones de una serie cada una no establecen una clasificación estadística estable.

**Ling 3.0 Flash VL es una referencia histórica de visión compatible.** Su [prueba de capturas del 7 de octubre](/blog/ling30-flash-vl-compared-with-budget-vision-models) usó los mismos 100 hashes de imagen, el prompt de sistema/usuario, temperature 0, el máximo de 800 tokens, los kwargs de desactivación del razonamiento y el evaluador sin cambios. Sus 65 aprobaciones costaron $0.0054, aproximadamente una cuarta parte de la factura de Flash, con una mediana de 3.46 segundos. Esa factura refleja la promoción fechada y el estado de caché de Novita. La prueba anterior de planificador de texto de Ling usó el protocolo de 41 herramientas de mayo, así que no entra en la clasificación de planificadores de diecisiete modelos de arriba. No se ejecutó ninguna inferencia nueva de Ling para esta adición.

Qwen sigue teniendo la **puntuación media de rúbrica ponderada más alta, 94.8%**, frente al 94.3% de Flash. Flash y Qwen aprueban ambos 75 capturas; Flash aprueba seis en solitario y Qwen cuatro en solitario. Flash y Pro también comparten 75 aprobaciones, con seis solo de Flash y dos solo de Pro. Las aprobaciones por umbral estricto y la evidencia media recuperada describen aspectos distintos de las mismas respuestas.

Tasas de aprobación estricta por dificultad, veinte imágenes por banda:

| Banda | MiMo-V2.6-Flash | Qwen3.8 Flash | MiMo-V2.6-Pro | GLM-5.3 Flash | Ling 3.0 VL |
| --- | ---: | ---: | ---: | ---: | ---: |
| Fácil | 85% | 70% | 85% | 80% | 70% |
| Básica | 75% | 85% | 80% | 70% | 70% |
| Intermedia | 90% | 85% | 80% | 85% | 65% |
| Avanzada | 75% | 80% | 65% | 80% | 70% |
| Exigente | 80% | 75% | 75% | 65% | 50% |

Flash obtiene **4/5 en OCR multilingüe**, frente al **2/5** de Pro. También maneja los cinco casos de pago, correo, gráfico, foto y mapa. Pro gana la comparación de calendario 4/5 a 3/5 y oclusión/contraste 5/5 a 4/5. Cada categoría tiene solo cinco casos, así que una captura cambia su porcentaje en veinte puntos.

Los fallos compartidos siguen siendo importantes: **ambos modelos de MiMo obtienen 0/5 en superposiciones modales y 1/5 en validación de formularios**, igual que Qwen3.8 y GLM-5.3 en sus series guardadas. El mayor recuento global de aprobaciones de Flash no elimina estas debilidades concretas de contrato.

Todas las salidas nuevas de capturas no están vacías y tienen seis secciones analizadas. **Ninguna serie de MiMo alcanza el límite de tokens.** Pro informa **1,438 tokens de razonamiento** dentro del uso de finalización a pesar de los kwargs de desactivación; Flash informa cero. La serie guardada de Ling informa **33,885 tokens de razonamiento y 22 respuestas limitadas por longitud**, con 98 salidas de seis secciones analizadas, bajo ese mismo presupuesto. Su ruta tampoco eliminó el razonamiento informado; por tanto, la puntuación mide la configuración entregada, no el techo del modelo con controles de razonamiento diferentes. No se capturaron los motivos de finalización históricos de Qwen/GLM, así que sus recuentos de recorte siguen siendo desconocidos. Los flujos sin procesar de MiMo y Ling conservan la evidencia de razonamiento; los campos históricos `reasoningChars: 0` son una convención antigua del analizador.

## Caché, proveedor y contexto de presupuesto

El uso de tokens del planificador explica por qué los precios de lista por sí solos pasan por alto gran parte de la factura:

| Planificador | Tokens de prompt | Tokens de finalización | Tokens de razonamiento dentro de la finalización | Cuota de prompt en caché |
| --- | ---: | ---: | ---: | ---: |
| Tencent HY4 Preview | 2,317,050 | 12,780 | 9,158 | 89.1% |
| MiMo-V2.6-Pro | 2,334,035 | 13,593 | 9,517 | 89.5% |
| MiMo-V2.6-Flash | 2,333,851 | 3,159 | 0 | 98.2% |
| Liquid LFM2.5-24B-A2B | 2,412,778 | 30,106 | 28,066 | 97.6% |

El prompt del sistema y las herramientas se repiten entre casos, lo que da a cada modelo una reutilización de caché informada sustancial. La ruta Makora de Flash lista un precio de lectura de caché especialmente bajo; el descuento de lectura de caché de Liquid es mucho menor en relación con su tarifa de entrada, y su razonamiento también aporta tokens de finalización. Esto ayuda a explicar por qué el modelo más pequeño de Liquid cuesta más en la reproducción alojada. Una serie futura sin caché, otro proveedor o salidas más largas tendrían otra factura.

Las 100 respuestas de planificador de HY4 identifican a Tencent. Flash usa Makora para ambas suites; Liquid usa su propio proveedor. Las respuestas de planificador de Pro usan DeepInfra y Novita, mientras que todas las capturas de Pro usan DeepInfra. Las rutas se eligieron automáticamente. El endpoint de Tencent capturado de HY4 también tiene precios según la hora del día; usamos el cargo informado por la API en lugar de aplicar una única tarifa principal a cada token.

Seis ejecutores independientes funcionan de forma concurrente, con tres solicitudes por modelo de planificador y dos por modelo de visión. La mediana de latencia usa el promedio de las dos solicitudes intermedias exitosas; p95 es el percentil 95 de rango más cercano. Ambos incluyen tiempo de red, de proveedor y de generación. No son mediciones aisladas de cómputo del modelo ni de rendimiento sin caché.

Todas las latencias de referencia se recalculan con ese mismo procedimiento. Una mediana puede diferir ligeramente de un artículo anterior que seleccionó la observación intermedia inferior, como la mediana de capturas de Qwen de 8.49 segundos aquí frente a 8.42 segundos en la publicación original.

La campaña del 14 de octubre registra **606 solicitudes de Chat Completions: 600 casos calificados más seis preflights aparte**, con cero errores de API y cero reintentos. Las series calificadas costaron **$0.6005** en total; incluyendo los preflights, la factura observada es de **$0.6335**. Ninguna de esas 600 respuestas nuevas termina por límite de longitud. Las series de referencia históricas reutilizadas quedan excluidas de esta factura de campaña. Las claves de API y los encabezados de autorización quedan excluidos de la evidencia.

Para esta carga de trabajo, **Flash es el nuevo valor predeterminado de presupuesto más sólido que conviene investigar**: barato, despacho rápido, el mayor recuento de aprobaciones de capturas aquí y entrada multimodal amplia. HY4 y Pro siguen mereciendo una evaluación a través de sus elecciones de herramienta ideal y la validez de sus argumentos, en lugar de reducirlos a un único rango de consenso. Liquid es el miembro del grupo orientado a agentes locales, con un resultado útil de despacho alojado; evaluar su ventaja en el dispositivo requiere una serie local real. Estas conclusiones conciernen a la acción inicial medida y al contrato de capturas, no a la finalización de tareas a largo plazo.

## Resultados brutos y reproducción

El [directorio de análisis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-14-hy4-mimo26-lfm25) contiene el informe de diecisiete modelos, los hashes de casos, las acciones ideales archivadas, las regresiones históricas, las diferencias de aprobaciones por pares, los metadatos de proveedores, los tiempos de la campaña y los registros de los seis ejecutores. Los [resultados brutos del planificador](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results) usan la etiqueta `2026-10-14-openrouter-hy4-mimo26-lfm25-full-7182`; los [resultados brutos de visión de MiMo](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results) usan `2026-10-14-openrouter-mimo26-vision`. Los directorios de preflights aparte se confirman junto a ellos.

Cada caso nuevo de planificador guarda la solicitud completa y la respuesta de la API. Cada caso nuevo de visión guarda el SSE sin procesar, el texto final, el uso, el proveedor, el motivo de finalización, la latencia, los metadatos del prompt y los hashes de imagen; los PNG compartidos siguen en el corpus. Los 600 resultados de casos nuevos y los seis preflights acompañan a esta publicación. Los [100 casos brutos de visión de Ling](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget_inclusionai_ling-3.0-flash-vl_production) ya están confirmados; esta actualización los revisa y los reutiliza.

```powershell
node test/llm/report-hy4-mimo26-lfm25.mjs
npm run test:vision:validate
node scripts/build-blog.mjs
```

El README de análisis registra los ajustes en vivo y los comandos de reconstrucción. El orquestador se niega a sobrescribir la evidencia guardada; elija etiquetas nuevas para la inferencia futura. La regresión histórica y la generación del informe no requieren clave de API.

Etiquetas: #HY4 #MiMoV26 #LiquidAI #LFM25 #OpenRouter #BrowserAgent #ToolCalling #Vision #WebBrain
