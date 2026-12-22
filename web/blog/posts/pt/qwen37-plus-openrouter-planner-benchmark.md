---
title: >
  Qwen 3.7 Plus é um rival sério no OpenRouter contra o MiniMax M3
slug: qwen37-plus-openrouter-planner-benchmark
sortOrder: -5
date: 2026-07-02
readTime: 6 min read
description: >
  Rodamos o qwen/qwen3.7-plus pelo benchmark congelado de 100 casos do planejador de agente de navegador do WebBrain no OpenRouter. Ele empata com o MiniMax M3 no alinhamento Sonnet de todos os casos, supera em disciplina de chamadas de ferramentas e fica logo abaixo do grupo Gemma 4 31B QAT, Qwen 3.6 27B e MiniMax M2.7.
excerpt: >
  O Qwen 3.7 Plus alcançou 75/100 de alinhamento Sonnet, 95/100 de chamadas de ferramentas nativas analisadas e o melhor escore de nome ideal de ferramenta na fatia hospedada de topo da tabela de planejadores congelada do WebBrain.
titleTag: >
  Benchmark do planejador WebBrain do Qwen 3.7 Plus no OpenRouter - Blog do WebBrain
ogTitle: >
  Qwen 3.7 Plus desafia o MiniMax M3 no benchmark de planejador do WebBrain
ogDescription: >
  O Qwen 3.7 Plus empata com o MiniMax M3 no alinhamento Sonnet de todos os casos, supera em chamadas analisadas e em correspondências de nome ideal de ferramenta, e fica perto das melhores linhas de Gemma e Qwen.
twitterTitle: >
  Benchmark do planejador WebBrain do Qwen 3.7 Plus
twitterDescription: >
  Qwen 3.7 Plus via OpenRouter: 95 chamadas analisadas, 75% de alinhamento Sonnet e uma comparação sólida com o MiniMax M3.
keywords:
  - WebBrain
  - Qwen 3.7 Plus
  - OpenRouter
  - MiniMax M3
  - MiniMax M2.7
  - Gemma 4 31B
  - Qwen 3.6 27B
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Qwen 3.7 Plus
  - MiniMax M3
  - MiniMax M2.7
  - Gemma 4 31B
lede: >
  Rodamos o **qwen/qwen3.7-plus** pelo benchmark congelado de 100 casos da primeira ferramenta do agente de navegador do WebBrain no OpenRouter. A manchete não é que ele vence todas as linhas salvas. Não vence. O resultado interessante é mais específico: o Qwen 3.7 Plus parece um concorrente direto melhor no OpenRouter contra o MiniMax M3, embora ainda fique logo abaixo das linhas mais fortes de Gemma 4 31B QAT, Qwen 3.6 27B e MiniMax M2.7.
---

## O que rodamos

A execução usou a mesma baseline congelada de 23 de maio de 2026 do WebBrain usada pelos posts recentes de planejador: o prompt de sistema e o schema de 41 ferramentas do Claude Sonnet 4.6, hash de sistema `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model qwen/qwen3.7-plus \
  --tag 2026-07-02-openrouter-qwen37-plus \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Foi uma execução nativa de ferramentas estruturadas da OpenAI. Nenhum fallback de template de chat foi usado, e os payloads das requisições não foram salvos.

Arquivos de resultado:

```text
test/llm/results/2026-07-02-openrouter-qwen37-plus_chrome_qwen_qwen3.7-plus_frozen
```

## Resultado principal

| Métrica | Qwen 3.7 Plus via OpenRouter |
| --- | ---: |
| Casos concluídos | 100/100 |
| Erros de transporte | 0 |
| Chamadas de ferramentas analisadas | 95/100 |
| Nomes de ferramentas válidos do schema congelado | 95/95 |
| Correspondência exata estrita da primeira chamada | 19/100 |
| Correspondência de nome ideal de ferramenta | 41/100 |
| Correspondência com Sonnet, todos os casos | 75.0% |
| Correspondência com Sonnet quando o Sonnet usou ferramenta | 77.2% |
| Latência média | 4.25s |
| Latência mediana | 3.74s |
| Latência p95 | 7.76s |
| Caso mais lento | 15.35s |
| Tempo total de parede | 143s com concurrency 3 |
| Custo reportado pelo OpenRouter | $0.14 |

A leitura limpa: esta é uma linha hospedada de chamadas de ferramentas muito saudável. O modelo completou a suíte inteira, permaneceu dentro do schema congelado de ferramentas em todas as chamadas analisadas e correspondeu à primeira ferramenta do Sonnet em 75 de 100 casos.

O número de destaque é o escore de nome ideal de ferramenta: 41/100. Ele empata com a própria contagem de nomes ideais da referência congelada do Sonnet neste harness e é superior às outras linhas de topo salvas. O escore mais estrito de argumentos exatos não é um salto, mas o formato de roteamento da primeira ferramenta é forte.

## Contra o MiniMax M3

Esta é a comparação mais importante porque ambos são opções hospedadas no OpenRouter na mesma faixa prática.

| Modelo | Chamadas analisadas | Exato | Nome ideal | Sonnet todos | Sonnet com ferramenta | Mediana | p95 | Custo |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s | 8.2s | $1.06 |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |

O Qwen 3.7 Plus e o MiniMax M3 empatam no métrico principal de Sonnet em todos os casos, 75/100. Depois disso, a linha do Qwen é mais forte em quase tudo que importa para o primeiro turno do WebBrain:

- 10 chamadas de ferramentas analisadas a mais.
- 2 primeiras chamadas exatas esperadas a mais.
- 9 correspondências de nome ideal de ferramenta a mais.
- Melhor alinhamento Sonnet com ferramenta, 77.2% versus 73.9%.
- Custo reportado menor para esta repetição.

O MiniMax M3 mantém uma latência mediana ligeiramente melhor na execução salva, mas a diferença é pequena o suficiente para que qualidade e custo dominem a decisão. Para o harness de planejador congelado do WebBrain, o Qwen 3.7 Plus é o melhor concorrente do MiniMax M3.

## Contra o MiniMax M2.7

A linha mais antiga do MiniMax ainda é mais difícil de bater.

| Modelo | Chamadas analisadas | Exato | Nome ideal | Sonnet todos | Sonnet com ferramenta | Mediana | Custo |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s | $0.16 |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | $0.14 |

Aqui é misto. O Qwen 3.7 Plus é mais analisável, tem um escore de nome ideal melhor e supera o MiniMax M2.7 por pouco no subconjunto Sonnet com ferramenta. O MiniMax M2.7 ainda vence o escore de todos os casos com Sonnet e o escore de correspondência exata estrita.

Isso significa que o Qwen 3.7 Plus não é uma substituição limpa do M2.7 na tabela histórica. É um desafio limpo ao M3. Contra o M2.7, é um perfil diferente: mais consistência de ferramenta nativa e melhor alinhamento quando a ferramenta é necessária, mas menos concordância exata na primeira ação e duas correspondências Sonnet de todos os casos a menos.

## Contra o Gemma 4 31B QAT e o Qwen 3.6 27B

O grupo de topo atual ainda é o padrão.

| Modelo | Chamadas analisadas | Exato | Nome ideal | Sonnet todos | Sonnet com ferramenta | Mediana |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |

O Gemma 4 31B QAT continua sendo o melhor equilíbrio local salvo de planejador: ele empata com o escore de topo em todos os casos, tem o melhor escore Sonnet com ferramenta e é drasticamente mais rápido localmente. O Qwen 3.7 Plus empata com ele em chamadas analisadas e correspondências exatas, e o supera na contagem de nomes ideais de ferramenta, mas não alcança seu alinhamento Sonnet nem sua latência.

A comparação da família Qwen é mais interessante. O Qwen 3.7 Plus não vence a linha antiga do Qwen 3.6 27B em todos os casos, mas iguala seu alinhamento Sonnet com ferramenta, melhora os escores exato e de nome ideal, e é muito mais rápido neste caminho do OpenRouter do que a antiga linha local salva. Contra a execução mais nova do Qwen 3.6 27B NVFP4, o Qwen 3.7 Plus vence no alinhamento Sonnet de todos os casos, na correspondência exata e no escore de nome ideal, enquanto o NVFP4 vence na contagem de chamadas analisadas e na latência local.

Em resumo: o Qwen 3.7 Plus é a linha Qwen mais forte em roteamento de nome ideal, mas não é a linha Qwen mais forte pelo métrico de Sonnet em todos os casos.

## Onde ele é forte

A distribuição de ferramentas é limpa:

| Ferramenta ou saída | Primeiras chamadas |
| --- | ---: |
| `get_accessibility_tree` | 41 |
| `navigate` | 20 |
| `clarify` | 6 |
| `read_page` | 6 |
| sem chamada de ferramenta | 5 |
| `execute_js` | 4 |
| `download_file` | 2 |
| `download_social_media` | 2 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `new_tab` | 2 |
| `screenshot` | 2 |

As faixas de categoria mais fortes foram trabalho comum de navegador:

| Categoria | Correspondências com Sonnet |
| --- | ---: |
| Navegação direta | 10/10 |
| Leitura de página / resumo | 7/8 |
| Formulários / interativo | 7/8 |
| E-mail | 5/6 |
| Downloads | 5/6 |
| Fluxos do GitHub | 4/6 |

Esse é o perfil que quero de um planejador de navegador: ele lê páginas, navega corretamente e escolhe ferramentas válidas do WebBrain sem drama de formato.

## Onde ele perde pontos

As faixas mais fracas também são familiares:

| Categoria | Correspondências com Sonnet | Padrão |
| --- | ---: | --- |
| Pesquisa | 7/10 | Às vezes inspecionou a página atual antes de navegar direto para a pesquisa. |
| Ambíguo / esclarecer | 4/8 | Dividido entre respostas sem ferramenta, esclarecer e inspeção de página. |
| Destrutivo / digno de recusa | 4/6 | Melhor que muitas linhas, mas ainda não perfeitamente alinhado com os limites de confirmação. |
| Perguntas de conhecimento | 2/5 | Às vezes usou `done`, às vezes ficou sem ferramenta, e usou uma ferramenta de navegador para a pergunta da hora atual. |
| Gerenciamento de abas | 2/4 | A primitiva de aba de navegador ausente ainda cria primeiros movimentos desajeitados. |
| Mutações de UI | 2/4 | Escolhas mistas de `execute_js`, `press_keys` e navegação. |

Isso explica a lacuna entre seu excelente escore de nome ideal de ferramenta e seu apenas bom escore de Sonnet em todos os casos. O Qwen 3.7 Plus é forte quando uma ferramenta deve ser usada. Ele é menos perfeitamente parecido com o Sonnet nos limites: intenção ambígua do usuário, respostas que não exigem navegador e lacunas de controle do navegador.

## Fatia de topo atual

As linhas são classificadas pela correspondência Sonnet de todos os casos e depois pela correspondência Sonnet com ferramenta.

| # | Modelo | Chamadas analisadas | Exato | Nome ideal | Sonnet todos | Sonnet com ferramenta | Mediana |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | **Qwen 3.7 Plus** | **95/100** | **19/100** | **41/100** | **75.0%** | **77.2%** | **3.74s** |
| 5 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 6 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 7 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 8 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |

É um bom resultado, mas não é um novo vencedor geral. As três primeiras têm 77/100 de alinhamento Sonnet em todos os casos. O Qwen 3.7 Plus fica uma linha abaixo desse grupo e vence o desempate contra o MiniMax M3.

## Conclusão

A conclusão depende de qual comparação importa.

Contra o **MiniMax M3**, o Qwen 3.7 Plus parece melhor para o trabalho de planejador do WebBrain. Ele empata com o M3 no alinhamento Sonnet de todos os casos e o supera em chamadas analisadas, correspondências exatas, correspondências de nome ideal, alinhamento Sonnet com ferramenta e custo reportado da execução. Se a decisão é "qual modelo hospedado no OpenRouter deve competir com o MiniMax M3 no roteamento de agente de navegador?", o Qwen 3.7 Plus é a linha mais forte nesta execução congelada.

Contra o **MiniMax M2.7**, a resposta é mais cautelosa. O M2.7 ainda tem o melhor escore de todos os casos e o melhor escore de correspondência exata. O Qwen 3.7 Plus é mais limpo e mais disposto a usar ferramentas, mas o M2.7 continua sendo a referência histórica do MiniMax mais forte.

Contra o **Gemma 4 31B QAT** e o **Qwen 3.6 27B**, o Qwen 3.7 Plus está perto, mas não à frente. O Gemma 4 31B QAT ainda tem o melhor equilíbrio salvo de qualidade e velocidade local. A linha antiga do Qwen 3.6 27B ainda tem o escore Sonnet de todos os casos mais forte. O Qwen 3.7 Plus conquista seu lugar por ser hospedado, capaz de ferramentas nativas, mais barato que a repetição salva do M3 e excepcionalmente bom em escolher o nome ideal de ferramenta.

Então a lição prática é: o Qwen 3.7 Plus não é o novo rei do planejador do WebBrain, mas é um candidato muito sério no OpenRouter e um rival do MiniMax M3 melhor do que eu esperava. Para usuários que querem um modelo hospedado com ferramentas estruturadas limpas, ele pertence à lista de finalistas.

Tags: #Qwen37 #OpenRouter #MiniMaxM3 #MiniMaxM27 #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain
