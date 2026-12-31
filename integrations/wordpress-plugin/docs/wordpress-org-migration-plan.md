# WordPress.org Listing Migration Plan & Inquiry Draft

> Historical pre-submission planning and inquiry draft. The separate listing was submitted on December 23 under the slug `webbrain-ai-assistant-for-websites`. For the current renamed 1.0.2 candidate (requested slug `murshid-ai`) and existing-submission follow-through, use the [release checklist](release-checklist.md). Do not submit a duplicate or modify Picment. The historical draft and package reference below are retained for context.

## Summary Recommendation

**Submit `WebBrain – AI Assistant for Websites` as a NEW WordPress.org plugin listing** (slug: `webbrain-ai-assistant`), and **keep `Picment AI Featured Image Generator` (`picment-ai-featured-image-generator`) completely unchanged** under its existing listing.

Do **not** repurpose the existing Picment listing into WebBrain or push an update replacing Picment's core purpose without explicit written approval from the WordPress.org Plugins Team (`plugins@wordpress.org`).

---

## WordPress.org Policy Investigation

Based on the live [Detailed Plugin Guidelines](https://developer.wordpress.org/plugins/wordpress-org/detailed-plugin-guidelines/) and WordPress.org Plugin Handbook guidance:

1. **Plugin slugs are permanent.** Once approved, a WordPress.org plugin slug (e.g. `picment-ai-featured-image-generator`) cannot be renamed or changed. Only the display title can be updated, and even that must still accurately reflect the plugin's original purpose.
2. **Repurposing / changing core functionality is strongly restricted.** Existing users installed Picment specifically to generate featured images (with DALL-E 3 / fal.ai Flux Pro, BYOK keys, and managed Stripe subscription plans). Replacing or pivoting that listing to a visitor-facing AI website assistant is treated as a scope pivot / bait-and-switch risk and can result in plugin closure under Guideline #9 (dishonest behavior) and Guideline #18 (directory maintenance discretion).
3. **Consent & SaaS rules (Guidelines #6 & #7).** An external SaaS embed requires clear documentation, privacy disclosures, and explicit opt-in consent before contacting external servers. Introducing a completely different third-party visitor-facing SaaS inside an image-generator listing via an automatic update creates unnecessary compliance and user-trust risk.
4. **Trialware / Billing preservation (Guidelines #5 & #6).** Keeping Picment separate guarantees zero disruption to existing Picment customers' Stripe entitlements, credits, BYOK keys, post meta, and image-generation workflows.
5. **External executable code (Guideline #8).** Externally loading `https://sites.webbrain.one/embed.js` is allowed specifically because WebBrain for Websites is a documented Software as a Service (Guideline #6). That SaaS must be clearly disclosed in `readme.txt` and in the plugin UI, with links to Privacy Policy and Terms (note: WebBrain should publish a dedicated Terms of Service URL before submission — see below).

### Pre-Submission Gap to Address
- **Dedicated Terms of Service URL:** Live checks on `https://www.webbrain.one/terms` currently return the homepage content and `https://sites.webbrain.one/terms` returns `404`. WordPress.org Guideline #6 recommends linking both the external service's Privacy Policy (`https://www.webbrain.one/privacy`) and Terms of Use. Publish a real Terms of Service URL for WebBrain for Websites (and add it to the plugin settings card and `readme.txt`) before submitting.

---

## Option Comparison & Migration Plan

### Option A (Recommended): Separate New WordPress.org Listing
1. Keep `picment-ai-featured-image-generator` untouched on `master` and on WordPress.org SVN. All existing users, BYOK configs, Stripe subscriptions, credits, and post meta continue working normally.
2. Publish a dedicated WebBrain for Websites Terms of Service page on `webbrain.one` and confirm its live HTTP 200 URL.
3. Complete final live-domain verification of `webbrain-ai-assistant-1.0.0.zip` against a real WebBrain site ID.
4. Submit `webbrain-ai-assistant` as a new plugin at https://wordpress.org/plugins/developers/add/.
5. Optional cross-promotion (only if desired later, and strictly within Guideline #11): add a single modest, dismissible mention or readme note in Picment linking users to the new `webbrain-ai-assistant` listing for visitor-facing page chat. Never auto-install, auto-activate, or bundle `webbrain-ai-assistant` inside Picment.

### Option B (Only If Explicitly Approved in Writing by `plugins@wordpress.org`): Opt-In Transition
Do **not** pursue this option unless `plugins@wordpress.org` explicitly approves it in writing. If approved:
1. Retain 100% of Picment's existing image generator code, billing logic, Stripe entitlements, credits, options, and post meta untouched.
2. Do **not** change the slug or force-enable WebBrain on upgrade.
3. Add WebBrain strictly as an optional, default-OFF feature requiring explicit admin opt-in, separate Site ID configuration, and hosted-processing consent.
4. Document the transition clearly in the upgrade notice, changelog, and `readme.txt` External Services section.
5. Note: Even in this scenario, users expecting a featured image generator may leave confused reviews or report the listing. Option A avoids all of those risks.

---

## Ready-to-Send Inquiry Draft to `plugins@wordpress.org`

> **To:** plugins@wordpress.org  
> **Subject:** Question before submitting a new SaaS plugin vs. opt-in transition (picment-ai-featured-image-generator)
>
> Hello Plugins Team,
>
> I currently maintain the WordPress.org plugin `picment-ai-featured-image-generator` (Picment AI Featured Image Generator), which generates post featured images for site editors using OpenAI DALL-E 3 or fal.ai Flux Pro (with BYOK and managed subscription plans).
>
> I have built a separate WordPress plugin called **WebBrain – AI Assistant for Websites** (`webbrain-ai-assistant`), which integrates our separate, free-to-start hosted embed service (`https://sites.webbrain.one/embed.js`) so site visitors can ask questions about the public page they are reading. It is completely opt-in (zero external requests before admin configuration and consent), includes no billing or API keys, and is licensed GPL v2 or later (with the external embed widget source under GPL-3.0-or-later at https://github.com/webbrain-one/webbrain/tree/main/integrations/embed).
>
> Before publishing anything, I want to confirm two points:
>
> 1. Should **WebBrain – AI Assistant for Websites** be submitted as a brand-new plugin listing (leaving `picment-ai-featured-image-generator` completely separate and untouched)? My assumption is yes, since the two plugins serve different core purposes.
> 2. If a user already has `picment-ai-featured-image-generator`, is a modest, non-intrusive readme/admin mention pointing to the new standalone listing permitted under Guideline #11, or is an opt-in companion transition preferred?
>
> No updates have been pushed to SVN and no new listing has been submitted yet. Thank you for your guidance.
>
> Best regards,  
> Emre Sokullu  
> WordPress.org username: `baracksokullu`
