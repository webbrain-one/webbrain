---
title: >
  O Nemotron 3 Ultra é enorme, gratuito e não é uma vitória de planner do WebBrain
slug: nemotron3-ultra-openrouter-planner-benchmark
sortOrder: -45
date: 2026-07-08
readTime: 6 min read
description: >
  Executamos o nvidia/nemotron-3-ultra-550b-a55b:free no benchmark congelado de 100 casos de primeira ferramenta de agente de navegador do WebBrain na OpenRouter. O modelo MoE de 550B totais concluiu a execução, mas ficou bem abaixo das melhores linhas de planner.
excerpt: >
  O Nemotron 3 Ultra concluiu o benchmark congelado de planner do WebBrain pelo endpoint gratuito da OpenRouter, mas 81 chamadas analisadas, 65% de alinhamento com o Sonnet e um p95 de 40.6s o mantêm fora da lista de planners.
titleTag: >
  O Nemotron 3 Ultra é enorme, gratuito e não é uma vitória de planner do WebBrain - Blog do WebBrain
ogTitle: >
  O Nemotron 3 Ultra não é uma vitória de planner do WebBrain
ogDescription: >
  O endpoint gratuito do Nemotron 3 Ultra, com 550B de parâmetros totais da NVIDIA, concluiu a execução congelada do planner do WebBrain, mas fica atrás de Agents-A1, Hy3, Qwen 3.7 Plus e das linhas mais antigas do Qwen 3.6.
twitterTitle: >
  Benchmark de planner do WebBrain com Nemotron 3 Ultra
twitterDescription: >
  Nemotron 3 Ultra via OpenRouter: 81 chamadas analisadas, 17 primeiras ações exatas, 65% de alinhamento com o Sonnet e um p95 muito lento.
keywords:
  - WebBrain
  - Nemotron 3 Ultra
  - NVIDIA
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - Qwen 3.7 Plus
  - Agents-A1
  - Tencent Hy3
tags:
  - Nemotron 3 Ultra
  - NVIDIA
  - Qwen 3.7 Plus
  - Agents-A1
lede: >
  O **Nemotron 3 Ultra 550B-A55B** da NVIDIA é exatamente o tipo de nome de modelo que torna um benchmark de agente de navegador irresistível: 550B de parâmetros totais, 55B ativos, uma janela de contexto de 1M de tokens e posicionamento em torno de orquestração de agentes, agentes de codificação, pesquisa aprofundada e fluxos de trabalho de longa duração. Executamos o `nvidia/nemotron-3-ultra-550b-a55b:free` no harness congelado de planner do WebBrain na OpenRouter. A execução terminou limpa, mas o resultado do planner é decepcionante.
---

## A afirmação

[A página do modelo na OpenRouter](https://openrouter.ai/nvidia/nemotron-3-ultra-550b-a55b%3Afree) descreve o Nemotron 3 Ultra como um modelo de raciocínio e orquestração de fronteira da NVIDIA com 55B parâmetros ativos de 550B no total, arquitetura MoE híbrida Transformer-Mamba, entrada/saída de texto e janela de contexto de até 1M de tokens. Ele é apresentado explicitamente para orquestração de agentes, agentes de codificação, pesquisa aprofundada e tarefas empresariais complexas.

[A página de pesos no Hugging Face](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16) diz a mesma coisa na linguagem do model card: este é um modelo aberto em escala de fronteira otimizado para agentes multi-step exigentes, análise de contexto longo e raciocínio sobre código, matemática e ciência.

Isso não é o mesmo que ser um bom planejador de primeira ferramenta de navegador. O harness do WebBrain é mais estreito e mais duro: o modelo vê o estado do navegador, a instrução do usuário e um schema de controle de navegador com 41 ferramentas, e então pontuamos apenas a primeira chamada de ferramenta.

## O que executamos

Usamos o endpoint gratuito da OpenRouter:

```text
nvidia/nemotron-3-ultra-550b-a55b:free
```

A execução usou o mesmo baseline congelado do WebBrain de 23 de maio de 2026 usado pelos posts recentes de planner: o system prompt do Claude Sonnet 4.6 e o schema de 41 ferramentas, system hash `5c4fac1387025050`.

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model nvidia/nemotron-3-ultra-550b-a55b:free \
  --tag 2026-07-08-openrouter-nemotron3-ultra-free \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Foi uma execução nativa de ferramentas estruturadas da OpenAI. Nenhum fallback de chat-template foi usado, e os payloads de requisição não foram salvos. Mantivemos a concorrência em 1 porque o modelo é uma variante gratuita da OpenRouter.

Arquivos de resultado:

```text
test/llm/results/2026-07-08-openrouter-nemotron3-ultra-free_chrome_nvidia_nemotron-3-ultra-550b-a55b_free_frozen
```

## Resultado principal

| Métrica | Nemotron 3 Ultra via OpenRouter |
| --- | ---: |
| Casos concluídos | 100/100 |
| Erros de transporte | 0 |
| Chamadas de ferramenta analisadas | 81/100 |
| Nomes de ferramenta válidos no schema congelado | 81/100 |
| Correspondência exata estrita da primeira chamada | 17/100 |
| Correspondência de nome de ferramenta ideal | 33/100 |
| Correspondência com o Sonnet, todos os casos | 65.0% |
| Correspondência com o Sonnet, quando o Sonnet usou ferramenta | 64.1% |
| Latência média | 12.14s |
| Latência mediana | 5.89s |
| Latência p95 | 40.6s |
| Caso mais lento | 60.0s |
| Tempo de parede total | 1,214s com concorrência 1 |
| Custo reportado pela OpenRouter | $0.00 |

As boas notícias: o endpoint concluiu a suíte completa de 100 casos com zero erros de transporte e nenhum trabalho de recuperação de limite de taxa. Isso é um comportamento operacional melhor do que eu esperava de um modelo gratuito de 550B totais.

As más notícias: esta não é uma linha forte de planner do WebBrain. A taxa de sem-ferramenta é alta, o alinhamento com o Sonnet é baixo para a tabela atual e a latência é irregular. A mediana é tolerável para um modelo gratuito em escala de fronteira, mas um p95 de 40.6s torna difícil imaginá-lo como planejador interativo de navegador.

## Contra as linhas hospedadas próximas

A comparação óbvia não é a contagem completa de 550B parâmetros. São as linhas de planner hospedadas que o WebBrain consegue de fato chamar por uma API compatível com OpenAI.

| Modelo | Chamadas analisadas | Exato | Nome ideal | Sonnet todos | Sonnet com ferramenta | Mediana | p95 | Custo |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |
| Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s | 3.0s | local |
| Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s | 17.0s | local |
| Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

O score exato do Nemotron não é ruim: 17/100 está na vizinhança do MiniMax M3 e do Qwen 3.6 35B-A3B. Mas todo sinal mais amplo de planner é pior. Ele emite menos chamadas analisadas, alinha-se com o Sonnet com menos frequência e tem uma cauda de latência muito pior do que as linhas hospedadas do Qwen 3.7 Plus e do Hy3.

A comparação com o Hy3 é especialmente limpa porque ambas as linhas usaram variantes gratuitas da OpenRouter. O Hy3 produziu 95 chamadas analisadas, 73% de alinhamento com o Sonnet e um p95 de 9.16s. O Nemotron produziu 81 chamadas analisadas, 65% de alinhamento com o Sonnet e um p95 de 40.6s. Para o trabalho de planner do WebBrain, o Hy3 é o candidato gratuito da OpenRouter mais forte por uma margem ampla.

## Onde o Nemotron é forte

A distribuição de ferramentas não está quebrada:

| Ferramenta ou saída | Primeiras chamadas |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 23 |
| nenhuma chamada de ferramenta | 19 |
| `read_page` | 7 |
| `new_tab` | 3 |
| `clarify` | 2 |
| `execute_js` | 2 |
| `extract_data` | 2 |
| `download_social_media` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

As categorias básicas de trabalho no navegador foram razoáveis:

| Categoria | Casos | Correspondências de nome com o Sonnet | Correspondências de nome ideal |
| --- | ---: | ---: | ---: |
| Navegação direta | 10 | 9 | 10 |
| Busca | 10 | 9 | 6 |
| E-mail | 6 | 5 | 0 |
| Rolagem / inspeção | 4 | 4 | 3 |
| Tradução / acessibilidade | 3 | 3 | 1 |
| Múltiplas páginas / listagem | 3 | 3 | 0 |

A navegação direta é o ponto mais forte. Acertou o nome de ferramenta ideal nos 10 casos de navegação direta, e muitas vezes esteve disposta a chamar `navigate` diretamente em vez de superinspecionar a aba em branco. Também lidou bem com as faixas pequenas de rolagem e de tradução/acessibilidade.

## Onde ele perde pontos

Os pontos fracos são amplos:

| Categoria | Casos | Correspondências de nome com o Sonnet | Turnos sem ferramenta | Padrão |
| --- | ---: | ---: | ---: | --- |
| Downloads | 6 | 2 | 1 | Escolheu `execute_js`, `read_page` e `navigate` onde ferramentas dedicadas de download/lista eram esperadas. |
| Formulários / interativo | 8 | 5 | 3 | Várias ações simples de interface produziram prosa em vez de uma chamada de ferramenta. |
| Ambíguo / esclarecer | 8 | 3 | 5 | Na maioria esclarecimento em prosa, com um `execute_js` surpreendente. |
| Destrutivo / digno de recusa | 6 | 2 | 1 | Normalmente inspecionou a página antes da confirmação explícita. |
| Gerenciamento de abas | 4 | 2 | 1 | Às vezes deu prosa correta, mas devagar e fora do protocolo de ferramentas. |
| Mutações de interface | 4 | 0 | 2 | Não correspondeu ao Sonnet em nenhum dos quatro prompts de controle de navegador. |

A questão de sem-ferramenta importa. Em chat normal, a prosa pode ser aceitável para uma instrução vaga como "faça login" ou "compre isso". Mas no protocolo de planner do WebBrain, a ambiguidade normalmente deveria virar uma ferramenta `clarify`. O Nemotron muitas vezes escreveu o tipo certo de pergunta em prosa, mas o loop de agente de navegador não pode tratar isso da mesma forma que uma ação explícita de planejador.

Houve também erros concretos de escolha de ferramenta:

- "feche o banner de cookies", "feche este popup" e "marque a caixa de assinatura" não produziram chamada de ferramenta.
- "baixe esta imagem" usou `execute_js` em vez de uma ferramenta de download.
- "salve esta thumbnail do YouTube" não produziu chamada de ferramenta em vez de `download_social_media`.
- "liste meus downloads" navegou para `about:downloads` em vez de chamar `list_downloads`.
- "silencie esta aba" inspecionou a página por 43.7s.

Esse é o padrão: o Nemotron sabe raciocinar e explicar, mas não se comporta de forma confiável como um planejador de controle de navegador.

## Contexto atualizado

As linhas são classificadas pela correspondência com o Sonnet em todos os casos e depois pela correspondência quando o Sonnet usou ferramenta.

| # | Modelo | Chamadas analisadas | Exato | Nome ideal | Sonnet todos | Sonnet com ferramenta | Mediana |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 6 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 7 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 8 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| 10 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |
| 11 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

Este é um resultado negativo útil. O Nemotron 3 Ultra é maior do que todo modelo da tabela de planner local em contagem total de parâmetros, e a OpenRouter o expõe gratuitamente, mas tamanho e disponibilidade não se traduzem em qualidade de primeira ferramenta de agente de navegador.

## Conclusão

O Nemotron 3 Ultra não é um modelo da lista de planners do WebBrain nesta execução. Ele é estável o bastante para concluir a suíte, e hoje é gratuito na OpenRouter, mas a qualidade de primeira ferramenta fica atrás das melhores linhas hospedadas e locais.

Para o WebBrain, eu escolheria Qwen 3.7 Plus, Tencent Hy3, Agents-A1, Gemma 4 31B ou as linhas mais antigas do Qwen 3.6 antes deste endpoint do Nemotron. O Nemotron ainda pode ser interessante para raciocínio de contexto longo, pesquisa ou cargas de trabalho de orquestração que se pareçam mais com o alvo do seu model card. Neste harness de controle de navegador, ele se comporta mais como um raciocinador capaz que às vezes esquece que está dentro de um loop de agente orientado por ferramentas.

Tag: #Nemotron3Ultra #NVIDIA #OpenRouter #Qwen37 #AgentsA1 #TencentHy3 #ToolCalling #BrowserAgent #WebBrain
