// Shared by the localized homepage, English search pages and video walkthroughs.
// Expand before translations so the browser feature labels follow the locale.
const HERO_PROOF = `    <div class="hero-proof">
      <a class="hero-proof-cell" href="https://chromewebstore.google.com/detail/webbrain/ljhijonmfahplgbbacgcfnaihbjljhhb" target="_blank" rel="noopener noreferrer">
        <span class="hero-proof-label hero-proof-featured">
          <img class="hero-proof-icon" src="/assets/browser-chrome.svg" alt="" aria-hidden="true" width="15" height="15" decoding="async" draggable="false">
          {{t:hero.proof.chrome_featured}}
        </span>
      </a>
      <a class="hero-proof-cell" href="https://blog.mozilla.org/addons/2026/11/20/developer-spotlight-webbrain/" target="_blank" rel="noopener noreferrer">
        <span class="hero-proof-label hero-proof-featured">
          <img class="hero-proof-icon" src="/assets/browser-firefox.svg" alt="" aria-hidden="true" width="15" height="15" decoding="async" draggable="false">
          {{t:hero.proof.firefox_featured}}
        </span>
      </a>
      <a class="hero-proof-cell" href="https://www.producthunt.com/products/webbrain" target="_blank" rel="noopener noreferrer">
        <span class="hero-proof-label hero-proof-hunt">
          <svg class="hero-proof-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#da552f"/><path fill="#fff" d="M9 6.5h4.5a4 4 0 1 1 0 8H12v3H9v-11Zm3 3v2h1.5a1 1 0 1 0 0-2H12Z"/></svg>
          {{t:hero.proof.product_hunt}}
        </span>
      </a>
      <a class="hero-proof-cell" style="display: none" href="https://www.marktechpost.com/2026/07/02/meet-webbrain-an-open-source-local-first-ai-browser-agent-that-reads-pages-and-automates-tasks-in-chrome-and-firefox/" target="_blank" rel="noopener noreferrer">
        <span class="hero-proof-label hero-proof-press">
          <img class="hero-proof-icon" src="/assets/marktechpost.svg" alt="" aria-hidden="true" width="15" height="15" decoding="async" draggable="false">
          MarkTechPost
        </span>
      </a>
    </div>`;

const VOICES = `<section class="section voices-section" id="voices" lang="en" dir="ltr" aria-labelledby="voices-title">
  <h2 id="voices-title">Word on the web</h2>
  <div class="voices-grid">
    <figure class="voice">
      <img class="voice-portrait" src="/assets/voices/chris-messina.png" alt="Illustrated portrait of Chris Messina" width="76" height="76" loading="lazy" decoding="async">
      <blockquote cite="https://www.producthunt.com/products/webbrain">“The power of this approach is that the assistant has access to your sessions, cookies, and context — <em>intact</em>.”</blockquote>
      <figcaption>
        <span class="voice-name">Chris Messina</span>
        <a class="voice-source" href="https://www.producthunt.com/products/webbrain" target="_blank" rel="noopener noreferrer">Product Hunt</a>
      </figcaption>
    </figure>
    <figure class="voice voice-featured">
      <img class="voice-portrait" src="/assets/voices/robert-scoble.png" alt="Illustrated portrait of Robert Scoble" width="90" height="90" loading="lazy" decoding="async">
      <blockquote cite="https://x.com/Scobleizer/status/2098481418687123967">“Makes Google Chrome a lot more useful.”</blockquote>
      <figcaption>
        <span class="voice-name">Robert Scoble</span>
        <a class="voice-source" href="https://x.com/Scobleizer/status/2098481418687123967" target="_blank" rel="noopener noreferrer">X / Scobleizer</a>
      </figcaption>
    </figure>
    <figure class="voice">
      <img class="voice-portrait" src="/assets/voices/scott-devaney.png" alt="Illustrated portrait of Scott DeVaney" width="76" height="76" loading="lazy" decoding="async">
      <blockquote cite="https://blog.mozilla.org/addons/2026/11/20/developer-spotlight-webbrain/">“WebBrain offers an impressively robust free tier of usage.”</blockquote>
      <figcaption>
        <span class="voice-name">Scott DeVaney</span>
        <a class="voice-source" href="https://blog.mozilla.org/addons/2026/11/20/developer-spotlight-webbrain/" target="_blank" rel="noopener noreferrer">Mozilla</a>
      </figcaption>
    </figure>
    <!-- Held back for now: the MarkTechPost quote and Asif Razzaq's portrait
         stay in the markup, display:none, so they are one attribute away from
         coming back. Out of the visible order so no grid column or divider is
         spent on them. -->
    <figure class="voice" style="display: none">
      <img class="voice-portrait" src="/assets/voices/asif-razzaq.png" alt="Illustrated portrait of Asif Razzaq" width="76" height="76" loading="lazy" decoding="async">
      <blockquote cite="https://www.marktechpost.com/2026/07/02/meet-webbrain-an-open-source-local-first-ai-browser-agent-that-reads-pages-and-automates-tasks-in-chrome-and-firefox/">“Run the agent against a local model, and no page data leaves your machine.”</blockquote>
      <figcaption>
        <span class="voice-name">Asif Razzaq</span>
        <a class="voice-source" href="https://www.marktechpost.com/2026/07/02/meet-webbrain-an-open-source-local-first-ai-browser-agent-that-reads-pages-and-automates-tasks-in-chrome-and-firefox/" target="_blank" rel="noopener noreferrer">MarkTechPost</a>
      </figcaption>
    </figure>
  </div>
</section>`;

export function withSocialProof(template) {
  return template.replace('{{hero_proof}}', () => HERO_PROOF).replace('{{voices}}', () => VOICES);
}
