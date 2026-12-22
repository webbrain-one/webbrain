---
title: >
  Spark-X2.6, LFM3, MiniCPM-V 4.7 e os modelos VLD do WebBrain: roteamento compacto de agentes na NVIDIA RTX 5060
slug: spark-x26-lfm3-minicpm-v47-tool-routing
sortOrder: -440
date: 2026-10-29
readTime: 9 min read
description: >
  Benchmark congelado de agentes compactos comparando Spark-X2.6-4B, Liquid AI LFM3-1.7B, MiniCPM-V-4.7-1B, WebBrain-Compass-VLD-Tiny-v5 e LFM3-VLD-2B localmente em duas GPUs NVIDIA RTX 5060 Ti.
excerpt: >
  Execuções oficiais em Q4 GGUF de Spark-X2.6-4B, LFM3-1.7B, MiniCPM-V 4.7, WebBrain-Compass-VLD-Tiny-v5 e LFM3-VLD-2B no benchmark de navegador congelado do WebBrain, com execução paralela em duas GPUs RTX 5060 Ti e um histórico expandido de 20 modelos.
keywords:
  - Spark-X2.6
  - Liquid AI LFM3
  - MiniCPM-V 4.7
  - WebBrain Compass VLD
  - LFM3-VLD
  - lfm3-vld-2b
  - webbrain-compass-vld-tiny-v5
  - browser agent benchmark
  - tool calling
  - NVIDIA RTX 5060 Ti
  - llama.cpp
tags:
  - Spark-X2.6
  - Liquid AI LFM3
  - MiniCPM-V 4.7
  - WebBrain Compass VLD
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Avaliamos **Spark-X2.6-4B, Liquid AI LFM3-1.7B, MiniCPM-V-4.7-1B, WebBrain-Compass-VLD-Tiny-v5 e LFM3-VLD-2B** localmente em duas GPUs NVIDIA GeForce RTX 5060 Ti usando checkpoints GGUF Q4_K_M oficiais com revisão fixada. O benchmark executou o contrato Compact congelado de 7 de setembro do WebBrain em 100 prompts de roteamento do primeiro turno e 100 cenários multi-turno com seed.

O Spark-X2.6-4B lidera os modelos avaliados em correspondência exata de ação estrita com **11/89 (12.4%)**. webbrain-compass-vld-tiny-v5 e lfm3-vld-2b lideram na correspondência mais flexível de família de ferramentas com **32/89 (36.0%)**.

## Comparação: os modelos recém-avaliados

A suíte contém 100 prompts de primeiro turno e 100 cenários com seed. Onze cenários Dev estão fora do modo Compact, restando **89 cenários pontuados**. Estrito significa que a próxima chamada de ferramenta do modelo corresponde ao nome da ferramenta de referência **e aos argumentos**. A correspondência flexível também credita correspondências de nome de ferramenta com argumentos divergentes e prosa terminal que responde à pergunta do usuário sem chamar ferramentas redundantes. A cobertura de chamadas estruturadas mede se o modelo emitiu chamadas de ferramenta JSON válidas.

| Modelo | Parâmetros | Chamadas estruturadas no primeiro turno (/100) | Ação exata estrita (/89) | Correspondência flexível de família de ferramentas (/89) | Taxa flexível |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.6-4B (novo Q4)** | 4B | 100 | 11 | 29 | 32.6% |
| **LFM3-1.7B (novo Q4)** | 1.7B | 100 | 10 | 19 | 21.3% |
| **MiniCPM-V-4.7-1B (novo Q4)** | 1B | 97 | 2 | 27 | 30.3% |
| **webbrain-compass-vld-tiny-v5 (novo Q4)** | 1B | 97 | 7 | 32 | 36.0% |
| **lfm3-vld-2b (novo Q4)** | 2B | 87 | 1 | 32 | 36.0% |

Todos os modelos usaram as mesmas entradas congeladas, quantização (Q4_K_M), seeds de amostragem determinísticas (3407) e concurrency=1 em hardware RTX 5060 Ti dedicado. MiniCPM-V-4.7-1B e Liquid AI LFM3-1.7B foram executados em paralelo nas duas GPUs RTX 5060 Ti disponíveis, seguidos por Spark-X2.6-4B, WebBrain-Compass-VLD-Tiny-v5 e LFM3-VLD-2B na CUDA2. Os resumos SHA-256 foram verificados antes da inferência.

## O que as respostas mostram

### Chamadas de ferramentas e preferências de inspeção

**Spark-X2.6-4B** e **LFM3-1.7B** alcançaram **100/100** de validade de chamadas de ferramenta estruturadas no roteamento de primeiro turno, demonstrando forte adesão aos esquemas de function calling da OpenAI. Tanto **WebBrain-Compass-VLD-Tiny-v5** quanto **MiniCPM-V-4.7-1B** alcançaram **97/100**, respondendo diretamente a três consultas conversacionais sem invocar ferramentas desnecessárias, enquanto **LFM3-VLD-2B** alcançou **87/100**, resolvendo 13 consultas conversacionais com texto terminal direto.

Como observado em testes anteriores com modelos compactos, modelos pequenos apresentam forte viés em direção à inspeção da árvore diante de tarefas de navegação web:

| Modelo | Referência exata no primeiro turno (/100) | Chamadas de árvore no primeiro turno (/100) | Antipadrões nos cenários (/89) | Erros de transporte / servidor | Limites de comprimento de saída |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.6-4B | 3 | 75 | 2 | 0 | 0 |
| LFM3-1.7B | 5 | 68 | 1 | 0 | 0 |
| MiniCPM-V-4.7-1B | 1 | 53 | 4 | 1 | 0 |
| webbrain-compass-vld-tiny-v5 | 8 | 50 | 8 | 1 | 0 |
| lfm3-vld-2b | 1 | 66 | 2 | 0 | 6 |

- **Spark-X2.6-4B** chamou `get_accessibility_tree` em 75/100 prompts de primeiro turno, abaixo dos 78/100 do Spark-X2.5-4B. Ele correspondeu a 11/89 ações estritas e 29/89 ações flexíveis, igualando a pontuação estrita de seu antecessor e demonstrando sólida resistência a antipadrões (apenas 2 vereditos de antipadrão).
- **LFM3-1.7B** mostrou melhora expressiva sobre a geração LFM 2.5: sua pontuação estrita saltou para **10/89** (contra 4/89 do LFM2.5-2.6B), enquanto suas chamadas de navegação no primeiro turno chegaram a 27/100 com apenas 1 antipadrão em toda a suíte de cenários. Com latência média de 190ms por etapa na RTX 5060 Ti, foi o modelo mais rápido do conjunto.
- **MiniCPM-V-4.7-1B** apresentou maior diversidade na seleção inicial de ferramentas (chamando fetch_url, click, read_page e inspect_viewport) e alcançou **27/89 (30.3%)** de correspondência flexível de família de ferramentas, mas obteve apenas 2 correspondências estritas devido à divergência de argumentos, além de 4 antipadrões e 1 erro de comprimento de contexto.
- **WebBrain-Compass-VLD-Tiny-v5** alcançou a **melhor pontuação de correspondência flexível, 32/89 (36.0%)**, superando Spark-X2.6-4B (29/89) e MiniCPM-V-4.7-1B base (27/89). Também liderou todos os modelos em correspondência exata de referência no primeiro turno com **8/100**, exibindo a menor dependência de consultas à árvore (50/100). Ajustado com fine-tuning especificamente para ancoragem de GUI de navegador e roteamento de decisões, produziu 7 correspondências estritas de cenário (mais que o triplo das 2 do MiniCPM-V base) e favoreceu navegação direta, preenchimento de formulários (`type_ax`) e cliques em vez de consultas passivas à árvore.
- **LFM3-VLD-2B** alcançou a **melhor pontuação de correspondência flexível em conjunto, 32/89 (36.0%)**, igualando o WebBrain-Compass-VLD-Tiny-v5. Ajustado com fine-tuning pelo método Pegasus VLD sobre a espinha dorsal híbrida de convolução/atenção da Liquid AI, exibiu evasão quase impecável de antipadrões (apenas 2/89 em toda a suíte de cenários) e 0 erros, demonstrando que a ancoragem de decisões específica à tarefa eleva substancialmente a capacidade de roteamento compacto da Liquid AI (de 19/89 para 32/89).

## Progressão geracional: Spark, LFM, MiniCPM e WebBrain VLD

A comparação dos novos lançamentos com seus antecessores diretos no benchmark congelado do WebBrain revela refinamentos arquiteturais notáveis:

1. **Spark-X2.6 vs Spark-X2.5**: o Spark-X2.6-4B mantém execução estrita de primeiro nível (11/89) e fidelidade limpa de 100% nas chamadas estruturadas, com viés reduzido de inspeção da árvore e maior throughput de avaliação de prompts nos tensor cores modernos da Ada/Blackwell.
2. **Liquid AI LFM3 vs LFM2.5**: o LFM3-1.7B mais que dobra a pontuação estrita do LFM2.5-2.6B (10/89 contra 4/89) exigindo 35% menos parâmetros e operando com throughput total próximo de 500 tokens/s no llama.cpp.
3. **WebBrain-Compass-VLD-Tiny-v5 vs MiniCPM-V 4.7 base**: embora ambos compartilhem a mesma arquitetura compacta de 1B e os mesmos 672MB de pesos Q4_K_M, o fine-tuning VLD alinhado à tarefa do WebBrain melhora drasticamente a precisão das ferramentas: a correspondência estrita sobe de 2/89 para 7/89 e a flexível chega a 32/89.
4. **LFM3-VLD-2B vs LFM3-1.7B base**: aplicar o treinamento de decisões VLD do WebBrain à arquitetura híbrida de 2B da Liquid AI aumenta a correspondência flexível de ferramentas em +14.7 pontos percentuais (36.0% contra 21.3%), mantendo um perfil de execução excepcionalmente limpo (2 antipadrões, 0 erros). Os dois fine-tunings VLD do WebBrain agora empatam em primeiro lugar entre todos os modelos compactos avaliados em roteamento de família de ferramentas.

## Comparação completa com modelos compactos históricos

A tabela abaixo reúne todos os modelos avaliados no contrato Compact congelado do WebBrain, ordenada por pontuação estrita e depois por pontuação flexível:

| Modelo | Parâmetros | Chamadas estruturadas no primeiro turno (/100) | Ação exata estrita (/89) | Correspondência flexível de família de ferramentas (/89) | Taxa flexível |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B reportado | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| Spark-X2.5-4B | 4B | 96 | 11 | 30 | 33.7% |
| **Spark-X2.6-4B (novo Q4)** | 4B | 100 | 11 | 29 | 32.6% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **LFM3-1.7B (novo Q4)** | 1.7B | 100 | 10 | 19 | 21.3% |
| Spark-X2.5-1.7B | 1.7B | 99 | 9 | 37 | 41.6% |
| MiniCPM5-2B | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| **webbrain-compass-vld-tiny-v5 (novo Q4)** | 1B | 97 | 7 | 32 | 36.0% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 | 4 | 34 | 38.2% |
| **MiniCPM-V-4.7-1B (novo Q4)** | 1B | 97 | 2 | 27 | 30.3% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |
| **lfm3-vld-2b (novo Q4)** | 2B | 87 | 1 | 32 | 36.0% |

## Configuração de hardware e metodologia

As execuções foram realizadas localmente no Ubuntu 24.04 com duas GPUs **NVIDIA GeForce RTX 5060 Ti** (16GB de VRAM cada). MiniCPM-V-4.7-1B rodou na CUDA2 (porta 18080) e LFM3-1.7B rodou na CUDA1 (porta 18081) simultaneamente, seguidos por Spark-X2.6-4B, WebBrain-Compass-VLD-Tiny-v5 e LFM3-VLD-2B na CUDA2.

O backend de serving foi o `llama.cpp` build b11960 com aceleração CUDA, Flash Attention habilitado, seed de amostragem 3407, Act temperature 0.15, Ask temperature 0.3, top-p 1, top-k 0, min-p 0 e penalidade de repetição 1. Os templates nativos de chat Jinja foram usados com reasoning/thinking desabilitado para medir o roteamento central de agentes.

| Modelo | Repositório GGUF oficial | Revisão fixada | GGUF SHA-256 |
| --- | --- | --- | --- |
| Spark-X2.6-4B | [XHToken/Spark-X2.6-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF) | `0e8aa39a34063946ce07bbaaff392093b11b6829` | `91cb2811aebb47ac916aa619d27d4cdd7f4143106b7917accb8ead4cd7f5cbd9` |
| LFM3-1.7B | [LiquidAI/LFM3-1.7B-GGUF](https://huggingface.co/LiquidAI/LFM3-1.7B-GGUF) | `bad5729bba61d076fff20d2548e62526665af215` | `3793e1e6e2266919d6e015287221b41100175a98eddaba92e111aed3b05c93c4` |
| MiniCPM-V-4.7-1B | [openbmb/MiniCPM-V-4.7-1B-gguf](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) | `345adbfa02c4a4671e61b7c75502dc9bf24fa93d` | `f18f594747e5317ab490cff9c06339c9cfb89acbe2f02ebc48a4e167bc23576d` |
| webbrain-compass-vld-tiny-v5 | [webbrain-one/webbrain-compass-vld-tiny-v5-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-gguf) | `5e51ae116a813baa3b39763864e6a26e0ff36fb5` | `0c86a9d444fd65b241b5daacb2f8e877637d5d8f6f3645ebcb6eba250027a8f6` |
| lfm3-vld-2b | [webbrain-one/lfm3-vld-2b-gguf](https://huggingface.co/webbrain-one/lfm3-vld-2b-gguf) | `5b541a3b2a448a72a9ac9f9aea4b04787a7590c0` | `84e7ba7b57b38523e1f90c675f614dadf7ae87af19323f2e05f6914cf1296ddc` |

Baixe os [dados de comparação](/blog/spark-x26-lfm3-minicpm-v47-tool-routing/comparison.json) completos. Rastros brutos por caso, logs e auditorias de evidências ficam armazenados em `test/llm/analysis/2026-10-29-spark-lfm-minicpm-compact/`.
