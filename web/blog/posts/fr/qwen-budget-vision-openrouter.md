---
title: >
  Six modèles de vision Qwen économiques, comparés : 600 requêtes, 54 centimes sur OpenRouter
slug: qwen-budget-vision-openrouter
sortOrder: -250
date: 2026-08-22
readTime: 7 min read
description: >
  Nous avons fait passer tous les modèles de vision Qwen actuels sous le dollar sur OpenRouter par notre benchmark de vision navigateur en 100 cas de WebBrain. Qwen3-VL-32B Instruct a gagné sur la qualité, le MoE 30B-A3B l'a égalé à deux fois la vitesse, et les variantes thinking ont facturé quatre à cinq fois plus de tokens de sortie pour un gain faible ou nul.
excerpt: >
  Le 32B Instruct dense coiffe la couronne de qualité avec 69 réussites strictes. Le MoE 30B-A3B reste à une réussite derrière avec la moitié de la latence. Les deux variantes thinking coûtent 4-5x plus de tokens de sortie et ne battent pas leurs sœurs instruct — sauf en 8B, où thinking vaut 13 réussites.
titleTag: >
  Six modèles de vision Qwen économiques comparés sur OpenRouter - Blog WebBrain
ogTitle: >
  Six modèles de vision Qwen économiques comparés sur OpenRouter
ogDescription: >
  600 requêtes d'images, zéro erreur, 54 centimes au total. Où les modèles de vision bon marché de Qwen diffèrent vraiment : latence, consommation de tokens de sortie, et une falaise nette sous 30B.
twitterTitle: >
  Six modèles de vision Qwen économiques comparés sur OpenRouter
twitterDescription: >
  Qwen3-VL-32B Instruct gagne notre benchmark navigateur de 100 cas à $0.02 par exécution complète. Les variantes thinking facturent 4-5x les tokens. Tableaux complets à l'intérieur.
keywords:
  - Qwen3-VL
  - OpenRouter
  - vision model benchmark
  - browser agent
  - qwen3.5-35b-a3b
  - Qwen3-VL-32B Instruct
  - Qwen3-VL-30B-A3B
  - reasoning models
  - vision language model
  - WebBrain
tags:
  - Qwen3-VL
  - Qwen 3.5-35B-A3B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Il ne faut pas une API coûteuse pour donner des yeux à un agent navigateur.** Nous avons fait passer les six modèles dotés de vision sous le dollar de Qwen disponibles sur OpenRouter par notre [benchmark de vision navigateur en 100 cas](https://github.com/webbrain-one/webbrain/tree/main/test/vision) — mêmes captures d'écran, même prompt de production à six sections, même grille d'évaluation stricte avec laquelle nous évaluons le sous-système de vision de WebBrain lui-même. Les 600 requêtes se sont terminées sans une seule erreur, et la série complète a coûté **$0.53**. Le dense Qwen3-VL-32B Instruct a gagné sur la qualité. Sa sœur MoE l'a égalé deux fois plus vite. Et les deux variantes "thinking" ont facturé quatre à cinq fois les tokens de sortie pour un gain que l'on peut compter sur les doigts d'une main.
---

## Les modèles en lice

Six identifiants de modèle, tous servis par le même compte OpenRouter le 22 août 2026. Les prix sont les tarifs publics d'OpenRouter par million de tokens :

| Modèle | Architecture | Entrée / 1M tok | Sortie / 1M tok |
| --- | --- | ---: | ---: |
| `qwen/qwen3-vl-8b-instruct` | VL dense, 8B | $0.117 | $0.455 |
| `qwen/qwen3-vl-8b-thinking` | VL dense, 8B + raisonnement | $0.18 | $2.10 |
| `qwen/qwen3-vl-30b-a3b-instruct` | MoE VL, ~3B actifs | $0.13 | $0.52 |
| `qwen/qwen3-vl-30b-a3b-thinking` | MoE VL, ~3B actifs + raisonnement | $0.20 | $2.40 |
| `qwen/qwen3-vl-32b-instruct` | VL dense, 32B | $0.104 | $0.416 |
| `qwen/qwen3.5-35b-a3b` | généraliste MoE (texte+image+vidéo) | $0.25 | $1.25 |

Notez ce qui manque dans ce tableau : tout modèle coûteux. La ligne la plus chère coûte un quart de centime par 1K tokens d'entrée. C'est le segment économique, et la question est de savoir combien de capacités survivent aussi bas.

## Résultats

Tous les modèles ont vu les 100 cas avec le contrat de capture d'écran de production de WebBrain : temperature 0, maximum 800 tokens, six sections obligatoires, notation par grille stricte contre les faits attendus. Une réussite stricte signifie que le contrat complet plus les faits pondérés du cas ont été récupérés sans contradiction critique.

| Modèle | Réussites strictes | Grille moyenne | Latence moyenne | Tokens de sortie | Coût / exécution de 100 cas |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Qwen3-VL-32B Instruct** | **69** | **91.9%** | 4.6 s | 22.2K | **$0.022** |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2 s** | 17.1K | $0.024 |
| Qwen3.5-35B-A3B | 67 | 90.8% | 5.2 s | 55.4K | $0.099 |
| Qwen3-VL-30B-A3B Thinking | 62 | 88.9% | 6.3 s | 68.5K | $0.188 |
| Qwen3-VL-8B Thinking | 61 | 86.7% | 6.4 s | 75.5K | $0.180 |
| Qwen3-VL-8B Instruct | 48 | 84.0% | 2.1 s | 14.9K | $0.021 |

Trois choses sautent aux yeux.

**La première place est un match nul déguisé.** Le 32B dense devance le MoE 30B-A3B d'une réussite stricte et d'un demi-point de grille. Mais le MoE répond en 2.2 secondes là où le dense met 4.6. Pour un agent navigateur interactif qui observe ses propres captures, la latence se cumule à chaque étape d'une tâche ; nous choisirions le MoE pour les boucles de production et le modèle dense quand on veut la précision maximale par requête.

**Le généraliste ne bat pas les spécialistes.** Qwen3.5-35B-A3B est l'option en forme de vaisseau amiral — classe de contexte plus grande, entrée vidéo, génération la plus récente. Sur les écrans de navigateur, il a fini troisième, derrière les deux frères VL dédiés, en brûlant 2-4x leurs tokens de sortie. Si votre charge de travail ce sont des captures d'écran, les lignes réglées pour VL sont simplement meilleures et moins chères.

**Le 8B instruct est un autre produit.** Avec 48 réussites strictes, il reste vingt points derrière les leaders, et la forme de sa courbe d'échec compte plus que la moyenne, que nous verrons plus bas.

## Ce que l'argent supplémentaire achète

Taux de réussites strictes par bande de difficulté (20 cas chacune) :

| Bande | 8B Inst | 8B Think | 30B MoE Inst | 30B MoE Think | 32B Inst | 35B A3B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Facile | 60% | 65% | 70% | 65% | 70% | 80% |
| Basique | 65% | 70% | 80% | 80% | 75% | 70% |
| Intermédiaire | 50% | 65% | 70% | 65% | 80% | 60% |
| Avancé | 35% | 55% | 60% | 50% | 65% | 70% |
| Difficile | 30% | 50% | 60% | 50% | 55% | 55% |

Le 8B instruct tombe d'une falaise exactement là où un agent navigateur a le plus besoin d'aide : overlays difficiles, contrôles occultés, états ambigus. Tous les modèles à partir de 30B tiennent un plancher d'environ 55-70% sur les cinq bandes. Sous 30B, seule la variante thinking garde cette forme.

## Thinking : payant en 8B, pas en 30B

C'est l'expérience la plus propre de la série, car les deux tailles livrent des checkpoints instruct/thinking appariés :

- **En 8B :** thinking ajoute **+13 réussites strictes** (61 contre 48). Si vous êtes coincé sur des petits modèles, le checkpoint de raisonnement sauve vraiment les cas difficiles — la bande avancée passe de 35% à 55%.
- **En 30B :** thinking *perd* six réussites (62 contre 68). Ce que les tokens supplémentaires achètent achète aussi de la sur-réflexion sur les écrans faciles.

Dans les deux cas vous le payez : les variantes thinking ont émis **4-5x les tokens de complétion** de leurs frères instruct (75.5K contre 14.9K en 8B ; 68.5K contre 17.1K en 30B), tourné environ trois fois plus lentement, et coûté à peu près huit fois plus par exécution aux tarifs publics.

Une mise en garde de mesure pour quiconque veut répliquer ceci : notre harness enregistre le `reasoning_content` de style OpenAI, alors qu'OpenRouter diffuse le raisonnement dans son propre champ `reasoning`, si bien que notre texte de raisonnement capturé est vide même si l'usage des tokens montre clairement que le raisonnement a eu lieu et a été facturé. Les scores ont été calculés uniquement sur le contenu final, ce qui est équitable — mais considérez nos champs "reasoning chars" dans les résultats commités comme nuls par convention, pas par observation.

## Là où ils cassent tous

Les taux de réussites strictes par catégorie exposent des angles morts partagés que rien, dans ce segment, en nombre de paramètres, n'a corrigés :

| Catégorie | Meilleur des six | Pire des six |
| --- | ---: | ---: |
| form-validation | 20% (deux modèles) | 0% (quatre modèles) |
| modal-overlay | 20% (deux modèles) | 0% (quatre modèles) |
| multilingual-OCR | 40% (généraliste 35B) | 0% (trois modèles) |
| calendar | 100% | 20% (8B instruct) |
| checkout | 80% | 20% (8B instruct) |
| consent-banner | 100% | 0% (8B instruct) |

La validation de formulaires et les overlays modaux sont impitoyables partout — ce sont précisément les états où un agent d'automatisation a le plus besoin d'une vision fiable, et tout le segment économique les manque pour l'essentiel. Pendant ce temps, les notifications toast, les tableaux de données et la lecture de graphiques sont des victoires faciles à 100% presque partout.

Dix-huit des 100 cas ont échoué pour **les six modèles**. C'est le plancher honnête de cette tranche de prix aujourd'hui, et c'est une liste de cibles utile pour des fine-tunings comme [notre modèle de 450M spécifique au navigateur](/blog/tiny-vision-models-compared-ii).

Pour la route : sur le cas 001 — un écran de connexion ordinaire — le *seul* modèle à obtenir un score parfait était le 8B instruct, le pire acteur de l'ensemble. Tous les frères plus gros ont perdu des détails. Les petits modèles ne sont pas fiables ; les classements non plus.

## Lequel appeler

- **Agent navigateur en production :** Qwen3-VL-30B-A3B Instruct — précision au 90e percentile avec une médiane de 2.2 s et ~$0.24 pour mille captures d'écran.
- **Précision maximale par requête :** Qwen3-VL-32B Instruct, une réussite de mieux, deux fois plus lent.
- **Coincé sous 10B :** prenez la variante thinking sans culpabilité — c'est le seul petit modèle ici qui ne s'effondre pas sur les pages difficiles.
- **À éviter pour les charges de vision :** Qwen3.5-35B-A3B (bon modèle, mauvais outil) et les deux variantes thinking à partir de 30B (payer plus pour scorer moins).

Le harness complet — captures d'écran, faits attendus, code de notation et les six répertoires de résultats commités — vit dans [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision) sur GitHub.
