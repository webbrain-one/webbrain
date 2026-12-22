---
title: >
  Gemma 4 12B QAT é rápido o suficiente para o WebBrain, mas o Qwen 3.5 9B ainda roteia um pouco melhor
slug: gemma-4-12b-qat-planner-benchmark
sortOrder: -5
date: 2026-06-20
readTime: 6 min read
description: >
  Testamos google/gemma-4-12B-it-qat-w4a16-ct através do vLLM contra o harness congelado de primeira chamada de ferramenta do agente de navegador do WebBrain na concorrência 8, e executamos a mesma sonda de visão usada em posts anteriores de modelos locais.
excerpt: >
  O Gemma 4 12B QAT se firma como um planejador WebBrain local muito rápido: 92/100 chamadas analisadas, 14% exatas, 33% de correspondência de nome de ferramenta, 0.43s de mediana por requisição e uma sonda de visão funcional, porém imperfeita.
titleTag: >
  Benchmark do planejador WebBrain Gemma 4 12B QAT - Blog do WebBrain
ogTitle: >
  O Gemma 4 12B QAT é um planejador WebBrain local rápido
ogDescription: >
  A execução do Gemma 12B QAT supera o resultado mais antigo do Gemma 4 12B Coder Fable5 Composer 2.5, mas o Qwen 3.5 9B ainda tem uma pequena vantagem na qualidade de roteamento.
twitterTitle: >
  Benchmark do planejador WebBrain Gemma 4 12B QAT
twitterDescription: >
  92 chamadas analisadas, 14 primeiras ações exatas, 0.43s de mediana e uma sonda de visão mista para o Gemma 4 12B QAT no vLLM.
keywords:
  - WebBrain
  - Gemma 4
  - Gemma 4 12B
  - QAT
  - vLLM
  - local LLM
  - browser agent
  - tool calling
  - Qwen 3.5 9B
tags:
  - Gemma 4
  - QAT
  - Qwen 3.5 9B
lede: >
  Executamos o **google/gemma-4-12B-it-qat-w4a16-ct** pelo harness congelado de primeira chamada de ferramenta do planejador do WebBrain no servidor vLLM local em execução na porta 8000. O resultado é um nível intermediário útil: muito mais rápido que a execução antiga do Gemma 4 12B Coder Fable5 Composer 2.5 e mais forte no roteamento, mas ainda um pequeno passo atrás do Qwen 3.5 9B na qualidade estrita da primeira ação.
---

## O que executamos

O servidor vLLM ativo informou:

```text
model id: gemma-4-12b
root: google/gemma-4-12B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

O comando do planejador foi o mesmo harness legado congelado usado no post recente do Gemma 4 31B QAT, com uma diferença operacional importante: esta execução usou concorrência 8 porque esta instância do vLLM está configurada para permitir oito requisições paralelas.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model gemma-4-12b \
  --tag 2026-06-20-vllm-12b-qat \
  --concurrency 8 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating
```

Isso significa 100 prompts de agente de navegador de turno único, o prompt de sistema do WebBrain do Claude Sonnet 4.6 e o schema de 41 ferramentas de 23 de maio, compatibilidade de chamada de texto legada, sem campo `tools` nativo da OpenAI, e até oito requisições ativas por vez.

A nova execução limpa concluiu todos os 100 casos sem erros de transporte em 7.7 segundos de tempo de parede. Os números de latência abaixo continuam sendo latências de resposta por caso, não o tempo de parede dividido por 100.

Arquivos de resultado:

```text
test/llm/results/2026-06-20-vllm-12b-qat_chrome_gemma-4-12b_frozen
```

## O resultado

| Métrica | Gemma 4 12B QAT w4a16 |
| --- | ---: |
| Casos concluídos | 100/100 |
| Erros de transporte | 0 |
| Chamadas analisadas | 92/100 |
| Correspondência exata da primeira chamada | 14/100 |
| Correspondência de nome de ferramenta | 33/100 |
| Latência média | 0.52s |
| Latência mediana | 0.43s |
| Latência p95 | 0.73s |
| Caso mais lento | 2.70s |
| Tempo de parede do benchmark | 7.7s com concorrência 8 |

O modelo é decisivo: apenas oito respostas sem ferramenta e nenhuma falha de requisição na execução final. Ele ainda tem o hábito conhecido dos planejadores locais de ler demais a página antes de agir: `get_accessibility_tree` foi a primeira ferramenta em 43 casos.

## A tabela de modelos locais próxima

Este é o nível de comparação mais útil para a execução do 12B QAT. A tabela usa a mesma pontuação estrita de `idealFirstToolCall` do benchmark QAT anterior, além do alinhamento de nome de ferramenta com referência ao Sonnet usado pelo ranking local mais antigo.

| Modelo | Caminho de serving | Chamadas analisadas | Exata | Nome | Correspondência com Sonnet | Sonnet com ferramenta | Mediana | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | vLLM QAT | 95/100 | 19% | 37% | 77.0% | 78.3% | 0.55s | 1.07s |
| Qwen 3.5 9B | vLLM int4 AutoRound | 90/100 | 15% | 35% | 70.0% | 69.6% | 0.91s | 1.65s |
| Gemma 4 12B QAT w4a16 | vLLM QAT, c=8 | 92/100 | 14% | 33% | 67.0% | 67.4% | 0.43s | 0.73s |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `llama.cpp Q4_K_M` | 94/100 | 9% | 26% | 61.0% | 62.0% | 1.91s | 2.81s |

A leitura limpa:

- Contra o **Qwen 3.5 9B**, o Gemma 4 12B QAT é mais rápido e tem duas chamadas analisadas a mais, mas o Qwen ainda vence na qualidade estrita de ação por uma margem pequena: +1 correspondência exata, +2 correspondências de nome de ferramenta e +3 pontos de referência do Sonnet.
- Contra o **Gemma 4 12B Coder Fable5 Composer 2.5**, o modelo QAT é o melhor planejador de agente de navegador: +5 correspondências exatas, +7 correspondências de nome de ferramenta, +6 pontos de referência do Sonnet e cerca de 4.4x menos latência mediana.
- Contra o **Gemma 4 31B QAT**, o modelo 12B é claramente o nível menor. Ele é mais rápido nesta execução com concorrência 8, mas o modelo 31B ainda tem uma vantagem real de qualidade: +5 correspondências exatas, +4 correspondências de nome de ferramenta e +10 pontos de referência do Sonnet.

Portanto, o checkpoint 12B QAT não é o novo líder local de roteamento. Ele é o melhor planejador Gemma pequeno.

## O que a concorrência 8 muda

A execução foi intencionalmente saturada. Com `--concurrency 8`, o harness mantém até oito requisições de conclusão de chat em andamento, e é por isso que a repetição inteira de 100 casos terminou em 7.7 segundos e por que a utilização da GPU parece maior que a de um loop de navegador WebBrain normal.

Isso é útil para testes de throughput, mas não é como uma aba de extensão interativa costuma se comportar. Para a sensação do produto, a latência mediana por caso importa mais: 0.43s aqui é confortavelmente interativo. Para dimensionamento de servidor, o tempo de parede importa: o vLLM devora a repetição congelada muito rapidamente quando agrupa prompts paralelos.

## Sonda de visão

A mesma captura de tela fixa de verificação de senha do Google foi enviada pelo `test/vision-probe.mjs`:

```bash
node test/vision-probe.mjs \
  test/fixtures/google-signin-password-error.jpg \
  http://127.0.0.1:8000 \
  gemma-4-12b
```

Cronometragem:

| Métrica da sonda de visão | Valor |
| --- | ---: |
| TTFT | 1.90s |
| Tempo total | 3.49s |
| Tokens de prompt | 595 |
| Tokens de conclusão | 176 |

O que acertou:

- a página de verificação de senha da conta do Google,
- o campo de senha e o valor vazio,
- a caixa de seleção "Show password",
- as ações "Try another way" e "Next",
- o estado de erro vermelho de senha e o texto "Enter a password".

O que errou:

- Leu `esokullu@gmail.com` incorretamente como `ewakullu@gmail.com`.
- Escreveu `Blockers: None` mesmo assim, embora um campo de senha vazio em uma tela de verificação seja claramente um impeditivo.

Isso torna o resultado de visão útil para a consciência do estado da página, mas não limpo o bastante para roteamento sensível a identificadores. Em comparação com a execução de visão anterior do Qwen 3.5 9B, o endpoint Gemma 12B QAT é muito mais barato em tokens de imagem e mais rápido de ponta a ponta, mas o OCR de interface e a classificação de account-chip do Qwen continuam mais fortes. Em comparação com o Gemma 4 31B QAT, o tempo total é quase idêntico, mas o modelo 12B perde a string da conta.

## O que isso muda

O Gemma 4 12B QAT é agora o resultado Gemma local que eu usaria quando o modelo 31B for grande demais e a compilação 12B Coder mais antiga for a alternativa. Ele é materialmente melhor que aquela execução Coder para o roteamento da primeira ação e rápido o suficiente para que o loop do navegador pareça imediato.

Ele não destrona o Qwen 3.5 9B como o planejador local pequeno com o perfil de roteamento mais limpo. O Qwen ainda faz escolhas ligeiramente melhores de primeira ferramenta nesta repetição salva. A razão para escolher o Gemma 4 12B QAT é a velocidade, a consistência da família Gemma e um caminho de visão de poucos tokens que funciona. A razão para escolher o Qwen 3.5 9B é o comportamento melhor de affordance/OCR e uma vantagem pequena, porém real, na qualidade da primeira ação.
