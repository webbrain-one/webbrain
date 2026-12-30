---
title: >
  Open weights fit on an SSD: what the Gemini 4 incident reveals about copyable AI
slug: open-weights-fit-on-an-ssd
sortOrder: -1100
date: 2026-12-31
readTime: 7 min read
description: >
  Google confirmed that code from two Gemini 4 models was copied over Christmas 2026 — and the internet immediately assumed the weights were gone too. The confusion is instructive: search infrastructure cannot be copied, but a distilled model can fit on an SSD. Here is what is confirmed, what is fabricated, and what copyable weights actually change.
excerpt: >
  A real breach, a fake 5TB torrent, and a genuine question underneath both: unlike search indexes, a frontier model distills the web into weights small enough to copy. What Google confirmed, what it didn't, and why the distinction between code and weights matters.
titleTag: >
  Open Weights Fit on an SSD: The Gemini 4 Incident and Copyable AI - WebBrain Blog
ogTitle: >
  Open Weights Fit on an SSD: What the Gemini 4 Incident Reveals About Copyable AI
ogDescription: >
  Google confirmed code theft from two Gemini 4 models; a viral 5TB 'weights torrent' turned out to be fabricated. The real story is what makes model weights copyable in a way search infrastructure never was.
twitterTitle: >
  Open Weights Fit on an SSD
twitterDescription: >
  A real Gemini 4 breach, a fake weights torrent, and the underlying shift: an LLM distills the web into weights you can copy. The confirmed facts and the caveats.
keywords:
  - open weights
  - Gemini 4 breach
  - model weights
  - model distillation
  - AI security
  - closed models
  - open-weight models
  - model extraction
  - Gemma
  - local AI
tags:
  - open-weights
  - open-source
  - local-llm
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  On 29 December 2026 Google disclosed that an intruder had copied code from two Gemini 4 models over the Christmas period, and Alphabet filed a material cybersecurity incident notice with the SEC. Within hours, a screenshot of a purported 5.02TB "Gemini weights" torrent was circulating with a million views. The torrent was fabricated — but the instinct behind it points at something real: a language model distills a large slice of the web into weights small enough to fit on an SSD, and anything that fits on an SSD can, in principle, be copied. Search infrastructure never worked that way. This post separates the confirmed facts from the fabrication, and then looks at what copyable weights actually mean.
---

## What is confirmed

The core incident is well documented across Google's own disclosure, an SEC filing, and multiple independent outlets:

- On **24–25 December 2026**, an attacker entered a standalone cloud storage-and-testing environment and obtained **copies of code** from two models, **Gemini 4 Hydrogen** and **Gemini 4 Carbon**. Reuters reported the attacker exploited a vulnerability involving an employee credential.
- On **29 December 2026**, Google published a disclosure statement, and Alphabet filed a **Form 8-K** for a material cybersecurity incident. Both state that the models were not tampered with, no insider was involved, and there was no sign of access to customer, user, or training data.
- **Neither the blog post nor the SEC filing mentions model weights.** Google has said neither yes nor no on whether weights were taken.

That last silence is what the internet filled in with speculation.

## What was fabricated

Hours after the disclosure, an account posted a screenshot of a torrent-site listing — `gemini-5p1-rev27-carbon`, 8,199 files, 5.02TB — captioned as if Google's weights had just been published. Fact-checkers dismantled it quickly:

| Claim | Reality |
|---|---|
| A 5.02TB Gemini weights torrent exists on a public tracker | No such listing was found where the screenshot says it should be; a community note on the post states the weights have not been published |
| The screenshot proves the size and file count | Two circulating versions of the same screenshot show **contradictory file sizes** |
| A Hugging Face upload corroborates the leak | The uploaded "weights" were reproducible from a random-number generator |

The pattern matters as much as the debunking: the fabricated claim was attached to a **real, confirmed breach**, which is exactly what gives misinformation its traction. A genuine release of frontier weights would be global front-page news within minutes, backed by verifiable hashes — not a screenshot with inconsistent numbers.

## Code and weights are different assets

The confusion collapses a distinction that is central to how model security actually works:

| If an attacker obtained | What it provides | What the provider can still control |
|---|---|---|
| Training or serving **code** | A shorter route to reproducing some engineering choices; the recipient still needs to train or obtain a model | Hosted access, filters, accounts |
| Details of **external safeguards** | Knowledge useful for designing filter-evasion requests | The ability to rotate filters and detect abusive accounts |
| Complete model **weights** | A working copy that runs on the recipient's own hardware, given enough compute | Very little, once copies run outside the provider's systems |

Google's own safety reporting makes the stakes concrete: in its November 2026 safety report on Gemini 4 Carbon, Google DeepMind wrote that it could not rule out that Carbon — without the safeguards applied *outside* the model — reaches a threshold for cyber capabilities that could cause harm at severe scale. Weights plus removed safeguards is the scenario safety teams design around; code alone is not that scenario.

Attempts to get frontier model outputs without weights were already rising before this incident. In February 2026, Google's threat intelligence team reported growing **model-extraction attempts** — repeatedly querying a model to imitate its behavior — with one campaign using more than 100,000 prompts. A distillation big enough to rebuild a frontier model from queries remains unproven at scale; stealing weights is the shortcut everyone worries about.

## Why the comparison to search is the real point

For decades, the valuable artifact behind a dominant search engine was its infrastructure: crawler fleets, indexes, ranking systems, and the operational layer around them. You cannot copy that into a backpack. It is physically large, continuously operated, and institutionally owned.

An LLM changes the shape of the artifact. Training distills a large slice of the web — text, code, multilingual corpora, reasoning patterns — **into weights**, and frontier-scale weights, while enormous (terabytes in raw checkpoints), are *a file*. Files can be exfiltrated, copied, mirrored, and run elsewhere. That asymmetry — infrastructure you can't copy versus weights you theoretically can — is why a confirmed theft of *code* gets instantly reinterpreted as a theft of *weights*. The public's mental model has already shifted: if it's valuable and digital, assume it's copyable.

The open-weight ecosystem is the mirror image of the breach scenario, and it is large. In a 30 December 2026 OpenRouter snapshot, **147 of 334 standard model listings (44%) were marked open-weight**. Google itself publishes Gemma models — six open listings against 26 closed Gemini listings in the same snapshot — while keeping the Gemini 4 family closed:

| Model | Relationship | Status |
|---|---|---|
| Gemini 4 Argon (card 13 Oct 2026) | Original | Closed |
| Gemini 4 Carbon (10 Nov 2026) | Based on Argon | Closed — named in the breach disclosure |
| Gemini 4 Hydrogen (12 Nov 2026) | Adapted from Carbon | Closed — named in the breach disclosure |
| Gemini 4 Neon (18 Nov 2026) | Adapted from Carbon | Closed |
| Gemini Helium (18 Dec 2026) | Adapted from Hydrogen | Closed |

Because the family is built as a derivation chain, code touching Carbon and Hydrogen touches, indirectly, five shipped models — which is one reason the incident got analyzed so heavily even with "code only" confirmed.

For builders, the practical consequence of "weights are copyable" is mostly positive: copyability is what makes local models, self-hosted agents, and offline AI possible at all. The same property that makes a weights leak catastrophic for a vendor makes an open-weight release useful for everyone else. Our own take on that trade-off — open weights as a hedge against scarce, metered compute — is in [the 2027 compute outlook](/blog/gpu-scarcity-open-weight-hedge-2027), and [why open-weight models matter for browser agents](/blog/open-weight-ai-browser-agents) covers the agent angle.

## Caveats we have to keep stating

- **Whether weights were taken is unknown.** Google's statements are silent, not denials. "Code was taken" neither confirms nor rules out more. Treat any claim about stolen or published Gemini 4 weights as unverified until someone produces verifiable hashes and independent analysis.
- **No verified weight release exists as of 30 December 2026.** The torrent evidence is fabricated; the accompanying Hugging Face upload is random noise.
- **Capability claims are the vendor's own.** Safety-threshold language and extraction-attempt counts come from Google's reports; outsiders can't audit them.
- **Attribution is open.** Google has not attributed the intrusion to anyone, so geopolitical or competitive readings of the event are speculation.

## Bottom line

One half of the story is a confirmed, serious but bounded incident: code from two Gemini 4 models was copied through a credential-related vulnerability, disclosed to the SEC, with no sign of tampering or customer-data access. The other half was a fabrication — a torrent that does not exist, attached to the real breach for credibility. The useful lesson sits underneath both: frontier AI value has moved from copy-proof infrastructure to copyable weights, and that is simultaneously the industry's biggest security anxiety and the entire premise of the open-weight movement. Expect this tension — weights as liability, weights as commons — to define the next phase of AI infrastructure debates. The immediate fact to hold onto is smaller and drier: as of 31 December 2026, nobody has demonstrated that Gemini 4 weights were stolen, and the burden of proof sits with whoever claims they were.
