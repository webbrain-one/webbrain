---
title: >
  Nemotron 3.5 Decision 8B : le modèle de décision ouvert de NVIDIA pour le filtrage d'agents
slug: nemotron-3-5-decision-8b-architecture
sortOrder: -530
date: 2026-12-20
readTime: 8 min read
description: >
  NVIDIA a publié Nemotron 3.5 Decision 8B le 15 décembre 2026 : un modèle de décision dense de 8,49B à attention bidirectionnelle qui renvoie des choix JSON, des probabilités et des scores au lieu de texte. Les GGUF officiels de ggml-org commencent à 5,77 Go, et des scores indépendants du Decision Index le placent en lice pour le routage local d'agents.
excerpt: >
  Nemotron 3.5 Decision 8B n'est pas un modèle de chat. Il lit un état accompagné de questions et renvoie des décisions JSON structurées en une seule passe avant — des sorties à choix, booléennes et de score avec vecteurs de probabilités. Bâti sur Ministral 3 avec une attention bidirectionnelle, il est distribué sous OpenMDW-1.1 avec des quantifications GGUF officielles dès 5,77 Go, ce qui en fait un candidat de porte locale pour le routage d'outils et la revue d'actions à la manière de WebBrain.
titleTag: >
  Couverture d'architecture Nemotron 3.5 Decision 8B - Blog WebBrain
ogTitle: >
  Nemotron 3.5 Decision 8B : un modèle de décision ouvert pour le filtrage d'agents
ogDescription: >
  Architecture, dispositions d'attention, tailles de quantification et scores indépendants du Decision Index pour le modèle de décision à poids ouverts de 8,49B de NVIDIA.
twitterTitle: >
  Nemotron 3.5 Decision 8B : modèle de décision ouvert, GGUF de 5,77 Go
twitterDescription: >
  Base dense Ministral 3 de 8,49B, attention bidirectionnelle, décisions JSON au lieu de texte. GGUF officiels, AA Decision Index 66.
keywords:
  - Nemotron 3.5 Decision
  - NVIDIA
  - decision model
  - agent gating
  - model routing
  - tool selection
  - bidirectional attention
  - Ministral 3
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

NVIDIA a publié [Nemotron 3.5 Decision 8B](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) sur Hugging Face le 15 décembre 2026, et il grimpe depuis dans les classements de tendances. En bref : ce n'est pas un modèle de chat. C'est un **modèle de décision** à poids ouverts — vous lui fournissez un état plus un ensemble de questions nommées, et il répond par du JSON structuré (choix, probabilités, scores) en une seule passe avant, sans génération de texte ni streaming. Cela en fait un outil différent des LLM planificateurs que nous évaluons habituellement, et un compagnon potentiellement utile pour le filtrage d'agents, le routage de modèles et la sélection d'outils dans des systèmes comme WebBrain.

## Ce que fait réellement un modèle de décision

La [fiche du modèle](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) décrit précisément le format de requête : une charge utile JSON contenant un `state` (les preuves) et une ou plusieurs `questions` nommées. Trois types de questions sont pris en charge :

- **`choice`** — sélectionne une option parmi jusqu'à 256 candidates ; renvoie l'option retenue, un vecteur unidimensionnel de probabilités par option et une valeur de confiance.
- **`noul`** (booléen) — renvoie une probabilité scalaire de vérité.
- **`score`** — échelle ordonnée ; renvoie un indice de niveau attendu, des probabilités par niveau et une légende.

Le déploiement visé par NVIDIA est un « système de modèles » : le modèle de décision gère les décisions fréquentes et bornées d'un flux d'agent — triage, routage, approbation — et transmet les cas complexes à un modèle plus grand ou à un humain. La fiche liste trois usages concrets : **routage de modèles** (classifier les requêtes et choisir parmi les modèles fournis, associable à [NVIDIA NeMo Switchyard](https://nvidia-nemo.github.io/Switchyard/routing_algorithms/composite_routing/#decision-model-classifier) comme classificateur de routage), **sélection d'outils et de compétences** (choisir l'outil ou la prochaine action parmi des options définies par l'application) et **contrôles de sécurité/politique** (analyser les prompts entrants pour détecter les tentatives d'injection et examiner les appels d'outils proposés avant leur exécution).

Une réserve que la fiche énonce clairement : les valeurs de confiance renvoyées **ne sont pas des probabilités calibrées d'exactitude**. Traitez-les comme des signaux de routage, pas comme des garanties.

## Architecture : Ministral 3, dense, bidirectionnel

D'après [config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json) et la fiche du modèle :

| Propriété | Valeur |
| --- | --- |
| Paramètres totaux | 8,49B (dense, pas MoE) |
| Architecture | `NemotronForDecision`, `model_type: ministral3` — Transformer dense Ministral 3 |
| Couches / taille cachée | 34 couches, 4096 cachée, 14336 intermédiaire (SwiGLU) |
| Attention | 32 têtes de requête, 8 têtes KV (GQA), head_dim 128 |
| Causalité | `is_causal: false` — l'attention est **entièrement bidirectionnelle** au sein de chaque lecture |
| Cache KV | `use_cache: false` — une passe avant par lecture, pas de décodage autorégressif |
| Encodage de position | YaRN RoPE (`rope_theta` 5 000 000, facteur 16, mis à l'échelle depuis une position max d'origine de 16K) |
| Longueur maximale de lecture | 131 072 tokens (128K) par lecture du modèle — état, instructions, options et tokens de gabarit comptent tous |
| Vocabulaire | 131 072 tokens |
| Checkpoint de base | [Nemotron-Labs-Diffusion-8B](https://huggingface.co/nvidia/Nemotron-Labs-Diffusion-8B), développé à partir de Ministral-3-8B-Instruct-2512-BF16 (Apache 2.0) |

Deux détails architecturaux méritent qu'on s'y arrête. Premièrement, l'attention bidirectionnelle (`is_causal: false`) est ce qui le distingue d'un LM causal standard : chaque token d'une lecture prête attention à tous les autres tokens, ce qui convient aux tâches de notation en une passe mais l'exclut comme modèle de chat génératif. Deuxièmement, `use_cache: false` signifie qu'il n'y a pas de cache KV à accumuler — chaque question est évaluée dans sa propre passe avant (ou une passe partagée en mode débit), la mémoire ne croît donc pas comme avec de longs contextes conversationnels.

Le checkpoint prend en charge **deux dispositions d'attention**, configurables par requête :

- **Mode précision** (par défaut, `state_sees_own_question`) : chaque lecture associe l'état partagé à exactement une question. Sémantique la plus propre, une lecture par question.
- **Mode débit** (`state_sees_no_questions`) : l'état et plusieurs blocs de questions partagent une seule lecture ; l'état n'accorde d'attention qu'à lui-même, chaque question prête attention à l'état et à son propre bloc. Cela amortit le traitement de l'état entre les questions sur de longues entrées, mais NVIDIA note que les prédictions peuvent changer et que la précision peut baisser — comparez les deux sur votre charge de travail.

Limites strictes dans la configuration du checkpoint : jusqu'à 256 options candidates par question `choice`/`score`, 1 024 options au total entre les questions d'une lecture à état partagé, et 512 questions par requête. Les moteurs de service peuvent imposer des plafonds plus bas — le serveur HTTP Transformers limite les questions `choice`/`score` à 26 options et 64 questions par requête, et les exemples vLLM/SGLang fonctionnent avec un contexte de 32K.

## Licence : OpenMDW-1.1, usage commercial autorisé

Les poids sont publiés sous l'[OpenMDW License Agreement v1.1](https://github.com/OpenMDW/OpenMDW/blob/main/1.1/LICENSE.OpenMDW-1.1), et la fiche indique que le modèle est « prêt pour un usage commercial ou non commercial ». Le checkpoint amont Ministral-3-8B-Instruct dont il dérive est sous Apache 2.0, la chaîne de licences est donc propre. C'est une différence notable par rapport à de nombreuses sorties de NVIDIA soumises à des conditions de recherche plus strictes.

## Tailles de quantification : GGUF officiels dès 5,77 Go

Le [dépôt GGUF de ggml-org](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF) propose quatre précisions (tailles de fichiers vérifiées sur l'arborescence du dépôt) :

| Quantification | Taille |
| --- | --- |
| BF16 | 16,99 Go |
| Q8_0 | 9,03 Go |
| NVFP4 | 6,60 Go |
| Q4_K_M | 5,77 Go |

Le [checkpoint safetensors NVFP4](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4) pèse 7,09 Go. Des quantifications communautaires existent aussi : builds MLX 4 bits/8 bits, une variante FP8 et plusieurs conversions GGUF de la communauté.

Pour un budget de 16 Go de VRAM — la catégorie RTX 5060 Ti / 4060 Ti — le GGUF Q4_K_M à 5,77 Go laisse une marge confortable même avec une longue fenêtre de contexte, et Q8_0 à 9,03 Go tient encore. Les poids BF16 demandent environ 17 Go plus la surcharge, ce qui ne tient que sur des cartes de 24 Go+ ou un appareil de 32 Go comme l'Intel Arc Pro B70. Les runtimes officiels (Transformers 5.23.0+, SGLang, vLLM) ciblent les GPU NVIDIA Ampere et plus récents (capacité de calcul 8.0+) ; pour le matériel non NVIDIA, le GGUF officiel de ggml-org fait de la voie llama.cpp l'option pratique.

## Benchmarks indépendants : les scores du Decision Index existent déjà

Contrairement à beaucoup de sorties récentes, ce modèle a déjà été évalué par des tiers. Les deux index ont mesuré le **checkpoint NVFP4 en mode débit** :

- [Artificial Analysis Decision Index v2.1](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index) : **66** au global (point de terminaison hébergé sur DeepInfra). Scores par composant : When2Call 95, EvalSafe-O*NET-AA 83, AA-Symmetry 75, AA-Paperclip 58, AA-Omniscience-Decision v1.1 57, HLE-MultiChoice v1.1 48.
- [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html) (mainteneurs du classement Hugging Face, évalué sur 1× RTX PRO 6000) : **56,53** score complet, **70,61** sur l'index public.

Dans l'index public de 37 benchmarks (tel que rapporté sur la fiche du modèle), les résultats remarquables liés aux outils incluent : BFCL 98,05 en exactitude exacte par cas, API-Bank 92,32, When2Call 91,48, PhishNChips 98,80, CLINC150+OOS 96,68 — tandis que les tâches de connaissances sont plus modestes (MMLU-Pro 66,80, GPQA Diamond 46,43, HLE 13,17). Ce profil correspond à l'objectif de conception : solide sur des décisions bornées et structurées ; faible sur les connaissances ouvertes. Nous n'avons pas encore exécuté notre propre benchmark de planificateur WebBrain dessus, prenez donc ces chiffres comme des valeurs rapportées par le fournisseur et les classements.

## Adéquation avec WebBrain : une porte, pas le planificateur

Pour la pile d'agent de navigateur de WebBrain, le rôle naturel n'est **pas** de remplacer le LLM planificateur — il ne génère aucun texte et ne peut donc pas rédiger de séquences d'appels d'outils. Sa place est celle d'une couche compagnon locale et rapide :

1. **Filtrage d'outils et d'actions** — avant que l'action proposée par le planificateur ne s'exécute, un modèle de décision Q4_K_M sur un GPU local peut la noter (autoriser / bloquer / réviser) selon des critères définis par l'application. Les scores BFCL et API-Bank ci-dessus suggèrent que c'est précisément le type de jugement borné pour lequel il a été post-entraîné.
2. **Routage de modèles** — classifier les tâches entrantes et envoyer les plus simples vers un petit modèle local tout en réservant le grand planificateur aux étapes complexes. C'est le schéma que NVIDIA documente lui-même avec NeMo Switchyard, et il rejoint les comparatifs de routage que nous publions déjà (voir notre [tableau comparatif des modèles compacts de routage d'outils](/blog/compact-tool-routing-models-compared/)).
3. **Triage et escalade** — les sorties de probabilité (type `noul`) offrent un seuil réglable pour savoir quand escalader vers un modèle plus grand ou un humain.

Le déploiement est couvert par le guide officiel : une [intégration SGLang](https://docs.sglang.io/cookbook/autoregressive/NVIDIA/Nemotron3.5-Decision) expose les points de terminaison `/v1/systemone` et `/v1/decisions`, vLLM est pris en charge, et NVIDIA publie une [recette d'affinage avec NeMo AutoModel](https://docs.nvidia.com/nemo/automodel/recipes-e2e-examples/nemotron-3-5-decision) pour le post-entraînement sur vos propres exemples de décision — il existe même un [article de blog NVIDIA sur son affinage pour le passage de relais entre modèles dans les agents](https://huggingface.co/blog/nvidia/nemotron-decide-handoff).

**Statut OpenRouter :** non listé. Nous avons vérifié directement l'[API des modèles OpenRouter](https://openrouter.ai/api/v1/models) — d'autres variantes Nemotron 3.5 (Lightning, Super VL) y sont hébergées, mais pas Decision 8B, qui n'est donc pour l'instant disponible qu'en auto-hébergement.

## En conclusion

Nemotron 3.5 Decision 8B est un modèle de décision bien spécifié, sous licence propre (OpenMDW-1.1), utilisable commercialement, doté d'une attention bidirectionnelle sur une base dense Ministral 3, de lectures jusqu'à 128K, de GGUF officiels descendant à 5,77 Go et d'évaluations tierces Decision Index déjà publiées. Il ne remplacera pas le planificateur de WebBrain, mais comme porte locale pour la revue d'appels d'outils et le routage de modèles, c'est l'un des composants de « système de modèles » les plus concrets sortis de chez NVIDIA cette année. Si vous utilisez une carte de 16 Go, le build Q4_K_M est le premier essai tout indiqué.

*Sources : [fiche modèle HF (BF16)](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16), [config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json), [dépôt NVFP4](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4), [dépôt GGUF ggml-org](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF), [API modèles OpenRouter](https://openrouter.ai/api/v1/models), [Artificial Analysis Decision Index](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index), [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html). Toutes les tailles de fichiers et valeurs de configuration vérifiées le 20 décembre 2026. Généré par le cron de veille modèles.*
