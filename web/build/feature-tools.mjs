// Shared by the homepage and selected search pages. {{tool_path:<slug>}} is
// replaced per locale by build.mjs so the links follow the visitor's language.
export const FEATURE_TOOLS = `  <ul class="feature-tools">
    <li><a href="{{tool_path:video-downloader}}">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>
      </svg>
      {{t:features.video_download}}
    </a></li>
    <li><a href="{{tool_path:full-page-screenshot}}">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 7V4a1 1 0 0 1 1-1h3m10 0h3a1 1 0 0 1 1 1v3M3 17v3a1 1 0 0 0 1 1h3m10 0h3a1 1 0 0 0 1-1v-3"/>
        <rect x="8" y="5.5" width="8" height="13" rx="1"/>
      </svg>
      {{t:features.full_screenshot}}
    </a></li>
    <li><a href="{{tool_path:screen-recorder}}">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="2" y="3" width="20" height="15" rx="3"/><circle cx="12" cy="10.5" r="3.25" fill="currentColor" stroke="none"/><path d="M8 21h8"/>
      </svg>
      {{t:features.screen_recording}}
    </a></li>
    <li><a href="{{tool_path:ai-form-filler}}">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 8h10M7 12h5m-5 4h2m4-1 1.5 1.5L18 13"/>
      </svg>
      {{t:features.form_filler}}
    </a></li>
  </ul>`;

export const FEATURE_TOOLS_STYLES = `    .feature-tools {
      margin: 28px 0 0;
      padding: 10px 0;
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 4px 16px;
      list-style: none;
      border-block: 1px solid var(--tint-strong, var(--border));
    }
    .feature-tools a {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      height: 100%;
      min-height: 44px;
      color: var(--text);
      font-size: 15px;
      font-weight: 600;
      line-height: 1.35;
      text-decoration: none;
      text-underline-offset: 4px;
      overflow-wrap: anywhere;
      text-wrap: balance;
    }
    .feature-tools svg { flex: none; color: #edb574; }
    [data-theme="light"] .feature-tools svg { color: #99541b; }
    .feature-tools a:hover, .feature-tools a:focus-visible { text-decoration: underline; }
    @media (max-width: 760px) {
      .feature-tools { grid-template-columns: repeat(2, minmax(0, 1fr)); margin-top: 20px; }
      .feature-tools a { justify-content: flex-start; gap: 8px; font-size: 14px; }
    }`;
