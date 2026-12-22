---
title: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision : quel LLM local est le meilleur ?
slug: qwen36-27b-vs-laguna-xs-21-vision
sortOrder: -160
date: 2026-08-05
readTime: 11 min read
description: >
  Qwen 3.6 27B et Laguna XS 2.1 empruntent des voies radicalement différentes vers l'IA multimodale locale. Nous comparons leurs architectures, les résultats du planificateur WebBrain, les compromis matériels et le nouveau checkpoint de vision expérimental de Laguna.
excerpt: >
  Qwen reste le modèle multimodal local le plus sûr et prêt à l'emploi, mais le nouveau pont de vision MoonViT de Laguna XS 2.1 fait du MoE à 3B actifs de Poolside un sérieux prétendant—et rapproche beaucoup les modèles à poids ouverts américains et chinois d'un face-à-face.
titleTag: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision - Blog WebBrain
ogTitle: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision : quel modèle local l'emporte ?
ogDescription: >
  Multimodalité native dense contre un MoE à 3B actifs avec un nouveau pont de vision MoonViT : architecture, données du benchmark WebBrain et verdict du déploiement local.
twitterTitle: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision
twitterDescription: >
  Qwen reste aujourd'hui le VLM local le plus sûr. Le nouveau pont de vision de Laguna fait du MoE américain à 3B actifs un sérieux challenger.
keywords:
  - WebBrain
  - Qwen 3.6 27B
  - Laguna XS 2.1
  - Laguna XS 2.1 Vision
  - Poolside
  - local LLM
  - local VLM
  - NVFP4
  - MoonViT
  - mixture of experts
  - open-weight AI
  - browser agent
tags:
  - Qwen 3.6 27B
  - Laguna XS 2.1
  - Laguna XS 2.1 Vision
  - Poolside
lede: >
  **Jusqu'ici, Qwen 3.6 27B était la réponse évidente.** Il est dense, nativement multimodal, quantifiable de façon réaliste pour une RTX 5090, et déjà servi avec succès dans notre test local du planificateur. Laguna XS 2.1 était plus rapide et moins cher dans notre comparaison hébergée plus récente, mais le modèle amont était uniquement textuel. Le nouveau [Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) change la donne de cette décision : Laguna est désormais un véritable prétendant multimodal local, bien que son package de vision reste expérimental et ne constitue pas encore une version de service prête à l'emploi.
---

## La réponse courte

Si vous voulez un modèle local éprouvé pour le texte, les captures d'écran et la vidéo **aujourd'hui**, choisissez [Qwen 3.6 27B](https://huggingface.co/Qwen/Qwen3.6-27B). Il dispose d'une intégration multimodale native, d'instructions de service matures et d'une voie NVFP4 pratique pour une RTX 5090 de 32GB.

Si vous privilégiez la vitesse, l'efficacité agentique et le potentiel d'un modèle de code américain à poids ouverts auquel on peut désormais donner la vue, [Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) devient soudain un sérieux prétendant. Son architecture MoE est un avantage majeur : le modèle stocke 33B paramètres mais n'active que 3B par jeton, il peut donc utiliser bien moins de calcul par jeton que le Qwen dense. Notre benchmark texte à charge utile identique a déjà placé Laguna devant en consensus de pairs sur l'action exacte, en latence médiane et en coût de rejeu hébergé.

Mais il ne s'agit pas d'un nouveau benchmark de vision. Notre ligne Laguna mesurée était **sans vision** : la route OpenRouter testée n'acceptait que du texte, et la suite n'a envoyé aucune image à aucun modèle. Le nouveau checkpoint modifie la surface de capacités de Laguna, pas les scores historiques. L'inférence d'image de bout en bout et l'équivalence NVFP4 du package de vision restent également en attente.

Notre verdict est donc le suivant :

- **Meilleur modèle multimodal local prêt à l'emploi :** Qwen 3.6 27B.
- **Meilleure architecture pour le potentiel de vitesse brute :** Laguna XS 2.1 Vision.
- **Vainqueur potentiel après validation du service et de l'agent visuel :** véritablement ouvert.

## Deux architectures très différentes

Ces modèles occupent une conversation de déploiement local similaire, mais ne dépensent pas le calcul de la même manière.

| | Qwen 3.6 27B | Laguna XS 2.1 Vision NVFP4 |
| --- | --- | --- |
| Colonne vertébrale linguistique | Transformeur hybride dense | Transformeur à mélange d'experts |
| Paramètres totaux / actifs | 27B / 27B | 33B / 3B par jeton |
| Profondeur linguistique | 64 couches | 40 couches |
| Taille cachée | 5,120 | 2,048 |
| Mélange de séquence | Trois couches d'attention linéaire Gated DeltaNet pour chaque couche d'attention complète | Trois couches d'attention à fenêtre glissante de 512 jetons pour chaque couche d'attention globale |
| Agencement des experts | Aucun ; chaque paramètre linguistique fait partie du modèle dense | 256 experts routés plus un expert partagé ; huit experts routés sélectionnés par jeton |
| Contexte natif | 262,144 jetons | 262,144 jetons |
| Voie de vision | Encodeur de vision Qwen intégré de 27 couches et 1,152 dimensions | Tour MoonViT gelée de 27 couches et 1,152 dimensions issue de Kimi K2.6 plus un projecteur PatchMerger entraîné |
| Pont vision-vers-langage | Intégré à l'architecture de génération conditionnelle publiée de Qwen | 30,679,808 paramètres BF16 nouvellement entraînés mappant les caractéristiques visuelles fusionnées de 4,608 dimensions vers l'espace de jetons de 2,048 dimensions de Laguna |
| Surface d'entrée publiée | Texte, image et vidéo | Package image-texte expérimental ; intégration du service et validation finale de l'image en attente |
| Forme de licence | Apache 2.0 | Colonne vertébrale OpenMDW-1.1 plus les termes Modified MIT de Kimi K2.6 pour la tour de vision |

La [fiche du modèle Qwen](https://huggingface.co/Qwen/Qwen3.6-27B) décrit un modèle linguistique dense de 27B à 64 couches. Son motif répétitif est trois couches Gated DeltaNet suivies d'une couche d'attention complète à porte. Cet hybride réduit le coût du traitement de séquences longues sans router les jetons à travers différents experts feed-forward. Chaque jeton utilise toujours la colonne vertébrale dense de 27B.

La multimodalité de Qwen fait partie de l'architecture du modèle publié. Son encodeur de vision de 27 couches utilise des états cachés de 1,152 dimensions, des patchs de 16 pixels, une fusion spatiale 2x2 et une sortie de 5,120 dimensions qui correspond à la colonne vertébrale linguistique. Les ID de jetons d'image et de vidéo, le comportement du processeur et les exemples de service sont déjà câblés dans le checkpoint.

[Laguna XS 2.1 de Poolside](https://huggingface.co/poolside/Laguna-XS-2.1) attaque l'efficacité dans l'autre sens. Il stocke 33B paramètres au total mais n'active que 3B par jeton. Trente de ses 40 couches utilisent une fenêtre glissante de 512 jetons ; dix utilisent l'attention globale. Ses 256 experts routés donnent au modèle beaucoup plus de spécialisation stockée que ne le suggère son calcul actif.

**Cette conception MoE est un atout, surtout pour la vitesse.** Qwen doit exécuter sa colonne vertébrale dense de 27B pour chaque jeton ; Laguna route chaque jeton à travers un petit sous-ensemble d'experts et n'active que 3B paramètres. Avec un moteur de service doté d'un routage et de kernels MoE efficaces, Laguna devrait nécessiter nettement moins de calcul de modèle linguistique par jeton généré et peut offrir une latence plus faible ou un débit plus élevé. Notre mesure hébergée est cohérente avec cet avantage architectural : Laguna a atteint une médiane de 1.15 seconde contre 2.23 secondes pour Qwen, avec un p95 bien plus serré.

Ces chiffres de latence proviennent de routes cloud, pas du même GPU physique. À notre avis, la différence pourrait devenir encore plus grande sur une seule RTX 5090 une fois que Laguna disposera d'un runtime local optimisé : Qwen doit exécuter un modèle linguistique dense de 27B pour chaque jeton généré, tandis que le routeur de Laguna active environ 3B. Un face-à-face local supprimerait aussi la planification, le regroupement, le réseau et les différences de route du fournisseur cloud. C'est une attente architecturale, pas un résultat que nous avons mesuré ; le package Laguna Vision a encore besoin de sa voie de service de bout en bout sur la 5090.

Le nouveau checkpoint de vision de WebBrain laisse cette colonne vertébrale Laguna gelée. Il gèle également une tour MoonViT de 27 couches de [Kimi K2.6 de Moonshot AI](https://huggingface.co/moonshotai/Kimi-K2.6). Le seul composant nouvellement entraîné est un projecteur de 30.68M paramètres : normalisation de couche, une fusion de patchs 2x2, puis deux transformations linéaires avec GELU pour transformer les caractéristiques MoonViT en jetons Laguna. Le projecteur a été entraîné sur 100,000 exemples, avec jusqu'à 512 jetons d'image fusionnés dans des séquences d'entraînement de 2,048 jetons.

Cette distinction compte. Qwen est une publication multimodale intégrée. Laguna Vision est une greffe modulaire : une colonne vertébrale de texte américaine efficace, une tour de vision chinoise et un pont compact entraîné par WebBrain entre les deux.

## Ce que dit réellement le benchmark WebBrain

Notre [benchmark de la frontière des modèles ouverts américano-chinois](/blog/american-chinese-open-model-frontier-gap-benchmark) a envoyé les mêmes 100 cas de première action WebBrain à treize routes OpenRouter. Le score principal comparait l'action normalisée de chaque modèle aux douze pairs ; aucun modèle de référence unique n'a agi comme juge.

Voici les lignes directement comparables de Qwen et Laguna :

| Métrique | Laguna XS 2.1 | Qwen 3.6 27B |
| --- | ---: | ---: |
| Consensus de pairs sur l'action exacte | **41.3%** | 38.1% |
| Consensus de pairs sur le nom d'outil | 73.5% | **74.3%** |
| Appels valides de schéma / émis | **88 / 89** | 83 / 92 |
| Choix de noms d'outil idéaux | 31 | **36** |
| Actions idéales exactes | 5 | **17** |
| Latence médiane | **1.15s** | 2.23s |
| Latence p95 | **2.15s** | 19.36s |
| Coût de rejeu observé sur 100 appels | **$0.073** | $0.670 |
| Entrées sur la route testée | **Texte seul** | Texte, image, vidéo |

C'est une décision partagée.

Laguna était plus rapide, moins cher, plus fiable en schéma et trois places plus haut en consensus d'action exacte : septième contre neuvième. Qwen a plus souvent choisi l'outil idéal du benchmark et produit plus d'actions idéales exactes. Qwen a aussi eu neuf appels non valides en schéma, pour la plupart des filtres d'accessibilité mal formés, tandis que Laguna a eu un argument `press_keys` non valide.

Le tableau sous-estime peut-être en réalité l'avantage de vitesse locale de Laguna. Il compare deux routes cloud hébergées indépendamment, il ne peut donc pas isoler l'architecture de l'infrastructure du fournisseur. Sur un matériel RTX 5090 identique avec des kernels NVFP4 tout aussi matures, nous nous attendrions à ce que le MoE à 3B actifs de Laguna se détache encore plus du Qwen dense de 27B sur la vitesse de génération de jetons. La réserve nécessaire est tout aussi importante : la voie locale de Qwen fonctionne déjà, tandis que cette mesure de Laguna n'a pas été exécutée.

Notre test Laguna antérieur avec référence Sonnet gelée était plus négatif : 65% d'alignement Sonnet sur tous les cas, six premières actions exactes et trois noms d'outil mal formés. Ce verdict était équitable pour cette route et ce harnais, mais ce n'a jamais été un résultat de vision. Le modèle Laguna amont était de texte à texte, le endpoint n'exposait aucune entrée d'image et le test de première action ne mesurait pas la compréhension des captures d'écran. La réexécution plus récente à treize modèles est aussi restée uniquement textuelle pour Laguna, mais son résultat de consensus de pairs a montré que le modèle était plus compétitif que ne le suggérait le cadrage initial à référence unique.

La lecture équitable n'est donc pas « Laguna a battu Qwen. » La voici : **la colonne vertébrale de texte de Laguna avait déjà assez de qualité et d'efficacité de planificateur pour faire partie de la conversation, tandis que Qwen a conservé le package multimodal le plus mature et le plus précis.** Ajouter une voie de vision supprime le plus grand point négatif structurel de Laguna.

## Pourquoi le checkpoint de vision change tout

Un agent de navigateur ne peut pas vivre de texte seul. Les arbres d'accessibilité et le texte de page extrait manquent les canevas, les graphiques, les états d'erreur visuels, les contrôles sélectionnés, les relations de mise en page et les interfaces à sémantique pauvre. Une route Laguna uniquement textuelle pouvait être un planificateur efficace, mais elle ne pouvait pas être le seul modèle local de WebBrain.

[Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) change cette équation produit. Le dépôt contient désormais :

- la colonne vertébrale exacte épinglée de Poolside Laguna XS 2.1 NVFP4 ;
- une tour de vision MoonViT gelée de 416.9M paramètres ;
- le projecteur PatchMerger final de 30.68M paramètres entraîné sur 100,000 exemples ;
- des empreintes et une provenance lisibles par machine pour les artefacts empaquetés.

En termes architecturaux, le pont manquant existe désormais. Laguna n'est plus disqualifié de la liste restreinte des modèles locaux multimodaux simplement parce que le checkpoint amont ne peut pas voir.

Cela ne **signifie pas** que le travail est terminé. La fiche du modèle ne publie volontairement pas encore de commande de service. La configuration multimodale, l'intégration du processeur et du service, l'équivalence NVFP4, le chargement sur un seul GPU et la validation finale de l'inférence d'image restent ouverts. La recette de service cible est actuellement une configuration Blackwell RTX PRO 6000 96GB, pas la voie station de travail Qwen 32GB déjà démontrée. L'OCR fin, les petits contrôles, l'ancrage GUI et la calibration des hallucinations nécessitent aussi une évaluation plus large.

« Change tout » signifie donc que **Laguna est passé de structurellement incomplet à techniquement plausible comme modèle de navigateur complet**. Cela ne signifie pas qu'un checkpoint de développement non validé a déjà vaincu Qwen.

## Lequel devriez-vous exécuter ?

| Votre priorité | Meilleur choix maintenant | Pourquoi |
| --- | --- | --- |
| Un modèle multimodal privé sur une RTX 5090 | **Qwen 3.6 27B NVFP4** | Voie de service locale éprouvée, prise en charge native image/vidéo et une médiane de 1.76s dans notre test antérieur du planificateur local |
| La vitesse de jetons attendue la plus élevée sur la même RTX 5090 | **Laguna XS 2.1 Vision, une fois optimisé** | Seulement 3B paramètres linguistiques actifs par jeton ; susceptible d'élargir l'avance de vitesse cloud, mais pas encore mesuré localement |
| Le calcul actif le plus faible pour le texte et le code | **Laguna XS 2.1** | Seulement 3B sur 33B paramètres actifs par jeton ; quantifications amont et une voie documentée de 36GB sur Mac |
| Vision de navigateur locale expérimentale sur un matériel Blackwell plus gros | **Laguna XS 2.1 Vision NVFP4** | Colonne vertébrale agentique efficace plus la vue MoonViT, si vous pouvez aider à finir et valider l'intégration du service |
| Compréhension visuelle et vidéo mature | **Qwen 3.6 27B** | La multimodalité est native, documentée et évaluée par Qwen sur les tâches d'image, spatiales, documentaires, d'agent visuel et de vidéo |
| La meilleure efficacité de texte hébergé WebBrain mesurée | **Laguna XS 2.1** | Consensus d'action exacte plus élevé, latence médiane et p95 plus faibles, et coût de rejeu observé plus faible dans l'exécution à charge utile identique |
| La meilleure précision d'action idéale WebBrain entre les deux | **Qwen 3.6 27B** | 36 noms d'outil idéaux et 17 idéaux exacts contre 31 et 5 pour Laguna |

La distinction matérielle est importante. Un MoE à 3B actifs ne signifie pas qu'il faut seulement stocker 3B paramètres. Laguna porte toujours une colonne vertébrale de 33B, et la tour de vision, le projecteur, le cache KV, le moteur de service et la longueur de contexte consomment tous de la mémoire. Mais une fois le package résident, le faible nombre de paramètres actifs est un véritable avantage de calcul et de vitesse. La quantification et la conception de runtime consciente des MoE déterminent à quel point cet avantage théorique apparaît sur une machine donnée.

## Les poids ouverts américains et chinois sont presque en face-à-face

Le tableau géopolitique a changé rapidement. Dans notre benchmark à treize modèles, les modèles à poids ouverts chinois occupaient encore les deux premières places et six des neuf premières. Qwen est resté notre meilleure recommandation sur une seule RTX 5090 car il combinait la propriété, la multimodalité et le déploiement pratique mieux que tout le reste de l'ensemble.

Laguna XS 2.1 a réduit le côté américain de l'écart même avant la vision : un modèle 33B/3B actifs s'est classé septième, a répondu en 1.15 seconde à la médiane et a coûté sept centimes le rejeu. Donner à cette colonne vertébrale une voie crédible vers la compréhension visuelle fait du modèle de Poolside un véritable concurrent plutôt qu'un spécialiste astucieux uniquement textuel.

Les modèles à poids ouverts américains et chinois sont désormais presque en face-à-face dans la conversation de l'agent local : Qwen mène sur la maturité multimodale intégrée et la préparation au GPU grand public ; Laguna challenge sur l'efficacité de calcul actif, la latence, le coût hébergé et la spécialisation agentique. Si le package de vision de Laguna passe ses dernières portes de service et de qualité visuelle, le choix se réduira à la charge de travail et au matériel plutôt qu'à un fossé de capacité catégorique.

Il y a aussi une complication utile : Laguna Vision franchit lui-même la frontière nationale. Poolside fournit la colonne vertébrale linguistique américaine, Moonshot fournit la tour MoonViT chinoise, et WebBrain fournit le projecteur et l'emballage. Les progrès à poids ouverts deviennent simultanément concurrentiels et collaboratifs.

## En résumé

**Qwen 3.6 27B reste meilleur pour la plupart des gens aujourd'hui.** C'est le modèle à choisir quand on veut un VLM local testé et intégré sur un GPU de classe 32GB et qu'on ne peut pas passer du temps à finir une pile de service.

**Laguna XS 2.1 est désormais un sérieux prétendant.** Son architecture MoE n'est pas une simple astuce de taille : activer 3B plutôt que 27B paramètres linguistiques lui donne une voie réelle pour battre Qwen en latence et en débit. Sa ligne de planificateur à charge utile identique était déjà plus rapide et moins chère que celle de Qwen, et le nouveau projecteur MoonViT supprime la plus grande raison pour laquelle nous ne pouvions pas le recommander comme modèle de navigateur complet.

Le prochain test décisif n'est plus un autre rejeu de première action uniquement textuel. C'est un benchmark d'agent visuel contrôlé et de bout en bout sur le package NVFP4 terminé : captures d'écran, OCR, graphiques, éditeurs riches, ancrage spatial, validité des appels d'outils, latence et mémoire sur du matériel local réel. D'ici là, Qwen remporte la décision de déploiement—mais Laguna a rendu la course réelle.

Tags: #Qwen36 #LagunaXS #Poolside #MoonViT #NVFP4 #LocalLLM #LocalVLM #OpenWeights #BrowserAgent #WebBrain
