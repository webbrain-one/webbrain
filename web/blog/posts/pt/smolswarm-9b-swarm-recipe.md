---
title: >
  SmolSwarm-9B: a receita aberta da Hugging Face para treinar um modelo como colega de swarm
slug: smolswarm-9b-swarm-recipe
sortOrder: -550
date: 2026-12-22
readTime: 8 min read
description: >
  A Hugging Face lançou o SmolSwarm-9B em 15 de dezembro de 2026: um fine-tune 9B do Qwen3.5 treinado em suas próprias colaborações multiagente bem-sucedidas, com receita totalmente aberta, pesos Apache 2.0 e quants GGUF a partir de 5,68 GB. Quatro agentes superam dezesseis no mesmo orçamento de matemática com 4,7x menos tokens.
excerpt: >
  O SmolSwarm-9B não é um planner maior — é um modelo colega de equipe de 9B ajustado em 4.119 de suas próprias transcrições de colaboração. No AoPS-400, quatro deles alcançam 76,0% onde quatro agentes base atingem 67,7%, e os ganhos se mantêm para equipes de 8 e 16. Apache 2.0, dataset aberto, código de treinamento aberto e GGUF Q4_K_M com 5,68 GB tornam barato testá-lo como unidade de verificação paralela.
titleTag: >
  Análise de arquitetura do SmolSwarm-9B - Blog do WebBrain
ogTitle: >
  SmolSwarm-9B: uma receita aberta para modelos colegas de swarm
ogDescription: >
  Arquitetura, receita de autodestilação, benchmarks de colaboração e tamanhos de quants GGUF para o modelo colega multiagente de 9B da Hugging Face.
twitterTitle: >
  SmolSwarm-9B: modelo colega de 9B, GGUF de 5,68 GB
twitterDescription: >
  Qwen3.5-9B ajustado em suas próprias transcrições de swarm. Sem orquestrador, quadro de mensagens compartilhado, 76,0% Team@4 no AoPS-400. Apache 2.0.
keywords:
  - SmolSwarm
  - SmolSwarm-9B
  - multi-agent
  - agent swarm
  - Hugging Face
  - Qwen3.5
  - self-distillation
  - message board
  - Legion
  - GGUF
  - local LLM
tags:
  - Hugging Face
  - multi-agent
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

A Hugging Face lançou o [SmolSwarm-9B](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B) em meados de dezembro de 2026, e ele é um dos poucos lançamentos recentes de pesos abertos que interessam por uma razão estrutural, e não de escala bruta. Ele não é um planner maior. É um modelo de 9B ajustado para fazer um trabalho específico bem feito: ser um colega de equipe dentro de um enxame de cópias de si mesmo. Os pesos são Apache 2.0, os dados de treinamento e a receita são totalmente abertos, e o [repositório GGUF](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF) oficial começa em 5,68 GB — pequeno o bastante para rodar quatro agentes em uma única placa de 16 GB.

## O que o SmolSwarm-9B realmente é

A versão curta do [model card](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B): vários agentes recebem o mesmo problema e trabalham nele em paralelo em um quadro de mensagens compartilhado. Eles publicam planos e resultados parciais, verificam o trabalho uns dos outros com código e mantêm a própria resposta a menos que alguém aponte um erro concreto. Não há orquestrador — os agentes se organizam no quadro por meio de três ferramentas (`message_board.post`, `message_board.read`, `message_board.wait`) dentro de um sandbox com shell e interpretador Python.

O treinamento é a parte interessante. Trata-se de **autodestilação sem um professor mais forte**:

- O Qwen3.5-9B base rodou em equipes de quatro em 4.703 problemas de matemática olímpica.
- A equipe manteve apenas as transcrições em que o time chegou à resposta certa **e** os agentes de fato colaboraram (publicaram planos, fizeram checagem cruzada, revisaram após ler o quadro).
- O resultado é o [FineSwarms-Math](https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math): 4.119 transcrições filtradas sobre 1.953 problemas, 102,4M tokens, sendo 52,6M deles tokens de loss do assistente.
- SFT de parâmetros completos no Qwen3.5-9B por 3 épocas (387 passos, pico de LR 1e-5), com loss calculada apenas nos próprios turnos do agente para que o modelo nunca treine nas postagens dos colegas. A configuração de treinamento é pública no [repositório smol-swarm](https://github.com/huggingface/smol-swarm).

Sem demonstrações humanas, sem modelo professor maior, sem RL. Apenas filtrar suas próprias execuções de equipe bem-sucedidas e fazer fine-tuning nelas.

## Arquitetura

O SmolSwarm-9B mantém a arquitetura do [Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) inalterada:

| Propriedade | Valor |
| --- | --- |
| Parâmetros | ~9B (denso) |
| Base | Qwen/Qwen3.5-9B |
| Atenção | Híbrida: atenção linear Gated DeltaNet intercalada com atenção completa com gate em razão 3:1 |
| Visão | Codificador de visão original do Qwen3.5 mantido |
| Contexto | Aceita 262.144 tokens; exemplos de treinamento até 131.072 |
| Thinking | Treinado e avaliado com `enable_thinking=False` |
| Padrões de amostragem | temperature 1.0, top-p 1.0, top-k 40 (de `generation_config.json`) |
| Licença | Apache 2.0 |

Dois detalhes de implantação merecem atenção. Primeiro, o checkpoint traz um **template de chat preservador de prefixo**: turnos anteriores são renderizados exatamente como antes, de modo que uma trajetória multi-turn longa de agente reutiliza o KV cache de um turno para o seguinte — diretamente relevante para loops de swarm em que o quadro cresce a cada turno. Segundo, o modelo foi treinado com tool calling pelo harness do Qwen3, e a Hugging Face o serve no vLLM com `--tool-call-parser qwen3_coder` e `--max-model-len 262144`.

## Os números de colaboração

Das avaliações do card (todas internas ao harness, mesmo protocolo para base e fine-tune):

| Configuração | AoPS-400 Team@4 | Observações |
| --- | --- | --- |
| 4 agentes base Qwen3.5-9B | 67,7% | Equipe de referência |
| 4 agentes SmolSwarm-9B | **76,0%** | Configuração treinada |
| 1 agente, mesmo orçamento total de tokens | 65,0% | Linha de base serial |
| 4 agentes SmolSwarm vs 16 agentes base | empate | Com **4,7x menos tokens de saída** |

A afirmação de generalização é o que observar: treinaram apenas com equipes de quatro, mas a melhora se mantém para equipes de 8 e 16 no AoPS e se estende ao SmallMath-600 — um benchmark no qual não treinaram (85,2% vs 80,5% para a equipe base). A latência no caminho crítico é cerca de 2,5x menor que a do orçamento serial com um único agente.

O card também é incomumente honesto sobre o que isto não é:

- **Apenas matemática.** Todos os dados de treinamento são de matemática de competição. A receita foi desenhada para migrar para engenharia de software, mas não foi treinada nem avaliada lá.
- **Não é um raciocinador solo melhor.** Com um orçamento do tamanho de uma equipe, um agente SmolSwarm não é melhor que um agente base (65,0% vs 65,5% no AoPS-400). O ganho vem da colaboração, não de um modelo mais forte.
- **Preso ao harness.** Ele aprendeu a colaborar dentro de uma configuração específica (quadro compartilhado, sandbox, instruções `team.md`, checklist de ativação). Outros prompts ou formatos de ferramentas podem se comportar diferente.
- **A colaboração é imperfeita.** Os agentes raramente se dirigem a colegas específicos, e os autores não mediram com que frequência concordam sem verificar.

Ainda **não existem benchmarks independentes de terceiros** — cada número acima vem do próprio harness de avaliação e do model card da Hugging Face. O [post no blog da HF](https://huggingface.co/blog/smolswarm) e o [repositório smol-swarm](https://github.com/huggingface/smol-swarm) trazem os mesmos números.

## Quantizações e encaixe local

O repositório GGUF oficial lista cada quant com seu tamanho em disco:

| Arquivo | Tamanho |
| --- | --- |
| Q4_K_M | 5,68 GB |
| Q5_K_M | 6,58 GB |
| Q6_K | 7,46 GB |
| Q8_0 | 9,53 GB |
| Mixed-Q4_K_XL … Mixed-Q8_K_XL | 5,97 – 12,97 GB |
| BF16 | 17,92 GB |
| mmproj-BF16 (visão) | 0,92 GB |

A própria linha de lançamento do card no llama.cpp executa `Q8_0` com `-ngl 999 -fa on`, KV cache quantizado (`-ctk q8_0 -ctv q8_0`), `-c 262144` e `-np 4` — quatro slots paralelos para quatro agentes de swarm. Em uma placa de 16 GB, Q4_K_M ou Q5_K_M deixa espaço para quatro contextos; Q8_0 comporta um ou dois. Este é um modelo em que o padrão de swarm é acessível localmente: o ponto todo é rodar vários agentes, e 5,68 GB por agente torna isso um exercício de uma única GPU.

O modelo **não está listado no OpenRouter** (verificado na API de modelos do OpenRouter em 22 de dezembro de 2026), então rodar localmente ou em vLLM auto-hospedado são os únicos caminhos de serviço.

## Por que isso importa para o WebBrain

O trabalho de planner do WebBrain gira sobretudo em torno de um modelo forte escolhendo uma boa próxima ação. O SmolSwarm aponta para o outro eixo: **verificação paralela barata**. Quatro agentes de 9B fazendo checagem cruzada de um plano em um quadro compartilhado têm um perfil de falha diferente de um planner de 35B — mais computação redundante, menos raciocínio com ponto único de falha e uma conta de tokens que cai quando a equipe converge (o número de 4,7x).

Três lições concretas:

1. **A receita viaja melhor do que os pesos.** Um colega de 9B só de matemática não é candidato a planner do WebBrain, mas "filtre suas próprias transcrições multiagente bem-sucedidas e faça SFT nelas" é um ciclo de treinamento que poderíamos rodar em nossos próprios rastros de agente — o esquema do dataset, as regras de filtragem e a configuração são todos públicos.
2. **Templates preservadores de prefixo são infraestrutura subestimada.** Se o WebBrain algum dia rodar swarms multi-turn baseados em quadro, o reuso de KV cache entre turnos é a diferença entre viável e inviável.
3. **A seção de honestidade é a referência.** "Não é um raciocinador solo melhor", "preso ao harness", "verifique resultados importantes de forma independente" — este card diz exatamente o que os números significam, o que é mais do que a maioria dos lançamentos faz.

Status: vale acompanhar, não vale adotar hoje. Se a Hugging Face ou outra equipe estender a receita para além da matemática — o repositório diz que engenharia de software é o próximo domínio pretendido —, um modelo colega de 9B a esse custo vira um bloco de construção sério para sistemas de agentes paralelos. Até lá, é uma receita para estudar e um modelo para deixar na prateleira.

## Fontes

- Model card: https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B
- Repositório GGUF: https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF
- Dados de treinamento: https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math
- Código + receita: https://github.com/huggingface/smol-swarm
- Post no blog da HF: https://huggingface.co/blog/smolswarm
- Framework de swarm: https://github.com/huggingface/legion