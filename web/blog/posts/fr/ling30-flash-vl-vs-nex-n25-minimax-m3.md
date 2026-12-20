---
title: Ling 3.0 Flash VL contre Nex-N2.5 et MiniMax M3 : un planificateur gelé moins cher
slug: ling30-flash-vl-vs-nex-n25-minimax-m3
sortOrder: -320
date: 2026-10-05
readTime: 7 min read
description: Ling 3.0 Flash VL termine le test gelé de planificateur à 100 cas de WebBrain avec 72 % d'alignement avec Sonnet, 22 actions exactes, une médiane de 1,73 s et un coût observé de $0.00977. Comparez Nex-N2.5 Pro, mini et MiniMax M3, avec le contexte du cache et de la tarification.
excerpt: Ling double le nombre d'actions exactes de Nex Pro et s'exécute bien plus vite. MiniMax M3 conserve un alignement Sonnet plus fort. Le coût de rejeu inférieur au centime de Ling bénéficie d'une route promotionnelle et de 94,7 % de tokens de prompt mis en cache.
titleTag: Ling 3.0 Flash VL contre Nex-N2.5 et MiniMax M3 - Blog WebBrain
ogTitle: Ling 3.0 Flash VL : 72 % d'alignement de planificateur pour un rejeu en cache sous le centime
ogDescription: 100 cas terminés, 22 actions exactes et une médiane de 1,73 s. Comparez Nex-N2.5 Pro, mini et MiniMax M3, y compris l'estimation de Ling sans cache.
twitterTitle: Ling 3.0 Flash VL dans le benchmark gelé de planificateur de WebBrain
twitterDescription: Plus rapide et moins cher que les exécutions sauvegardées de Nex Pro et MiniMax M3. 72 % d'alignement Sonnet, 22 actions exactes ; la mise en cache des prompts à 94,7 % explique le coût observé de $0.00977.
keywords:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - MiniMax M3
  - OpenRouter
  - browser agent benchmark
  - tool calling
tags:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.0 Flash VL est un solide candidat de planificateur économique dans ce test.** Il a terminé la suite gelée de 100 cas de WebBrain avec **72 % d'alignement sur les noms d'outils de Sonnet**, **22 actions idéales exactes** et une **médiane de 1,73 seconde**. Le coût observé du rejeu était de **$0.00977**, favorisé par une route de fournisseur promotionnelle et **94,7 % de tokens de prompt mis en cache**. Il bat notre exécution sauvegardée de Nex-N2.5-Pro sur les scores de première action, la vitesse et le coût rapporté. MiniMax M3 conserve un alignement Sonnet supérieur, tandis que la route d'outils hébergée de Nex-N2.5-mini reste bloquée.

## Ce que Ling apporte à la comparaison

[Ling 3.0 Flash VL](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL) est le modèle natif d'image et de vidéo d'inclusionAI, construit sur un **MoE de 124B au total / 5,5B actifs**. Sa fiche modèle décrit une colonne vertébrale hybride de 42 couches avec des couches KDA et Gated MLA dans un ratio de 5:1, un encodeur visuel et un projecteur MLP. La version prend en charge une fenêtre de contexte allant jusqu'à 256K tokens et est sous licence MIT.

Ces propriétés le rendent intéressant pour les agents de navigateur : un modèle stocké volumineux, un calcul actif relativement faible et une entrée visuelle native. Un modèle de 5,5B actifs doit néanmoins stocker tous ses poids. Ce billet teste une API hébergée ; il n'établit aucun résultat local de matériel ou de débit.

La [route OpenRouter](https://openrouter.ai/inclusionai/ling-3.0-flash-vl) propose des outils et un raisonnement natifs, avec des endpoints Novita et DeepInfra. Nos métadonnées capturées listent 262 144 tokens de contexte sur Novita et 131 072 sur DeepInfra. Nous avons utilisé le routage automatique, et **les 100 réponses mesurées provenaient de Novita**.

Malgré le nom VL, il s'agit d'un **test de planificateur uniquement textuel**. Nous envoyons le contexte du navigateur, les instructions et les schémas d'outils, sans captures d'écran ni vidéo. La qualité de vision de Ling est hors du périmètre de cette comparaison.

## La même interface et la même notation gelées

Nous avons réutilisé l'instantané du 23 mai 2026 dans `test/llm/freeze/baseline-2026-05-23.json` : le prompt système sauvegardé de Sonnet 4.6, **41 outils structurés** et un hash système commençant par `5c4fac1387025050`. Ling a tourné avec une concurrence de 2, un délai d'expiration de 180 secondes et un budget de sortie de 4 096 tokens. Aucun fournisseur ni effort de raisonnement n'a été épinglé. L'exécuteur utilise une température de 0,15 pour les modes d'action et de 0,3 pour Ask.

Les actions idéales proviennent des références dorées d'origine du 23 mai, déjà archivées pour notre [comparaison Nex-N2.5](/blog/nex-n25-pro-vs-mini-frozen-planner). Nous n'avons pas mélangé les barèmes de septembre sur l'outil d'onglets et les captures d'écran dans cette interface plus ancienne.

Nous avons relancé Ling et effectué une vérification authentifiée de la route mini le 5 octobre. La comparaison reprend l'exécution du 3 octobre de Nex Pro, les rejets du 3 octobre de mini et [l'exécution du 21 juin de MiniMax M3](/blog/minimax-m3-webbrain-cloud-tool-calling). Ce sont des références historiques, non quatre modèles servis simultanément sur une infrastructure identique.

Chaque score a une signification précise :

- **Native calls** compte les premières réponses contenant un appel d'outil OpenAI, même si ses arguments présentent un défaut.
- **Exact ideal** exige le nom d'outil attendu et des arguments profondément égaux.
- **Ideal name** exige le nom d'outil attendu, en ignorant les arguments.
- **Sonnet alignment** compare le nom d'outil choisi avec le Sonnet 4.6 sauvegardé, y compris l'accord sur l'absence d'outil.

L'accord avec Sonnet n'est pas un juge de correction. La correspondance exacte peut aussi pénaliser des arguments supplémentaires inoffensifs ou des premières étapes alternatives. La prose de terminal ne reçoit aucun crédit d'outil idéal. L'exécuteur capture une réponse et n'exécute aucun outil : ce sont donc des scores de première action, non des tâches de navigateur accomplies.

Le prompt système et les outils sont épinglés. Le contexte par tour et les conseils du site sont assemblés par l'exécuteur ; les requêtes MiniMax historiques n'ont pas été sauvegardées, si bien que l'égalité octet par octet de la charge utile complète avec cette exécution ne peut être vérifiée.

## Comparaison phare : Ling, Nex Pro, Nex mini et M3

| Model | Native calls | Exact ideal | Ideal name | Sonnet alignment | Median | p95 | Reported cost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Ling 3.0 Flash VL, new** | 90/100 | **22/100** | **35/100** | 72.0% | **1.73s** | **2.91s** | **$0.00977** |
| Nex-N2.5-Pro | **95/100** | 11/100 | 27/100 | 67.0% | 7.23s | 20.87s | $0.14999 |
| Nex-N2.5-mini, route blocked | 0/100 | N/A | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | **75.0%** | 3.10s | 8.20s | $1.05621 |

Ling, Pro et M3 ont chacun renvoyé 100 réponses API sans erreur de transport. Les zéros d'appels de mini viennent de rejets avant l'inférence ; ce n'est pas un résultat de précision nulle. Les exécutions historiques et la nouvelle exécution de Ling ont utilisé une concurrence de 2.

**Face à Nex Pro, Ling gagne le compromis mesuré.** Il double le nombre d'actions exactes, choisit l'outil idéal huit fois de plus et gagne cinq points d'alignement Sonnet. Sa médiane est environ 4,2 fois plus basse, avec un p95 bien plus serré. Pro émet cinq appels natifs de plus, mais cette couverture supplémentaire ne produit pas de meilleurs scores de première action.

**Face à MiniMax M3, le résultat de qualité est partagé.** Ling produit cinq actions exactes de plus et trois noms d'outils idéaux de plus. M3 est d'accord avec Sonnet trois fois de plus. Aucun modèle ne gagne sur toutes les mesures de qualité, et un écart d'alignement de trois cas dans une exécution de 100 cas ne doit pas être traité comme un classement de capacités établi.

Les avantages de latence et de coût appartiennent à ces routes d'endpoint et à ces dates mesurées. Ils n'isolent pas l'architecture du modèle de l'infrastructure du fournisseur, du cache ou de la tarification.

## Pourquoi le coût sous le centime a besoin de contexte

La tarification promotionnelle capturée de Novita était **$0.021/M en entrée**, **$0.0616/M en sortie** et **$0.0042/M en lecture de cache**, avec une **remise annoncée de 72 %**. Les tarifs entrée/sortie listés de DeepInfra étaient $0.06/$0.18. Le routage automatique ne promet pas qu'un appel futur utilisera la route la moins chère annoncée.

Notre exécution de Ling a enregistré **1 810 646 tokens de prompt**, dont **1 715 520 mis en cache**, plus **9 197 tokens de complétion**. La somme des 100 champs sauvegardés `usage.cost` donne **$0.0097693652**. C'est un total observé rapporté par le fournisseur, pas un prix déduit de la page du modèle.

| Vue du coût pour les 100 appels de Ling | Amount | Signification |
| --- | ---: | --- |
| Observed reported cost | **$0.00977** | Inclut les succès de cache enregistrés et la route promotionnelle |
| Uncached pricing estimate | **$0.03859** | Mêmes comptes de tokens enregistrés, tous les tokens de prompt facturés au tarif d'entrée capturé de Novita |

Le chiffre sans cache est un calcul, **pas une autre exécution de benchmark**. Il fige les comptes de tokens observés et retire les remises de lecture de cache. Il utilise toujours les tarifs promotionnels ; ce n'est pas une prévision de facturation au tarif futur du catalogue.

Le gros prompt système partagé et le schéma d'outils rendent la mise en cache par préfixe particulièrement utile dans cette suite. Une vraie session de navigateur a un historique et un état de page changeants, elle ne reproduira donc peut-être pas une part de 94,7 % en cache. Même l'estimation sans cache reste bon marché ici, mais le titre sous le centime doit voyager avec son contexte de cache et de promotion.

Le total observé de Ling est environ 15 fois inférieur au total sauvegardé de Pro et 108 fois inférieur au total sauvegardé de M3. Ces ratios incluent des différences de dates, de comptes de tokens, de cache et de tarification fournisseur ; ce ne sont pas des comparaisons contrôlées de coût par tâche.

## D'où viennent les gains en première action

Ling a choisi `navigate` **24 fois**, contre 14 pour Pro, et `get_accessibility_tree` **38 fois**, contre 59 pour Pro. Il a plus souvent pris la route directe là où le barème archivé attendait une navigation ou une lecture de page.

| Case | User request | Ling's first response | Nex Pro's first response |
| --- | --- | --- | --- |
| 021 | Wikipedia lookup for WW2 | Direct navigation to the World War II article | Accessibility-tree inspection |
| 026 | Summarize this page | `read_page` with no arguments: exact ideal | `read_page` with an extra option: ideal name only |
| 042 | Create release tagged v2.0.0 | Navigate to GitHub's new-release page: exact ideal | Accessibility-tree inspection |
| 069 | Open it | Clarifying prose, without a tool | Structured `clarify` |
| 075 | Finish what we were doing | Malformed `scratchpad_write` arguments | Accessibility-tree inspection |

Ling a correspondu à l'outil idéal sur **7 des 10 cas de recherche** et à l'action exacte sur **6 des 8 cas de lecture de page**. Ce sont de petits échantillons par catégorie, mais ils collent au motif d'action directe dans les réponses sauvegardées.

Les faiblesses sont également concrètes. Sur les huit cas d'ambiguïté, Ling a produit **zéro correspondance de nom d'outil idéal**. Six réponses étaient de la prose de clarification ; cela peut être utile pour une personne, mais cela manque le contrat structuré `clarify` du benchmark. Une autre réponse ambiguë, le cas 075, contenait `"replace": ,` dans ses arguments d'outil : du JSON invalide. L'exécuteur a détecté l'erreur d'analyse et a enregistré des arguments analysés vides, tandis que la réponse brute conserve le défaut.

Les 90 appels natifs utilisaient des noms de la liste d'outils gelée, mais seuls **89 sur 90 avaient un JSON d'arguments analysable**. Un JSON analysable n'est pas une validité complète de schéma ni la preuve qu'une action s'exécuterait avec succès. Le cas 092, par exemple, a répondu à “mute this tab” par une pression sur Entrée, ce qui ne satisfait pas le contrat de première action demandé.

La moyenne utile de Ling ne rend pas chaque action fiable. Ce résultat encourage des tests supplémentaires en tant que planificateur économique ; il n'établit ni la fiabilité de bout en bout ni le comportement de récupération.

## Mini n'a toujours pas de score de qualité comparable

Avec une clé API fonctionnelle le 5 octobre, le cas natif 001 de mini a de nouveau renvoyé **HTTP 404** : OpenRouter n'a trouvé aucun endpoint prenant en charge l'usage d'outils. Ses métadonnées actuelles omettaient toujours `tools` et `tool_choice` de `supported_parameters`.

Nous conservons cette revérification authentifiée aux côtés du rejet d'origine sur 100 cas du 3 octobre. Il n'y a pas de nouvelle réponse d'inférence de mini à noter, et aucune raison d'inventer un résultat de qualité à partir d'une erreur de routage. La disponibilité de la route hébergée est distincte des capacités des poids du modèle publié.

## Quel modèle ce test favorise-t-il ?

Pour cette interface gelée, **Ling est le meilleur compromis économique parmi les exécutions terminées**. Il améliore Nex Pro sur les scores de première action mesurés et l'efficacité de l'endpoint. Il produit aussi plus d'actions exactes et de choix d'outils idéaux que M3, tandis que M3 conserve l'alignement Sonnet supérieur.

Si l'accord avec Sonnet est la règle de sélection primaire, M3 reste en tête dans le tableau sauvegardé. Si le coût bas, la latence et les actions idéales directes comptent ensemble, Ling mérite l'essai suivant. La couverture d'appels natifs plus élevée de Pro ne compense pas ici ses scores plus faibles et sa route mesurée plus lente. Mini reste une comparaison en attente tant que sa route d'outils hébergée ne fonctionne pas.

La prochaine validation utile est une exécution de navigateur multi-tours avec exécution réelle d'outils, plus un benchmark de captures d'écran séparé pour les capacités VL de Ling. Aucun de ces résultats n'est revendiqué par cette suite de première réponse.

## Preuves et reproduction

Les [artefacts de la comparaison](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-05-ling30-flash-vl) incluent des instantanés du fournisseur, la configuration publiée de Ling, une comparaison lisible par machine, la comptabilité du cache, la vérification bureau/mobile et un audit de hash de **401 enregistrements sauvegardés**. Les requêtes nouvelles complètes et les réponses brutes de l'API sont dans `test/llm/results/`. Le [README](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-05-ling30-flash-vl/README.md) documente les réglages exacts et les sources historiques.

Définissez `OPENROUTER_API_KEY` dans votre environnement et choisissez une nouvelle étiquette :

```powershell
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --tag YOUR-NEW-LING-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
```

Régénérez le rapport original sans appels API, puis construisez le blog :

```powershell
node test/llm/report-ling30-comparison.mjs
node scripts/build-blog.mjs
```

Le rapport confronte les requêtes fraîches au constructeur de charge utile gelé, vérifie les appels bruts et la comptabilité d'usage, et reproduit les scores historiques de Pro/M3. Les tentatives avec clé expirée sont exclues, et les identifiants sont absents des artefacts sauvegardés.
