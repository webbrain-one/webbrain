---
title: >
  Solo 2.45B activos: LFM 2.5 24B frente a Gemma 4, Qwen 3.5 y Ternary Bonsai 2 para una GPU de 16 GB
slug: lfm25-24b-vs-gemma4-qwen35-16gb-gpu
sortOrder: -470
date: 2026-11-15
readTime: 9 min read
description: >
  Probamos LFM 2.5 24B, Gemma 4 26B, Qwen 3.5 9B y Ternary Bonsai 2 27B en 100 casos congelados de planificador de navegador, comparando la elección de herramientas, el thinking y la visión.
excerpt: >
  La diminuta ruta activa de Liquid se acerca a los planificadores establecidos, pero Ternary Bonsai 2 cambia nuestra recomendación: 77% de acuerdo con Sonnet y 17 acciones exactas a partir de un modelo de lenguaje de unos 6 GB.
cardTitle: >
  GPU de 16 GB: LFM 2.5, Gemma, Qwen y Bonsai 2
titleTag: >
  LFM 2.5 vs Gemma, Qwen y Bonsai 2: benchmark de GPU de 16 GB - Blog de WebBrain
ogTitle: >
  LFM 2.5 24B frente a Gemma, Qwen y Ternary Bonsai 2 para una GPU de 16 GB
ogDescription: >
  Peticiones congeladas idénticas, 100 casos por modelo. Bonsai lidera el acuerdo con Sonnet y las acciones exactas; Qwen 3.5 lidera la selección de herramienta esperada por un caso. Thinking, visión y memoria considerados por separado.
twitterTitle: >
  LFM 2.5 frente a Gemma, Qwen y Ternary Bonsai 2 para una GPU de 16 GB
twitterDescription: >
  Reproducimos 100 peticiones congeladas por modelo. Ternary Bonsai 2 alcanza 77% de acuerdo con Sonnet y 17 acciones exactas, lo que cambia nuestra recomendación de GPU de 16 GB.
keywords:
  - LFM 2.5 24B-A2B
  - Liquid AI
  - Gemma 4 26B-A4B
  - Qwen 3.5 9B
  - Ternary Bonsai 2 27B
  - Qwen 3.8 27B
  - Prism ML
  - OpenBonsai
  - ternary quantization
  - 16 GB GPU
  - RTX 4060 Ti 16 GB
  - RTX 5060 Ti 16 GB
  - local LLM
  - browser agent benchmark
  - tool calling
  - thinking mode
  - WebBrain
tags:
  - LFM 2.5 24B-A2B
  - Liquid AI
  - Gemma 4 26B-A4B
  - Qwen 3.5 9B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Liquid AI sigue darnos razones interesantes para replantearnos los modelos locales. Sus pequeños modelos LFM 3 han mostrado capacidades impresionantes para su tamaño: en nuestra [comparación del día de lanzamiento](/blog/lfm3-vl-2b-vs-webbrain-compass-vld), LFM3-VL-2B ganó seis de nueve suites generales de visión y texto frente a nuestro modelo Compass basado en MiniCPM.

¿Pero qué hay del modelo más grande de Liquid, lanzado un poco antes?

**LFM 2.5 24B-A2B almacena 24 mil millones de parámetros mientras activa aproximadamente 2.45 mil millones por token.** Eso lo convierte en un desafiante interesante para hardware de consumo. Lo probamos frente a dos candidatos establecidos de WebBrain—**Gemma 4 26B-A4B y Qwen 3.5 9B**—usando nuestro benchmark original congelado de planificador de navegador.

Para alguien con una GPU de 16 GB, ¿merece el modelo más nuevo reemplazar a esos favoritos antiguos? Veamos cómo les va.

También añadimos un cuarto candidato: **Ternary Bonsai 2 27B de Prism ML**, una versión muy cuantizada de **Qwen3.8-27B**, uno de los modelos de pesos abiertos más potentes que hemos evaluado para trabajo de navegador. Qwen3.8 ya estableció una sólida [referencia local de visión para navegador](/blog/tiny-vision-models-qwen38-reference); Bonsai plantea cuánto de la utilidad de ese modelo sobrevive a una compresión de pesos mucho más agresiva.

La compresión ternaria también es el tema de nuestro [trabajo OpenBonsai](/blog/openbonsai-open-source-ternary-quantization), que desarrolla un pipeline abierto para comprimir modelos y fine-tunes especializados. El checkpoint probado aquí es el modelo Bonsai 2 publicado por Prism ML.

## ¿Qué GPU de 16 GB?

Incluye la **RTX 4060 Ti 16 GB** y la **RTX 5060 Ti 16 GB**, junto con la **RTX 4070 Ti SUPER, RTX 4080, RTX 4080 SUPER, RTX 5070 Ti y RTX 5080**.

Comprueba la configuración exacta: las RTX 4060 y RTX 5060 normales tienen 8 GB, y ambos modelos Ti también tienen versiones de 8 GB. [Especificaciones de NVIDIA](https://www.nvidia.com/en-us/geforce/graphics-cards/compare/)

Nuestra comparación concierne a la selección de modelos para ese presupuesto de memoria. No medimos estos modelos en todas esas tarjetas.

## Cuatro modelos, dos rutas a un despliegue más pequeño

| Modelo | Arquitectura | Parámetros activos por token | Entrada de captura de pantalla |
| --- | --- | ---: | --- |
| Qwen 3.5 9B | **Densa** | Aproximadamente 9B | Sí |
| Gemma 4 26B-A4B | MoE | Aproximadamente 3.8B | Sí |
| LFM 2.5 24B-A2B | MoE | Aproximadamente 2.45B | **No—solo texto** |
| Ternary Bonsai 2 27B | **Densa, pesos ternarios** | Aproximadamente 27B | Sí, con el proyector de visión |

Qwen 3.5 9B y Bonsai 2 27B son **modelos densos**. Gemma y Liquid activan un subconjunto de sus parámetros almacenados para cada token. Sus recuentos activos más pequeños reducen la computación, mientras que la huella completa de pesos sigue importando para el despliegue. Consulta las fichas oficiales de los modelos [Qwen](https://huggingface.co/Qwen/Qwen3.5-9B), [Gemma](https://huggingface.co/google/gemma-4-26B-A4B-it), [Liquid](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B) y [Bonsai](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf).

Las dos rutas activas más pequeñas y la compresión agresiva de Bonsai abordan costes distintos. Bonsai sigue computando a través de un modelo de lenguaje denso de clase 27B; los pesos ternarios reducen su huella almacenada. Su **archivo de modelo de lenguaje PTQ1_0 tiene aproximadamente 5.95 GB**, con un **proyector de visión Q8 de 0.63 GB** opcional. Esos son tamaños de componentes, no medidas totales de VRAM. [Detalles del modelo y empaquetado de Bonsai](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf)

Qwen 3.5 y Gemma son aquí los puntos de referencia más antiguos. Liquid y Bonsai son los desafiantes más nuevos, pero la fecha de lanzamiento por sí sola dice poco sobre la fiabilidad de las herramientas de navegador.

## La misma prueba congelada

Reutilizamos los resultados archivados del 23 de mayo de Qwen y Gemma y ejecutamos Liquid y Bonsai con **exactamente las mismas 100 peticiones guardadas**:

- El mismo system prompt y **41 definiciones de herramientas**.
- Los mismos mensajes de usuario y contexto de página por caso.
- Temperatura **0.15** y un presupuesto de salida de **4,096 tokens**.
- Solo cambió el modelo solicitado.

Verificamos los 200 cuerpos de petición históricos de Qwen/Gemma contra la referencia archivada antes de ejecutar los nuevos candidatos. Reproducir esas peticiones guardadas también evita los cambios introducidos por el constructor de mensajes de hoy.

Liquid se ejecutó localmente mediante llama.cpp usando **UD-Q4_K_XL**, con thinking activado. Las 100 peticiones tuvieron éxito. Cada respuesta contenía evidencia de razonamiento, y ninguna alcanzó el límite de salida.

Bonsai se ejecutó localmente usando **PTQ1_0**, con **32,768 de contexto por slot** y su modo de thinking normal activado. Conservamos los primeros 22 casos exitosos al pasar a **cuatro peticiones concurrentes** para los 78 restantes. Dos intentos de transporte fallidos —uno interrumpido por un reinicio del servidor, otro que alcanzó el límite de espera HTTP— se archivaron y repitieron con peticiones idénticas. El conjunto final puntuado contiene **100 respuestas exitosas**, todas con evidencia de razonamiento y ninguna recortada por el presupuesto de salida. Los reintentos no cambiaron ningún prompt, definición de herramienta, temperatura ni límite de tokens.

Los modelos históricos conservan sus condiciones originales de servicio. Los backends, cuantizaciones, plantillas y hardware difieren, y sus ajustes de thinking no se registraron por completo. Por tanto, dejamos los tiempos de respuesta fuera de esta comparación.

## Los resultados

Todos los recuentos a continuación son sobre 100.

| Modelo | Llamadas a herramientas emitidas | Acuerdo con Sonnet | Herramienta esperada seleccionada | Herramienta + argumentos exactos |
| --- | ---: | ---: | ---: | ---: |
| **Qwen 3.5 9B** | 90 | 70 | **35** | 15 |
| **Gemma 4 26B-A4B** | 87 | 71 | 30 | 13 |
| **LFM 2.5 24B-A2B** | 95 | 69 | 28 | 6 |
| **Ternary Bonsai 2 27B** | **96** | **77** | 34 | **17** |

Bonsai emite la mayor cantidad de primeras llamadas: **96 llamadas nativas, las 96 válidas según el esquema**. Liquid emite **95 primeras llamadas nativas**, de las cuales **94 cumplen los esquemas publicados**. Ninguno de los dos modelos nuevos requirió fallback de análisis de contenido.

El acuerdo global de Liquid con Sonnet se mantiene cerca de los modelos establecidos: **69 frente a 70 de Qwen y 71 de Gemma**. Bonsai alcanza **77**, el más alto en esta ejecución de cuatro modelos. Son ejecuciones únicas, así que las diferencias pequeñas no deben tratarse como una clasificación general fiable.

Hay un detalle especialmente útil detrás de esas puntuaciones. En los **92 casos en los que Sonnet realmente llamó a una herramienta**, Bonsai coincide con su elección de herramienta **73 veces**, frente a **65** tanto de Liquid como de Gemma y **64** de Qwen. Por tanto, la ventaja de Bonsai también aparece cuando se excluyen las respuestas compartidas sin herramienta. La ventaja de dos puntos de Gemma sobre Liquid en el global proviene de respuestas adicionales compartidas sin herramienta.

**Liquid es competitivo con las referencias más antiguas en la elección amplia de herramientas.** Frente a las acciones ideales redactadas por separado, **Qwen lidera la selección de herramienta esperada, 35 frente a los 34 de Bonsai**, mientras que **Bonsai lidera las coincidencias exactas de herramienta y argumentos, 17 frente a los 15 de Qwen**. Ningún modelo gana todas las columnas.

Estas son mediciones de acción inicial. No se ejecutó ninguna herramienta de navegador, así que la tabla no mide tareas completadas.

## Por qué seis coincidencias exactas necesitan contexto

La **puntuación de 6/100 en acciones exactas** de Liquid es su resultado más débil, pero la coincidencia exacta es deliberadamente literal.

Por ejemplo, en el caso de navegación de YouTube, Liquid devolvió:

```text
https://www.youtube.com
```

La referencia esperaba:

```text
https://www.youtube.com/
```

Eso cuenta como un desacuerdo estricto aunque ambas direcciones alcanzarían normalmente la misma página.

Otras diferencias son sustanciales. En el caso de gestión de extensiones de Firefox, Liquid generó **`https://about:addons`** en lugar de **`about:addons`**. Su única violación de esquema fue `press_keys({key: "m"})`, fuera del enum de teclas publicado.

Por tanto, la puntuación exacta combina diferencias de escritura inofensivas con defectos reales de argumentos. Conservamos ambas en los resultados en lugar de tratar cada desacuerdo como igualmente consecuente.

Liquid también eligió `get_accessibility_tree` **51 veces**, coincidiendo exactamente con el recuento de Gemma; Bonsai lo eligió **47 veces** y Qwen **39 veces**. Esa preferencia de inspección primero ayuda a explicar por qué emitir más llamadas a herramientas no produce automáticamente más coincidencias con las acciones ideales.

## Bonsai cambia la recomendación

El checkpoint ternario lidera dos mediciones útiles a la vez: **77/100 de acuerdo con Sonnet y 17/100 de acciones exactas**. Sus **34 coincidencias de herramienta esperada** también quedan a solo una de Qwen 3.5 9B. Esos resultados lo convierten en el candidato de planificación global más fuerte de esta ejecución de cuatro modelos, aunque la estrecha diferencia en acciones exactas sigue mereciendo cuidado.

Algunas de sus victorias son concretas. En el caso de gestión de extensiones de Firefox, Bonsai selecciona el esperado **`about:addons`**. En el caso de búsqueda de cafeterías, construye la URL de búsqueda de Google esperada con la consulta ya incluida; Qwen y Gemma primero navegan a la página de inicio de Google.

Ese es un resultado alentador para un modelo denso de 27B fuertemente cuantizado. Medir la pérdida de compresión en sí requeriría una línea base Qwen3.8-27B sin comprimir, separada y con el mismo protocolo. Aquí ejercitamos la planificación de texto; la calidad de capturas de pantalla retenida también necesitaría su propia evaluación.

La compatibilidad de runtime importa. Nuestra ejecución con **PTQ1_0** usa la compilación de llama.cpp ternaria compatible correspondiente. Sigue las [instrucciones de empaquetado y runtime de Prism ML](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf) al elegir un archivo y un servidor.

## El thinking es obligatorio—y WebBrain lo recomienda de todos modos

LFM 2.5 24B-A2B es un **modelo solo de razonamiento**. Su plantilla comienza la generación con `<think>`; el thinking forma parte de su funcionamiento normal. [Ficha del modelo Liquid](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B)

Un recuento pequeño de parámetros activos no elimina el trabajo de generar tokens de razonamiento. MoE reduce la computación por token, mientras que thinking añade tokens antes de la acción final.

WebBrain recomienda el modo de thinking para la automatización de navegador de todos modos, así que el comportamiento de Liquid se ajusta a nuestro uso recomendado. La distinción es que el thinking es obligatorio para este checkpoint.

En esta ejecución, el presupuesto de 4,096 tokens acomodó su razonamiento y respuestas sin recortes.

Bonsai también piensa por defecto, y las 100 de sus respuestas puntuadas contienen evidencia de razonamiento. Sus respuestas caben en el mismo presupuesto de tokens de salida tras repetirse los dos fallos de transporte.

## La mayor desventaja: Liquid no puede ver

**LFM 2.5 24B-A2B es solo texto.**

Puede usar texto de página, árboles de accesibilidad y resultados de herramientas de navegador. Eso cubre una cantidad sustancial de automatización de navegador. Pero no puede inspeccionar directamente una captura de pantalla cuando la evidencia útil es un icono sin etiqueta, un canvas, un gráfico o un estado visual ausente del árbol de accesibilidad.

Qwen y Gemma conservan esa capacidad. Bonsai también admite entrada de imágenes a través de su proyector de visión opcional, aunque esta ejecución congelada de planificación no contiene capturas de pantalla.

Puedes emparejar Liquid con un modelo de visión aparte, pero eso añade otro componente y otro requisito de memoria. Para alguien que quiere un solo modelo local que cubra planificación y capturas de pantalla, esta es una desventaja sustancial.

## Qué ejecutaríamos en una tarjeta de 16 GB

**Ternary Bonsai 2 27B es ahora nuestro primer candidato de planificación cuando hay un runtime ternario compatible disponible.** Lidera el acuerdo con Sonnet y las acciones exactas en esta comparación, con un archivo de modelo de lenguaje de aproximadamente 5.95 GB. Su componente de visión opcional también mantiene posible una configuración de un solo modelo, sujeto a evaluar esa ruta en el backend elegido.

**Qwen 3.5 9B sigue siendo una línea base convencional útil.** Lidera la selección de herramienta esperada por un caso, admite capturas de pantalla y se acerca a Bonsai en acciones exactas. Sigue siendo un punto de partida razonable si la ruta especializada de servicio ternario añade trabajo de configuración no deseado.

**Gemma 4 26B-A4B sigue siendo una alternativa cercana**, especialmente si ya funciona bien con tu cuantización y contexto elegidos. Comprueba el requisito completo de memoria: algunos paquetes de 4 bits más el proyector de visión superan el presupuesto disponible antes de las asignaciones de contexto. [Archivos de cuantización de Gemma](https://huggingface.co/unsloth/gemma-4-26B-A4B-it-GGUF/tree/main)

**LFM 2.5 24B-A2B merece consideración para flujos de navegador basados en texto.** Iguala el acuerdo de nombres de herramientas de Gemma en los casos con herramienta de Sonnet y produce llamadas nativas de forma consistente. Su ruta activa extremadamente pequeña es interesante, pero los resultados más débiles en acciones exactas y la visión ausente le impiden convertirse en nuestro reemplazo por defecto.

El LFM 2.5 más grande de Liquid se acerca a los jugadores establecidos en la selección amplia de herramientas. La adición que más cambia nuestra lista corta es Bonsai: una versión fuertemente cuantizada de un modelo potente de pesos abiertos, con el mejor resultado global de planificación aquí y una huella de pesos adecuada para seguir probándola en una GPU de 16 GB.

Descarga los [datos de la comparación de cuatro modelos](/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu/comparison.json). El [directorio de evidencia del benchmark](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-11-15-16gb-frozen-comparison-bonsai2) contiene el informe, los hashes de peticiones, las referencias de rúbrica archivadas y los comandos de reproducción.
