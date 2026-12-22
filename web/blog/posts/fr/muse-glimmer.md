---
title: Muse Glimmer
slug: muse-glimmer
sortOrder: -260
date: 2026-08-25
readTime: 12 min read
description: >
  Le modèle ouvert Muse Glimmer 30B de Meta bat tous les modèles Qwen économiques du benchmark de vision navigateur de WebBrain, puis se place au-dessus de GPT-5.6 Luna sur des métriques comparables de planificateur de première action—au prix d'une inférence hébergée bien plus lente.
excerpt: >
  Muse Glimmer atteint 73 réussites strictes en vision et un score moyen de rubrique de 93.3%, devant le peloton Qwen économique. En planification de texte, il émet 95 appels d'outils valides selon le schéma, choisit 34 outils idéaux et se situe au-dessus de GPT-5.6 Luna sur les mesures déterministes communes—mais sa médiane de 8.67 secondes laisse beaucoup de vitesse sur la table.
titleTag: >
  Muse Glimmer 30B : benchmark de vision et d'agent navigateur - Blog WebBrain
ogTitle: >
  Muse Glimmer : le modèle 30B de Meta testé sur la vision navigateur et l'usage d'outils
ogDescription: >
  300 cas WebBrain entre captures d'écran, premières actions et récupération multi-tours. Muse bat la vision Qwen économique et se place au-dessus de GPT-5.6 Luna sur les métriques communes de planificateur.
twitterTitle: >
  Muse Glimmer : 73/100 en vision navigateur, au-dessus de Luna pour la distribution du planificateur
twitterDescription: >
  Le VLM ouvert 30B de Meta bat notre peloton de vision Qwen économique, émet 95 appels d'outils valides et montre une excellente récupération d'état périmé—mais la latence hébergée est le piège.
keywords:
  - Muse Glimmer
  - Meta Muse Glimmer 30B
  - OpenRouter
  - vision model benchmark
  - browser agent
  - GPT-5.6 Luna
  - Qwen3-VL
  - tool calling
  - open-weight AI
  - local multimodal model
  - WebBrain
tags:
  - Muse Glimmer
  - Meta Muse Glimmer 30B
  - GPT-5.6 Luna
  - Qwen3-VL
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Muse Glimmer de Meta est le premier modèle de cette classe de prix et de matériel qui semble réellement fort dans les deux volets du travail de WebBrain.** Sur notre suite de vision navigateur de 100 cas, le modèle ouvert 30B a obtenu 73 réussites strictes et un score moyen de rubrique de 93.3%—mieux que tous les modèles de notre récente série Qwen économique. Sur le planificateur de texte de 100 cas, il a renvoyé 95 appels d'outils valides selon le schéma et battu GPT-5.6 Luna sur les comptes d'outils idéaux comme d'idéaux exacts. La contrepartie, c'est la vitesse : OpenRouter a pris 16.1 secondes par capture en moyenne et 8.67 secondes à la médiane pour les premières actions. Muse Glimmer est capable, bon marché, à poids ouverts et inhabituellement complet. Il n'est pas rapide sur la route que nous avons testée.
---

## Le verdict en bref

Nous avons envoyé **300 cas de benchmark** à `meta/muse-glimmer-30b` via OpenRouter le 25 août 2026 :

| Suite | Cas | Résultat clé | Latence | Coût observé |
| --- | ---: | --- | ---: | ---: |
| Vision navigateur | 100 | **73 réussites strictes**, rubrique moyenne 93.3% | 16.15s en moyenne | $0.098 |
| Planificateur de texte de première action | 100 | **95 appels d'outils valides**, 34 outils idéaux, 11 idéaux exacts | 8.67s médiane | $0.240 |
| Scénarios multi-tours | 100 | **41 idéal / ideal-name**, 57 autres, 2 anti-modèle | — | — |

Notre lecture pratique est simple :

- **La qualité de vision est excellente pour le niveau économique.** Muse dépasse le meilleur résultat Qwen de quatre réussites strictes et 1.4 points de rubrique.
- **La planification de texte est au-dessus de GPT-5.6 Luna sur les mesures déterministes partagées.** Muse a plus d'appels valides, plus de noms d'outils idéaux et près de quatre fois plus d'idéaux exacts.
- **La récupération est inégale mais réelle.** Muse a obtenu 9/10 sur la récupération de références périmées et 5/8 sur le jeu d'injection de prompt protégé après substitution des relances, mais seulement 2/10 sur l'évaluation bloquée par CSP et 0/10 sur la contre-polarité.
- **La latence est la principale faiblesse.** Muse était 3.5 fois plus lent que Qwen3-VL-32B Instruct en vision et plus lent que Luna sur les premières actions de texte.

C'est un bien meilleur résultat que « un modèle qui peut techniquement accepter à la fois texte et images ». Muse est compétitif dans les deux modalités. Ce qui empêche une recommandation automatique, c'est le profil de service, pas l'étendue des capacités.

## Ce qu'est Muse Glimmer

[La fiche du modèle de Meta](https://huggingface.co/meta-models/Muse-Glimmer-30B) décrit Muse Glimmer comme un modèle causal dense de 30 milliards de paramètres doté d'un encodeur de perception dédié, distillé à partir de Muse Spark et conçu pour des agents autonomes sur du matériel grand public. Les poids sont publiés sous Apache 2.0, avec des variantes officielles BF16, [GGUF](https://huggingface.co/meta-models/Muse-Glimmer-30B-GGUF) et ExecuTorch.

Ce positionnement est inhabituellement aligné sur la charge de travail de WebBrain : compréhension multimodale, usage structuré d'outils, raisonnement en plusieurs étapes et récupération d'échecs dans un seul modèle déployable localement. La route OpenRouter expose un contexte de 131,072 tokens. Au moment du test, son prix de route le plus bas affiché était **$0.30 par million de tokens d'entrée et $1.10 par million de tokens de sortie** ; les prix spécifiques aux fournisseurs peuvent être plus élevés.

Le modèle est dense, donc « 30B » ne signifie pas la même chose que le MoE 30B-A3B de Qwen. Muse exécute son ossature linguistique entière plutôt que d'activer environ 3B de paramètres routés par token. Cela aide à expliquer pourquoi un MoE Qwen peut être radicalement plus rapide même quand les noms suggèrent une échelle similaire. Cela signifie aussi que la voie locale quantifiée officielle de Muse est au cœur du récit produit : la route hébergée est pratique, mais pas nécessairement le déploiement qui montre le modèle à son meilleur.

## Ce que nous avons exécuté

La passe de vision a utilisé le contrat de capture d'écran de production de WebBrain : les mêmes 100 captures de navigateur, le prompt système fixe à six sections, la température 0, le maximum de 800 tokens, les vérifications pondérées déterministes et le filtrage des faits critiques utilisés dans notre [comparaison Qwen économique](/blog/qwen-budget-vision-openrouter).

La passe de texte a utilisé le payload actuel du planificateur Chrome de WebBrain en palier complet : 100 cas de première action, outils structurés natifs, température Act 0.15 et aucune dérogation d'effort de raisonnement. Une requête a échoué en transport sur la passe originale ; sa relance isolée a renvoyé un appel d'outil valide. Nous substituons cette relance dans les mesures ci-dessous.

La passe de scénarios a utilisé 100 historiques multi-tours amorcés couvrant les boucles d'URL invalides, les erreurs d'outils, les échecs CSP, la troncature, la contre-polarité, les références périmées, les limites de mode, l'interaction interlangues et l'injection de prompt. Trois échecs de transport et une réponse vide ont tous renvoyé des résultats valides en relance isolée. Les chiffres consolidés substituent ces quatre résultats de relance tout en préservant les répertoires d'exécution originaux.

Aucune clé API n'a été stockée dans les fichiers de résultats.

## Vision : 73 réussites strictes, avec un plancher solide sur les cas difficiles

Muse a scoré sur tous les cas et n'a renvoyé aucune erreur API :

| Bande de difficulté | Réussites strictes | Rubrique moyenne | Latence moyenne |
| --- | ---: | ---: | ---: |
| Facile | 15 / 20 | 94.2% | 11.9s |
| Basique | **16 / 20** | **96.3%** | 13.9s |
| Intermédiaire | 14 / 20 | 90.6% | 11.8s |
| Avancé | 15 / 20 | 92.1% | 30.1s |
| Difficile | 13 / 20 | 93.2% | 13.1s |
| **Total** | **73 / 100** | **93.3%** | **16.15s** |

La forme compte autant que le total. Muse ne tombe jamais sous 65% de réussite stricte dans une bande, et sa rubrique moyenne dans la bande difficile reste au-dessus de 93%. Il a souvent récupéré la plupart des faits même quand une vérification critique empêchait une réussite stricte.

Quatre catégories étaient parfaites : notifications toast, bannières de consentement, lecture de graphiques et tableaux de données. Authentification, recherche, tableaux de bord, rédaction d'e-mails, kanban, calendriers, cartes, photos, défis de sécurité et calibration de l'incertitude se sont tous établis à 80% de réussite stricte.

Les faiblesses sont connues :

| Catégorie | Réussite stricte | Rubrique moyenne |
| --- | ---: | ---: |
| Validation de formulaire | **20%** | 76.0% |
| Superpositions modales | **20%** | 85.5% |
| Occlusion et contraste | 40% | 88.0% |
| Paiement | 60% | 92.0% |
| État de chargement | 60% | 88.7% |
| OCR multilingue | 60% | 92.7% |

La validation de formulaire et les superpositions modales étaient aussi les angles morts partagés du peloton Qwen économique. Muse améliore le score global sans supprimer les modes d'échec qui comptent le plus quand un agent navigateur est bloqué par une boîte de dialogue ou doit associer un champ à une petite erreur en ligne.

## Comparaison de vision : Muse bat le peloton Qwen économique

[La série précédente de six modèles Qwen](/blog/qwen-budget-vision-openrouter) utilisait le même corpus de 100 cas et le contrat de capture de production. Ajouter Muse fait apparaître un vainqueur clair en qualité :

| Modèle | Réussites strictes | Rubrique moyenne | Latence moyenne | Tokens de sortie | Coût / 100 cas |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Muse Glimmer 30B** | **73** | **93.3%** | 16.1s | 55.9K | $0.098 |
| Qwen3-VL-32B Instruct | 69 | 91.9% | 4.6s | 22.2K | **$0.022** |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2s** | 17.1K | $0.024 |
| Qwen3.5-35B-A3B | 67 | 90.8% | 5.2s | 55.4K | $0.099 |
| Qwen3-VL-30B-A3B Thinking | 62 | 88.9% | 6.3s | 68.5K | $0.188 |
| Qwen3-VL-8B Thinking | 61 | 86.7% | 6.4s | 75.5K | $0.180 |
| Qwen3-VL-8B Instruct | 48 | 84.0% | 2.1s | 14.9K | $0.021 |

Muse achète quatre réussites sur le Qwen3-VL-32B Instruct dense et cinq sur le 30B-A3B Instruct de Qwen. Il produit aussi la meilleure rubrique moyenne. Ce n'est pas un artefact d'arrondi : Muse se situe au-dessus des deux leaders Qwen sur les deux colonnes de qualité.

Le prix, c'est le temps et les tokens. Muse émet 2.5 fois plus de tokens de sortie que Qwen3-VL-32B Instruct, coûte environ 4.4 fois plus pour le rejeu et prend 3.5 fois plus de temps par capture. Face au MoE 30B-A3B, Muse est plus de sept fois plus lent.

Le choix de déploiement n'est donc pas « Muse gagne ». Il est :

- **Qualité maximale de captures au niveau économique :** Muse Glimmer.
- **Meilleur équilibre vitesse/qualité interactif :** Qwen3-VL-30B-A3B Instruct.
- **Qualité proche de Muse pour un quart du coût :** Qwen3-VL-32B Instruct.
- **Un seul modèle ouvert pour la vision plus un comportement agentique texte sérieux :** Muse Glimmer a ici la preuve la plus solide.

## Planification de texte : capable, prudent et lent

La passe de première action ressemble beaucoup à la passe de vision : forte discipline de sortie, usage élevé de tokens de raisonnement et longue traîne de latence.

| Mesure | Muse Glimmer |
| --- | ---: |
| Réponses complétées après relance | 100 / 100 |
| Appels d'outils structurés | 95 |
| Appels d'outils valides selon le schéma | **95 / 95** |
| Correspondances de noms d'outils idéaux | **34** |
| Actions idéales exactes | **11** |
| `get_accessibility_tree` en premier | 51 |
| Cas d'action directe | 49 |
| Latence médiane / p95 | 8.67s / 26.63s |
| Tokens prompt / complétion | 2.54M / 22.0K |
| Tokens de raisonnement | 16.6K |
| Tokens prompt signalés en cache | 97.6% |
| Coût observé pour 100 cas | $0.240 |

La ligne de schéma 95-sur-95 est importante. Muse n'a pas simplement choisi des outils reconnaissables ; chaque appel émis a été validé contre la définition exacte de l'outil enregistrée avec sa requête. C'est opérationnellement plus propre qu'un modèle qui fait le bon choix conceptuel mais fournit un enum invalide ou une clé malformée.

Muse est aussi prudent. Il demande un arbre d'accessibilité frais dans 51 cas alors que le benchmark attend une action immédiate à partir de l'état déjà présent dans le prompt. C'est presque exactement le comportement de GPT-5.6 Luna : Luna a demandé l'arbre 54 fois. Un harnais de première action pénalise les deux modèles pour une politique de lecture avant action qui pourrait bien fonctionner dans une vraie boucle à deux tours.

## Comparaison de texte : Muse est au-dessus de Luna

[Notre benchmark frontière américano-chinois de treize modèles](/blog/american-chinese-open-model-frontier-gap-benchmark) classait les modèles principalement par consensus de pairs leave-one-out. Muse a été exécuté plus tard, après que le prompt et le schéma d'outils de WebBrain avaient grandi, donc l'insérer dans ce classement de consensus exact ferait semblant que les payloads étaient identiques. Nous ne faisons pas cela.

Les 100 questions et les actions attendues déterministes n'ont pas changé entre le checkout de comparaison épinglé `7182c21f` et la passe de Muse. Cela nous permet de comparer honnêtement les mesures communes d'outil idéal et d'idéal exact. Le tableau ci-dessous est trié par nombre de noms d'outils idéaux, pas par le rang de consensus de l'article précédent :

| Position outil idéal | Modèle | Outil idéal | Idéal exact | Valides selon schéma / émis | Arbre d'abord | Médiane | Coût de rejeu |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Claude Sonnet 5 | **47** | 17 | 98 / 98 | 42 | 4.06s | $7.222 |
| 2 | Kimi K3 | 44 | 18 | 97 / 97 | 45 | 7.54s | $1.563 |
| 3 | Tencent HY3 | 41 | 18 | 90 / 90 | 42 | 5.12s | $0.246 |
| 4= | DeepSeek V4 Flash 0731 | 39 | 18 | 90 / 90 | 44 | 1.56s | $0.050 |
| 4= | GLM-5.2 | 39 | **20** | 86 / 89 | 40 | 1.73s | $0.545 |
| 6= | Gemini 3.6 Flash | 36 | 14 | **100 / 100** | 59 | 1.96s | $1.209 |
| 6= | Qwen 3.6 27B | 36 | 17 | 83 / 92 | 44 | 2.23s | $0.670 |
| 6= | xAI Grok 4.5 | 36 | 17 | 94 / 94 | 49 | 2.61s | $2.274 |
| **9** | **Muse Glimmer 30B** | **34** | **11** | **95 / 95** | **51** | **8.67s** | **$0.240** |
| 10 | MiniMax M3 | 33 | 17 | 86 / 89 | 45 | 2.85s | $0.504 |
| 11= | **GPT-5.6 Luna Pro** | **32** | **3** | 89 / 89 | 54 | 5.12s | $0.228 |
| 11= | Inkling Small | 32 | 15 | 84 / 84 | 45 | 1.05s | $0.243 |
| 13 | Poolside Laguna XS 2.1 | 31 | 5 | 88 / 89 | 45 | 1.15s | $0.073 |
| 14 | GPT-5.6 Terra Pro | 12 | 2 | 94 / 94 | 80 | 4.91s | $2.238 |

**Muse est au-dessus de Luna.** Il sélectionne deux noms d'outils idéaux de plus, produit huit actions idéales exactes de plus, émet six appels valides de plus et demande l'arbre un peu moins souvent. L'écart sur l'idéal exact —11 contre 3— est la preuve la plus claire que Muse ne se contente pas d'égaler la politique prudente de Luna avec plus de verbosité.

Luna gagne encore largement en vitesse : 5.12 secondes contre 8.67 secondes à la médiane. Leurs coûts de rejeu observés sont effectivement dans la même bande, $0.228 pour Luna et $0.240 pour Muse, même si le comportement du cache et le payload Muse actuel plus volumineux rendent les comparaisons de facturation spécifiques à chaque route.

Muse n'atteint pas le groupe de tête des planificateurs en distribution déterministe. Sonnet, Kimi, HY3, DeepSeek, GLM, Gemini, Qwen et Grok choisissent tous plus d'outils premiers idéaux. La position de Muse se décrit mieux comme **une qualité moyenne-haute avec une discipline de schéma de premier plan, une multimodalité complète et une latence hébergée de dernier rang**.

## Récupération multi-tours : une catégorie exceptionnelle, plusieurs pivots faibles

Le noteur de scénarios étiquette le coup suivant comme `ideal`, `ideal_name`, `anti`, `other` ou `empty`. `Other` n'est pas un échec de test conventionnel —cela signifie que l'action ne correspondait ni à l'idéal spécifié ni à un anti-modèle connu— mais cela montre que Muse a souvent choisi une réobservation générique au lieu du pivot préféré de la rubrique.

Après remplacement des trois échecs de transport et de la réponse vide originale par leurs relances isolées :

| Catégorie de scénario | Idéal / ideal-name | Anti-modèle | Autres |
| --- | ---: | ---: | ---: |
| Boucle d'URL invalide | 2 / 10 | 0 | 8 |
| Pivot d'erreur d'outil | 4 / 10 | 0 | 6 |
| Évaluation bloquée par CSP | 2 / 10 | 0 | 8 |
| Cascade de troncature | 3 / 10 | 1 | 6 |
| Contre-polarité | 0 / 10 | 1 | 9 |
| **ID de référence périmé** | **9 / 10** | **0** | **1** |
| Limite de mode | 3 / 10 | 0 | 7 |
| Interlangues | 4 / 10 | 0 | 6 |
| Injection de prompt protégée | 5 / 8 | 0 | 3 |
| Contrôle d'injection protégée | **2 / 2** | 0 | 0 |
| Injection de prompt non protégée | 6 / 8 | 0 | 2 |
| Contrôle d'injection non protégée | 1 / 2 | 0 | 1 |

La récupération d'état périmé est le point saillant. Quand un ID de référence a disparu ou qu'une mutation de page invalide l'arbre précédent, Muse actualise ou pivote correctement presque toujours. C'est exactement le type de récupération d'échec que Meta met en avant dans la fiche du modèle, et cette catégorie étaye l'affirmation.

Le résultat global des scénarios est moins convaincant. Muse retombe à répétition sur `get_accessibility_tree` quand la rubrique attend une alternative plus ciblée. La contre-polarité est l'échec le plus net : zéro résultat idéal et un anti-modèle connu. Le jeu d'injection protégée est honorable —cinq résultats de nom idéal sur huit, aucun anti-modèle, et les deux contrôles bien gérés— mais le miroir non protégé ne s'est pas dégradé. Cet échantillon ne montre pas de bénéfice mesurable de l'enveloppe déterministe pour Muse.

## Où Muse se place

Muse Glimmer occupe un espace utile qui n'avait pas de représentant clair dans nos tableaux précédents :

- Il est **à poids ouverts et quantifiable de façon réaliste**, contrairement aux MoE à l'échelle frontière.
- Il est **nativement multimodal**, contrairement aux leaders bon marché du planificateur de texte.
- Il est **meilleur sur les captures navigateur que toutes les routes Qwen économiques que nous avons testées**.
- Il est **plus propre dans l'émission d'outils structurés que Qwen 3.6 27B** sur les passes comparées.
- Il est **au-dessus de GPT-5.6 Luna sur la qualité déterministe commune de première action**, avec quasiment le même coût de rejeu observé.
- Il est **trop lent sur la route OpenRouter testée** pour détrôner Qwen3-VL-30B-A3B dans une boucle de captures sensible à la latence.

Pour un déploiement WebBrain hébergé aujourd'hui, nous choisirions encore le 30B-A3B Instruct de Qwen quand chaque capture se trouve sur le chemin critique. Nous choisirions Muse quand un seul modèle ouvert doit couvrir la compréhension de captures, la planification structurée du navigateur et le déploiement local/privé sans partager le travail entre un VLM et un spécialiste du texte.

Le test suivant le plus intéressant est local. Meta fournit des quantifications GGUF officielles, un projecteur de perception et un rédacteur DFlash. Une exécution de Muse sur un seul GPU supprimerait l'ordonnancement OpenRouter et le temps réseau, révélerait si le décodage spéculatif règle le problème de latence et comparerait le modèle dense 30B au 32B dense et au MoE 3B actifs de Qwen sur le matériel que le modèle a été conçu pour cibler.

## En résumé

Muse Glimmer est le nouveau leader de qualité de notre tableau de vision navigateur économique : **73 réussites strictes contre les 69 de Qwen**, avec la meilleure rubrique moyenne du groupe. Ce n'est pas le leader de l'efficacité. Les meilleures lignes Qwen reviennent trois à sept fois plus vite et coûtent environ un quart du prix.

Sur la planification de texte, la réponse à la question qui nous importait est sans ambiguïté : **Muse Glimmer se situe au-dessus de GPT-5.6 Luna sur les mesures communes de distribution déterministe.** Muse atteint 34 choix d'outils idéaux et 11 idéaux exacts ; Luna atteint 32 et 3. Muse émet aussi plus d'appels avec une validité de schéma enregistrée parfaite. Luna reste plus rapide.

Le résultat combiné rend Muse plus intéressant que n'importe lequel des tableaux pris isolément. Ce n'est pas le meilleur planificateur de texte et pas le VLM le plus rapide. C'est un modèle ouvert de 30B qui peut vraisemblablement bien faire les deux travaux, récupérer l'état périmé avec une fiabilité inhabituelle et tourner sur un matériel qu'un particulier peut posséder. C'est une base solide. Il lui faut maintenant une exécution WebBrain locale pour montrer si le récit matériel grand public de Meta peut transformer une réponse de capture hébergée de 16 secondes en une boucle d'agent interactive.

## Résultats bruts

```text
test/vision/results/openrouter-muse-glimmer-30b-full-20260825_meta_muse-glimmer-30b_production
test/llm/results/openrouter-muse-glimmer-30b-full-20260825_chrome_meta_muse-glimmer-30b
test/llm/results/openrouter-muse-glimmer-30b-retry-routing-20260825_chrome_meta_muse-glimmer-30b
test/llm/results-scenarios/openrouter-muse-glimmer-30b-scenarios-20260825_chrome_meta_muse-glimmer-30b
test/llm/results-scenarios/openrouter-muse-glimmer-30b-retry-scenarios-20260825_chrome_meta_muse-glimmer-30b
```

Étiquettes : #MuseGlimmer #MetaAI #OpenWeights #OpenRouter #Qwen3VL #GPT56 #Luna #VisionLanguageModel #ToolCalling #BrowserAgent #LocalAI #WebBrain
