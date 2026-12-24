---
title: >
  Nous n'avons pas eu besoin de boucler Granite 4.0 H-Tiny : battre Qwen3.5-4B sur de vrais agents de navigateur avec 1B de paramètres actifs
slug: webbrain-granite4-htiny-reap50-no-loop
sortOrder: -580
date: 2026-12-24
readTime: 9 min read
description: >
  Nous avons testé si IBM Granite 4.0 H-Tiny (7B-A1B, 36 couches Mamba-2 + 4 couches d'attention) avait besoin d'un bouclage en profondeur à poids partagés pour l'automatisation de navigateur sur longs DOM. Ce n'était pas le cas : un LoRA SFT sans boucle combiné à un élagage d'experts REAP-50 calibré sur le domaine a atteint 94,4 % sur Long-DOM (83,3 % à 64K), 72,0 % sur BFCL v4 et 47,46 % de précision d'outils WebBrain réelle avec 969 ms de TTFA.
excerpt: >
  Nous étions partis pour construire GraniteLoop — une version récurrente en profondeur d'IBM Granite 4.0 H-Tiny (7B au total, 1B actif) — afin de dépasser son score de base de 50 % en ancrage Long-DOM. Des ablations contrôlées ont prouvé que l'architecture hybride à 4 couches d'attention n'était pas du tout le goulot d'étranglement : un LoRA SFT standard en passe unique a atteint 94,4 % sur DOM 2K–32K, 83,3 % à 64K et 47,46 % sur 177 tours WebBrain réels (2×–4× plus rapide que Qwen3.5-4B et LingLoop-2). Nous publions le modèle complet à 64 experts (4,23 Go) et le modèle élagué REAP-50 à 32 experts (2,39 Go) aux formats BF16, LoRA et GGUF sur HuggingFace.
titleTag: >
  WebBrain-Granite-4.0-H-Tiny & REAP-50 : Pas besoin de boucle - Blog WebBrain
ogTitle: >
  Nous n'avons pas eu besoin de boucler Granite 4.0 H-Tiny pour de vrais agents de navigateur
ogDescription: >
  Comment un LoRA SFT sans boucle et un élagage REAP-50 calibré sur le domaine ont transformé un MoE hybride Mamba-2 de 1B actif en un agent de navigateur 64K tenant dans des GPU de 8 Go.
twitterTitle: >
  Pas besoin de boucle : WebBrain-Granite-4.0-H-Tiny & REAP-50
twitterDescription: >
  94,4 % Long-DOM, 83,3 % à 64K, 72,0 % BFCL v4 et 47,46 % de précision d'outils WebBrain réelle à 969 ms de TTFA — dans llama.cpp standard. BF16, LoRA et GGUF publiés.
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

Nous avons démarré ce projet en pensant construire **GraniteLoop** : une version récurrente en profondeur à poids partagés de style LingLoop d'[IBM Granite 4.0 H-Tiny](https://huggingface.co/ibm-granite/granite-4.0-h-tiny) (7B paramètres au total, 1B actifs ; 36 couches Mamba-2, 4 couches d'attention, 64 experts MoE routés). Lors de notre référence de Phase 0, Granite brut n'a obtenu que **50.0%** en ancrage `ref_id` à 13 chiffres sur Long-DOM Query-First (**20.8%** en DOM-First) et **22.2%** à 64K — un symptôme classique de compression d'état récurrente avec trop peu de couches d'attention.

Avant de payer la pénalité de vitesse de ~50 % liée à la récurrence en profondeur et de maintenir un fork personnalisé de `llama.cpp`, nous avons mené un contrôle strict sans boucle : **que se passe-t-il si nous corrigeons la calibration de l'élagage et donnons à Granite en passe unique un véritable SFT WebBrain ?** La réponse a renversé notre hypothèse initiale. L'architecture hybride Mamba-2 à 4 attentions n'avait jamais été le mur — c'était l'absence de post-entraînement.

## Modèles publiés (Apache-2.0)

Le modèle complet à 64 experts (**4.23 GB Q4_K_M**) et notre modèle élagué REAP-50 à 32 experts calibré sur WebBrain (**2.39 GB Q4_K_M**, qui tient confortablement dans un GPU de 8 Go avec un contexte de 32K) sont tous deux publiés publiquement sous forme de **checkpoints fusionnés BF16**, d'**adaptateurs LoRA (`r=32`)** et de **quantifications GGUF (`Q4_K_M`, `Q5_K_M`, `Q6_K`, `Q8_0`)** pour `llama.cpp` standard :

| Variante | BF16 fusionné | Adaptateur LoRA (r=32) | Quants GGUF |
| --- | --- | --- | --- |
| **Complet 64 experts (7B-A1B)** | [webbrain-granite4-htiny-7b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b) | [webbrain-granite4-htiny-7b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-lora) | [webbrain-granite4-htiny-7b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-gguf) |
| **REAP-50 32 experts (3.9B-A1B)** | [webbrain-granite4-htiny-reap50-4b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b) | [webbrain-granite4-htiny-reap50-4b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-lora) | [webbrain-granite4-htiny-reap50-4b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-gguf) |

## Résultats de benchmark (zéro fuite de données)

Tous les modèles ont été évalués sur le même banc de test CUDA RTX 5090 (`llama.cpp` b13361 ; `llama.cpp-ringloop` pour LingLoop-2) avec zéro chevauchement entre les jeux d'entraînement/calibration et `bfcl_v4_single_400`, `long_dom_eval` (72 cas de 2K à 32K), `long_dom_64k_eval` (18 cas) ou `sft-test.jsonl` (177 vrais épisodes WebBrain mis de côté) :

| Modèle | Taille Q4_K_M | BFCL v4 (400) | Long-DOM QF (2K–32K) | Long-DOM DF (2K–32K) | 64K QF (18) | WB ToolAcc réel (177) | WB Ref réel (34) | WB TTFA réel |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain-Granite-4.0-H-Tiny (64e, v4)** | 4.23 GB | **72.00%** | **94.4%** | 66.7% | **83.3%** | **47.46%** | 20.6% | **969 ms** |
| **WebBrain-Granite-4.0-H-Tiny-REAP50 (32e, v4)** | 2.39 GB | **66.50%** | **95.8%** | 79.2% | **77.8%** | **40.11%** | 14.7% | **1,016 ms** |
| IBM Granite 4.0 H-Tiny Base (64e) | 4.23 GB | 72.75% | 50.0% | 20.8% | 22.2% | 31.07% | 8.8% | 1,058 ms |
| AMD Math-REAP-50 (32e, no SFT) | 2.39 GB | 58.50% | 29.2% | 12.5% | — | — | — | — |
| WebBrain-REAP-50 `sum` (32e, zero-shot) | 2.39 GB | 66.50% | 50.0% | — | — | — | — | — |
| Qwen3.5-4B (no-thinking, ref) | 2.62 GB | 75.50% | 98.6% | 77.8% | 61.1%* | 39.55% | 44.1% | 1,985 ms |
| WebBrain-LingLoop-2 (8B-A1.3B, ref) | 4.85 GB | 70.00% | 65.3% | 66.7% | — | 28.81% | 26.5% | 3,936 ms |

\*Sur exactement le même prompt DOM 64K de 172K caractères, le tokenizer de Granite produit **63,476 tokens** tandis que Qwen3.5-4B en produit **87,104 (+37.3%)** en raison du regroupement des chaînes `ref_id` à 13 chiffres. Avec une limite de contexte de 88K, 11/18 prompts Qwen3.5-4B ont tenu (11/11 corrects, 6.93 s TTFA) ; Granite a traité les 18/18 cas en **3.86–4.06 s** de TTFA.

## Ce qui a vraiment fonctionné (et ce qui a échoué)

### 1. Pourquoi GraniteLoop a été annulé

Lors de notre exécution contrôlée `v1` (seulement 1,181 exemples plafonnés à 4K tokens, 15.8 minutes d'entraînement sur une RTX 5090), Granite **sans boucle** est passé de **50.0% → 95.8%** sur Query-First Long-DOM (`8K=100%`, `16K=100%`, `32K=88.9%`) et de **20.8% → 84.7%** sur DOM-First — battant à la fois Qwen3.5-4B (77.8%) et LingLoop-2 (66.7%) avec zéro ID halluciné. Cela a immédiatement tranché le jalon Go/No-Go : la récurrence en profondeur n'aurait fait que ralentir l'inférence de 2× tout en imposant la maintenance d'un moteur personnalisé.

### 2. Pourquoi les données de calibration et la formule de saillance font ou défont REAP-50

Le checkpoint public d'AMD `granite-4.0-h-tiny-reap-50-llmcompressor` élague 64 experts à 32 en utilisant 128 échantillons mathématiques. Sur des tâches de navigateur, cela coûte **-14.25 pp** sur BFCL (`72.75% → 58.50%`) et **-20.8 pp** sur Query-First Long-DOM (`50.0% → 29.2%`).

Nous avons recalibré REAP-50 en une seule passe avant sur 160 traces WebBrain, Long-DOM disjointes et d'appels de fonctions généraux (195.8K tokens), puis comparé trois formules de saillance avant tout entraînement :

- **`mean` (moyenne REAP officielle) :** BFCL 60.50%, Long-DOM QF 34.7%.
- **`asst` (pondérée assistant/appel d'outil) :** BFCL **69.50%** (+11.0 pp vs AMD), mais Long-DOM 32K s'est effondré à 5.6% car les experts chargés de lire les longs prompts avaient été élagués.
- **`sum` (norme d'activation pondérée par fréquence) :** BFCL **66.50%** (+8.0 pp vs AMD) et **50.0% Long-DOM QF** — **zéro perte d'ancrage** à 50 % d'élagage (`16K=50.0%`, `32K=44.4%`). Le chevauchement de Jaccard moyen par couche par rapport au masque d'AMD n'est que de **0.472** (~11.5 experts différents par couche).

Mieux encore, nous avons confirmé que les blocs GGUF Q4_K/Q6_K ne traversent jamais les frontières d'experts, de sorte que découper n'importe quel GGUF Granite à 64 experts en un modèle exact à 32 experts de 2.39 GB prend **~20 secondes** sur CPU.

### 3. Correction de deux bugs subtils d'entraînement (`v1 → v2 → v3 → v4`)

- **Chute sur BFCL dans `v1` (-6.25 pp) :** Un audit ligne par ligne a montré que 80 % des régressions nettes provenaient d'un manque d'exemples de **non-pertinence à 0 appel** et d'**appels d'outils parallèles (2–4)**. L'ajout d'exemples équilibrés hors BFCL (simples, parallèles et abstentions) a immédiatement restauré BFCL (`v2: 71.75%`, `v3: 75.00%`).
- **Troncature des `ref_id` WebBrain réels dans `v1–v3` :** Sur les 177 épisodes réels mis de côté, `v3` a battu Qwen3.5-4B sur la précision d'outils (`41.24%` vs `39.55%`) mais restait en retrait sur l'ancrage exact des `ref_id` (`11.8%`). L'audit a révélé deux causes : notre ancien découpeur de contexte supprimait parfois le tour `<tool_response>` contenant le `ref_id` de référence, et des menus compacts à 6 outils décalaient la distribution par rapport au menu de production de 46–50 outils. Dans `v4` (`2,834` exemples, `max_seq=10,240`), nous avons strictement garanti la présence de l'observation contenant le `ref_id` de référence dans chaque prompt et exposé les menus complets à 46–50 outils sur 35 % des épisodes réels — portant **64e `v4` à 47.46% de précision d'outils (+16.4 pp par rapport au modèle de base), 20.6% de correspondance exacte sur ref et 83.3% à 64K**.

## Entraînement Mamba-2 393× plus rapide avec Triton

Par défaut, l'implémentation naïve `GraniteMoeHybridMambaLayer.torch_forward` de HuggingFace `transformers 4.57` matérialise un tenseur fp32 6D qui prenait **67.5 secondes et 28.4 GB de VRAM** pour une seule passe avant de 1,024 tokens sur une RTX 5090. Comme le SSD Mamba-2 sans état initial est mathématiquement identique à une attention linéaire à porte scalaire (`chunk_simple_gla(q=C, k=B, v=x*dt, g=A*dt, scale=1.0)`), remplacer `torch_forward` par le noyau Triton fusionné de `fla-core` a ramené le temps de passe avant pour `L=1024` à **172 ms** (en correspondant aux gradients avant et arrière naïfs à 0.4–0.7 % d'erreur L2 relative bf16 près). En combinant cela avec `torch._grouped_mm` pour les experts MoE et une projection `lm_head` restreinte à l'assistant via `logits_to_keep`, l'entraînement LoRA complet à `max_seq=10,240` est resté confortablement sous **18 GB de VRAM**.

## Exécution sur d'anciens GPU de 8 Go (note Vulkan Polaris)

Sur une **AMD Radeon Pro WX 5100 (8 Go, Windows Vulkan)** de 2016 avec un contexte de 34K :

- **Qwen3.5-4B (2.62 GB)** et **LingLoop-v1 (5.13 GB)** ont tous deux expiré (`>600 s`) lors du prefill à 16K.
- **Granite REAP-50 (2.39 GB)** a tourné à 100 % sur GPU dans **5.35 GB de VRAM**, maintenant **146.7–175.3 tok/s en prefill** et **10.0–10.3 tok/s en decode** jusqu'à **32K**.

Un piège matériel réel : sur les anciens **AMD Polaris (GCN 4.0)**, le shader Vulkan `ssm_scan` présente une condition de course qui provoque des répétitions intermittentes `'GGGG...'` sur les modèles hybrides Granite (reproduites également sur le checkpoint de base IBM intact). Décharger uniquement les tenseurs scalaires/conv SSM de `<2 MB` sur le CPU élimine le problème à 100 % (4/4 correspondances exactes, 0 corruption) tout en conservant **90–100 tok/s en prefill** :

```bash
llama-server -m webbrain-granite4-htiny-reap50-4b-a1b-Q4_K_M.gguf \
  -ngl 99 -c 32768 --jinja -fa on \
  -ot ssm_a=CPU -ot ssm_conv1d=CPU -ot ssm_dt=CPU -ot ssm_d=CPU
```

Sur NVIDIA CUDA, Apple Metal et les pilotes Vulkan AMD RDNA plus récents, lancez le déchargement complet standard sur GPU sans aucun drapeau `-ot` :

```bash
llama-server -m webbrain-granite4-htiny-7b-a1b-Q4_K_M.gguf \
  --host 127.0.0.1 --port 8080 -ngl 99 -c 65536 --jinja -fa on
```

## Écart restant et prochaine étape

Sur de vrais tours multi-tours `pageContent` échappés en JSON avec 49 outils, Qwen3.5-4B reste en tête sur la copie exacte des `ref_id` (`44.1%` vs `20.6%`), principalement parce que l'attention dense excelle à copier des chiffres bruts à travers des échappements JSON bruités alors qu'un épisode `sft-train.jsonl` ne contient que ~434 lignes `ref_id` vérifiables sous 10K tokens. L'expansion des traces `ref_id` multi-tours vérifiées (plus l'alignement des préférences DPO à partir de `dpo-train.jsonl`) constitue le prochain levier évident — toujours entièrement sans boucle.
