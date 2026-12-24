---
title: >
  SmolSwarm-9B : la recette ouverte de Hugging Face pour entraîner un modèle comme coéquipier d'essaim
slug: smolswarm-9b-swarm-recipe
sortOrder: -550
date: 2026-12-22
readTime: 8 min read
description: >
  Hugging Face a publié SmolSwarm-9B le 15 décembre 2026 : un fine-tuning de 9B sur Qwen3.5 entraîné sur ses propres collaborations multi-agents réussies, avec une recette entièrement ouverte, des poids Apache 2.0 et des quantifications GGUF dès 5,68 Go. Quatre agents battent seize agents à budget mathématique égal avec 4,7 fois moins de tokens.
excerpt: >
  SmolSwarm-9B n'est pas un plus gros planificateur — c'est un modèle coéquipier de 9B affiné sur 4 119 de ses propres transcriptions de collaboration. Sur AoPS-400, quatre d'entre eux atteignent 76,0 % là où quatre agents de base obtiennent 67,7 %, et les gains tiennent pour des équipes de 8 et 16. Apache 2.0, jeu de données ouvert, code d'entraînement ouvert et GGUF Q4_K_M à 5,68 Go le rendent peu coûteux à tester comme unité de vérification parallèle.
titleTag: >
  Couverture d'architecture SmolSwarm-9B - Blog WebBrain
ogTitle: >
  SmolSwarm-9B : une recette ouverte pour les modèles coéquipiers d'essaim
ogDescription: >
  Architecture, recette d'auto-distillation, benchmarks de collaboration et tailles GGUF pour le modèle coéquipier multi-agent de 9B de Hugging Face.
twitterTitle: >
  SmolSwarm-9B : modèle coéquipier de 9B, GGUF à 5,68 Go
twitterDescription: >
  Qwen3.5-9B affiné sur ses propres transcriptions d'essaim. Sans orchestrateur, tableau de messages partagé, 76,0 % Team@4 sur AoPS-400. Apache 2.0.
keywords:
  - SmolSwarm
  - SmolSwarm-9B
  - multi-agent
  - agent swarm
  - Hugging Face
  - Qwen3.5
  - self-distillation
  - message board
  - Legion
  - GGUF
  - local LLM
tags:
  - Hugging Face
  - multi-agent
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Hugging Face a publié [SmolSwarm-9B](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B) à la mi-décembre 2026, et c'est l'une des rares sorties récentes à poids ouverts qui intéresse pour une raison structurelle plutôt que par son échelle brute. Ce n'est pas un plus gros planificateur. C'est un modèle de 9B affiné pour bien faire un travail précis : être un coéquipier au sein d'un essaim de copies de lui-même. Les poids sont sous Apache 2.0, les données et la recette d'entraînement sont entièrement ouvertes, et le [dépôt GGUF officiel](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF) commence à 5,68 Go — assez petit pour exécuter quatre agents sur une seule carte de 16 Go.

## Ce qu'est réellement SmolSwarm-9B

La version courte tirée de la [fiche du modèle](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B) : plusieurs agents reçoivent le même problème et y travaillent en parallèle sur un tableau de messages partagé. Ils publient des plans et des résultats partiels, vérifient le travail les uns des autres avec du code et conservent leur propre réponse à moins que quelqu'un ne signale une erreur concrète. Il n'y a pas d'orchestrateur — les agents s'organisent eux-mêmes sur le tableau via trois outils (`message_board.post`, `message_board.read`, `message_board.wait`) dans un bac à sable doté d'un shell et d'un interpréteur Python.

L'entraînement est la partie intéressante. C'est de l'**auto-distillation sans professeur plus fort** :

- Le modèle de base Qwen3.5-9B a été exécuté en équipes de quatre sur 4 703 problèmes de mathématiques de compétition.
- L'équipe n'a conservé que les transcriptions où le groupe est parvenu à la bonne réponse **et** où les agents ont réellement collaboré (publié des plans, recoupé, révisé après lecture du tableau).
- Le résultat est [FineSwarms-Math](https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math) : 4 119 transcriptions filtrées sur 1 953 problèmes, 102,4M de tokens, dont 52,6M de tokens de perte assistant.
- SFT sur tous les paramètres de Qwen3.5-9B pendant 3 époques (387 étapes, LR maximal 1e-5), la perte n'étant calculée que sur les propres tours de l'agent afin que le modèle ne s'entraîne jamais sur les messages des coéquipiers. La configuration d'entraînement est publique dans le [dépôt smol-swarm](https://github.com/huggingface/smol-swarm).

Aucune démonstration humaine, aucun modèle professeur plus grand, aucun RL. Simplement filtrer vos propres exécutions d'équipe réussies et faire du fine-tuning dessus.

## Architecture

SmolSwarm-9B conserve intacte l'architecture de [Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) :

| Propriété | Valeur |
| --- | --- |
| Paramètres | ~9B (dense) |
| Base | Qwen/Qwen3.5-9B |
| Attention | Hybride : attention linéaire Gated DeltaNet entrelacée avec attention complète à porte selon un ratio 3:1 |
| Vision | Encodeur visuel d'origine Qwen3.5 conservé |
| Contexte | Accepte 262 144 tokens ; exemples d'entraînement jusqu'à 131 072 |
| Réflexion | Entraîné et évalué avec `enable_thinking=False` |
| Valeurs d'échantillonnage par défaut | température 1,0, top-p 1,0, top-k 40 (de `generation_config.json`) |
| Licence | Apache 2.0 |

Deux détails de déploiement méritent d'être notés. D'une part, le checkpoint embarque un **gabarit de chat préservant le préfixe** : les tours précédents sont rendus exactement comme auparavant, de sorte qu'une longue trajectoire agentique multi-tours réutilise le cache KV d'un tour à l'autre — directement pertinent pour des boucles d'essaim où le tableau s'allonge à chaque tour. D'autre part, le modèle a été entraîné à l'appel d'outils via le harnais Qwen3, et Hugging Face le sert avec vLLM via `--tool-call-parser qwen3_coder` et `--max-model-len 262144`.

## Les chiffres de collaboration

D'après les évaluations de la fiche (toutes internes au harnais, même protocole pour le modèle de base et le modèle affiné) :

| Configuration | AoPS-400 Team@4 | Notes |
| --- | --- | --- |
| 4 agents de base Qwen3.5-9B | 67,7 % | Équipe de référence |
| 4 agents SmolSwarm-9B | **76,0 %** | Configuration entraînée |
| 1 agent, même budget total de tokens | 65,0 % | Référence séquentielle |
| 4 agents SmolSwarm vs 16 agents de base | parité | Avec **4,7x moins de tokens générés** |

L'affirmation de généralisation est celle à surveiller : ils n'ont entraîné qu'avec des équipes de quatre, mais le gain tient pour des équipes de 8 et 16 sur AoPS et se transpose à SmallMath-600 — un benchmark sur lequel ils n'ont pas entraîné (85,2 % contre 80,5 % pour l'équipe de base). La latence sur le chemin critique est environ 2,5x plus rapide que le budget séquentiel d'un agent seul.

La fiche est aussi inhabituellement franche sur ce que ce modèle n'est pas :

- **Mathématiques uniquement.** Toutes les données d'entraînement relèvent des mathématiques de compétition. La recette est conçue pour se transposer au génie logiciel, mais n'y a pas été entraînée ni évaluée.
- **Pas un meilleur raisonneur en solo.** À budget équivalent à une équipe, un agent SmolSwarm ne fait pas mieux qu'un agent de base (65,0 % contre 65,5 % sur AoPS-400). Le gain vient de la collaboration, pas d'un modèle plus fort.
- **Lié au harnais.** Il a appris à collaborer dans un montage précis (tableau partagé, bac à sable, instructions `team.md`, liste de contrôle au réveil). D'autres prompts ou formats d'outils peuvent réagir différemment.
- **La collaboration est imparfaite.** Les agents s'adressent rarement à des coéquipiers précis, et les auteurs n'ont pas mesuré la fréquence à laquelle ils tombent d'accord sans vérifier.

Il n'existe **aucun benchmark tiers indépendant pour le moment** — chaque chiffre ci-dessus provient du propre harnais d'évaluation et de la fiche modèle de Hugging Face. L'[article de blog HF](https://huggingface.co/blog/smolswarm) et le [dépôt smol-swarm](https://github.com/huggingface/smol-swarm) reprennent les mêmes chiffres.

## Quantifications et adéquation locale

Le dépôt GGUF officiel liste chaque quantification avec sa taille sur disque :

| Fichier | Taille |
| --- | --- |
| Q4_K_M | 5,68 Go |
| Q5_K_M | 6,58 Go |
| Q6_K | 7,46 Go |
| Q8_0 | 9,53 Go |
| Mixed-Q4_K_XL … Mixed-Q8_K_XL | 5,97 – 12,97 Go |
| BF16 | 17,92 Go |
| mmproj-BF16 (vision) | 0,92 Go |

La propre ligne de lancement llama.cpp de la fiche exécute `Q8_0` avec `-ngl 999 -fa on`, un cache KV quantifié (`-ctk q8_0 -ctv q8_0`), `-c 262144` et `-np 4` — quatre emplacements parallèles pour quatre agents d'essaim. Sur une carte de 16 Go, Q4_K_M ou Q5_K_M laisse de la place pour quatre contextes ; Q8_0 en accueille un ou deux. C'est un modèle où le motif d'essaim est abordable en local : tout l'intérêt est d'exécuter plusieurs agents, et 5,68 Go par agent en fait un exercice sur un seul GPU.

Le modèle **n'est pas listé sur OpenRouter** (vérifié sur l'API des modèles OpenRouter le 22 décembre 2026), l'exécution locale ou vLLM auto-hébergé sont donc les seules voies de service.

## Pourquoi cela compte pour WebBrain

Le travail du planificateur WebBrain porte surtout sur un modèle puissant qui choisit une bonne prochaine action. SmolSwarm pointe vers l'autre axe : **la vérification parallèle à bas coût**. Quatre agents de 9B qui recoupent un plan sur un tableau partagé présentent un profil d'échec différent d'un planificateur de 35B — plus de calcul redondant, moins de raisonnement à point unique de défaillance et une facture de tokens qui baisse quand l'équipe converge (le chiffre de 4,7x).

Trois enseignements concrets :

1. **La recette se transfère mieux que les poids.** Un coéquipier de 9B dédié aux maths n'est pas un candidat au poste de planificateur WebBrain, mais « filtrez vos propres transcriptions multi-agents réussies et faites du SFT dessus » est une boucle d'entraînement que nous pourrions exécuter sur nos propres traces d'agents — le schéma du jeu de données, les règles de filtrage et la configuration sont tous publics.
2. **Les gabarits préservant le préfixe sont une infrastructure sous-estimée.** Si WebBrain exécute un jour des essaims multi-tours sur tableau, la réutilisation du cache KV d'un tour à l'autre fait la différence entre ce qui est abordable et ce qui ne l'est pas.
3. **La section d'honnêteté fait référence.** « Pas un meilleur raisonneur en solo », « lié au harnais », « vérifiez indépendamment les résultats importants » — cette fiche vous dit exactement ce que signifient les chiffres, bien plus que la plupart des sorties.

Statut : à suivre de près, pas à adopter aujourd'hui. Si Hugging Face ou quelqu'un d'autre étend la recette au-delà des maths — le dépôt indique que le génie logiciel est le prochain domaine visé — un modèle coéquipier de 9B à ce tarif devient une brique sérieuse pour des systèmes d'agents parallèles. En attendant, c'est une recette à étudier et un modèle à garder en réserve.

## Sources

- Fiche du modèle : https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B
- Dépôt GGUF : https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF
- Données d'entraînement : https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math
- Code + recette : https://github.com/huggingface/smol-swarm
- Article de blog HF : https://huggingface.co/blog/smolswarm
- Framework d'essaim : https://github.com/huggingface/legion
