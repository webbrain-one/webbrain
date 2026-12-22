---
title: >
  MiniMax M3 e WebBrain Compass 1.0 entram no benchmark congelado de planejador do WebBrain
slug: minimax-m3-webbrain-cloud-tool-calling
sortOrder: -10
date: 2026-06-21
readTime: 6 min read
description: >
  Executamos o MiniMax M3 pelo OpenRouter e o WebBrain Compass 1.0 pelo api.webbrain.one contra o benchmark congelado de 100 casos de primeira ferramenta de agente de navegador do WebBrain, e depois atualizamos a tabela de comparação do Sonnet 4.6.
excerpt: >
  O MiniMax M3 ficou com 75% de alinhamento de primeira ferramenta com o Sonnet, abaixo da execução mais antiga do MiniMax M2.7. O WebBrain Compass 1.0 alcançou 73% de alinhamento com custo de execução bem menor, mas latência mais alta neste caminho de teste.
titleTag: >
  MiniMax M3 e WebBrain Compass 1.0 entram no benchmark congelado de planejador do WebBrain - Blog do WebBrain
ogTitle: >
  MiniMax M3 e WebBrain Compass 1.0 no bench de planejador congelado do WebBrain
ogDescription: >
  Duas novas execuções hospedadas compatíveis com OpenAI se juntam ao benchmark de primeira ferramenta do WebBrain: MiniMax M3 via OpenRouter e WebBrain Compass 1.0 via api.webbrain.one.
twitterTitle: >
  Benchmark de planejador do MiniMax M3 e do WebBrain Compass 1.0
twitterDescription: >
  MiniMax M3: 75% de alinhamento com o Sonnet. WebBrain Compass 1.0: 73%. Mesmo harness congelado de 41 ferramentas do WebBrain.
keywords:
  - WebBrain
  - MiniMax M3
  - WebBrain Compass
  - OpenRouter
  - browser agent
  - tool calling
  - Claude Sonnet
  - LLM benchmark
tags:
  - MiniMax M3
  - WebBrain Compass
  - Claude Sonnet
lede: >
  Adicionamos duas execuções de planejador hospedadas compatíveis com OpenAI ao benchmark congelado de primeira ferramenta do WebBrain: **minimax/minimax-m3** pelo OpenRouter e **webbrain-cloud 1.0** por `https://api.webbrain.one/v1`. A surpresa é que o MiniMax M3 não supera o resultado mais antigo do MiniMax M2.7 neste harness. O WebBrain Compass chega logo atrás do M3 no alinhamento com o Sonnet, custa bem menos na repetição, mas foi muito mais lento neste caminho de endpoint.
---

## O que executamos

As duas execuções usaram os mesmos 100 prompts de agente de navegador de turno único e a mesma baseline congelada que usamos para resultados de planejador comparáveis:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model minimax/minimax-m3 \
  --tag 2026-06-21-openrouter-minimax-m3 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json

node test/llm/run-llamacpp.mjs \
  --base https://api.webbrain.one/v1 \
  --model "webbrain-cloud 1.0" \
  --tag 2026-06-21-webbrain-cloud-final \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

A âncora de compatibilidade é o prompt do WebBrain Sonnet 4.6 e o schema de 41 ferramentas congelados em 23 de maio de 2026, com hash de sistema `5c4fac1387025050`. Ambos os endpoints hospedados oferecem suporte a ferramentas estruturadas nativas da OpenAI, então as execuções publicadas usaram o conjunto antigo de ferramentas congeladas como `tools` nativas, não o fallback de chamada de texto usado nos experimentos locais de compatibilidade de chat template.

Arquivos de resultado:

```text
test/llm/results/2026-06-21-openrouter-minimax-m3_chrome_minimax_minimax-m3_frozen
test/llm/results/2026-06-21-webbrain-cloud-final_chrome_webbrain-cloud_1.0_frozen
```

## Resultados principais

| Métrica | MiniMax M3 via OpenRouter | WebBrain Compass 1.0 |
| --- | ---: | ---: |
| Casos concluídos | 100/100 | 100/100 |
| Erros de transporte | 0 | 0 |
| Chamadas de ferramenta analisadas | 85/100 | 90/100 |
| Correspondência exata estrita da primeira chamada | 17/100 | 16/100 |
| Correspondência de nome de ferramenta vs ideal | 32/100 | 35/100 |
| Correspondência com o Sonnet, todos os casos | 75.0% | 73.0% |
| Correspondência com o Sonnet, quando o Sonnet usou ferramenta | 73.9% | 72.8% |
| Latência mediana | 3.1s | 8.8s |
| Latência p95 | 8.2s | 47.1s |
| Tempo de parede total | 214s com concorrência 2 | 1,388s com concorrência 1 |
| Custo de execução reportado | $1.06 | $0.12 |

A leitura limpa: o MiniMax M3 é um planejador hospedado sólido, mas não é um upgrade sobre o resultado salvo do MiniMax M2.7 para este benchmark de primeira ferramenta específico. O WebBrain Compass 1.0 é um pouco mais fraco no alinhamento com o Sonnet, mas é mais barato nos campos de uso reportados e produziu mais chamadas de ferramenta analisadas.

A latência precisa de uma ressalva. O MiniMax M3 rodou com concorrência 2, igual à execução mais antiga no estilo OpenRouter. O WebBrain Compass teve de rodar com concorrência 1; uma tentativa com concorrência 2 produziu falhas de transporte neste ambiente. Então compare a latência mediana por caso diretamente, mas trate o tempo de parede como específico do caminho do endpoint.

## MiniMax M3 vs MiniMax M2.7

Essa é a comparação que mais me importava.

| Modelo | Chamadas analisadas | Exata | Nome | Sonnet todos | Sonnet com ferramenta | Mediana | Custo |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 77.0% | 76.1% | 3.1s | $0.16 |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |

O M3 não regrediu de forma catastrófica. Ele ainda acompanha o Sonnet melhor do que a maioria das execuções locais. Mas o resultado mais antigo do M2.7 continua mais forte em todos os métricos de qualidade que publicamos aqui: mais chamadas de ferramenta analisadas, mais ações iniciais exatas, maior concordância de nomes de ferramentas e melhor alinhamento com o Sonnet. O M3 também reportou um custo bem mais alto para esta repetição.

Isso não significa que o M3 seja o modelo mais fraco em geral. Trata-se de um harness estreito de roteamento de agente de navegador de primeira ferramenta, congelado em um schema mais antigo do WebBrain. Significa que não devemos substituir silenciosamente o M2.7 pelo M3 na tabela de planejadores só porque o nome do modelo é mais novo.

## WebBrain Compass 1.0

O WebBrain Compass 1.0 ficou logo abaixo do MiniMax M3 no alinhamento com o Sonnet:

| Modelo | Chamadas analisadas | Exata | Nome | Sonnet todos | Sonnet com ferramenta | Mediana | Custo |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |
| WebBrain Compass 1.0 | 90/100 | 16% | 35% | 73.0% | 72.8% | 8.8s | $0.12 |

O perfil é diferente. O WebBrain Compass produziu mais chamadas de ferramenta e uma pontuação de nome de ferramenta ideal um pouco melhor que a do M3, mas se alinhou com menos frequência às escolhas de primeira ferramenta do Sonnet e teve latência bem mais alta nesta execução. Também reportou um custo bem menor para a repetição de 100 casos.

Para uso em produto, este é um perfil de nuvem padrão razoável: barato, compatível com OpenAI, capaz de ferramentas nativas e perto o suficiente do nível superior de planejadores hospedados para ser útil. No leaderboard do benchmark, fica abaixo do MiniMax M3 e acima da linha do Qwen 3.5 4B na pontuação Sonnet de todos os casos.

## Comparação atualizada do Sonnet 4.6

Esta tabela usa a execução salva do Claude Sonnet 4.6 como referência de primeira ferramenta. "Correspondência total" conta todos os 100 prompts. "Correspondência quando o Sonnet usou ferramenta" conta apenas os 92 prompts em que o Sonnet emitiu uma chamada de ferramenta. "Exata" e "Nome" são a repetição mais estrita contra `expected/NNN.json`, não contra a referência do Sonnet.

| # | Modelo | Correspondência total | Correspondência quando o Sonnet usou ferramenta | Taxa de chamadas de ferramenta | Taxa de nomes válidos | Exata | Nome | Mediana |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ref | Claude Sonnet 4.6 | 100.0% | 100.0% | 92% | 92% | 19% | 41% | 2.8s |
| 1 | Gemma 4 31B QAT w4a16 | 77.0% | 78.3% | 95% | 95% | 19% | 37% | 0.55s |
| 2 | Qwen 3.6 27B | 77.0% | 77.2% | 92% | 92% | 18% | 37% | 10.2s |
| 3 | MiniMax M2.7 | 77.0% | 76.1% | 88% | 88% | 23% | 36% | 3.1s |
| 4 | MiniMax M3 | 75.0% | 73.9% | 85% | 85% | 17% | 32% | 3.1s |
| 5 | Intel Gemma 4 31B int4 AutoRound | 74.0% | 72.8% | 88% | 88% | 14% | 34% | 0.63s |
| 6 | WebBrain Compass 1.0 | 73.0% | 72.8% | 90% | 90% | 16% | 35% | 8.8s |
| 7 | Qwen 3.5 4B | 73.0% | 71.7% | 82% | 82% | 12% | 33% | 5.5s |
| 8 | Gemma 4 26B-A4B | 71.0% | 70.7% | 87% | 87% | 13% | 30% | 1.4s |
| 9 | Qwen 3.6 35B-A3B | 70.0% | 70.7% | 90% | 90% | 18% | 38% | 10.3s |
| 10 | Qwen 3.5 9B | 70.0% | 69.6% | 90% | 90% | 15% | 35% | 0.91s |
| 11 | Gemma 4 E4B | 68.0% | 68.5% | 87% | 87% | 14% | 35% | 4.5s |
| 12 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 93% | 16% | 36% | 2.6s |
| 13 | Gemma 4 12B QAT w4a16 | 67.0% | 67.4% | 92% | 92% | 14% | 33% | 0.43s |
| 14 | DiffusionGemma 26B-A4B | 67.0% | 64.1% | 79% | 79% | 10% | 26% | 0.35s |
| 15 | Gemma 4 E2B | 63.0% | 60.9% | 76% | 76% | 12% | 31% | 4s |
| 16 | Gemma 4 12B Coder Fable5 Composer 2.5 | 61.0% | 62.0% | 94% | 94% | 9% | 26% | 1.9s |
| 17 | Cohere North-Mini-Code 1.0 | 59.0% | 58.7% | 93% | 93% | 9% | 24% | 3.2s |
| 18 | Browser-Use Qwen 30B-A3B Q4 | 43.0% | 45.7% | 93% | 88% | 12% | 35% | 0.48s |
| 19 | LFM 2.5 | 40.0% | 38.0% | 83% | 83% | 4% | 23% | 6s |
| 20 | Qwen 3.5 0.8B | 37.0% | 34.8% | 90% | 90% | 7% | 15% | 0.45s |
| 21 | Qwen 3.5 2B | 36.0% | 34.8% | 89% | 89% | 4% | 7% | 0.78s |
| 22 | VibeThinker 3B BF16 | 33.0% | 32.6% | 84% | 83% | 2% | 19% | 5s |
| 23 | Molmo2 8B | 8.0% | 0.0% | 2% | 1% | 0% | 0% | 1.7s |

O topo da tabela está ficando concorrido, mas a conclusão não mudou. O melhor resultado salvo de alinhamento com o Sonnet continua sendo o agrupamento Gemma 4 31B QAT / Qwen 3.6 27B / MiniMax M2.7. O MiniMax M3 entra logo abaixo desse agrupamento. Como o M3 tem aproximadamente o dobro do tamanho do M2.7, esse resultado é difícil de justificar para esta tarefa: maior, mais caro e mais fraco na execução congelada do planejador não é uma troca que valha a pena.

O WebBrain Compass 1.0 fica uma linha abaixo, mas é a história de produto mais útil aqui. É um bom candidato com um nível gratuito, e oferece às pessoas um caminho WebBrain funcional quando não têm um LLM local pronto. Também deve continuar melhorando conforme ajustamos as otimizações do lado do navegador em torno da rota hospedada.

## O que muda

Para roteamento de planejador hospedado, eu manteria o MiniMax M2.7 na tabela à frente do MiniMax M3 até que o M3 vença uma nova execução com um prompt mais recente ou um formato de ferramentas diferente. O M3 é bom, mas o resultado congelado do WebBrain não justifica uma troca de modelo padrão, especialmente quando o modelo mais novo tem cerca do dobro do tamanho.

Para o WebBrain Compass, o resultado é mais voltado a produto do que a leaderboard. Ele passou pela interface antiga de ferramentas estruturadas sem problemas, concluiu todos os 100 casos sem erros de transporte na execução final e ficou perto do nível hospedado do MiniMax no alinhamento com o Sonnet. A latência precisa de trabalho no endpoint, mas o formato de qualidade/custo é utilizável, e o nível gratuito o torna um padrão prático para quem quer experimentar o WebBrain antes de configurar um modelo local.

O próximo teste justo é o prompt e o schema de ferramentas de produção atuais, não o congelado de 23 de maio. A execução congelada responde "como ele se compara às nossas linhas históricas?" A execução com schema ao vivo responde "para onde o WebBrain deve rotear hoje?"

Tags: #MiniMaxM3 #WebBrainCloud #OpenRouter #ToolCalling #BrowserAgent #LLMBenchmark
