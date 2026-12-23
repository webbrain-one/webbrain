---
title: >
  Liquid LFM3-VL-2B contre WebBrain Compass VLD : un benchmark le jour du lancement
slug: lfm3-vl-2b-vs-webbrain-compass-vld
sortOrder: -420
date: 2026-10-28
readTime: 8 min read
description: >
  Le soir même où LFM3 est sorti, nous avons confronté le nouveau LFM3-VL-2B de Liquid à WebBrain Compass VLD Tiny v5, notre fine-tune de MiniCPM-V-4.7-1B, sur 4,857 tâches BenchKit par modèle. LFM3 remporte six des neuf suites.
excerpt: >
  LFM3-VL-2B bat Compass VLD Tiny v5 sur six des neuf suites générales de vision et de texte, fait match nul sur trois et n'en perd aucune. Compass reste le seul des deux à être aussi un modèle de décision. Prochaine étape : un VLD basé sur LFM3.
titleTag: >
  LFM3-VL-2B contre WebBrain Compass VLD Tiny v5 - Blog WebBrain
ogTitle: >
  Liquid LFM3-VL-2B contre WebBrain Compass VLD : un benchmark le jour du lancement
ogDescription: >
  Mêmes tâches, même build llama.cpp, même GPU loué. LFM3-VL-2B gagne six des neuf suites BenchKit contre notre Compass basée sur MiniCPM. Compass garde un atout : c'est aussi un modèle de décision.
twitterTitle: >
  LFM3-VL-2B contre WebBrain Compass VLD Tiny v5
twitterDescription: >
  4,857 tâches BenchKit par modèle le jour du lancement. LFM3 gagne sur la vision et le texte ; Compass intègre toujours les décisions dans le même modèle. Nous construirons ensuite un VLD basé sur LFM3.
keywords:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
  - MiniCPM-V-4.7-1B
  - BenchKit
  - vision language model
  - decision model
  - llama.cpp
  - RunPod
tags:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  **Liquid a publié LFM3 le 27 octobre, et le soir même nous avons confronté LFM3-VL-2B à WebBrain Compass VLD Tiny v5, le petit modèle embarqué qui fait partie de WebBrain.** Mêmes tâches, même moteur, même GPU : 4,857 tâches BenchKit par modèle sur une RTX A4000 louée. Pour être francs, Compass perd : LFM3-VL-2B gagne six des neuf suites et Compass n'en gagne aucune. Compass reste le seul des deux à être aussi un modèle de décision, et c'est ce qui façonne la suite de nos travaux.
---

## Ce qu'est réellement Compass

WebBrain Compass VLD Tiny v5 n'est pas un modèle que nous avons entraîné de zéro. C'est notre fine-tune de [MiniCPM-V-4.7-1B d'OpenBMB](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B), entraîné en deux manches sur un seul RTX 5090, environ 20 heures au total :

- **Manche 1 :** une passe sur 344,139 échantillons : les captures d'écran de WebBrain elles-mêmes, le GUI grounding de MolmoPoint, les trajectoires WebChain et la release texte de Compass. LoRA (rang 64) sur toutes les couches linéaires du modèle de langue, le merger vision-langue entraîné entièrement, la tour de vision gelée.
- **Manche 2 :** 51,811 échantillons de plus, avec les données de décision d'état de page de d1, une part de texte plus importante et une rejouée des données visuelles.

Le résultat est un seul checkpoint pour trois métiers : la vision-langue (lire des captures d'écran, pointer des éléments), le texte et les appels d'outils, et les décisions (la tâche est-elle terminée, quelle option correspond à la page). C'est cela, le VLD du nom. La [fiche du modèle](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5) donne la recette complète.

## D'abord, les tailles

Les deux modèles n'ont pas la même taille et dépensent leurs paramètres à des endroits différents. Ces chiffres viennent directement des poids de chaque checkpoint :

| | Compass VLD Tiny v5 (MiniCPM-V-4.7-1B) | LFM3-VL-2B |
| --- | ---: | ---: |
| Paramètres totaux | 1.55B | 1.92B |
| Modèle de langue, couches | 498M | 1,467M |
| Modèle de langue, embeddings et tête de sortie | 508M | 262M |
| Codeur de vision | 522M | 164M |
| Projecteur vision-vers-langue | 26M | 25M |
| Conception du modèle de langue | style Qwen3.5-0.8B : 18 Gated DeltaNet + 6 couches d'attention | LFM3 : 13 convolutions courtes à porte, 5 couches d'attention à fenêtre glissante et 6 globales |

LFM3-VL-2B est environ un quart plus gros au total. Il place près de trois fois plus de paramètres dans ses couches de modèle de langue, alors que MiniCPM en met environ trois fois plus dans son codeur de vision. Gardez cela en tête plus bas : les suites riches en texte avantagent le gros modèle de langue, et le petit décode plus vite.

## Comment nous avons lancé les tests

- **Harnais :** [BenchKit](https://github.com/DogukanUrker/BenchKit) v0.2.1, sans interface, température 0, 300 secondes par tâche. Neuf suites : quatre de vision (MMVP, V* Bench, OCRBench, ChartQA) et cinq de texte (le set de sanity de BenchKit, IFEval, GSM8K, MMLU-Pro, BANKING77). ChartQA, GSM8K, MMLU-Pro et BANKING77 ont tourné sur des tranches fixes, et BenchKit répartit les tranches de vision entre les catégories.
- **Moteur :** le jour du lancement, aucune release de vLLM ni de SGLang ne pouvait servir LFM3-VL, et le support llama.cpp était une pull request ouverte, [#31252](https://github.com/ggml-org/llama.cpp/pull/31252). Nous avons compilé cette branche sur le pod ; elle a été fusionnée dans llama.cpp plus tard le même jour. Les deux modèles ont tourné sur cet unique build, poids BF16 avec codeurs de vision F16, 16 requêtes en vol. Nous avons converti Compass au format GGUF depuis ses poids fusionnés avec le convertisseur fourni par llama.cpp.
- **Réglages :** réflexion désactivée pour les deux. Compass n'a pas de mode réflexion et LFM3 l'active par défaut, nous l'avons donc coupé pour comparer des choses comparables. LFM3 a gardé la pénalité de répétition de 1.1 recommandée par Liquid ; Compass n'en utilise aucune.
- **Matériel :** un RTX A4000 16 GB sur le cloud communautaire de RunPod. La session complète a pris 121 minutes, compris deux compilations de llama.cpp, la conversion, le run de d1-2B plus bas et un peu de temps mort à la fin.
- **Un contrôle du portage :** les scores de LFM3 réflexion coupée tombent à environ un point de ceux de la propre fiche de modèle de Liquid : V* 79.6 contre 80.6, OCRBench 81.5 contre 82.2, ChartQA 82.0 contre 81.4. Le support llama.cpp pré-release se comporte bien.

Les deux modèles ont répondu à des tâches identiques, nous les comparons donc tâche par tâche. Le tableau donne l'écart apparié avec son intervalle à 95 %, et une suite ne compte comme victoire que si cet intervalle reste d'un seul côté de zéro.

## Résultats

<div class="bench-style">
<style>
.bench, .bench-fig { --m-lfm3: #8b83ff; --m-compass: #2dd4bf; --m-d1: #fbbf24; }
[data-theme="light"] .bench, [data-theme="light"] .bench-fig { --m-lfm3: #5b52e8; --m-compass: #0f766e; --m-d1: #a16207; }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; color: var(--text); }
.bench td.w-lfm3 { background: color-mix(in srgb, var(--m-lfm3) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-lfm3); }
.bench td.w-compass { background: color-mix(in srgb, var(--m-compass) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-compass); }
.bench td.w-d1 { background: color-mix(in srgb, var(--m-d1) 20%, transparent); box-shadow: inset 3px 0 0 var(--m-d1); }
.bench .pill { display: inline-block; padding: 1px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.lfm3 { color: var(--text); background: color-mix(in srgb, var(--m-lfm3) 26%, transparent); }
.bench .pill.compass { color: var(--text); background: color-mix(in srgb, var(--m-compass) 26%, transparent); }
.bench .pill.tie { color: var(--text-dim); background: var(--tint-medium); }
.bench-note { color: var(--text-dim); font-size: 13px; margin: -12px 0 24px; }
.bench-fig { margin: 28px 0 36px; }
.bench-fig h3 { margin-bottom: 6px; }
.bench-fig figcaption { color: var(--text-dim); font-size: 14px; line-height: 1.6; margin: 0 0 10px; }
.bench-legend { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 13px; color: var(--text-dim); margin: 0 0 8px; }
.bench-legend span { display: inline-flex; align-items: center; gap: 6px; }
.bench-legend i { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.bench-legend i.lfm3 { background: var(--m-lfm3); }
.bench-legend i.compass { background: var(--m-compass); }
.bench-legend i.d1 { background: var(--m-d1); }
.bench-legend i.tie { background: var(--text-dim); }
.bench-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: var(--radius); padding: 12px 8px 6px; background: var(--tint-soft-2); }
.bench-scroll svg { display: block; width: 100%; min-width: 600px; height: auto; }
.bench-fig svg text { font-family: inherit; }
.bench-fig .lab { fill: var(--text); font-size: 13px; }
.bench-fig .grp { fill: var(--text-dim); font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
.bench-fig .tick { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val.strong { fill: var(--text); font-weight: 700; }
.bench-fig .grid { stroke: var(--border); stroke-width: 1; }
.bench-fig .zero { stroke: var(--text-dim); stroke-width: 1.5; }
.bench-fig .conn { stroke: var(--text-dim); stroke-width: 1; opacity: .45; }
.bench-fig .f-lfm3 { fill: var(--m-lfm3); } .bench-fig .s-lfm3 { stroke: var(--m-lfm3); }
.bench-fig .f-compass { fill: var(--m-compass); } .bench-fig .s-compass { stroke: var(--m-compass); }
.bench-fig .f-d1 { fill: var(--m-d1); } .bench-fig .s-d1 { stroke: var(--m-d1); }
.bench-fig .f-tie { fill: var(--text-dim); } .bench-fig .s-tie { stroke: var(--text-dim); }
.bench-fig .ci { stroke-width: 2.5; stroke-linecap: round; }
.bench-fig .ci.soft { opacity: .5; }
</style>
</div>

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Suite</th><th class="num">Tâches</th><th class="num">LFM3-VL-2B</th><th class="num">Compass v5</th><th>Écart (intervalle à 95 %)</th><th>Verdict</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num">300</td><td class="num">75.3</td><td class="num">73.7</td><td>+1.7 (−3.8 to +7.2)</td><td><span class="pill tie">trop serré</span></td></tr>
<tr><td>V* Bench</td><td class="num">191</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td>+14.1 (+6.0 to +22.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>OCRBench</td><td class="num">1,000</td><td class="num win w-lfm3">81.5</td><td class="num">72.6</td><td>+8.9 (+6.1 to +11.7)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>ChartQA</td><td class="num">1,000</td><td class="num win w-lfm3">82.0</td><td class="num">65.6</td><td>+16.4 (+13.5 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>Sanity</td><td class="num">25</td><td class="num">64.0</td><td class="num">48.0</td><td>+16.0 (−8.5 to +40.5)</td><td><span class="pill tie">trop serré</span></td></tr>
<tr><td>IFEval</td><td class="num">541</td><td class="num win w-lfm3">69.5</td><td class="num">54.9</td><td>+14.6 (+9.9 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>GSM8K</td><td class="num">500</td><td class="num">68.2</td><td class="num">70.6</td><td>−2.4 (−7.4 to +2.6)</td><td><span class="pill tie">trop serré</span></td></tr>
<tr><td>MMLU-Pro</td><td class="num">300</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td>+23.7 (+17.1 to +30.2)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>BANKING77</td><td class="num">1,000</td><td class="num win w-lfm3">38.0</td><td class="num">31.6</td><td>+6.4 (+3.3 to +9.5)</td><td><span class="pill lfm3">LFM3</span></td></tr>
</tbody>
</table>
</div>

**LFM3-VL-2B gagne six des neuf suites, trois sont trop serrées pour trancher, et Compass n'en gagne aucune.** L'[annexe](#appendix-charts) reprend ces chiffres en graphiques.

**L'écart en vision est réel.** LFM3 devance V* Bench, qui interroge des détails fins dans des images haute résolution, de 14 points ; ChartQA de 16 ; OCRBench de 9. MMVP, des paires d'images qui diffèrent par un seul détail, fait match nul. Dans OCRBench, Compass décroche le plus sur les questions de documents (65.5 contre 80.0), l'extraction d'informations clés (64.5 contre 79.0) et les mathématiques manuscrites (46.0 contre 70.0). Il est devant sur le texte artistique (92.0 contre 84.0). Sur ChartQA, l'écart est le plus large sur les questions générées par machine (74.4 contre 94.2) et reste de 13 points sur les questions rédigées par des humains (56.8 contre 69.8).

**L'écart en texte suit les tailles des modèles de langue.** LFM3 devance IFEval de 14.6 points, MMLU-Pro de 23.7 et BANKING77 de 6.4. GSM8K fait exception : une égalité statistique, avec Compass légèrement devant à 70.6 contre 68.2.

**Deux effets du harnais jouent dans les deux sens.** BenchKit compte les deux comme des réponses fausses. LFM3 écrit de longues explications même réflexion coupée, environ 1,080 tokens par question MMLU-Pro, et 52 de ses 300 réponses ont dépassé la limite de 300 secondes. Compass, sans pénalité de répétition, est tombé dans des boucles de répétition que BenchKit a arrêtées : 60 fois sur IFEval et 24 fois sur GSM8K. Compass répond aussi très brièvement, 63 tokens par question MMLU-Pro en moyenne, ce qui explique en partie son score bas là-bas et en partie sa vitesse.

**Par token, Compass est le modèle le plus rapide.** Sur l'A4000, une requête à la fois, il décode 157 tokens par seconde contre 91 pour LFM3. Cela découle du modèle de langue plus petit, et sur la machine d'un utilisateur, cela compte : Compass répond à une requête de décision d'état de page en environ 0.94 seconde dans le navigateur sur un RTX 5090.

Nous avons laissé le mode réflexion de LFM3 désactivé. Liquid annonce des scores plus élevés avec ce mode activé (ChartQA 92.7, V* 86.4), au prix de beaucoup plus de tokens générés.

## Ce sont des benchmarks généraux, pas les tâches de WebBrain

Les suites de BenchKit testent la compétence générale en vision et en texte. Les métiers propres à WebBrain sont plus étroits : décider si une page montre une tâche terminée, pointer le bon élément, choisir le bon outil de navigateur. Compass a été réglé exactement pour cela, et sur nos propres évaluations il obtient 120 sur 126 au test d'état de page d1 avec zéro fausse complétion, et place 65.5 % de ses points à moins de 0.05 de la cible sur notre set de grounding visuel. Nous n'avons pas encore fait tourner LFM3-VL-2B sur ces tests, ce billet ne tranche donc pas quel modèle est meilleur à l'intérieur de WebBrain.

## Compass est aussi un modèle de décision

La plus grande différence tient à ce que fait chaque checkpoint. Compass est un VLD : le même modèle qui lit les captures d'écran et appelle les outils répond aussi aux questions de décision de WebBrain. Il note chaque option avec une passe de vérification oui/non plus une petite sonde au-dessus, le tout dans le navigateur.

Liquid sépare ces métiers. LFM3-VL-2B est le modèle de chat vision-langue, et les décisions viennent d'un checkpoint séparé, [d1-2B](https://huggingface.co/LiquidAI/d1-2B), construit sur le même backbone LFM3-VL-2B. Il renvoie des probabilités calibrées pour chaque option en une seule passe, sans générer de texte. Aujourd'hui, aucun modèle unique de Liquid ne fait les deux.

Nous avons aussi fait tourner d1-2B, via le endpoint de décision de llama.cpp (`/v1/systemone`, dont le support est encore en pull request [#31275](https://github.com/ggml-org/llama.cpp/pull/31275)), sur les quatre suites que BenchKit peut noter en mode décision. Les mêmes tâches que ci-dessus :

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Suite</th><th class="num">d1-2B (décision)</th><th class="num">LFM3-VL-2B (chat)</th><th class="num">Compass v5 (chat)</th><th class="num">Erreur de calibration</th><th class="num">Latence médiane</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num win w-d1">80.7</td><td class="num">75.3</td><td class="num">73.7</td><td class="num">0.045</td><td class="num">119 ms</td></tr>
<tr><td>V* Bench</td><td class="num win w-d1">82.7</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td class="num">0.073</td><td class="num">1,930 ms</td></tr>
<tr><td>MMLU-Pro</td><td class="num">32.0</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td class="num">0.048</td><td class="num">130 ms</td></tr>
<tr><td>BANKING77</td><td class="num win w-d1">86.6</td><td class="num">38.0</td><td class="num">31.6</td><td class="num">0.058</td><td class="num">186 ms</td></tr>
</tbody>
</table>
</div>

Le meilleur score de chaque ligne est mis en évidence. Sur V* Bench, d1-2B et LFM3-VL-2B sont dans l'intervalle à 95 % l'un de l'autre, donc les deux sont marqués.

Choisir parmi des options listées, c'est le métier pour lequel d1 est conçu, et cela se voit. Sur BANKING77, les modèles de chat doivent écrire exactement l'un des 77 noms d'intention, alors que d1 n'a qu'à en choisir un. Ses probabilités sont bien calibrées, et une décision prend 120 à 190 millisecondes sur l'A4000, environ 1.9 seconde sur les grandes images de V*. Il perd contre le LFM3 de chat sur MMLU-Pro, là où dérouler le raisonnement par écrit aide.

BenchKit ne peut pas mettre Compass en mode décision, parce que llama.cpp ne sert que les architectures de décision natives via ce endpoint. Les chiffres de décision de Compass viennent de notre propre test d1 ci-dessus.

## Ce que nous en retenons

LFM3-VL-2B est une base nettement plus forte que MiniCPM-V-4.7-1B en vision et texte généraux, pour environ un quart de paramètres en plus et à peu près 60 % de la vitesse de décodage. L'avantage de Compass est qu'il intègre déjà les décisions dans le même modèle, ce que la gamme de Liquid ne fait pas.

L'étape suivante est donc de fusionner les deux idées : **un VLD basé sur LFM3**, c'est-à-dire LFM3-VL-2B ajusté avec la recette de Compass (nos données de captures d'écran, la release texte de Compass et les données de décision d1). Nous allons nous pencher dessus, et si cela tient sur nos propres tests de décision, de grounding et de routage, et tourne assez vite dans le navigateur, nous prévoyons d'en faire le modèle embarqué par défaut de WebBrain une fois ajusté. Liquid publie déjà un build ONNX de LFM3-VL-2B, ce qui aide pour la voie WebGPU.

En attendant, LFM3-VL-2B fonctionne déjà dans WebBrain comme modèle local via llama.cpp.

## Annexe : graphiques

<figure class="bench-fig" id="chart-difference">
<h3>A. Écart par suite</h3>
<figcaption>LFM3-VL-2B moins Compass v5 en points, avec l'intervalle à 95 % de l'écart par tâche. À droite de zéro favorise LFM3. Une suite est une victoire seulement si son intervalle reste d'un seul côté de zéro.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="tie"></i>Trop serré pour trancher</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 392" role="img" aria-label="LFM3-VL-2B minus Compass v5 per suite, with 95% intervals" xmlns="http://www.w3.org/2000/svg"><title>LFM3-VL-2B minus Compass v5 per suite, with 95% intervals</title>
<line class="grid" x1="118.0" x2="118.0" y1="18" y2="340"/>
<text class="tick" x="118.0" y="358" text-anchor="middle">−10</text>
<line class="zero" x1="215.8" x2="215.8" y1="18" y2="340"/>
<text class="tick" x="215.8" y="358" text-anchor="middle">0</text>
<line class="grid" x1="313.6" x2="313.6" y1="18" y2="340"/>
<text class="tick" x="313.6" y="358" text-anchor="middle">+10</text>
<line class="grid" x1="411.5" x2="411.5" y1="18" y2="340"/>
<text class="tick" x="411.5" y="358" text-anchor="middle">+20</text>
<line class="grid" x1="509.3" x2="509.3" y1="18" y2="340"/>
<text class="tick" x="509.3" y="358" text-anchor="middle">+30</text>
<line class="grid" x1="607.1" x2="607.1" y1="18" y2="340"/>
<text class="tick" x="607.1" y="358" text-anchor="middle">+40</text>
<text class="tick" x="207.8" y="380" text-anchor="end">← Compass meilleur</text>
<text class="tick" x="223.8" y="380">LFM3 meilleur →</text>
<text class="grp" x="0" y="36">Vision</text>
<text class="lab" x="0" y="67.0">MMVP</text>
<line class="ci s-tie" x1="178.6" x2="286.2" y1="63.0" y2="63.0"/>
<circle class="f-tie" cx="232.4" cy="63.0" r="5.5"/>
<text class="val" x="294.2" y="67.0">+1.7</text>
<text class="lab" x="0" y="97.0">V* Bench</text>
<line class="ci s-lfm3" x1="274.5" x2="434.0" y1="93.0" y2="93.0"/>
<circle class="f-lfm3" cx="353.7" cy="93.0" r="5.5"/>
<text class="val strong" x="442.0" y="97.0">+14.1</text>
<text class="lab" x="0" y="127.0">OCRBench</text>
<line class="ci s-lfm3" x1="275.5" x2="330.3" y1="123.0" y2="123.0"/>
<circle class="f-lfm3" cx="302.9" cy="123.0" r="5.5"/>
<text class="val strong" x="338.3" y="127.0">+8.9</text>
<text class="lab" x="0" y="157.0">ChartQA</text>
<line class="ci s-lfm3" x1="347.9" x2="404.6" y1="153.0" y2="153.0"/>
<circle class="f-lfm3" cx="376.2" cy="153.0" r="5.5"/>
<text class="val strong" x="412.6" y="157.0">+16.4</text>
<text class="grp" x="0" y="178">Texte</text>
<text class="lab" x="0" y="209.0">Sanity</text>
<line class="ci s-tie" x1="132.7" x2="612.0" y1="205.0" y2="205.0"/>
<circle class="f-tie" cx="372.3" cy="205.0" r="5.5"/>
<text class="val" x="620.0" y="209.0">+16.0</text>
<text class="lab" x="0" y="239.0">IFEval</text>
<line class="ci s-lfm3" x1="312.7" x2="404.6" y1="235.0" y2="235.0"/>
<circle class="f-lfm3" cx="358.6" cy="235.0" r="5.5"/>
<text class="val strong" x="412.6" y="239.0">+14.6</text>
<text class="lab" x="0" y="269.0">GSM8K</text>
<line class="ci s-tie" x1="143.4" x2="241.3" y1="265.0" y2="265.0"/>
<circle class="f-tie" cx="192.3" cy="265.0" r="5.5"/>
<text class="val" x="249.3" y="269.0">−2.4</text>
<text class="lab" x="0" y="299.0">MMLU-Pro</text>
<line class="ci s-lfm3" x1="383.1" x2="511.2" y1="295.0" y2="295.0"/>
<circle class="f-lfm3" cx="447.6" cy="295.0" r="5.5"/>
<text class="val strong" x="519.2" y="299.0">+23.7</text>
<text class="lab" x="0" y="329.0">BANKING77</text>
<line class="ci s-lfm3" x1="248.1" x2="308.7" y1="325.0" y2="325.0"/>
<circle class="f-lfm3" cx="278.4" cy="325.0" r="5.5"/>
<text class="val strong" x="316.7" y="329.0">+6.4</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-scores">
<h3>B. Score par suite</h3>
<figcaption>Précision sur 100 pour les deux modèles, avec intervalles de Wilson à 95 %. Les chiffres à droite sont les deux scores.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 328" role="img" aria-label="Score per suite for both models, with 95% Wilson intervals" xmlns="http://www.w3.org/2000/svg"><title>Score per suite for both models, with 95% Wilson intervals</title>
<line class="grid" x1="118.0" x2="118.0" y1="10" y2="298"/>
<text class="tick" x="118.0" y="316" text-anchor="middle">0</text>
<line class="grid" x1="240.5" x2="240.5" y1="10" y2="298"/>
<text class="tick" x="240.5" y="316" text-anchor="middle">25</text>
<line class="grid" x1="363.0" x2="363.0" y1="10" y2="298"/>
<text class="tick" x="363.0" y="316" text-anchor="middle">50</text>
<line class="grid" x1="485.5" x2="485.5" y1="10" y2="298"/>
<text class="tick" x="485.5" y="316" text-anchor="middle">75</text>
<line class="grid" x1="608.0" x2="608.0" y1="10" y2="298"/>
<text class="tick" x="608.0" y="316" text-anchor="middle">100</text>
<text class="lab" x="0" y="30.0">MMVP</text>
<line class="conn" x1="487.0" x2="479.1" y1="26.0" y2="26.0"/>
<line class="ci soft s-lfm3" x1="462.0" x2="509.5" y1="21.0" y2="21.0"/>
<circle class="f-lfm3" cx="487.0" cy="21.0" r="5"/>
<line class="ci soft s-compass" x1="453.2" x2="501.7" y1="31.0" y2="31.0"/>
<circle class="f-compass" cx="479.1" cy="31.0" r="5"/>
<text class="val f-lfm3" x="622" y="30.0">75.3</text>
<text class="val f-compass" x="668" y="30.0">73.7</text>
<text class="lab" x="0" y="62.0">V* Bench</text>
<line class="conn" x1="508.0" x2="438.5" y1="58.0" y2="58.0"/>
<line class="ci soft s-lfm3" x1="477.2" x2="533.0" y1="53.0" y2="53.0"/>
<circle class="f-lfm3" cx="508.0" cy="53.0" r="5"/>
<line class="ci soft s-compass" x1="404.6" x2="469.8" y1="63.0" y2="63.0"/>
<circle class="f-compass" cx="438.5" cy="63.0" r="5"/>
<text class="val f-lfm3" x="622" y="62.0">79.6</text>
<text class="val f-compass" x="668" y="62.0">65.4</text>
<text class="lab" x="0" y="94.0">OCRBench</text>
<line class="conn" x1="517.3" x2="473.7" y1="90.0" y2="90.0"/>
<line class="ci soft s-lfm3" x1="505.1" x2="528.6" y1="85.0" y2="85.0"/>
<circle class="f-lfm3" cx="517.3" cy="85.0" r="5"/>
<line class="ci soft s-compass" x1="460.0" x2="487.0" y1="95.0" y2="95.0"/>
<circle class="f-compass" cx="473.7" cy="95.0" r="5"/>
<text class="val f-lfm3" x="622" y="94.0">81.5</text>
<text class="val f-compass" x="668" y="94.0">72.6</text>
<text class="lab" x="0" y="126.0">ChartQA</text>
<line class="conn" x1="519.8" x2="439.4" y1="122.0" y2="122.0"/>
<line class="ci soft s-lfm3" x1="507.6" x2="531.1" y1="117.0" y2="117.0"/>
<circle class="f-lfm3" cx="519.8" cy="117.0" r="5"/>
<line class="ci soft s-compass" x1="424.7" x2="453.7" y1="127.0" y2="127.0"/>
<circle class="f-compass" cx="439.4" cy="127.0" r="5"/>
<text class="val f-lfm3" x="622" y="126.0">82.0</text>
<text class="val f-compass" x="668" y="126.0">65.6</text>
<text class="lab" x="0" y="158.0">Sanity</text>
<line class="conn" x1="431.6" x2="353.2" y1="154.0" y2="154.0"/>
<line class="ci soft s-lfm3" x1="336.1" x2="509.0" y1="149.0" y2="149.0"/>
<circle class="f-lfm3" cx="431.6" cy="149.0" r="5"/>
<line class="ci soft s-compass" x1="265.0" x2="443.9" y1="159.0" y2="159.0"/>
<circle class="f-compass" cx="353.2" cy="159.0" r="5"/>
<text class="val f-lfm3" x="622" y="158.0">64.0</text>
<text class="val f-compass" x="668" y="158.0">48.0</text>
<text class="lab" x="0" y="190.0">IFEval</text>
<line class="conn" x1="458.5" x2="387.0" y1="186.0" y2="186.0"/>
<line class="ci soft s-lfm3" x1="438.9" x2="476.7" y1="181.0" y2="181.0"/>
<circle class="f-lfm3" cx="458.5" cy="181.0" r="5"/>
<line class="ci soft s-compass" x1="366.4" x2="407.1" y1="191.0" y2="191.0"/>
<circle class="f-compass" cx="387.0" cy="191.0" r="5"/>
<text class="val f-lfm3" x="622" y="190.0">69.5</text>
<text class="val f-compass" x="668" y="190.0">54.9</text>
<text class="lab" x="0" y="222.0">GSM8K</text>
<line class="conn" x1="452.2" x2="463.9" y1="218.0" y2="218.0"/>
<line class="ci soft s-lfm3" x1="431.6" x2="471.3" y1="213.0" y2="213.0"/>
<circle class="f-lfm3" cx="452.2" cy="213.0" r="5"/>
<line class="ci soft s-compass" x1="443.9" x2="482.6" y1="223.0" y2="223.0"/>
<circle class="f-compass" cx="463.9" cy="223.0" r="5"/>
<text class="val f-lfm3" x="622" y="222.0">68.2</text>
<text class="val f-compass" x="668" y="222.0">70.6</text>
<text class="lab" x="0" y="254.0">MMLU-Pro</text>
<line class="conn" x1="346.8" x2="230.7" y1="250.0" y2="250.0"/>
<line class="ci soft s-lfm3" x1="319.4" x2="374.3" y1="245.0" y2="245.0"/>
<circle class="f-lfm3" cx="346.8" cy="245.0" r="5"/>
<line class="ci soft s-compass" x1="209.1" x2="255.7" y1="255.0" y2="255.0"/>
<circle class="f-compass" cx="230.7" cy="255.0" r="5"/>
<text class="val f-lfm3" x="622" y="254.0">46.7</text>
<text class="val f-compass" x="668" y="254.0">23.0</text>
<text class="lab" x="0" y="286.0">BANKING77</text>
<line class="conn" x1="304.2" x2="272.8" y1="282.0" y2="282.0"/>
<line class="ci soft s-lfm3" x1="289.5" x2="318.9" y1="277.0" y2="277.0"/>
<circle class="f-lfm3" cx="304.2" cy="277.0" r="5"/>
<line class="ci soft s-compass" x1="259.1" x2="287.0" y1="287.0" y2="287.0"/>
<circle class="f-compass" cx="272.8" cy="287.0" r="5"/>
<text class="val f-lfm3" x="622" y="286.0">38.0</text>
<text class="val f-compass" x="668" y="286.0">31.6</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-categories">
<h3>C. Dans les suites de vision</h3>
<figcaption>Les catégories rapportées par OCRBench, ChartQA et V* Bench, sur 100. Au sein de chaque suite, les lignes où Compass décroche le plus viennent en premier.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 566" role="img" aria-label="Per-category scores inside OCRBench, ChartQA and V* Bench for both models" xmlns="http://www.w3.org/2000/svg"><title>Per-category scores inside OCRBench, ChartQA and V* Bench for both models</title>
<line class="grid" x1="206.0" x2="206.0" y1="6" y2="540"/>
<text class="tick" x="206.0" y="558" text-anchor="middle">0</text>
<line class="grid" x1="323.0" x2="323.0" y1="6" y2="540"/>
<text class="tick" x="323.0" y="558" text-anchor="middle">25</text>
<line class="grid" x1="440.0" x2="440.0" y1="6" y2="540"/>
<text class="tick" x="440.0" y="558" text-anchor="middle">50</text>
<line class="grid" x1="557.0" x2="557.0" y1="6" y2="540"/>
<text class="tick" x="557.0" y="558" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="540"/>
<text class="tick" x="674.0" y="558" text-anchor="middle">100</text>
<text class="grp" x="0" y="20">OCRBench</text>
<text class="lab" x="0" y="44.5">Mathématiques manuscrites</text>
<rect class="f-lfm3" x="206.0" y="30.0" width="327.6" height="9" rx="3"/>
<text class="val" x="538.6" y="38.0">70.0</text>
<rect class="f-compass" x="206.0" y="42.0" width="215.3" height="9" rx="3"/>
<text class="val" x="426.3" y="50.0">46.0</text>
<text class="lab" x="0" y="77.5">Questions sur documents</text>
<rect class="f-lfm3" x="206.0" y="63.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="71.0">80.0</text>
<rect class="f-compass" x="206.0" y="75.0" width="306.5" height="9" rx="3"/>
<text class="val" x="517.5" y="83.0">65.5</text>
<text class="lab" x="0" y="110.5">Extraction d'informations clés</text>
<rect class="f-lfm3" x="206.0" y="96.0" width="369.7" height="9" rx="3"/>
<text class="val" x="580.7" y="104.0">79.0</text>
<rect class="f-compass" x="206.0" y="108.0" width="301.9" height="9" rx="3"/>
<text class="val" x="512.9" y="116.0">64.5</text>
<text class="lab" x="0" y="143.5">Texte non sémantique</text>
<rect class="f-lfm3" x="206.0" y="129.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="137.0">88.0</text>
<rect class="f-compass" x="206.0" y="141.0" width="365.0" height="9" rx="3"/>
<text class="val" x="576.0" y="149.0">78.0</text>
<text class="lab" x="0" y="176.5">Écriture manuscrite</text>
<rect class="f-lfm3" x="206.0" y="162.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="170.0">80.0</text>
<rect class="f-compass" x="206.0" y="174.0" width="337.0" height="9" rx="3"/>
<text class="val" x="548.0" y="182.0">72.0</text>
<text class="lab" x="0" y="209.5">Texte régulier</text>
<rect class="f-lfm3" x="206.0" y="195.0" width="449.3" height="9" rx="3"/>
<text class="val" x="660.3" y="203.0">96.0</text>
<rect class="f-compass" x="206.0" y="207.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="215.0">90.0</text>
<text class="lab" x="0" y="242.5">Texte irrégulier</text>
<rect class="f-lfm3" x="206.0" y="228.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="236.0">90.0</text>
<rect class="f-compass" x="206.0" y="240.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="248.0">90.0</text>
<text class="lab" x="0" y="275.5">Questions sur texte de scène</text>
<rect class="f-lfm3" x="206.0" y="261.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="269.0">82.5</text>
<rect class="f-compass" x="206.0" y="273.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="281.0">82.5</text>
<text class="lab" x="0" y="308.5">Suites de chiffres</text>
<rect class="f-lfm3" x="206.0" y="294.0" width="402.5" height="9" rx="3"/>
<text class="val" x="613.5" y="302.0">86.0</text>
<rect class="f-compass" x="206.0" y="306.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="314.0">88.0</text>
<text class="lab" x="0" y="341.5">Texte artistique</text>
<rect class="f-lfm3" x="206.0" y="327.0" width="393.1" height="9" rx="3"/>
<text class="val" x="604.1" y="335.0">84.0</text>
<rect class="f-compass" x="206.0" y="339.0" width="430.6" height="9" rx="3"/>
<text class="val" x="641.6" y="347.0">92.0</text>
<text class="grp" x="0" y="374">ChartQA</text>
<text class="lab" x="0" y="398.5">Questions générées par machine</text>
<rect class="f-lfm3" x="206.0" y="384.0" width="440.9" height="9" rx="3"/>
<text class="val" x="651.9" y="392.0">94.2</text>
<rect class="f-compass" x="206.0" y="396.0" width="348.2" height="9" rx="3"/>
<text class="val" x="559.2" y="404.0">74.4</text>
<text class="lab" x="0" y="431.5">Questions rédigées par des humains</text>
<rect class="f-lfm3" x="206.0" y="417.0" width="326.7" height="9" rx="3"/>
<text class="val" x="537.7" y="425.0">69.8</text>
<rect class="f-compass" x="206.0" y="429.0" width="265.8" height="9" rx="3"/>
<text class="val" x="476.8" y="437.0">56.8</text>
<text class="grp" x="0" y="464">V* Bench</text>
<text class="lab" x="0" y="488.5">Attributs d'objets</text>
<rect class="f-lfm3" x="206.0" y="474.0" width="386.6" height="9" rx="3"/>
<text class="val" x="597.6" y="482.0">82.6</text>
<rect class="f-compass" x="206.0" y="486.0" width="313.6" height="9" rx="3"/>
<text class="val" x="524.6" y="494.0">67.0</text>
<text class="lab" x="0" y="521.5">Position relative</text>
<rect class="f-lfm3" x="206.0" y="507.0" width="351.0" height="9" rx="3"/>
<text class="val" x="562.0" y="515.0">75.0</text>
<rect class="f-compass" x="206.0" y="519.0" width="295.8" height="9" rx="3"/>
<text class="val" x="506.8" y="527.0">63.2</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-decisions">
<h3>D. d1-2B en mode décision</h3>
<figcaption>Le modèle de décision de Liquid à côté des deux modèles de chat sur les mêmes tâches, sur 100.</figcaption>
<div class="bench-legend"><span><i class="d1"></i>d1-2B (mode décision)</span><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 240" role="img" aria-label="d1-2B in decision mode next to LFM3-VL-2B and Compass v5 in chat mode" xmlns="http://www.w3.org/2000/svg"><title>d1-2B in decision mode next to LFM3-VL-2B and Compass v5 in chat mode</title>
<line class="grid" x1="118.0" x2="118.0" y1="6" y2="214"/>
<text class="tick" x="118.0" y="232" text-anchor="middle">0</text>
<line class="grid" x1="257.0" x2="257.0" y1="6" y2="214"/>
<text class="tick" x="257.0" y="232" text-anchor="middle">25</text>
<line class="grid" x1="396.0" x2="396.0" y1="6" y2="214"/>
<text class="tick" x="396.0" y="232" text-anchor="middle">50</text>
<line class="grid" x1="535.0" x2="535.0" y1="6" y2="214"/>
<text class="tick" x="535.0" y="232" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="214"/>
<text class="tick" x="674.0" y="232" text-anchor="middle">100</text>
<text class="lab" x="0" y="28.0">MMVP</text>
<rect class="f-d1" x="118.0" y="6.0" width="448.7" height="10" rx="3"/>
<text class="val" x="571.7" y="15.0">80.7</text>
<rect class="f-lfm3" x="118.0" y="19.0" width="418.7" height="10" rx="3"/>
<text class="val" x="541.7" y="28.0">75.3</text>
<rect class="f-compass" x="118.0" y="32.0" width="409.8" height="10" rx="3"/>
<text class="val" x="532.8" y="41.0">73.7</text>
<text class="lab" x="0" y="80.0">V* Bench</text>
<rect class="f-d1" x="118.0" y="58.0" width="459.8" height="10" rx="3"/>
<text class="val" x="582.8" y="67.0">82.7</text>
<rect class="f-lfm3" x="118.0" y="71.0" width="442.6" height="10" rx="3"/>
<text class="val" x="565.6" y="80.0">79.6</text>
<rect class="f-compass" x="118.0" y="84.0" width="363.6" height="10" rx="3"/>
<text class="val" x="486.6" y="93.0">65.4</text>
<text class="lab" x="0" y="132.0">MMLU-Pro</text>
<rect class="f-d1" x="118.0" y="110.0" width="177.9" height="10" rx="3"/>
<text class="val" x="300.9" y="119.0">32.0</text>
<rect class="f-lfm3" x="118.0" y="123.0" width="259.7" height="10" rx="3"/>
<text class="val" x="382.7" y="132.0">46.7</text>
<rect class="f-compass" x="118.0" y="136.0" width="127.9" height="10" rx="3"/>
<text class="val" x="250.9" y="145.0">23.0</text>
<text class="lab" x="0" y="184.0">BANKING77</text>
<rect class="f-d1" x="118.0" y="162.0" width="481.5" height="10" rx="3"/>
<text class="val" x="604.5" y="171.0">86.6</text>
<rect class="f-lfm3" x="118.0" y="175.0" width="211.3" height="10" rx="3"/>
<text class="val" x="334.3" y="184.0">38.0</text>
<rect class="f-compass" x="118.0" y="188.0" width="175.7" height="10" rx="3"/>
<text class="val" x="298.7" y="197.0">31.6</text>
</svg>
</div>
</figure>

Tags : #WebBrain #LFM3 #LiquidAI #CompassVLD #MiniCPM #BenchKit #VisionLanguage #DecisionModels #llamacpp #RunPod
