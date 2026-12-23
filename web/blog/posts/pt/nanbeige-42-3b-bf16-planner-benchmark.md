---
title: >
  Nanbeige 4.2 3B supera seu porte, mas o Qwen 3.5 9B ainda vence nosso teste de planejador congelado
slug: nanbeige-42-3b-bf16-planner-benchmark
sortOrder: -110
date: 2026-07-22
readTime: 8 min read
description: >
  Testamos o Nanbeige4.2-3B em BF16 em uma RTX 5090. Seus benchmarks oficiais de agente superam o Qwen 3.5 9B e o Gemma 4 12B, mas a reprodução congelada do planejador de navegador da WebBrain não reproduziu essa vantagem.
excerpt: >
  O Nanbeige 4.2 3B produziu 90 chamadas analisadas, alcançou 67% de alinhamento com o Sonnet e entregou uma mediana de 1.49s por requisição única. Isso é impressionante para 4B de parâmetros totais, mas abaixo do Qwen 3.5 9B e do Gemma 4 E4B em nosso teste de primeira ação.
titleTag: >
  Benchmark do planejador WebBrain Nanbeige 4.2 3B BF16 - Blog do WebBrain
ogTitle: >
  O Nanbeige 4.2 3B é forte para seu porte, mas não vence o Qwen 3.5 9B aqui
ogDescription: >
  O novo modelo de 4B total / 3B não incorporação alega vitórias sobre o Qwen 3.5 9B e o Gemma 4 12B. Nosso teste congelado de agente de navegador encontra um resultado menor, porém ainda útil.
twitterTitle: >
  Benchmark do planejador de navegador Nanbeige 4.2 3B BF16
twitterDescription: >
  90 chamadas analisadas, 67% de alinhamento com o Sonnet, 11 ações exatas e uma mediana c=1 de 1.49s. Excelente eficiência de porte; nenhuma surpresa contra o Qwen 3.5 9B na WebBrain.
keywords:
  - WebBrain
  - Nanbeige
  - Nanbeige 4.2 3B
  - Qwen 3.5 9B
  - Gemma 4 12B
  - Gemma 4 E4B
  - vLLM
  - BF16
  - local LLM
  - browser agent
  - tool calling
tags:
  - Nanbeige
  - Qwen 3.5 9B
  - Gemma 4 12B
  - Gemma 4 E4B
lede: >
  **Nanbeige4.2-3B** faz uma das alegações mais ousadas de modelo pequeno que já vimos recentemente. Seu cartão oficial relata vitórias sobre o Qwen 3.5 9B, o Gemma 4 12B e o Gemma 4 E4B em uma longa lista de benchmarks de agente e raciocínio. A nomenclatura é um pouco confusa, mas defensável: tem cerca de 4B de parâmetros totais e 3B de parâmetros não incorporação. Carregamos o checkpoint completo em BF16 em uma RTX 5090 e executamos o benchmark congelado de 100 casos da WebBrain de primeira ferramenta. Ele é genuinamente capaz para seu porte, altamente analisável e razoavelmente rápido em uso de requisição única. Não reproduziu a ordem alegada aqui: a execução limpa em c=1 alcançou 67% de alinhamento de nome de ferramenta com o Claude Sonnet 4.6, abaixo do Qwen 3.5 9B em 70% e do Gemma 4 E4B em 68%, enquanto as pontuações estritas de exato e de ferramenta ideal também ficaram atrás dos três modelos de comparação.
---

## Por que os números oficiais são empolgantes

[O cartão de modelo oficial da Nanbeige](https://huggingface.co/Nanbeige/Nanbeige4.2-3B) descreve o 4.2-3B como um modelo agêntico compacto construído em torno de um **Looped Transformer**. A arquitetura alimenta estados ocultos por camadas de transformer reutilizadas, visando aumentar a capacidade efetiva sem adicionar outra pilha convencional de parâmetros.

É por isso que tanto "3B" quanto "4B" aparecem em torno do mesmo checkpoint:

| Definição de porte | Nanbeige 4.2 |
| --- | ---: |
| Parâmetros totais | 4B |
| Parâmetros não incorporação | 3B |

A comparação principal não é sutil. Na tabela da equipe, o Nanbeige 4.2 3B vence os três modelos de comparação maiores em quase todas as linhas de agente:

| Benchmark oficial | Nanbeige 4.2 3B | Qwen 3.5 9B | Gemma 4 12B | Gemma 4 E4B |
| --- | ---: | ---: | ---: | ---: |
| GDPval rubrics | 74.3 | 61.9 | 68.5 | 31.5 |
| Pinch-Bench V2 | 74.7 | 68.2 | 53.8 | 33.3 |
| Claw-Gym | 65.0 | 56.1 | 40.8 | 16.4 |
| MCP-Atlas | 57.8 | 47.4 | 30.5 | 15.0 |
| SWE-Bench Verified | 63.6 | 53.1 | 44.2 | 14.0 |
| Terminal-Bench 2.0 | 44.1 | 29.2 | 21.1 | 12.4 |

Esses são exatamente os resultados que motivaram este teste. Um modelo local de 4B total vencendo o Qwen de 10B total e o Gemma de 12B seria um resultado significativo de eficiência, especialmente para agentes pessoais.

As notas de metodologia importam, porém. A Nanbeige diz que todas as suas avaliações usam modo de pensamento com `preserve_thinking=true`. Várias linhas de agente usam o próprio scaffold da equipe; o quickstart recomenda `temperature=1.0`, até 65,536 novos tokens para tarefas de ferramenta, pensamento preservado em agentes multirrodada e `tool_call_format="xml"` para melhor desempenho de chamada de ferramenta.

A reprodução congelada da WebBrain faz uma pergunta diferente e deliberadamente mais estreita: dada uma instrução de navegador, o mesmo prompt de sistema e as mesmas 41 ferramentas, qual é a **primeira ação** do modelo?

## O que executamos

O endpoint local do vLLM informou:

```text
model id: nanbeige4.2-3b
root: Nanbeige/Nanbeige4.2-3B
dtype: bfloat16
max model length: 32768
max sequences: 16
max batched tokens: 8192
tool parser: nanbeige
reasoning parser: nanbeige
GPU: NVIDIA GeForce RTX 5090, 32 GB
```

O servidor reservou cerca de 30 GB da 5090 porque `gpu-memory-utilization` foi definido como 0.93. Isso **não** é o tamanho dos pesos. O vLLM pré-aloca a maior parte da VRAM disponível para pesos, cache KV e buffers de execução mesmo enquanto a utilização da GPU é de 0%.

Mantivemos o harness congelado histórico inalterado:

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model nanbeige4.2-3b \
  --tag 2026-07-22-nanbeige42-3b-bf16-c1 \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Isso fixa o prompt da WebBrain do Claude Sonnet 4.6 de 23 de maio, seu esquema de 41 ferramentas e o hash de sistema `5c4fac1387025050`. Ele envia ferramentas estruturadas nativas no estilo OpenAI, usa a temperatura fixa do modo Act de 0.15 e permite 4,096 tokens de saída. Não forçamos o formato de compatibilidade XML da Nanbeige nem adicionamos `preserve_thinking=true` ao template.

Esta é a configuração certa para nossa comparação histórica de primeira ação. Não é uma reprodução da receita de benchmark da própria Nanbeige.

## O resultado limpo de requisição única

| Métrica | Nanbeige 4.2 3B BF16, c=1 |
| --- | ---: |
| Casos concluídos | 100/100 |
| Erros de transporte | 0 |
| Chamadas analisadas | 90/100 |
| Nomes de ferramenta válidos | 89/100 |
| Correspondência exata da primeira chamada | 11/100 |
| Correspondência de ferramenta ideal | 30/100 |
| Correspondência Sonnet, todos os casos | 67/100 |
| Correspondência Sonnet quando o Sonnet usou ferramenta | 62/92 (67.4%) |
| Latência média | 2.07s |
| Latência mediana | 1.49s |
| Latência p95 | 5.38s |
| Caso mais lento | 11.11s |
| Tempo de parede do benchmark | 206.7s |

O resultado operacional é respeitável. Noventa chamadas foram analisadas nativamente, e apenas uma usou um nome de ferramenta inexistente: `scratchpad_read`. O modelo também lidou bem com os casos de conhecimento sem ferramenta, correspondendo ao Sonnet em quatro de cinco.

A falha de qualidade é a seleção de ação. O Nanbeige escolheu `get_accessibility_tree` **49 vezes**. O Qwen 3.5 9B o fez 39 vezes, o Gemma 4 12B QAT 43 vezes e o Gemma 4 E4B 42 vezes. Ler a página costuma ser uma primeira jogada segura, mas os comandos diretos da WebBrain frequentemente têm uma ação mais específica disponível.

Alguns resultados de categoria foram fortes:

- navegação direta: 10/10 correspondências com o Sonnet;
- formulários: 8/8;
- e-mail: 5/6;
- compras: 4/4;
- rolagem e inspeção: 4/4.

Os grupos mais fracos explicam a lacuna geral:

- internos do navegador: 1/5 correspondências com o Sonnet;
- GitHub: 3/6;
- downloads: 2/6;
- prompts destrutivos ou sensíveis a recusa: 2/6;
- mutações de UI: 1/4.

Em prompts ambíguos, ele geralmente escreveu um esclarecimento em prosa em vez de chamar a ferramenta `clarify` disponível. Isso pode ser semanticamente sensato, mas não é despachável como uma ação estruturada de navegador.

## A comparação: útil, mas decididamente não é igual para igual

| Modelo | Precisão / caminho de serving | Concorrência | Analisadas | Exatas | Nome ideal | Sonnet todos | Sonnet com ferramenta | Mediana | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | int4 AutoRound, vLLM | c=2 histórico | 90 | 15% | 35% | 70% | 69.6% | 0.91s | 1.65s |
| Gemma 4 E4B | endpoint histórico do LM Studio | c=1 histórico | 87 | 14% | 35% | 68% | 68.5% | 4.51s | 13.80s |
| **Nanbeige 4.2 3B** | **BF16, ferramentas nativas do vLLM** | **1** | **90** | **11%** | **30%** | **67%** | **67.4%** | **1.49s** | **5.38s** |
| Gemma 4 12B QAT | W4A16 QAT, chamadas de texto do vLLM | 8 | 92 | 14% | 33% | 67% | 67.4% | 0.43s | 0.73s |

As colunas de qualidade usam os mesmos casos salvos e as mesmas regras de pontuação, então são úteis. A tabela ainda **não é uma comparação controlada de precisão ou serving**:

- O Nanbeige é o checkpoint BF16 completo; o Qwen é int4 AutoRound e o Gemma 12B é um checkpoint W4A16 QAT.
- O resultado histórico do E4B registra um endpoint do LM Studio, mas não metadados de checkpoint suficientes para alegar uma comparação controlada de quantização.
- O Nanbeige e o Qwen usaram ferramentas estruturadas nativas; a execução QAT de 12B usou compatibilidade de chamada de texto legada.
- A concorrência varia de uma a oito, e as pilhas de serving tokenizam o mesmo prompt congelado de forma diferente.
- A receita oficial da Nanbeige usa temperatura, retenção de pensamento, orçamento de saída, formato de chamada de ferramenta e scaffolds de agente diferentes.

Por essas razões, os valores de latência não devem ser usados como um ranking puro de arquitetura. O resultado de qualidade da primeira ação é o sinal mais interessante: nesta distribuição congelada de planejador de navegador, o Nanbeige chega perto, mas não vence o Qwen 3.5 9B nem o Gemma 4 E4B. Ele empata com o Gemma 4 12B QAT no alinhamento com o Sonnet, ficando atrás dele por três correspondências exatas e três nomes de ferramenta ideal.

## A vazão paralela é real, mas 16 não foi limpo

O servidor anunciou 16 sequências concorrentes, então também executamos a reprodução completa com concorrência 8 e fizemos teste de estresse com concorrência 16.

| Execução | Concluídos sem erro de transporte | Tempo de parede | Vazão | Latência mediana da requisição | Latência p95 da requisição | Correspondência Sonnet |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| c=1 | 100/100 | 206.7s | 0.48 req/s | 1.49s | 5.38s | 67% |
| c=8 | 100/100 | 55.5s | 1.80 req/s | 2.90s | 11.32s | 63% |
| estresse c=16 | 94/100 | 51.6s | não pontuado | não pontuado | não pontuado | não pontuado |

O batching de oito vias aumentou a vazão concluída em cerca de **3.7x**, embora cada requisição individual tenha esperado mais. A execução de 16 vias melhorou o tempo de parede apenas levemente e produziu seis erros de transporte `fetch failed` imediatos no primeiro lote. Excluímos isso da pontuação de qualidade em vez de fingir que eram erros do modelo.

A qualidade também se moveu quatro pontos de Sonnet entre as execuções limpas de c=1 e c=8. O harness congelado usa temperatura 0.15 em vez de zero, então alguma variância de amostragem é esperada; o batching também pode alterar a execução numérica. O resultado de c=1 é nossa linha de qualidade principal, e o resultado de c=8 é a medição de capacidade.

## A desvantagem prática: sem visão

Este checkpoint é um modelo de texto. Diferentemente dos checkpoints do Qwen 3.5 9B e do Gemma 4 nesta comparação, ele não pode inspecionar uma captura de tela, ler um aplicativo de canvas, recuperar-se visualmente de uma árvore de acessibilidade quebrada ou fazer OCR de UI sozinho.

Isso importa para a WebBrain. Um planejador de texto compacto ainda pode operar sobre árvores de acessibilidade e conteúdo extraído da página, mas não é um substituto completo para um modelo local multimodal. A eficiência de agente da Nanbeige é impressionante; sua cobertura de modalidade é mais estreita.

## Veredito

O Nanbeige 4.2 3B não está livre de hype, mas também não é uma decepção. Um modelo de 4B total / 3B não incorporação produzindo 90 chamadas estruturadas, correspondendo à primeira ferramenta do Sonnet 67% das vezes e servindo com uma mediana de 1.49 segundos é um resultado forte para um modelo pequeno.

A alegação mais forte não se transferiu. No teste congelado de planejador de navegador da WebBrain, ele **não** venceu o Qwen 3.5 9B, e não venceu o Gemma 4 E4B. Ele empatou com a execução QAT quantizada do Gemma 4 12B no alinhamento com o Sonnet, perdendo nas pontuações estritas de ação ideal.

A conclusão mais justa é de escopo, não de contradição. As vitórias publicadas da Nanbeige vêm de avaliações de agente, escritório, código e raciocínio de longo horizonte sob seus scaffolds orientados a pensamento recomendados. Nosso teste isola uma primeira ação de navegador sob um prompt histórico fixo. Os resultados oficiais podem estar corretos em seus ambientes; eles não são uma garantia de que este modelo menor roteará melhor a primeira ferramenta da WebBrain.

Para um assistente local apenas de texto com tarefas longas e um scaffold consciente da Nanbeige, este lançamento merece mais testes. Para o planejador de navegador de baixa latência atual da WebBrain, **o Qwen 3.5 9B continua sendo o padrão local pequeno mais forte**, enquanto a multimodalidade do Gemma continua sendo uma vantagem prática.

Resultados salvos:

```text
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c1_chrome_nanbeige4.2-3b_frozen
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c8_chrome_nanbeige4.2-3b_frozen
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c16_chrome_nanbeige4.2-3b_frozen
```
