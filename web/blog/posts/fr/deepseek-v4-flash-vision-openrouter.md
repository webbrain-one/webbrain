---
title: >
  DeepSeek V4 Flash Vision Exp testé : un excellent planificateur aux yeux expérimentaux
slug: deepseek-v4-flash-vision-openrouter
sortOrder: -280
date: 2026-08-27
readTime: 9 min read
description: >
  Nous avons testé DeepSeek V4 Flash Vision Exp sur 200 cas d'agent de navigateur WebBrain. Sa planification texte bat Qwen3.8 Flash et GLM-5.3 Flash, mais sa route de vision expérimentale reste derrière les deux.
excerpt: >
  DeepSeek V4 Flash Vision Exp offre le meilleur routage de première action de nos trois nouveaux modèles Flash et une médiane de 2.60 secondes pour le planificateur. Son côté vision est rapide, mais seuls 68 captures sur 100 passent la grille d'évaluation stricte.
titleTag: >
  Benchmark de DeepSeek V4 Flash Vision Exp sur OpenRouter - Blog WebBrain
ogTitle: >
  DeepSeek V4 Flash Vision Exp : 200 tests d'agent de navigateur
ogDescription: >
  Un MoE de 284B au total et 13B actifs gagne notre comparaison de planification texte mais reste derrière Qwen et GLM en vision de navigateur. Architecture, tarification dynamique, latence, coût et résultats bruts.
twitterTitle: >
  DeepSeek V4 Flash Vision Exp : planificateur rapide, yeux expérimentaux
twitterDescription: >
  45 résultats de planificateur canoniques ou terminaux, 16 routes exactes et une médiane de 2.60s. La vision est rapide avec une médiane de 5.13s mais n'atteint que 68/100 validations strictes.
keywords:
  - DeepSeek V4 Flash Vision Exp
  - DeepSeek V4 Flash 0731
  - OpenRouter
  - multimodal model benchmark
  - browser agent
  - mixture of experts
  - vision language model
  - tool calling
  - AI API pricing
  - WebBrain
tags:
  - DeepSeek V4 Flash Vision Exp
  - DeepSeek V4 Flash 0731
  - AI API pricing
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **La route multimodale expérimentale de DeepSeek est un meilleur planificateur de navigateur que son nom ne le laisse penser—, et un modèle de vision plus faible que le nom pourrait le laisser croire.** Nous avons fait passer `deepseek/deepseek-v4-flash-vision-exp` par le corpus de planification Chrome de 100 cas de WebBrain et par 100 captures d'écran avec prompts de production sur OpenRouter. Les 200 requêtes se sont terminées. DeepSeek a produit plus de premières actions canoniques que Qwen3.8 Flash ou GLM-5.3 Flash, égalé l'excellente latence du planificateur de Qwen et offert le meilleur p95. Sur les captures, il a été le plus rapide des trois, mais la qualité stricte est tombée à **68/100**, onze validations derrière Qwen. C'est un solide modèle de texte agentique doté d'yeux expérimentaux utiles—pas encore le meilleur multimodal par défaut pour tous les usages.
---

## Le verdict en bref

DeepSeek V4 Flash Vision Exp se scinde nettement en deux personnalités :

| Rôle | Résultat DeepSeek | Position parmi les trois modèles Flash |
| --- | ---: | --- |
| Planification texte | **45** résultats nom idéal ou terminal ; **16** idéaux exacts | **Meilleure conformité de routage** |
| Latence du planificateur | médiane 2.60s ; **p95 de 8.55s** | Pratiquement à égalité avec Qwen sur la médiane ; meilleure latence de queue |
| Vision de navigateur | 68 validations strictes ; grille moyenne de 89.5% | Troisième, derrière les 79 de Qwen et les 76 de GLM |
| Latence de la vision | **médiane 5.13s ; p95 de 7.60s** | **La plus rapide** |
| Coût observé | $0.0942 pour les 200 appels | Légèrement sous Qwen dans notre exécution ; au-dessus du GLM promotionnel |

La route est pertinente quand le texte, le code, le raisonnement ou l'usage d'outils domine et que les captures d'écran sont occasionnelles. Si la vision de navigateur est une charge de travail de premier plan, Qwen3.8 Flash reste le choix par défaut monomodèle le plus solide. Si les rôles peuvent être séparés, DeepSeek est un planificateur séduisant associé à un meilleur spécialiste de la vision.

## Que se passe-t-il réellement derrière la route de vision ?

[OpenRouter décrit DeepSeek V4 Flash Vision Exp](https://openrouter.ai/deepseek/deepseek-v4-flash-vision-exp) comme une version expérimentale avec prise en charge des images de [DeepSeek V4 Flash 0731](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash-0731). Il accepte texte et images, renvoie du texte, expose une fenêtre de contexte de 1,048,576 tokens et prend en charge le tool calling ainsi que les efforts de raisonnement `low`, `high` et `max`.

La partie bien documentée est le socle texte. L'attachement de vision exact n'est pas encore documenté publiquement. OpenRouter affirme que la route ajoute la compréhension d'images tout en conservant les capacités texte du modèle de base, mais ni sa fiche ni la carte de modèle publique 0731 de DeepSeek ne précisent l'encodeur visuel, le projecteur, le budget de tokens d'image ou la recette d'entraînement multimodal. Ces détails ne doivent pas être déduits en rétro-ingénierie du texte marketing, donc cet article traite la pile de vision comme une boîte noire mesurée.

### Un modèle de 284B avec un chemin chaud de 13B

[L'architecture DeepSeek V4](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash) sous-jacente est un mélange d'experts creux avec **284 milliards de paramètres de base et 13 milliards activés par token**. Elle est énorme en capacité stockée mais de taille Flash en calcul en direct. Le checkpoint instruct stocke les poids des experts MoE en FP4 tandis que la plupart des paramètres d'attention, de normalisation et de routeur restent en FP8.

DeepSeek combine deux mécanismes de contexte long :

- **Compressed Sparse Attention (CSA)** récupère un petit ensemble de positions pertinentes au lieu d'attribuer densément sur toute la séquence.
- **Heavily Compressed Attention (HCA)** maintient une représentation bien plus petite de l'historique large.

Le rapport officiel indique que la famille V4 atteint un contexte d'un million de tokens tandis que son modèle Pro utilise 27% des FLOPs d'inférence par token de DeepSeek V3.2 et 10% de son cache KV à cette longueur. Les Manifold-Constrained Hyper-Connections renforcent la circulation du signal entre les couches, et la pile d'entraînement passe à l'optimiseur Muon. DeepSeek a pré-entraîné V4 sur plus de 32 billions de tokens, a façonné des experts spécifiques à des domaines par fine-tuning supervisé et GRPO, puis les a consolidés par distillation on-policy.

La révision 0731 ajoute **le décodage spéculatif DSpark** au checkpoint. La carte de modèle de DeepSeek indique que les composants cible et brouillon sont livrés ensemble et peuvent proposer sept tokens spéculatifs par étape dans vLLM. Cela explique aussi une paire de chiffres autrement confuse : OpenRouter décrit le cœur comme 284B/13B, tandis que les métadonnées Hugging Face du dépôt 0731 déclarent environ 304B de paramètres stockés après le module spéculatif attaché. Cette explication est une inférence à partir de la structure de checkpoint publiée, pas une affirmation de paramètres distincte de DeepSeek.

Voici le point architectural important : DeepSeek V4 Flash n'est pas un petit modèle. C'est un très grand modèle creux conçu pour ne garder qu'une petite partie de sa capacité chaude, compresser agressivement la mémoire de contexte long et spéculer à l'avance pendant le décodage.

## La tarification d'OpenRouter a une horloge attachée

Le 27 août 2026, l'API des modèles d'OpenRouter listait ces tarifs standard :

| Modèle | Entrée / 1M | Sortie / 1M | Lecture du cache / 1M | Contexte |
| --- | ---: | ---: | ---: | ---: |
| `deepseek/deepseek-v4-flash-vision-exp` | $0.22 | $0.66 | **$0.007** | 1,048,576 |
| `qwen/qwen3.8-flash` | $0.15 | $0.47 | $0.016 | 1,000,000 |
| `z-ai/glm-5.3-flash` | **$0.075 promo** | **$0.25 promo** | $0.015 | 1,310,720 |

DeepSeek n'est pas la route la moins chère de ce groupe. Aux tarifs standard, son entrée non mise en cache coûte 47% de plus que celle de Qwen et sa sortie 40% de plus. La promotion de lancement temporaire de GLM rend l'écart bien plus grand.

Il existe aussi une inhabituelle dérogation selon l'heure. L'enregistrement modèle en direct d'OpenRouter double DeepSeek Vision Exp à **$0.44 en entrée, $1.32 en sortie et $0.014 en lecture de cache par million de tokens** les jours ouvrés de **01:00–04:00 UTC** et **06:00–10:00 UTC**. Les week-ends et les heures ouvrées restantes utilisent le tarif standard. Un modèle de coût de production doit donc inclure la planification UTC, pas seulement le prix affiché.

Nos tests ont tourné hors de ces créneaux de pointe. OpenRouter a rapporté :

| Charge de travail | Tokens de prompt | Tokens de complétion | Coût observé |
| --- | ---: | ---: | ---: |
| 100 appels du planificateur texte | 2.587M | 25.2K | $0.0495 |
| 100 appels de vision de production | 75.1K | 50.7K | $0.0447 |
| **Total** | **2.662M** | **76.0K** | **$0.0942** |

Ce total était environ quatre pour cent inférieur à notre exécution Qwen malgré les tarifs listés plus élevés de DeepSeek, en grande partie parce que les fournisseurs tokenisent et mesurent les images différemment. Il était 43% au-dessus de la facture promotionnelle de GLM. Considérez ces totaux observés comme des mesures de route et de charge de travail, pas comme un substitut à la tarification par token.

## Ce que nous avons exécuté

Le **benchmark LLM habituel** a utilisé le corpus de première action Chrome de 100 cas de WebBrain au niveau Full. Chaque cas porte le prompt système actuel, le contexte de page et les schémas d'outils OpenAI compatibles de production. L'exécuteur capture une réponse et n'exécute pas l'action. Nous avons utilisé la même température et aucune dérogation d'effort de raisonnement, comme pour la comparaison Qwen3.8 Flash et GLM-5.3 Flash.

Le `idealFirstToolCall` canonique est volontairement une indication de routage, pas une note complète de la tâche. Un modèle prudent peut inspecter l'arbre d'accessibilité là où le fixture attend un clic immédiat et bien se comporter malgré tout dans une boucle en direct. Les correspondances exactes sont utiles pour les tests de régression, mais elles ne valent pas une réussite de navigateur de bout en bout.

Le **benchmark de vision** a envoyé 100 captures de navigateur via le contrat de vision de production exact de WebBrain : prompt système fixe en six sections, température 0, maximum de 800 tokens, vérifications de faits pondérées et filtrage des faits critiques. Une validation stricte exige à la fois le seuil de score et chaque fait critique.

DeepSeek recommande une température de 1.0 et des budgets de raisonnement plus larges pour ses tâches agentiques les plus difficiles. Nous n'avons volontairement pas adopté ces réglages : cette exécution mesure le modèle sur les chemins habituels de planificateur rapide et de capture de WebBrain, comparaison homogène avec les deux autres modèles—pas le plafond de raisonnement maximal de DeepSeek.

Les 200 requêtes ont toutes abouti. Aucune clé d'API ni en-tête d'autorisation n'apparaît dans les résultats enregistrés.

## Planification texte : DeepSeek prend la tête

| Modèle | Appels d'outils | Nom idéal ou réponse terminale | Idéal exact | Arbre d'abord | Médiane | p95 | Coût observé |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 93 + 7 réponses en prose | **45** | **16** | **43** | 2.60s | **8.55s** | $0.0495 |
| GLM-5.3 Flash | **100** | 41 | 13 | 48 | 7.24s | 16.49s | **$0.0446 promo** |
| Qwen3.8 Flash | 97 + 3 réponses en prose | 36 | 12 | 54 | **2.55s** | 11.54s | $0.0572 |

DeepSeek gagne les deux colonnes de conformité. Il a sélectionné le nom d'outil attendu dans 39 cas et donné une réponse terminale en prose correcte dans six cas `done`, produisant 45 résultats nom idéal ou terminal. Seize appels correspondaient aussi exactement aux arguments canoniques. Le total plus faible d'appels structurés inquiète moins qu'il n'y paraît à première vue : six des sept réponses en prose étaient la bonne réponse terminale, tandis que la septième demandait la clarification attendue en texte ordinaire au lieu d'invoquer l'outil `clarify`.

Il lit aussi l'arbre d'accessibilité avec moins de réflexe. DeepSeek a choisi `get_accessibility_tree` en premier 43 fois, contre 48 pour GLM et 54 pour Qwen. Cela aide la conformité canonique quand une navigation directe ou un outil spécialisé est déjà justifié, même si lire d'abord peut rester prudent dans une vraie session de navigateur.

La latence est la victoire la plus décisive. Qwen reste 43 millisecondes plus rapide sur la médiane—fonctionnellement une égalité—mais DeepSeek réduit le p95 de Qwen de trois secondes et celui de GLM de presque huit. Sur l'ensemble complet, DeepSeek a moyenné 3.46 secondes par réponse.

Le résultat correspond au positionnement de la version 0731. DeepSeek a spécifiquement ré-entraîné Flash pour le travail agentique et livre des schémas d'outils natifs plus un module de décodage spéculatif. Dans notre harnais, ces améliorations se voient à la fois dans une meilleure discipline de première route et une queue de latence plus resserrée.

## Vision : la plus rapide, mais onze validations derrière Qwen

| Modèle | Validations strictes | Grille moyenne | Médiane | p95 | Tokens de sortie | Coût observé |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 68 / 100 | 89.5% | **5.13s** | **7.60s** | 50.7K | $0.0447 |
| GLM-5.3 Flash | 76 / 100 | 93.8% | 5.49s | 8.92s | 45.1K | **$0.0211 promo** / ~$0.042 tarif listé |
| Qwen3.8 Flash | **79 / 100** | **94.8%** | 8.42s | 13.43s | 45.3K | $0.0411 |

DeepSeek est assurément rapide. Il devance légèrement GLM à la fois sur la médiane et le p95, et il est nettement plus rapide que Qwen. Mais l'écart de qualité est trop important pour être écarté comme un bruit de seuil : DeepSeek perd huit validations strictes contre GLM et onze contre Qwen, tandis que sa grille moyenne tombe plus de quatre points sous celle de Qwen.

La courbe de difficulté rend le modèle visible :

| Difficulté | DeepSeek | GLM | Qwen |
| --- | ---: | ---: | ---: |
| Facile | 70% | **80%** | 70% |
| Basique | 75% | 70% | **85%** |
| Intermédiaire | 75% | **85%** | **85%** |
| Avancé | 65% | **80%** | **80%** |
| Exigeant | 55% | 65% | **75%** |

La route expérimentale tient le coup sur les formulaires, tableaux et tableaux de bord ordinaires, puis se dégrade plus vite quand les captures deviennent denses, multilingues, occluses ou riches en calibration. Elle a passé les cinq cas de notifications toast, bannières de consentement, lecture de graphiques, tableaux de données et tableaux kanban. Elle n'a obtenu que 2/5 en authentification, calendrier et OCR multilingue, 1/5 en validation de formulaire et 0/5 en superpositions modales.

Certaines de ces défaillances sont partagées. Qwen et GLM ont aussi obtenu 0/5 sur les superpositions modales et 1/5 sur la validation de formulaire dans la même exécution. La route de vision n'est pas cassée uniquement là. La préoccupation la plus vive concerne la bande exigeante, où Qwen conserve 15 validations, GLM 13 et DeepSeek 11.

Avec 68 validations strictes, DeepSeek se retrouve exactement au niveau du résultat plus ancien de Qwen3-VL-30B-A3B et à un derrière Qwen3-VL-32B de notre [comparaison de vision économique](/blog/qwen-budget-vision-openrouter). C'est honorable pour une capacité expérimentale fraîchement attachée, mais cela ne réinitialise pas le palier de vision économique comme l'ont fait Qwen3.8 Flash et GLM-5.3 Flash.

## La bonne façon de le déployer

- **La meilleure raison de choisir DeepSeek :** les agents de navigateur centrés sur le texte. Il mène le routage canonique, égale presque la médiane de Qwen et possède le meilleur p95.
- **Meilleur choix multimodal par défaut en un seul modèle :** Qwen3.8 Flash. Son planificateur est tout aussi réactif sur la médiane et sa qualité de vision est nettement supérieure.
- **Meilleure valeur actuelle pour des captures fréquentes :** GLM-5.3 Flash tant que la remise de lancement dure. Il conserve l'essentiel de la qualité de Qwen, approche la vitesse de vision de DeepSeek et coûte bien moins cher aujourd'hui.
- **Meilleure configuration séparée :** DeepSeek comme planificateur principal, avec Qwen ou GLM pour la description des captures. WebBrain peut configurer les deux rôles séparément.

DeepSeek V4 Flash Vision Exp reste utile comme endpoint à modèle unique quand les images sont occasionnelles et que changer de fournisseur est indésirable. Il accepte l'image, produit rapidement une description structurée et garde disponible l'excellent socle agentique V4 Flash pour le reste de la boucle. Le suffixe `exp` de l'ID de modèle doit simplement être pris au sérieux : la pile de vision est mesurable et fonctionnelle, mais pas encore aussi mature que le côté texte.

## Résultats bruts

```text
test/llm/results/2026-08-27-openrouter-full_chrome_deepseek_deepseek-v4-flash-vision-exp
test/vision/results/2026-08-27-openrouter-full_deepseek_deepseek-v4-flash-vision-exp_production
```

Le harnais de benchmark, les captures, les grilles d'évaluation et les fichiers de résultats complets se trouvent dans [`test/llm`](https://github.com/webbrain-one/webbrain/tree/main/test/llm) et [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision). L'analyse directement comparable de Qwen3.8 Flash et GLM-5.3 Flash se trouve dans [notre article précédent](/blog/qwen38-flash-vs-glm53-flash).

Tags : #DeepSeekV4 #DeepSeekFlash #OpenRouter #MultimodalAI #MixtureOfExperts #VisionLanguageModel #ToolCalling #BrowserAgent #WebBrain
