---
title: >
  Seis modelos de visión Qwen económicos, comparados: 600 peticiones, 54 céntimos en OpenRouter
slug: qwen-budget-vision-openrouter
sortOrder: -250
date: 2026-08-22
readTime: 7 min read
description: >
  Pasamos todos los modelos de visión Qwen actuales por debajo del dólar de OpenRouter por el benchmark de visión de navegador de 100 casos de WebBrain. Qwen3-VL-32B Instruct ganó en calidad, el MoE 30B-A3B lo igualó al doble de velocidad, y las variantes thinking facturaron cuatro o cinco veces más tokens de salida para una ganancia escasa o nula.
excerpt: >
  El 32B Instruct denso se lleva la corona de calidad con 69 aprobados estrictos. El MoE 30B-A3B queda un aprobado por detrás con la mitad de latencia. Ambas variantes thinking cuestan 4-5x más tokens de salida y no superaron a sus hermanas instruct — salvo en 8B, donde thinking valió 13 aprobados.
titleTag: >
  Seis modelos de visión Qwen económicos comparados en OpenRouter - Blog de WebBrain
ogTitle: >
  Seis modelos de visión Qwen económicos comparados en OpenRouter
ogDescription: >
  600 peticiones de imagen, cero errores, 54 céntimos en total. Dónde difieren de verdad los modelos de visión baratos de Qwen: latencia, consumo de tokens de salida y un muro duro por debajo de 30B.
twitterTitle: >
  Seis modelos de visión Qwen económicos comparados en OpenRouter
twitterDescription: >
  Qwen3-VL-32B Instruct gana nuestro benchmark de navegador de 100 casos a $0.02 por ejecución completa. Las variantes thinking facturan 4-5x los tokens. Tablas completas dentro.
keywords:
  - Qwen3-VL
  - OpenRouter
  - vision model benchmark
  - browser agent
  - qwen3.5-35b-a3b
  - Qwen3-VL-32B Instruct
  - Qwen3-VL-30B-A3B
  - reasoning models
  - vision language model
  - WebBrain
tags:
  - Qwen3-VL
  - Qwen 3.5-35B-A3B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **No necesitas una API cara para darle ojos a un agente de navegador.** Enviamos los seis modelos con visión por debajo del dólar de Qwen disponibles en OpenRouter a través de nuestro [benchmark de visión de navegador de 100 casos](https://github.com/webbrain-one/webbrain/tree/main/test/vision) — las mismas capturas, el mismo prompt de producción de seis secciones, la misma rúbrica estricta con la que evaluamos el subsistema de visión del propio WebBrain. Las 600 peticiones se completaron sin un solo error, y el barrido entero costó **$0.53**. El denso Qwen3-VL-32B Instruct ganó en calidad. Su hermana MoE lo igualó al doble de velocidad. Y las dos variantes "thinking" facturaron cuatro o cinco veces los tokens de salida por una ganancia que se puede contar con los dedos de una mano.
---

## Los candidatos

Seis IDs de modelo, todos servidos desde la misma cuenta de OpenRouter el 22 de agosto de 2026. Los precios son los precios de lista de OpenRouter por millón de tokens:

| Modelo | Arquitectura | Entrada / 1M tok | Salida / 1M tok |
| --- | --- | ---: | ---: |
| `qwen/qwen3-vl-8b-instruct` | VL denso, 8B | $0.117 | $0.455 |
| `qwen/qwen3-vl-8b-thinking` | VL denso, 8B + razonamiento | $0.18 | $2.10 |
| `qwen/qwen3-vl-30b-a3b-instruct` | MoE VL, ~3B activos | $0.13 | $0.52 |
| `qwen/qwen3-vl-30b-a3b-thinking` | MoE VL, ~3B activos + razonamiento | $0.20 | $2.40 |
| `qwen/qwen3-vl-32b-instruct` | VL denso, 32B | $0.104 | $0.416 |
| `qwen/qwen3.5-35b-a3b` | generalista MoE (texto+imagen+vídeo) | $0.25 | $1.25 |

Fíjate en lo que falta en esa tabla: cualquier modelo caro. La fila más cara cuesta una cuarta parte de un céntimo por 1K tokens de entrada. Este es el segmento económico, y la pregunta es cuánta capacidad sobrevive aquí abajo.

## Resultados

Todos los modelos vieron los 100 casos con el contrato de capturas de producción de WebBrain: temperature 0, máximo 800 tokens, seis secciones obligatorias, puntuación con rúbrica estricta contra los hechos esperados. Un aprobado estricto significa que el contrato completo más los hechos ponderados del caso se recuperaron sin contradicciones graves.

| Modelo | Aprobados estrictos | Rúbrica media | Latencia media | Tokens de salida | Coste / ejecución de 100 casos |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Qwen3-VL-32B Instruct** | **69** | **91.9%** | 4.6 s | 22.2K | **$0.022** |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2 s** | 17.1K | $0.024 |
| Qwen3.5-35B-A3B | 67 | 90.8% | 5.2 s | 55.4K | $0.099 |
| Qwen3-VL-30B-A3B Thinking | 62 | 88.9% | 6.3 s | 68.5K | $0.188 |
| Qwen3-VL-8B Thinking | 61 | 86.7% | 6.4 s | 75.5K | $0.180 |
| Qwen3-VL-8B Instruct | 48 | 84.0% | 2.1 s | 14.9K | $0.021 |

Destacan tres cosas.

**El primer puesto es un empate disfrazado.** El 32B denso le saca al MoE 30B-A3B un aprobado estricto y medio punto de rúbrica. Pero el MoE responde en 2.2 segundos donde el denso necesita 4.6. Para un agente de navegador interactivo que observa sus propias capturas, la latencia se acumula en cada paso de la tarea; elegiríamos el MoE para los bucles de producción y el modelo denso cuando quieras la máxima precisión por petición.

**El generalista no gana a los especialistas.** Qwen3.5-35B-A3B es la opción con forma de buque insignia — clase de contexto más grande, entrada de vídeo, la generación más reciente. En pantallas de navegador quedó tercero, por detrás de ambos hermanos VL dedicados, quemando 2-4x sus tokens de salida. Si tu carga de trabajo son capturas, las filas afinadas para VL son simplemente mejores y más baratas.

**El 8B instruct es otro producto.** Con 48 aprobados estrictos va veinte puntos por detrás de los líderes, y la forma de su curva de fallos importa más que la media, a la que llegaremos más abajo.

## Qué compra el dinero extra

Tasa de aprobados estrictos por banda de dificultad (20 casos cada una):

| Banda | 8B Inst | 8B Think | 30B MoE Inst | 30B MoE Think | 32B Inst | 35B A3B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Fácil | 60% | 65% | 70% | 65% | 70% | 80% |
| Básico | 65% | 70% | 80% | 80% | 75% | 70% |
| Intermedio | 50% | 65% | 70% | 65% | 80% | 60% |
| Avanzado | 35% | 55% | 60% | 50% | 65% | 70% |
| Exigente | 30% | 50% | 60% | 50% | 55% | 55% |

El 8B instruct se cae por un precipicio justo donde un agente de navegador más necesita ayuda: overlays difíciles, controles ocluidos, estados ambiguos. Todos los modelos de 30B para arriba sostienen un suelo aproximado del 55-70% en las cinco bandas. Por debajo de 30B, solo la variante thinking mantiene esa forma.

## Thinking: compensa en 8B, no en 30B

Este es el experimento más limpio del conjunto, porque ambos tamaños traen checkpoints instruct/thinking emparejados:

- **En 8B:** thinking suma **+13 aprobados estrictos** (61 frente a 48). Si estás atrapado en modelos pequeños, el checkpoint de razonamiento rescata de verdad los casos difíciles — la banda avanzada salta del 35% al 55%.
- **En 30B:** thinking *pierde* seis aprobados (62 frente a 68). Lo que compran los tokens extra también compra sobrepensamiento en pantallas fáciles.

En cualquier caso lo pagas: las variantes thinking emitieron **4-5x los tokens de finalización** de sus hermanas instruct (75.5K frente a 14.9K en 8B; 68.5K frente a 17.1K en 30B), tardaron unas tres veces más y costaron aproximadamente ocho veces más por ejecución a precios de lista.

Una advertencia de medición para quien quiera replicar esto: nuestro harness registra `reasoning_content` al estilo de OpenAI, mientras que OpenRouter emite el razonamiento en su propio campo `reasoning`, así que el texto de razonamiento capturado queda vacío aunque el uso de tokens deja claro que el razonamiento ocurrió y se facturó. Las puntuaciones se calcularon solo sobre el contenido final, lo cual es justo — pero considera los campos "reasoning chars" de los resultados commiteados como cero por convención, no por observación.

## Dónde fallan todos

Las tasas de aprobados estrictos por categoría revelan puntos ciegos compartidos que ninguna cantidad de parámetros de este segmento arregló:

| Categoría | Mejor de seis | Peor de seis |
| --- | ---: | ---: |
| form-validation | 20% (dos modelos) | 0% (cuatro modelos) |
| modal-overlay | 20% (dos modelos) | 0% (cuatro modelos) |
| multilingual-OCR | 40% (generalista 35B) | 0% (tres modelos) |
| calendar | 100% | 20% (8B instruct) |
| checkout | 80% | 20% (8B instruct) |
| consent-banner | 100% | 0% (8B instruct) |

La validación de formularios y los overlays modales son brutales en todas partes — son precisamente los estados donde un agente de automatización más necesita visión fiable, y todo el segmento económico los falla en su mayoría. Mientras, las notificaciones toast, las tablas de datos y la lectura de gráficos son victorias gratis al 100% casi en todas partes.

Dieciocho de los 100 casos fallaron para **los seis modelos**. Ese es el suelo honesto de esta franja de precios hoy, y es una lista de objetivos útil para fine-tunes como [nuestro modelo de 450M específico de navegador](/blog/tiny-vision-models-compared-ii).

Una para el camino: en el caso 001 — una pantalla de login corriente — el *único* modelo que sacó nota perfecta fue el 8B instruct, el peor rendimiento global. Todos los hermanos más grandes perdieron detalles. Los modelos pequeños no son fiables; los rankings tampoco.

## A cuál deberías llamar

- **Agente de navegador en producción:** Qwen3-VL-30B-A3B Instruct — precisión del percentil 90 con mediana de 2.2 s y ~$0.24 por mil capturas.
- **Máxima precisión por petición:** Qwen3-VL-32B Instruct, un aprobado mejor, dos veces más lento.
- **Atrapado por debajo de 10B:** coge la variante thinking sin culpa — es el único modelo pequeño aquí que no se hunde en páginas difíciles.
- **Evítalos para cargas de visión:** Qwen3.5-35B-A3B (buen modelo, herramienta equivocada) y ambas variantes thinking de 30B para arriba (pagar más por puntuar menos).

El harness completo — capturas, hechos esperados, código de puntuación y los seis directorios de resultados commiteados — vive en [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision) en GitHub.
