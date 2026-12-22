---
title: >
  De 16K à 50K captures d'écran du navigateur : fine-tuning de LFM2.5-VL-450M
slug: fine-tuning-lfm25-vl-450m-for-browser-tasks
sortOrder: -230
date: 2026-08-22
readTime: 10 min read
description: >
  Comment WebBrain a transformé le modèle vision-langage de 450M de Liquid AI en spécialiste du navigateur à l'aide d'un premier jeu de données vérifié de 16,646 exemples, d'un second jeu de données ciblé de 50,000 exemples, de LoRA et d'un test retenu de 100 cas.
excerpt: >
  Le modèle brut de 450M démarrait près de zéro sur le contrat navigateur strict de WebBrain. Deux séries de données l'ont porté à 44/100 dans le package WebGPU déployé — au-dessus d'une exécution LFM 3B et dans la même bande que des modèles Qwen et Gemma bien plus gros.
titleTag: >
  Fine-tuning de LFM2.5-VL-450M pour les tâches de navigateur - Blog WebBrain
ogTitle: >
  De 16K à 50K captures d'écran : construire WebBrain VL 2 450M
ogDescription: >
  Un récit reproductible des données, de l'entraînement LoRA, de la validation, de l'export ONNX et du benchmark navigateur derrière le modèle visuel WebGPU 450M de WebBrain.
twitterTitle: >
  L'histoire du fine-tuning derrière WebBrain VL 2 450M
twitterDescription: >
  Modèle de base : presque zéro réussite stricte. Premier jeu de données : 30/100. Jeu de 50K : 36/100 en PyTorch et 44/100 dans le package WebGPU déployé.
keywords:
  - WebBrain VL 2 450M
  - LFM2.5-VL-450M
  - Liquid AI
  - fine-tuning
  - LoRA
  - browser screenshots
  - GUI dataset
  - WebGPU
  - ONNX
  - teacher distillation
tags:
  - WebBrain VL 2 450M
  - LFM2.5-VL-450M
  - Liquid AI
  - LoRA
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Le premier résultat de benchmark était assez mauvais pour être utile.** LFM2.5-VL-450M du commerce pouvait récupérer des fragments de l'état du navigateur, mais satisfaisait rarement le contrat exact en six sections pour les captures d'écran de WebBrain. Nous avons gardé le modèle petit et changé les données. Une première série d'entraînement bâtie autour d'un objectif de 20K a produit 16,646 exemples acceptés. Une seconde série a étendu le corpus à exactement 50,000 captures d'écran et ciblé les échecs restants. Le résultat déployé réussit désormais 44 des mêmes 100 cas retenus — et tourne dans le navigateur via WebGPU.
---

## Pourquoi partir de LFM2.5-VL-450M ?

La façon évidente d'améliorer la qualité visuelle est d'utiliser un modèle plus grand. Pour le repli local de WebBrain, cette réponse est incomplète. Le modèle doit se télécharger dans une extension, cohabiter avec la charge principale du navigateur, garder les captures d'écran sur l'appareil et fonctionner sur les implémentations WebGPU grand public.

[LFM2.5-VL-450M de Liquid AI](https://huggingface.co/LiquidAI/LFM2.5-VL-450M) nous a offert un point de départ utile : un checkpoint multimodal réellement petit, une architecture exportable pour l'inférence dans le navigateur, et une famille de modèles conçue pour être adaptée. Le checkpoint brut n'était pas déjà bon sur notre contrat de réponse particulier. C'était cela, l'expérience.

La cible était délibérément étroite. Étant donné un viewport de navigateur de 1280×720, produire six sections pour un agent d'automatisation du navigateur :

1. objectif de la page et tâche en cours ;
2. texte visible exact ;
3. contrôles et champs d'action exploitables ;
4. signaux d'état, de sélection, de chargement ou de validation ;
5. obstacles tels que modales, couches de consentement et défis de sécurité ;
6. inconnues, texte illisible et incertitude.

L'objectif n'était pas d'apprendre à un modèle de 450M toute la vision par ordinateur. C'était de le rendre bien meilleur sur cet unique appel de production.

## La barrière d'évaluation inchangée

Nous avons figé une suite de 100 cas avant de sélectionner le checkpoint final. Elle couvre les écrans d'authentification, les résultats de recherche, le paiement, la validation, les modales, les messages toast, les états de chargement, les bannières de consentement, les tableaux de bord, les graphiques, les tableaux, l'e-mail, les kanban, les calendriers, les cartes, les photos, l'OCR multilingue, l'occlusion, les défis de sécurité et la calibration de l'incertitude.

La [suite est publique sur GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision). Les images d'entraînement et de validation ont été vérifiées pour tout recouvrement exact et perceptif avec ces 100 cas. Le benchmark n'a été exécuté qu'après la sélection du checkpoint ; il n'a pas servi de perte d'entraînement ni d'oracle d'arrêt anticipé.

Cette séparation compte. Sans elle, « 44/100 » pourrait simplement signifier que le modèle a mémorisé notre test de release.

## Première série : un objectif de 20K, 16,646 exemples acceptés

Le premier corpus était prévu comme un jeu de données GUI de navigateur d'environ 20K. Les vérifications de licence, la déduplication, la validation structurelle et la revue des étiquettes ont laissé **16,646 lignes acceptées** :

| Source | Lignes acceptées | Rôle |
| --- | ---: | --- |
| HuggingFaceM4/WebSight | 9,561 | Mises en page de pages web variées et texte |
| Farama Foundation MiniWoB++ | 4,592 | Tâches et contrôles de navigateur compacts |
| docling-project/ScreenParse | 2,493 | Analyse d'écran et structure GUI |
| **Total** | **16,646** | Premier corpus d'entraînement figé |

Chaque capture d'écran était associée au prompt système de production de WebBrain et à une réponse d'enseignant en six sections. La réponse comptait autant que l'image : un modèle peut reconnaître un écran de connexion et quand même échouer sur WebBrain s'il invente des étiquettes, omet des obstacles ou ignore les sections requises.

Ce premier fine-tuning LoRA a fait passer le résultat de la lignée de release de **0/100 réussites strictes et 4.17% de rubrique moyenne** à **30/100 et 70.06%** sous le même chemin d'évaluation PyTorch/Transformers. Ce n'était pas prêt pour la production, mais cela prouvait que la petite base avait une capacité spécifique à la tâche considérable.

## Seconde série : garder les lignes utiles, cibler les échecs

Le corpus de 50K n'a pas jeté la première série. Il a conservé les 16,646 exemples vérifiés et ajouté **33,354 captures GUI de navigateur ciblées**, produisant exactement 50,000 lignes uniques :

| Composant | Lignes |
| --- | ---: |
| Corpus vérifié de la première série | 16,646 |
| Corpus synthétique ciblé de GUI de navigateur | 33,354 |
| **Total** | **50,000** |

« Synthétique » ici ne veut pas dire qu'un générateur d'images a peint des sites web approximatifs. Nous avons généré des interfaces de navigateur HTML/CSS contrôlées et les avons rendues en captures d'écran dans un vrai navigateur. Cela nous a donné une connaissance exacte des étiquettes, états, obstacles, contrôles désactivés, superpositions, contrastes et chaînes multilingues présents dans chaque scène.

Le mélange ciblé s'est concentré sur les modes d'échec exposés par la première série : 8,000 exemples d'OCR multilingue, 4,500 formulaires, 3,500 états de modales et de consentement, 3,500 tableaux, 2,500 scènes d'authentification, 2,500 états de chargement, 2,500 tableaux de bord, 2,500 calendriers, 1,500 exemples d'occlusion et de contraste, plus des observations générales de navigateur.

Les étiquettes d'enseignant ont été générées principalement par `qwen/qwen3.6-35b-a3b`, avec 366 étiquettes acceptées issues d'une variante locale Q4. Les filtres structurels et d'ancrage ont rejeté les sorties malformées, mais les étiquettes d'enseignant peuvent encore contenir des erreurs d'OCR ou des hallucinations ; la fiche du dataset le dit explicitement.

La répartition finale contient **46,879 lignes d'entraînement et 3,121 lignes de validation**, groupées par tâche/site et dédupliquées par identité d'image.

Le [dataset de 50K est publié sur Hugging Face](https://huggingface.co/datasets/webbrain-one/webbrain-vl-2-450M-dataset), avec la provenance au niveau des lignes, les métadonnées de répartition, les identifiants des enseignants et les contrôles de fuite documentés dans sa fiche de dataset.

## Entraîner moins d'un pour cent du modèle

La seconde série a utilisé un fine-tuning LoRA supervisé sur une RTX 4090 avec 24 GB de VRAM :

| Réglage | Valeur |
| --- | --- |
| Checkpoint de base | LiquidAI/LFM2.5-VL-450M |
| Paramètres totaux | 452,847,616 |
| Paramètres LoRA entraînables | 4,128,768, environ 0.91% |
| Configuration LoRA | rank 16, alpha 32, dropout 0.05 |
| Taille de lot effective | 16 |
| Précision | BF16 |
| Durée d'entraînement | un epoch, 2,929 pas |
| VRAM crête | 23,272 MiB |

La perte de validation a continué de s'améliorer jusqu'au bout. L'évaluateur déterministe post-entraînement a mesuré 0.326301 au pas 2,500 et 0.324976 au pas 2,929 ; nous avons donc sélectionné le checkpoint final plutôt que de nous arrêter tôt.

Seul l'adaptateur est petit. Une fois fusionné, le modèle publié reste de la même classe de 453M paramètres que sa base ; ajouter des exemples d'entraînement change les poids, pas le nombre de paramètres.

## Ce qui a changé au fil des deux séries

La comparaison de lignée la plus propre utilise le même évaluateur PyTorch/Transformers :

| Checkpoint | Exemples d'entraînement | Réussites strictes | Rubrique moyenne | Erreurs |
| --- | ---: | ---: | ---: | ---: |
| LFM2.5-VL-450M du commerce | 0 | 0/100 | 4.17% | 0 |
| WebBrain V1 | 16,646 | 30/100 | 70.06% | 0 |
| **WebBrain V2** | **50,000** | **36/100** | **74.99%** | **0** |

La première série de données a produit le gain spectaculaire. La seconde a produit une amélioration plus petite mais réelle sur la même suite retenue : six réussites complètes supplémentaires et 4.93 points de rubrique moyenne. C'est une courbe de fine-tuning classique. Une fois qu'un petit modèle apprend la tâche large et la grammaire de sortie, plus de données améliorent surtout les cas limites difficiles plutôt que de recréer le premier bond.

Le [benchmark des petits modèles](/blog/tiny-vision-models-qwen38-reference/) précédent rapportait le checkpoint 450M brut à 1/100 et 21.6% via MLX. C'est un stack d'inférence et de décodage différent de la ligne PyTorch de la lignée de release ci-dessus, alors nous ne soustrayons pas un nombre de l'autre. Les deux mesures racontent la même histoire pratique : le modèle non ajusté était bien en dessous des checkpoints spécifiques au navigateur.

## Le résultat déployé en WebGPU

La réussite de l'entraînement ne suffit pas si l'export navigateur s'effondre. Nous avons fusionné l'adaptateur, exporté le modèle en ONNX, gardé les embeddings et l'encodeur visuel en FP16 pour préserver les petits textes et les détails GUI, et quantifié le décodeur fusionné en Q4 symétrique.

Le package déployé a réussi un vrai test de fumée Transformers.js/WebGPU et a produit ce résultat de la barrière de release :

| Déploiement | Réussites strictes | Rubrique moyenne | Complétion en six sections | Erreurs |
| --- | ---: | ---: | ---: | ---: |
| WebBrain V2, PyTorch | 36/100 | 74.99% | — | 0 |
| **WebBrain V2, ONNX Q4/FP16** | **44/100** | **76.24%** | **87/100** | **0** |

![Résultats de réussites strictes pour webbrain-vl-2, trois tailles de Qwen 3.5, gemma4-e4b et lfm-2.5-vl-1.6b](/assets/browser-vision-benchmark-strict-passes.png)

*La ligne WebGPU déployée est présentée à côté des mêmes résultats du benchmark des modèles compacts utilisés dans notre comparaison élargie.*

La quantification ne promet normalement pas une qualité supérieure. La génération autorégressive peut se décaler selon le format numérique, les kernels du runtime et le comportement de décodage, et sur cette suite ces décalages ont justement franchi davantage de seuils stricts. Nous publions les deux lignes plutôt que de faire semblant qu'un runtime est une propriété universelle du checkpoint.

Le [modèle fusionné](https://huggingface.co/webbrain-one/webbrain-vl-2-450M) et le [package ONNX prêt pour WebGPU](https://huggingface.co/webbrain-one/webbrain-vl-2-450M-onnx) sont tous deux disponibles sur Hugging Face.

## Un spécialiste 450M face à des modèles bien plus gros

Le modèle de 450M ajusté a fait quelque chose que sa taille brute ne laissait pas prévoir. Son résultat déployé de 44/100 se situe dans la même bande de réussites strictes que Qwen 3.5 2B à 39/100 et Gemma 4 E4B à 41/100. Qwen et Gemma conservent des scores de rubrique moyenne plus élevés, donc l'affirmation juste est une parité spécifique à la tâche, pas une supériorité universelle.

![Nuage de points performance contre paramètres pour webbrain-vl-2, Qwen 3.5, gemma4-e4b et lfm-2.5-vl-1.6b](/assets/browser-vision-model-size.png)

*Avec les paramètres en X et les réussites strictes en Y, le modèle 450M spécialisé navigateur se détache en haut à gauche. Gemma E4B est représenté dans sa classe effective de 4B.*

Le résultat face à LFM2.5-VL-3B est plus spectaculaire. L'exécution 3B sous MLX a marqué 0/100 réussites strictes et une moyenne de 7.76% parce qu'elle ignorait à répétition le contrat numéroté en six sections. WebBrain V2 a suivi ce contrat bien plus fiablement et a marqué 44/100 malgré environ sept fois moins de paramètres.

Cela ne prouve **pas** que 450M est un modèle visuel généralement plus fort que LFM 3B. Cela prouve quelque chose de plus utile pour l'ingénierie produit : sous le prompt d'observation du navigateur et le correcteur exacts de WebBrain, le petit spécialiste est bien plus efficace que le gros checkpoint du commerce.

Bravo à Liquid AI. Un fine-tuning ne peut révéler que la capacité et l'adaptabilité qui existent dans le socle. LFM2.5-VL-450M nous en a donné assez des deux pour construire un spécialiste navigateur utile sans transformer l'extension en appareil d'inférence de plusieurs gigaoctets.

## Une pile WebBrain bien moins coûteuse

WebBrain peut séparer la planification et la vision au lieu de payer une API multimodale à chaque tour :

1. Exécuter la boucle principale texte-et-outils via un planneur hébergé économique comme [Poolside Laguna S 2.1 sur OpenRouter](/blog/poolside-laguna-s-openrouter-planner-benchmark/).
2. Router la minorité d'appels qui ont réellement besoin de pixels vers WebBrain VL 2 450M en local via WebGPU.
3. Continuer de recouper les observations à fort impact avec le DOM, l'accessibilité et l'état natif du navigateur.

L'économie est attrayante. Notre replay enregistré du planneur Laguna S à haut raisonnement sur 100 cas rapportait **$0.0227**, tandis qu'un replay séparé du planneur GPT-5.6 Luna Pro sur 100 cas rapportait **$0.228**, environ dix fois plus. Ces exécutions utilisaient des révisions différentes du benchmark et ne doivent pas être traitées comme une comparaison de facturation contrôlée, mais elles montrent l'échelle du niveau de budget disponible. Les prix et le comportement de cache d'OpenRouter peuvent aussi changer.

Le côté vision local n'ajoute aucune facture distante de tokens d'image après le téléchargement du modèle. Cela rend plausible d'exécuter WebBrain avec une API économique uniquement texte et un repli privé de captures d'écran en local, à un coût de planneur observé environ un ordre de grandeur plus bas qu'une route hébergée déjà économique comme Luna, sans renoncer entièrement à la récupération visuelle.

Si vous pouvez exécuter un modèle multimodal local puissant ou préférez une API de vision de pointe, ce restent d'excellentes options. L'enjeu est qu'elles ne sont plus la seule manière cohérente de donner des yeux à un agent de navigateur.

## Ce que l'expérience nous a appris

Plus de paramètres constituent un prior général puissant. De meilleures données constituent un prior spécifique au produit puissant.

Le modèle de 450M du commerce n'était pas assez bon pour le contrat de captures d'écran de WebBrain. Les 16,646 premiers exemples acceptés lui ont appris la tâche. Le corpus de 50K a élargi les états navigateur difficiles et a de nouveau amélioré le résultat retenu. L'export ONNX a préservé — et dans cette exécution de release légèrement amélioré — le comportement dans le runtime que les utilisateurs exécuteront réellement.

C'est là la puissance du fine-tuning : ne pas rendre 450M universellement égal à 4B, mais rendre 450M remarquablement bon au job précis dont votre système a besoin.

Tags : #WebBrain #LFM25VL #LiquidAI #FineTuning #LoRA #WebGPU #ONNX #BrowserVision #LocalAI #TeacherDistillation
