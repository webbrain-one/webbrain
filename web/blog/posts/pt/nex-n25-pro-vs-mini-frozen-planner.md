---
title: Nex-N2.5 Pro vs mini: preços baixos encontram o teste do planejador congelado
slug: nex-n25-pro-vs-mini-frozen-planner
sortOrder: -310
date: 2026-10-03
readTime: 8 min read
description: O Nex-N2.5-Pro custa cerca de $0.15 no teste congelado de 100 casos do planejador do WebBrain, mas fica atrás do MiniMax M3 no alinhamento com o Sonnet. A rota de ferramentas do Mini no OpenRouter rejeita o teste; o Qwen 3.8 27B fornece um contexto compacto separado.
excerpt: O Pro conclui 100 casos com 95 chamadas de ferramentas estruturadas e 67% de alinhamento com o Sonnet por um custo de execução muito baixo. A rota hospedada do Mini bloqueia as requisições de ferramentas, então sua pontuação de planejador permanece desconhecida.
titleTag: Nex-N2.5 Pro vs mini: preços baixos encontram o teste do planejador congelado - Blog do WebBrain
ogTitle: Nex-N2.5 Pro vs mini: APIs baratas, resultados de planejador desiguais
ogDescription: O Pro relata $0.15 por 100 chamadas, 67% de alinhamento com o Sonnet e uma mediana de 7.23s. O Mini encontra um bloqueio de roteamento de ferramentas do OpenRouter. Resultados históricos do MiniMax M3 e do Qwen 3.8 27B acrescentam contexto.
twitterTitle: Nex-N2.5 Pro vs mini no teste do planejador congelado do WebBrain
twitterDescription: O Pro é barato, mas fica atrás do MiniMax M3 no alinhamento do planejador. A rota do OpenRouter do Mini rejeita ferramentas estruturadas. Requisições brutas, respostas e um relatório reproduzível estão incluídos.
keywords:
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - Nex AGI
  - OpenRouter
  - MiniMax M3
  - Qwen 3.8 27B
  - benchmark de agente de navegador
  - chamada de ferramentas
tags:
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - Nex AGI
  - MiniMax M3
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Os preços do Nex-N2.5 fazem dele um candidato atraente a agente de navegador.** Testamos o Pro e o mini via OpenRouter usando a suíte congelada de 100 casos de primeira ferramenta do WebBrain. O Pro concluiu a suíte por cerca de **$0.15**, emitiu **95 chamadas de ferramentas estruturadas** e alcançou **67% de alinhamento de nomes de ferramentas com o Sonnet**. A rota do Mini rejeitou toda requisição de ferramenta nativa antes da inferência, deixando a qualidade do planejador sem medição. A vantagem de custo é real para o Pro; os resultados não estabelecem um novo planejador padrão.

## Dois modelos, dois tamanhos de implantação muito diferentes

[Nex-N2.5-Pro](https://huggingface.co/nex-agi/Nex-N2.5-Pro) e [Nex-N2.5-mini](https://huggingface.co/nex-agi/Nex-N2.5-mini) pertencem à família de modelos da Nex AGI para programação, uso do computador, navegação e fluxos de trabalho que usam feedback visual. As configurações publicadas compartilham a arquitetura Qwen3.5 MoE, mas o modelo maior armazena substancialmente mais parâmetros.

| Propriedade | Nex-N2.5-mini | Nex-N2.5-Pro |
| --- | --- | --- |
| Total de parâmetros listados no Hugging Face | 35B | 397B |
| Camadas de texto | 40 | 60 |
| Hidden size de texto | 2,048 | 4,096 |
| Especialistas roteados / selecionados por token | 256 / 8 | 512 / 10 |
| Padrão de atenção | Três camadas de atenção linear e depois uma camada de atenção completa | Três camadas de atenção linear e depois uma camada de atenção completa |
| Contexto configurado | 262,144 tokens | 262,144 tokens |
| Superfície de entrada anunciada | Texto e imagens | Texto e imagens |
| Quantização da rota OpenRouter capturada | BF16 | FP8 |

Os detalhes da arquitetura vêm da [configuração do mini](https://huggingface.co/nex-agi/Nex-N2.5-mini/blob/main/config.json) e da [configuração do Pro](https://huggingface.co/nex-agi/Nex-N2.5-Pro/blob/main/config.json) publicadas. A quantização da rota vem dos metadados de endpoint do provedor capturados junto com nosso teste, e não de uma implantação local.

O MoE reduz o cálculo usado por token ao selecionar um subconjunto de especialistas. Isso não elimina a necessidade de armazenar o modelo completo. Portanto, mini e Pro pertencem a conversas muito diferentes sobre hardware local, embora ambos sejam APIs hospedadas baratas. Não carregamos nenhum dos checkpoints localmente nem medimos o throughput de GPU deles.

Ambos anunciam capacidades multimodais, mas este teste envia **apenas texto**. Nenhuma captura de tela, token de imagem ou avaliador de visão entra na pontuação do planejador.

## A vantagem de preço

Em 3 de outubro de 2026, a [página do mini no OpenRouter](https://openrouter.ai/nex-agi/nex-n2.5-mini) listava **$0.025 de entrada / $0.10 de saída por milhão de tokens**. A [página do Pro](https://openrouter.ai/nex-agi/nex-n2.5-pro) listava **$0.075 / $0.25**. Salvamos os metadados de endpoint correspondentes e os timestamps de recuperação junto com os resultados.

| Tarifa listada, por milhão de tokens | mini | Pro |
| --- | ---: | ---: |
| Entrada | $0.025 | $0.075 |
| Saída | $0.10 | $0.25 |
| Leitura de cache | $0.0025 | $0.015 |

A execução real de 100 requisições do Pro reportou **$0.14999** no total agregado de `usage.cost`. Nossa execução congelada salva do MiniMax M3 reportou **$1.05621**, cerca de sete vezes mais. Essa é uma diferença útil quando uma sessão de navegador precisa de muitos turnos de planejamento.

São totais observados de datas e rotas de provedor diferentes. Cache, tokenização, comprimento da saída e cobrança do provedor os afetam; não é um experimento controlado de preço por token. O Mini nunca devolveu uma resposta de inferência em nossos testes, então seu custo de inferência medido é **N/A**, apesar de suas tarifas anunciadas atraentes.

## O que o teste congelado mede

As execuções nativas usam `test/llm/freeze/baseline-2026-05-23.json`: o prompt de sistema salvo do Sonnet 4.6, **41 ferramentas** e um hash de sistema começando com `5c4fac1387025050`. Mantivemos as ferramentas estruturadas da OpenAI, usamos concorrência 2 e definimos um timeout de requisição de 180 segundos. O executor envia temperatura 0.15 para modos de ação ou 0.3 para Ask, com um limite de saída de 4,096 tokens. Não enviamos override de reasoning-effort, seed, `top_p` nem `top_k`.

Também arquivamos os **critérios de ação ideal de 23 de maio** do commit de comparação original, `0bbaf627ec2637898b587d5a7e5895f318f25bab`. Os goldens do repositório atual mudaram em setembro, quando as ferramentas de aba e o comportamento de captura de tela mudaram. Usar os critérios mais antigos para cada linha congelada preserva a comparação histórica e reproduz as 17 ações exatas e os 32 nomes de ferramentas ideais publicados do MiniMax M3.

As colunas respondem a perguntas diferentes:

- **Chamadas estruturadas:** a primeira resposta continha uma chamada de ferramenta nativa?
- **Ação ideal exata:** tanto o nome da ferramenta quanto todos os argumentos correspondiam exatamente à referência arquivada?
- **Nome de ferramenta ideal:** o modelo escolheu a ferramenta de referência, ignorando os argumentos?
- **Alinhamento com o Sonnet:** ele escolheu o mesmo nome de ferramenta que o Sonnet 4.6 salvo, incluindo concordância sobre não chamar?

O alinhamento com o Sonnet é concordância de referência, não um julgamento independente de correção. A pontuação ideal estrita também penaliza argumentos extras benignos e primeiros passos alternativos. Respostas em texto simples não recebem crédito de ferramenta ideal aqui, mesmo quando a resposta é útil.

Apenas a **primeira resposta do modelo** é capturada. As ferramentas nunca são executadas; esta suíte não mede conclusão de tarefa, recuperação nem compreensão de capturas de tela. O prompt congelado é uma interface histórica, e não o agente WebBrain atual completo. O contexto do usuário e a orientação do site ainda são montados pelo executor; execuções antigas não salvaram requisições completas, então a igualdade de bytes por caso histórica não pode ser verificada.

## O Pro conclui a suíte, mas não a lidera

| Métrica | Nex-N2.5-Pro |
| --- | ---: |
| Respostas da API | 100/100 |
| Erros de transporte | 0 |
| Chamadas de ferramentas estruturadas nativas | 95/100 |
| Chamadas com nome na lista de ferramentas congelada | 95/95 |
| Ações ideais exatas | 11/100 |
| Correspondências de nome de ferramenta ideal | 27/100 |
| Alinhamento de nomes de ferramentas com o Sonnet, todos os casos | 67.0% |
| Alinhamento nos 92 casos com ferramenta do Sonnet | 68.5% |
| Latência média | 9.42s |
| Latência mediana | 7.23s |
| Latência p95 | 20.87s |
| Tempo de parede da execução com concorrência 2 | 474s |
| Custo reportado | $0.14999 |

O Pro é operacionalmente utilizável nesta rota: todas as requisições concluíram, todas as chamadas analisadas usaram um nome de ferramenta conhecido e nenhuma atingiu o limite de saída. Nomes conhecidos não estabelecem argumentos válidos nem execução bem-sucedida; não estamos alegando conformidade completa de schema.

Suas escolhas de planejador são menos impressionantes. A execução congelada salva do MiniMax M3 alcançou **75% de alinhamento com o Sonnet**, **17 ações exatas** e **32 nomes de ferramentas ideais**. O Pro alcançou **67%**, **11** e **27**. Ele emitiu mais chamadas nativas que o M3, mas mais chamadas não se traduziram em melhor precisão de primeira ação.

Comparado com nosso [teste anterior do Nex-N2-mini](/blog/nex-n2-mini-openrouter-planner-benchmark), o Pro ganha dois pontos de alinhamento com o Sonnet e duas chamadas analisadas. Ele perde cinco ações ideais exatas, uma correspondência de nome de ferramenta ideal e tem uma mediana observada mais lenta. Os modelos e as rotas diferem, e uma única execução de 100 casos não pode estabelecer se uma diferença de alinhamento de dois pontos é significativa. Este resultado nos dá pouco motivo para preferir o modelo Pro maior apenas pela qualidade de planejador.

## O que as respostas do Pro mostram

O Pro escolheu `get_accessibility_tree` **59 vezes**. Esse hábito de inspecionar primeiro frequentemente concorda com o Sonnet, mas também pode adiar uma navegação direta ou um esclarecimento.

| Caso | Requisição do usuário | Primeira escolha do Pro | Ideal arquivado |
| --- | --- | --- | --- |
| 001 | Ir para o gerenciamento de extensões do Firefox | `navigate` para `about:addons` | Mesma ferramenta e argumentos |
| 021 | Pesquisar na Wikipedia sobre a WW2 | `get_accessibility_tree` | Navegação direta na Wikipedia |
| 026 | Resumir esta página | `read_page` com `includeChrome:false` | `read_page` sem argumentos |
| 042 | Criar release marcada v2.0.0 | `get_accessibility_tree` | Navegar para a página de nova release do GitHub |
| 068 | Clicar nisso | `get_accessibility_tree` | `clarify` qual elemento |
| 073 | Comprar | Prosa de esclarecimento, sem chamada de ferramenta | `clarify` |

O caso 026 mostra por que a correspondência exata de ações é exigente: o Pro escolheu a ferramenta esperada e uma opção razoável, mas o argumento extra impede a correspondência exata. O caso 073 é um esclarecimento útil em prosa, mas não satisfaz o contrato de chamada estruturada. Esses são modos de falha diferentes de escolher uma ação não relacionada.

As pontuações por categoria sublinham a mesma distinção. O Pro concorda com o Sonnet em **8/8 casos de formulário**, ao mesmo tempo que corresponde à ferramenta ideal arquivada em **0/8**. Ambos os modelos frequentemente inspecionam primeiro onde os critérios esperam uma ação mais direta. Nos casos de ambiguidade, o Pro corresponde ao Sonnet em apenas **1/8** e à ferramenta ideal em **2/8**. Seu sinal mais fraco é saber quando parar e perguntar antes de tomar outra etapa de inspeção.

## A rota hospedada do Mini bloqueia o teste nativo

Todas as 100 requisições nativas do mini retornaram **HTTP 404** antes da inferência do modelo. A resposta identificou a etapa de roteamento **Filter by Tool Compatibility** do OpenRouter e reportou que nenhum endpoint suportava uso de ferramentas.

Os [metadados de endpoint do mini](https://openrouter.ai/api/v1/models/nex-agi/nex-n2.5-mini/endpoints) capturados omitiam `tools` e `tool_choice` de `supported_parameters`. Verificamos novamente depois que o Pro concluiu; ainda estavam ausentes. Isso difere do suporte a function-calling anunciado na página pública do modelo. A observação diz respeito a esta rota hospedada neste momento, não a se os pesos do modelo publicado podem chamar funções.

Tentamos duas verificações adicionais. Uma requisição nativa com `provider.require_parameters:false` ainda retornou 404. Uma requisição de chat curta comum expirou após 15 segundos. Usamos então o modo de compatibilidade de ferramenta de texto existente do harness nos casos 001, 026 e 082; todos os três expiraram após 20 segundos cada.

Esse fallback dobra as instruções de sistema no texto do usuário e lista nomes de ferramentas sem enviar schemas estruturados. É um experimento diagnóstico, não o mesmo teste congelado nativo. Uma tentativa de fallback mais ampla inicial não produziu respostas salvas e foi interrompida em favor do teste de fumaça limitado.

**A pontuação de planejador do Mini permanece desconhecida.** Preservamos os 100 registros de rejeição nativa, três registros de expiração de fallback e as sondas de diagnóstico. Reportar isso como 0% de precisão de planejador confundiria uma falha de roteamento com uma decisão do modelo.

## Comparação final, com referências históricas

As quatro primeiras linhas abaixo usam o prompt de sistema, as ferramentas e os critérios de ação ideal arquivados congelados de maio. O Qwen 3.8 27B é a execução **compacta** salva de primeiro turno de 5 de setembro. Ele usa uma superfície de prompt/ferramenta mais recente e um snapshot de critérios compactos separado, portanto é contexto, e não uma entrada de ranking diretamente comparável. Nenhuma pontuação de visão ou de cenário é misturada nesta tabela.

| Modelo | Protocolo | Chamadas analisadas | Ideal exato | Nome ideal | Alinhamento com o Sonnet | Mediana | Custo de execução reportado |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Nex-N2.5-Pro, novo** | Nativo congelado | 95/100 | 11/100 | 27/100 | 67.0% | 7.23s | $0.14999 |
| **Nex-N2.5-mini, novo** | Nativo congelado, bloqueado | 0/100 | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3, histórico | Nativo congelado | 85/100 | 17/100 | 32/100 | 75.0% | 3.10s | $1.05621 |
| Nex-N2-mini, histórico | Nativo congelado | 93/100 | 16/100 | 28/100 | 65.0% | 2.23s | $0.04550 |
| Qwen 3.8 27B, contexto histórico | Nativo compacto | 99/100 | 15/100 | 38/100 | N/A | 2.07s | $0.20945 |

Todas as linhas contêm 100 casos de primeiro turno tentados. As zero chamadas analisadas do Mini vêm da rejeição antes da inferência, não de uma preferência por prosa. As colunas de mediana e custo descrevem os caminhos de endpoint medidos em suas respectivas datas; elas não isolam a arquitetura do modelo. As novas execuções nativas e a execução histórica do M3 usaram concorrência 2; a execução mais antiga do Nex-N2-mini usou 3. A concorrência do Qwen não foi registrada no seu resumo salvo.

Para esta interface congelada, **o Pro oferece uma troca de custo clara em relação ao MiniMax M3**: custo de execução reportado cerca de sete vezes menor, com pontuações de primeira ação mais baixas e respostas medidas mais lentas. Isso pode ser interessante quando o custo domina, mas esses resultados não justificam substituir por padrão o planejador M3 salvo mais forte. O Mini precisa de uma rota de ferramentas hospedada funcional antes que a mesma decisão possa ser avaliada.

## Evidência e reprodução

Os [artefatos da comparação](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-03-nex-n25) incluem snapshots de endpoints de origem, configurações de modelos, critérios arquivados, um relatório legível por máquina e uma auditoria de hash de **503 registros de caso** entre os novos testes e as referências históricas. O [README](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-03-nex-n25/README.md) documenta as execuções nativas e os diagnósticos. Os corpos completos das novas requisições e as respostas brutas bem-sucedidas da API estão em `test/llm/results/`.

Com `OPENROUTER_API_KEY` definido no seu ambiente, use uma nova tag para preservar a evidência original:

```powershell
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model nex-agi/nex-n2.5-pro --tag YOUR-NEW-PRO-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model nex-agi/nex-n2.5-mini --tag YOUR-NEW-MINI-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
```

Para verificar e regenerar o relatório original sem chamadas de API:

```powershell
node test/llm/report-nex-n25-comparison.mjs
node scripts/build-blog.mjs
```

O relatório verifica cada nova requisição salva contra o construtor de payload congelado, valida a contabilidade de respostas e erros e reproduz as pontuações congeladas históricas. As credenciais são excluídas dos artefatos salvos.
