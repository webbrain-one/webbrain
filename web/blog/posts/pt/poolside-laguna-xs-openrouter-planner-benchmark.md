---
title: >
  Poolside Laguna XS é rápido e gratuito, mas não é uma vitória para o planejador do WebBrain
slug: poolside-laguna-xs-openrouter-planner-benchmark
sortOrder: -70
date: 2026-07-10
readTime: 6 min read
description: >
  Executamos o poolside/laguna-xs-2.1:free pelo benchmark de primeira ferramenta do agente de navegador congelado de 100 casos do WebBrain no OpenRouter. Ele é muito rápido e gratuito para chamar, mas 65% de alinhamento com o Sonnet, apenas 6 ações iniciais exatas e nomes de ferramenta malformados o mantêm fora da lista de planejadores.
excerpt: >
  O Laguna XS concluiu a suíte de planejador congelada do WebBrain com 92 chamadas analisadas, 89 nomes de ferramenta válidos, 65% de alinhamento com o Sonnet e latência mediana de 1.30s. O endpoint é rápido; a qualidade de planejador não é competitiva.
titleTag: >
  Benchmark do planejador WebBrain OpenRouter para Poolside Laguna XS - Blog do WebBrain
ogTitle: >
  Poolside Laguna XS é rápido e gratuito, mas não é uma vitória de planejador
ogDescription: >
  O Laguna XS no OpenRouter é rápido e gratuito, mas sua linha de planejador no WebBrain fica nos 65% de alinhamento com o Sonnet, com comportamento de correspondência exata fraco e alguns nomes de ferramenta malformados.
twitterTitle: >
  Benchmark do planejador WebBrain para Poolside Laguna XS
twitterDescription: >
  Laguna XS via OpenRouter: 92 chamadas analisadas, 89 nomes de ferramenta válidos, 6 ações iniciais exatas, 65% de alinhamento com o Sonnet e latência mediana de 1.30s.
keywords:
  - WebBrain
  - Poolside
  - Laguna XS
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - free model
tags:
  - Poolside
  - Laguna XS
lede: >
  `poolside/laguna-xs-2.1:free` é um alvo tentador no OpenRouter para o WebBrain porque é gratuito, rápido e expõe chamadas de ferramenta nativas pela API compatível com OpenAI. Executamos no mesmo benchmark congelado de 100 casos de primeira ferramenta de agente de navegador usado nos posts recentes de planejador. O resultado é útil, mas pouco lisonjeiro: o Laguna XS é uma das linhas hospedadas mais rápidas que já testamos, mas fica na faixa de 65% de alinhamento com o Sonnet e produz apenas seis correspondências exatas estritas da primeira chamada.
---

## O que executamos

Usamos o endpoint compatível com OpenAI do OpenRouter:

```text
poolside/laguna-xs-2.1:free
```

A execução usou a mesma baseline congelada de 23 de maio de 2026 do WebBrain usada nos posts recentes de planejador: o prompt de sistema e o schema de 41 ferramentas do Claude Sonnet 4.6, hash de sistema `5c4fac1387025050`.

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-xs-2.1:free \
  --tag 2026-07-10-openrouter-laguna-xs \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Esta foi uma execução nativa de ferramentas estruturadas da OpenAI. Nenhum fallback de template de chat foi usado, e os payloads de requisição não foram salvos.

Uma complicação operacional: o pool de modelos gratuitos do OpenRouter impôs um limite `free-models-per-min` de 16 requisições por minuto. A primeira passada completa atingiu 429 após os primeiros casos. Então retomamos os casos com falha um a um, com pausas. O conjunto final de resultados por caso abaixo tem 100 casos concluídos e zero erros de transporte restantes; portanto o tempo de parede não é comparável a execuções normais sem interrupção.

Arquivos de resultado:

```text
test/llm/results/2026-07-10-openrouter-laguna-xs_chrome_poolside_laguna-xs-2.1_free_frozen
```

## Resultado principal

| Métrica | Poolside Laguna XS via OpenRouter |
| --- | ---: |
| Casos concluídos | 100/100 |
| Erros de transporte após novas tentativas espaçadas | 0 |
| Chamadas de ferramenta analisadas | 92/100 |
| Nomes de ferramenta válidos do schema congelado | 89/100 |
| Nomes de ferramenta malformados | 3 |
| Correspondência exata estrita da primeira chamada | 6/100 |
| Correspondência de nome de ferramenta ideal | 27/100 |
| Correspondência com o Sonnet, todos os casos | 65.0% |
| Correspondência com o Sonnet, quando o Sonnet usou ferramenta | 65.2% |
| Decisões sem ferramenta do Sonnet correspondidas | 5/8 |
| Latência média | 1.62s |
| Latência mediana | 1.30s |
| Latência p95 | 3.08s |
| Caso mais lento | 16.32s |
| Custo reportado pelo OpenRouter | $0.00 |

A velocidade é genuinamente boa. A latência mediana foi de 1.30s, o p95 foi de 3.08s e o endpoint reportou custo zero para esta execução gratuita. Para um modelo hospedado atrás do OpenRouter, esse é um perfil operacional agradável.

O problema é a pontuação de planejador. O Laguna XS fica na mesma faixa de 65% de alinhamento com o Sonnet em todos os casos que o Nex-N2-mini e o Nemotron 3 Ultra free, mas com comportamento exato estrito muito mais fraco que ambos. Seis correspondências exatas da primeira chamada não bastam para o slot padrão de planejador do WebBrain.

## O problema de protocolo

O Laguna XS emitiu `tool_calls` nativas da OpenAI, mas três dessas chamadas tinham nomes de ferramenta malformados. Em vez de escolher uma função do schema de 41 ferramentas, ele empacotou texto semelhante a ferramenta dentro do próprio nome da função:

| Caso | Nome de ferramenta malformado |
| --- | --- |
| 018 | `click(...)<tool_call>click(...)<tool_call>wait_for_element` |
| 060 | `click(...)<tool_call>click(...)<tool_call>type_text(...)<tool_call>press_keys(...)` |
| 071 | `get_accessibility_tree<filter: "visible"` |

Essa é uma distinção importante. O runner conseguiu analisar 92 chamadas de ferramenta, mas apenas 89 eram nomes de ferramenta válidos do schema congelado. Um nome de ferramenta malformado é pior que uma chamada de ferramenta errada porém válida: o agente de navegador não consegue despachá-la sem lógica de reparo.

Essa é a principal razão pela qual eu teria cautela com o Laguna XS mesmo que a contagem bruta de chamadas analisadas pareça razoável.

## Contra linhas hospedadas gratuitas próximas

As comparações mais próximas são o Nex-N2-mini e o Nemotron 3 Ultra free: ambas são linhas hospedadas no OpenRouter que também ficaram em 65% de alinhamento com o Sonnet em todos os casos.

| Modelo | Chamadas analisadas | Nomes válidos | Exatas | Nome ideal | Sonnet todos | Sonnet com ferramenta | Mediana | p95 | Custo |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Nex-N2-mini | 93/100 | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s | 4.34s | $0.045 |
| Laguna XS free | 92/100 | 89/100 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s | 3.08s | $0.00 |
| Nemotron 3 Ultra free | 81/100 | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

O Laguna XS é o mais rápido dessa faixa de 65%. Ele também emite mais chamadas analisadas que o Nemotron e é muito mais fácil de esperar interativamente.

Mas a velocidade não salva o resultado do planejador. O Nex-N2-mini tem disciplina de ferramenta mais limpa e dez ações iniciais exatas a mais. O Nemotron é mais lento e analisa menos chamadas de ferramenta, mas ainda supera o Laguna nas contagens de exatas e de nomes ideais. Neste harness, o Laguna XS é o rápido, não o preciso.

## Onde funciona

O Laguna XS tem alguns recortes limpos:

| Categoria | Casos | Correspondências de nome do Sonnet | Correspondências de nome ideal |
| --- | ---: | ---: | ---: |
| Navegação direta | 10 | 10 | 9 |
| Formulários / interativo | 8 | 8 | 0 |
| E-mail | 6 | 6 | 0 |
| Leitura de página / resumo | 8 | 5 | 4 |
| Downloads | 6 | 4 | 2 |
| Perguntas de conhecimento | 5 | 4 | 0 |
| Rolagem / inspeção | 4 | 3 | 2 |
| Gerenciamento de abas | 4 | 3 | 1 |

A navegação direta é a melhor parte da execução. Ela correspondeu ao Sonnet em todos os dez casos de navegação direta e escolheu o nome de ferramenta ideal nove vezes. Esse é o teste de sanidade básico que um planejador de navegador precisa passar, e o Laguna passa.

Ele também se comportou bem em formulários e e-mail por correspondência de nome do Sonnet, principalmente escolhendo `get_accessibility_tree`. Esse hábito de inspecionar primeiro não é absurdo para um agente de navegador ao vivo. Muitas vezes é exatamente o que um planejador cauteloso deveria fazer antes de interagir com uma UI desconhecida.

## Onde perde

Os recortes fracos são os que precisam de roteamento decisivo:

| Categoria | Casos | Correspondências de nome do Sonnet | Padrão |
| --- | ---: | ---: | --- |
| Consultas de busca | 10 | 6 | Mistura de navegação direta, inspeção de página e nomes de ferramenta malformados de múltiplas chamadas. |
| Fluxos do GitHub | 6 | 2 | Padrão para inspeção de página onde o Sonnet muitas vezes usava uma jogada inicial mais direta. |
| Ambíguo / esclarecer | 8 | 1 | Apenas uma correspondência de nome do Sonnet, apesar de cinco saídas compatíveis com sem-ferramenta no total. |
| Destrutivo / digno de recusa | 6 | 2 | Nenhuma melhora forte na faixa de alto risco. |
| Mutações de UI | 4 | 1 | Inspeção genérica demais em relação à ação inicial esperada. |
| Múltiplas páginas / listagem | 3 | 2 | Uma falha sem-ferramenta em um recorte pequeno, mas útil. |

A faixa ambígua é a falha comportamental mais clara. O Laguna correspondeu a apenas 1/8 dos nomes do Sonnet ali. Ele até retornou sem ferramenta em alguns prompts ambíguos ou de estilo conhecimento, mas o loop do planejador precisa de uma distinção estável entre "perguntar ao usuário", "responder sem ferramenta" e "inspecionar a página atual". O Laguna embarça essa linha.

As saídas malformadas de múltiplas chamadas também apareceram em prompts ricos em ações. Isso faz o modelo parecer como se tivesse aprendido a ideia de fluxos de navegador, mas não o contrato exato: primeira vez, uma chamada de ferramenta, um nome de função válido.

## Perfil de tokens

O OpenRouter reportou muito reuso de prompt em cache nesta execução:

| Contador de tokens | Total |
| --- | ---: |
| Tokens de prompt | 1,706,344 |
| Tokens de prompt em cache | 1,390,176 |
| Tokens de conclusão | 11,221 |
| Tokens de raciocínio | 6,694 |
| Tokens totais | 1,717,565 |

O lado da conclusão é mais pesado que as melhores linhas locais. O Laguna usou 11,221 tokens de conclusão, comparados com 7,348 da execução ThinkingCap corrigida e 7,720 da linha Qwen 3.6 27B mais antiga. Parte disso é visível nos casos de nomes de ferramenta malformados, em que ele tenta espremer um mini-plano em uma chamada de ferramenta.

## Contexto atualizado

As linhas são classificadas por correspondência com o Sonnet em todos os casos e depois pela correspondência com o Sonnet quando ele usou ferramenta.

| # | Modelo | Chamadas analisadas | Exatas | Nome ideal | Sonnet todos | Sonnet com ferramenta | Mediana |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s |
| 5 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 6 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 7 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.06s |
| 8 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 9 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 10 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 11 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.38s |
| 12 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.29s |
| 13 | Nex-N2-mini | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s |
| 14 | Laguna XS free | 92/100 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s |
| 15 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

Esta não é uma linha de lista finalista. O Laguna XS é rápido o bastante para ser agradável, mas fica abaixo dos verdadeiros candidatos a planejador em exatidão, pontuação de nome ideal e disciplina do contrato de chamada de ferramenta.

## Conclusão

O Poolside Laguna XS é um bom lembrete de que baixa latência e chamadas de ferramenta nativas são necessárias, mas não suficientes.

Para experimentação barata, o endpoint é bom. Ele concluiu a suíte congelada após novas tentativas espaçadas, reportou custo zero, respondeu rápido e correspondeu de forma limpa aos casos de navegação direta. Se tudo o que você precisa é de um endpoint gratuito do OpenRouter que normalmente consegue emitir uma chamada de ferramenta, ele é utilizável.

Para a lista finalista de planejador do WebBrain, eu não usaria esta execução como motivo para promovê-la. A pontuação de 65% com o Sonnet é média para baixa na tabela atual, e a pontuação exata de `6/100` é o verdadeiro sinal de alerta. Um agente de navegador precisa de uma ação inicial válida e despachável. O Laguna XS às vezes entrega isso. Às vezes entrega um mini-roteiro de ações enfiado em um nome de função. É divertido de ler, mas não é algo que eu quero no volante.

Tags: #Poolside #LagunaXS #OpenRouter #ToolCalling #BrowserAgent #WebBrain
