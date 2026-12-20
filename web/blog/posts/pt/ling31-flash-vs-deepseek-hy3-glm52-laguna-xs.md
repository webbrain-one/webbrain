---
title: Ling 3.1 Flash vs DeepSeek, HY3, GLM-5.2 e Laguna XS: inferência gratuita, retentativas custosas
slug: ling31-flash-vs-deepseek-hy3-glm52-laguna-xs
sortOrder: -330
date: 2026-10-06
readTime: 8 min read
description: O Ling 3.1 Flash conclui 100 casos de planejador fixados com 80.7% de consenso de família de ferramentas, 32.8% de consenso exato, 92 chamadas válidas e custo relatado zero, após extensa recuperação dos limites de taxa da Novita.
excerpt: O Ling lidera o acordo de família de ferramentas e supera as quatro referências somente de texto na contagem de ferramentas ideais, mas fica atrás no consenso de ação exata. Sua rota Novita gratuita exigiu 298 respostas de limite de taxa em toda a campanha de benchmark e diagnóstico.
titleTag: Benchmark de planejador Ling 3.1 Flash vs DeepSeek, HY3, GLM e Laguna XS - Blog do WebBrain
ogTitle: Ling 3.1 Flash no benchmark de planejador somente de texto do WebBrain
ogDescription: Um teste fixado de chamada de ferramentas de nível completo contra DeepSeek V4 Flash, Tencent HY3, GLM-5.2 e Laguna XS 2.1, com cobertura, latência e custo medidos.
twitterTitle: Ling 3.1 Flash vs quatro planejadores de navegador somente de texto
twitterDescription: As mesmas entradas fixadas de planejador, pares históricos e evidências brutas do OpenRouter. O acordo da primeira ação e a validade dos argumentos são medidos separadamente.
keywords:
  - Ling 3.1 Flash
  - inclusionAI
  - DeepSeek V4 Flash
  - Tencent HY3
  - GLM-5.2
  - Poolside Laguna XS 2.1
  - Ling 3.0 Flash VL
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - MiniMax M3
  - OpenRouter
  - browser agent benchmark
  - tool calling
tags:
  - Ling 3.1 Flash
  - inclusionAI
  - DeepSeek V4 Flash
  - Tencent HY3
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**O Ling 3.1 Flash concluiu todos os 100 casos de planejador com custo de inferência relatado zero, mas obter essas respostas foi difícil.** Ele lidera o pool expandido de catorze modelos em **consenso de família de ferramentas com 80.7%**, produz **92 chamadas válidas de schema** e escolhe **42 ferramentas ideais**. Seu **consenso de ação exata de 32.8%** fica atrás das quatro referências somente de texto, e suas solicitações bem-sucedidas têm **mediana de 3.19 segundos**. A primeira passagem retornou apenas 15 respostas; foram necessárias retentativas extensas para concluir. Este é um resultado útil de planejador de texto com uma limitação séria de serving na rota gratuita testada.

## Uma nova rota somente de texto

[O OpenRouter lista o Ling 3.1 Flash](https://openrouter.ai/inclusionai/ling-3.1-flash) como o **MoE híbrido de raciocínio com 560B total / 25B ativo** da inclusionAI, lançado em 2 de outubro. A rota aceita texto e retorna texto, com **262,144 tokens de contexto** e chamada de função nativa. O endpoint Novita capturado em 6 de outubro lista **preços zero de token de entrada e saída**. Ele oferece suporte a `tools` e `tool_choice`, mas não a `response_format`.

Isso o torna um candidato interessante para um planejador de navegador que trabalha a partir de árvores de acessibilidade e texto extraído. Esta rota não pode aceitar capturas de tela. A contagem de 25B ativos descreve o computado por token; o modelo completo de 560B ainda precisa de armazenamento e memória substanciais.

Nossa comparação se concentra nas quatro rotas somente de texto no [benchmark de modelos abertos americano e chinês](/blog/american-chinese-open-model-frontier-gap-benchmark): **DeepSeek V4 Flash 0731, Tencent HY3, GLM-5.2 e Poolside Laguna XS 2.1**. O MiniMax M3 permanece uma referência adicional útil para um agente mais amplo, embora a rota testada também aceite entrada visual. Cada solicitação nesta suíte de planejador contém texto; nenhum modelo recebe captura de tela ou vídeo.

## Reconstruindo o teste equivalente

O ranking principal usa o **checkout de tier completo de agosto `7182c21f`**. Incluímos também os modelos da [nossa comparação do Ling 3.0 Flash VL](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) em uma tabela histórica separada abaixo. Esse teste usa a interface congelada de maio, então seus percentuais não entram no ranking de agosto nem no pool de consenso de catorze modelos.

As execuções de agosto omitiram os corpos das solicitações. Reconstruímos todas as 100 mensagens e seus schemas de ferramenta a partir do construtor de payload fixado exato, dos adaptadores de site, das definições de ferramenta e das perguntas, e salvamos um snapshot de replay. Também arquivamos as rubricas de ação ideal daquele checkout. Os novos arquivos de caso bruto do Ling preservam tanto a solicitação quanto a resposta da API. A igualdade byte a byte completa das solicitações históricas não pode ser provada porque esses corpos nunca foram armazenados.

**Somente o Ling é uma nova execução de 6 de outubro.** Os modelos de comparação mantêm seus resultados de 2 de agosto. São entradas reconstruídas equivalentes em datas de serving diferentes, com infraestrutura, estado de cache e preços potencialmente diferentes.

A auditoria da fonte encontrou **48 ferramentas Act**, corrigindo a contagem de 41 do artigo anterior. Todas as 100 perguntas são casos do modo Act, então cada nova solicitação usa **temperature 0.15** e um **orçamento de saída de 4,096 tokens**. Enviamos ferramentas estruturadas nativas por meio do OpenRouter Chat Completions, sem substituição de esforço de raciocínio nem prompt de compatibilidade. O tempo limite por solicitação é de 180 segundos.

O teste captura uma resposta e não executa nenhuma ferramenta. Um modelo pode escolher uma observação sensata antes de agir e ainda assim perder o primeiro passo canônico da rubrica. Esta é uma comparação de planejador de primeira ação, não uma medida de tarefas de navegador concluídas, raciocínio visual ou recuperação ao longo de uma sessão longa.

## O que cada pontuação significa

O **consenso de ação exata** compara o primeiro nome de ferramenta e os argumentos com os outros modelos no mesmo caso. A normalização ordena as chaves de objeto recursivamente; preserva valores de argumento, ordem de array, argumentos extras e padrões explícitos. Duas respostas sem ferramenta concordam entre si. Uma falha de solicitação não fornece ação de modelo.

O **consenso de nome de ferramenta** descarta os argumentos e compara apenas a família de ferramenta inicial. **Ferramenta ideal** e **ideal exato** usam a rubrica determinística arquivada, independentemente do pool de pares. Respostas em prosa não recebem crédito de ferramenta ideal. A verificação **Válida de schema / emitida** confere se a ferramenta existe e se seus argumentos satisfazem o JSON Schema arquivado; despachar uma chamada por si só não estabelece validade.

Antes de introduzir o Ling, reproduzimos os percentuais de consenso de ação exata e de nome de ferramenta dos treze modelos originais e suas contagens de emitidas, válidas, de nome ideal e de ideal exato a partir dos 1,300 arquivos de caso salvos. O consenso mede acordo, e não correção: um hábito amplamente compartilhado ainda pode ser um primeiro passo fraco.

## A comparação: seleção de ferramentas forte, acordo exato mais fraco

Adicionamos o Ling ao pool original de pares de treze modelos e recalculamos cada linha. Cada modelo agora tem **treze outros pares e 1,300 comparações**, em vez dos doze pares e 1,200 originais. Os catorze modelos permanecem pares, incluindo os fora da tabela somente de texto. Esses percentuais de consenso atualizados, portanto, diferem do post anterior. As medianas também são recalculadas de forma consistente como a média das duas observações do meio; o p95 usa o método de posição mais próxima.

| Modelo | Consenso exato | Consenso de ferramenta | Válida / emitida | Ferramenta ideal | Ideal exato | Mediana | p95 | Custo relatado |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Ling 3.1 Flash, novo** | 32.8% | **80.7%** | **92 / 93** | **42** | 15 | 3.19s | 10.18s | **$0.000** |
| DeepSeek V4 Flash 0731 | **50.9%** | 80.5% | 90 / 90 | 39 | 18 | 1.58s | 5.24s | $0.050 |
| Tencent HY3 | 47.2% | 78.7% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.246 |
| GLM-5.2 | 43.2% | 77.0% | 86 / 89 | 39 | **20** | 1.73s | 4.44s | $0.545 |
| Poolside Laguna XS 2.1 | 40.6% | 74.0% | 88 / 89 | 31 | 5 | **1.15s** | **2.15s** | $0.073 |
| MiniMax M3, referência multimodal | 40.9% | 75.2% | 86 / 89 | 33 | 17 | 2.86s | 7.34s | $0.504 |

Cada linha tem 100 respostas de inferência. As 93 chamadas emitidas do Ling são todas nativas; sete respostas não contêm chamada de ferramenta analisada. Nenhuma atinge o limite de tokens de saída. O custo soma os campos `usage.cost` por resposta salvos; o Ling tem um registro de custo para cada resposta. O MiniMax é mostrado como referência adicional, e não como uma das quatro rotas somente de texto.

**O Ling fica em décimo segundo de catorze pelo consenso exato, enquanto lidera o consenso de família de ferramentas.** Esses resultados podem coexistir. Ele normalmente escolhe a família de ação que seus pares escolhem e então fornece argumentos diferentes. Também tem a maior contagem de ferramenta ideal entre essas cinco rotas somente de texto, embora uma vantagem de um caso sobre o HY3 seja pequena demais para sustentar uma afirmação ampla de capacidade. O GLM mantém o resultado de ideal exato mais forte em 20 contra 15 do Ling.

Os resultados aos pares tornam a distinção mais fácil de ver:

| Ling comparado com | Mesma família de ferramenta, /100 | Mesma ação exata, /100 |
| --- | ---: | ---: |
| DeepSeek V4 Flash | **88** | 41 |
| Tencent HY3 | 83 | 33 |
| GLM-5.2 | 86 | 41 |
| Poolside Laguna XS 2.1 | 80 | 33 |
| MiniMax M3 | 80 | 33 |

Uma fonte importante de discordância é a profundidade da árvore de acessibilidade. O Ling abre com `get_accessibility_tree` em 43 casos. Ele usa apenas `filter: "visible"` em oito dessas chamadas, enquanto dezenove também especificam `maxDepth: 10` e outras escolhem profundidades ou filtros diferentes. Argumentos extras válidos podem reduzir o acordo exato sem tornar uma chamada insegura. A pontuação mede a ação inteira proposta, incluindo essas escolhas.

Há um defeito real de schema: **o caso 092 emite `press_keys({key: "m"})`**, mas `m` está fora do enum de teclas na definição de ferramenta enviada. Mantemos a resposta bruta e marcamos aquela chamada como inválida. As outras 92 chamadas emitidas satisfazem o schema arquivado. Isso reforça a validação de argumentos em um agente mesmo quando a cobertura de despacho nativo é alta.

## Disponibilidade: 100 respostas levaram 398 solicitações registradas

A nova chave foi autenticada com sucesso. Os erros do OpenRouter identificaram o **pool compartilhado upstream** da Novita como temporariamente limitado por taxa. Uma sonda de texto mínima e uma verificação de conexão nova também retornaram HTTP 429, então o problema ia além de uma pergunta específica do navegador.

A primeira passagem da suíte usou concorrência três e a opção nominal de atraso pós-caso de 10 segundos do executor. Arquivamos todos os 100 resultados e retomamos os casos com falha com **backoffs de 30 segundos e até dez retentativas por caso**. A primeira rodada de recuperação elevou a cobertura para 91 casos. Uma passagem final recuperou os nove restantes. Cada caso mantém sua primeira inferência bem-sucedida; as retentativas miram solicitações rejeitadas.

| Estágio da campanha | Solicitações HTTP | Respostas de inferência | Respostas HTTP 429 |
| --- | ---: | ---: | ---: |
| Primeira passagem da suíte | 100 | **15** | **85** |
| Benchmark inteiro mais diagnósticos de disponibilidade | **398** | **100** | **298** |

Das 398 solicitações registradas, **390 pertencem às passagens do benchmark e oito aos diagnósticos de disponibilidade**. As três passagens cronometradas do benchmark somam **41.2 minutos**, incluindo atrasos do executor e backoffs de retentativa, mas excluindo preparação, diagnósticos e intervalos entre processos. A mediana de 3.19 segundos da tabela mede apenas as tentativas HTTP finais bem-sucedidas, incluindo tempo de rede e de geração. Ela não descreve quanto tempo um chamador espera por meio de falhas repetidas.

Esta é a maior limitação prática do resultado. Um preço de token gratuito ajuda um experimento em lote, mas um agente de navegador ainda precisa de respostas oportunas. As execuções de comparação históricas concluíram sem erros de API nem retentativas na data de seus testes. Isso é uma observação em datas e infraestruturas diferentes, e não um ranking permanente de confiabilidade dos modelos.

## Custo zero ainda precisa de contexto de serving e cache

As 100 respostas do Ling relatam **2,444,290 tokens de prompt**, **19,095 tokens de conclusão** e **14,888 tokens de raciocínio** dentro do uso de conclusão. A API relata **2,308,288 tokens de prompt em cache**, ou **94.4%** do total de prompt. Todas as respostas identificam a Novita como provedora, e a soma de seus `usage.cost` é **$0**.

A rota capturada lista taxas zero de prompt e conclusão em 6 de outubro. O resultado de preço gratuito vem, portanto, das taxas do endpoint oferecido, enquanto a grande parcela de cache relatada continua relevante para a latência. Ele não estabelece uma medição de velocidade sem cache nem uma garantia de preço futuro. As faturas históricas na comparação também refletem suas próprias condições de cache e preços de agosto.

Entre as referências, o DeepSeek permanece barato a cinco centavos para seu replay salvo de 100 respostas e tem consenso exato mais forte com mediana menor. O Laguna XS é o mais rápido em 1.15 segundos e custa sete centavos em sua execução salva. O Ling escolhe mais ferramentas ideais e emite mais chamadas válidas de schema que qualquer um dos dois, mas seu acordo de ação exata é menor e sua rota testada exige recuperação de retentativa substancial. O HY3 é mais lento na mediana, enquanto o GLM produz mais ações ideais exatas.

O resultado dá ao Ling um motivo claro para ser testado mais: **boa seleção de família de ferramentas e despacho nativo amplo em uma conta de tokens observada de zero**. Também dá uma pergunta clara de implantação: se uma rota com capacidade mais estável preserva esse comportamento. Essa execução gratuita de pool compartilhado fornece evidências alentadoras de planejador, mas sua disponibilidade na primeira passagem é fraca demais para recomendá-la como o único endpoint síncrono de agente de navegador.

## Ling 3.0 Flash VL, Nex e a execução anterior do MiniMax

**Atualizado em 7 de outubro:** estes são os resultados salvos da comparação anterior Ling/Nex, acrescentados aqui para leitores que avaliam ambas as gerações. Eles usam **100 casos de planejador somente de texto, o prompt congelado de 23 de maio, 41 ferramentas e rubricas de ação ideal de maio arquivadas**. Nenhuma captura de tela foi enviada, inclusive ao Ling 3.0 Flash VL. Sua coluna de acordo de referência compara nomes de ferramenta com **um modelo, Claude Sonnet 4.6**, e não o consenso aos pares de catorze modelos acima.

| Modelo | Data da execução | Chamadas nativas / 100 | Ideal exato / 100 | Ferramenta ideal / 100 | Alinhamento de nome de ferramenta com Sonnet | Mediana | Custo relatado / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Ling 3.0 Flash VL | 5 de out | 90 | **22** | **35** | 72% | **1.73s** | **$0.0098** |
| Nex-N2.5-Pro | 3 de out | **95** | 11 | 27 | 67% | 7.23s | $0.1500 |
| Nex-N2.5-mini | 3 de out | N/A | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3, execução congelada de maio | 21 de jun | 85 | 17 | 32 | **75%** | 3.10s | $1.0562 |

Dentro deste protocolo de maio, o Ling 3.0 VL oferece mais ações ideais exatas e nomes de ferramenta ideais que o Nex Pro ou o MiniMax, com a menor mediana e conta observadas. O Nex Pro emite mais chamadas nativas, enquanto o MiniMax se alinha com mais frequência à seleção de ferramentas do Sonnet. A conta do Ling inclui cacheamento substancial de prompt e taxas promocionais da Novita; não é uma comparação de preço sem cache.

A rota do Nex mini rejeitou **todas as 100 solicitações com HTTP 404 antes da inferência** porque não podia aceitar as ferramentas estruturadas. Uma verificação autenticada de 5 de outubro reproduziu a rejeição. Sua qualidade, latência de inferência e conta permanecem **não pontuadas**, em vez de contar aqueles erros de roteamento como respostas incorretas do modelo.

As contagens de chamadas nativas nesta tabela mais antiga são cobertura de despacho, e não as contagens válidas de schema da tabela de agosto: o Ling 3.0 tem um JSON de argumento malformado salvo em suas 90 chamadas nativas. As duas linhas do MiniMax representam execuções datadas diferentes e interfaces diferentes. Comparar diretamente as 15 ações ideais exatas do Ling 3.1 com as 22 do Ling 3.0, portanto, não estabeleceria uma regressão entre gerações de modelo.

O [relatório da comparação de maio e a procedência da execução bruta](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-05-ling30-flash-vl/comparison.json) reproduzem esta tabela. A discussão completa do protocolo permanece no [artigo do Ling 3.0, Nex e MiniMax](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3).

## Evidências e reprodução

Os [casos brutos do Ling](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-10-06-openrouter-ling31-flash-full-7182_chrome_inclusionai_ling-3.1-flash) e os [artefatos de análise](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-06-ling31-flash) acompanham este post. As entradas completas estão salvas em `test/llm/freeze/full-replay-7182c21f.json`. O script de preparação as reconstrói a partir da revisão Git fixada e registra hashes SHA-256 dos arquivos de origem, das perguntas e das rubricas.

```powershell
node test/llm/prepare-frontier-replay.mjs
node test/llm/report-ling31-comparison.mjs --historical-only
```

Depois de definir `OPENROUTER_API_KEY` no ambiente do processo, o executor pode reproduzir aquelas entradas. O README da análise registra o ritmo e a configuração de retentativa da execução ao vivo. As credenciais de API estão ausentes das solicitações e relatórios salvos.

```text
Raw Ling cases and summary:
test/llm/results/2026-10-06-openrouter-ling31-flash-full-7182_chrome_inclusionai_ling-3.1-flash/

Comparison, provenance, rubrics, endpoint metadata, and availability evidence:
test/llm/analysis/2026-10-06-ling31-flash/

Offline report generator:
test/llm/report-ling31-comparison.mjs
```

```powershell
node test/llm/report-ling31-comparison.mjs
node scripts/build-blog.mjs
```

Tags: #Ling31Flash #Ling30FlashVL #NexN25 #inclusionAI #DeepSeekV4 #TencentHY3 #GLM52 #Poolside #LagunaXS #MiniMaxM3 #OpenRouter #ToolCalling #BrowserAgent #WebBrain
