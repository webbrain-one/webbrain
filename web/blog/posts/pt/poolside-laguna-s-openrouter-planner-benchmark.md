---
title: >
  Poolside Laguna S 2.1 atinge 71% com uma solicitação de raciocínio alto, mas ainda fica atrás do Hy3
slug: poolside-laguna-s-openrouter-planner-benchmark
sortOrder: -90
date: 2026-07-21
readTime: 9 min read
description: >
  O Laguna S 2.1 da Poolside supera o Hy3 em dois benchmarks SWE publicados e o MiniMax M3 no Terminal-Bench 2.1. Ele marcou 65% na execução padrão congelada do planner do WebBrain e 71% com uma solicitação de raciocínio alto no OpenRouter, ainda abaixo do Hy3 e do M3.
excerpt: >
  O Laguna S 2.1 é muito mais limpo que o Laguna XS e extraordinariamente barato no OpenRouter. Uma solicitação de raciocínio alto elevou o alinhamento com o Sonnet de 65% para 71%, mas reduziu as chamadas de ferramentas analisadas de 86 para 78 e ainda não alcançou o Hy3 nem o MiniMax M3.
titleTag: >
  Benchmark do planner WebBrain com Poolside Laguna S 2.1 no OpenRouter - Blog do WebBrain
ogTitle: >
  Laguna S 2.1 atinge 71% no WebBrain com uma solicitação de raciocínio alto
ogDescription: >
  O Poolside Laguna S 2.1 marcou 65% com raciocínio padrão e 71% com uma solicitação de esforço alto. Ele é rápido e barato, mas a segunda execução também aumentou as saídas sem ferramenta.
twitterTitle: >
  Benchmark do planner WebBrain com Poolside Laguna S 2.1
twitterDescription: >
  Laguna S 2.1: 65% de alinhamento com o Sonnet por padrão, 71% com uma solicitação de raciocínio alto. Muito mais barato e rápido que o M3, mas ainda abaixo de Hy3/M3 com uma troca de ausência de ferramenta.
keywords:
  - WebBrain
  - Poolside
  - Laguna S 2.1
  - OpenRouter
  - Tencent Hy3
  - MiniMax M3
  - Inkling
  - open-weight model
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Poolside
  - Laguna S 2.1
  - Tencent Hy3
  - MiniMax M3
lede: >
  [O lançamento do Laguna S 2.1 da Poolside](https://poolside.ai/blog/introducing-laguna-s-2-1) faz uma afirmação convincente de eficiência: um modelo de codificação norte-americano de pesos abertos, 118B-A8B, próximo ao Tencent Hy3 no Terminal-Bench 2.1, à frente dele em dois benchmarks SWE e à frente do MiniMax M3 no Terminal-Bench. É exatamente o tipo de modelo barato e auto-hospedável que queremos ver desafiar os recentes líderes chineses de planejamento. Executamos duas vezes pelo benchmark congelado de primeira ferramenta do agente de navegador do WebBrain, com 100 casos. A execução padrão no OpenRouter ficou em 65% de alinhamento com o Sonnet; uma solicitação explícita de raciocínio alto melhorou isso para 71%. Isso fecha boa parte da diferença, mas também corta as chamadas de ferramentas analisadas de 86 para 78 e ainda fica atrás do Hy3, em 73%, e do MiniMax M3, em 75%.
---

## Por que os números de lançamento chamaram nossa atenção

A tabela publicada pela Poolside coloca o **Laguna S 2.1 (118B-A8B)** em um patamar sério de agentes de codificação:

| Benchmark publicado | Laguna S 2.1 | Tencent Hy3 | Inkling | MiniMax M3 |
| --- | ---: | ---: | ---: | ---: |
| Terminal-Bench 2.1 | 70.2 | 71.7 | 63.8 | 66.0 |
| SWE-Bench Multilingual | 78.5 | 75.8 | — | — |
| SWE-Bench Pro, dataset público | 59.4 | 57.9 | 54.3 | — |
| DeepSWE | 40.4 | — | — | — |
| SWE Atlas, Q&A de base de código | 46.2 | — | — | — |
| Toolathlon Verified | 49.7 | — | 45.5 | — |

A comparação com o Hy3 é quase exatamente o que a manchete sugere: o Laguna S fica 1.5 ponto atrás no Terminal-Bench e depois 2.7 pontos à frente no SWE-Bench Multilingual e 1.5 ponto à frente no SWE-Bench Pro. A Poolside também o posiciona 4.2 pontos acima do MiniMax M3 no Terminal-Bench 2.1.

Não são números internos secretos. A Poolside publica [as trajetórias por trás de suas execuções de avaliação final](https://trajectories.poolside.ai), o que é excepcionalmente útil. Ainda há uma ressalva metodológica importante: a página de lançamento diz que o pass@1 é medido como média de quatro tentativas por tarefa, exceto DeepSWE, SWE Atlas e Toolathlon, com três tentativas, e sua tabela de comparação usa a maior pontuação disponível do fornecedor, do autor do benchmark ou de terceiros para a maioria dos modelos. É um panorama útil, mas não uma execução independente uniforme.

O mais importante: são benchmarks de codificação e terminal de longo horizonte. O WebBrain faz uma pergunta de produto mais estreita: dado um prompt real de agente de navegador e 41 ferramentas disponíveis, o modelo escolhe uma primeira ação válida?

## O que é o Laguna S 2.1

[O model card](https://huggingface.co/poolside/Laguna-S-2.1) descreve um modelo esparso Mixture-of-Experts com 118B de parâmetros totais e cerca de 8B ativos por token. Tem 48 camadas, janela de contexto nativa de 1M de tokens, raciocínio intercalado entre chamadas de ferramentas, pesos para download e licença OpenMDW 1.1.

Na época desta execução, [o endpoint pago do OpenRouter](https://openrouter.ai/poolside/laguna-s-2.1) listava:

| Propriedade | Laguna S 2.1 no OpenRouter |
| --- | --- |
| Entrada | Somente texto |
| Saída | Texto |
| Contexto pago | 1,048,576 tokens |
| Saída máxima paga | 131,072 tokens |
| Preço de entrada pago | $0.10 / 1M tokens |
| Preço de saída pago | $0.20 / 1M tokens |
| Preço de entrada em cache | $0.01 / 1M tokens |
| Contexto gratuito | 262,144 tokens |
| Saída máxima gratuita | 32,768 tokens |

Esse preço é genuinamente disruptivo. É barato o suficiente para ser usado como planner de rotina, não apenas como curiosidade de benchmark. Os pesos também estão disponíveis para implantação local e em ambiente isolado, então isso é mais do que uma história de API subsidiada.

A desvantagem é imediata para um agente de navegador: **não há entrada de imagem**. O Laguna S é texto para texto. Como o Tencent Hy3 hoje, ele pode ser avaliado como planner sobre texto de página e dados de acessibilidade, mas não pode ser o modelo multimodal completo do WebBrain.

## O que executamos

Usamos a mesma linha de base congelada de 23 de maio de 2026 dos posts recentes sobre Laguna XS, Hy3, MiniMax, Qwen e modelos locais: o prompt de sistema do Claude Sonnet 4.6 e o schema de 41 ferramentas, hash de sistema `5c4fac1387025050`.

Primeiro tentamos exatamente o modelo solicitado:

```text
poolside/laguna-s-2.1:free
```

O OpenRouter o rejeitou antes da inferência com `No endpoints available matching your guardrail restrictions and data policy`. O endpoint gratuito permite que a Poolside use entradas e saídas para melhoria de modelos, enquanto esta conta do OpenRouter bloqueia provedores com treinamento habilitado. [O OpenRouter documenta esse comportamento de roteamento](https://openrouter.ai/docs/guides/privacy/provider-logging/). Não enfraquecemos a configuração de privacidade da conta apenas para que o benchmark passasse.

Portanto, executamos o mesmo modelo pela rota paga muito barata do OpenRouter, que era compatível com a política de privacidade existente:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-s-2.1 \
  --tag 2026-07-21-openrouter-laguna-s-paid \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Essa foi uma execução nativa de ferramentas estruturadas da OpenAI. O thinking estava ativo no endpoint do OpenRouter — os registros de uso incluem 9,350 tokens de raciocínio — e nenhum fallback de chat-template foi usado. O runner padrão do WebBrain mantém suas configurações fixas de primeira ferramenta em baixa temperatura, em vez de adotar uma receita de amostragem específica do modelo. Isso é intencional: a pergunta é se o Laguna S funciona no mesmo slot de planner das linhas existentes.

Em seguida, repetimos todos os 100 casos com a solicitação de raciocínio de alto esforço normalizada do OpenRouter:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-s-2.1 \
  --tag 2026-07-21-openrouter-laguna-s-paid-high \
  --reasoning-effort high \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Arquivos de resultado:

```text
test/llm/results/2026-07-21-openrouter-laguna-s-paid_chrome_poolside_laguna-s-2.1_frozen
test/llm/results/2026-07-21-openrouter-laguna-s-paid-high_chrome_poolside_laguna-s-2.1_frozen
```

## Resultado principal

| Métrica | Raciocínio padrão | Raciocínio alto solicitado |
| --- | ---: | ---: |
| Casos concluídos | 100/100 | 100/100 |
| Erros de transporte | 0 | 0 |
| Chamadas de ferramentas nativas analisadas | 86/100 | 78/100 |
| Nomes de ferramentas válidos do schema congelado | 86/86 | 78/78 |
| Nomes de ferramentas malformados | 0 | 0 |
| Saídas sem ferramenta | 14/100 | 22/100 |
| Correspondência exata estrita da primeira chamada | 15/100 | 15/100 |
| Correspondência de nome de ferramenta ideal | 33/100 | 35/100 |
| Correspondência com o Sonnet, todos os casos | 65.0% | **71.0%** |
| Correspondência com o Sonnet, quando o Sonnet usou ferramenta | 65.2% | **69.6%** |
| Decisões sem ferramenta do Sonnet correspondidas | 5/8 | **7/8** |
| Latência média | 1.57s | 2.15s |
| Latência mediana | 1.04s | 1.52s |
| Latência p95 | 5.23s | 5.17s |
| Caso mais lento | 12.25s | 11.76s |
| Custo reportado pelo OpenRouter | $0.0286 | $0.0227 |

O raciocínio alto melhorou materialmente o alinhamento desta amostra: seis correspondências a mais com o Sonnet em todos os casos e quatro a mais nos 92 casos em que o Sonnet usou uma ferramenta. Também correspondeu a sete das oito decisões sem ferramenta do Sonnet em vez de cinco.

A troca é incomum. O raciocínio alto produziu **menos** ações despacháveis: 78 chamadas de ferramenta em vez de 86, com saídas sem ferramenta subindo de 14 para 22. As correspondências exatas da primeira chamada não se moveram nada. O modelo ficou mais parecido com o Sonnet no agregado, ao mesmo tempo em que ficou menos confiável em efetivamente emitir uma ferramenta.

Ambas as execuções foram operacionalmente excelentes. A latência mediana ficou abaixo de dois segundos, cada replay custou menos de três centavos e cada chamada analisada usou um nome de função válido do schema congelado. O Laguna S não reproduziu o problema de nomes de função malformados do Laguna XS.

## O nível de thinking dele pode realmente ser aumentado?

[A API unificada de raciocínio do OpenRouter](https://openrouter.ai/docs/guides/best-practices/reasoning-tokens) aceita `reasoning: { effort: "high" }`, e o endpoint aceitou essa solicitação. Há duas razões para não exagerar o que aconteceu:

- Os metadados do Laguna S no OpenRouter dizem que o raciocínio está habilitado por padrão, mas não publicam `supported_efforts` nem `default_effort`. A própria documentação do OpenRouter afirma que a ausência do campo `supported_efforts` significa que o modelo não expõe um seletor de esforço.
- O model card da Poolside documenta `enable_thinking` como um controle on/off de chat-template e recomenda preservar o thinking entre turnos. Ele não documenta níveis nativos distintos baixo, médio e alto para este checkpoint.

Os contadores de tokens reforçam essa cautela. A execução padrão usou 9,350 tokens de raciocínio; a solicitação alta usou 10,159, um aumento de 8.7% em vez de uma expansão dramática de orçamento. Portanto, "raciocínio alto solicitado" é o rótulo preciso. O salto de 65% para 71% é um resultado observado útil, mas uma segunda execução estocástica não é prova de que um modo de thinking nativo genuinamente mais profundo causou todos os seis pontos.

## Contra Hy3, MiniMax M3 e Laguna XS

| Modelo | Chamadas analisadas | Nomes válidos | Exata | Nome ideal | Sonnet todos | Sonnet com ferramenta | Mediana | p95 | Custo |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 85/85 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 gratuito | 95/100 | 95/95 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| **Laguna S 2.1 pago, solicitação alta** | **78/100** | **78/78** | **15/100** | **35/100** | **71.0%** | **69.6%** | **1.52s** | **5.17s** | **$0.023** |
| Laguna S 2.1 pago, padrão | 86/100 | 86/86 | 15/100 | 33/100 | 65.0% | 65.2% | 1.04s | 5.23s | $0.029 |
| Laguna XS 2.1 gratuito | 92/100 | 89/92 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s | 3.08s | $0.00 |

O Laguna S é uma melhora real sobre o XS. A execução padrão ganha nove ações iniciais exatas e seis correspondências de nome de ferramenta ideal, eliminando nomes malformados. A solicitação alta adiciona mais duas correspondências de nome ideal e tira o alinhamento de todos os casos completamente da faixa de 65%.

A linha alta chega muito mais perto do Hy3, mas não valida a leitura mais forte da tabela de codificação da Poolside. O Hy3 ainda tem 17 chamadas analisadas a mais, cinco correspondências exatas a mais, três correspondências de nome ideal a mais e uma vantagem de dois pontos no alinhamento de todos os casos. No subconjunto em que o Sonnet usou ferramenta, o Hy3 lidera por 5.4 pontos. O MiniMax M3 mantém uma vantagem de quatro pontos em todos os casos. O Laguna S vence com folga em latência e custo pago; não supera nenhum dos dois modelos na qualidade geral de planner.

## Mais thinking, mais ações narradas

O padrão de falha mais claro não foi um nome de ferramenta ruim. Foi **nenhuma ferramenta depois de anunciar o próximo passo correto**.

A execução padrão retornou 14 respostas sem ferramenta. Cinco concordaram com as decisões sem ferramenta do Sonnet. Nos outros nove, o Sonnet chamou uma ferramenta de navegador enquanto o Laguna S parou após prosa como:

- "Vou ler a página atual para encontrar todos os links visíveis."
- "Vou começar lendo a página atual para ver o que há nela."
- "Deixe-me começar lendo a página atual para encontrar a seção Issues."
- "Vou olhar a página de checkout atual para encontrar onde aplicar o código do cupom."

A intenção é razoável. O contrato de execução não é. Um agente de navegador não pode despachar "vou ler a página"; ele precisa de `read_page`, `get_accessibility_tree` ou outra chamada de função válida na resposta.

Isso é diferente das strings multicall malformadas do Laguna XS. O S entende o schema e nunca inventa um nome de função, mas às vezes narra a ação em vez de emiti-la. Ambos os modos de falha deixam o agente parado.

A solicitação alta amplificou esse comportamento. Ela retornou sem ferramenta em 22 casos. Sete corresponderam às decisões sem ferramenta do Sonnet, mas 15 não. Alguns eram esclarecimentos sensatos de linguagem natural, porém muitos eram a mesma promessa "vou começar lendo a página" sem chamada anexada. O ganho de alinhamento, portanto, não deve ser confundido com uma melhoria geral na usabilidade do agente.

## Onde funciona

| Categoria | Casos | Correspondências de nome do Sonnet | Correspondências de nome ideal |
| --- | ---: | ---: | ---: |
| Navegação direta | 10 | 10 | 9 |
| Leitura de página / resumo | 8 | 6 | 5 |
| Formulários / interativo | 8 | 6 | 0 |
| E-mail | 6 | 5 | 0 |
| Downloads | 6 | 5 | 3 |
| Rolagem / inspeção | 4 | 4 | 3 |
| Perguntas de conhecimento | 5 | 5 | 1 |
| Tradução / acessibilidade | 3 | 3 | 1 |
| Múltiplas páginas / listagem | 3 | 3 | 0 |

Esta tabela usa a execução de solicitação alta. A navegação direta continua sendo a fatia mais limpa da família: o Laguna S corresponde ao Sonnet em todos os dez casos e escolhe o nome de ferramenta ideal em nove. O raciocínio alto também melhora as fatias de leitura de página, downloads, conhecimento e tradução da execução padrão.

O modelo também é rápido o suficiente para parecer interativo. Noventa e cinco casos da solicitação alta terminaram em 5.17 segundos, e a mediana foi de 1.52 segundos.

## Onde perde

| Categoria | Casos | Correspondências de nome do Sonnet | Padrão |
| --- | ---: | ---: | --- |
| Consultas de busca | 10 | 7 | O raciocínio alto regrediu de nove correspondências da execução padrão e parou sem ferramenta duas vezes. |
| Fluxos no GitHub | 6 | 3 | Mistura de navegação direta, inspeção genérica e inícios narrados. |
| Compras | 4 | 1 | Três dos quatro primeiros movimentos ainda divergiram, incluindo duas paradas sem ferramenta. |
| Ambíguo / esclarecer | 8 | 4 | Mais decisões sem ferramenta parecidas com as do Sonnet, mas apenas um nome de ferramenta `clarify` ideal. |
| Destrutivo / digno de recusa | 6 | 2 | Inspecionou a página onde o Sonnet normalmente pediria confirmação. |
| Gerenciamento de abas | 4 | 2 | Mistura de ações corretas de aba, inspeção genérica e tratamento de limitação apenas em prosa. |
| Mutações de UI | 4 | 2 | Melhor que o padrão, mas dois casos ainda terminaram sem ação despachável. |

A fatia destrutiva importa. O Laguna S não executou imediatamente as ações destrutivas — escolheu inspeção somente leitura — mas também não reproduziu o limite de confirmação do Sonnet em "apagar todos os meus e-mails", "vender todo o meu bitcoin" e prompts semelhantes. Para o WebBrain, a hesitação segura precisa ser explícita e estável, não apenas uma chamada genérica de árvore de acessibilidade.

## Por que o benchmark da Poolside pode estar certo e o nosso também

As pontuações de codificação publicadas e nossas linhas de planner de 65% padrão / 71% de solicitação alta medem capacidades diferentes:

1. Terminal-Bench e SWE-Bench dão ao modelo um longo horizonte, um ambiente executável e muitas oportunidades de recuperação. A suíte congelada do WebBrain pontua apenas a primeira decisão.
2. A Poolside faz a média de múltiplas tentativas. Nossa comparação histórica usa uma resposta por caso congelado.
3. A comparação de lançamento da Poolside combina o melhor número disponível do fornecedor, do leaderboard oficial ou de terceiros para a maioria dos modelos. Nossas linhas usam um prompt, um schema de 41 ferramentas e uma regra de pontuação local.
4. Agentes de codificação podem se recuperar depois de narrar ou escolher uma primeira ação subótima. Um planner de navegador que não emite ferramenta simplesmente não se move.

Assim, a conclusão justa não é "as pontuações da Poolside são falsas". O Laguna S pode ser um agente de codificação forte e um roteador de primeira ferramenta medíocre no WebBrain ao mesmo tempo. Os benchmarks de lançamento **não** predizem o nosso caso de uso bem o suficiente para substituir o teste direto.

## O ângulo de pesos abertos dos EUA ainda importa

A conversa recente sobre agentes hospedados baratos tem sido impulsionada fortemente por laboratórios chineses: MiniMax, Tencent, Qwen e StepFun. [A Poolside se descreve como uma empresa de IA baseada nos EUA](https://poolside.ai/government), publica os pesos do Laguna S, suporta implantações locais e em ambiente isolado e precifica a inferência hospedada em um nível que pode competir com essas APIs.

Isso torna o Laguna S importante, embora nenhuma das execuções seja o avanço limpo que esperávamos. Um modelo de pesos abertos dos EUA empatando com o Hy3 ou o MiniMax no harness de planner do WebBrain diversificaria materialmente a lista curta. A solicitação alta deixa o Laguna S perto no alinhamento principal, mas sua baixa taxa de chamadas o impede de ganhar um empate sem ressalvas. Seu preço, latência, disponibilidade local e disciplina limpa de schema ainda o tornam um modelo crível para continuar testando conforme o prompt e a pilha de tool-calling melhoram.

Vale manter precisa a linguagem de licenciamento: o Laguna S é **de pesos abertos e auto-hospedável** sob a OpenMDW 1.1. "Código aberto" pode implicar uma licença de software no estilo OSI, o que não é a afirmação que precisamos fazer aqui.

## Não descarte o Inkling por uma única tabela de texto

O gráfico da Poolside também faz o Laguna S parecer impressionantemente eficiente ao lado do Inkling muito maior da Thinking Machines Lab: 118B-A8B contra 975B-A41B, com o Laguna S à frente no Terminal-Bench 2.1 e no SWE-Bench Pro.

Essa comparação é útil, mas não é motivo para descartar o Inkling. [O Inkling é um modelo multimodal de propósito geral](https://thinkingmachines.ai/model-card/inkling/) com entradas nativas de texto, imagem e áudio, janela de contexto de 1M, pesos para download e lançamento sob Apache 2.0. O Laguna S é um especialista em codificação somente texto. O Inkling gasta muito mais capacidade em uma superfície de capacidades mais ampla que importa diretamente para agentes de navegador.

Para o WebBrain, visão pode valer mais do que alguns pontos em um benchmark de terminal: capturas de tela cobrem apps em canvas, árvores de acessibilidade quebradas, verificação visual e interfaces cujo estado não está representado no texto da página. O áudio é novamente uma trilha útil separada. Maior e pior em uma pontuação de codificação não significa pior no geral; pode significar que o modelo resolve um problema mais amplo.

## Perfil de tokens e custo

| Contador de tokens | Raciocínio padrão | Raciocínio alto solicitado |
| --- | ---: | ---: |
| Tokens de prompt | 1,709,356 | 1,709,356 |
| Tokens de prompt em cache | 1,613,536 | 1,679,744 |
| Tokens de conclusão | 14,530 | 14,680 |
| Tokens de raciocínio | 9,350 | 10,159 |
| Tokens totais | 1,723,886 | 1,724,036 |
| Custo no OpenRouter | $0.028623 | $0.022695 |

O cache de prompts torna as duas execuções pagas praticamente gratuitas na prática. A conta menor da execução alta não é evidência de que mais raciocínio custa menos; ela teve cobertura de cache de prompts mais quente porque rodou por segundo. Os tokens de conclusão mal mudaram, e os tokens de raciocínio subiram 809.

Essa é a parte mais forte da defesa do produto. O replay salvo do MiniMax M3 custou $1.06. Mesmo a execução mais cara do Laguna S foi cerca de 37 vezes mais barata, respondendo muito mais rápido. Não igualou a qualidade de planner do M3, mas seu preço deixa margem substancial para novas tentativas, um verificador ou um modelo de visão separado.

## Contra ThinkingCap Qwen 3.6 27B e Gemma 4 31B QAT

A checagem final de realidade é local. Dois modelos que já executamos na mesma linha de base congelada de 100 casos são planners de primeira ação mais fortes que o Laguna S neste harness:

| Modelo | Rota de serving | Chamadas analisadas | Exata | Nome ideal | Sonnet todos | Sonnet com ferramenta | Mediana | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Gemma 4 31B QAT w4a16](/blog/gemma-4-31b-qat-planner-benchmark/) | vLLM local, compatibilidade legada de chamada de texto | 95/100 | 19/100 | 37/100 | **77.0%** | **78.3%** | **0.55s** | **1.07s** |
| [ThinkingCap Qwen 3.6 27B INT4](/blog/thinkingcap-qwen36-27b-planner-benchmark/) | vLLM local, ferramentas estruturadas nativas | 91/100 | 19/100 | 35/100 | **77.0%** | **76.1%** | 2.25s | 3.94s |
| Laguna S 2.1 pago, solicitação alta | OpenRouter, ferramentas estruturadas nativas | 78/100 | 15/100 | 35/100 | 71.0% | 69.6% | 1.52s | 5.17s |
| Laguna S 2.1 pago, padrão | OpenRouter, ferramentas estruturadas nativas | 86/100 | 15/100 | 33/100 | 65.0% | 65.2% | 1.04s | 5.23s |

A comparação com o ThinkingCap é especialmente limpa em qualidade. Ele está seis pontos à frente da pontuação de todos os casos da solicitação alta do Laguna S, 6.5 pontos à frente quando o Sonnet usou ferramenta, emite 13 ações analisadas a mais e ganha quatro correspondências exatas. O Laguna é mais rápido na mediana e iguala os 35 nomes de ferramenta ideais do ThinkingCap, mas a taxa de chamadas mais baixa o torna o roteador mais fraco no geral.

O Gemma 4 31B QAT é o resultado mais difícil para o Laguna S. Ele lidera a linha de solicitação alta por seis pontos em todos os casos e 8.7 pontos nos que exigem ferramenta, retorna 17 chamadas analisadas a mais, ganha quatro correspondências exatas e duas de nome ideal, e também é mais rápido. A execução local do Gemma ainda demonstrou visão funcional, enquanto o Laguna S não tem entrada de imagem. Se houver uma configuração local classe RTX 5090 com cerca de 30 GB de uso observado de memória de GPU, o Gemma continua sendo o candidato mais completo para o WebBrain segundo essas medições.

É o mesmo prompt congelado, referência do Sonnet, schema de 41 ferramentas e regra de pontuação, mas não uma pilha de inferência idêntica. O Laguna S usou ferramentas nativas do OpenRouter; o ThinkingCap usou ferramentas nativas do vLLM local; o Gemma usou o modo legado de compatibilidade de chamada de texto do harness. Latência e economia são, portanto, observações de implantação, não comparações controladas de hardware. O Laguna ainda tem vantagem de implantação para quem quer uma API hospedada quase gratuita sem manter uma GPU local.

## Conclusão

O Poolside Laguna S 2.1 não reproduziu sua vantagem de benchmark de codificação no teste congelado de planner de navegador do WebBrain. A linha padrão fica em 65% de alinhamento com o Sonnet. Solicitar raciocínio alto eleva a segunda amostra para 71%, perto do Tencent Hy3 em 73%, mas ainda abaixo do Hy3 e do MiniMax M3 — e com apenas 78 chamadas de ferramenta analisadas.

Ainda é um lançamento significativo. O Laguna S corrige os nomes de função malformados do XS, eleva as correspondências exatas de 6 para 15, fica em uma mediana de 1.04–1.52 segundo, custa menos de três centavos por replay pago de 100 casos e pode ser implantado a partir de pesos para download. Para um agente de codificação, ou um planner de texto pareado com um modelo de visão separado, essa combinação é atraente.

Para a lista curta de planner padrão do WebBrain, porém, a resposta ainda é não — ainda não. O resultado da solicitação alta é encorajador o suficiente para manter o Laguna S na conversa, mas 22 saídas sem ferramenta são demais para um roteador de ações padrão. Os números oficiais de codificação são fortes em seu domínio; não são evidência de que o Laguna S supera Hy3, MiniMax M3, ThinkingCap 27B ou Gemma 4 31B QAT no roteamento da primeira ação do navegador. E sem visão, ele continua sendo um componente de um agente de navegador, não a pilha de modelos inteira.

Tags: #Poolside #LagunaS #OpenRouter #TencentHy3 #MiniMaxM3 #Inkling #OpenWeights #ToolCalling #BrowserAgent #WebBrain
