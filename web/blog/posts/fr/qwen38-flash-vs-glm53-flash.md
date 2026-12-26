---
title: >
  Qwen3.8 Flash vs GLM-5.3 Flash : la gamme multimodale économique vient d'être réinitialisée
slug: qwen38-flash-vs-glm53-flash
sortOrder: -270
date: 2026-08-27
readTime: 9 min read
description: >
  Nous avons testé Qwen3.8 Flash et GLM-5.3 Flash sur 400 cas d'agent de navigateur WebBrain. Ce sont d'énormes MoE multimodaux à petits chemins actifs, avec un contexte d'un million de tokens et des tarifs catalogue presque identiques. Qwen gagne en vision ; GLM gagne en coût sous une remise de lancement temporaire.
excerpt: >
  Qwen3.8 Flash atteint 79 réussites strictes en vision et une médiane de 2.55 secondes pour le planificateur. GLM-5.3 Flash obtient 76 réussites en vision, suit plus souvent le premier chemin canonique, et coûte moitié moins seulement tant que sa promotion de lancement de 50% dure.
titleTag: >
  Qwen3.8 Flash vs GLM-5.3 Flash benchmark navigateur - Blog WebBrain
ogTitle: >
  Qwen3.8 Flash vs GLM-5.3 Flash : 400 tests d'agent de navigateur
ogDescription: >
  Deux nouveaux MoE multimodaux, 400 cas WebBrain, zéro erreur finale. Qwen gagne en qualité de vision et en vitesse de texte ; GLM gagne en coût promotionnel et en latence de vision.
twitterTitle: >
  Qwen3.8 Flash vs GLM-5.3 Flash : la gamme économique vient d'être réinitialisée
twitterDescription: >
  Qwen : 79/100 en vision et une médiane de 2.55s pour le planificateur. GLM : 76/100 en vision et un avantage de prix temporaire de 50%. Architecture, tarification et résultats WebBrain complets.
keywords:
  - Qwen3.8 Flash
  - GLM-5.3 Flash
  - OpenRouter
  - multimodal model benchmark
  - browser agent
  - mixture of experts
  - vision language model
  - tool calling
  - cheap AI API
  - WebBrain
tags:
  - Qwen 3.8 Flash
  - GLM-5.3 Flash
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Deux sorties arrivées en l'espace de quelques heures ont rendu la vieille shortlist multimodale économique désuète.** Qwen3.8 Flash et GLM-5.3 Flash ne sont pas des petits modèles. Ce sont d'immenses systèmes épars qui n'exécutent qu'une petite fraction de leurs poids pour chaque token, acceptent texte, images et vidéo, et exposent des fenêtres de contexte d'environ un million de tokens. Sur OpenRouter, leurs prix normaux par token sont presque identiques. Nous les avons fait passer tous les deux par la suite de 100 cas de planificateur de texte et la suite de 100 cas de vision de production de WebBrain : **400 résultats de cas finaux, zéro erreur**. Qwen a gagné en qualité de vision et en vitesse de texte. GLM a suivi plus souvent notre indication canonique de première action, a répondu aux captures d'écran plus vite, et n'était moins cher que parce que son prix de lancement est temporairement réduit de moitié.
---

## Le verdict bref

Ce sont tous deux des backends à modèle unique crédibles pour un agent de navigateur. Aucun ne se comporte comme un checkpoint de déstockage.

| Modèle | Planificateur de texte | Vision de navigateur | Meilleure raison de le choisir |
| --- | --- | --- | --- |
| **Qwen3.8 Flash** | 97 appels d'outils + 3 réponses finales en prose ; médiane de 2.55s | **79 réussites strictes**, **94.8%** de rubrique moyenne | Meilleure vision globale et planification de texte bien plus rapide |
| **GLM-5.3 Flash** | **100 appels d'outils** ; plus de premiers chemins canoniques | 76 réussites strictes, 93.8% de rubrique moyenne ; **médiane de 5.49s** | Captures plus rapides et tarification promotionnelle exceptionnelle |

Le mot important côté prix est **promotionnel**. Le 27 août 2026, [OpenRouter a listé GLM-5.3 Flash](https://openrouter.ai/z-ai/glm-5.3-flash) à **$0.075 par million de tokens d'entrée et $0.25 par million de tokens de sortie**. C'est une remise temporaire de 50% planifiée jusqu'au 9 septembre 2026. Son prix catalogue prévu est $0.15/$0.50, presque le même que [Qwen3.8 Flash](https://openrouter.ai/qwen/qwen3.8-flash) à $0.16/$0.47.

GLM n'est donc pas fondamentalement un modèle à moitié prix à côté de Qwen. C'est un modèle au prix similaire portant actuellement un autocollant de lancement à moitié prix.

## Deux façons différentes de rendre un modèle géant bon marché

« Flash » impliquait autrefois un checkpoint dense petit ou un frère distillé agressivement. Ces deux sorties prennent une route plus intéressante : garder un grand réservoir de capacité, puis rendre le calcul actif par token beaucoup plus petit.

| Modèle | Architecture linguistique divulguée | Actif par token | Couches | Conception long-contexte | Contexte OpenRouter |
| --- | --- | ---: | ---: | --- | ---: |
| Qwen3.8 Flash | Modèle principal de 125B, plus 51B d'intégrations n-gram et une tête de prédiction multi-token de 4B | **6B** | 48 | Gated DeltaNet + Qwen Sparse Attention | 1,000,000 |
| GLM-5.3 Flash | MoE épars de 320B | **18B** | 45 | attention linéaire + attention éparse + IndexPool | 1,310,720 annoncés ; le chemin du fournisseur plafonne près de 1M |

Ces totaux demandent du contexte. « 6B actifs » ne veut pas dire que Qwen est un téléchargement de 6B, et « 18B actifs » ne fait pas de GLM un checkpoint de taille grand public de 18B. Les poids restent grands. Ce qui devient petit, c'est le **chemin chaud** : les paramètres et le travail d'attention touchés pendant la génération de chaque token. C'est ce qui rend l'inférence hébergée bon marché, et c'est ce qui rend le déploiement local non conventionnel — décharger la capacité froide tout en gardant le chemin actif rapide — intéressant.

### Qwen : 6B actifs, avec la mémoire sortie du chemin chaud

Le chemin de production `qwen/qwen3.8-flash` repose sur la version ouverte [Qwen3.8-Flash-Next](https://huggingface.co/Qwen/Qwen3.8-Flash-Next), avec des fonctions de production comme un contexte par défaut de 1M et des outils intégrés. Qwen appelle Flash-Next un aperçu précoce de l'architecture derrière Qwen4.

Ses 48 couches répètent un motif 3:1 : trois couches Gated DeltaNet suivies d'une couche Qwen Sparse Attention, avec des blocs MoE après les deux. DeltaNet compresse l'historique courant dans un état de taille fixe ; l'attention éparse récupère périodiquement des informations précises du contexte plus large. Seuls 6B des paramètres du modèle principal de 125B s'activent par token.

L'idée la plus étrange est la **table d'intégrations n-gram de 51B paramètres** supplémentaire. Qwen stocke des motifs utiles de courtes phrases dans une grande structure de recherche bon marché à indexer et plus facile à décharger que le calcul transformer normal. La capacité croit sans forcer chaque paramètre à passer par l'accélérateur à chaque token. Ce n'est pas un petit modèle. C'est un grand modèle conçu pour que l'essentiel de sa taille reste computationnellement silencieux.

### GLM : un chemin actif plus large, mais la moitié des couches de son ancêtre

[GLM-5.3 Flash](https://huggingface.co/zai-org/GLM-5.3-Flash) est le premier modèle nativement multimodal de la famille GLM-5. Il compte 320B de paramètres totaux, 18B actifs par token et 45 couches. Z.ai compare cela à GLM-4.5 : 355B au total, 32B actifs et 92 couches : capacité stockée similaire, presque moitié moins de paramètres actifs et environ moitié moins de profondeur.

GLM mélange aussi attention linéaire et éparse. L'attention linéaire maintient l'état local à bas coût ; l'attention éparse va chercher le contexte global. IndexPool réduit la mémoire et la latence de l'indexeur éparse lui-même en mutualisant ses clés, tandis que Manifold-Constrained Hyper-Connections élargissent le chemin résiduel sans payer la pénalité d'échelle habituelle. [Z.ai rapporte](https://z.ai/blog/glm-5.3-flash) 3× moins de calcul d'attention et un cache KV moyen 4.4× plus petit que GLM-5.3 complet.

Les deux architectures aboutissent à la même proposition produit : garder assez de capacité totale pour le codage moderne, les agents et le travail visuel, mais cesser de payer les prix d'un modèle dense pour l'utiliser.

## Tarifs OpenRouter : presque égaux après la promo

OpenRouter facture par million de tokens le 27 août :

| Modèle | Entrée maintenant | Sortie maintenant | Lecture cache maintenant | Entrée normale/catalogue | Sortie normale/catalogue |
| --- | ---: | ---: | ---: | ---: | ---: |
| `z-ai/glm-5.3-flash` | **$0.075** | **$0.25** | $0.015 | $0.15 | $0.50 |
| `qwen/qwen3.8-flash` | $0.16 | $0.47 | $0.016 | $0.16 | $0.47 |

Au prix catalogue, l'entrée de GLM est six pour cent moins chère et sa sortie six pour cent plus chère. Pour la plupart des charges de travail réelles, c'est la même bande de prix. L'écart actuel de deux à un est une promotion de lancement, pas une loi architecturale ; les décisions budgétaires prises depuis la colonne remisée doivent inclure une date d'expiration.

Nos exécutions montrent aussi pourquoi les tarifs catalogue ne font pas toute la facture. Les deux exécutions texte ont rapporté plus de 2.4M de tokens de prompt mis en cache parce que le prompt système de WebBrain et les schémas d'outils se répètent. Qwen a émis moins de tokens de complétion du planificateur texte, tandis que les deux exécutions vision ont émis presque exactement le même nombre. Le mélange exact de la charge de travail décide lequel des prix catalogue presque identiques est le moins cher.

## Ce que nous avons exécuté

Les deux IDs de modèle ont été servis via le même compte OpenRouter le 27 août 2026.

La **exécution LLM normale** utilisait le corpus de première action Chrome de 100 cas de WebBrain au niveau Full : prompts Act/Ask actuels, schémas d'outils natifs compatibles OpenAI, température 0.15, et aucune dérivation d'effort de raisonnement. Elle capture une réponse et n'exécute pas l'outil. L'`idealFirstToolCall` canonique est une indication de routage déterministe, pas une note de réussite de bout en bout ; un modèle qui lit prudemment l'arbre d'accessibilité avant de cliquer peut manquer l'indication et quand même terminer correctement la tâche en direct.

La **exécution vision** utilisait les 100 captures de navigateur de WebBrain et le contrat exact de vision de production : le prompt à six sections livré, température 0, maximum de 800 tokens, vérifications de faits pondérées et filtrage des faits critiques. Une réussite stricte exige assez de preuves pondérées et tous les faits critiques.

Deux requêtes texte Qwen et deux requêtes vision Qwen ont heurté des limites de débit 429 temporaires en amont. Les quatre ont réussi à la nouvelle tentative. Chaque fichier de cas final est complet, et aucune clé API n'a été stockée dans les résultats.

Nous n'avons pas inclus la suite séparée de 100 cas de récupération multi-tours dans cette passe.

## Vision : Qwen gagne de trois, GLM gagne l'horloge

| Modèle | Réussites strictes | Rubrique moyenne | Médiane | p95 | Tokens de sortie | Coût observé |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Qwen3.8 Flash** | **79 / 100** | **94.8%** | 8.42s | 13.43s | 45.3K | $0.041 |
| **GLM-5.3 Flash** | 76 / 100 | 93.8% | **5.49s** | **8.92s** | 45.1K | **$0.021 promo** / ~$0.042 catalogue |

L'avance de qualité de Qwen est réelle mais étroite : trois réussites strictes et un peu moins d'un point de rubrique. L'avance de latence de GLM est plus grande. Il a répondu à une capture environ trois secondes plus vite à la médiane et a gardé son p95 sous la médiane de Qwen plus une demi-seconde.

La courbe de difficulté montre d'où vient la différence de trois réussites :

| Bande de difficulté | Qwen3.8 Flash | GLM-5.3 Flash |
| --- | ---: | ---: |
| Facile | 70% | **80%** |
| Basique | **85%** | 70% |
| Intermédiaire | 85% | 85% |
| Avancé | 80% | 80% |
| Exigeant | **75%** | 65% |

Qwen est plus fort à l'extrémité difficile et nettement meilleur sur les écrans d'authentification : 5/5 réussites strictes contre 2/5 pour GLM. GLM gagne en compréhension de photos 5/5 à 4/5, en OCR multilingue 3/5 à 2/5 et en résultats de recherche 5/5 à 4/5.

Leur recouvrement est révélateur. Les deux réussissent 72 cas. Qwen seul en réussit sept ; GLM seul quatre ; les deux échouent sur 17. Les angles morts partagés sont les mêmes qui ont survécu à plusieurs générations de modèles : **les deux obtiennent 0/5 sur les superpositions modales et 1/5 sur la validation de formulaire**. Plus de paramètres et une attention plus récente ne réparent pas automatiquement une petite erreur en ligne associée au mauvais champ, ni un dialogue dont le bloqueur doit être décrit précisément.

## Planification texte : Qwen est plus rapide, GLM suit plus souvent l'indication

| Modèle | Appels d'outils | Nom idéal ou réponse finale | Idéal exact | Arbre d'abord | Médiane | p95 | Coût observé |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **GLM-5.3 Flash** | **100** | **41** | **13** | 48 | 7.24s | 16.49s | **$0.045 promo** / ~$0.089 catalogue |
| **Qwen3.8 Flash** | 97 + 3 prose finale | 36 | 12 | 54 | **2.55s** | **11.54s** | $0.057 |

Les trois réponses en prose de Qwen étaient des questions de connaissance où l'action finale attendue était `done` ; les traiter comme des réponses finales acceptables lui donne 36 résultats de nom idéal ou final. GLM émet un outil structuré sur chaque cas et atteint 41 noms d'outils canoniques.

Les faibles totaux exacts demandent la même prudence que tous nos articles de première action. Beaucoup d'échecs sont des différences d'arguments inoffensives, comme une barre oblique finale, une limite de lecture explicite ou un encodage URL équivalent. Plus important, les deux modèles choisissent souvent `get_accessibility_tree` là où l'indication déterministe attend un clic immédiat. GLM le fait 48 fois et Qwen 54 fois. Dans une boucle de navigateur en direct, lire avant d'agir est souvent prudent ; ce banc de mesure évalue la conformité d'expédition, pas l'achèvement final de la tâche.

La distinction opérationnelle la plus nette est la vitesse. La médiane de 2.55 secondes de Qwen est excellente pour un modèle multimodal de 6B actifs portant le prompt complet de WebBrain et sa suite d'outils. GLM est plus de deux fois plus lent en texte, même s'il est nettement plus rapide sur le chemin capture que nous avons testé. L'ordonnancement du fournisseur, le prétraitement vision, le comportement du cache et l'architecture du modèle y contribuent tous ; « Flash » n'est pas une classe de latence universelle.

## La vieille shortlist Qwen économique est obsolète

Il y a cinq jours, notre [comparaison budgétaire de six modèles Qwen](/blog/qwen-budget-vision-openrouter) se terminait avec Qwen3-VL-32B Instruct à 69 réussites strictes et Qwen3-VL-30B-A3B Instruct à 68. C'étaient de bons résultats. Ils ont déjà été dépassés par deux modèles à usage général qui gèrent aussi une planification texte sérieuse, un contexte d'un million de tokens, l'entrée d'images et l'entrée vidéo.

| Modèle | Réussites vision | Rubrique moyenne | Latence moyenne | Coût / 100 cas vision |
| --- | ---: | ---: | ---: | ---: |
| **Qwen3.8 Flash** | **79** | **94.8%** | 8.8s | $0.041 |
| **GLM-5.3 Flash** | 76 | 93.8% | 5.9s | **$0.021 promo** / ~$0.042 catalogue |
| Muse Glimmer 30B | 73 | 93.3% | 16.1s | $0.098 |
| Qwen3-VL-32B Instruct | 69 | 91.9% | 4.6s | $0.022 |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2s** | $0.024 |

Au prix promotionnel actuel de GLM, le modèle 320B-A18B plus récent est **moins cher par token que tous les chemins Qwen de cette vieille table budgétaire**, tout en battant son meilleur score de réussites strictes de sept. Qwen3.8 Flash coûte environ deux centimes de plus pour 100 captures que les anciens spécialistes instruct, mais achète dix réussites supplémentaires sur le leader 32B et remplace une décision d'achat vision-only par un généraliste multimodal moderne.

Il n'y a plus de bonne raison de se tourner d'abord vers les chemins Qwen3-VL archaïques du budget sur OpenRouter. Les exceptions sont étroites et mesurables : Qwen3-VL-30B-A3B reste le gagnant en latence à 2.2 secondes, et Qwen3-VL-32B reste l'option absolue à deux centimes. Si ces derniers millisecondes ou centimes sont la contrainte bloquante, gardez-les. Pour un nouveau déploiement d'agent de navigateur à usage général, la génération Flash actuelle vous offre une surface de capacité plus large et une vision nettement meilleure sans quitter la gamme économique.

## Lequel devriez-vous appeler ?

- **Meilleur défaut hébergé unique :** Qwen3.8 Flash. Il gagne en qualité de vision stricte, possède le plancher le plus solide sur les cas exigeants, et sa médiane de planificateur texte est inférieure à la moitié de celle de GLM.
- **Meilleur rapport qualité-prix pendant la promotion de lancement :** GLM-5.3 Flash. Il est légèrement en retrait sur la qualité de vision mais plus rapide sur les captures, émet un outil sur chaque cas du planificateur, et coûte actuellement la moitié de son tarif catalogue prévu.
- **Meilleur choix après la promotion :** traitez-les comme presque égaux sur le prix par token. Choisissez Qwen pour le taux de réussite vision et la latence texte ; choisissez GLM pour la latence de capture et une conformité légèrement meilleure du premier chemin canonique.
- **Meilleure configuration WebBrain scindée aujourd'hui :** Qwen est le planificateur texte le plus rapide ; GLM est le sous-appel vision le plus rapide. WebBrain peut configurer ces rôles séparément si la latence compte plus que d'utiliser un seul ID de modèle partout.

La plus grande leçon est architecturale. La métrique utile de petit modèle n'est plus le nombre dans le nom du modèle. Qwen porte bien plus de cent milliards de paramètres de modèle principal tout en en activant six milliards. GLM en stocke 320 milliards tout en en activant dix-huit. Les deux peuvent être bien plus capables que les checkpoints économiques de 8B et 30B d'hier sans faire traverser tout le modèle à chaque token généré.

La gamme économique ne s'est pas juste un peu améliorée. Elle est devenue beaucoup plus grande, beaucoup plus moderne et — dans le cas temporaire de GLM — encore moins chère.

## Résultats bruts

```text
test/llm/results/2026-08-27-openrouter-full_chrome_qwen_qwen3.8-flash
test/llm/results/2026-08-27-openrouter-full_chrome_z-ai_glm-5.3-flash
test/vision/results/2026-08-27-openrouter-full_qwen_qwen3.8-flash_production
test/vision/results/2026-08-27-openrouter-full_z-ai_glm-5.3-flash_production
```

Le banc d'essai de référence, les captures d'écran, les rubriques et les fichiers de résultats vivent dans [`test/llm`](https://github.com/webbrain-one/webbrain/tree/main/test/llm) et [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision).

Tags : #Qwen38Flash #GLM53Flash #OpenRouter #MultimodalAI #MixtureOfExperts #VisionLanguageModel #ToolCalling #BrowserAgent #LocalAI #WebBrain
