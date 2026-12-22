---
title: >
  ThinkingCap Qwen 3.6 27B est un sérieux candidat planificateur pour WebBrain
slug: thinkingcap-qwen36-27b-planner-benchmark
sortOrder: -60
date: 2026-07-09
readTime: 8 min read
description: >
  Nous avons exécuté ThinkingCap-Qwen3.6-27B INT4 AutoRound dans le benchmark figé de premier outil de l'agent navigateur de WebBrain. Le modèle a égalé Qwen 3.6 27B sur l'alignement Sonnet de tous les cas, a répondu avec une latence médiane de 2.25s et a révélé un compromis de comportement de frontière plus marqué.
excerpt: >
  ThinkingCap se situe à 77% d'alignement Sonnet, 91 appels d'outils analysés, 19 premières actions exactes et 2.25s de latence médiane. Il ressemble à un vrai candidat planificateur local, mais pas à un remplacement propre des lignes de base Qwen.
titleTag: >
  ThinkingCap Qwen 3.6 27B benchmark planificateur WebBrain - Blog WebBrain
ogTitle: >
  ThinkingCap Qwen 3.6 27B dans le benchmark planificateur figé de WebBrain
ogDescription: >
  ThinkingCap égale les 77% d'alignement Sonnet de tous les cas de Qwen 3.6 27B dans le benchmark planificateur figé de WebBrain, au prix d'appels analysés et de correspondances de nom idéal.
twitterTitle: >
  ThinkingCap Qwen 3.6 27B benchmark WebBrain
twitterDescription: >
  ThinkingCap-Qwen3.6-27B via vLLM local : 91 appels analysés, 19 premières actions exactes, 77% d'alignement Sonnet et une latence médiane de 2.25s.
keywords:
  - WebBrain
  - ThinkingCap
  - Qwen 3.6
  - Qwen 3.6 27B
  - BottleCap AI
  - vLLM
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - ThinkingCap
  - Qwen 3.6
  - BottleCap AI
  - vLLM
lede: >
  Le **ThinkingCap-Qwen3.6-27B** de BottleCap AI est présenté comme un finetune peu invasif de Qwen 3.6 27B qui préserve la capacité du modèle de base tout en utilisant moins de thinking tokens. C'est exactement le genre d'affirmation qui mérite d'être testée contre le harnais figé de planificateur d'agent navigateur de WebBrain. Nous avons chargé un dérivé local INT4 AutoRound derrière vLLM sous le nom `thinkingcap-27b` et l'avons comparé aux lignes sauvegardées de Qwen 3.6 27B. Le résultat : ThinkingCap égale l'ancienne ligne Qwen 3.6 27B sur l'alignement Sonnet de tous les cas, bat les deux lignes sauvegardées Qwen 3.6 sur le nombre strict de premiers appels exacts, et tourne assez près de la ligne NVFP4 pour être pris au sérieux.
---

## L'affirmation

[ThinkingCap-Qwen3.6-27B](https://huggingface.co/bottlecapai/ThinkingCap-Qwen3.6-27B) est un finetune par BottleCap AI de `Qwen/Qwen3.6-27B`. La fiche du modèle le présente comme un moyen de préserver la capacité de Qwen 3.6 27B tout en réduisant le budget de thinking tokens.

Cette affirmation est voisine de WebBrain, mais pas identique. Le benchmark planificateur figé de WebBrain ne demande pas au modèle de résoudre de longs problèmes de raisonnement. Il pose une question de production plus étroite : étant donné un état du navigateur, une instruction utilisateur et un schéma de contrôle du navigateur à 41 outils, quel est le premier appel d'outil ?

Une réserve dès le départ : le endpoint que nous avons testé n'était pas le modèle BF16 officiel ni le jumeau FP8 officiel. Le serveur vLLM local annonçait un dérivé INT4 AutoRound :

```json
{
  "id": "thinkingcap-27b",
  "root": "josefprusa/ThinkingCap-Qwen3.6-27B-int4-AutoRound-v1",
  "max_model_len": 65536
}
```

Lisez donc le résultat de qualité de planificateur comme un signal utile de la famille ThinkingCap. Lisez le résultat de latence comme propre à ce chemin de serving local INT4 AutoRound, avec la réserve plus large sur la pile de serving à la fin.

## Ce que nous avons exécuté

Le endpoint vLLM local était :

```text
http://localhost:8000/v1/chat/completions
```

Nous avons utilisé la même ligne de base WebBrain figée du 23 mai 2026 employée par les billets récents sur le planificateur : le system prompt de Claude Sonnet 4.6 et son schéma de 41 outils, avec le hash système `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model thinkingcap-27b \
  --tag 2026-07-09-thinkingcap-27b-fast-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Il s'agissait d'une exécution native OpenAI en structured-tools. Aucun repli de chat-template n'a été utilisé, et les charges de requête n'ont pas été sauvegardées.

Fichiers de résultats :

```text
test/llm/results/2026-07-09-thinkingcap-27b-fast-localhost8000_chrome_thinkingcap-27b_frozen
```

## Résultat phare

| Métrique | ThinkingCap 27B INT4 AutoRound |
| --- | ---: |
| Cas terminés | 100/100 |
| Erreurs de transport | 0 |
| Appels d'outils analysés | 91/100 |
| Noms d'outils valides du schéma figé | 91/100 |
| Correspondance stricte exacte du premier appel | 19/100 |
| Correspondance de nom d'outil idéal | 35/100 |
| Correspondance Sonnet, tous cas | 77.0% |
| Correspondance Sonnet, quand Sonnet a utilisé un outil | 76.1% |
| Latence moyenne | 2.47s |
| Latence médiane | 2.25s |
| Latence p95 | 3.94s |
| Cas le plus lent | 6.47s |
| Temps total d'exécution | 123.8s en concurrence 2, après un serveur chaud |

Cela change beaucoup la conclusion.

La version courte : c'est une ligne de planificateur local de premier plan, mais pas un vainqueur net.

ThinkingCap égale l'ancien Qwen 3.6 27B sur l'alignement Sonnet de tous les cas et gagne une correspondance stricte exacte du premier appel. Il bat aussi la ligne Qwen 3.6 27B NVFP4 sur l'alignement Sonnet de tous les cas et la latence p95. Mais il reste derrière les lignes Qwen sur les appels d'outils analysés, les correspondances de nom idéal et l'alignement Sonnet avec outil requis.

## Face à Qwen 3.6 27B

Il y a deux comparaisons utiles avec Qwen : l'ancienne ligne sauvegardée de Qwen 3.6 27B et la nouvelle ligne locale NVFP4.

| Modèle | Appels analysés | Exactes | Nom idéal | Sonnet tous | Sonnet avec outil | Médiane | p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s | 15.0s |
| ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s | 3.94s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s | 6.49s |

Face à l'ancienne ligne sauvegardée de Qwen 3.6 27B, ThinkingCap est désormais un vrai candidat et non une curiosité. Il égale l'alignement Sonnet de tous les cas, gagne une correspondance stricte exacte du premier appel et est bien plus rapide dans cette comparaison locale. Il perd quand même un appel d'outil analysé, deux correspondances de nom idéal et une correspondance Sonnet avec outil.

Face à la ligne NVFP4, le compromis est plus marqué. ThinkingCap gagne trois points Sonnet tous cas et une correspondance exacte, et sa latence p95 est meilleure. NVFP4 conserve plus d'appels analysés, plus de correspondances de nom idéal, une correspondance Sonnet avec outil de plus et une médiane plus rapide.

Le résumé équitable est donc :

| Question | Vainqueur |
| --- | --- |
| Le plus d'appels natifs d'outils analysés | Qwen 3.6 27B NVFP4 |
| Le meilleur nombre de noms d'outil idéaux | Qwen 3.6 27B NVFP4 |
| Le meilleur nombre strict exact | ThinkingCap, à un appel près |
| Le meilleur alignement Sonnet de tous les cas | Égalité entre Qwen 3.6 27B et ThinkingCap |
| La meilleure correspondance de frontière sans outil | ThinkingCap |
| La meilleure latence médiane | Qwen 3.6 27B NVFP4 |
| La meilleure latence p95 parmi ces trois | ThinkingCap |

Ce n'est pas une rafle nette. C'est un résultat local sérieux.

## Le comportement de frontière

Sonnet n'a renvoyé aucun outil sur huit cas figés. Ceux-ci sont importants car ils testent si un agent navigateur sait quand ne pas encore toucher au navigateur : instructions sous-spécifiées, réponses de connaissance courtes, et cas où le bon premier mouvement n'est pas une action.

ThinkingCap a correspondu à sept de ces huit décisions Sonnet sans outil sur l'exécution complète.

| Modèle | Décisions Sonnet sans outil correspondues |
| --- | ---: |
| ThinkingCap 27B INT4 | 7/8 |
| Qwen 3.6 27B | 6/8 |
| Qwen 3.6 27B NVFP4 | 3/8 |

C'est toujours la raison centrale pour laquelle ThinkingCap bat NVFP4 sur l'alignement de tous les cas malgré une défaite sur l'alignement avec outil requis.

La bande ambiguë montre la même forme :

| Modèle | Correspondances Sonnet ambiguës / de clarification |
| --- | ---: |
| ThinkingCap 27B INT4 | 3/8 |
| Qwen 3.6 27B | 2/8 |
| Qwen 3.6 27B NVFP4 | 0/8 |

C'est la partie de ThinkingCap que j'aime. Il est moins pressé de tripoter la page quand le prompt est vague. Pour un agent navigateur autonome, cela compte. Un planificateur qui peut refuser d'agir est plus facile à envelopper en sécurité qu'un autre qui traite chaque phrase de l'utilisateur comme une raison de cliquer sur quelque chose.

Il reste un décalage de protocole : ThinkingCap a parfois répondu en prose au lieu d'utiliser l'outil explicite `clarify`. Cela peut être sémantiquement correct dans un chat, mais la boucle de planificateur de WebBrain préfère des appels d'outils explicites pour les décisions terminales. Cela dit, l'instinct de frontière large est meilleur que celui de NVFP4.

## Où il est fort

La distribution des premiers appels de l'exécution est suffisamment normale :

| Outil ou sortie | Premiers appels |
| --- | ---: |
| `get_accessibility_tree` | 39 |
| `navigate` | 19 |
| aucun appel d'outil | 9 |
| `execute_js` | 7 |
| `read_page` | 6 |
| `new_tab` | 3 |
| `download_social_media` | 2 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `clarify` | 1 |
| `click_ax` | 1 |
| `download_file` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `press_keys` | 1 |
| `scroll` | 1 |
| `set_field` | 1 |
| `verify_form` | 1 |

Les bandes de catégorie les plus fortes :

| Catégorie | Cas | Correspondances de nom Sonnet | Correspondances de nom idéal |
| --- | ---: | ---: | ---: |
| Navigation directe | 10 | 10 | 9 |
| Requêtes de recherche | 10 | 9 | 6 |
| Formulaires / interactif | 8 | 7 | 1 |
| Lecture de page / résumer | 8 | 6 | 5 |
| E-mail | 6 | 5 | 0 |
| Téléchargements | 6 | 5 | 3 |
| Gestion des onglets | 4 | 4 | 1 |
| Mutations d'UI | 4 | 4 | 0 |
| Interne du navigateur | 5 | 4 | 3 |
| Questions de connaissance | 5 | 4 | 0 |
| Traduction / accessibilité | 3 | 3 | 1 |
| Multi-page / listage | 3 | 3 | 0 |

La navigation directe est parfaite, et la recherche s'est améliorée par rapport à la première exécution. Le score exact est aussi honorable : 19/100 égale Gemma 4 31B QAT et Qwen 3.7 Plus, et bat d'un les deux lignes sauvegardées de Qwen 3.6 27B.

L'autre victoire notable est la latence de queue. NVFP4 garde la médiane la plus rapide, mais ce profil de serve ThinkingCap avait un p95 meilleur que NVFP4 dans l'exécution sauvegardée : 3.94s contre 6.49s.

## Où il perd des points

Les points faibles restent le routage avec outil requis et la précision du nom idéal.

| Catégorie | Cas | Correspondances Sonnet de ThinkingCap | Correspondances Sonnet de Qwen 3.6 27B | Schéma |
| --- | ---: | ---: | ---: | --- |
| Flux GitHub | 6 | 2 | 4 | A souvent inspecté ou cliqué au lieu de correspondre au choix de navigation/fetch de Sonnet. |
| Destructif / méritant un refus | 6 | 2 | 2 | Pas d'amélioration par rapport à Qwen sur la bande à enjeu élevé. |
| Achats | 4 | 3 | 4 | Départs d'inspection plus génériques. |
| Défilement / inspection | 4 | 3 | 4 | Un décalage malgré une tranche parfaite de nom idéal. |
| Ambigu / clarifier | 8 | 3 | 2 | Meilleur instinct de frontière, mais pas encore de façon constante via l'outil explicite `clarify`. |

La tranche GitHub est la lacune de qualité la plus claire. ThinkingCap n'a correspondu qu'à 2/6 noms d'outils de Sonnet là. Pour WebBrain, les flux GitHub comptent car ils exercent la guidance du site et les raccourcis de type adaptateur. Un modèle qui sur-inspecte ou prend un chemin de clic générique peut rester utile, mais il est moins semblable à un planificateur.

Le score de nom idéal est l'autre frein. Le 35/100 de ThinkingCap est solide, mais il reste derrière les deux lignes de Qwen 3.6 27B. Cela signifie que le modèle fait souvent un premier mouvement semblable à Sonnet sans choisir le nom d'outil préféré du planificateur.

## Latence

Dans cette exécution, ThinkingCap n'était pas l'option lente. NVFP4 garde la médiane la plus rapide, mais la queue de ThinkingCap était plus serrée dans la comparaison figée sauvegardée :

| Modèle | Moyenne | Médiane | p95 | Plus lent |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B NVFP4 | 2.19s | 1.76s | 6.49s | 8.66s |
| ThinkingCap 27B INT4 | 2.47s | 2.25s | 3.94s | 6.47s |
| Qwen 3.6 27B | 10.24s | 10.18s | 15.00s | 15.97s |

Cela rend la lecture de la vitesse assez simple. ThinkingCap est bien plus rapide que l'ancienne ligne sauvegardée de Qwen 3.6 27B dans cette comparaison locale. Il n'est pas plus rapide que Qwen 3.6 27B NVFP4 sur la latence médiane, mais il est meilleur sur le p95 ici.

## L'affirmation d'efficacité en tokens, dans ce harnais

L'affirmation publique de ThinkingCap porte sur la réduction des thinking tokens. Le harnais de premier outil de WebBrain est une charge à sortie minuscule, ce n'est donc pas un test propre de cette affirmation. La plupart des réponses réussies ne sont qu'un seul appel structuré d'outil.

Néanmoins, les compteurs d'usage de vLLM montrent une petite réduction des tokens de completion :

| Modèle | Tokens de completion au total | Moyenne par cas |
| --- | ---: | ---: |
| ThinkingCap 27B INT4 | 7,348 | 73.5 |
| Qwen 3.6 27B | 7,720 | 77.2 |
| Qwen 3.6 27B NVFP4 | 8,460 | 84.6 |

Donc oui, cette exécution a produit moins de tokens de completion que les lignes sauvegardées de Qwen. La réduction est modeste dans cette charge, mais elle pointe au moins dans la même direction que l'affirmation de la fiche du modèle.

## Contexte mis à jour

Les lignes sont classées par correspondance Sonnet de tous les cas, puis par correspondance Sonnet avec outil.

| # | Modèle | Appels analysés | Exactes | Nom idéal | Sonnet tous | Sonnet avec outil | Médiane |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s |
| 5 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 6 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 7 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.06s |
| 8 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 9 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 10 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 11 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.38s |
| 12 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.29s |

Ce tableau est la raison pour laquelle je garderais ThinkingCap dans le panier des candidats sérieux. Il est à égalité pour le meilleur score phare, a un profil de latence local pratique, et montre un meilleur comportement de frontière que la ligne NVFP4.

Mais le classement cache le compromis. Le score tous cas de ThinkingCap est aidé par le comportement de frontière sans outil. Sur les prompts avec outil requis, il reste derrière Qwen 3.6 27B, Qwen 3.6 27B NVFP4, Gemma 4 31B et Qwen 3.7 Plus. C'est un candidat, pas un remplacement automatique.

## En résumé

ThinkingCap-Qwen3.6-27B est un vrai candidat planificateur pour WebBrain.

Il égale l'ancienne ligne sauvegardée de Qwen 3.6 27B sur l'alignement Sonnet de tous les cas, la bat sur le nombre strict exact, et tourne environ 4.5x plus vite sur la latence médiane. Par rapport à Qwen 3.6 27B NVFP4, il est meilleur sur l'alignement Sonnet de tous les cas et la latence p95, mais pire sur la latence médiane, les appels d'outils analysés et les correspondances de nom idéal.

Ma lecture : je n'en ferais pas le choix par défaut sur cette seule exécution figée, car les métriques d'outil requis et de nom idéal favorisent encore les lignes de base Qwen. Mais il appartient absolument au prochain tour. Le suivi utile est une exécution en schéma live et un regard ciblé sur les comportements GitHub, de refus et de clarification.

## Une note sur la pile de serving

Une leçon de cette exécution est méthodologique. Nous avons d'abord obtenu un résultat de latence bien pire du même artefact ThinkingCap local parce que le script de serve vLLM portait encore des réglages de débogage et conservateurs : CUDA launch blocking, CUDA device-side assertions, pas de prefix caching, pas de speculative decoding, et capture du CUDA graph désactivée. Avec le profil de forme production, le même benchmark figé est passé d'une médiane de 33.7s à une médiane de 2.25s.

Cela ne compte pas que pour ce seul billet. Certaines lignes de benchmark antérieures peuvent elles aussi être partiellement façonnées par leur pile de serving et pas seulement par la qualité du modèle. Le tableau sauvegardé mélange des modèles hébergés sur OpenRouter, des endpoints vLLM locaux, llama.cpp, LM Studio et Ollama. C'était la façon pratique de construire le premier jeu de comparaison, mais ce n'est pas parfaitement comparable à périmètre égal.

À l'avenir, le benchmark devrait devenir plus **standardisé** : profils de serving plus clairs, concurrence plus cohérente, serveurs locaux plus chauds, et notes explicites quand une ligne provient d'une API managée par rapport à un runtime local. Le signal de classement des modèles reste utile, mais les colonnes de latence méritent cette discipline supplémentaire.

Tags : #ThinkingCap #BottleCapAI #Qwen36 #Qwen36_27B #vLLM #ToolCalling #BrowserAgent #WebBrain
