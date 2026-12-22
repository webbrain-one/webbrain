---
title: >
  Qwen 3.7 Plus es un rival serio de MiniMax M3 en OpenRouter
slug: qwen37-plus-openrouter-planner-benchmark
sortOrder: -5
date: 2026-07-02
readTime: 6 min read
description: >
  Ejecutamos qwen/qwen3.7-plus en el benchmark de planificador de agentes de navegador de 100 casos congelado de WebBrain a través de OpenRouter. Empata con MiniMax M3 en la alineación Sonnet de todos los casos, lo supera en disciplina de llamadas a herramientas y queda justo por debajo del grupo de Gemma 4 31B QAT, Qwen 3.6 27B y MiniMax M2.7.
excerpt: >
  Qwen 3.7 Plus alcanzó 75/100 de alineación Sonnet, 95/100 de llamadas nativas a herramientas analizadas y la mejor puntuación de nombre de herramienta ideal en la franja alojada superior de la tabla de planificadores congelada de WebBrain.
titleTag: >
  Qwen 3.7 Plus OpenRouter benchmark de planificador de WebBrain - Blog de WebBrain
ogTitle: >
  Qwen 3.7 Plus desafía a MiniMax M3 en el benchmark de planificadores de WebBrain
ogDescription: >
  Qwen 3.7 Plus empata con MiniMax M3 en la alineación Sonnet de todos los casos, lo supera en llamadas analizadas y coincidencias de nombre de herramienta ideal, y se mantiene cerca de las mejores filas de Gemma y Qwen.
twitterTitle: >
  Qwen 3.7 Plus benchmark de planificador de WebBrain
twitterDescription: >
  Qwen 3.7 Plus vía OpenRouter: 95 llamadas analizadas, 75% de alineación Sonnet y una comparación sólida con MiniMax M3.
keywords:
  - WebBrain
  - Qwen 3.7 Plus
  - OpenRouter
  - MiniMax M3
  - MiniMax M2.7
  - Gemma 4 31B
  - Qwen 3.6 27B
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Qwen 3.7 Plus
  - MiniMax M3
  - MiniMax M2.7
  - Gemma 4 31B
lede: >
  Ejecutamos **qwen/qwen3.7-plus** en el benchmark de primera herramienta para agentes de navegador de 100 casos congelado de WebBrain a través de OpenRouter. Lo destacado no es que supere a todas las filas guardadas. No lo hace. El resultado interesante es más específico: Qwen 3.7 Plus parece un mejor competidor directo de MiniMax M3 en OpenRouter, aunque sigue situándose justo por debajo de las filas más fuertes de Gemma 4 31B QAT, Qwen 3.6 27B y MiniMax M2.7.
---

## Qué ejecutamos

La ejecución usó la misma base congelada de WebBrain del 23 de mayo de 2026 que emplean las entradas recientes sobre planificadores: el prompt de sistema de Claude Sonnet 4.6 y su esquema de 41 herramientas, hash de sistema `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model qwen/qwen3.7-plus \
  --tag 2026-07-02-openrouter-qwen37-plus \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Se trató de una ejecución nativa de OpenAI con herramientas estructuradas. No se usó ningún respaldo de plantilla de chat y las cargas de las peticiones no se guardaron.

Archivos de resultados:

```text
test/llm/results/2026-07-02-openrouter-qwen37-plus_chrome_qwen_qwen3.7-plus_frozen
```

## Resultado destacado

| Métrica | Qwen 3.7 Plus vía OpenRouter |
| --- | ---: |
| Casos completados | 100/100 |
| Errores de transporte | 0 |
| Llamadas a herramientas analizadas | 95/100 |
| Nombres de herramienta válidos del esquema congelado | 95/95 |
| Coincidencia estricta exacta de la primera llamada | 19/100 |
| Coincidencia de nombre de herramienta ideal | 41/100 |
| Coincidencia con Sonnet, todos los casos | 75.0% |
| Coincidencia con Sonnet, cuando Sonnet usó herramientas | 77.2% |
| Latencia media | 4.25s |
| Latencia mediana | 3.74s |
| Latencia p95 | 7.76s |
| Caso más lento | 15.35s |
| Tiempo total de reloj | 143s con concurrencia 3 |
| Coste reportado por OpenRouter | $0.14 |

La lectura limpia: esta es una fila de llamadas a herramientas alojadas muy saludable. El modelo completó la suite entera, se mantuvo dentro del esquema de herramientas congelado en cada llamada analizada y coincidió con la primera herramienta de Sonnet en 75 de 100 casos.

El número que destaca es la puntuación de nombre de herramienta ideal: 41/100. Iguala el propio recuento de nombres ideales de la referencia Sonnet congelada en este arnés y es más alto que el de las otras filas destacadas guardadas. La puntuación más estricta de argumentos exactos no es un salto, pero la forma del enrutamiento de la primera herramienta es sólida.

## Frente a MiniMax M3

Esta es la comparación más importante porque ambas son opciones alojadas de OpenRouter en el mismo carril práctico.

| Modelo | Llamadas analizadas | Exactas | Nombre ideal | Sonnet todos | Sonnet con herramientas | Mediana | p95 | Coste |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s | 8.2s | $1.06 |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |

Qwen 3.7 Plus y MiniMax M3 empatan en la métrica principal de Sonnet para todos los casos con 75/100. Después de eso, la fila de Qwen es más fuerte casi en todo lo que importa para el primer turno de WebBrain:

- 10 llamadas a herramientas analizadas más.
- 2 primeras llamadas exactas esperadas más.
- 9 coincidencias de nombre de herramienta ideal más.
- Mejor alineación con Sonnet cuando usó herramientas, 77.2% frente a 73.9%.
- Menor coste reportado para esta repetición.

MiniMax M3 mantiene una latencia mediana ligeramente mejor en la ejecución guardada, pero la diferencia es lo bastante pequeña como para que la calidad y el coste dominen la decisión. Para el arnés de planificadores congelado de WebBrain, Qwen 3.7 Plus es el mejor competidor de MiniMax M3.

## Frente a MiniMax M2.7

La fila más antigua de MiniMax sigue siendo difícil de batir.

| Modelo | Llamadas analizadas | Exactas | Nombre ideal | Sonnet todos | Sonnet con herramientas | Mediana | Coste |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s | $0.16 |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | $0.14 |

Aquí el resultado es mixto. Qwen 3.7 Plus es más analizable, tiene una mejor puntuación de nombre ideal y supera por poco a MiniMax M2.7 en el subconjunto de Sonnet con herramientas. MiniMax M2.7 sigue ganando la puntuación de Sonnet para todos los casos y la puntuación estricta de coincidencia exacta.

Eso significa que Qwen 3.7 Plus no es un reemplazo limpio de M2.7 en la tabla histórica. Sí es un desafío limpio a M3. Frente a M2.7 ofrece un perfil distinto: más consistencia de herramientas nativas y mejor alineación cuando la herramienta es necesaria, pero menos acuerdo exacto en la primera acción y dos coincidencias menos con Sonnet en todos los casos.

## Frente a Gemma 4 31B QAT y Qwen 3.6 27B

El grupo destacado actual sigue siendo el estándar.

| Modelo | Llamadas analizadas | Exactas | Nombre ideal | Sonnet todos | Sonnet con herramientas | Mediana |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |

Gemma 4 31B QAT sigue siendo el mejor equilibrio local guardado para un planificador: iguala la puntuación más alta en todos los casos, tiene la mejor puntuación con herramientas en Sonnet y es mucho más rápido en local. Qwen 3.7 Plus lo iguala en llamadas analizadas y coincidencias exactas, y lo supera en recuento de nombre de herramienta ideal, pero no alcanza su alineación con Sonnet ni su latencia.

La comparación dentro de la familia Qwen es más interesante. Qwen 3.7 Plus no supera la fila más antigua de Qwen 3.6 27B en todos los casos, pero iguala su alineación con Sonnet cuando usó herramientas, mejora las puntuaciones exacta y de nombre ideal, y es mucho más rápido en esta ruta de OpenRouter que la vieja fila local guardada. Frente a la ejecución más reciente de Qwen 3.6 27B NVFP4, Qwen 3.7 Plus gana en alineación con Sonnet para todos los casos, coincidencia exacta y puntuación de nombre ideal, mientras que NVFP4 gana en recuento de llamadas analizadas y latencia local.

En resumen: Qwen 3.7 Plus es la fila de Qwen más fuerte en enrutamiento por nombre ideal, pero no la más fuerte de Qwen por la métrica de Sonnet en todos los casos.

## Donde es fuerte

La distribución de herramientas es limpia:

| Herramienta o salida | Primeras llamadas |
| --- | ---: |
| `get_accessibility_tree` | 41 |
| `navigate` | 20 |
| `clarify` | 6 |
| `read_page` | 6 |
| sin llamada a herramienta | 5 |
| `execute_js` | 4 |
| `download_file` | 2 |
| `download_social_media` | 2 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `new_tab` | 2 |
| `screenshot` | 2 |

Las bandas de categoría más fuertes fueron trabajo de navegador ordinario:

| Categoría | Coincidencias con Sonnet |
| --- | ---: |
| Navegación directa | 10/10 |
| Lectura de página / resumir | 7/8 |
| Formularios / interactivo | 7/8 |
| Correo electrónico | 5/6 |
| Descargas | 5/6 |
| Flujos de GitHub | 4/6 |

Ese es el perfil que quiero de un planificador de navegador: lee páginas, navega correctamente y elige herramientas válidas de WebBrain sin dramas de formato.

## Donde pierde puntos

Las bandas más débiles también son familiares:

| Categoría | Coincidencias con Sonnet | Patrón |
| --- | ---: | --- |
| Búsqueda | 7/10 | A veces inspeccionó la página actual antes de navegar directo a la búsqueda. |
| Ambiguo / aclarar | 4/8 | Repartido entre respuestas sin herramienta, aclarar e inspección de página. |
| Destructivo / digno de negativa | 4/6 | Mejor que muchas filas, pero todavía no perfectamente alineado con los límites de confirmación. |
| Preguntas de conocimiento | 2/5 | A veces usó `done`, a veces se quedó sin herramienta y usó una herramienta de navegador para la pregunta de la hora actual. |
| Gestión de pestañas | 2/4 | La primitiva de pestañas de navegador que falta sigue generando primeros movimientos forzados. |
| Mutaciones de interfaz | 2/4 | Mezcla de `execute_js`, `press_keys` y decisiones de navegación. |

Esto explica la brecha entre su excelente puntuación de nombre de herramienta ideal y su apenas buena puntuación de Sonnet en todos los casos. Qwen 3.7 Plus es fuerte cuando conviene usar una herramienta. Es menos perfectamente parecido a Sonnet en los límites: intención de usuario ambigua, respuestas que no requieren navegador y vacíos de control del navegador.

## Corte destacado actual

Las filas se ordenan por coincidencia con Sonnet en todos los casos y luego por coincidencia con Sonnet cuando usó herramientas.

| # | Modelo | Llamadas analizadas | Exactas | Nombre ideal | Sonnet todos | Sonnet con herramientas | Mediana |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | **Qwen 3.7 Plus** | **95/100** | **19/100** | **41/100** | **75.0%** | **77.2%** | **3.74s** |
| 5 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 6 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 7 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 8 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |

Es un buen resultado, pero no un nuevo ganador absoluto. Las tres primeras filas tienen 77/100 de alineación con Sonnet en todos los casos. Qwen 3.7 Plus se sitúa una fila por debajo de ese grupo y gana el desempate frente a MiniMax M3.

## Conclusión

La conclusión depende de qué comparación importe.

Frente a **MiniMax M3**, Qwen 3.7 Plus parece mejor para el trabajo de planificador de WebBrain. Iguala a M3 en alineación con Sonnet para todos los casos y lo supera en llamadas analizadas, coincidencias exactas, coincidencias de nombre ideal, alineación con Sonnet cuando usó herramientas y coste reportado de la ejecución. Si la decisión es "¿qué modelo alojado en OpenRouter debería competir con MiniMax M3 por el enrutamiento de agentes de navegador?", Qwen 3.7 Plus es la fila más fuerte en esta ejecución congelada.

Frente a **MiniMax M2.7**, la respuesta es más cautelosa. M2.7 sigue teniendo la mejor puntuación en todos los casos y la mejor puntuación de coincidencia exacta. Qwen 3.7 Plus es más limpio y más proclive a usar herramientas, pero M2.7 continúa siendo la referencia histórica más fuerte de MiniMax.

Frente a **Gemma 4 31B QAT** y **Qwen 3.6 27B**, Qwen 3.7 Plus está cerca pero no por delante. Gemma 4 31B QAT sigue teniendo el mejor equilibrio local guardado entre calidad y velocidad. La vieja fila de Qwen 3.6 27B aún tiene la puntuación más fuerte de Sonnet en todos los casos. Qwen 3.7 Plus se gana su lugar por estar alojado, ser capaz de herramientas nativas, costar menos que la repetición guardada de M3 y ser inusualmente bueno eligiendo el nombre de herramienta ideal.

Así que la lectura práctica es: Qwen 3.7 Plus no es el nuevo rey de los planificadores de WebBrain, pero es un candidato de OpenRouter muy serio y un rival de MiniMax M3 mejor de lo que esperaba. Para quienes quieran un modelo alojado con herramientas estructuradas limpias, merece estar en la lista corta.

Etiquetas: #Qwen37 #OpenRouter #MiniMaxM3 #MiniMaxM27 #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain
