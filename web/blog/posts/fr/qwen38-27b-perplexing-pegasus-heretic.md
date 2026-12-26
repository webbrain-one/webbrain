---
title: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic : un seul modèle 27B pour la vision locale, l'appel d'outils et les décisions typées
slug: qwen38-27b-perplexing-pegasus-heretic
sortOrder: -480
date: 2026-11-16
readTime: 4 min read
description: >
  Nous avons publié Qwen3.8-27B-Perplexing-Pegasus-Heretic (Apache-2.0) : un modèle unifié de 27B combinant vision multimodale, appel d'outils, décisions typées pplx-decider, MTP et ablitération Heretic ARA pour l'inférence locale sur un seul GPU.
excerpt: >
  Au lieu de jongler avec des modèles séparés de vision, de décision et non censurés sur du matériel local, Qwen3.8-27B-Perplexing-Pegasus-Heretic réunit les trois en un seul checkpoint 27B qui tient sur un GPU de 16GB ou 24GB.
cardTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic
titleTag: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic : modèle d'agent local unifié - Blog WebBrain
ogTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic : modèle unifié d'agent local vision + décision
ogDescription: >
  Publication Apache-2.0 en GGUF, AutoRound INT4, NVFP4/FP8 et BF16. Vision multimodale, appel d'outils, lecture pplx-decider, MTP et 0/8 sondes de refus avec 100 % d'accord sur les décisions typées.
twitterTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic : un seul modèle 27B pour les agents navigateur locaux
twitterDescription: >
  Vision multimodale, réflexion, appel d'outils, décisions typées pplx-decider, MTP et ablitération Heretic ARA dans un seul checkpoint 27B pour les GPU 16GB–24GB, Intel Arc XPU et Blackwell.
keywords:
  - Qwen3.8-27B-Perplexing-Pegasus-Heretic
  - Qwen3.8-27B
  - pplx-decider
  - Heretic ARA
  - Multi-Token Prediction
  - local LLM
  - browser agent
  - WebBrain
  - GGUF
  - AutoRound INT4
  - NVFP4
  - vLLM
  - llama.cpp
  - Intel Arc Pro B70
  - NVIDIA Blackwell
tags:
  - Qwen 3.8-27B-Perplexing-Pegasus-Heretic
  - Qwen 3.8 27B
  - Heretic ARA
  - Multi-Token Prediction
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Faire tourner des agents navigateur autonomes en local vient de devenir beaucoup plus simple.

Lorsque nous construisons et testons WebBrain sur des LLM locaux, la meilleure performance des agents vient généralement de l'association en parallèle de deux ou trois modèles séparés :

- Un **LLM doté de la vision** pour voir et raisonner sur l'interface et l'état du navigateur.
- Un **modèle rapide de type Jev / à décisions typées** pour le routage et le scoring structurés.
- Un **alignement non censuré (ablitéré)** afin que les workflows d'agents réels ne bloquent pas sur des refus en faux positif.

Sur du matériel local, jongler avec plusieurs modèles de plus de 20B en même temps est brutal pour la VRAM et la latence.

Nous avons donc conçu et publié une suite de modèles unifiée qui remplace le stack multi-modèles sur un seul GPU grand public : **`Qwen3.8-27B-Perplexing-Pegasus-Heretic`**.

## Ce que renferme un seul checkpoint 27B

- **Vision multimodale + chat + réflexion (`<think>`) + appel d'outils :** bâti sur **Qwen3.8-27B**, avec la compréhension de captures d'écran, les traces de raisonnement et les appels d'outils natifs dans un seul modèle.
- **Lecture des décisions typées `pplx-decider` de Perplexity :** conserve la tête `decision/` aux côtés d'un `lm_head` intact pour le routage et le scoring structurés.
- **Ablitération Heretic ARA :** atteint **0/8 sondes de refus sur le benchmark** tout en maintenant un **accord de 100 % (30/30) sur les décisions typées** par rapport au modèle Pegasus d'origine.
- **Prédiction multi-tokens (MTP) :** les 15 tenseurs `mtp.*` sont préservés, avec `blk.64` conservé en `Q8_0` dans les GGUF IQ/3-bit.
- **Compatibilité mono-GPU locale :** fonctionne avec **16GB de VRAM** (`IQ3_XXS` / `Q3_K_M` + `mmproj`) ou **24GB de VRAM** (`Q4_K_M` + `mmproj`).

## Quatre dépôts Hugging Face prêts pour le matériel (Apache-2.0)

Nous avons publié la version open source complète sous **Apache-2.0** dans quatre dépôts Hugging Face sous WebBrain :

| Format / Cible | Exécution et matériel | Dépôt |
| --- | --- | --- |
| **imatrix GGUF + mmproj F16** | `llama.cpp` / LM Studio (GPU 16GB–24GB) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF) |
| **AutoRound INT4** | `vLLM` (Intel Arc Pro B70 32GB XPU et NVIDIA CUDA) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4) |
| **NVFP4 + FP8** | `vLLM` (NVIDIA Blackwell `sm_100`/`sm_120` avec MTP) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4) |
| **Poids de base BF16** | Référence pleine précision et quantization en aval | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic) |

## Remerciements

Un grand merci à l'**équipe Alibaba Qwen**, à **Perplexity** et à **AveLabs (AvecdrA)** sur Hugging Face pour les modèles fondateurs sur lesquels cela s'appuie.

Si vous construisez des workflows WebBrain ou tout stack local vision + décision pour agents, essayez-le et dites-nous sur quel matériel vous le faites tourner.

Étiquettes : #OpenSourceAI #LocalLLM #AIAgents #WebBrain #vLLM #llamacpp #Qwen #ComputerUse #IntelArc #Blackwell
