---
title: >
  Checkpoints brutos minúsculos do LFM 2.5 no benchmark congelado de planejador do WebBrain
slug: tiny-lfm25-raw-planner-benchmark
sortOrder: -20
date: 2026-06-26
readTime: 5 min read
description: >
  Executamos dois checkpoints brutos minúsculos do Liquid LFM 2.5, 230M e 350M, no benchmark congelado de 100 casos de primeira ferramenta do agente de navegador do WebBrain, em um endpoint local compatível com OpenAI.
excerpt: >
  O LFM 2.5 230M e o 350M concluíram a execução congelada do planejador do WebBrain sem erros de transporte. Os checkpoints brutos minúsculos ainda não são bons planejadores de navegador, mas o formato das falhas deles é um dado útil de fine-tuning.
titleTag: >
  Checkpoints brutos minúsculos do LFM 2.5 no benchmark congelado de planejador do WebBrain - Blog do WebBrain
ogTitle: >
  Checkpoints brutos minúsculos do LFM 2.5 no benchmark de planejador do WebBrain
ogDescription: >
  LFM 2.5 230M e 350M no harness congelado de primeira ferramenta do agente de navegador do WebBrain: execuções limpas pela API, roteamento de planejador fraco, sinal útil de fine-tuning.
twitterTitle: >
  Benchmark de planejador com LFM 2.5 bruto minúsculo
twitterDescription: >
  Dois checkpoints brutos minúsculos do LFM 2.5 concluíram a execução congelada de 100 casos de chamada de ferramentas do WebBrain. Os números são pequenos, e é basicamente essa a ideia.
keywords:
  - WebBrain
  - LFM 2.5
  - Liquid AI
  - tiny language model
  - browser agent
  - tool calling
  - planner benchmark
  - Qwen 3.5
tags:
  - LFM 2.5
  - Liquid AI
  - Qwen 3.5
lede: >
  Executamos dois checkpoints brutos minúsculos do Liquid LFM 2.5 no benchmark congelado de primeira ferramenta do agente de navegador do WebBrain: **lfm2.5-230m** e **lfm2.5-350m** servidos localmente a partir de `http://localhost:8000`. As duas execuções concluíram todos os 100 casos sem erros de transporte. Os números de qualidade são baixos, mas isso não é surpresa: são checkpoints brutos minúsculos, não planejadores de navegador ajustados pelo WebBrain. O resultado útil é o formato dos erros.
---

## O que executamos

As duas execuções usaram a mesma baseline congelada do WebBrain de 23 de maio de 2026 usada pela tabela de planejadores publicada: o prompt de sistema do Claude Sonnet 4.6 e o schema de 41 ferramentas, hash de sistema `5c4fac1387025050`. O endpoint foi um servidor local compatível com OpenAI em `http://localhost:8000`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model lfm2.5-230m \
  --tag 2026-06-26-lfm25-230m-localhost8000 \
  --concurrency 16 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json

node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model lfm2.5-350m \
  --tag 2026-06-26-lfm25-350m-localhost8000 \
  --concurrency 16 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Uma nota sobre nomenclatura: o segundo servidor local anunciava `lfm2.5-350m` com root `LiquidAI/LFM2.5-350M`, então esse é o rótulo usado aqui.

Arquivos de resultado:

```text
test/llm/results/2026-06-26-lfm25-230m-localhost8000_chrome_lfm2.5-230m_frozen
test/llm/results/2026-06-26-lfm25-350m-localhost8000_chrome_lfm2.5-350m_frozen
```

## Resultados principais

| Métrica | LFM 2.5 230M bruto | LFM 2.5 350M bruto |
| --- | ---: | ---: |
| Casos concluídos | 100/100 | 100/100 |
| Erros de transporte | 0 | 0 |
| Chamadas de ferramenta analisadas | 100/100 | 86/100 |
| Nomes de ferramenta válidos no schema congelado | 90/100 | 75/100 |
| Correspondência exata estrita da primeira chamada | 0/100 | 0/100 |
| Correspondência do nome ideal da ferramenta | 4/100 | 4/100 |
| Correspondência com Sonnet, todos os casos | 19.0% | 25.0% |
| Correspondência com Sonnet, quando o Sonnet usou ferramenta | 20.7% | 22.8% |
| Latência mediana | 1.0s | 1.1s |
| Latência p95 | 65.5s | 5.3s |
| Tempo total de parede na concorrência 16 | 71s | 12s |

O sinal positivo limpo: os dois modelos foram utilizáveis pelo caminho da API compatível com OpenAI. Não houve falhas de requisição, e a execução do 230M emitiu uma chamada de ferramenta analisada em todos os casos.

O sinal de planejador é muito mais fraco. Nenhum dos dois modelos produziu uma correspondência exata com a primeira chamada ideal do benchmark. Ambos acertaram o nome ideal da ferramenta apenas quatro vezes. Em relação à referência de primeira ferramenta do Sonnet 4.6, o checkpoint 350M foi melhor que o 230M, mas ambos estão muito abaixo dos modelos pequenos ajustados e que seguem instruções já presentes na tabela.

## Como eles falharam

O checkpoint 230M é sintaticamente ávido e estrategicamente estreito. Ele chama ferramentas o tempo todo, mas colapsa em direção à inspeção:

| Ferramenta | Chamadas do LFM 2.5 230M |
| --- | ---: |
| `get_accessibility_tree` | 61 |
| `read_page` | 21 |
| `search_url` | 4 |
| `click` | 2 |
| todas as outras primeiras ferramentas | 12 |

É por isso que ele tem 100 chamadas de ferramenta analisadas, mas só 19% de alinhamento com a primeira ferramenta do Sonnet. Muitas vezes ele sabe que um agente de navegador deve usar uma ferramenta, mas ainda não sabe qual primeira ação corresponde à intenção do usuário. Prompts de navegação direta, páginas internas do navegador e tarefas de busca frequentemente viravam inspeção genérica de página.

O checkpoint 350M é mais variado e mais próximo do Sonnet, mas menos disciplinado com o schema:

| Ferramenta ou saída | Chamadas do LFM 2.5 350M |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `read_page` | 15 |
| nenhuma chamada de ferramenta | 14 |
| `read_pdf` | 4 |
| `search_url` | 3 |
| `stop_recording` | 3 |
| todas as outras primeiras ferramentas | 18 |

Essa variedade ajuda a alcançar 25% de alinhamento com a primeira ferramenta do Sonnet, mas também produz mais nomes de ferramenta inválidos ou fora do schema congelado: `open_link`, `open_chat`, `stop_recording`, `close_popup`, `compose`, `solve_captcha` e `delete_all_emails` não fazem parte do schema congelado de 41 ferramentas. Para um planejador de agente de navegador, isso é um problema de fine-tuning antes de ser um problema de raciocínio.

## Contexto em relação às linhas antigas do LFM e do Qwen minúsculo

A comparação mais útil não é com o topo do ranking. É com outros modelos pequenos ou orientados a eficiência.

| Modelo | Chamadas analisadas | Nomes válidos | Nome ideal | Sonnet todos | Sonnet com ferramenta | Mediana |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| LFM 2.5-8B-A1B | 83/100 | 83/100 | 23/100 | 40.0% | 38.0% | 5.9s |
| Qwen 3.5 0.8B | 90/100 | 90/100 | 15/100 | 37.0% | 34.8% | 0.44s |
| Qwen 3.5 2B | 89/100 | 89/100 | 7/100 | 36.0% | 34.8% | 0.78s |
| LFM 2.5 350M bruto | 86/100 | 75/100 | 4/100 | 25.0% | 22.8% | 1.1s |
| LFM 2.5 230M bruto | 100/100 | 90/100 | 4/100 | 19.0% | 20.7% | 1.0s |

A execução anterior do LFM 2.5-8B-A1B ainda é o melhor ponto de comparação da Liquid para uso real de planejador. Ela correspondeu ao Sonnet em 40% de todos os casos e teve 23 correspondências de nome ideal de ferramenta. Os checkpoints brutos minúsculos não alcançam esse nível.

O Qwen 3.5 0.8B é a baseline minúscula mais afiada. Mesmo com menos de um bilhão de parâmetros, mantém disciplina de ferramenta válida mais alta e alinhamento com o Sonnet materialmente melhor que qualquer execução bruta minúscula do LFM. Isso não torna os LFM minúsculos desinteressantes. Mostra que a escala bruta de 230M ou 350M não basta para planejamento de navegador sem pós-treinamento específico para a tarefa.

## O que isso significa

Essas execuções não devem ser lidas como "o LFM é ruim em ferramentas". Elas se aproximam mais de um diagnóstico pré-fine-tuning. O benchmark do WebBrain faz uma pergunta muito específica de planejamento do primeiro turno: dado um estado do navegador, uma instrução do usuário e 41 ferramentas disponíveis, escolha a primeira ferramenta e os argumentos. Não se espera que modelos brutos minúsculos tenham essa política embutida.

O que eles mostram é encorajador de uma forma mais estreita:

- O caminho de serviço local funciona sem problemas com o runner compatível com OpenAI do WebBrain.
- O modelo 230M aprendeu com força o comportamento de "emitir uma chamada de ferramenta", mesmo exagerando na inspeção.
- O modelo 350M tem um vocabulário de ações mais amplo e melhor alinhamento com o Sonnet, mas precisa de controle de schema.
- As duas execuções são pequenas o suficiente para que experimentos de fine-tuning devam ser baratos e rápidos.

Para o WebBrain, o próximo experimento interessante não é continuar fazendo benchmark desses checkpoints brutos como estão. É ajustá-los em traces de planejador de navegador e reexecutar o mesmo harness congelado. Se um modelo de 230M ou 350M puder ser treinado para sair do padrão `get_accessibility_tree` e seguir o schema de forma confiável, ele se torna um candidato muito mais interessante a planejador on-device.

A linha de fundo: os LFM brutos minúsculos não são planejadores de navegador prontos. Tudo bem. Eles são o tipo de modelo que você ajusta até virar um planejador, e esta execução nos dá um retrato compacto do "antes". O novo [LFM2.5-230M](https://www.liquid.ai/blog/lfm2-5-230m) da Liquid reforça esse argumento: se um modelo de 230M pode ter desempenho tão bom quanto o checkpoint 350M sendo cerca de 33% menor, ele deve se tornar o alvo padrão de LFM minúsculo para experimentos de fine-tuning. Porém, para uso bruto de modelos minúsculos sem fine-tuning, o Qwen 3.5 0.8B continua sendo o padrão de facto a ser batido.

Tags: #LFM25 #LiquidAI #TinyLanguageModels #ToolCalling #BrowserAgent #WebBrain
