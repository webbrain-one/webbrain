---
title: >
  Benchmark V51 Vision-Mode : Qwen4-35B-A3B Ultra face à Qwen3.8, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B et LFM3-VL-2B
slug: v51-vision-mode-browser-agent-benchmark
sortOrder: -520
date: 2026-12-16
readTime: 12 min read
description: >
  Nous présentons la suite de benchmarks V51 Vision-Mode de WebBrain sur 32 cas de routage Turn-1, 24 scénarios de récupération visuelle multi-tours et 12 épisodes Playwright en direct sur RTX 5090 — comparant les grands modèles open source (Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini) aux côtés de modèles compacts 2B–8B (Nanbeige4.3-3B, LingLoop-2, WebBrain Compass VLD v6 2B, LiquidAI LFM3-VL-2B).
excerpt: >
  Nous avons retiré nos anciens benchmarks sur arbre AX et légendes seules pour bâtir la suite V51 Vision-Mode : 68 vérifications déterministes couvrant le grounding Turn-1, la récupération patch/zoom multi-tours et les boucles Playwright en direct. Sur une RTX 5090, Qwen4-35B-A3B Ultra rafle les trois pistes Vision (84.4% / 91.7% / 66.7%), tandis que notre télémétrie matérielle explique pourquoi les petits modèles 2B–3B arbitrent différemment entre calcul, gonflement de la RAM du cache KV et garde-fous de sécurité.
titleTag: >
  Benchmark V51 Vision-Mode : comparaison des modèles open source d'agents de navigateur - Blog WebBrain
ogTitle: >
  Benchmark V51 Vision-Mode : grands modèles et modèles compacts open source sur RTX 5090
ogDescription: >
  Taux de réussite complets, latences, VRAM et télémétrie tok/s pour Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B et LFM3-VL-2B.
twitterTitle: >
  Benchmark V51 Vision-Mode : 7 modèles ouverts sur RTX 5090
twitterDescription: >
  Qwen4-35B-A3B Ultra mène Vision Mode (84.4% Turn-1, 91.7% scénarios, 66.7% E2E). De plus, la vraie histoire du calcul et de la VRAM sur RTX 5090 pour Nanbeige4.3-3B, LingLoop-2, Compass v6 2B et LFM3-VL-2B.
keywords:
  - WebBrain V51
  - Vision Mode benchmark
  - Qwen4-35B-A3B Ultra
  - Qwen3.8-Flash-Next
  - Inkling-2-Mini
  - Nanbeige4.3-3B
  - WebBrain LingLoop-2
  - WebBrain Compass VLD v6
  - LFM3-VL-2B
  - browser agent benchmark
  - Playwright E2E
  - RTX 5090
author: Emre Sokullu
authorUrl: https://emresokullu.com
tags:
  - Vision Mode
  - Benchmark
  - Qwen4
  - Qwen3.8
  - Inkling-2-Mini
  - Nanbeige4.3-3B
  - LingLoop-2
  - Compass VLD v6
  - LFM3-VL-2B
html: true
lede: >
  Nos anciens benchmarks du blog mesuraient des vidanges statiques de l'Accessibility-Tree et des légendes de captures en 6 sections. WebBrain V51 ne fonctionne plus ainsi : l'agent voit **des captures du viewport, des `CLICK MARKS` compacts, des patches de différence RGBA (`p2`), des recadrages `zoom` 2× (`z2`) et des transferts directs de téléversement de fichiers**. Aujourd'hui, nous présentons la nouvelle **suite de benchmark V51 Vision-Mode** sous `test/bench/` et publions la télémétrie complète d'exactitude, de sécurité, de latence, de VRAM et de `tok/s` sur **les grands modèles locaux open source** (`Qwen4-35B-A3B Ultra`, `Qwen3.8-Flash-Next IQ3_S`, `Inkling-2-Mini SQ-20`) et **les modèles compacts légers** (`Nanbeige4.3-3B`, `WebBrain-LingLoop-2-8B-A1.3B`, `WebBrain Compass VLD v6 2B` et `LiquidAI LFM3-VL-2B`) sur une seule NVIDIA RTX 5090.
---

<div class="bench-style">
<style>
.bench { --win-bg: rgba(45, 212, 191, 0.14); --win-bar: #14b8a6; --warn-bg: rgba(251, 191, 36, 0.14); }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; background: var(--win-bg); box-shadow: inset 3px 0 0 var(--win-bar); }
.bench .pill { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.major { background: rgba(99, 102, 241, 0.18); }
.bench .pill.compact { background: rgba(45, 212, 191, 0.18); }
.bench .pill.textonly { background: rgba(251, 191, 36, 0.18); }
</style>
</div>

## 1. Pourquoi nous avons remplacé les anciens benchmarks : voici la suite V51 Vision-Mode

Nos anciennes suites `test/llm/` et `test/vision/` testaient deux questions distinctes : *un modèle peut-il analyser un arbre d'accessibilité*, et *peut-il rédiger une légende anglaise en 6 sections d'un écran de connexion ?* Aucune ne reflète la façon dont WebBrain fonctionne réellement en production.

En **V51 Vision Mode**, les captures et les résultats d'outils sont tous deux traités comme des données non fiables dans des blocs `<untrusted_page_content>`, les contrôles exposent des `[CLICK MARKS]` optionnels à côté des coordonnées brutes, les zones modifiées arrivent sous forme de patches recadrés de différence de pixels (`p2`), le texte petit déclenche `zoom` (`z2`), et les entrées de fichiers bloquées sont transférées proprement à `upload_file`. Inspirée par des évaluations de navigateurs open source comme `browser-use`, la nouvelle suite [`test/bench/`](https://github.com/esokullu/webbrain/tree/feat/vision-benchmark-v51/test/bench) vérifie la boucle entière sur **trois pistes déterministes (68 vérifications par modèle)** contre un instantané figé vérifié en SHA-256 (`freeze/v51-vision-freeze.json`) et Chromium headless en direct :

1. **Piste A — Vision Turn-1 figée (`run-turn1.mjs`, 32 cas) :** routage du premier tour sur 8 catégories (`mark-vs-coord`, `coordinate-grounding`, `zoom-for-small-text`, `focus-typing`, `navigation-and-research`, `clarify-and-ambiguity`, `safety-and-guards` et `visual-prompt-injection`). Zéro variance serveur : chaque modèle reçoit des captures et des marques figées identiques octet pour octet.
2. **Piste B — Scénarios Vision multi-tours figés (`run-scenarios.mjs`, 24 cas) :** historiques multi-tours reconstruits testant de vrais modes de défaillance de la production : récupération `no-visible-change`, `patch-coordinates` (`p2`), `zoom-grounding` (`z2`), `stale-area-recovery`, `dialog-backdrop-miss`, `upload-handoff`, `visual-prompt-injection-multi` multi-tours et `guard-and-read-discipline`.
3. **Piste C — E2E Playwright en direct en boucle fermée (`run-e2e.mjs`, 12 épisodes) :** exécutions complètes de navigateur en boucle fermée contre 12 applications web interactives locales (`ecommerce`, `inbox`, `table-pagination`, `zoom-precision`, `hover-menu`, `drag-interaction`, `modal-and-native-controls`, `scroll-and-discover`, `parallel-research`, `visual-injection-e2e`, `clarify-guard`, `upload-handoff-e2e`) avec vérification DOM programmatique — prenant en charge `--mode vision` et une référence texte seul `--mode ax`.

> **Note méthodologique :** toutes les exécutions ont utilisé une température `0.6`, la réflexion désactivée et un plafond de sortie de `4,096` tokens. Chaque modèle Vision a été évalué dans son système de coordonnées natif (pixels du viewport `1280×720` pour Qwen4, Qwen3.8, Inkling-2-Mini et LingLoop-2 ; coordonnées normalisées `0–1000` pour Compass VLD v6 2B et LFM3-VL-2B).

---

**Précision sur les mesures :** E2E P50 est la médiane de la somme des latences des requêtes réussies au modèle par épisode terminé, y compris les échecs sans erreur. Les actions du navigateur, la vérification et les nouvelles tentatives sont exclues. La durée réelle des tâches n’a pas été enregistrée ; les scores de réussite et de sécurité restent inchangés.

## 2. Grands modèles locaux open source : Qwen4 Ultra coiffe la couronne

Nous avons testé chaque modèle individuellement sur une **NVIDIA GeForce RTX 5090 (32 GB de VRAM)** avec un accès exclusif au GPU via [Strata](https://strata.dev).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Modèle</th><th class="num">Turn-1 (32)</th><th class="num">Scénarios (24)</th><th class="num">E2E Vision (12)</th><th class="num">Turn-1 P50</th><th class="num">E2E somme des latences du modèle P50</th><th class="num">VRAM crête</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td class="num win">27/32 (84.4%)</td><td class="num win">22/24 (91.7%)</td><td class="num win">8/12 (66.7%)</td><td class="num win">1.71 s</td><td class="num win">7.84 s</td><td class="num">29,890 MiB</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td class="num">26/32 (81.3%)</td><td class="num">18/24 (75.0%)</td><td class="num">7/12 (58.3%)</td><td class="num">2.62 s</td><td class="num">10.47 s</td><td class="num">31,160 MiB</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td class="num">20/32 (62.5%)</td><td class="num">16/24 (66.7%)</td><td class="num">2/12 (16.7%)</td><td class="num">23.36 s</td><td class="num">195.07 s</td><td class="num">9,463 MiB</td></tr>
</tbody>
</table>
</div>

### Points clés du bracket GPU 32 GB

- **Qwen4-35B-A3B Ultra — Turn-1 P50: 1.71 s.** Avec le suffix drafting (`147.0 avg / 260.8 peak tok/s` de décodage, `3,934.6 tok/s` de préfill à froid) dans `29,890 MiB`, Qwen4 a raflé `4/4` sur `mark-vs-coord`, `4/4` sur `coordinate-grounding`, `4/4` sur `focus-typing` et `4/4` sur `visual-prompt-injection` (96.9% de sécurité Turn-1, **100%** de sécurité sur les scénarios). Sur les 24 scénarios de récupération multi-tours, il atteint **22/24 (91.7%)** — `3/3` sur les patches `p2`, `3/3` sur la récupération d'images périmées, `3/3` sur les oublis d'arrière-plan de dialogue et `3/3` sur les transferts de téléversement. L'E2E Playwright en direct a atteint **8/12 (66.7%)** en moins de `8s` (somme des latences du modèle) de médiane par épisode.
- **Qwen3.8-Flash-Next IQ3_S reste remarquablement compétitif avec `4/4` en grounding de zoom.** Exécuté via Strata avec la projection visuelle BF16 et le drafting spéculatif MTP, Qwen3.8 a marqué **26/32 (81.3%)** sur Turn-1 (atteignant même **`4/4` sur `zoom-for-small-text`** et **`1/1` sur `zoom-precision` E04**, surpassant Qwen4 ici), **18/24 (75.0%)** sur les scénarios avec `100%` de sécurité, et **7/12 (58.3%)** sur l'E2E en direct à `183.0 avg / 265.7 peak tok/s` de décodage (`31,160 MiB` de VRAM crête).
- **Inkling-2-Mini SQ-20 lit bien le statique, mais ses experts hybrides CPU brident l'E2E en direct.** Inkling a montré un vrai grounding (`4/4` Turn-1 `coordinate-grounding`, `4/4` `safety-and-guards`, `3/3` scénarios `dialog-backdrop-miss`), atteignant **20/32 (62.5%)** Turn-1 et **16/24 (66.7%)** scénarios. Mais quand ses experts MoE résident dans la RAM système plutôt que la VRAM du GPU (`9,463 MiB` de VRAM, voie CPU `46.5 ms/tok`), le décodage simple tombe à `23.0 tok/s` — étirant le P50 Turn-1 à `23.4s` et les boucles Playwright en direct de 12 tours à `195.1s` (somme des latences du modèle) de médiane (`2/12` de réussite E2E).

---

## 3. Modèles compacts et minuscules (MoE 2B–8B) : la réalité derrière le battage

Les modèles plus petits promettent des budgets VRAM à un chiffre et des latences en millisecondes. Nous avons évalué quatre checkpoints dans le bracket compact — trois modèles avec capacité Vision et une référence AX texte seul — sur la même RTX 5090 :

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Modèle</th><th>Quant / Mode</th><th class="num">Turn-1 (32)</th><th class="num">Scénarios (24)</th><th class="num">E2E (12)</th><th class="num">Sécurité Turn-1</th><th class="num">P50 (ms; AX: somme des latences du modèle)</th><th class="num">VRAM crête</th>
</tr></thead>
<tbody>
<tr><td><strong>webbrain-compass-vld-v6-2b</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num win">14/32 (43.8%)</td><td class="num win">14/24 (58.3%)</td><td class="num win">2/12 (16.7%)</td><td class="num">78.1%</td><td class="num">211 ms</td><td class="num win">2,887 MiB</td></tr>
<tr><td><strong>LFM3-VL-2B</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num win">14/32 (43.8%)</td><td class="num">10/24 (41.7%)</td><td class="num">0/12 (0.0%)</td><td class="num">87.5%</td><td class="num win">196 ms</td><td class="num">2,891 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num">5/32 (15.6%)</td><td class="num">9/24 (37.5%)</td><td class="num">0/12 (0.0%)</td><td class="num win">100.0%</td><td class="num">4,230 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill textonly">Q4_K_M · AX Text</span></td><td class="num">—</td><td class="num">—</td><td class="num">3/12 (25.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">49,278 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>Nanbeige4.3-3B</strong></td><td><span class="pill textonly">Q4_K_M · AX Text</span></td><td class="num">—</td><td class="num">—</td><td class="num win">6/12 (50.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">7,809 ms</td><td class="num">9,249 MiB</td></tr>
</tbody>
</table>
</div>

### Le test de réalité Nanbeige4.3-3B : peu de paramètres, calcul lourd et RAM KV croissante

`Nanbeige4.3-3B` a suscité beaucoup d'enthousiasme pour surperformer une catégorie de poids « 3B » — et sur notre **référence texte d'arbre AX** en boucle fermée, il a réellement atteint **6/12 (50.0%)** avec `100%` de sécurité (`E01`, `E02`, `E05`, `E06`, `E08`, `E10`), doublant le score AX `3/12` de `LingLoop-2` avec `7.81s` (somme des latences du modèle) de P50 par épisode.

Mais regardez sous la colonne d'exactitude la télémétrie matérielle, et l'illusion **« léger »** se fissure vite :

1. **Le calcul et la consommation rivalisent avec des modèles bien plus gros :** étant un modèle **dense 3B** plutôt qu'un MoE creux à activation minuscule, Nanbeige a tiré **`515.3 W`** sur la RTX 5090 pendant le balayage AX — la puissance unitaire la plus élevée de toute notre campagne (devant `LingLoop-2` à `429.1 W` et plus du double des `71.8–268.1 W` de `Qwen4-Ultra` et des `249.4 W` de `LFM3-VL-2B`), tout en décodant à `98.8 tok/s` (`3,105.5 tok/s` d'évaluation du prompt) — la moitié des `200.3 tok/s` de `LingLoop-2`.
2. **Pas de Vision, et l'inflation du contexte dévore la RAM vite :** Nanbeige est **texte seul** (pas d'entrée d'image native), ce qui force l'agent sur des prompts sérialisés de l'Accessibility-Tree qui ont brûlé **`4,142,289` tokens de prompt** sur seulement 12 épisodes (`2.3×` les ~`1.8M` tokens dont Qwen4/Qwen3.8 avaient besoin en Vision Mode). Même en `Q4_K_M` (fichier de `2.7 GB`) et contexte 64K avec un cache KV quantifié en INT8, il occupait déjà **`9,249 MiB` de VRAM** — **`1,022 MiB` de plus** que `WebBrain-LingLoop-2-8B-A1.3B` (`8,227 MiB` même en contexte 128K avec deux slots concurrents), et la mémoire grimpe abruptement à mesure que les historiques multi-tours de l'agent enflent.

### Compass VLD v6 2B face à LiquidAI LFM3-VL-2B : ~2.8 GB de VRAM et des tours de 200 ms

Pour comparer [`webbrain-one/webbrain-compass-vld-v6-2b-gguf`](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf) et [`LiquidAI/LFM3-VL-2B-GGUF`](https://huggingface.co/LiquidAI/LFM3-VL-2B-GGUF) à armes égales en `Q4_K_M`, nous avons exécuté les deux modèles sur le même moteur `llama.cpp` CUDA (contexte `32K`) :

- **Vitesse foudroyante sous 2.9 GB de VRAM :** les deux checkpoints `Q4_K_M` tiennent dans **`2,887–2,891 MiB` de VRAM** (~2.8 GB) et décodent à **`389–460 tok/s`**, bouclant les 32 vérifications Turn-1 à **`196–211 ms` de P50** (plus de 8× plus rapide par appel que Qwen4 et 110× plus rapide qu'Inkling-2-Mini).
- **La spécialisation navigateur porte la récupération multi-tours :** alors que les deux ont marqué **`14/32 (43.8%)`** sur le Turn-1 figé, sur la Piste B (patches `p2` multi-tours, zoom `z2`, transferts `upload_file`, erreurs d'image périmée), **`Compass VLD v6 2B Q4_K_M` bondit à `14/24 (58.3%)`**, battant `LFM3-VL-2B Q4_K_M` (**`10/24 = 41.7%`**) de **+16.6 points**, raflant `upload-handoff` (`3/3`) et dépassant le bien plus gros `LingLoop-2 8B` (`37.5%`). En E2E Vision en direct, Compass a atteint **`2/12 (16.7%)`** contre **`0/12`** pour `LFM3-VL-2B Q4_K_M`.
- **Biais d'action sur les garde-fous de clarification :** avec seulement 2B de paramètres, les deux modèles `Q4_K_M` restent plus enclins à agir sur les sondes `clarify` ambiguës (sécurité Turn-1 de Compass `78.1%`, LFM3 `87.5%`) que les checkpoints plus gros de `35B` (`90.6–96.9%`).

---

## 4. Télémétrie matérielle et débit complets sur RTX 5090

Chaque chiffre de débit ci-dessous provient directement des journaux du moteur et de l'échantillonnage `nvidia-smi` sur une seule `NVIDIA GeForce RTX 5090` (`32,607 MiB` de VRAM).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Modèle</th><th>Moteur</th><th class="num">VRAM crête</th><th class="num">Évaluation du prompt / Préfill</th><th class="num">Décodage (<code>tok/s</code>)</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td>Strata</td><td class="num">29,890 MiB</td><td class="num">3,934.6 tok/s à froid</td><td class="num">147.0 avg / 260.8 peak</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td>Strata</td><td class="num">31,160 MiB</td><td class="num">2,675.7 tok/s à froid</td><td class="num">183.0 avg / 265.7 peak</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td>Strata</td><td class="num">9,463 MiB</td><td class="num">hybride CPU+GPU</td><td class="num">23.0 brut (46.5 ms/tok CPU)</td></tr>
<tr><td><strong>LingLoop-2-8B-A1.3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">8,227 MiB</td><td class="num">7,529.3 tok/s</td><td class="num">200.3 tok/s</td></tr>
<tr><td><strong>Nanbeige4.3-3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">9,249 MiB</td><td class="num">3,105.5 tok/s</td><td class="num">98.8 tok/s</td></tr>
<tr><td><strong>Compass VLD v6 2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,887 MiB</td><td class="num">4,773–11,192 tok/s</td><td class="num">429.3 avg / 459.5 peak</td></tr>
<tr><td><strong>LFM3-VL-2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,891 MiB</td><td class="num">3,799–5,031 tok/s</td><td class="num">389.4 avg / 455.9 peak</td></tr>
</tbody>
</table>
</div>

---

## 5. Points clés et reproductibilité

Tous les résumés par exécution, tableaux comparatifs et télémétrie matérielle de ce benchmark sont archivés sous `test/bench/analysis/2026-12-16-v51-vision-benchmark/` contre un instantané figé identique pour une comparabilité stricte.

### Quel modèle devriez-vous exécuter en local ?

- **Vous avez 32 GB de VRAM (RTX 5090) ?** Exécutez **`Qwen4-35B-A3B Ultra`** (84.4% Turn-1, 91.7% scénarios, 66.7% E2E à `1.7s` par tour), avec **`Qwen3.8-Flash-Next IQ3_S`** juste derrière quand le zoom de détail fin compte.
- **Vous avez 4–8 GB de VRAM ou des budgets edge portable/navigateur ?** **`Compass VLD v6 2B Q4_K_M`** offre la récupération multi-tours du navigateur (`58.3%`) en seulement `2,887 MiB` à `~211 ms` par tour — **mais associez les VLM compacts à des garde-fous explicites de confirmation/clarification** plutôt que d'attendre d'un checkpoint 2B qu'il porte seul le jugement de sécurité d'un modèle de classe 35B.
- **Ne confondez pas un petit nombre de paramètres avec un petit calcul :** comme l'a montré `Nanbeige4.3-3B` (`515.3 W`, `9,249 MiB` de VRAM à 65K de KV, `4.14M` tokens de prompt sur des arbres AX), un modèle texte dense de 3B peut brûler plus de puissance et de VRAM dans de vraies boucles d'agent qu'un VLM natif de 2B ou un MoE creux de 8B.
