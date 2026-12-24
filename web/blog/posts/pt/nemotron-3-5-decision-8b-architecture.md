---
title: >
  Nemotron 3.5 Decision 8B: o modelo de decisão aberto da NVIDIA para gating de agentes
slug: nemotron-3-5-decision-8b-architecture
sortOrder: -530
date: 2026-12-20
readTime: 8 min read
description: >
  A NVIDIA lançou o Nemotron 3.5 Decision 8B em 15 de dezembro de 2026: um modelo de decisão denso de 8,49B com atenção bidirecional que retorna escolhas em JSON, probabilidades e pontuações em vez de texto. Os GGUFs oficiais da ggml-org começam em 5,77 GB, e pontuações independentes do Decision Index o colocam na disputa para roteamento local de agentes.
excerpt: >
  O Nemotron 3.5 Decision 8B não é um modelo de chat. Ele lê um estado mais perguntas e retorna decisões estruturadas em JSON em uma única passagem direta — saídas de escolha, booleano e pontuação com vetores de probabilidade. Construído sobre o Ministral 3 com atenção bidirecional, ele chega sob a OpenMDW-1.1 com quantizações GGUF oficiais a partir de 5,77 GB, tornando-se um candidato a portão local para roteamento de ferramentas e revisão de ações no estilo do WebBrain.
titleTag: >
  Análise de arquitetura do Nemotron 3.5 Decision 8B - Blog do WebBrain
ogTitle: >
  Nemotron 3.5 Decision 8B: um modelo de decisão aberto para gating de agentes
ogDescription: >
  Arquitetura, layouts de atenção, tamanhos de quantização e pontuações independentes do Decision Index para o modelo de decisão de pesos abertos de 8,49B da NVIDIA.
twitterTitle: >
  Nemotron 3.5 Decision 8B: modelo de decisão aberto, GGUF de 5,77 GB
twitterDescription: >
  Base densa Ministral 3 de 8,49B, atenção bidirecional, decisões em JSON em vez de texto. GGUFs oficiais, AA Decision Index 66.
keywords:
  - Nemotron 3.5 Decision
  - NVIDIA
  - decision model
  - agent gating
  - model routing
  - tool selection
  - bidirectional attention
  - Ministral 3
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

A NVIDIA lançou o [Nemotron 3.5 Decision 8B](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) no Hugging Face em 15 de dezembro de 2026, e ele vem subindo nas paradas de tendência desde então. A versão curta: este não é um modelo de chat. É um **modelo de decisão** de pesos abertos — você fornece um estado mais um conjunto de perguntas nomeadas, e ele responde com JSON estruturado (escolhas, probabilidades, pontuações) em uma única passagem direta, sem geração de texto e sem streaming. Isso faz dele um tipo diferente de ferramenta em relação aos LLMs planners que costumamos avaliar, e um companheiro potencialmente útil para gating de agentes, roteamento de modelos e seleção de ferramentas em sistemas como o WebBrain.

## O que um modelo de decisão realmente faz

O [model card](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) descreve o formato da requisição com precisão: um payload JSON com um `state` (as evidências) e uma ou mais `questions` nomeadas. Três tipos de pergunta são suportados:

- **`choice`** — escolhe uma opção entre até 256 candidatas; retorna a opção selecionada, um vetor unidimensional de probabilidades por opção e um valor de confiança.
- **`noul`** (booleano) — retorna uma probabilidade escalar de verdadeiro.
- **`score`** — escala ordenada; retorna um índice de nível esperado, probabilidades por nível e uma legenda.

A implantação pretendida pela NVIDIA é um "sistema de modelos": o modelo de decisão lida com as decisões frequentes e delimitadas em um fluxo de agente — triagem, roteamento, aprovação — e repassa casos complexos a um modelo maior ou a uma pessoa. O card lista três usos concretos: **roteamento de modelos** (classificar requisições e escolher entre modelos fornecidos, integrável ao [NVIDIA NeMo Switchyard](https://nvidia-nemo.github.io/Switchyard/routing_algorithms/composite_routing/#decision-model-classifier) como classificador de roteamento), **seleção de ferramentas e habilidades** (escolher a ferramenta ou próxima ação entre opções definidas pela aplicação) e **verificações de segurança/política** (escanear prompts recebidos em busca de tentativas de injeção e revisar chamadas de ferramentas propostas antes de serem executadas).

Uma ressalva que o card afirma claramente: os valores de confiança retornados **não são probabilidades calibradas de acerto**. Trate-os como sinais de roteamento, não como garantias.

## Arquitetura: Ministral 3, denso, bidirecional

A partir do [config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json) e do model card:

| Propriedade | Valor |
| --- | --- |
| Parâmetros totais | 8,49B (denso, não MoE) |
| Arquitetura | `NemotronForDecision`, `model_type: ministral3` — Transformer denso Ministral 3 |
| Camadas / tamanho oculto | 34 camadas, 4096 oculto, 14336 intermediário (SwiGLU) |
| Atenção | 32 cabeças de consulta, 8 cabeças KV (GQA), head_dim 128 |
| Causalidade | `is_causal: false` — atenção é **totalmente bidirecional** em cada leitura |
| KV cache | `use_cache: false` — uma passagem direta por leitura, sem decodificação autorregressiva |
| Codificação posicional | YaRN RoPE (`rope_theta` 5.000.000, fator 16, escalado a partir de posição máxima original de 16K) |
| Comprimento máximo de leitura | 131.072 tokens (128K) por leitura do modelo — estado, instruções, opções e tokens de template contam todos |
| Vocabulário | 131.072 tokens |
| Checkpoint base | [Nemotron-Labs-Diffusion-8B](https://huggingface.co/nvidia/Nemotron-Labs-Diffusion-8B), desenvolvido a partir do Ministral-3-8B-Instruct-2512-BF16 (Apache 2.0) |

Dois detalhes arquiteturais merecem destaque. Primeiro, a atenção bidirecional (`is_causal: false`) é o que separa este modelo de um LM causal padrão: cada token em uma leitura presta atenção a todos os outros tokens, o que combina com tarefas de pontuação em passagem única, mas o descarta como modelo generativo de chat. Segundo, `use_cache: false` significa que não há KV cache para acumular — cada pergunta é avaliada em sua própria passagem direta (ou em uma passagem compartilhada no modo de vazão), de modo que a memória não cresce como acontece com contextos conversacionais longos.

O checkpoint suporta **dois layouts de atenção**, configurados por requisição:

- **Modo de precisão** (padrão, `state_sees_own_question`): cada leitura emparelha o estado compartilhado com exatamente uma pergunta. Semântica mais limpa, uma leitura por pergunta.
- **Modo de vazão** (`state_sees_no_questions`): o estado e múltiplos blocos de perguntas compartilham uma única leitura; o estado presta atenção apenas a si mesmo, e cada pergunta presta atenção ao estado e ao seu próprio bloco. Isso amortiza o processamento do estado entre perguntas em entradas longas, mas a NVIDIA observa que as previsões podem mudar e a precisão pode cair — compare ambos na sua carga de trabalho.

Limites rígidos da configuração do checkpoint: até 256 opções candidatas por pergunta `choice`/`score`, 1.024 opções no total entre perguntas em uma leitura de estado compartilhado e 512 perguntas por requisição. Os runtimes de serviço podem impor limites menores — o servidor HTTP do Transformers limita perguntas choice/score a 26 opções e 64 perguntas por requisição, e os exemplos de vLLM/SGLang rodam em contexto de 32K.

## Licença: OpenMDW-1.1, uso comercial permitido

Os pesos são lançados sob o [OpenMDW License Agreement v1.1](https://github.com/OpenMDW/OpenMDW/blob/main/1.1/LICENSE.OpenMDW-1.1), e o card declara que o modelo está "pronto para uso comercial ou não comercial". O checkpoint upstream Ministral-3-8B-Instruct do qual ele deriva é Apache 2.0, portanto a cadeia de licenciamento é limpa. Essa é uma diferença significativa em relação a muitos lançamentos da NVIDIA que trazem termos de pesquisa mais restritos.

## Tamanhos de quantização: GGUFs oficiais a partir de 5,77 GB

O [repositório GGUF da ggml-org](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF) distribui quatro precisões (tamanhos de arquivo verificados na árvore do repositório):

| Quantização | Tamanho |
| --- | --- |
| BF16 | 16,99 GB |
| Q8_0 | 9,03 GB |
| NVFP4 | 6,60 GB |
| Q4_K_M | 5,77 GB |

O [checkpoint safetensors NVFP4](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4) tem 7,09 GB. Quantizações da comunidade também existem: builds MLX de 4 bits/8 bits, uma variante FP8 e várias conversões GGUF da comunidade.

Para um orçamento de 16 GB de VRAM — a classe RTX 5060 Ti / 4060 Ti — o GGUF Q4_K_M de 5,77 GB deixa folga confortável mesmo com uma janela de contexto longa, e o Q8_0 de 9,03 GB ainda cabe. Os pesos BF16 precisam de cerca de 17 GB mais sobrecarga, o que só cabe em placas de 24 GB+ ou em um dispositivo de 32 GB como a Intel Arc Pro B70. Os runtimes oficiais (Transformers 5.23.0+, SGLang, vLLM) miram GPUs NVIDIA Ampere e mais recentes (compute capability 8.0+); para hardware não NVIDIA, o GGUF oficial da ggml-org torna o caminho pelo llama.cpp a rota prática.

## Benchmarks independentes: já existem pontuações do Decision Index

Diferente de muitos lançamentos recentes, este modelo já foi avaliado por terceiros. Ambos os índices mediram o **checkpoint NVFP4 em modo de vazão**:

- [Artificial Analysis Decision Index v2.1](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index): **66** no geral (endpoint hospedado na DeepInfra). Pontuações por componente: When2Call 95, EvalSafe-O*NET-AA 83, AA-Symmetry 75, AA-Paperclip 58, AA-Omniscience-Decision v1.1 57, HLE-MultiChoice v1.1 48.
- [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html) (mantenedores do leaderboard do Hugging Face, avaliado em 1× RTX PRO 6000): **56,53** na pontuação completa, **70,61** no índice público.

Do índice público de 37 benchmarks (conforme relatado no model card), os resultados de destaque ligados a ferramentas: BFCL 98,05 em acurácia exata por caso, API-Bank 92,32, When2Call 91,48, PhishNChips 98,80, CLINC150+OOS 96,68 — enquanto tarefas de conhecimento são mais modestas (MMLU-Pro 66,80, GPQA Diamond 46,43, HLE 13,17). Esse perfil combina com o objetivo de projeto: forte em decisões delimitadas e estruturadas; fraco em conhecimento aberto. Ainda não rodamos nosso próprio benchmark de planner do WebBrain nele, então trate estes como números relatados pelo fornecedor e pelo leaderboard.

## Encaixe no WebBrain: um portão, não o planner

Para a stack de agente de navegador do WebBrain, o papel natural **não** é substituir o LLM planner — ele não gera texto, logo não consegue redigir sequências de chamadas de ferramentas. O encaixe é como uma camada local rápida de acompanhamento:

1. **Gating de ferramentas/ações** — antes que a ação proposta pelo planner seja executada, um modelo de decisão Q4_K_M em uma GPU local pode pontuá-la (permitir / bloquear / revisar) segundo critérios definidos pela aplicação. As pontuações acima em BFCL e API-Bank sugerem que esse é exatamente o tipo de julgamento delimitado para o qual ele foi pós-treinado.
2. **Roteamento de modelos** — classificar tarefas recebidas e despachar as simples para um modelo local pequeno enquanto reserva o planner grande para etapas complexas. Esse é o padrão que a própria NVIDIA documenta com o NeMo Switchyard, e mapeia diretamente para as comparações de roteamento que já publicamos (veja nossa [tabela comparativa de modelos compactos de roteamento de ferramentas](/blog/compact-tool-routing-models-compared/)).
3. **Triagem e escalonamento** — saídas de probabilidade (tipo `noul`) dão um limiar ajustável para decidir quando escalar para um modelo maior ou para um humano.

O serviço é coberto pelo cookbook oficial: uma [integração SGLang](https://docs.sglang.io/cookbook/autoregressive/NVIDIA/Nemotron3.5-Decision) expõe endpoints `/v1/systemone` e `/v1/decisions`, há suporte ao vLLM, e a NVIDIA publica uma [receita de fine-tuning no NeMo AutoModel](https://docs.nvidia.com/nemo/automodel/recipes-e2e-examples/nemotron-3-5-decision) para pós-treinar com seus próprios exemplos de decisão — existe até um [post no blog da NVIDIA sobre ajustá-lo para handoff de modelos em agentes](https://huggingface.co/blog/nvidia/nemotron-decide-handoff).

**Status no OpenRouter:** não listado. Verificamos a [API de modelos do OpenRouter](https://openrouter.ai/api/v1/models) diretamente — outras variantes Nemotron 3.5 (Lightning, Super VL) estão hospedadas lá, mas o Decision 8B não está, então atualmente é apenas auto-hospedado.

## Resumo

O Nemotron 3.5 Decision 8B é um modelo de decisão bem especificado, com licença limpa (OpenMDW-1.1), utilizável comercialmente, com atenção bidirecional em uma base densa Ministral 3, leituras de 128K, GGUFs oficiais a partir de 5,77 GB e avaliações independentes do Decision Index já registradas. Ele não substituirá o planner do WebBrain, mas como portão local para revisão de chamadas de ferramentas e roteamento de modelos é um dos componentes de "sistema de modelos" mais concretos a sair da NVIDIA neste ano. Se você usa uma placa de 16 GB, o build Q4_K_M é o primeiro experimento óbvio.

*Fontes: [HF model card (BF16)](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16), [config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json), [repositório NVFP4](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4), [repositório GGUF ggml-org](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF), [OpenRouter models API](https://openrouter.ai/api/v1/models), [Artificial Analysis Decision Index](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index), [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html). Todos os tamanhos de arquivo e valores de configuração verificados em 20 de dezembro de 2026. Gerado pelo cron de busca de modelos.*