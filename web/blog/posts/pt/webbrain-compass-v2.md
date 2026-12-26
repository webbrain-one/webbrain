---
title: >
  WebBrain Compass Tiny v2: modelo pequeno, roteamento de ferramentas mais preciso
slug: webbrain-compass-v2
sortOrder: -283
date: 2026-09-10
readTime: 2 min read
description: >
  Conheça o WebBrain Compass Tiny v2, nosso modelo de roteamento de ferramentas baseado no MiniCPM5-2B. Compare os resultados do BF16 mesclado com 11 outros modelos, incluindo modelos de referência maiores.
excerpt: >
  Construído sobre o MiniCPM5-2B, o Compass Tiny v2 alcança 16 ações exatas e 41 correspondências de família de ferramentas em 89 cenários. Um passo promissor rumo à integração com o WebBrain.
titleTag: >
  WebBrain Compass Tiny v2: modelo pequeno, roteamento de ferramentas mais preciso - Blog do WebBrain
ogTitle: >
  Conheça o WebBrain Compass Tiny v2
ogDescription: >
  Um modelo pequeno e especializado em roteamento de ferramentas: 16/89 ações exatas e 41/89 correspondências de família de ferramentas em nosso benchmark de roteamento Compact.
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
  **Conheça o WebBrain Compass Tiny v2**, nosso novo modelo pequeno para escolher as ferramentas de navegador do WebBrain e seus argumentos. Construído sobre o MiniCPM5-2B, ele mostra uma melhoria substancial de roteamento em relação à sua base. Esperamos incorporá-lo ao WebBrain em breve, sujeito à validação de runtime e às verificações de lançamento.
---

## Um upgrade focado

O Compass Tiny v2 é um fine-tune LoRA do [MiniCPM5-2B da OpenBMB](https://huggingface.co/openbmb/MiniCPM5-2B), com aproximadamente 2.6B de parâmetros. Treinamo-lo por um epoch sobre 7,311 exemplos revisados, com 213 reservados para validação. Sua função é o roteamento especializado de ferramentas—não substituir um planejador de uso geral.

Contra a base testada separadamente, o modelo BF16 mesclado avança de **9 para 16 ações exatas** e de **21 para 41 correspondências de família de ferramentas**. A cobertura de chamadas estruturadas recua de 96 para 94 em 100.

## Uma comparação, todos os modelos

Ordenado por ação exata estrita e depois por correspondência frouxa. Modelos Qwen maiores estão incluídos como pontos de referência. As duas colunas de barras usam a mesma escala 0–89.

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
<div class="chart-scroll" role="region" tabindex="0" aria-label="Model comparison chart; scroll horizontally to see all columns">
<table>
<thead><tr><th scope="col">Modelo</th><th scope="col">Parâmetros</th><th scope="col">Chamadas estruturadas</th><th scope="col">Ação exata estrita</th><th scope="col">Correspondência frouxa de família de ferramentas</th><th scope="col">Taxa frouxa</th></tr></thead>
<tbody>
<tr><th scope="row">Qwen3.8-27B</th><td>27B</td><td>99<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:19.1011%"></i><b>17<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:43.8202%"></i><b>39<span class="denom"> / 89</span></b></span></td><td>43.8%</td></tr>
<tr class="compass"><th scope="row">WebBrain Compass Tiny v2<small>BF16 mesclado · novo</small></th><td>~2.6B</td><td>94<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:46.0674%"></i><b>41<span class="denom"> / 89</span></b></span></td><td>46.1%</td></tr>
<tr><th scope="row">Qwen3.5-4B</th><td>4B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:40.4494%"></i><b>36<span class="denom"> / 89</span></b></span></td><td>40.4%</td></tr>
<tr><th scope="row">Gemma 4 E4B</th><td>7.5B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:48.3146%"></i><b>43<span class="denom"> / 89</span></b></span></td><td>48.3%</td></tr>
<tr><th scope="row">Qwen3.6-35B-A3B</th><td>35B A3B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">Nanbeige4.2-3B</th><td>4.2B reportado</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:14.6067%"></i><b>13<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:41.5730%"></i><b>37<span class="denom"> / 89</span></b></span></td><td>41.6%</td></tr>
<tr><th scope="row">Gemma 4 12B QAT</th><td>12B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:13.4831%"></i><b>12<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
<tr><th scope="row">Qwen3.5-2B</th><td>2B</td><td>92<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:12.3596%"></i><b>11<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:31.4607%"></i><b>28<span class="denom"> / 89</span></b></span></td><td>31.5%</td></tr>
<tr class="base"><th scope="row">MiniCPM5-2B base<small>Base do Compass Tiny v2</small></th><td>~2.6B</td><td>96<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:10.1124%"></i><b>9<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:23.5955%"></i><b>21<span class="denom"> / 89</span></b></span></td><td>23.6%</td></tr>
<tr><th scope="row">Gemma 4 E2B</th><td>4.6B</td><td>74<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:8.9888%"></i><b>8<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:50.5618%"></i><b>45<span class="denom"> / 89</span></b></span></td><td>50.6%</td></tr>
<tr><th scope="row">WebBrain Compass Tiny v1</th><td>2.6B</td><td>81<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">LFM2.5-2.6B base</th><td>2.6B</td><td>80<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
</tbody>
</table>
</div>
<figcaption id="compass-chart-caption">100 prompts do primeiro turno; 89 cenários de próxima ação pontuados. A estrita exige a ferramenta e os argumentos de referência. A frouxa também credita correspondências apenas por nome e prosa terminal equivalente. As chamadas estruturadas medem formato, não correção. As barras mostram contagens, não sucesso de tarefas de navegador executadas. Em telas estreitas, role o gráfico para o lado.</figcaption>
</figure>

O Compass Tiny v2 fica a uma correspondência exata do Qwen3.8-27B e duas correspondências de família de ferramentas à frente nessas execuções—um resultado promissor com cerca de um décimo da contagem de parâmetros, não uma alegação de capacidade geral no nível de 27B.

## Próximos passos

A [prévia de pesquisa em BF16](https://huggingface.co/webbrain-one/webbrain-compass-tiny-v2) é privada no Hugging Face. O trabalho de compatibilidade com ONNX está em andamento; a integração está planejada, não lançada. As verificações de runtime e a liberação do licenciamento dos dados de treinamento continuam sendo pré-requisitos.

Os resultados combinam nossa [comparação anterior](/blog/compact-tool-routing-models-compared), a execução separada da base MiniCPM5 feita pelo autor e a [execução em BF16 mesclado e os resultados salvos](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/webbrain-compass-v2-bf16-20260910.md) do Compass Tiny v2. Os backends e a precisão diferem; esta não é uma comparação controlada de velocidade. As ações de navegador não foram executadas. O Compass Tiny v2 manteve uma resposta XML malformada e não atingiu nossa meta anterior de correspondência frouxa relativa ao adaptador (41 contra 43), por isso continua experimental.

Tags: #WebBrain #CompassTinyV2 #MiniCPM5 #ToolCalling #LocalAI
