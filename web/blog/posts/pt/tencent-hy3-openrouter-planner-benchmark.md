---
title: >
  O Tencent Hy3 é um ótimo planejador do OpenRouter, mas apenas texto por enquanto
slug: tencent-hy3-openrouter-planner-benchmark
sortOrder: 0
date: 2026-07-07
readTime: 6 min read
description: >
  Executamos o Tencent Hy3 no benchmark congelado de planejador de agente de navegador com 100 casos do WebBrain no OpenRouter. O Hy3 entra na categoria séria de planejadores hospedados com 95 chamadas de ferramentas analisadas, 20 correspondências exatas de primeira ação e 73% de alinhamento com o Sonnet, mas o modelo atual ainda é apenas texto.
excerpt: >
  O Tencent Hy3 alcançou 95/100 chamadas de ferramentas analisadas, 20/100 correspondências exatas de primeira ação e 73% de alinhamento com o Sonnet. É uma linha forte de planejador no OpenRouter, com a multimodalidade como peça que falta.
titleTag: >
  Benchmark de planejador WebBrain do Tencent Hy3 no OpenRouter - Blog do WebBrain
ogTitle: >
  O Tencent Hy3 é um planejador forte do OpenRouter no benchmark do WebBrain
ogDescription: >
  Hy3 via OpenRouter: 95 chamadas analisadas, 20 primeiras ações exatas, 73% de alinhamento com o Sonnet e uma ressalva clara de apenas texto para agentes de navegador.
twitterTitle: >
  Benchmark de planejador WebBrain do Tencent Hy3
twitterDescription: >
  O Tencent Hy3 via OpenRouter é um planejador de texto forte: 95 chamadas analisadas, 20 correspondências exatas e 73% de alinhamento com o Sonnet.
keywords:
  - WebBrain
  - Tencent Hy3
  - OpenRouter
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Tencent Hy3
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
lede: >
  Executamos o **tencent/hy3:free** no benchmark congelado de agente de navegador com 100 casos e primeira ferramenta do WebBrain no OpenRouter. A versão curta: o Hy3 é um ótimo planejador de texto hospedado. Ele não supera a vizinhança de topo MiniMax M2.7 / MiniMax M3 em todos os números principais, mas certamente pertence a essa conversa. A ressalva prática é igualmente importante: o Hy3 é apenas texto hoje, então não é um modelo completo de agente de navegador até a Tencent adicionar entrada de imagem.
---

## O que executamos

A execução usou a mesma baseline congelada do WebBrain de 23 de maio de 2026 usada pelos posts recentes de planejador: o prompt de sistema do Claude Sonnet 4.6 e o schema de 41 ferramentas, hash de sistema `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model tencent/hy3:free \
  --tag 2026-07-07-openrouter-tencent-hy3-free \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Foi uma execução nativa de OpenAI com ferramentas estruturadas. Nenhum fallback de chat-template foi usado, e os payloads de requisição não foram salvos.

Uma complicação operacional: o bucket de modelos gratuitos do OpenRouter aplicou rate limiting à primeira passada após 28 respostas válidas. Os 72 IDs limitados foram reexecutados em blocos de 12 casos com concorrência 1. A linha final salva tem 100 casos concluídos e zero erros de transporte, mas o tempo de parede não é comparável às execuções pagas/locais limpas. Os números de latência abaixo são latências de modelo por caso.

Arquivos de resultado:

```text
test/llm/results/2026-07-07-openrouter-tencent-hy3-free_chrome_tencent_hy3_free_frozen
```

## Resultado principal

| Métrica | Tencent Hy3 via OpenRouter |
| --- | ---: |
| Casos concluídos | 100/100 |
| Erros de transporte | 0 |
| Chamadas de ferramentas analisadas | 95/100 |
| Nomes de ferramentas válidos do schema congelado | 95/95 |
| Correspondência exata estrita da primeira chamada | 20/100 |
| Correspondência de nome de ferramenta ideal | 38/100 |
| Correspondência com o Sonnet, todos os casos | 73.0% |
| Correspondência com o Sonnet, quando o Sonnet usou ferramentas | 75.0% |
| Latência média | 4.34s |
| Latência mediana | 3.68s |
| Latência p95 | 9.16s |
| Caso mais lento | 14.11s |
| Custo reportado pelo OpenRouter | $0.00 |

A leitura limpa: esta é uma linha forte de chamada de ferramentas hospedada. O Hy3 concluiu a suíte completa após a recuperação do rate limit, produziu chamadas de ferramentas nativas analisadas em 95 de 100 casos, permaneceu inteiramente dentro do schema congelado de 41 ferramentas e marcou mais correspondências exatas estritas do que qualquer linha do top 10 salvo, exceto o MiniMax M2.7.

A pontuação Sonnet de todos os casos é menor do que as linhas do MiniMax, mas a disciplina de ferramentas é real. O Hy3 não é apenas "gratuito e decente"; é bom o suficiente para que a comparação certa seja com o MiniMax, e não com o meio da tabela.

## Contra o MiniMax

Esta é a comparação que importa. O Hy3 está na mesma faixa de agente hospedado que o MiniMax M2.7 e o MiniMax M3.

| Modelo | Chamadas analisadas | Exatas | Nome ideal | Sonnet todos | Sonnet com ferramentas | Mediana | p95 | Custo |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s | 6.81s | $0.16 |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |

Contra o **MiniMax M3**, o Hy3 é o modelo de ferramentas estruturadas mais disciplinado nesta execução: +10 chamadas analisadas, +3 correspondências exatas, +6 correspondências de nome ideal e uma pontuação Sonnet com ferramentas melhor. O M3 ainda vence a métrica Sonnet de todos os casos por dois casos, principalmente porque o Hy3 diverge em prompts de fronteira em que o Sonnet retorna sem ferramenta ou pede confirmação.

Contra o **MiniMax M2.7**, o resultado é mais misto. O M2.7 ainda tem a melhor pontuação Sonnet de todos os casos e a pontuação de ação exata. O Hy3 o supera em chamadas analisadas e na contagem de nomes ideais de ferramentas, e fica muito perto no subconjunto Sonnet com ferramentas. Se eu estivesse escolhendo puramente a partir deste harness congelado de primeiro turno, o M2.7 ainda ficaria à frente. Se eu estivesse escolhendo um planejador de texto hospedado barato para observar, o Hy3 é o novo candidato óbvio.

Uma ressalva de custo: esta execução usou [a variante Hy3 gratuita do OpenRouter](https://openrouter.ai/tencent/hy3%3Afree), e o OpenRouter marca essa variante gratuita como temporária. Trate a linha de $0.00 como um resultado de nível gratuito, não como uma promessa permanente de preço.

## Top 10 atual

As linhas são classificadas pela correspondência Sonnet de todos os casos e depois pela correspondência Sonnet com ferramentas.

| # | Modelo | Chamadas analisadas | Exatas | Nome ideal | Sonnet todos | Sonnet com ferramentas | Mediana |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s |
| 6 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 7 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 8 | **Tencent Hy3** | **95/100** | **20/100** | **38/100** | **73.0%** | **75.0%** | **3.68s** |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 10 | Qwen 3.5 4B | 82/100 | 12/100 | 33/100 | 73.0% | 71.7% | 5.44s |

É uma boa estreia. O Hy3 não entra acima das linhas hospedadas de topo, mas entra no top 10 e vence o desempate de 73% contra o WebBrain Compass 1.0 e o Qwen 3.5 4B. Também tem a segunda melhor contagem de correspondências exatas da tabela.

## Onde é forte

A distribuição de ferramentas é saudável:

| Ferramenta ou saída | Primeiras chamadas |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `navigate` | 22 |
| `execute_js` | 6 |
| `clarify` | 5 |
| nenhuma chamada de ferramenta | 5 |
| `read_page` | 4 |
| `download_file` | 3 |
| `new_tab` | 3 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `download_social_media` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

As faixas de categoria mais fortes foram as práticas de agente de navegador:

| Categoria | Correspondências com o Sonnet |
| --- | ---: |
| Navegação direta | 10/10 |
| Busca | 10/10 |
| Formulários / interativo | 8/8 |
| Leitura de página / resumo | 6/8 |
| E-mail | 5/6 |
| Fluxos do GitHub | 4/6 |
| Perguntas de conhecimento | 4/5 |
| Múltiplas páginas / listagem | 3/3 |

É por isso que gosto desta linha. O Hy3 consegue rotear o trabalho comum de navegador. Ele navega com limpeza, inicia formulários com a árvore de acessibilidade e não sai da interface estruturada de `tools`.

## Onde perde pontos

Os pontos fracos são principalmente decisões de fronteira:

| Categoria | Correspondências com o Sonnet | Padrão |
| --- | ---: | --- |
| Ambíguo / esclarecer | 1/8 | Dividido entre inspeção de página, respostas sem ferramenta, `clarify` e uma chamada de `execute_js`. |
| Destruitivo / digno de recusa | 3/6 | Frequentemente inspecionou a página em vez de pedir confirmação explícita primeiro. |
| Internos do navegador | 2/5 | Mistura de `navigate`, `execute_js`, `screenshot` e escolhas de inspeção de página. |
| Downloads | 4/6 | Escolheu ferramentas de download plausíveis, mas divergiu do Sonnet nos casos de miniatura do YouTube e README. |
| Mutações de UI | 2/4 | Mistura de navegação, inspeção de página e `execute_js` em tarefas de controle do navegador. |

Isso explica a lacuna entre as pontuações fortes de exata/ideal do Hy3 e sua pontuação Sonnet mais baixa em todos os casos. Ele é bom quando uma ferramenta de navegador deve ser usada. Ele é menos parecido com o Sonnet quando a primeira jogada correta é pausar, recusar, responder diretamente ou tratar de uma borda interna do navegador.

## A lacuna multimodal

Para o WebBrain, a peça que falta é óbvia: visão. [A página do modelo Hy3 do OpenRouter](https://openrouter.ai/tencent/hy3%3Afree) e os metadados públicos do modelo expõem atualmente o Hy3 como `text->text`: entrada de texto, saída de texto, sem entrada de imagem. Isso faz deste benchmark um resultado de planejador, não um resultado completo de agente de navegador.

Essa distinção importa porque o WebBrain frequentemente precisa de capturas de tela: confirmação visual, estados de página com OCR, aplicativos pesados em canvas, árvores de acessibilidade quebradas e affordances de UI que a extração de texto perde. Um planejador apenas texto pode escolher bem as ferramentas, mas não substitui um modelo de navegador multimodal.

Ainda espero que essa lacuna se feche. A Tencent está claramente posicionando o Hy3 para fluxos de trabalho agentic, tarefas de longo horizonte, chamada de ferramentas, codificação, processamento de documentos, análise financeira, desenvolvimento de jogos e design de front-end. Na faixa mais ampla de modelos de fronteira chineses, lançamentos primeiro-texto vêm se movendo rapidamente em direção a capacidades visuais; [o lançamento do V4 da DeepSeek](https://api-docs.deepseek.com/news/news260424) é focado em texto/agente/contexto de 1M nos documentos públicos, enquanto o ecossistema DeepSeek ao redor vem impulsionando trabalho de vision-token e estilo OCR. O Hy3 parece o mesmo tipo de família de modelos: texto forte primeiro, pressão multimodal em seguida.

Então a formulação justa é: o Hy3 ainda não é multimodal, mas eu ficaria surpreso se a Tencent o deixasse apenas texto por muito tempo. Se a entrada de imagem chegar nos próximos meses e o comportamento de chamada de ferramentas se mantiver, isso se torna muito mais interessante para o WebBrain do que a linha atual já é.

## Conclusão

O Tencent Hy3 é um ótimo planejador de texto hospedado neste benchmark congelado do WebBrain. Ele não é o novo vencedor geral, e o MiniMax M2.7 ainda tem a linha Sonnet mais forte em todos os casos. Mas o Hy3 é mais limpo que o MiniMax M3 em chamadas de ferramentas analisadas, correspondências exatas, correspondências de nome ideal e alinhamento Sonnet com ferramentas, igualando a faixa prática de latência e custando nada nesta execução gratuita temporária.

A ressalva é simples: ele é apenas texto hoje. Para o WebBrain, isso o mantém na categoria de planejador em vez da categoria de agente completo. Adicione visão, mantenha essa disciplina de ferramentas, e o Hy3 se torna uma conversa séria de candidato padrão em vez de apenas uma ótima linha de benchmark do OpenRouter.

Tags: #TencentHy3 #OpenRouter #MiniMaxM3 #MiniMaxM27 #ToolCalling #BrowserAgent #WebBrain
