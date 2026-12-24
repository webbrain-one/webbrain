---
title: >
  Não precisamos fazer loop no Granite 4.0 H-Tiny: superando o Qwen3.5-4B em agentes de navegador reais com 1B de parâmetros ativos
slug: webbrain-granite4-htiny-reap50-no-loop
sortOrder: -580
date: 2026-12-24
readTime: 9 min read
description: >
  Testamos se o IBM Granite 4.0 H-Tiny (7B-A1B, 36 camadas Mamba-2 + 4 camadas de atenção) precisava de depth looping com pesos compartilhados para automação de navegador em DOM longo. Não precisou: LoRA SFT sem loop somado à poda de especialistas REAP-50 calibrada por domínio atingiu 94,4% em Long-DOM (83,3% em 64K), 72,0% no BFCL v4 e 47,46% de acurácia real em ferramentas WebBrain com 969 ms de TTFA.
excerpt: >
  Partimos para construir o GraniteLoop — uma versão recorrente em profundidade do IBM Granite 4.0 H-Tiny (7B totais, 1B ativos) — para superar sua pontuação base de 50% em ancoragem Long-DOM. Ablações controladas provaram que a arquitetura híbrida de 4 camadas de atenção não era o gargalo: o LoRA SFT padrão de passagem única atingiu 94,4% em DOM 2K–32K, 83,3% em 64K e 47,46% em 177 turnos reais do WebBrain (2×–4× mais rápido que Qwen3.5-4B e LingLoop-2). Estamos lançando tanto o modelo de 64 especialistas (4,23 GB) quanto o modelo podado REAP-50 de 32 especialistas (2,39 GB) em BF16, LoRA e GGUF no HuggingFace.
titleTag: >
  WebBrain-Granite-4.0-H-Tiny & REAP-50: Sem necessidade de loop - Blog WebBrain
ogTitle: >
  Não precisamos fazer loop no Granite 4.0 H-Tiny para agentes de navegador reais
ogDescription: >
  Como o LoRA SFT sem loop e a poda REAP-50 calibrada por domínio transformaram um MoE híbrido Mamba-2 de 1B ativo em um agente de navegador 64K rodando em GPUs de 8 GB.
twitterTitle: >
  Sem necessidade de loop: WebBrain-Granite-4.0-H-Tiny & REAP-50
twitterDescription: >
  94,4% Long-DOM, 83,3% em 64K, 72,0% BFCL v4 e 47,46% de acurácia real em ferramentas WebBrain a 969 ms de TTFA — no llama.cpp padrão. BF16, LoRA e GGUF lançados.
keywords:
  - IBM Granite 4.0 H-Tiny
  - GraniteMoeHybrid
  - Mamba-2
  - MoE
  - REAP-50
  - expert pruning
  - browser agent
  - WebBrain
  - GGUF
  - llama.cpp
  - local LLM
tags:
  - Benchmark
  - MoE
  - Release
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Começamos este projeto esperando construir o **GraniteLoop**: uma versão no estilo LingLoop, recorrente em profundidade e com pesos compartilhados do [IBM Granite 4.0 H-Tiny](https://huggingface.co/ibm-granite/granite-4.0-h-tiny) (7B parâmetros totais, 1B ativos; 36 camadas Mamba-2, 4 camadas de atenção, 64 especialistas MoE roteados). Na nossa linha de base da Fase 0, o Granite intacto obteve apenas **50.0%** na ancoragem de `ref_id` de 13 dígitos em Long-DOM Query-First (**20.8%** em DOM-First) e **22.2%** em 64K — um sintoma clássico de compressão de estado recorrente com poucas camadas de atenção.

Antes de pagar a taxa de ~50% de velocidade da recorrência em profundidade e manter um fork customizado do `llama.cpp`, executamos um controle rigoroso sem loop: **o que acontece se corrigirmos a calibração da poda e dermos ao Granite de passagem única um SFT adequado do WebBrain?** A resposta derrubou nossa hipótese original. O híbrido Mamba-2 de 4 atenções nunca foi o obstáculo — a falta de pós-treinamento era.

## Modelos lançados (Apache-2.0)

Tanto o modelo completo de 64 especialistas (**4.23 GB Q4_K_M**) quanto o nosso modelo podado REAP-50 de 32 especialistas calibrado para o WebBrain (**2.39 GB Q4_K_M**, cabe confortavelmente em uma GPU de 8 GB com contexto de 32K) estão publicados como **checkpoints mesclados em BF16**, **adaptadores LoRA (`r=32`)** e **quantizações GGUF (`Q4_K_M`, `Q5_K_M`, `Q6_K`, `Q8_0`)** para o `llama.cpp` padrão:

| Variante | BF16 Mesclado | Adaptador LoRA (r=32) | Quants GGUF |
| --- | --- | --- | --- |
| **Completo 64 especialistas (7B-A1B)** | [webbrain-granite4-htiny-7b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b) | [webbrain-granite4-htiny-7b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-lora) | [webbrain-granite4-htiny-7b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-gguf) |
| **REAP-50 32 especialistas (3.9B-A1B)** | [webbrain-granite4-htiny-reap50-4b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b) | [webbrain-granite4-htiny-reap50-4b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-lora) | [webbrain-granite4-htiny-reap50-4b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-gguf) |

## Resultados de benchmark (zero vazamento de dados)

Todos os modelos foram avaliados no mesmo ambiente CUDA RTX 5090 (`llama.cpp` b13361; `llama.cpp-ringloop` para LingLoop-2) com zero sobreposição entre os conjuntos de treino/calibração e `bfcl_v4_single_400`, `long_dom_eval` (72 casos entre 2K–32K), `long_dom_64k_eval` (18 casos) ou `sft-test.jsonl` (177 episódios reais retidos do WebBrain):

| Modelo | Tamanho Q4_K_M | BFCL v4 (400) | Long-DOM QF (2K–32K) | Long-DOM DF (2K–32K) | 64K QF (18) | WB ToolAcc real (177) | WB Ref real (34) | WB TTFA real |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain-Granite-4.0-H-Tiny (64e, v4)** | 4.23 GB | **72.00%** | **94.4%** | 66.7% | **83.3%** | **47.46%** | 20.6% | **969 ms** |
| **WebBrain-Granite-4.0-H-Tiny-REAP50 (32e, v4)** | 2.39 GB | **66.50%** | **95.8%** | 79.2% | **77.8%** | **40.11%** | 14.7% | **1,016 ms** |
| IBM Granite 4.0 H-Tiny Base (64e) | 4.23 GB | 72.75% | 50.0% | 20.8% | 22.2% | 31.07% | 8.8% | 1,058 ms |
| AMD Math-REAP-50 (32e, no SFT) | 2.39 GB | 58.50% | 29.2% | 12.5% | — | — | — | — |
| WebBrain-REAP-50 `sum` (32e, zero-shot) | 2.39 GB | 66.50% | 50.0% | — | — | — | — | — |
| Qwen3.5-4B (no-thinking, ref) | 2.62 GB | 75.50% | 98.6% | 77.8% | 61.1%* | 39.55% | 44.1% | 1,985 ms |
| WebBrain-LingLoop-2 (8B-A1.3B, ref) | 4.85 GB | 70.00% | 65.3% | 66.7% | — | 28.81% | 26.5% | 3,936 ms |

\*Exatamente no mesmo prompt DOM de 64K e 172K caracteres, o tokenizador do Granite gera **63,476 tokens**, enquanto o Qwen3.5-4B gera **87,104 tokens (+37.3%)** devido à forma como as strings `ref_id` de 13 dígitos são agrupadas. Com um teto de contexto de 88K, 11/18 prompts do Qwen3.5-4B couberam (11/11 corretos, 6.93 s TTFA); o Granite processou todos os 18/18 casos em **3.86–4.06 s** de TTFA.

## O que realmente funcionou (e o que falhou)

### 1. Por que o GraniteLoop foi cancelado

Na nossa execução controlada `v1` (apenas 1,181 exemplos limitados a 4K tokens, 15.8 minutos de treino em uma RTX 5090), o Granite **sem loop** saltou de **50.0% → 95.8%** no Query-First Long-DOM (`8K=100%`, `16K=100%`, `32K=88.9%`) e **20.8% → 84.7%** no DOM-First — superando tanto o Qwen3.5-4B (77.8%) quanto o LingLoop-2 (66.7%) com zero IDs alucinados. Isso definiu imediatamente o critério Go/No-Go: a recorrência em profundidade apenas deixaria a inferência 2× mais lenta e exigiria manter um motor customizado.

### 2. Por que dados de calibração e fórmula de saliência definem o REAP-50

O checkpoint público da AMD `granite-4.0-h-tiny-reap-50-llmcompressor` poda 64 especialistas para 32 usando 128 amostras de matemática. Em tarefas de navegador isso custa **-14.25 pp** no BFCL (`72.75% → 58.50%`) e **-20.8 pp** no Query-First Long-DOM (`50.0% → 29.2%`).

Recalibramos o REAP-50 em uma única passagem direta sobre 160 rastros do WebBrain, Long-DOM disjuntos e chamadas gerais de função (195.8K tokens) e comparamos três fórmulas de saliência antes de qualquer treinamento:

- **`mean` (média oficial do REAP):** BFCL 60.50%, Long-DOM QF 34.7%.
- **`asst` (ponderada por assistente/chamada de ferramenta):** BFCL **69.50%** (+11.0 pp vs AMD), mas o Long-DOM 32K desabou para 5.6% porque os especialistas de leitura de prompts longos foram podados.
- **`sum` (norma de ativação ponderada por frequência):** BFCL **66.50%** (+8.0 pp vs AMD) e **50.0% Long-DOM QF** — **zero perda de ancoragem** com 50% de poda (`16K=50.0%`, `32K=44.4%`). A sobreposição média de Jaccard por camada em relação à máscara da AMD é de apenas **0.472** (~11.5 especialistas diferentes por camada).

Melhor ainda: confirmamos que blocos GGUF Q4_K/Q6_K nunca cruzam fronteiras de especialistas, então fatiar qualquer GGUF Granite de 64 especialistas em um modelo exato de 32 especialistas de 2.39 GB leva **~20 segundos** na CPU.

### 3. Corrigindo dois bugs sutis de treinamento (`v1 → v2 → v3 → v4`)

- **Queda no BFCL na `v1` (-6.25 pp):** Uma auditoria linha a linha mostrou que 80% das regressões líquidas vieram da falta de exemplos de **irrelevância com 0 chamadas** e **2–4 chamadas paralelas de ferramentas**. Adicionar exemplos balanceados fora do BFCL (simples, paralelos e de abstenção) restaurou o BFCL imediatamente (`v2: 71.75%`, `v3: 75.00%`).
- **Truncamento de `ref_id` reais do WebBrain em `v1–v3`:** Nos 177 episódios reais retidos, a `v3` venceu o Qwen3.5-4B em acurácia de ferramentas (`41.24%` vs `39.55%`), mas ficou atrás na ancoragem exata de `ref_id` (`11.8%`). A auditoria revelou duas causas: nosso antigo cortador de contexto às vezes removia o turno `<tool_response>` contendo o `ref_id` padrão-ouro, e menus compactos de 6 ferramentas deslocavam a distribuição em relação ao menu de produção de 46–50 ferramentas. Na `v4` (`2,834` exemplos, `max_seq=10,240`), garantimos estritamente que a observação com o `ref_id` padrão-ouro permanecesse em cada prompt e expusemos menus completos de 46–50 ferramentas em 35% dos episódios reais — elevando o **64e `v4` para 47.46% de acurácia de ferramentas (+16.4 pp sobre a base), 20.6% de ref exato e 83.3% em 64K**.

## Treinamento Mamba-2 393× mais rápido com Triton

Por padrão, o método ingênuo `GraniteMoeHybridMambaLayer.torch_forward` do HuggingFace `transformers 4.57` materializa um tensor fp32 6D que levava **67.5 segundos e 28.4 GB de VRAM** para uma única passagem direta de 1,024 tokens em uma RTX 5090. Como o Mamba-2 SSD sem estado inicial é matematicamente idêntico à atenção linear com porta escalar (`chunk_simple_gla(q=C, k=B, v=x*dt, g=A*dt, scale=1.0)`), corrigir `torch_forward` com o kernel Triton fundido do `fla-core` reduziu o tempo de passagem direta para `L=1024` para **172 ms** (batendo os gradientes diretos e reversos ingênuos dentro de 0.4–0.7% de erro L2 relativo em bf16). Combinar isso com `torch._grouped_mm` para os especialistas MoE e projeção `lm_head` apenas para o assistente via `logits_to_keep` manteve o treinamento LoRA completo com `max_seq=10,240` confortavelmente abaixo de **18 GB de VRAM**.

## Rodando em GPUs antigas de 8 GB (Nota sobre Polaris Vulkan)

Em uma **AMD Radeon Pro WX 5100 (8 GB, Windows Vulkan)** de 2016 com contexto de 34K:

- **Qwen3.5-4B (2.62 GB)** e **LingLoop-v1 (5.13 GB)** deram timeout (`>600 s`) no prefill de 16K.
- **Granite REAP-50 (2.39 GB)** rodou 100% na GPU dentro de **5.35 GB de VRAM**, sustentando **146.7–175.3 tok/s de prefill** e **10.0–10.3 tok/s de decode** até **32K**.

Uma pegadinha real de hardware: nas antigas **AMD Polaris (GCN 4.0)**, o shader Vulkan `ssm_scan` tem uma condição de corrida que dispara repetição intermitente `'GGGG...'` nos modelos híbridos Granite (reproduzida também no checkpoint base intacto da IBM). Descarregar apenas os tensores escalares/conv SSM de `<2 MB` para a CPU elimina o problema em 100% (4/4 correspondências exatas, 0 corrupções) mantendo **90–100 tok/s de prefill**:

```bash
llama-server -m webbrain-granite4-htiny-reap50-4b-a1b-Q4_K_M.gguf \
  -ngl 99 -c 32768 --jinja -fa on \
  -ot ssm_a=CPU -ot ssm_conv1d=CPU -ot ssm_dt=CPU -ot ssm_d=CPU
```

Em NVIDIA CUDA, Apple Metal e drivers Vulkan mais novos da AMD RDNA, execute o offload completo padrão em GPU sem nenhuma flag `-ot`:

```bash
llama-server -m webbrain-granite4-htiny-7b-a1b-Q4_K_M.gguf \
  --host 127.0.0.1 --port 8080 -ngl 99 -c 65536 --jinja -fa on
```

## Lacuna restante e próximo passo

Em turnos reais multi-turnos de `pageContent` com escape JSON e 49 ferramentas, o Qwen3.5-4B ainda lidera na cópia exata de `ref_id` (`44.1%` vs `20.6%`), principalmente porque a atenção densa se destaca ao copiar dígitos brutos através de escapes JSON ruidosos quando um único episódio de `sft-train.jsonl` contém apenas ~434 linhas verificáveis de `ref_id` abaixo de 10K tokens. Expandir rastros verificados multi-turnos de `ref_id` (além de alinhamento de preferências DPO a partir de `dpo-train.jsonl`) é a próxima alavanca clara — ainda totalmente livre de loops.
