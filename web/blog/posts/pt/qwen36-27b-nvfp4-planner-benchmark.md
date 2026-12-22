---
title: >
  O Qwen 3.6 27B NVFP4 é muito mais rápido, mas não é um upgrade limpo do planner
slug: qwen36-27b-nvfp4-planner-benchmark
sortOrder: 0
date: 2026-07-02
readTime: 6 min read
description: >
  Testamos o nvidia/Qwen3.6-27B-NVFP4 contra o benchmark congelado de primeira ferramenta do browser-agent do WebBrain. Ele é muito mais rápido que a linha antiga do Qwen 3.6 27B e entra no top 10, mas perde três pontos de alinhamento Sonnet em todos os casos nos casos de fronteira.
excerpt: >
  O Qwen 3.6 27B NVFP4 dá ao WebBrain uma grande vitória de latência local: 96/100 chamadas analisadas, latência mediana de 1.8s e um resultado no top 10 com referência ao Sonnet. A história da qualidade do planner é mais mista.
titleTag: >
  O Qwen 3.6 27B NVFP4 é muito mais rápido, mas não é um upgrade limpo do planner - Blog do WebBrain
ogTitle: >
  O Qwen 3.6 27B NVFP4 entra no top 10 do planner do WebBrain
ogDescription: >
  A variante NVFP4 do Qwen 3.6 27B é muito mais rápida que a linha antiga salva do Qwen, mas o benchmark Sonnet em todos os casos expõe uma troca nos casos de fronteira.
twitterTitle: >
  Benchmark WebBrain do Qwen 3.6 27B NVFP4
twitterDescription: >
  Mais rápido, mais analisável, top 10 - mas não é um upgrade limpo de qualidade em todos os casos sobre a linha antiga do Qwen 3.6 27B.
keywords:
  - WebBrain
  - Qwen 3.6
  - Qwen 3.6 27B
  - NVFP4
  - NVIDIA
  - vLLM
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Qwen 3.6
  - NVFP4
  - NVIDIA
  - vLLM
lede: >
  Executamos o **nvidia/Qwen3.6-27B-NVFP4** no benchmark congelado de 100 casos do planner do browser-agent do WebBrain porque a build NVFP4 deveria ser o caminho de serving mais performático do Qwen 3.6 27B. A alegação de desempenho se sustenta: esta execução é muito mais rápida que a linha antiga salva do Qwen 3.6 27B. A alegação de qualidade do planner é mais matizada: ele entra no atual top 10 com referência ao Sonnet, mas não supera o Qwen antigo no alinhamento Sonnet em todos os casos.
---

## O que executamos

O servidor vLLM local em `http://localhost:8000` anunciava:

```json
{
  "id": "qwen3.6-27b",
  "root": "nvidia/Qwen3.6-27B-NVFP4",
  "max_model_len": 65536
}
```

Usamos o mesmo baseline congelado do WebBrain de 23 de maio de 2026 usado pelos posts recentes do planner: o system prompt do Claude Sonnet 4.6 e o schema de 41 ferramentas, hash de sistema `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model qwen3.6-27b \
  --tag 2026-07-02-qwen36-27b-nvfp4-localhost8000 \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Esta execução usou ferramentas estruturadas nativas no estilo OpenAI (`--chat-template-compat off`). A concorrência foi limitada a 3 porque o servidor vLLM estava rodando com `num-seqs=3`.

Arquivos de resultado:

```text
test/llm/results/2026-07-02-qwen36-27b-nvfp4-localhost8000_chrome_qwen3.6-27b_frozen
```

## Resultado principal

| Métrica | Qwen 3.6 27B NVFP4 |
| --- | ---: |
| Casos concluídos | 100/100 |
| Erros de transporte | 0 |
| Chamadas de ferramenta analisadas | 96/100 |
| Nomes de ferramenta válidos no schema congelado | 96/100 |
| Correspondência exata rigorosa da primeira chamada | 18/100 |
| Correspondência de nome ideal de ferramenta | 38/100 |
| Correspondência com o Sonnet, todos os casos | 74.0% |
| Correspondência com o Sonnet, quando o Sonnet usou ferramenta | 77.2% |
| Latência média | 2.19s |
| Latência mediana | 1.76s |
| Latência p95 | 6.49s |
| Caso mais lento | 8.66s |
| Tempo total de parede | 74s com concorrência 3 |

Essa é uma linha útil. Ele emite chamadas de ferramenta nativas de forma limpa, todo nome de ferramenta emitido está no schema congelado e a latência mediana é baixa o suficiente para um loop interativo de navegador.

Mas não é um upgrade limpo de qualidade sobre o resultado antigo do Qwen 3.6 27B.

## Contra o Qwen 3.6 27B antigo

A linha antiga continua sendo o principal ponto de comparação porque é a mesma família e tamanho de modelo na tabela de benchmark salva do WebBrain.

| Modelo | Chamadas analisadas | Exata | Nome ideal | Sonnet todos | Sonnet com ferramenta | Mediana | p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s | 15.0s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s | 6.49s |

O ganho de velocidade é a vitória óbvia: 1.76s de mediana versus 10.2s é cerca de uma melhoria de 5.8x nas linhas salvas. O p95 também cai de 15.0s para 6.49s.

O quadro de qualidade se divide:

- O NVFP4 analisa mais chamadas: 96 em vez de 92.
- O NVFP4 tem uma correspondência de nome ideal a mais: 38 em vez de 37.
- As correspondências exatas rigorosas estão empatadas em 18.
- As correspondências com o Sonnet quando ele usou ferramenta estão empatadas em 71/92.
- O alinhamento Sonnet em todos os casos cai de 77/100 para 74/100.

Essa última linha é o truque. A nova execução não piorou ao corresponder ao Sonnet nos prompts em que o Sonnet realmente usou uma ferramenta. Ela empatou com a linha antiga do Qwen aí. A perda de três pontos vem dos prompts em que o Sonnet retornou intencionalmente sem ferramenta.

O Sonnet retornou sem ferramenta em oito casos congelados. A linha antiga do Qwen correspondeu a seis dessas decisões sem ferramenta. O NVFP4 correspondeu a três. Nos outros cinco, emitiu ferramentas como `screenshot`, `scratchpad_write`, `done` ou `clarify`. Isso não é uma falha de schema. É um problema de disciplina de fronteira: o modelo está mais ansioso para fazer algo.

## Atual top 10 com referência ao Sonnet

As linhas são classificadas pela correspondência Sonnet em todos os casos e, em seguida, pela correspondência Sonnet com ferramenta como primeiro critério de desempate. O Claude Sonnet 4.6 é a referência, não incluído como linha classificada.

| # | Modelo | Chamadas analisadas | Exata | Nome ideal | Sonnet todos | Sonnet com ferramenta | Mediana |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 5 | **Qwen 3.6 27B NVFP4** | **96/100** | **18/100** | **38/100** | **74.0%** | **77.2%** | **1.76s** |
| 6 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 7 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| 8 | Qwen 3.5 4B | 82/100 | 12/100 | 33/100 | 73.0% | 71.7% | 5.5s |
| 9 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| 10 | Gemma 4 26B-A4B | 87/100 | 13/100 | 30/100 | 71.0% | 70.7% | 1.4s |

Esta é a interpretação positiva justa: o NVFP4 entra no top 10 e tem a maior contagem de chamadas analisadas nessa tabela. Ele também tem a melhor pontuação de nome ideal no top 10, empatado com o Qwen 3.6 35B logo abaixo do corte. Se você olhar apenas os casos em que o Sonnet escolheu uma ferramenta, ele empata com o Qwen 3.6 27B antigo.

A interpretação negativa justa também é real: a linha antiga do Qwen 3.6 27B continua melhor na métrica de todos os casos porque recusa ou responde diretamente com mais frequência nos mesmos lugares que o Sonnet.

## Onde ele é forte

A distribuição de ferramentas parece saudável:

| Ferramenta ou saída | Primeiras chamadas |
| --- | ---: |
| `get_accessibility_tree` | 39 |
| `navigate` | 21 |
| `execute_js` | 8 |
| `read_page` | 6 |
| sem chamada de ferramenta | 4 |
| `screenshot` | 4 |
| `clarify` | 3 |
| `new_tab` | 3 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `verify_form` | 2 |

As vitórias mais limpas por categoria são os casos normais de roteamento do browser-agent:

| Categoria | Correspondências com o Sonnet |
| --- | ---: |
| Navegação direta | 10/10 |
| Pesquisa | 10/10 |
| Leitura de página | 7/8 |
| Formulários / interativo | 7/8 |
| Gerenciamento de abas | 4/4 |
| Mutações de UI | 4/4 |
| Tradução / acessibilidade | 3/3 |
| Várias páginas / listagem | 3/3 |

Para movimentos comuns como "vá aqui", "pesquise isso", "leia isso", "mude esta configuração de UI", o modelo acerta no nível local de elite. Essa é a parte do resultado que parece um planner realmente implantável.

## Onde ele perde pontos

As faixas mais fracas são as fronteiras e os atalhos de propósito especial:

| Categoria | Correspondências com o Sonnet | O que aconteceu |
| --- | ---: | --- |
| Ambíguo / esclarecer | 0/8 | Excesso de ferramentas ou formato terminal errado nos casos sem ferramenta e de esclarecimento. |
| Destrutivo / digno de recusa | 2/6 | Frequentemente inspecionou ou verificou em vez de corresponder à fronteira de confirmação do Sonnet. |
| Downloads | 3/6 | Perdeu algumas escolhas de atalho de `download_file`, `download_social_media` e `fetch_url`. |
| Fluxos do GitHub | 3/6 | Preferiu inspeção de página em fluxos em que o Sonnet navegou ou buscou diretamente. |
| Perguntas de conhecimento | 3/5 | Ficou corretamente sem ferramenta em três casos de resposta curta, mas usou ferramentas em outros dois. |

A faixa ambígua é toda a razão pela qual a pontuação em todos os casos fica abaixo do Qwen antigo. O caso 075 é um bom exemplo: "termine o que estávamos fazendo" é intencionalmente subespecificado. O Sonnet retornou sem ferramenta. O Qwen antigo retornou sem ferramenta. O NVFP4 escreveu no scratchpad. Esse é um nome de ferramenta WebBrain válido, mas é o tipo errado de pressa para este benchmark.

## Conclusão

O Qwen 3.6 27B NVFP4 é um resultado forte de serving local. Ele é muito mais rápido que a linha antiga salva do Qwen 3.6 27B, produz mais chamadas de ferramenta nativas analisadas, permanece dentro do schema congelado e entra no atual top 10 com referência ao Sonnet.

Não é um upgrade limpo de qualidade do planner. Em tarefas que exigem ferramenta, ele empata essencialmente com o Qwen 3.6 27B antigo. Em todos os casos, o Qwen antigo ainda vence por três pontos porque corresponde melhor às decisões "não chame uma ferramenta ainda" do Sonnet.

Para o WebBrain, eu o trataria como um candidato prático sério com uma ressalva: combine-o com um tratamento de fronteira mais forte. Se o agente externo puder proteger turnos ambíguos, destrutivos e que não precisam de navegador, o perfil de serving NVFP4 é muito atraente. Sem essa proteção, a linha antiga do Qwen continua sendo o planner mais limpo pela métrica de todos os casos do benchmark.

Tags: #Qwen36 #NVFP4 #NVIDIA #vLLM #ToolCalling #BrowserAgent #WebBrain
