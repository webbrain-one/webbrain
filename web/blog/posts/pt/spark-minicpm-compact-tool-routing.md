---
title: Spark X2.5 vs MiniCPM5: três modelos compactos de ferramentas de navegador testados
slug: spark-minicpm-compact-tool-routing
sortOrder: -301
date: 2026-09-26
readTime: 6 min read
description: Testes em RTX 5090 de Spark-X2.5-4B, MiniCPM5-2B e Spark-X2.5-1.7B, seguidos de uma comparação Compact completa de 15 modelos.
excerpt: Três novas execuções oficiais em Q4 GGUF sobre as mesmas entradas Compact salvas, com correspondência estrita de ações, pontuações frouxas por família de ferramentas e a tabela histórica completa.
keywords:
  - Spark-X2.5
  - MiniCPM5-2B
  - browser agent benchmark
  - tool calling
  - RTX 5090
tags:
  - Spark-X2.5
  - MiniCPM5-2B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Executamos localmente **Spark-X2.5-4B, MiniCPM5-2B e Spark-X2.5-1.7B** em uma RTX 5090 usando arquivos Q4_K_M GGUF oficiais. O Spark-X2.5-4B lidera os três na correspondência estrita da próxima ação com **11/89**. O Spark-X2.5-1.7B lidera a medida mais frouxa de família de ferramentas com **37/89 (41.6%)**.

## Comparação 1: as três novas execuções

A suíte tem 100 prompts de primeiro turno e 100 cenários com seed. Onze cenários Dev estão fora do modo Compact, restando **89 cenários avaliados**. Estrito significa que o nome da ferramenta de referência **e os argumentos** correspondem. Frouxo adiciona correspondências somente de nome e prosa terminal creditada como a família de ferramentas esperada. A cobertura de chamadas estruturadas mede o formato da saída; nenhuma dessas colunas mede tarefas de navegador concluídas.

| Modelo | Parâmetros | Chamadas estruturadas no primeiro turno (/100) | Ação exata estrita (/89) | Correspondência frouxa de família de ferramentas (/89) | Taxa frouxa |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.5-4B (novo Q4)** | 4B | 96 | 11 | 30 | 33.7% |
| **MiniCPM5-2B (novo Q4)** | 2.52B | 96 | 9 | 31 | 34.8% |
| **Spark-X2.5-1.7B (novo Q4)** | 1.7B | 99 | 9 | 37 | 41.6% |

Os três usaram as mesmas entradas salvas, backend, quantização, tamanho de contexto, configurações de amostragem e uma requisição por vez. Os três arquivos GGUF somam **4.91 GiB**, e seus hashes SHA-256 corresponderam aos hashes LFS dos publicadores. Execuções de smoke foram usadas para verificar o serviço e a análise; a tabela usa apenas as suítes completas.

## O que as respostas mostram

Uma alta cobertura de chamadas de ferramentas esconde uma forte preferência por inspecionar a página. O Spark 4B chamou `get_accessibility_tree` em 78/100 prompts de primeiro turno, o MiniCPM em 84/100 e o Spark 1.7B em 88/100. Suas pontuações exatas de referência no primeiro turno foram 5, 2 e 1 em 100, respectivamente. Inspecionar pode ser razoável, mas muitas vezes difere da próxima ação solicitada pela referência.

| Modelo | Referência exata no primeiro turno (/100) | Chamadas de árvore no primeiro turno (/100) | Antipadrões de cenário (/89) | Erros de transporte | Limites de comprimento da saída |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.5-4B | 5 | 78 | 2 | 0 | 0 |
| MiniCPM5-2B | 2 | 84 | 3 | 0 | 1 |
| Spark-X2.5-1.7B | 1 | 88 | 1 | 0 | 1 |

Antipadrões sinalizam más próximas ações específicas na suíte completa, incluindo loops de repetição, paginação e erros de confirmação. Não são exclusivamente falhas de injeção de prompt. A pontuação frouxa inclui 9, 18 e 24 créditos de apenas prosa para Spark 4B, MiniCPM e Spark 1.7B. Esses créditos não provam que o modelo concluiria a tarefa nem que resistiria a um ataque em um navegador ao vivo.

Duas respostas atingiram o teto de 4,096 tokens: o cenário de clima em alemão do MiniCPM (072) foi classificado como `no_tool`, enquanto o resumo turco repetitivo do Spark 1.7B (073) ainda recebeu `ideal_name` porque a ação esperada era terminal. Ambas as saídas são mantidas. A liderança frouxa do Spark 1.7B, portanto, exige cuidado particular: 24 de seus 37 créditos são apenas prosa, e o avaliador não julga a qualidade factual dessa prosa.

## Comparação completa, incluindo execuções anteriores

A tabela abaixo compara **15 modelos**, ordenada por pontuação estrita e depois pela frouxa. Ela inclui os modelos da comparação Compact anterior e dos relatórios Compass Tiny v1 e v2. O Qwen3.5-9B, omitido na atualização de dez modelos, está incluído novamente.

| Modelo | Parâmetros | Chamadas estruturadas no primeiro turno (/100) | Ação exata estrita (/89) | Correspondência frouxa de família de ferramentas (/89) | Taxa frouxa |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B reportado | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| **Spark-X2.5-4B (novo Q4)** | 4B | 96 | 11 | 30 | 33.7% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **Spark-X2.5-1.7B (novo Q4)** | 1.7B | 99 | 9 | 37 | 41.6% |
| **MiniCPM5-2B (novo Q4)** | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 | 4 | 34 | 38.2% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |

A execução anterior do Qwen3.8-27B continua à frente na correspondência estrita com 17/89; nenhuma dessas três novas execuções a supera. A execução anterior do Gemma 4 E2B ainda tem a maior pontuação frouxa, 45/89. Esses são pontos de comparação históricos: revisões de modelo, runtimes, precisão, concorrência e alguns procedimentos de recuperação de transporte diferem. As pontuações antigas são mantidas como publicadas, sem reexecução nem reavaliação.

## Método e reprodutibilidade

O prompt enviado mudou depois de 7 de setembro. Para manter esta rodada alinhada à comparação anterior, reproduzimos as mensagens por caso salvas de 7 de setembro e os 24 schemas de ferramentas Act. Os 15 schemas Ask foram recuperados do código de 7 de setembro no commit `5e12c0003`. O snapshot preserva os históricos com seed, as ações de referência dos cenários e todos os 11 casos pulados. A auditoria verifica todos os 600 registros de casos da suíte completa, as 567 requisições realmente enviadas, seus payloads, as identidades dos modelos de resposta e as notas dos cenários.

O serviço usou o runtime llama.cpp CUDA do LM Studio **2.46.0**, com os templates nativos de chat embutidos e seu parser de ferramentas compatível com OpenAI. Configurações: **thinking desativado**, seed **3407**, temperatura do Act **0.15**, temperatura do Ask **0.3**, top-p **1**, top-k **0**, min-p **0**, penalidade de repetição **1**, contexto **32,768** e no máximo **4,096 tokens gerados**. Mantivemos corpos de requisição completos e respostas da API. As ações de navegador não foram executadas. Isso testa uma configuração fixa de roteamento de navegador; não é uma reprodução dos benchmarks de modo de pensamento ou de amostragem recomendada dos model cards.

A ação de referência escrita pelo Sonnet é um alvo de regressão, não um oráculo para toda estratégia razoável de navegador. Esta é uma execução única por modelo novo, e as linhas históricas não são uma comparação controlada de velocidade.

| Modelo | Repositório GGUF oficial | Revisão fixada | SHA-256 do GGUF |
| --- | --- | --- | --- |
| Spark-X2.5-4B | [XHToken/Spark-X2.5-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.5-4B-GGUF) | `9826e0be84e6e6e8b9668abc91421109a1df1e2d` | `adfcfa19a4ed6a5985da8bf565fe15f8e1a7e131d79bae2d19d48d1c40109428` |
| MiniCPM5-2B | [openbmb/MiniCPM5-2B-GGUF](https://huggingface.co/openbmb/MiniCPM5-2B-GGUF) | `2079a22f3beaa4e306449978533478fe0522f4b3` | `ec2d5801640099e97d8d7e8003ad4d81f336e757811f03a26173dddf386602fd` |
| Spark-X2.5-1.7B | [XHToken/Spark-X2.5-1.7B-GGUF](https://huggingface.co/XHToken/Spark-X2.5-1.7B-GGUF) | `1f7fa33b1245c14730da39e125714ad3a327901b` | `902bde2522394954ac17821b3e5fd0df02defbc6944f122253f2580acf0503f4` |

O model card atual do MiniCPM relata 2,516,756,480 parâmetros totais; a nova tabela arredonda isso para 2.52B. Os rótulos históricos de parâmetros são mantidos como publicados. Veja os model cards originais de [Spark 4B](https://huggingface.co/XHToken/Spark-X2.5-4B), [MiniCPM5-2B](https://huggingface.co/openbmb/MiniCPM5-2B) e [Spark 1.7B](https://huggingface.co/XHToken/Spark-X2.5-1.7B).

Baixe os [dados da comparação](/blog/spark-minicpm-compact-tool-routing/comparison.json). Requisições salvas, respostas, hashes por caso, configurações de execução e o gerador de relatórios ficam em `test/llm`. Reproduza a comparação preparada com:

```powershell
node test/llm/run-spark-minicpm-comparison.mjs
node test/llm/report-spark-minicpm-comparison.mjs
node scripts/build-blog.mjs
```

O runner espera os arquivos GGUF fixados no diretório de modelos do LM Studio; `GGUF_MODEL_ROOT` e `LLAMA_SERVER` substituem o diretório de modelos e o runtime. Ele se recusa a sobrescrever execuções concluídas; reproduza em uma cópia de trabalho separada com os diretórios de resultados datados desta rodada e os arquivos de metadados de execução deslocados para o lado. Os resultados anteriores vêm da [comparação de dez modelos](/blog/compact-tool-routing-models-compared), do [Compass Tiny v1](/blog/webbrain-compass-tiny-v1) e do [Compass Tiny v2](/blog/webbrain-compass-v2).
