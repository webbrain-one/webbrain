---
title: >
  DeepSeek V4 Flash Vision Exp testado: um ótimo planejador com olhos experimentais
slug: deepseek-v4-flash-vision-openrouter
sortOrder: -280
date: 2026-08-27
readTime: 9 min read
description: >
  Testamos o DeepSeek V4 Flash Vision Exp em 200 casos de agente de navegador do WebBrain. Seu planejamento de texto supera o Qwen3.8 Flash e o GLM-5.3 Flash, mas sua rota visual experimental fica atrás de ambos.
excerpt: >
  O DeepSeek V4 Flash Vision Exp oferece o melhor roteamento de primeira ação entre nossos três novos modelos Flash e uma mediana de planejador de 2.60 segundos. Seu lado visual é rápido, mas apenas 68 de 100 capturas de tela passam no rubric estrito.
titleTag: >
  Benchmark do DeepSeek V4 Flash Vision Exp no OpenRouter - Blog do WebBrain
ogTitle: >
  DeepSeek V4 Flash Vision Exp: 200 testes de agente de navegador
ogDescription: >
  Um MoE de 284B total e 13B ativo vence nossa comparação de planejamento de texto, mas fica atrás de Qwen e GLM na visão de navegador. Arquitetura, precificação dinâmica, latência, custo e resultados brutos.
twitterTitle: >
  DeepSeek V4 Flash Vision Exp: planejador rápido, olhos experimentais
twitterDescription: >
  45 resultados de planejador canônicos-ou-de-encerramento, 16 rotas exatas e uma mediana de 2.60s. A visão é rápida, com mediana de 5.13s, mas atinge apenas 68/100 aprovações estritas.
keywords:
  - DeepSeek V4 Flash Vision Exp
  - DeepSeek V4 Flash 0731
  - OpenRouter
  - multimodal model benchmark
  - browser agent
  - mixture of experts
  - vision language model
  - tool calling
  - AI API pricing
  - WebBrain
tags:
  - DeepSeek V4 Flash Vision Exp
  - DeepSeek V4 Flash 0731
  - AI API pricing
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **A rota multimodal experimental da DeepSeek é uma planejadora de navegador melhor do que o nome sugere—e um modelo de visão mais fraco do que o nome pode deixar supor.** Enviamos o `deepseek/deepseek-v4-flash-vision-exp` pelo corpus de planejamento do Chrome de 100 casos do WebBrain e por 100 capturas de tela de prompts de produção no OpenRouter. Todas as 200 solicitações foram concluídas. A DeepSeek produziu mais primeiras ações canônicas do que o Qwen3.8 Flash ou o GLM-5.3 Flash, igualou a excelente latência de planejador do Qwen e entregou o melhor p95. Nas capturas de tela foi o mais rápido dos três, mas a qualidade estrita caiu para **68/100**, onze aprovações atrás do Qwen. Este é um forte modelo de texto agentic com olhos experimentais úteis—ainda não o melhor padrão multimodal de uso geral.
---

## O veredicto curto

O DeepSeek V4 Flash Vision Exp se divide com clareza em duas personalidades:

| Papel | Resultado do DeepSeek | Posição entre os três modelos Flash |
| --- | ---: | --- |
| Planejamento de texto | **45** resultados nome-ideal-ou-encerramento; **16** ideais exatos | **Melhor conformidade de roteamento** |
| Latência do planejador | mediana de 2.60s; **p95 de 8.55s** | Essencialmente empatado com o Qwen na mediana; melhor latência de cauda |
| Visão de navegador | 68 aprovações estritas; média de rubric 89.5% | Terceiro, atrás dos 79 do Qwen e dos 76 do GLM |
| Latência de visão | **mediana de 5.13s; p95 de 7.60s** | **Mais rápido** |
| Custo observado | $0.0942 para as 200 chamadas | Um pouco abaixo do Qwen em nossa execução; acima do GLM promocional |

A rota faz sentido quando texto, codificação, raciocínio ou uso de ferramentas dominam e as capturas de tela são ocasionais. Se a visão de navegador é uma carga de trabalho de primeira classe, o Qwen3.8 Flash continua sendo o padrão de modelo único mais forte. Se os papéis puderem ser divididos, o DeepSeek é um planejador atraente pareado a um especialista visual melhor.

## O que está realmente por trás da rota visual?

[O OpenRouter descreve o DeepSeek V4 Flash Vision Exp](https://openrouter.ai/deepseek/deepseek-v4-flash-vision-exp) como uma versão experimental com suporte a imagens do [DeepSeek V4 Flash 0731](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash-0731). Ele aceita texto e imagens, devolve texto, expõe uma janela de contexto de 1,048,576 tokens e oferece suporte a chamadas de ferramentas e a esforços de raciocínio `low`, `high` e `max`.

A parte bem documentada é a espinha dorsal de texto. O anexo visual exato ainda não está documentado publicamente. O OpenRouter diz que a rota adiciona compreensão de imagens mantendo as capacidades de texto do modelo base, mas nem sua listagem nem o model card público 0731 da DeepSeek especificam o codificador visual, o projetor, o orçamento de tokens de imagem ou a receita de treinamento multimodal. Esses detalhes não devem ser engenhados reversamente a partir de texto de marketing, então este artigo trata a pilha de visão como uma caixa-preta medida.

### Um modelo 284B com um caminho quente de 13B

A [arquitetura do DeepSeek V4](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash) subjacente é uma mistura esparsa de especialistas com **284 bilhões de parâmetros centrais e 13 bilhões ativados por token**. Ela é enorme em capacidade armazenada, mas do tamanho Flash em computação ao vivo. O checkpoint de instrução armazena os pesos dos especialistas MoE em FP4 enquanto a maior parte dos parâmetros de attention, normalização e roteador permanece em FP8.

A DeepSeek combina dois mecanismos de contexto longo:

- **Compressed Sparse Attention (CSA)** recupera um pequeno conjunto de posições relevantes em vez de atender densamente sobre toda a sequência.
- **Heavily Compressed Attention (HCA)** mantém uma representação muito menor do histórico mais amplo.

O relatório oficial diz que a família V4 alcança contexto de um milhão de tokens enquanto seu modelo Pro usa 27% dos FLOPs de inferência de token único do DeepSeek V3.2 e 10% de seu KV cache nesse comprimento. As Manifold-Constrained Hyper-Connections fortalecem o fluxo de sinal entre camadas, e a pilha de treinamento migra para o otimizador Muon. A DeepSeek pré-treinou o V4 em mais de 32 trilhões de tokens, cultivou especialistas de domínio com fine-tuning supervisionado e GRPO e depois os consolidou por meio de destilação on-policy.

A revisão 0731 adiciona **decodificação especulativa DSpark** ao checkpoint. O model card da DeepSeek diz que os componentes de alvo e de rascunho são enviados juntos e podem propor sete tokens especulativos por etapa no vLLM. Isso também explica um par de números por outro lado confuso: o OpenRouter descreve o núcleo como 284B/13B, enquanto os metadados do Hugging Face para o repositório 0731 relatam cerca de 304B de parâmetros armazenados após o módulo especulativo anexado. Essa explicação é uma inferência a partir da estrutura de checkpoint publicada, não uma afirmação de parâmetros separada da DeepSeek.

Este é o ponto arquitetural importante: o DeepSeek V4 Flash não é um modelo pequeno. É um modelo esparso muito grande projetado para manter apenas uma pequena parte de sua capacidade quente, comprimir agressivamente a memória de contexto longo e especular com antecedência durante a decodificação.

## A precificação do OpenRouter tem um relógio anexado

Em 27 de agosto de 2026, a API de modelos do OpenRouter listava estas tarifas padrão:

| Modelo | Entrada / 1M | Saída / 1M | Leitura de cache / 1M | Contexto |
| --- | ---: | ---: | ---: | ---: |
| `deepseek/deepseek-v4-flash-vision-exp` | $0.22 | $0.66 | **$0.007** | 1,048,576 |
| `qwen/qwen3.8-flash` | $0.15 | $0.47 | $0.016 | 1,000,000 |
| `z-ai/glm-5.3-flash` | **$0.075 promo** | **$0.25 promo** | $0.015 | 1,310,720 |

O DeepSeek não é a rota mais barata desse grupo. Nas tarifas padrão, sua entrada sem cache custa 47% mais que a do Qwen e sua saída custa 40% mais. A promoção temporária de lançamento do GLM torna a diferença muito maior.

Há também uma incomum substituição por horário do dia. O registro vivo de modelo do OpenRouter dobra o DeepSeek Vision Exp para **$0.44 de entrada, $1.32 de saída e $0.014 de leitura de cache por milhão de tokens** em dias úteis das **01:00–04:00 UTC** e das **06:00–10:00 UTC**. Fins de semana e as horas restantes dos dias úteis usam a tarifa padrão. Um modelo de custo de produção deve, portanto, incluir o agendamento em UTC, não apenas o preço de manchete.

Nossos testes rodaram fora dessas janelas de pico. O OpenRouter relatou:

| Carga de trabalho | Tokens de prompt | Tokens de conclusão | Custo observado |
| --- | ---: | ---: | ---: |
| 100 chamadas de planejador de texto | 2.587M | 25.2K | $0.0495 |
| 100 chamadas de visão de produção | 75.1K | 50.7K | $0.0447 |
| **Total** | **2.662M** | **76.0K** | **$0.0942** |

Esse total foi cerca de quatro por cento menor que nossa execução do Qwen apesar das tarifas de tabela mais altas do DeepSeek, em grande parte porque os provedores tokenizam e medem imagens de maneira diferente. Ficou 43% acima da conta promocional do GLM. Trate os totais observados como medições de rota e de carga de trabalho, não como substituto do preço por token.

## O que executamos

O **benchmark LLM comum** usou o corpus de primeira ação do Chrome de 100 casos do WebBrain no nível Full. Cada caso carrega o prompt de sistema atual, o contexto da página e os schemas de ferramentas compatíveis com OpenAI de produção. O executor captura uma resposta e não executa a ação. Usamos a mesma temperatura e nenhuma substituição de esforço de raciocínio da comparação do Qwen3.8 Flash e do GLM-5.3 Flash.

O `idealFirstToolCall` canônico é intencionalmente uma dica de roteamento, não uma nota completa da tarefa. Um modelo cauteloso pode inspecionar a árvore de acessibilidade onde o fixture espera um clique imediato e ainda se comportar bem em um loop ao vivo. Correspondências exatas são úteis para testes de regressão, mas não equivalem ao sucesso de navegador ponta a ponta.

O **benchmark de visão** enviou 100 capturas de tela de navegador pelo contrato exato de visão de produção do WebBrain: prompt de sistema fixo de seis seções, temperatura 0, um máximo de 800 tokens, verificações de fatos ponderadas e bloqueio de fatos críticos. Uma aprovação estrita exige tanto o limiar de pontuação quanto todos os fatos críticos.

A DeepSeek recomenda temperatura 1.0 e orçamentos de raciocínio maiores para suas tarefas agentic mais difíceis. Adotamos intencionalmente não essas configurações: esta execução mede o modelo sob o planejador rápido e os caminhos de captura de tela normais do WebBrain, maçã-com-maçã com os outros dois modelos—não o teto de raciocínio máximo da DeepSeek.

Todas as 200 solicitações retornaram com sucesso. Nenhuma chave de API ou cabeçalho de autorização está presente nos resultados salvos.

## Planejamento de texto: o DeepSeek assume a liderança

| Modelo | Chamadas de ferramenta | Nome ideal ou resposta de encerramento | Ideal exato | Árvore primeiro | Mediana | p95 | Custo observado |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 93 + 7 respostas em prosa | **45** | **16** | **43** | 2.60s | **8.55s** | $0.0495 |
| GLM-5.3 Flash | **100** | 41 | 13 | 48 | 7.24s | 16.49s | **$0.0446 promo** |
| Qwen3.8 Flash | 97 + 3 respostas em prosa | 36 | 12 | 54 | **2.55s** | 11.54s | $0.0572 |

O DeepSeek vence as duas colunas de conformidade. Ele selecionou o nome de ferramenta esperado em 39 casos e deu uma resposta correta de encerramento em prosa em seis casos `done`, produzindo 45 resultados nome-ideal-ou-encerramento. Dezesseis chamadas também corresponderam exatamente aos argumentos canônicos. O total menor de chamadas estruturadas é menos preocupante do que parece à primeira vista: seis das sete respostas em prosa eram a resposta de encerramento correta, enquanto a sétima pediu o esclarecimento esperado em texto comum em vez de invocar a ferramenta `clarify`.

Ele também lê a árvore de acessibilidade de forma menos reflexiva. O DeepSeek escolheu `get_accessibility_tree` primeiro 43 vezes, contra 48 do GLM e 54 do Qwen. Isso ajuda a conformidade canônica quando uma navegação direta ou uma ferramenta especializada já está justificada, embora ler primeiro ainda possa ser prudente em uma sessão real de navegador.

A latência é a vitória mais decisiva. O Qwen continua 43 milissegundos mais rápido na mediana—um empate funcional—mas o DeepSeek corta o p95 do Qwen em três segundos e o do GLM em quase oito. Em todo o conjunto, o DeepSeek teve média de 3.46 segundos por resposta.

O resultado se encaixa no posicionamento do lançamento 0731. A DeepSeek retreinou especificamente o Flash para trabalho agentic e envia schemas de ferramentas nativos junto com um módulo de decodificação especulativa. Em nosso harness, essas melhorias aparecem tanto como melhor disciplina de primeira rota quanto como uma cauda de latência mais apertada.

## Visão: a mais rápida, mas onze aprovações atrás do Qwen

| Modelo | Aprovações estritas | Média de rubric | Mediana | p95 | Tokens de saída | Custo observado |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 68 / 100 | 89.5% | **5.13s** | **7.60s** | 50.7K | $0.0447 |
| GLM-5.3 Flash | 76 / 100 | 93.8% | 5.49s | 8.92s | 45.1K | **$0.0211 promo** / ~$0.042 list |
| Qwen3.8 Flash | **79 / 100** | **94.8%** | 8.42s | 13.43s | 45.3K | $0.0411 |

O DeepSeek é inquestionavelmente rápido. Ele supera o GLM tanto na mediana quanto no p95 e é drasticamente mais rápido que o Qwen. Mas a diferença de qualidade é grande demais para ser descartada como ruído de limiar: o DeepSeek perde oito aprovações estritas para o GLM e onze para o Qwen, enquanto sua média de rubric fica mais de quatro pontos abaixo da do Qwen.

A curva de dificuldade torna o padrão visível:

| Dificuldade | DeepSeek | GLM | Qwen |
| --- | ---: | ---: | ---: |
| Fácil | 70% | **80%** | 70% |
| Básico | 75% | 70% | **85%** |
| Intermediário | 75% | **85%** | **85%** |
| Avançado | 65% | **80%** | **80%** |
| Desafiador | 55% | 65% | **75%** |

A rota experimental se sustenta em formulários, tabelas e painéis comuns, depois se degrada mais rápido quando as capturas de tela ficam densas, multilíngues, ocluídas ou pesadas em calibração. Ele passou todos os cinco casos em notificações toast, banners de consentimento, leitura de gráficos, tabelas de dados e quadros kanban. Conseguiu apenas 2/5 em autenticação, calendário e OCR multilíngue, 1/5 em validação de formulário e 0/5 em sobreposições modais.

Algumas dessas falhas são compartilhadas. Qwen e GLM também marcaram 0/5 em sobreposições modais e 1/5 em validação de formulário na mesma execução. A rota visual não está quebrada de forma única ali. A preocupação mais aguda é a faixa desafiadora, em que o Qwen mantém 15 aprovações, o GLM 13 e o DeepSeek 11.

Com 68 aprovações estritas, o DeepSeek fica exatamente ao lado do resultado mais antigo do Qwen3-VL-30B-A3B e uma atrás do Qwen3-VL-32B de nossa [comparação de visão econômica](/blog/qwen-budget-vision-openrouter). Isso é respeitável para uma capacidade experimental recém-anexada, mas não redefine o nível de visão econômica como o Qwen3.8 Flash e o GLM-5.3 Flash fizeram.

## O jeito certo de implantá-lo

- **Melhor razão para escolher o DeepSeek:** agentes de navegador pesados em texto. Ele lidera o roteamento canônico, quase iguala a mediana do Qwen e tem o melhor p95.
- **Melhor padrão multimodal de modelo único:** Qwen3.8 Flash. Seu planejador é igualmente responsivo na mediana e sua qualidade de visão é materialmente mais forte.
- **Melhor valor atual para capturas de tela frequentes:** GLM-5.3 Flash enquanto durar o desconto de lançamento. Ele mantém a maior parte da qualidade do Qwen, aproxima-se da velocidade de visão do DeepSeek e custa muito menos hoje.
- **Melhor configuração dividida:** DeepSeek como planejador principal, com Qwen ou GLM cuidando da descrição de capturas de tela. O WebBrain pode configurar os dois papéis separadamente.

O DeepSeek V4 Flash Vision Exp ainda é útil como endpoint de modelo único quando as imagens são ocasionais e trocar de provedor é indesejável. Ele aceita a imagem, produz uma descrição estruturada rapidamente e mantém a excelente espinha dorsal agentic do V4 Flash disponível para o resto do loop. O sufixo `exp` do ID do modelo deve simplesmente ser levado a sério: a pilha de visão é mensurável e funcional, mas ainda não tão madura quanto o lado de texto.

## Resultados brutos

```text
test/llm/results/2026-08-27-openrouter-full_chrome_deepseek_deepseek-v4-flash-vision-exp
test/vision/results/2026-08-27-openrouter-full_deepseek_deepseek-v4-flash-vision-exp_production
```

O harness do benchmark, as capturas de tela, os rubrics e os arquivos completos de resultados ficam em [`test/llm`](https://github.com/webbrain-one/webbrain/tree/main/test/llm) e [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision). A análise diretamente comparável do Qwen3.8 Flash e do GLM-5.3 Flash está [em nosso post anterior](/blog/qwen38-flash-vs-glm53-flash).

Tags: #DeepSeekV4 #DeepSeekFlash #OpenRouter #MultimodalAI #MixtureOfExperts #VisionLanguageModel #ToolCalling #BrowserAgent #WebBrain
