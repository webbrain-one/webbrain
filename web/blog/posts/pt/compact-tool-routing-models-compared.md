---
title: >
  Roteamento de ferramentas compacto comparado: 10 modelos, de 2B a 35B
slug: compact-tool-routing-models-compared
sortOrder: -282
date: 2026-09-07
readTime: 3 min read
description: >
  Uma tabela de benchmark WebBrain Compact atualizada comparando o Compass Tiny com Gemma 4, Qwen 3.5, Qwen 3.6, Qwen 3.8, Nanbeige e o modelo base LFM2.5.
excerpt: >
  Seis novas execuções locais expandem a comparação Compact. O Qwen3.8-27B lidera a precisão de ação exata estrita, enquanto uma métrica mais flexível que inclui apenas o nome produz uma ordenação diferente.
titleTag: >
  Roteamento de Ferramentas Compacto: 10 Modelos Comparados - Blog do WebBrain
ogTitle: >
  Roteamento de ferramentas compacto: 10 modelos comparados
ogDescription: >
  Os resultados mais recentes de roteamento do WebBrain Compact para Compass Tiny, Gemma 4, Qwen, Nanbeige e LFM2.5.
twitterTitle: >
  Roteamento de ferramentas compacto: a tabela atualizada do WebBrain
twitterDescription: >
  Dez modelos de 2B a 35B, medidos no mesmo conjunto de ferramentas de navegador Compact.
lede: >
  **Adicionamos seis modelos locais ao benchmark de roteamento WebBrain Compact.** A tabela atualizada agora abrange 10 modelos de 2B a 35B. O Qwen3.8-27B lidera a precisão de ação exata estrita e a cobertura de chamadas estruturadas do primeiro turno. Uma medida separada e mais flexível da família de ferramentas produz uma ordenação diferente, mas não deve ser lida como sucesso de cenário de ponta a ponta.
author: Emre Sokullu
authorUrl: https://emresokullu.com
tags:
  - WebBrain Compact
  - Gemma 4
  - Qwen 3.5
  - WebBrain Compass Tiny
keywords:
  - browser agent benchmark
  - tool calling
  - WebBrain Compact
  - Gemma 4
  - Qwen 3.5
  - WebBrain Compass Tiny
----------

## Resultados atualizados

O conjunto contém 100 prompts de primeiro turno e 100 cenários com estado. Onze cenários estão intencionalmente fora do modo Compact, restando 89 cenários pontuados. **Ação exata estrita** exige que tanto o nome da ferramenta de referência quanto seus argumentos correspondam. **Correspondência de família de ferramentas flexível** também dá crédito para correspondências apenas de nome e prosa de terminal mapeada para a família de ferramentas esperada; é diagnóstica, não uma pontuação de sucesso da tarefa.

| Modelo | Parâmetros | Chamadas estruturadas do primeiro turno | **Ação exata estrita (/89)** | Correspondência de família de ferramentas flexível (/89) | Taxa de correspondência flexível |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 | 43.8% |
| Qwen3.5-4B | 4B | 89 / 100 | 16 | 36 | 40.4% |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | 42 | 47.2% |
| Gemma 4 E4B | 7.5B | 90 / 100 | 15 | 43 | 48.3% |
| Nanbeige4.2-3B | 4.2B reportado | 89 / 100 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 / 100 | 12 | 34 | 38.2% |
| Qwen3.5-2B | 2B | 92 / 100 | 11 | 28 | 31.5% |
| Gemma 4 E2B | 4.6B | 74 / 100 | 8 | **45** | **50.6%** |
| **WebBrain Compass Tiny v1** | **2.6B** | 81 / 100 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 / 100 | 4 | 34 | 38.2% |

## O que se destaca

- O Qwen3.8-27B tem o resultado de ação exata estrita mais forte e a maior taxa de chamadas estruturadas do primeiro turno.
- O Gemma 4 E2B lidera apenas a medida flexível: 8 de seus 45 resultados creditados são exatos, enquanto 37 são créditos apenas de nome ou prosa equivalente. O Qwen3.8 registra 17 resultados exatos e 22 correspondências flexíveis adicionais.
- O tamanho do modelo sozinho não é a história, mas o ranking flexível também não. As colunas estrita e flexível medem comportamentos diferentes e devem ser lidas em conjunto.

## Notas

As seis novas linhas—Gemma 4 E2B, Gemma 4 E4B, Gemma 4 12B QAT, Nanbeige4.2-3B, Qwen3.5-4B e Qwen3.5-2B—foram executadas localmente como modelos de 4 bits pelo LM Studio. A concorrência variou de uma a quatro, então esta é uma tabela de qualidade, não uma comparação de velocidade. A linha E4B exibida é a segunda execução com concurrency-2; a primeira produziu 13 exatas e 42 correspondências flexíveis, ilustrando uma variação modesta entre execuções.

O executor registra a próxima resposta do modelo sem executar a ação do navegador. Estes são resultados de roteamento, não taxas de conclusão de tarefa de ponta a ponta. A ação de referência criada pelo Sonnet é um alvo de regressão, não um oráculo: um modelo cauteloso pode razoavelmente inspecionar antes de agir. Na comparação pareada E2B/Qwen3.8, todos os 19 cenários creditados apenas ao E2B foram resultados `ideal_name` flexíveis, não correspondências exatas de ação e argumento.

Tags: #WebBrain #BrowserAgent #ToolCalling #CompactMode #Gemma4 #Qwen #CompassTiny
