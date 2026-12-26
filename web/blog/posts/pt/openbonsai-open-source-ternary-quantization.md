---
title: >
  Apresentando o OpenBonsai: quantização ternária open-source para modelos minúsculos no dispositivo
slug: openbonsai-open-source-ternary-quantization
sortOrder: -450
date: 2026-10-29
readTime: 4 min read
description: >
  O OpenBonsai é um framework open-source sob a licença Apache-2.0 para quantização ternária, que comprime modelos de 9B como o Qwen3.5-9B de 18 GB para ~2 GB em uma única RTX 5090.
excerpt: >
  A Prism ML mostrou que modelos de 9B podem caber em 2 GB com pesos ternários, mas o pipeline de compressão permaneceu fechado. O OpenBonsai é uma receita Apache-2.0 para ternarizar seus próprios modelos e fine-tunes.
titleTag: >
  Apresentando o OpenBonsai: Quantização Ternária Open-Source - Blog do WebBrain
ogTitle: >
  Apresentando o OpenBonsai: quantização ternária open-source para modelos no dispositivo
ogDescription: >
  O OpenBonsai traz a quantização ternária aberta para a IA local: comprima o Qwen3.5-9B de ~18 GB para ~2 GB em 5 horas em uma única RTX 5090.
twitterTitle: >
  Apresentando o OpenBonsai: quantização ternária open-source
twitterDescription: >
  Comprima modelos de 9B para ~2 GB com quantização ternária aberta. O OpenBonsai permite ternarizar seus próprios modelos e fine-tunes com compatibilidade com a Prism ML.
keywords:
  - OpenBonsai
  - ternary quantization
  - tiny models
  - on-device AI
  - WebBrain
  - Qwen3.5-9B
  - Prism ML
  - Ternary Bonsai
  - llama.cpp
  - local AI
tags:
  - OpenBonsai
  - Qwen 3.5 9B
  - Prism ML
  - Ternary Bonsai
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Nosso objetivo de longo prazo para o WebBrain é um modelo WebGPU no dispositivo rodando no núcleo do agente de navegador.** Experimentos recentes com modelos combinados de visão-linguagem e de tomada de decisão — incluindo [WebBrain Compass VLD Tiny](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-onnx) e [LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b) — mostram que arquiteturas compactas estão se aproximando. Mas treinar modelos pequenos do zero não é o único caminho: encolher modelos de fundação capazes por meio da quantização ternária abre uma rota completamente nova.
---

## A metade que faltava da receita ternária

A Prism ML demonstrou o que a quantização ternária pode fazer com seus lançamentos Ternary Bonsai: empacotar um modelo de 9B em aproximadamente 2 GB de memória ao restringir os pesos a valores ternários `{-1, 0, +1}`.

Os pesos foram liberados abertamente, mas o pipeline de compressão ficou atrás de portas fechadas. Era possível fazer fine-tuning de um checkpoint ternário existente, mas se você treinasse seu próprio modelo BF16 ou um fine-tune especializado, não havia ferramenta pública para comprimi-lo no mesmo formato. Ir da precisão total aos pesos ternários continuava sendo uma caixa preta proprietária.

Essa era a lacuna que nos propusemos a fechar.

## Calibrando contra rastros de raciocínio

Um artigo recente da Intel Labs China (Wang et al., *"Attend to Your Own Thoughts"*) forneceu a percepção-chave.

A quantização tradicional pós-treinamento avalia a importância dos pesos em corpora de texto genéricos. Mas quando um modelo é comprimido até a precisão ternária, a calibração genérica dilui as vias de ativação sutis que governam o raciocínio passo a passo. Wang et al. propuseram uma abordagem diferente: calibrar a compressão usando os próprios rastros de raciocínio do modelo.

Ao condicionar o quantizador às ativações internas geradas durante a resolução genuína de problemas, o pipeline protege os pesos que orientam a tomada de decisão e o planejamento.

Implementamos e iteramos essa abordagem em nosso laboratório, usando fluxos de trabalho de agentes autônomos para acelerar o ciclo experimental.

## O que o OpenBonsai entrega

O resultado é o **OpenBonsai**, um framework Apache-2.0 que comprime modelos BF16 e fine-tunes arbitrários em pesos ternários compatíveis com o runtime da Prism ML.

Os resultados iniciais em hardware de consumo:

- **Qwen3.5-9B:** ~18 GB (BF16) comprimidos para ~2 GB em formato ternário.
- **Runtime:** Compatibilidade direta do tipo drop-in com o fork do `llama.cpp` da Prism ML.
- **Pegada de hardware:** A compressão de ponta a ponta leva ~5 horas em uma única NVIDIA GeForce RTX 5090.
- **Portabilidade:** O pipeline exatamente igual comprimiu o Qwen3-8B sem ajustes de código específicos de arquitetura.

## Uma prévia de pesquisa

Esta é uma prévia de pesquisa, não um produto acabado. Embora os modelos comprimidos gerem produções coerentes com uma fração da pegada de memória, permanece um delta de qualidade mensurável em comparação com os modelos base não comprimidos e os lançamentos proprietários da Prism ML.

Em vez de manter o pipeline privado até que cada benchmark fosse resolvido, estamos publicando o código, o primeiro checkpoint e nossos registros de falhas. O repositório documenta nossos benchmarks, modos de falha conhecidos e experimentos de calibração que não deram certo, oferecendo à comunidade uma linha de base concreta sobre a qual construir.

## Recursos e checkpoints

O framework e os checkpoints iniciais estão disponíveis hoje:

- 🤗 **Checkpoint do modelo:** [webbrain-one/openbonsai-qwen-3.5-9b](https://huggingface.co/webbrain-one/openbonsai-qwen-3.5-9b)
- 💻 **Código e pipeline:** [esokullu/openbonsai no GitHub](https://github.com/esokullu/openbonsai) (Apache-2.0)
- 🌐 **Documentação do projeto:** [openbonsai.org](https://openbonsai.org)

Se você está explorando quantização extrema ou executando agentes em hardware de borda, experimente. Pull requests e relatórios de replicação são bem-vindos.

Tags: #TinyModels #TernaryQuantization #OnDeviceAI #OpenSource #LocalAI #WebBrain
