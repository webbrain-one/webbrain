---
title: >
  Présentation de WebBrain Compass Tiny : le routage Compact d'outils à l'échelle de la périphérie pour WebBrain
slug: webbrain-compass-tiny-v1
sortOrder: -281
date: 2026-09-05
readTime: 6 min read
description: >
  WebBrain Compass Tiny v1 est un aperçu privé d'un modèle de 2.6B conçu pour la boucle d'outils Compact de WebBrain. Dans notre première batterie de routage, il égale Qwen3.6-35B-A3B sur la conformité du nom d'outil et dépasse de huit résultats de routage le modèle de base LFM2.5 local à partir duquel il a été entraîné, dans un format pensé pour le déploiement en périphérie.
excerpt: >
  Un modèle de 2.6B ne remplace pas un modèle de 35B pour le raisonnement général. Mais dans la boucle de routage Compact, étroite et façonnée pour la production, de WebBrain, Compass Tiny v1 atteint la même conformité de nom d'outil que Qwen3.6-35B-A3B et dépasse de huit résultats de routage son modèle de base local équivalent.
titleTag: >
  Présentation de WebBrain Compass Tiny v1 - Blog WebBrain
ogTitle: >
  WebBrain Compass Tiny v1 : le routage Compact des outils de navigateur en périphérie
ogDescription: >
  Un premier regard sur l'aperçu du modèle Compact de 2.6B de WebBrain, son benchmark de routage d'outils et ce qu'exigerait une publication en poids ouverts.
twitterTitle: >
  WebBrain Compass Tiny v1 : un modèle Compact à l'échelle de la périphérie
twitterDescription: >
  Compass Tiny v1 égale un modèle Qwen de 35B sur le routage par nom d'outil de WebBrain Compact. D'autres tests et les travaux v1.1/v2 arrivent.
keywords:
  - WebBrain Compass Tiny
  - browser agent
  - tool calling
  - compact mode
  - edge AI
  - LFM2.5
  - Qwen
tags:
  - WebBrain Compass Tiny
  - edge AI
  - LFM 2.5
  - Qwen
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain Compass Tiny v1 est notre premier modèle à l'échelle de la périphérie, construit pour la boucle d'outils de navigateur Compact.** Nous n'affirmons pas que 2.6B paramètres égalent un modèle de 35B en raisonnement général. Ce que montre cette première batterie est plus étroit : une politique de routage ciblée et étayée peut rendre un petit modèle utile à l'intérieur d'un véritable agent de navigateur. Compass égale Qwen3.6-35B-A3B dans le choix du nom d'outil attendu et dépasse de huit résultats de routage le modèle de base LFM2.5-2.6B à partir duquel il a été entraîné. Qwen3.8-27B reste le leader en qualité partout où son coût et son empreinte conviennent.
---

## L'essentiel

Compass Tiny v1 est aujourd'hui un aperçu privé. Nous préparons une publication en poids ouverts pour qu'il puisse être téléchargé et exécuté en local, une fois achevés les derniers contrôles de publication, de provenance et de conditionnement. Tant que ce travail n'est pas terminé, il ne s'agit pas d'un téléchargement public, et cet article n'est pas une annonce de sortie.

Le modèle est réglé pour trois comportements Compact dans WebBrain :

1. Répondre ou poser une question de clarification lorsque c'est l'étape suivante justifiée.
2. Émettre un appel d'outil Compact étayé lorsque le contexte de la page le prend en charge.
3. S'abstenir ou escalader lorsque l'exécution directe ne serait pas justifiée.

C'est plus étroit que « être un modèle universellement plus intelligent », et cette étroitesse est l'objectif. Un agent de navigateur doit choisir son action suivante dans un jeu d'outils contraint.

## Ce que nous avons mesuré

Nous avons exécuté la batterie Compact Chrome actuelle : 100 cas de première action et 100 scénarios avec état. Onze des scénarios sont volontairement hors du périmètre de Compact, ils sont donc exclus du dénominateur de qualité des scénarios. Cela laisse 89 scénarios notés.

Le tableau rend compte de deux signaux distincts. Action de référence exacte signifie que l'outil et les arguments coïncidaient avec l'action canonique suivante. Nom d'outil attendu crédite le modèle d'avoir eu recours au bon outil même quand les arguments diffèrent, ce qui mesure le routage plutôt qu'une tâche de navigateur achevée.

L'action canonique suivante a été rédigée par Sonnet. Elle sert de référence de régression, non d'oracle pour toute stratégie raisonnable dans un navigateur en direct : un modèle prudent pourrait inspecter un élément avant de cliquer directement dessus. Gardez cela à l'esprit en lisant la colonne de référence exacte.

| Modèle | Paramètres | Appels structurés au premier tour | Action de référence exacte (sur 89) | Nom d'outil attendu (sur 89) |
| --- | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | **42** |
| **WebBrain Compass Tiny v1** | **2.6B** | **81 / 100** | 4 | **42** |
| LFM2.5-2.6B base (local) | 2.6B | 80 / 100 | 4 | 34 |
| Qwen3.5-9B | 9B | 84 / 100 | 2 | 12 |

Compass ne bat donc pas le modèle de 35B sur la référence stricte. Il l'égale sur le routage par nom d'outil dans cette batterie Compact. Il obtient aussi 30 résultats de nom d'outil attendu de plus que le Qwen de 9B et huit de plus que le modèle de base LFM local. Pour un modèle destiné à tourner près de la périphérie du produit, où la taille, la VRAM, la latence et le contrôle comptent autant que la capacité générale brute, c'est une bonne position de départ.

## La comparaison contrôlée avec le modèle de base

La ligne du modèle de base est la comparaison qui nous importe le plus. Nous avons servi en local la révision de base épinglée de `LiquidAI/LFM2.5-2.6B` via la même version de vLLM, le même analyseur LFM2, le même tokenizer, la même précision BF16, la même fenêtre de contexte de 32K, le même prompt Compact, les mêmes outils et le même harnais de benchmark que ceux utilisés pour Compass.

Le modèle de base a produit 80 appels structurés au premier tour, quatre actions de scénario en référence exacte et 34 résultats de nom d'outil attendu. Compass en a produit 81, quatre et 42. Dans cette mesure volontairement étroite, l'affinage laisse le comptage de référence exacte où il était et ajoute huit résultats de routage Compact attendu.

C'est un résultat borné et nous préférons le présenter comme tel. Compass ne fait pas un bond large d'intelligence générale par rapport à sa base. L'entraînement spécifique à WebBrain a déplacé la politique de routage de la prochaine action dans la direction voulue, sans rendre le modèle plus gros.

## Où les modèles plus grands gardent l'avantage

Qwen3.8-27B est le meilleur modèle de cette comparaison si son budget et son empreinte de déploiement sont acceptables. Il a le score de référence exacte le plus élevé, il émet un appel d'outil au premier tour presque à chaque fois et il a terminé les scénarios rapidement lors de cette exécution.

Compass n'est pas positionné comme un remplacement de cette catégorie. L'affirmation est plus modeste : un spécialiste de 2.6B peut déjà traiter une décision WebBrain Compact bien délimitée, de sorte que chaque étape de navigateur à faible risque n'a plus à passer par un planificateur bien plus gros.

Qwen3.6-35B-A3B est aussi un point de repère important, et son égalité avec Compass sur le nom d'outil attendu ne doit pas être surinterprétée comme une intelligence générale équivalente. C'est la preuve d'une spécialisation de tâche. Cela ne dit rien sur le raisonnement large, le codage, les connaissances, l'étendue multilingue ou la fiabilité des navigateurs sur une longue durée.

## La suite

L'évaluation ne fait que commencer. Nous ajoutons davantage de surfaces de navigateur, des trajectoires plus longues, la récupération des résultats d'outils, un comportement d'escalade calibré et des cas multilingues plus larges.

La feuille de route de travail prévoit Compass v1.1 puis à terme v2, avec plus de données, des évaluations plus ciblées et des artefacts de publication plus clairs. Si ces travaux aboutissent, cet aperçu privé deviendra une option en poids ouverts pour les équipes qui veulent un comportement Compact natif de WebBrain sans router chaque action vers un grand modèle cloud.

## Notes de reproductibilité

Tous les modèles du tableau ont été exécutés contre le même harnais Compact Chrome et les mêmes schémas d'outils structurés. L'exécuteur capture la réponse suivante et n'exécute pas l'action du navigateur, ce sont donc des métriques de routage et non des taux de réussite de bout en bout. Les routes des fournisseurs, le comportement d'échantillonnage et les révisions des modèles évoluent avec le temps, lisez donc ceci comme un instantané daté d'un benchmark plutôt que comme un classement permanent.

Étiquettes : #WebBrain #CompassTiny #BrowserAgent #ToolCalling #EdgeAI #CompactMode #LFM25 #OpenWeights
