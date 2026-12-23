---
title: >
  WebBrain Compass est en ligne, et voici les modèles locaux que nous évaluons ensuite
slug: webbrain-cloud-local-model-benchmarks
sortOrder: 1
date: 2026-06-19
readTime: 5 min read
description: >
  WebBrain Compass est désormais en ligne dans la dernière branche main, vous pouvez donc essayer WebBrain sans exécuter de LLM local ni apporter votre propre clé API. La route hébergée est limitée en requêtes, mais suffisante pour voir comment le navigateur agent se ressent. Ensuite : des benchmarks de VibeThinker-3B, Gemma 4 12B Coder, DiffusionGemma 26B et Cohere North-Mini-Code 30B sur des bandes pratiques de VRAM locale.
excerpt: >
  WebBrain Compass est en ligne dans la dernière branche main, ce qui signifie que vous pouvez essayer WebBrain sans LLM local ni accès API. Il est limité en requêtes, mais utile pour un premier aperçu. Nous préparons aussi la prochaine série de benchmarks de modèles locaux par bande matérielle : 4-12GB, 12-24GB et 24-64GB de VRAM.
titleTag: >
  WebBrain Compass est en ligne, et voici les modèles locaux que nous évaluons ensuite - Blog WebBrain
ogTitle: >
  WebBrain Compass est en ligne, plus la prochaine liste de benchmarks de modèles locaux
ogDescription: >
  Essayez WebBrain depuis la dernière branche main sans LLM local ni clé API, puis suivez nos prochains benchmarks de modèles locaux pratiques par palier de VRAM.
twitterTitle: >
  WebBrain Compass est en ligne
twitterDescription: >
  Aucun LLM local ni clé API nécessaire pour un premier aperçu limité. Ensuite : benchmarks de modèles locaux par palier de VRAM.
keywords:
  - WebBrain Compass
  - WebBrain
  - local LLM
  - browser agent
  - VibeThinker-3B
  - Gemma 4 12B Coder
  - DiffusionGemma
  - Cohere North-Mini-Code
  - local model benchmark
  - VRAM
tags:
  - WebBrain Compass
  - VibeThinker-3B
  - Gemma 4 12B Coder
  - DiffusionGemma
html: true
lede: >
  Deux nouveautés. Première : **WebBrain Compass est désormais en ligne** dans la dernière branche `main`, vous pouvez donc commencer à utiliser WebBrain sans LLM local et sans apporter votre propre accès API. C'est limité à un petit nombre de requêtes hébergées, mais cela suffit pour voir la boucle du produit, tester le flux de l'agent navigateur et décider si vous voulez brancher votre propre modèle local ou adossé à une API. Seconde : notre prochaine passe de benchmarks portera sur les meilleurs modèles locaux pour le matériel que les gens ont réellement, regroupés par VRAM.
---

## WebBrain Compass est en ligne

Jusqu'ici, essayer WebBrain sérieusement signifiait avoir l'une de ces deux choses prêtes : un serveur de modèles local, ou une clé API chez un fournisseur de modèles hébergés. Cela reste la meilleure configuration pour un usage soutenu, mais c'est trop de friction pour un premier aperçu.

La nouvelle route cloud supprime ce blocage de première exécution. Téléchargez et installez la dernière branche `main` depuis le [dépôt GitHub de WebBrain](https://github.com/webbrain-one/webbrain), puis lancez WebBrain comme d'habitude. Vous pouvez utiliser la route intégrée WebBrain Compass pour un nombre limité de requêtes sans configurer de LLM local ni de fournisseur d'API externe.

Ce n'est pas censé être un palier hébergé illimité. L'idée est plus simple : vous devriez pouvoir installer WebBrain, essayer l'agent navigateur et voir si le flux de travail a du sens avant de passer du temps à configurer un modèle.

<div class="callout">
<strong>Route recommandée :</strong> installez depuis la dernière branche <code>main</code>, essayez d'abord les requêtes limitées de WebBrain Compass, puis passez à un modèle local ou adossé à une API quand vous serez prêt pour un usage plus intensif.
</div>

## Ce que nous évaluons ensuite

La prochaine série de benchmarks porte sur le déploiement local pratique. « Meilleur modèle » n'est pas une catégorie unique. Un modèle excellent sur une carte de 48GB peut être sans intérêt pour quelqu'un avec le GPU d'un portable, et un tout petit modèle assez rapide pour être agréable peut être trop faible pour la planification la plus difficile de l'agent navigateur.

Nous regroupons donc les prochains candidats par bande approximative de VRAM.

## De 4GB à 12GB de VRAM

| Modèle | Pourquoi il est dans la liste |
| --- | --- |
| [VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B) | C'est le candidat des petits modèles qui semble le plus susceptible de surperformer son gabarit. L'argument de la communauté est simple : il bat des modèles proches de sa classe de taille et défie des modèles bien plus gros, la version précédente ayant déjà montré de solides performances sur les benchmarks de mathématiques. Pour WebBrain, la question est de savoir si ce raisonnement se transpose dans la sélection d'outils et le contrôle du navigateur. |

Ce qui est utile avec un modèle 3B, ce n'est pas seulement qu'il tient. Il peut être assez rapide pour que la boucle de l'agent navigateur reste interactive sur un matériel qui rendrait les modèles 12B+ pénibles. Si VibeThinker-3B tient ses promesses sur les appels d'outils, il devient un candidat sérieux par défaut pour l'usage local d'entrée de gamme.

## De 12GB à 24GB de VRAM

| Modèle | Pourquoi il est dans la liste |
| --- | --- |
| [Gemma 4 12B Coder Fable5 Composer 2.5 GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF) | Construit sur une base déjà solide, ajusté vers le codage, avec moins de refus, et publié avec un objectif de fenêtre de contexte de 262k. Les traces de Fable le rendent particulièrement intéressant pour le travail de type agent, où le modèle doit garder en mémoire un long état de tâche et une intention d'édition. |

C'est probablement le palier le plus important pour les utilisateurs de WebBrain disposant d'un seul GPU grand public. Un bon codeur de 12B peut être assez gros pour raisonner sur des pages désordonnées et assez petit pour tourner en local sans transformer chaque action en attente.

## De 24GB à 64GB de VRAM

| Modèle | Pourquoi il est dans la liste |
| --- | --- |
| [DiffusionGemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it) | Gemma 4 26B était déjà l'une des familles de modèles locaux ouverts les plus fonctionnelles pour notre cas d'usage. La variante diffusion est intéressante parce que les utilisateurs rapportent un débit extrêmement élevé sur du matériel grand public. Si cette vitesse tient en préservant la qualité des outils, cela pourrait changer l'équilibre des agents locaux. |
| [Cohere North-Mini-Code 1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0) | Un nouveau modèle de code de 30B signé par un laboratoire qui a toujours pris le code et la récupération d'information au sérieux. C'est le candidat « pousser le plafond du codage local » : pas pour la plus petite configuration, mais très intéressant à tester pour les utilisateurs qui veulent une planification locale et un comportement d'édition de code plus robustes. |

Ce palier est celui où le local commence à rivaliser avec les petites routes de modèles hébergés sur la qualité, tout en gardant le profil de confidentialité et de latence de votre propre matériel. La question du benchmark n'est pas seulement « quel modèle obtient le meilleur score ? ». C'est aussi « quel modèle donne la meilleure qualité d'action par seconde ? ».

## Ce que nous ne testons pas en premier

La liste de recommandations plus large de 0xSero mentionnait aussi GLM-5.2-REAP pour les très grosses configurations multi-GPU. Nous l'excluons volontairement de cette première passe de benchmarks locaux de WebBrain.

Ce n'est pas un jugement sur le modèle. C'est une décision de périmètre. Dès qu'une configuration demande quelque chose comme plusieurs GPU de station de travail ou des petits systèmes en grappe, elle cesse de répondre à la question que se posent la plupart des utilisateurs de WebBrain : que dois-je exécuter en local sur le matériel que j'ai déjà ?

## Comment nous les noterons

La première passe utilisera le même standard de base que nos récents articles sur les agents navigateur : prompts et schémas d'outils figés, sélection d'outil à la première action, analysabilité, latence et modes d'échec. Ce qui nous intéresse, c'est le comportement du modèle qui survit au contact de la boucle navigateur réelle, pas seulement les affirmations des classements.

Pour chaque modèle, les questions principales sont :

- Appelle-t-il les outils de manière fiable, ou retombe-t-il dans la prose d'assistant de chat ?
- Choisit-il la bonne première action de navigateur ?
- Émet-il des arguments analysables à chaque fois ?
- Reste-t-il assez rapide pour que l'agent paraisse encore utilisable ?
- Refuse-t-il le travail de navigateur normal plus souvent qu'il ne le devrait ?

La route cloud donne à chacun une façon peu contraignante d'essayer WebBrain dès aujourd'hui. La passe de benchmarks locaux devrait rendre la prochaine décision plus claire : quand vous serez prêt à aller au-delà des requêtes hébergées limitées, quel modèle devez-vous exécuter sur votre propre matériel ?
