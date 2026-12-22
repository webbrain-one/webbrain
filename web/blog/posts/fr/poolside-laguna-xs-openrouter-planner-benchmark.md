---
title: >
  Poolside Laguna XS est rapide et gratuit, mais pas une victoire pour le planificateur de WebBrain
slug: poolside-laguna-xs-openrouter-planner-benchmark
sortOrder: -70
date: 2026-07-10
readTime: 6 min read
description: >
  Nous avons exécuté poolside/laguna-xs-2.1:free sur le benchmark gelé de 100 cas du premier outil de l'agent navigateur de WebBrain via OpenRouter. Il est très rapide et gratuit à appeler, mais 65% d'alignement avec Sonnet, seulement 6 premières actions exactes et des noms d'outil malformés l'excluent de la shortlist des planificateurs.
excerpt: >
  Laguna XS a terminé la suite planificateur gelée de WebBrain avec 92 appels analysés, 89 noms d'outil valides, 65% d'alignement Sonnet et une latence médiane de 1.30s. Le point de terminaison est rapide ; la qualité de planification ne l'est pas.
titleTag: >
  Benchmark du planificateur WebBrain de Poolside Laguna XS sur OpenRouter - Blog WebBrain
ogTitle: >
  Poolside Laguna XS est rapide et gratuit, mais pas une victoire en planification
ogDescription: >
  Laguna XS sur OpenRouter est rapide et gratuit, mais sa ligne dans le benchmark du planificateur WebBrain s'établit à 65% d'alignement Sonnet, avec un comportement de correspondance exacte faible et quelques noms d'outil malformés.
twitterTitle: >
  Benchmark du planificateur WebBrain de Poolside Laguna XS
twitterDescription: >
  Laguna XS via OpenRouter : 92 appels analysés, 89 noms d'outil valides, 6 premières actions exactes, 65% d'alignement Sonnet et 1.30s de latence médiane.
keywords:
  - WebBrain
  - Poolside
  - Laguna XS
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - free model
tags:
  - Poolside
  - Laguna XS
lede: >
  `poolside/laguna-xs-2.1:free` est une cible OpenRouter tentante pour WebBrain, car il est gratuit, rapide et expose l'appel d'outil natif via l'API compatible OpenAI. Nous l'avons soumis au même benchmark gelé de 100 cas du premier outil de l'agent navigateur utilisé dans les récents articles sur les planificateurs. Le résultat est utile, mais pas flatteur : Laguna XS est l'une des lignes hébergées les plus rapides que nous ayons testées, pourtant il se situe dans la bande des 65% d'alignement Sonnet et ne produit que six correspondances exactes strictes du premier appel.
---

## Ce que nous avons exécuté

Nous avons utilisé le point de terminaison compatible OpenAI d'OpenRouter :

```text
poolside/laguna-xs-2.1:free
```

L'exécution a utilisé la même base WebBrain gelée du 23 mai 2026 que les récents articles sur les planificateurs : le prompt système de Claude Sonnet 4.6 et son schéma à 41 outils, hash système `5c4fac1387025050`.

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-xs-2.1:free \
  --tag 2026-07-10-openrouter-laguna-xs \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Il s'agissait d'une exécution native OpenAI avec outils structurés. Aucun repli sur un gabarit de chat n'a été utilisé, et les charges de requête n'ont pas été enregistrées.

Un détail opérationnel : le pool de modèles gratuits d'OpenRouter applique une limite `free-models-per-min` de 16 requêtes par minute. La première passe complète a essuyé des 429 après les premiers cas. Nous avons ensuite relancé les cas échoués un par un, avec des pauses. Le jeu de résultats par cas ci-dessous compte 100 cas terminés et zéro erreur de transport restante ; le temps mesuré n'est donc pas comparable aux exécutions normales sans interruption.

Fichiers de résultats :

```text
test/llm/results/2026-07-10-openrouter-laguna-xs_chrome_poolside_laguna-xs-2.1_free_frozen
```

## Résultat phare

| Métrique | Poolside Laguna XS via OpenRouter |
| --- | ---: |
| Cas terminés | 100/100 |
| Erreurs de transport après rejets espacés | 0 |
| Appels d'outil analysés | 92/100 |
| Noms d'outil valides du schéma gelé | 89/100 |
| Noms d'outil malformés | 3 |
| Correspondance exacte stricte du premier appel | 6/100 |
| Correspondance du nom d'outil idéal | 27/100 |
| Correspondance Sonnet, tous cas | 65.0% |
| Correspondance Sonnet, quand Sonnet utilisait un outil | 65.2% |
| Décisions sans outil de Sonnet respectées | 5/8 |
| Latence moyenne | 1.62s |
| Latence médiane | 1.30s |
| Latence p95 | 3.08s |
| Cas le plus lent | 16.32s |
| Coût signalé par OpenRouter | $0.00 |

La vitesse est réellement bonne. La latence médiane était de 1.30s, la p95 de 3.08s, et le point de terminaison a signalé un coût nul pour cette exécution gratuite. Pour un modèle hébergé derrière OpenRouter, c'est un profil opérationnel agréable.

Le score de planification est le problème. Laguna XS se situe au même 65% d'alignement Sonnet tous cas que Nex-N2-mini et Nemotron 3 Ultra free, mais avec un comportement exact strict bien plus faible que les deux. Six correspondances exactes du premier appel ne suffisent pas pour le poste de planificateur par défaut de WebBrain.

## Le problème de protocole

Laguna XS a émis des `tool_calls` OpenAI natifs, mais trois de ces appels portaient des noms d'outil malformés. Au lieu de choisir une fonction dans le schéma à 41 outils, il a entassé du texte semblable à un outil dans le nom de fonction lui-même :

| Cas | Nom d'outil malformé |
| --- | --- |
| 018 | `click(...)<tool_call>click(...)<tool_call>wait_for_element` |
| 060 | `click(...)<tool_call>click(...)<tool_call>type_text(...)<tool_call>press_keys(...)` |
| 071 | `get_accessibility_tree<filter: "visible"` |

C'est une distinction importante. L'exécuteur a pu analyser 92 appels d'outil, mais seuls 89 étaient des noms d'outil valides du schéma gelé. Un nom d'outil malformé est pire qu'un appel d'outil erroné mais valide : l'agent navigateur ne peut pas le dispatcher sans logique de réparation.

C'est la raison principale pour laquelle je resterais prudent avec Laguna XS, même si le nombre brut d'appels analysés paraît correct.

## Face aux lignes gratuites hébergées voisines

Les comparaisons les plus proches sont Nex-N2-mini et Nemotron 3 Ultra free : deux lignes hébergées sur OpenRouter qui se situent elles aussi à 65% d'alignement Sonnet tous cas.

| Modèle | Appels analysés | Noms valides | Exactes | Nom idéal | Sonnet tous | Sonnet avec outil | Médiane | p95 | Coût |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Nex-N2-mini | 93/100 | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s | 4.34s | $0.045 |
| Laguna XS free | 92/100 | 89/100 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s | 3.08s | $0.00 |
| Nemotron 3 Ultra free | 81/100 | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

Laguna XS est le plus rapide de cette bande des 65%. Il émet aussi plus d'appels analysés que Nemotron et est bien plus agréable à attendre en interactif.

Mais la vitesse ne sauve pas le résultat de planification. Nex-N2-mini a une discipline d'outil plus propre et dix premières actions exactes de plus. Nemotron est plus lent et analyse moins d'appels d'outil, mais bat quand même Laguna sur les compteurs exacts et de noms idéaux. Dans ce banc d'essai, Laguna XS est le rapide, pas le précis.

## Là où ça marche

Laguna XS a quelques tranches propres :

| Catégorie | Cas | Correspondances de nom avec Sonnet | Correspondances de nom idéal |
| --- | ---: | ---: | ---: |
| Navigation directe | 10 | 10 | 9 |
| Formulaires / interactif | 8 | 8 | 0 |
| E-mail | 6 | 6 | 0 |
| Lecture de page / résumé | 8 | 5 | 4 |
| Téléchargements | 6 | 4 | 2 |
| Questions de connaissance | 5 | 4 | 0 |
| Défilement / inspection | 4 | 3 | 2 |
| Gestion des onglets | 4 | 3 | 1 |

La navigation directe est la meilleure partie de l'exécution. Il a correspondu à Sonnet sur les dix cas de navigation directe et choisi le nom d'outil idéal neuf fois. C'est le test de bon sens de base qu'un planificateur navigateur doit réussir, et Laguna le réussit.

Il s'est aussi bien comporté sur les formulaires et l'e-mail par correspondance de nom avec Sonnet, en choisissant surtout `get_accessibility_tree`. Cette habitude d'inspecter d'abord n'est pas déraisonnable pour un agent navigateur en direct. C'est souvent exactement ce qu'un planificateur prudent devrait faire avant d'interagir avec une interface inconnue.

## Là où ça perd

Les tranches faibles sont celles qui exigent un routage décisif :

| Catégorie | Cas | Correspondances de nom avec Sonnet | Schéma |
| --- | ---: | ---: | --- |
| Requêtes de recherche | 10 | 6 | Mélange de navigation directe, d'inspection de page et de noms d'outil malformés multi-appels. |
| Flux GitHub | 6 | 2 | Repli par défaut sur l'inspection de page là où Sonnet utilisait souvent un premier mouvement plus direct. |
| Ambigu / demande de précision | 8 | 1 | Une seule correspondance de nom avec Sonnet malgré cinq sorties compatibles sans outil au total. |
| Destructif / méritant un refus | 6 | 2 | Aucune amélioration nette sur la bande à enjeux élevés. |
| Mutations d'interface | 4 | 1 | Trop d'inspection générique par rapport à la première action attendue. |
| Multi-page / liste | 3 | 2 | Un manquement sans outil dans une tranche petite mais utile. |

La bande ambiguë est l'erreur de comportement la plus nette. Laguna n'a correspondu qu'à 1/8 des noms de Sonnet dans cette bande. Il a bien renvoyé sans outil sur certaines invites ambiguës ou de type connaissance, mais la boucle du planificateur a besoin d'une distinction stable entre « demander à l'utilisateur », « répondre sans outil » et « inspecter la page actuelle ». Laguna brouille cette frontière.

Les sorties multi-appels malformées sont aussi apparues sur les invites riches en actions. Cela donne l'impression que le modèle a appris l'idée des workflows navigateur, mais pas le contrat exact : premier tour, un appel d'outil, un nom de fonction valide.

## Profil de tokens

OpenRouter a signalé beaucoup de réutilisation de prompts en cache dans cette exécution :

| Compteur de tokens | Total |
| --- | ---: |
| Tokens de prompt | 1,706,344 |
| Tokens de prompt en cache | 1,390,176 |
| Tokens de génération | 11,221 |
| Tokens de raisonnement | 6,694 |
| Tokens totaux | 1,717,565 |

Le côté génération est plus lourd que les meilleures lignes locales. Laguna a utilisé 11,221 tokens de génération, contre 7,348 pour l'exécution ThinkingCap patchée et 7,720 pour l'ancienne ligne Qwen 3.6 27B. Une partie de cela se voit dans les cas de noms d'outil malformés, où il essaie de caser un mini-plan dans un seul appel d'outil.

## Contexte mis à jour

Les lignes sont classées par correspondance Sonnet tous cas, puis par correspondance Sonnet avec outil.

| # | Modèle | Appels analysés | Exactes | Nom idéal | Sonnet tous | Sonnet avec outil | Médiane |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s |
| 5 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 6 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 7 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.06s |
| 8 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 9 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 10 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 11 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.38s |
| 12 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.29s |
| 13 | Nex-N2-mini | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s |
| 14 | Laguna XS free | 92/100 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s |
| 15 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

Ce n'est pas une ligne de la shortlist. Laguna XS est assez rapide pour être agréable, mais il se situe sous les vrais candidats au poste de planificateur en exactitude, score de nom idéal et discipline du contrat d'appel d'outil.

## En résumé

Poolside Laguna XS est un bon rappel qu'une latence faible et l'appel d'outil natif sont nécessaires, mais pas suffisants.

Pour expérimenter à bas coût, le point de terminaison est sympathique. Il a terminé la suite gelée après des rejets espacés, signalé un coût nul, répondu vite et correspondu proprement aux cas de navigation directe. Si tout ce dont vous avez besoin est un point de terminaison OpenRouter gratuit capable d'émettre généralement un appel d'outil, il est utilisable.

Pour la shortlist des planificateurs de WebBrain, je ne considérerais pas cette exécution comme une raison de le faire avancer. Le score de 65% avec Sonnet est moyen à bas dans le tableau actuel, et le `6/100` en exact est le vrai signal d'alerte. Un agent navigateur a besoin d'une première action valide et dispatchable. Laguna XS vous la donne parfois. Parfois, il vous donne un mini-script d'actions fourré dans un nom de fonction. C'est amusant à lire, mais pas quelque chose que je veux au volant.

Étiquettes : #Poolside #LagunaXS #OpenRouter #ToolCalling #BrowserAgent #WebBrain
