import { t as translate } from './recommended-actions-i18n.js';

// The panel uses full slash metadata. The isolated overlay receives just
// the display and argument information on its existing GET_STATE request.
export const RESEARCH_COMMANDS = [
  {
    value: '/paper', usage: '/paper [--option]', descriptionKey: 'sp.recommended.paper_summary',
    action: 'summary', research: true,
    options: [
      { value: '--review', valueLabel: '[focus]', descriptionKey: 'sp.recommended.paper_review', takesRemainder: true, optionalValue: true },
      { value: '--verify', valueLabel: '[claim]', descriptionKey: 'sp.recommended.paper_verify', takesRemainder: true, optionalValue: true },
      { value: '--compare', valueLabel: '<URL>', descriptionKey: 'sp.recommended.paper_compare', takesRemainder: true },
      { value: '--audit', valueLabel: '[URL]', descriptionKey: 'sp.recommended.paper_audit', takesRemainder: true, optionalValue: true },
      { value: '--replicate', descriptionKey: 'sp.recommended.paper_reproduction' },
      { value: '--cite', descriptionKey: 'sp.recommended.paper_cite' },
      { value: '--status', descriptionKey: 'sp.recommended.paper_status' },
      { value: '--authors', descriptionKey: 'sp.recommended.paper_authors' },
      { value: '--related', descriptionKey: 'sp.recommended.paper_related' },
      { value: '--code', descriptionKey: 'sp.recommended.paper_code' },
      { value: '--baselines', descriptionKey: 'sp.recommended.paper_baselines' },
      { value: '--reading-path', descriptionKey: 'sp.recommended.paper_reading_path' },
      { value: '--followups', descriptionKey: 'sp.recommended.paper_followups' },
    ].map(option => ({ ...option, action: option.value.slice(2), exclusiveGroup: 'paper-action' })),
  },
  {
    value: '/lit', usage: '/lit <topic> | /lit --author <name> | /lit --deep <topic> | /lit --draft <topic>',
    descriptionKey: 'sp.recommended.lit_topic', action: 'topic', research: true, acceptsPayload: true,
    options: [
      { value: '--author', valueLabel: '<name>', descriptionKey: 'sp.recommended.lit_author' },
      { value: '--deep', valueLabel: '<topic>', descriptionKey: 'sp.recommended.lit_deep' },
      { value: '--draft', valueLabel: '<topic>', descriptionKey: 'sp.recommended.lit_draft' },
    ].map(option => ({ ...option, action: option.value.slice(2), takesRemainder: true })),
  },
];

export function overlayResearchCommands(t = translate) {
  return RESEARCH_COMMANDS.map(command => {
    const options = command.options.map(o => ({
      value: o.value, label: o.valueLabel || '', desc: t(o.descriptionKey),
      optional: o.optionalValue === true,
    }));
    const flags = options.map(o => [o.value, o.label].filter(Boolean).join(' '));
    return {
      value: command.value, desc: t(command.descriptionKey), options, research: true,
      args: command.acceptsPayload ? command.usage.slice(command.value.length + 1) : '[' + flags.join(' | ') + ']',
      acceptsPayload: true, runOnClick: false, requiresInput: command.acceptsPayload === true,
    };
  });
}

// Reparse the literal command in the worker. Neither a content script's
// command descriptor nor a pre-expanded model prompt grants authority.
export function parseResearchCommand(text) {
  if (typeof text !== 'string') return null;
  const draft = text.trim();
  const name = draft.match(/^\S+/)?.[0]?.toLowerCase();
  const spec = RESEARCH_COMMANDS.find(item => item.value === name);
  if (!spec) return null;
  let input = draft.slice(name.length).trimStart();
  let option;
  if (input.startsWith('--')) {
    const flag = input.match(/^\S+/)[0].toLowerCase();
    if (flag !== '--') {
      option = spec.options.find(item => item.value === flag);
      if (!option) return null;
      input = input.slice(flag.length).trimStart();
    }
    if (/^--(?:\s|$)/.test(input) && (option?.takesRemainder || spec.acceptsPayload)) {
      input = input.slice(2).trimStart();
    } else if (input.startsWith('--')) return null;
  }
  if (option?.takesRemainder || spec.acceptsPayload) {
    if (!input && !option?.optionalValue) return null;
  } else if (input) return null;
  return { command: name.slice(1), flag: option?.action || '', input };
}
