---
title: >
  WebBrain Compass Tiny v2: modelo pequeño, enrutamiento de herramientas más preciso
slug: webbrain-compass-v2
sortOrder: -283
date: 2026-09-10
readTime: 2 min read
description: >
  Conoce WebBrain Compass Tiny v2, nuestro modelo de enrutamiento de herramientas basado en MiniCPM5-2B. Compara sus resultados BF16 combinados con los de otros 11 modelos, incluidos modelos de referencia más grandes.
excerpt: >
  Construido sobre MiniCPM5-2B, Compass Tiny v2 logra 16 acciones exactas y 41 coincidencias de familia de herramientas de 89 escenarios. Un paso prometedor hacia la integración con WebBrain.
titleTag: >
  WebBrain Compass Tiny v2: enrutamiento de herramientas basado en MiniCPM5 - Blog de WebBrain
ogTitle: >
  Conoce WebBrain Compass Tiny v2
ogDescription: >
  Un modelo pequeño y especializado de enrutamiento de herramientas: 16/89 acciones exactas y 41/89 coincidencias de familia de herramientas en nuestro benchmark de enrutamiento Compact.
author: Emre Sokullu
authorUrl: https://emresokullu.com
keywords:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
  - tool calling
  - browser agent benchmark
  - local AI
tags:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
html: true
lede: >
  **Conoce WebBrain Compass Tiny v2**, nuestro nuevo modelo pequeño para elegir las herramientas del navegador WebBrain y sus argumentos. Construido sobre MiniCPM5-2B, muestra una mejora sustancial de enrutamiento respecto a su base. Esperamos incorporarlo pronto a WebBrain, sujeto a validación en tiempo de ejecución y comprobaciones de lanzamiento.
---

## Una mejora enfocada

Compass Tiny v2 es un ajuste fino LoRA de [MiniCPM5-2B de OpenBMB](https://huggingface.co/openbmb/MiniCPM5-2B), de aproximadamente 2.6B parámetros. Lo entrenamos durante una época sobre 7.311 ejemplos revisados, con 213 reservados para validación. Su trabajo es el enrutamiento especializado de herramientas, no reemplazar un planificador de propósito general.

Frente a la base probada por separado, el modelo BF16 combinado pasa de **9 a 16 acciones exactas** y de **21 a 41 coincidencias de familia de herramientas**. La cobertura de llamadas estructuradas baja de 96 a 94 de 100.

## Una comparación, todos los modelos

Ordenados por acción exacta estricta y luego por coincidencia holgada. Se incluyen modelos Qwen más grandes como puntos de referencia. Ambas columnas de barras usan la misma escala de 0 a 89.

<figure class="compass-comparison" aria-labelledby="compass-chart-caption">
<style>
.compass-comparison { margin: 24px 0; }
.compass-comparison .chart-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: 10px; }
.compass-comparison .chart-scroll:focus-visible { outline: 2px solid var(--accent2); outline-offset: 4px; }
.compass-comparison table { min-width: 900px; margin: 0; font-variant-numeric: tabular-nums; }
.compass-comparison th, .compass-comparison td { vertical-align: middle; padding: 12px 10px; }
.compass-comparison thead th { text-transform: none; line-height: 1.4; font-size: 12px; }
.compass-comparison tbody th { color: var(--text); font-size: 13px; font-weight: 500; text-transform: none; background: transparent; min-width: 208px; }
.compass-comparison tbody tr:last-child > * { border-bottom: 0; }
.compass-comparison td { font-size: 13px; white-space: nowrap; }
.compass-comparison .compass > * { background: color-mix(in srgb, var(--accent) 14%, transparent); }
.compass-comparison .compass th { font-weight: 750; border-left: 3px solid var(--accent2); }
.compass-comparison .base th { border-left: 3px solid var(--text-dim); }
.compass-comparison small { display: block; font-size: 11px; font-weight: 400; color: var(--text-dim); margin-top: 3px; }
.compass-comparison .denom { color: var(--text-dim); font-weight: 400; }
.compass-comparison .score { position: relative; display: block; width: 150px; height: 28px; background: var(--tint-soft-2); }
.compass-comparison .score i { display: block; position: absolute; inset: 0 auto 0 0; background: color-mix(in srgb, var(--accent2) 30%, transparent); border-right: 2px solid var(--accent2); }
.compass-comparison .score.loose i { background: color-mix(in srgb, #249ca3 24%, transparent); border-color: #249ca3; }
.compass-comparison .score b { position: relative; display: block; padding: 3px 8px; color: var(--text); font-weight: 600; }
.compass-comparison figcaption { color: var(--text-dim); font-size: 12px; line-height: 1.6; margin-top: 12px; }
@media (min-width: 1140px) { .compass-comparison { width: 1060px; margin-left: calc((100% - 1060px) / 2); } }
</style>
<div class="chart-scroll" role="region" tabindex="0" aria-label="Gráfico de comparación de modelos; desplázate horizontalmente para ver todas las columnas">
<table>
<thead><tr><th scope="col">Modelo</th><th scope="col">Parámetros</th><th scope="col">Llamadas estructuradas</th><th scope="col">Acción exacta estricta</th><th scope="col">Coincidencia holgada de familia de herramientas</th><th scope="col">Tasa holgada</th></tr></thead>
<tbody>
<tr><th scope="row">Qwen3.8-27B</th><td>27B</td><td>99<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:19.1011%"></i><b>17<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:43.8202%"></i><b>39<span class="denom"> / 89</span></b></span></td><td>43.8%</td></tr>
<tr class="compass"><th scope="row">WebBrain Compass Tiny v2<small>BF16 combinado · nuevo</small></th><td>~2.6B</td><td>94<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:46.0674%"></i><b>41<span class="denom"> / 89</span></b></span></td><td>46.1%</td></tr>
<tr><th scope="row">Qwen3.5-4B</th><td>4B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:40.4494%"></i><b>36<span class="denom"> / 89</span></b></span></td><td>40.4%</td></tr>
<tr><th scope="row">Gemma 4 E4B</th><td>7.5B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:48.3146%"></i><b>43<span class="denom"> / 89</span></b></span></td><td>48.3%</td></tr>
<tr><th scope="row">Qwen3.6-35B-A3B</th><td>35B A3B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">Nanbeige4.2-3B</th><td>4.2B reportado</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:14.6067%"></i><b>13<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:41.5730%"></i><b>37<span class="denom"> / 89</span></b></span></td><td>41.6%</td></tr>
<tr><th scope="row">Gemma 4 12B QAT</th><td>12B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:13.4831%"></i><b>12<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
<tr><th scope="row">Qwen3.5-2B</th><td>2B</td><td>92<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:12.3596%"></i><b>11<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:31.4607%"></i><b>28<span class="denom"> / 89</span></b></span></td><td>31.5%</td></tr>
<tr class="base"><th scope="row">MiniCPM5-2B base<small>la base de Compass Tiny v2</small></th><td>~2.6B</td><td>96<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:10.1124%"></i><b>9<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:23.5955%"></i><b>21<span class="denom"> / 89</span></b></span></td><td>23.6%</td></tr>
<tr><th scope="row">Gemma 4 E2B</th><td>4.6B</td><td>74<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:8.9888%"></i><b>8<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:50.5618%"></i><b>45<span class="denom"> / 89</span></b></span></td><td>50.6%</td></tr>
<tr><th scope="row">WebBrain Compass Tiny v1</th><td>2.6B</td><td>81<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">LFM2.5-2.6B base</th><td>2.6B</td><td>80<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
</tbody>
</table>
</div>
<figcaption id="compass-chart-caption">100 indicaciones de primer turno; 89 escenarios de siguiente acción puntuados. Estricta exige la herramienta y los argumentos de referencia. Holgada también reconoce coincidencias solo por nombre y prosa terminal equivalente. Las llamadas estructuradas miden el formato, no la corrección. Las barras muestran recuentos, no el éxito de tareas del navegador ejecutadas. En pantallas estrechas, desplaza el gráfico lateralmente.</figcaption>
</figure>

Compass Tiny v2 queda a una coincidencia exacta de Qwen3.8-27B y le aventaja en dos coincidencias de familia de herramientas en estas ejecuciones: un resultado prometedor con aproximadamente una décima parte del recuento de parámetros, no una afirmación de capacidad general de nivel 27B.

## Qué sigue

La [vista previa de investigación BF16](https://huggingface.co/webbrain-one/webbrain-compass-tiny-v2) es privada en Hugging Face. El trabajo de compatibilidad ONNX está en curso; la integración está planificada, no lanzada. Las comprobaciones en tiempo de ejecución y la liberación de licencias de los datos de entrenamiento siguen siendo requisitos previos.

Los resultados combinan nuestra [comparación anterior](/blog/compact-tool-routing-models-compared), la ejecución base MiniCPM5 por separado del autor y la [ejecución BF16 combinada y los resultados guardados](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/webbrain-compass-v2-bf16-20260910.md) de Compass Tiny v2. Los backends y la precisión difieren; esta no es una comparación de velocidad controlada. No se ejecutaron acciones del navegador. Compass Tiny v2 conservó una respuesta XML mal formada y no alcanzó nuestro objetivo anterior de coincidencia holgada relativa al adaptador (41 frente a 43), por lo que sigue siendo experimental.

Tags: #WebBrain #CompassTinyV2 #MiniCPM5 #ToolCalling #LocalAI
