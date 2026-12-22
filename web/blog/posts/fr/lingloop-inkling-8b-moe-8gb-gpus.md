---
title: >
  LingLoop : un MoE 8B inspiré d'Inkling qui bat un modèle ternaire 27B en tool calling
slug: lingloop-inkling-8b-moe-8gb-gpus
sortOrder: 100
date: 2026-12-03
readTime: 7 min read
description: >
  Nous avons bouclé les couches centrales de Ling-3.0-tiny comme Thinking Machines boucle Inkling 2 Mini, entraîné un adaptateur de 12.63M de paramètres avec la base gelée, et obtenu WebBrain-LingLoop-8B-A1.3B. Lors de notre run quantifié apparié, le build Q4_K_M de 5.62 GB a atteint 59.38% sur notre moyenne BFCL échantillonnée contre 57.50% pour le Bonsai 2.5 27B ternaire de 5.99 GB.
excerpt: >
  LingLoop prend une base MoE hybride 8B gelée et exécute ses 16 couches centrales deux fois via un petit adaptateur cross-pass entraîné. Le résultat atteint 61.25% sur notre moyenne BFCL échantillonnée en tool calling — 10.63 points au-dessus de la base — et lors d'un run quantifié apparié, son build Q4_K_M de 5.62 GB bat le Bonsai 2.5 27B ternaire de 5.99 GB (59.38% vs 57.50%).
titleTag: >
  LingLoop : un MoE 8B inspiré d'Inkling qui bat un modèle ternaire 27B en tool calling - Blog WebBrain
ogTitle: >
  LingLoop : un MoE 8B inspiré d'Inkling pour les GPU 8 GB
ogDescription: >
  Profondeur bouclée sur une base MoE 8B gelée : +10.63 points sur la base en BFCL échantillonné, et un run Q4_K_M apparié qui dépasse le Bonsai 2.5 27B ternaire de 5.99 GB.
twitterTitle: >
  LingLoop : MoE 8B bouclé, 1.3B actifs, tient en 8 GB
twitterDescription: >
  Base gelée + adaptateur de boucle de 12.63M de paramètres. 61.25% en BFCL échantillonné ; bat le Bonsai 2.5 27B ternaire lors d'un run Q4_K_M apparié.
keywords:
  - LingLoop
  - WebBrain
  - Inkling
  - looped transformer
  - mixture of experts
  - MoE
  - tool calling
  - BFCL
  - llama.cpp
  - 8 GB GPU
  - local LLM
  - Bonsai
tags:
  - LingLoop
  - Inkling
  - Bonsai
html: true
lede: >
  Nous avons pris [`inclusionAI/Ling-3.0-tiny`](https://huggingface.co/inclusionAI/Ling-3.0-tiny), fait tourner ses 16 couches centrales deux fois comme [Inkling 2 Mini](/blog/thinking-machines-inkling-openrouter-planner-benchmark) boucle ses couches intermédiaires, et entraîné un **adaptateur de 12.63M de paramètres** avec les poids de la base gelés. Le résultat est [WebBrain-LingLoop-8B-A1.3B](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B) : environ 8B de paramètres au total, 1.3B actifs par token, environ 5.3 GB quantifié, et **59.38% sur notre moyenne BFCL échantillonnée en tool calling lors d'un run quantifié apparié** — devant le Bonsai 2.5 27B ternaire de 5.99 GB à 57.50%. Nous avons publié tous les détails sur [r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/).
---

## Ce qu'est LingLoop

LingLoop est notre premier modèle à profondeur bouclée. L'idée vient d'Inkling 2 Mini de Thinking Machines, un transformer bouclé dont les 12 couches intermédiaires tournent trois fois par forward pass, que nous avions benchmarké sur notre harness de planner OpenRouter. Inkling 2 Mini est grand — 26.4B au total, 5.4B actifs, environ 20 GB en précision mixte — il ne tient donc pas dans la classe GPU 8 GB visée par WebBrain.

LingLoop applique la même idée structurelle à une base petite et déjà ouverte : Ling-3.0-tiny, un modèle hybride mixture-of-experts de 24 couches avec 128 experts (8 actifs par token). Les poids de la base restent gelés ; nous n'entraînons qu'un petit adaptateur cross-pass qui permet à la deuxième passe des couches bouclées de lire l'état de la première. Environ 12.63M de paramètres entraînables ont fait le travail.

Ce choix de conception est tout l'intérêt. La profondeur bouclée est généralement présentée comme un changement d'architecture — il faut réentraîner ou réimplémenter le modèle. Ici c'est un ajout : le checkpoint de base est inchangé, l'adaptateur est petit, et la deuxième passe s'exécute via des couches virtuelles isolées au lieu des couches physiques, de sorte que la première passe est bit pour bit la première passe du modèle original.

## Comment la boucle fonctionne

Les 24 couches de Ling-3.0-tiny sont organisées en six blocs de `[3 KDA + 1 MLA]` — trois couches d'attention KDA plus une couche MLA chacun. La disposition de LingLoop est :

- **Prelude, couches 0..3 :** exécutées une fois
- **Core, couches 4..19 :** exécutées deux fois
- **Coda, couches 20..23 :** exécutées une fois

La passe 0 utilise les slots physiques `4..19`. La passe 1 rejoue les mêmes 16 couches logiques, mais via **des slots virtuels isolés `24..39`** — des jeux de poids séparés pour l'état récurrent, afin que la deuxième passe ne puisse pas écraser la première.

Entre les deux passes, l'état est échangé via l'adaptateur entraîné :

```
h' = h - tanh(W_f · r(h, m)) * h + tanh(W_g · r(h, m)) * m
```

Les 12.63M de paramètres ajoutés sont les lecteurs de depth-attention et les portes zero-init de rang 64 de cet échange. Zero-init signifie qu'au début de l'entraînement l'adaptateur est proche d'une passe identité, ce qui préserve le comportement de la base gelée pendant que la boucle apprend à faire quelque chose d'utile du deuxième passage.

Le modèle reste une machine de 8B paramètres avec environ 1.3B actifs par token. Une passe 2x sur les couches centrales coûte du calcul, pas de la capacité — exactement le compromis qu'un build quantifié de 5.3 GB peut se permettre sur un GPU de 8 GB.

Nous avons d'abord testé la même idée sur une base plus grande : [WebBrain-RingLoop-16B-A1.4B](https://huggingface.co/webbrain-one/WebBrain-RingLoop-16B-A1.4B-GGUF) boucle les couches 5..14 de Ring-mini-2.0 avec 10.5M de paramètres ajoutés. LingLoop est le petit frère, appliqué à la base hybride KDA/MLA :

| | RingLoop-16B-A1.4B | LingLoop-8B-A1.3B |
| --- | --- | --- |
| Base | Ring-mini-2.0 | Ling-3.0-tiny |
| Total / actifs | 16.4B / 1.4B | ~8B / 1.3B |
| Couches physiques | 20 | 24 |
| Couches bouclées | `5..14` | `4..19` |
| Passes | 2 | 2 |
| Slots virtuels | `20..29` | `24..39` |
| Paramètres ajoutés | 10.5M | 12.63M |
| Arch GGUF | `bailingmoe2_loop` | `bailingmoe3_loop` |

## Tool calling : +10.63 points sur la base

Le benchmark est notre évaluation BFCL échantillonnée en tool calling : 80 cas mono-tour en Python AST et 20 cas multi-tours avec simulateur. Les six modèles ci-dessous ont exécuté les mêmes cas. Nous avons évalué LingLoop depuis son checkpoint safetensors, Inkling-2-Mini en GGUF IQ4_NL et les autres baselines en GGUF Q4_K_M ; la moyenne pondère les deux suites également.

| Modèle | Moyenne BFCL deux suites |
| --- | --: |
| Qwen3.8-27B | 67.50% |
| **WebBrain-LingLoop-8B-A1.3B** | **61.25%** |
| Qwen3.6-35B-A3B | 53.13% |
| Ling-3.0-tiny | 50.63% |
| Inkling-2-Mini | 40.63% |
| SenseNova-Loop-9B | 11.88% |

Le modèle bouclé bat largement le MoE Qwen3.6 de 35B actifs et l'Inkling 2 Mini, et se situe à moins de 6.25 points du Qwen3.8 dense de 27B avec environ un tiers des paramètres actifs par token.

La répartition est ce qui est intéressant. Face à la base Ling-3.0-tiny :

- Mono-tour : **73/80 → 74/80** — la base était déjà proche de son plafond sur les tool calls en une passe, la boucle n'apporte donc presque rien ici.
- Multi-tours : **2/20 → 6/20** — la boucle a triplé l'achèvement multi-tours.

Ce motif est l'argument en faveur de la profondeur bouclée dans les contextes d'agents : les tool calls en une passe sont un problème résolu pour les petits MoE, mais l'usage multi-tours des outils est là où les modèles de classe 8B décrochent, et une deuxième passe sur les couches centrales est un moyen bon marché de donner au modèle une seconde chance de tenir le fil d'une conversation d'outils en plusieurs étapes.

## Run apparié 8 GB : LingLoop Q4_K_M vs Bonsai 2.5 27B

Pour le tool calling à cette taille de poids, nous avons apparié LingLoop avec la meilleure option ternaire quantifiée actuelle : [Ternary Bonsai 2.5 27B PTQ1_0](https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF), que nous avions couvert lors de son ouverture. Les deux builds GGUF ont exécuté les mêmes cas avec prompts, plafonds de tokens et notation appariés. Les tailles de fichiers sont en GB décimaux.

| Benchmark apparié | LingLoop Q4_K_M (5.62 GB) | Bonsai PTQ1_0 (5.99 GB) |
| --- | --: | --: |
| BFCL mono-tour | **75/80 (93.75%)** | 72/80 (90.00%) |
| BFCL multi-tours | 5/20 (25.00%) | 5/20 (25.00%) |
| IFEval strict | **77/120 (64.17%)** | 73/120 (60.83%) |

LingLoop remporte les marges en mono-tour et IFEval et fait match nul en multi-tours. Sur notre moyenne échantillonnée : **59.38% vs 57.50%** — un modèle 8B avec 1.3B paramètres actifs dépasse un modèle ternaire 27B plus grand de 0.37 GB, sur la charge de tool calling dont dépend un agent de navigateur.

Deux réserves honnêtes. Le multi-tours reste à 25% pour les deux modèles, ce qui est faible en valeur absolue ; la boucle l'a doublé pour LingLoop par rapport à sa base, mais toute cette classe de modèles n'est pas encore bonne sur les conversations d'outils soutenues. Et les deux chiffres viennent de notre sous-ensemble échantillonné, pas de la suite BFCL complète.

## Ce que LingLoop n'est pas

Quelques limites à énoncer d'emblée, car nous les indiquons aussi dans la fiche du modèle :

- **Texte uniquement.** LingLoop est un modèle de texte. Si vous voulez un modèle local capable aussi de regarder des pages, c'est un autre article.
- **Il faut un build llama.cpp spécifique.** L'architecture GGUF est `bailingmoe3_loop`, qui n'est pas encore dans llama.cpp standard. Utilisez un build avec le support de la famille `bailingmoe_loop` — notre validation a passé `test-llama-archs -a loop` au vert sur `bailingmoe2_loop`, `bailingmoe3_loop` et `inkling2_loop`.
- **Les builds quantifiés sont expérimentaux.** Les checkpoints BF16 et quantifiés reproduisent fidèlement le modèle en une passe — le PPL sur un prompt de parité de 58 tokens était 4.326 (Python), 4.424 (GGUF BF16), 4.300 (Q6_K), 4.290 (Q4_K_M) — mais une évaluation indépendante est recommandée avant de bâtir des chemins de production dessus.

Néanmoins, la tenue en 8 GB est le titre principal : le build Q4_K_M tourne sur un seul GPU de 8 GB avec offload complet.

## Pour commencer

Téléchargements (tailles en GB décimaux, depuis la [page du modèle](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B)) :

| Fichier | Type | Taille |
| --- | --- | --: |
| `WebBrain-LingLoop-8B-A1.3B.gguf` | BF16 | ~15.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q6_K.gguf` | Q6_K | ~6.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf` | Q4_K_M | ~5.3 GB |

Démarrage rapide avec un build llama.cpp capable de `bailingmoe3_loop` :

```bash
./llama-completion --no-conversation \
  -m WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf \
  -p "Question: What is 17 times 23? Answer:" \
  -n 32 --temp 0 -ngl 99 --device CUDA0
```

Ce chemin de completion est celui qui a produit notre réponse de validation (`391` pour 17 × 23). Utilisez `--single-turn` au lieu de `--no-conversation` pour appliquer le template de chat Ling de base ; sur le chemin chat, le modèle peut émettre une courte chaîne de réflexion avant la réponse finale.

## Discussion communautaire et ce que nous surveillons

Le [fil r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/) est l'endroit où vivent les détails et les questions. Les deux choses que nous suivons de plus près :

1. **Remonter l'architecture bouclée en amont.** `bailingmoe3_loop` fonctionne dans notre build llama.cpp, mais le modèle n'est pas simple à exécuter tant que les archs looped-MoE n'arrivent pas dans un build standard ou très utilisé. Chaque build écosystémique supplémentaire qui le supporte rend la release plus réelle pour plus de gens.
2. **Le multi-tours est le vrai front.** 25% de multi-tours sur un run apparié 8 GB est le meilleur chiffre que nous ayons à cette taille, mais il reste mauvais en valeur absolue. La boucle l'a triplé par rapport à la base, ce qui dit que la direction est bonne ; l'ampleur de l'écart restant dit qu'il reste beaucoup de travail dans l'entraînement d'agents pour petits modèles.

Et si l'histoire des 8 GB tient, la suite évidente est RingLoop en 16B pour la classe 12–16 GB — même boucle, base plus grande, déjà sur Hugging Face.

## En résumé

LingLoop est un petit pari sur une grande idée : la profondeur bouclée est une mise à niveau bon marché et additive pour les petites bases MoE ouvertes plutôt qu'une réécriture complète de l'architecture. Un modèle 8B gelé plus 12.63M de paramètres entraînables a gagné 10.63 points de BFCL échantillonné sur sa base, battu un MoE de 35B actifs et un modèle ternaire de 27B lors de runs quantifiés appariés, et tient sur un seul GPU de 8 GB.

Il est uniquement texte, il exige un build llama.cpp spécifique et son score multi-tours est faible en valeur absolue. Mais à 5.3 GB, c'est actuellement le modèle de tool calling le plus fort vers lequel nous pouvons orienter une installation WebBrain sur petit GPU — et il est à nous, donc nous pouvons continuer à l'améliorer.
