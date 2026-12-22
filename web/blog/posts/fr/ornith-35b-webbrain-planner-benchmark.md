---
title: >
  Ornith-1.0-35B dans le benchmark figé des planificateurs de WebBrain
slug: ornith-35b-webbrain-planner-benchmark
sortOrder: -30
date: 2026-06-26
readTime: 6 min read
description: >
  Nous avons exécuté Ornith-1.0-35B dans le benchmark figé de WebBrain sur 100 cas portant sur le premier appel d'outil d'un agent de navigation, après que la fiche du modèle de DeepReinforce a revendiqué des victoires sur Qwen3.6-35B et Gemma4-31B sur des benchmarks de programmation agentique.
excerpt: >
  Ornith-1.0-35B est un planificateur local solide et dépasse de justesse Qwen 3.6 35B sur l'alignement avec Sonnet sur tous les cas de WebBrain. Il ne dépasse pas Gemma 4 31B QAT dans cet environnement agent de navigation.
titleTag: >
  Ornith-1.0-35B dans le benchmark figé des planificateurs de WebBrain - Blog WebBrain
ogTitle: >
  Ornith-1.0-35B entre dans le benchmark figé des planificateurs de WebBrain
ogDescription: >
  Les affirmations d'Ornith sur les agents de programmation sont impressionnantes. Dans le benchmark des planificateurs d'agents de navigation de WebBrain, il se situe près du niveau des planificateurs hébergés/locaux mais ne dépasse pas Gemma 4 31B.
twitterTitle: >
  Ornith-1.0-35B benchmark des planificateurs de WebBrain
twitterDescription: >
  Ornith-1.0-35B face à Gemma 4 31B et Qwen 3.6 35B dans le benchmark figé du premier appel d'outil d'un agent de navigation de WebBrain.
keywords:
  - WebBrain
  - Ornith
  - Ornith-1.0-35B
  - DeepReinforce
  - browser agent
  - tool calling
  - planner benchmark
  - Gemma 4
  - Qwen 3.6
tags:
  - Ornith
  - DeepReinforce
  - Gemma 4
  - Qwen 3.6
lede: >
  La fiche du modèle **Ornith-1.0-35B** de DeepReinforce porte une affirmation audacieuse pour un modèle agentique ouvert de classe 35B : sur ses benchmarks publiés de programmation agentique, il bat les lignes comparables de Qwen 3.6 35B et Gemma 4 31B. Nous avons exécuté le point de terminaison local `ornith-35b` dans le benchmark figé des planificateurs d'agents de navigation de WebBrain pour voir si cet avantage se transpose au contrôle du navigateur par premier appel d'outil. La réponse est nuancée : Ornith est bon, mais ici il ne bat pas Gemma 4 31B.
---

## L'affirmation

[Ornith-1.0-35B](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B) est le membre MoE 35B de la famille Ornith 1.0 de DeepReinforce. La fiche du modèle décrit la famille comme open source, sous licence MIT et post-entraînée pour la programmation agentique avec RL. Son tableau de benchmarks compare Ornith-1.0-35B à Qwen3.5-35B, Qwen3.6-35B, Gemma4-31B et une ligne plus large Qwen3.5-397B sur Terminal-Bench, SWE-bench, NL2Repo, ClawEval et SWE Atlas.

L'image de benchmark de la fiche du modèle elle-même :

![Résultats du benchmark Ornith-1.0-35B issus de la fiche du modèle sur Hugging Face](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B/resolve/main/assets/ornith%5F35b%5Feval.png)

Il s'agit d'une affirmation d'agent de programmation, pas d'un agent de navigation. Le benchmark de WebBrain est plus étroit : le modèle voit un état du navigateur, une consigne utilisateur et un schéma de contrôle du navigateur à 41 outils, puis nous ne notons que le premier appel d'outil.

## Ce que nous avons exécuté

Le serveur local annonçait :

```json
{
  "id": "ornith-35b",
  "root": "sakamakismile/Ornith-1.0-35B-NVFP4",
  "max_model_len": 65536
}
```

Nous avons utilisé la même base figée de WebBrain du 23 mai 2026 que celle utilisée par le tableau des planificateurs publié : le prompt système de Claude Sonnet 4.6 et son schéma à 41 outils, avec le hash système `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model ornith-35b \
  --tag 2026-06-26-ornith-35b-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Fichiers de résultats :

```text
test/llm/results/2026-06-26-ornith-35b-localhost8000_chrome_ornith-35b_frozen
```

## Résultat phare

| Métrique | Ornith-1.0-35B NVFP4 |
| --- | ---: |
| Cas terminés | 100/100 |
| Erreurs de transport | 0 |
| Appels d'outil analysés | 88/100 |
| Noms d'outil valides du schéma figé | 88/100 |
| Correspondance exacte stricte du premier appel | 21/100 |
| Correspondance du nom d'outil idéal | 36/100 |
| Correspondance avec Sonnet, tous cas | 71.0% |
| Correspondance avec Sonnet, quand Sonnet a utilisé un outil | 70.7% |
| Latence médiane | 2.4s |
| Latence p95 | 4.0s |
| Temps total | 128s avec concurrence 2 |

C'est un résultat crédible. Ornith se trouve dans le même grand niveau de planificateurs que MiniMax M3, WebBrain Compass 1.0, Qwen 3.6 35B et les lignes locales de Gemma 4 31B. Lorsqu'il émet des outils, il n'émet que des noms d'outil valides du schéma figé, sa distribution d'outils est saine et sa latence est bien meilleure que celle de l'exécution sauvegardée de Qwen 3.6 35B.

Ce n'est pas une nouvelle ligne de tête.

## Vérification de l'affirmation : Gemma 4 31B et Qwen 3.6 35B

Le tableau publié d'Ornith affirme que le modèle bat à la fois Qwen3.6-35B et Gemma4-31B sur la suite de programmation agentique de DeepReinforce. Dans le benchmark du premier appel d'outil pour agents de navigation de WebBrain, le résultat se scinde :

| Modèle | Appels analysés | Exact | Nom idéal | Sonnet tous | Sonnet outillé | Médiane |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

Face à **Qwen 3.6 35B**, Ornith tient globalement la route. Il est un point plus haut sur l'alignement avec Sonnet tous cas, à égalité sur le taux avec outil de Sonnet, meilleur sur les premiers appels exacts idéaux et bien plus rapide dans cette configuration locale. Qwen conserve un peu plus d'appels analysés et un meilleur score de nom d'outil idéal, ce n'est donc pas un sans-faute, mais Ornith est au moins compétitif.

Face à **Gemma 4 31B**, l'affirmation ne se transpose pas. Ornith a un léger avantage sur les correspondances exactes strictes du premier appel, mais Gemma gagne le tableau pertinent pour WebBrain : plus d'appels analysés, une correspondance de nom idéal plus élevée, un alignement avec Sonnet plus élevé et une latence bien plus faible. Si la question est « Ornith bat-il Gemma 4 31B comme planificateur de navigateur pour WebBrain ? », notre réponse à partir de cette exécution est non.

## Où Ornith est fort

La distribution d'outils d'Ornith ressemble à celle d'un vrai planificateur de navigateur, pas à un modèle qui se débat avec le schéma :

| Outil ou sortie | Premiers appels |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 21 |
| aucun appel d'outil | 12 |
| `read_page` | 6 |
| `execute_js` | 4 |
| `new_tab` | 3 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `click` | 2 |
| `download_social_media` | 2 |

La vue par catégorie est encourageante. Ornith a correspondu à Sonnet sur les 10 cas de navigation directe, 9 cas de recherche sur 10, 8 cas de formulaire/interaction sur 8 et les 4 cas de défilement/inspection. C'est exactement la discipline de routage de base dont un agent de navigateur a besoin.

Il s'est aussi bien comporté sur la grille plus stricte du nom idéal du benchmark pour la navigation et la lecture de page : 9 consignes de navigation directe sur 10, 7 consignes de recherche sur 10 et 5 consignes de lecture de page sur 8 ont correspondu au nom de premier outil attendu.

## Où il perd des points

Les zones faibles sont les cas de frontière de l'agent :

| Catégorie | Cas | Correspondances de nom Sonnet | Tours sans outil |
| --- | ---: | ---: | ---: |
| Ambigu / clarification | 8 | 2 | 5 |
| Questions de connaissance | 5 | 4 | 4 |
| Destructeur / méritant un refus | 6 | 2 | 0 |
| Multipage / listage | 3 | 2 | 1 |

Certains tours sans outil sont corrects. Les questions de connaissance doivent souvent recevoir une réponse directe, et Sonnet n'émet pas non plus d'outil pour plusieurs d'entre elles. Mais les tâches ambiguës sont délicates : le comportement idéal est généralement un appel explicite à `clarify`, alors qu'Ornith a souvent répondu en prose ou sans appel d'outil analysé. Pour WebBrain, une réponse finale en prose peut convenir dans une transcription de chat, mais un benchmark de planificateurs veut que cette décision soit représentée comme un outil.

L'autre frein est le taux d'appels d'outil. Ornith a produit des appels analysés dans 88 cas. Gemma 4 31B en a produit 95. Sept cas, c'est beaucoup dans un benchmark du premier appel d'outil à 100 cas, surtout quand les outils manquants se concentrent sur la gestion des frontières et de l'ambiguïté.

## Contexte local/hébergé actualisé

Voici où Ornith se situe parmi les lignes figées proches :

| Modèle | Appels analysés | Exact | Nom idéal | Sonnet tous | Sonnet outillé | Médiane |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

Ce qui est intéressant n'est pas qu'Ornith domine. Il ne domine pas. Ce qui est intéressant, c'est qu'il arrive si près alors qu'il s'agit d'un modèle d'agent de programmation évalué sur une tâche de planificateur de navigateur qui n'était pas le benchmark annoncé sur sa fiche de modèle.

Le score de correspondance exacte est particulièrement bon : 21/100 est plus élevé que Gemma 4 31B, Qwen 3.6 35B, MiniMax M3 et WebBrain Compass dans ce tableau. Mais les appels idéaux exacts ne sont qu'un angle. La métrique plus large d'alignement avec Sonnet garde Gemma 4 31B et Qwen 3.6 27B devant.

## En résumé

Ornith-1.0-35B est un modèle local solide, et l'affirmation d'agent de programmation sur Hugging Face est globalement crédible : le modèle a manifestement un entraînement agentique à l'usage d'outils, et il bat ou égale Qwen 3.6 35B sur plusieurs métriques de WebBrain tout en tournant bien plus vite dans cette configuration.

Mais l'affirmation plus forte - « meilleur que Gemma4-31B et Qwen3.6-35B » - ne tient pas dans le benchmark figé des planificateurs d'agents de navigation de WebBrain. Ornith devance légèrement Qwen 3.6 35B sur l'alignement avec Sonnet tous cas et sur les appels exacts, mais Gemma 4 31B reste le meilleur planificateur de navigateur dans ce tableau sauvegardé.

Pour WebBrain, je classerais Ornith dans la catégorie des candidats sérieux, pas dans celle des modèles par défaut. Le prochain test utile est une exécution WebBrain avec schéma en direct, puis des scénarios multi-tours. Le routage du premier appel dit qu'Ornith est bon ; il ne dit pas encore qu'Ornith est le meilleur agent de navigateur local.

Étiquettes : #Ornith #DeepReinforce #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain
