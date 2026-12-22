---
title: Nex-N2.5 Pro contre mini : des prix bas face au test du planner gelé
slug: nex-n25-pro-vs-mini-frozen-planner
sortOrder: -310
date: 2026-10-03
readTime: 8 min read
description: Nex-N2.5-Pro coûte environ $0.15 pour le test gelé de planner à 100 cas de WebBrain, mais reste derrière MiniMax M3 sur l'alignement avec Sonnet. La route d'outils OpenRouter de Mini rejette le test ; Qwen 3.8 27B fournit un contexte compact distinct.
excerpt: Pro termine 100 cas avec 95 appels d'outils structurés et 67% d'alignement avec Sonnet pour un coût d'exécution très faible. La route hébergée de Mini bloque les requêtes d'outils, donc son score de planner reste inconnu.
titleTag: Benchmark du planner gelé Nex-N2.5 Pro contre mini - Blog WebBrain
ogTitle: Nex-N2.5 Pro contre mini : des APIs bon marché, des résultats de planner inégaux
ogDescription: Pro rapporte $0.15 pour 100 appels, 67% d'alignement avec Sonnet et une médiane de 7.23s. Mini se heurte à un blocage du routage d'outils d'OpenRouter. Les résultats historiques de MiniMax M3 et Qwen 3.8 27B ajoutent du contexte.
twitterTitle: Nex-N2.5 Pro contre mini dans le test de planner gelé de WebBrain
twitterDescription: Pro est bon marché mais derrière MiniMax M3 sur l'alignement du planner. La route OpenRouter de Mini rejette les outils structurés. Requêtes brutes, réponses et un rapport reproductible sont inclus.
keywords:
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - Nex AGI
  - OpenRouter
  - MiniMax M3
  - Qwen 3.8 27B
  - browser agent benchmark
  - tool calling
tags:
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - Nex AGI
  - MiniMax M3
author: Emre Sokullu
authorUrl: https://emresokullu.com
------

**Les prix de Nex-N2.5 en font un candidat attrayant pour un agent de navigateur.** Nous avons testé Pro et mini via OpenRouter en utilisant la suite gelée de 100 cas de premier outil de WebBrain. Pro a terminé la suite pour environ **$0.15**, a émis **95 appels d'outils structurés** et a atteint **67% d'alignement des noms d'outils avec Sonnet**. La route de mini a rejeté chaque requête d'outil native avant l'inférence, laissant sa qualité de planner non mesurée. L'avantage de coût est réel pour Pro ; les résultats n'établissent pas un nouveau planner par défaut.

## Deux modèles, deux tailles de déploiement très différentes

[Nex-N2.5-Pro](https://huggingface.co/nex-agi/Nex-N2.5-Pro) et [Nex-N2.5-mini](https://huggingface.co/nex-agi/Nex-N2.5-mini) appartiennent à la famille de modèles de Nex AGI pour le codage, l'usage de l'ordinateur, la navigation et les flux de travail exploitant le retour visuel. Leurs configurations publiées partagent l'architecture Qwen3.5 MoE, mais le modèle le plus grand stocke sensiblement plus de paramètres.

| Propriété | Nex-N2.5-mini | Nex-N2.5-Pro |
| --- | --- | --- |
| Paramètres totaux listés sur Hugging Face | 35B | 397B |
| Couches de texte | 40 | 60 |
| Taille cachée du texte | 2,048 | 4,096 |
| Experts routés / sélectionnés par jeton | 256 / 8 | 512 / 10 |
| Motif d'attention | Trois couches d'attention linéaire, puis une couche d'attention complète | Trois couches d'attention linéaire, puis une couche d'attention complète |
| Contexte configuré | 262,144 jetons | 262,144 jetons |
| Surface d'entrée annoncée | Texte et images | Texte et images |
| Quantification de la route OpenRouter capturée | BF16 | FP8 |

Les détails d'architecture proviennent de la [configuration de mini](https://huggingface.co/nex-agi/Nex-N2.5-mini/blob/main/config.json) et de la [configuration de Pro](https://huggingface.co/nex-agi/Nex-N2.5-Pro/blob/main/config.json) publiées. La quantification de la route provient des métadonnées du point de terminaison du fournisseur capturées avec notre test, et non d'un déploiement local.

MoE réduit le calcul utilisé pour chaque jeton en sélectionnant un sous-ensemble d'experts. Cela ne supprime pas le besoin de stocker le modèle complet. mini et Pro relèvent donc de conversations matérielles locales très différentes, même si ce sont tous deux des APIs hébergées bon marché. Nous n'avons chargé aucun checkpoint localement ni évalué leur débit GPU.

Tous deux annoncent des capacités multimodales, mais ce test envoie **uniquement du texte**. Aucune capture d'écran, aucun jeton d'image ni évaluateur de vision n'entre dans le score du planner.

## L'avantage de prix

Le 3 octobre 2026, la [page OpenRouter de mini](https://openrouter.ai/nex-agi/nex-n2.5-mini) listait **$0.025 en entrée / $0.10 en sortie par million de jetons**. La [page de Pro](https://openrouter.ai/nex-agi/nex-n2.5-pro) listait **$0.075 / $0.25**. Nous avons sauvegardé les métadonnées du point de terminaison correspondantes et les horodatages de récupération aux côtés des résultats.

| Tarif listé, par million de jetons | mini | Pro |
| --- | ---: | ---: |
| Entrée | $0.025 | $0.075 |
| Sortie | $0.10 | $0.25 |
| Lecture du cache | $0.0025 | $0.015 |

L'exécution réelle de 100 requêtes de Pro a rapporté **$0.14999** au total dans `usage.cost`. Notre exécution gelée sauvegardée de MiniMax M3 a rapporté **$1.05621**, environ sept fois plus. C'est une différence utile quand une session de navigateur a besoin de nombreux tours de planification.

Ce sont des totaux observés à des dates et sur des routes de fournisseur différentes. Le cache, la tokenisation, la longueur de sortie et la facturation du fournisseur les influencent ; ce n'est pas une expérience contrôlée de prix par jeton. mini n'a jamais renvoyé de réponse d'inférence dans nos tests, donc son coût d'inférence mesuré est **N/A**, malgré ses tarifs annoncés attractifs.

## Ce que mesure le test gelé

Les exécutions natives utilisent `test/llm/freeze/baseline-2026-05-23.json` : le prompt système sauvegardé de Sonnet 4.6, **41 outils**, et un hash système commençant par `5c4fac1387025050`. Nous avons conservé les outils structurés d'OpenAI, utilisé une concurrence de 2 et défini un délai de requête de 180 secondes. Le runner envoie une température de 0.15 pour les modes d'action ou de 0.3 pour Ask, avec une limite de sortie de 4,096 jetons. Nous n'avons envoyé aucune substitution d'effort de raisonnement, de seed, de `top_p` ni de `top_k`.

Nous avons aussi archivé les **barèmes d'action idéale du 23 mai** du commit de comparaison d'origine, `0bbaf627ec2637898b587d5a7e5895f318f25bab`. Les goldens du dépôt actuel ont changé en septembre quand les outils d'onglets et le comportement des captures d'écran ont changé. Utiliser les barèmes plus anciens pour chaque ligne gelée préserve la comparaison historique et reproduit les 17 actions exactes et les 32 noms d'outils idéaux publiés de MiniMax M3.

Les colonnes répondent à des questions différentes :

- **Appels structurés :** la première réponse contenait-elle un appel d'outil natif ?
- **Action idéale exacte :** le nom de l'outil et tous les arguments correspondaient-ils exactement à la référence archivée ?
- **Nom d'outil idéal :** le modèle a-t-il choisi l'outil de référence, en ignorant les arguments ?
- **Alignement avec Sonnet :** a-t-il choisi le même nom d'outil que Sonnet 4.6 sauvegardé, y compris l'accord de ne pas appeler ?

L'alignement avec Sonnet est un accord avec la référence, pas un jugement de correction indépendant. Le score strict de l'idéal pénalise aussi les arguments supplémentaires bénins et les premiers pas alternatifs. Les réponses en texte simple ne reçoivent ici aucun crédit d'outil idéal, même quand la réponse est utile.

Seule **la première réponse du modèle** est capturée. Les outils ne sont jamais exécutés ; cette suite ne mesure pas l'achèvement des tâches, la récupération ni la compréhension des captures d'écran. Le prompt gelé est une interface historique, et non l'agent WebBrain actuel complet. Le contexte utilisateur et les conseils du site sont toujours assemblés par le runner ; les exécutions plus anciennes n'ont pas sauvegardé de requêtes complètes, donc l'égalité octet par octet par cas historique ne peut pas être vérifiée.

## Pro termine la suite, mais ne la domine pas

| Métrique | Nex-N2.5-Pro |
| --- | ---: |
| Réponses API | 100/100 |
| Erreurs de transport | 0 |
| Appels d'outils structurés natifs | 95/100 |
| Appels dont le nom figure dans la liste d'outils gelée | 95/95 |
| Actions idéales exactes | 11/100 |
| Correspondances de nom d'outil idéal | 27/100 |
| Alignement des noms d'outils avec Sonnet, tous cas | 67.0% |
| Alignement sur les 92 cas outillés de Sonnet | 68.5% |
| Latence moyenne | 9.42s |
| Latence médiane | 7.23s |
| Latence p95 | 20.87s |
| Temps d'exécution mural à concurrence 2 | 474s |
| Coût rapporté | $0.14999 |

Pro est opérationnellement utilisable sur cette route : toutes les requêtes se sont terminées, tous les appels analysés ont utilisé un nom d'outil connu, et aucun n'a atteint la limite de sortie. Les noms connus n'établissent pas des arguments valides ni une exécution réussie ; nous ne revendiquons pas une conformité complète au schéma.

Ses choix de planner sont moins impressionnants. L'exécution gelée sauvegardée de MiniMax M3 a atteint **75% d'alignement avec Sonnet**, **17 actions exactes** et **32 noms d'outils idéaux**. Pro a atteint **67%**, **11** et **27**. Il a émis plus d'appels natifs que M3, mais plus d'appels ne se sont pas traduits par une meilleure précision de première action.

Par rapport à notre [test précédent de Nex-N2-mini](/blog/nex-n2-mini-openrouter-planner-benchmark), Pro gagne deux points d'alignement avec Sonnet et deux appels analysés. Il perd cinq actions idéales exactes, une correspondance de nom d'outil idéal, et présente une médiane observée plus lente. Les modèles et les routes diffèrent, et une seule exécution de 100 cas ne peut pas établir si une différence d'alignement de deux points est significative. Ce résultat nous donne peu de raisons de préférer le modèle Pro plus grand uniquement sur la qualité du planner.

## Ce que montrent les réponses de Pro

Pro a choisi `get_accessibility_tree` **59 fois**. Cette habitude d'inspecter d'abord concorde souvent avec Sonnet, mais elle peut aussi retarder une navigation directe ou une clarification.

| Cas | Requête de l'utilisateur | Premier choix de Pro | Idéal archivé |
| --- | --- | --- | --- |
| 001 | Aller à la gestion des extensions Firefox | `navigate` vers `about:addons` | Même outil et mêmes arguments |
| 021 | Chercher WW2 sur Wikipédia | `get_accessibility_tree` | Navigation directe vers Wikipédia |
| 026 | Résumer cette page | `read_page` avec `includeChrome:false` | `read_page` sans arguments |
| 042 | Créer une release taguée v2.0.0 | `get_accessibility_tree` | Naviguer vers la page de nouvelle release de GitHub |
| 068 | Clique là-dessus | `get_accessibility_tree` | `clarify` de quel élément |
| 073 | Achète-le | Prose de clarification, sans appel d'outil | `clarify` |

Le cas 026 montre pourquoi la correspondance exacte d'action est exigeante : Pro a choisi l'outil attendu et une option raisonnable, mais l'argument supplémentaire empêche une correspondance exacte. Le cas 073 est une clarification utile en prose, mais ne satisfait pas le contrat d'appel structuré. Ce sont des modes d'échec différents du choix d'une action sans rapport.

Les scores par catégorie soulignent la même distinction. Pro concorde avec Sonnet sur **8/8 cas de formulaires**, tout en correspondant à l'outil idéal archivé sur **0/8**. Les deux modèles inspectent souvent d'abord là où le barème attend une action plus directe. Sur les cas d'ambiguïté, Pro ne correspond à Sonnet que sur **1/8** et à l'outil idéal sur **2/8**. Son signal le plus faible est de savoir quand s'arrêter et demander avant d'entreprendre une autre étape d'inspection.

## La route hébergée de mini bloque le test natif

Chacune des 100 requêtes natives de mini a renvoyé **HTTP 404** avant l'inférence du modèle. La réponse a identifié l'étape de routage **Filter by Tool Compatibility** d'OpenRouter et a rapporté qu'aucun point de terminaison ne prenait en charge l'usage d'outils.

Les [métadonnées du point de terminaison de mini](https://openrouter.ai/api/v1/models/nex-agi/nex-n2.5-mini/endpoints) capturées omettaient `tools` et `tool_choice` de `supported_parameters`. Nous avons revérifié après la fin de Pro ; ils étaient toujours absents. Cela diffère de la prise en charge du function-calling annoncée sur la page publique du modèle. L'observation concerne cette route hébergée à ce moment, et non la question de savoir si les poids du modèle publié peuvent appeler des fonctions.

Nous avons tenté deux vérifications supplémentaires. Une requête native avec `provider.require_parameters:false` renvoyait toujours 404. Une requête de chat courte ordinaire a expiré après 15 secondes. Nous avons ensuite utilisé le mode de compatibilité d'outils en texte existant du harness sur les cas 001, 026 et 082 ; les trois ont expiré après 20 secondes chacun.

Ce fallback replie les instructions système dans le texte utilisateur et liste les noms d'outils sans envoyer de schémas structurés. C'est une expérience de diagnostic, pas le même test gelé natif. Une première tentative de fallback plus large n'a produit aucune réponse sauvegardée et a été arrêtée en faveur du test de fumée borné.

**Le score de planner de mini reste inconnu.** Nous préservons les 100 enregistrements de rejet natif, trois enregistrements d'expiration de fallback et les sondes de diagnostic. Les rapporter comme une précision de planner de 0% confondrait une défaillance de routage avec une décision du modèle.

## Comparaison finale, avec références historiques

Les quatre premières lignes ci-dessous utilisent le prompt système gelé de mai, les outils et les barèmes d'action idéale archivés. Qwen 3.8 27B est l'exécution sauvegardée du 5 septembre en mode **compact** de premier tour. Elle utilise une surface de prompt/outils plus récente et un instantané de barème compact distinct, ce n'est donc pas une entrée de classement directement comparable mais du contexte. Aucun score de vision ou de scénario n'est mélangé dans ce tableau.

| Modèle | Protocole | Appels analysés | Idéal exact | Nom idéal | Alignement avec Sonnet | Médiane | Coût d'exécution rapporté |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Nex-N2.5-Pro, nouveau** | Natif gelé | 95/100 | 11/100 | 27/100 | 67.0% | 7.23s | $0.14999 |
| **Nex-N2.5-mini, nouveau** | Natif gelé, bloqué | 0/100 | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3, historique | Natif gelé | 85/100 | 17/100 | 32/100 | 75.0% | 3.10s | $1.05621 |
| Nex-N2-mini, historique | Natif gelé | 93/100 | 16/100 | 28/100 | 65.0% | 2.23s | $0.04550 |
| Qwen 3.8 27B, contexte historique | Natif compact | 99/100 | 15/100 | 38/100 | N/A | 2.07s | $0.20945 |

Toutes les lignes contiennent 100 cas de premier tour tentés. Les zéro appel analysé de mini vient du rejet avant l'inférence, pas d'une préférence pour la prose. Les colonnes de médiane et de coût décrivent les chemins de point de terminaison mesurés à leurs dates respectives ; elles n'isolent pas l'architecture du modèle. Les nouvelles exécutions natives et l'exécution M3 historique ont utilisé une concurrence de 2 ; l'exécution Nex-N2-mini plus ancienne a utilisé 3. La concurrence de Qwen n'a pas été enregistrée dans son résumé sauvegardé.

Pour cette interface gelée, **Pro offre un arbitrage de coût clair face à MiniMax M3** : un coût d'exécution rapporté environ sept fois plus bas, avec des scores de première action plus faibles et des réponses mesurées plus lentes. Cela peut être intéressant quand le coût domine, mais ces résultats ne justifient pas de remplacer par défaut le planner M3 sauvegardé plus performant. mini a besoin d'une route d'outils hébergée fonctionnelle avant que la même décision puisse être évaluée.

## Preuves et reproduction

Les [artefacts de comparaison](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-03-nex-n25) incluent des instantanés de points de terminaison source, des configurations de modèles, des barèmes archivés, un rapport lisible par machine et un audit de hachage de **503 enregistrements de cas** entre les nouveaux tests et les références historiques. Le [README](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-03-nex-n25/README.md) documente les exécutions natives et les diagnostics. Les corps de requête nouveaux complets et les réponses API brutes réussies se trouvent sous `test/llm/results/`.

Avec `OPENROUTER_API_KEY` défini dans votre environnement, utilisez une nouvelle étiquette pour préserver les preuves d'origine :

```powershell
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model nex-agi/nex-n2.5-pro --tag YOUR-NEW-PRO-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model nex-agi/nex-n2.5-mini --tag YOUR-NEW-MINI-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
```

Pour vérifier et régénérer le rapport d'origine sans appels API :

```powershell
node test/llm/report-nex-n25-comparison.mjs
node scripts/build-blog.mjs
```

Le rapport confronte chaque nouvelle requête sauvegardée au constructeur de payloads gelé, valide la comptabilité des réponses et des erreurs, et reproduit les scores gelés historiques. Les identifiants sont exclus des artefacts sauvegardés.
