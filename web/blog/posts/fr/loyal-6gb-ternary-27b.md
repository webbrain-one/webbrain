---
title: >
  Loyal 6GB : un modèle ternaire de 27B en 6,16 Go pour les planificateurs locaux
slug: loyal-6gb-ternary-27b
sortOrder: -540
date: 2026-12-21
readTime: 6 min read
description: >
  Loyal AI a publié Loyal 6GB le 16 décembre 2026 : un modèle ternaire de 26,90B basé sur Qwen3.8-27B qui tient dans un seul fichier GGUF de 6,16 Go. Contexte complet de 262K, réflexion et appels d'outils — avec des benchmarks du fournisseur qui battent à la fois le modèle de base 16 bits et Ternary Bonsai 2.5.
excerpt: >
  Loyal 6GB condense un modèle de 27B basé sur Qwen3.8 dans un seul fichier de 6,16 Go avec des poids ternaires, en conservant toute la fenêtre de contexte de 262K ainsi que la réflexion et les appels d'outils. Les scores annoncés par le fournisseur devancent Ternary Bonsai 2.5 sur le suivi d'instructions et l'appel d'outils. Le bémol : il nécessite un build patché de llama.cpp, et aucun benchmark indépendant n'existe encore.
titleTag: >
  Loyal 6GB : un modèle ternaire de 27B en 6,16 Go - Blog WebBrain
ogTitle: >
  Loyal 6GB : un modèle ternaire de 27B en 6,16 Go pour les planificateurs locaux
ogDescription: >
  Le premier checkpoint de Loyal AI ternarise Qwen3.8-27B dans un GGUF de 6,16 Go tout en gardant intacts le contexte complet de 262K, la réflexion et les appels d'outils. Les benchmarks du fournisseur battent Bonsai 2.5 ; la vérification indépendante reste à venir.
twitterTitle: >
  Loyal 6GB : modèle ternaire 27B en 6,16 Go
twitterDescription: >
  Loyal AI a ternarisé Qwen3.8-27B dans un GGUF de 6,16 Go — contexte 262K, réflexion, appels d'outils. Les scores devancent Bonsai 2.5 ; pas encore de benchmarks indépendants.
keywords:
  - Loyal 6GB
  - ternary quantization
  - Qwen3.8-27B
  - local LLM
  - GGUF
  - tool calling
  - planner benchmark
tags:
  - Loyal AI
  - ternary quantization
  - local LLM
  - Qwen 3.8
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Loyal AI a publié [Loyal 6GB](https://huggingface.co/LoyalAI/loyal-6gb) sur Hugging Face le 16 décembre 2026, et le modèle grimpe depuis dans les classements de tendances — environ 265 000 téléchargements et 650 mentions « J'aime » en cinq jours. En bref : un modèle de 26,90B de paramètres basé sur Qwen3.8-27B, dont presque chaque poids est stocké sous forme de `-1`, `0` ou `+1`, empaqueté dans un unique fichier GGUF de 6,16 Go — 8,7 fois plus petit que le même modèle en 16 bits (53,8 Go). Il conserve toute la fenêtre de contexte de 262K, réfléchit avant de répondre et appelle des outils, et ses benchmarks rapportés par le fournisseur battent à la fois le modèle de base 16 bits et Ternary Bonsai 2.5 27B de Prism ML sur le suivi d'instructions et l'appel d'outils. Pour quiconque exécute un planificateur local sur un GPU de 16 Go, c'est le tout dernier challenger dans le créneau du ternaire 27B que nous suivons.

## Ce qu'est Loyal 6GB

Loyal 6GB est le premier checkpoint de [Loyal AI](https://loyal.ai/) (présentation du modèle sur loyal.ai/6gb), et la fiche précise explicitement qu'il s'agit d'un travail en cours : « Ceci est le premier checkpoint de Loyal 6GB. Nous continuons à l'entraîner. » Le positionnement vise l'IA locale d'assistant personnel — suivre les instructions, appeler les bons outils, mener une tâche à terme — avec un argument de confidentialité posé sans détour : ce que vous demandez reste sur votre machine.

Trois capacités comptent pour le travail d'agent, toutes présentes dans cet unique checkpoint :

- **Contexte complet de 262 144 tokens** — la compression ternaire ne réduit pas la fenêtre de contexte.
- **Réflexion activée par défaut** — la sortie de raisonnement peut être désactivée par requête avec `chat_template_kwargs: {"enable_thinking": false}`.
- **Appels d'outils** — appels de fonctions compatibles OpenAI via llama-server, avec une pénalité de présence recommandée de 1,5 pour les conversations riches en outils.

## Architecture : Qwen3.8-27B ternaire

La [fiche du modèle](https://huggingface.co/LoyalAI/loyal-6gb) décrit un Transformer dense de classe 27B bâti sur [Qwen3.8-27B](https://huggingface.co/Qwen/Qwen3.8-27B) (Apache 2.0), utilisant une « attention hybride linéaire et complète ». Le schéma ternaire contraint les poids du décodeur à `{-1, 0, +1}` ; le tableau des fichiers de la fiche donne la répartition exacte :

| Composant | Format | Taille |
| --- | --- | --- |
| Poids du décodeur | ternaire (TQ1_0) | 5,13 Go |
| Tête de sortie | Q3_K | 0,55 Go |
| Embeddings de tokens | Q2_K | 0,42 Go |
| **Fichier total** | `loyal-6gb.gguf` | **6,16 Go** (6 163 839 520 octets) |

Tout le modèle — poids, tokenizer et modèle de conversation — tient dans un seul fichier GGUF avec le SHA-256 `fd6c4ab8bad7bd626b70c14fe139818b2501c54ced96130672afc01aed8ec079` (publié dans `SHA256SUMS`). Comme les poids n'occupent que 6,16 Go à eux seuls, une carte de 16 Go conserve environ 9 Go de marge pour le cache KV — assez pour exécuter de longs contextes sans découper le modèle. La fiche indique que vous pouvez aussi l'exécuter uniquement sur CPU avec `--gpu-layers 0`.

## Environnement d'exécution : un llama.cpp patché est requis

C'est la principale réserve à l'adoption. Les poids ternaires sont stockés dans une **base tournée**, le fichier ne fonctionne donc pas sur llama.cpp standard. Vous devez compiler llama.cpp au commit épinglé `1f1e6cb26a478c772d8d1c1d456f62ecd1a3be6c` et appliquer le patch `runtime/llama-cpp-explicit-post.patch` du dépôt du modèle, puis lancer le serveur avec :

```bash
./build/bin/llama-server \
  --model loyal-6gb.gguf \
  --ctx-size 262144 \
  --gpu-layers 99 \
  --flash-attn on \
  --jinja \
  --reasoning-format deepseek \
  --temp 1.0 --top-p 0.95 --top-k 20 --min-p 0 \
  --presence-penalty 1.5
```

Cela expose une API compatible OpenAI sur `http://127.0.0.1:8080/v1`. La recette d'échantillonnage provient directement de la fiche ; la pénalité de présence dissuade le modèle d'altérer des noms ou du code qu'il doit répéter à l'identique, et peut être abaissée vers 0 lorsque cela se produit.

## Benchmarks : rapportés par le fournisseur, et solides

Tous les chiffres ci-dessous proviennent de Loyal AI, tirés de la fiche du modèle, face aux deux points de référence : Qwen3.8-27B en 16 bits complets et Ternary Bonsai 2.5 27B de Prism ML (l'autre modèle ternaire de 27B construit sur la même base) :

| Capacité | Benchmark | Qwen3.8-27B (16 bits) | Bonsai 2.5 27B | Loyal 6GB |
| --- | --- | ---: | ---: | ---: |
| Suivi d'instructions | IFEval | 91,3 | 90,8 | **91,8** |
| Suivi d'instructions (nouvelles règles) | IFBench | 71,0 | 71,0 | **75,9** |
| Résolution de problèmes utilisateur | τ²-bench | 80,6 | 82,0 | **82,4** |
| Appels d'outils | BFCL v3 | 71,2 | 72,6 | **76,2** |
| Outils et mémoire | BFCL v4 | 70,8 | 67,2 | **75,0** |
| Achèvement de tâches | τ³-bench | 72,8 | 73,9 | **84,2** |

Loyal 6GB domine les six lignes dans ces chiffres autodéclarés, dont un bond de 10,3 points sur Bonsai 2.5 en achèvement de tâches τ³-bench. Le détail BFCL v4 : AST hors ligne 84,4, en direct 78,2, détection de non-pertinence 77,9, mémoire 69,3 et multi-tours 53,0 — le score multi-tours est la cellule la plus faible et un bon point à tester avant de lui confier de longues sessions d'agent.

## Benchmarks indépendants : aucun pour l'instant

Le modèle a cinq jours, il n'existe donc **aucun benchmark tiers pour le moment** — chaque score ci-dessus est rapporté par le fournisseur. Nous le passerons dans notre banc d'essai figé pour planificateur de navigateur une fois le runtime patché vérifié de bout en bout, et nous mettrons à jour cet article avec des résultats comparables face à Bonsai 2.5 27B (que nous avons déjà mesuré dans notre comparatif GPU 16 Go) et à nos builds LingLoop.

## OpenRouter : non listé

Vérifié sur l'API des modèles OpenRouter le 21 décembre 2026 : Loyal 6GB **n'est pas listé sur OpenRouter**. Il s'agit d'une sortie orientée local avant tout — le téléchargement est le produit, et le fichier de 6,16 Go est conçu pour résider sur votre propre machine à côté de vos autres applications.

## Contexte WebBrain : le créneau ternaire 27B accueille un troisième nom

Notre couverture suit ce créneau de près : Ternary Bonsai 2/2.5 27B de Prism ML (~6 Go, même base Qwen3.8-27B) est devenu notre première recommandation de planificateur pour GPU 16 Go dans le [comparatif LFM 2.5 / Gemma 4 / Qwen 3.5](https://www.webbrain.one/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu), et [OpenBonsai](https://www.webbrain.one/blog/openbonsai-open-source-ternary-quantization) a ouvert la recette de ternarisation en open source. Loyal 6GB est le troisième concurrent sérieux sur le même modèle de base, avec deux différences qui comptent pour WebBrain :

1. **Il revendique de meilleurs scores d'appel d'outils que Bonsai 2.5** (BFCL v3/v4, τ-bench) — si des exécutions indépendantes confirment ne serait-ce que la moitié de cet écart, il devance sur le papier le candidat actuel au poste de premier planificateur.
2. **Le runtime est le point de friction.** Bonsai tourne sur le runtime de Prism ML ; Loyal exige un commit épinglé de llama.cpp plus un patch. La place de marché de modèles hors ligne de WebBrain devrait livrer ce build personnalisé avant que ce modèle devienne un candidat prêt à l'emploi — d'ici là, c'est un modèle à « surveiller et évaluer », pas une recommandation.

Du côté positif : 6,16 Go de poids laissent une marge confortable de cache KV sur RTX 5060 Ti 16 Go comme sur RTX 4060 Ti 16 Go, la réflexion et les appels d'outils sont intégrés nativement plutôt qu'affinés après coup, et Apache 2.0 garde la chaîne de licences propre (le modèle de base Qwen3.8-27B est aussi sous Apache 2.0).

Le laboratoire ne ralentit pas : [Pack-of-Pups](https://huggingface.co/LoyalAI/Pack-of-Pups), un fine-tuning de Qwen4-35B-A3B sous Apache 2.0, est arrivé un jour après Loyal 6GB et figure déjà dans les tendances. À suivre — mais c'est Loyal 6GB qui change la discussion sur les planificateurs pour GPU 16 Go.

## Réserves

- **Premier checkpoint, toujours en entraînement** — la fiche le dit explicitement ; attendez-vous à ce que les chiffres évoluent.
- **Benchmarks fournisseur uniquement** — rien d'indépendant encore ; traitez le tableau comme une affirmation du fournisseur tant que nous ne l'avons pas mesuré.
- **llama.cpp patché requis** — pas encore de prise en charge dans le runtime standard ; cela bloque l'usage immédiat dans la plupart des piles locales.
- **L'appel d'outils multi-tours (53,0 sur BFCL v4)** est le point le plus fragile dans les propres chiffres de la fiche.
