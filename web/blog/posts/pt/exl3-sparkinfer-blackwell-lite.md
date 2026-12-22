---
title: >
  EXL3 é o melhor formato de quantização para IA local agora — especialmente em Blackwell lite
slug: exl3-sparkinfer-blackwell-lite
sortOrder: 10
date: 2026-08-11
readTime: 6 min read
description: >
  EXL3 (o formato trellis derivado do QTIP, de turboderp) é a melhor quantização de bits baixos para IA local em hardware Blackwell lite. Agora roda ~3x mais rápido através do SparkInfer, o fork do vLLM — inclusive em contagens ímpares de GPU e no DGX Spark.
excerpt: >
  O EXL3 mantém mais qualidade por bit que GGUF ou EXL2, converte barato, e seus GEMMs de trellis casam perfeitamente com o hardware Blackwell sm_120/sm_121. O SparkInfer (fork do vLLM) o integrou nativamente e estamos obtendo ~3x o throughput do ExLlamaV3 — com paralelismo tensor/expert sensato mesmo em contagens ímpares de placas.
cardTitle: >
  EXL3 é o melhor esquema de quantização para IA local agora
titleTag: >
  EXL3: Melhor Quantização para IA Local em Blackwell Lite - Blog do WebBrain
ogTitle: >
  EXL3 é o melhor esquema de quantização para IA local agora
ogDescription: >
  Quant trellis derivada do QTIP, nativa no fork SparkInfer do vLLM: ~3x o throughput do ExLlamaV3, bpw fracionário, TP com contagem ímpar de placas, suporte a DGX Spark. Mais os model cards EXL3 de turboderp.
twitterTitle: >
  EXL3 é o melhor esquema de quantização para IA local agora
twitterDescription: >
  SparkInfer + EXL3 = ~3x as velocidades do ExLlamaV3 em Blackwell lite (DGX Spark / 5090 / PRO 4000 / 5000 / 6000). Funciona com contagens ímpares de placas. trellis > tudo em bpw baixo.
keywords:
  - EXL3
  - quantization
  - SparkInfer
  - vLLM
  - ExLlamaV3
  - Blackwell
  - DGX Spark
  - RTX 5090
  - trellis
  - QTIP
  - local LLM
  - MoE
  - tensor parallel
tags:
  - EXL3
  - SparkInfer
  - ExLlamaV3
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  Passamos os últimos meses rodando modelos locais de todas as formas possíveis — GGUF, EXL2, NVFP4, quants IQ, o que você imaginar — e o veredito está ficando claro: o EXL3 de turboderp é o melhor esquema de quantização para IA local agora, e a diferença é maior no hardware Blackwell lite (DGX Spark, RTX 5090, RTX PRO 4000/5000/6000). O que mudou recentemente é que ele não está mais preso a um único engine: o SparkInfer, fork do vLLM, o integrou nativamente e agora renderiza checkpoints EXL3 com cerca de 3x o throughput que tínhamos no ExLlamaV3.
---

## Por que o EXL3 vence tudo em bitrates baixos

O EXL3 é uma variante enxuta do **QTIP** do Cornell RelaxML. Onde os i-quants do GGUF e o EXL2 usam truques de arredondamento por bloco, o EXL3 codifica vetores de pesos de alta dimensão em *estruturas de trellis tail-biting ótimas* usando codebooks procedurais e um kernel Viterbi fundido. Na prática isso significa duas coisas:

1. **Mais qualidade por bit.** Em 3–4 bpw, o EXL3 mantém os modelos coerentes onde formatos antigos começam a desandar. O repositório de turboderp tem o Llama-3.1-70B-EXL3 coerente a **1.6 bpw** — com uma cabeça de 3 bpw e um cache de 4096 tokens, isso são os 70B inteiros em menos de 16 GB de VRAM.
2. **Bitrates fracionários.** `convert.py -b 4.25` — você mira num bitrate que preenche suas placas exatamente. Chega de "4-bit faltam 2 GB, 5-bit não cabe."

A economia da conversão também é parte importante da história. O README compara com o **AQLM**: quantizar um 70B com AQLM leva ~720 horas de GPU numa A100 (uns $850 na época). O EXL3 calcula Hessians na hora com o kernel Viterbi fundido e faz a conversão inteira **em uma etapa** — uns minutos para modelos pequenos, algumas horas para 70B+, numa única RTX 4090. É por isso que o formato tem de fato uma biblioteca de modelos pré-quantizados em vez de uns poucos repositórios de vitrine.

Ao contrário do EXL2 (que renomeou tensores para caber num mundo em forma de Llama), o EXL3 mantém a estrutura de arquivos HF original, o que foi exatamente o que permitiu encaixá-lo num engine de serving de verdade.

## SparkInfer: o EXL3 escapou do sandbox de usuário único do ExLlama

O próprio ExLlamaV3 ganhou um acelerão enorme este ano — os kernels da v1.0.0 praticamente dobraram o throughput (Qwen3.6-27B: 29 → 50 tok/s, Qwen3.5-0.8B: 268 → 444 tok/s). Com suporte a draft DFlash ele chega a 140+ tok/s numa única RTX PRO 6000 em traces agênticos/de codificação.

Mas o ExLlama é uma biblioteca de processo único — concorrência ruim, deselegante para serving. É por isso que a integração do SparkInfer importa. **O SparkInfer é um fork do vLLM nativo para Blackwell** (da galera do Local Inference Lab / Bittensor) com seu próprio conjunto de kernels CUDA ("B12X"). Ele mira exatamente na família Blackwell de consumidor/borda — `sm_120` (série RTX 50) e `sm_121` (DGX Spark), explicitamente *não* datacenter. E seu backend EXL3 Trellis ([vLLM PR #139](https://github.com/local-inference-lab/vllm/pull/139) + [SparkInfer PR #49](https://github.com/local-inference-lab/b12x/pull/49)) carrega checkpoints EXL3 nativos — incluindo cargas MoE de GLM/DeepSeek fatiadas por rank — **sem repack ou requantização**. Você só lança com `--quantization exl3`.

O resultado, do nosso rig (4x RTX PRO 6000, TP4, CUDA 13.2, decodificação especulativa MTP):

<div class="callout">
<ul>
        <li><strong>GLM-5.2 EXL3 a 3.0–3.5 bpw</strong> — ~48.9 tok/s em stream único nas primeiras integrações, <strong>121 tok/s em stream único com MTP3</strong> na release atual do SparkInfer, 297 tok/s em C4, 436 tok/s agregados em C8</li>
        <li>Prefill de 8K: ~3,200–3,700 tok/s</li>
        <li>Contexto de 251K tokens com KV fp8/NVFP4 em quatro placas, com o KV ficando bem menor que um build GGUF do mesmo modelo</li>
</ul>
</div>

Isso é cerca de **3x** o throughput sustentado que obtínhamos dos mesmos checkpoints EXL3 sob o ExLlamaV3. As vitórias vêm dos próprios kernels nativos de Blackwell — o SparkInfer alega +86% de decode sobre o llama.cpp numa RTX 5090 (512 tok/s em contexto de 128 com Qwen3.6-35B-A3B) — mais batching de nível vLLM em cima de um formato que antes era só de stream único.

## Blackwell lite é o lar natural do EXL3

"Blackwell lite" é a família sm_120/sm_121 — as GPUs que ficam na sua mesa em vez de num rack:

- **RTX 5090** (32 GB) — a rainha do decode em contexto de 128; o SparkInfer mediu 512 tok/s nela
- **RTX PRO 4000 / 5000 / 6000 Blackwell** — workstations de 40/96 GB; a PRO 6000 é o ponto ideal para modelos classe DGX em casa sem o barulho do DGX
- **DGX Spark (GB10)** — 128 GB de memória unificada, sm_121. O EXL3 é o que faz modelos MoE classe DeepSeek de fato caberem num: o build DeepSeek V4 Flash EXL3 alimenta um MoE de 284B totalmente residente com contexto de 262K tokens num *único* Spark (~38–49 tok/s, ~1,055 tok/s de prefill)

As GPUs potentes de datacenter quase não importam aqui — são exatamente essas máquinas onde a qualidade-por-bit do formato se traduz em caber ou não caber.

## Contagens ímpares de placas finalmente funcionam

O tensor parallel do vLLM padrão exige que as contagens de heads do modelo dividam uniformemente pela contagem de GPUs, e `--tensor-parallel-size 3` não é suportado em muitos modelos. As divisões flexíveis de tensor- e expert-parallel do ExLlamaV3 lidavam com configurações ímpares desde o primeiro dia (posicionamento por camada, por expert, com limites de paralelismo por camada), e o SparkInfer herda essa flexibilidade com o scheduler do vLLM em cima.

A nossa máquina de 3 GPUs (5090 + duas PRO 4000 — sim, sério) roda lisa. Há logs públicos do **GLM-5.2 (753B) servido em TP=3 em três DGX Sparks** a 15–16 tok/s de decode com contexto de 215K — um tamanho de modelo simplesmente fora de alcance em qualquer config de contagem par que você pudesse pagar. Tamanhos de placa mistos também funcionam, já que os checkpoints fatiados por rank do EXL3 não se importam com VRAM uniforme; você paraleliza experts e canais, não pools de memória.

## Os model cards de turboderp valem um clique

A [conta do Hugging Face](https://huggingface.co/turboderp) de turboderp agora hospeda **148 modelos**, com uma [coleção de modelos EXL3](https://hf.co/collections/turboderp/exl3-models) mantida. Os cards lá são excepcionalmente bons: cada um documenta variantes de bpw, opções de KV-cache e qual runtime de fato os testou. Os destaques atuais:

| Modelo | Por que é interessante |
|---|---|
| [Qwen3.6-27B-exl3](https://huggingface.co/turboderp/Qwen3.6-27B-exl3) | O cavalo de batalha da comunidade (~574 downloads). A 4.15 bpw ele é turbinado pela decodificação especulativa DFlash — 177+ tok/s em traces de codificação, numa única PRO 6000. |
| [DeepSeek-V4-Flash-0731-exl3](https://huggingface.co/turboderp/DeepSeek-V4-Flash-0731-exl3) | 284B / 216 experts a ~3 bpw. Cabe num DGX Spark; o card inclui os perfis para Spark. |
| [Laguna-XS-2.1-exl3](https://huggingface.co/turboderp/Laguna-XS-2.1-exl3) | O modelo pequeno de raciocínio feito direito — o que rodamos no caminho local do WebBrain para tarefas agênticas baratas. |
| [Laguna-S-2.1-exl3](https://huggingface.co/turboderp/Laguna-S-2.1-exl3) | Irmão do de cima, mais capacidade por VRAM. |
| [gpt-oss-120b-exl3](https://huggingface.co/turboderp/gpt-oss-120b-exl3) | O MoE aberto da OpenAI, ~3 bpw; 120B na casa das dezenas de GB. |
| [Mistral-Small-4-119B-2603-exl3](https://huggingface.co/turboderp/Mistral-Small-4-119B-2603-exl3) | Mesma classe de peso, trade-offs diferentes; bom para rigs de 3×24GB. |
| [Muse-Glimmer-30B-exl3](https://huggingface.co/turboderp/Muse-Glimmer-30B-exl3) / variante assistant | Novíssimo (questão de horas) — o modelo criativo de 30B em EXL3 nativo. |
| [IQuest-Coder-V1-40B-Instruct-exl3](https://huggingface.co/turboderp/IQuest-Coder-V1-40B-Instruct-exl3) | Especializado em código; excelente qualidade de codificação de ~2.5–3 bpw por GB. |

## Como rodar de verdade

- **Usuário único, uma GPU:** fique com ExLlamaV3 + [TabbyAPI](https://github.com/theroyallab/tabbyAPI/) — instale, aponte para um diretório de modelo, pronto.
- **Serving / multiusuário / multi-GPU:** use o fork SparkInfer do vLLM. Espere um build a partir do código-fonte (CUDA 13.x para Blackwell), depois `--quantization exl3`, defina `--tensor-parallel-size` para a sua contagem de placas (ímpar é ok), adicione `--kv-cache-dtype fp8` em workstations ou NVFP4 no GB10.
- **DGX Spark:** siga uma receita fixada (por exemplo a [do DeepSeek V4 Flash + SparkInfer](https://github.com/0xSero/deepseek-v4-flash-0731-spark-sparkinfer)) — o caminho de atenção sm_121 e o carregamento EXL3 vêm pré-cabeados, e as configurações de KV-cache importam mais que em x86.

## Resumo

O GGUF continua sendo o padrão seguro se você precisa de portabilidade para CPU/Apple/AMD, e o NVFP4 tem seu lugar no Blackwell de datacenter. Mas se você é dono da máquina, as placas são NVIDIA e você se importa com **qualidade por bit por dólar**, o EXL3 é o formato e Blackwell lite + SparkInfer é a stack agora. ~3x sobre o ExLlamaV3 nos mesmos arquivos, concorrência de serving de verdade, contagens ímpares de placas bem-vindas, e uma biblioteca first-party de modelos já convertidos. É o melhor setup de IA local que conheço hoje.
