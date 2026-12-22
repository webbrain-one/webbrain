---
title: HY4, MiMo V2.6 e Liquid LFM2.5: 600 testes de agente de navegador
slug: hy4-mimo-v26-lfm25-browser-agent-benchmark
sortOrder: -350
date: 2026-10-14
readTime: 9 min read
description: Quatro novos planners do OpenRouter e duas execuções de screenshots: HY4 Preview, MiMo V2.6 Pro e Flash, e Liquid LFM2.5. Entradas fixas, consenso de dezessete modelos, latência e custo medidos e resultados brutos commitados.
excerpt: O MiMo Pro lidera os quatro novos planners em consenso e escolhas de ferramenta ideal. O Flash alcança 81 aprovações em screenshots com mediana de planner de 1.20 segundo e uma conta de planner de um centavo. HY4 e Liquid ficam atrás na concordância de ação exata.
titleTag: Benchmark de agente de navegador HY4, MiMo V2.6 e Liquid LFM2.5 - Blog do WebBrain
ogTitle: HY4, MiMo V2.6 e Liquid LFM2.5: 600 testes de agente de navegador
ogDescription: 400 casos de planner e 200 screenshots, zero erros de API. As mesmas entradas arquivadas, referências históricas datadas, contas de uso reais e evidência bruta completa.
twitterTitle: HY4 vs MiMo V2.6 vs Liquid LFM2.5 no WebBrain
twitterDescription: Consenso de planners de dezessete modelos mais resultados de screenshots do MiMo contra Qwen3.8 e GLM-5.3 Flash. Qualidade da primeira ação, visão, latência e custo medidos separadamente.
keywords:
  - Tencent HY4 Preview
  - MiMo V2.6 Pro
  - MiMo V2.6 Flash
  - Liquid LFM2.5-24B-A2B
  - OpenRouter
  - browser agent benchmark
  - tool calling
  - vision model
  - open weights
tags:
  - Tencent HY4 Preview
  - MiMo V2.6 Pro
  - MiMo V2.6 Flash
  - Liquid LFM2.5-24B-A2B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**O MiMo-V2.6-Flash é o resultado de orçamento mais claro neste novo lote:** 81 aprovações estritas em screenshots, uma **mediana de planner de 1.20s** e uma **conta de $0.0110 por 100 requisições de planner**. Testamos junto com Tencent HY4 Preview, MiMo-V2.6-Pro e Liquid LFM2.5-24B-A2B: **400 novos casos de planner de primeira ação e 200 novos screenshots**, todos concluídos sem erro de API ou retry. As forças diferentes deles fazem mais sentido quando planejamento, visão, latência de serving e custo permanecem em colunas separadas.

**O Pro lidera os novos planners em consenso e contagem de ferramenta ideal; o Flash vence a troca medida entre orçamento e screenshots.** O HY4 emite o maior número de primeiras chamadas válidas de schema no novo grupo, enquanto o Liquid despacha rapidamente a partir de um modelo muito menor. Ambos ficam atrás da dupla MiMo em concordância de ação exata, então nenhum se torna substituto automático dos planners históricos mais fortes neste teste.

## Quatro modelos muito diferentes

Este post estende nosso [benchmark de planners de fronteira americanos e chineses](/blog/american-chinese-open-model-frontier-gap-benchmark) e a [comparação Qwen3.8 Flash vs GLM-5.3 Flash](/blog/qwen38-flash-vs-glm53-flash). Todas as quatro novas rotas do OpenRouter suportam ferramentas nativas; apenas a dupla MiMo aceita screenshots.

| Modelo | Parâmetros totais / ativos divulgados | Entradas na rota solicitada | Contexto anunciado |
| --- | --- | --- | ---: |
| Tencent HY4 Preview | 770B / 49B backbone | Texto | 1,048,576 |
| MiMo-V2.6-Pro | 1.02T / 42B | Texto, imagem, vídeo, áudio | Até 1,050,000 |
| MiMo-V2.6-Flash | 309B / 15B | Texto, imagem, vídeo, áudio | Até 1,050,000 |
| Liquid LFM2.5-24B-A2B | 24B / cerca de 2B | Texto | 128,000 nesta rota |

O [cartão do HY4 da Tencent](https://huggingface.co/tencent/Hy4-preview) descreve um MoE de 78 camadas com atenção esparsa com gate e reuso de índice entre camadas. As contagens do backbone excluem uma camada separada de predição de múltiplos tokens de 10B. A Tencent também sinaliza excesso de raciocínio e over-verification como limitações do preview. Um teste de primeira ação pode avaliar o despacho inicial, mas não consegue estabelecer quanto trabalho ele conclui ao longo de uma sessão longa.

Os cartões do [MiMo Pro](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Pro-RL) e do [MiMo Flash](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Flash-RL) descrevem backbones de linguagem esparsos, componentes visuais e de áudio nativos e aprendizado por reforço em domínios de agentes e harnesses. O Pro tem muito mais capacidade armazenada. Isso não implica que ele deva vencer um teste restrito de descrição de screenshot ou responder mais rápido por meio de um provedor específico.

O [lançamento de 13 de outubro da Liquid](https://www.liquid.ai/blog/lfm2-5-24b-a2b) é um modelo de pesos abertos menor para agentes locais. Ele combina convoluções curtas com gate, atenção grouped-query e especialistas esparsos; ao contrário do antecessor, é somente de raciocínio. A Liquid anuncia 131,072 de contexto para o checkpoint, enquanto este endpoint do OpenRouter lista 128,000. Testamos a rota hospedada dele, então essas medições não são resultados de velocidade ou memória de dispositivo local. As contagens ativas descrevem trabalho por token, não o total de pesos a carregar.

## Igualando as entradas antes de comparar pontuações

Todos os quatro planners reproduzem a fonte de nível completo de agosto **`7182c21f`**: **100 casos do Chrome Act, 48 ferramentas nativas, temperatura 0.15 e max_tokens de 4,096**. Não aplicamos override de esforço de raciocínio, dobragem de prompt nem sintaxe de compatibilidade. Apenas o ID do modelo solicitado muda. Os novos arquivos salvam tanto a requisição quanto a resposta bruta da API.

A auditoria offline primeiro reproduz o consenso, as chamadas válidas de schema, a ferramenta ideal e as contagens exatas ideais dos treze modelos originais a partir de **1,300 respostas históricas**. Depois adicionamos essas quatro execuções novas completas e repontuamos todo o **pool de dezessete modelos**, com dezesseis pares e **1,600 comparações por modelo**. As porcentagens antigas dos treze modelos não são copiadas sem mudança para a nova tabela.

O consenso exato compara a primeira ferramenta proposta e seus argumentos depois de ordenar recursivamente as chaves de objeto. Valores, padrões e argumentos extras continuam sendo significativos. O consenso de ferramentas ignora os argumentos. Validade de schema e a ação ideal canônica arquivada são verificações separadas. Respostas sem ferramenta podem concordar entre si; o consenso mede concordância, não verdade fundamental. Nenhuma ferramenta de navegador é executada.

**Apenas os quatro novos planners e as duas execuções de screenshots do MiMo são inferências de 14 de outubro.** Os pares de planner mantêm os resultados de 2 de agosto, as referências de screenshots Qwen/GLM mantêm os resultados de 27 de agosto e a linha de screenshots do Ling reutiliza sua execução de 7 de outubro. A infraestrutura, os preços, os caches e as datas de serving deles são diferentes. Os corpos dos planners antigos foram omitidos; a reconstrução da fonte verifica o payload intencional correspondente sem provar igualdade de bytes histórica completa. Os timestamps UTC brutos começam em 13 de outubro; a data local de teste é 14 de outubro em Istambul.

## Qualidade de planner, velocidade e a conta real

Os rankings abaixo vêm de todos os dezessete modelos; a tabela mostra as quatro novas rotas e cinco referências históricas úteis. O pool completo permanece no relatório salvo.

| Posição | Modelo | Consenso exato | Consenso de ferramentas | Válidas / emitidas | Ferramenta ideal | Exato ideal | Mediana | p95 | Custo / 100 |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | DeepSeek V4 Flash 0731 | 50.9% | 79.6% | 90 / 90 | 39 | 18 | 1.58s | 5.24s | $0.0504 |
| 2 | Tencent HY3 | 47.4% | 77.8% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.2459 |
| 3 | MiMo-V2.6-Pro | 43.6% | 78.6% | 95 / 95 | 44 | 16 | 6.12s | 46.68s | $0.1246 |
| 6 | GLM-5.2 | 42.8% | 75.9% | 86 / 89 | 39 | 20 | 1.73s | 4.44s | $0.5452 |
| 7 | MiMo-V2.6-Flash | 41.9% | 73.0% | 96 / 97 | 37 | 17 | 1.20s | 4.26s | $0.0110 |
| 9 | MiniMax M3 | 40.6% | 74.6% | 86 / 89 | 33 | 17 | 2.86s | 7.34s | $0.5038 |
| 10 | Poolside Laguna XS 2.1 | 39.6% | 73.2% | 88 / 89 | 31 | 5 | 1.15s | 2.15s | $0.0729 |
| 14 | Tencent HY4 Preview | 27.5% | 78.6% | 98 / 98 | 36 | 16 | 5.81s | 11.64s | $0.2961 |
| 15 | Liquid LFM2.5-24B-A2B | 24.9% | 68.2% | 94 / 95 | 23 | 6 | 1.83s | 6.68s | $0.0829 |

O HY4 emite **98 primeiras chamadas nativas**, das quais **98** satisfazem o schema arquivado, e atinge **36 nomes de ferramenta ideal**. Sua mediana de 5.81s e a conta de $0.2961 pertencem à rota Tencent testada. O modelo menor do HY3 mantém seu próprio resultado datado; o repontuamento compartilhado dos dezessete modelos torna as colunas de concordância comparáveis sem implicar condições de serving idênticas.

O **consenso exato de 27.5%** do HY4 fica muito abaixo dos 47.4% do HY3, embora seu **consenso de ferramentas de 78.6%** ultrapasse levemente os 77.8% do HY3. Ele frequentemente escolhe a mesma família ampla de ferramentas com argumentos diferentes. Esse resultado fornece evidência limpa de despacho, mas não estabelece uma atualização de planner em relação ao HY3 nem sustenta uma afirmação sobre qualidade de raciocínio em tarefas longas.

O Pro fica em **terceiro no pool completo de dezessete modelos** e lidera os quatro modelos novos com **consenso exato de 43.6%, 44 ferramentas ideais e 95 primeiras chamadas válidas**. Sua posição fica apenas pouco acima da pontuação de concordância do Sonnet, então a posição não é evidência de uma vantagem ampla de capacidade. Seu **p95 de 46.68s** é uma limitação substancial de serving para um planner interativo. No caso 070, o usuário simplesmente diz “log in” em uma página Nova Aba em branco. O Pro pergunta qual site usar, correspondendo à família de ferramenta ideal; sua pergunta, suas opções e sua explicação mais longas perdem a string de argumento exata do rubric. Isso é esclarecimento útil, mesmo quando discorda de um par que lê primeiro a página vazia. Nem a discordância nem a latência identificam a causa subjacente por si só.

O Flash emite **97 primeiras chamadas nativas**, com **96 válidas de schema**, na menor conta e mediana das execuções novas. O Liquid emite **95 primeiras chamadas nativas**, com **94 válidas**, e responde com **mediana de 1.83s**. O caminho ativo minúsculo do Liquid torna seu resultado hospedado interessante, mas o Flash é mais rápido e mais barato nessas execuções; o preço hospedado não segue apenas a contagem de parâmetros ativos.

O Liquid também fica atrás na conformidade de roteamento: **23 ferramentas ideais, seis ideais exatos e 24.9% de consenso exato**. Ele lê a árvore de acessibilidade primeiro em 56 casos. Isso pode ser um passo de observação útil, mas esta suíte não o executa nem testa se o modelo se recupera para concluir a tarefa. Alta cobertura nativa não apaga os resultados mais baixos de concordância e de ação ideal.

Dois defeitos concretos de primeira chamada permanecem: o **caso 058 do Flash** emite `extract_data({headings: ""})` sem o campo obrigatório `type`; o **caso 092 do Liquid** emite `press_keys({key: "m"})`, fora do enum de teclas enviado. Marcamos ambos como inválidos e mantemos as respostas originais. As primeiras chamadas do HY4 e do Pro não têm defeitos de schema nesta execução. A chamada de função nativa ainda se beneficia da validação de argumentos antes da execução.

Há também respostas legítimas em prosa. O caso 082 pede a capital da França; uma resposta correta “Paris” sem ferramenta reduz a cobertura de chamadas nativas e perde a ação `done` canônica. Não convertemos essas respostas em chamadas de ferramenta para melhorar pontuações. As execuções novas têm **2, 5, 3 e 5 respostas sem ferramenta**, respectivamente, na ordem HY4/Pro/Flash/Liquid. Nenhuma delas é uma falha de API.

Respostas com múltiplas chamadas exigem o mesmo cuidado: **6, 3, 11 e 1 respostas** contêm múltiplas chamadas nativas. O benchmark compara e valida apenas a **primeira** chamada delas. As outras chamadas permanecem na evidência bruta e não são executadas nem pontuadas. Validade da primeira chamada não é uma afirmação de que toda ação proposta em uma resposta é válida.

## Visão: o Flash lidera esta coorte pequena

Ambas as rotas do MiMo recebem **100 screenshots reais de 1280×720**, o prompt de produção original de seis seções, texto de usuário fixo, temperatura **0** e máximo de **800 tokens**. Os kwargs originais de desativação de thinking são mantidos, sem override de raciocínio extra nem pin de provedor. HY4 e Liquid não recebem imagens e permanecem sem pontuação em visão.

O relatório verifica paridade de imagem/prompt/pergunta/rubric/scorer e reproduz todas as **300 notas salvas de Qwen/GLM/Ling**. Uma aprovação estrita combina evidência suficiente de substring ponderada com o limiar do caso e o portão de verificações críticas. Seis seções numeradas são uma medida de cobertura separada, não um requisito independente de aprovação rígida. A correspondência literal pode rejeitar um sinônimo reconhecido, e a pontuação não é uma medida humana de inteligência visual geral.

| Modelo | Aprovações estritas / 100 | Média do rubric | Mediana | p95 | Custo / 100 |
| --- | ---: | ---: | ---: | ---: | ---: |
| MiMo-V2.6-Flash | 81 | 94.3% | 1.91s | 4.59s | $0.0214 |
| Qwen3.8 Flash | 79 | 94.8% | 8.49s | 13.43s | $0.0411 |
| MiMo-V2.6-Pro | 77 | 94.0% | 5.73s | 11.59s | $0.0645 |
| GLM-5.3 Flash | 76 | 93.8% | 5.49s | 8.92s | $0.0211 |
| Ling 3.0 Flash VL | 65 | 88.1% | 3.46s | 4.88s | $0.0054 |

As **81 aprovações** do Flash lideram as cinco linhas, contra **77** do Pro. Sua mediana de screenshots é de **1.91s**, comparada a **5.73s** do Pro, e sua conta de $0.0214 é cerca de um terço da de $0.0645 do Pro. Qwen e GLM permanecem referências datadas; a conta antiga do GLM reflete a promoção de lançamento de agosto, não uma afirmação de que esse preço continua disponível hoje. Pequenas diferenças de aprovação de uma execução cada não estabelecem um ranking estatístico estável.

**O Ling 3.0 Flash VL é uma referência histórica de visão compatível.** Seu [teste de screenshots de 7 de outubro](/blog/ling30-flash-vl-compared-with-budget-vision-models) usou os mesmos 100 hashes de imagem, prompt de sistema/usuário, temperatura 0, máximo de 800 tokens, kwargs de desativação de thinking e o scorer inalterado. Suas 65 aprovações custaram $0.0054, cerca de um quarto da conta do Flash, com mediana de 3.46 segundos. Essa conta reflete a promoção datada e o estado de cache da Novita. O teste anterior de planner de texto do Ling usou o protocolo de 41 ferramentas de maio, então ele não entra no ranking de planners de dezessete modelos acima. Nenhuma inferência nova do Ling foi executada para esta adição.

O Qwen ainda tem a **maior pontuação média ponderada do rubric, 94.8%**, contra 94.3% do Flash. Flash e Qwen aprovam 75 screenshots cada; o Flash sozinho aprova seis e o Qwen sozinho aprova quatro. Flash e Pro também compartilham 75 aprovações, com seis apenas do Flash e duas apenas do Pro. Aprovações de limiar estritas e evidência média recuperada descrevem aspectos diferentes das mesmas respostas.

Taxas de aprovação estrita por dificuldade, vinte imagens por faixa:

| Faixa | MiMo-V2.6-Flash | Qwen3.8 Flash | MiMo-V2.6-Pro | GLM-5.3 Flash | Ling 3.0 VL |
| --- | ---: | ---: | ---: | ---: | ---: |
| Fácil | 85% | 70% | 85% | 80% | 70% |
| Básico | 75% | 85% | 80% | 70% | 70% |
| Intermediário | 90% | 85% | 80% | 85% | 65% |
| Avançado | 75% | 80% | 65% | 80% | 70% |
| Desafiador | 80% | 75% | 75% | 65% | 50% |

O Flash pontua **4/5 em OCR multilíngue**, comparado a **2/5** do Pro. Ele também trata todos os cinco casos de checkout, e-mail, gráfico, foto e mapa. O Pro vence a comparação de calendário 4/5 a 3/5 e oclusão/contraste 5/5 a 4/5. Cada categoria tem apenas cinco casos, então um screenshot altera sua porcentagem em vinte pontos.

As falhas compartilhadas continuam importantes: **ambos os modelos MiMo pontuam 0/5 em overlays modais e 1/5 em validação de formulário**, assim como Qwen3.8 e GLM-5.3 fizeram em suas execuções salvas. A contagem agregada maior de aprovações do Flash não remove essas fraquezas específicas de contrato.

Todas as saídas novas de screenshots são não vazias e têm seis seções analisadas. **Nenhuma execução do MiMo atinge o limite de tokens.** O Pro relata **1,438 tokens de raciocínio** dentro do uso de completion apesar dos kwargs de desativação; o Flash relata zero. A execução salva do Ling relata **33,885 tokens de raciocínio e 22 respostas limitadas por comprimento**, com 98 saídas de seis seções analisadas, sob esse mesmo orçamento. Sua rota também não eliminou o raciocínio relatado; a pontuação mede, portanto, a configuração entregue, não o teto do modelo com controles de raciocínio diferentes. Os motivos de término históricos do Qwen/GLM não foram capturados, então suas contagens de corte permanecem desconhecidas. Os streams brutos do MiMo e do Ling preservam a evidência de raciocínio; os campos `reasoningChars: 0` históricos são uma convenção antiga do parser.

## Cache, provedor e contexto de orçamento

O uso de tokens do planner explica por que os preços de tabela sozinhos deixam de fora boa parte da conta:

| Planner | Tokens de prompt | Tokens de completion | Tokens de raciocínio dentro do completion | Parcela de prompt em cache |
| --- | ---: | ---: | ---: | ---: |
| Tencent HY4 Preview | 2,317,050 | 12,780 | 9,158 | 89.1% |
| MiMo-V2.6-Pro | 2,334,035 | 13,593 | 9,517 | 89.5% |
| MiMo-V2.6-Flash | 2,333,851 | 3,159 | 0 | 98.2% |
| Liquid LFM2.5-24B-A2B | 2,412,778 | 30,106 | 28,066 | 97.6% |

O prompt de sistema e as ferramentas se repetem entre os casos, dando a todos os modelos reuso substancial de cache relatado. A rota Makora do Flash lista um preço de leitura de cache particularmente baixo; o desconto de leitura de cache do Liquid é muito menor em relação à sua taxa de entrada, e seu raciocínio também contribui com tokens de completion. Isso ajuda a explicar por que o modelo menor do Liquid custa mais na reprodução hospedada. Uma execução futura sem cache, outro provedor ou saídas mais longas teriam outra conta.

As 100 respostas de planner do HY4 identificam a Tencent. O Flash usa Makora para ambas as suítes; o Liquid usa seu próprio provedor. As respostas de planner do Pro usam DeepInfra e Novita, enquanto todos os screenshots do Pro usam DeepInfra. As rotas foram escolhidas automaticamente. O endpoint da Tencent capturado do HY4 também tem preço por horário do dia; usamos a cobrança reportada pela API em vez de aplicar uma única taxa de destaque a cada token.

Seis executores independentes rodam concorrentemente, com três requisições por modelo de planner e duas por modelo de visão. A latência mediana usa a média das duas requisições bem-sucedidas do meio; p95 é o percentil 95 de rank mais próximo. Ambos incluem tempo de rede, provedor e geração. Não são medições isoladas de computação do modelo nem de throughput sem cache.

Todas as latências de referência são recalculadas com esse mesmo procedimento. Uma mediana pode diferir ligeiramente de um artigo anterior que selecionou a observação do meio inferior, como a mediana de screenshots do Qwen de 8.49 segundos aqui contra 8.42 segundos no post original.

A campanha de 14 de outubro registra **606 requisições Chat Completions: 600 casos pontuados mais seis preflights separados**, com zero erros de API e zero retries. As execuções pontuadas custaram **$0.6005** no total; incluindo preflights, a conta observada é de **$0.6335**. Nenhuma dessas 600 respostas novas termina com limite de comprimento. As execuções de referência históricas reutilizadas ficam de fora desta conta de campanha. As chaves de API e cabeçalhos de autorização ficam de fora da evidência.

Para esta carga de trabalho, **o Flash é o padrão de orçamento novo mais forte a investigar**: barato, despacho rápido inicial, a maior contagem de aprovações em screenshots aqui e entrada multimodal ampla. HY4 e Pro ainda merecem avaliação por meio de suas escolhas de ferramenta ideal e validade de argumentos, em vez de serem reduzidos a uma posição de consenso. O Liquid é o membro do grupo orientado a agente local, com um resultado de despacho hospedado útil; avaliar sua vantagem no dispositivo exige uma execução local real. Essas conclusões dizem respeito à ação inicial medida e ao contrato de screenshot, não à conclusão de tarefas de longo horizonte.

## Resultados brutos e reprodução

O [diretório de análise](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-14-hy4-mimo26-lfm25) contém o relatório de dezessete modelos, hashes de casos, ações ideais arquivadas, regressões históricas, diferenças de aprovação aos pares, metadados de provedor, tempos da campanha e os logs dos seis executores. Os [resultados brutos de planner](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results) usam a tag `2026-10-14-openrouter-hy4-mimo26-lfm25-full-7182`; os [resultados brutos de visão do MiMo](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results) usam `2026-10-14-openrouter-mimo26-vision`. Diretórios de preflight separados são commitados junto deles.

Cada caso novo de planner salva a requisição completa e a resposta da API. Cada caso novo de visão salva SSE bruto, texto final, uso, provedor, motivo de término, latência, metadados do prompt e hashes de imagem; os PNGs compartilhados permanecem no corpus. Todos os 600 resultados de casos novos e seis preflights acompanham este post. Os [100 casos brutos de visão do Ling](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget_inclusionai_ling-3.0-flash-vl_production) já estão commitados; esta atualização os revalida e reutiliza.

```powershell
node test/llm/report-hy4-mimo26-lfm25.mjs
npm run test:vision:validate
node scripts/build-blog.mjs
```

O README da análise registra as configurações ao vivo e os comandos de reconstrução. O orquestrador se recusa a sobrescrever evidência salva; escolha tags novas para inferências futuras. A regressão histórica e a geração de relatório não exigem chave de API.

Tags: #HY4 #MiMoV26 #LiquidAI #LFM25 #OpenRouter #BrowserAgent #ToolCalling #Vision #WebBrain
