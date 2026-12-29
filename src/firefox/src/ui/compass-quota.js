// Quota recovery never starts a browser task. Only the explicit Continue/Retry button does.
export function formatQuotaUsd(value, locale) {
  return new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD', minimumFractionDigits: 2,
    maximumFractionDigits: 6 }).format(Number(value) || 0);
}

// A zero grant balance is still a capability signal. Old deployments do not
// expose either grant field, so never send those browsers to a missing route.
export function supportsPromotionalRedemption(usage) {
  return usage?.grant_balance_usd != null && usage?.grant_spent_usd != null
    && Number.isFinite(Number(usage.grant_balance_usd))
    && Number.isFinite(Number(usage.grant_spent_usd));
}

export function promotionalCreditBalance(usage, social = usage?.social_claim) {
  // On new deployments promotional_balance_usd combines every grant and
  // legacy social credit. Zero is authoritative too; never let a stale
  // social-only remainder replace it. Older deployments retain their
  // social-claim fallback and can refresh that claim independently.
  const value = supportsPromotionalRedemption(usage)
    ? usage.promotional_balance_usd
    : (social?.remaining_credit_usd ?? usage?.promotional_balance_usd);
  const amount = Number(value);
  return Number.isFinite(amount) ? Math.max(0, amount) : 0;
}

const COMPASS_PORTAL_ORIGIN = 'https://api.webbrain.one';

export function promotionalRedemptionUrl(deviceGuid) {
  if (typeof deviceGuid !== 'string' || !deviceGuid.trim()) return null;
  const url = new URL('/portal/promotions/redeem', COMPASS_PORTAL_ORIGIN);
  url.searchParams.set('client_reference_id', deviceGuid);
  return url.toString();
}

function promotionalRedemptionUrlFromAccount(accountUrl) {
  try {
    // Read only the existing account link's device reference. Never forward
    // an unexpected endpoint, credentials, email, code or other parameters.
    const account = new URL(accountUrl);
    if (account.origin !== COMPASS_PORTAL_ORIGIN || account.pathname !== '/account'
      || account.username || account.password) return null;
    const ids = account.searchParams.getAll('client_reference_id');
    return ids.length === 1 ? promotionalRedemptionUrl(ids[0]) : null;
  } catch { return null; }
}

export function socialComposer(platform, text, shareUrl) {
  const encoded = encodeURIComponent(text);
  return platform === 'x' ? `https://x.com/intent/tweet?text=${encoded}`
    : platform === 'bluesky' ? `https://bsky.app/intent/compose?text=${encoded}`
      : `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl || 'https://webbrain.one/')}`;
}

// The $0.50 sharing reward (publish a post about WebBrain, claim credit) is
// paused because it invited abuse. Its flow stays behind this switch so it can
// return: while it is off the card never asks
// /promotions/social for a share link and shows no claim status.
export const SOCIAL_PROMOTION_ENABLED = false;

export function createQuotaController({ t, locale, request, openUrl, continueTask, persist,
  socialPromotion = SOCIAL_PROMOTION_ENABLED }) {
  const cards = new Map();
  const event = name => { void request('/promotions/events', { event: name }).catch(() => {}); };
  function mount(host, quota, context = {}) {
    if (quota?.code !== 'webbrain_cloud_free_tier_exceeded') return false;
    const operations = cards.get(host)?.operations || { version: 0, submitting: false };
    host.classList.add('compass-quota', 'subscribe-error');
    host.dataset.quota = JSON.stringify(quota);
    host.dataset.quotaContext = JSON.stringify(context);
    host.replaceChildren();
    const el = (tag, text, cls = '') => {
      const node = document.createElement(tag);
      if (text) node.textContent = text;
      if (cls) node.className = cls;
      return node;
    };
    const button = (text, fn, cls = '') => {
      const node = el('button', text, cls);
      node.type = 'button'; node.dataset.bound = 'true'; node.addEventListener('click', fn); return node;
    };
    const state = { ...(quota.usage || {}) };
    let social = state.social_claim;
    const info = el('div', t('quota.used'), 'subscribe-error-text');
    const balance = el('div', '', 'quota-balance');
    const reset = el('div', '', 'quota-reset');
    const actions = el('div', '', 'quota-choices');
    // The share button and claim form exist only while the reward is offered.
    const claimArea = socialPromotion ? el('div', '', 'quota-claim') : null;
    const status = el('div', '', 'quota-status');
    status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
    const share = socialPromotion && button(t('quota.get'), async () => {
      host.dataset.claimOpen = 'true';
      try {
        if (social?.status === 'pending') { await inflight; await refresh(); return; }
        operations.version++;
        if (!social?.share_url) social = await request('/promotions/social');
        if (cards.get(host)?.refresh !== refresh) return;
        renderState(); showClaim();
      } catch (error) { status.textContent = error.message; }
    }, 'quota-share');
    const subscribe = button(t('quota.subscribe'), () => { event('checkout_open'); openUrl(quota.subscribe_url); }, 'subscribe-btn');
    // A free-tier 402 on a browser whose id lost the subscription link reads as
    // "used up the free allowance" forever; the account page lets the billing
    // email attach this browser instead of paying twice.
    const attach = quota.account_url
      ? button(t('quota.attach'), () => openUrl(quota.account_url), 'quota-attach')
      : null;
    actions.append(...[share, subscribe, attach].filter(Boolean));
    const redemptionUrl = promotionalRedemptionUrlFromAccount(quota.account_url);
    let redeem;
    const resume = button(t(context.retry ? 'sp.retry' : 'sp.continue_btn'), () => {
      // Reward telemetry: a paused offer has no reward to continue after.
      if (socialPromotion && social && !social.eligible) event('continuation_after_reward');
      continueTask(resume, context);
    }, 'subscribe-resume-btn');
    resume.dataset.resumeMode = context.mode || 'act';
    resume.dataset.resumeForeground = context.foreground ? 'true' : 'false';
    const refreshButton = button(t('quota.refresh'), () => refresh(), 'quota-refresh');
    host.append(...[info, balance, reset, actions, claimArea, status, refreshButton, resume].filter(Boolean));

    function renderState() {
      if (cards.get(host)?.refresh !== refresh) return;
      const base = state.base_weekly_allowance_usd ?? state.weekly_limit_usd ?? state.daily_limit_usd;
      const credit = promotionalCreditBalance(state, social);
      const redemptionAvailable = supportsPromotionalRedemption(state);
      if (redemptionUrl && redemptionAvailable && !redeem) {
        redeem = button(t('quota.redeemPromotion'), () => openUrl(redemptionUrl), 'quota-redeem-promotion');
        actions.append(redeem);
      }
      if (redeem) redeem.hidden = !redemptionAvailable;
      // Generic promotional credit is not a subscription or a social reward.
      // Credit a device already earned stays visible while the offer is paused.
      const allowance = base == null ? '' : t('quota.allowance', { base: formatQuotaUsd(base, locale()) });
      if (redemptionAvailable) {
        balance.textContent = [allowance, t('quota.promoCredit', { credit: formatQuotaUsd(credit, locale()) })].filter(Boolean).join(' · ');
      } else {
        balance.textContent = base == null ? '' : socialPromotion || Math.round(credit * 1e6) > 0
          ? t('quota.balance', { base: formatQuotaUsd(base, locale()), credit: formatQuotaUsd(credit, locale()) })
          : allowance;
      }
      const date = new Date(state.next_reset_at || social?.next_reset_at || '');
      reset.textContent = Number.isNaN(date.getTime()) ? '' : t('quota.reset', { time: date.toLocaleString(locale(), { timeZoneName: 'short' }) });
      if (socialPromotion) {
        share.hidden = social?.eligible === false;
        share.textContent = t(social?.status === 'pending' ? 'quota.check' : 'quota.get');
        if (social?.status === 'pending') status.textContent = t('quota.pending');
        if (social?.status === 'rejected') status.textContent = t('quota.rejected', { reason: social.reason });
        if (social?.status === 'approved') status.textContent = t('quota.approved');
        if (social?.status === 'redeemed') status.textContent = t('quota.redeemed');
        if (host.dataset.claimOpen === 'true') showClaim(false);
      }
      host.dataset.quota = JSON.stringify({ ...quota, usage: { ...state, social_claim: social } });
      persist();
    }

    function showClaim(focus = true) {
      if (!social?.share_url) { return; }
      if (!social.eligible || social.status === 'pending') { claimArea.replaceChildren(); return; }
      // A balance/status refresh must not replace the user's focused editor or draft.
      const existingForm = claimArea.querySelector('form');
      if (existingForm) {
        existingForm.querySelector('button[type="submit"]').disabled = operations.submitting;
        if (focus) claimArea.querySelector('textarea').focus();
        return;
      }
      const rules = el('p', t('quota.rules'));
      const copyLabel = el('label', t('quota.copy'));
      const copy = el('textarea'); copy.rows = 4;
      copy.value = host.dataset.shareCopy ?? t('quota.suggestion', { url: social.share_url });
      copy.addEventListener('input', () => { host.dataset.shareCopy = copy.value; persist(); });
      copyLabel.append(copy);
      const composers = el('div', '', 'quota-composers');
      for (const platform of ['x', 'linkedin', 'bluesky']) composers.append(button(platform === 'x' ? 'X' : platform === 'linkedin' ? 'LinkedIn' : 'Bluesky', () => openUrl(socialComposer(platform, copy.value, social.share_url))));
      const copyButton = button(t('quota.clipboard'), async () => {
        try { await navigator.clipboard.writeText(copy.value); status.textContent = t('quota.copied'); }
        catch { copy.focus(); copy.select(); }
      });
      const form = el('form');
      const platformLabel = el('label', t('quota.platform'));
      const platform = el('select');
      for (const [id, name] of [['x', 'X'], ['linkedin', 'LinkedIn'], ['bluesky', 'Bluesky']]) platform.append(new Option(name, id));
      platform.value = host.dataset.claimPlatform || social.platform || 'x';
      platform.addEventListener('change', () => { host.dataset.claimPlatform = platform.value; persist(); });
      platformLabel.append(platform);
      const urlLabel = el('label', t('quota.url'));
      const url = el('input'); url.type = 'url'; url.required = true; url.placeholder = 'https://';
      url.value = host.dataset.claimUrl || social.post_url || '';
      url.addEventListener('input', () => { host.dataset.claimUrl = url.value; persist(); });
      urlLabel.append(url);
      const submit = el('button', t('quota.submit')); submit.type = 'submit';
      submit.disabled = operations.submitting;
      form.append(platformLabel, urlLabel, submit);
      form.addEventListener('submit', async e => {
        e.preventDefault();
        if (operations.submitting) return;
        operations.submitting = true; operations.version++; submit.disabled = true;
        try {
          social = await request('/promotions/social/claims', { platform: platform.value, post_url: url.value });
          if (cards.get(host)?.refresh !== refresh) return;
          renderState();
        } catch (error) { if (cards.get(host)?.refresh === refresh) status.textContent = error.message; }
        finally {
          operations.submitting = false; submit.disabled = false;
          // A locale remount during submission needs a fresh authoritative snapshot.
          if (cards.get(host)?.refresh !== refresh) void cards.get(host)?.refresh();
        }
      });
      claimArea.append(rules, copyLabel, composers, copyButton, form);
      if (focus) copy.focus();
    }

    let inflight;
    async function refresh() {
      if (operations.submitting) return;
      if (inflight) return inflight;
      const version = operations.version;
      inflight = (async () => {
        try {
          const nextUsage = await request('/usage');
          if (cards.get(host)?.refresh !== refresh || operations.version !== version || operations.submitting) return;
          social = nextUsage.social_claim;
          // A rollback or legacy response must clear the capability marker and
          // aggregate balance rather than retaining old snapshot fields.
          for (const field of ['grant_balance_usd', 'grant_spent_usd', 'promotional_balance_usd']) {
            delete state[field];
          }
          Object.assign(state, nextUsage);
          status.textContent = nextUsage.tier !== 'free' ? t('quota.ready') : '';
          renderState();
        } catch { if (cards.get(host)?.refresh === refresh && operations.version === version && !operations.submitting) status.textContent = t('quota.unavailable'); }
        finally { inflight = null; }
      })();
      return inflight;
    }
    cards.set(host, { refresh, operations });
    renderState();
    if (!host.dataset.quotaViewed) { host.dataset.quotaViewed = 'true'; event('quota_card_view'); }
    void refresh();
    return true;
  }
  function restore(root, force = false) {
    root.querySelectorAll('.compass-quota[data-quota]').forEach(host => {
      if (cards.has(host) && !force) return;
      try { mount(host, JSON.parse(host.dataset.quota), JSON.parse(host.dataset.quotaContext || '{}')); } catch { /* corrupt history */ }
    });
  }
  async function refreshAll() {
    await Promise.all([...cards].map(([host, card]) => {
      if (!host.isConnected) { cards.delete(host); return; }
      return card.refresh();
    }));
  }
  function forget(host) {
    cards.delete(host);
    delete host.dataset.quota;
    delete host.dataset.quotaContext;
    host.classList.remove('compass-quota');
  }
  return { mount, restore, refreshAll, forget };
}
