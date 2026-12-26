---
title: >
  Nemotron-Labs Cascade-3 30B-A3B : le MoE ouvert de programmation agentique de NVIDIA dispose enfin de quantifications GGUF
slug: nemotron-cascade-3-30b-a3b
sortOrder: -560
date: 2026-12-23
readTime: 8 min read
description: >
  NVIDIA a publié Nemotron-Labs Cascade-3 30B-A3B le 18 décembre 2026 : un MoE hybride Mamba de 30B avec 3B paramètres actifs, post-entraîné pour le codage agentique avec Cascade RL, et désormais disponible en quantifications GGUF dès ~16,7 Gio. SWE-bench Verified à 75,7 et Terminal-Bench 2.1 à 85,3, tous rapportés par le fournisseur pour l'instant.
excerpt: >
  Cascade-3 est la troisième génération du modèle ouvert de programmation agentique de NVIDIA : un hybride Nemotron-H de 31,6B (23 couches Mamba, 23 MoE, 6 d'attention) avec 3B paramètres actifs, entraîné sur près de 1M d'environnements de code et de terminal. Il égale Qwen4-35B-A3B sur Terminal-Bench 2.1 avec 3B actifs, affiche 75,7 sur SWE-bench Verified, et 97 dépôts de quantification signifient qu'il tourne enfin en local — Q4_K_M à ~24,7 Go tient sur une carte de 32 Go ou une pile 2x16 Go.
titleTag: >
  Couverture d'architecture Nemotron-Labs Cascade-3 30B-A3B - Blog WebBrain
ogTitle: >
  Nemotron-Labs Cascade-3 30B-A3B : le MoE ouvert de programmation agentique de NVIDIA
ogDescription: >
  Architecture, entraînement Cascade RL, benchmarks du fournisseur, tailles GGUF et adéquation matérielle locale pour le modèle de codage hybride Nemotron-H 30B-A3B de NVIDIA.
twitterTitle: >
  Cascade-3 30B-A3B : MoE de codage agentique, GGUF désormais disponibles
twitterDescription: >
  MoE hybride Mamba de 31,6B par NVIDIA avec 3B params actifs : SWE-bench Verified 75,7, Terminal-Bench 2.1 85,3 (fournisseur). 97 dépôts de quant, Q4_K_M ~24,7 Go.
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

NVIDIA a publié [Nemotron-Labs Cascade-3 30B-A3B](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) sur Hugging Face le 18 décembre 2026, et c'est le modèle de programmation agentique que nous avions repéré lors de notre veille du 21 décembre mais dû écarter : à l'époque, il n'avait aucune quantification GGUF. Cela a changé cette semaine — le modèle compte désormais 97 dépôts de quantification, de Q2_K à ~16,7 Gio jusqu'à Q8_0, et les builds récents de llama.cpp incluent la prise en charge `nemotron_h` MoE nécessaire pour l'exécuter. Pour un modèle de code à 3B paramètres actifs sous licence ouverte, c'est un candidat d'inférence locale qui mérite d'être couvert pour lui-même.

## Ce qu'est réellement Cascade-3

La [fiche du modèle](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) décrit un modèle ouvert Mixture-of-Experts de 30B avec environ 3B paramètres activés, post-entraîné à partir de [NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16) — la même base que Nemotron-Cascade 2. La recette de post-entraînement associe Cascade RL et distillation on-policy multi-domaines (MOPD), appliquée sur près de 1M d'environnements et de tâches couvrant le génie logiciel, l'usage du terminal, le codage front-end, la cybersécurité et la création 3D. La licence est l'[OpenMDW License Agreement v1.1](https://openmdw.ai/license/1-1/) — permissive, mais pas Apache/MIT ; considérez-la comme des « poids ouverts aux conditions de NVIDIA », la même famille que le modèle Nemotron 3.5 Decision couvert précédemment.

## Architecture : un MoE hybride Mamba

La chaîne d'architecture est `NemotronHForCausalLM` (`nemotron_h`), et les chiffres de la fiche sont inhabituellement précis :

| Propriété | Valeur |
| --- | --- |
| Paramètres totaux | 31 577 937 344 (~31,6B) |
| Paramètres activés | ~3B (la désignation A3B) |
| Couches | 52 : 23 Mamba, 23 MoE, 6 attention |
| Taille cachée | 2 688 |
| Experts routés | 128, 6 sélectionnés par token ; 1 expert partagé |
| Têtes d'attention / têtes KV | 32 / 2 (GQA) |
| Vocabulaire | 131 072 |
| Limite de contexte config | 1 048 576 tokens |

Deux détails structurels comptent pour l'usage local. D'abord, le mélange de couches — 23 couches Mamba-2, 23 couches MoE et seulement 6 couches d'attention — suit le motif hybride Nemotron-H : les longs contextes restent peu coûteux car la plupart des couches ne maintiennent pas de cache KV, et les 6 couches d'attention n'utilisent que 2 têtes KV. Ensuite, avec 128 experts routés dont 6 actifs par token plus un expert partagé, le calcul par token reste dans la catégorie A3B même si les poids atteignent 31,6B — vous payez en mémoire, pas en FLOPs.

Le modèle de conversation est ChatML avec un mode réflexion par défaut (`enable_thinking=True`) et un mode instruction qui ouvre le tour de l'assistant par un bloc de raisonnement vide ; sur les conversations multi-tours, il conserve le raisonnement antérieur sauf si vous passez `truncate_history_thinking=True`. Les appels d'outils utilisent le format XML Qwen3-Coder, si bien que `--tool-call-parser qwen3_coder` de vLLM et l'analyseur de raisonnement intégré `nano_v3` prennent en charge les deux.

## Benchmarks : solides, mais tous rapportés par le fournisseur

Le tableau principal de la fiche, exécuté dans le harnais mini-swe-agent (température 1,0, top_p 0,95) :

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
| HLE (sans outil) | 15,4 | 21,4 | 22,0 | — |

La lecture honnête : Cascade-3 égale ou bat Qwen4-35B-A3B sur la plupart des lignes agentiques (Terminal-Bench 2.1 à 85,3 contre 85,7 est une égalité, NL2Repo et CyberGym sont de nettes victoires, DeepSWE et HLE sont des défaites) tout en n'activant que 3B paramètres. BrowseComp à 70,5 et Tau3 à 72,9 sont les lignes auxquelles un concepteur d'agent de navigateur doit s'intéresser le plus — ce sont des benchmarks généraux web et d'usage d'outils, pas uniquement du code.

**Il n'y a pas encore de mesures indépendantes.** Chaque score ci-dessus provient des propres harnais de NVIDIA, et l'[analyse de Tokenstrom](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/) confirme qu'Artificial Analysis n'a pas non plus publié de score. Le rapport technique reste en attente, traitez donc le tableau comme des affirmations du fournisseur jusqu'à ce que quelqu'un le réexécute — exactement le genre d'essai que nous mènerions dans le banc propre de WebBrain avant de lui faire confiance comme planificateur.

## Quantification : 97 dépôts, et les tailles tiennent dans 32 Go

Le motif de rejet lors de notre dernier scan — absence de GGUF — a disparu. L'[arborescence du modèle](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) recense 97 quantifications ; les deux plus utilisées sont [celle de bartowski](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) et [celle de mradermacher](https://huggingface.co/mradermacher/Nemotron-Labs-Cascade-3-30B-A3B-GGUF). Tailles représentatives (bartowski, Go décimaux) :

| Quant | Taille |
| --- | ---: |
| IQ2_XXS | 18,1 Go |
| Q3_K_S | 18,2 Go |
| Q4_0 | 18,3 Go |
| Q4_K_M | 24,7 Go |
| Q5_K_M | 26,2 Go |
| Q6_K | 33,6 Go |
| Q8_0 | 33,6 Go |

Notez le plancher : même IQ2_XXS pèse ~18 Go parce que le total de 31,6B paramètres est réel — c'est un modèle lourd en mémoire mais léger en calcul. Sur notre matériel de référence, cela signifie :

- **RTX 5060 Ti / 4060 Ti 16 Go (carte unique) :** rien ne tient entièrement sur la carte ; Q2_K/Q3_K_S à ~16,7–18,2 Gio nécessite un déchargement CPU des tenseurs d'experts. Avec 3B paramètres actifs, l'inférence MoE avec déchargement est en fait viable : les experts représentent l'essentiel des poids et le chemin critique est petit.
- **Intel Arc Pro B70 32 Go :** Q4_K_M (~24,7 Go) tient avec de la marge pour le contexte. C'est son foyer naturel sur une seule carte.
- **Pile 2x 16 Go (32 Go au total) :** Q4_K_M se répartit proprement entre les deux cartes.

**OpenRouter :** non listé — vérifié sur l'[API des modèles](https://openrouter.ai/api/v1/models) le 23 décembre 2026 ; aucune entrée Cascade-3 n'existe, l'exécution locale ou vLLM auto-hébergé restent donc les seules façons de le faire tourner.

Pour llama.cpp, il faut un build qui connaisse `nemotron_h` MoE — les dépôts de quantification ont été testés avec des builds de mi-décembre 2026 (par ex. le dépôt de Jpluethe cite llama.cpp `59b7165` ; d'anciens builds intégrés dans des applications comme LM Studio ou Ollama peuvent en être dépourvus). La prise en charge officielle de vLLM arrive à partir de `vllm>=0.25.1` avec le plugin d'analyse de raisonnement `nano_v3`.

## Contexte WebBrain

Cascade-3 vise directement le créneau des agents de code et de terminal, mais les lignes BrowseComp/Tau3 en font aussi un **candidat plausible au poste de planificateur général** : entraînement agentique à l'usage d'outils, modes réflexion/instruction et un chemin de décodage à 3B actifs qui garde une latence raisonnable sur matériel grand public. La conception hybride Mamba est le pari intéressant — si l'affirmation de NVIDIA selon laquelle ces couches passent à l'échelle jusqu'à 1M de contexte se vérifie en pratique, un planificateur local pourrait transporter de longs historiques de navigation sans le mur de cache KV qui bloque les modèles denses de 30B.

Les réserves sont les mêmes que pour toute sortie ouverte récente de NVIDIA : OpenMDW-1.1 n'est pas une licence permissive standard, chaque benchmark est rapporté par le fournisseur et la communauté de vérification indépendante n'a pas encore rattrapé. Surveillez le rapport technique et les réexécutions tierces sur SWE-bench ; si un banc indépendant reproduit quelque chose de proche de 75,7 sur SWE-bench Verified à 3B actifs, il devient le modèle local par défaut pour le codage agentique. D'ici là, c'est « de solides affirmations fournisseur, enfin exécutable en local » — digne d'un téléchargement de quantification sur la carte de 32 Go, pas d'une migration de planificateur.

**Liens :** [Fiche du modèle](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) · [Blog de recherche NVIDIA](https://research.nvidia.com/labs/nemotron/nemotron-cascade-3/) · [GGUF de bartowski](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) · [Analyse Tokenstrom](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/)
