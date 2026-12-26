---
title: >
  WebBrain Compass Tiny v2 : petit modèle, routage d'outils plus précis
slug: webbrain-compass-v2
sortOrder: -283
date: 2026-09-10
readTime: 2 min read
description: >
  Découvrez WebBrain Compass Tiny v2, notre modèle de routage d'outils basé sur MiniCPM5-2B. Comparez ses résultats BF16 fusionnés avec ceux de 11 autres modèles, dont des modèles de référence plus grands.
excerpt: >
  Construit sur MiniCPM5-2B, Compass Tiny v2 atteint 16 actions exactes et 41 correspondances de famille d'outils sur 89 scénarios. Un pas prometteur vers l'intégration à WebBrain.
titleTag: >
  WebBrain Compass Tiny v2 : routage d'outils basé sur MiniCPM5 - Blog WebBrain
ogTitle: >
  Découvrez WebBrain Compass Tiny v2
ogDescription: >
  Un petit modèle spécialisé de routage d'outils : 16/89 actions exactes et 41/89 correspondances de famille d'outils dans notre benchmark de routage Compact.
author: Emre Sokullu
authorUrl: https://emresokullu.com
keywords:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
  - tool calling
  - browser agent benchmark
  - local AI
tags:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
html: true
lede: >
  **Découvrez WebBrain Compass Tiny v2**, notre nouveau petit modèle pour choisir les outils du navigateur WebBrain et leurs arguments. Construit sur MiniCPM5-2B, il montre une amélioration substantielle du routage par rapport à sa base. Nous prévoyons de l'intégrer bientôt à WebBrain, sous réserve de validation à l'exécution et de contrôles de publication.
---

## Une amélioration ciblée

Compass Tiny v2 est un fine-tuning LoRA de [MiniCPM5-2B d'OpenBMB](https://huggingface.co/openbmb/MiniCPM5-2B), d'environ 2.6B paramètres. Nous l'avons entraîné pendant une époque sur 7 311 exemples vérifiés, dont 213 réservés à la validation. Son rôle est le routage spécialisé d'outils, non le remplacement d'un planificateur généraliste.

Par rapport à la base testée séparément, le modèle BF16 fusionné passe de **9 à 16 actions exactes** et de **21 à 41 correspondances de famille d'outils**. La couverture des appels structurés recule de 96 à 94 sur 100.

## Une comparaison, tous les modèles

Triés par action exacte stricte, puis par correspondance souple. Les modèles Qwen plus grands sont inclus comme points de référence. Les deux colonnes de barres utilisent la même échelle de 0 à 89.

<figure class="compass-comparison" aria-labelledby="compass-chart-caption">
<style>
.compass-comparison { margin: 24px 0; }
.compass-comparison .chart-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: 10px; }
.compass-comparison .chart-scroll:focus-visible { outline: 2px solid var(--accent2); outline-offset: 4px; }
.compass-comparison table { min-width: 900px; margin: 0; font-variant-numeric: tabular-nums; }
.compass-comparison th, .compass-comparison td { vertical-align: middle; padding: 12px 10px; }
.compass-comparison thead th { text-transform: none; line-height: 1.4; font-size: 12px; }
.compass-comparison tbody th { color: var(--text); font-size: 13px; font-weight: 500; text-transform: none; background: transparent; min-width: 208px; }
.compass-comparison tbody tr:last-child > * { border-bottom: 0; }
.compass-comparison td { font-size: 13px; white-space: nowrap; }
.compass-comparison .compass > * { background: color-mix(in srgb, var(--accent) 14%, transparent); }
.compass-comparison .compass th { font-weight: 750; border-left: 3px solid var(--accent2); }
.compass-comparison .base th { border-left: 3px solid var(--text-dim); }
.compass-comparison small { display: block; font-size: 11px; font-weight: 400; color: var(--text-dim); margin-top: 3px; }
.compass-comparison .denom { color: var(--text-dim); font-weight: 400; }
.compass-comparison .score { position: relative; display: block; width: 150px; height: 28px; background: var(--tint-soft-2); }
.compass-comparison .score i { display: block; position: absolute; inset: 0 auto 0 0; background: color-mix(in srgb, var(--accent2) 30%, transparent); border-right: 2px solid var(--accent2); }
.compass-comparison .score.loose i { background: color-mix(in srgb, #249ca3 24%, transparent); border-color: #249ca3; }
.compass-comparison .score b { position: relative; display: block; padding: 3px 8px; color: var(--text); font-weight: 600; }
.compass-comparison figcaption { color: var(--text-dim); font-size: 12px; line-height: 1.6; margin-top: 12px; }
@media (min-width: 1140px) { .compass-comparison { width: 1060px; margin-left: calc((100% - 1060px) / 2); } }
</style>
<div class="chart-scroll" role="region" tabindex="0" aria-label="Graphique de comparaison des modèles ; faites défiler horizontalement pour voir toutes les colonnes">
<table>
<thead><tr><th scope="col">Modèle</th><th scope="col">Paramètres</th><th scope="col">Appels structurés</th><th scope="col">Action exacte stricte</th><th scope="col">Correspondance souple de famille d'outils</th><th scope="col">Taux souple</th></tr></thead>
<tbody>
<tr><th scope="row">Qwen3.8-27B</th><td>27B</td><td>99<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:19.1011%"></i><b>17<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:43.8202%"></i><b>39<span class="denom"> / 89</span></b></span></td><td>43.8%</td></tr>
<tr class="compass"><th scope="row">WebBrain Compass Tiny v2<small>BF16 fusionné · nouveau</small></th><td>~2.6B</td><td>94<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:46.0674%"></i><b>41<span class="denom"> / 89</span></b></span></td><td>46.1%</td></tr>
<tr><th scope="row">Qwen3.5-4B</th><td>4B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:40.4494%"></i><b>36<span class="denom"> / 89</span></b></span></td><td>40.4%</td></tr>
<tr><th scope="row">Gemma 4 E4B</th><td>7.5B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:48.3146%"></i><b>43<span class="denom"> / 89</span></b></span></td><td>48.3%</td></tr>
<tr><th scope="row">Qwen3.6-35B-A3B</th><td>35B A3B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">Nanbeige4.2-3B</th><td>4.2B déclaré</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:14.6067%"></i><b>13<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:41.5730%"></i><b>37<span class="denom"> / 89</span></b></span></td><td>41.6%</td></tr>
<tr><th scope="row">Gemma 4 12B QAT</th><td>12B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:13.4831%"></i><b>12<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
<tr><th scope="row">Qwen3.5-2B</th><td>2B</td><td>92<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:12.3596%"></i><b>11<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:31.4607%"></i><b>28<span class="denom"> / 89</span></b></span></td><td>31.5%</td></tr>
<tr class="base"><th scope="row">MiniCPM5-2B base<small>la base de Compass Tiny v2</small></th><td>~2.6B</td><td>96<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:10.1124%"></i><b>9<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:23.5955%"></i><b>21<span class="denom"> / 89</span></b></span></td><td>23.6%</td></tr>
<tr><th scope="row">Gemma 4 E2B</th><td>4.6B</td><td>74<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:8.9888%"></i><b>8<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:50.5618%"></i><b>45<span class="denom"> / 89</span></b></span></td><td>50.6%</td></tr>
<tr><th scope="row">WebBrain Compass Tiny v1</th><td>2.6B</td><td>81<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">LFM2.5-2.6B base</th><td>2.6B</td><td>80<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
</tbody>
</table>
</div>
<figcaption id="compass-chart-caption">100 invites au premier tour ; 89 scénarios de prochaine action notés. Strict exige l'outil et les arguments de référence. Souple crédite aussi les correspondances par nom seul et la prose terminale équivalente. Les appels structurés mesurent le format, non l'exactitude. Les barres indiquent des comptes, non la réussite des tâches du navigateur exécutées. Sur les écrans étroits, faites défiler le graphique latéralement.</figcaption>
</figure>

Compass Tiny v2 reste à une correspondance exacte de Qwen3.8-27B et en devance de deux en famille d'outils dans ces exécutions — un résultat prometteur avec environ un dixième du nombre de paramètres, non une revendication de capacité générale de niveau 27B.

## Et ensuite

La [préversion de recherche BF16](https://huggingface.co/webbrain-one/webbrain-compass-tiny-v2) est privée sur Hugging Face. Les travaux de compatibilité ONNX sont en cours ; l'intégration est planifiée, non livrée. Les contrôles à l'exécution et l'habilitation des licences des données d'entraînement restent des prérequis.

Les résultats combinent notre [comparaison précédente](/blog/compact-tool-routing-models-compared), l'exécution de base MiniCPM5 distincte de l'auteur et [l'exécution BF16 fusionnée et les résultats enregistrés](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/webbrain-compass-v2-bf16-20260910.md) de Compass Tiny v2. Les backends et la précision diffèrent ; ce n'est pas une comparaison de vitesse contrôlée. Les actions du navigateur n'ont pas été exécutées. Compass Tiny v2 a conservé une réponse XML mal formée et n'a pas atteint notre objectif précédent de correspondance souple relative à l'adaptateur (41 contre 43), il reste donc expérimental.

Tags: #WebBrain #CompassTinyV2 #MiniCPM5 #ToolCalling #LocalAI
