---
title: What's new in 53.0.0
slug: whats-new-in-53
date: 2026-12-19
readTime: 4 min read
description: Explore six changes in WebBrain 53.0.0 for Chrome and Firefox, from checking a quote on a page to marking up screenshots and reusing prompts.
excerpt: Compare the old and new screens for page actions, translation, PDF navigation, screenshot markup, saved prompts and video downloads.
keywords:
  - WebBrain 53.0.0
  - page actions
  - saved prompts
  - screenshot markup
  - PDF navigation
  - translation
tags:
  - release
html: true
layout: gallery
lede: Explore six changes in WebBrain for Chrome and Firefox. Select a screenshot to see both versions side by side.
---

<section id="extension" class="grid" aria-label="Extension changes">
  <section class="card" id="page-actions" aria-labelledby="page-actions-title">
    <div class="row">
      <h2 id="page-actions-title">Page actions</h2>
      <p class="origin">Side panel · Next to History</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/chat-before.png" width="816" height="480" alt="Chat toolbar with History and New chat" loading="lazy">
      <figcaption>The page suggestions disappeared once a conversation started.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-actions.png" width="816" height="562" alt="Page actions menu open above a chat">
      <figcaption><h3>Open the menu</h3><p>Click the page icon next to History to get back to the tools for this page without leaving your chat.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/source-link.png" width="816" height="480" alt="Show on page below a quoted answer" loading="lazy">
      <figcaption><h3>Find a quote</h3><p>Choose Show on page under an answer to find the exact wording in the original document.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/check-claims.png" width="816" height="510" alt="A matching sentence and the Check these claims button" loading="lazy">
      <figcaption><h3>Check a claim</h3><p>Select a matching passage to read it in context. Use Check these claims to ask about the evidence behind an answer.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/saved-passages.png" width="816" height="1026" alt="Two saved passages selected for comparison" loading="lazy">
      <figcaption><h3>Compare passages</h3><p>Save a passage from each site. In Saved selections, pick two to six and ask what differs. Only the chosen excerpts and their source details go into the comparison.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-walkthrough.png" width="816" height="616" alt="First stop in a guided tour of a page" loading="lazy">
      <figcaption><h3>Read in sections</h3><p>Choose Walk me through this page to move between headings or PDF pages. Pause at any section to ask about it.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/link-preview.png" width="816" height="524" alt="Preview with the destination address and nearby text" loading="lazy">
      <figcaption><h3>Preview a link</h3><p>Check where a link leads and read the text around it before deciding whether to follow it.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/area-preview.png" width="816" height="1110" alt="Selected area of a traffic chart ready for review" loading="lazy">
      <figcaption><h3>Explain an area</h3><p>Draw a box around a chart or diagram. Review the crop in your draft before sending it to an image-capable model.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/selection-before.png" width="668" height="660" alt="Earlier selection menu without Copy and save" loading="lazy">
      <figcaption>The selection menu offered questions and rewrites. Keeping a quote with its source took a separate step.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/copy-source.png" width="668" height="876" alt="Copy and save menu for a selected passage" loading="lazy">
      <figcaption><h3>Copy with source</h3><p>Select text and open More → Copy & save. Keep the quote with its source, copy Markdown, or save it on this device.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="language" aria-labelledby="language-title">
    <div class="row">
      <h2 id="language-title">Translation and writing</h2>
      <p class="origin">Select text · Translate or Proofread</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/translation-before.png" width="872" height="438" alt="Earlier translation card showing one result" loading="lazy">
      <figcaption>The card showed one translation and a field for follow-up questions.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/alternatives.png" width="872" height="704" alt="Two English translations with usage notes">
      <figcaption><h3>Alternatives</h3><p>Does “atmosphere” or “mood” fit better? Choose Alternatives to see different translations and when to use each one.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/translation.png" width="872" height="570" alt="Standard translation with a Style menu" loading="lazy">
      <figcaption><h3>Standard translation</h3><p>Choose a language and style, then copy the result. Switch back to a style you already tried in this card to see its answer again.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/dictionary.png" width="872" height="704" alt="Dictionary view with a definition and example sentence" loading="lazy">
      <figcaption><h3>Dictionary</h3><p>For a word or phrase up to 120 characters, choose Dictionary to ask your model for a definition and an example.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/proofread-before.png" width="872" height="540" alt="Original proofreading card with a single rewrite" loading="lazy">
      <figcaption>Proofread suggested a correction without a choice of writing styles.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/proofread.png" width="872" height="628" alt="Shorter rewrite of a sentence about parks" loading="lazy">
      <figcaption><h3>Revise a draft</h3><p>Make a sentence clearer, shorter, more formal or friendlier. In supported text fields, your original draft stays put while you review the suggestion.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="sources" aria-labelledby="sources-title" data-prior="Early preview">
    <div class="row">
      <h2 id="sources-title">Sources and PDFs</h2>
      <p class="origin">Saved links · References · PDF viewer</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/links-before.png" width="816" height="498" alt="Earlier preview of the link list without checkboxes" loading="lazy">
      <figcaption>The early preview let you search for links and inspect one destination at a time.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/save-links.png" width="816" height="878" alt="Three public links selected in a list">
      <figcaption><h3>Save several links</h3><p>Select several links at once in Preview a link. Keep up to 100 public links on this device and copy your reading list as Markdown.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/references-before.png" width="816" height="662" alt="Earlier preview with one saved selection" loading="lazy">
      <figcaption>Saved passages included a source link. There was no way to copy the references together.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/references.png" width="816" height="978" alt="Reference formats and in-text citation options" loading="lazy">
      <figcaption><h3>Cite a passage</h3><p>Copy references as APA, MLA, BibTeX or Markdown. You can also draft an in-text citation. Check the names, dates and page numbers before you cite.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/pdf-before.png" width="816" height="974" alt="A figure in the earlier PDF viewer" loading="lazy">
      <figcaption>After following a reference, you had to find your way back to the page you were reading.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/pdf-back.png" width="816" height="974" alt="Back to page 1 beneath a figure on page 3" loading="lazy">
      <figcaption><h3>Return to your page</h3><p>Follow a figure or citation, then choose Back to page. In text PDFs up to 100 pages, WebBrain can also find unique numbered references and English figure or table labels.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="screenshots" aria-labelledby="screenshots-title">
    <div class="row">
      <h2 id="screenshots-title">Screenshot markup</h2>
      <p class="origin">Screenshot preview · Mark up</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/screenshot-before.png" width="816" height="626" alt="Save as button below a screenshot" loading="lazy">
      <figcaption>You could save the original PNG and open it in another app to mark it up.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/markup.png" width="816" height="922" alt="A highlighted total, arrow and covered address in a chart">
      <figcaption><h3>Mark up a copy</h3><p>Point to a spike, highlight a number or cover a detail. Save PNG copy exports your edits. The original and any image already attached to chat stay unchanged.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/mark-up-button.png" width="816" height="626" alt="Mark up next to Save as in the preview" loading="lazy">
      <figcaption><h3>Open the editor</h3><p>Run /screenshot and choose Mark up beside Save as. You can draw with the arrow keys and undo with Ctrl+Z or Cmd+Z.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="prompts" aria-labelledby="prompts-title">
    <div class="row">
      <h2 id="prompts-title">Saved prompts</h2>
      <p class="origin">Message box · /prompts</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/commands-before.png" width="816" height="488" alt="Earlier command suggestions for /pr" loading="lazy">
      <figcaption>Typing /pr offered existing commands like progress and print. You had to paste a recurring prompt yourself.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompt-library.png" width="816" height="832" alt="Saved prompts for a weekly report and meeting notes">
      <figcaption><h3>Prompt library</h3><p>Save up to 50 prompts on this device. Search by name or by a phrase in the prompt, then insert one into your draft.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompts-command.png" width="816" height="488" alt="Command suggestions including /prompts" loading="lazy">
      <figcaption><h3>Find a prompt</h3><p>Type /prompts to open the library or add a search term, like /prompts weekly, to narrow the results.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/edit-prompt.png" width="816" height="828" alt="Editing the instructions for a weekly traffic report" loading="lazy">
      <figcaption><h3>Edit instructions</h3><p>Give the prompt a name and save the instructions you want to reuse. You can edit or delete it later.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/insert-prompt.png" width="816" height="436" alt="Weekly report prompt in the message box" loading="lazy">
      <figcaption><h3>Review before sending</h3><p>Choose Insert to put the text in the message box. Adjust the dates or add a question for the current page, then send it yourself.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="downloads" aria-labelledby="downloads-title">
    <div class="row">
      <h2 id="downloads-title">Video downloads</h2>
      <p class="origin">Public video pages · Download options</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/download-before.png" width="816" height="604" alt="Download suggestion without a menu" loading="lazy">
      <figcaption>The download suggestion offered the default file in one click.</figcaption>
    </figure>
    <figure data-options>
      <img src="/assets/blog/53/download-options.png" width="816" height="604" alt="Download options for a public video">
      <figcaption><h3>Quality and audio</h3><p>Choose a maximum of 360p or 720p, or request just the audio. Try the menu in this preview. It won’t start a download.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/download-button.png" width="816" height="604" alt="Arrow beside the regular download suggestion" loading="lazy">
      <figcaption><h3>Keep the default</h3><p>The main button still requests the default file. On supported public posts, the arrow appears when the built-in download service is available.</p></figcaption>
    </figure>
  </section>
</section>

<section class="web" id="guides" aria-labelledby="guide-title">
  <h2 id="guide-title">On the website</h2>
  <div class="grid">
    <section class="card">
      <img src="/assets/blog/53/compare-prices.png" width="1316" height="435" alt="How to save rental terms from two shops and compare the total cost" loading="lazy">
      <div class="site-txt">
        <h3>Compare rental prices</h3>
        <p>Which bike rental costs less once you add a helmet? Save both shops’ terms and check the daily total.</p>
        <a href="/ai-web-research/">Read the guide ↗</a>
      </div>
    </section>
    <section class="card">
      <img src="/assets/blog/53/read-paper.png" width="1316" height="464" alt="Three steps to review a finding and verify its citation" loading="lazy">
      <div class="site-txt">
        <h3>Check a paper’s findings</h3>
        <p>Trace a headline claim to the result that supports it and check the paper’s status before citing it.</p>
        <a href="/ai-research-assistant/">Read the guide ↗</a>
      </div>
    </section>
    <section class="card">
      <img class="before" src="/assets/blog/53/compound-before.png" width="1316" height="560" alt="Earlier instructions for checking a compound record" loading="lazy">
      <img src="/assets/blog/53/compound.png" width="1316" height="632" alt="Updated steps for returning to a compound summary and copying a value with its source" loading="lazy">
      <div class="site-txt">
        <h3>Look up a compound</h3>
        <p>Reopen the caffeine summary from Page actions and copy a value with its unit and the original record link.</p>
        <a href="/use-cases/summarize-pubchem-compounds/">Read the guide ↗</a>
      </div>
    </section>
  </div>
</section>

<section class="notes" aria-labelledby="privacy-title">
  <h2 id="privacy-title">A change to sharing</h2>
  <p>Help Improve WebBrain is off by default. You can opt in during setup or in Settings → Advanced. If you opt in, eligible screenshots are stored without masking. WebBrain skips captures when it detects sensitive fields or private conversations. <a href="/privacy">Read the privacy policy</a>.</p>
  <p class="origin">These Chrome screenshots use sample data and example model replies. The earlier Sources and PDFs screens come from a development preview. The video menu is interactive here, but it won’t download a file.</p>
</section>
