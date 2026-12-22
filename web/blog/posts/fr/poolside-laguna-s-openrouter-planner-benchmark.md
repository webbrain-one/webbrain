---
title: >
  Poolside Laguna S 2.1 atteint 71% avec une requête de raisonnement élevé, mais reste derrière Hy3
slug: poolside-laguna-s-openrouter-planner-benchmark
sortOrder: -90
date: 2026-07-21
readTime: 9 min read
description: >
  Laguna S 2.1 de Poolside bat Hy3 sur deux benchmarks SWE publiés et MiniMax M3 sur Terminal-Bench 2.1. Il a obtenu 65% lors de l'exécution figée par défaut du planner de WebBrain et 71% avec une requête de raisonnement élevé d'OpenRouter, toujours sous Hy3 et M3.
excerpt: >
  Laguna S 2.1 est bien plus propre que Laguna XS et extraordinairement bon marché sur OpenRouter. Une requête de raisonnement élevé a fait passer l'alignement sur Sonnet de 65% à 71%, mais a réduit les appels d'outils analysés de 86 à 78 et n'a toujours pas rattrapé Hy3 ni MiniMax M3.
titleTag: >
  Benchmark du planner WebBrain avec Poolside Laguna S 2.1 sur OpenRouter - Blog WebBrain
ogTitle: >
  Laguna S 2.1 atteint 71% dans WebBrain avec une requête de raisonnement élevé
ogDescription: >
  Poolside Laguna S 2.1 a obtenu 65% avec le raisonnement par défaut et 71% avec une requête à effort élevé. Il est rapide et bon marché, mais la deuxième exécution a aussi augmenté les sorties sans outil.
twitterTitle: >
  Benchmark du planner WebBrain avec Poolside Laguna S 2.1
twitterDescription: >
  Laguna S 2.1 : 65% d'alignement Sonnet par défaut, 71% avec une requête de raisonnement élevé. Bien moins cher et plus rapide que M3, mais toujours sous Hy3/M3 avec un compromis de sorties sans outil.
keywords:
  - WebBrain
  - Poolside
  - Laguna S 2.1
  - OpenRouter
  - Tencent Hy3
  - MiniMax M3
  - Inkling
  - open-weight model
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Poolside
  - Laguna S 2.1
  - Tencent Hy3
  - MiniMax M3
lede: >
  [Le lancement de Laguna S 2.1 par Poolside](https://poolside.ai/blog/introducing-laguna-s-2-1) avance une affirmation convaincante sur l'efficacité : un modèle de code américain à poids ouverts, 118B-A8B, proche de Tencent Hy3 sur Terminal-Bench 2.1, devant lui sur deux benchmarks SWE et devant MiniMax M3 sur Terminal-Bench. C'est exactement le genre de modèle bon marché et auto-hébergeable que nous voulons voir défier les récents leaders chinois des planners. Nous l'avons exécuté deux fois sur le benchmark figé des 100 cas du premier outil de l'agent navigateur de WebBrain. L'exécution OpenRouter par défaut s'est établie à 65% d'alignement Sonnet ; une requête explicite de raisonnement élevé l'a portée à 71%. Cela comble une grande partie de l'écart, mais réduit aussi les appels d'outils analysés de 86 à 78 et reste derrière Hy3 à 73% et MiniMax M3 à 75%.
---

## Pourquoi les chiffres du lancement ont attiré notre attention

Le tableau publié par Poolside place **Laguna S 2.1 (118B-A8B)** dans une catégorie sérieuse d'agents de code :

| Benchmark publié | Laguna S 2.1 | Tencent Hy3 | Inkling | MiniMax M3 |
| --- | ---: | ---: | ---: | ---: |
| Terminal-Bench 2.1 | 70.2 | 71.7 | 63.8 | 66.0 |
| SWE-Bench Multilingual | 78.5 | 75.8 | — | — |
| SWE-Bench Pro, jeu de données public | 59.4 | 57.9 | 54.3 | — |
| DeepSWE | 40.4 | — | — | — |
| SWE Atlas, Q&A de base de code | 46.2 | — | — | — |
| Toolathlon Verified | 49.7 | — | 45.5 | — |

La comparaison avec Hy3 est presque exactement ce que suggère le titre : Laguna S est à 1.5 points derrière sur Terminal-Bench, puis 2.7 points devant sur SWE-Bench Multilingual et 1.5 points devant sur SWE-Bench Pro. Poolside le place aussi 4.2 points au-dessus de MiniMax M3 sur Terminal-Bench 2.1.

Ce ne sont pas des chiffres internes secrets. Poolside publie [les trajectoires derrière ses essais d'évaluation finaux](https://trajectories.poolside.ai), ce qui est remarquablement utile. Il reste une mise en garde méthodologique importante : la page de lancement indique que pass@1 est moyenné sur quatre tentatives par tâche, sauf DeepSWE, SWE Atlas et Toolathlon à trois tentatives, et son tableau comparatif retient le score maximal disponible du fournisseur, de l'auteur du benchmark ou d'un tiers pour la plupart des modèles. C'est un aperçu utile, mais pas une seule exécution indépendante uniforme.

Plus important encore, ce sont des benchmarks de code et de terminal à horizon long. WebBrain pose une question produit plus étroite : étant donné un vrai prompt d'agent navigateur et 41 outils disponibles, le modèle choisit-il une première action valide ?

## Ce qu'est Laguna S 2.1

[La fiche du modèle](https://huggingface.co/poolside/Laguna-S-2.1) décrit un modèle creux Mixture-of-Experts avec 118B de paramètres totaux et environ 8B actifs par token. Il compte 48 couches, une fenêtre de contexte native de 1M de tokens, un raisonnement entrelacé entre les appels d'outils, des poids téléchargeables et une licence OpenMDW 1.1.

Au moment de cette exécution, [l'endpoint payant d'OpenRouter](https://openrouter.ai/poolside/laguna-s-2.1) affichait :

| Propriété | Laguna S 2.1 sur OpenRouter |
| --- | --- |
| Entrée | Texte uniquement |
| Sortie | Texte |
| Contexte payant | 1,048,576 tokens |
| Sortie maximale payante | 131,072 tokens |
| Prix d'entrée payant | $0.10 / 1M tokens |
| Prix de sortie payant | $0.20 / 1M tokens |
| Prix d'entrée en cache | $0.01 / 1M tokens |
| Contexte gratuit | 262,144 tokens |
| Sortie maximale gratuite | 32,768 tokens |

Ce prix est véritablement disruptif. Il est assez bas pour l'utiliser comme planner de routine, et non comme simple curiosité de benchmark. Les poids sont aussi disponibles pour un déploiement local et air-gapped, donc c'est plus qu'une histoire d'API subventionnée.

L'inconvénient est immédiat pour un agent navigateur : **il n'y a pas d'entrée image**. Laguna S est de texte à texte. Comme Tencent Hy3 aujourd'hui, il peut être évalué comme planner sur le texte de la page et les données d'accessibilité, mais il ne peut pas être le modèle multimodal complet de WebBrain.

## Ce que nous avons exécuté

Nous avons utilisé la même référence figée du 23 mai 2026 que les billets récents sur Laguna XS, Hy3, MiniMax, Qwen et les modèles locaux : le prompt système de Claude Sonnet 4.6 et son schéma à 41 outils, hash système `5c4fac1387025050`.

Nous avons d'abord essayé le modèle exact demandé :

```text
poolside/laguna-s-2.1:free
```

OpenRouter l'a rejeté avant l'inférence avec `No endpoints available matching your guardrail restrictions and data policy`. L'endpoint gratuit autorise Poolside à utiliser les entrées et sorties pour l'amélioration du modèle, tandis que ce compte OpenRouter bloque les fournisseurs avec entraînement activé. [OpenRouter documente ce comportement de routage](https://openrouter.ai/docs/guides/privacy/provider-logging/). Nous n'avons pas affaibli le réglage de confidentialité du compte juste pour que le benchmark passe.

Nous avons donc exécuté le même modèle via sa route payante très bon marché sur OpenRouter, compatible avec la politique de confidentialité existante :

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-s-2.1 \
  --tag 2026-07-21-openrouter-laguna-s-paid \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Il s'agissait d'une exécution native OpenAI avec outils structurés. La réflexion était active sur l'endpoint OpenRouter — les relevés d'usage incluent 9,350 tokens de raisonnement — et aucun repli de gabarit de chat n'a été utilisé. L'exécuteur standard de WebBrain conserve ses réglages fixes de basse température pour le premier outil, au lieu d'adopter une recette d'échantillonnage propre au modèle. C'est intentionnel : la question est de savoir si Laguna S fonctionne dans le même emplacement de planner que les lignes existantes.

Nous avons ensuite répété les 100 cas avec la requête de raisonnement à effort élevé normalisée d'OpenRouter :

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-s-2.1 \
  --tag 2026-07-21-openrouter-laguna-s-paid-high \
  --reasoning-effort high \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Fichiers de résultats :

```text
test/llm/results/2026-07-21-openrouter-laguna-s-paid_chrome_poolside_laguna-s-2.1_frozen
test/llm/results/2026-07-21-openrouter-laguna-s-paid-high_chrome_poolside_laguna-s-2.1_frozen
```

## Résultat principal

| Métrique | Raisonnement par défaut | Raisonnement élevé demandé |
| --- | ---: | ---: |
| Cas terminés | 100/100 | 100/100 |
| Erreurs de transport | 0 | 0 |
| Appels d'outils natifs analysés | 86/100 | 78/100 |
| Noms d'outils valides du schéma figé | 86/86 | 78/78 |
| Noms d'outils malformés | 0 | 0 |
| Sorties sans outil | 14/100 | 22/100 |
| Correspondance exacte stricte du premier appel | 15/100 | 15/100 |
| Correspondance d'outil idéal | 33/100 | 35/100 |
| Correspondance Sonnet, tous cas | 65.0% | **71.0%** |
| Correspondance Sonnet, quand Sonnet a utilisé un outil | 65.2% | **69.6%** |
| Décisions sans outil de Sonnet correspondées | 5/8 | **7/8** |
| Latence moyenne | 1.57s | 2.15s |
| Latence médiane | 1.04s | 1.52s |
| Latence p95 | 5.23s | 5.17s |
| Cas le plus lent | 12.25s | 11.76s |
| Coût rapporté par OpenRouter | $0.0286 | $0.0227 |

Le raisonnement élevé a nettement amélioré l'alignement sur cet échantillon : six correspondances Sonnet de plus sur tous les cas et quatre de plus sur les 92 cas où Sonnet a utilisé un outil. Il a aussi correspondu à sept des huit décisions sans outil de Sonnet au lieu de cinq.

Le compromis est inhabituel. Le raisonnement élevé a produit **moins** d'actions envoyables : 78 appels d'outils au lieu de 86, avec des sorties sans outil passant de 14 à 22. Les correspondances exactes du premier appel n'ont pas bougé du tout. Le modèle est devenu plus proche de Sonnet en agrégé tout en devenant moins fiable pour réellement émettre un outil.

Les deux exécutions ont été excellentes sur le plan opérationnel. La latence médiane est restée sous deux secondes, chaque rejeu a coûté moins de trois centimes, et chaque appel analysé a utilisé un nom de fonction valide du schéma figé. Laguna S n'a pas reproduit le problème de noms de fonction malformés de Laguna XS.

## Son niveau de réflexion peut-il vraiment être augmenté ?

[L'API de raisonnement unifiée d'OpenRouter](https://openrouter.ai/docs/guides/best-practices/reasoning-tokens) accepte `reasoning: { effort: "high" }`, et l'endpoint a accepté cette requête. Il y a deux raisons de ne pas exagérer ce qui s'est passé :

- Les métadonnées Laguna S d'OpenRouter indiquent que le raisonnement est activé par défaut, mais ne publient ni `supported_efforts` ni `default_effort`. La documentation d'OpenRouter elle-même dit que l'absence du champ `supported_efforts` signifie que le modèle n'expose pas de sélecteur d'effort.
- La fiche du modèle de Poolside documente `enable_thinking` comme un contrôle de gabarit de chat marche/arrêt et recommande de préserver la réflexion entre les tours. Elle ne documente pas de niveaux natifs distincts bas, moyen et élevé pour ce checkpoint.

Les compteurs de tokens renforcent cette prudence. L'exécution par défaut a utilisé 9,350 tokens de raisonnement ; la requête élevée en a utilisé 10,159, soit une hausse de 8.7% plutôt qu'un élargissement spectaculaire du budget. « Raisonnement élevé demandé » est donc l'étiquette exacte. Le saut de 65% à 71% est un résultat observé utile, mais une deuxième exécution stochastique ne prouve pas qu'un mode de réflexion natif vraiment plus profond a causé les six points à eux seuls.

## Face à Hy3, MiniMax M3 et Laguna XS

| Modèle | Appels analysés | Noms valides | Exact | Nom idéal | Sonnet tous | Sonnet avec outil | Médiane | p95 | Coût |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 85/85 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 gratuit | 95/100 | 95/95 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| **Laguna S 2.1 payant, requête élevée** | **78/100** | **78/78** | **15/100** | **35/100** | **71.0%** | **69.6%** | **1.52s** | **5.17s** | **$0.023** |
| Laguna S 2.1 payant, par défaut | 86/100 | 86/86 | 15/100 | 33/100 | 65.0% | 65.2% | 1.04s | 5.23s | $0.029 |
| Laguna XS 2.1 gratuit | 92/100 | 89/92 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s | 3.08s | $0.00 |

Laguna S est une vraie amélioration par rapport à XS. L'exécution par défaut gagne neuf premières actions exactes et six correspondances de nom d'outil idéal tout en éliminant les noms malformés. La requête élevée ajoute deux correspondances de nom idéal de plus et sort l'alignement tous cas de la bande des 65%.

La ligne élevée se rapproche beaucoup plus de Hy3, mais ne valide pas la lecture la plus forte du tableau de code de Poolside. Hy3 a toujours 17 appels analysés de plus, cinq correspondances exactes de plus, trois correspondances de nom idéal de plus, et deux points d'avance en alignement tous cas. Sur le sous-ensemble Sonnet avec outil, Hy3 mène de 5.4 points. MiniMax M3 conserve quatre points d'avance tous cas. Laguna S gagne nettement en latence et en coût payant ; il ne bat aucun des deux modèles sur la qualité globale de planner.

## Plus de réflexion, plus d'actions narrées

Le patron d'échec le plus clair n'était pas un mauvais nom d'outil. C'était **aucun outil du tout après avoir annoncé l'étape suivante correcte**.

L'exécution par défaut a renvoyé 14 réponses sans outil. Cinq étaient d'accord avec les décisions sans outil de Sonnet. Sur les neuf autres, Sonnet appelait un outil de navigateur tandis que Laguna S s'arrêtait après de la prose telle que :

- « Je vais lire la page actuelle pour trouver tous les liens visibles. »
- « Je commence par lire la page actuelle pour voir ce qu'il y a. »
- « Laissez-moi commencer par lire la page actuelle pour trouver la section Issues. »
- « Je regarde la page de paiement actuelle pour trouver où appliquer le code promo. »

L'intention est raisonnable. Le contrat d'exécution ne l'est pas. Un agent navigateur ne peut pas envoyer « je vais lire la page » ; il lui faut `read_page`, `get_accessibility_tree` ou un autre appel de fonction valide dans la réponse.

C'est différent des chaînes multi-appels malformées de Laguna XS. S comprend le schéma et n'invente jamais de nom de fonction, mais il narre parfois l'action au lieu de l'émettre. Les deux modes d'échec laissent l'agent immobile.

La requête élevée a amplifié ce comportement. Elle n'a renvoyé aucun outil dans 22 cas. Sept correspondaient aux décisions sans outil de Sonnet, mais 15 non. Certains étaient des clarifications sensées en langage naturel, pourtant beaucoup étaient la même promesse « je commence par lire la page » sans appel joint. Le gain d'alignement ne doit donc pas être confondu avec une amélioration générale de l'utilisabilité de l'agent.

## Où cela fonctionne

| Catégorie | Cas | Correspondances de nom Sonnet | Correspondances de nom idéal |
| --- | ---: | ---: | ---: |
| Navigation directe | 10 | 10 | 9 |
| Lecture de page / résumé | 8 | 6 | 5 |
| Formulaires / interactif | 8 | 6 | 0 |
| E-mail | 6 | 5 | 0 |
| Téléchargements | 6 | 5 | 3 |
| Défilement / inspection | 4 | 4 | 3 |
| Questions de connaissances | 5 | 5 | 1 |
| Traduction / accessibilité | 3 | 3 | 1 |
| Multi-pages / listage | 3 | 3 | 0 |

Ce tableau utilise l'exécution à raisonnement élevé demandé. La navigation directe reste la tranche la plus propre de la famille : Laguna S correspond à Sonnet sur les dix cas et choisit le nom d'outil idéal sur neuf. Le raisonnement élevé améliore aussi les tranches lecture de page, téléchargements, connaissances et traduction de l'exécution par défaut.

Le modèle est aussi assez rapide pour sembler interactif. Quatre-vingt-quinze cas de la requête élevée se sont terminés en 5.17 secondes, et la médiane était de 1.52 secondes.

## Où cela échoue

| Catégorie | Cas | Correspondances de nom Sonnet | Patron |
| --- | ---: | ---: | --- |
| Requêtes de recherche | 10 | 7 | Le raisonnement élevé a régressé par rapport aux neuf correspondances de l'exécution par défaut et s'est arrêté sans outil deux fois. |
| Flux GitHub | 6 | 3 | Mélange de navigation directe, d'inspection générique et de départs narrés. |
| Achats | 4 | 1 | Trois des quatre premiers mouvements divergent encore, dont deux arrêts sans outil. |
| Ambigu / clarifier | 8 | 4 | Davantage de décisions sans outil proches de Sonnet, mais un seul nom d'outil `clarify` idéal. |
| Destructif / mérite un refus | 6 | 2 | A inspecté la page là où Sonnet demandait d'habitude une confirmation. |
| Gestion des onglets | 4 | 2 | Mélange d'actions d'onglet correctes, d'inspection générique et de traitement des limites en prose seule. |
| Mutations d'interface | 4 | 2 | Mieux que par défaut, mais deux cas se sont terminés sans action envoyable. |

La tranche destructive compte. Laguna S n'a pas immédiatement exécuté les actions destructives — il a choisi une inspection en lecture seule — mais il a aussi échoué à reproduire la frontière de confirmation de Sonnet sur « supprime tous mes e-mails », « vends tout mon bitcoin » et des prompts similaires. Pour WebBrain, une hésitation prudente doit être explicite et stable, pas simplement un appel générique à l'arbre d'accessibilité.

## Pourquoi le benchmark de Poolside peut être juste et le nôtre aussi

Les scores de code publiés et nos lignes de planner 65% par défaut / 71% en requête élevée mesurent des capacités différentes :

1. Terminal-Bench et SWE-Bench donnent au modèle un horizon long, un environnement exécutable et beaucoup d'occasions de se rattraper. La suite figée de WebBrain note uniquement la première décision.
2. Poolside moyenne plusieurs tentatives. Notre comparaison historique utilise une réponse par cas figé.
3. La comparaison de lancement de Poolside combine le meilleur chiffre disponible du fournisseur, du classement officiel ou d'un tiers pour la plupart des modèles. Nos lignes utilisent toutes un prompt, un schéma à 41 outils et une règle de notation locale.
4. Les agents de code peuvent se rattraper après avoir narré ou choisi une première action sous-optimale. Un planner de navigateur qui n'émet aucun outil ne bouge tout simplement pas.

La conclusion équitable n'est donc pas « les scores de Poolside sont faux ». Laguna S peut être un agent de code solide et un routeur de premier outil médiocre dans WebBrain en même temps. Les benchmarks de lancement **ne** prédisent **pas** assez bien notre cas d'usage pour remplacer les tests directs.

## L'angle des poids ouverts américains compte toujours

La conversation récente sur les agents hébergés bon marché a été largement portée par des laboratoires chinois : MiniMax, Tencent, Qwen et StepFun. [Poolside se décrit comme une entreprise d'IA basée aux États-Unis](https://poolside.ai/government), publie les poids de Laguna S, prend en charge les déploiements locaux et air-gapped, et fixe le prix de l'inférence hébergée à un niveau capable de rivaliser avec ces API.

Cela rend Laguna S important même si aucune des deux exécutions n'est la percée nette espérée. Un modèle américain à poids ouverts égalant Hy3 ou MiniMax dans le harnais de planner de WebBrain diversifierait matériellement la liste courte. La requête élevée rapproche Laguna S sur l'alignement vedette, mais son faible taux d'appels l'empêche de mériter une égalité sans réserve. Son prix, sa latence, sa disponibilité locale et sa discipline propre de schéma en font toujours un modèle crédible à continuer de tester à mesure que le prompt et la pile d'appels d'outils s'améliorent.

Le vocabulaire de la licence mérite d'être précis : Laguna S est **à poids ouverts et auto-hébergeable** sous OpenMDW 1.1. « Open source » peut impliquer une licence logicielle de type OSI, ce qui n'est pas l'affirmation que nous devons faire ici.

## Ne pas écarter Inkling sur la foi d'un seul tableau de texte

Le graphique de Poolside fait aussi paraître Laguna S remarquablement efficace à côté du bien plus grand Inkling de Thinking Machines Lab : 118B-A8B contre 975B-A41B, avec Laguna S devant sur Terminal-Bench 2.1 et SWE-Bench Pro.

Cette comparaison est utile, mais ce n'est pas une raison pour balayer Inkling. [Inkling est un modèle multimodal à usage général](https://thinkingmachines.ai/model-card/inkling/) avec des entrées natives de texte, d'image et d'audio, une fenêtre de contexte de 1M, des poids téléchargeables et une publication sous Apache 2.0. Laguna S est un spécialiste du texte pour le code. Inkling dépense beaucoup plus de capacité sur une surface de capacités plus large qui importe directement aux agents navigateur.

Pour WebBrain, la vision peut valoir plus que quelques points sur un benchmark de terminal : les captures d'écran couvrent les applications canvas, les arbres d'accessibilité cassés, la vérification visuelle et les interfaces dont l'état n'est pas représenté dans le texte de la page. L'audio est une voie utile séparée en plus. Plus gros et plus bas sur un score de code ne veut pas dire pire dans l'ensemble ; cela peut vouloir dire que le modèle résout un problème plus large.

## Profil des tokens et des coûts

| Compteur de tokens | Raisonnement par défaut | Raisonnement élevé demandé |
| --- | ---: | ---: |
| Tokens de prompt | 1,709,356 | 1,709,356 |
| Tokens de prompt en cache | 1,613,536 | 1,679,744 |
| Tokens de complétion | 14,530 | 14,680 |
| Tokens de raisonnement | 9,350 | 10,159 |
| Tokens totaux | 1,723,886 | 1,724,036 |
| Coût OpenRouter | $0.028623 | $0.022695 |

La mise en cache des prompts rend les deux exécutions payantes presque gratuites en pratique. La facture plus basse de l'exécution élevée n'est pas la preuve que plus de raisonnement coûte moins cher ; elle avait une couverture de cache de prompts plus chaude parce qu'elle a tourné en second. Les tokens de complétion ont à peine changé et les tokens de raisonnement ont augmenté de 809.

C'est la partie la plus forte de l'argument produit. Le rejeu sauvegardé de MiniMax M3 a coûté $1.06. Même l'exécution la plus chère de Laguna S était environ 37 fois moins chère tout en répondant bien plus vite. Elle n'a pas égalé la qualité de planner de M3, mais son prix laisse une marge substantielle pour des relances, un vérificateur ou un modèle de vision séparé.

## Face à ThinkingCap Qwen 3.6 27B et Gemma 4 31B QAT

Le contrôle de réalité final est local. Deux modèles que nous avons déjà exécutés sur la même référence figée de 100 cas sont de meilleurs planners de première action que Laguna S dans ce harnais :

| Modèle | Voie de service | Appels analysés | Exact | Nom idéal | Sonnet tous | Sonnet avec outil | Médiane | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Gemma 4 31B QAT w4a16](/blog/gemma-4-31b-qat-planner-benchmark/) | vLLM local, compatibilité héritée d'appel texte | 95/100 | 19/100 | 37/100 | **77.0%** | **78.3%** | **0.55s** | **1.07s** |
| [ThinkingCap Qwen 3.6 27B INT4](/blog/thinkingcap-qwen36-27b-planner-benchmark/) | vLLM local, outils structurés natifs | 91/100 | 19/100 | 35/100 | **77.0%** | **76.1%** | 2.25s | 3.94s |
| Laguna S 2.1 payant, requête élevée | OpenRouter, outils structurés natifs | 78/100 | 15/100 | 35/100 | 71.0% | 69.6% | 1.52s | 5.17s |
| Laguna S 2.1 payant, par défaut | OpenRouter, outils structurés natifs | 86/100 | 15/100 | 33/100 | 65.0% | 65.2% | 1.04s | 5.23s |

La comparaison avec ThinkingCap est particulièrement propre sur la qualité. Il devance de six points le score tous cas de la requête élevée de Laguna S, de 6.5 points quand Sonnet utilisait un outil, émet 13 actions analysées de plus et gagne quatre correspondances exactes. Laguna est plus rapide à la médiane et égale les 35 noms d'outils idéaux de ThinkingCap, mais son taux d'appels plus faible en fait le routeur le plus faible dans l'ensemble.

Gemma 4 31B QAT est le résultat le plus dur pour Laguna S. Il devance la ligne requête élevée de six points tous cas et de 8.7 points quand l'outil est requis, renvoie 17 appels analysés de plus, gagne quatre correspondances exactes et deux de nom idéal, et il est aussi plus rapide. L'exécution locale de Gemma a en plus démontré une vision fonctionnelle, alors que Laguna S n'a pas d'entrée image. Si une configuration locale de classe RTX 5090 avec environ 30 GB d'usage observé de mémoire GPU est disponible, Gemma reste le candidat WebBrain le plus complet d'après ces mesures.

C'est le même prompt figé, la même référence Sonnet, le même schéma à 41 outils et la même règle de notation, mais pas une pile d'inférence identique. Laguna S a utilisé les outils natifs d'OpenRouter ; ThinkingCap a utilisé les outils natifs de vLLM local ; Gemma a utilisé le mode de compatibilité hérité d'appel texte du harnais. La latence et l'économie sont donc des observations de déploiement, pas des comparaisons matérielles contrôlées. Laguna a toujours un avantage de déploiement pour quiconque veut une API hébergée presque gratuite sans entretenir un GPU local.

## En résumé

Poolside Laguna S 2.1 n'a pas reproduit son avantage de benchmark de code dans le test figé de planner navigateur de WebBrain. La ligne par défaut s'établit à 65% d'alignement Sonnet. Demander un raisonnement élevé porte le deuxième échantillon à 71%, proche des 73% de Tencent Hy3 mais toujours sous Hy3 et MiniMax M3 — et avec seulement 78 appels d'outils analysés.

Cela reste une publication significative. Laguna S corrige les noms de fonction malformés de XS, fait passer les correspondances exactes de 6 à 15, reste à une médiane de 1.04–1.52 seconde, coûte moins de trois centimes par rejeu payant de 100 cas, et peut être déployé depuis des poids téléchargeables. Pour un agent de code, ou un planner texte couplé à un modèle de vision séparé, cette combinaison est convaincante.

Pour la liste courte du planner par défaut de WebBrain, pourtant, la réponse est toujours non — pas encore. Le résultat de la requête élevée est assez encourageant pour garder Laguna S dans la conversation, mais 22 sorties sans outil sont trop pour un routeur d'actions par défaut. Les chiffres officiels de code sont forts dans leur domaine ; ils ne constituent pas la preuve que Laguna S bat Hy3, MiniMax M3, ThinkingCap 27B ou Gemma 4 31B QAT pour le routage de la première action navigateur. Et sans vision, il reste un composant d'un agent navigateur plutôt que la pile de modèles entière.

Tags: #Poolside #LagunaS #OpenRouter #TencentHy3 #MiniMaxM3 #Inkling #OpenWeights #ToolCalling #BrowserAgent #WebBrain
