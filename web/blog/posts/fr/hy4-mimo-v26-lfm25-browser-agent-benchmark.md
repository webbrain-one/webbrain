---
title: HY4, MiMo V2.6 et Liquid LFM2.5 : 600 tests d'agents de navigateur
slug: hy4-mimo-v26-lfm25-browser-agent-benchmark
sortOrder: -350
date: 2026-10-14
readTime: 9 min read
description: Quatre nouveaux planificateurs OpenRouter et deux séries de captures d'écran : HY4 Preview, MiMo V2.6 Pro et Flash, et Liquid LFM2.5. Entrées épinglées, consensus de dix-sept modèles, latence et coût mesurés, et résultats bruts commités.
excerpt: MiMo Pro domine les quatre nouveaux planificateurs en consensus et en choix d'outil idéal. Flash atteint 81 captures réussies avec une médiane de planification de 1,20 seconde et une facture d'un centime. HY4 et Liquid restent en retrait sur la concordance d'action exacte.
titleTag: Benchmark navigateur HY4, MiMo V2.6 et Liquid LFM2.5 - Blog WebBrain
ogTitle: HY4, MiMo V2.6 et Liquid LFM2.5 : 600 tests d'agents de navigateur
ogDescription: 400 cas de planificateur et 200 captures d'écran, zéro erreur d'API. Les mêmes entrées archivées, des références historiques datées, de vraies factures d'usage et toute la preuve brute.
twitterTitle: HY4 vs MiMo V2.6 vs Liquid LFM2.5 dans WebBrain
twitterDescription: Consensus de planificateurs sur dix-sept modèles plus les résultats de captures de MiMo face à Qwen3.8 et GLM-5.3 Flash. Qualité de la première action, vision, latence et coût mesurés séparément.
keywords:
  - Tencent HY4 Preview
  - MiMo V2.6 Pro
  - MiMo V2.6 Flash
  - Liquid LFM2.5-24B-A2B
  - OpenRouter
  - browser agent benchmark
  - tool calling
  - vision model
  - open weights
tags:
  - Tencent HY4 Preview
  - MiMo V2.6 Pro
  - MiMo V2.6 Flash
  - Liquid LFM2.5-24B-A2B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**MiMo-V2.6-Flash est le résultat budgétaire le plus net de ce nouveau lot :** 81 réussites strictes sur captures, une **médiane de planification de 1.20s** et une **facture de $0.0110 pour 100 requêtes de planificateur**. Nous l'avons testé aux côtés de Tencent HY4 Preview, MiMo-V2.6-Pro et Liquid LFM2.5-24B-A2B : **400 nouveaux cas de première action de planificateur et 200 nouvelles captures d'écran**, tous achevés sans erreur d'API ni nouvelle tentative. Leurs points forts différents prennent plus de sens lorsque la planification, la vision, la latence de service et le coût restent dans des colonnes séparées.

**Pro domine les nouveaux planificateurs en consensus et en nombre d'outils idéaux ; Flash remporte le compromis mesuré entre budget et captures.** HY4 émet le plus de premiers appels valides selon le schéma du nouveau groupe, tandis que Liquid expédie rapidement depuis un modèle bien plus petit. Les deux restent en retrait du duo MiMo sur la concordance d'action exacte, aucun ne devient donc un remplacement automatique des planificateurs historiques plus forts dans ce test.

## Quatre modèles très différents

Cet article prolonge notre [benchmark de planificateurs frontière américains et chinois](/blog/american-chinese-open-model-frontier-gap-benchmark) et notre [comparaison Qwen3.8 Flash vs GLM-5.3 Flash](/blog/qwen38-flash-vs-glm53-flash). Les quatre nouvelles routes OpenRouter prennent en charge les outils natifs ; seul le duo MiMo accepte les captures d'écran.

| Modèle | Total annoncé / paramètres actifs | Entrées sur la route demandée | Contexte annoncé |
| --- | --- | --- | ---: |
| Tencent HY4 Preview | 770B / 49B backbone | Texte | 1,048,576 |
| MiMo-V2.6-Pro | 1.02T / 42B | Texte, image, vidéo, audio | Jusqu'à 1,050,000 |
| MiMo-V2.6-Flash | 309B / 15B | Texte, image, vidéo, audio | Jusqu'à 1,050,000 |
| Liquid LFM2.5-24B-A2B | 24B / environ 2B | Texte | 128,000 sur cette route |

[La fiche HY4 de Tencent](https://huggingface.co/tencent/Hy4-preview) décrit un MoE à 78 couches avec attention dispersée à porte et réutilisation d'index entre couches. Ses comptes de backbone excluent une couche séparée de prédiction multi-tokens de 10B. Tencent signale aussi l'excès de raisonnement et la sur-vérification comme limites de la version preview. Un test de première action peut évaluer son expédition initiale, mais ne peut pas établir la quantité de travail qu'il achève sur une longue session.

Les fiches de [MiMo Pro](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Pro-RL) et de [MiMo Flash](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Flash-RL) décrivent des backbones de langage dispersés, des composants visuels et audio natifs, et un apprentissage par renforcement sur des domaines et des harnais d'agents. Pro dispose d'une capacité stockée bien supérieure. Cela n'implique pas qu'il doive gagner un test contraint de description de captures ni répondre plus vite via un fournisseur particulier.

[La sortie du 13 octobre de Liquid](https://www.liquid.ai/blog/lfm2-5-24b-a2b) est un modèle de poids ouverts plus petit pour les agents locaux. Il combine courtes convolutions à porte, attention par requêtes groupées et experts clairsemés ; contrairement à son prédécesseur, il est uniquement à raisonnement. Liquid annonce un contexte de 131,072 pour le checkpoint, tandis que cet endpoint OpenRouter liste 128,000. Nous avons testé sa route hébergée, ces mesures ne sont donc pas des résultats de vitesse ou de mémoire sur appareil local. Les comptes actifs décrivent le travail par token, pas le total des poids à charger.

## Aligner les entrées avant de comparer les scores

Les quatre planificateurs rejouent la source complète d'août **`7182c21f`** : **100 cas Chrome Act, 48 outils natifs, temperature 0.15 et max_tokens 4,096**. Nous n'appliquons aucune overriding de reasoning-effort, de pliage de prompt ni de syntaxe de compatibilité. Seul l'ID de modèle demandé change. Les nouveaux fichiers enregistrent à la fois la requête et la réponse brute de l'API.

L'audit hors ligne reproduit d'abord le consensus, les appels valides selon le schéma, l'outil idéal et les comptes d'idéal exact des treize modèles d'origine à partir de **1,300 réponses historiques**. Nous ajoutons ensuite ces quatre séries complètes et re-évaluons l'ensemble du **vivier de dix-sept modèles**, avec seize pairs et **1,600 comparaisons par modèle**. Les pourcentages anciens des treize modèles ne sont pas recopiés tels quels dans le nouveau tableau.

Le consensus exact compare le premier outil proposé et ses arguments après tri récursif des clés d'objet. Les valeurs, les valeurs par défaut et les arguments supplémentaires restent significatifs. Le consensus d'outils ignore les arguments. La validité du schéma et l'action idéale canonique archivée sont des vérifications distinctes. Les réponses sans outil peuvent concord entre elles ; le consensus mesure la concordance, pas la vérité terrain. Aucun outil de navigateur n'est exécuté.

**Seuls les quatre nouveaux planificateurs et les deux séries de captures de MiMo sont des inférences du 14 octobre.** Les pairs de planificateurs conservent les résultats du 2 août, les références de captures Qwen/GLM conservent les résultats du 27 août, et la ligne de captures de Ling réutilise sa série du 7 octobre. Leur infrastructure, leurs prix, leurs caches et leurs dates de service diffèrent. Les corps anciens des planificateurs ont été omis ; la reconstruction de la source vérifie la charge utile voulue correspondante sans prouver l'égalité de bytes historique complète. Les horodatages UTC bruts commencent le 13 octobre ; la date locale de test est le 14 octobre à Istanbul.

## Qualité du planificateur, vitesse et la facture réelle

Les rangs ci-dessous proviennent des dix-sept modèles ; le tableau montre les quatre nouvelles routes et cinq références historiques utiles. Le vivier complet reste dans le rapport enregistré.

| Rang | Modèle | Consensus exact | Consensus d'outils | Valides / émis | Outil idéal | Idéal exact | Médiane | p95 | Coût / 100 |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | DeepSeek V4 Flash 0731 | 50.9% | 79.6% | 90 / 90 | 39 | 18 | 1.58s | 5.24s | $0.0504 |
| 2 | Tencent HY3 | 47.4% | 77.8% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.2459 |
| 3 | MiMo-V2.6-Pro | 43.6% | 78.6% | 95 / 95 | 44 | 16 | 6.12s | 46.68s | $0.1246 |
| 6 | GLM-5.2 | 42.8% | 75.9% | 86 / 89 | 39 | 20 | 1.73s | 4.44s | $0.5452 |
| 7 | MiMo-V2.6-Flash | 41.9% | 73.0% | 96 / 97 | 37 | 17 | 1.20s | 4.26s | $0.0110 |
| 9 | MiniMax M3 | 40.6% | 74.6% | 86 / 89 | 33 | 17 | 2.86s | 7.34s | $0.5038 |
| 10 | Poolside Laguna XS 2.1 | 39.6% | 73.2% | 88 / 89 | 31 | 5 | 1.15s | 2.15s | $0.0729 |
| 14 | Tencent HY4 Preview | 27.5% | 78.6% | 98 / 98 | 36 | 16 | 5.81s | 11.64s | $0.2961 |
| 15 | Liquid LFM2.5-24B-A2B | 24.9% | 68.2% | 94 / 95 | 23 | 6 | 1.83s | 6.68s | $0.0829 |

HY4 émet **98 premiers appels natifs**, dont **98** satisfont le schéma archivé, et atteint **36 noms d'outil idéal**. Sa médiane de 5.81s et sa facture de $0.2961 appartiennent à la route Tencent testée. Le modèle plus petit d'HY3 conserve son propre résultat daté ; la re-évaluation partagée des dix-sept modèles rend leurs colonnes de concordance comparables sans impliquer des conditions de service identiques.

Le **consensus exact de 27.5%** d'HY4 reste bien en dessous des 47.4% d'HY3, même si son **consensus d'outils de 78.6%** dépasse légèrement les 77.8% d'HY3. Il choisit souvent la même grande famille d'outils avec des arguments différents. Ce résultat fournit une preuve d'expédition propre, mais n'établit pas une mise à niveau du planificateur par rapport à HY3 ni ne soutient une affirmation sur la qualité du raisonnement en tâche longue.

MiMo Pro se classe **troisième du vivier complet de dix-sept modèles** et domine les quatre nouveaux modèles avec **43.6% de consensus exact, 44 outils idéaux et 95 premiers appels valides**. Sa position ne dépasse que de peu le score de concordance de Sonnet, le rang n'est donc pas la preuve d'un avantage de capacité large. Son **p95 de 46.68s** est une limite de service importante pour un planificateur interactif. Sur le cas 070, l'utilisateur dit simplement « log in » sur une page Nouvel onglet vide. Pro demande quel site utiliser, ce qui correspond à la famille d'outil idéal ; sa question plus longue, ses options et son explication manquent la chaîne d'arguments exacte du barème. C'est une clarification utile, même lorsqu'elle diverge d'un pair qui lit d'abord la page vide. Ni le désaccord ni la latence n'identifient à eux seuls la cause sous-jacente.

Flash émet **97 premiers appels natifs**, dont **96 valides selon le schéma**, avec la facture et la médiane les plus basses des nouvelles séries. Liquid émet **95 premiers appels natifs**, dont **94 valides**, et répond avec une **médiane de 1.83s**. Le chemin actif minuscule de Liquid rend son résultat hébergé intéressant, mais Flash est à la fois plus rapide et moins cher dans ces séries ; le prix hébergé ne suit pas le seul compte de paramètres actifs.

Liquid reste aussi en retrait sur la conformité de routage : **23 outils idéaux, six idéaux exacts et 24.9% de consensus exact**. Il lit d'abord l'arbre d'accessibilité dans 56 cas. Cela peut être une étape d'observation utile, mais cette suite ne l'exécute pas et ne teste pas si le modèle se rattrape pour achever la tâche. Une couverture native élevée n'efface pas les résultats plus faibles de concordance et d'action idéale.

Deux défauts concrets de premier appel subsistent : le **cas 058 de Flash** émet `extract_data({headings: ""})` sans le champ `type` requis ; le **cas 092 de Liquid** émet `press_keys({key: "m"})`, hors de l'enum de touches envoyé. Nous marquons les deux comme invalides et conservons les réponses d'origine. Les premiers appels d'HY4 et de Pro n'ont aucun défaut de schéma dans cette série. L'appel de fonctions natif profite toujours de la validation des arguments avant l'exécution.

Il y a aussi des réponses légitimes en prose. Le cas 082 demande la capitale de la France ; une réponse correcte « Paris » sans outil réduit la couverture d'appels natifs et manque l'action `done` canonique. Nous ne convertissons pas de telles réponses en appels d'outils pour améliorer les scores. Les nouvelles séries comptent **2, 5, 3 et 5 réponses sans outil**, respectivement, dans l'ordre HY4/Pro/Flash/Liquid. Aucune n'est une défaillance d'API.

Les réponses multi-appels exigent le même soin : **6, 3, 11 et 1 réponses** contiennent plusieurs appels natifs. Le benchmark compare et valide uniquement leur **premier** appel. Les autres appels restent dans la preuve brute et ne sont ni exécutés ni notés. La validité du premier appel n'affirme pas que chaque action proposée dans une réponse est valide.

## Vision : Flash domine cette petite cohorte

Les deux routes MiMo reçoivent **100 vraies captures 1280×720**, le prompt de production d'origine à six sections, un texte utilisateur fixe, une temperature **0** et un maximum de **800 tokens**. Les kwargs d'origine de désactivation de la réflexion sont conservés, sans overriding de raisonnement supplémentaire ni épinglage de fournisseur. HY4 et Liquid ne reçoivent aucune image et restent non notés en vision.

Le rapport vérifie la parité image/prompt/question/barème/évaluateur et reproduit les **300 notes enregistrées de Qwen/GLM/Ling**. Une réussite stricte combine suffisamment de preuve pondérée de sous-chaînes avec le seuil du cas et la barrière de vérifications critiques. Les six sections numérotées sont une mesure de couverture distincte, pas une exigence autonome de réussite stricte. La correspondance littérale peut rejeter un synonyme reconnu, et le score n'est pas une mesure humaine de l'intelligence visuelle générale.

| Modèle | Réussites strictes / 100 | Barème moyen | Médiane | p95 | Coût / 100 |
| --- | ---: | ---: | ---: | ---: | ---: |
| MiMo-V2.6-Flash | 81 | 94.3% | 1.91s | 4.59s | $0.0214 |
| Qwen3.8 Flash | 79 | 94.8% | 8.49s | 13.43s | $0.0411 |
| MiMo-V2.6-Pro | 77 | 94.0% | 5.73s | 11.59s | $0.0645 |
| GLM-5.3 Flash | 76 | 93.8% | 5.49s | 8.92s | $0.0211 |
| Ling 3.0 Flash VL | 65 | 88.1% | 3.46s | 4.88s | $0.0054 |

Les **81 réussites** de Flash dominent les cinq lignes, contre **77** pour Pro. Sa médiane de captures est de **1.91s**, comparée aux **5.73s** de Pro, et sa facture de $0.0214 représente environ un tiers des $0.0645 de Pro. Qwen et GLM restent des références datées ; la facture ancienne de GLM reflète sa promotion de lancement d'août, pas l'affirmation que ce prix reste disponible aujourd'hui. De petits écarts de réussites issus d'une série chacun n'établissent pas un classement statistique stable.

**Ling 3.0 Flash VL est une référence historique de vision compatible.** Son [test de captures du 7 octobre](/blog/ling30-flash-vl-compared-with-budget-vision-models) utilisait les mêmes 100 hashes d'image, le prompt système/utilisateur, la temperature 0, le maximum de 800 tokens, les kwargs de désactivation de la réflexion et un évaluateur inchangé. Ses 65 réussites ont coûté $0.0054, environ un quart de la facture de Flash, avec une médiane de 3.46 secondes. Cette facture reflète la promotion datée et l'état du cache de Novita. Le test précédent de planificateur texte de Ling utilisait le protocole de 41 outils de mai, il n'entre donc pas dans le classement des planificateurs de dix-sept modèles ci-dessus. Aucune nouvelle inférence de Ling n'a été lancée pour cet ajout.

Qwen conserve le **barème pondéré moyen le plus élevé, 94.8%**, contre 94.3% pour Flash. Flash et Qwen réussissent tous deux 75 captures ; Flash en réussit six seul et Qwen quatre seul. Flash et Pro partagent aussi 75 réussites, avec six uniquement pour Flash et deux uniquement pour Pro. Les réussites de seuil strict et la preuve moyenne récupérée décrivent des aspects différents des mêmes réponses.

Taux de réussite stricte par difficulté, vingt images par bande :

| Bande | MiMo-V2.6-Flash | Qwen3.8 Flash | MiMo-V2.6-Pro | GLM-5.3 Flash | Ling 3.0 VL |
| --- | ---: | ---: | ---: | ---: | ---: |
| Facile | 85% | 70% | 85% | 80% | 70% |
| Basique | 75% | 85% | 80% | 70% | 70% |
| Intermédiaire | 90% | 85% | 80% | 85% | 65% |
| Avancé | 75% | 80% | 65% | 80% | 70% |
| Exigeant | 80% | 75% | 75% | 65% | 50% |

Flash obtient **4/5 en OCR multilingue**, contre **2/5** pour Pro. Il traite aussi les cinq cas de paiement, e-mail, graphique, photo et carte. Pro gagne la comparaison de calendrier 4/5 contre 3/5 et l'occlusion/contraste 5/5 contre 4/5. Chaque catégorie ne compte que cinq cas, une seule capture change donc son pourcentage de vingt points.

Les échecs partagés restent importants : **les deux modèles MiMo obtiennent 0/5 sur les superpositions modales et 1/5 sur la validation de formulaire**, comme Qwen3.8 et GLM-5.3 dans leurs séries enregistrées. Le nombre global plus élevé de réussites de Flash ne supprime pas ces faiblesses contractuelles précises.

Toutes les nouvelles sorties de captures sont non vides et comportent six sections analysées. **Aucune série MiMo n'atteint le plafond de tokens.** Pro signale **1,438 tokens de raisonnement** dans l'usage de complétion malgré les kwargs de désactivation ; Flash signale zéro. La série enregistrée de Ling signale **33,885 tokens de raisonnement et 22 réponses limitées par la longueur**, avec 98 sorties à six sections analysées, sous ce même budget. Sa route n'a pas non plus éliminé le raisonnement signalé ; le score mesure donc la configuration livrée, pas le plafond du modèle avec des contrôles de raisonnement différents. Les raisons de fin historiques de Qwen/GLM n'ont pas été captées, leurs comptes d'écrêtage restent donc inconnus. Les flux bruts de MiMo et de Ling préservent la preuve de raisonnement ; les champs historiques `reasoningChars: 0` sont une convention ancienne de l'analyseur.

## Cache, fournisseur et contexte budgétaire

L'usage de tokens du planificateur explique pourquoi les prix affichés seuls passent à côté d'une grande partie de la facture :

| Planificateur | Tokens de prompt | Tokens de complétion | Tokens de raisonnement dans la complétion | Part de prompt en cache |
| --- | ---: | ---: | ---: | ---: |
| Tencent HY4 Preview | 2,317,050 | 12,780 | 9,158 | 89.1% |
| MiMo-V2.6-Pro | 2,334,035 | 13,593 | 9,517 | 89.5% |
| MiMo-V2.6-Flash | 2,333,851 | 3,159 | 0 | 98.2% |
| Liquid LFM2.5-24B-A2B | 2,412,778 | 30,106 | 28,066 | 97.6% |

Le prompt système et les outils se répètent d'un cas à l'autre, offrant à chaque modèle une réutilisation de cache signalée substantielle. La route Makora de Flash liste un prix de lecture en cache particulièrement bas ; la remise de lecture en cache de Liquid est bien plus faible par rapport à son tarif d'entrée, et son raisonnement contribue aussi aux tokens de complétion. Cela aide à expliquer pourquoi le modèle plus petit de Liquid coûte plus cher dans la relecture hébergée. Une future série sans cache, un autre fournisseur ou des sorties plus longues auraient une autre facture.

Les 100 réponses de planificateur d'HY4 identifient Tencent. Flash utilise Makora pour les deux suites ; Liquid utilise son propre fournisseur. Les réponses de planificateur de Pro utilisent DeepInfra et Novita, tandis que toutes les captures de Pro utilisent DeepInfra. Les routes ont été choisies automatiquement. L'endpoint Tencent capté d'HY4 a aussi une tarification selon l'heure ; nous utilisons la facture signalée par l'API plutôt que d'appliquer un seul tarif vedette à chaque token.

Six exécuteurs indépendants fonctionnent simultanément, avec trois requêtes par modèle de planificateur et deux par modèle de vision. La médiane de latence utilise la moyenne des deux requêtes réussies du milieu ; p95 est le 95e percentile au rang le plus proche. Les deux incluent le temps réseau, fournisseur et de génération. Ce ne sont pas des mesures isolées de calcul du modèle ni de débit sans cache.

Toutes les latences de référence sont recalculées avec cette même procédure. Une médiane peut différer légèrement d'un article antérieur qui sélectionnait l'observation médiane inférieure, comme la médiane de captures de Qwen de 8.49 secondes ici contre 8.42 secondes dans la publication d'origine.

La campagne du 14 octobre enregistre **606 requêtes Chat Completions : 600 cas notés plus six preflights séparés**, avec zéro erreur d'API et zéro nouvelle tentative. Les séries notées ont coûté **$0.6005** au total ; en incluant les preflights, la facture observée est de **$0.6335**. Aucune de ces 600 nouvelles réponses ne se termine par une limite de longueur. Les séries de référence historiques réutilisées sont exclues de cette facture de campagne. Les clés d'API et les en-têtes d'autorisation sont exclus de la preuve.

Pour cette charge de travail, **Flash est le nouveau choix budgétaire par défaut le plus solide à étudier** : bon marché, expédition rapide, le nombre de réussites de captures le plus élevé ici et une entrée multimodale large. HY4 et Pro méritent toujours une évaluation par leurs choix d'outil idéal et la validité de leurs arguments, plutôt que d'être réduits à un seul rang de consensus. Liquid est le membre du groupe orienté agents locaux, avec un résultat utile d'expédition hébergée ; évaluer son avantage sur appareil exige une vraie série locale. Ces conclusions concernent l'action d'ouverture mesurée et le contrat de captures, pas l'achèvement de tâches à long horizon.

## Résultats bruts et reproduction

[Le répertoire d'analyse](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-14-hy4-mimo26-lfm25) contient le rapport des dix-sept modèles, les hashes des cas, les actions idéales archivées, les régressions historiques, les différences de réussites par paire, les métadonnées de fournisseurs, les temps de campagne et les journaux des six exécuteurs. Les [résultats bruts du planificateur](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results) utilisent l'étiquette `2026-10-14-openrouter-hy4-mimo26-lfm25-full-7182` ; les [résultats bruts de vision de MiMo](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results) utilisent `2026-10-14-openrouter-mimo26-vision`. Des répertoires de preflights séparés sont commités à côté.

Chaque nouveau cas de planificateur enregistre la requête complète et la réponse de l'API. Chaque nouveau cas de vision enregistre le SSE brut, le texte final, l'usage, le fournisseur, la raison de fin, la latence, les métadonnées du prompt et les hashes d'image ; les PNG partagés restent dans le corpus. Les 600 résultats de nouveaux cas et les six preflights accompagnent cet article. [Les 100 cas bruts de vision de Ling](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget_inclusionai_ling-3.0-flash-vl_production) sont déjà commités ; cette mise à jour les revérifie et les réutilise.

```powershell
node test/llm/report-hy4-mimo26-lfm25.mjs
npm run test:vision:validate
node scripts/build-blog.mjs
```

Le README d'analyse consigne les réglages en direct et les commandes de reconstruction. L'orchestrateur refuse d'écraser la preuve enregistrée ; choisissez des étiquettes neuves pour les inférences futures. La régression historique et la génération du rapport n'exigent aucune clé d'API.

Étiquettes : #HY4 #MiMoV26 #LiquidAI #LFM25 #OpenRouter #BrowserAgent #ToolCalling #Vision #WebBrain
