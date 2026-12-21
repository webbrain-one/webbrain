---
title: >
  Apresentando o WebBrain Compass Tiny: roteamento de ferramentas Compact do tamanho da borda para o WebBrain
slug: webbrain-compass-tiny-v1
sortOrder: -281
date: 2026-09-05
readTime: 6 min read
description: >
  O WebBrain Compass Tiny v1 é uma prévia privada de um modelo de 2.6B criado para o loop de ferramentas Compact do WebBrain. Em nosso primeiro conjunto de roteamento, ele iguala o Qwen3.6-35B-A3B em conformidade de nome de ferramenta e supera o modelo base local LFM2.5 em que foi treinado por oito resultados de roteamento, num tamanho pensado para implantação na borda.
excerpt: >
  Um modelo de 2.6B não substitui um de 35B no raciocínio geral. Mas dentro do loop de roteamento Compact estreito e com formato de produção do WebBrain, o Compass Tiny v1 atinge a mesma conformidade de nome de ferramenta que o Qwen3.6-35B-A3B e supera seu modelo base local equivalente por oito resultados de roteamento.
titleTag: >
  Apresentando o WebBrain Compass Tiny v1 - Blog do WebBrain
ogTitle: >
  WebBrain Compass Tiny v1: roteamento de ferramentas de navegador Compact na borda
ogDescription: >
  Um primeiro olhar sobre a prévia do modelo Compact de 2.6B do WebBrain, seu benchmark de roteamento de ferramentas e o que uma liberação open-weights exigiria.
twitterTitle: >
  WebBrain Compass Tiny v1: um modelo Compact do tamanho da borda
twitterDescription: >
  O Compass Tiny v1 iguala um modelo Qwen de 35B no roteamento de nomes de ferramentas Compact do WebBrain. Mais testes e o trabalho de v1.1/v2 estão por vir.
keywords:
  - WebBrain Compass Tiny
  - browser agent
  - tool calling
  - compact mode
  - edge AI
  - LFM2.5
  - Qwen
tags:
  - WebBrain Compass Tiny
  - edge AI
  - LFM 2.5
  - Qwen
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **O WebBrain Compass Tiny v1 é nosso primeiro modelo do tamanho da borda criado para o loop de ferramentas de navegador Compact.** Não estamos alegando que 2.6B de parâmetros equivalham a um modelo de 35B em raciocínio geral. O que este primeiro conjunto mostra é mais estreito: uma política de roteamento focada e fundamentada pode tornar um modelo pequeno útil dentro de um agente de navegador real. O Compass iguala o Qwen3.6-35B-A3B em escolher o nome de ferramenta esperado e supera o modelo base LFM2.5-2.6B em que foi treinado por oito resultados de roteamento. O Qwen3.8-27B continua sendo o líder de qualidade onde seu custo e pegada se encaixam.
---

## A versão curta

O Compass Tiny v1 é hoje uma prévia privada. Estamos preparando uma liberação open-weights para que ele possa ser baixado e executado localmente, quando os restantes controles de liberação, procedência e empacotamento estiverem concluídos. Até que esse trabalho termine, não é um download público, e este artigo não é um anúncio de lançamento.

O modelo é ajustado para três comportamentos Compact no WebBrain:

1. Responder ou fazer uma pergunta de esclarecimento quando esse é o próximo passo justificado.
2. Emitir uma chamada de ferramenta Compact fundamentada quando o contexto da página a sustenta.
3. Se abster ou escalar quando a execução direta seria injustificada.

Isso é mais estreito do que "ser um modelo universalmente mais inteligente", e a estreiteza é o ponto. Um agente de navegador precisa escolher sua próxima ação a partir de um conjunto de ferramentas restrito.

## O que medimos

Executamos o conjunto atual de Compact no Chrome: 100 casos de primeira ação e 100 cenários com estado. Onze dos cenários estão intencionalmente fora do escopo do Compact, portanto são excluídos do denominador de qualidade de cenários. Restam 89 cenários avaliados.

A tabela relata dois sinais diferentes. Ação de referência exata significa que a ferramenta e os argumentos corresponderam à ação canônica seguinte. Nome de ferramenta esperado credita o modelo por recorrer à ferramenta certa mesmo quando os argumentos diferem, o que mede o roteamento em vez de uma tarefa de navegador concluída.

A ação canônica seguinte foi redigida pelo Sonnet. Ela funciona como referência de regressão, não como oráculo para toda estratégia razoável de navegador ao vivo: um modelo cuidadoso pode inspecionar algo antes de clicar diretamente. Tenha isso em mente ao ler a coluna de referência exata.

| Modelo | Parâmetros | Chamadas estruturadas no primeiro turno | Ação de referência exata (de 89) | Nome de ferramenta esperado (de 89) |
| --- | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | **42** |
| **WebBrain Compass Tiny v1** | **2.6B** | **81 / 100** | 4 | **42** |
| LFM2.5-2.6B base (local) | 2.6B | 80 / 100 | 4 | 34 |
| Qwen3.5-9B | 9B | 84 / 100 | 2 | 12 |

Portanto, o Compass não supera o modelo de 35B na referência estrita. Ele o iguala no roteamento de nomes de ferramentas neste conjunto Compact. Também fica 30 resultados de nome de ferramenta esperado acima do Qwen de 9B e oito acima do modelo base LFM local. Para um modelo pensado para rodar perto da borda do produto, onde tamanho, VRAM, latência e controlabilidade pesam tanto quanto a capacidade geral bruta, essa é uma boa posição de partida.

## A comparação controlada com o modelo base

A linha do modelo base é a comparação que mais nos importa. Servimos localmente a revisão base fixada `LiquidAI/LFM2.5-2.6B` por meio da mesma versão do vLLM, do parser LFM2, do tokenizer, da precisão BF16, da janela de contexto de 32K, do prompt Compact, das ferramentas e do harness de benchmark que usamos para o Compass.

O modelo base produziu 80 chamadas estruturadas no primeiro turno, quatro ações de cenário de referência exata e 34 resultados de nome de ferramenta esperado. O Compass produziu 81, quatro e 42. Nessa medição deliberadamente estreita, o fine-tune deixa a contagem de referência exata onde estava e acrescenta oito resultados de roteamento Compact esperado.

Esse é um resultado delimitado e preferimos reportá-lo como tal. O Compass não está dando um salto amplo de inteligência geral sobre sua base. O treinamento específico do WebBrain moveu a política de roteamento da próxima ação na direção que queríamos, sem tornar o modelo maior.

## Onde os modelos maiores ainda vencem

O Qwen3.8-27B é o melhor modelo dessa comparação se seu orçamento e pegada de implantação forem aceitáveis. Ele tem a maior pontuação de referência exata, emite uma chamada de ferramenta no primeiro turno quase todas as vezes e concluiu os cenários rapidamente nessa execução.

O Compass não se posiciona como substituto dessa classe. A alegação é menor: um especialista de 2.6B já consegue lidar com uma decisão WebBrain Compact bem delimitada, de modo que cada passo de navegador de baixo risco não precisa mais passar por um planejador muito maior.

O Qwen3.6-35B-A3B também é um ponto de referência importante, e seu empate com o Compass em nome de ferramenta esperado não deve ser lido em excesso como inteligência geral equivalente. É evidência de especialização de tarefa. Não diz nada sobre raciocínio amplo, programação, conhecimento, amplitude multilíngue ou confiabilidade de navegador em longo horizonte.

## O que acontece em seguida

A avaliação está apenas começando. Estamos adicionando mais superfícies de navegador, trajetórias mais longas, recuperação de resultado de ferramenta, comportamento de escalonamento calibrado e casos multilíngues mais amplos.

O roteiro de trabalho prevê Compass v1.1 e eventualmente v2, com mais dados, avaliações mais direcionadas e artefatos de liberação mais claros. Se esse trabalho se concretizar, essa prévia privada se torna uma opção open-weights para equipes que querem comportamento Compact nativo do WebBrain sem rotear cada ação por um grande modelo de nuvem.

## Notas de reprodutibilidade

Todos os modelos da tabela rodaram contra o mesmo harness Compact Chrome e os mesmos schemas de ferramentas estruturadas. O executor captura a próxima resposta e não executa a ação do navegador, então esses números são métricas de roteamento, não taxas de sucesso de ponta a ponta. Rotas de provedor, comportamento de amostragem e revisões de modelo mudam com o tempo, então leia isto como um snapshot datado de benchmark, não como um ranking permanente.

Tags: #WebBrain #CompassTiny #BrowserAgent #ToolCalling #EdgeAI #CompactMode #LFM25 #OpenWeights
