---
title: >
  Liquid LFM 2.5-8B-A1B sur le tool calling navigateur : où se situe le nouveau MoE sur l'appareil
slug: liquid-lfm25-tool-calling
sortOrder: 10
date: 2026-05-31
readTime: 7 min read
description: >
  Nous avons ajouté le LFM 2.5-8B-A1B de Liquid AI (8,3B au total / 1,5B actifs, MoE) à notre benchmark de tool calling de l'agent navigateur. Face à Claude Sonnet 4.6, il bat les deux petits Qwen mais perd contre Gemma 4-E2B. Et aussi : un bug de dérive du schéma d'outils qui change notre façon de noter tout le reste, et pourquoi l'asymétrie de licence (le seuil de 10 M$ de chiffre d'affaires de LFM contre le simple Apache 2.0 de Gemma 4) fait pencher la décision de distillation vers Gemma.
excerpt: >
  Le LFM 2.5-8B-A1B tout juste publié par Liquid AI (8,3B au total / 1,5B actifs, MoE creux) rejoint notre benchmark d'agent navigateur. Il bat les deux petits Qwen et reste à portée de Gemma 4-E2B face à Claude Sonnet 4.6 — mais pour la place de distillation des petits modèles, le simple Apache 2.0 l'emporte toujours sur la licence à seuil de 10 M$ de chiffre d'affaires de LFM. Et aussi : un bug de dérive du schéma d'outils que nous avons repéré et le correctif de gel que nous avons publié.
titleTag: >
  Liquid LFM 2.5-8B-A1B sur le tool calling navigateur : un MoE sur l'appareil rencontre WebBrain - Blog WebBrain
ogTitle: >
  Liquid LFM 2.5-8B-A1B sur le tool calling navigateur : où il se situe
ogDescription: >
  Le MoE sur l'appareil 8B/1,5B actifs de Liquid AI dans notre benchmark d'agent navigateur — et le bug de méthodologie qu'il a révélé.
twitterTitle: >
  Liquid LFM 2.5-8B-A1B sur le tool calling navigateur : où il se situe
twitterDescription: >
  Un MoE sur l'appareil 8B/1,5B actifs contre Sonnet 4.6. Et aussi : un bug de dérive du schéma d'outils qui change rétroactivement la notation de tous nos benchmarks futurs.
keywords:
  - LFM 2.5
  - LFM2.5-8B-A1B
  - Liquid AI
  - on-device LLM
  - MoE
  - tool calling
  - browser agent
  - Claude Sonnet 4.6
  - WebBrain
  - Liquid Foundation Model
  - sparse mixture of experts
tags:
  - LFM 2.5
  - LFM2.5-8B-A1B
  - Liquid AI
  - on-device LLM
html: true
lede: >
  Nous avons ajouté le **LFM 2.5-8B-A1B** de Liquid AI — leur modèle Mixture-of-Experts creux sur l'appareil tout juste sorti — à notre benchmark de tool calling d'agent navigateur. Face à Claude Sonnet 4.6, il bat les deux petits Qwen (0,8B et 2B) et reste à portée de Gemma 4-E2B, alors qu'il n'active que 1,5B paramètres par jeton. La même exécution a aussi fait surgir un bug de méthodologie qui change rétroactivement la notation de tous nos benchmarks futurs : quand le schéma d'outils de WebBrain dérive entre les exécutions, le score « vs Sonnet » devient injuste. Nous l'avons corrigé en gelant le schéma.
---

## Qu'est-ce que LFM 2.5-8B-A1B ?

Liquid AI a publié [LFM 2.5-8B-A1B](https://www.liquid.ai/blog/lfm2-5-8b-a1b) le 28 mai 2026 — quelques jours avant ce benchmark. C'est un MoE creux hybride conçu pour le déploiement sur l'appareil : **8,3B de paramètres au total, 1,5B actifs par jeton** (le « A1B » du nom indique environ 1B actif). L'architecture associe le backbone LFM2 de Liquid (24 couches : 18 blocs de courtes convolutions à porte « LIV » et 6 blocs d'attention à requêtes groupées) à des FFN MoE creux par couche à partir de la couche 3 — 32 experts par couche avec un routage top-4 via une porte sigmoïde normalisée. La fenêtre de contexte est de 131 072 jetons. Le préentraînement : 38T de jetons, plus un post-entraînement RL à grande échelle qui cible explicitement le respect des consignes, l'usage des outils, les mathématiques et le raisonnement fondé sur les connaissances.

Le laboratoire est issu des recherches sur les réseaux de neurones liquides du MIT et a bâti la série LFM autour de l'efficacité en périphérie — téléphones, ordinateurs portables, NPU — plutôt que de courir après la précision à l'échelle frontier. La variante 8B-A1B est aussi explicitement un modèle de *raisonnement* : il produit une chaîne de pensée explicite avant sa réponse finale. Ce détail compte pour le comportement du modèle sur les tâches de navigation. Les poids ouverts sont sur [Hugging Face](https://huggingface.co/LiquidAI). Nous avons testé via le paquet Ollama `maternion/lfm2.5` sur `localhost:11434` — le même harnais que le reste de notre benchmark.

Ce qui a retenu notre attention : Liquid AI affirme que la gamme 2.5 devance les petits modèles comparables sur IFEval et IFBench, et ils ont mis en avant l'usage des outils comme objectif central de l'entraînement RL. Le tool calling navigateur est un test plus sévère — le modèle doit choisir le bon outil dans un schéma large et passer des arguments valides. Nous voulions voir si la promesse d'entraînement à l'usage des outils tient quand le schéma est celui des vrais outils WebBrain.

## Le bug que nous avons repéré (et ce que nous avons changé)

La première exécution de LFM 2.5 semblait catastrophique — 34 % de correspondance avec Sonnet, dernière place sur 14 modèles. Nous allions écrire ce résultat quand nous avons remarqué quelque chose de suspect : le prompt système et la liste d'outils vus par LFM 2.5 n'étaient pas ceux vus par Sonnet une semaine plus tôt.

Le schéma d'outils de WebBrain vit dans `src/chrome/src/agent/tools.js` et évolue entre les versions. Entre l'exécution de référence du 23 mai (définie par Sonnet) et l'exécution LFM du 30 mai, deux outils avaient été retirés (`execute_js`, `download_file`) et trois ajoutés (`drag_drop`, `hover`, `wait_for_stable`). Le prompt système avait aussi changé. Sur les 100 choix de Sonnet, 8 portaient donc sur des outils auxquels LFM 2.5 n'avait même pas accès. Noter la « correspondance avec Sonnet » contre un schéma différent est invalide.

Nous avons corrigé cela en ajoutant un mode **référence gelée** à l'exécuteur du benchmark : un instantané du prompt système et du tableau d'outils de l'exécution de Sonnet, rejoué à l'identique pour chaque comparaison. L'exécuteur accepte désormais `--freeze freeze/baseline-2026-05-23.json` et épingle le schéma. Nouvelle exécution de LFM 2.5 sous la référence gelée :

```
node test/llm/run-llamacpp.mjs \
  --freeze freeze/baseline-2026-05-23.json \
  --base http://localhost:11434/v1 \
  --model maternion/lfm2.5
```

<div class="callout">
<strong>Le gel n'est pas cosmétique.</strong> L'ajouter a fait passer LFM 2.5 de <strong>34 % → 40 %</strong> de correspondance avec Sonnet. Six points de pourcentage sont revenus rien qu'en donnant au modèle la même liste d'outils et le même prompt système qu'a vus la référence. C'est l'ampleur de l'erreur de méthodologie que nous traînions, et elle se serait aussi immiscée dans toute comparaison future. Chaque benchmark que nous publions désormais utilise la référence gelée.
</div>

## Comment LFM 2.5 se compare

Sous la référence gelée, LFM 2.5 se situe à 40 % de correspondance avec Sonnet, 38 % sur la métrique plus stricte « correspondance quand Sonnet a choisi un outil » (qui exclut les 8 cas où Sonnet n'a renvoyé aucun outil), et 83 % de taux d'appels d'outils. Voici où il se classe dans le palmarès :

| # | Modèle | Correspondance vs Sonnet | Correspondance (outils seuls) | Taux d'appels d'outils | Classe |
| --- | --- | --- | --- | --- | --- |
| — | **Claude Sonnet 4.6** <span class="badge badge-good">référence</span> | 100% | 100% | 92% | API |
| 1 | Qwen 3.6-27B | 77.0% | 77.2% | 92% | 27B dense |
| 2 | MiniMax M2.7 | 77.0% | 76.1% | 88% | API |
| 3 | Intel Gemma 4-31B-it-int4 | 74.0% | 72.8% | 88% | 31B int4 |
| 4 | Qwen 3.5-4B | 73.0% | 71.7% | 82% | 4B dense |
| 5 | Gemma 4-26B-A4B | 71.0% | 70.7% | 87% | 26B / 4B-actifs |
| 6 | Qwen 3.6-35B-A3B | 70.0% | 70.7% | 90% | 35B / 3B-actifs |
| 7 | Qwen 3.5-9B | 70.0% | 69.6% | 90% | 9B dense |
| 8 | Gemma 4-E4B | 68.0% | 68.5% | 87% | 4.5B effectif |
| 9 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 30B |
| 10 | Gemma 4-E2B | 63.0% | 60.9% | 76% | 2.3B effectif |
| 11 | Browser-Use 30B-A3B | 43.0% | 45.7% | 93% | 30B / 3B-actifs |
| 12 | **Liquid LFM 2.5-8B-A1B** <span class="badge badge-new">nouveau</span> | 40.0% | 38.0% | 83% | **8.3B / 1.5B-actifs** |
| 13 | Qwen 3.5-0.8B | 37.0% | 34.8% | 90% | 0.8B dense |
| 14 | Qwen 3.5-2B | 36.0% | 34.8% | 89% | 2B dense |

## La bonne comparaison : par calcul actif / effectif

Le rang brut (12e sur 14) est trompeur parce que la colonne « paramètres totaux » recouvre des réalités très différentes selon les modèles. LFM 2.5-8B-A1B stocke 8,3B de poids mais seuls 1,5B s'activent par jeton. La série E de Gemma 4 utilise MatFormer + embeddings par couche, si bien que « 2,3B effectifs » est bien le coût réel à l'exécution malgré une empreinte stockée plus grande. Les petits modèles Qwen 3.5 sont simplement denses. La comparaison honnête se fait par *paramètres actifs ou effectifs au moment de l'inférence* :

| Modèle | Actif / effectif | Stocké | Correspondance vs Sonnet | Taux d'appels d'outils |
| --- | --- | --- | --- | --- |
| Gemma 4-E2B | 2.3B effectif | ~5.1B | 63.0% | 76% |
| Qwen 3.5-2B (dense) | 2.0B | 2.0B | 36.0% | 89% |
| **Liquid LFM 2.5-8B-A1B** | 1.5B actifs | 8.3B | 40.0% | 83% |
| Qwen 3.5-0.8B (dense) | 0.8B | 0.8B | 37.0% | 90% |

Dans la bande des 1–2,5B de paramètres actifs, Gemma 4-E2B reste le champion incontesté de l'agent navigateur à 63 % — rien dans cette catégorie de poids n'approche ce niveau. LFM 2.5 arrive deuxième parmi eux à 40 %, battant les deux petits Qwen de 3–4 points avec un calcul actif comparable. À noter : LFM 2.5 a la plus grande empreinte *stockée* de ce groupe (8,3 Go de poids en fp16, ou environ 4,6 Go en int4), il est donc petit à l'exécution mais pas sur le disque — le compromis propre au MoE.

L'affirmation de Liquid AI selon laquelle la gamme 2.5 est optimisée pour l'usage des outils est partiellement étayée par les données. Le taux d'appels d'outils de 83 % se situe entre les petits Qwen « sûrs de l'outil mais faux » (89–90 %) et les 92 % plus mesurés de Sonnet. Le modèle a appris à *se tourner* vers les outils au bon rythme. Ce qui lui manque, c'est la *sélection* de l'outil — choisir le bon outil pour une tâche donnée de pilotage du DOM. Nous soupçonnons que cela tient en partie à l'entraînement axé raisonnement seul : un modèle CoT d'abord brûle des jetons à délibérer avant d'agir, ce qui peut ressembler à « aucun appel d'outil » sur un benchmark en une passe alors que la décision sous-jacente aurait été bonne au deuxième tour.

## Où LFM 2.5 est en désaccord avec Sonnet

En regardant le détail par tâche, la divergence est systématique, pas aléatoire. LFM 2.5 a un biais net de préférence d'outils par rapport à Sonnet :

- **Sous-utilise `get_accessibility_tree` :** 18 choix contre 32 pour Sonnet. L'arbre d'accessibilité est l'outil canonique du « regarder la structure de la page avant d'agir », et Sonnet y recourt plus que tout autre.
- **Sous-utilise `navigate` :** 14 contre 23 pour Sonnet. LFM 2.5 va parfois vers `new_tab` ou `research_url` là où Sonnet navigue simplement dans l'onglet courant.
- **Surutilise `read_page` et `research_url` :** 13 + 9 contre 5 + 0 pour Sonnet. Sonnet ne choisit jamais `research_url` dans ces 100 cas. LFM 2.5 se tourne vers les outils de lecture de contenu comme réponse par défaut.
- **Renvoie plus souvent sans outil :** 17 cas où LFM 2.5 n'a émis que du texte, contre 8 pour Sonnet. Treize d'entre eux recoupent des cas où Sonnet avait choisi un outil réel.

Cela ressemble moins à « le modèle ne sait pas raisonner sur les actions de navigation » qu'à « le modèle a une théorie différente de ce qu'il faut faire d'abord ». Son instinct est de lire le contenu avant d'agir dessus ; l'instinct de Sonnet est d'inspecter d'abord la structure de la page. Les deux sont des stratégies cohérentes. Elles sont juste différentes.

## Où LFM 2.5 a sa place pour WebBrain

Avec 1,5B de paramètres actifs par jeton, LFM 2.5-8B-A1B occupe une niche utile pour l'inférence sur l'appareil : un coût d'exécution comparable à celui de Gemma 4-E2B (2,3B effectifs), des poids ouverts, conçu dès le premier jour pour les ordinateurs portables et les NPU, et optimisé pour l'usage des outils. Nous avons [déjà écrit](/blog/llm-tool-calling-benchmark) notre envie d'embarquer l'inférence dans le navigateur dans les prochaines versions de WebBrain via WebGPU, et le problème de sélection du modèle pour cette voie est fondamentalement différent de la question « meilleur modèle sur un GPU costaud ». On veut quelque chose dont le *calcul par jeton* reste bas, qui tienne dans les budgets mémoire disponibles du navigateur, et qui se dégrade avec grâce quand la machine de l'utilisateur est sous charge. Sous cet angle, un MoE qui n'active que 1,5B à la fois est exactement l'architecture qu'on cherche — on paie un coût unique de chargement des poids, puis on tourne bon marché.

Pour le simple routage d'outils sur les tâches de navigateur aujourd'hui, Gemma 4-E2B reste le choix de petit modèle à 63 %. LFM 2.5 est le dauphin de sa catégorie de calcul à 40 %, et le modèle est tout neuf — c'est la première mesure WebBrain que nous ayons sur lui. Le focus de Liquid AI sur le déploiement sur l'appareil signifie aussi que le sujet de l'inférence (quantification, chemins NPU mobiles, latence déterministe) est pris plus au sérieux par eux que par les laboratoires visant le service à l'échelle cloud. Cela compte pour notre cas d'usage.

Deux choses concrètes que nous essaierons ensuite : (1) ajuster le prompt système de WebBrain pour orienter la sélection d'outils vers inspecter-d'abord plutôt que lire-d'abord — ce changement seul pourrait récupérer plusieurs points sans rien réentraîner ; (2) relancer avec une boucle d'agent multi-tours plutôt qu'une notation en une passe, car un modèle à raisonnement CoT est probablement sous-noté par l'évaluation « premier appel d'outil ».

## Verdict : toujours Gemma 4-E2B pour la distillation

Pour quiconque choisit un petit modèle sur lequel *construire* — distiller, fine-tuner, intégrer dans une extension ou une application — la décision n'est pas serrée aujourd'hui. Gemma 4-E2B est le meilleur choix, et pas seulement pour les 23 points d'écart en tool calling navigateur (63 % contre 40 % face à Sonnet).

La licence compte aussi. Gemma 4 est publié sous [Apache 2.0 simple](https://ai.google.dev/gemma/terms) — un vrai changement par rapport aux générations précédentes de Gemma, qui portaient une licence restrictive sur mesure. Pas de seuil de chiffre d'affaires, pas de conditions d'usage, pas d'obligation de revenir renégocier. Vous pouvez fine-tuner Gemma 4, redistribuer commercialement le dérivé et même concurrencer les produits de Google sans demander à personne.

LFM 2.5 est publié sous la [LFM Open License v1.0](https://www.liquid.ai/lfm-license), dérivée d'Apache-2.0 mais ajoutant une clause lourde de conséquences : l'usage commercial est gratuit *seulement tant que votre chiffre d'affaires annuel reste sous 10 M$ USD*. Franchi le seuil, la concession commerciale prend fin — il faut contacter `sales@liquid.ai` pour une licence payante. Cela se comprend parfaitement du côté de Liquid. Ils n'ont pas le budget de recherche en perte leader de Google, et le plancher de 10 M$ est calibré pour laisser les passionnés, les chercheurs et les startups pré-revenus utiliser les modèles gratuitement tout en monétisant la queue entreprise. C'est un modèle d'affaires raisonnable pour un jeune laboratoire.

Mais si vous êtes une startup ou un projet open source qui décide sur quel modèle distiller votre propre cible matérielle, ce mur des 10 M$ est un problème pour votre moi futur qui mérite réflexion. Si votre projet réussit et franchit le seuil dans trois ans, vous serez en position de renégocier en plein vol ou de réécrire votre pile sur une autre base. Gemma 4 n'a aucun de ces risques — la licence avec laquelle on commence est celle avec laquelle on reste.

Donc : LFM 2.5 est une architecture sur l'appareil intéressante venant d'un laboratoire à suivre, et nous re-mesurerons la gamme à mesure qu'elle évolue. Pour la place de petit modèle de WebBrain aujourd'hui, nous restons sur Gemma 4-E2B.

## Reproductibilité

La référence gelée (prompt système + tableau d'outils de l'exécution de Sonnet du 23 mai, 41 outils, empreinte système `5c4fac1387025050`) et le correctif de l'exécuteur sont dans le dépôt. Pour reproduire ce résultat LFM 2.5 contre votre propre instance Ollama :

```
ollama pull maternion/lfm2.5
export WB_FREEZE_BASELINE=test/llm/freeze/baseline-2026-05-23.json
node test/llm/run-llamacpp.mjs \
  --base http://localhost:11434/v1 \
  --model maternion/lfm2.5
```

Vous devriez voir une bannière comme :

```
▸ FROZEN baseline loaded: test/llm/freeze/baseline-2026-05-23.json
  source: anthropic/claude-sonnet-4.6 @ 2026-05-23T18-47-31-246Z
  tools=41, systemBytes=35242, systemHash=5c4fac1387025050…
```

Si vous ne voyez pas cette bannière, l'exécution tourne sur le schéma vivant (qui dérive) et les chiffres ne sont pas comparables.

Toutes les données et l'explorateur interactif :

- [github.com/webbrain-one/webbrain/tree/main/test/llm/analysis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis) — tableurs et la matrice HTML par tâche
- [freeze/baseline-2026-05-23.json](https://github.com/webbrain-one/webbrain/blob/main/test/llm/freeze/baseline-2026-05-23.json) — l'instantané sur lequel l'exécuteur s'épingle

Étiquettes : #LFM2.5 #LiquidAI #SmallLanguageModel #ToolCalling #BrowserAgent #OnDeviceAI
