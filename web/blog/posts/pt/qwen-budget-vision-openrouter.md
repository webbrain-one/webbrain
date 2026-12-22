---
title: >
  Seis modelos de visão Qwen econômicos, comparados: 600 requisições, 54 centavos no OpenRouter
slug: qwen-budget-vision-openrouter
sortOrder: -250
date: 2026-08-22
readTime: 7 min read
description: >
  Rodamos todos os modelos de visão Qwen atuais abaixo de um dólar no OpenRouter pelo benchmark de visão de navegador de 100 casos do WebBrain. O Qwen3-VL-32B Instruct venceu em qualidade, o MoE 30B-A3B o igualou com o dobro da velocidade, e as variantes de raciocínio cobraram de quatro a cinco vezes mais tokens de saída por ganho pouco ou nenhum.
excerpt: >
  O Dense 32B Instruct leva a coroa de qualidade com 69 aprovações rigorosas. O MoE 30B-A3B fica uma aprovação atrás com metade da latência. As duas variantes thinking custaram 4-5x mais tokens de saída e não superaram suas irmãs instruct — exceto no 8B, onde o thinking valeu 13 aprovações.
titleTag: >
  Seis Modelos de Visão Qwen Econômicos Comparados no OpenRouter - Blog do WebBrain
ogTitle: >
  Seis modelos de visão Qwen econômicos comparados no OpenRouter
ogDescription: >
  600 requisições de imagem, zero erros, 54 centavos no total. Onde os modelos de visão baratos da Qwen realmente diferem: latência, queima de tokens de saída e um penhasco abrupto abaixo de 30B.
twitterTitle: >
  Seis modelos de visão Qwen econômicos comparados no OpenRouter
twitterDescription: >
  O Qwen3-VL-32B Instruct vence nosso benchmark de navegador de 100 casos por $0.02 por execução completa. As variantes thinking cobram 4-5x os tokens. Tabelas completas aqui dentro.
keywords:
  - Qwen3-VL
  - OpenRouter
  - vision model benchmark
  - browser agent
  - qwen3.5-35b-a3b
  - Qwen3-VL-32B Instruct
  - Qwen3-VL-30B-A3B
  - reasoning models
  - vision language model
  - WebBrain
tags:
  - Qwen3-VL
  - Qwen 3.5-35B-A3B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Você não precisa de uma API cara para dar olhos a um agente de navegador.** Passamos todos os seis modelos de visão da Qwen abaixo de um dólar disponíveis no OpenRouter pelo nosso [benchmark de visão de navegador de 100 casos](https://github.com/webbrain-one/webbrain/tree/main/test/vision) — mesmas capturas de tela, mesmo prompt de produção de seis seções, mesma rubrica rigorosa que usamos para avaliar o subsistema de visão do próprio WebBrain. As 600 requisições foram concluídas sem um único erro, e toda a varredura custou **$0.53**. O denso Qwen3-VL-32B Instruct venceu em qualidade. Seu irmão MoE o igualou com o dobro da velocidade. E as duas variantes "thinking" cobraram de quatro a cinco vezes mais tokens de saída por um ganho que dá para contar na mão.
---

## O alinhamento de modelos

Seis IDs de modelo, todos servidos pela mesma conta do OpenRouter em 22 de agosto de 2026. Os preços são o preço de tabela do OpenRouter por milhão de tokens:

| Modelo | Arquitetura | Entrada / 1M tok | Saída / 1M tok |
| --- | --- | ---: | ---: |
| `qwen/qwen3-vl-8b-instruct` | VL denso, 8B | $0.117 | $0.455 |
| `qwen/qwen3-vl-8b-thinking` | VL denso, 8B + raciocínio | $0.18 | $2.10 |
| `qwen/qwen3-vl-30b-a3b-instruct` | VL MoE, ~3B ativos | $0.13 | $0.52 |
| `qwen/qwen3-vl-30b-a3b-thinking` | VL MoE, ~3B ativos + raciocínio | $0.20 | $2.40 |
| `qwen/qwen3-vl-32b-instruct` | VL denso, 32B | $0.104 | $0.416 |
| `qwen/qwen3.5-35b-a3b` | Generalista MoE (texto+imagem+vídeo) | $0.25 | $1.25 |

Note o que falta nessa tabela: qualquer modelo caro. A linha mais cara custa um quarto de centavo por 1K tokens de entrada. Este é o segmento econômico, e a pergunta é quanta capacidade sobrevive aqui embaixo.

## Resultados

Todos os modelos viram os 100 casos com o contrato de captura de tela de produção do WebBrain: temperatura 0, máximo de 800 tokens, seis seções obrigatórias, pontuação por rubrica rigorosa contra fatos esperados. Uma aprovação rigorosa significa que o contrato completo mais os fatos ponderados do caso foram recuperados sem contradição crítica.

| Modelo | Aprovações rigorosas | Rubrica média | Latência média | Tokens de saída | Custo / execução de 100 casos |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Qwen3-VL-32B Instruct** | **69** | **91.9%** | 4.6 s | 22.2K | **$0.022** |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2 s** | 17.1K | $0.024 |
| Qwen3.5-35B-A3B | 67 | 90.8% | 5.2 s | 55.4K | $0.099 |
| Qwen3-VL-30B-A3B Thinking | 62 | 88.9% | 6.3 s | 68.5K | $0.188 |
| Qwen3-VL-8B Thinking | 61 | 86.7% | 6.4 s | 75.5K | $0.180 |
| Qwen3-VL-8B Instruct | 48 | 84.0% | 2.1 s | 14.9K | $0.021 |

Três coisas saltam aos olhos.

**O primeiro lugar é um empate disfarçado.** O 32B denso marca uma aprovação rigorosa e meio ponto de rubrica acima do MoE 30B-A3B. Mas o MoE responde em 2.2 segundos onde o modelo denso precisa de 4.6. Para um agente de navegador interativo observando suas próprias capturas de tela, a latência se acumula em cada etapa de uma tarefa; escolheríamos o MoE para loops de produção e o modelo denso quando você quer precisão máxima por requisição.

**O generalista não vence os especialistas.** O Qwen3.5-35B-A3B é a opção em formato de carro-chefe — classe de contexto maior, entrada de vídeo, geração mais recente. Em telas de navegador ficou em terceiro, atrás de ambos os irmãos VL dedicados, queimando 2-4x seus tokens de saída. Se sua carga de trabalho são capturas de tela, as linhas ajustadas para VL são simplesmente melhores e mais baratas.

**O 8B instruct é um produto diferente.** Com 48 aprovações rigorosas, fica vinte pontos atrás dos líderes, e o formato de sua curva de falha importa mais que a média, que veremos abaixo.

## O que o dinheiro extra compra

Taxa de aprovação rigorosa por faixa de dificuldade (20 casos cada):

| Faixa | 8B Inst | 8B Think | 30B MoE Inst | 30B MoE Think | 32B Inst | 35B A3B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Fácil | 60% | 65% | 70% | 65% | 70% | 80% |
| Básico | 65% | 70% | 80% | 80% | 75% | 70% |
| Intermediário | 50% | 65% | 70% | 65% | 80% | 60% |
| Avançado | 35% | 55% | 60% | 50% | 65% | 70% |
| Desafiador | 30% | 50% | 60% | 50% | 55% | 55% |

O 8B instruct despenca num penhasco exatamente onde um agente de navegador mais precisa de ajuda: sobreposições difíceis, controles ocluídos, estados ambíguos. Todo modelo de 30B para cima mantém um piso aproximado de 55-70% em todas as cinco faixas. Abaixo de 30B, só a variante thinking mantém esse formato.

## Thinking: vale no 8B, não no 30B

Este é o experimento mais limpo do conjunto, porque ambos os tamanhos vêm com checkpoints instruct/thinking em par:

- **No 8B:** o thinking adiciona **+13 aprovações rigorosas** (61 vs 48). Se você está preso a modelos pequenos, o checkpoint de raciocínio realmente salva os casos difíceis — a faixa avançada salta de 35% para 55%.
- **No 30B:** o thinking *perde* seis aprovações (62 vs 68). O quer que os tokens extras comprem, compram também super-raciocínio em telas fáceis.

De qualquer forma você paga por isso: as variantes thinking emitiram **4-5x os tokens de conclusão** de suas irmãs instruct (75.5K vs 14.9K no 8B; 68.5K vs 17.1K no 30B), rodaram cerca de três vezes mais devagar e custaram aproximadamente oito vezes mais por execução nos preços de tabela.

Uma ressalva de medição para quem for replicar isto: nosso harness registra `reasoning_content` no estilo OpenAI, enquanto o OpenRouter transmite o reasoning em seu próprio campo `reasoning`, então o texto de raciocínio capturado por nós fica vazio mesmo que o uso de tokens deixe claro que o raciocínio aconteceu e foi cobrado. As pontuações foram calculadas apenas sobre o conteúdo final, o que é justo — mas trate nossos campos "reasoning chars" nos resultados commitados como zero por convenção, não por observação.

## Onde todos quebram

As taxas de aprovação rigorosa por categoria expõem pontos cegos compartilhados que nenhum número de parâmetros neste segmento consertou:

| Categoria | Melhor entre seis | Pior entre seis |
| --- | ---: | ---: |
| form-validation | 20% (dois modelos) | 0% (quatro modelos) |
| modal-overlay | 20% (dois modelos) | 0% (quatro modelos) |
| multilingual-OCR | 40% (generalista 35B) | 0% (três modelos) |
| calendar | 100% | 20% (8B Instruct) |
| checkout | 80% | 20% (8B Instruct) |
| consent-banner | 100% | 0% (8B Instruct) |

Validação de formulário e sobreposições modais são brutais em toda a linha — são exatamente os estados onde um agente de automação mais precisa de visão confiável, e todo o segmento econômico quase sempre os perde. Enquanto isso, notificações toast, tabelas de dados e leitura de gráficos são vitórias fáceis a 100% em quase toda parte.

Dezoito dos 100 casos falharam para **todos os seis modelos**. Esse é o piso honesto dessa faixa de preço hoje, e é uma lista de metas útil para fine-tunes como [nosso modelo específico de navegador de 450M](/blog/tiny-vision-models-compared-ii).

Uma para o caminho: no caso 001 — uma tela de login comum — o *único* modelo a obter nota perfeita foi o 8B Instruct, o pior desempenho geral. Todos os irmãos maiores perderam detalhes. Modelos pequenos são pouco confiáveis; os rankings também.

## Qual deles você deve chamar

- **Agente de navegador em produção:** Qwen3-VL-30B-A3B Instruct — precisão no percentil 90 com mediana de 2.2 s e ~$0.24 por mil capturas de tela.
- **Precisão máxima por requisição:** Qwen3-VL-32B Instruct, uma aprovação melhor, duas vezes mais lento.
- **Preso abaixo de 10B:** fique com a variante thinking sem culpa — é o único modelo pequeno aqui que não desmorona em páginas difíceis.
- **Evite para cargas de visão:** Qwen3.5-35B-A3B (bom modelo, ferramenta errada) e ambas as variantes thinking de 30B para cima (pagando mais para pontuar menos).

O harness completo — capturas de tela, fatos esperados, código de pontuação e todos os seis diretórios de resultados commitados — fica em [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision) no GitHub.
