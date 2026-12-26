---
title: >
  Nemotron-Labs Cascade-3 30B-A3B: o MoE aberto de agentic coding da NVIDIA finalmente tem quants GGUF
slug: nemotron-cascade-3-30b-a3b
sortOrder: -560
date: 2026-12-23
readTime: 8 min read
description: >
  A NVIDIA lançou o Nemotron-Labs Cascade-3 30B-A3B em 18 de dezembro de 2026: um MoE híbrido Mamba de 30B com 3B de parâmetros ativos, pós-treinado para agentic coding com Cascade RL e agora disponível em quants GGUF a partir de ~16,7 GiB. SWE-bench Verified 75,7 e Terminal-Bench 2.1 85,3, todos relatados pelo fabricante por enquanto.
excerpt: >
  O Cascade-3 é a terceira geração do modelo aberto de agentic coding da NVIDIA: um híbrido Nemotron-H de 31,6B (23 camadas Mamba, 23 MoE e 6 de atenção) com 3B de parâmetros ativos, treinado em quase 1M de ambientes de código e terminal. Ele empata com o Qwen4-35B-A3B no Terminal-Bench 2.1 com 3B ativos, marca 75,7 no SWE-bench Verified e 97 repositórios de quantização significam que finalmente roda localmente — Q4_K_M com ~24,7 GB cabe em uma placa de 32 GB ou em uma pilha 2x16 GB.
titleTag: >
  Análise de arquitetura do Nemotron-Labs Cascade-3 30B-A3B - Blog do WebBrain
ogTitle: >
  Nemotron-Labs Cascade-3 30B-A3B: o MoE aberto de agentic coding da NVIDIA
ogDescription: >
  Arquitetura, treinamento Cascade RL, benchmarks do fabricante, tamanhos de quants GGUF e encaixe em hardware local para o modelo híbrido de código Nemotron-H 30B-A3B da NVIDIA.
twitterTitle: >
  Cascade-3 30B-A3B: MoE de agentic coding, quants GGUF já disponíveis
twitterDescription: >
  MoE híbrido Mamba de 31,6B da NVIDIA com 3B params ativos: SWE-bench Verified 75,7, Terminal-Bench 2.1 85,3 (relatado pelo fabricante). 97 repos de quant, Q4_K_M ~24,7 GB.
keywords:
  - Nemotron-Labs Cascade-3
  - NVIDIA Nemotron
  - 30B-A3B
  - MoE
  - Mamba
  - Nemotron-H
  - agentic coding
  - SWE-bench
  - Terminal-Bench
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
  - MoE
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

A NVIDIA lançou o [Nemotron-Labs Cascade-3 30B-A3B](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) em 18 de dezembro de 2026, e ele é o modelo de agentic coding que sinalizamos em nossa varredura de 21 de dezembro, mas tivemos de pular: naquela época ainda não tinha quantizações GGUF. Isso mudou nesta semana — o modelo agora conta com 97 repositórios de quantização, de Q2_K com ~16,7 GiB até Q8_0, e builds recentes do llama.cpp trazem o suporte a `nemotron_h` MoE necessário para rodá-lo. Para um modelo de programação com 3B parâmetros ativos sob licença aberta, esse é um candidato à inferência local que merece cobertura por mérito próprio.

## O que o Cascade-3 realmente é

O [model card](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) descreve um modelo Mixture-of-Experts aberto de 30B com cerca de 3B de parâmetros ativados, pós-treinado a partir do [NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16) — a mesma base do Nemotron-Cascade 2. A receita de pós-treinamento é Cascade RL mais destilação on-policy multidomínio (MOPD), aplicada em quase 1M de ambientes e tarefas que abrangem engenharia de software, uso de terminal, programação front-end, cibersegurança e criação 3D. A licença é a [OpenMDW License Agreement v1.1](https://openmdw.ai/license/1-1/) — permissiva, mas não Apache/MIT; trate-a como "pesos abertos com os termos da NVIDIA", a mesma família do modelo Nemotron 3.5 Decision que cobrimos anteriormente.

## Arquitetura: um MoE híbrido Mamba

A string de arquitetura é `NemotronHForCausalLM` (`nemotron_h`), e os números do card são incomumente específicos:

| Propriedade | Valor |
| --- | --- |
| Parâmetros totais | 31.577.937.344 (~31,6B) |
| Parâmetros ativados | ~3B (a designação A3B) |
| Camadas | 52: 23 Mamba, 23 MoE, 6 de atenção |
| Tamanho oculto | 2.688 |
| Especialistas roteados | 128, 6 selecionados por token; 1 especialista compartilhado |
| Cabeças de atenção / cabeças KV | 32 / 2 (GQA) |
| Vocabulário | 131.072 |
| Limite de contexto na config | 1.048.576 tokens |

Dois detalhes estruturais importam para uso local. Primeiro, a mistura de camadas — 23 camadas Mamba-2, 23 camadas MoE e apenas 6 camadas de atenção — é o padrão híbrido Nemotron-H: contextos longos permanecem baratos porque a maioria das camadas não carrega KV cache, e as 6 camadas de atenção usam apenas 2 cabeças KV. Segundo, com 128 especialistas roteados e 6 ativos por token mais um especialista compartilhado, a computação por token fica em território A3B mesmo com os pesos somando 31,6B — você paga em memória, não em FLOPs.

O template de chat é ChatML com modo thinking por padrão (`enable_thinking=True`) e um modo instruct que abre o turno do assistente com um bloco de raciocínio vazio; em conversas multi-turn, ele retém o raciocínio anterior a menos que você passe `truncate_history_thinking=True`. As chamadas de ferramentas usam o formato XML do Qwen3-Coder, portanto o `--tool-call-parser qwen3_coder` do vLLM e o parser de raciocínio integrado `nano_v3` lidam com ambos.

## Benchmarks: fortes, mas todos relatados pelo fabricante

A tabela principal do card, executada no harness mini-swe-agent (temperatura 1,0, top_p 0,95):

| Benchmark | Cascade-3 30B-A3B | Qwen4 35B-A3B | Muse Glimmer-30B | Inkling2 Mini 26B-A5B |
| --- | ---: | ---: | ---: | ---: |
| SWE-bench Verified | 75,7 | — | 76,0 | 79,2 |
| SWE Multilingual | 73,1 | — | 66,9 | 73,7 |
| SWE Pro V1 | 59,4 | 61,7 | 51,2 | — |
| SWE Pro V2 | 95,3 | — | — | — |
| DeepSWE v1.1 | 55,4 | 61,8 | — | 48,2 |
| Terminal-Bench 2.1 | 85,3 | 85,7 | 51,7 | 71,6 |
| Terminal-Bench 4.0 | 19,1 | 19,9 | — | 5,6 |
| NL2Repo | 55,6 | 51,7 | — | — |
| CyberGym | 74,5 | 38,5 | — | — |
| BrowseComp | 70,5 | 66,0 | — | — |
| Tau3 | 72,9 | 67,2 | — | — |
| AIME26 | 93,8 | 92,7 | 94,7 | — |
| GPQA-Diamond | 84,8 | 86,0 | 83,5 | — |
| HLE (sem ferramenta) | 15,4 | 21,4 | 22,0 | — |

A leitura honesta: o Cascade-3 empata ou supera o Qwen4-35B-A3B na maioria das linhas agênticas (Terminal-Bench 2.1 com 85,3 vs 85,7 é empate, NL2Repo e CyberGym são vitórias claras, DeepSWE e HLE são derrotas) enquanto ativa apenas 3B parâmetros. BrowseComp 70,5 e Tau3 72,9 são as linhas que quem constrói agentes de navegador deveria observar mais — esses são benchmarks gerais de web e uso de ferramentas, não apenas código.

**Ainda não há medições independentes.** Todas as pontuações acima vêm dos próprios harnesses da NVIDIA, e a [análise do Tokenstrom](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/) confirma que o Artificial Analysis também ainda não listou uma pontuação. O relatório técnico continua pendente, então trate a tabela como afirmações do fabricante até que alguém a reexecute — exatamente o tipo de coisa que avaliaríamos no próprio harness do WebBrain antes de confiar nele como planner.

## Quantização: 97 repositórios, e os tamanhos cabem em 32 GB

O motivo de rejeição da nossa última varredura — ausência de GGUF — acabou. A [árvore do modelo](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) lista 97 quantizações; as duas mais usadas são a do [bartowski](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) e a do [mradermacher](https://huggingface.co/mradermacher/Nemotron-Labs-Cascade-3-30B-A3B-GGUF). Tamanhos representativos (bartowski, GB decimais):

| Quant | Tamanho |
| --- | ---: |
| IQ2_XXS | 18,1 GB |
| Q3_K_S | 18,2 GB |
| Q4_0 | 18,3 GB |
| Q4_K_M | 24,7 GB |
| Q5_K_M | 26,2 GB |
| Q6_K | 33,6 GB |
| Q8_0 | 33,6 GB |

Note o piso: mesmo o IQ2_XXS tem ~18 GB porque a contagem total de 31,6B parâmetros é real — este é um modelo pesado em memória e leve em computação. No nosso hardware de referência isso significa:

- **RTX 5060 Ti / 4060 Ti 16 GB (placa única):** nada cabe inteiramente na placa; Q2_K/Q3_K_S com ~16,7–18,2 GiB precisa de offload para CPU dos tensores de especialistas. Com 3B parâmetros ativos, inferência MoE com offload é realmente viável — os especialistas formam a maior parte dos pesos e o caminho quente é pequeno.
- **Intel Arc Pro B70 32 GB:** Q4_K_M (~24,7 GB) cabe com folga para contexto. Este é o lar natural em placa única.
- **Pilha 2x 16 GB (32 GB no total):** Q4_K_M se divide de forma limpa entre as duas placas.

**OpenRouter:** não listado — verificado na [API de modelos](https://openrouter.ai/api/v1/models) em 23 de dezembro de 2026; não existe entrada para o Cascade-3, então rodar localmente ou em vLLM auto-hospedado são os únicos caminhos.

Para o llama.cpp, você precisa de um build que conheça `nemotron_h` MoE — os repositórios de quants foram testados contra builds de meados de dezembro de 2026 (por exemplo, o repo de Jpluethe cita llama.cpp `59b7165`; builds antigos empacotados em apps como LM Studio ou Ollama podem não ter esse suporte). O suporte no vLLM é oficial a partir de `vllm>=0.25.1` com o plugin de parser de raciocínio `nano_v3`.

## Contexto do WebBrain

O Cascade-3 mira diretamente o nicho de agentes de programação e terminal, mas as linhas de BrowseComp/Tau3 também o tornam um **candidato plausível a planner geral**: treinamento agêntico de uso de ferramentas, modos thinking/instruct e um caminho de decodificação de 3B ativos que mantém a latência razoável em hardware doméstico. O design híbrido Mamba é a aposta interessante — se a afirmação da NVIDIA de que essas camadas escalam até 1M de contexto se sustentar na prática, um planner local poderia carregar históricos longos de navegação sem a parede de KV cache que trava modelos densos de 30B.

As ressalvas são as mesmas de todo lançamento aberto recente da NVIDIA: a OpenMDW-1.1 não é uma licença permissiva padrão, todo benchmark é relatado pelo fabricante e a comunidade de verificação independente ainda não acompanhou. Fique de olho no relatório técnico e em reexecuções independentes do SWE-bench; se um harness independente reproduzir algo perto de 75,7 no SWE-bench Verified com 3B ativos, este passa a ser o modelo local padrão de agentic coding. Até lá, fica como "afirmações fortes do fabricante, finalmente executável localmente" — vale baixar um quant na placa de 32 GB, mas não vale migrar o planner ainda.

**Links:** [Model card](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) · [Blog de pesquisa da NVIDIA](https://research.nvidia.com/labs/nemotron/nemotron-cascade-3/) · [bartowski GGUF](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) · [Análise do Tokenstrom](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/)