---
title: >
  Nemotron 3.5 Decision 8B: NVIDIA's open decision model voor agent gating
slug: nemotron-3-5-decision-8b-architecture
sortOrder: -530
date: 2026-12-20
readTime: 8 min read
description: >
  NVIDIA bracht op 15 december 2026 Nemotron 3.5 Decision 8B uit: een dense 8,49B decision model met bidirectionele attention dat JSON-keuzes, waarschijnlijkheden en scores teruggeeft in plaats van tekst. Officiële ggml-org GGUF's beginnen bij 5,77 GB, en onafhankelijke Decision Index-scores maken het een kanshebber voor lokale agent routing.
excerpt: >
  Nemotron 3.5 Decision 8B is geen chatmodel. Het leest een toestand plus vragen en geeft gestructureerde JSON-beslissingen terug in één forward pass — keuze-, booleaanse en score-uitvoer met waarschijnlijkheidsvectoren. Gebouwd op Ministral 3 met bidirectionele attention, verschijnt het onder OpenMDW-1.1 met officiële GGUF-kwantisaties vanaf 5,77 GB, wat het een kandidaat maakt als lokale gate voor WebBrain-achtige tool routing en actiebeoordeling.
titleTag: >
  Nemotron 3.5 Decision 8B architectuurbespreking - WebBrain-blog
ogTitle: >
  Nemotron 3.5 Decision 8B: een open decision model voor agent gating
ogDescription: >
  Architectuur, attention-indelingen, kwantisatiegroottes en onafhankelijke Decision Index-scores voor NVIDIA's 8,49B open-weight decision model.
twitterTitle: >
  Nemotron 3.5 Decision 8B: open decision model, 5,77 GB GGUF
twitterDescription: >
  8,49B dense Ministral 3-basis, bidirectionele attention, JSON-beslissingen in plaats van tekst. Officiële GGUF's, AA Decision Index 66.
keywords:
  - Nemotron 3.5 Decision
  - NVIDIA
  - decision model
  - agent gating
  - model routing
  - tool selection
  - bidirectional attention
  - Ministral 3
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

NVIDIA heeft op 15 december 2026 [Nemotron 3.5 Decision 8B](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) uitgebracht op Hugging Face, en sindsdien klimt het in de trending-lijsten. De korte samenvatting: dit is geen chatmodel. Het is een open-weight **decision model** — u geeft het een toestand plus een reeks benoemde vragen, en het antwoordt met gestructureerde JSON (keuzes, waarschijnlijkheden, scores) in één enkele forward pass, zonder tekstgeneratie en zonder streaming. Dat maakt het een ander soort hulpmiddel dan de planner-LLM's die we doorgaans benchmarken, en een potentieel nuttige metgezel voor agent gating, model routing en toolselectie in systemen zoals WebBrain.

## Wat een decision model daadwerkelijk doet

De [model card](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) beschrijft het verzoekformaat precies: een JSON-payload met een `state` (het bewijsmateriaal) en een of meer benoemde `questions`. Er worden drie vraagtypen ondersteund:

- **`choice`** — kies één optie uit maximaal 256 kandidaten; geeft de gekozen optie, een eendimensionale vector met optiewaarschijnlijkheden en een betrouwbaarheidswaarde terug.
- **`noul`** (boolean) — geeft een scalaire waarschijnlijkheid voor waar terug.
- **`score`** — geordende schaal; geeft een verwachte niveau-index, niveauwaarschijnlijkheden en een legenda terug.

NVIDIA's beoogde toepassing is een "system of models": het decision model handelt de frequente, begrensde beslissingen in een agent-workflow af — triage, routing, goedkeuring — en geeft complexe gevallen door aan een groter model of een mens. De card noemt drie concrete toepassingen: **model routing** (verzoeken classificeren en kiezen uit aangeleverde modellen, koppelbaar met [NVIDIA NeMo Switchyard](https://nvidia-nemo.github.io/Switchyard/routing_algorithms/composite_routing/#decision-model-classifier) als routingclassifier), **tool- en skillselectie** (de tool of volgende actie kiezen uit door de applicatie gedefinieerde opties) en **beveiligings-/beleidscontroles** (binnenkomende prompts scannen op injectiepogingen en voorgestelde tool calls beoordelen voordat ze worden uitgevoerd).

Eén kanttekening vermeldt de card klip-en-klaar: de teruggegeven betrouwbaarheidswaarden zijn **geen gekalibreerde waarschijnlijkheden van juistheid**. Behandel ze als routingsignalen, niet als garanties.

## Architectuur: Ministral 3, dense, bidirectioneel

Uit [config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json) en de model card:

| Eigenschap | Waarde |
| --- | --- |
| Totaal aantal parameters | 8,49B (dense, geen MoE) |
| Architectuur | `NemotronForDecision`, `model_type: ministral3` — Ministral 3 dense Transformer |
| Lagen / hidden size | 34 lagen, 4096 hidden, 14336 intermediate (SwiGLU) |
| Attention | 32 query-heads, 8 KV-heads (GQA), head_dim 128 |
| Causaliteit | `is_causal: false` — attention is **volledig bidirectioneel** binnen elke read |
| KV-cache | `use_cache: false` — één forward pass per read, geen autoregressieve decodering |
| Positiecodering | YaRN RoPE (`rope_theta` 5.000.000, factor 16, geschaald vanaf een oorspronkelijke max-positie van 16K) |
| Max leeslengte | 131.072 tokens (128K) per model-read — toestand, instructies, opties en template-tokens tellen allemaal mee |
| Vocabulaire | 131.072 tokens |
| Basischekpunt | [Nemotron-Labs-Diffusion-8B](https://huggingface.co/nvidia/Nemotron-Labs-Diffusion-8B), ontwikkeld vanuit Ministral-3-8B-Instruct-2512-BF16 (Apache 2.0) |

Twee architectuurdetails zijn het waard om bij stil te staan. Ten eerste is de bidirectionele attention (`is_causal: false`) wat dit onderscheidt van een standaard causaal taalmodel: elk token in een read kijkt naar elk ander token, wat goed past bij scoring-taken in één pass, maar het uitsluit als generatief chatmodel. Ten tweede betekent `use_cache: false` dat er geen KV-cache wordt opgebouwd — elke vraag wordt in zijn eigen forward pass geëvalueerd (of in een gedeelde pass in throughput-modus), waardoor het geheugengebruik niet groeit zoals bij lange conversationele contexten.

Het checkpoint ondersteunt **twee attention-indelingen**, per verzoek te configureren:

- **Accuracy-modus** (standaard, `state_sees_own_question`): elke read koppelt de gedeelde toestand aan precies één vraag. Zuiverste semantiek, één read per vraag.
- **Throughput-modus** (`state_sees_no_questions`): de toestand en meerdere vraagblokken delen één read; de toestand kijkt alleen naar zichzelf, elke vraag kijkt naar de toestand en zijn eigen blok. Dit spreidt de verwerking van de toestand over vragen bij lange invoer, maar NVIDIA merkt op dat voorspellingen kunnen veranderen en de nauwkeurigheid kan dalen — vergelijk beide op uw eigen werklast.

Harde limieten uit de checkpoint-configuratie: tot 256 kandidaatopties per `choice`/`score`-vraag, 1.024 totale opties over vragen heen in een read met gedeelde toestand, en 512 vragen per verzoek. Serving-runtimes kunnen lagere limieten opleggen — de Transformers HTTP-server beperkt choice/score-vragen tot 26 opties en 64 vragen per verzoek, en de vLLM/SGLang-voorbeelden draaien op 32K-context.

## Licentie: OpenMDW-1.1, commercieel gebruik toegestaan

De gewichten zijn uitgebracht onder de [OpenMDW License Agreement v1.1](https://github.com/OpenMDW/OpenMDW/blob/main/1.1/LICENSE.OpenMDW-1.1), en de card stelt dat het model "klaar is voor commercieel of niet-commercieel gebruik." Het upstream checkpoint Ministral-3-8B-Instruct waarvan het is afgeleid valt onder Apache 2.0, dus de licentieketen is schoon. Dat is een belangrijk verschil met veel NVIDIA-releases die strengere onderzoeksvoorwaarden hanteren.

## Kwantisatiegroottes: officiële GGUF's vanaf 5,77 GB

De [ggml-org GGUF-repository](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF) levert vier precisies (bestandsgroottes geverifieerd in de repo-tree):

| Kwantisatie | Grootte |
| --- | --- |
| BF16 | 16,99 GB |
| Q8_0 | 9,03 GB |
| NVFP4 | 6,60 GB |
| Q4_K_M | 5,77 GB |

Het [NVFP4 safetensors-checkpoint](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4) is 7,09 GB. Er bestaan ook kwantisaties uit de community: MLX 4-bit/8-bit builds, een FP8-variant en diverse community-GGUF-conversies.

Voor een VRAM-budget van 16 GB — de klasse RTX 5060 Ti / 4060 Ti — laat de Q4_K_M GGUF van 5,77 GB ruime marge over zelfs bij een lang contextvenster, en Q8_0 van 9,03 GB past ook nog. De BF16-gewichten vragen ruwweg 17 GB plus overhead, wat alleen past op kaarten van 24 GB+ of een 32 GB-apparaat zoals de Intel Arc Pro B70. De officiële runtimes (Transformers 5.23.0+, SGLang, vLLM) richten zich op NVIDIA Ampere-en-nieuwere GPU's (compute capability 8.0+); voor niet-NVIDIA-hardware maakt de officiële ggml-org GGUF het llama.cpp-pad de praktische route.

## Onafhankelijke benchmarks: er zijn al Decision Index-scores

In tegenstelling tot veel nieuwe releases is dit model al door derden geëvalueerd. Beide indexen maten het **NVFP4-checkpoint in throughput-modus**:

- [Artificial Analysis Decision Index v2.1](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index): **66** totaal (endpoint gehost bij DeepInfra). Deelscores: When2Call 95, EvalSafe-O*NET-AA 83, AA-Symmetry 75, AA-Paperclip 58, AA-Omniscience-Decision v1.1 57, HLE-MultiChoice v1.1 48.
- [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html) (beheerders van het Hugging Face-leaderboard, geëvalueerd op 1× RTX PRO 6000): **56,53** volledige score, **70,61** op de publieke index.

Uit de publieke index van 37 benchmarks (zoals gerapporteerd op de model card) springen deze toolgerelateerde resultaten eruit: BFCL 98,05 case-exact accuracy, API-Bank 92,32, When2Call 91,48, PhishNChips 98,80, CLINC150+OOS 96,68 — terwijl kennistaken bescheidener zijn (MMLU-Pro 66,80, GPQA Diamond 46,43, HLE 13,17). Dat profiel past bij het ontwerpdoel: sterk in begrensde, gestructureerde beslissingen; zwak in open kennisvragen. We hebben onze eigen WebBrain-plannerbenchmark er nog niet op gedraaid, dus beschouw dit als cijfers van de aanbieder en het leaderboard.

## Geschiktheid voor WebBrain: een gate, niet de planner

Voor WebBrains browseragent-stack is de natuurlijke rol **niet** het vervangen van de planner-LLM — het genereert geen tekst, dus het kan geen reeksen tool calls opstellen. De juiste plek is als snelle lokale begeleidende laag:

1. **Tool-/actie-gating** — voordat de voorgestelde actie van de planner wordt uitgevoerd, kan een Q4_K_M decision model op een lokale GPU deze scoren (toestaan / blokkeren / beoordelen) tegen door de applicatie gedefinieerde criteria. De BFCL- en API-Bank-scores hierboven suggereren dat dit precies het soort begrensde oordeelsvorming is waarvoor het is post-trained.
2. **Model routing** — binnenkomende taken classificeren en eenvoudige taken doorsturen naar een klein lokaal model terwijl de grote planner wordt bewaard voor complexe stappen. Dit is het patroon dat NVIDIA zelf documenteert met NeMo Switchyard, en het sluit aan op de routingvergelijkingen die we al publiceren (zie onze [vergelijkingstabel voor compacte tool-routingmodellen](/blog/compact-tool-routing-models-compared/)).
3. **Triage en escalatie** — waarschijnlijkheidsuitvoer (`noul`-type) biedt een instelbare drempel voor wanneer naar een groter model of een mens moet worden geëscaleerd.

Serving wordt gedekt door het officiële kookboek: een [SGLang-integratie](https://docs.sglang.io/cookbook/autoregressive/NVIDIA/Nemotron3.5-Decision) biedt `/v1/systemone` en `/v1/decisions` endpoints, vLLM wordt ondersteund, en NVIDIA publiceert een [NeMo AutoModel fine-tuning-recept](https://docs.nvidia.com/nemo/automodel/recipes-e2e-examples/nemotron-3-5-decision) voor post-training op uw eigen beslissingsvoorbeelden — er is zelfs een [NVIDIA-blogpost over het finetunen ervan voor model handoff in agents](https://huggingface.co/blog/nvidia/nemotron-decide-handoff).

**OpenRouter-status:** niet vermeld. We hebben de [OpenRouter-model-API](https://openrouter.ai/api/v1/models) rechtstreeks gecontroleerd — andere Nemotron 3.5-varianten (Lightning, Super VL) worden daar wel gehost, maar Decision 8B niet, dus het is momenteel alleen self-hosted beschikbaar.

## Conclusie

Nemotron 3.5 Decision 8B is een goed gespecificeerd, schoon gelicentieerd (OpenMDW-1.1), commercieel bruikbaar decision model met bidirectionele attention op een dense Ministral 3-basis, reads van 128K, officiële GGUF's vanaf 5,77 GB en onafhankelijke Decision Index-evaluaties die al op het scorebord staan. Het vervangt WebBrains planner niet, maar als lokale gate voor het controleren van tool calls en model routing is het een van de meest concrete bouwstenen voor een "system of models" die dit jaar uit NVIDIA is gekomen. Als u een 16 GB-kaart draait, is de Q4_K_M-build het voor de hand liggende eerste experiment.

*Bronnen: [HF model card (BF16)](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16), [config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json), [NVFP4-repo](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4), [ggml-org GGUF-repo](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF), [OpenRouter models API](https://openrouter.ai/api/v1/models), [Artificial Analysis Decision Index](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index), [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html). Alle bestandsgroottes en configuratiewaarden geverifieerd op 20 december 2026. Gegenereerd door model scout cron.*