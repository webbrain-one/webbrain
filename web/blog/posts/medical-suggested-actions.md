---
title: >
  WebBrain reads the medicine cabinet: suggested actions for drug labels, compounds, and health pages
slug: medical-suggested-actions
sortOrder: -305
date: 2026-12-14
readTime: 4 min read
description: >
  Open an FDA drug label on DailyMed, a compound on PubChem, a MedlinePlus condition page, or CDC/WHO guidance and WebBrain's side panel now offers one-click medical actions: summarize the label, pull side effects and interactions, summarize a compound, explain a condition in plain language, or summarize public-health guidance.
excerpt: >
  WebBrain's suggested-action pills now cover a medical vertical. On DailyMed labels you get Summarize this drug label and Side effects & interactions; PubChem compounds get a summary with formula and hazards; MedlinePlus pages get a plain-language explanation; and CDC/WHO guidance gets a dated summary — all read-only, with a not-medical-advice disclaimer.
titleTag: >
  Suggested actions for drug labels, compounds, and health pages — WebBrain Blog
ogTitle: >
  WebBrain for health: drug labels, compounds, conditions, guidance
ogDescription: >
  One-click drug-label summaries, side effects and interactions, compound summaries via PubChem, plain-language condition explainers, and CDC/WHO guidance summaries — read-only, in Chrome and Firefox.
twitterTitle: >
  WebBrain now reads the medicine cabinet
twitterDescription: >
  DailyMed labels, PubChem compounds, MedlinePlus pages and CDC/WHO guidance now get one-click read-only summaries and explainers. Chrome and Firefox.
keywords:
  - WebBrain
  - DailyMed
  - PubChem
  - MedlinePlus
  - drug label
  - FDA
  - side effects
  - interactions
  - CDC
  - WHO
  - browser agent
  - Chrome extension
tags:
  - DailyMed
  - PubChem
  - MedlinePlus
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **The sixth slice of [issue #335](https://github.com/webbrain-one/webbrain/issues/335) is for medical reference.** Open an FDA drug label on DailyMed and the side panel offers **Summarize this drug label** and **Side effects & interactions**. A PubChem compound gets **Summarize this compound**, pulling the formula and computed properties from the free PubChem API. A MedlinePlus encyclopedia or drug-info page gets **Explain this condition** in plain language. CDC and WHO pages get **Summarize this guidance** with the issuing body and date. Everything is read-only — WebBrain never doses, prescribes, or diagnoses — and every summary says plainly that it is not medical advice.
---

## The same pattern, on reference documents

Drug labels, compound records and health-encyclopedia pages are long, structured, and already open — exactly what suggested actions are for. Detection is URL-shaped, and where a free, reliable API exists (PubChem's PUG REST), the prompt names it; the rest read the page directly.

## Drug labels (DailyMed)

- **Summarize this drug label** reads the label (a PDF label goes through the same `read_pdf` path as paper PDFs) and reports the drug and strength/form, approved indications, dosing, contraindications, key warnings, notable interactions, and special populations, each tied to its section.
- **Side effects & interactions** pulls the common and serious adverse reactions, any boxed warning, contraindications, and the clinically important interactions with what to watch for.

## Compounds (PubChem)

**Summarize this compound** reads the PubChem page and calls the free PUG REST endpoint for molecular formula, weight and structure, then reports identity, uses and the key hazards on the page — as a quick orientation, not a substitute for a full safety data sheet.

## Conditions and guidance

- A MedlinePlus encyclopedia or drug-info page gets **Explain this condition**: what it is, causes and risk factors, symptoms, how it is diagnosed and treated, and when to seek care — in plain language.
- CDC and WHO pages get **Summarize this guidance**: the issuing body and date, who it applies to, the key recommendations, and any caveats or evidence strength.

## Read-only, and honest about what it is not

Nothing here doses, prescribes, or diagnoses. Every action is Ask-mode and read-only, and each carries a **not medical advice** disclaimer that tells you to confirm with a clinician. ClinicalTrials.gov is already handled by the scientific-paper slice, so it is not repeated.

## Availability

Chrome and Firefox, in WebBrain 50.10.0 and later. This is the medical slice of [issue #335](https://github.com/webbrain-one/webbrain/issues/335); the scientific, programmer, student, legal and finance slices shipped before it, and patents is planned next on the same pattern.
