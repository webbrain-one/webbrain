---
title: >
  Liquid LFM3-VL-2B vs WebBrain Compass VLD: um benchmark no dia do lançamento
slug: lfm3-vl-2b-vs-webbrain-compass-vld
sortOrder: -420
date: 2026-10-28
readTime: 8 min read
description: >
  Rodamos o novo LFM3-VL-2B da Liquid contra o WebBrain Compass VLD Tiny v5, nosso fine-tune do MiniCPM-V-4.7-1B, em 4,857 tarefas do BenchKit por modelo na noite em que o LFM3 foi lançado. O LFM3 vence seis das nove suítes.
excerpt: >
  O LFM3-VL-2B supera o Compass VLD Tiny v5 em seis das nove suítes gerais de visão e texto, empata em três e não perde nenhuma. O Compass ainda é o único dos dois que também é um modelo de decisão. Próximo passo: um VLD baseado em LFM3.
titleTag: >
  LFM3-VL-2B vs WebBrain Compass VLD Tiny v5 - Blog do WebBrain
ogTitle: >
  Liquid LFM3-VL-2B vs WebBrain Compass VLD: um benchmark no dia do lançamento
ogDescription: >
  Mesmas tarefas, mesmo build do llama.cpp, mesma GPU alugada. O LFM3-VL-2B vence seis das nove suítes do BenchKit contra o nosso Compass baseado em MiniCPM. O Compass mantém uma vantagem: também é um modelo de decisão.
twitterTitle: >
  LFM3-VL-2B vs WebBrain Compass VLD Tiny v5
twitterDescription: >
  4,857 tarefas do BenchKit por modelo no dia do lançamento. O LFM3 vence em visão e texto; o Compass ainda integra decisões no mesmo modelo. Vamos construir um VLD baseado em LFM3 em seguida.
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
  **A Liquid lançou o LFM3 em 27 de outubro, e naquela noite rodamos o LFM3-VL-2B contra o WebBrain Compass VLD Tiny v5, o pequeno modelo on-device dentro do WebBrain.** Mesmas tarefas, mesmo mecanismo, mesma GPU: 4,857 tarefas do BenchKit por modelo em uma RTX A4000 alugada. Para ser franco, o Compass perde: o LFM3-VL-2B vence seis das nove suítes e o Compass não vence nenhuma. O Compass ainda é o único dos dois que também é um modelo de decisão, e isso define o que construiremos em seguida.
---

## O que o Compass realmente é

O WebBrain Compass VLD Tiny v5 não é um modelo que treinamos do zero. É o nosso fine-tune do [MiniCPM-V-4.7-1B da OpenBMB](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B), treinado em duas rodadas em uma RTX 5090, cerca de 20 horas no total:

- **Rodada 1:** uma passada por 344,139 amostras: os próprios dados de captura de tela do WebBrain, o grounding de GUI do MolmoPoint, trajetórias do WebChain e o lançamento de texto do Compass. LoRA (rank 64) em todas as camadas lineares do modelo de linguagem, o projetor visão-linguagem treinado por completo e a torre de visão congelada.
- **Rodada 2:** mais 51,811 amostras, adicionando dados de decisão de estado de página do d1, uma parcela maior de texto e uma repetição dos dados visuais.

O resultado é um único checkpoint para três tarefas: visão-linguagem (ler capturas de tela, apontar para elementos), texto e chamadas de ferramentas, e decisões (a tarefa está concluída, qual opção corresponde à página). Esse é o VLD no nome. O [cartão do modelo](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5) traz a receita completa.

## Primeiro, os tamanhos

Os dois modelos não têm o mesmo tamanho e gastam seus parâmetros em lugares diferentes. Essas contagens vêm diretamente dos pesos de cada checkpoint:

| | Compass VLD Tiny v5 (MiniCPM-V-4.7-1B) | LFM3-VL-2B |
| --- | ---: | ---: |
| Total de parâmetros | 1.55B | 1.92B |
| Modelo de linguagem, camadas | 498M | 1,467M |
| Modelo de linguagem, embeddings e cabeçalho de saída | 508M | 262M |
| Codificador de visão | 522M | 164M |
| Projetor visão-linguagem | 26M | 25M |
| Design do modelo de linguagem | estilo Qwen3.5-0.8B: 18 camadas Gated DeltaNet + 6 de atenção | LFM3: 13 convoluções curtas com porta, 5 de janela deslizante e 6 de atenção global |

O LFM3-VL-2B é cerca de um quarto maior no total. Ele coloca quase três vezes mais parâmetros nas camadas do modelo de linguagem, enquanto o MiniCPM coloca cerca de três vezes mais no seu codificador de visão. Tenha isso em mente abaixo: as suítes com mais texto favorecem o modelo de linguagem maior, e o menor decodifica mais rápido.

## Como executamos o teste

- **Arnês:** [BenchKit](https://github.com/DogukanUrker/BenchKit) v0.2.1, headless, temperatura 0, 300 segundos por tarefa. Nove suítes: quatro de visão (MMVP, V* Bench, OCRBench, ChartQA) e cinco de texto (o conjunto de sanidade do BenchKit, IFEval, GSM8K, MMLU-Pro, BANKING77). ChartQA, GSM8K, MMLU-Pro e BANKING77 rodaram em fatias fixas, e o BenchKit distribui as fatias de visão entre categorias.
- **Mecanismo:** no dia do lançamento, nenhum release do vLLM ou SGLang conseguia servir o LFM3-VL, e o suporte no llama.cpp era um pull request aberto, [#31252](https://github.com/ggml-org/llama.cpp/pull/31252). Compilamos esse branch no pod; ele foi mesclado ao llama.cpp ainda no mesmo dia. Os dois modelos rodaram nesse único build, pesos BF16 com codificadores de visão F16, 16 requisições em andamento. Convertemos o Compass para GGUF a partir dos seus pesos mesclados com o conversor do próprio llama.cpp.
- **Configurações:** thinking desligado para ambos. O Compass não tem modo de thinking e o LFM3 o liga por padrão, então o desligamos para comparar coisas iguais. O LFM3 manteve a penalidade de repetição recomendada pela Liquid, 1.1; o Compass não usa nenhuma.
- **Hardware:** uma RTX A4000 16 GB na nuvem comunitária da RunPod. A sessão inteira levou 121 minutos, incluindo duas compilações do llama.cpp, a conversão, a execução do d1-2B mais adiante e algum tempo ocioso no final.
- **Uma checagem da porta:** as pontuações do LFM3 com thinking desligado ficam a cerca de um ponto das do próprio cartão de modelo da Liquid: V* 79.6 vs 80.6, OCRBench 81.5 vs 82.2, ChartQA 82.0 vs 81.4. O suporte pré-release no llama.cpp se comporta bem.

Os dois modelos responderam a tarefas idênticas, então comparamos tarefa por tarefa. A tabela dá a diferença pareada com seu intervalo de 95%, e uma suíte conta como vitória apenas quando esse intervalo fica de um só lado de zero.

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
<th>Suíte</th><th class="num">Tarefas</th><th class="num">LFM3-VL-2B</th><th class="num">Compass v5</th><th>Diferença (intervalo de 95%)</th><th>Veredito</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num">300</td><td class="num">75.3</td><td class="num">73.7</td><td>+1.7 (−3.8 a +7.2)</td><td><span class="pill tie">muito perto</span></td></tr>
<tr><td>V* Bench</td><td class="num">191</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td>+14.1 (+6.0 a +22.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>OCRBench</td><td class="num">1,000</td><td class="num win w-lfm3">81.5</td><td class="num">72.6</td><td>+8.9 (+6.1 a +11.7)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>ChartQA</td><td class="num">1,000</td><td class="num win w-lfm3">82.0</td><td class="num">65.6</td><td>+16.4 (+13.5 a +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>Sanity</td><td class="num">25</td><td class="num">64.0</td><td class="num">48.0</td><td>+16.0 (−8.5 a +40.5)</td><td><span class="pill tie">muito perto</span></td></tr>
<tr><td>IFEval</td><td class="num">541</td><td class="num win w-lfm3">69.5</td><td class="num">54.9</td><td>+14.6 (+9.9 a +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>GSM8K</td><td class="num">500</td><td class="num">68.2</td><td class="num">70.6</td><td>−2.4 (−7.4 a +2.6)</td><td><span class="pill tie">muito perto</span></td></tr>
<tr><td>MMLU-Pro</td><td class="num">300</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td>+23.7 (+17.1 a +30.2)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>BANKING77</td><td class="num">1,000</td><td class="num win w-lfm3">38.0</td><td class="num">31.6</td><td>+6.4 (+3.3 a +9.5)</td><td><span class="pill lfm3">LFM3</span></td></tr>
</tbody>
</table>
</div>

**O LFM3-VL-2B vence seis das nove suítes, três estão perto demais para qualquer conclusão, e o Compass não vence nenhuma.** O [apêndice](#appendix-charts) traz esses números em gráficos.

**A diferença em visão é real.** O LFM3 lidera o V* Bench, que pergunta sobre detalhes pequenos em imagens de alta resolução, por 14 pontos; o ChartQA por 16; o OCRBench por 9. O MMVP, pares de imagens que diferem em um detalhe, é um empate. Dentro do OCRBench, o Compass fica mais para trás em perguntas sobre documentos (65.5 vs 80.0), extração de informações-chave (64.5 vs 79.0) e matemática manuscrita (46.0 vs 70.0). Ele está à frente em texto artístico (92.0 vs 84.0). No ChartQA a diferença é maior nas perguntas geradas por máquina (74.4 vs 94.2) e ainda é de 13 pontos nas escritas por humanos (56.8 vs 69.8).

**A diferença em texto acompanha os tamanhos dos modelos de linguagem.** O LFM3 lidera o IFEval por 14.6 pontos, o MMLU-Pro por 23.7 e o BANKING77 por 6.4. O GSM8K é a exceção: um empate estatístico, com o Compass ligeiramente à frente, 70.6 contra 68.2.

**Dois efeitos do arnês cortam nos dois sentidos.** O BenchKit conta ambos como respostas erradas. O LFM3 escreve explicações longas mesmo com o thinking desligado, cerca de 1,080 tokens por pergunta do MMLU-Pro, e 52 das suas 300 respostas estouraram o limite de 300 segundos. O Compass, sem penalidade de repetição, caiu em loops de repetição que o BenchKit interrompeu: 60 vezes no IFEval e 24 no GSM8K. O Compass também responde de forma muito breve, 63 tokens por pergunta do MMLU-Pro em média, o que é parte do motivo de ele pontuar baixo ali e parte do motivo de ser rápido.

**Por token, o Compass é o modelo mais rápido.** Na A4000, uma requisição por vez, ele decodifica 157 tokens por segundo contra 91 do LFM3. Isso decorre do modelo de linguagem menor e, na máquina do usuário, isso importa: o Compass responde a uma requisição de decisão de estado de página em cerca de 0.94 segundos no navegador em uma RTX 5090.

Deixamos o modo de thinking do LFM3 desligado. A Liquid reporta pontuações mais altas com ele ligado (ChartQA 92.7, V* 86.4), ao custo de muitos tokens gerados a mais.

## Estes são benchmarks gerais, não as tarefas do WebBrain

As suítes do BenchKit testam habilidade geral de visão e texto. Os próprios trabalhos do WebBrain são mais estreitos: decidir se uma página mostra uma tarefa concluída, apontar para o elemento certo, escolher a ferramenta de navegador certa. O Compass foi ajustado exatamente para isso, e nas nossas próprias avaliações ele marca 120 de 126 no teste de estado de página d1 com zero conclusões falsas, e coloca 65.5% dos seus pontos a menos de 0.05 do alvo no nosso conjunto de grounding visual. Ainda não rodamos o LFM3-VL-2B nesses testes, então este post não decide qual modelo é melhor dentro do WebBrain.

## O Compass também é um modelo de decisão

A diferença maior está no que cada checkpoint faz. O Compass é um VLD: o mesmo modelo que lê capturas de tela e chama ferramentas também responde às perguntas de decisão do WebBrain. Ele pontua cada opção com uma passada de verificação sim/não mais uma pequena sonda por cima, tudo dentro do navegador.

A Liquid separa essas tarefas. O LFM3-VL-2B é o modelo de chat visão-linguagem, e as decisões vêm de um checkpoint separado, o [d1-2B](https://huggingface.co/LiquidAI/d1-2B), construído sobre a mesma base do LFM3-VL-2B. Ele devolve probabilidades calibradas para cada opção em uma única passada, sem gerar texto. Hoje não existe um único modelo da Liquid que faça os dois.

Também rodamos o d1-2B, pelo endpoint de decisão do llama.cpp (`/v1/systemone`, suporte ainda em pull request [#31275](https://github.com/ggml-org/llama.cpp/pull/31275)), nas quatro suítes que o BenchKit consegue pontuar em modo de decisão. Mesmas tarefas de antes:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Suíte</th><th class="num">d1-2B (decisão)</th><th class="num">LFM3-VL-2B (chat)</th><th class="num">Compass v5 (chat)</th><th class="num">Erro de calibração</th><th class="num">Latência mediana</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num win w-d1">80.7</td><td class="num">75.3</td><td class="num">73.7</td><td class="num">0.045</td><td class="num">119 ms</td></tr>
<tr><td>V* Bench</td><td class="num win w-d1">82.7</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td class="num">0.073</td><td class="num">1,930 ms</td></tr>
<tr><td>MMLU-Pro</td><td class="num">32.0</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td class="num">0.048</td><td class="num">130 ms</td></tr>
<tr><td>BANKING77</td><td class="num win w-d1">86.6</td><td class="num">38.0</td><td class="num">31.6</td><td class="num">0.058</td><td class="num">186 ms</td></tr>
</tbody>
</table>
</div>

A melhor pontuação de cada linha fica destacada. No V* Bench, o d1-2B e o LFM3-VL-2B estão dentro do intervalo de 95% um do outro, então ambos são marcados.

Escolher entre opções listadas é para isso que o d1 foi feito, e isso aparece. No BANKING77 os modelos de chat precisam escrever exatamente um de 77 nomes de intenção, enquanto o d1 só precisa escolher uma. Suas probabilidades são bem calibradas, e uma decisão leva de 120 a 190 milissegundos na A4000, cerca de 1.9 segundos nas imagens grandes do V*. Ele perde para o LFM3 de chat no MMLU-Pro, onde escrever o raciocínio ajuda.

O BenchKit não consegue colocar o Compass em modo de decisão, porque o llama.cpp só serve arquiteturas nativas de decisão por esse endpoint. Os números de decisão do Compass vêm do nosso próprio teste d1 acima.

## O que tiramos disso

O LFM3-VL-2B é uma base claramente mais forte que o MiniCPM-V-4.7-1B em visão e texto gerais, por cerca de um quarto a mais de parâmetros e aproximadamente 60% da velocidade de decodificação. A vantagem do Compass é que ele já integra decisões no mesmo modelo, o que a linha da Liquid não faz.

Então o próximo passo é unir as duas ideias: **um VLD baseado em LFM3**, o LFM3-VL-2B ajustado com a receita do Compass (nossos dados de captura de tela, o lançamento de texto do Compass e os dados de decisão do d1). Vamos investigar, e se ele se mantiver nos nossos próprios testes de decisão, grounding e roteamento e rodar rápido o suficiente no navegador, esperamos torná-lo o modelo on-device padrão do WebBrain quando estiver ajustado. A Liquid já publica uma compilação ONNX do LFM3-VL-2B, o que ajuda no caminho WebGPU.

Enquanto isso, o LFM3-VL-2B já funciona no WebBrain como modelo local via llama.cpp.

## Apêndice: gráficos

<figure class="bench-fig" id="chart-difference">
<h3>A. Diferença por suíte</h3>
<figcaption>LFM3-VL-2B menos Compass v5 em pontos, com o intervalo de 95% da diferença por tarefa. À direita de zero favorece o LFM3. Uma suíte é vitória apenas quando seu intervalo fica de um só lado de zero.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="tie"></i>Muito perto para decidir</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 392" role="img" aria-label="LFM3-VL-2B minus Compass v5 per suite, with 95% intervals" xmlns="http://www.w3.org/2000/svg"><title>LFM3-VL-2B menos Compass v5 por suíte, com intervalos de 95%</title>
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
<text class="tick" x="207.8" y="380" text-anchor="end">← Compass melhor</text>
<text class="tick" x="223.8" y="380">LFM3 melhor →</text>
<text class="grp" x="0" y="36">Visão</text>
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
<h3>B. Pontuação por suíte</h3>
<figcaption>Precisão de 0 a 100 para os dois modelos, com intervalos de Wilson de 95%. Os números à direita são as duas pontuações.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 328" role="img" aria-label="Score per suite for both models, with 95% Wilson intervals" xmlns="http://www.w3.org/2000/svg"><title>Pontuação por suíte para os dois modelos, com intervalos de Wilson de 95%</title>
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
<h3>C. Dentro das suítes de visão</h3>
<figcaption>As categorias que OCRBench, ChartQA e V* Bench reportam, de 0 a 100. Dentro de cada suíte, as linhas em que o Compass fica mais para trás vêm primeiro.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 566" role="img" aria-label="Per-category scores inside OCRBench, ChartQA and V* Bench for both models" xmlns="http://www.w3.org/2000/svg"><title>Pontuação por categoria dentro de OCRBench, ChartQA e V* Bench para os dois modelos</title>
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
<text class="lab" x="0" y="44.5">Matemática manuscrita</text>
<rect class="f-lfm3" x="206.0" y="30.0" width="327.6" height="9" rx="3"/>
<text class="val" x="538.6" y="38.0">70.0</text>
<rect class="f-compass" x="206.0" y="42.0" width="215.3" height="9" rx="3"/>
<text class="val" x="426.3" y="50.0">46.0</text>
<text class="lab" x="0" y="77.5">Perguntas sobre documentos</text>
<rect class="f-lfm3" x="206.0" y="63.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="71.0">80.0</text>
<rect class="f-compass" x="206.0" y="75.0" width="306.5" height="9" rx="3"/>
<text class="val" x="517.5" y="83.0">65.5</text>
<text class="lab" x="0" y="110.5">Extração de informações-chave</text>
<rect class="f-lfm3" x="206.0" y="96.0" width="369.7" height="9" rx="3"/>
<text class="val" x="580.7" y="104.0">79.0</text>
<rect class="f-compass" x="206.0" y="108.0" width="301.9" height="9" rx="3"/>
<text class="val" x="512.9" y="116.0">64.5</text>
<text class="lab" x="0" y="143.5">Texto não semântico</text>
<rect class="f-lfm3" x="206.0" y="129.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="137.0">88.0</text>
<rect class="f-compass" x="206.0" y="141.0" width="365.0" height="9" rx="3"/>
<text class="val" x="576.0" y="149.0">78.0</text>
<text class="lab" x="0" y="176.5">Escrita à mão</text>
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
<text class="lab" x="0" y="275.5">Perguntas sobre texto em cenas</text>
<rect class="f-lfm3" x="206.0" y="261.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="269.0">82.5</text>
<rect class="f-compass" x="206.0" y="273.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="281.0">82.5</text>
<text class="lab" x="0" y="308.5">Sequências de dígitos</text>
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
<text class="lab" x="0" y="398.5">Perguntas geradas por máquina</text>
<rect class="f-lfm3" x="206.0" y="384.0" width="440.9" height="9" rx="3"/>
<text class="val" x="651.9" y="392.0">94.2</text>
<rect class="f-compass" x="206.0" y="396.0" width="348.2" height="9" rx="3"/>
<text class="val" x="559.2" y="404.0">74.4</text>
<text class="lab" x="0" y="431.5">Perguntas escritas por humanos</text>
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
<text class="lab" x="0" y="521.5">Posição relativa</text>
<rect class="f-lfm3" x="206.0" y="507.0" width="351.0" height="9" rx="3"/>
<text class="val" x="562.0" y="515.0">75.0</text>
<rect class="f-compass" x="206.0" y="519.0" width="295.8" height="9" rx="3"/>
<text class="val" x="506.8" y="527.0">63.2</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-decisions">
<h3>D. d1-2B em modo de decisão</h3>
<figcaption>O modelo de decisão da Liquid ao lado dos dois modelos de chat nas mesmas tarefas, de 0 a 100.</figcaption>
<div class="bench-legend"><span><i class="d1"></i>d1-2B (modo de decisão)</span><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 240" role="img" aria-label="d1-2B in decision mode next to LFM3-VL-2B and Compass v5 in chat mode" xmlns="http://www.w3.org/2000/svg"><title>d1-2B em modo de decisão ao lado de LFM3-VL-2B e Compass v5 em modo de chat</title>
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

Tags: #WebBrain #LFM3 #LiquidAI #CompassVLD #MiniCPM #BenchKit #VisionLanguage #DecisionModels #llamacpp #RunPod
