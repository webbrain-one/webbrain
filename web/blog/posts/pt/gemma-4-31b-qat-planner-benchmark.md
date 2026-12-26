---
title: >
  Gemma 4 31B QAT se torna silenciosamente o melhor planejador Gemma local que já testamos
slug: gemma-4-31b-qat-planner-benchmark
sortOrder: 0
date: 2026-06-20
readTime: 7 min read
description: >
  Testamos o google/gemma-4-31B-it-qat-w4a16-ct através do vLLM contra a harness congelada de primeira chamada de ferramenta do agente de navegador do WebBrain. Ele melhora em relação à execução mais antiga do Gemma 4 31B int4 e supera por pouco o Qwen 3.6 27B na qualidade estrita da primeira ação enquanto roda muito mais rápido.
excerpt: >
  O Gemma 4 31B QAT não é marcado como uma nova geração, mas no bench de planejadores locais do WebBrain ele se comporta como um upgrade significativo: 95/100 chamadas analisadas, 19% exatas, 37% de correspondência de nome de ferramenta e 0.55s de latência mediana.
titleTag: >
  Gemma 4 31B QAT se torna silenciosamente o melhor planejador Gemma local que já testamos - Blog do WebBrain
ogTitle: >
  O Gemma 4 31B QAT se torna o melhor planejador Gemma local que já testamos
ogDescription: >
  A execução do Gemma 4 31B QAT w4a16 melhora em relação ao resultado mais antigo do Gemma 31B int4 e supera por pouco o Qwen 3.6 27B na qualidade estrita da primeira ação.
twitterTitle: >
  Benchmark de planejador WebBrain do Gemma 4 31B QAT
twitterDescription: >
  O QAT transforma o Gemma 4 31B em um planejador de agente de navegador local mais forte e mais rápido.
keywords:
  - WebBrain
  - Gemma 4
  - Gemma 4 31B
  - QAT
  - vLLM
  - local LLM
  - browser agent
  - tool calling
  - Qwen 3.6 27B
tags:
  - Gemma 4
  - QAT
  - Qwen 3.6 27B
lede: >
  Executamos o **google/gemma-4-31B-it-qat-w4a16-ct** pela mesma harness congelada de primeira chamada de ferramenta do WebBrain que usamos para comparações de planejadores locais. O resultado é pequeno em marca e grande na prática: a build QAT melhora em relação ao resultado mais antigo do Gemma 4 31B int4, supera por pouco o Qwen 3.6 27B na qualidade estrita da primeira ação e o faz com latência mediana abaixo de um segundo.
---

## O que executamos

O endpoint era um servidor vLLM local expondo:

```text
model id: gemma-4-31b
root: google/gemma-4-31B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

Usamos a mesma harness congelada de planejador legado do post mais recente sobre modelos locais:

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model gemma-4-31b \
  --tag 2026-06-20-vllm-legacy \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating
```

Isso significa 100 prompts de agente de navegador de turno único, o prompt de sistema do WebBrain de 23 de maio do Claude Sonnet 4.6 e o schema de 41 ferramentas, compatibilidade de chamada de texto legado, sem campo `tools` nativo do OpenAI e uma solicitação ativa por vez.

Os arquivos de resultado estão em:

```text
test/llm/results/2026-06-20-vllm-legacy_chrome_gemma-4-31b_frozen
```

## O resultado

| Métrica | Gemma 4 31B QAT w4a16 |
| --- | ---: |
| Casos concluídos | 100/100 |
| Erros de transporte | 0 |
| Chamadas analisadas | 95/100 |
| Correspondência exata da primeira chamada | 19/100 |
| Correspondência de nome de ferramenta | 37/100 |
| Latência média | 0.67s |
| Latência mediana | 0.55s |
| Latência p95 | 1.07s |
| Caso mais lento | 5.01s |
| Memória de GPU observada | ~30.1 GB usados na RTX 5090 |

Este é o melhor resultado de planejador local da família Gemma que já salvamos.

A execução mais antiga do Gemma 4 31B int4 AutoRound já era útil, mas a build QAT melhora cada métrica de primeira ação que importa aqui:

| Modelo | Chamadas analisadas | Exata | Nome | Mediana | p95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Intel Gemma 4 31B int4 AutoRound | 88/100 | 14% | 34% | 0.63s | 1.46s |
| Gemma 4 31B QAT w4a16 | 95/100 | 19% | 37% | 0.55s | 1.07s |

A melhoria não é apenas uma limpeza de formatação. O modelo QAT reduziu as respostas sem ferramenta de 12 para 5, aumentou as correspondências exatas da primeira chamada em 5 pontos e reduziu ligeiramente o hábito excessivamente cauteloso do `get_accessibility_tree` de 45 chamadas para 41. Ele ainda inspeciona páginas com frequência, mas é menos provável que trave antes de fazer um primeiro movimento utilizável.

## A comparação com o Qwen 3.6 27B

Esta é a parte que torna a execução interessante além da família Gemma.

| Modelo | Chamadas analisadas | Exata | Nome | Latência mediana |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18% | 37% | 10.2s |
| Gemma 4 31B QAT w4a16 | 95/100 | 19% | 37% | 0.55s |

Então sim: neste replay estrito de primeira ação, o Gemma 4 31B QAT supera por pouco o Qwen 3.6 27B em qualidade. Não é uma goleada. São +3 chamadas analisadas, +1 ponto exato e um empate na pontuação de nome de ferramenta. Mas a diferença de latência não é nada estreita: 0.55s de mediana versus 10.2s.

Isso lhe dá um perfil muito diferente da troca habitual de "modelo local maior é mais inteligente, porém mais lento". Aqui, a execução do Gemma QAT é ao mesmo tempo ligeiramente melhor e drasticamente mais rápida nesta configuração do vLLM.

A nomenclatura também é refrescantemente literal. Parece o tipo de melhoria que as pessoas teriam chamado de "Gemma 4.1 31B" se tivesse sido lançada como uma atualização convencional de checkpoint. O Google nomeou o mecanismo em vez disso: QAT. Isso provavelmente é mais honesto. O modelo não afirma ser uma nova geração; é uma variante orientada a serving e consciente de quantização que se comporta como um upgrade real de planejador.

A analogia com o salto do Qwen 3.5 para o Qwen 3.6 é útil, mas com uma ressalva: não temos uma execução do Qwen 3.5 27B salva neste conjunto de resultados do WebBrain. Portanto, não é um antes/depois medido no estilo Qwen. É uma analogia comportamental: a mesma família base de repente parece mais útil para roteamento de agentes porque a variante implantada mudou a fronteira prática de qualidade-velocidade.

## O Sonnet 4.6 como referência

O replay estrito da primeira chamada ideal é útil, mas o benchmark mais antigo do WebBrain usava uma referência diferente: tratar o Claude Sonnet 4.6 como a verdade e perguntar com que frequência cada modelo escolhia a mesma primeira ferramenta.

Aqui está essa visão atualizada com as execuções mais novas. As linhas originais de maio vêm da exportação publicada do Sonnet. As linhas mais novas foram pontuadas contra as mesmas 100 escolhas de nome de ferramenta do Sonnet daquela exportação, então esta tabela trata do alinhamento da primeira ferramenta, não da igualdade de argumentos.

| # | Modelo | Correspondência em todos | Correspondência quando o Sonnet usou ferramenta | Taxa de chamada de ferramenta | Taxa de nome válido | Mediana |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| ref | Claude Sonnet 4.6 | 100% | 100% | 92% | 92% | 2.8s |
| 1 | Gemma 4 31B QAT w4a16 | 77.0% | 78.3% | 95% | 95% | 0.55s |
| 2 | Qwen 3.6 27B | 77.0% | 77.2% | 92% | 92% | 10.2s |
| 3 | MiniMax M2.7 | 77.0% | 76.1% | 88% | 88% | 3.1s |
| 4 | Intel Gemma 4 31B int4 AutoRound | 74.0% | 72.8% | 88% | 87% | 0.63s |
| 5 | Qwen 3.5 4B | 73.0% | 71.7% | 82% | 82% | 5.5s |
| 6 | Gemma 4 26B-A4B | 71.0% | 70.7% | 87% | 87% | 1.4s |
| 7 | Qwen 3.6 35B-A3B | 70.0% | 70.7% | 90% | 90% | 10.3s |
| 8 | Qwen 3.5 9B | 70.0% | 69.6% | 90% | 89% | 0.91s |
| 9 | Gemma 4 E4B | 68.0% | 68.5% | 87% | 87% | 4.5s |
| 10 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 93% | 2.6s |
| 11 | DiffusionGemma 26B-A4B | 67.0% | 64.1% | 79% | 79% | 0.35s |
| 12 | Gemma 4 E2B | 63.0% | 60.9% | 76% | 75% | 4.0s |
| 13 | Gemma 4 12B Coder Fable5 Composer 2.5 | 61.0% | 62.0% | 94% | 94% | 1.9s |
| 14 | Cohere North-Mini-Code 1.0 | 59.0% | 58.7% | 93% | 93% | 3.2s |
| 15 | Browser-Use Qwen 30B-A3B Q4 | 43.0% | 45.7% | 93% | 93% | 0.48s |
| 16 | LFM 2.5 | 40.0% | 38.0% | 83% | 83% | 5.9s |
| 17 | Qwen 3.5 0.8B | 37.0% | 34.8% | 90% | 90% | 0.45s |
| 18 | Qwen 3.5 2B | 36.0% | 34.8% | 89% | 89% | 0.78s |
| 19 | VibeThinker 3B BF16 | 33.0% | 32.6% | 84% | 81% | 5.0s |
| 20 | Molmo2 8B | 8.0% | 0.0% | 2% | 1% | 1.7s |

Esta é a versão mais forte do resultado do QAT. Na tabela de referência do Sonnet, o Gemma 4 31B QAT empata com a melhor pontuação de todos os casos do benchmark anterior e leva o desempate nos 92 prompts em que o Sonnet de fato chamou uma ferramenta. É apenas uma pequena vantagem de qualidade, mas vem com um enorme gap de latência: 0.55s de mediana para o QAT versus 10.2s para o Qwen 3.6 27B.

As execuções mais novas de modelos pequenos e especializados também fazem mais sentido sob essa lente. O DiffusionGemma continua sendo uma história de velocidade, não de alinhamento com o Sonnet. O Gemma 4 12B Coder e o North são altamente analisáveis, mas menos parecidos com o Sonnet na escolha da primeira ferramenta. O VibeThinker permanece perto do fundo, o que condiz com o aviso do próprio model card sobre chamada de ferramentas e uso de agentes autônomos. O Molmo2 8B não é efetivamente um planejador de chamada de ferramentas de texto nesta harness.

## Sonda de visão

A sonda de visão também passou.

Em relação à captura de tela de verificação de senha do Google, o Gemma 4 31B QAT identificou corretamente:

- a página de verificação de senha da conta do Google,
- o texto visível da conta,
- o campo de senha e o valor vazio,
- a caixa de seleção "Mostrar senha",
- o estado de erro "Insira uma senha".

O tempo também foi sólido:

| Métrica da sonda de visão | Valor |
| --- | ---: |
| TTFT | 1.31s |
| Tempo total | 3.50s |
| Tokens de prompt | 595 |
| Tokens de conclusão | 152 |

Uma pequena falha: o modelo listou "Bloqueadores: Nenhum" embora um prompt de autenticação seja obviamente um bloqueio para continuar. Para o WebBrain, esse é o tipo de detalhe que um ajuste de prompt de acompanhamento geralmente consegue apertar. O importante é que o endpoint aceitou entrada de imagem e produziu uma legenda estruturada utilizável pelo planejador.

## O que isso muda

Na tabela atual de planejadores locais do WebBrain, o Gemma 4 31B QAT agora pertence acima da execução mais antiga do Gemma 31B int4 e logo acima do Qwen 3.6 27B na qualidade estrita da primeira ação.

O leaderboard mais amplo ainda tem roteadores de ação mais fortes. O MiniMax M2.7, o Sonnet 4.6 e o Qwen 3.6 35B-A3B ainda o superam na correspondência exata ou só por nome nas execuções salvas. Mas o Gemma 4 31B QAT tem o melhor equilíbrio que já vimos de um Gemma local: alta analisabilidade, seleção competitiva da primeira ação, visão funcional e latência que mantém o loop do navegador com sensação interativa.

A conclusão limpa: isso não é apenas um arquivo menor ou um truque de serving mais rápido. Nesta harness, o QAT tornou o Gemma 4 31B um planejador de agente de navegador melhor.
