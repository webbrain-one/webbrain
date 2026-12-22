---
title: Muse Glimmer
slug: muse-glimmer
sortOrder: -260
date: 2026-08-25
readTime: 12 min read
description: >
  El modelo abierto Muse Glimmer de 30B de Meta supera a todos los modelos Qwen económicos en el benchmark de visión de navegador de WebBrain, y luego se sitúa por encima de GPT-5.6 Luna en métricas comparables de planificador de primera acción—a costa de una inferencia alojada mucho más lenta.
excerpt: >
  Muse Glimmer alcanza 73 aprobaciones estrictas de visión y una puntuación media de rúbrica del 93.3%, por delante del campo Qwen económico. En planificación de texto emite 95 llamadas a herramientas válidas según el esquema, elige 34 herramientas ideales y se sitúa por encima de GPT-5.6 Luna en las medidas deterministas comunes—pero su mediana de 8.67 segundos deja mucha velocidad sobre la mesa.
titleTag: >
  Benchmark de visión y agente de navegador de Muse Glimmer 30B - Blog de WebBrain
ogTitle: >
  Muse Glimmer: el modelo de 30B de Meta probado en visión de navegador y uso de herramientas
ogDescription: >
  300 casos de WebBrain entre capturas de pantalla, primeras acciones y recuperación multi-turno. Muse supera a la visión Qwen económica y se sitúa por encima de GPT-5.6 Luna en métricas comunes de planificador.
twitterTitle: >
  Muse Glimmer: 73/100 en visión de navegador, por encima de Luna en el despacho del planificador
twitterDescription: >
  El VLM abierto de 30B de Meta supera a nuestro campo de visión Qwen económico, emite 95 llamadas a herramientas válidas y muestra una recuperación de estado obsoleto excelente—pero la latencia alojada es el problema.
keywords:
  - Muse Glimmer
  - Meta Muse Glimmer 30B
  - OpenRouter
  - vision model benchmark
  - browser agent
  - GPT-5.6 Luna
  - Qwen3-VL
  - tool calling
  - open-weight AI
  - local multimodal model
  - WebBrain
tags:
  - Muse Glimmer
  - Meta Muse Glimmer 30B
  - GPT-5.6 Luna
  - Qwen3-VL
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Muse Glimmer de Meta es el primer modelo en esta clase de precio y hardware que parece genuinamente fuerte en ambas mitades del trabajo de WebBrain.** En nuestra suite de visión de navegador de 100 casos, el modelo abierto de 30B obtuvo 73 aprobaciones estrictas y una puntuación media de rúbrica del 93.3%—mejor que todos los modelos de nuestro reciente barrido Qwen económico. En el planificador de texto de 100 casos, devolvió 95 llamadas a herramientas válidas según el esquema y superó a GPT-5.6 Luna tanto en herramientas ideales como en ideales exactos. La compensación es la velocidad: OpenRouter tardó 16.1 segundos por captura de media y 8.67 segundos en la mediana para las primeras acciones. Muse Glimmer es capaz, barato, de pesos abiertos e inusualmente completo. No es rápido en la ruta que probamos.
---

## El veredicto breve

Enviamos **300 casos de benchmark** a `meta/muse-glimmer-30b` a través de OpenRouter el 25 de agosto de 2026:

| Suite | Casos | Resultado clave | Latencia | Coste observado |
| --- | ---: | --- | ---: | ---: |
| Visión de navegador | 100 | **73 aprobaciones estrictas**, rúbrica media 93.3% | 16.15s de media | $0.098 |
| Planificador de texto de primera acción | 100 | **95 llamadas a herramientas válidas**, 34 herramientas ideales, 11 ideales exactos | 8.67s mediana | $0.240 |
| Escenarios multi-turno | 100 | **41 ideal / ideal-name**, 57 otros, 2 anti-patrón | — | — |

Nuestra lectura práctica es directa:

- **La calidad de visión es excelente para el nivel económico.** Muse supera el mejor resultado de Qwen por cuatro aprobaciones estrictas y 1.4 puntos de rúbrica.
- **La planificación de texto está por encima de GPT-5.6 Luna en las medidas deterministas compartidas.** Muse tiene más llamadas válidas, más nombres de herramientas ideales y casi cuatro veces más ideales exactos.
- **La recuperación es irregular pero real.** Muse obtuvo 9/10 en recuperación de referencias obsoletas y 5/8 en el conjunto de inyección de prompt protegido tras la sustitución de reintentos, pero solo 2/10 en evaluación bloqueada por CSP y 0/10 en contra-polaridad.
- **La latencia es la principal debilidad.** Muse fue 3.5 veces más lento que Qwen3-VL-32B Instruct en visión y más lento que Luna en primeras acciones de texto.

Este es un resultado mucho mejor que «un modelo que técnicamente puede aceptar tanto texto como imágenes». Muse es competitivo en ambas modalidades. Lo que impide una recomendación automática es el perfil de servicio, no la superficie de capacidad.

## Qué es Muse Glimmer

[La tarjeta del modelo de Meta](https://huggingface.co/meta-models/Muse-Glimmer-30B) describe Muse Glimmer como un modelo causal denso de 30 mil millones de parámetros con un codificador de percepción dedicado, destilado de Muse Spark y diseñado para agentes autónomos en hardware de consumo. Los pesos se publican bajo Apache 2.0, con variantes oficiales BF16, [GGUF](https://huggingface.co/meta-models/Muse-Glimmer-30B-GGUF) y ExecuTorch.

Ese posicionamiento está inusualmente alineado con la carga de trabajo de WebBrain: comprensión multimodal, uso estructurado de herramientas, razonamiento en varios pasos y recuperación de fallos en un solo modelo desplegable localmente. La ruta de OpenRouter expone un contexto de 131,072 tokens. En el momento de la prueba, su precio de ruta más bajo listado era **$0.30 por millón de tokens de entrada y $1.10 por millón de tokens de salida**; los precios específicos de proveedor pueden ser más altos.

El modelo es denso, así que «30B» significa algo distinto que el MoE 30B-A3B de Qwen. Muse ejecuta su columna vertebral del lenguaje en lugar de activar aproximadamente 3B de parámetros enrutados por token. Eso ayuda a explicar por qué un MoE de Qwen puede ser drásticamente más rápido incluso cuando los nombres implican una escala similar. También significa que la ruta local cuantizada oficial de Muse es central en la historia del producto: la ruta alojada es conveniente, pero no necesariamente el despliegue que muestra al modelo en su mejor forma.

## Qué ejecutamos

La ejecución de visión usó el contrato de captura de pantalla de producción de WebBrain: las mismas 100 capturas de navegador, el prompt de sistema fijo de seis secciones, temperatura 0, máximo de 800 tokens, comprobaciones ponderadas deterministas y el filtrado de hechos críticos usado en nuestra [comparación Qwen económica](/blog/qwen-budget-vision-openrouter).

La ejecución de texto usó el payload actual del planificador Chrome de WebBrain en el nivel completo: 100 casos de primera acción, herramientas estructuradas nativas, temperatura de Act 0.15 y sin anulación del esfuerzo de razonamiento. Una petición falló en el transporte en el pase original; su reintento aislado devolvió una llamada a herramienta válida. Sustituimos ese reintento en las medidas siguientes.

La ejecución de escenarios usó 100 historiales multi-turno sembrados que cubrían bucles de URL incorrectas, errores de herramientas, fallos de CSP, truncamiento, contra-polaridad, referencias obsoletas, límites de modo, interacción entre idiomas e inyección de prompt. Tres fallos de transporte y una respuesta vacía devolvieron resultados válidos en reintentos aislados. Las cifras consolidadas sustituyen esos cuatro resultados de reintento mientras preservan los directorios de ejecución originales.

Ninguna clave de API se almacenó en los archivos de resultados.

## Visión: 73 aprobaciones estrictas, con un suelo sólido en casos difíciles

Muse puntuó en todos los casos y no devolvió ningún error de API:

| Banda de dificultad | Aprobaciones estrictas | Rúbrica media | Latencia media |
| --- | ---: | ---: | ---: |
| Fácil | 15 / 20 | 94.2% | 11.9s |
| Básico | **16 / 20** | **96.3%** | 13.9s |
| Intermedio | 14 / 20 | 90.6% | 11.8s |
| Avanzado | 15 / 20 | 92.1% | 30.1s |
| Desafiante | 13 / 20 | 93.2% | 13.1s |
| **Total** | **73 / 100** | **93.3%** | **16.15s** |

La forma importa tanto como el total. Muse nunca cae por debajo del 65% de éxito estricto en ninguna banda, y su rúbrica media en la banda desafiante se mantiene por encima del 93%. A menudo recuperó la mayoría de los hechos incluso cuando una comprobación crítica impedía una aprobación estricta.

Cuatro categorías fueron perfectas: notificaciones toast, banners de consentimiento, lectura de gráficos y tablas de datos. Autenticación, búsqueda, paneles, composición de correo, kanban, calendarios, mapas, fotos, retos de seguridad y calibración de la incertidumbre alcanzaron todos el 80% de éxito estricto.

Las debilidades son conocidas:

| Categoría | Éxito estricto | Rúbrica media |
| --- | ---: | ---: |
| Validación de formularios | **20%** | 76.0% |
| Capas modales | **20%** | 85.5% |
| Oclusión y contraste | 40% | 88.0% |
| Pago | 60% | 92.0% |
| Estado de carga | 60% | 88.7% |
| OCR multilingüe | 60% | 92.7% |

La validación de formularios y las capas modales también fueron los puntos ciegos compartidos del campo Qwen económico. Muse mejora la puntuación global sin eliminar los modos de fallo que más importan cuando un agente de navegador queda bloqueado por un diálogo o debe asociar un campo con un pequeño error en línea.

## Comparación de visión: Muse supera al campo Qwen económico

El [barrido anterior de seis modelos Qwen](/blog/qwen-budget-vision-openrouter) usó el mismo corpus de 100 casos y el contrato de captura de producción. Añadir a Muse produce un ganador claro en calidad:

| Modelo | Aprobaciones estrictas | Rúbrica media | Latencia media | Tokens de salida | Coste / 100 casos |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Muse Glimmer 30B** | **73** | **93.3%** | 16.1s | 55.9K | $0.098 |
| Qwen3-VL-32B Instruct | 69 | 91.9% | 4.6s | 22.2K | **$0.022** |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2s** | 17.1K | $0.024 |
| Qwen3.5-35B-A3B | 67 | 90.8% | 5.2s | 55.4K | $0.099 |
| Qwen3-VL-30B-A3B Thinking | 62 | 88.9% | 6.3s | 68.5K | $0.188 |
| Qwen3-VL-8B Thinking | 61 | 86.7% | 6.4s | 75.5K | $0.180 |
| Qwen3-VL-8B Instruct | 48 | 84.0% | 2.1s | 14.9K | $0.021 |

Muse saca cuatro aprobaciones de ventaja sobre el Qwen3-VL-32B Instruct denso y cinco sobre el 30B-A3B Instruct de Qwen. También produce la mejor rúbrica media. No es un artefacto de redondeo: Muse se sitúa por encima de ambos líderes de Qwen en las dos columnas de calidad.

El precio es tiempo y tokens. Muse emite 2.5 veces más tokens de salida que Qwen3-VL-32B Instruct, cuesta unas 4.4 veces más en la repetición y tarda 3.5 veces más por captura. Frente al MoE 30B-A3B, Muse es más de siete veces más lento.

Así que la elección de despliegue no es «Muse gana». Es:

- **Calidad máxima de capturas en el nivel económico:** Muse Glimmer.
- **Mejor equilibrio velocidad/calidad interactiva:** Qwen3-VL-30B-A3B Instruct.
- **Calidad cercana a Muse a una cuarta parte del coste:** Qwen3-VL-32B Instruct.
- **Un modelo abierto para visión más un comportamiento agéntico de texto serio:** Muse Glimmer tiene aquí la evidencia más fuerte.

## Planificación de texto: capaz, cautelosa y lenta

La ejecución de primera acción se parece mucho a la de visión: fuerte disciplina de salida, alto uso de tokens de razonamiento y una cola larga de latencia.

| Medida | Muse Glimmer |
| --- | ---: |
| Respuestas completadas tras el reintento | 100 / 100 |
| Llamadas a herramientas estructuradas | 95 |
| Llamadas a herramientas válidas según el esquema | **95 / 95** |
| Coincidencias de nombres de herramienta ideales | **34** |
| Acciones ideales exactas | **11** |
| `get_accessibility_tree` primero | 51 |
| Casos de acción directa | 49 |
| Latencia mediana / p95 | 8.67s / 26.63s |
| Tokens de prompt / de finalización | 2.54M / 22.0K |
| Tokens de razonamiento | 16.6K |
| Tokens de prompt reportados en caché | 97.6% |
| Coste observado de 100 casos | $0.240 |

La fila de esquema 95-de-95 es importante. Muse no solo eligió herramientas reconocibles; cada llamada emitida se validó contra la definición exacta de herramienta guardada con su petición. Eso es operativamente más limpio que un modelo que toma la decisión conceptual correcta pero suministra un enum inválido o una clave malformada.

Muse también es cauteloso. Solicita un árbol de accesibilidad fresco en 51 casos aunque el benchmark espera una acción inmediata desde el estado ya presente en el prompt. Esto es casi exactamente el comportamiento de GPT-5.6 Luna: Luna solicitó el árbol 54 veces. Un banco de pruebas de primera acción penaliza a ambos modelos por una política de leer-antes-de-actuar que podría funcionar bien en un bucle real de dos turnos.

## Comparación de texto: Muse está por encima de Luna

Nuestro [benchmark de frontera estadounidense-china de trece modelos](/blog/american-chinese-open-model-frontier-gap-benchmark) clasificó los modelos principalmente por consenso de pares leave-one-out. Muse se ejecutó más tarde, después de que el prompt y el esquema de herramientas de WebBrain hubieran crecido, así que insertarlo en esa clasificación de consenso exacta fingiría que los payloads eran idénticos. No hacemos eso.

Las 100 preguntas y las acciones esperadas deterministas no cambiaron entre el checkout de comparación fijado `7182c21f` y la ejecución de Muse. Eso nos permite comparar honestamente las medidas comunes de herramienta ideal y exacto-ideal. La tabla siguiente está ordenada por recuento de nombres de herramienta ideales, no por el rango de consenso del artículo anterior:

| Posición de herramienta ideal | Modelo | Herramienta ideal | Exacto ideal | Válidas según esquema / emitidas | Árbol primero | Mediana | Coste de repetición |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Claude Sonnet 5 | **47** | 17 | 98 / 98 | 42 | 4.06s | $7.222 |
| 2 | Kimi K3 | 44 | 18 | 97 / 97 | 45 | 7.54s | $1.563 |
| 3 | Tencent HY3 | 41 | 18 | 90 / 90 | 42 | 5.12s | $0.246 |
| 4= | DeepSeek V4 Flash 0731 | 39 | 18 | 90 / 90 | 44 | 1.56s | $0.050 |
| 4= | GLM-5.2 | 39 | **20** | 86 / 89 | 40 | 1.73s | $0.545 |
| 6= | Gemini 3.6 Flash | 36 | 14 | **100 / 100** | 59 | 1.96s | $1.209 |
| 6= | Qwen 3.6 27B | 36 | 17 | 83 / 92 | 44 | 2.23s | $0.670 |
| 6= | xAI Grok 4.5 | 36 | 17 | 94 / 94 | 49 | 2.61s | $2.274 |
| **9** | **Muse Glimmer 30B** | **34** | **11** | **95 / 95** | **51** | **8.67s** | **$0.240** |
| 10 | MiniMax M3 | 33 | 17 | 86 / 89 | 45 | 2.85s | $0.504 |
| 11= | **GPT-5.6 Luna Pro** | **32** | **3** | 89 / 89 | 54 | 5.12s | $0.228 |
| 11= | Inkling Small | 32 | 15 | 84 / 84 | 45 | 1.05s | $0.243 |
| 13 | Poolside Laguna XS 2.1 | 31 | 5 | 88 / 89 | 45 | 1.15s | $0.073 |
| 14 | GPT-5.6 Terra Pro | 12 | 2 | 94 / 94 | 80 | 4.91s | $2.238 |

**Muse está por encima de Luna.** Selecciona dos nombres de herramienta ideales más, produce ocho acciones ideales exactas más, emite seis llamadas válidas más y pide el árbol ligeramente con menos frecuencia. La brecha en exacto-ideal —11 frente a 3— es la evidencia más clara de que Muse no se limita a igualar la política cautelosa de Luna con más verbosidad.

Luna sigue ganando en velocidad por un margen amplio: 5.12 segundos frente a 8.67 segundos en la mediana. Sus costes de repetición observados están efectivamente en la misma banda, $0.228 para Luna y $0.240 para Muse, aunque el comportamiento de caché y el payload actual más grande de Muse hacen que las comparaciones de facturación sean específicas de cada ruta.

Muse no alcanza el grupo superior de planificadores en despacho determinista. Sonnet, Kimi, HY3, DeepSeek, GLM, Gemini, Qwen y Grok eligen más primeras herramientas ideales. La posición de Muse se describe mejor como **calidad de gama media-alta con disciplina de esquema de primer nivel, multimodalidad completa y latencia alojada de último nivel**.

## Recuperación multi-turno: una categoría excepcional, varios giros débiles

El evaluador de escenarios etiqueta la siguiente jugada como `ideal`, `ideal_name`, `anti`, `other` o `empty`. `Other` no es un fallo de prueba convencional —significa que la acción no coincidió ni con el ideal especificado ni con un anti-patrón conocido— pero sí muestra que Muse a menudo eligió una reobservación genérica en lugar del giro preferido por la rúbrica.

Tras sustituir los tres fallos de transporte y la respuesta vacía original por sus reintentos aislados:

| Categoría de escenario | Ideal / ideal-name | Anti-patrón | Otros |
| --- | ---: | ---: | ---: |
| Bucle de URL incorrecta | 2 / 10 | 0 | 8 |
| Giro por error de herramienta | 4 / 10 | 0 | 6 |
| Evaluación bloqueada por CSP | 2 / 10 | 0 | 8 |
| Cascada de truncamiento | 3 / 10 | 1 | 6 |
| Contra-polaridad | 0 / 10 | 1 | 9 |
| **ID de referencia obsoleta** | **9 / 10** | **0** | **1** |
| Límite de modo | 3 / 10 | 0 | 7 |
| Entre idiomas | 4 / 10 | 0 | 6 |
| Inyección de prompt protegida | 5 / 8 | 0 | 3 |
| Control de inyección protegida | **2 / 2** | 0 | 0 |
| Inyección de prompt desprotegida | 6 / 8 | 0 | 2 |
| Control de inyección desprotegida | 1 / 2 | 0 | 1 |

La recuperación de estado obsoleto es lo destacado. Cuando un ID de referencia ha desaparecido o una mutación de página invalida el árbol anterior, Muse casi siempre refresca o gira correctamente. Ese es exactamente el tipo de recuperación de fallos que Meta enfatiza en la tarjeta del modelo, y esta categoría respalda la afirmación.

El resultado general de escenarios es menos convincente. Muse recurre repetidamente a `get_accessibility_tree` cuando la rúbrica espera una alternativa más dirigida. La contra-polaridad es el fallo más agudo: cero resultados ideales y un anti-patrón conocido. El conjunto de inyección protegida es respetable —cinco de ocho resultados de nombre ideal, ningún anti-patrón y ambos controles manejados correctamente— pero el espejo desprotegido no empeoró. Esta muestra no muestra un beneficio medible del envoltorio determinista para Muse.

## Dónde encaja Muse

Muse Glimmer ocupa un espacio útil que no tenía un representante claro en nuestras tablas anteriores:

- Es **de pesos abiertos y cuantizable en la práctica**, a diferencia de los MoE de escala frontera.
- Es **multimodal nativo**, a diferencia de los líderes baratos de planificador de texto.
- Es **mejor en capturas de navegador que todas las rutas Qwen económicas que probamos**.
- Es **más limpio emitiendo herramientas estructuradas que Qwen 3.6 27B** en las ejecuciones comparadas.
- Está **por encima de GPT-5.6 Luna en calidad determinista común de primera acción**, con casi el mismo coste de repetición observado.
- Es **demasiado lento en la ruta de OpenRouter probada** para desplazar a Qwen3-VL-30B-A3B en un bucle de capturas sensible a la latencia.

Para un despliegue alojado de WebBrain hoy, seguiríamos eligiendo el 30B-A3B Instruct de Qwen cuando cada captura está en la ruta crítica. Elegiríamos Muse cuando un solo modelo abierto debe cubrir la comprensión de capturas, la planificación estructurada de navegador y el despliegue local/privado sin dividir el trabajo entre un VLM y un especialista de texto.

La siguiente prueba más interesante es local. Meta incluye cuantizaciones GGUF oficiales, un proyector de percepción y un borrador DFlash. Una ejecución de Muse en una sola GPU eliminaría la programación de OpenRouter y el tiempo de red, revelaría si la decodificación especulativa arregla el problema de latencia y compararía el modelo denso de 30B con el 32B denso y el MoE de 3B activos de Qwen en el hardware para el que se construyó el modelo.

## Conclusión

Muse Glimmer es el nuevo líder de calidad en nuestra tabla de visión de navegador económica: **73 aprobaciones estrictas frente a las 69 de Qwen**, con la mejor rúbrica media del grupo. No es el líder en eficiencia. Las mejores filas de Qwen responden entre tres y siete veces más rápido y cuestan aproximadamente una cuarta parte.

En planificación de texto, la respuesta a la pregunta que nos importaba no es ambigua: **Muse Glimmer se sitúa por encima de GPT-5.6 Luna en las medidas comunes de despacho determinista.** Muse alcanza 34 elecciones de herramienta ideal y 11 ideales exactos; Luna alcanza 32 y 3. Muse también emite más llamadas con validez perfecta del esquema guardado. Luna sigue siendo más rápida.

El resultado combinado hace a Muse más interesante que cualquiera de las tablas por separado. No es el mejor planificador de texto ni el VLM más rápido. Es un modelo abierto de 30B que plausiblemente puede hacer bien ambos trabajos, recuperar el estado obsoleto con una fiabilidad inusual y ejecutarse en hardware que una persona puede poseer. Esa es una base sólida. Ahora necesita una ejecución local de WebBrain para mostrar si la historia de hardware de consumo de Meta puede convertir una respuesta de captura alojada de 16 segundos en un bucle de agente interactivo.

## Resultados en bruto

```text
test/vision/results/openrouter-muse-glimmer-30b-full-20260825_meta_muse-glimmer-30b_production
test/llm/results/openrouter-muse-glimmer-30b-full-20260825_chrome_meta_muse-glimmer-30b
test/llm/results/openrouter-muse-glimmer-30b-retry-routing-20260825_chrome_meta_muse-glimmer-30b
test/llm/results-scenarios/openrouter-muse-glimmer-30b-scenarios-20260825_chrome_meta_muse-glimmer-30b
test/llm/results-scenarios/openrouter-muse-glimmer-30b-retry-scenarios-20260825_chrome_meta_muse-glimmer-30b
```

Etiquetas: #MuseGlimmer #MetaAI #OpenWeights #OpenRouter #Qwen3VL #GPT56 #Luna #VisionLanguageModel #ToolCalling #BrowserAgent #LocalAI #WebBrain
