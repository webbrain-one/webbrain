---
title: >
  Spark-X2.6, LFM3, MiniCPM-V 4.7 et les modèles VLD de WebBrain : routage d'agents compact sur NVIDIA RTX 5060
slug: spark-x26-lfm3-minicpm-v47-tool-routing
sortOrder: -440
date: 2026-10-29
readTime: 9 min read
description: >
  Benchmark gelé d'agents compact comparant Spark-X2.6-4B, Liquid AI LFM3-1.7B, MiniCPM-V-4.7-1B, WebBrain-Compass-VLD-Tiny-v5 et LFM3-VLD-2B en local sur deux GPU NVIDIA RTX 5060 Ti.
excerpt: >
  Exécutions officielles en Q4 GGUF de Spark-X2.6-4B, LFM3-1.7B, MiniCPM-V 4.7, WebBrain-Compass-VLD-Tiny-v5 et LFM3-VLD-2B sur le benchmark navigateur gelé de WebBrain, avec exécution parallèle sur deux GPU RTX 5060 Ti et un classement historique élargi de 20 modèles.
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

Nous avons évalué **Spark-X2.6-4B, Liquid AI LFM3-1.7B, MiniCPM-V-4.7-1B, WebBrain-Compass-VLD-Tiny-v5 et LFM3-VLD-2B** en local sur deux GPU NVIDIA GeForce RTX 5060 Ti à l'aide de checkpoints Q4_K_M GGUF officiels à révision épinglée. Le benchmark a exécuté le contrat Compact gelé du 7 septembre de WebBrain sur 100 prompts de routage de premier tour et 100 scénarios multi-tours avec graine.

Spark-X2.6-4B domine les modèles évalués sur la correspondance stricte d'action exacte avec **11/89 (12.4%)**. webbrain-compass-vld-tiny-v5 et lfm3-vld-2b dominent la correspondance plus souple par famille d'outils avec **32/89 (36.0%)**.

## Comparaison : les modèles nouvellement évalués

La suite contient 100 prompts de premier tour et 100 scénarios avec graine. Onze scénarios Dev sont hors du mode Compact, laissant **89 scénarios notés**. Strict signifie que le prochain appel d'outil du modèle correspond au nom de l'outil de référence **et à ses arguments**. La correspondance souple crédite en outre les correspondances de nom d'outil aux arguments divergents ainsi que la prose terminale qui répond à la question de l'utilisateur sans appeler d'outils redondants. La couverture des appels structurés mesure si le modèle a émis des appels d'outils JSON valides.

| Modèle | Paramètres | Appels structurés de premier tour (/100) | Action exacte stricte (/89) | Correspondance souple par famille d'outils (/89) | Taux souple |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.6-4B (nouveau Q4)** | 4B | 100 | 11 | 29 | 32.6% |
| **LFM3-1.7B (nouveau Q4)** | 1.7B | 100 | 10 | 19 | 21.3% |
| **MiniCPM-V-4.7-1B (nouveau Q4)** | 1B | 97 | 2 | 27 | 30.3% |
| **webbrain-compass-vld-tiny-v5 (nouveau Q4)** | 1B | 97 | 7 | 32 | 36.0% |
| **lfm3-vld-2b (nouveau Q4)** | 2B | 87 | 1 | 32 | 36.0% |

Tous les modèles ont utilisé les mêmes entrées gelées, la même quantification (Q4_K_M), les mêmes graines d'échantillonnage déterministes (3407) et concurrency=1 sur un matériel RTX 5060 Ti dédié. MiniCPM-V-4.7-1B et Liquid AI LFM3-1.7B ont été exécutés en parallèle sur les deux GPU RTX 5060 Ti disponibles, suivis de Spark-X2.6-4B, WebBrain-Compass-VLD-Tiny-v5 et LFM3-VLD-2B sur CUDA2. Les empreintes SHA-256 ont été vérifiées avant l'inférence.

## Ce que montrent les réponses

### Préférences d'appel d'outils et d'inspection

**Spark-X2.6-4B** et **LFM3-1.7B** ont atteint **100/100** de validité des appels d'outils structurés lors du routage de premier tour, démontrant une forte adhérence aux schémas de function calling d'OpenAI. **WebBrain-Compass-VLD-Tiny-v5** et **MiniCPM-V-4.7-1B** ont atteint **97/100**, répondant directement à trois requêtes conversationnelles sans invoquer d'outils inutiles, tandis que **LFM3-VLD-2B** a atteint **87/100**, résolvant 13 requêtes conversationnelles par du texte terminal direct.

Comme observé lors de tests antérieurs sur les modèles compacts, les petits modèles montrent un fort biais pour l'inspection de l'arbre face aux tâches de navigation web :

| Modèle | Référence exacte de premier tour (/100) | Appels d'arbre de premier tour (/100) | Anti-patterns de scénarios (/89) | Erreurs de transport / serveur | Limites de longueur de sortie |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.6-4B | 3 | 75 | 2 | 0 | 0 |
| LFM3-1.7B | 5 | 68 | 1 | 0 | 0 |
| MiniCPM-V-4.7-1B | 1 | 53 | 4 | 1 | 0 |
| webbrain-compass-vld-tiny-v5 | 8 | 50 | 8 | 1 | 0 |
| lfm3-vld-2b | 1 | 66 | 2 | 0 | 6 |

- **Spark-X2.6-4B** a appelé `get_accessibility_tree` sur 75/100 prompts de premier tour, en baisse par rapport à 78/100 sur Spark-X2.5-4B. Il a obtenu 11/89 correspondances strictes et 29/89 correspondances souples, égalant le score strict de son prédécesseur tout en montrant une solide résistance aux anti-patterns (seulement 2 verdicts d'anti-pattern).
- **LFM3-1.7B** a montré une nette amélioration par rapport à la génération LFM 2.5 : son score strict a bondi à **10/89** (contre 4/89 pour LFM2.5-2.6B), tandis que ses appels de navigation de premier tour ont atteint 27/100 avec un seul anti-pattern sur l'ensemble de la suite de scénarios. Avec une latence moyenne de 190 ms par étape sur RTX 5060 Ti, c'est le modèle le plus rapide du plateau.
- **MiniCPM-V-4.7-1B** a montré une plus grande diversité dans le choix initial des outils (appelant fetch_url, click, read_page et inspect_viewport) et a atteint **27/89 (30.3%)** de correspondance souple par famille d'outils, mais n'a obtenu que 2 correspondances strictes à cause de divergences d'arguments, avec 4 anti-patterns et 1 erreur de longueur de contexte.
- **WebBrain-Compass-VLD-Tiny-v5** a obtenu la **meilleure correspondance souple, 32/89 (36.0%)**, dépassant Spark-X2.6-4B (29/89) et MiniCPM-V-4.7-1B de base (27/89). Il a aussi mené tous les modèles sur la correspondance exacte de référence de premier tour avec **8/100**, tout en montrant la plus faible dépendance aux requêtes d'arbre (50/100). Ajusté spécifiquement pour l'ancrage GUI navigateur et le routage des décisions, il a produit 7 correspondances strictes de scénario (plus du triple des 2 de MiniCPM-V de base) et a privilégié la navigation directe, la saisie de formulaire (`type_ax`) et les clics plutôt que la requête passive de l'arbre.
- **LFM3-VLD-2B** a atteint la **meilleure correspondance souple à égalité, 32/89 (36.0%)**, égalant WebBrain-Compass-VLD-Tiny-v5. Ajusté avec la méthode Pegasus VLD sur le backbone hybride convolution/attention de Liquid AI, il a affiché un évitement des anti-patterns quasi parfait (seulement 2/89 sur toute la suite de scénarios) et 0 erreur, démontrant que l'ancrage décisionnel spécifique à la tâche élève sensiblement la capacité de routage compact de Liquid AI (de 19/89 à 32/89).

## Progression générationnelle : Spark, LFM, MiniCPM et WebBrain VLD

La comparaison des nouvelles versions avec leurs prédécesseurs directs dans le benchmark gelé de WebBrain révèle des améliorations architecturales notables :

1. **Spark-X2.6 contre Spark-X2.5** : Spark-X2.6-4B conserve une exécution stricte de premier plan (11/89) et une fidélité des appels structurés propre à 100 %, avec un biais d'inspection d'arbre réduit et un débit d'évaluation des prompts amélioré sur les cœurs tensoriels Ada/Blackwell modernes.
2. **Liquid AI LFM3 contre LFM2.5** : LFM3-1.7B plus que double le score strict de LFM2.5-2.6B (10/89 contre 4/89) tout en exigeant 35% de paramètres en moins et en tournant à près de 500 tokens/s de débit total dans llama.cpp.
3. **WebBrain-Compass-VLD-Tiny-v5 contre MiniCPM-V 4.7 de base** : bien qu'ils partagent la même architecture compacte de 1B et les mêmes poids Q4_K_M de 672MB, l'ajustement VLD aligné sur la tâche de WebBrain améliore radicalement la précision des outils : la correspondance stricte passe de 2/89 à 7/89 et la correspondance souple atteint 32/89.
4. **LFM3-VLD-2B contre LFM3-1.7B de base** : appliquer l'entraînement décisionnel VLD de WebBrain à l'architecture hybride 2B de Liquid AI augmente la correspondance souple des outils de +14.7 points de pourcentage (36.0% contre 21.3%), tout en conservant un profil d'exécution exceptionnellement propre (2 anti-patterns, 0 erreur). Les deux ajustements VLD de WebBrain sont désormais à égalité en tête parmi tous les modèles compacts évalués sur le routage par famille d'outils.

## Comparaison complète avec les modèles compacts historiques

Le tableau ci-dessous compile tous les modèles évalués sur le contrat Compact gelé de WebBrain, triés par score strict, puis par score souple :

| Modèle | Paramètres | Appels structurés de premier tour (/100) | Action exacte stricte (/89) | Correspondance souple par famille d'outils (/89) | Taux souple |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B reported | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| Spark-X2.5-4B | 4B | 96 | 11 | 30 | 33.7% |
| **Spark-X2.6-4B (nouveau Q4)** | 4B | 100 | 11 | 29 | 32.6% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **LFM3-1.7B (nouveau Q4)** | 1.7B | 100 | 10 | 19 | 21.3% |
| Spark-X2.5-1.7B | 1.7B | 99 | 9 | 37 | 41.6% |
| MiniCPM5-2B | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| **webbrain-compass-vld-tiny-v5 (nouveau Q4)** | 1B | 97 | 7 | 32 | 36.0% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 | 4 | 34 | 38.2% |
| **MiniCPM-V-4.7-1B (nouveau Q4)** | 1B | 97 | 2 | 27 | 30.3% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |
| **lfm3-vld-2b (nouveau Q4)** | 2B | 87 | 1 | 32 | 36.0% |

## Configuration matérielle et méthodologie

Les exécutions ont eu lieu en local sur Ubuntu 24.04 avec deux GPU **NVIDIA GeForce RTX 5060 Ti** (16GB de VRAM chacun). MiniCPM-V-4.7-1B a tourné sur CUDA2 (port 18080) et LFM3-1.7B sur CUDA1 (port 18081) simultanément, suivis de Spark-X2.6-4B, WebBrain-Compass-VLD-Tiny-v5 et LFM3-VLD-2B sur CUDA2.

Le backend de serving était la build b11960 de `llama.cpp` avec accélération CUDA, Flash Attention activé, graine d'échantillonnage 3407, température Act 0.15, température Ask 0.3, top-p 1, top-k 0, min-p 0 et pénalité de répétition 1. Les templates de chat Jinja natifs ont été utilisés, avec le raisonnement/la réflexion désactivés pour évaluer le routage central des agents.

| Modèle | Dépôt GGUF officiel | Révision épinglée | GGUF SHA-256 |
| --- | --- | --- | --- |
| Spark-X2.6-4B | [XHToken/Spark-X2.6-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF) | `0e8aa39a34063946ce07bbaaff392093b11b6829` | `91cb2811aebb47ac916aa619d27d4cdd7f4143106b7917accb8ead4cd7f5cbd9` |
| LFM3-1.7B | [LiquidAI/LFM3-1.7B-GGUF](https://huggingface.co/LiquidAI/LFM3-1.7B-GGUF) | `bad5729bba61d076fff20d2548e62526665af215` | `3793e1e6e2266919d6e015287221b41100175a98eddaba92e111aed3b05c93c4` |
| MiniCPM-V-4.7-1B | [openbmb/MiniCPM-V-4.7-1B-gguf](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) | `345adbfa02c4a4671e61b7c75502dc9bf24fa93d` | `f18f594747e5317ab490cff9c06339c9cfb89acbe2f02ebc48a4e167bc23576d` |
| webbrain-compass-vld-tiny-v5 | [webbrain-one/webbrain-compass-vld-tiny-v5-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-gguf) | `5e51ae116a813baa3b39763864e6a26e0ff36fb5` | `0c86a9d444fd65b241b5daacb2f8e877637d5d8f6f3645ebcb6eba250027a8f6` |
| lfm3-vld-2b | [webbrain-one/lfm3-vld-2b-gguf](https://huggingface.co/webbrain-one/lfm3-vld-2b-gguf) | `5b541a3b2a448a72a9ac9f9aea4b04787a7590c0` | `84e7ba7b57b38523e1f90c675f614dadf7ae87af19323f2e05f6914cf1296ddc` |

Téléchargez l'[ensemble complet des données de comparaison](/blog/spark-x26-lfm3-minicpm-v47-tool-routing/comparison.json). Les traces brutes par cas, les journaux et les audits de preuves sont stockés sous `test/llm/analysis/2026-10-29-spark-lfm-minicpm-compact/`.
