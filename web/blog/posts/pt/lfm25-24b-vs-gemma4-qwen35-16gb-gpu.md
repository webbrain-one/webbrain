---
title: >
  Apenas 2.45B ativos: LFM 2.5 24B vs Gemma 4, Qwen 3.5 e Ternary Bonsai 2 para uma GPU de 16 GB
slug: lfm25-24b-vs-gemma4-qwen35-16gb-gpu
sortOrder: -470
date: 2026-11-15
readTime: 9 min read
description: >
  Testamos LFM 2.5 24B, Gemma 4 26B, Qwen 3.5 9B e Ternary Bonsai 2 27B em 100 casos congelados do planejador de navegador, comparando escolhas de ferramentas, raciocínio e visão.
excerpt: >
  O pequeno caminho ativo da Liquid chega perto dos planejadores consolidados, mas o Ternary Bonsai 2 muda nossa recomendação: 77% de concordância com o Sonnet e 17 ações exatas de um modelo de linguagem de aproximadamente 6 GB.
cardTitle: >
  GPU de 16 GB: LFM 2.5, Gemma, Qwen e Bonsai 2
titleTag: >
  Apenas 2.45B ativos: LFM 2.5 24B vs Gemma 4, Qwen 3.5 e Ternary Bonsai 2 para uma GPU de 16 GB - Blog do WebBrain
ogTitle: >
  LFM 2.5 24B vs Gemma, Qwen e Ternary Bonsai 2 para uma GPU de 16 GB
ogDescription: >
  Solicitações congeladas idênticas, 100 casos por modelo. O Bonsai lidera em concordância com o Sonnet e em ações exatas; o Qwen 3.5 lidera na seleção da ferramenta esperada por um caso. Raciocínio, visão e memória são considerados separadamente.
twitterTitle: >
  LFM 2.5 vs Gemma, Qwen e Ternary Bonsai 2 para uma GPU de 16 GB
twitterDescription: >
  Repetimos 100 solicitações congeladas por modelo. O Ternary Bonsai 2 atinge 77% de concordância com o Sonnet e 17 ações exatas, mudando nossa recomendação para GPU de 16 GB.
keywords:
  - LFM 2.5 24B-A2B
  - Liquid AI
  - Gemma 4 26B-A4B
  - Qwen 3.5 9B
  - Ternary Bonsai 2 27B
  - Qwen 3.8 27B
  - Prism ML
  - OpenBonsai
  - ternary quantization
  - 16 GB GPU
  - RTX 4060 Ti 16 GB
  - RTX 5060 Ti 16 GB
  - local LLM
  - browser agent benchmark
  - tool calling
  - thinking mode
  - WebBrain
tags:
  - LFM 2.5 24B-A2B
  - Liquid AI
  - Gemma 4 26B-A4B
  - Qwen 3.5 9B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

A Liquid AI continua nos dando razões interessantes para revisar os modelos locais. Seus pequenos modelos LFM 3 demonstraram capacidades impressionantes para o tamanho: em nossa [comparação do dia de lançamento](/blog/lfm3-vl-2b-vs-webbrain-compass-vld), o LFM3-VL-2B venceu seis dos nove conjuntos gerais de visão e texto contra nosso modelo Compass baseado em MiniCPM.

Mas e quanto ao maior modelo da Liquid, lançado um pouco antes?

**O LFM 2.5 24B-A2B armazena 24 bilhões de parâmetros ativando aproximadamente 2.45 bilhões por token.** Isso o torna um desafiante interessante para hardware de consumidor. Testamos contra dois candidatos consolidados do WebBrain—**Gemma 4 26B-A4B e Qwen 3.5 9B**—usando nosso benchmark original congelado do planejador de navegador.

Para quem tem uma GPU de 16 GB, o modelo mais novo merece substituir esses favoritos antigos? Vamos ver como se saem.

Também adicionamos um quarto candidato: o **Ternary Bonsai 2 27B da Prism ML**, uma versão fortemente quantizada do **Qwen3.8-27B**, um dos modelos de pesos abertos mais fortes que já avaliamos para trabalho no navegador. O Qwen3.8 já estabeleceu uma forte [referência local de visão no navegador](/blog/tiny-vision-models-qwen38-reference); o Bonsai pergunta quanto da utilidade desse modelo sobrevive a uma compressão de pesos muito mais agressiva.

A compressão ternária também é o tema do nosso [trabalho OpenBonsai](/blog/openbonsai-open-source-ternary-quantization), que desenvolve um pipeline aberto para comprimir modelos e fine-tunes especializados. O checkpoint testado aqui é o modelo Bonsai 2 lançado pela Prism ML.

## Qual GPU de 16 GB?

Isso inclui a **RTX 4060 Ti 16 GB** e a **RTX 5060 Ti 16 GB**, junto com a **RTX 4070 Ti SUPER, RTX 4080, RTX 4080 SUPER, RTX 5070 Ti e RTX 5080**.

Confira a configuração exata: as RTX 4060 e RTX 5060 comuns têm 8 GB, e ambos os modelos Ti também têm versões de 8 GB. [Especificações da NVIDIA](https://www.nvidia.com/en-us/geforce/graphics-cards/compare/)

Nossa comparação diz respeito à seleção de modelos para esse orçamento de memória. Não medimos esses modelos em todos aqueles cartões.

## Quatro modelos, dois caminhos para uma implantação menor

| Modelo | Arquitetura | Parâmetros ativos por token | Entrada de captura de tela |
| --- | --- | ---: | --- |
| Qwen 3.5 9B | **Dense** | Aproximadamente 9B | Sim |
| Gemma 4 26B-A4B | MoE | Aproximadamente 3.8B | Sim |
| LFM 2.5 24B-A2B | MoE | Aproximadamente 2.45B | **Não—somente texto** |
| Ternary Bonsai 2 27B | **Dense, pesos ternários** | Aproximadamente 27B | Sim, com o projetor de visão |

O Qwen 3.5 9B e o Bonsai 2 27B são **modelos densos**. A Gemma e a Liquid ativam um subconjunto de seus parâmetros armazenados para cada token. Suas contagens ativas menores reduzem o cálculo, enquanto a pegada completa de pesos ainda importa para a implantação. Consulte os model cards oficiais do [Qwen](https://huggingface.co/Qwen/Qwen3.5-9B), da [Gemma](https://huggingface.co/google/gemma-4-26B-A4B-it), da [Liquid](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B) e do [Bonsai](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf).

Os dois caminhos ativos menores e a compressão agressiva do Bonsai abordam custos diferentes. O Bonsai ainda calcula por meio de um modelo de linguagem denso da classe 27B; os pesos ternários reduzem sua pegada armazenada. Seu **arquivo de modelo de linguagem PTQ1_0 tem aproximadamente 5.95 GB**, com um **projetor de visão Q8 de 0.63 GB** opcional. Esses são tamanhos de componentes, e não medições totais de VRAM. [Detalhes do modelo e empacotamento do Bonsai](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf)

Qwen 3.5 e Gemma são os pontos de referência mais antigos aqui. Liquid e Bonsai são os desafiadores mais recentes, mas a data de lançamento por si só diz pouco sobre a confiabilidade das ferramentas do navegador.

## O mesmo teste congelado

Reutilizamos os resultados de 23 de maio arquivados do Qwen e da Gemma e executamos Liquid e Bonsai através **das exatas mesmas 100 solicitações salvas**:

- O mesmo prompt de sistema e **41 definições de ferramenta**.
- As mesmas mensagens de usuário por caso e o mesmo contexto de página.
- Temperatura **0.15** e um orçamento de saída de **4,096 tokens**.
- Somente o modelo solicitado mudou.

Verificamos todos os 200 corpos de solicitação históricos do Qwen/Gemma contra a referência arquivada antes de executar os novos candidatos. Repetir essas solicitações salvas também evita mudanças introduzidas pelo construtor de mensagens de hoje.

A Liquid rodou localmente via llama.cpp usando **UD-Q4_K_XL**, com raciocínio ativado. Todas as 100 solicitações tiveram sucesso. Toda resposta continha evidência de raciocínio, e nenhuma atingiu o limite de saída.

O Bonsai rodou localmente usando **PTQ1_0**, com **contexto de 32,768 por slot** e seu modo de raciocínio normal ativado. Mantivemos os 22 primeiros casos bem-sucedidos ao passar para **quatro solicitações simultâneas** para os 78 restantes. Duas tentativas de transporte falharam—uma interrompida por uma reinicialização do servidor, outra atingindo o limite de espera HTTP—foram arquivadas e repetidas com solicitações idênticas. O conjunto final pontuado contém **100 respostas bem-sucedidas**, todas com evidência de raciocínio e nenhuma cortada pelo orçamento de saída. As novas tentativas não alteraram prompt, definição de ferramenta, temperatura ou limite de tokens.

Os modelos históricos mantêm suas condições originais de serviço. Backends, quantizações, templates e hardware diferem, e suas configurações de raciocínio não foram totalmente registradas. Por isso deixamos os tempos de resposta de fora desta comparação.

## Os resultados

Todas as contagens abaixo são de 100.

| Modelo | Chamadas de ferramenta emitidas | Concordância com o Sonnet | Ferramenta esperada selecionada | Ferramenta + argumentos exatos |
| --- | ---: | ---: | ---: | ---: |
| **Qwen 3.5 9B** | 90 | 70 | **35** | 15 |
| **Gemma 4 26B-A4B** | 87 | 71 | 30 | 13 |
| **LFM 2.5 24B-A2B** | 95 | 69 | 28 | 6 |
| **Ternary Bonsai 2 27B** | **96** | **77** | 34 | **17** |

O Bonsai emite mais primeiras chamadas: **96 chamadas nativas, todas as 96 válidas pelo schema**. A Liquid emite **95 primeiras chamadas nativas**, das quais **94 satisfazem os schemas anunciados**. Nenhum modelo novo exigiu fallback de análise de conteúdo.

A concordância geral com o Sonnet da Liquid fica perto dos modelos consolidados: **69 contra 70 do Qwen e 71 da Gemma**. O Bonsai chega a **77**, o mais alto nesta execução de quatro modelos. São execuções únicas, então pequenas lacunas não devem ser tratadas como um ranking geral confiável.

Há um detalhe especialmente útil por trás dessas pontuações. Nos **92 casos em que o Sonnet de fato chamou uma ferramenta**, o Bonsai corresponde à escolha de ferramenta **73 vezes**, contra **65** tanto da Liquid quanto da Gemma e **64** do Qwen. A vantagem do Bonsai portanto também aparece quando excluímos as respostas compartilhadas sem ferramenta. A vantagem geral de dois pontos da Gemma sobre a Liquid vem de respostas compartilhadas adicionais sem ferramenta.

**A Liquid é competitiva com as referências mais antigas na escolha ampla de ferramentas.** Contra as ações ideais escritas separadamente, **o Qwen lidera a seleção da ferramenta esperada, 35 contra 34 do Bonsai**, enquanto **o Bonsai lidera as correspondências exatas de ferramenta e argumentos, 17 contra 15 do Qwen**. Nenhum modelo vence em todas as colunas.

São medições da ação inicial. Nenhuma ferramenta de navegador foi executada, então a tabela não mede tarefas concluídas.

## Por que seis correspondências exatas precisam de contexto

A **pontuação de ações exatas de 6/100 da Liquid** é seu resultado mais fraco, mas a correspondência exata é deliberadamente literal.

Por exemplo, no caso de navegação do YouTube, a Liquid retornou:

```text
https://www.youtube.com
```

A referência esperava:

```text
https://www.youtube.com/
```

Isso conta como divergência estrita, embora ambos os endereços normalmente alcançassem a mesma página.

Outras diferenças são substantivas. No caso de gerenciamento de extensões do Firefox, a Liquid gerou **`https://about:addons`** em vez de **`about:addons`**. Sua única violação de schema foi `press_keys({key: "m"})`, fora do enum de teclas anunciado.

A pontuação exata combina, portanto, diferenças de grafia inofensivas com defeitos reais de argumentos. Mantemos ambas nos resultados em vez de tratar toda divergência como igualmente consequente.

A Liquid também escolheu `get_accessibility_tree` **51 vezes**, correspondendo exatamente à contagem da Gemma; o Bonsai o escolheu **47 vezes** e o Qwen **39 vezes**. Essa preferência por inspecionar primeiro ajuda a explicar por que emitir mais chamadas de ferramenta não produz automaticamente mais correspondências de ação ideal.

## O Bonsai muda a recomendação

O checkpoint ternário lidera duas métricas úteis ao mesmo tempo: **77/100 de concordância com o Sonnet e 17/100 de ações exatas**. Suas **34 correspondências de ferramenta esperada** também ficam a apenas um caso do Qwen 3.5 9B. Esses resultados o tornam o candidato de planejamento geral mais forte nesta execução de quatro modelos, embora a lacuna estreita em ações exatas ainda mereça cuidado.

Algumas de suas vitórias são concretas. No caso de gerenciamento de extensões do Firefox, o Bonsai seleciona o esperado **`about:addons`**. No caso de busca de cafeteria, ele constrói a URL de busca do Google esperada com a consulta já incluída; Qwen e Gemma primeiro navegam até a página inicial do Google.

É um resultado encorajador para um modelo denso 27B fortemente quantizado. Medir a própria perda de compressão exigiria uma linha de base separada de Qwen3.8-27B não comprimida com o mesmo protocolo. Exercitamos o planejamento de texto aqui; a qualidade preservada de capturas de tela também exigiria sua própria avaliação.

A compatibilidade de runtime importa. Nossa execução **PTQ1_0** usa a compilação correspondente do llama.cpp com suporte ternário. Siga as [instruções de empacotamento e runtime da Prism ML](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf) ao escolher um arquivo e um servidor.

## O raciocínio é obrigatório—e o WebBrain recomenda de qualquer forma

O LFM 2.5 24B-A2B é um **modelo somente de raciocínio**. Seu template inicia a geração com `<think>`; o raciocínio faz parte de sua operação normal. [Model card da Liquid](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B)

Uma contagem pequena de parâmetros ativos não remove o trabalho de gerar tokens de raciocínio. O MoE reduz o cálculo por token, enquanto o raciocínio adiciona tokens antes da ação final.

O WebBrain recomenda o modo de raciocínio para automação de navegador de qualquer forma, então o comportamento da Liquid se alinha ao nosso uso recomendado. A distinção é que o raciocínio é obrigatório neste checkpoint.

Nesta execução, o orçamento de 4,096 tokens acomodou seu raciocínio e respostas sem corte.

O Bonsai também raciocina por padrão, e todas as suas 100 respostas pontuadas contêm evidência de raciocínio. Suas respostas couberam no mesmo orçamento de tokens de saída depois que as duas falhas de transporte foram repetidas.

## A maior desvantagem: a Liquid não enxerga

**O LFM 2.5 24B-A2B é somente texto.**

Ele pode usar o texto da página, as árvores de acessibilidade e os resultados das ferramentas do navegador. Isso cobre uma quantidade substancial da automação de navegador. Mas não pode inspecionar diretamente uma captura de tela quando a evidência útil é um ícone sem rótulo, um canvas, um gráfico ou um estado visual ausente da árvore de acessibilidade.

Qwen e Gemma mantêm essa capacidade. O Bonsai também aceita entrada de imagem por meio de seu projetor de visão opcional, embora esta execução congelada do planejador não contenha capturas de tela.

Você pode parear a Liquid com um modelo de visão separado, mas isso adiciona outro componente e outro requisito de memória. Para quem quer um único modelo local cobrindo planejamento e capturas de tela, essa é uma desvantagem substancial.

## O que rodaríamos em um cartão de 16 GB

**O Ternary Bonsai 2 27B é agora nosso primeiro candidato de planejamento quando há um runtime ternário compatível disponível.** Ele lidera a concordância com o Sonnet e as ações exatas nesta comparação, com um arquivo de modelo de linguagem de aproximadamente 5.95 GB. Seu componente de visão opcional também mantém possível uma configuração de modelo único, sujeito a avaliar esse caminho no backend escolhido.

**O Qwen 3.5 9B continua sendo uma linha de base convencional útil.** Ele lidera a seleção da ferramenta esperada por um caso, aceita capturas de tela e chega perto do Bonsai em ações exatas. Ainda é um ponto de partida razoável se o caminho especializado de serviço ternário adicionar trabalho de configuração indesejado.

**A Gemma 4 26B-A4B continua uma alternativa próxima**, especialmente se já funciona bem com a quantização e o contexto escolhidos. Verifique o requisito completo de memória: alguns pacotes de 4 bits mais o projetor de visão excedem o orçamento disponível antes das alocações de contexto. [Arquivos de quantização da Gemma](https://huggingface.co/unsloth/gemma-4-26B-A4B-it-GGUF/tree/main)

**O LFM 2.5 24B-A2B merece consideração para fluxos de trabalho de navegador baseados em texto.** Ele iguala a concordância de nomes de ferramentas da Gemma nos casos com ferramenta do Sonnet e produz chamadas nativas de forma consistente. Seu caminho ativo extremamente pequeno é interessante, mas os resultados mais fracos em ações exatas e a visão ausente o impedem de se tornar nossa substituição padrão.

O maior LFM 2.5 da Liquid chega perto dos players consolidados na escolha ampla de ferramentas. A adição que mais muda nossa lista final é o Bonsai: uma versão fortemente quantizada de um modelo de pesos abertos forte, com o melhor resultado geral de planejamento aqui e uma pegada de pesos adequada a testes adicionais em uma GPU de 16 GB.

Baixe os [dados da comparação de quatro modelos](/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu/comparison.json). O [diretório de evidências do benchmark](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-11-15-16gb-frozen-comparison-bonsai2) contém o relatório, hashes das solicitações, referências de rubrica arquivadas e comandos de reprodução.
