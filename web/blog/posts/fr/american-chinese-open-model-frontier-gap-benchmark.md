---
title: >
  Deux écarts de l'IA se réduisent : les poids ouverts américains et les modèles de pointe chinois
slug: american-chinese-open-model-frontier-gap-benchmark
sortOrder: -130
date: 2026-08-02
readTime: 22 min read
description: >
  Un test de planificateur WebBrain classé par consensus et conscient des coûts, portant sur treize modèles OpenRouter d'OpenAI, Anthropic, Google, xAI, Poolside, MiniMax, Z.ai, DeepSeek, Thinking Machines, Qwen, Moonshot et Tencent.
excerpt: >
  DeepSeek V4 Flash et Tencent HY3 dominent notre consensus de première action sans référence, tandis que Gemini 3.6 Flash réussit 100 sur 100 en appels valides et que Poolside Laguna XS devient un concurrent américain à poids ouverts remarquablement bon marché. La greffe Vision NVFP4 publiée de GLM-5.2 change son histoire de modalité, et Qwen 3.6 27B reste notre choix pratique pour la RTX 5090.
titleTag: >
  Benchmark américain-chinois des modèles à poids ouverts et de pointe - Blog WebBrain
ogTitle: >
  Deux écarts de l'IA se réduisent : notre benchmark de planificateurs à treize modèles
ogDescription: >
  Treize modèles OpenRouter, 1,300 appels comparables, aucun juge à modèle de référence : qualité du consensus, latence, modalité, architecture, nombre de paramètres et coût réel du test.
twitterTitle: >
  Test de planificateur à treize modèles : deux écarts de l'IA se réduisent
twitterDescription: >
  DeepSeek et HY3 dominent le consensus ; Gemini est irréprochable opérationnellement ; Laguna XS renforce les poids ouverts américains ; Qwen 27B reste le choix pour la RTX 5090.
keywords:
  - WebBrain
  - OpenRouter
  - open-weight AI
  - American AI
  - Chinese AI
  - DeepSeek V4
  - Tencent HY3
  - GLM-5.2
  - Kimi K3
  - MiniMax M3
  - Claude Sonnet 5
  - GPT-5.6
  - Qwen 3.6 27B
  - Gemini 3.6 Flash
  - Grok 4.5
  - Poolside Laguna XS
  - browser agent
  - tool calling
tags:
  - DeepSeek V4
  - Tencent HY3
  - GLM-5.2
  - Kimi K3
lede: >
  **Deux écarts se réduisent simultanément.** Les sorties américaines à poids ouverts de Thinking Machines et de Poolside rendent enfin moins univoque la conversation sur les modèles bon marché et auto-hébergeables. À la pointe, les laboratoires chinois placent des modèles comme Kimi K3 et GLM-5.2 bien plus près du territoire opérationnel occupé par Claude, Gemini, Grok et GPT. Nous avons testé treize routes OpenRouter sur la même charge utile de planificateur de navigation WebBrain à 100 cas, puis nous les avons classés sans traiter Sonnet 5 — ni aucun autre modèle unique — comme le juge. Le résultat est encourageant, compliqué et bien plus utile qu'un classement à un seul chiffre : les planificateurs textuels chinois bon marché dominent le consensus en première action, Gemini 3.6 Flash est exceptionnellement propre, le Laguna XS de Poolside à tout petit actif est un vrai résultat américain de rapport qualité-prix, Kimi K3 égale presque la fiabilité de dispatch de Sonnet 5, et Qwen 3.6 27B reste le modèle que nous mettrions dans une station de travail à une seule RTX 5090.
---

## La version courte

Nous avons envoyé **1,300 requêtes comparables** — 100 par modèle — via la même charge utile de planificateur WebBrain pour Chrome. Les treize jeux de résultats se sont achevés sans erreur API finale. Plutôt que de mesurer « l'alignement avec Claude Sonnet 5 », nous avons comparé la première action normalisée de chaque modèle avec celle des douze autres sur chaque cas.

Les principaux résultats :

- **DeepSeek V4 Flash 0731 se classe premier par consensus par les pairs sur l'action exacte**, suivi de Tencent HY3. Sur les routes que nous avons testées, ce sont tous deux des planificateurs uniquement textuels exceptionnellement bon marché ; ce n'est donc pas un classement complet d'agents de navigation.
- **Claude Sonnet 5 reste le dispatcher le plus propre** au regard des mesures les plus simples du harnais : 98 actions valides au regard du schéma et 47 choix de noms d'outils idéaux, les deux meilleurs du groupe. Ce replay lui a également coûté $7.22, car aucune lecture du cache de prompts n'a été signalée.
- **Gemini 3.6 Flash est la surprise opérationnelle.** Il a émis 100 appels valides au regard du schéma, s'est classé quatrième en consensus par les pairs sur l'action exacte et a maintenu une médiane de 1.96 seconde tout en acceptant texte, image, vidéo, audio et fichiers.
- **Poolside Laguna XS 2.1 est la surprise américaine des poids ouverts.** Le modèle textuel de 33B (3B actifs) se classe septième, répond avec une médiane de 1.15 seconde et a coûté $0.073 pour le replay. Sa précision sur les arguments doit encore progresser, mais cette ligne n'a plus rien d'anecdotique.
- **Kimi K3 reste la preuve la plus forte que l'écart des modèles de pointe chinois se réduit.** Il a produit 97 appels valides et 44 choix d'outils idéaux, près des 98 et 47 de Sonnet, tout en rejoignant la famille d'outils de Sonnet dans 86 cas. Il a été lent ici, et son tarif affiché sur la route OpenRouter testée n'était pas bon marché.
- **MiniMax M3 reste notre généraliste au meilleur équilibre en rapport qualité-prix de type Claude**, même s'il n'est pas le modèle le plus proche de Sonnet sur cette mesure étroite de la première action. Il combine un contexte de 1M, une entrée image et vidéo, un MoE de 23B actifs, une latence médiane de 2.85 seconde et un coût de replay de $0.504.
- **GPT-5.6 mérite un test en deux tours, pas une mise à l'écart.** Luna et surtout Terra ont souvent choisi `get_accessibility_tree`, une étape d'observation prudente que ce harnais limité à la première action pénalise. Notre expérience empirique de GPT-5.6 en dehors de ce harnais a été assez solide ; supprimer simplement les lignes « arbre » introduirait malgré tout un biais de sélection.
- **Qwen 3.6 27B reste notre choix pour une seule RTX 5090.** C'est le seul modèle dense de 27B du groupe, il est quantifiable de façon réaliste dans un GPU grand public de 32GB, il prend en charge la vision et la vidéo, et il évite tout coût API par jeton. Sa ligne actuelle sur OpenRouter présentait des aspérités de schéma, aussi un déploiement local gagne toujours à valider les arguments.

Ces conclusions sont propres à chaque déploiement. Un planificateur uniquement textuel, un agent multimodal dans le cloud et un agent privé sur un seul GPU sont des produits différents. Un classement global en cache plus qu'il n'en révèle.

## Ce que sont réellement les treize modèles

« Open source » est souvent employé à la légère dans les discussions sur les modèles. Nous utilisons **open-weight** pour les checkpoints téléchargeables et gardons à part les modèles fermés hébergés. Les nombres de paramètres ci-dessous proviennent des fiches de modèles des laboratoires lorsqu'ils sont divulgués ; un tiret long signifie que le développeur n'a pas publié de nombre fiable pour ce modèle exact.

| Modèle | Laboratoire / accès | Architecture | Paramètres totaux / actifs | Entrées sur la route testée |
| --- | --- | --- | ---: | --- |
| [GPT-5.6 Luna Pro](https://developers.openai.com/api/docs/guides/latest-model) | OpenAI, États-Unis, fermé | Non divulgué | — / — | Texte, image, fichier |
| [MiniMax M3](https://huggingface.co/MiniMaxAI/MiniMax-M3) | MiniMax, Chine, open-weight | MoE à attention clairsemée | 428B / ~23B | Texte, image, vidéo |
| [Claude Sonnet 5](https://www.anthropic.com/news/claude-sonnet-5) | Anthropic, États-Unis, fermé | Non divulgué | — / — | Texte, image, fichier |
| [Gemini 3.6 Flash](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) | Google, États-Unis, fermé | Non divulgué | — / — | Texte, image, vidéo, audio, fichier |
| [Grok 4.5](https://x.ai/news/grok-4-5) | xAI, États-Unis, fermé | Non divulgué | — / — | Texte, image, fichier |
| [Poolside Laguna XS 2.1](https://huggingface.co/poolside/Laguna-XS-2.1) | Poolside, États-Unis, open-weight | MoE à attention mixte | 33B / 3B | **Texte uniquement** |
| [GLM-5.2](https://huggingface.co/zai-org/GLM-5.2) | Z.ai, Chine, open-weight | MoE + MLA + DSA | 744B / 40B | **Texte uniquement sur la route testée** |
| [DeepSeek V4 Flash](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash) | DeepSeek, Chine, open-weight | MoE | 284B / 13B | **Texte uniquement** |
| [Inkling Small](https://thinkingmachines.ai/news/introducing-inkling/) | Thinking Machines, États-Unis, préversion hébergée ; poids à venir | MoE | 276B / 12B | Texte, image, audio |
| [Qwen 3.6 27B](https://huggingface.co/Qwen/Qwen3.6-27B) | Alibaba Qwen, Chine, open-weight | **Dense** | 27B / 27B | Texte, image, vidéo |
| [Kimi K3](https://huggingface.co/moonshotai/Kimi-K3) | Moonshot AI, Chine, open-weight | MoE | 2.8T / 104B | Texte et image sur cette route ; le checkpoint officiel est multimodal |
| [GPT-5.6 Terra Pro](https://developers.openai.com/api/docs/guides/latest-model) | OpenAI, États-Unis, fermé | Non divulgué | — / — | Texte, image, fichier |
| [Tencent HY3](https://huggingface.co/tencent/Hy3) | Tencent, Chine, open-weight | MoE | 295B + 3.8B MTP / 21B | **Texte uniquement** |

Le tableau des paramètres explique pourquoi « petit » peut être trompeur. Laguna XS n'active que 3B paramètres sur un checkpoint de 33B. Inkling Small est un MoE de 276B au total malgré seulement 12B paramètres activés. DeepSeek active 13B sur 284B, HY3 active 21B sur 295B, et MiniMax M3 active environ 23B sur 428B. Kimi K3 relève d'une classe d'infrastructure différente avec 2.8 trillion au total et 104B actifs. Qwen est l'anomalie dans l'autre sens : les 27B paramètres denses participent tous, mais le modèle complet est assez compact pour rendre l'inférence locale sur une seule machine pratique après quantification.

Il montre aussi pourquoi on ne peut pas simplement déclarer DeepSeek et HY3 les deux meilleurs modèles pour la navigation. Les routes testées ont reçu l'état textuel de la page et les schémas d'outils, mais ne peuvent pas inspecter une capture d'écran. Laguna XS est également uniquement textuel. La route OpenRouter testée de GLM-5.2 est uniquement textuelle, bien qu'un checkpoint Vision NVFP4 publié change la donne pour son déploiement plus large. Gemini, Grok, MiniMax, Sonnet, Inkling, Qwen, Kimi et les routes GPT-5.6 disposent d'une surface d'entrée plus large. **Ce benchmark n'a envoyé ni images, ni vidéos, ni audio, ni fichiers à aucun modèle**, la multimodalité relève donc du contexte produit plutôt que d'un avantage noté.

## Ce que nous avons exécuté

Il s'agissait de la suite de planificateur **full-tier**, non gelée, telle qu'elle existait au commit `7182c21f` : 100 cas de première action sur Chrome par modèle, 48 outils Act disponibles, des appels d'outils structurés natifs et aucun corps de requête enregistré. L'[audit du replay Ling 3.1 du 6 octobre](/blog/ling31-flash-vs-deepseek-hy3-glm52-laguna-xs) a corrigé le décompte antérieur de 41 outils ; la source épinglée exporte 48 outils pour ces cas en mode Act.

```text
cases per model:       100
models:                13
successful requests:   1,300
API errors:            0
retries:               0
concurrency:            3
max output:             4,096 tokens
Act temperature:        0.15
Ask temperature:        0.30
reasoning override:     none
API surface:            OpenRouter Chat Completions
code checkout tested:   7182c21f
```

Le checkout compte. Nous avons exécuté les dix modèles d'origine sur le commit `7182c21f`, puis avons effectué un fast-forward du dépôt depuis `origin/main`. En ajoutant Laguna XS, Grok et Gemini, nous avons détecté que la source des prompts/outils de Chrome avait changé. Nous avons donc rejoué ces trois-là dans un worktree `7182c21f` détaché et n'utilisons que ces répertoires de résultats `-7182` dans la comparaison des treize modèles. Les fichiers bruts conservent les métadonnées d'exécution ; nous ne mélangeons pas les échantillons postérieurs au pull dans le classement.

« Non gelée » compte aussi. Les articles précédents de WebBrain utilisaient une base gelée de mai 2026 et rapportaient souvent l'accord avec une référence Sonnet enregistrée. Cette exécution utilise un checkout de code épinglé plutôt que ce snapshot gelé historique. Elle est adaptée pour comparer entre elles ces treize exécutions à charge utile identique, pas pour recoller leurs pourcentages dans d'anciennes tables gelées.

Enfin, c'est un test de la première action. Il demande si un modèle dispatche le bon outil d'ouverture et les bons arguments. Il ne permet pas à un modèle de naviguer pendant vingt tours, de se remettre d'une observation prudente, d'interpréter une capture d'écran, d'exécuter du code ou de réviser un plan après avoir vu un résultat d'outil. Ce ne sont pas des notes de bas de page ; ils affectent sensiblement GPT-5.6, les modèles multimodaux et les agents spécialisés sur les longues trajectoires.

## Un classement par consensus, pas un classement Sonnet

Pour chaque cas, nous avons comparé un modèle à chacun des douze autres. Le score principal est la proportion de ces **1,200 comparaisons par paires** où les deux modèles ont choisi la même action complète normalisée : nom de l'outil plus arguments normalisés. Le score secondaire compare uniquement le nom de l'outil.

C'est un consensus « leave-one-out ». Sonnet apporte une voix de pair lorsqu'un autre modèle est noté, comme tous les autres, et ne peut pas se noter lui-même. Aucun modèle n'est privilégié comme référence.

| Rang | Modèle | Consensus sur l'action exacte | Consensus sur le nom d'outil | Valides au schéma / émis | Outil idéal | Idéal exact | Médiane | p95 | Coût du replay |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | **DeepSeek V4 Flash 0731** | **51.8%** | 79.8% | 90 / 90 | 39 | 18 | 1.56s | 5.24s | **$0.050** |
| 2 | **Tencent HY3** | **48.3%** | 78.3% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.246 |
| 3 | Claude Sonnet 5 | 44.0% | 74.6% | 98 / 98 | **47** | 17 | 4.06s | 8.28s | $7.222 |
| 4 | **Gemini 3.6 Flash** | **43.5%** | 74.7% | **100 / 100** | 36 | 14 | 1.96s | 3.71s | $1.209 |
| 5 | **GLM-5.2** | **43.3%** | 76.3% | 86 / 89 | 39 | **20** | 1.73s | 4.44s | $0.545 |
| 6 | MiniMax M3 | 41.6% | 74.8% | 86 / 89 | 33 | 17 | 2.85s | 7.34s | $0.504 |
| 7 | **Poolside Laguna XS 2.1** | **41.3%** | 73.5% | 88 / 89 | 31 | 5 | 1.15s | 2.15s | $0.073 |
| 8 | Kimi K3 | 41.0% | 78.4% | 97 / 97 | 44 | 18 | 7.54s | 26.15s | $1.563 |
| 9 | Qwen 3.6 27B | 38.1% | 74.3% | 83 / 92 | 36 | 17 | 2.23s | 19.36s | $0.670 |
| 10 | xAI Grok 4.5 | 34.8% | **79.7%** | 94 / 94 | 36 | 17 | 2.61s | 4.85s | $2.274 |
| 11 | Inkling Small | 34.8% | 74.2% | 84 / 84 | 32 | 15 | **1.05s** | **2.06s** | $0.243 |
| 12 | GPT-5.6 Luna Pro | 13.5% | 75.2% | 89 / 89 | 32 | 3 | 5.12s | 7.96s | $0.228 |
| 13 | GPT-5.6 Terra Pro | 8.6% | 58.8% | 94 / 94 | 12 | 2 | 4.91s | 7.69s | $2.238 |

Le consensus n'est pas la vérité de référence. Douze modèles peuvent partager la même mauvaise habitude, et un modèle réellement meilleur peut être en désaccord pour une bonne raison. C'est pourquoi la table conserve les colonnes déterministes « outil idéal » et « idéal exact » du harnais. Le consensus reste néanmoins une bien meilleure réponse à « que pensent collectivement les modèles ? » que de faire silencieusement de Sonnet 5 la constitution.

Le signal d'accord n'est pas du bruit. Les treize modèles ont sélectionné la même famille d'outils dans **30 des 100 cas**. Au moins dix des treize étaient d'accord dans 73 cas. Un seul cas avait une famille d'outils dominante soutenue par cinq modèles ou moins, et aucun cas n'a donné d'égalité pour la majorité relative. La majorité relative moyenne était de 10.89 modèles sur treize.

Certains accords par paires sur les familles d'outils étaient particulièrement forts :

| Paire | Même famille d'outils |
| --- | ---: |
| GLM-5.2 ↔ DeepSeek V4 Flash | 87% |
| Claude Sonnet 5 ↔ Kimi K3 | 86% |
| DeepSeek V4 Flash ↔ Grok 4.5 | 86% |
| Kimi K3 ↔ Tencent HY3 | 85% |
| DeepSeek V4 Flash ↔ Tencent HY3 | 84% |

C'est le résultat central sur la pointe de la technologie. Kimi K3 et Sonnet 5 ont choisi indépendamment le même premier outil dans 86 des 100 prompts. Grok et DeepSeek ont aussi choisi la même famille d'outils 86 fois, bien que leurs actions normalisées exactes ne correspondent que 47 fois. Le consensus sur les familles d'outils et la précision des arguments sont des capacités différentes.

## DeepSeek et HY3 en tête ; Gemini redistribue le milieu de tableau

DeepSeek V4 Flash est la surprise coût-performance la plus nette. Il domine le consensus sur l'action exacte, émet 90 appels valides, atteint 39 noms d'outils idéaux et termine avec une médiane de 1.56 seconde. Le replay complet de 100 appels a coûté cinq centimes. Son maximum de 39.63 secondes était un seul point aberrant en queue de distribution ; le p95 est resté à 5.24 secondes.

HY3 est le résultat plus stable de la deuxième place. Il est à 3.5 points de consensus derrière DeepSeek, sélectionne 41 outils idéaux et ne produit aucune sortie invalide au regard du schéma. À $0.246 pour le replay, il reste assez bon marché pour être placé derrière des tentatives multiples ou un vérificateur.

Sonnet remonte à la troisième place lorsque les trois nouveaux modèles pairs rejoignent le bassin de consensus. Il conserve la ligne de dispatch simple la plus forte : 98 appels valides et 47 choix d'outils idéaux. Gemini 3.6 Flash se place juste derrière, quatrième, avec le seul taux d'appels 100/100 du groupe, une médiane de 1.96 seconde et un p95 de 3.71 secondes.

GLM-5.2 passe cinquième en consensus exact mais conserve le meilleur compte d'idéaux exacts du groupe, à 20. Il est rapide avec 1.73 seconde de médiane et un p95 serré de 4.44 secondes. Trois appels ont échoué à la validation de schéma parce que le filtre d'accessibilité contenait un guillemet parasite — `visible"` — un petit défaut de génération aux grandes conséquences en production si l'appelant ne valide pas les arguments.

DeepSeek et HY3 partagent l'inconvénient important : **leurs routes testées sont uniquement textuelles**. Ils peuvent planifier à partir d'URL, d'arbres d'accessibilité, de texte de page extrait et de l'état antérieur des outils, mais ne peuvent pas servir de seul modèle pour WebBrain quand une application canvas, un graphique, un arbre d'accessibilité cassé ou une capture d'écran contient l'information décisive. Gemini le peut. La route testée de GLM ne le peut pas, mais son checkpoint Vision NVFP4 distinct rend cette limitation moins structurelle qu'il n'y paraît.

## Gemini 3.6 Flash et Grok 4.5

[La page du modèle de Google](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) décrit Gemini 3.6 Flash comme un modèle de production avec une fenêtre d'entrée de 1,048,576 jetons, une entrée texte/image/vidéo/audio/PDF, l'appel de fonctions, des sorties structurées, la réflexion et l'usage de l'ordinateur en préversion. Notre échantillon OpenRouter valide le volet dispatch de façon exceptionnellement propre : 100 appels émis, 100 appels valides au schéma, 36 choix d'outils idéaux, 14 idéaux exacts et aucune erreur API.

Gemini a quand même choisi `get_accessibility_tree` en premier dans 59 cas. Sur ses 41 cas d'action directe, il a sélectionné l'outil idéal 36 fois — 87.8%. Quarante-six de ses 59 appels d'observation rejoignaient la majorité relative des pairs. Ce profil ressemble moins à un routeur faible qu'à un modèle rapide dont la politique par défaut préfère rafraîchir l'état avant d'agir. Une évaluation en deux tours peut améliorer sensiblement sa qualité apparente, comme nous l'attendons pour GPT-5.6.

[Grok 4.5](https://x.ai/news/grok-4-5) est différent. Il se classe dixième en consensus exact mais deuxième en consensus sur le nom d'outil, à 79.7%. Il est généralement d'accord sur **le type d'action** à mener, puis diverge sur les arguments. La route a produit 94 appels valides, 36 noms d'outils idéaux, 17 idéaux exacts, une médiane de 2.61 seconde et un coût de replay de $2.274. Quarante-cinq de ses 49 appels d'arbre d'accessibilité rejoignaient la majorité relative des pairs. C'est un planificateur de pointe cohérent et rapide, mais ce score d'arguments en première action ne justifie pas de le placer en haut du classement.

## Kimi K3 : le résultat clé sur l'écart à la pointe

[Kimi K3](https://huggingface.co/moonshotai/Kimi-K3) est énorme : 2.8T de paramètres au total, 104B actifs, 93 couches et une architecture à contexte de 1M. La route a mené à bien 97 des 100 cas avec des appels d'outils valides, sélectionné l'outil idéal 44 fois et rejoint la famille d'outils de Sonnet dans 86 cas.

Sonnet reste en tête sur les métriques de dispatch de base — 98 appels valides et 47 outils idéaux — et a été plus de trois secondes plus rapide en médiane dans cet échantillon. La médiane de 7.54 secondes et le p95 de 26.15 secondes de Kimi étaient les plus lents du groupe. Mais l'écart de qualité n'est plus catégoriel. Sur cette tâche, Kimi ressemble à un pair multimodal de pointe avec un profil de service moins bon, pas à une gamme de modèles à part.

Le coût demande des mots prudents. Le **coût de replay observé** de Kimi était de $1.563 contre $7.222 pour Sonnet, mais cela ne signifie pas que Kimi avait le tarif affiché le plus bas. Au moment du test, OpenRouter listait Kimi à $3/$15 par million de jetons d'entrée/sortie, tandis que Sonnet 5 bénéficiait d'un tarif de lancement de $2/$10. L'exécution de Kimi a signalé 91% des jetons de prompt comme lectures du cache ; Sonnet n'en a signalé aucune. La facture de la charge de travail a favorisé Kimi parce que la route mettait en cache des entrées de schémas d'outils répétées, pas parce que son prix vedette par jeton était plus bas.

Cette distinction est exactement pourquoi nous incluons à la fois le tarif et le coût observé.

## MiniMax M3 : toujours le meilleur généraliste équilibré de type Claude en rapport qualité-prix

Notre appréciation subjective du produit continue de favoriser MiniMax M3 comme le **généraliste de type Claude au meilleur rapport qualité-prix** le plus attractif de cet ensemble. Cela ne revient pas à affirmer qu'il a gagné cette table.

Les données mesurées sur la première action ne font pas de M3 le modèle le plus proche de Sonnet 5. Ils ont choisi la même famille d'outils dans 69 cas et la même action normalisée dans 49. Kimi, GLM, HY3 et DeepSeek ont tous affiché un accord plus élevé avec Sonnet sur les familles d'outils dans cette exécution.

L'argumentaire en faveur de M3 est plus large :

- 428B de paramètres au total mais seulement environ 23B actifs par jeton ;
- entrée texte, image et vidéo sur la route testée ;
- environ un million de jetons de contexte ;
- une latence médiane de 2.85 seconde ;
- 89 appels émis, 86 valides au schéma ;
- un coût de replay observé de $0.504.

Trois échecs de schéma empêchent une recommandation sans réserve : un enum `extract_data` invalide, des options `clarify` à valeur d'objet là où des chaînes étaient requises, et une touche `press_keys` invalide. Ces problèmes sont corrigeables par validation et nouvelle tentative. Plus important, M3 offre une surface de capacités bien plus large que les leaders uniquement textuels, pour environ un tiers du coût de replay observé de Kimi et une réponse médiane 2.6 fois plus rapide.

La formulation fondée sur les preuves est donc : **M3 n'est pas le vainqueur du consensus et n'a pas été le plus proche de Sonnet sur les premières actions, mais il reste notre meilleur équilibre global entre comportement d'agent de type Claude, multimodalité, latence, contexte et coût hébergé.** Des trajectoires plus longues, la qualité de la prose, le travail visuel et le comportement de récupération exigent un autre benchmark.

## GPT-5.6 est prudent, pas simplement en échec

Le classement brut place GPT-5.6 Luna et Terra en bas. Ce n'est pas l'impression qu'ils donnent dans un usage plus large. Dans notre propre travail empirique quotidien, GPT-5.6 se comporte très bien — souvent extrêmement bien — dès qu'il peut inspecter l'état, recevoir des résultats d'outils et poursuivre une trajectoire. Cette observation est anecdotique plutôt qu'un score de benchmark, mais c'est un contexte important pour interpréter un harnais qui s'arrête précisément à la première demande d'état supplémentaire du modèle.

| Route GPT-5.6 | `get_accessibility_tree` en premier | Cas d'action directe | Outil idéal parmi les actions directes | Idéal exact parmi les actions directes |
| --- | ---: | ---: | ---: | ---: |
| Luna Pro | 54 | 46 | 32 / 46 (69.6%) | 3 / 46 (6.5%) |
| Terra Pro | 80 | 20 | 12 / 20 (60.0%) | 2 / 20 (10.0%) |

L'action idéale de la suite n'est jamais `get_accessibility_tree` ; elle attend du modèle qu'il agisse à partir de l'état déjà présent dans le prompt. GPT-5.6 demande souvent quand même un nouvel instantané d'accessibilité. D'autres modèles le font fréquemment : l'étape d'observation de Luna rejoignait la majorité relative des pairs dans 43 de ses 54 appels d'arbre. Celle de Terra l'a fait dans 46 des 80. Gemini dans 46 des 59, et Grok dans 45 des 49. La prudence « arbre d'abord » n'est pas propre à OpenAI ; ce design de test récompense systématiquement les modèles qui agissent immédiatement.

Les chiffres s'amélioreraient-ils si l'on retirait ces lignes ? Mécaniquement, oui : le taux d'outil idéal de Luna passe à 69.6% sur les 46 cas où il a choisi une action directe, et celui de Terra à 60% sur 20. Mais cela revient à **sélectionner les cas après avoir vu la réponse du modèle**. Cela récompense une faible couverture et ne révèle pas ce que l'un ou l'autre modèle ferait après avoir reçu l'arbre.

Le bon complément est une évaluation en deux tours tolérante à l'observation :

1. accepter `get_accessibility_tree` comme étape de lecture provisoire ;
2. renvoyer un résultat d'arbre déterministe ou réel ;
3. noter l'action suivante, la latence totale, le nombre total de jetons et si l'observation supplémentaire a changé la décision.

Il existe aussi une inadéquation d'API qu'il vaut mieux divulguer. [Le guide du raisonnement d'OpenAI](https://developers.openai.com/api/docs/guides/reasoning) indique que les modèles de raisonnement obtiennent une meilleure intelligence et de meilleures performances via l'API Responses que via Chat Completions, et recommande de transmettre les éléments de raisonnement d'un appel de fonction à l'autre. Nous avons testé les routes compatibles Chat Completions d'OpenRouter `openai/gpt-5.6-luna-pro` et `openai/gpt-5.6-terra-pro`, sans override explicite d'effort de raisonnement, et nous nous sommes arrêtés à la première action. Le rang bas est réel pour **ce créneau** ; ce n'est pas une preuve que GPT-5.6 se comporte mal dans un agent complet ou dans la stack OpenAI directe. Notre expérience empirique pointe dans la direction opposée.

Luna n'en est pas moins intéressant. OpenAI positionne la gamme Luna pour le travail efficace à fort volume, et sa route OpenRouter n'a coûté que $0.228 pour les 100 appels. Si le test en deux tours convertit ces observations prudentes en bonnes actions, Luna pourrait devenir l'un des planificateurs hébergés les plus économiques de l'ensemble.

## Fiabilité : un acheminement API parfait n'est pas un acheminement d'outils parfait

Les treize jeux de résultats comparables ont achevé chaque requête HTTP sans erreur API finale. C'est exceptionnellement propre. Le dispatch au niveau des outils a été moins uniforme.

| Modèle | Aucun outil émis | Appels invalides au schéma | Défaut principal |
| --- | ---: | ---: | --- |
| Gemini 3.6 Flash | 0 | 0 | — |
| Claude Sonnet 5 | 2 | 0 | — |
| Kimi K3 | 3 | 0 | — |
| GPT-5.6 Terra Pro | 6 | 0 | — |
| xAI Grok 4.5 | 6 | 0 | — |
| Qwen 3.6 27B | 8 | **9** | Surtout un `filter` d'accessibilité entre guillemets ou malformé ; une touche invalide |
| DeepSeek V4 Flash | 10 | 0 | — |
| Tencent HY3 | 10 | 0 | — |
| GPT-5.6 Luna Pro | 11 | 0 | — |
| MiniMax M3 | 11 | 3 | Valeurs enum/options/touche invalides |
| GLM-5.2 | 11 | 3 | Guillemet parasite dans le filtre d'accessibilité |
| Poolside Laguna XS 2.1 | 11 | 1 | Touche `press_keys` invalide |
| Inkling Small | 16 | 0 | — |

« Aucun outil » n'est pas une défaillance API. Cela signifie que le modèle a répondu en prose ou s'est arrêté sans dispatcher d'action structurée. Selon le prompt, cela peut être un comportement de limite raisonnable. Une action invalide au schéma est différente : l'intention peut être évidente pour une personne, mais un agent strict ne peut pas l'exécuter en sécurité.

Les neuf échecs de validation de Qwen sont le plus grand avertissement opérationnel de la suite. La plupart sont des variantes d'un filtre d'accessibilité `visible` entre guillemets, ce qui suggère qu'une réparation compacte côté adaptateur pourrait récupérer une bonne part de la ligne. Tant que cette réparation n'existe pas, l'agent devrait valider, ne normaliser que les valeurs sans ambiguïté et réessayer plutôt que de transmettre des arguments malformés au navigateur.

## Coût : tarif affiché et coût de la charge de travail racontent des histoires différentes

Il s'agit des tarifs affichés OpenRouter visibles au moment du test, suivis de la somme réelle `usage.cost` dans les réponses enregistrées. Les prix peuvent changer, et le routage du fournisseur ou la politique de cache peuvent changer même quand le slug du modèle ne change pas.

| Modèle | Entrée / sortie par 1M de jetons | Jetons de prompt signalés en cache | Coût réel pour 100 appels |
| --- | ---: | ---: | ---: |
| DeepSeek V4 Flash 0731 | $0.09 / $0.18 | 96.8% | **$0.050** |
| Poolside Laguna XS 2.1 | $0.06 / $0.12 | 98.6% | **$0.073** |
| GPT-5.6 Luna Pro | $0.10 / $0.60 | 80.0% | $0.228 |
| Inkling Small | $0.50 / $1.20 | 98.3% | $0.243 |
| Tencent HY3 | $0.132 / $0.528 | 32.6% | $0.246 |
| MiniMax M3 | $0.30 / $1.20 | 36.3% | $0.504 |
| GLM-5.2 | $0.42 / $1.32 | 91.0% | $0.545 |
| Qwen 3.6 27B | $0.30 / $2.00 | 87.4% | $0.670 |
| Gemini 3.6 Flash | $1.50 / $7.50 | 75.0% | $1.209 |
| Kimi K3 | $3.00 / $15.00 | 91.0% | $1.563 |
| GPT-5.6 Terra Pro | $1.00 / $6.00 | 80.3% | $2.238 |
| xAI Grok 4.5 | $2.00 / $6.00 | 62.9% | $2.274 |
| Claude Sonnet 5 | $2.00 / $10.00 tarif de lancement | **0%** | **$7.222** |

Les treize replays comparables ont coûté **$17.065 au total**. Sonnet seul a représenté 42.3% de cette facture. DeepSeek a livré le meilleur score de consensus exact pour 0.7% du coût observé de Sonnet, mais ce ratio dépend fortement des 96.8% de lectures en cache de DeepSeek et du zéro de Sonnet.

Les leçons pratiques sur les coûts sont plus étroites :

- DeepSeek est étonnamment bon marché pour la planification textuelle à schémas répétés sur cette route.
- Laguna XS est presque aussi marquant : le deuxième replay le moins cher, une médiane de 1.15 seconde et une ligne de consensus réellement compétitive.
- Le faible tarif affiché de HY3 fonctionne même sans un énorme bénéfice de cache signalé.
- Luna est une route économique crédible si un flux d'observation en deux tours valide son comportement.
- Gemini combine le seul résultat 100/100 en appels valides avec une multimodalité complète en entrée, pour un coût de charge de travail dans le milieu du tableau.
- M3 occupe une position médiane utile : bon marché, multimodal et plus rapide que Kimi.
- Grok est rapide et cohérent au niveau des familles d'outils, mais son replay à $2.274 n'a pas acheté ici un consensus d'action exact de premier plan.
- La facture observée de Kimi était bien plus basse que celle de Sonnet, mais son tarif affiché était plus élevé sous la tarification de lancement temporaire de Sonnet.
- Qwen local a un coût matériel et électrique, mais aucune facture de jetons API à l'usage et aucun chemin de données côté fournisseur.

## GLM-5.2 Vision : une vraie victoire pour l'écosystème

La route OpenRouter `z-ai/glm-5.2` de ce test est uniquement textuelle. Mais [le checkpoint GLM-5.2-Vision-NVFP4 de Baseten](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4) compte plus qu'une note spéculative du type « la vision pourrait arriver ». C'est un artefact vision-langage publié et interrogeable qui greffe la tour MoonViT-3d de Kimi-K2.6 sur le backbone textuel gelé de GLM-5.2 via un projecteur PatchMerger de 49.5M de paramètres nouvellement entraîné. La fiche indique que ni le backbone GLM de 744B au total / 40B actifs ni la tour visuelle n'ont été modifiés.

C'est une victoire significative pour l'écosystème de GLM. Le checkpoint propose un exemple standard de message multimodal OpenAI, un contexte maximal de 1M, une licence MIT et des fichiers de déploiement SGLang/Baseten prêts à l'emploi. Il démontre qu'un backbone de raisonnement textuel puissant peut acquérir la vue sans réentraîner l'ensemble du modèle.

Le déploiement reste à l'échelle de l'infrastructure : environ **466GB**, réservé à Blackwell, avec 8×B200 pour un contexte de 1M ou 4×B200 pour 256K. Ce n'est pas la route OpenRouter que nous avons notée, pas un modèle pour une seule RTX 5090, et nous n'avons pas exécuté son benchmark de vision. Il ne reçoit donc aucun crédit chiffré dans la table.

DeepSeek V4 Flash et HY3 perdent en largeur de produit face à GLM sur ce point : leurs routes testées sont uniquement textuelles et nous n'avons pas de checkpoint vision équivalent publié à montrer. La méthode de GLM suggère qu'une greffe de vision sur backbone gelé similaire pourrait être techniquement possible pour eux. C'est une inférence, pas une capacité livrée. Tant qu'un checkpoint et une évaluation n'existent pas, GLM détient cet avantage d'écosystème.

## Les poids ouverts américains sont de retour dans la course

Laguna XS 2.1 rend l'argument des poids ouverts américains bien plus concret. [La fiche du modèle de Poolside](https://huggingface.co/poolside/Laguna-XS-2.1) décrit un MoE de 33B au total et 3B actifs, avec 40 couches, 256 experts plus un expert partagé, un contexte de 262K, des quantifications téléchargeables et un fonctionnement local sur un Mac doté de 36GB de RAM. Dans notre exécution à charge utile identique, il se classe septième en consensus exact, produit 88 appels valides au schéma, répond avec une médiane de 1.15 seconde et coûte $0.073.

C'est une ligne remarquablement efficace. Ce n'est qu'un spécialiste du code texte-à-texte : il choisit l'outil idéal 31 fois et n'atteint que cinq actions idéales exactes. Un argument `press_keys` est invalide au schéma. Laguna XS n'est donc ni un modèle de navigation universel ni un champion de la précision des arguments. Il est en revanche, dans ce cohort, le premier modèle américain compact à poids ouverts à la fois compétitif, rapide, plausible en local et presque gratuit à héberger.

Inkling Small se classe onzième en consensus exact, émet 84 appels d'outils et n'est pas un champion de scores. Sa signification tient à une autre surface de capacités : une préversion open-weight de 276B au total / 12B actifs avec entrée texte, image et audio, une latence médiane de 1.05 seconde sur la route hébergée testée et un coût de replay de $0.243. Thinking Machines indique qu'il publiera les poids complets une fois les tests terminés.

Il n'est pas non plus isolé. Notre précédent [test d'Inkling en taille complète](/blog/thinking-machines-inkling-openrouter-planner-benchmark/) a vérifié l'entrée image et audio et a trouvé un modèle vaste et très bien analysable. Le [test de Laguna S 2.1](/blog/poolside-laguna-s-openrouter-planner-benchmark/) de Poolside a montré un modèle de codage américain 118B-A8B extraordinairement bon marché, tandis que [Laguna M.1](/blog/poolside-laguna-m1-openrouter-planner-benchmark/) corrigeait une grande partie du problème « pas d'outil » de S à 225B-A23B.

Les anciennes lignes Laguna S et M.1 venaient de la suite gelée et ne doivent pas être insérées numériquement dans cette table de consensus. Laguna XS est différent : nous l'avons rejoué sur exactement la charge utile `7182c21f` utilisée ici, si bien que sa septième place est directement comparable. Il y a six mois, la conversation sur les agents open-weight bon marché était dominée par Qwen, MiniMax, Tencent, DeepSeek, StepFun et Z.ai. Thinking Machines et Poolside offrent désormais aux développeurs américains des options téléchargeables crédibles à plusieurs échelles et avec des compromis de modalité différents.

L'écart se réduit. Il n'est **pas comblé**. Les modèles chinois à poids ouverts occupent les deux premières places et six des neuf premières, tandis que Kimi fournit la ligne multimodale open-weight de pointe la plus forte. Mais Poolside dispose désormais d'un modèle américain à $0.073 qui se situe entre MiniMax M3 et Kimi K3 en consensus par les pairs sur l'action exacte. Cela aurait été difficile à imaginer sur le marché des agents bon marché il y a seulement quelques générations de modèles.

## Les modèles de pointe chinois referment un autre écart

Le deuxième écart sépare les laboratoires chinois des principales API fermées de pointe américaines. Ce test apporte trois types de preuves différents :

1. **Kimi K3 égale presque la fiabilité de dispatch de Sonnet** et rejoint son premier outil dans 86% des cas tout en restant open-weight et multimodal.
2. **GLM-5.2 devance tous les modèles sur le compte des idéaux exacts**, se classe cinquième en consensus par les pairs et dispose désormais d'une voie publiée crédible vers la vision — même si la route OpenRouter testée ici est uniquement textuelle et présente trois échecs de schéma.
3. **DeepSeek V4 Flash et HY3 transforment un fort accord de planificateur en inférence à prix commodité**, là encore avec la limitation au texte seul.

C'est de la convergence, pas de l'équivalence. Sonnet conserve le meilleur compte de noms d'outils idéaux. Gemini est le seul modèle avec 100 appels valides et se classe quatrième ; Grok est rapide et affiche 79.7% de consensus sur les familles d'outils. GPT-5.6 est sous-mesuré par ce design en un tour et se comporte bien mieux dans notre usage empirique multi-étapes. La vision, l'audio, les trajectoires d'usage de l'ordinateur, la récupération en codage, les limites de sécurité, la prose multilingue et la fiabilité des fournisseurs peuvent tous inverser un choix de déploiement.

Néanmoins, « les modèles chinois sont moins chers mais manifestement une gamme en dessous » n'est plus un réflexe utile. En planification de première action, les principales routes chinoises à poids ouverts sont des pairs avec des compromis distincts de modalité et de service. Kimi K3 et GLM-5.2 rendent l'écart à la pointe visiblement plus étroit ; DeepSeek et HY3 rendent l'économie plus difficile pour chaque concurrent hébergé.

## Ce que nous déploierions pour chaque usage

| Besoin de déploiement | Notre choix dans ce groupe | Pourquoi |
| --- | --- | --- |
| Planificateur hébergé le moins cher sur l'état textuel | **DeepSeek V4 Flash** | Consensus exact le plus élevé, médiane de 1.56s, replay à $0.050 |
| Alternative prudente uniquement textuelle | **Tencent HY3** | Deuxième rang de consensus, 41 outils idéaux, schéma propre, tarif affiché bas |
| Fiabilité de dispatch multimodale fermée | **Claude Sonnet 5** | 98 appels valides et 47 choix d'outils idéaux |
| Boucle multimodale fermée rapide | **Gemini 3.6 Flash** | 100 appels valides, quatrième rang de consensus, médiane de 1.96s, modalités d'entrée larges |
| Pointe multimodale open-weight | **Kimi K3** | 97 appels valides, 44 outils idéaux, 86% d'accord avec Sonnet sur les outils |
| Généraliste équilibré de type Claude au meilleur rapport qualité-prix | **MiniMax M3** | Image/vidéo, contexte de 1M, 23B actifs, bonne latence et coût observé |
| Planificateur texte/code américain compact à poids ouverts | **Poolside Laguna XS 2.1** | 33B/3B actifs, médiane de 1.15s, replay à $0.073, quantifications locales |
| Vision open-weight à l'échelle de l'infrastructure | **GLM-5.2 Vision NVFP4** | Vraie greffe de vision publiée, mais exige 4–8 GPU B200 et n'a pas été notée ici |
| Préversion compatible audio | **Inkling Small** | Texte, image et audio avec une empreinte MoE de 276B au total / 12B actifs ; poids à venir |
| Route à fort volume à retester en deux tours | **GPT-5.6 Luna** | Tarif affiché très bas ; les actions directes étaient souvent pertinentes une fois l'observation prudente exclue |
| Une seule RTX 5090, privé et hors ligne | **Qwen 3.6 27B quantifié** | 27B dense, multimodal, déploiement local pratique de classe 32GB |

La dernière ligne mérite d'être soulignée. **Qwen 3.6 27B reste le meilleur modèle de cet ensemble pour tourner sur une machine grand public avec RTX 5090.** Ce nouveau résultat Qwen utilisait OpenRouter, pas notre GPU local, aussi sa latence n'est pas une comparaison matérielle. La recommandation matérielle s'appuie aussi sur notre précédente [exécution locale du planificateur Qwen 3.6 27B NVFP4](/blog/qwen36-27b-nvfp4-planner-benchmark/), où le modèle atteignait une médiane de 1.76 seconde avec des outils structurés natifs.

Le modèle n'est pas parfait. La ligne hébergée de la suite complète compte neuf appels invalides au schéma, et un modèle dense de 27B a besoin d'une quantification de classe 4 bits plutôt que BF16 pour laisser une place utile sur un GPU de 32GB au cache KV et à la concurrence. Mais aucun MoE de 284B à 2.8T de cette table n'est une alternative réaliste sur une seule carte. Qwen renonce à un peu de qualité de pointe hébergée en échange de la confidentialité, de la disponibilité hors ligne, d'un coût marginal prévisible, de la multimodalité et d'un déploiement qu'un particulier peut réellement posséder.

## En résumé

Ce benchmark ne désigne pas un vainqueur universel. Il produit une carte bien plus intéressante.

DeepSeek V4 Flash et Tencent HY3 dominent le consensus de première action sans référence, mais leurs routes testées sont uniquement textuelles. Claude Sonnet 5 reste le leader des outils idéaux, au coût de replay observé le plus élevé. Gemini 3.6 Flash est quatrième avec une ligne de validité parfaite sur 100 appels et une large multimodalité. GLM-5.2 est cinquième, domine les actions idéales exactes et gagne un avantage d'écosystème majeur grâce à la greffe Vision NVFP4 publiée de Baseten. Kimi K3 est assez proche de Sonnet sur le comportement de dispatch pour rendre concrète la convergence chinoise à la pointe, même s'il est plus lent et pas bon marché au tarif affiché. MiniMax M3 reste notre généraliste multimodal de type Claude au meilleur équilibre en rapport qualité-prix.

Le comportement prudent « arbre d'abord » de GPT-5.6 exige un test équitable en deux tours avant d'en tirer une conclusion large sur les capacités. Ce n'est pas de la diplomatie de façade : GPT-5.6 se comporte très bien dans notre usage empirique multi-étapes, et OpenAI recommande explicitement l'API Responses plutôt que Chat Completions pour une meilleure intelligence et de meilleures performances des modèles de raisonnement. Le résultat en première action identifie une inadéquation de politique du harnais qui mérite d'être testée, pas un verdict sur la famille de modèles.

La conclusion géopolitique doit être tout aussi précise. **Les écosystèmes américains et chinois des poids ouverts se rapprochent**, car Laguna XS se classe désormais septième en tant que planificateur textuel 33B/3B actifs à $0.073, et Inkling apporte une largeur multimodale. L'écosystème chinois domine toujours cette table de planificateurs particulière et possède la frontière multimodale open-weight la plus forte. Dans le même temps, **les laboratoires chinois referment l'écart des modèles de pointe** : Kimi K3 approche la fiabilité d'action de Sonnet, tandis que GLM, DeepSeek et Tencent rendent la planification puissante radicalement moins chère. L'excellente quatrième place de Gemini et le consensus élevé de Grok sur les familles d'outils montrent que le camp fermé américain ne reste pas immobile.

Pour un système hébergé, choisissez selon la modalité, la latence, le comportement du cache et la fiabilité des outils — pas selon la nationalité ou un seul chiffre de benchmark. Pour une station de travail grand public, la réponse est plus simple : **Qwen 3.6 27B reste ici le modèle le plus convaincant pour une seule RTX 5090.** Ce n'est ni la route la plus grande ni la mieux notée. C'est le modèle dont les capacités, la modalité, la propriété et les exigences matérielles se rejoignent dans une machine que les gens peuvent réellement mettre sous un bureau.

## Résultats bruts

Les répertoires de résultats commités sont :

```text
test/llm/results/2026-08-02-gpt56-luna-full_chrome_openai_gpt-5.6-luna-pro
test/llm/results/2026-08-02-minimax-m3-full_chrome_minimax_minimax-m3
test/llm/results/2026-08-02-claude-sonnet5-full_chrome_anthropic_claude-sonnet-5
test/llm/results/2026-08-02-glm52-full_chrome_z-ai_glm-5.2
test/llm/results/2026-08-02-deepseek-v4-flash-full_chrome_deepseek_deepseek-v4-flash-0731
test/llm/results/2026-08-02-inkling-small-full_chrome_thinkingmachines_inkling-small
test/llm/results/2026-08-02-qwen36-27b-full_chrome_qwen_qwen3.6-27b
test/llm/results/2026-08-02-kimi-k3-full_chrome_moonshotai_kimi-k3
test/llm/results/2026-08-02-gpt56-terra-full_chrome_openai_gpt-5.6-terra-pro
test/llm/results/2026-08-02-tencent-hy3-full_chrome_tencent_hy3
test/llm/results/2026-08-02-laguna-xs-full-7182_chrome_poolside_laguna-xs-2.1
test/llm/results/2026-08-02-grok45-full-7182_chrome_x-ai_grok-4.5
test/llm/results/2026-08-02-gemini36-flash-full-7182_chrome_google_gemini-3.6-flash
```

Le classement dérivé sans référence, les totaux de jetons, les percentiles de latence et les sommes de coûts sont enregistrés dans :

```text
test/llm/results/2026-08-02-full-suite-consensus.json
```

Aucun corps de requête ni clé API n'est stocké dans ces fichiers.

Tags: #OpenWeights #OpenRouter #DeepSeekV4 #TencentHY3 #GLM52 #KimiK3 #MiniMaxM3 #ClaudeSonnet5 #GPT56 #Gemini36 #Grok45 #Poolside #LagunaXS #Inkling #Qwen36 #RTX5090 #ToolCalling #BrowserAgent #WebBrain
