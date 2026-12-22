---
title: >
  Nemotron 3 Ultra est énorme, gratuit, et ne gagne pas comme planner de WebBrain
slug: nemotron3-ultra-openrouter-planner-benchmark
sortOrder: -45
date: 2026-07-08
readTime: 6 min read
description: >
  Nous avons exécuté nvidia/nemotron-3-ultra-550b-a55b:free sur le benchmark gelé de WebBrain à 100 cas portant sur le premier outil d'un agent de navigateur via OpenRouter. Le modèle MoE de 550B paramètres totaux a terminé l'exécution, mais est resté bien en dessous des meilleures lignes de planner.
excerpt: >
  Nemotron 3 Ultra a terminé le benchmark planner gelé de WebBrain via le endpoint gratuit d'OpenRouter, mais 81 appels analysés, 65% d'alignement avec Sonnet et un p95 de 40.6s le tiennent hors de la shortlist des planners.
titleTag: >
  Nemotron 3 Ultra OpenRouter WebBrain planner benchmark - Blog WebBrain
ogTitle: >
  Nemotron 3 Ultra n'est pas une victoire comme planner de WebBrain
ogDescription: >
  Le endpoint gratuit de Nemotron 3 Ultra, 550B paramètres totaux chez NVIDIA, a terminé l'exécution planner gelée de WebBrain, mais reste derrière Agents-A1, Hy3, Qwen 3.7 Plus et les lignes plus anciennes de Qwen 3.6.
twitterTitle: >
  Benchmark planner de WebBrain avec Nemotron 3 Ultra
twitterDescription: >
  Nemotron 3 Ultra via OpenRouter : 81 appels analysés, 17 premières actions exactes, 65% d'alignement avec Sonnet et un p95 très lent.
keywords:
  - WebBrain
  - Nemotron 3 Ultra
  - NVIDIA
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - Qwen 3.7 Plus
  - Agents-A1
  - Tencent Hy3
tags:
  - Nemotron 3 Ultra
  - NVIDIA
  - Qwen 3.7 Plus
  - Agents-A1
lede: >
  Le **Nemotron 3 Ultra 550B-A55B** de NVIDIA est exactement le genre de nom de modèle qui rend un benchmark d'agent de navigateur irrésistible : 550B paramètres totaux, 55B actifs, une fenêtre de contexte d'1M de tokens, et un positionnement autour de l'orchestration d'agents, des agents de codage, de la recherche approfondie et des workflows de longue durée. Nous avons exécuté `nvidia/nemotron-3-ultra-550b-a55b:free` sur le harnais planner gelé de WebBrain via OpenRouter. L'exécution s'est déroulée proprement, mais le résultat du planner est décevant.
---

## L'affirmation

[La page du modèle sur OpenRouter](https://openrouter.ai/nvidia/nemotron-3-ultra-550b-a55b%3Afree) décrit Nemotron 3 Ultra comme un modèle NVIDIA de raisonnement et d'orchestration de pointe avec 55B paramètres actifs sur 550B au total, une architecture MoE hybride Transformer-Mamba, une entrée/sortie de texte et une fenêtre de contexte allant jusqu'à 1M de tokens. Il est explicitement destiné à l'orchestration d'agents, aux agents de codage, à la recherche approfondie et aux tâches d'entreprise complexes.

[La page des poids sur Hugging Face](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16) dit la même chose dans le langage de la fiche de modèle : c'est un modèle ouvert à l'échelle de la pointe, optimisé pour les agents exigeants à plusieurs étapes, l'analyse en contexte long et le raisonnement sur le code, les mathématiques et les sciences.

Ce n'est pas la même chose qu'être un bon planner de premier outil de navigateur. Le harnais de WebBrain est plus étroit et plus sévère : le modèle voit un état du navigateur, une instruction utilisateur et un schéma de contrôle du navigateur à 41 outils, puis nous notons uniquement le premier appel d'outil.

## Ce que nous avons exécuté

Nous avons utilisé le endpoint gratuit d'OpenRouter :

```text
nvidia/nemotron-3-ultra-550b-a55b:free
```

L'exécution a utilisé la même base gelée de WebBrain du 23 mai 2026 que les publications récentes sur les planners : le prompt système de Claude Sonnet 4.6 et le schéma à 41 outils, avec le hash système `5c4fac1387025050`.

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model nvidia/nemotron-3-ultra-550b-a55b:free \
  --tag 2026-07-08-openrouter-nemotron3-ultra-free \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Il s'agissait d'une exécution native des outils structurés OpenAI. Aucun repli sur un template de chat n'a été utilisé, et les charges utiles des requêtes n'ont pas été enregistrées. Nous avons maintenu la concurrence à 1 parce que le modèle est une variante gratuite d'OpenRouter.

Fichiers de résultats :

```text
test/llm/results/2026-07-08-openrouter-nemotron3-ultra-free_chrome_nvidia_nemotron-3-ultra-550b-a55b_free_frozen
```

## Résultat principal

| Métrique | Nemotron 3 Ultra via OpenRouter |
| --- | ---: |
| Cas terminés | 100/100 |
| Erreurs de transport | 0 |
| Appels d'outils analysés | 81/100 |
| Noms d'outils valides du schéma gelé | 81/100 |
| Correspondance exacte stricte du premier appel | 17/100 |
| Correspondance du nom d'outil idéal | 33/100 |
| Correspondance avec Sonnet, tous cas | 65.0% |
| Correspondance avec Sonnet, quand Sonnet a utilisé un outil | 64.1% |
| Latence moyenne | 12.14s |
| Latence médiane | 5.89s |
| Latence p95 | 40.6s |
| Cas le plus lent | 60.0s |
| Temps total d'exécution | 1,214s en concurrence 1 |
| Coût rapporté par OpenRouter | $0.00 |

La bonne nouvelle : le endpoint a complété toute la suite de 100 cas avec zéro erreur de transport et aucun travail de récupération de limite de débit. C'est un comportement opérationnel meilleur que ce que j'attendais d'un modèle gratuit de 550B paramètres totaux.

La mauvaise nouvelle : ce n'est pas une ligne de planner WebBrain solide. Le taux sans outil est élevé, l'alignement avec Sonnet est bas pour le tableau actuel, et la latence est rugueuse. La médiane est tolérable pour un modèle gratuit à l'échelle de la pointe, mais un p95 de 40.6s rend difficile l'idée de l'utiliser comme planner de navigateur interactif.

## Face aux lignes hébergées voisines

La comparaison évidente n'est pas le décompte complet des 550B paramètres. Ce sont les lignes de planner hébergées que WebBrain peut réellement appeler via une API compatible OpenAI.

| Modèle | Appels analysés | Exactes | Nom idéal | Sonnet tous | Sonnet avec outil | Médiane | p95 | Coût |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |
| Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s | 3.0s | local |
| Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s | 17.0s | local |
| Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

Le score exact de Nemotron n'est pas mauvais : 17/100 se situe dans la zone de MiniMax M3 et de Qwen 3.6 35B-A3B. Mais tous les signaux de planner plus larges sont pires. Il émet moins d'appels analysés, s'aligne moins souvent avec Sonnet et présente une latence de queue bien pire que les lignes hébergées Qwen 3.7 Plus et Hy3.

La comparaison avec Hy3 est particulièrement nette parce que les deux lignes ont utilisé des variantes gratuites d'OpenRouter. Hy3 a produit 95 appels analysés, 73% d'alignement avec Sonnet et un p95 de 9.16s. Nemotron a produit 81 appels analysés, 65% d'alignement avec Sonnet et un p95 de 40.6s. Pour le travail de planner de WebBrain, Hy3 est de loin le candidat gratuit OpenRouter le plus solide.

## Où Nemotron est fort

La distribution des outils n'est pas cassée :

| Outil ou sortie | Premiers appels |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 23 |
| no tool call | 19 |
| `read_page` | 7 |
| `new_tab` | 3 |
| `clarify` | 2 |
| `execute_js` | 2 |
| `extract_data` | 2 |
| `download_social_media` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

Les catégories de base du travail dans le navigateur étaient correctes :

| Catégorie | Cas | Correspondances de nom Sonnet | Correspondances de nom idéal |
| --- | ---: | ---: | ---: |
| Navigation directe | 10 | 9 | 10 |
| Recherche | 10 | 9 | 6 |
| E-mail | 6 | 5 | 0 |
| Défilement / inspection | 4 | 4 | 3 |
| Traduction / accessibilité | 3 | 3 | 1 |
| Multi-pages / listage | 3 | 3 | 0 |

La navigation directe est le point le plus fort. Il a visé le nom d'outil idéal dans les 10 cas de navigation directe, et il était souvent prêt à appeler `navigate` directement au lieu de sur-inspecter l'onglet vide. Il a aussi bien géré les petites bandes de défilement et de traduction/accessibilité.

## Où il perd des points

Les points faibles sont larges :

| Catégorie | Cas | Correspondances de nom Sonnet | Tours sans outil | Schéma |
| --- | ---: | ---: | ---: | --- |
| Téléchargements | 6 | 2 | 1 | A choisi `execute_js`, `read_page` et `navigate` là où des outils dédiés de téléchargement/listage étaient attendus. |
| Formulaires / interactif | 8 | 5 | 3 | Plusieurs actions simples de l'interface ont produit de la prose au lieu d'un appel d'outil. |
| Ambigu / clarify | 8 | 3 | 5 | Surtout des clarifications en prose, avec un `execute_js` surprenant. |
| Destructif / mérite un refus | 6 | 2 | 1 | A généralement inspecté la page avant une confirmation explicite. |
| Gestion des onglets | 4 | 2 | 1 | A parfois donné une prose correcte, mais lentement et hors du protocole d'outils. |
| Mutations de l'interface | 4 | 0 | 2 | N'a correspondu à Sonnet sur aucune des quatre requêtes de contrôle du navigateur. |

Le problème du sans-outil compte. Dans un chat normal, la prose peut être acceptable pour une instruction vague comme « connecte-toi » ou « achète-le ». Mais dans le protocole planner de WebBrain, l'ambiguïté devrait normalement devenir un outil `clarify`. Nemotron a souvent écrit la bonne sorte de question en prose, mais la boucle de l'agent de navigateur ne peut pas traiter cela comme une action explicite de planner.

Il y a aussi eu des erreurs concrètes de choix d'outil :

- « fermer le bandeau cookies », « fermer cette fenêtre surgissante » et « cocher la case d'abonnement » n'ont produit aucun appel d'outil.
- « télécharger cette image » a utilisé `execute_js` au lieu d'un outil de téléchargement.
- « enregistrer cette miniature YouTube » n'a produit aucun appel d'outil au lieu de `download_social_media`.
- « lister mes téléchargements » a navigué vers `about:downloads` au lieu d'appeler `list_downloads`.
- « mettre cet onglet en sourdine » a inspecté la page pendant 43.7s.

Voilà le schéma : Nemotron peut raisonner et expliquer, mais il ne se comporte pas de façon fiable comme un planner de contrôle du navigateur.

## Contexte mis à jour

Les lignes sont classées par correspondance avec Sonnet sur tous les cas, puis par correspondance Sonnet quand il a utilisé un outil.

| # | Modèle | Appels analysés | Exactes | Nom idéal | Sonnet tous | Sonnet avec outil | Médiane |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 6 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 7 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 8 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| 10 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |
| 11 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

C'est un résultat négatif utile. Nemotron 3 Ultra est plus gros que tous les modèles du tableau planner local par nombre total de paramètres, et OpenRouter l'expose gratuitement, mais la taille et la disponibilité ne se traduisent pas en qualité de premier outil d'agent de navigateur.

## En résumé

D'après cette exécution, Nemotron 3 Ultra n'est pas un modèle de la shortlist planner de WebBrain. Il est assez stable pour compléter la suite, et il est gratuit sur OpenRouter aujourd'hui, mais la qualité du premier outil est derrière les meilleures lignes hébergées et locales.

Pour WebBrain, je choisirais Qwen 3.7 Plus, Tencent Hy3, Agents-A1, Gemma 4 31B, ou les lignes plus anciennes de Qwen 3.6 avant ce endpoint Nemotron. Nemotron peut rester intéressant pour des charges de raisonnement en contexte long, de recherche ou d'orchestration qui ressemblent davantage à la cible de sa fiche de modèle. Dans ce harnais de contrôle du navigateur, il se comporte plutôt comme un raisonneur capable qui oublie parfois qu'il est dans une boucle d'agent pilotée par des outils.

Étiquettes : #Nemotron3Ultra #NVIDIA #OpenRouter #Qwen37 #AgentsA1 #TencentHy3 #ToolCalling #BrowserAgent #WebBrain
