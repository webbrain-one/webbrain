---
title: >
  Seulement 2.45B actifs : LFM 2.5 24B face à Gemma 4, Qwen 3.5 et Ternary Bonsai 2 pour un GPU de 16 GB
slug: lfm25-24b-vs-gemma4-qwen35-16gb-gpu
sortOrder: -470
date: 2026-11-15
readTime: 9 min read
description: >
  Nous testons LFM 2.5 24B, Gemma 4 26B, Qwen 3.5 9B et Ternary Bonsai 2 27B sur 100 cas figés de planificateur de navigateur, en comparant le choix des outils, le thinking et la vision.
excerpt: >
  Le petit chemin actif de Liquid se rapproche des planificateurs établis, mais Ternary Bonsai 2 change notre recommandation : 77 % d'accord avec Sonnet et 17 actions exactes pour un modèle de langage d'environ 6 GB.
cardTitle: >
  GPU 16 GB : LFM 2.5, Gemma, Qwen et Bonsai 2
titleTag: >
  LFM 2.5 face à Gemma, Qwen et Bonsai 2 : benchmark GPU 16 GB - Blog WebBrain
ogTitle: >
  LFM 2.5 24B face à Gemma, Qwen et Ternary Bonsai 2 pour un GPU de 16 GB
ogDescription: >
  Requêtes figées identiques, 100 cas par modèle. Bonsai mène l'accord avec Sonnet et les actions exactes ; Qwen 3.5 mène la sélection de l'outil attendu avec un cas d'avance. Thinking, vision et mémoire considérés séparément.
twitterTitle: >
  LFM 2.5 face à Gemma, Qwen et Ternary Bonsai 2 pour un GPU de 16 GB
twitterDescription: >
  Nous rejouons 100 requêtes figées par modèle. Ternary Bonsai 2 atteint 77 % d'accord avec Sonnet et 17 actions exactes, ce qui change notre recommandation pour un GPU de 16 GB.
keywords:
  - LFM 2.5 24B-A2B
  - Liquid AI
  - Gemma 4 26B-A4B
  - Qwen 3.5 9B
  - Ternary Bonsai 2 27B
  - Qwen 3.8 27B
  - Prism ML
  - OpenBonsai
  - ternary quantization
  - 16 GB GPU
  - RTX 4060 Ti 16 GB
  - RTX 5060 Ti 16 GB
  - local LLM
  - browser agent benchmark
  - tool calling
  - thinking mode
  - WebBrain
tags:
  - LFM 2.5 24B-A2B
  - Liquid AI
  - Gemma 4 26B-A4B
  - Qwen 3.5 9B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Liquid AI continue de nous donner d'excellentes raisons de revenir sur les modèles locaux. Ses petits modèles LFM 3 ont montré des capacités impressionnantes pour leur taille : dans notre [comparaison du jour de lancement](/blog/lfm3-vl-2b-vs-webbrain-compass-vld), LFM3-VL-2B a remporté six des neuf suites générales de vision et de texte contre notre modèle Compass basé sur MiniCPM.

Mais qu'en est-il du plus grand modèle de Liquid, sorti un peu plus tôt ?

**LFM 2.5 24B-A2B stocke 24 milliards de paramètres tout en en activant environ 2.45 milliards par token.** C'en fait un challenger intéressant pour le matériel grand public. Nous l'avons testé face à deux candidats établis de WebBrain—**Gemma 4 26B-A4B et Qwen 3.5 9B**—avec notre benchmark figé d'origine pour planificateur de navigateur.

Pour quelqu'un qui dispose d'un GPU de 16 GB, le modèle le plus récent mérite-t-il de remplacer ces favoris plus anciens ? Voyons leur performance.

Nous avons aussi ajouté un quatrième candidat : **Ternary Bonsai 2 27B de Prism ML**, une version fortement quantifiée de **Qwen3.8-27B**, l'un des modèles à poids ouverts les plus puissants que nous ayons évalués pour le travail dans le navigateur. Qwen3.8 a déjà établi une solide [référence locale de vision pour navigateur](/blog/tiny-vision-models-qwen38-reference) ; Bonsai demande quelle part de l'utilité de ce modèle survit à une compression des poids bien plus agressive.

La compression ternaire est aussi le sujet de nos [travaux OpenBonsai](/blog/openbonsai-open-source-ternary-quantization), qui développent un pipeline ouvert pour compresser des modèles et des fine-tunes spécialisés. Le checkpoint testé ici est le modèle Bonsai 2 publié par Prism ML.

## Quel GPU de 16 GB ?

Cela inclut la **RTX 4060 Ti 16 GB** et la **RTX 5060 Ti 16 GB**, ainsi que la **RTX 4070 Ti SUPER, RTX 4080, RTX 4080 SUPER, RTX 5070 Ti et RTX 5080**.

Vérifiez la configuration exacte : les RTX 4060 et RTX 5060 classiques ont 8 GB, et les deux modèles Ti existent aussi en versions 8 GB. [Spécifications NVIDIA](https://www.nvidia.com/en-us/geforce/graphics-cards/compare/)

Notre comparaison porte sur le choix des modèles pour ce budget mémoire. Nous n'avons pas mesuré ces modèles sur toutes ces cartes.

## Quatre modèles, deux routes vers un déploiement plus léger

| Modèle | Architecture | Paramètres actifs par token | Entrée capture d'écran |
| --- | --- | ---: | --- |
| Qwen 3.5 9B | **Dense** | Environ 9B | Oui |
| Gemma 4 26B-A4B | MoE | Environ 3.8B | Oui |
| LFM 2.5 24B-A2B | MoE | Environ 2.45B | **Non—texte seul** |
| Ternary Bonsai 2 27B | **Dense, poids ternaires** | Environ 27B | Oui, avec le projecteur de vision |

Qwen 3.5 9B et Bonsai 2 27B sont des **modèles denses**. Gemma et Liquid activent un sous-ensemble de leurs paramètres stockés pour chaque token. Leurs comptes actifs plus réduits diminuent le calcul, tandis que l'empreinte complète des poids compte toujours pour le déploiement. Consultez les fiches officielles des modèles [Qwen](https://huggingface.co/Qwen/Qwen3.5-9B), [Gemma](https://huggingface.co/google/gemma-4-26B-A4B-it), [Liquid](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B) et [Bonsai](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf).

Les deux chemins actifs plus petits et la compression agressive de Bonsai répondent à des coûts différents. Bonsai calcule toujours à travers un modèle de langage dense de classe 27B ; les poids ternaires réduisent son empreinte stockée. Son **fichier de modèle de langage PTQ1_0 fait environ 5.95 GB**, avec un **projecteur de vision Q8 de 0.63 GB** en option. Ce sont des tailles de composants, et non des mesures de VRAM totale. [Détails du modèle et de l'empaquetage de Bonsai](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf)

Qwen 3.5 et Gemma sont ici les références plus anciennes. Liquid et Bonsai sont les challengers plus récents, mais la date de sortie dit peu de chose sur la fiabilité des outils de navigateur.

## Le même test figé

Nous avons réutilisé les résultats archivés du 23 mai de Qwen et Gemma et fait tourner Liquid et Bonsai sur **exactement les 100 mêmes requêtes enregistrées** :

- Le même system prompt et **41 définitions d'outils**.
- Les mêmes messages utilisateur et contexte de page pour chaque cas.
- Température **0.15** et budget de sortie de **4,096 tokens**.
- Seul le modèle demandé a changé.

Nous avons vérifié les 200 corps de requête historiques de Qwen/Gemma par rapport à la référence archivée avant de lancer les nouveaux candidats. Rejouer ces requêtes enregistrées évite aussi les changements introduits par le constructeur de messages d'aujourd'hui.

Liquid a tourné en local via llama.cpp avec **UD-Q4_K_XL**, thinking activé. Les 100 requêtes ont réussi. Chaque réponse contenait des preuves de raisonnement, et aucune n'a atteint la limite de sortie.

Bonsai a tourné en local avec **PTQ1_0**, **32,768 de contexte par slot** et son mode de thinking normal activé. Nous avons conservé les 22 premiers cas réussis en passant à **quatre requêtes concurrentes** pour les 78 restants. Deux tentatives de transport échouées —l'une interrompue par un redémarrage du serveur, l'autre atteignant la limite d'attente HTTP— ont été archivées et répétées avec des requêtes identiques. L'ensemble final noté contient **100 réponses réussies**, toutes avec preuves de raisonnement et aucune rognée par le budget de sortie. Les nouvelles tentatives n'ont modifié aucun prompt, définition d'outil, température ni limite de tokens.

Les modèles historiques conservent leurs conditions de service d'origine. Les backends, quantifications, templates et matériels diffèrent, et leurs réglages de thinking n'ont pas été entièrement consignés. Nous laissons donc les temps de réponse hors de cette comparaison.

## Les résultats

Tous les comptes ci-dessous sont sur 100.

| Modèle | Appels d'outils émis | Accord avec Sonnet | Outil attendu sélectionné | Outil + arguments exacts |
| --- | ---: | ---: | ---: | ---: |
| **Qwen 3.5 9B** | 90 | 70 | **35** | 15 |
| **Gemma 4 26B-A4B** | 87 | 71 | 30 | 13 |
| **LFM 2.5 24B-A2B** | 95 | 69 | 28 | 6 |
| **Ternary Bonsai 2 27B** | **96** | **77** | 34 | **17** |

Bonsai émet le plus de premiers appels : **96 appels natifs, les 96 valides au regard du schéma**. Liquid émet **95 premiers appels natifs**, dont **94 satisfont aux schémas annoncés**. Aucun des deux nouveaux modèles n'a eu besoin de repli d'analyse de contenu.

L'accord global de Liquid avec Sonnet reste proche des modèles établis : **69 contre 70 pour Qwen et 71 pour Gemma**. Bonsai atteint **77**, le plus haut de cette exécution à quatre modèles. Ce sont des exécutions uniques, donc les petits écarts ne doivent pas être traités comme un classement général fiable.

Il y a un détail particulièrement utile derrière ces scores. Sur les **92 cas où Sonnet a réellement appelé un outil**, Bonsai correspond à son choix d'outil **73 fois**, contre **65** pour Liquid et Gemma et **64** pour Qwen. L'avance de Bonsai apparaît donc aussi quand on exclut les réponses partagées sans outil. L'avantage de deux points de Gemma sur Liquid en global vient de réponses supplémentaires partagées sans outil.

**Liquid reste compétitif face aux références plus anciennes sur le choix large d'outils.** Face aux actions idéales rédigées séparément, **Qwen mène la sélection de l'outil attendu, 35 contre 34 pour Bonsai**, tandis que **Bonsai mène les correspondances exactes d'outil et d'arguments, 17 contre 15 pour Qwen**. Aucun modèle ne gagne toutes les colonnes.

Ce sont des mesures d'action d'ouverture. Aucun outil de navigateur n'a été exécuté, donc le tableau ne mesure pas les tâches accomplies.

## Pourquoi six correspondances exactes méritent du contexte

Le **score de 6/100 d'actions exactes** de Liquid est son résultat le plus faible, mais la correspondance exacte est délibérément littérale.

Par exemple, sur le cas de navigation YouTube, Liquid a renvoyé :

```text
https://www.youtube.com
```

La référence attendait :

```text
https://www.youtube.com/
```

Cela compte comme une non-correspondance stricte même si les deux adresses atteindraient normalement la même page.

D'autres différences sont de fond. Sur le cas de gestion des extensions Firefox, Liquid a généré **`https://about:addons`** au lieu de **`about:addons`**. Sa seule violation de schéma était `press_keys({key: "m"})`, hors de l'enum de touches annoncé.

Le score exact combine donc des différences d'écriture inoffensives avec de vrais défauts d'arguments. Nous conservons les deux dans les résultats plutôt que de traiter chaque non-correspondance comme également conséquente.

Liquid a aussi choisi `get_accessibility_tree` **51 fois**, correspondant exactement au compte de Gemma ; Bonsai l'a choisi **47 fois** et Qwen **39 fois**. Cette préférence pour l'inspection d'abord aide à expliquer pourquoi émettre plus d'appels d'outils ne produit pas automatiquement plus de correspondances avec les actions idéales.

## Bonsai change la recommandation

Le checkpoint ternaire mène deux mesures utiles à la fois : **77/100 d'accord avec Sonnet et 17/100 d'actions exactes**. Ses **34 correspondances d'outil attendu** ne sont aussi qu'à une unité de Qwen 3.5 9B. Ces résultats en font le candidat planificateur global le plus fort de cette exécution à quatre modèles, même si l'écart serré sur les actions exactes mérite encore des précautions.

Certaines de ses victoires sont concrètes. Sur le cas de gestion des extensions Firefox, Bonsai sélectionne l'attendu **`about:addons`**. Sur le cas de recherche de café, il construit l'URL de recherche Google attendue avec la requête déjà incluse ; Qwen et Gemma naviguent d'abord vers la page d'accueil de Google.

C'est un résultat encourageant pour un modèle dense de 27B fortement quantifié. Mesurer la perte de compression elle-même exigerait une référence Qwen3.8-27B non compressée, séparée et selon le même protocole. Nous avons exercé la planification de texte ici ; la qualité des captures d'écran conservée nécessiterait aussi sa propre évaluation.

La compatibilité du runtime compte. Notre exécution **PTQ1_0** utilise la compilation llama.cpp ternaire correspondante. Suivez les [instructions d'empaquetage et de runtime de Prism ML](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf) pour choisir un fichier et un serveur.

## Le thinking est obligatoire—et WebBrain le recommande quand même

LFM 2.5 24B-A2B est un **modèle à raisonnement uniquement**. Son template commence la génération par `<think>` ; le thinking fait partie de son fonctionnement normal. [Fiche du modèle Liquid](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B)

Un petit compte de paramètres actifs ne supprime pas le travail de génération des tokens de raisonnement. MoE réduit le calcul par token, tandis que le thinking ajoute des tokens avant l'action finale.

WebBrain recommande de toute façon le mode thinking pour l'automatisation du navigateur, donc le comportement de Liquid correspond à notre usage recommandé. La nuance est que le thinking est obligatoire pour ce checkpoint.

Dans cette exécution, le budget de 4,096 tokens a accueilli son raisonnement et ses réponses sans rognage.

Bonsai réfléchit aussi par défaut, et ses 100 réponses notées contiennent des preuves de raisonnement. Ses réponses tiennent dans le même budget de tokens de sortie après la répétition des deux échecs de transport.

## Le plus gros inconvénient : Liquid ne voit pas

**LFM 2.5 24B-A2B est uniquement texte.**

Il peut utiliser le texte des pages, les arbres d'accessibilité et les résultats des outils de navigateur. Cela couvre une part substantielle de l'automatisation du navigateur. Mais il ne peut pas inspecter directement une capture d'écran quand la preuve utile est une icône sans libellé, un canvas, un graphique ou un état visuel absent de l'arbre d'accessibilité.

Qwen et Gemma conservent cette capacité. Bonsai accepte aussi l'entrée d'images via son projecteur de vision optionnel, bien que cette exécution figée de planification ne contienne aucune capture d'écran.

Vous pouvez associer Liquid à un modèle de vision séparé, mais cela ajoute un composant et une exigence mémoire de plus. Pour quelqu'un qui veut un seul modèle local couvrant planification et captures d'écran, c'est un inconvénient important.

## Ce que nous ferions tourner sur une carte de 16 GB

**Ternary Bonsai 2 27B est désormais notre premier candidat planificateur quand un runtime ternaire compatible est disponible.** Il mène l'accord avec Sonnet et les actions exactes dans cette comparaison, avec un fichier de modèle de langage d'environ 5.95 GB. Son composant de vision optionnel garde aussi possible une configuration à un seul modèle, sous réserve d'évaluer cette voie sur le backend choisi.

**Qwen 3.5 9B reste une référence conventionnelle utile.** Il mène la sélection de l'outil attendu avec un cas d'avance, prend en charge les captures d'écran et approche Bonsai sur les actions exactes. Il reste un point de départ raisonnable si la voie de service ternaire spécialisée ajoute un travail d'installation non désiré.

**Gemma 4 26B-A4B reste une alternative proche**, surtout s'il fonctionne déjà bien avec la quantification et le contexte que vous avez choisis. Vérifiez l'exigence mémoire complète : certains paquets 4 bits plus le projecteur de vision dépassent le budget disponible avant les allocations de contexte. [Fichiers de quantification de Gemma](https://huggingface.co/unsloth/gemma-4-26B-A4B-it-GGUF/tree/main)

**LFM 2.5 24B-A2B mérite d'être considéré pour les flux de navigateur basés sur le texte.** Il égale l'accord de noms d'outils de Gemma sur les cas outillés de Sonnet et produit des appels natifs de manière constante. Son chemin actif extrêmement petit est intéressant, mais des résultats plus faibles en actions exactes et l'absence de vision l'empêchent de devenir notre remplacement par défaut.

Le plus grand LFM 2.5 de Liquid approche les acteurs établis sur la sélection large d'outils. L'ajout qui change le plus notre sélection courte est Bonsai : une version fortement quantifiée d'un modèle puissant à poids ouverts, avec le meilleur résultat global de planification ici et une empreinte de poids adaptée à des tests supplémentaires sur un GPU de 16 GB.

Téléchargez les [données de comparaison des quatre modèles](/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu/comparison.json). Le [répertoire de preuves du benchmark](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-11-15-16gb-frozen-comparison-bonsai2) contient le rapport, les empreintes des requêtes, les références de barème archivées et les commandes de reproduction.
