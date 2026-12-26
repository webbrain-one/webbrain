---
title: >
  Liquid LFM3-VL-2B vs WebBrain Compass VLD: un benchmark del día del lanzamiento
slug: lfm3-vl-2b-vs-webbrain-compass-vld
sortOrder: -420
date: 2026-10-28
readTime: 8 min read
description: >
  La noche en que se lanzó LFM3 comparamos el nuevo LFM3-VL-2B de Liquid contra WebBrain Compass VLD Tiny v5, nuestro fine-tune de MiniCPM-V-4.7-1B, con 4,857 tareas de BenchKit por modelo. LFM3 gana seis de nueve suites.
excerpt: >
  LFM3-VL-2B supera a Compass VLD Tiny v5 en seis de nueve suites generales de visión y texto, empata en tres y no pierde ninguna. Compass sigue siendo el único de los dos que también es un modelo de decisión. Lo próximo: un VLD basado en LFM3.
titleTag: >
  LFM3-VL-2B vs WebBrain Compass VLD Tiny v5 - Blog de WebBrain
ogTitle: >
  Liquid LFM3-VL-2B vs WebBrain Compass VLD: un benchmark del día del lanzamiento
ogDescription: >
  Las mismas tareas, la misma compilación de llama.cpp, la misma GPU alquilada. LFM3-VL-2B gana seis de nueve suites de BenchKit contra nuestra Compass basada en MiniCPM. Compass conserva una ventaja: también es un modelo de decisión.
twitterTitle: >
  LFM3-VL-2B vs WebBrain Compass VLD Tiny v5
twitterDescription: >
  4,857 tareas de BenchKit por modelo el día del lanzamiento. LFM3 gana en visión y texto; Compass sigue integrando las decisiones en el mismo modelo. El siguiente paso será un VLD basado en LFM3.
keywords:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
  - MiniCPM-V-4.7-1B
  - BenchKit
  - vision language model
  - decision model
  - llama.cpp
  - RunPod
tags:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  **Liquid publicó LFM3 el 27 de octubre, y esa misma noche enfrentamos LFM3-VL-2B contra WebBrain Compass VLD Tiny v5, el modelo pequeño en dispositivo que lleva WebBrain dentro.** Mismas tareas, mismo motor, misma GPU: 4,857 tareas de BenchKit por modelo en una RTX A4000 alquilada. Para ser francos, Compass pierde: LFM3-VL-2B gana seis de nueve suites y Compass no gana ninguna. Compass sigue siendo el único de los dos que también es un modelo de decisión, y eso define lo que construimos a continuación.
---

## Qué es Compass en realidad

WebBrain Compass VLD Tiny v5 no es un modelo que hayamos entrenado desde cero. Es nuestro fine-tune de [MiniCPM-V-4.7-1B de OpenBMB](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B), entrenado en dos rondas en una sola RTX 5090, unas 20 horas en total:

- **Ronda 1:** una pasada sobre 344,139 muestras: los datos de capturas de pantalla del propio WebBrain, el GUI grounding de MolmoPoint, las trayectorias de WebChain y la release de texto de Compass. LoRA (rango 64) en todas las capas lineales del modelo de lenguaje, el merger de visión a lenguaje entrenado por completo y la torre de visión congelada.
- **Ronda 2:** 51,811 muestras más, añadiendo datos de decisiones de estado de página de d1, una proporción mayor de texto y una repetición de los datos visuales.

El resultado es un único checkpoint para tres trabajos: visión-lenguaje (leer capturas de pantalla, señalar elementos), texto y llamadas a herramientas, y decisiones (está la tarea terminada, qué opción coincide con la página). Eso es la VLD del nombre. La [tarjeta del modelo](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5) tiene la receta completa.

## Primero, los tamaños

Los dos modelos no tienen el mismo tamaño y gastan sus parámetros en sitios distintos. Estos contejos salen directamente de los pesos de cada checkpoint:

| | Compass VLD Tiny v5 (MiniCPM-V-4.7-1B) | LFM3-VL-2B |
| --- | ---: | ---: |
| Parámetros totales | 1.55B | 1.92B |
| Modelo de lenguaje, capas | 498M | 1,467M |
| Modelo de lenguaje, embeddings y cabeza de salida | 508M | 262M |
| Codificador de visión | 522M | 164M |
| Proyector de visión a lenguaje | 26M | 25M |
| Diseño del modelo de lenguaje | estilo Qwen3.5-0.8B: 18 Gated DeltaNet + 6 capas de atención | LFM3: 13 convoluciones cortas con compuerta, 5 capas de atención de ventana deslizante y 6 globales |

LFM3-VL-2B es aproximadamente una cuarta parte más grande en total. Mete casi tres veces más parámetros en sus capas de modelo de lenguaje, mientras que MiniCPM mete unos tres veces más en su codificador de visión. Tenlo presente más abajo: las suites con mucho texto favorecen al modelo de lenguaje grande, y el pequeño decodifica más rápido.

## Cómo lo ejecutamos

- **Harness:** [BenchKit](https://github.com/DogukanUrker/BenchKit) v0.2.1, sin interfaz, temperatura 0, 300 segundos por tarea. Nueve suites: cuatro de visión (MMVP, V* Bench, OCRBench, ChartQA) y cinco de texto (el set de sanity de BenchKit, IFEval, GSM8K, MMLU-Pro, BANKING77). ChartQA, GSM8K, MMLU-Pro y BANKING77 corrieron sobre porciones fijas, y BenchKit reparte las porciones de visión entre categorías.
- **Motor:** el día del lanzamiento ninguna release de vLLM ni de SGLang podía servir LFM3-VL, y el soporte en llama.cpp era un pull request abierto, [#31252](https://github.com/ggml-org/llama.cpp/pull/31252). Compilamos esa rama en el pod; se fusionó en llama.cpp más tarde ese mismo día. Los dos modelos corrieron sobre esa única compilación, pesos en BF16 con codificadores de visión en F16, 16 peticiones en vuelo. Convertimos Compass a GGUF desde sus pesos fusionados con el conversor propio de llama.cpp.
- **Ajustes:** thinking desactivado en ambos. Compass no tiene modo de thinking y LFM3 lo activa por defecto, así que lo apagamos para comparar cosas equivalentes. LFM3 conservó la penalización de repetición de 1.1 que recomienda Liquid; Compass no usa ninguna.
- **Hardware:** una RTX A4000 de 16 GB en la nube comunitaria de RunPod. Toda la sesión llevó 121 minutos, incluidas dos compilaciones de llama.cpp, la conversión, la ejecución de d1-2B más abajo y algo de tiempo ocioso al final.
- **Una comprobación del puerto:** las puntuaciones de LFM3 con thinking apagado quedan a cerca de un punto de las de la propia tarjeta de modelo de Liquid: V* 79.6 frente a 80.6, OCRBench 81.5 frente a 82.2, ChartQA 82.0 frente a 81.4. El soporte pre-release de llama.cpp se comporta.

Los dos modelos respondieron tareas idénticas, así que los comparamos tarea por tarea. La tabla da la diferencia emparejada con su intervalo del 95%, y una suite cuenta como victoria solo cuando ese intervalo se mantiene a un lado de cero.

## Resultados

<div class="bench-style">
<style>
.bench, .bench-fig { --m-lfm3: #8b83ff; --m-compass: #2dd4bf; --m-d1: #fbbf24; }
[data-theme="light"] .bench, [data-theme="light"] .bench-fig { --m-lfm3: #5b52e8; --m-compass: #0f766e; --m-d1: #a16207; }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; color: var(--text); }
.bench td.w-lfm3 { background: color-mix(in srgb, var(--m-lfm3) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-lfm3); }
.bench td.w-compass { background: color-mix(in srgb, var(--m-compass) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-compass); }
.bench td.w-d1 { background: color-mix(in srgb, var(--m-d1) 20%, transparent); box-shadow: inset 3px 0 0 var(--m-d1); }
.bench .pill { display: inline-block; padding: 1px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.lfm3 { color: var(--text); background: color-mix(in srgb, var(--m-lfm3) 26%, transparent); }
.bench .pill.compass { color: var(--text); background: color-mix(in srgb, var(--m-compass) 26%, transparent); }
.bench .pill.tie { color: var(--text-dim); background: var(--tint-medium); }
.bench-note { color: var(--text-dim); font-size: 13px; margin: -12px 0 24px; }
.bench-fig { margin: 28px 0 36px; }
.bench-fig h3 { margin-bottom: 6px; }
.bench-fig figcaption { color: var(--text-dim); font-size: 14px; line-height: 1.6; margin: 0 0 10px; }
.bench-legend { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 13px; color: var(--text-dim); margin: 0 0 8px; }
.bench-legend span { display: inline-flex; align-items: center; gap: 6px; }
.bench-legend i { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.bench-legend i.lfm3 { background: var(--m-lfm3); }
.bench-legend i.compass { background: var(--m-compass); }
.bench-legend i.d1 { background: var(--m-d1); }
.bench-legend i.tie { background: var(--text-dim); }
.bench-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: var(--radius); padding: 12px 8px 6px; background: var(--tint-soft-2); }
.bench-scroll svg { display: block; width: 100%; min-width: 600px; height: auto; }
.bench-fig svg text { font-family: inherit; }
.bench-fig .lab { fill: var(--text); font-size: 13px; }
.bench-fig .grp { fill: var(--text-dim); font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
.bench-fig .tick { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val.strong { fill: var(--text); font-weight: 700; }
.bench-fig .grid { stroke: var(--border); stroke-width: 1; }
.bench-fig .zero { stroke: var(--text-dim); stroke-width: 1.5; }
.bench-fig .conn { stroke: var(--text-dim); stroke-width: 1; opacity: .45; }
.bench-fig .f-lfm3 { fill: var(--m-lfm3); } .bench-fig .s-lfm3 { stroke: var(--m-lfm3); }
.bench-fig .f-compass { fill: var(--m-compass); } .bench-fig .s-compass { stroke: var(--m-compass); }
.bench-fig .f-d1 { fill: var(--m-d1); } .bench-fig .s-d1 { stroke: var(--m-d1); }
.bench-fig .f-tie { fill: var(--text-dim); } .bench-fig .s-tie { stroke: var(--text-dim); }
.bench-fig .ci { stroke-width: 2.5; stroke-linecap: round; }
.bench-fig .ci.soft { opacity: .5; }
</style>
</div>

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Suite</th><th class="num">Tareas</th><th class="num">LFM3-VL-2B</th><th class="num">Compass v5</th><th>Diferencia (intervalo del 95%)</th><th>Veredicto</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num">300</td><td class="num">75.3</td><td class="num">73.7</td><td>+1.7 (−3.8 to +7.2)</td><td><span class="pill tie">demasiado cerca</span></td></tr>
<tr><td>V* Bench</td><td class="num">191</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td>+14.1 (+6.0 to +22.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>OCRBench</td><td class="num">1,000</td><td class="num win w-lfm3">81.5</td><td class="num">72.6</td><td>+8.9 (+6.1 to +11.7)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>ChartQA</td><td class="num">1,000</td><td class="num win w-lfm3">82.0</td><td class="num">65.6</td><td>+16.4 (+13.5 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>Sanity</td><td class="num">25</td><td class="num">64.0</td><td class="num">48.0</td><td>+16.0 (−8.5 to +40.5)</td><td><span class="pill tie">demasiado cerca</span></td></tr>
<tr><td>IFEval</td><td class="num">541</td><td class="num win w-lfm3">69.5</td><td class="num">54.9</td><td>+14.6 (+9.9 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>GSM8K</td><td class="num">500</td><td class="num">68.2</td><td class="num">70.6</td><td>−2.4 (−7.4 to +2.6)</td><td><span class="pill tie">demasiado cerca</span></td></tr>
<tr><td>MMLU-Pro</td><td class="num">300</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td>+23.7 (+17.1 to +30.2)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>BANKING77</td><td class="num">1,000</td><td class="num win w-lfm3">38.0</td><td class="num">31.6</td><td>+6.4 (+3.3 to +9.5)</td><td><span class="pill lfm3">LFM3</span></td></tr>
</tbody>
</table>
</div>

**LFM3-VL-2B gana seis de nueve suites, tres son demasiado cercas para decidirlas y Compass no gana ninguna.** El [apéndice](#appendix-charts) tiene estos números en gráficos.

**La brecha en visión es real.** LFM3 le saca 14 puntos a V* Bench, que pregunta por detalles pequeños en imágenes de alta resolución; 16 en ChartQA y 9 en OCRBench. MMVP, pares de imágenes que difieren en un detalle, queda en empate. Dentro de OCRBench, Compass se queda más atrás en preguntas sobre documentos (65.5 frente a 80.0), extracción de información clave (64.5 frente a 79.0) y matemáticas manuscritas (46.0 frente a 70.0). Va por delante en texto artístico (92.0 frente a 84.0). En ChartQA la brecha es más ancha en las preguntas generadas por máquina (74.4 frente a 94.2) y sigue siendo de 13 puntos en las escritas por humanos (56.8 frente a 69.8).

**La brecha en texto sigue los tamaños de los modelos de lenguaje.** LFM3 le saca 14.6 puntos a IFEval, 23.7 a MMLU-Pro y 6.4 a BANKING77. GSM8K es la excepción: un empate estadístico, con Compass ligeramente delante con 70.6 frente a 68.2.

**Dos efectos del harness cortan por ambos lados.** BenchKit cuenta las dos cosas como respuestas incorrectas. LFM3 escribe explicaciones largas incluso con thinking apagado, unos 1,080 tokens por pregunta de MMLU-Pro, y 52 de sus 300 respuestas se pasaron del límite de 300 segundos. Compass, sin penalización de repetición, cayó en bucles de repetición que BenchKit detuvo: 60 veces en IFEval y 24 en GSM8K. Compass además responde con mucha brevedad, 63 tokens de media por pregunta de MMLU-Pro, lo cual es parte de por qué puntúa bajo ahí y parte de por qué es rápido.

**Por token, Compass es el modelo más rápido.** En la A4000, una petición a la vez, decodifica 157 tokens por segundo frente a los 91 de LFM3. Eso se sigue del modelo de lenguaje más pequeño, y en la máquina de un usuario importa: Compass resuelve una petición de decisión de estado de página en unos 0.94 segundos dentro del navegador en una RTX 5090.

Dejamos el modo de thinking de LFM3 apagado. Liquid informa puntuaciones más altas con él activado (ChartQA 92.7, V* 86.4), al coste de generar muchos más tokens.

## Son benchmarks generales, no las tareas de WebBrain

Las suites de BenchKit miden la habilidad general en visión y texto. Los trabajos propios de WebBrain son más estrechos: decidir si una página muestra una tarea terminada, señalar el elemento correcto, elegir la herramienta de navegador adecuada. Compass se ajustó exactamente para eso, y en nuestras propias evaluaciones saca 120 de 126 en el test de estado de página de d1 con cero falsas finalizaciones, y coloca el 65.5% de sus puntos a menos de 0.05 del objetivo en nuestro set de visual grounding. Todavía no hemos corrido LFM3-VL-2B en esos tests, así que esta entrada no zanja qué modelo es mejor dentro de WebBrain.

## Compass también es un modelo de decisión

La diferencia mayor está en lo que hace cada checkpoint. Compass es un VLD: el mismo modelo que lee capturas de pantalla y llama a herramientas también responde las preguntas de decisión de WebBrain. Puntúa cada opción con un pase de verificación de sí/no más una sonda pequeña encima, todo dentro del navegador.

Liquid separa estos trabajos. LFM3-VL-2B es el modelo de chat de visión-lenguaje, y las decisiones vienen de un checkpoint aparte, [d1-2B](https://huggingface.co/LiquidAI/d1-2B), construido sobre la misma base de LFM3-VL-2B. Devuelve probabilidades calibradas para cada opción en un solo pase, sin generar texto. Hoy no existe un único modelo de Liquid que haga las dos cosas.

También corrimos d1-2B, a través del endpoint de decisión de llama.cpp (`/v1/systemone`, cuyo soporte sigue en el pull request [#31275](https://github.com/ggml-org/llama.cpp/pull/31275)), en las cuatro suites que BenchKit puede puntuar en modo de decisión. Las mismas tareas de arriba:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Suite</th><th class="num">d1-2B (decisión)</th><th class="num">LFM3-VL-2B (chat)</th><th class="num">Compass v5 (chat)</th><th class="num">Error de calibración</th><th class="num">Latencia mediana</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num win w-d1">80.7</td><td class="num">75.3</td><td class="num">73.7</td><td class="num">0.045</td><td class="num">119 ms</td></tr>
<tr><td>V* Bench</td><td class="num win w-d1">82.7</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td class="num">0.073</td><td class="num">1,930 ms</td></tr>
<tr><td>MMLU-Pro</td><td class="num">32.0</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td class="num">0.048</td><td class="num">130 ms</td></tr>
<tr><td>BANKING77</td><td class="num win w-d1">86.6</td><td class="num">38.0</td><td class="num">31.6</td><td class="num">0.058</td><td class="num">186 ms</td></tr>
</tbody>
</table>
</div>

La mejor puntuación de cada fila está resaltada. En V* Bench, d1-2B y LFM3-VL-2B están dentro del intervalo del 95% del otro, así que se marcan los dos.

Elegir entre opciones listadas es para lo que está hecho d1, y se nota. En BANKING77 los modelos de chat tienen que escribir exactamente uno de 77 nombres de intención, mientras que d1 solo tiene que elegir uno. Sus probabilidades están bien calibradas, y una decisión tarda entre 120 y 190 milisegundos en la A4000, unos 1.9 segundos con las imágenes grandes de V*. Pierde frente al LFM3 de chat en MMLU-Pro, donde ayuda razonar por escrito.

BenchKit no puede poner a Compass en modo de decisión, porque llama.cpp solo sirve arquitecturas de decisión nativas a través de ese endpoint. Los números de decisión de Compass vienen de nuestro propio test de d1 de más arriba.

## Qué sacamos de todo esto

LFM3-VL-2B es una base claramente más fuerte que MiniCPM-V-4.7-1B en visión y texto generales, por alrededor de una cuarta parte más de parámetros y aproximadamente el 60% de la velocidad de decodificación. La ventaja de Compass es que ya integra las decisiones en el mismo modelo, algo que la línea de Liquid no hace.

Así que el siguiente paso es fusionar las dos ideas: **un VLD basado en LFM3**, es decir, LFM3-VL-2B ajustado con la receta de Compass (nuestros datos de capturas de pantalla, la release de texto de Compass y los datos de decisión de d1). Lo investigaremos, y si se sostiene en nuestras propias pruebas de decisión, grounding y enrutado, y corre lo bastante rápido en el navegador, esperamos convertirlo en el modelo en dispositivo por defecto de WebBrain cuando esté ajustado. Liquid ya publica una compilación ONNX de LFM3-VL-2B, lo que ayuda con la vía de WebGPU.

Mientras tanto, LFM3-VL-2B ya funciona en WebBrain como modelo local a través de llama.cpp.

## Apéndice: gráficos

<figure class="bench-fig" id="chart-difference">
<h3>A. Diferencia por suite</h3>
<figcaption>LFM3-VL-2B menos Compass v5 en puntos, con el intervalo del 95% de la diferencia por tarea. A la derecha de cero favorece a LFM3. Una suite es victoria solo cuando su intervalo se mantiene a un lado de cero.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="tie"></i>Demasiado cerca para decidir</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 392" role="img" aria-label="LFM3-VL-2B minus Compass v5 per suite, with 95% intervals" xmlns="http://www.w3.org/2000/svg"><title>LFM3-VL-2B minus Compass v5 per suite, with 95% intervals</title>
<line class="grid" x1="118.0" x2="118.0" y1="18" y2="340"/>
<text class="tick" x="118.0" y="358" text-anchor="middle">−10</text>
<line class="zero" x1="215.8" x2="215.8" y1="18" y2="340"/>
<text class="tick" x="215.8" y="358" text-anchor="middle">0</text>
<line class="grid" x1="313.6" x2="313.6" y1="18" y2="340"/>
<text class="tick" x="313.6" y="358" text-anchor="middle">+10</text>
<line class="grid" x1="411.5" x2="411.5" y1="18" y2="340"/>
<text class="tick" x="411.5" y="358" text-anchor="middle">+20</text>
<line class="grid" x1="509.3" x2="509.3" y1="18" y2="340"/>
<text class="tick" x="509.3" y="358" text-anchor="middle">+30</text>
<line class="grid" x1="607.1" x2="607.1" y1="18" y2="340"/>
<text class="tick" x="607.1" y="358" text-anchor="middle">+40</text>
<text class="tick" x="207.8" y="380" text-anchor="end">← Compass mejor</text>
<text class="tick" x="223.8" y="380">LFM3 mejor →</text>
<text class="grp" x="0" y="36">Visión</text>
<text class="lab" x="0" y="67.0">MMVP</text>
<line class="ci s-tie" x1="178.6" x2="286.2" y1="63.0" y2="63.0"/>
<circle class="f-tie" cx="232.4" cy="63.0" r="5.5"/>
<text class="val" x="294.2" y="67.0">+1.7</text>
<text class="lab" x="0" y="97.0">V* Bench</text>
<line class="ci s-lfm3" x1="274.5" x2="434.0" y1="93.0" y2="93.0"/>
<circle class="f-lfm3" cx="353.7" cy="93.0" r="5.5"/>
<text class="val strong" x="442.0" y="97.0">+14.1</text>
<text class="lab" x="0" y="127.0">OCRBench</text>
<line class="ci s-lfm3" x1="275.5" x2="330.3" y1="123.0" y2="123.0"/>
<circle class="f-lfm3" cx="302.9" cy="123.0" r="5.5"/>
<text class="val strong" x="338.3" y="127.0">+8.9</text>
<text class="lab" x="0" y="157.0">ChartQA</text>
<line class="ci s-lfm3" x1="347.9" x2="404.6" y1="153.0" y2="153.0"/>
<circle class="f-lfm3" cx="376.2" cy="153.0" r="5.5"/>
<text class="val strong" x="412.6" y="157.0">+16.4</text>
<text class="grp" x="0" y="178">Texto</text>
<text class="lab" x="0" y="209.0">Sanity</text>
<line class="ci s-tie" x1="132.7" x2="612.0" y1="205.0" y2="205.0"/>
<circle class="f-tie" cx="372.3" cy="205.0" r="5.5"/>
<text class="val" x="620.0" y="209.0">+16.0</text>
<text class="lab" x="0" y="239.0">IFEval</text>
<line class="ci s-lfm3" x1="312.7" x2="404.6" y1="235.0" y2="235.0"/>
<circle class="f-lfm3" cx="358.6" cy="235.0" r="5.5"/>
<text class="val strong" x="412.6" y="239.0">+14.6</text>
<text class="lab" x="0" y="269.0">GSM8K</text>
<line class="ci s-tie" x1="143.4" x2="241.3" y1="265.0" y2="265.0"/>
<circle class="f-tie" cx="192.3" cy="265.0" r="5.5"/>
<text class="val" x="249.3" y="269.0">−2.4</text>
<text class="lab" x="0" y="299.0">MMLU-Pro</text>
<line class="ci s-lfm3" x1="383.1" x2="511.2" y1="295.0" y2="295.0"/>
<circle class="f-lfm3" cx="447.6" cy="295.0" r="5.5"/>
<text class="val strong" x="519.2" y="299.0">+23.7</text>
<text class="lab" x="0" y="329.0">BANKING77</text>
<line class="ci s-lfm3" x1="248.1" x2="308.7" y1="325.0" y2="325.0"/>
<circle class="f-lfm3" cx="278.4" cy="325.0" r="5.5"/>
<text class="val strong" x="316.7" y="329.0">+6.4</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-scores">
<h3>B. Puntuación por suite</h3>
<figcaption>Precisión sobre 100 para los dos modelos, con intervalos de Wilson del 95%. Los números de la derecha son las dos puntuaciones.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 328" role="img" aria-label="Score per suite for both models, with 95% Wilson intervals" xmlns="http://www.w3.org/2000/svg"><title>Score per suite for both models, with 95% Wilson intervals</title>
<line class="grid" x1="118.0" x2="118.0" y1="10" y2="298"/>
<text class="tick" x="118.0" y="316" text-anchor="middle">0</text>
<line class="grid" x1="240.5" x2="240.5" y1="10" y2="298"/>
<text class="tick" x="240.5" y="316" text-anchor="middle">25</text>
<line class="grid" x1="363.0" x2="363.0" y1="10" y2="298"/>
<text class="tick" x="363.0" y="316" text-anchor="middle">50</text>
<line class="grid" x1="485.5" x2="485.5" y1="10" y2="298"/>
<text class="tick" x="485.5" y="316" text-anchor="middle">75</text>
<line class="grid" x1="608.0" x2="608.0" y1="10" y2="298"/>
<text class="tick" x="608.0" y="316" text-anchor="middle">100</text>
<text class="lab" x="0" y="30.0">MMVP</text>
<line class="conn" x1="487.0" x2="479.1" y1="26.0" y2="26.0"/>
<line class="ci soft s-lfm3" x1="462.0" x2="509.5" y1="21.0" y2="21.0"/>
<circle class="f-lfm3" cx="487.0" cy="21.0" r="5"/>
<line class="ci soft s-compass" x1="453.2" x2="501.7" y1="31.0" y2="31.0"/>
<circle class="f-compass" cx="479.1" cy="31.0" r="5"/>
<text class="val f-lfm3" x="622" y="30.0">75.3</text>
<text class="val f-compass" x="668" y="30.0">73.7</text>
<text class="lab" x="0" y="62.0">V* Bench</text>
<line class="conn" x1="508.0" x2="438.5" y1="58.0" y2="58.0"/>
<line class="ci soft s-lfm3" x1="477.2" x2="533.0" y1="53.0" y2="53.0"/>
<circle class="f-lfm3" cx="508.0" cy="53.0" r="5"/>
<line class="ci soft s-compass" x1="404.6" x2="469.8" y1="63.0" y2="63.0"/>
<circle class="f-compass" cx="438.5" cy="63.0" r="5"/>
<text class="val f-lfm3" x="622" y="62.0">79.6</text>
<text class="val f-compass" x="668" y="62.0">65.4</text>
<text class="lab" x="0" y="94.0">OCRBench</text>
<line class="conn" x1="517.3" x2="473.7" y1="90.0" y2="90.0"/>
<line class="ci soft s-lfm3" x1="505.1" x2="528.6" y1="85.0" y2="85.0"/>
<circle class="f-lfm3" cx="517.3" cy="85.0" r="5"/>
<line class="ci soft s-compass" x1="460.0" x2="487.0" y1="95.0" y2="95.0"/>
<circle class="f-compass" cx="473.7" cy="95.0" r="5"/>
<text class="val f-lfm3" x="622" y="94.0">81.5</text>
<text class="val f-compass" x="668" y="94.0">72.6</text>
<text class="lab" x="0" y="126.0">ChartQA</text>
<line class="conn" x1="519.8" x2="439.4" y1="122.0" y2="122.0"/>
<line class="ci soft s-lfm3" x1="507.6" x2="531.1" y1="117.0" y2="117.0"/>
<circle class="f-lfm3" cx="519.8" cy="117.0" r="5"/>
<line class="ci soft s-compass" x1="424.7" x2="453.7" y1="127.0" y2="127.0"/>
<circle class="f-compass" cx="439.4" cy="127.0" r="5"/>
<text class="val f-lfm3" x="622" y="126.0">82.0</text>
<text class="val f-compass" x="668" y="126.0">65.6</text>
<text class="lab" x="0" y="158.0">Sanity</text>
<line class="conn" x1="431.6" x2="353.2" y1="154.0" y2="154.0"/>
<line class="ci soft s-lfm3" x1="336.1" x2="509.0" y1="149.0" y2="149.0"/>
<circle class="f-lfm3" cx="431.6" cy="149.0" r="5"/>
<line class="ci soft s-compass" x1="265.0" x2="443.9" y1="159.0" y2="159.0"/>
<circle class="f-compass" cx="353.2" cy="159.0" r="5"/>
<text class="val f-lfm3" x="622" y="158.0">64.0</text>
<text class="val f-compass" x="668" y="158.0">48.0</text>
<text class="lab" x="0" y="190.0">IFEval</text>
<line class="conn" x1="458.5" x2="387.0" y1="186.0" y2="186.0"/>
<line class="ci soft s-lfm3" x1="438.9" x2="476.7" y1="181.0" y2="181.0"/>
<circle class="f-lfm3" cx="458.5" cy="181.0" r="5"/>
<line class="ci soft s-compass" x1="366.4" x2="407.1" y1="191.0" y2="191.0"/>
<circle class="f-compass" cx="387.0" cy="191.0" r="5"/>
<text class="val f-lfm3" x="622" y="190.0">69.5</text>
<text class="val f-compass" x="668" y="190.0">54.9</text>
<text class="lab" x="0" y="222.0">GSM8K</text>
<line class="conn" x1="452.2" x2="463.9" y1="218.0" y2="218.0"/>
<line class="ci soft s-lfm3" x1="431.6" x2="471.3" y1="213.0" y2="213.0"/>
<circle class="f-lfm3" cx="452.2" cy="213.0" r="5"/>
<line class="ci soft s-compass" x1="443.9" x2="482.6" y1="223.0" y2="223.0"/>
<circle class="f-compass" cx="463.9" cy="223.0" r="5"/>
<text class="val f-lfm3" x="622" y="222.0">68.2</text>
<text class="val f-compass" x="668" y="222.0">70.6</text>
<text class="lab" x="0" y="254.0">MMLU-Pro</text>
<line class="conn" x1="346.8" x2="230.7" y1="250.0" y2="250.0"/>
<line class="ci soft s-lfm3" x1="319.4" x2="374.3" y1="245.0" y2="245.0"/>
<circle class="f-lfm3" cx="346.8" cy="245.0" r="5"/>
<line class="ci soft s-compass" x1="209.1" x2="255.7" y1="255.0" y2="255.0"/>
<circle class="f-compass" cx="230.7" cy="255.0" r="5"/>
<text class="val f-lfm3" x="622" y="254.0">46.7</text>
<text class="val f-compass" x="668" y="254.0">23.0</text>
<text class="lab" x="0" y="286.0">BANKING77</text>
<line class="conn" x1="304.2" x2="272.8" y1="282.0" y2="282.0"/>
<line class="ci soft s-lfm3" x1="289.5" x2="318.9" y1="277.0" y2="277.0"/>
<circle class="f-lfm3" cx="304.2" cy="277.0" r="5"/>
<line class="ci soft s-compass" x1="259.1" x2="287.0" y1="287.0" y2="287.0"/>
<circle class="f-compass" cx="272.8" cy="287.0" r="5"/>
<text class="val f-lfm3" x="622" y="286.0">38.0</text>
<text class="val f-compass" x="668" y="286.0">31.6</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-categories">
<h3>C. Dentro de las suites de visión</h3>
<figcaption>Las categorías que informan OCRBench, ChartQA y V* Bench, sobre 100. Dentro de cada suite, van primero las filas donde Compass queda más atrás.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 566" role="img" aria-label="Per-category scores inside OCRBench, ChartQA and V* Bench for both models" xmlns="http://www.w3.org/2000/svg"><title>Per-category scores inside OCRBench, ChartQA and V* Bench for both models</title>
<line class="grid" x1="206.0" x2="206.0" y1="6" y2="540"/>
<text class="tick" x="206.0" y="558" text-anchor="middle">0</text>
<line class="grid" x1="323.0" x2="323.0" y1="6" y2="540"/>
<text class="tick" x="323.0" y="558" text-anchor="middle">25</text>
<line class="grid" x1="440.0" x2="440.0" y1="6" y2="540"/>
<text class="tick" x="440.0" y="558" text-anchor="middle">50</text>
<line class="grid" x1="557.0" x2="557.0" y1="6" y2="540"/>
<text class="tick" x="557.0" y="558" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="540"/>
<text class="tick" x="674.0" y="558" text-anchor="middle">100</text>
<text class="grp" x="0" y="20">OCRBench</text>
<text class="lab" x="0" y="44.5">Matemáticas manuscritas</text>
<rect class="f-lfm3" x="206.0" y="30.0" width="327.6" height="9" rx="3"/>
<text class="val" x="538.6" y="38.0">70.0</text>
<rect class="f-compass" x="206.0" y="42.0" width="215.3" height="9" rx="3"/>
<text class="val" x="426.3" y="50.0">46.0</text>
<text class="lab" x="0" y="77.5">Preguntas sobre documentos</text>
<rect class="f-lfm3" x="206.0" y="63.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="71.0">80.0</text>
<rect class="f-compass" x="206.0" y="75.0" width="306.5" height="9" rx="3"/>
<text class="val" x="517.5" y="83.0">65.5</text>
<text class="lab" x="0" y="110.5">Extracción de información clave</text>
<rect class="f-lfm3" x="206.0" y="96.0" width="369.7" height="9" rx="3"/>
<text class="val" x="580.7" y="104.0">79.0</text>
<rect class="f-compass" x="206.0" y="108.0" width="301.9" height="9" rx="3"/>
<text class="val" x="512.9" y="116.0">64.5</text>
<text class="lab" x="0" y="143.5">Texto no semántico</text>
<rect class="f-lfm3" x="206.0" y="129.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="137.0">88.0</text>
<rect class="f-compass" x="206.0" y="141.0" width="365.0" height="9" rx="3"/>
<text class="val" x="576.0" y="149.0">78.0</text>
<text class="lab" x="0" y="176.5">Escritura a mano</text>
<rect class="f-lfm3" x="206.0" y="162.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="170.0">80.0</text>
<rect class="f-compass" x="206.0" y="174.0" width="337.0" height="9" rx="3"/>
<text class="val" x="548.0" y="182.0">72.0</text>
<text class="lab" x="0" y="209.5">Texto regular</text>
<rect class="f-lfm3" x="206.0" y="195.0" width="449.3" height="9" rx="3"/>
<text class="val" x="660.3" y="203.0">96.0</text>
<rect class="f-compass" x="206.0" y="207.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="215.0">90.0</text>
<text class="lab" x="0" y="242.5">Texto irregular</text>
<rect class="f-lfm3" x="206.0" y="228.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="236.0">90.0</text>
<rect class="f-compass" x="206.0" y="240.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="248.0">90.0</text>
<text class="lab" x="0" y="275.5">Preguntas de texto en escena</text>
<rect class="f-lfm3" x="206.0" y="261.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="269.0">82.5</text>
<rect class="f-compass" x="206.0" y="273.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="281.0">82.5</text>
<text class="lab" x="0" y="308.5">Cadenas de dígitos</text>
<rect class="f-lfm3" x="206.0" y="294.0" width="402.5" height="9" rx="3"/>
<text class="val" x="613.5" y="302.0">86.0</text>
<rect class="f-compass" x="206.0" y="306.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="314.0">88.0</text>
<text class="lab" x="0" y="341.5">Texto artístico</text>
<rect class="f-lfm3" x="206.0" y="327.0" width="393.1" height="9" rx="3"/>
<text class="val" x="604.1" y="335.0">84.0</text>
<rect class="f-compass" x="206.0" y="339.0" width="430.6" height="9" rx="3"/>
<text class="val" x="641.6" y="347.0">92.0</text>
<text class="grp" x="0" y="374">ChartQA</text>
<text class="lab" x="0" y="398.5">Preguntas generadas por máquina</text>
<rect class="f-lfm3" x="206.0" y="384.0" width="440.9" height="9" rx="3"/>
<text class="val" x="651.9" y="392.0">94.2</text>
<rect class="f-compass" x="206.0" y="396.0" width="348.2" height="9" rx="3"/>
<text class="val" x="559.2" y="404.0">74.4</text>
<text class="lab" x="0" y="431.5">Preguntas escritas por humanos</text>
<rect class="f-lfm3" x="206.0" y="417.0" width="326.7" height="9" rx="3"/>
<text class="val" x="537.7" y="425.0">69.8</text>
<rect class="f-compass" x="206.0" y="429.0" width="265.8" height="9" rx="3"/>
<text class="val" x="476.8" y="437.0">56.8</text>
<text class="grp" x="0" y="464">V* Bench</text>
<text class="lab" x="0" y="488.5">Atributos de objetos</text>
<rect class="f-lfm3" x="206.0" y="474.0" width="386.6" height="9" rx="3"/>
<text class="val" x="597.6" y="482.0">82.6</text>
<rect class="f-compass" x="206.0" y="486.0" width="313.6" height="9" rx="3"/>
<text class="val" x="524.6" y="494.0">67.0</text>
<text class="lab" x="0" y="521.5">Posición relativa</text>
<rect class="f-lfm3" x="206.0" y="507.0" width="351.0" height="9" rx="3"/>
<text class="val" x="562.0" y="515.0">75.0</text>
<rect class="f-compass" x="206.0" y="519.0" width="295.8" height="9" rx="3"/>
<text class="val" x="506.8" y="527.0">63.2</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-decisions">
<h3>D. d1-2B en modo de decisión</h3>
<figcaption>El modelo de decisión de Liquid junto a los dos modelos de chat en las mismas tareas, sobre 100.</figcaption>
<div class="bench-legend"><span><i class="d1"></i>d1-2B (modo de decisión)</span><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 240" role="img" aria-label="d1-2B in decision mode next to LFM3-VL-2B and Compass v5 in chat mode" xmlns="http://www.w3.org/2000/svg"><title>d1-2B in decision mode next to LFM3-VL-2B and Compass v5 in chat mode</title>
<line class="grid" x1="118.0" x2="118.0" y1="6" y2="214"/>
<text class="tick" x="118.0" y="232" text-anchor="middle">0</text>
<line class="grid" x1="257.0" x2="257.0" y1="6" y2="214"/>
<text class="tick" x="257.0" y="232" text-anchor="middle">25</text>
<line class="grid" x1="396.0" x2="396.0" y1="6" y2="214"/>
<text class="tick" x="396.0" y="232" text-anchor="middle">50</text>
<line class="grid" x1="535.0" x2="535.0" y1="6" y2="214"/>
<text class="tick" x="535.0" y="232" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="214"/>
<text class="tick" x="674.0" y="232" text-anchor="middle">100</text>
<text class="lab" x="0" y="28.0">MMVP</text>
<rect class="f-d1" x="118.0" y="6.0" width="448.7" height="10" rx="3"/>
<text class="val" x="571.7" y="15.0">80.7</text>
<rect class="f-lfm3" x="118.0" y="19.0" width="418.7" height="10" rx="3"/>
<text class="val" x="541.7" y="28.0">75.3</text>
<rect class="f-compass" x="118.0" y="32.0" width="409.8" height="10" rx="3"/>
<text class="val" x="532.8" y="41.0">73.7</text>
<text class="lab" x="0" y="80.0">V* Bench</text>
<rect class="f-d1" x="118.0" y="58.0" width="459.8" height="10" rx="3"/>
<text class="val" x="582.8" y="67.0">82.7</text>
<rect class="f-lfm3" x="118.0" y="71.0" width="442.6" height="10" rx="3"/>
<text class="val" x="565.6" y="80.0">79.6</text>
<rect class="f-compass" x="118.0" y="84.0" width="363.6" height="10" rx="3"/>
<text class="val" x="486.6" y="93.0">65.4</text>
<text class="lab" x="0" y="132.0">MMLU-Pro</text>
<rect class="f-d1" x="118.0" y="110.0" width="177.9" height="10" rx="3"/>
<text class="val" x="300.9" y="119.0">32.0</text>
<rect class="f-lfm3" x="118.0" y="123.0" width="259.7" height="10" rx="3"/>
<text class="val" x="382.7" y="132.0">46.7</text>
<rect class="f-compass" x="118.0" y="136.0" width="127.9" height="10" rx="3"/>
<text class="val" x="250.9" y="145.0">23.0</text>
<text class="lab" x="0" y="184.0">BANKING77</text>
<rect class="f-d1" x="118.0" y="162.0" width="481.5" height="10" rx="3"/>
<text class="val" x="604.5" y="171.0">86.6</text>
<rect class="f-lfm3" x="118.0" y="175.0" width="211.3" height="10" rx="3"/>
<text class="val" x="334.3" y="184.0">38.0</text>
<rect class="f-compass" x="118.0" y="188.0" width="175.7" height="10" rx="3"/>
<text class="val" x="298.7" y="197.0">31.6</text>
</svg>
</div>
</figure>

Etiquetas: #WebBrain #LFM3 #LiquidAI #CompassVLD #MiniCPM #BenchKit #VisionLanguage #DecisionModels #llamacpp #RunPod
