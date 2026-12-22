---
title: >
  Inkling hace que el regreso estadounidense de los pesos abiertos sea genuinamente multimodal
slug: thinking-machines-inkling-openrouter-planner-benchmark
sortOrder: -120
date: 2026-07-23
readTime: 10 min read
description: >
  Probamos Thinking Machines Inkling a través de OpenRouter en el benchmark congelado de planificador de navegador de 100 casos de WebBrain y luego verificamos su comprensión de imágenes y audio.
excerpt: >
  Inkling produjo 96 llamadas válidas y eligió la herramienta ideal 45 veces, alcanzando un 73% de alineación con Sonnet. El razonamiento máximo no ayudó, pero la entrada de imágenes y audio en funcionamiento hacen de este lanzamiento estadounidense de pesos abiertos de 975B algo inusualmente completo.
titleTag: >
  Benchmark de planificador Thinking Machines Inkling en OpenRouter - Blog de WebBrain
ogTitle: >
  Inkling hace multimodal el regreso estadounidense de los pesos abiertos
ogDescription: >
  96 llamadas válidas, 45 elecciones de herramienta ideal, 73% de alineación con Sonnet, además de sondas exitosas de imagen y audio. Nuestra prueba independiente de Thinking Machines Inkling en OpenRouter.
twitterTitle: >
  Thinking Machines Inkling: planificador congelado y prueba de visión y audio
twitterDescription: >
  96 llamadas válidas, 45 elecciones de herramienta ideal y 73% de alineación con Sonnet. El razonamiento máximo no mejoró el resultado, pero la amplitud de modalidades de Inkling es la verdadera historia.
keywords:
  - WebBrain
  - Thinking Machines
  - Inkling
  - OpenRouter
  - open-weight model
  - American AI
  - multimodal AI
  - audio model
  - browser agent
  - tool calling
  - Poolside Laguna
tags:
  - Thinking Machines
  - Inkling
  - Poolside Laguna
lede: >
  **Thinking Machines Inkling** es un tipo diferente de lanzamiento estadounidense de pesos abiertos: 975B de parámetros totales, 41B de parámetros activos, una licencia permisiva Apache 2.0 y entrada nativa de texto, imagen y audio. En su lanzamiento, parece ser el modelo estadounidense de pesos abiertos más grande por conteo total de parámetros, aunque esa etiqueta depende de cómo se definan «estadounidense» y «abierto». Ejecutamos la ruta de OpenRouter a través del benchmark congelado de primera acción de 100 casos de WebBrain, lo repetimos con razonamiento máximo y añadimos pequeñas sondas de imagen y audio. El resultado no es un nuevo campeón de puntuación de planificador. Es algo más interesante: un modelo muy parseable y amplio que normalmente llega a la familia de herramientas correcta, maneja las tres modalidades de entrada anunciadas y hace que el reciente renacimiento estadounidense de pesos abiertos se sienta mucho menos teórico.
---

## Lo que Thinking Machines publicó

[La tarjeta del modelo Inkling](https://thinkingmachines.ai/model-card/inkling/) describe un modelo disperso de mezcla de expertos de 66 capas con **975B de parámetros totales y 41B de parámetros activos**. Cada capa activa seis de 256 expertos enrutados más dos expertos compartidos, con un híbrido de atención local y global.

| Especificación de Inkling | Valor oficial |
| --- | ---: |
| Parámetros totales / activos | 975B / 41B |
| Datos de entrenamiento | 45T tokens |
| Modalidades de entrada | Texto, imagen, audio |
| Modalidad de salida | Texto |
| Longitud de contexto oficial | Hasta 1M tokens |
| Licencia | Apache 2.0 |
| Requisito de despliegue BF16 | Al menos 2TB VRAM |
| Requisito de despliegue NVFP4 | Al menos 600GB VRAM |

La mezcla de preentrenamiento de 45T tokens también incluía video, aunque la interfaz publicada acepta texto, imágenes y audio en lugar de video. En OpenRouter, la ruta disponible expone **524,288 tokens** de contexto, no el titular completo de un millón de tokens.

Esta es una distinción importante respecto a muchos lanzamientos abiertos recientes. Inkling no es simplemente un modelo de texto con un adaptador de visión en la hoja de ruta. [La publicación de lanzamiento de Thinking Machines](https://thinkingmachines.ai/news/introducing-inkling/) y la API en vivo exponen entrada de imagen y audio hoy. La salida de audio no es compatible; Inkling escucha y responde en texto.

## El perfil oficial de benchmarks es amplio

Thinking Machines dice explícitamente que Inkling **no es el modelo más fuerte en cada benchmark**. Su afirmación es la amplitud: razonamiento, programación, uso de computadora, uso de herramientas, visión, audio y capacidad de ajuste fino en un solo checkpoint de pesos abiertos.

Resultados independientes seleccionados de la tarjeta oficial del modelo:

| Evaluación oficial | Inkling |
| --- | ---: |
| Humanity's Last Exam, texto | 29.7 |
| Humanity's Last Exam, herramientas | 46.0 |
| SWE-bench Verified | 77.6 |
| SWE-bench Pro Public | 54.3 |
| Terminal-Bench 2.1 | 63.8 |
| MCP Atlas | 74.1 |
| Toolathlon | 45.5 |
| IFBench | 79.8 |
| MMMU Pro | 73.5 |
| MMAU audio | 77.2 |
| VoiceBench | 91.4 |

Esos números son suficientemente fuertes como para justificar una prueba independiente de agentes, pero no deben confundirse con nuestro resultado. Thinking Machines evaluó con `effort=0.99` y `temperature=1.0`; las trayectorias de programación podían usar hasta 256K tokens. WebBrain congela un problema de primera acción mucho más corto y determinista.

## Lo que probamos

Usamos el id exacto del modelo en OpenRouter:

```text
thinkingmachines/inkling
```

La ruta anunciaba entrada de texto, imagen y audio, herramientas estructuradas, controles de razonamiento y una ventana de contexto de 524,288 tokens. En el momento de la prueba, [OpenRouter listaba](https://openrouter.ai/thinkingmachines/inkling) un proveedor con:

```text
input:      $1.00 per million tokens
output:     $4.05 per million tokens
cache read: $0.17 per million tokens
```

La repetición congelada de WebBrain contiene 100 instrucciones de navegador, 41 herramientas disponibles y el mismo prompt de sistema usado en nuestras pruebas recientes de modelos locales. Cada modelo debe seleccionar su primera acción; no obtiene una trayectoria de navegación completa en la que recuperarse de una apertura débil.

Mantuvimos los valores predeterminados del harness:

```text
temperature: 0.15
max output:  4,096 tokens
concurrency: 4
reference:   Claude Sonnet 4.6
freeze:      baseline-2026-05-23.json
system hash: 5c4fac1387025050
```

Esto no es deliberadamente una reproducción del scaffold oficial de Thinking Machines. Responde a una pregunta de producto más estrecha: **¿puede el modelo alojado despachar de forma fiable la primera acción de navegador de WebBrain?**

## Resultado congelado: válido y generalmente en la familia de herramientas correcta

| Métrica | Razonamiento predeterminado | Razonamiento máximo |
| --- | ---: | ---: |
| Solicitudes completadas | 100 / 100 | 100 / 100 |
| Errores de API | 0 | 0 |
| Llamadas parseadas | 96 | 95 |
| Llamadas válidas según el esquema | 96 | 95 |
| Acción ideal exacta | 16 | 18 |
| Nombre de herramienta ideal | **45** | 42 |
| Coincidencia de nombre de herramienta con Sonnet, todos los casos | **73%** | 72% |
| Coincidencia con Sonnet, casos que usan herramientas | **75.0%** | 72.8% |
| Latencia mediana | 1.27s | **1.23s** |
| Latencia P95 | 3.78s | **2.85s** |
| Tiempo de pared, concurrencia 4 | 38.68s | 38.50s |
| Cargo observado a la cuenta | $0.282 | $0.307 |

La ejecución predeterminada es el mejor resultado. El razonamiento máximo añadió dos coincidencias exactas, pero perdió una llamada parseada, tres coincidencias de nombre de herramienta ideal, una coincidencia con Sonnet y 2.2 puntos porcentuales en el subconjunto que usa herramientas. También produjo un valor atípico del peor caso de 7.84 segundos.

Más reveladoramente, el uso de razonamiento reportado apenas se movió: aproximadamente 4.55K tokens en la ejecución predeterminada y 4.57K con `reasoning_effort=max`. Para estas tareas cortas de despacho, el ajuste de esfuerzo máximo de OpenRouter no indujo una pasada significativamente más profunda, o simplemente Inkling no necesitaba una. En cualquier caso, **subir el pensamiento no es una mejora automática aquí**.

## ¿Por qué 45 herramientas ideales y solo 16 acciones exactas?

Nuestra métrica más estricta compara la primera acción completa, incluidos sus argumentos. Inkling a menudo seleccionó la herramienta pretendida mientras elegía una URL, consulta o forma de argumento diferente. Eso produce un acierto útil de nombre de herramienta sin un acierto de acción exacta.

La distribución predeterminada del modelo también muestra un sesgo práctico:

```text
get_accessibility_tree  40
navigate                22
clarify                 11
read_page                5
execute_javascript       5
no tool                  4
other tools             13
```

Esa es una prior sensata de agente de navegador. Inkling inspecciona con frecuencia el árbol de accesibilidad antes de actuar y usa la herramienta dedicada `clarify` cuando una solicitud está poco especificada.

Los casos de ambigüedad exponen por qué una puntuación titular no puede contar toda la historia. Inkling eligió el nombre de nuestra herramienta ideal en siete de ocho prompts ambiguos, pero coincidió con el nombre de herramienta histórico de Sonnet en solo dos. En varios de esos casos, pedir explícitamente al usuario la información faltante es un comportamiento de producto preferible incluso cuando difiere de la trayectoria de referencia.

Nuestra conclusión es por lo tanto más favorable que el 73% titular por sí solo: **Inkling es muy despachable**. Sus errores restantes de primera acción son con más frecuencia desacuerdos de argumentos y de política que sintaxis de herramientas rota.

## Una comprobación de contexto deliberadamente estrecha

El usuario nos pidió no convertir esto en otra carrera amplia de modelos. Por lo tanto incluimos solo las dos referencias locales relevantes: ThinkingCap, un derivado INT4 de Qwen 3.6 27B, y Gemma 4 31B QAT.

| Métrica congelada | Inkling vía OpenRouter | ThinkingCap 27B INT4 | Gemma 4 31B QAT |
| --- | ---: | ---: | ---: |
| Parseadas / válidas | **96 / 96** | 91 / 91 | 95 / 95 |
| Acción ideal exacta | 16 | **19** | **19** |
| Nombre de herramienta ideal | **45** | 35 | 37 |
| Coincidencia con Sonnet, todos los casos | 73% | **77%** | **77%** |
| Coincidencia con Sonnet, casos con herramientas | 75.0% | 76.1% | **78.3%** |
| Latencia mediana | 1.27s | 2.25s | **0.55s** |

Esta tabla **no es comparable entre iguales**. Inkling fue una ruta remota gestionada por un proveedor en OpenRouter con concurrencia cuatro. ThinkingCap y Gemma se ejecutaron localmente en cuantizaciones diferentes, con niveles de concurrencia diferentes, a través de vLLM; la ejecución anterior de Gemma también usó la ruta heredada de llamadas de texto en lugar de herramientas estructuradas nativas.

La conclusión útil es limitada pero clara. Inkling no supera a ninguna de las dos referencias locales en alineación con Sonnet ni en acciones exactas. Sí lidera a ambas en conteo de llamadas válidas y selección de herramienta ideal. Su ventaja no es una barrida limpia de benchmarks: es un despacho estructurado fiable combinado con un abanico mucho más amplio de modalidades y contexto.

## Visión y audio funcionan hoy

Añadimos dos pequeñas comprobaciones de capacidad fuera de la suite congelada solo de texto. Estas son pruebas de humo, no benchmarks sustitutos.

### Sonda de imagen

Enviamos una captura de pantalla de una página de entrada de contraseña y pedimos a Inkling que describiera la página e identificara el estado bloqueante. Extrajo correctamente el identificador de cuenta, reconoció el campo de contraseña vacío, leyó el error de validación, identificó la casilla de verificación y los controles de navegación, y concluyó que la validación de contraseña estaba bloqueando el progreso.

La respuesta comenzó después de 7.59 segundos y se completó en 9.98 segundos. La ruta reportó un coste de aproximadamente **$0.0062** por la solicitud de imagen.

### Sonda de audio

Sintetizamos un breve mensaje hablado tipo nonce que contenía un objeto y un código de cuatro dígitos, enviamos el WAV directamente a OpenRouter y pedimos una respuesta rígida de una línea. Inkling devolvió:

```text
OBJECT=lantern; CODE=7429
```

El código exacto y el objeto fueron correctos. La latencia total fue de 1.85 segundos, con un coste reportado por debajo de **$0.0005**. Esta es solo una sonda limpia de transcripción e instrucción, pero verifica que la ruta de producción acepta y entiende audio en lugar de simplemente anunciarlo.

El audio es un diferenciador real aquí. Ni nuestra puntuación congelada de planificador ni el conteo de parámetros capturan el valor de que un solo modelo de pesos abiertos pueda inspeccionar una página, escuchar un clip, razonar y llamar herramientas sin repartir la tarea entre varios modelos especialistas.

## El panorama estadounidense de pesos abiertos ha cambiado

Durante mucho tiempo, los mejores modelos abiertos de bajo coste y útiles localmente en nuestras pruebas provenían principalmente de laboratorios chinos. Los lanzamientos estadounidenses recientes finalmente están haciendo esa afirmación menos absoluta.

Los modelos de programación de Poolside fueron la primera señal fuerte. Nuestra [prueba de Laguna S 2.1](/blog/poolside-laguna-s-openrouter-planner-benchmark/) encontró una ruta 118B-A8B excepcionalmente barata con comportamiento de planificador creíble. [Laguna M.1](/blog/poolside-laguna-m1-openrouter-planner-benchmark/) escaló esa fórmula a 225B totales y 23B de parámetros activos. Nuestra [prueba anterior de Laguna XS](/blog/poolside-laguna-xs-openrouter-planner-benchmark/) fue mucho menos impresionante, así que esto no es un ejercicio de ondear la bandera: los resultados aún tienen que sobrevivir a pruebas independientes.

Inkling extiende la tendencia en una dirección diferente. Poolside es compacto en tiempo de ejecución, primero en programación y solo de texto. Thinking Machines ha publicado un generalista enormemente más grande con comprensión de imagen y audio. Es demasiado grande para el despliegue ordinario en estaciones de trabajo, pero también es el modelo estadounidense de pesos abiertos más completo que hemos probado.

## Desventajas que importan

La amplitud de Inkling no hace desaparecer las compensaciones:

- **El despliegue local es a escala de infraestructura.** Al menos 2TB de VRAM para BF16 o 600GB para NVFP4 lo sitúan muy por encima de un escritorio, incluida una RTX 5090.
- **OpenRouter tenía solo una ruta de proveedor.** Eso reduce la redundancia de enrutamiento y hace que la experiencia alojada dependa de un solo backend.
- **El audio es solo de entrada.** Puede entender habla y sonido, pero no produce audio.
- **El límite oficial de un millón de tokens no es el límite alojado.** OpenRouter expuso 524,288 tokens durante nuestra prueba.
- **El razonamiento máximo no mejoró el resultado congelado.** El ajuste predeterminado fue ligeramente más fuerte y más barato.
- **Esta no es la mejor puntuación de primera acción de nuestro archivo.** El caso de Inkling descansa en la completitud y el despacho fiable de herramientas, no en una corona de benchmarks.

El precio es atractivo en relación con los modelos alojados de frontera, pero no en la categoría ultrabarata de Poolside. Un uso intenso de salida a $4.05 por millón de tokens puede sumar. Nuestros prompts congelados se beneficiaron de lecturas de caché sustanciales en el lado del proveedor; los deltas reales de crédito de cuenta fueron $0.282 para el predeterminado y $0.307 para el razonamiento máximo.

## Veredicto

Inkling supera la prueba que más importa para un modelo tan ambicioso: su amplitud es real.

Completó cada solicitud sin un error de API, produjo 96 llamadas estructuradas válidas, seleccionó nuestra herramienta ideal con más frecuencia que las dos referencias locales estrechas, entendió una captura real de UI y decodificó correctamente una instrucción de audio sintética. Aumentar el esfuerzo de razonamiento no ayudó, y su 73% de alineación con Sonnet no lo convierte en el mejor planificador de WebBrain.

Ese sigue siendo un lanzamiento fuerte. La combinación de pesos Apache 2.0, 41B de parámetros activos, contexto alojado de medio millón de tokens, visión, audio y un uso sólido de herramientas es inusual. Tras los lanzamientos Laguna más fuertes de Poolside, Inkling es una evidencia más de que la IA estadounidense de pesos abiertos ya no está ausente de la conversación de modelos serios.

Directorios de resultados congelados:

```text
test/llm/results/2026-07-23-inkling-openrouter-default_chrome_thinkingmachines_inkling_frozen
test/llm/results/2026-07-23-inkling-openrouter-max_chrome_thinkingmachines_inkling_frozen
```
