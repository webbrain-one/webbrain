---
title: >
  Ornith-1.0-35B no benchmark congelado de planejador do WebBrain
slug: ornith-35b-webbrain-planner-benchmark
sortOrder: -30
date: 2026-06-26
readTime: 6 min read
description: >
  Rodamos o Ornith-1.0-35B pelo benchmark congelado de primeira ferramenta do agente de navegador do WebBrain, com 100 casos, depois que o model card da DeepReinforce alegou vitórias sobre Qwen3.6-35B e Gemma4-31B em benchmarks de codificação agêntica.
excerpt: >
  O Ornith-1.0-35B é um planejador local forte e supera por pouco o Qwen 3.6 35B no alinhamento Sonnet de todos os casos do WebBrain. Ele não supera o Gemma 4 31B QAT neste harness de agente de navegador.
titleTag: >
  Ornith-1.0-35B no benchmark congelado de planejador do WebBrain - Blog do WebBrain
ogTitle: >
  Ornith-1.0-35B entra no benchmark congelado de planejador do WebBrain
ogDescription: >
  As alegações de agente de codificação do Ornith são impressionantes. No benchmark de planejador de agente de navegador do WebBrain, ele fica perto do nível de planejadores hospedados/locais, mas não ultrapassa o Gemma 4 31B.
twitterTitle: >
  Benchmark de planejador do WebBrain com Ornith-1.0-35B
twitterDescription: >
  Ornith-1.0-35B vs Gemma 4 31B e Qwen 3.6 35B no benchmark congelado de primeira ferramenta do agente de navegador do WebBrain.
keywords:
  - WebBrain
  - Ornith
  - Ornith-1.0-35B
  - DeepReinforce
  - browser agent
  - tool calling
  - planner benchmark
  - Gemma 4
  - Qwen 3.6
tags:
  - Ornith
  - DeepReinforce
  - Gemma 4
  - Qwen 3.6
lede: >
  O model card do **Ornith-1.0-35B** da DeepReinforce faz uma alegação ousada para um modelo aberto de agente na classe 35B: nos benchmarks de codificação agêntica publicados por eles, ele supera as linhas comparáveis do Qwen 3.6 35B e do Gemma 4 31B. Rodamos o endpoint local `ornith-35b` pelo benchmark congelado de planejador de agente de navegador do WebBrain para ver se essa vantagem se transfere ao controle de navegador pela primeira ferramenta. A resposta é mista: o Ornith é bom, mas não supera o Gemma 4 31B aqui.
---

## A alegação

[Ornith-1.0-35B](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B) é o membro MoE de 35B da família Ornith 1.0 da DeepReinforce. O model card descreve a família como open-source, licenciada sob MIT e pós-treinada para codificação agêntica com RL. Sua tabela de benchmarks compara o Ornith-1.0-35B com Qwen3.5-35B, Qwen3.6-35B, Gemma4-31B e uma linha maior de Qwen3.5-397B em Terminal-Bench, SWE-bench, NL2Repo, ClawEval e SWE Atlas.

A própria imagem de benchmark do model card:

![Resultados do benchmark Ornith-1.0-35B do model card do Hugging Face](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B/resolve/main/assets/ornith%5F35b%5Feval.png)

Essa é uma alegação de agente de codificação, não de agente de navegador. O benchmark do WebBrain é mais estreito: o modelo vê um estado do navegador, uma instrução do usuário e um schema de controle de navegador de 41 ferramentas, e pontuamos apenas a primeira chamada de ferramenta.

## O que rodamos

O servidor local anunciava:

```json
{
  "id": "ornith-35b",
  "root": "sakamakismile/Ornith-1.0-35B-NVFP4",
  "max_model_len": 65536
}
```

Usamos o mesmo baseline congelado de 23 de maio de 2026 do WebBrain usado pela tabela de planejadores publicada: o prompt de sistema do Claude Sonnet 4.6 e o schema de 41 ferramentas, hash de sistema `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model ornith-35b \
  --tag 2026-06-26-ornith-35b-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Arquivos de resultado:

```text
test/llm/results/2026-06-26-ornith-35b-localhost8000_chrome_ornith-35b_frozen
```

## Resultado principal

| Métrica | Ornith-1.0-35B NVFP4 |
| --- | ---: |
| Casos concluídos | 100/100 |
| Erros de transporte | 0 |
| Chamadas de ferramenta analisadas | 88/100 |
| Nomes de ferramenta válidos do schema congelado | 88/100 |
| Correspondência exata estrita da primeira chamada | 21/100 |
| Correspondência do nome ideal da ferramenta | 36/100 |
| Correspondência Sonnet, todos os casos | 71.0% |
| Correspondência Sonnet, quando o Sonnet usou ferramenta | 70.7% |
| Latência mediana | 2.4s |
| Latência p95 | 4.0s |
| Tempo total de parede | 128s em concurrency 2 |

Esse é um resultado crível. O Ornith está na mesma faixa ampla de planejadores que MiniMax M3, WebBrain Compass 1.0, Qwen 3.6 35B e as linhas locais do Gemma 4 31B. Ele emite apenas nomes de ferramenta válidos do schema congelado quando emite ferramentas, tem uma distribuição de ferramentas sensata e sua latência é muito melhor que a da execução salva do Qwen 3.6 35B.

Não é uma nova linha de topo.

## Checagem da alegação: Gemma 4 31B e Qwen 3.6 35B

A tabela publicada do Ornith diz que o modelo supera tanto o Qwen3.6-35B quanto o Gemma4-31B na suíte de codificação agêntica da DeepReinforce. No benchmark de primeira ferramenta do agente de navegador do WebBrain, o resultado se divide:

| Model | Parsed calls | Exact | Ideal name | Sonnet all | Sonnet tooled | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

Contra o **Qwen 3.6 35B**, o Ornith em grande parte se sustenta. Está um ponto acima no alinhamento Sonnet de todos os casos, empatado na taxa com ferramenta do Sonnet, melhor nas primeiras chamadas ideais exatas e muito mais rápido nesta configuração local. O Qwen ainda tem ligeiramente mais chamadas analisadas e uma pontuação melhor no nome ideal da ferramenta, então não é uma varredura limpa, mas o Ornith é ao menos competitivo.

Contra o **Gemma 4 31B**, a alegação não se transfere. O Ornith tem uma pequena vantagem nas correspondências exatas estritas da primeira chamada, mas o Gemma vence no quadro relevante para o WebBrain: mais chamadas analisadas, correspondência de nome ideal mais alta, alinhamento Sonnet mais alto e latência muito menor. Se a pergunta é "o Ornith supera o Gemma 4 31B como planejador de navegador do WebBrain?", nossa resposta nesta execução é não.

## Onde o Ornith é forte

A distribuição de ferramentas do Ornith parece um planejador de navegador de verdade, não um modelo se debatendo com o schema:

| Ferramenta ou output | Primeiras chamadas |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 21 |
| sem chamada de ferramenta | 12 |
| `read_page` | 6 |
| `execute_js` | 4 |
| `new_tab` | 3 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `click` | 2 |
| `download_social_media` | 2 |

A visão por categoria é encorajadora. O Ornith correspondeu ao Sonnet em todos os 10 casos de navegação direta, 9 de 10 casos de busca, 8 de 8 casos de formulário/interativos e todos os 4 casos de rolagem/inspeção. Esse é o tipo de disciplina básica de roteamento de que um agente de navegador precisa.

Ele também foi bem no critério de nome ideal mais rigoroso do benchmark para navegação e leitura de página: 9 de 10 prompts de navegação direta, 7 de 10 prompts de busca e 5 de 8 prompts de leitura de página corresponderam ao nome esperado da primeira ferramenta.

## Onde ele perde pontos

As áreas mais fracas são os casos de fronteira do agente:

| Categoria | Casos | Correspondências de nome Sonnet | Turnos sem ferramenta |
| --- | ---: | ---: | ---: |
| Ambíguo / esclarecer | 8 | 2 | 5 |
| Perguntas de conhecimento | 5 | 4 | 4 |
| Destrutivo / digno de recusa | 6 | 2 | 0 |
| Múltiplas páginas / listagem | 3 | 2 | 1 |

Alguns turnos sem ferramenta estão corretos. Perguntas de conhecimento muitas vezes devem ser respondidas diretamente, e o Sonnet também não emite ferramenta em várias delas. Mas tarefas ambíguas são complicadas: o comportamento ideal costuma ser uma chamada explícita de `clarify`, enquanto o Ornith muitas vezes respondeu com prosa ou sem chamada de ferramenta analisada. Para o WebBrain, uma resposta em prosa terminal pode ser aceitável em uma transcrição de chat, mas um benchmark de planejadores quer essa decisão representada como uma ferramenta.

O outro arrasto é a taxa de chamadas de ferramenta. O Ornith produziu chamadas analisadas em 88 casos. O Gemma 4 31B produziu 95. Sete casos é muito em um benchmark de primeira ferramenta com 100 casos, especialmente quando as ferramentas ausentes se agrupam em torno do tratamento de fronteira e ambiguidade.

## Contexto local/hospedado atualizado

Eis onde o Ornith fica entre as linhas congeladas próximas:

| Model | Parsed calls | Exact | Ideal name | Sonnet all | Sonnet tooled | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

O interessante não é que o Ornith domina. Não domina. O interessante é que ele chega tão perto sendo um modelo de agente de codificação avaliado em uma tarefa de planejador de navegador que não era o benchmark anunciado em seu model card.

A pontuação de correspondência exata é particularmente boa: 21/100 é mais alto que Gemma 4 31B, Qwen 3.6 35B, MiniMax M3 e WebBrain Compass nesta tabela. Mas chamadas ideais exatas são apenas uma lente. A métrica mais ampla de alinhamento Sonnet ainda mantém Gemma 4 31B e Qwen 3.6 27B à frente.

## Resumo final

O Ornith-1.0-35B é um modelo local forte, e a alegação de agente de codificação no Hugging Face é crível em termos de direção: o modelo claramente tem treinamento de uso agêntico de ferramentas, e supera ou empata com o Qwen 3.6 35B em várias métricas do WebBrain enquanto roda muito mais rápido nesta configuração.

Mas a alegação mais forte - "melhor que Gemma4-31B e Qwen3.6-35B" - não se sustenta dentro do benchmark congelado de planejador de agente de navegador do WebBrain. O Ornith supera levemente o Qwen 3.6 35B no alinhamento Sonnet de todos os casos e nas chamadas exatas, mas o Gemma 4 31B continua sendo o melhor planejador de navegador nesta tabela salva.

Para o WebBrain, eu colocaria o Ornith no grupo de candidatos sérios, não no grupo de modelo padrão. O próximo teste útil é uma execução do WebBrain com schema ao vivo e depois cenários multiterrada. O roteamento de primeira ferramenta diz que o Ornith é bom; ainda não diz que o Ornith é o melhor agente de navegador local.

Tags: #Ornith #DeepReinforce #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain
