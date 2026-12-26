---
title: Ling 3.0 Flash VL comparado con modelos de visión económicos
slug: ling30-flash-vl-compared-with-budget-vision-models
sortOrder: -340
date: 2026-10-07
readTime: 7 min read
description: Ling 3.0 Flash VL obtiene 65 de 100 capturas de pantalla de navegador por $0.0054 en OpenRouter, comparado con seis modelos de visión Qwen económicos que usan las mismas imágenes, el mismo prompt y la misma rúbrica archivada.
excerpt: Ling cuesta menos que cada referencia Qwen económica en nuestras ejecuciones guardadas, con 65 aprobaciones estrictas y una latencia media de 3.57 segundos. El razonamiento sigue apareciendo a pesar de los kwargs desactivadores, y 22 respuestas alcanzan el límite de salida.
titleTag: Ling 3.0 Flash VL comparado con modelos de visión económicos - Blog de WebBrain
ogTitle: Ling 3.0 Flash VL comparado con modelos de visión económicos
ogDescription: Una prueba real de 100 capturas de pantalla frente a seis referencias Qwen económicas. Los mismos insumos de producción y evaluador, resultados de servicio fechados y evidencia bruta de OpenRouter.
twitterTitle: Ling 3.0 Flash VL frente a modelos de visión Qwen económicos
twitterDescription: 65 aprobaciones estrictas, una latencia media de 3.57 segundos y una factura de $0.0054 por 100 capturas de pantalla. Un precio fuerte, con advertencias sobre el razonamiento y el formato de salida.
keywords:
  - Ling 3.0 Flash VL
  - inclusionAI
  - budget vision models
  - Qwen3-VL
  - Qwen3.5-35B-A3B
  - OpenRouter
  - screenshot benchmark
  - browser agent
tags:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Qwen3-VL
  - Qwen 3.5-35B-A3B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.0 Flash VL completa nuestra prueba de visión de navegador con 100 capturas de pantalla con 65 aprobaciones estrictas, una puntuación media de rúbrica del 88.1% y una factura reportada de apenas $0.0054.** Su latencia media de 3.57 segundos se sitúa entre las dos referencias de visión Qwen económicas más potentes: 30B-A3B Instruct con 2.23 segundos y 32B Instruct con 4.61 segundos. Ling es la ejecución medida más barata de esta comparación, pero su presupuesto de salida y su formato de respuesta requieren atención.

## Esta vez, capturas de pantalla reales

Nuestra [comparación de Ling 3.0, Nex y MiniMax](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) anterior probó llamadas de planificador solo de texto. Aquí Ling recibe **100 capturas de pantalla reales de 1280×720** a través de `image_url`, sin árboles de accesibilidad ni texto de página extraído. La tarea es describir el viewport actual para el agente de planificación de WebBrain. No le pedimos que elija herramientas ni ejecute acciones del navegador.

La [tarjeta del modelo de inclusionAI](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL) describe un modelo nativo de imagen/vídeo con **124B de parámetros totales, 5.5B activos por token** y un contexto de hasta 256K. La [ruta de OpenRouter](https://openrouter.ai/inclusionai/ling-3.0-flash-vl) admite entradas visuales. El pequeño recuento de activos concierne al cómputo por token; no convierte esto en un modelo de 5.5B para cargar localmente.

Lo comparamos con los seis modelos de nuestro [benchmark de visión Qwen económico](/blog/qwen-budget-vision-openrouter). **Solo Ling se prueba de nuevo el 7 de octubre; las respuestas de Qwen siguen siendo sus ejecuciones del 22 de agosto.** Reutilizamos las mismas imágenes, el prompt de producción, las preguntas y el evaluador. El informe comprueba cada hash de imagen, verifica los bytes del prompt/scorer/question/rúbrica contra la revisión de Git de agosto y reproduce exactamente las **600 puntuaciones de casos históricos**.

Cada solicitud usa mensajes de sistema y de usuario separados, **temperature 0**, **max_tokens 800**, uso en streaming y los kwargs originales de plantilla de chat `enable_thinking: false`, `think: false` y `thinking: false`. El texto del usuario es fijo; no se envían preguntas de enfoque específicas del caso. Mantenemos el enrutamiento automático del proveedor y usamos concurrencia dos. Las 100 respuestas de Ling provinieron de **Novita**, sin errores de API ni reintentos. Un preflight separado de una imagen está archivado pero excluido de la clasificación y de la factura de 100 casos.

## Siete modelos, un contrato de capturas de pantalla

El prompt de producción solicita seis secciones: propósito de la página, cadenas visibles exactas, estados de los campos de entrada, señales de estado, bloqueos e incógnitas. El evaluador determinista original combina comprobaciones de hechos ponderadas con una puntuación proporcional de la estructura de secciones. Una aprobación estricta alcanza el umbral del caso y supera todas las comprobaciones críticas. **Las seis secciones completas se miden por separado, en lugar de ser una barrera de aprobación dura e independiente.** Estas son aprobaciones de rúbrica, no tareas de navegador completadas ni un juicio humano sobre la inteligencia visual general.

| Modelo | Fecha de ejecución | Aprobaciones estrictas / 100 | Rúbrica media | Latencia media | Tokens de finalización | Coste reportado / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3-VL-32B Instruct | 22 ago | **69** | **91.9%** | 4.61s | 22.2K | $0.0216 |
| Qwen3-VL-30B-A3B Instruct | 22 ago | 68 | 91.3% | 2.23s | 17.1K | $0.0243 |
| Qwen3.5-35B-A3B | 22 ago | 67 | 90.8% | 5.21s | 55.4K | $0.0721 |
| Ling 3.0 Flash VL | 7 oct | 65 | 88.1% | 3.57s | 51.8K | **$0.0054** |
| Qwen3-VL-30B-A3B Thinking | 22 ago | 62 | 88.9% | 6.33s | 68.5K | $0.1882 |
| Qwen3-VL-8B Thinking | 22 ago | 61 | 86.7% | 6.37s | 75.5K | $0.1799 |
| Qwen3-VL-8B Instruct | 22 ago | 48 | 84.0% | **2.12s** | 14.9K | $0.0206 |

Ling queda cuatro aprobaciones por detrás de 32B Instruct y tres por detrás de 30B-A3B Instruct, mientras supera a ambas variantes de razonamiento de Qwen en número de aprobaciones estrictas y latencia media. Frente a 32B, ambos modelos aprueban 58 pantallas; Ling aprueba solo siete y Qwen solo once. Frente a 30B-A3B Instruct, los recuentos correspondientes son 58, siete y diez. Estas pequeñas diferencias provienen de una ejecución por modelo y de fechas de servicio distintas; no establecen una clasificación estadística estable.

La tabla usa **la suma real de `usage.cost`**, con 100 registros numéricos de coste por modelo. Revisar de nuevo los archivos históricos arroja **$0.07214 para Qwen3.5-35B-A3B**, en lugar de los $0.099 de la publicación anterior, y **$0.50678 para las seis ejecuciones de Qwen**. Esta comparación usa esas facturas brutas reproducibles. Toda latencia en esta tabla es una media, no una mediana.

## El razonamiento sobrevive a los kwargs desactivadores

La factura de Ling cubre **120,800 tokens de prompt** y **51,778 tokens de finalización**, incluidos **33,885 tokens de razonamiento reportados**. Las 100 respuestas reportan uso de razonamiento a pesar de los kwargs desactivadores de razonamiento de la solicitud. Por tanto, no podemos llamar a esto una ejecución efectiva sin razonamiento. La tarjeta del modelo documenta `enable_thinking: false` para el servicio directo, pero enviarlo a través de esta ruta no eliminó el razonamiento reportado.

La ruta devuelve **22 respuestas con `finish_reason: "length"`**. Eso importa bajo un presupuesto de 800 tokens: la configuración medida a veces no logra entregar la descripción final concisa que el planificador espera. No elevamos el límite ni cambiamos los controles de razonamiento para Ling, porque eso cambiaría el protocolo respecto a las ejecuciones de Qwen guardadas. Una ejecución separada con control de razonamiento verificado o un presupuesto mayor podría medir otra configuración; estos resultados no predicen su puntuación.

El caso **046** hace visible la distinción. La captura de pantalla tiene un toast de fallo de subida que dice “Upload failed” y “Network connection lost.” Ling identifica esas cadenas dentro de una respuesta larga de análisis/redacción, y luego alcanza el límite antes de producir la sección de señales de estado solicitada. Obtiene un **33.3%** y falla las comprobaciones críticas del toast. Vio la evidencia relevante, pero no la entregó en la sección comprobada por el evaluador.

También existe una limitación del evaluador. En el **caso 021**, Ling describe la página como “Sign-in page” y enumera correctamente el encabezado y los controles de Atlas. La comprobación de propósito archivada acepta “sign in” o “login,” pero no la grafía con guion, así que marca un fallo crítico. Dejamos la rúbrica de agosto sin cambios para todos los modelos y mostramos este ejemplo para que quede claro el emparejamiento literal de la puntuación. No es una medida directa de con qué frecuencia el modelo entiende una pantalla de inicio de sesión.

El analizador de secciones encuentra las seis secciones numeradas en **98 respuestas**; ninguna salida está vacía. Un análisis numerado puede por sí mismo asemejarse a esa estructura, así que la cobertura de secciones por sí sola no establece un formato correcto. La puntuación usa el `content` final; los nuevos flujos brutos conservan la evidencia separada de razonamiento. Los campos históricos `reasoningChars: 0` reflejan la convención de campos de flujo del ejecutor anterior, no la prueba de que no hubo razonamiento.

## Dónde difieren los resultados visuales

Tasas de aprobación estricta por dificultad, con 20 capturas de pantalla en cada banda:

| Banda | 32B Inst | 30B-A3B Inst | 35B-A3B | Ling 3.0 VL | 30B-A3B Think | 8B Think | 8B Inst |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Fácil | 70% | 70% | 80% | 70% | 65% | 65% | 60% |
| Básico | 75% | 80% | 70% | 70% | 80% | 70% | 65% |
| Intermedio | 80% | 70% | 60% | 65% | 65% | 65% | 50% |
| Avanzado | 65% | 60% | 70% | 70% | 50% | 55% | 35% |
| Desafiante | 55% | 60% | 55% | 50% | 50% | 50% | 30% |

Ling se mantiene firme en pantallas avanzadas y luego cae a diez aprobaciones en la banda desafiante. Las categorías revelan fortalezas y debilidades más específicas; cada una tiene solo cinco casos, así que un resultado cambia la tasa en veinte puntos.

| Categoría | Ling aprobaciones / 5 | Mejor Qwen individual aprobaciones / 5 |
| --- | ---: | ---: |
| OCR multilingüe | **3** | 2 |
| Calendario | 5 | 5 |
| Lectura de gráficos | 5 | 5 |
| Validación de formularios | 1 | 1 |
| Superposiciones modales | 0 | 1 |
| Banners de consentimiento | 2 | 5 |
| Oclusión y contraste | 2 | 5 |

El OCR multilingüe es la ventaja de categoría más clara de Ling en este corpus pequeño. Igualar los resultados perfectos de calendario, gráficos, tablas y kanban, pero no resuelve los fallos comunes de superposición y validación del nivel económico. **Las dieciocho capturas de pantalla que fallaron para todos los modelos Qwen también fallan para Ling.** Sus siete aprobaciones únicas frente a cualquiera de las dos referencias líderes de Qwen ocurren en otra parte; añadir Ling no elimina ese conjunto de fallos compartidos.

## Muy barato, con una duda de configuración

Todas las respuestas de Ling usan las tarifas promocionales de Novita capturadas el 7 de octubre: **$0.021/M de entrada, $0.0616/M de salida y $0.0042/M de entrada en caché**, anunciadas como un descuento del 72%. El uso reporta **20,480 tokens de prompt en caché**, o el **17.0%** del total de prompt. La factura observada refleja por tanto tanto la promoción como este estado de caché. No es una garantía de precio futuro ni una prueba de velocidad sin caché.

Con la factura medida, 1,000 capturas de pantalla equivalentes costarían unos **$0.054**, asumiendo el mismo uso de tokens, tarifas y condiciones de caché. Eso es aproximadamente cuatro veces más barato que la ejecución guardada de 32B Instruct y 4.5 veces más barato que 30B-A3B Instruct. Las solicitudes exitosas de Ling tienen una **mediana de 3.46 segundos** y un **p95 de 4.88 segundos**, mientras que la tabla completa conserva las medias para que sean comparables.

Para este contrato de producción exacto, Qwen3-VL-30B-A3B Instruct conserva la mejor combinación medida de aprobaciones estrictas y latencia. Ling ofrece una factura sustancialmente más baja con aprobaciones competitivas, pero requiere atención explícita al control del razonamiento, el recorte y la validación de la salida. Su bajo precio hace que ese seguimiento valga la pena; la ejecución actual ya establece un resultado útil de visión económica sin afirmar que la configuración de servicio sea óptima.

## Resultados brutos y reproducción

Los [100 casos brutos de Ling y el resumen](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget_inclusionai_ling-3.0-flash-vl_production) incluyen el texto final, los flujos SSE brutos completos, el uso, el proveedor, el motivo de finalización, la latencia, los metadatos del prompt y los hashes de imagen. El [preflight separado](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget-preflight_inclusionai_ling-3.0-flash-vl_production) también está commiteado. Las capturas de pantalla permanecen en el corpus compartido; faltan las credenciales y los encabezados de autorización.

Los [artefactos de comparación y auditoría](https://github.com/webbrain-one/webbrain/tree/main/test/vision/analysis/2026-10-07-ling30-budget) contienen las siete filas completas, las diferencias de aprobación a nivel de caso, las rúbricas archivadas, los hashes de fixtures/fuentes, los metadatos del endpoint y la comprobación de regresión histórica. El evaluador sin cambios se aplica a las 700 capturas de pantalla puntuadas.

```powershell
node test/vision/report-ling30-budget.mjs
npm run test:vision:validate
node scripts/build-blog.mjs
```

Para una nueva ejecución en vivo, configura `VISION_PROBE_KEY` en el entorno del proceso y elige una etiqueta nueva para que las respuestas commiteadas permanezcan intactas:

```powershell
node test/vision/run.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --concurrency 2 --tag your-new-run
```

Etiquetas: #Ling30FlashVL #inclusionAI #Qwen3VL #BudgetVision #OpenRouter #BrowserAgent #WebBrain
