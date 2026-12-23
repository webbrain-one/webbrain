---
title: Ling 3.1 Flash face à DeepSeek, HY3, GLM-5.2 et Laguna XS : inférence gratuite, relances coûteuses
slug: ling31-flash-vs-deepseek-hy3-glm52-laguna-xs
sortOrder: -330
date: 2026-10-06
readTime: 8 min read
description: Ling 3.1 Flash termine 100 cas de planificateur épinglés avec 80.7% de consensus de famille d'outils, 32.8% de consensus exact, 92 appels valides et un coût déclaré nul, après une vaste récupération des limites de débit de Novita.
excerpt: Ling mène l'accord sur la famille d'outils et devance les quatre références uniquement texte sur le nombre d'outils idéaux, mais reste en retrait sur le consensus d'action exacte. Son trajet gratuit Novita a nécessité 298 réponses de limite de débit sur la campagne de référence et de diagnostic.
titleTag: Benchmark du planificateur Ling 3.1 Flash face à DeepSeek, HY3, GLM et Laguna XS - Blog WebBrain
ogTitle: Ling 3.1 Flash dans le benchmark du planificateur uniquement texte de WebBrain
ogDescription: Un test d'appel d'outils de palier complet épinglé contre DeepSeek V4 Flash, Tencent HY3, GLM-5.2 et Laguna XS 2.1, avec couverture, latence et coût mesurés.
twitterTitle: Ling 3.1 Flash face à quatre planificateurs de navigateur uniquement texte
twitterDescription: Les mêmes entrées de planificateur épinglées, les pairs historiques et les preuves brutes OpenRouter. L'accord sur la première action et la validité des arguments sont mesurés séparément.
keywords:
  - Ling 3.1 Flash
  - inclusionAI
  - DeepSeek V4 Flash
  - Tencent HY3
  - GLM-5.2
  - Poolside Laguna XS 2.1
  - Ling 3.0 Flash VL
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - MiniMax M3
  - OpenRouter
  - browser agent benchmark
  - tool calling
tags:
  - Ling 3.1 Flash
  - inclusionAI
  - DeepSeek V4 Flash
  - Tencent HY3
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.1 Flash a terminé les 100 cas de planificateur avec un coût d'inférence déclaré nul, mais obtenir ces réponses a été difficile.** Il mène le groupe élargi de quatorze modèles sur le **consensus de famille d'outils à 80.7%**, produit **92 appels valides selon le schéma** et choisit **42 outils idéaux**. Son **consensus d'action exacte de 32.8%** reste derrière les quatre références uniquement texte, et ses requêtes réussies ont une **médiane de 3.19 secondes**. La première passe n'a renvoyé que 15 réponses ; de nombreuses relances ont été nécessaires pour terminer. C'est un résultat utile de planificateur texte avec une limitation de service sérieuse sur le trajet gratuit testé.

## Un nouveau trajet uniquement texte

[OpenRouter répertorie Ling 3.1 Flash](https://openrouter.ai/inclusionai/ling-3.1-flash) comme le **MoE de raisonnement hybride 560B total / 25B actif** d'inclusionAI, publié le 2 octobre. Le trajet accepte le texte et renvoie du texte, avec **262,144 jetons de contexte** et un appel de fonctions natif. Son point de terminaison Novita capturé le 6 octobre affiche des **prix de jetons d'entrée et de sortie nuls**. Il prend en charge `tools` et `tool_choice`, mais pas `response_format`.

Cela en fait un candidat intéressant pour un planificateur de navigateur travaillant à partir d'arbres d'accessibilité et de texte extrait. Ce trajet ne peut pas accepter de captures d'écran. Le compte de 25B actif décrit le calcul par jeton ; le modèle complet de 560B exige toujours un stockage et une mémoire substantiels.

Notre comparaison se concentre sur les quatre trajets uniquement texte du [benchmark des modèles ouverts américains et chinois](/blog/american-chinese-open-model-frontier-gap-benchmark) : **DeepSeek V4 Flash 0731, Tencent HY3, GLM-5.2 et Poolside Laguna XS 2.1**. MiniMax M3 reste une référence supplémentaire utile pour un agent plus large, bien que son trajet testé accepte aussi une entrée visuelle. Chaque requête de cette suite de planificateur contient du texte ; aucun modèle ne reçoit de capture d'écran ni de vidéo.

## Reconstruction du test correspondant

Le classement principal utilise le **checkout de palier complet d'août `7182c21f`**. Nous incluons aussi les modèles de notre [comparaison Ling 3.0 Flash VL](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) dans un tableau historique séparé plus bas. Ce test utilise l'interface gelée de mai, ses pourcentages n'entrent donc pas dans le classement d'août ni dans le groupe de consensus de quatorze modèles.

Les exécutions d'août omettaient les corps de requête. Nous avons reconstruit les 100 messages et leurs schémas d'outils à partir du constructeur de charge utile épinglé exact, des adaptateurs de site, des définitions d'outils et des questions, puis enregistré un instantané de rejeu. Nous avons aussi archivé les grilles d'action idéale de ce checkout. Les nouveaux fichiers de cas bruts de Ling conservent à la fois sa requête et la réponse de l'API. L'égalité complète en octets des requêtes historiques ne peut pas être prouvée car ces corps n'ont jamais été stockés.

**Seul Ling est une nouvelle exécution du 6 octobre.** Les modèles de comparaison conservent leurs résultats du 2 août. Il s'agit d'entrées reconstruites correspondantes sur différentes dates de service, avec possiblement une infrastructure, un état de cache et des prix différents.

L'audit de la source a trouvé **48 outils Act**, corrigeant le compte de 41 de l'article plus ancien. Les 100 questions sont des cas en mode Act, donc chaque nouvelle requête utilise **temperature 0.15** et un **budget de sortie de 4,096 jetons**. Nous envoyons des outils structurés natifs via OpenRouter Chat Completions, sans remplacement d'effort de raisonnement ni invite de compatibilité. Le délai d'expiration par requête est de 180 secondes.

Le test capture une réponse et n'exécute aucun outil. Un modèle peut choisir une observation pertinente avant d'agir et quand même manquer la première étape canonique de la grille. C'est une comparaison de planificateurs de première action, pas une mesure de tâches de navigateur accomplies, de raisonnement visuel ou de récupération sur une longue session.

## Ce que signifie chaque score

Le **consensus d'action exacte** compare le premier nom d'outil et les arguments avec ceux des autres modèles sur le même cas. La normalisation trie les clés d'objet récursivement ; elle préserve les valeurs des arguments, l'ordre des tableaux, les arguments supplémentaires et les valeurs par défaut explicites. Deux réponses sans outil concordent entre elles. Une défaillance de requête ne fournit aucune action du modèle.

Le **consensus de nom d'outil** supprime les arguments et ne compare que la famille d'outils d'ouverture. **Outil idéal** et **idéal exact** utilisent la grille déterministe archivée, indépendamment du groupe de pairs. Les réponses en prose ne reçoivent aucun crédit d'outil idéal. **Valide selon le schéma / émis** vérifie si l'outil existe et si ses arguments satisfont le JSON Schema archivé ; émettre un appel seul n'établit pas la validité.

Avant d'introduire Ling, nous avons reproduit les pourcentages de consensus d'action exacte et de nom d'outil des treize modèles d'origine ainsi que leurs comptes d'émis, valides, noms idéaux et idéaux exacts à partir des 1,300 fichiers de cas enregistrés. Le consensus mesure l'accord plutôt que l'exactitude : une habitude largement partagée peut rester une première étape faible.

## La comparaison : bonne sélection d'outils, accord exact plus faible

Nous avons ajouté Ling au groupe de pairs d'origine de treize modèles et recalculé chaque ligne. Chaque modèle a désormais **treize autres pairs et 1,300 comparaisons**, plutôt que les douze pairs et 1,200 d'origine. Les quatorze modèles restent des pairs, y compris ceux hors du tableau uniquement texte. Ces pourcentages de consensus mis à jour diffèrent donc de l'article plus ancien. Les médianes sont aussi recalculées de façon cohérente comme la moyenne des deux observations médianes ; p95 utilise la méthode du rang le plus proche.

| Modèle | Consensus exact | Consensus d'outils | Valides / émis | Outil idéal | Idéal exact | Médiane | p95 | Coût déclaré |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Ling 3.1 Flash, nouveau** | 32.8% | **80.7%** | **92 / 93** | **42** | 15 | 3.19s | 10.18s | **$0.000** |
| DeepSeek V4 Flash 0731 | **50.9%** | 80.5% | 90 / 90 | 39 | 18 | 1.58s | 5.24s | $0.050 |
| Tencent HY3 | 47.2% | 78.7% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.246 |
| GLM-5.2 | 43.2% | 77.0% | 86 / 89 | 39 | **20** | 1.73s | 4.44s | $0.545 |
| Poolside Laguna XS 2.1 | 40.6% | 74.0% | 88 / 89 | 31 | 5 | **1.15s** | **2.15s** | $0.073 |
| MiniMax M3, référence multimodale | 40.9% | 75.2% | 86 / 89 | 33 | 17 | 2.86s | 7.34s | $0.504 |

Chaque ligne contient 100 réponses d'inférence. Les 93 appels émis de Ling sont tous natifs ; sept réponses ne contiennent aucun appel d'outil analysé. Aucune n'atteint la limite de jetons de sortie. Le coût additionne les champs `usage.cost` au niveau de la réponse enregistrés ; Ling a un enregistrement de coût pour chaque réponse. MiniMax est affiché comme référence supplémentaire, et non comme l'un des quatre trajets uniquement texte.

**Ling se classe douzième sur quatorze par consensus exact, tout en menant le consensus de famille d'outils.** Ces résultats peuvent coexister. Il choisit généralement la famille d'action que choisissent ses pairs, puis fournit des arguments différents. Il a aussi le compte d'outils idéaux le plus élevé parmi ces cinq trajets uniquement texte, bien qu'une avance d'un cas sur HY3 soit trop faible pour étayer une affirmation large de capacité. GLM conserve le résultat d'idéal exact plus fort avec 20 contre 15 pour Ling.

Les résultats par paires rendent la distinction plus facile à voir :

| Ling comparé à | Même famille d'outils, /100 | Même action exacte, /100 |
| --- | ---: | ---: |
| DeepSeek V4 Flash | **88** | 41 |
| Tencent HY3 | 83 | 33 |
| GLM-5.2 | 86 | 41 |
| Poolside Laguna XS 2.1 | 80 | 33 |
| MiniMax M3 | 80 | 33 |

Une source importante de désaccord est la profondeur de l'arbre d'accessibilité. Ling commence par `get_accessibility_tree` dans 43 cas. Il n'utilise que `filter: "visible"` dans huit de ces appels, tandis que dix-neuf précisent aussi `maxDepth: 10` et d'autres choisissent des profondeurs ou des filtres différents. Des arguments valides supplémentaires peuvent réduire l'accord exact sans rendre un appel non sûr. Le score mesure toute l'action proposée, y compris ces choix.

Il y a un vrai défaut de schéma : **le cas 092 émet `press_keys({key: "m"})`**, mais `m` est hors de l'enum de clé dans la définition d'outil envoyée. Nous conservons la réponse brute et marquons cet appel invalide. Les 92 autres appels émis satisfont le schéma archivé. Cela soutient la validation des arguments dans un agent même quand la couverture d'émission native est élevée.

## Disponibilité : 100 réponses ont pris 398 requêtes enregistrées

La nouvelle clé s'est authentifiée avec succès. Les erreurs d'OpenRouter ont identifié le **groupe partagé en amont** de Novita comme temporairement limité en débit. Une sonde de texte minimale et une vérification de nouvelle connexion ont aussi renvoyé HTTP 429, donc le problème dépassait une question de navigateur particulière.

La première passe de la suite a utilisé une concurrence de trois et l'option de délai nominal de 10 secondes après cas de l'exécuteur. Nous avons archivé les 100 résultats, puis repris les cas échoués avec des **rappels de 30 secondes et jusqu'à dix relances par cas**. Le premier tour de récupération a porté la couverture à 91 cas. Une passe finale a récupéré les neuf restants. Chaque cas conserve sa première inférence réussie ; les relances visent les requêtes rejetées.

| Étape de la campagne | Requêtes HTTP | Réponses d'inférence | Réponses HTTP 429 |
| --- | ---: | ---: | ---: |
| Première passe de la suite | 100 | **15** | **85** |
| Référence entière plus diagnostics de disponibilité | **398** | **100** | **298** |

Sur les 398 requêtes enregistrées, **390 appartiennent aux passes de la référence et huit aux diagnostics de disponibilité**. Les trois passes chronométrées de la référence totalisent **41.2 minutes**, y compris les délais de l'exécuteur et les rappels de relance, mais hors configuration, diagnostics et intervalles entre les processus. La médiane de 3.19 secondes du tableau ne mesure que les tentatives HTTP finales réussies, y compris le temps réseau et de génération. Elle ne décrit pas combien de temps un appelant attend à travers des échecs répétés.

C'est la limitation pratique la plus importante du résultat. Un prix de jetons gratuit aide une expérience par lot, mais un agent de navigateur a quand même besoin de réponses en temps utile. Les exécutions de comparaison historiques se sont terminées sans erreurs d'API ni relances à leur date de test. C'est une observation sur des dates et une infrastructure différentes, et non un classement permanent de fiabilité des modèles.

## Un coût nul nécessite quand même un contexte de service et de cache

Les 100 réponses de Ling déclarent **2,444,290 jetons d'invite**, **19,095 jetons d'achèvement** et **14,888 jetons de raisonnement** dans l'utilisation d'achèvement. L'API déclare **2,308,288 jetons d'invite en cache**, soit **94.4%** du total d'invites. Toutes les réponses identifient Novita comme fournisseur, et leur `usage.cost` totalisé est **$0**.

Le trajet capturé affiche des tarifs d'invite et d'achèvement nuls le 6 octobre. Le résultat de prix gratuit vient donc des tarifs du point de terminaison offert, tandis que la grande part de cache déclarée reste pertinente pour la latence. Il n'établit pas une mesure de vitesse sans cache ni une garantie de prix futur. Les factures historiques de la comparaison reflètent aussi leurs propres conditions de cache et les prix d'août.

Parmi les références, DeepSeek reste bon marché à cinq centimes pour son rejeu enregistré de 100 réponses et a un consensus exact plus fort avec une médiane plus basse. Laguna XS est le plus rapide à 1.15 secondes et coûte sept centimes dans son exécution enregistrée. Ling choisit plus d'outils idéaux et émet plus d'appels valides selon le schéma que l'un ou l'autre, mais son accord d'action exacte est plus faible et son trajet testé exige une récupération de relances substantielle. HY3 est plus lent à la médiane, tandis que GLM produit plus d'actions idéales exactes.

Le résultat donne à Ling une raison claire d'être testé davantage : **une bonne sélection de famille d'outils et une émission native large avec une facture de jetons observée nulle**. Il pose aussi une question de déploiement claire : un trajet avec une capacité plus stable préserve-t-il ce comportement. Cette exécution gratuite en groupe partagé fournit des preuves de planificateur encourageantes, mais sa disponibilité en première passe est trop faible pour le recommander comme seul point de terminaison synchrone d'agent de navigateur.

## Ling 3.0 Flash VL, Nex et l'exécution MiniMax antérieure

**Mis à jour le 7 octobre :** ce sont les résultats enregistrés de la comparaison Ling/Nex antérieure, ajoutés ici pour les lecteurs évaluant les deux générations. Ils utilisent **100 cas de planificateur uniquement texte, l'invite gelée du 23 mai, 41 outils et les grilles d'action idéale de mai archivées**. Aucune capture d'écran n'a été envoyée, y compris à Ling 3.0 Flash VL. Leur colonne d'accord de référence compare les noms d'outils avec **un modèle, Claude Sonnet 4.6**, plutôt que le consensus par paires de quatorze modèles ci-dessus.

| Modèle | Date d'exécution | Appels natifs / 100 | Idéal exact / 100 | Outil idéal / 100 | Alignement du nom d'outil avec Sonnet | Médiane | Coût déclaré / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Ling 3.0 Flash VL | 5 oct | 90 | **22** | **35** | 72% | **1.73s** | **$0.0098** |
| Nex-N2.5-Pro | 3 oct | **95** | 11 | 27 | 67% | 7.23s | $0.1500 |
| Nex-N2.5-mini | 3 oct | N/A | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3, exécution gelée de mai | 21 juin | 85 | 17 | 32 | **75%** | 3.10s | $1.0562 |

Dans ce protocole de mai, Ling 3.0 VL donne plus d'actions idéales exactes et de noms d'outils idéaux que Nex Pro ou MiniMax, avec la médiane et la facture observées les plus basses. Nex Pro émet plus d'appels natifs, tandis que MiniMax s'aligne plus souvent sur la sélection d'outils de Sonnet. La facture de Ling inclut une mise en cache d'invite substantielle et les tarifs promotionnels de Novita ; ce n'est pas une comparaison de prix sans cache.

Le trajet de Nex mini a rejeté **les 100 requêtes avec HTTP 404 avant l'inférence** car il ne pouvait pas accepter les outils structurés. Une vérification authentifiée du 5 octobre a reproduit le rejet. Sa qualité, sa latence d'inférence et sa facture restent **non notées**, plutôt que de compter ces erreurs de routage comme des réponses incorrectes du modèle.

Les comptes d'appels natifs dans ce tableau plus ancien sont la couverture d'émission, pas les comptes valides selon le schéma du tableau d'août : Ling 3.0 a un JSON d'argument malformé enregistré dans ses 90 appels natifs. Les deux lignes MiniMax représentent des exécutions de dates différentes et des interfaces différentes. Comparer directement les 15 actions idéales exactes de Ling 3.1 avec les 22 de Ling 3.0 n'établirait donc pas une régression entre les générations de modèles.

Le [rapport de comparaison de mai et la provenance de l'exécution brute](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-05-ling30-flash-vl/comparison.json) reproduisent ce tableau. La discussion complète du protocole reste dans l'[article Ling 3.0, Nex et MiniMax](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3).

## Preuves et reproduction

Les [cas bruts de Ling](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-10-06-openrouter-ling31-flash-full-7182_chrome_inclusionai_ling-3.1-flash) et les [artefacts d'analyse](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-06-ling31-flash) accompagnent cette publication. Les entrées complètes sont enregistrées dans `test/llm/freeze/full-replay-7182c21f.json`. Le script de préparation les reconstruit à partir de la révision Git épinglée et enregistre les empreintes SHA-256 des fichiers source, des questions et des grilles.

```powershell
node test/llm/prepare-frontier-replay.mjs
node test/llm/report-ling31-comparison.mjs --historical-only
```

Après avoir défini `OPENROUTER_API_KEY` dans l'environnement du processus, l'exécuteur peut rejouer ces entrées. Le README de l'analyse enregistre le cadencement et la configuration de relance de l'exécution en direct. Les identifiants API sont absents des requêtes et rapports enregistrés.

```text
Raw Ling cases and summary:
test/llm/results/2026-10-06-openrouter-ling31-flash-full-7182_chrome_inclusionai_ling-3.1-flash/

Comparison, provenance, rubrics, endpoint metadata, and availability evidence:
test/llm/analysis/2026-10-06-ling31-flash/

Offline report generator:
test/llm/report-ling31-comparison.mjs
```

```powershell
node test/llm/report-ling31-comparison.mjs
node scripts/build-blog.mjs
```

Étiquettes : #Ling31Flash #Ling30FlashVL #NexN25 #inclusionAI #DeepSeekV4 #TencentHY3 #GLM52 #Poolside #LagunaXS #MiniMaxM3 #OpenRouter #ToolCalling #BrowserAgent #WebBrain
