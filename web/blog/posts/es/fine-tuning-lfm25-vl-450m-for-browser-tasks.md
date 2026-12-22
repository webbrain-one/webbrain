---
title: >
  De 16K a 50K capturas de pantalla del navegador: ajuste fino de LFM2.5-VL-450M
slug: fine-tuning-lfm25-vl-450m-for-browser-tasks
sortOrder: -230
date: 2026-08-22
readTime: 10 min read
description: >
  Cómo WebBrain convirtió el modelo visión-lenguaje de 450M de Liquid AI en un especialista de navegador usando un primer dataset revisado de 16,646 ejemplos, un segundo dataset dirigido de 50,000 ejemplos, LoRA y un test retenido de 100 casos.
excerpt: >
  El modelo base en bruto arrancaba cerca de cero en el contrato estricto de navegador de WebBrain. Dos rondas de datos lo llevaron a 44/100 en el paquete WebGPU desplegado —por encima de una ejecución de LFM 3B y en la misma banda que modelos Qwen y Gemma mucho más grandes.
titleTag: >
  Ajuste fino de LFM2.5-VL-450M para tareas de navegador - Blog de WebBrain
ogTitle: >
  De 16K a 50K capturas: construyendo WebBrain VL 2 450M
ogDescription: >
  Un relato reproducible de los datos, el entrenamiento LoRA, la validación, la exportación a ONNX y el benchmark en navegador detrás del modelo visual WebGPU de 450M de WebBrain.
twitterTitle: >
  La historia del ajuste fino detrás de WebBrain VL 2 450M
twitterDescription: >
  Modelo base: casi cero aprobaciones estrictas. Primer dataset: 30/100. Dataset de 50K: 36/100 en PyTorch y 44/100 en el paquete WebGPU desplegado.
keywords:
  - WebBrain VL 2 450M
  - LFM2.5-VL-450M
  - Liquid AI
  - fine-tuning
  - LoRA
  - browser screenshots
  - GUI dataset
  - WebGPU
  - ONNX
  - teacher distillation
tags:
  - WebBrain VL 2 450M
  - LFM2.5-VL-450M
  - Liquid AI
  - LoRA
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **El primer resultado del benchmark fue lo bastante malo como para ser útil.** LFM2.5-VL-450M de serie podía recuperar fragmentos del estado del navegador, pero casi nunca satisfacía el contrato exacto de seis secciones para capturas de WebBrain. Mantuvimos el modelo pequeño y cambiamos los datos. Una primera ronda de entrenamiento construida alrededor de un objetivo de 20K produjo 16,646 ejemplos aceptados. Una segunda ronda amplió el corpus a exactamente 50,000 capturas y apuntó a los fallos restantes. El resultado desplegado ahora aprueba 44 de los mismos 100 casos retenidos —y se ejecuta dentro del navegador mediante WebGPU.
---

## ¿Por qué empezar con LFM2.5-VL-450M?

La forma obvia de mejorar la calidad visual es usar un modelo más grande. Para el fallback local de WebBrain, esa respuesta está incompleta. El modelo debe descargarse dentro de una extensión, encajar junto a la carga principal del navegador, mantener las capturas en el dispositivo y ejecutarse en implementaciones WebGPU de consumo.

[LFM2.5-VL-450M de Liquid AI](https://huggingface.co/LiquidAI/LFM2.5-VL-450M) nos dio una forma inicial útil: un checkpoint multimodal genuinamente pequeño, una arquitectura que podía exportarse para inferencia en navegador y una familia de modelos diseñada para adaptarse. El checkpoint en bruto no era bueno en nuestro contrato de respuesta particular. Ese era el experimento.

El objetivo fue deliberadamente estrecho. Dada una ventana gráfica del navegador de 1280×720, producir seis secciones para un agente de automatización de navegador:

1. propósito de la página y tarea actual;
2. texto visible exacto;
3. controles e inputs accionables;
4. señales de estado, selección, carga o validación;
5. bloqueadores como modales, capas de consentimiento y desafíos de seguridad;
6. incógnitas, texto ilegible e incertidumbre.

La meta no era enseñarle a un modelo de 450M toda la visión por computadora. Era hacerlo mucho mejor en esta única llamada de producción.

## La barrera de evaluación invariable

Congelamos una suite de 100 casos antes de seleccionar el checkpoint final. Abarca pantallas de autenticación, resultados de búsqueda, pago, validación, modales, mensajes toast, estados de carga, banners de consentimiento, paneles, gráficos, tablas, correo electrónico, kanban, calendarios, mapas, fotos, OCR multilingüe, oclusión, desafíos de seguridad y calibración de la incertidumbre.

La [suite es pública en GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision). Las imágenes de entrenamiento y validación se revisaron por coincidencia exacta y perceptual con esos 100 casos. El benchmark se ejecutó solo después de la selección del checkpoint; no se usó como pérdida de entrenamiento ni oráculo de parada anticipada.

Esa separación importa. Sin ella, «44/100» podría significar simplemente que el modelo memorizó nuestra prueba de release.

## Ronda uno: un objetivo de 20K, 16,646 ejemplos aceptados

El primer corpus se planificó como un dataset de GUI de navegador de aproximadamente 20K. Las verificaciones de licencias, la deduplicación, la validación estructural y la revisión de etiquetas dejaron **16,646 filas aceptadas**:

| Fuente | Filas aceptadas | Rol |
| --- | ---: | --- |
| HuggingFaceM4/WebSight | 9,561 | Diseños de páginas web amplios y texto |
| Farama Foundation MiniWoB++ | 4,592 | Tareas y controles compactos de navegador |
| docling-project/ScreenParse | 2,493 | Análisis de pantalla y estructura de GUI |
| **Total** | **16,646** | Primer corpus de entrenamiento congelado |

Cada captura se emparejó con el system prompt de producción de WebBrain y una respuesta de profesor de seis secciones. La respuesta importaba tanto como la imagen: un modelo puede reconocer una pantalla de inicio de sesión y aun así fallar en WebBrain si inventa etiquetas, omite bloqueadores o ignora las secciones requeridas.

Este primer ajuste fino LoRA movió el resultado del linaje de release de **0/100 aprobaciones estrictas y 4.17% de rúbrica media** a **30/100 y 70.06%** bajo la misma ruta de evaluación PyTorch/Transformers. No estaba listo para producción, pero demostró que la base pequeña tenía una capacidad sustancial específica de la tarea.

## Ronda dos: conservar las filas útiles y apuntar a los fallos

El corpus de 50K no tiró la ronda uno. Conservó los 16,646 ejemplos revisados y añadió **33,354 capturas dirigidas de GUI de navegador**, produciendo exactamente 50,000 filas únicas:

| Componente | Filas |
| --- | ---: |
| Corpus revisado de la ronda uno | 16,646 |
| Corpus sintético dirigido de GUI de navegador | 33,354 |
| **Total** | **50,000** |

«Sintético» aquí no significa que un generador de imágenes pintara sitios web aproximados. Generamos interfaces de navegador HTML/CSS controladas y las renderizamos como capturas en un navegador real. Eso nos dio conocimiento exacto de las etiquetas, estados, bloqueadores, controles deshabilitados, superposiciones, contraste y cadenas multilingües presentes en cada escena.

La mezcla dirigida se concentró en los modos de fallo expuestos por la ronda uno: 8,000 ejemplos de OCR multilingüe, 4,500 formularios, 3,500 estados de modales y consentimiento, 3,500 tablas, 2,500 escenas de autenticación, 2,500 estados de carga, 2,500 paneles, 2,500 calendarios, 1,500 ejemplos de oclusión y contraste, más observaciones generales de navegador.

Las etiquetas de profesor las generó principalmente `qwen/qwen3.6-35b-a3b`, con 366 etiquetas aceptadas de una variante local Q4. Los filtros estructurales y de anclaje rechazaron salidas malformadas, pero las etiquetas de profesor aún pueden contener errores de OCR u alucinaciones; la ficha del dataset lo dice explícitamente.

La división final contiene **46,879 filas de entrenamiento y 3,121 filas de validación**, agrupadas por tarea/sitio y deduplicadas por identidad de imagen.

El [dataset de 50K está publicado en Hugging Face](https://huggingface.co/datasets/webbrain-one/webbrain-vl-2-450M-dataset), con procedencia a nivel de fila, metadatos de división, identificadores de profesor y comprobaciones de fuga documentadas en su ficha de dataset.

## Entrenar menos del uno por ciento del modelo

La ronda dos usó ajuste fino LoRA supervisado en una RTX 4090 con 24 GB de VRAM:

| Ajuste | Valor |
| --- | --- |
| Checkpoint base | LiquidAI/LFM2.5-VL-450M |
| Parámetros totales | 452,847,616 |
| Parámetros LoRA entrenables | 4,128,768, aproximadamente 0.91% |
| Configuración de LoRA | rank 16, alpha 32, dropout 0.05 |
| Tamaño de lote efectivo | 16 |
| Precisión | BF16 |
| Duración del entrenamiento | una época, 2,929 pasos |
| VRAM pico | 23,272 MiB |

La pérdida de validación siguió mejorando hasta el final. El evaluador determinista posterior al entrenamiento midió 0.326301 en el paso 2,500 y 0.324976 en el paso 2,929, así que seleccionamos el checkpoint final en lugar de parar temprano.

Solo el adaptador es pequeño. Una vez fusionado, el modelo publicado sigue siendo de la misma clase de 453M parámetros que su base; añadir más ejemplos de entrenamiento cambia los pesos, no el número de parámetros.

## Qué cambió a lo largo de las dos rondas

La comparación de linaje más limpia usa el mismo evaluador PyTorch/Transformers:

| Checkpoint | Ejemplos de entrenamiento | Aprobaciones estrictas | Rúbrica media | Errores |
| --- | ---: | ---: | ---: | ---: |
| LFM2.5-VL-450M de serie | 0 | 0/100 | 4.17% | 0 |
| WebBrain V1 | 16,646 | 30/100 | 70.06% | 0 |
| **WebBrain V2** | **50,000** | **36/100** | **74.99%** | **0** |

La primera ronda de datos produjo la ganancia dramática. La segunda produjo una mejora menor pero real en la misma suite retenida: seis aprobaciones completas adicionales y 4.93 puntos de rúbrica media. Esa es una curva de ajuste fino conocida. Una vez que un modelo pequeño aprende la tarea amplia y la gramática de salida, más datos mejoran sobre todo los casos límite difíciles en lugar de recrear el primer salto.

El [benchmark de modelos diminutos](/blog/tiny-vision-models-qwen38-reference/) anterior reportó el checkpoint 450M en bruto en 1/100 y 21.6% a través de MLX. Ese es un stack de inferencia y decodificación distinto de la fila PyTorch del linaje de release de arriba, así que no restamos un número del otro. Ambas mediciones cuentan la misma historia práctica: el modelo sin ajustar estaba muy por debajo de los checkpoints específicos de navegador.

## El resultado desplegado en WebGPU

El éxito del entrenamiento no basta si la exportación al navegador se derrumba. Fusionamos el adaptador, exportamos el modelo a ONNX, mantuvimos las embeddings y el codificador visual en FP16 para preservar el detalle de texto pequeño y de GUI, y cuantizamos el decodificador fusionado a Q4 simétrico.

El paquete desplegado superó una prueba de humo real de Transformers.js/WebGPU y produjo este resultado de la barrera de release:

| Despliegue | Aprobaciones estrictas | Rúbrica media | Finalización de seis secciones | Errores |
| --- | ---: | ---: | ---: | ---: |
| WebBrain V2, PyTorch | 36/100 | 74.99% | — | 0 |
| **WebBrain V2, ONNX Q4/FP16** | **44/100** | **76.24%** | **87/100** | **0** |

![Resultados de aprobaciones estrictas de webbrain-vl-2, tres tamaños de Qwen 3.5, gemma4-e4b y lfm-2.5-vl-1.6b](/assets/browser-vision-benchmark-strict-passes.png)

*La fila de WebGPU desplegado se muestra junto a los mismos resultados del benchmark de modelos compactos que usamos en nuestra comparación ampliada.*

La cuantización normalmente no promete más calidad. La generación autorregresiva puede desplazarse con el formato numérico, los kernels del runtime y el comportamiento de decodificación, y en esta suite esos desplazamientos cruzaron más umbrales estrictos. Publicamos ambas filas en vez de fingir que un runtime es una propiedad universal del checkpoint.

El [modelo fusionado](https://huggingface.co/webbrain-one/webbrain-vl-2-450M) y el [paquete ONNX listo para WebGPU](https://huggingface.co/webbrain-one/webbrain-vl-2-450M-onnx) están disponibles en Hugging Face.

## Un especialista de 450M frente a modelos mucho más grandes

El modelo de 450M ajustado hizo algo que su tamaño en bruto no predeciría. Su resultado desplegado de 44/100 cae en la misma banda de aprobaciones estrictas que Qwen 3.5 2B con 39/100 y Gemma 4 E4B con 41/100. Qwen y Gemma conservan puntuaciones de rúbrica media más altas, así que la afirmación correcta es paridad específica de la tarea, no superioridad universal.

![Diagrama de dispersión de rendimiento frente a parámetros para webbrain-vl-2, Qwen 3.5, gemma4-e4b y lfm-2.5-vl-1.6b](/assets/browser-vision-model-size.png)

*Con los parámetros en X y las aprobaciones estrictas en Y, el modelo de 450M específico de navegador destaca en la parte superior izquierda. Gemma E4B se muestra en su clase efectiva de 4B.*

El resultado frente a LFM2.5-VL-3B es más dramático. La ejecución de 3B en MLX obtuvo 0/100 aprobaciones estrictas y una rúbrica media de 7.76% porque ignoró repetidamente el contrato numerado de seis secciones. WebBrain V2 siguió ese contrato con mucha más fiabilidad y obtuvo 44/100 pese a tener aproximadamente una séptima parte de parámetros.

Eso **no** prueba que 450M sea un modelo visual generalmente más fuerte que LFM 3B. Prueba algo más útil para la ingeniería de producto: bajo el prompt de observación de navegador y el evaluador exactos de WebBrain, el especialista más pequeño es mucho más eficaz que el checkpoint grande de serie.

Reconocimiento para Liquid AI. Un ajuste fino solo puede exponer la capacidad y la adaptabilidad que existen en la base. LFM2.5-VL-450M nos dio suficiente de ambas para construir un especialista de navegador útil sin convertir la extensión en un aparato de inferencia de varios gigabytes.

## Un stack de WebBrain mucho más barato

WebBrain puede separar la planificación y la visión en lugar de pagar una API multimodal en cada turno:

1. Ejecutar el bucle principal de texto y herramientas a través de un planificador alojado económico como [Poolside Laguna S 2.1 en OpenRouter](/blog/poolside-laguna-s-openrouter-planner-benchmark/).
2. Enrutar la minoría de llamadas que realmente necesitan píxeles a WebBrain VL 2 450M localmente a través de WebGPU.
3. Seguir corroborando las observaciones de alto impacto con DOM, accesibilidad y estado nativo del navegador.

La economía es atractiva. Nuestra reproducción guardada del planificador Laguna S de alto razonamiento en 100 casos reportó **$0.0227**, mientras que una reproducción aparte del planificador GPT-5.6 Luna Pro en 100 casos reportó **$0.228**, unas diez veces más. Esas ejecuciones usaron revisiones distintas del benchmark y no deben tratarse como una comparación controlada de facturación, pero muestran la escala del nivel de presupuesto disponible. Los precios y el comportamiento de caché de OpenRouter también pueden cambiar.

El lado de visión local no añade ninguna factura remota de tokens de imagen tras la descarga del modelo. Eso hace plausible ejecutar WebBrain con una API barata solo de texto y un fallback privado de capturas local con un coste observado de planificación aproximadamente un orden de magnitud menor que una ruta alojada ya económica como Luna, sin renunciar por completo a la recuperación visual.

Si puedes ejecutar un modelo multimodal local potente o prefieres una API de visión de frontera, esas siguen siendo excelentes opciones. El punto es que ya no son la única manera coherente de darle ojos a un agente de navegador.

## Lo que el experimento nos enseñó

Más parámetros son un poderoso prior de propósito general. Mejores datos son un poderoso prior específico del producto.

El modelo de 450M de serie no era suficientemente bueno para el contrato de capturas de WebBrain. Los primeros 16,646 ejemplos aceptados le enseñaron la tarea. El corpus de 50K amplió los estados difíciles del navegador y mejoró de nuevo el resultado retenido. La exportación a ONNX preservó —y en esta ejecución de release mejoró ligeramente— el comportamiento en el runtime que los usuarios ejecutarán realmente.

Ese es el poder del ajuste fino: no hacer que 450M sea universalmente igual a 4B, sino hacer que 450M sea inusualmente bueno en el trabajo preciso que tu sistema necesita.

Etiquetas: #WebBrain #LFM25VL #LiquidAI #FineTuning #LoRA #WebGPU #ONNX #BrowserVision #LocalAI #TeacherDistillation
