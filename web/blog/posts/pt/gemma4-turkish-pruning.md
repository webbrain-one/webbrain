---
title: >
  Podando o Gemma 4 26B-A4B para rodar em GPUs pequenas
slug: gemma4-turkish-pruning
sortOrder: 30
date: 2026-05-19
readTime: 4 min read
description: >
  Uma execução prática de poda de especialistas do Gemma 4 26B-A4B: remova especialistas de baixa ativação para cargas turco+inglês e recupere a qualidade com uma breve cura LoRA.
excerpt: >
  Hooks de roteador + telemetria de ativação de especialistas + remoção cirúrgica da cauda longa + breve cura LoRA. Execução inicial: 128→101 especialistas por camada, 26B→21B parâmetros, ~11 GB em GGUF 4-bit, com fluência em turco e desempenho de código sólidos.
cardTitle: >
  Podando o Gemma 4 26B-A4B para GPUs pequenas: cirurgia de MoE com prioridade ao turco, agnóstica de idioma
titleTag: >
  Podando o Gemma 4 26B-A4B para GPUs Pequenas: Prioridade ao Turco, Agnóstica de Idioma - Blog do WebBrain
ogTitle: >
  Podando o Gemma 4 26B-A4B para GPUs Pequenas
ogDescription: >
  128→101 especialistas/camada, 26B→21B parâmetros, ~11 GB GGUF 4-bit. Hooks de roteador + remoção de especialistas da cauda longa + breve cura LoRA.
twitterTitle: >
  Podando o Gemma 4 26B-A4B para GPUs Pequenas
twitterDescription: >
  PoC com prioridade ao turco, método agnóstico de idioma: telemetria de roteadores, poda cirúrgica de especialistas, recuperação rápida com LoRA.
keywords:
  - Gemma 4
  - MoE pruning
  - expert pruning
  - Turkish LLM
  - GGUF
  - IQ4_XS
  - LoRA
  - small GPU
  - WebBrain
tags:
  - Gemma 4
  - MoE pruning
  - Turkish LLM
  - GGUF
html: true
lede: >
  Estou podando o Gemma 4 26B-A4B do Google para uma implantação em turco + inglês. A prova de conceito tem prioridade ao turco, mas o método é agnóstico de idioma: medir quais especialistas são realmente usados, remover a cauda longa e fazer uma breve cura LoRA para recuperar dos cortes.
---

## Por que isso funciona em modelos MoE

Modelos MoE desenvolvem especialização implícita. Na prática, os especialistas do Gemma 4 se separam silenciosamente entre escritas e padrões: caracteres CJK, cirílico, devanágari, escrita árabe, hangul e mais. Para cargas em turco + inglês, uma parcela significativa dos especialistas mal é ativada.

## Método

- Instale hooks nos roteadores e colete estatísticas de ativação por especialista em dados turcos + código + matemática + web.
- Pode cirurgicamente os especialistas de baixa utilidade da cauda longa no nível de camada.
- Execute uma breve cura LoRA em dados de instrução em turco para que o modelo se adapte ao conjunto reduzido de especialistas.

## Resultados iniciais

<div class="callout">
<ul>
        <li><strong>128 → 101</strong> especialistas por camada</li>
        <li><strong>26B → 21B</strong> parâmetros (~<strong>21%</strong> menor)</li>
        <li>Tamanho do GGUF 4-bit: ~<strong>11 GB</strong></li>
        <li>Cabe em GPUs de <strong>24 GB</strong>; possível em <strong>12 GB</strong> com <strong>IQ4_XS</strong></li>
        <li>Fluência em turco + código + conhecimento geral permanecem sólidos em verificações práticas</li>
      </ul>
</div>

## Por que podar + curar em vez de treinar do zero ou fazer finetune simples?

**O pré-treinamento do zero** leva meses e orçamentos grandes e joga fora o valor do pré-treinamento do Gemma. **Apenas finetune** mantém o modelo completo e pesado. **Podar + curar** preserva a base valiosa e remove o que esta implantação não usa.

## Por que isso importa a seguir

Mesmo que a VRAM fique mais barata, ainda queremos modelos menores e especializados rodando lado a lado (planner, vision, coder). A poda é a ferramenta operacional certa: comece de uma base forte e mantenha apenas o que serve ao trabalho.

Link do modelo: [huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf](https://huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf)

Tags: #LLM #MoE #Pruning
