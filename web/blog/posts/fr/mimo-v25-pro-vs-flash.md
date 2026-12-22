---
title: >
  Xiaomi MiMo V2.5 Pro vs "V2.5 Flash" : WebBrain devrait-il ajouter les deux ?
slug: mimo-v25-pro-vs-flash
sortOrder: 60
date: 2026-04-30
readTime: 6 min read
description: >
  Notes de recherche sur le MiMo V2.5 Pro de Xiaomi et le palier de type V2.5/Flash : pourquoi ces modèles multimodaux semblent prometteurs pour WebBrain par rapport aux alternatives text-only, et comment ils s'intègrent dans notre politique de routage aux côtés de Qwen 3.6.
excerpt: >
  Notes de recherche sur la série MiMo V2.5 nouvellement publiée par Xiaomi et sur pourquoi un routage multimodal de type Pro+Flash peut surpasser les stacks text-only pour les charges de travail d'agents de navigation, tandis que Qwen 3.6 reste en tête en rapport qualité-prix sur de nombreuses tâches de pur texte.
titleTag: >
  Xiaomi MiMo V2.5 Pro vs "V2.5 Flash" : WebBrain devrait-il ajouter les deux ? - Blog WebBrain
ogTitle: >
  Xiaomi MiMo V2.5 Pro vs Flash pour WebBrain — notes de recherche
ogDescription: >
  Multimodaux par conception, contexte long, benchmarks constructeur solides. Nous esquissons une politique de routage qui utilise MiMo Pro pour le raisonnement difficile, MiMo Flash pour le débit courant, et Qwen 3.6 comme ancre text-only.
twitterTitle: >
  Xiaomi MiMo V2.5 Pro vs Flash pour WebBrain
twitterDescription: >
  Pourquoi le MiMo omni-modal de Xiaomi semble un candidat sérieux pour le routage d'agents de navigation, et là où il ne détrône pas Qwen 3.6.
keywords:
  - Xiaomi MiMo
  - MiMo V2.5 Pro
  - MiMo V2.5 Flash
  - multimodal model routing
  - browser agent
  - WebBrain
  - Qwen 3.6
  - DeepSeek-V4
  - MiniMax M2.7
  - Nemotron-3-Nano-Omni
  - OpenRouter
  - model routing
tags:
  - Xiaomi MiMo
  - MiMo V2.5 Pro
  - MiMo V2.5 Flash
  - Qwen 3.6
html: true
lede: >
  Réponse courte : oui, ce sont des candidats sérieux. Ils allient un raisonnement puissant à une entrée multimodale, exactement là où les modèles text-only peuvent faire goulot d'étranglement pour un agent de navigation. Réponse longue : lisez la suite pour l'esquisse de la politique de routage, puis consultez notre [suivi empirique](/blog/vision-shootout-round-3) pour voir ce qui s'est réellement vérifié.
---

## D'abord, un point sur le nommage

Les fiches de modèles ouverts officielles de Xiaomi sont **MiMo-V2.5-Pro** et **MiMo-V2.5**. Dans les écosystèmes d'API, on désigne souvent un palier moins cher comme « flash », et les comparaisons s'écrivent fréquemment `mimo-v2.5-pro` vs `mimo-v2.5-flash`. Pour ce billet, « V2.5 Flash » désigne l'expérience plus rapide/moins chère du palier V2.5, tandis que « Pro » est le palier phare de raisonnement.

## Pourquoi MiMo intéresse WebBrain

- **Multimodal par conception.** Xiaomi positionne MiMo-V2.5 comme nativement omni-modal (image / vidéo / audio / texte), ce qui correspond mieux à la boucle de navigation riche en captures d'écran de WebBrain qu'un modèle text-only encapsulé dans un sous-appel de vision séparé.
- **Travail d'agent en contexte long.** Les deux paliers sont publiés avec des affirmations allant jusqu'à 1M de contexte, utile pour les longues traces d'outils et les buffers de rejeu.
- **Posture de benchmark solide.** Les propres tableaux de Xiaomi montrent Pro très compétitif face à DeepSeek-V4-Pro/Flash et Kimi-K2 sur les tâches de raisonnement et de type agent.

## Instantanés publics de benchmarks (tels que rapportés par Xiaomi)

En utilisant les tableaux de publication publics de Xiaomi pour MiMo V2.5, le palier Pro affiche des résultats de premier plan sur les suites maths/code/raisonnement et se situe généralement dans la même classe que DeepSeek-V4-Pro et Kimi-K2 sur de nombreux tests riches en raisonnement. Le palier V2.5 non-Pro reste derrière Pro mais se place dans une bonne bande d'efficacité pour le travail d'agent courant.

- **Maths de type AIME + raisonnement scientifique de type GPQA.** Pro est rapporté dans le groupe de tête parmi les modèles ouverts de pointe.
- **Benchmarks de code (LiveCodeBench / tranches de type SWE).** Pro est assez compétitif pour être un choix primaire réaliste pour les tours de codage difficiles.
- **Benchmarks agentiques / d'outils.** Xiaomi rapporte des gains dans les scénarios d'agents, ce qui compte plus pour WebBrain que les purs scores de chat en un tour.

**Avertissement important :** ce sont des chiffres communiqués par le constructeur. Traitez-les comme un signal de priorisation, pas comme une vérité définitive, tant que le harnais d'évaluation de WebBrain n'a pas confirmé le comportement. Nous avons désormais lancé un tel test — voir le [round 3 du duel de vision](/blog/vision-shootout-round-3) — et le tableau est plus nuancé que ne le laissent penser les benchmarks à la une.

## Pro vs palier de type Flash dans le routage pratique

| Charge de travail | Choix par défaut | Pourquoi |
| --- | --- | --- |
| Correctifs multi-étapes complexes, refactorisations d'architecture, planification difficile | MiMo V2.5 Pro | Plus de marge pour le raisonnement à long horizon et les trajectoires d'outils. |
| Tours de codage courants, inspections d'UI, gros débit d'agents | MiMo V2.5 (palier « flash ») | Meilleur profil coût / latence tout en conservant la capacité multimodale. |
| Transformations text-only en un tour | Qwen 3.6 27B / 35B-A3B | Reste d'un excellent rapport qualité-prix et fiablement fort pour de nombreuses tâches WebBrain. |

## Comment cela se compare à la base actuelle

L'enjeu n'est pas « le meilleur benchmark gagne ». Pour WebBrain, la meilleure question est : *quelle famille de modèles nous offre la meilleure fiabilité par dollar sur des flux de travail mixtes texte + vision ?*

Sous cet angle :

- **DeepSeek-V4-Pro / DeepSeek-V4-Flash.** Raisonnement textuel très puissant, mais moins adapté quand la compréhension ancrée sur les captures d'écran est de premier ordre. WebBrain a souvent besoin d'un ancrage visuel direct, pas seulement d'une abstraction textuelle.
- **MiniMax M2.7.** Convaincant sur le raisonnement textuel pur et le débit en contexte long, mais pas le meilleur choix quand il nous faut un ancrage multimodal robuste et reproductible dans les boucles de navigation.
- **Qwen 3.6 27B and 35B-A3B.** Restent les ancres au meilleur rapport qualité-prix et doivent rester le choix par défaut pour de nombreuses routes dominées par le texte. Le 35B-A3B reste aussi notre choix pour le sous-appel de vision dédié, selon le [round 2](/blog/vision-shootout-round-2).
- **Nemotron-3-Nano-Omni.** Pas mauvais du tout ; bon fallback multimodal économique qui mérite de rester dans la matrice d'évaluation — bien que l'anglais uniquement constitue un plafond infranchissable pour les utilisateurs multilingues.

<div class="callout">
<strong>Recommandation :</strong> Ajoutez MiMo V2.5 Pro et MiMo V2.5 comme fournisseurs opt-in derrière les flags de routage de modèles. Si l'inférence locale est trop lourde pour votre budget matériel, faites-les d'abord tourner via <a href="https://openrouter.ai" target="_blank" rel="noopener">OpenRouter</a>, puis décidez de l'auto-hébergement. N'en faites pas encore le sous-appel de vision par défaut — voir le <a href="/blog/vision-shootout-round-3">round 3</a> pour comprendre pourquoi.
</div>

## Plan d'évaluation WebBrain suggéré

- Lancez un benchmark mixte de 50 tâches : extraction visuelle, planification de chemins de clic, remplissage de formulaires et récupération à partir d'états d'UI ambigus.
- Suivez : réussite des tâches, retries, actions hallucinées, efficacité des appels d'outils et coût normalisé par token.
- Politique de routage : palier « flash » pour la première passe, escalade automatique vers Pro quand l'incertitude ou les retries dépassent le seuil.
- Selon la conclusion du round 3 : quand MiMo est dans la boucle, surveillez de près le comportement du §6 (« Inconnues ») — à faible quantification, le signal d'incertitude calibrée s'effondre, ce qui viderait de son sens l'escalade sur incertitude.

Si ces résultats tiennent sur une charge de travail plus large, MiMo pourrait devenir le meilleur ajout multimodal à la stack actuelle dominée par Qwen. Le billet de suivi est le premier point de données sur leur tenue.
