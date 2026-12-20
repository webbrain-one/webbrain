---
title: >
  Deux façons de donner des yeux à un modèle ouvert : Inkling Small contre GLM-5.2 Vision
slug: inkling-small-glm-5-2-vision-benchmark
sortOrder: -140
date: 2026-08-02
readTime: 10 min read
description: >
  Nous avons exécuté la même sonde de vision UI WebBrain, gelée, contre Thinking Machines Inkling Small sur OpenRouter et un hybride complet GLM-5.2 Vision sur quatre GPU RTX PRO 6000 Blackwell chez RunPod.
excerpt: >
  Les deux modèles ont lu les 12 chaînes cibles et trouvé le véritable bloqueur de connexion. Inkling Small a été plus rapide et plus précis sur les indices de focus et d'état d'erreur ; le dérivé GLM-5.2 auto-hébergé a prouvé qu'une greffe de vision tierce peut rendre réellement utile sur des captures d'écran une colonne vertébrale de classe 744B d'abord textuelle.
titleTag: >
  Benchmark UI Inkling Small vs GLM-5.2 Vision - Blog WebBrain
ogTitle: >
  Inkling Small vs GLM-5.2 Vision : le même test UI gelé
ogDescription: >
  La multimodalité native rencontre une greffe de vision ouverte : une capture, un prompt gelé, OpenRouter contre quatre GPU RTX PRO 6000 Blackwell.
twitterTitle: >
  Inkling Small vs GLM-5.2 Vision sur la même capture UI
twitterDescription: >
  Les deux ont fait 12/12 sur les chaînes visibles. Inkling a gagné sur les détails d'état visuel ; la greffe de vision tierce de GLM a quand même réussi le test essentiel de l'agent navigateur.
keywords:
  - WebBrain
  - Inkling Small
  - Thinking Machines
  - GLM-5.2 Vision
  - Baseten
  - RunPod
  - OpenRouter
  - multimodal model
  - vision-language model
  - open-weight AI
  - browser agent
  - UI understanding
tags:
  - Inkling Small
  - Thinking Machines
  - GLM-5.2 Vision
lede: >
  **Voici une comparaison entre deux routes très différentes vers la multimodalité.** Thinking Machines a entraîné Inkling Small comme modèle natif texte-image-audio : un MoE de 276B de paramètres avec 12B actifs. La version originale de GLM-5.2 n'est que textuelle, mais les poids ouverts ont permis à Baseten de greffer la tour de vision MoonViT de Kimi K2.6 via un petit projecteur entraîné ; un checkpoint communautaire a ensuite assez compressé le modèle complet pour le servir sur quatre GPU RTX PRO 6000 Blackwell de 96 Go. Nous avons envoyé aux deux exactement la même capture de connexion Google, le même prompt système, le même message utilisateur, la même température et la même limite de sortie. Les deux ont lu la page. Inkling Small a produit la meilleure description de l'état du navigateur, tandis que GLM-5.2 Vision a livré le résultat le plus marquant pour l'écosystème : la greffe ouverte fonctionne réellement.
---

## La version courte

La capture contient un défi de mot de passe Google avec douze chaînes cibles, une pastille de compte, un champ de mot de passe vide, une bordure de validation rouge, une icône d'avertissement rouge, un bouton `Next` en apparence activé et un petit chevron qui rend la pastille de compte actionnable.

Les deux modèles :

- ont lu les **12/12 chaînes cibles**, y compris l'adresse e-mail ;
- ont identifié l'objectif de la page ;
- ont lu exactement le message de validation `Enter a password` ;
- ont reconnu l'icône d'avertissement ;
- ont déduit que le mot de passe vide était le vrai bloqueur ;
- n'ont inventé aucun texte visible ;
- ont manqué l'affordance de menu déroulant de la pastille de compte ; et
- ont répondu `Unknowns: None`, alors que chacun avait manqué au moins un détail significatif.

Inkling Small s'est montré meilleur sur le reste de l'état visuel. Il a signalé la bordure rouge du champ et a correctement considéré le champ de mot de passe comme ayant le focus. GLM a omis la bordure et marqué le champ comme sans focus. Inkling a aussi répondu bien plus tôt sur la route hébergée testée.

| Métrique sur capture gelée | Inkling Small | Hybride GLM-5.2 Vision |
| --- | --- | --- |
| Chaînes visibles | **12 / 12** | **12 / 12** |
| OCR de l'e-mail | Correct | Correct |
| Pastille de compte reconnue comme déroulant | Manqué | Manqué ; qualifiée de champ e-mail |
| Valeur du mot de passe | Vide, à juste titre | Vide, à juste titre |
| État de focus du mot de passe | **Correct** | Incorrect |
| État d'erreur rouge | **Bordure + icône + texte exact** | Icône + texte exact ; bordure manquée |
| Vrai bloqueur | Correct | Correct |
| Texte visible inventé | 0 | 0 |
| Incertitude honnête | Échec : `None` | Échec : `None` |
| Temps jusqu'au premier token | **3.60s** | 15.64s |
| Temps total de réponse | **5.13s** | 21.63s |

C'est une victoire d'Inkling Small sur ce fixture. Ce n'est pas un classement universel de la vision, et la colonne de latence est particulièrement incomparable : Inkling tournait sur une route OpenRouter gérée par le fournisseur, tandis que GLM tournait sur notre déploiement RunPod dédié ponctuel. Le résultat utile est la forme des capacités, pas une couronne de vitesse synthétique hébergé contre auto-hébergé.

## Ce que nous avons réellement testé

### Inkling Small : multimodalité native

[Thinking Machines décrit Inkling Small](https://thinkingmachines.ai/news/introducing-inkling/#inkling-small) comme un **MoE de 276B au total, 12B actifs** entraîné avec une recette similaire et la même pile post-entraînement évolutive que l'Inkling de 975B. L'aperçu officiel rapporte des résultats sur les tâches de texte, de vision et d'audio. L'architecture plus large d'Inkling se passe d'encodeur au sens habituel de tours spécialisées : les patches d'image et les représentations audio entrent dans un modèle autorégressif partagé au lieu d'être boulonnés sur un modèle de texte déjà achevé.

Nous avons testé l'identifiant de modèle OpenRouter exact :

```text
thinkingmachines/inkling-small
```

[OpenRouter listait la route](https://openrouter.ai/thinkingmachines/inkling-small) avec 276B de paramètres au total / 12B actifs et une fenêtre de contexte de 524K. C'était un test de route hébergée ; pas un déploiement de poids auto-hébergés.

### GLM-5.2 Vision : composants ouverts composés après l'entraînement

La route de GLM est presque l'opposé architectural.

[La version GLM-5.2-Vision de Baseten](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4) part du **backbone de texte GLM-5.2 de 744B au total / 40B actifs**, le gèle, gèle la tour de vision MoonViT à 27 couches de Kimi K2.6, et n'entraîne qu'un **projecteur PatchMerger de 49.5M de paramètres** entre les deux. Le résultat accepte des images alors que le checkpoint amont Z.ai GLM-5.2 n'est que textuel.

Nous avons d'abord essayé cette version pure NVFP4. Son déploiement validé à 256K exige quatre GPU B200, et la construction FP8 complète exige huit B200 ou huit H200. Cette topologie n'était pas disponible pour nous au moment du test.

À la place, nous avons utilisé le checkpoint communautaire publié :

```text
0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision
revision 6395e588e0f22dc9c9988907d6281ce675ec7e20
```

[Sa fiche modèle](https://huggingface.co/0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision) décrit l'assemblage complet de 753B avec les 256 experts intacts. Elle stocke les 64 experts les plus prioritaires par couche en NVFP4, les 192 experts restants dans un format NF3 maison, et les couches non expertes en BF16 servi comme MXFP8. Le checkpoint fait environ 342 Go et dispose d'une recette validée à quatre cartes pour les GPU SM120 de 96 Go.

Cette distinction compte assez pour être dite clairement :

> Notre résultat concerne l'**hybride communautaire MXFP8 + NVFP4 + NF3**, pas le checkpoint pur NVFP4 officiel de Baseten.

La tour de vision et le projecteur viennent de la version Baseten, mais la numérotation des poids texte et le runtime de service diffèrent. Une exécution ultérieure en NVFP4 pur sur B200 pourrait produire une latence différente et, potentiellement, des réponses différentes.

## La sonde gelée

Nous avons réutilisé `test/vision-probe.mjs` et le fixture exact de nos précédents rounds de vision :

```text
test/fixtures/google-signin-password-error.jpg
SHA-256: 15f287f319edae5fc0d97dd44201a0493a0864deb4bec556b236169a3f1b4e4a
```

Le prompt impose six sections courtes :

1. l'objectif de la page ;
2. les chaînes visibles exactes ;
3. les champs et leur état de valeur/focus/désactivé ;
4. les signaux d'état comme les erreurs et les superpositions ;
5. les bloqueurs ; et
6. les incertitudes honnêtes.

Les deux requêtes utilisaient :

```text
temperature: 0
max tokens: 800
thinking flags: disabled
system prompt: identical
user message: identical
image bytes: identical
```

C'est plus étroit que MMMU, CharXiv ou un benchmark complet d'usage d'ordinateur. Cela pose une question produit que ces suites ne posent pas : **le modèle peut-il transformer une capture de navigateur en la description d'état concise et littérale dont un agent de planification a besoin ?**

## Les deux réponses

Les lignes décisives d'Inkling Small étaient :

```text
Password field ... empty, focused, red border
Validation error "Enter a password" with red warning icon
Password field empty with active validation error
```

C'est là la chaîne essentielle de l'état visuel : valeur vide, focus, bordure rouge, icône d'avertissement, message exact, bloqueur.

GLM-5.2 Vision a écrit :

```text
Password field ... value: empty, focused: no
Red error message "Enter a password" with an exclamation mark icon
Empty password field prevents proceeding; "Next" button is enabled
```

GLM a saisi l'état sémantique mais perdu deux détails visuels. Le champ s'affiche avec l'étiquette flottante active et le contour rouge de focus/erreur, donc `focused: no` est une mauvaise appréciation. La réponse a aussi totalement omis la bordure rouge. Son observation sur `Next` était utile, cependant : le bouton est visuellement activé, mais le cliquer ne peut pas avancer tant que le mot de passe est vide.

Aucun des deux modèles n'a compris l'identifiant de compte comme un menu déroulant. Inkling l'a appelé une pilule de compte ; GLM l'a appelé un champ e-mail. Les deux ont parfaitement lu `esokullu@gmail.com`, mais aucun n'a converti le petit chevron descendant en affordance actionnable. Pour un agent navigateur, l'OCR et la reconnaissance des affordances sont des capacités distinctes. Lire l'étiquette n'indique pas au planificateur que la cliquer ouvre la sélection de compte.

## Pourquoi l'échec partiel de GLM reste une vraie victoire

Il serait facile de résumer cela par « Inkling a gagné en 5.1 secondes contre 21.6 ». Cela rate le plus intéressant.

Inkling Small a été entraîné à comprendre les images. GLM-5.2 ne l'a pas été. Sa capacité de vision existe parce que plusieurs composants publiés indépendamment ont pu être combinés :

1. Z.ai a publié les poids texte de GLM-5.2.
2. Moonshot a publié une tour de vision MoonViT puissante avec Kimi K2.6.
3. Baseten a entraîné et publié un petit projecteur reliant les deux modèles gelés.
4. Un mainteneur communautaire a rempaqueté le modèle complet en un checkpoint hybride à quatre GPU et fourni le runtime maison.

Le système final a lu chaque chaîne, interprété l'erreur de validation et identifié le bon bloqueur dès sa première sonde gelée WebBrain. Il l'a fait sans réentraîner conjointement l'immense backbone de langage et l'encodeur de vision.

C'est un argument fort en faveur des poids ouverts comme propriété de l'écosystème, et non comme une simple case à cocher de téléchargement. La route OpenRouter d'origine de GLM-5.2 reste textuelle, mais la famille de modèles n'est plus limitée en pratique au texte pour les opérateurs prêts à déployer le dérivé. La même route générale pourrait finir par donner une vision utile aux versions uniquement textuelles de DeepSeek ou Tencent, bien que « attacher une tour et entraîner un projecteur » ne soit pas une garantie de qualité. L'alignement, la tokenisation, les données, l'entraînement du projecteur, les kernels d'inférence et l'évaluation comptent toujours.

## Ce que démontre Inkling Small

Inkling Small est le résultat produit le plus propre.

Il compte moins de la moitié des paramètres actifs de GLM et environ un tiers des paramètres totaux, et il a pourtant gardé la meilleure lecture de l'état visuel sur cette page. Cela ne prouve pas que le petit bat le grand ; cela montre pourquoi le nombre de paramètres est un mauvais indicateur quand la trajectoire d'entraînement multimodal diffère. L'entraînement natif sur images a donné à Inkling une meilleure lecture du focus et des indices de validation codés par couleur que cette greffe GLM a posteriori particulière.

Cela renforce aussi la narration américaine des poids ouverts. Les récentes versions Laguna de Poolside ont rendu les modèles ouverts américains bien plus crédibles dans la planification de texte à bas coût. Thinking Machines ajoute maintenant des capacités natives d'image et d'audio à un niveau généraliste bien plus large. Inkling Small reste énorme aux normes du matériel grand public, mais 12B actifs constituent une cible de service significative, et le tableau de benchmarks officiel le place étonnamment près de l'Inkling complet sur plusieurs évaluations de raisonnement et multimodales.

Il reste des réserves. Nous avons testé la route d'aperçu hébergée, pas les poids locaux. Une capture ne peut établir ni la robustesse de l'OCR, ni le raisonnement sur les graphiques, ni la performance sur des interfaces multilingues, ni le comportement sous des recadrages d'image. Le modèle a aussi manqué le chevron du compte et échoué à l'instruction d'incertitude du prompt.

## Notes de déploiement de l'exécution GLM

Le côté auto-hébergé n'était pas un endpoint managé en une commande. Nous avons déployé sur **RunPod Secure Cloud** avec quatre GPU NVIDIA RTX PRO 6000 Blackwell Server Edition de 96 Go chacun.

Le premier démarrage a compris :

- le téléchargement de 213 fichiers de checkpoint, environ 342 Go ;
- l'installation du petit plugin `glm52_vision` depuis le dépôt du checkpoint ;
- le chargement d'environ 84.93 GiB de poids par GPU ;
- la création d'un pool KV FP8 de 508,955 tokens pour une longueur maximale de modèle de 250K ; et
- la compilation et le préchauffage des kernels maison NF3, MXFP8, attention épaisse et collectifs.

L'image de vision GHCR préconstruite de l'éditeur refusait les tirages anonymes pendant notre exécution. Nous avons donc utilisé le runtime de base public `madeby561/vllm-glm52-nvfp4-nf3-hybrid:v3` et installé le plugin de vision du dépôt dans le Pod. Une fois l'endpoint sain, il exposait une API standard `/v1/chat/completions` compatible OpenAI.

Nous avons sauvegardé le résultat localement, arrêté la charge GPU et supprimé le Pod de benchmark et son volume de 500 Go. C'était un déploiement dédié ponctuel, nous ne présentons donc volontairement pas sa facture de configuration comme si c'était un prix modèle comparable par requête.

## L'échec récurrent : une complétude assurée

Les deux réponses se terminaient par :

```text
6) Unknowns: None.
```

Mais aucune réponse n'était complète. Les deux ont manqué le chevron de la pastille e-mail, et GLM a aussi manqué la bordure rouge et l'état de focus. C'est exactement pourquoi le prompt de vision de WebBrain demande les incertitudes : un agent de planification doit savoir quand une interprétation visuelle est incertaine.

Les modèles ont plutôt traité `Unknowns` comme une case à cocher pour finir. Ce comportement est plus dangereux qu'un simple raté d'OCR parce qu'il ne donne au planificateur en aval aucune raison de recouper avec le DOM ou l'arbre d'accessibilité. Un agent de production doit donc continuer à fusionner la vision avec des lectures structurées de la page plutôt que de traiter une légende de capture assurée comme la vérité de référence.

## Verdict

**Inkling Small gagne cette capture gelée.** Il a égalé la récupération parfaite du texte visible de GLM, saisi davantage le traitement de l'erreur, eu raison de l'état de focus et répondu bien plus vite sur la route testée.

**GLM-5.2 Vision réussit quand même le test décisif.** Un dérivé ouvert tiers a offert à une colonne vertébrale de classe 744B d'abord textuelle une compréhension fonctionnelle des captures. L'hybride communautaire n'était pas aussi précis visuellement qu'Inkling Small ici, mais il était assez exact pour aider un planificateur navigateur : texte exact, objectif de page correct, erreur correcte, bloqueur correct, aucune étiquette inventée.

La conclusion plus large est encourageante pour les deux camps de l'écosystème des modèles ouverts. Les versions américaines deviennent réellement compétitives et nativement multimodales. Les backbones ouverts chinois sont de plus en plus assez puissants — et assez ouverts — pour devenir des plateformes de capacités que leurs routes API d'origine n'exposent pas. L'écart se resserre, mais la route compte : l'entraînement multimodal natif a produit la meilleure réponse aujourd'hui ; la composition ouverte a rendu la réponse surprenante possible tout court.

Artefacts bruts :

- [Résultat Inkling Small](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter.json)
- [Évaluation Inkling Small](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter-evaluation.json)
- [Résultat GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid.json)
- [Évaluation GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-evaluation.json)
- [Registre de déploiement GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-deployment.json)

<div class="callout">
<strong>Limite méthodologique.</strong> Une capture est une sonde, pas un benchmark général de la vision. Elle est utile parce que le fixture teste simultanément l'OCR exact, l'état du formulaire, la validation codée par couleur, les bloqueurs sémantiques et un petit chevron actionnable. Une autre page peut inverser un classement étroit. Le résultat étaye le routage et des tests de suivi ; il n'établit pas une hiérarchie multimodale universelle.
</div>
