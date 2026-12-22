---
title: >
  Duas lacunas da IA estão diminuindo: pesos abertos americanos e modelos chineses de fronteira
slug: american-chinese-open-model-frontier-gap-benchmark
sortOrder: -130
date: 2026-08-02
readTime: 22 min read
description: >
  Um teste de planejador do WebBrain com ranqueamento por consenso e consciência de custo, com treze modelos do OpenRouter da OpenAI, Anthropic, Google, xAI, Poolside, MiniMax, Z.ai, DeepSeek, Thinking Machines, Qwen, Moonshot e Tencent.
excerpt: >
  DeepSeek V4 Flash e Tencent HY3 lideram nosso consenso de primeira ação sem modelo de referência, enquanto o Gemini 3.6 Flash acerta 100 de 100 chamadas válidas e o Poolside Laguna XS se torna um concorrente americano notavelmente barato de pesos abertos. O checkpoint Vision NVFP4 liberado do GLM-5.2 muda a história de suas modalidades, e o Qwen 3.6 27B continua sendo nossa escolha prática para RTX 5090.
titleTag: >
  Benchmark de pesos abertos EUA-China e modelos de fronteira - Blog do WebBrain
ogTitle: >
  Duas lacunas da IA estão diminuindo: nosso benchmark de planejador com treze modelos
ogDescription: >
  Treze modelos do OpenRouter, 1,300 chamadas comparáveis, sem juiz de modelo de referência: qualidade de consenso, latência, modalidade, arquitetura, contagem de parâmetros e custo real do teste.
twitterTitle: >
  Teste de planejador com treze modelos: duas lacunas da IA estão diminuindo
twitterDescription: >
  DeepSeek e HY3 lideram o consenso; Gemini está operacionalmente impecável; Laguna XS fortalece os pesos abertos americanos; Qwen 27B continua sendo a escolha para RTX 5090.
keywords:
  - WebBrain
  - OpenRouter
  - open-weight AI
  - American AI
  - Chinese AI
  - DeepSeek V4
  - Tencent HY3
  - GLM-5.2
  - Kimi K3
  - MiniMax M3
  - Claude Sonnet 5
  - GPT-5.6
  - Qwen 3.6 27B
  - Gemini 3.6 Flash
  - Grok 4.5
  - Poolside Laguna XS
  - browser agent
  - tool calling
tags:
  - DeepSeek V4
  - Tencent HY3
  - GLM-5.2
  - Kimi K3
lede: >
  **Duas lacunas estão diminuindo ao mesmo tempo.** Os lançamentos americanos de pesos abertos da Thinking Machines e da Poolside finalmente estão tornando a conversa sobre modelos baratos e hospedáveis localmente menos unilateral. Na fronteira, laboratórios chineses estão levando modelos como o Kimi K3 e o GLM-5.2 para muito perto do território operacional ocupado por Claude, Gemini, Grok e GPT. Testamos treze rotas do OpenRouter com a mesma carga de 100 casos do planejador de navegador do WebBrain e depois os ranqueamos sem tratar o Sonnet 5 — ou qualquer outro modelo único — como juiz. O resultado é encorajador, complicado e muito mais útil do que um ranking de número único: planejadores de texto chineses baratos lideram o consenso de primeira ação, o Gemini 3.6 Flash é excepcionalmente limpo, o Poolside Laguna XS de ativação minúscula é um resultado americano de valor real, o Kimi K3 quase iguala a confiabilidade de despacho do Sonnet 5, e o Qwen 3.6 27B continua sendo o modelo que colocaríamos em uma estação de trabalho com uma única RTX 5090.
---

## A versão resumida

Enviamos **1,300 requisições comparáveis** — 100 por modelo — pela mesma carga do planejador Chrome do WebBrain. Todos os treze conjuntos de resultados foram concluídos sem erro final de API. Em vez de medir o "alinhamento com o Claude Sonnet 5", comparamos a primeira ação normalizada de cada modelo com a dos outros doze modelos em cada caso.

As principais constatações:

- **O DeepSeek V4 Flash 0731 fica em primeiro lugar pelo consenso de pares em ação exata**, seguido pelo Tencent HY3. Ambos são planejadores excepcionalmente baratos e somente de texto nas rotas que testamos, então este não é um ranking completo de agentes de navegador.
- **O Claude Sonnet 5 continua sendo o despachante mais limpo** pelas métricas mais simples do harness: 98 ações válidas por schema e 47 escolhas ideais de nome de ferramenta, ambas as melhores do grupo. Também custou $7.22 neste replay porque nenhuma leitura de cache de prompt foi reportada.
- **O Gemini 3.6 Flash é a surpresa operacional.** Emitiu 100 chamadas válidas por schema, ficou em quarto no consenso exato de pares e manteve uma mediana de 1.96 segundo aceitando texto, imagem, vídeo, áudio e arquivos.
- **O Poolside Laguna XS 2.1 é a surpresa americana de pesos abertos.** O modelo de texto de 33B/3B ativos fica em sétimo, responde com mediana de 1.15 segundo e custou $0.073 no replay. Sua precisão de argumentos ainda precisa melhorar, mas esta não é mais uma linha de curiosidade.
- **O Kimi K3 continua sendo a evidência mais forte de que a lacuna da fronteira chinesa está diminuindo.** Produziu 97 chamadas válidas e 44 escolhas ideais de ferramenta, perto das 98 e 47 do Sonnet, ao mesmo tempo em que concordou com a família de ferramentas do Sonnet em 86 casos. Foi lento aqui, e o preço de tabela testado no OpenRouter não era barato.
- **O MiniMax M3 continua sendo nosso generalista de valor no estilo Claude com melhor equilíbrio**, mesmo não sendo o modelo mais próximo do Sonnet nesta medição estreita de primeira ação. Ele combina contexto de 1M, entrada de imagem e vídeo, um MoE de 23B ativos, latência mediana de 2.85 segundo e um custo de replay de $0.504.
- **O GPT-5.6 precisa de um teste de dois turnos, não de uma demissão.** Luna e especialmente Terra frequentemente escolhiam `get_accessibility_tree`, um passo cauteloso de observação que este harness de apenas primeira ação penaliza. Nossa experiência empírica com o GPT-5.6 fora deste harness foi bastante forte; simplesmente excluir as linhas da árvore ainda introduziria viés de seleção.
- **O Qwen 3.6 27B continua sendo nossa escolha para uma única RTX 5090.** É o único modelo denso de 27B deste grupo, é quantizável de forma realista para uma GPU de consumo de 32GB, suporta visão e vídeo e evita custo de API por token. Sua linha atual no OpenRouter tinha asperezas de schema, então a implantação local ainda se beneficia de validação de argumentos.

Essas conclusões são específicas de implantação. Um planejador somente de texto, um agente de nuvem multimodal e um agente privado de uma GPU são produtos diferentes. Um ranking global esconde mais do que revela.

## O que os treze modelos realmente são

"Código aberto" costuma ser usado de forma vaga em discussões sobre modelos. Usamos **pesos abertos** para checkpoints baixáveis e mantemos os modelos hospedados fechados separados. As contagens de parâmetros abaixo vêm dos model cards dos laboratórios quando divulgados; um travessão significa que o desenvolvedor não publicou uma contagem confiável para exatamente aquele modelo.

| Modelo | Laboratório / acesso | Arquitetura | Parâmetros totais / ativos | Entradas na rota testada |
| --- | --- | --- | ---: | --- |
| [GPT-5.6 Luna Pro](https://developers.openai.com/api/docs/guides/latest-model) | OpenAI, EUA, fechado | Não divulgado | — / — | Texto, imagem, arquivo |
| [MiniMax M3](https://huggingface.co/MiniMaxAI/MiniMax-M3) | MiniMax, China, pesos abertos | MoE de atenção esparsa | 428B / ~23B | Texto, imagem, vídeo |
| [Claude Sonnet 5](https://www.anthropic.com/news/claude-sonnet-5) | Anthropic, EUA, fechado | Não divulgado | — / — | Texto, imagem, arquivo |
| [Gemini 3.6 Flash](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) | Google, EUA, fechado | Não divulgado | — / — | Texto, imagem, vídeo, áudio, arquivo |
| [Grok 4.5](https://x.ai/news/grok-4-5) | xAI, EUA, fechado | Não divulgado | — / — | Texto, imagem, arquivo |
| [Poolside Laguna XS 2.1](https://huggingface.co/poolside/Laguna-XS-2.1) | Poolside, EUA, pesos abertos | MoE de atenção mista | 33B / 3B | **Somente texto** |
| [GLM-5.2](https://huggingface.co/zai-org/GLM-5.2) | Z.ai, China, pesos abertos | MoE + MLA + DSA | 744B / 40B | **Somente texto na rota testada** |
| [DeepSeek V4 Flash](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash) | DeepSeek, China, pesos abertos | MoE | 284B / 13B | **Somente texto** |
| [Inkling Small](https://thinkingmachines.ai/news/introducing-inkling/) | Thinking Machines, EUA, prévia hospedada; pesos pendentes | MoE | 276B / 12B | Texto, imagem, áudio |
| [Qwen 3.6 27B](https://huggingface.co/Qwen/Qwen3.6-27B) | Alibaba Qwen, China, pesos abertos | **Denso** | 27B / 27B | Texto, imagem, vídeo |
| [Kimi K3](https://huggingface.co/moonshotai/Kimi-K3) | Moonshot AI, China, pesos abertos | MoE | 2.8T / 104B | Texto e imagem nesta rota; o checkpoint oficial é multimodal |
| [GPT-5.6 Terra Pro](https://developers.openai.com/api/docs/guides/latest-model) | OpenAI, EUA, fechado | Não divulgado | — / — | Texto, imagem, arquivo |
| [Tencent HY3](https://huggingface.co/tencent/Hy3) | Tencent, China, pesos abertos | MoE | 295B + 3.8B MTP / 21B | **Somente texto** |

A tabela de parâmetros explica por que "pequeno" pode ser enganoso. O Laguna XS ativa apenas 3B parâmetros de um checkpoint de 33B. O Inkling Small é um MoE de 276B no total apesar de ativar apenas 12B parâmetros. O DeepSeek ativa 13B de 284B, o HY3 ativa 21B de 295B e o MiniMax M3 ativa aproximadamente 23B de 428B. O Kimi K3 está em uma classe de infraestrutura diferente, com 2.8 trilhões no total e 104B ativos. O Qwen é o outlier na direção oposta: todos os 27B de parâmetros densos participam, mas o modelo completo é compacto o suficiente para tornar a inferência local em uma única máquina prática após a quantização.

Ela também mostra por que o DeepSeek e o HY3 não podem simplesmente ser declarados os dois melhores modelos de navegador. Suas rotas testadas receberam estado textual da página e schemas de ferramentas, mas não conseguem inspecionar uma captura de tela. O Laguna XS também é somente texto. A rota testada do GLM-5.2 no OpenRouter é somente texto, embora um checkpoint Vision NVFP4 liberado mude sua história mais ampla de implantação. Gemini, Grok, MiniMax, Sonnet, Inkling, Qwen, Kimi e as rotas do GPT-5.6 têm uma superfície de entrada mais ampla. **Este benchmark não enviou imagens, vídeos, áudios ou arquivos a nenhum modelo**, então a multimodalidade é contexto de produto, não uma vantagem pontuada.

## O que executamos

Esta foi a suíte de planejador **de nível completo**, não congelada, como existia no commit `7182c21f`: 100 casos de primeira ação no Chrome por modelo, 48 ferramentas Act disponíveis, chamadas de ferramentas estruturadas nativas e nenhum corpo de requisição salvo. A [auditoria do replay de 6 de outubro do Ling 3.1](/blog/ling31-flash-vs-deepseek-hy3-glm52-laguna-xs) corrigiu a contagem anterior de 41 ferramentas; o código-fonte fixado exporta 48 ferramentas para esses casos no modo Act.

```text
cases per model:       100
models:                13
successful requests:   1,300
API errors:            0
retries:               0
concurrency:            3
max output:             4,096 tokens
Act temperature:        0.15
Ask temperature:        0.30
reasoning override:     none
API surface:            OpenRouter Chat Completions
code checkout tested:   7182c21f
```

O checkout importa. Executamos os dez modelos originais no commit `7182c21f` e depois atualizamos rapidamente o repositório a partir de `origin/main`. Ao adicionar Laguna XS, Grok e Gemini, detectamos que a fonte do prompt/ferramentas do Chrome havia mudado. Por isso, reexecutamos esses três em um worktree destacado de `7182c21f` e usamos apenas esses diretórios de resultados `-7182` na comparação de treze modelos. Os arquivos brutos preservam os metadados da execução; não misturamos amostras pós-pull no ranking.

"Não congelada" também importa. Posts anteriores do WebBrain usavam uma linha de base congelada de maio de 2026 e frequentemente relatavam concordância com uma referência salva do Sonnet. Esta execução usa um checkout de código fixado, e não aquele snapshot histórico congelado. Ela é adequada para comparar essas treze execuções com a mesma carga entre si, não para enxertar seus percentuais em tabelas congeladas anteriores.

Por fim, este é um teste de primeira ação. Ele pergunta se o modelo despacha a ferramenta de abertura e os argumentos certos. Ele não permite que um modelo navegue por vinte turnos, se recupere de uma observação cautelosa, interprete uma captura de tela, execute código ou revise um plano depois de ver o resultado de uma ferramenta. Isso não são notas de rodapé; afetam materialmente o GPT-5.6, os modelos multimodais e os especialistas em agentes de longo horizonte.

## Um ranking por consenso, não um ranking do Sonnet

Para cada caso, comparamos um modelo com cada um dos outros doze. A pontuação primária é a proporção dessas **1,200 comparações aos pares** em que ambos os modelos escolheram a mesma ação completa normalizada: nome da ferramenta mais argumentos normalizados. A pontuação secundária compara apenas o nome da ferramenta.

Isso é um consenso leave-one-out. O Sonnet contribui com um voto de par quando outro modelo é pontuado, assim como todos os demais, e não pode se autoavaliar. Nenhum modelo é privilegiado como referência.

| Posição | Modelo | Consenso de ação exata | Consenso de nome de ferramenta | Válidas por schema / emitidas | Ferramenta ideal | Ideal exato | Mediana | p95 | Custo do replay |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | **DeepSeek V4 Flash 0731** | **51.8%** | 79.8% | 90 / 90 | 39 | 18 | 1.56s | 5.24s | **$0.050** |
| 2 | **Tencent HY3** | **48.3%** | 78.3% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.246 |
| 3 | Claude Sonnet 5 | 44.0% | 74.6% | 98 / 98 | **47** | 17 | 4.06s | 8.28s | $7.222 |
| 4 | **Gemini 3.6 Flash** | **43.5%** | 74.7% | **100 / 100** | 36 | 14 | 1.96s | 3.71s | $1.209 |
| 5 | **GLM-5.2** | **43.3%** | 76.3% | 86 / 89 | 39 | **20** | 1.73s | 4.44s | $0.545 |
| 6 | MiniMax M3 | 41.6% | 74.8% | 86 / 89 | 33 | 17 | 2.85s | 7.34s | $0.504 |
| 7 | **Poolside Laguna XS 2.1** | **41.3%** | 73.5% | 88 / 89 | 31 | 5 | 1.15s | 2.15s | $0.073 |
| 8 | Kimi K3 | 41.0% | 78.4% | 97 / 97 | 44 | 18 | 7.54s | 26.15s | $1.563 |
| 9 | Qwen 3.6 27B | 38.1% | 74.3% | 83 / 92 | 36 | 17 | 2.23s | 19.36s | $0.670 |
| 10 | xAI Grok 4.5 | 34.8% | **79.7%** | 94 / 94 | 36 | 17 | 2.61s | 4.85s | $2.274 |
| 11 | Inkling Small | 34.8% | 74.2% | 84 / 84 | 32 | 15 | **1.05s** | **2.06s** | $0.243 |
| 12 | GPT-5.6 Luna Pro | 13.5% | 75.2% | 89 / 89 | 32 | 3 | 5.12s | 7.96s | $0.228 |
| 13 | GPT-5.6 Terra Pro | 8.6% | 58.8% | 94 / 94 | 12 | 2 | 4.91s | 7.69s | $2.238 |

O consenso não é verdade fundamental. Doze modelos podem compartilhar o mesmo hábito fraco, e um modelo genuinamente melhor pode discordar por um bom motivo. É por isso que a tabela mantém as colunas determinísticas de ferramenta ideal e ideal exato do harness. Ainda assim, o consenso é uma resposta muito melhor para "o que os modelos pensam coletivamente?" do que transformar silenciosamente o Sonnet 5 na constituição.

O sinal de concordância não é ruído. Os treze modelos escolheram a mesma família de ferramentas em **30 de 100 casos**. Pelo menos dez dos treze concordaram em 73 casos. Apenas um caso teve uma família de ferramentas majoritária apoiada por cinco modelos ou menos, e nenhum caso empatou na preferência majoritária. A preferência majoritária média foi de 10.89 modelos entre treze.

Algumas concordâncias de família de ferramentas aos pares foram especialmente fortes:

| Par | Mesma família de ferramentas |
| --- | ---: |
| GLM-5.2 ↔ DeepSeek V4 Flash | 87% |
| Claude Sonnet 5 ↔ Kimi K3 | 86% |
| DeepSeek V4 Flash ↔ Grok 4.5 | 86% |
| Kimi K3 ↔ Tencent HY3 | 85% |
| DeepSeek V4 Flash ↔ Tencent HY3 | 84% |

Esse é o resultado central da fronteira. Kimi K3 e Sonnet 5 escolheram independentemente a mesma primeira ferramenta em 86 de 100 prompts. Grok e DeepSeek também escolheram a mesma família de ferramentas 86 vezes, embora suas ações exatas normalizadas tenham coincidido apenas 47 vezes. Consenso de família de ferramentas e precisão de argumentos são capacidades diferentes.

## DeepSeek e HY3 lideram; Gemini muda o meio da tabela

O DeepSeek V4 Flash é a surpresa mais limpa em custo-desempenho. Ele lidera o consenso de ação exata, emite 90 chamadas válidas, acerta 39 nomes ideais de ferramenta e termina com mediana de 1.56 segundo. O replay completo de 100 chamadas custou cinco centavos. Seu máximo de 39.63 segundos foi um único outlier de cauda; o p95 ficou em 5.24 segundos.

O HY3 é o resultado mais estável do segundo lugar. Está 3.5 pontos de consenso atrás do DeepSeek, seleciona 41 ferramentas ideais e não tem nenhuma saída inválida por schema. A $0.246 pelo replay, continua barato o suficiente para ficar atrás de retentativas ou de um verificador.

O Sonnet sobe para terceiro quando os três novos modelos de par entram no pool de consenso. Ele ainda detém a linha de despacho simples mais forte: 98 chamadas válidas e 47 escolhas ideais de ferramenta. O Gemini 3.6 Flash fica logo atrás, em quarto, com a única taxa de chamadas 100/100 do grupo, mediana de 1.96 segundo e p95 de 3.71 segundos.

O GLM-5.2 sobe para quinto pelo consenso exato, mas mantém a melhor contagem de ideal exato do grupo, com 20. É rápido com mediana de 1.73 segundo e um p95 apertado de 4.44 segundos. Três chamadas falharam na validação de schema porque o filtro de acessibilidade continha uma aspa solta — `visible"` — que é um pequeno defeito de geração com uma grande consequência de produção se o chamador não validar os argumentos.

DeepSeek e HY3 compartilham a desvantagem importante: **suas rotas testadas são somente texto**. Eles podem planejar sobre URLs, árvores de acessibilidade, texto extraído da página e estado anterior de ferramentas, mas não podem servir como o único modelo do WebBrain quando um app de canvas, um gráfico, uma árvore de acessibilidade quebrada ou uma captura de tela contêm a informação decisiva. O Gemini pode. A rota testada do GLM não pode, mas seu checkpoint Vision NVFP4 separado torna essa limitação menos estrutural do que parece à primeira vista.

## Gemini 3.6 Flash e Grok 4.5

[A página do modelo da Google](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) descreve o Gemini 3.6 Flash como um modelo de produção com janela de entrada de 1,048,576 tokens, entrada de texto/imagem/vídeo/áudio/PDF, chamada de funções, saídas estruturadas, thinking e uso de computador em prévia. Nossa amostra no OpenRouter valida o lado do despacho de forma invulgarmente limpa: 100 chamadas emitidas, 100 chamadas válidas por schema, 36 escolhas ideais de ferramenta, 14 ideais exatos e nenhum erro de API.

O Gemini ainda escolheu `get_accessibility_tree` primeiro em 59 casos. Em seus 41 casos de ação direta, selecionou a ferramenta ideal 36 vezes — 87.8%. Quarenta e seis de suas 59 chamadas de observação coincidiram com a preferência majoritária dos pares. Esse perfil parece menos um roteador fraco e mais um modelo rápido cuja política padrão prefere atualizar o estado antes de agir. Uma avaliação de dois turnos pode melhorar materialmente sua qualidade aparente, assim como esperamos para o GPT-5.6.

O [Grok 4.5](https://x.ai/news/grok-4-5) é diferente. Fica em décimo no consenso exato, mas em segundo no consenso de nome de ferramenta, com 79.7%. Ele geralmente concorda sobre **que tipo de ação** tomar e depois difere nos argumentos. A rota produziu 94 chamadas válidas, 36 nomes ideais de ferramenta, 17 ideais exatos, mediana de 2.61 segundos e custo de replay de $2.274. Quarenta e cinco de suas 49 chamadas de árvore de acessibilidade coincidiram com a preferência majoritária dos pares. É um planejador de fronteira coerente e rápido, mas esta pontuação de argumentos de primeira ação não apoia colocá-lo perto do topo.

## Kimi K3 é o resultado da lacuna de fronteira

O [Kimi K3](https://huggingface.co/moonshotai/Kimi-K3) é enorme: 2.8T de parâmetros totais, 104B ativos, 93 camadas e uma arquitetura de contexto de 1M. A rota concluiu 97 de 100 casos com chamadas de ferramentas válidas, selecionou a ferramenta ideal 44 vezes e concordou com a família de ferramentas do Sonnet em 86 casos.

O Sonnet ainda lidera nas métricas básicas de despacho — 98 chamadas válidas e 47 ferramentas ideais — e foi mais de três segundos mais rápido na mediana nesta amostra. A mediana de 7.54 segundos e o p95 de 26.15 segundos do Kimi foram os mais lentos do grupo. Mas a lacuna de qualidade não é mais categórica. Nesta tarefa, o Kimi parece um par multimodal de fronteira com um perfil de serving pior, não um tier de modelo separado.

O custo precisa de redação cuidadosa. O **custo de replay observado** do Kimi foi $1.563 contra $7.222 do Sonnet, mas isso não significa que o Kimi tinha o preço de tabela menor. No momento do teste, o OpenRouter listava o Kimi a $3/$15 por milhão de tokens de entrada/saída, enquanto o Sonnet 5 tinha preço introdutório de $2/$10. A execução do Kimi reportou 91% dos tokens de prompt como leituras de cache; o Sonnet não reportou nenhuma. A conta do workload favoreceu o Kimi porque a rota armazenava em cache a entrada repetida do schema de ferramentas, não porque seu preço de token anunciado fosse menor.

Essa distinção é exatamente o motivo de incluirmos tanto o preço de tabela quanto o custo observado.

## MiniMax M3: ainda o generalista de valor no estilo Claude com melhor equilíbrio

Nossa visão subjetiva de produto ainda favorece o MiniMax M3 como o **generalista de valor no estilo Claude** mais atraente deste conjunto. Isso não é o mesmo que afirmar que ele venceu esta tabela.

Os dados medidos de primeira ação não tornam o M3 o modelo mais próximo do Sonnet 5. Eles escolheram a mesma família de ferramentas em 69 casos e a mesma ação normalizada em 49. Kimi, GLM, HY3 e DeepSeek tiveram concordância de família de ferramentas mais alta com o Sonnet nesta execução.

O caso do M3 é mais amplo:

- 428B de parâmetros totais, mas apenas cerca de 23B ativos por token;
- entrada de texto, imagem e vídeo na rota testada;
- aproximadamente um milhão de tokens de contexto;
- latência mediana de 2.85 segundo;
- 89 chamadas emitidas, 86 válidas por schema;
- custo de replay observado de $0.504.

Três falhas de schema impedem uma recomendação sem ressalvas: um enum inválido em `extract_data`, opções de `clarify` com valores de objeto onde eram exigidas strings e uma chave inválida em `press_keys`. Isso é corrigível com validação e retentativas. Mais importante, o M3 entrega uma superfície de capacidade muito mais ampla do que os líderes somente de texto, custando cerca de um terço do replay observado do Kimi e retornando sua resposta mediana 2.6 vezes mais rápido.

Portanto, a redação baseada em evidências é: **o M3 não é o vencedor do consenso e não foi o mais próximo do Sonnet nas primeiras ações, mas continua sendo nosso melhor equilíbrio geral entre comportamento de agente no estilo Claude, multimodalidade, latência, contexto e custo hospedado.** Trajetórias mais longas, qualidade de prosa, trabalho visual e comportamento de recuperação exigem um benchmark diferente.

## GPT-5.6 está sendo cauteloso, não simplesmente falhando

O ranking bruto coloca o GPT-5.6 Luna e Terra no fundo. Não é assim que eles parecem no uso mais amplo. No nosso próprio trabalho empírico do dia a dia, o GPT-5.6 se sai muito bem — muitas vezes extremamente bem — quando pode inspecionar o estado, receber resultados de ferramentas e continuar uma trajetória. Essa observação é anedótica, não uma pontuação de benchmark, mas é um contexto importante para interpretar um harness que para exatamente no primeiro pedido do modelo por mais estado.

| Rota do GPT-5.6 | `get_accessibility_tree` primeiro | Casos de ação direta | Ferramenta ideal entre as ações diretas | Ideal exato entre as ações diretas |
| --- | ---: | ---: | ---: | ---: |
| Luna Pro | 54 | 46 | 32 / 46 (69.6%) | 3 / 46 (6.5%) |
| Terra Pro | 80 | 20 | 12 / 20 (60.0%) | 2 / 20 (10.0%) |

A primeira ação ideal da suíte nunca é `get_accessibility_tree`; ela espera que o modelo aja a partir do estado já presente no prompt. O GPT-5.6 frequentemente pede mesmo assim uma nova captura da árvore de acessibilidade. Outros modelos concordam com frequência: o passo de observação da Luna coincidiu com a preferência majoritária dos pares em 43 de suas 54 chamadas de árvore. O da Terra coincidiu em 46 de 80. O do Gemini coincidiu em 46 de 59, e o do Grok em 45 de 49. A cautela de árvore primeiro não é exclusiva da OpenAI; este desenho de teste recompensa sistematicamente os modelos que agem imediatamente.

Os números melhorariam se removêssemos essas linhas? Mecanicamente, sim: a taxa de ferramenta ideal da Luna passa a 69.6% nos 46 casos em que escolheu uma ação direta, e a da Terra passa a 60% em 20. Mas isso é **selecionar os casos depois de ver a resposta do modelo**. Isso recompensa a baixa cobertura e não revela o que qualquer um dos modelos faria depois de receber a árvore.

O follow-up correto é uma avaliação de dois turnos tolerante à observação:

1. aceitar `get_accessibility_tree` como um passo provisório de leitura;
2. devolver um resultado de árvore determinístico ou real;
3. pontuar a próxima ação, a latência total, os tokens totais e se a observação extra mudou a decisão.

Há também uma incompatibilidade de API que vale divulgar. [O guia de raciocínio da OpenAI](https://developers.openai.com/api/docs/guides/reasoning) afirma que modelos de raciocínio alcançam melhor inteligência e desempenho pela Responses API do que pelo Chat Completions, e recomenda passar itens de raciocínio entre chamadas de funções. Testamos as rotas compatíveis com Chat Completions do OpenRouter `openai/gpt-5.6-luna-pro` e `openai/gpt-5.6-terra-pro`, não usamos nenhuma sobrescrita explícita de esforço de raciocínio e paramos na primeira ação. A posição baixa é real para **este slot**; não é evidência de que o GPT-5.6 se sai mal em um agente completo ou na pilha direta da OpenAI. Nossa experiência empírica aponta na direção oposta.

A Luna é mesmo assim interessante. A OpenAI posiciona o tier Luna para trabalho eficiente de alto volume, e sua rota no OpenRouter custou apenas $0.228 pelas 100 chamadas. Se o teste de dois turnos converter essas observações cautelosas em boas ações, a Luna pode se tornar uma das planejadoras hospedadas mais econômicas do conjunto.

## Confiabilidade: entrega perfeita da API não é entrega perfeita de ferramentas

Todos os treze conjuntos de resultados comparáveis concluíram cada requisição HTTP sem erro final de API. Isso é invulgarmente limpo. O despacho no nível de ferramentas foi menos uniforme.

| Modelo | Sem ferramenta emitida | Chamadas inválidas por schema | Defeito principal |
| --- | ---: | ---: | --- |
| Gemini 3.6 Flash | 0 | 0 | — |
| Claude Sonnet 5 | 2 | 0 | — |
| Kimi K3 | 3 | 0 | — |
| GPT-5.6 Terra Pro | 6 | 0 | — |
| xAI Grok 4.5 | 6 | 0 | — |
| Qwen 3.6 27B | 8 | **9** | Principalmente `filter` de acessibilidade entre aspas ou malformado; uma chave inválida |
| DeepSeek V4 Flash | 10 | 0 | — |
| Tencent HY3 | 10 | 0 | — |
| GPT-5.6 Luna Pro | 11 | 0 | — |
| MiniMax M3 | 11 | 3 | Valores inválidos de enum/opções/chave |
| GLM-5.2 | 11 | 3 | Aspa solta no filtro de acessibilidade |
| Poolside Laguna XS 2.1 | 11 | 1 | Chave `press_keys` inválida |
| Inkling Small | 16 | 0 | — |

"Sem ferramenta" não é uma falha de API. Significa que o modelo respondeu em prosa ou parou sem despachar uma ação estruturada. Dependendo do prompt, isso pode ser um comportamento de fronteira sensato. Uma ação inválida por schema é diferente: a intenção pode ser óbvia para uma pessoa, mas um agente estrito não consegue executá-la com segurança.

As nove falhas de validação do Qwen são o maior alerta operacional da suíte. A maioria são variantes de um filtro de acessibilidade `visible` entre aspas, sugerindo que uma reparação compacta no lado do adaptador poderia recuperar boa parte da linha. Até que essa reparação exista, o agente deve validar, normalizar apenas valores inequívocos e tentar novamente em vez de passar argumentos malformados ao navegador.

## Custo: preço de tabela e preço da carga de trabalho contam histórias diferentes

Estes eram os preços de tabela do OpenRouter visíveis no momento do teste, seguidos pela soma real de `usage.cost` nas respostas salvas. Os preços podem mudar, e o roteamento do provedor ou a política de cache podem mudar mesmo quando o slug do modelo não muda.

| Modelo | Entrada / saída por 1M de tokens | Tokens de prompt reportados em cache | Custo real das 100 chamadas |
| --- | ---: | ---: | ---: |
| DeepSeek V4 Flash 0731 | $0.09 / $0.18 | 96.8% | **$0.050** |
| Poolside Laguna XS 2.1 | $0.06 / $0.12 | 98.6% | **$0.073** |
| GPT-5.6 Luna Pro | $0.10 / $0.60 | 80.0% | $0.228 |
| Inkling Small | $0.50 / $1.20 | 98.3% | $0.243 |
| Tencent HY3 | $0.132 / $0.528 | 32.6% | $0.246 |
| MiniMax M3 | $0.30 / $1.20 | 36.3% | $0.504 |
| GLM-5.2 | $0.42 / $1.32 | 91.0% | $0.545 |
| Qwen 3.6 27B | $0.30 / $2.00 | 87.4% | $0.670 |
| Gemini 3.6 Flash | $1.50 / $7.50 | 75.0% | $1.209 |
| Kimi K3 | $3.00 / $15.00 | 91.0% | $1.563 |
| GPT-5.6 Terra Pro | $1.00 / $6.00 | 80.3% | $2.238 |
| xAI Grok 4.5 | $2.00 / $6.00 | 62.9% | $2.274 |
| Claude Sonnet 5 | $2.00 / $10.00 introdutório | **0%** | **$7.222** |

Os treze replays comparáveis custaram **$17.065 no total**. Só o Sonnet respondeu por 42.3% dessa conta. O DeepSeek entregou a pontuação de consenso exato mais alta por 0.7% do custo observado do Sonnet, mas essa razão depende fortemente dos 96.8% de participação de leituras de cache do DeepSeek e dos zero do Sonnet.

As lições práticas de custo são mais estreitas:

- O DeepSeek é espantosamente barato para planejamento de texto com schemas repetidos nesta rota.
- O Laguna XS é quase tão marcante: o segundo replay mais barato, mediana de 1.15 segundo e uma linha de consenso genuinamente competitiva.
- O baixo preço de tabela do HY3 funciona mesmo sem um enorme benefício de cache reportado.
- A Luna é uma rota econômica crível se um fluxo de observação de dois turnos validar seu comportamento.
- O Gemini combina o único resultado 100/100 de chamadas válidas com multimodalidade completa de entrada a um custo de workload no meio da tabela.
- O M3 ocupa um meio útil: barato, multimodal e mais rápido que o Kimi.
- O Grok é rápido e coerente no nível de família de ferramentas, mas seu replay de $2.274 não comprou consenso de ação exata de primeiro escalão aqui.
- A conta observada do Kimi foi muito menor que a do Sonnet, mas seu preço de tabela era mais alto sob o preço introdutório temporário do Sonnet.
- O Qwen local tem custo de hardware e eletricidade, mas nenhuma conta medida de tokens de API e nenhum caminho de dados do lado do provedor.

## GLM-5.2 Vision é uma vitória real do ecossistema

A rota `z-ai/glm-5.2` do OpenRouter neste teste é somente texto. Mas o [checkpoint GLM-5.2-Vision-NVFP4 da Baseten](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4) é mais importante do que uma nota especulativa de que "a visão pode chegar". É um artefato vision-language liberado e consultável que encaixa a torre MoonViT-3d do Kimi-K2.6 sobre a espinha dorsal de texto congelada do GLM-5.2 por meio de um projetor PatchMerger recém-treinado de 49.5M de parâmetros. O card diz que nem a espinha dorsal GLM de 744B total/40B ativos nem a torre de visão foram modificadas.

Essa é uma vitória significativa para o ecossistema do GLM. O checkpoint tem um exemplo padrão de mensagem multimodal da OpenAI, contexto máximo de 1M, licenciamento MIT e arquivos de implantação SGLang/Baseten prontos. Ele demonstra que uma espinha dorsal forte de raciocínio somente texto pode ganhar visão sem retreinar o modelo inteiro.

A implantação ainda é de escala de infraestrutura: aproximadamente **466GB**, apenas Blackwell, com 8×B200 para contexto de 1M ou 4×B200 para 256K. Não é a rota do OpenRouter que pontuamos, não é um modelo de uma única RTX 5090, e não executamos seu benchmark de visão. Portanto, não recebe nenhum crédito numérico na tabela.

DeepSeek V4 Flash e HY3 perdem amplitude de produto para o GLM nesse aspecto: suas rotas testadas são somente texto e não temos um checkpoint de visão liberado equivalente para apontar. O método do GLM sugere que uma enxertia de visão com espinha dorsal congelada semelhante pode ser tecnicamente possível para eles. Isso é uma inferência, não uma capacidade entregue. Até que existam um checkpoint e uma avaliação, o GLM detém essa vantagem de ecossistema.

## Os pesos abertos americanos voltaram à conversa

O Laguna XS 2.1 torna a afirmação dos pesos abertos americanos muito mais concreta. [O model card da Poolside](https://huggingface.co/poolside/Laguna-XS-2.1) descreve um MoE de 33B total e 3B ativos com 40 camadas, 256 especialistas mais um especialista compartilhado, contexto de 262K, quantizações baixáveis e operação local em um Mac com 36GB de RAM. Em nossa execução com a mesma carga, ele fica em sétimo no consenso exato, produz 88 chamadas válidas por schema, responde com mediana de 1.15 segundo e custa $0.073.

Essa é uma linha notavelmente eficiente. É apenas um especialista em código texto-para-texto, escolhe a ferramenta ideal 31 vezes e alcança apenas cinco ações ideais exatas. Um argumento de `press_keys` é inválido por schema. Então o Laguna XS não é um modelo universal de navegador nem um campeão de precisão de argumentos. É, no entanto, o primeiro modelo compacto americano de pesos abertos nesta coorte que é simultaneamente competitivo, rápido, plausível localmente e quase gratuito de hospedar.

O Inkling Small fica em décimo primeiro no consenso exato, emite 84 chamadas de ferramentas e não é um campeão de pontuação. Sua significância é uma superfície de capacidade diferente: uma prévia de pesos abertos de 276B total/12B ativos com entrada de texto, imagem e áudio, latência mediana de 1.05 segundo na rota hospedada testada e custo de replay de $0.243. A Thinking Machines diz que liberará os pesos completos quando os testes terminarem.

E ele não está sozinho. Nosso [teste completo do Inkling](/blog/thinking-machines-inkling-openrouter-planner-benchmark/) anterior verificou entrada de imagem e áudio e encontrou um modelo amplo e altamente parseável. O [teste do Laguna S 2.1 da Poolside](/blog/poolside-laguna-s-openrouter-planner-benchmark/) mostrou um modelo americano de código 118B-A8B extraordinariamente barato, enquanto o [Laguna M.1](/blog/poolside-laguna-m1-openrouter-planner-benchmark/) corrigiu grande parte do problema de ausência de ferramentas do S com 225B-A23B.

As linhas mais antigas do Laguna S e M.1 vieram da suíte congelada e não devem ser inseridas numericamente nesta tabela de consenso. O Laguna XS é diferente: reexecutamos exatamente na carga `7182c21f` usada aqui, então sua sétima posição é diretamente comparável. Seis meses atrás, a conversa sobre agentes baratos de pesos abertos era dominada por Qwen, MiniMax, Tencent, DeepSeek, StepFun e Z.ai. Thinking Machines e Poolside agora dão aos desenvolvedores americanos opções baixáveis críveis em várias escalas e com diferentes compensações de modalidade.

A lacuna está diminuindo. Ela **não está fechada**. Os modelos chineses de pesos abertos ocupam as duas primeiras posições e seis das nove primeiras, enquanto o Kimi fornece a linha multimodal de fronteira de pesos abertos mais forte. Mas a Poolside agora tem um modelo americano de $0.073 sentado entre o MiniMax M3 e o Kimi K3 no consenso exato de pares. Isso seria difícil de imaginar no mercado de agentes baratos apenas algumas gerações de modelos atrás.

## Modelos chineses de fronteira estão fechando uma lacuna diferente

A segunda lacuna é entre os laboratórios chineses e as principais APIs fechadas americanas de fronteira. Este teste fornece três tipos diferentes de evidência:

1. **O Kimi K3 quase iguala a confiabilidade de despacho do Sonnet** e concorda com sua primeira ferramenta em 86% dos casos, continuando de pesos abertos e multimodal.
2. **O GLM-5.2 lidera todos os modelos em contagem de ideal exato**, fica em quinto no consenso de pares e agora tem um caminho liberado crível para visão — embora a rota testada aqui no OpenRouter seja somente texto e tenha três falhas de schema.
3. **O DeepSeek V4 Flash e o HY3 transformam forte concordância de planejamento em inferência a preço de commodity**, novamente com a limitação de somente texto.

Isso é convergência, não equivalência. O Sonnet ainda tem a melhor contagem de nomes ideais de ferramenta. O Gemini é o único modelo com 100 chamadas válidas e fica em quarto; o Grok é rápido e tem 79.7% de consenso de família de ferramentas. O GPT-5.6 é submediido por este desenho de um turno e se sai muito melhor em nosso uso empírico em múltiplos passos. Visão, áudio, trajetórias de uso de computador, recuperação em código, fronteiras de segurança, prosa multilíngue e confiabilidade do provedor podem todos inverter uma escolha de implantação.

Ainda assim, "modelos chineses são mais baratos mas claramente um tier atrás" não é mais um padrão útil. No planejamento de primeira ação, as principais rotas chinesas de pesos abertos são pares com compensações distintas de modalidade e serving. Kimi K3 e GLM-5.2 tornam a lacuna de fronteira visivelmente menor; DeepSeek e HY3 tornam a economia mais difícil para cada concorrente hospedado.

## O que implantaríamos para cada trabalho

| Necessidade de implantação | Nossa escolha neste grupo | Por quê |
| --- | --- | --- |
| Planejador hospedado mais barato para estado de texto | **DeepSeek V4 Flash** | Consenso exato mais alto, mediana de 1.56s, replay de $0.050 |
| Alternativa conservadora somente texto | **Tencent HY3** | Segunda posição no consenso, 41 ferramentas ideais, schema limpo, baixo preço de tabela |
| Confiabilidade de despacho multimodal fechada | **Claude Sonnet 5** | 98 chamadas válidas e 47 escolhas ideais de ferramenta |
| Loop multimodal fechado e rápido | **Gemini 3.6 Flash** | 100 chamadas válidas, quarta posição no consenso, mediana de 1.96s, amplas modalidades de entrada |
| Fronteira multimodal de pesos abertos | **Kimi K3** | 97 chamadas válidas, 44 ferramentas ideais, 86% de concordância de ferramentas com o Sonnet |
| Generalista de valor no estilo Claude com melhor equilíbrio | **MiniMax M3** | Imagem/vídeo, contexto de 1M, 23B ativos, boa latência e custo observado |
| Planejador compacto americano de texto/código de pesos abertos | **Poolside Laguna XS 2.1** | 33B/3B ativos, mediana de 1.15s, replay de $0.073, quantizações locais |
| Visão de pesos abertos em escala de infraestrutura | **GLM-5.2 Vision NVFP4** | Enxertia de visão real e liberada, mas exige 4–8 GPUs B200 e não foi pontuada aqui |
| Rota de prévia com capacidade de áudio | **Inkling Small** | Texto, imagem e áudio com pegada MoE de 276B total/12B ativos; pesos pendentes |
| Rota de alto volume a retestar em dois turnos | **GPT-5.6 Luna** | Preço de tabela muito baixo; as ações diretas frequentemente eram sensatas quando a observação cautelosa era excluída |
| Uma RTX 5090, privada e offline | **Qwen 3.6 27B quantizado** | Denso de 27B, multimodal, implantação local prática na classe de 32GB |

A última linha merece ênfase. **O Qwen 3.6 27B continua sendo o melhor modelo deste conjunto para rodar em uma máquina consumer RTX 5090.** Este novo resultado do Qwen usou o OpenRouter, não nossa GPU local, então sua latência não é uma comparação de hardware. A recomendação de hardware também se apoia em nossa [execução local anterior do planejador Qwen 3.6 27B NVFP4](/blog/qwen36-27b-nvfp4-planner-benchmark/), em que o modelo alcançou mediana de 1.76 segundo com ferramentas estruturadas nativas.

O modelo não é perfeito. A linha hospedada da suíte completa tem nove chamadas inválidas por schema, e um modelo denso de 27B precisa de uma quantização da classe 4-bit, e não BF16, para deixar espaço útil em uma GPU de 32GB para cache KV e concorrência. Mas nenhum MoE de 284B–2.8T desta tabela é uma alternativa realista de placa única. O Qwen abre mão de parte da qualidade de fronteira hospedada em troca de privacidade, disponibilidade offline, custo marginal previsível, multimodalidade e uma implantação que um indivíduo pode realmente possuir.

## Conclusão

Este benchmark não produz um vencedor universal único. Ele produz um mapa muito mais interessante.

DeepSeek V4 Flash e Tencent HY3 lideram o consenso de primeira ação sem referência, mas suas rotas testadas são somente texto. O Claude Sonnet 5 continua sendo o líder em ferramenta ideal, com o maior custo de replay observado. O Gemini 3.6 Flash fica em quarto com uma linha perfeita de validade de 100 chamadas e ampla multimodalidade. O GLM-5.2 fica em quinto, lidera em ações ideais exatas e ganha uma grande vantagem de ecossistema com a enxertia Vision NVFP4 liberada pela Baseten. O Kimi K3 chega perto o suficiente do Sonnet no comportamento de despacho para tornar concreta a convergência da fronteira chinesa, embora seja mais lento e não barato a preço de tabela. O MiniMax M3 continua sendo nosso generalista multimodal de valor no estilo Claude com melhor equilíbrio.

O comportamento cauteloso de árvore primeiro do GPT-5.6 exige um teste justo de dois turnos antes que alguém tire uma conclusão ampla de capacidade. Isso não é diplomacia: o GPT-5.6 se sai muito bem em nosso uso empírico em múltiplos passos, e a OpenAI recomenda explicitamente a Responses API sobre o Chat Completions para melhor inteligência e desempenho dos modelos de raciocínio. O resultado de primeira ação identifica uma incompatibilidade de política do harness que vale testar, não um veredito sobre a família de modelos.

A conclusão geopolítica deve ser igualmente precisa. **Os ecossistemas americano e chinês de pesos abertos estão ficando mais próximos**, porque o Laguna XS agora fica em sétimo como planejador de texto de 33B/3B ativos a $0.073, e o Inkling fornece amplitude multimodal. O ecossistema chinês ainda lidera esta tabela específica de planejadores e tem a fronteira multimodal de pesos abertos mais forte. Ao mesmo tempo, **os laboratórios chineses estão fechando a lacuna dos modelos de fronteira**: o Kimi K3 se aproxima da confiabilidade de ações do Sonnet, enquanto GLM, DeepSeek e Tencent tornam o planejamento forte drasticamente mais barato. A excelente linha de quarto lugar do Gemini e o alto consenso de família de ferramentas do Grok mostram que o campo fechado americano não está parado.

Para um sistema hospedado, escolha por modalidade, latência, comportamento de cache e confiabilidade de ferramentas — não por nacionalidade ou por um número de benchmark. Para uma estação de trabalho consumer, a resposta é mais simples: **o Qwen 3.6 27B continua sendo o modelo mais convincente aqui para uma única RTX 5090.** Não é a rota maior nem a de pontuação mais alta. É o modelo cuja capacidade, modalidade, posse e requisitos de hardware se encontram em uma máquina que as pessoas podem realmente colocar debaixo da mesa.

## Resultados brutos

Os diretórios de resultados commitados são:

```text
test/llm/results/2026-08-02-gpt56-luna-full_chrome_openai_gpt-5.6-luna-pro
test/llm/results/2026-08-02-minimax-m3-full_chrome_minimax_minimax-m3
test/llm/results/2026-08-02-claude-sonnet5-full_chrome_anthropic_claude-sonnet-5
test/llm/results/2026-08-02-glm52-full_chrome_z-ai_glm-5.2
test/llm/results/2026-08-02-deepseek-v4-flash-full_chrome_deepseek_deepseek-v4-flash-0731
test/llm/results/2026-08-02-inkling-small-full_chrome_thinkingmachines_inkling-small
test/llm/results/2026-08-02-qwen36-27b-full_chrome_qwen_qwen3.6-27b
test/llm/results/2026-08-02-kimi-k3-full_chrome_moonshotai_kimi-k3
test/llm/results/2026-08-02-gpt56-terra-full_chrome_openai_gpt-5.6-terra-pro
test/llm/results/2026-08-02-tencent-hy3-full_chrome_tencent_hy3
test/llm/results/2026-08-02-laguna-xs-full-7182_chrome_poolside_laguna-xs-2.1
test/llm/results/2026-08-02-grok45-full-7182_chrome_x-ai_grok-4.5
test/llm/results/2026-08-02-gemini36-flash-full-7182_chrome_google_gemini-3.6-flash
```

O ranking derivado sem referência, os totais de tokens, os percentis de latência e as somas de custo estão salvos em:

```text
test/llm/results/2026-08-02-full-suite-consensus.json
```

Nenhum corpo de requisição nem chave de API é armazenado nesses arquivos.

Tags: #OpenWeights #OpenRouter #DeepSeekV4 #TencentHY3 #GLM52 #KimiK3 #MiniMaxM3 #ClaudeSonnet5 #GPT56 #Gemini36 #Grok45 #Poolside #LagunaXS #Inkling #Qwen36 #RTX5090 #ToolCalling #BrowserAgent #WebBrain
