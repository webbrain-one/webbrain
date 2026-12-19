import { selectionSourceUrl } from './saved-selections.js';

// Search for literal phrases, never fuzzy matches. A match identifies where
// something was written. It does not establish the truth of a claim.
export function answerPassages(answer) {
  const text = String(answer).slice(0, 24000);
  const pieces = new Set();
  function add(phrase) {
    const value = phrase.trim().replace(/\s+/g, ' ');
    if (value.length >= 8 && value.length <= 420 && pieces.size < 24) pieces.add(value);
  }
  for (const match of text.matchAll(/["“«„「『]([^"“”«»「」『』\n]{8,420})["”»」』]/gu)) add(match[1]);
  for (const line of text.split('\n')) {
    add(line.replace(/^[>\s•*-]+/, ''));
    for (const sentence of line.split(/(?<=[.!?。])\s+|[ \t]+[—–][ \t]+|:\s+/)) add(sentence);
  }
  return [...pieces];
}

export async function readDocument(tab, op, token, data = {}) {
  const api = globalThis.browser || globalThis.chrome;
  const live = await api.tabs.get(tab.id);
  if (op !== 'clear' && (!live.active || live.url !== tab.url)) throw new Error('Page changed');
  const request = { ...data, tabId: tab.id, url: tab.url, op, token };
  const result = await api.tabs.sendMessage(tab.id, { ...request, type: 'WB_PAGE_READER' }, { frameId: 0 })
    .catch(() => null);
  if (result) return result;
  // The extension PDF viewer is an extension page, not a content script.
  const pdf = await api.runtime.sendMessage({ ...request, type: 'WB_PDF_READER' });
  if (!pdf) throw new Error('No page reader');
  return pdf;
}

// Links are opt-in. Do not silently forward credentials, signed query strings,
// or local URLs to the model. Allow only URLs that survive our source policy.
export function publicLinks(links) {
  const excerpt = text => String(text || '').replace(/https?:\/\/[^\s]+/gi, url => selectionSourceUrl(url));
  return links.filter(link => link?.url && selectionSourceUrl(link.url) === link.url)
    .map(({ title, url, context }) => ({ title: excerpt(title), url, context: excerpt(context) }));
}
