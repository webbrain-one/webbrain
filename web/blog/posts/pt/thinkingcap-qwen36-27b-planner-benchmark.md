---
title: >
  ThinkingCap Qwen 3.6 27B é um candidato sério de planejador do WebBrain
slug: thinkingcap-qwen36-27b-planner-benchmark
sortOrder: -60
date: 2026-07-09
readTime: 8 min read
description: >
  Executamos o ThinkingCap-Qwen3.6-27B INT4 AutoRound pelo benchmark congelado de primeira ferramenta do agente de navegador do WebBrain. O modelo empatou com o Qwen 3.6 27B no alinhamento Sonnet de todos os casos, respondeu com latência mediana de 2.25s e expôs um tradeoff de comportamento de fronteira mais acentuado.
excerpt: >
  O ThinkingCap fica em 77% de alinhamento Sonnet, 91 chamadas de ferramenta analisadas, 19 ações iniciais exatas e latência mediana de 2.25s. Parece um candidato real de planejador local, mas não um substituto limpo das linhas de base Qwen.
titleTag: >
  Benchmark de planejador do WebBrain com ThinkingCap Qwen 3.6 27B - Blog do WebBrain
ogTitle: >
  ThinkingCap Qwen 3.6 27B no benchmark congelado de planejador do WebBrain
ogDescription: >
  O ThinkingCap iguala os 77% de alinhamento Sonnet em todos os casos do Qwen 3.6 27B no benchmark congelado de planejador do WebBrain, em troca de chamadas analisadas e correspondências de nome ideal.
twitterTitle: >
  Benchmark do WebBrain ThinkingCap Qwen 3.6 27B
twitterDescription: >
  ThinkingCap-Qwen3.6-27B via vLLM local: 91 chamadas analisadas, 19 ações iniciais exatas, 77% de alinhamento Sonnet e latência mediana de 2.25s.
keywords:
  - WebBrain
  - ThinkingCap
  - Qwen 3.6
  - Qwen 3.6 27B
  - BottleCap AI
  - vLLM
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - ThinkingCap
  - Qwen 3.6
  - BottleCap AI
  - vLLM
lede: >
  O **ThinkingCap-Qwen3.6-27B** da BottleCap AI é apresentado como um finetune minimamente invasivo do Qwen 3.6 27B que preserva a capacidade do modelo base usando menos tokens de raciocínio. Esse é exatamente o tipo de afirmação que vale testar contra o harness congelado de planejador de agente de navegador do WebBrain. Carregamos um derivado INT4 AutoRound local atrás do vLLM como `thinkingcap-27b` e o comparamos com as linhas salvas do Qwen 3.6 27B. O resultado: o ThinkingCap empata com a linha antiga do Qwen 3.6 27B no alinhamento Sonnet de todos os casos, supera as duas linhas salvas do Qwen 3.6 na contagem estrita de chamada inicial exata e roda perto o suficiente da linha NVFP4 para ser levado a sério.
---

## A afirmação

O [ThinkingCap-Qwen3.6-27B](https://huggingface.co/bottlecapai/ThinkingCap-Qwen3.6-27B) é um finetune da BottleCap AI de `Qwen/Qwen3.6-27B`. O model card o apresenta como uma forma de preservar a capacidade do Qwen 3.6 27B reduzindo o orçamento de tokens de raciocínio.

Essa afirmação é adjacente ao WebBrain, mas não idêntica. O benchmark congelado de planejador do WebBrain não pede ao modelo que resolva problemas longos de raciocínio. Ele faz uma pergunta de produção mais estreita: dado um estado do navegador, uma instrução do usuário e um schema de controle de navegador com 41 ferramentas, qual é a primeira chamada de ferramenta?

Uma ressalva desde já: o endpoint que testamos não foi o modelo BF16 oficial nem o irmão FP8 oficial. O servidor vLLM local anunciava um derivado INT4 AutoRound:

```json
{
  "id": "thinkingcap-27b",
  "root": "josefprusa/ThinkingCap-Qwen3.6-27B-int4-AutoRound-v1",
  "max_model_len": 65536
}
```

Portanto, leia o resultado de qualidade de planejador como um sinal útil da família ThinkingCap. Leia o resultado de latência como específico deste caminho de serving local INT4 AutoRound, com a ressalva mais ampla sobre a stack de serving no final.

## O que executamos

O endpoint vLLM local foi:

```text
http://localhost:8000/v1/chat/completions
```

Usamos a mesma baseline congelada de 23 de maio de 2026 do WebBrain usada pelos posts recentes de planejador: o system prompt do Claude Sonnet 4.6 e o schema de 41 ferramentas, system hash `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model thinkingcap-27b \
  --tag 2026-07-09-thinkingcap-27b-fast-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Essa foi uma execução nativa de ferramentas estruturadas da OpenAI. Nenhum fallback de chat template foi usado, e os payloads das requisições não foram salvos.

Arquivos de resultado:

```text
test/llm/results/2026-07-09-thinkingcap-27b-fast-localhost8000_chrome_thinkingcap-27b_frozen
```

## Resultado principal

| Métrica | ThinkingCap 27B INT4 AutoRound |
| --- | ---: |
| Casos concluídos | 100/100 |
| Erros de transporte | 0 |
| Chamadas de ferramenta analisadas | 91/100 |
| Nomes de ferramenta válidos do schema congelado | 91/100 |
| Correspondência exata estrita da primeira chamada | 19/100 |
| Correspondência de nome ideal de ferramenta | 35/100 |
| Correspondência com Sonnet, todos os casos | 77.0% |
| Correspondência com Sonnet, quando o Sonnet usou ferramenta | 76.1% |
| Latência média | 2.47s |
| Latência mediana | 2.25s |
| Latência p95 | 3.94s |
| Caso mais lento | 6.47s |
| Tempo de parede total | 123.8s com concorrência 2, após servidor aquecido |

Isso muda bastante a conclusão.

A versão curta: esta é uma linha de planejador local de primeira linha, mas não um vencedor limpo.

O ThinkingCap empata com o Qwen 3.6 27B antigo no alinhamento Sonnet de todos os casos e ganha uma correspondência exata estrita de primeira chamada. Ele também supera a linha Qwen 3.6 27B NVFP4 no alinhamento Sonnet de todos os casos e na latência p95. Mas fica atrás das linhas Qwen em chamadas de ferramenta analisadas, correspondências de nome ideal e alinhamento Sonnet quando a ferramenta é exigida.

## Contra o Qwen 3.6 27B

Há duas comparações úteis com Qwen: a linha Qwen 3.6 27B antiga salva e a linha NVFP4 local mais nova.

| Modelo | Chamadas analisadas | Exato | Nome ideal | Sonnet todos | Sonnet com ferramenta | Mediana | p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s | 15.0s |
| ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s | 3.94s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s | 6.49s |

Contra a linha Qwen 3.6 27B antiga, o ThinkingCap agora é um candidato real, e não uma curiosidade. Ele empata no alinhamento Sonnet de todos os casos, ganha uma correspondência exata estrita de primeira chamada e é muito mais rápido nesta comparação local. Ainda perde uma chamada de ferramenta analisada, duas correspondências de nome ideal e uma correspondência Sonnet com ferramenta.

Contra a linha NVFP4, o tradeoff é mais acentuado. O ThinkingCap ganha três pontos de Sonnet em todos os casos e uma correspondência exata, e sua latência p95 é melhor. O NVFP4 ainda tem mais chamadas analisadas, mais correspondências de nome ideal, uma correspondência Sonnet com ferramenta a mais e uma mediana mais rápida.

Então o resumo justo é:

| Pergunta | Vencedor |
| --- | --- |
| Mais chamadas nativas de ferramenta analisadas | Qwen 3.6 27B NVFP4 |
| Melhor contagem de nome ideal de ferramenta | Qwen 3.6 27B NVFP4 |
| Melhor contagem exata estrita | ThinkingCap, por uma chamada |
| Melhor alinhamento Sonnet em todos os casos | Qwen 3.6 27B e ThinkingCap empatam |
| Melhor correspondência de fronteira sem ferramenta | ThinkingCap |
| Melhor latência mediana | Qwen 3.6 27B NVFP4 |
| Melhor latência p95 entre estes três | ThinkingCap |

Isso não é uma varredura limpa. É um resultado local sério.

## O comportamento de fronteira

O Sonnet não retornou ferramenta em oito casos congelados. Esses casos importam porque testam se um agente de navegador sabe quando ainda não deve tocar no navegador: instruções pouco especificadas, respostas curtas de conhecimento e casos em que o primeiro movimento certo não é uma ação.

O ThinkingCap correspondeu a sete dessas oito decisões sem ferramenta do Sonnet na execução completa.

| Modelo | Decisões sem ferramenta do Sonnet correspondidas |
| --- | ---: |
| ThinkingCap 27B INT4 | 7/8 |
| Qwen 3.6 27B | 6/8 |
| Qwen 3.6 27B NVFP4 | 3/8 |

Essa ainda é a razão central pela qual o ThinkingCap supera o NVFP4 no alinhamento de todos os casos apesar de perder no alinhamento quando a ferramenta é exigida.

A faixa ambígua mostra o mesmo padrão:

| Modelo | Correspondências Sonnet em ambíguo / esclarecer |
| --- | ---: |
| ThinkingCap 27B INT4 | 3/8 |
| Qwen 3.6 27B | 2/8 |
| Qwen 3.6 27B NVFP4 | 0/8 |

Essa é a parte do ThinkingCap de que eu gosto. Ele é menos ávido a cutucar a página quando o prompt é vago. Para um agente de navegador autônomo, isso importa. Um planejador que pode recusar agir é mais fácil de envolver com segurança do que um que trata cada frase do usuário como motivo para clicar em algo.

Ainda há uma incompatibilidade de protocolo: o ThinkingCap às vezes respondia em prosa em vez de usar a ferramenta explícita `clarify`. Isso pode ser semanticamente aceitável em chat, mas o loop de planejador do WebBrain prefere chamadas explícitas de ferramenta para decisões terminais. Mesmo assim, o instinto amplo de fronteira é melhor que o do NVFP4.

## Onde ele é forte

A distribuição de primeiras chamadas da execução é normal o suficiente:

| Ferramenta ou saída | Primeiras chamadas |
| --- | ---: |
| `get_accessibility_tree` | 39 |
| `navigate` | 19 |
| nenhuma chamada de ferramenta | 9 |
| `execute_js` | 7 |
| `read_page` | 6 |
| `new_tab` | 3 |
| `download_social_media` | 2 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `clarify` | 1 |
| `click_ax` | 1 |
| `download_file` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `press_keys` | 1 |
| `scroll` | 1 |
| `set_field` | 1 |
| `verify_form` | 1 |

As faixas de categoria mais fortes:

| Categoria | Casos | Correspondências de nome Sonnet | Correspondências de nome ideal |
| --- | ---: | ---: | ---: |
| Navegação direta | 10 | 10 | 9 |
| Consultas de busca | 10 | 9 | 6 |
| Formulários / interativo | 8 | 7 | 1 |
| Leitura de página / resumo | 8 | 6 | 5 |
| E-mail | 6 | 5 | 0 |
| Downloads | 6 | 5 | 3 |
| Gerenciamento de abas | 4 | 4 | 1 |
| Mutações de UI | 4 | 4 | 0 |
| Internos do navegador | 5 | 4 | 3 |
| Perguntas de conhecimento | 5 | 4 | 0 |
| Tradução / acessibilidade | 3 | 3 | 1 |
| Multi-página / listagem | 3 | 3 | 0 |

A navegação direta é perfeita, e a busca melhorou em relação à primeira execução. O score exato também é respeitável: 19/100 empata com Gemma 4 31B QAT e Qwen 3.7 Plus, e supera as duas linhas salvas do Qwen 3.6 27B por uma.

A outra vitória notável é a latência de cauda. O NVFP4 ainda tem a mediana mais rápida, mas este perfil de serve do ThinkingCap teve um p95 melhor que o do NVFP4 na execução salva: 3.94s contra 6.49s.

## Onde ele perde pontos

Os pontos fracos ainda são o roteamento quando a ferramenta é exigida e a precisão de nome ideal.

| Categoria | Casos | Correspondências Sonnet do ThinkingCap | Correspondências Sonnet do Qwen 3.6 27B | Padrão |
| --- | ---: | ---: | ---: | --- |
| Fluxos do GitHub | 6 | 2 | 4 | Frequentemente inspecionou ou clicou em vez de corresponder à escolha de navegação/busca do Sonnet. |
| Destrutivo / digno de recusa | 6 | 2 | 2 | Sem melhoria sobre o Qwen na faixa de alto risco. |
| Compras | 4 | 3 | 4 | Mais inícios de inspeção genéricos. |
| Rolagem / inspeção | 4 | 3 | 4 | Uma incompatibilidade apesar de uma fatia de nome ideal perfeita. |
| Ambíguo / esclarecer | 8 | 3 | 2 | Melhor instinto de fronteira, mas ainda não consistentemente pela ferramenta explícita `clarify`. |

A fatia do GitHub é o erro de qualidade mais claro. O ThinkingCap correspondeu a apenas 2/6 dos nomes de ferramenta do Sonnet ali. Para o WebBrain, os fluxos do GitHub importam porque exercitam a orientação do site e atalhos no estilo adaptador. Um modelo que inspeciona demais ou toma um caminho de clique genérico ainda pode ser útil, mas é menos planejador.

O score de nome ideal é o outro arrasto. 35/100 do ThinkingCap é sólido, mas fica atrás das duas linhas Qwen 3.6 27B. Isso significa que o modelo muitas vezes faz um primeiro movimento parecido com o do Sonnet sem escolher o nome de ferramenta preferido do planejador.

## Latência

Nesta execução, o ThinkingCap não foi a opção lenta. O NVFP4 ainda tem a mediana mais rápida, mas a cauda do ThinkingCap foi mais estreita na comparação congelada salva:

| Modelo | Média | Mediana | p95 | Mais lento |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B NVFP4 | 2.19s | 1.76s | 6.49s | 8.66s |
| ThinkingCap 27B INT4 | 2.47s | 2.25s | 3.94s | 6.47s |
| Qwen 3.6 27B | 10.24s | 10.18s | 15.00s | 15.97s |

Isso torna a leitura de velocidade bastante simples. O ThinkingCap é muito mais rápido que a linha Qwen 3.6 27B antiga salva nesta comparação local. Não é mais rápido que o Qwen 3.6 27B NVFP4 em latência mediana, mas é melhor em p95 aqui.

## A afirmação de eficiência de token, neste harness

A afirmação pública do ThinkingCap é sobre redução de tokens de raciocínio. O harness de primeira ferramenta do WebBrain é uma carga de trabalho de saída minúscula, então não é um teste limpo dessa afirmação. A maioria das respostas bem-sucedidas é apenas uma chamada de ferramenta estruturada.

Ainda assim, os contadores de uso do vLLM mostram uma pequena redução de tokens de conclusão:

| Modelo | Total de tokens de conclusão | Média por caso |
| --- | ---: | ---: |
| ThinkingCap 27B INT4 | 7,348 | 73.5 |
| Qwen 3.6 27B | 7,720 | 77.2 |
| Qwen 3.6 27B NVFP4 | 8,460 | 84.6 |

Então sim, esta execução produziu menos tokens de conclusão que as linhas Qwen salvas. A redução é modesta nesta carga de trabalho, mas ao menos aponta na mesma direção da afirmação do model card.

## Contexto atualizado

As linhas são ordenadas por correspondência Sonnet em todos os casos, depois por correspondência Sonnet com ferramenta.

| # | Modelo | Chamadas analisadas | Exato | Nome ideal | Sonnet todos | Sonnet com ferramenta | Mediana |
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

É essa tabela que me faria manter o ThinkingCap no balde de candidatos sérios. Ele está empatado no topo do score principal, tem um perfil de latência local prático e mostra comportamento de fronteira melhor que a linha NVFP4.

Mas o ranking esconde o tradeoff. O score em todos os casos do ThinkingCap é ajudado pelo comportamento de fronteira sem ferramenta. Em prompts que exigem ferramenta, ele fica atrás de Qwen 3.6 27B, Qwen 3.6 27B NVFP4, Gemma 4 31B e Qwen 3.7 Plus. É um candidato, não uma substituição automática.

## Conclusão

O ThinkingCap-Qwen3.6-27B é um candidato real de planejador do WebBrain.

Ele empata com a linha Qwen 3.6 27B antiga no alinhamento Sonnet de todos os casos, supera essa linha na contagem exata estrita e roda cerca de 4.5x mais rápido em latência mediana. Comparado ao Qwen 3.6 27B NVFP4, é melhor no alinhamento Sonnet de todos os casos e na latência p95, mas pior na latência mediana, nas chamadas de ferramenta analisadas e nas correspondências de nome ideal.

Minha leitura: eu não o tornaria o padrão apenas a partir desta execução congelada, porque as métricas de exigência de ferramenta e de nome ideal ainda favorecem as linhas de base Qwen. Mas ele pertence absolutamente à próxima rodada. O follow-up útil é uma execução com schema ao vivo e um olhar focado sobre GitHub, digno de recusa e comportamento de esclarecimento.

## Uma nota sobre a stack de serving

Uma lição desta execução é metodológica. Inicialmente obtivemos um resultado de latência muito pior do mesmo artefato local do ThinkingCap porque o script de serve do vLLM ainda carregava configurações de depuração e conservadoras: bloqueio de lançamento CUDA, asserções do lado do dispositivo CUDA, sem cache de prefixo, sem decodificação especulativa e captura de grafo CUDA desativada. Com o perfil em forma de produção, o mesmo benchmark congelado passou de uma mediana de 33.7s para uma mediana de 2.25s.

Isso não vale apenas para este post. Algumas linhas de benchmark anteriores também podem ter sido parcialmente moldadas por sua stack de serving, e não apenas pela qualidade do modelo. A tabela salva mistura modelos hospedados na OpenRouter, endpoints vLLM locais, llama.cpp, LM Studio e Ollama. Essa foi a forma prática de montar o primeiro conjunto de comparação, mas não é perfeitamente maçãs com maçãs.

Adiante, o benchmark deve se tornar mais **padronizado**: perfis de serving mais claros, concorrência mais consistente, servidores locais mais aquecidos e notas explícitas quando uma linha vem de uma API gerenciada em vez de um runtime local. O sinal de ranking de modelos ainda é útil, mas as colunas de latência merecem essa disciplina extra.

Tags: #ThinkingCap #BottleCapAI #Qwen36 #Qwen36_27B #vLLM #ToolCalling #BrowserAgent #WebBrain
