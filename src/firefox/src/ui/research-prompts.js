// Used by the explicit selection shortcut and the paper actions. Keep this
// import-free so the same instructions also work in the background worker.
export const VERIFY_CITATIONS_TASK =
  'Verify up to three cited claims. Pair each claim with its actual in-text citation and bibliography entry. ' +
  'If no citation is identifiable, ask for one. Never substitute an unrelated paper. ' +
  'For external lookups use only public identifiers or published titles, never private text or the selected passage. ' +
  'Resolve the exact cited version by DOI, PMID or arXiv ID, checking title, authors and year. ' +
  'Locate the claim, bibliography and cited result yourself. No page numbers are needed from the user. ' +
  'Check both PDF tool results first. When claimContext, bibliography and candidatePassages contain the evidence, answer directly without refetching. ' +
  'Compare the exact row, column, units and conditions in BOTH papers. Never infer a score by subtracting a rounded improvement. ' +
  'For missing evidence use fetch_url or research_url for the primary source and read_pdf with continuationArgs for accessible PDFs. ' +
  'For each pair report the claim, direct source link and version, a short exact quote in double quotes with page, section or table, and one verdict: supported, partly supported, contradicted, or unverified. ' +
  'Explain scope or condition differences. Mark abstract-only access. A metadata match alone cannot confirm a claim. ' +
  'If the version, text or evidence cannot be checked, say why and mark unverified. Never invent quotes, links or locations.';

export const PAPER_REVIEW_TASK =
  'Review this paper as a critical reader. State the central claim and its strongest evidence, then assess up to three issues that could change the conclusion. ' +
  'Cross-check the headline numbers in the abstract and prose against tables or figures, including units and denominators. ' +
  'For each issue assign severity (major or minor), identify the relevant method, assumption, comparison or result, explain why it matters and suggest a concrete check. ' +
  'Adapt to the study design or proof. Separate reported limitations from your own concerns. Finish with the narrowest conclusion the evidence supports.';

export const PAPER_AUDIT_TASK =
  'Compare the main result with its public implementation. Use the supplied repository if given, otherwise look for one linked by the paper or authors. ' +
  'Verify the paper–repository match before comparing. If uncertain, stop and explain. ' +
  'Use read-only GET requests with fetch_url for the README and up to four relevant source or configuration files. ' +
  'Record the inspected commit or tag when available. Compare the paper’s data split, preprocessing, settings and metric to what the code actually does. ' +
  'For each check show the paper location, a direct file link pinned to the revision when verified, the function or line if known, and match, mismatch or unclear. ' +
  'Distinguish defaults from the settings actually used. Never execute code, install dependencies or claim reproduction.';

export const RESEARCH_EVIDENCE =
  'Name the version and access level (full text, partial, abstract-only or metadata) for each source used. ' +
  'Link directly to the version read and cite the page, section or table where available. Flag missing evidence. Never invent details.';
