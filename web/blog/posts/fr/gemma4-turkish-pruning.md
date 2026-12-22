---
title: >
  Élaguer Gemma 4 26B-A4B pour le faire tourner sur des petits GPU
slug: gemma4-turkish-pruning
sortOrder: 30
date: 2026-05-19
readTime: 4 min read
description: >
  Une exécution pratique d'élagage d'experts de Gemma 4 26B-A4B : supprimer les experts à faible activation pour les charges turc+anglais, puis récupérer la qualité avec une courte cure LoRA.
excerpt: >
  Hooks de routeur + télémétrie d'activation des experts + suppression chirurgicale de la longue traîne + courte cure LoRA. Premiers essais : 128→101 experts/couche, 26B→21B paramètres, ~11 GB en GGUF 4 bits, avec une fluidité turque et des performances en code solides.
cardTitle: >
  Élagage de Gemma 4 26B-A4B pour petits GPU : turc d'abord, chirurgie MoE agnostique de la langue
titleTag: >
  Élagage de Gemma 4 26B-A4B pour les petits GPU : turc d'abord, agnostique de la langue - Blog WebBrain
ogTitle: >
  Élagage de Gemma 4 26B-A4B pour les petits GPU
ogDescription: >
  128→101 experts/couche, 26B→21B paramètres, ~11 GB GGUF 4 bits. Hooks de routeur + suppression des experts de la longue traîne + courte cure LoRA.
twitterTitle: >
  Élagage de Gemma 4 26B-A4B pour les petits GPU
twitterDescription: >
  PoC turc d'abord, méthode agnostique de la langue : télémétrie des routeurs, élagage chirurgical des experts, courte récupération LoRA.
keywords:
  - Gemma 4
  - MoE pruning
  - expert pruning
  - Turkish LLM
  - GGUF
  - IQ4_XS
  - LoRA
  - small GPU
  - WebBrain
tags:
  - Gemma 4
  - MoE pruning
  - Turkish LLM
  - GGUF
html: true
lede: >
  J'élague le Gemma 4 26B-A4B de Google pour un déploiement turc + anglais. La preuve de concept est turc d'abord, mais la méthode est agnostique de la langue : mesurer quels experts sont réellement utilisés, supprimer la longue traîne, puis appliquer une courte cure LoRA pour récupérer des coupes.
---

## Pourquoi cela fonctionne sur les modèles MoE

Les modèles MoE développent une spécialisation implicite. En pratique, les experts de Gemma 4 se séparent discrètement selon les écritures et les motifs : caractères CJK, cyrillique, devanagari, écriture arabe, hangul, et plus. Pour les charges turc + anglais, un sous-ensemble significatif d'experts s'active à peine.

## Méthode

- Accrochez des hooks aux routeurs et collectez des statistiques d'activation par expert sur des données turc + code + maths + web.
- Élaguez chirurgicalement les experts peu utiles de la longue traîne au niveau des couches.
- Exécutez une courte cure LoRA sur des données d'instructions en turc pour que le modèle s'adapte au jeu d'experts réduit.

## Premiers résultats

<div class="callout">
<ul>
        <li><strong>128 → 101</strong> experts par couche</li>
        <li><strong>26B → 21B</strong> paramètres (~<strong>21%</strong> de moins)</li>
        <li>Taille du GGUF 4 bits : ~<strong>11 GB</strong></li>
        <li>Tient sur les GPU <strong>24 GB</strong> ; possible sur <strong>12 GB</strong> avec <strong>IQ4_XS</strong></li>
        <li>La fluidité en turc + le code + la culture générale restent solides dans les tests pratiques</li>
      </ul>
</div>

## Pourquoi élaguer + soigner plutôt que réentraîner ou un simple fine-tuning ?

**Le préentraînage depuis zéro** prend des mois et de gros budgets, et jette la valeur du préentraînage de Gemma. **Le fine-tuning seul** conserve le modèle complet et lourd. **Élaguer + soigner** préserve la base précieuse et supprime ce que ce déploiement n'utilise pas.

## Pourquoi cela compte pour la suite

Même si la VRAM devient moins chère, nous voudrons toujours des petits modèles spécialisés fonctionnant en parallèle (planificateur, vision, codeur). L'élagage est le bon outil opérationnel : partir d'une base solide et ne garder que ce qui sert la tâche.

Lien du modèle : [huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf](https://huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf)

Étiquettes : #LLM #MoE #Pruning
