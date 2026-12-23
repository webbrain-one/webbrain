---
title: >
  Nanbeige 4.2 3B frappe au-dessus de son gabarit, mais Qwen 3.5 9B remporte toujours notre test figé de planificateur
slug: nanbeige-42-3b-bf16-planner-benchmark
sortOrder: -110
date: 2026-07-22
readTime: 8 min read
description: >
  Nous avons testé Nanbeige4.2-3B en BF16 sur une RTX 5090. Ses benchmarks officiels d'agents dépassent Qwen 3.5 9B et Gemma 4 12B, mais la relecture figée du planificateur de navigateur de WebBrain n'a pas reproduit cet avantage.
excerpt: >
  Nanbeige 4.2 3B a produit 90 appels analysés, atteint 67% d'alignement avec Sonnet et livré une médiane de 1.49s par requête individuelle. C'est impressionnant pour 4B de paramètres totaux, mais inférieur à Qwen 3.5 9B et Gemma 4 E4B dans notre test de première action.
titleTag: >
  Benchmark du planificateur WebBrain de Nanbeige 4.2 3B BF16 - Blog WebBrain
ogTitle: >
  Nanbeige 4.2 3B est solide pour sa taille, mais ne bat pas Qwen 3.5 9B ici
ogDescription: >
  Le nouveau modèle de 4B au total / 3B hors embeddings revendique des victoires sur Qwen 3.5 9B et Gemma 4 12B. Notre test figé d'agent de navigateur trouve un résultat plus modeste, mais utile.
twitterTitle: >
  Benchmark du planificateur de navigateur de Nanbeige 4.2 3B BF16
twitterDescription: >
  90 appels analysés, 67% d'alignement Sonnet, 11 actions exactes et une médiane de 1.49s en c=1. Excellente efficacité de taille ; aucun renversement face à Qwen 3.5 9B dans WebBrain.
keywords:
  - WebBrain
  - Nanbeige
  - Nanbeige 4.2 3B
  - Qwen 3.5 9B
  - Gemma 4 12B
  - Gemma 4 E4B
  - vLLM
  - BF16
  - local LLM
  - browser agent
  - tool calling
tags:
  - Nanbeige
  - Qwen 3.5 9B
  - Gemma 4 12B
  - Gemma 4 E4B
lede: >
  **Nanbeige4.2-3B** porte l'une des affirmations de petit modèle les plus audaces que nous ayons vues récemment. Sa fiche officielle rapporte des victoires sur Qwen 3.5 9B, Gemma 4 12B et Gemma 4 E4B sur une longue liste de benchmarks d'agents et de raisonnement. La dénomination est légèrement confuse mais défendable : il compte environ 4B de paramètres totaux et 3B de paramètres hors embeddings. Nous avons chargé le checkpoint BF16 complet sur une RTX 5090 et exécuté le benchmark figé de WebBrain sur 100 cas de premier outil. Il est réellement capable pour sa taille, très facile à analyser et raisonnablement rapide en usage mono-requête. Il n'a pas reproduit le classement revendiqué ici : la propre exécution en c=1 a atteint 67% d'alignement des noms d'outils avec Claude Sonnet 4.6, derrière Qwen 3.5 9B à 70% et Gemma 4 E4B à 68%, tandis que les scores stricts exacts et d'outil idéal restaient aussi derrière les trois modèles de comparaison.
---

## Pourquoi les chiffres officiels sont enthousiasmants

[La fiche officielle du modèle Nanbeige](https://huggingface.co/Nanbeige/Nanbeige4.2-3B) décrit 4.2-3B comme un modèle agentique compact construit autour d'un **Looped Transformer**. L'architecture fait passer les états cachés à travers des couches de transformer réutilisées, visant à augmenter la capacité effective sans ajouter une autre pile conventionnelle de paramètres.

C'est pourquoi "3B" et "4B" apparaissent tous deux autour du même checkpoint :

| Définition de la taille | Nanbeige 4.2 |
| --- | ---: |
| Paramètres totaux | 4B |
| Paramètres hors embeddings | 3B |

La comparaison phare n'a rien de subtil. Dans le tableau de l'équipe, Nanbeige 4.2 3B bat les trois modèles de comparaison plus gros sur la plupart des lignes d'agents :

| Benchmark officiel | Nanbeige 4.2 3B | Qwen 3.5 9B | Gemma 4 12B | Gemma 4 E4B |
| --- | ---: | ---: | ---: | ---: |
| GDPval rubrics | 74.3 | 61.9 | 68.5 | 31.5 |
| Pinch-Bench V2 | 74.7 | 68.2 | 53.8 | 33.3 |
| Claw-Gym | 65.0 | 56.1 | 40.8 | 16.4 |
| MCP-Atlas | 57.8 | 47.4 | 30.5 | 15.0 |
| SWE-Bench Verified | 63.6 | 53.1 | 44.2 | 14.0 |
| Terminal-Bench 2.0 | 44.1 | 29.2 | 21.1 | 12.4 |

Ce sont exactement les résultats qui ont motivé ce test. Un modèle local de 4B au total battant Qwen à 10B au total et Gemma 12B serait un résultat d'efficacité significatif, surtout pour les agents personnels.

Les notes méthodologiques comptent, toutefois. Nanbeige indique que toutes ses évaluations utilisent le mode de raisonnement avec `preserve_thinking=true`. Plusieurs lignes d'agents utilisent le scaffold de l'équipe elle-même ; le démarrage rapide recommande `temperature=1.0`, jusqu'à 65,536 nouveaux tokens pour les tâches d'outils, le raisonnement préservé dans les agents multi-tours et `tool_call_format="xml"` pour de meilleures performances d'appel d'outils.

La relecture figée de WebBrain pose une question différente et délibérément plus étroite : étant donné une consigne de navigateur, le même prompt système et les mêmes 41 outils, quelle est la **première action** du modèle ?

## Ce que nous avons exécuté

Le point de terminaison vLLM local a rapporté :

```text
model id: nanbeige4.2-3b
root: Nanbeige/Nanbeige4.2-3B
dtype: bfloat16
max model length: 32768
max sequences: 16
max batched tokens: 8192
tool parser: nanbeige
reasoning parser: nanbeige
GPU: NVIDIA GeForce RTX 5090, 32 GB
```

Le serveur réservait environ 30 GB de la 5090 parce que `gpu-memory-utilization` était réglé sur 0.93. Ce n'est **pas** la taille des poids. vLLM pré-alloue la majeure partie de la VRAM disponible pour les poids, le cache KV et les tampons d'exécution même lorsque l'utilisation du GPU est de 0%.

Nous avons laissé le harness figé historique inchangé :

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model nanbeige4.2-3b \
  --tag 2026-07-22-nanbeige42-3b-bf16-c1 \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Cela épingle le prompt WebBrain de Claude Sonnet 4.6 du 23 mai, son schéma de 41 outils et le hash système `5c4fac1387025050`. Il envoie des outils structurés natifs de style OpenAI, utilise la température fixe de 0.15 du mode Act et autorise 4,096 tokens de sortie. Nous n'avons pas forcé le format de compatibilité XML de Nanbeige ni ajouté `preserve_thinking=true` au template.

C'est la bonne configuration pour notre comparaison historique de première action. Ce n'est pas une reproduction de la recette de benchmark propre à Nanbeige.

## Le résultat propre en requête unique

| Métrique | Nanbeige 4.2 3B BF16, c=1 |
| --- | ---: |
| Cas terminés | 100/100 |
| Erreurs de transport | 0 |
| Appels analysés | 90/100 |
| Noms d'outils valides | 89/100 |
| Correspondance exacte du premier appel | 11/100 |
| Correspondance d'outil idéal | 30/100 |
| Correspondance Sonnet, tous cas | 67/100 |
| Correspondance Sonnet quand Sonnet utilisait un outil | 62/92 (67.4%) |
| Latence moyenne | 2.07s |
| Latence médiane | 1.49s |
| Latence p95 | 5.38s |
| Cas le plus lent | 11.11s |
| Temps mural du benchmark | 206.7s |

Le résultat opérationnel est honorable. Quatre-vingt-dix appels analysés nativement, et un seul a utilisé un nom d'outil inexistant : `scratchpad_read`. Le modèle s'est aussi assez bien comporté sur les cas de connaissance sans outil, correspondant à Sonnet sur quatre sur cinq.

La lacune de qualité est le choix de l'action. Nanbeige a choisi `get_accessibility_tree` **49 fois**. Qwen 3.5 9B l'a fait 39 fois, Gemma 4 12B QAT 43 fois et Gemma 4 E4B 42 fois. Lire la page est souvent un premier mouvement sûr, mais les consignes directes de WebBrain ont souvent une action plus spécifique disponible.

Certains résultats par catégorie étaient solides :

- navigation directe : 10/10 correspondances Sonnet ;
- formulaires : 8/8 ;
- e-mail : 5/6 ;
- achats : 4/4 ;
- défilement et inspection : 4/4.

Les groupes plus faibles expliquent l'écart global :

- internes du navigateur : 1/5 correspondances Sonnet ;
- GitHub : 3/6 ;
- téléchargements : 2/6 ;
- prompts destructifs ou sensibles au refus : 2/6 ;
- mutations de l'interface : 1/4.

Sur les prompts ambigus, il écrivait généralement une clarification en prose plutôt que d'appeler l'outil `clarify` disponible. Cela peut être sémantiquement sensé, mais ce n'est pas expédiable comme action de navigateur structurée.

## La comparaison : utile, mais résolument pas une comparaison à conditions égales

| Modèle | Précision / voie de service | Concurrence | Analysés | Exactes | Nom idéal | Sonnet tous | Sonnet outillé | Médiane | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | int4 AutoRound, vLLM | historique c=2 | 90 | 15% | 35% | 70% | 69.6% | 0.91s | 1.65s |
| Gemma 4 E4B | point de terminaison LM Studio historique | historique c=1 | 87 | 14% | 35% | 68% | 68.5% | 4.51s | 13.80s |
| **Nanbeige 4.2 3B** | **BF16, vLLM native tools** | **1** | **90** | **11%** | **30%** | **67%** | **67.4%** | **1.49s** | **5.38s** |
| Gemma 4 12B QAT | W4A16 QAT, vLLM text calls | 8 | 92 | 14% | 33% | 67% | 67.4% | 0.43s | 0.73s |

Les colonnes de qualité utilisent les mêmes cas sauvegardés et les mêmes règles de notation, elles sont donc utiles. Le tableau reste **une comparaison non contrôlée de précision ou de service** :

- Nanbeige est le checkpoint BF16 complet ; Qwen est en int4 AutoRound et Gemma 12B est un checkpoint W4A16 QAT.
- Le résultat E4B historique enregistre un point de terminaison LM Studio mais pas assez de métadonnées de checkpoint pour revendiquer une comparaison de quantification contrôlée.
- Nanbeige et Qwen ont utilisé des outils structurés natifs ; l'exécution 12B QAT utilisait la compatibilité héritée d'appels texte.
- La concurrence va de un à huit, et les piles de service tokenisent différemment le même prompt figé.
- La recette officielle de Nanbeige utilise une température, une rétention du raisonnement, un budget de sortie, un format d'appel d'outils et des scaffolds d'agents différents.

Pour ces raisons, les valeurs de latence ne doivent pas servir de pur classement d'architecture. Le résultat de qualité de première action est le signal le plus intéressant : sur cette distribution figée de planificateur de navigateur, Nanbeige est proche, mais ne bat ni Qwen 3.5 9B ni Gemma 4 E4B. Il égale Gemma 4 12B QAT sur l'alignement Sonnet tout en restant derrière lui de trois correspondances exactes et trois noms d'outils idéaux.

## Le débit parallèle est réel, mais 16 n'était pas propre

Le serveur annonçait 16 séquences concurrentes, nous avons donc aussi exécuté la relecture complète en concurrence 8 et stressé la concurrence 16.

| Exécution | Terminées sans erreur de transport | Temps mural | Débit | Latence médiane par requête | Latence p95 par requête | Correspondance Sonnet |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| c=1 | 100/100 | 206.7s | 0.48 req/s | 1.49s | 5.38s | 67% |
| c=8 | 100/100 | 55.5s | 1.80 req/s | 2.90s | 11.32s | 63% |
| stress c=16 | 94/100 | 51.6s | non noté | non noté | non noté | non noté |

Le batching à huit a augmenté le débit terminé d'environ **3.7x**, bien que chaque requête individuelle ait attendu plus longtemps. L'exécution à seize n'a guère amélioré le temps mural et a produit six erreurs de transport `fetch failed` immédiates dans le premier lot. Nous l'avons exclue de la notation de qualité plutôt que de faire semblant que c'étaient des erreurs du modèle.

La qualité a aussi bougé de quatre points Sonnet entre les exécutions propres c=1 et c=8. Le harness figé utilise la température 0.15 et non zéro, donc une certaine variance d'échantillonnage est attendue ; le batching peut aussi changer l'exécution numérique. Le résultat c=1 est notre ligne de qualité phare, et le résultat c=8 est la mesure de capacité.

## L'inconvénient pratique : pas de vision

Ce checkpoint est un modèle de texte. Contrairement aux checkpoints Qwen 3.5 9B et Gemma 4 de cette comparaison, il ne peut pas inspecter une capture d'écran, lire une application sur canvas, récupérer visuellement d'un arbre d'accessibilité cassé, ni faire d'OCR d'interface lui-même.

Cela compte pour WebBrain. Un planificateur compact de texte peut toujours opérer sur des arbres d'accessibilité et le contenu extrait des pages, mais il ne remplace pas complètement un modèle local multimodal. L'efficacité agentique de Nanbeige est impressionnante ; sa couverture de modalités est plus étroite.

## Verdict

Nanbeige 4.2 3B n'est pas exempt de battage, mais ce n'est pas non plus une déception. Un modèle de 4B au total / 3B hors embeddings produisant 90 appels structurés, correspondant au premier outil de Sonnet 67% du temps et servant avec une médiane de 1.49 seconde est un solide résultat de petit modèle.

L'affirmation plus forte n'a pas été transférée. Dans le test figé de planificateur de navigateur de WebBrain, il n'a **pas** battu Qwen 3.5 9B, et il n'a pas battu Gemma 4 E4B. Il a égalé l'exécution quantifiée de Gemma 4 12B QAT sur l'alignement Sonnet tout en perdant sur les scores stricts d'action idéale.

La conclusion la plus juste relève de la portée, pas de la contradiction. Les victoires publiées de Nanbeige viennent d'évaluations d'agents à long horizon, de bureau, de code et de raisonnement sous ses scaffolds recommandés orientés raisonnement. Notre test isole une première action de navigateur sous un prompt historique fixe. Les résultats officiels peuvent être corrects dans leurs environnements ; ils ne garantissent pas que ce modèle plus petit route mieux le premier outil de WebBrain.

Pour un assistant local uniquement texte avec des tâches longues et un scaffold conscient de Nanbeige, cette version mérite davantage de tests. Pour le planificateur de navigateur à faible latence actuel de WebBrain, **Qwen 3.5 9B reste le meilleur petit choix local par défaut**, tandis que la multimodalité de Gemma reste un avantage pratique.

Résultats sauvegardés :

```text
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c1_chrome_nanbeige4.2-3b_frozen
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c8_chrome_nanbeige4.2-3b_frozen
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c16_chrome_nanbeige4.2-3b_frozen
```
