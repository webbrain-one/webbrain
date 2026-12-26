---
title: >
  Inkling rend le retour américain des poids ouverts véritablement multimodal
slug: thinking-machines-inkling-openrouter-planner-benchmark
sortOrder: -120
date: 2026-07-23
readTime: 10 min read
description: >
  Nous avons testé Thinking Machines Inkling via OpenRouter sur le benchmark gelé de planificateur de navigateur à 100 cas de WebBrain, puis vérifié sa compréhension des images et de l'audio.
excerpt: >
  Inkling a produit 96 appels valides et choisi l'outil idéal 45 fois, tout en atteignant 73 % d'alignement avec Sonnet. Le raisonnement maximal n'a pas aidé, mais l'entrée fonctionnelle des images et de l'audio rend cette sortie américaine de 975B à poids ouverts remarquablement complète.
titleTag: >
  Benchmark du planificateur Thinking Machines Inkling sur OpenRouter - Blog WebBrain
ogTitle: >
  Inkling rend multimodal le retour américain des poids ouverts
ogDescription: >
  96 appels valides, 45 choix d'outil idéal, 73 % d'alignement avec Sonnet, plus des sondes image et audio réussies. Notre test indépendant de Thinking Machines Inkling sur OpenRouter.
twitterTitle: >
  Thinking Machines Inkling : planificateur gelé, vision et test audio
twitterDescription: >
  96 appels valides, 45 choix d'outil idéal et 73 % d'alignement avec Sonnet. Le raisonnement maximal n'a pas amélioré le résultat, mais la largeur des modalités d'Inkling est la vraie histoire.
keywords:
  - WebBrain
  - Thinking Machines
  - Inkling
  - OpenRouter
  - open-weight model
  - American AI
  - multimodal AI
  - audio model
  - browser agent
  - tool calling
  - Poolside Laguna
tags:
  - Thinking Machines
  - Inkling
  - Poolside Laguna
lede: >
  **Thinking Machines Inkling** est un genre différent de sortie américaine à poids ouverts : 975B de paramètres totaux, 41B de paramètres actifs, une licence Apache 2.0 permissive et une entrée native texte, image et audio. Au lancement, il semble être le modèle américain à poids ouverts le plus grand en nombre total de paramètres, bien que cette étiquette dépende de la définition d'« américain » et d'« ouvert ». Nous avons exécuté la voie OpenRouter sur le benchmark gelé de la première action à 100 cas de WebBrain, répété l'essai avec le raisonnement maximal et ajouté de petites sondes image et audio. Le résultat n'est pas un nouveau champion du score de planificateur. C'est quelque chose de plus intéressant : un modèle large et très analysable qui atteint généralement la bonne famille d'outils, gère les trois modalités d'entrée annoncées et rend le récent renouveau américain des poids ouverts beaucoup moins théorique.
---

## Ce que Thinking Machines a publié

[La fiche du modèle Inkling](https://thinkingmachines.ai/model-card/inkling/) décrit un modèle creux à mélange d'experts de 66 couches avec **975B de paramètres totaux et 41B de paramètres actifs**. Chaque couche active six des 256 experts routés plus deux experts partagés, avec un hybride d'attention locale et globale.

| Spécification d'Inkling | Valeur officielle |
| --- | ---: |
| Paramètres totaux / actifs | 975B / 41B |
| Données d'entraînement | 45T jetons |
| Modalités d'entrée | Texte, image, audio |
| Modalité de sortie | Texte |
| Longueur de contexte officielle | Jusqu'à 1M jetons |
| Licence | Apache 2.0 |
| Exigence de déploiement BF16 | Au moins 2TB de VRAM |
| Exigence de déploiement NVFP4 | Au moins 600GB de VRAM |

Le mélange de pré-entraînement de 45T jetons incluait aussi de la vidéo, bien que l'interface publiée accepte le texte, les images et l'audio plutôt que la vidéo. Sur OpenRouter, la voie disponible expose **524,288 jetons** de contexte, pas le chiffre intégral d'un million de jetons.

C'est une distinction importante par rapport à beaucoup de sorties ouvertes récentes. Inkling n'est pas simplement un modèle texte avec un adaptateur de vision sur une feuille de route. [Le billet de lancement de Thinking Machines](https://thinkingmachines.ai/news/introducing-inkling/) et l'API en direct exposent dès aujourd'hui l'entrée image et audio. La sortie audio n'est pas prise en charge ; Inkling écoute et répond en texte.

## Le profil officiel des benchmarks est large

Thinking Machines dit explicitement qu'Inkling **n'est pas le modèle le plus fort sur chaque benchmark**. Son argument, c'est la largeur : raisonnement, codage, usage de l'ordinateur, usage d'outils, vision, audio et aptitude au fine-tuning dans un seul checkpoint à poids ouverts.

Résultats autonomes sélectionnés issus de la fiche officielle du modèle :

| Évaluation officielle | Inkling |
| --- | ---: |
| Humanity's Last Exam, texte | 29.7 |
| Humanity's Last Exam, outils | 46.0 |
| SWE-bench Verified | 77.6 |
| SWE-bench Pro Public | 54.3 |
| Terminal-Bench 2.1 | 63.8 |
| MCP Atlas | 74.1 |
| Toolathlon | 45.5 |
| IFBench | 79.8 |
| MMMU Pro | 73.5 |
| MMAU audio | 77.2 |
| VoiceBench | 91.4 |

Ces chiffres sont assez forts pour justifier un test indépendant d'agents, mais ils ne doivent pas être confondus avec notre résultat. Thinking Machines a évalué avec `effort=0.99` et `temperature=1.0` ; les trajectoires de codage pouvaient utiliser jusqu'à 256K jetons. WebBrain gèle un problème de première action bien plus court et plus déterministe.

## Ce que nous avons testé

Nous avons utilisé l'identifiant exact du modèle sur OpenRouter :

```text
thinkingmachines/inkling
```

La voie annonçait l'entrée texte, image et audio, des outils structurés, des contrôles de raisonnement et une fenêtre de contexte de 524,288 jetons. Au moment du test, [OpenRouter listait](https://openrouter.ai/thinkingmachines/inkling) un fournisseur à :

```text
input:      $1.00 per million tokens
output:     $4.05 per million tokens
cache read: $0.17 per million tokens
```

La relecture gelée de WebBrain contient 100 instructions de navigateur, 41 outils disponibles et le même prompt système utilisé dans nos tests récents de modèles locaux. Chaque modèle doit sélectionner sa première action ; il ne bénéficie pas d'une trajectoire de navigation complète où se remettre d'une ouverture faible.

Nous avons conservé les valeurs par défaut du harnais :

```text
temperature: 0.15
max output:  4,096 tokens
concurrency: 4
reference:   Claude Sonnet 4.6
freeze:      baseline-2026-05-23.json
system hash: 5c4fac1387025050
```

Ce n'est délibérément pas une reproduction de l'échafaudage officiel de Thinking Machines. Cela répond à une question produit plus étroite : **le modèle hébergé peut-il dispatcher de façon fiable la première action de navigateur de WebBrain ?**

## Résultat gelé : valide et généralement dans la bonne famille d'outils

| Métrique | Raisonnement par défaut | Raisonnement maximal |
| --- | ---: | ---: |
| Requêtes terminées | 100 / 100 | 100 / 100 |
| Erreurs API | 0 | 0 |
| Appels analysés | 96 | 95 |
| Appels valides au regard du schéma | 96 | 95 |
| Action idéale exacte | 16 | 18 |
| Nom d'outil idéal | **45** | 42 |
| Correspondance de nom d'outil avec Sonnet, tous cas | **73%** | 72% |
| Correspondance Sonnet, cas utilisant des outils | **75.0%** | 72.8% |
| Latence médiane | 1.27s | **1.23s** |
| Latence P95 | 3.78s | **2.85s** |
| Temps mural, concurrence 4 | 38.68s | 38.50s |
| Facturation observée du compte | $0.282 | $0.307 |

L'exécution par défaut est le meilleur résultat. Le raisonnement maximal a ajouté deux correspondances exactes, mais a perdu un appel analysé, trois correspondances de nom d'outil idéal, une correspondance Sonnet et 2,2 points de pourcentage sur le sous-ensemble utilisant des outils. Il a aussi produit un point aberrant de pire cas de 7,84 secondes.

Plus révélateur, l'usage de raisonnement rapporté a à peine bougé : environ 4.55K jetons sur la totalité de l'exécution par défaut et 4.57K avec `reasoning_effort=max`. Pour ces tâches courtes de dispatch, le réglage d'effort maximal d'OpenRouter n'a pas induit de passe vraiment plus profonde — ou Inkling n'en avait simplement pas besoin. Dans les deux cas, **augmenter la réflexion n'est pas une amélioration automatique ici**.

## Pourquoi 45 outils idéaux et seulement 16 actions exactes ?

Notre métrique la plus stricte compare l'intégralité de la première action, arguments compris. Inkling a souvent sélectionné l'outil voulu tout en choisissant une URL, une requête ou une forme d'arguments différente. Cela produit une bonne touche sur le nom d'outil sans touche sur l'action exacte.

La distribution par défaut du modèle montre aussi un biais pratique :

```text
get_accessibility_tree  40
navigate                22
clarify                 11
read_page                5
execute_javascript       5
no tool                  4
other tools             13
```

C'est un prior d'agent de navigateur sensé. Inkling inspecte fréquemment l'arbre d'accessibilité avant d'agir et utilise l'outil dédié `clarify` lorsqu'une demande est sous-spécifiée.

Les cas d'ambiguïté exposent pourquoi un seul score phare ne peut pas raconter toute l'histoire. Inkling a choisi notre nom d'outil idéal dans sept des huit prompts ambigus, mais n'a correspondu au nom d'outil historique de Sonnet que dans deux. Dans plusieurs de ces cas, demander explicitement à l'utilisateur l'information manquante est un comportement produit préférable même quand il diffère de la trajectoire de référence.

Notre conclusion est donc plus favorable que le seul 73% phare : **Inkling est hautement dispatchable**. Ses erreurs restantes de première action relèvent plus souvent de désaccords sur les arguments et la politique que d'une syntaxe d'outil cassée.

## Une vérification de contexte délibérément étroite

L'utilisateur nous a demandé de ne pas transformer cela en une autre course large de modèles. Nous n'incluons donc que les deux références locales pertinentes : ThinkingCap, un dérivé INT4 de Qwen 3.6 27B, et Gemma 4 31B QAT.

| Métrique gelée | Inkling via OpenRouter | ThinkingCap 27B INT4 | Gemma 4 31B QAT |
| --- | ---: | ---: | ---: |
| Analysés / valides | **96 / 96** | 91 / 91 | 95 / 95 |
| Action idéale exacte | 16 | **19** | **19** |
| Nom d'outil idéal | **45** | 35 | 37 |
| Correspondance Sonnet, tous les cas | 73% | **77%** | **77%** |
| Correspondance Sonnet, cas outils | 75.0% | 76.1% | **78.3%** |
| Latence médiane | 1.27s | 2.25s | **0.55s** |

Ce tableau **n'est pas une comparaison à conditions égales**. Inkling était une voie OpenRouter distante gérée par le fournisseur, avec une concurrence de quatre. ThinkingCap et Gemma ont tourné en local dans des quantifications différentes, à des niveaux de concurrence différents, via vLLM ; l'ancienne exécution de Gemma utilisait aussi l'ancien chemin d'appels texte plutôt que des outils structurés natifs.

L'enseignement utile est limité mais clair. Inkling ne bat aucune des deux références locales sur l'alignement Sonnet ni sur les actions exactes. Il devance les deux sur le nombre d'appels valides et la sélection de l'outil idéal. Son avantage n'est pas un balayage propre des benchmarks — c'est un dispatch structuré fiable combiné à une enveloppe de modalités et de contexte bien plus large.

## La vision et l'audio fonctionnent dès aujourd'hui

Nous avons ajouté deux petites vérifications de capacité hors de la suite gelée uniquement texte. Ce sont des tests de fumée, pas des benchmarks de substitution.

### Sonde image

Nous avons envoyé une capture d'écran d'une page de saisie de mot de passe et demandé à Inkling de décrire la page et d'identifier l'état bloquant. Il a correctement extrait l'identifiant de compte, reconnu le champ de mot de passe vide, lu l'erreur de validation, identifié la case à cocher et les contrôles de navigation, et conclu que la validation du mot de passe bloquait la progression.

La réponse a commencé après 7,59 secondes et s'est achevée en 9,98 secondes. La voie a rapporté un coût d'environ **$0.0062** pour la requête image.

### Sonde audio

Nous avons synthétisé un court message parlé nonce contenant un objet et un code à quatre chiffres, envoyé le WAV directement à OpenRouter et demandé une réponse rigide en une ligne. Inkling a renvoyé :

```text
OBJECT=lantern; CODE=7429
```

Le code exact et l'objet étaient corrects. La latence totale était de 1,85 seconde, pour un coût rapporté inférieur à **$0.0005**. Ce n'est qu'une sonde propre de transcription et d'instruction, mais elle vérifie que la voie de production accepte et comprend l'audio au lieu de simplement l'annoncer.

L'audio est un véritable différenciateur ici. Ni notre score gelé de planificateur ni le nombre de paramètres ne capturent la valeur qu'a un seul modèle à poids ouverts capable d'inspecter une page, d'écouter un extrait, de raisonner et d'appeler des outils sans répartir la tâche entre plusieurs modèles spécialistes.

## Le paysage américain des poids ouverts a changé

Pendant longtemps, les meilleurs modèles ouverts bon marché et utiles en local de nos tests venaient principalement des laboratoires chinois. Les sorties américaines récentes rendent enfin cette affirmation moins absolue.

Les modèles orientés codage de Poolside ont été le premier signal fort. Notre [test de Laguna S 2.1](/blog/poolside-laguna-s-openrouter-planner-benchmark/) a trouvé une voie 118B-A8B exceptionnellement bon marché au comportement de planificateur crédible. [Laguna M.1](/blog/poolside-laguna-m1-openrouter-planner-benchmark/) a mis à l'échelle cette formule à 225B au total et 23B de paramètres actifs. Notre [test précédent de Laguna XS](/blog/poolside-laguna-xs-openrouter-planner-benchmark/) était bien moins impressionnant, ce n'est donc pas un exercice de chauvinisme : les résultats doivent encore survivre à des tests indépendants.

Inkling prolonge la tendance dans une autre direction. Poolside est compact à l'exécution, d'abord orienté codage et uniquement texte. Thinking Machines a publié un généraliste bien plus vaste avec la compréhension d'images et d'audio. Il est trop grand pour un déploiement ordinaire en station de travail, mais c'est aussi le modèle américain à poids ouverts le plus complet que nous ayons testé.

## Les inconvénients qui comptent

La largeur d'Inkling ne fait pas disparaître les compromis :

- **Le déploiement local est à l'échelle de l'infrastructure.** Au moins 2TB de VRAM pour BF16 ou 600GB pour NVFP4 le place bien au-delà d'un poste de travail, y compris un RTX 5090.
- **OpenRouter n'avait qu'une seule voie de fournisseur.** Cela réduit la redondance de routage et fait dépendre l'expérience hébergée d'un seul backend.
- **L'audio n'est qu'en entrée.** Il peut comprendre la parole et les sons, mais il ne produit pas d'audio.
- **La limite officielle d'un million de jetons n'est pas la limite hébergée.** OpenRouter a exposé 524,288 jetons pendant notre test.
- **Le raisonnement maximal n'a pas amélioré le résultat gelé.** Le réglage par défaut était légèrement plus fort et moins cher.
- **Ce n'est pas le meilleur score de première action de notre archive.** Le cas d'Inkling repose sur l'exhaustivité et un dispatch d'outils fiable, pas sur une couronne de benchmark.

La tarification est attractive par rapport aux modèles hébergés de pointe, mais pas dans la catégorie ultra-bon marché de Poolside. Une sortie intensive à $4.05 par million de jetons peut peser. Nos prompts gelés ont bénéficié de lectures de cache côté fournisseur substantielles ; les écarts réels de crédit de compte ont été de $0.282 pour le réglage par défaut et $0.307 pour le raisonnement maximal.

## Verdict

Inkling réussit le test qui compte le plus pour un modèle aussi ambitieux : sa largeur est réelle.

Il a terminé chaque requête sans erreur API, produit 96 appels structurés valides, sélectionné notre outil idéal plus souvent que les deux références locales étroites, compris une vraie capture d'écran d'interface et décodé correctement une instruction audio synthétique. Augmenter l'effort de raisonnement n'a pas aidé, et son alignement de 73 % avec Sonnet n'en fait pas le meilleur planificateur de WebBrain.

C'est quand même un lancement solide. La combinaison de poids Apache 2.0, 41B de paramètres actifs, un contexte hébergé d'un demi-million de jetons, la vision, l'audio et un usage solide des outils est inhabituelle. Après les sorties Laguna plus fortes de Poolside, Inkling est une preuve supplémentaire que l'IA américaine à poids ouverts n'est plus absente de la conversation des modèles sérieux.

Répertoires de résultats gelés :

```text
test/llm/results/2026-07-23-inkling-openrouter-default_chrome_thinkingmachines_inkling_frozen
test/llm/results/2026-07-23-inkling-openrouter-max_chrome_thinkingmachines_inkling_frozen
```
