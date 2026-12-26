---
title: >
  EXL3 est le meilleur format de quantization pour l'IA locale en ce moment — surtout sur Blackwell lite
slug: exl3-sparkinfer-blackwell-lite
sortOrder: 10
date: 2026-08-11
readTime: 6 min read
description: >
  EXL3 (le format trellis de turboderp, dérivé de QTIP) est la meilleure quantization bas-bit pour l'IA locale sur le matériel Blackwell lite. Il tourne désormais ~3x plus vite via SparkInfer, le fork de vLLM — y compris sur des nombres impairs de GPU et sur DGX Spark.
excerpt: >
  EXL3 conserve plus de qualité par bit que GGUF ou EXL2, se convertit à bas coût, et ses GEMM trellis s'accordent parfaitement au matériel Blackwell sm_120/sm_121. SparkInfer (fork de vLLM) l'a intégré nativement et nous obtenons ~3x le débit d'ExLlamaV3 — avec un parallélisme tensor/expert cohérent même sur des nombres impairs de cartes.
cardTitle: >
  EXL3 est le meilleur schéma de quantization pour l'IA locale en ce moment
titleTag: >
  EXL3 est le meilleur format de quantization pour l'IA locale en ce moment — surtout sur Blackwell lite - Blog WebBrain
ogTitle: >
  EXL3 est le meilleur schéma de quantization pour l'IA locale en ce moment
ogDescription: >
  Quantization trellis dérivée de QTIP, native dans le fork SparkInfer de vLLM : ~3x le débit d'ExLlamaV3, bpw fractionnaires, TP sur nombre impair de cartes, support DGX Spark. Plus les fiches de modèles EXL3 de turboderp.
twitterTitle: >
  EXL3 est le meilleur schéma de quantization pour l'IA locale en ce moment
twitterDescription: >
  SparkInfer + EXL3 = ~3x la vitesse d'ExLlamaV3 sur Blackwell lite (DGX Spark / 5090 / PRO 4000 / 5000 / 6000). Fonctionne avec des nombres impairs de cartes. trellis > tout le reste en bas bpw.
keywords:
  - EXL3
  - quantization
  - SparkInfer
  - vLLM
  - ExLlamaV3
  - Blackwell
  - DGX Spark
  - RTX 5090
  - trellis
  - QTIP
  - local LLM
  - MoE
  - tensor parallel
tags:
  - EXL3
  - SparkInfer
  - ExLlamaV3
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  Cela fait quelques mois que nous faisons tourner des modèles locaux de toutes les façons possibles — GGUF, EXL2, NVFP4, quantizations IQ, ce que vous voulez — et le verdict s'impose : EXL3 de turboderp est le meilleur schéma de quantization pour l'IA locale en ce moment, et l'écart est le plus grand sur le matériel Blackwell lite (DGX Spark, RTX 5090, RTX PRO 4000/5000/6000). Ce qui a changé récemment, c'est qu'il n'est plus enfermé dans un seul moteur : SparkInfer, le fork de vLLM, l'a intégré nativement et affiche désormais les checkpoints EXL3 à peu près 3x le débit que nous obtenions sur ExLlamaV3.
---

## Pourquoi EXL3 écrase tout le reste aux bas débits

EXL3 est une variante allégée de **QTIP** de Cornell RelaxML. Là où les i-quants de GGUF et EXL2 utilisent des astuces d'arrondi par bloc, EXL3 encode des vecteurs de poids de grande dimension dans des *structures de trellis optimales à bouclage arrière (tail-biting)* à l'aide de codebooks procéduraux et d'un kernel Viterbi fusionné. Concrètement, cela signifie deux choses :

1. **Plus de qualité par bit.** À 3–4 bpw, EXL3 garde les modèles cohérents là où les formats plus anciens commencent à se désagréger. Le dépôt de turboderp propose un Llama-3.1-70B-EXL3 cohérent à **1.6 bpw** — avec une tête à 3 bpw et un cache de 4096 tokens, ce sont les 70B complets sous 16 Go de VRAM.
2. **Débits fractionnaires.** `convert.py -b 4.25` — vous visez un débit qui remplit vos cartes exactement. Fini le « 4 bits, il manque 2 Go ; 5 bits, ça ne rentre pas ».

L'économie de la conversion fait aussi beaucoup dans l'histoire. Le README compare avec **AQLM** : quantizer un 70B avec AQLM prenait ~720 GPU-heures sur un A100 (environ $850 à l'époque). EXL3 calcule les Hessiens à la volée avec le kernel Viterbi fusionné et fait toute la conversion en **une seule étape** — quelques minutes pour les petits modèles, quelques heures pour les 70B et plus, sur un seul RTX 4090. C'est pourquoi le format possède réellement une bibliothèque de modèles pré-quantizés au lieu de deux ou trois dépôts vitrine.

Contrairement à EXL2 (qui avait renommé les tensors pour les faire entrer dans un monde en forme de Llama), EXL3 conserve la structure de fichiers HF d'origine, ce qui est précisément ce qui a permis de l'intégrer dans un vrai moteur de serving.

## SparkInfer : EXL3 est sorti du bac à sable mono-utilisateur d'ExLlama

ExLlamaV3 lui-même a reçu un énorme gain de vitesse cette année — les kernels v1.0.0 ont à peu près doublé le débit (Qwen3.6-27B : 29 → 50 tok/s, Qwen3.5-0.8B : 268 → 444 tok/s). Avec le support des brouillons DFlash, il atteint 140+ tok/s sur un seul RTX PRO 6000 sur des traces agentiques/code.

Mais ExLlama est une bibliothèque mono-processus — mauvaise concurrence, gênant pour le serving. C'est là que l'intégration SparkInfer compte. **SparkInfer est un fork de vLLM natif Blackwell** (venu du Local Inference Lab / de la communauté Bittensor) avec son propre jeu de kernels CUDA ("B12X"). Il cible exactement la famille Blackwell grand public/edge — `sm_120` (série RTX 50) et `sm_121` (DGX Spark), explicitement *pas* le datacenter. Et son backend EXL3 Trellis ([vLLM PR #139](https://github.com/local-inference-lab/vllm/pull/139) + [SparkInfer PR #49](https://github.com/local-inference-lab/b12x/pull/49)) charge les checkpoints EXL3 natifs — y compris les charges MoE GLM/DeepSeek découpées par rang — **sans repaquetage ni requantification**. Il suffit de lancer avec `--quantization exl3`.

Le résultat, depuis notre machine (4x RTX PRO 6000, TP4, CUDA 13.2, décodage spéculatif MTP) :

<div class="callout">
<ul>
        <li><strong>GLM-5.2 EXL3 à 3.0–3.5 bpw</strong> — ~48.9 tok/s en flux unique sur les premières intégrations, <strong>121 tok/s en flux unique avec MTP3</strong> sur la release actuelle de SparkInfer, 297 tok/s en C4, 436 tok/s agrégés en C8</li>
        <li>Prefill 8K : ~3,200–3,700 tok/s</li>
        <li>Contexte de 251K tokens avec KV en fp8/NVFP4 sur quatre cartes, le KV restant bien plus petit qu'un build GGUF du même modèle</li>
</ul>
</div>

C'est à peu près **3x** le débit soutenu que nous obtenions des mêmes checkpoints EXL3 sous ExLlamaV3. Les gains viennent des kernels natifs Blackwell eux-mêmes — SparkInfer revendique +86% de décodage face à llama.cpp sur un RTX 5090 (512 tok/s en contexte 128 sur Qwen3.6-35B-A3B) — plus le batching de niveau vLLM par-dessus un format qui n'était auparavant que mono-flux.

## Blackwell lite est la maison naturelle d'EXL3

« Blackwell lite », c'est la famille sm_120/sm_121 — les GPU qui sont sur votre bureau plutôt que dans un rack :

- **RTX 5090** (32 Go) — le roi du décodage en contexte 128 ; SparkInfer y a mesuré 512 tok/s
- **RTX PRO 4000 / 5000 / 6000 Blackwell** — stations de 40/96 Go ; la PRO 6000 est le point idéal pour des modèles de classe DGX à la maison, sans le bruit du DGX
- **DGX Spark (GB10)** — 128 Go de mémoire unifiée, sm_121. EXL3 est ce qui fait que les modèles MoE de niveau DeepSeek tiennent vraiment dessus : le build DeepSeek V4 Flash EXL3 alimente un MoE 284B entièrement résident avec 262K tokens sur un *seul* Spark (~38–49 tok/s, ~1,055 tok/s de prefill)

Les GPU datacenter musclés importent à peine ici — ce sont exactement les machines où la qualité par bit du format se traduit en « ça tient ou ça ne tient pas ».

## Les nombres impairs de cartes fonctionnent enfin

Le tensor parallel de vLLM standard exige que les head counts du modèle se divisent exactement par le nombre de GPU, et `--tensor-parallel-size 3` n'est pas pris en charge sur beaucoup de modèles. Les découpages flexibles tensor- et expert-parallel d'ExLlamaV3 géraient les configurations impaires dès le premier jour (placement par couche et par expert avec des limites de parallélisme par couche), et SparkInfer hérite de cette flexibilité avec le scheduler de vLLM par-dessus.

Notre boîtier 3 GPU (5090 + deux PRO 4000 — oui, vraiment) tourne sans accroc. Il existe des journaux publics montrant **GLM-5.2 (753B) servi en TP=3 sur trois DGX Sparks** à 15–16 tok/s de décodage avec 215K de contexte — une taille de modèle tout simplement hors de portée de toute configuration à nombre pair qu'on pourrait s'offrir. Les cartes de tailles mélangées fonctionnent aussi, puisque les checkpoints EXL3 découpés par rang se moquent de la VRAM uniforme ; on parallélise les experts et les canaux, pas les pools mémoire.

## Les fiches de modèles de turboderp valent un clic

Le [compte Hugging Face](https://huggingface.co/turboderp) de turboderp héberge désormais **148 modèles**, avec une [collection de modèles EXL3](https://hf.co/collections/turboderp/exl3-models) maintenue. Les fiches y sont remarquablement bonnes : chacune documente les variantes de bpw, les options de cache KV et quel runtime les a réellement testées. Les meilleurs du moment :

| Modèle | Pourquoi c'est intéressant |
|---|---|
| [Qwen3.6-27B-exl3](https://huggingface.co/turboderp/Qwen3.6-27B-exl3) | Le cheval de bataille de la communauté (~574 téléchargements). À 4.15 bpw, il est turbo-chargé par le décodage spéculatif DFlash — 177+ tok/s sur des traces de code, une seule PRO 6000. |
| [DeepSeek-V4-Flash-0731-exl3](https://huggingface.co/turboderp/DeepSeek-V4-Flash-0731-exl3) | 284B / 216 experts à ~3 bpw. Tient sur un DGX Spark ; la fiche inclut les profils Spark. |
| [Laguna-XS-2.1-exl3](https://huggingface.co/turboderp/Laguna-XS-2.1-exl3) | Le petit modèle de réflexion bien fait — ce que nous exécutons sur le chemin local de WebBrain pour des tâches agentiques bon marché. |
| [Laguna-S-2.1-exl3](https://huggingface.co/turboderp/Laguna-S-2.1-exl3) | Frère du précédent, plus de capacité par VRAM. |
| [gpt-oss-120b-exl3](https://huggingface.co/turboderp/gpt-oss-120b-exl3) | Le MoE ouvert d'OpenAI, ~3 bpw ; 120B dans la plage de dizaines de GB. |
| [Mistral-Small-4-119B-2603-exl3](https://huggingface.co/turboderp/Mistral-Small-4-119B-2603-exl3) | Même catégorie de poids, d'autres compromis ; bon pour les rigs 3×24GB. |
| [Muse-Glimmer-30B-exl3](https://huggingface.co/turboderp/Muse-Glimmer-30B-exl3) / variante assistant | Tout neuf (quelques heures) — le modèle créatif de 30B en EXL3 natif. |
| [IQuest-Coder-V1-40B-Instruct-exl3](https://huggingface.co/turboderp/IQuest-Coder-V1-40B-Instruct-exl3) | Spécialisé code ; excellente qualité de code à ~2.5–3 bpw par GB. |

## Comment le faire tourner concrètement

- **Un utilisateur, un GPU :** restez sur ExLlamaV3 + [TabbyAPI](https://github.com/theroyallab/tabbyAPI/) — installez, pointez vers un dossier de modèle, c'est fini.
- **Serving / multi-utilisateur / multi-GPU :** utilisez le fork SparkInfer de vLLM. Attendez-vous à une compilation depuis les sources (CUDA 13.x pour Blackwell), puis `--quantization exl3`, réglez `--tensor-parallel-size` sur votre nombre de cartes (l'impair va très bien), ajoutez `--kv-cache-dtype fp8` sur les stations ou NVFP4 sur GB10.
- **DGX Spark :** suivez une recette épinglée (par exemple [celle de DeepSeek V4 Flash + SparkInfer](https://github.com/0xSero/deepseek-v4-flash-0731-spark-sparkinfer)) — le chemin d'attention sm_121 et le chargement EXL3 sont pré-câblés, et les réglages du cache KV comptent plus que sur x86.

## En résumé

GGUF reste le choix par défaut sûr si vous avez besoin de portabilité CPU/Apple/AMD, et NVFP4 a sa place sur le Blackwell de datacenter. Mais si vous possédez la machine, que les cartes sont NVIDIA et que la **qualité par bit par dollar** vous importe, EXL3 est le format et Blackwell lite + SparkInfer est la pile du moment. ~3x face à ExLlamaV3 sur les mêmes fichiers, une vraie concurrence de serving, les nombres impairs de cartes bienvenus, et une bibliothèque maison de modèles déjà convertis. C'est la meilleure configuration d'IA locale que je connaisse aujourd'hui.
