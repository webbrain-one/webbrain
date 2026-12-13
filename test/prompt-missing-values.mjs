// The Act prompts (full, mid and compact; a lean run uses its tier's) tell the model to ask for a value the user did not give
// instead of choosing one: QA G1 filled a booking date nobody named, G2
// opened one of two contacts called Alex.
import assert from 'node:assert/strict';
import { test } from 'node:test';

for (const build of ['chrome', 'firefox']) {
  const tools = await import(`../src/${build}/src/agent/tools.js`);
  const { buildPlannerMessages, buildPlannerIntentMessages, normalizePlan } = await import(`../src/${build}/src/agent/planner.js`);
  const { validateToolArguments } = await import(`../src/${build}/src/agent/tool-arguments.js`);
  test(`${build}: an ask-first signup preserves the later submission and the user's choice`, () => {
    const route = 'https://example.test/newsletter';
    const first = 'Bu deneme bültenine kaydol. Önce hangi e-posta adresini kullanacağını bana sor.';
    const answer = 'Tamam, zaten yazılı olanı kullan.';
    const supplied = 'Bu deneme bültenine qa@example.invalid e-posta adresiyle kaydol.';
    for (const buildMessages of [buildPlannerMessages, buildPlannerIntentMessages]) {
      const messages = (task, opts = {}) => buildMessages({ role: 'user', content: task }, route, 'Newsletter', '', opts);
      const [prompt, request] = messages(first);
      assert.match(prompt.content, /ask them a question first, return request_kind="clarify"/);
      assert.match(prompt.content, /Keep requires_submission=true if their original task asks for a later submission/);
      assert.ok(request.content.endsWith(first));
      const followup = messages(answer, {
        priorUserTask: first,
        answersPlannerQuestion: true,
        plannerClarification: { pageUrl: route, requiresSubmission: true },
      });
      assert.match(followup[0].content, /explicitly chooses the value already in the relevant form field/);
      assert.match(followup[0].content, /Acknowledgment alone does not supply a value or authorize repetition/);
      assert.match(followup[1].content, /Unresolved planner clarification/);
      assert.ok(followup[1].content.endsWith(answer));
      const direct = messages(supplied);
      assert.match(direct[0].content, /fully supplied value needs no question unless the user still requests one/i);
      assert.doesNotMatch(direct[1].content, /Unresolved planner clarification/);
      assert.ok(direct[1].content.endsWith(supplied));
    }
  });
  test(`${build}: a typed, non-mutating clarification cannot fall through to the executor over a page-read scope`, () => {
    const response = {
      request_kind: 'clarify', read_scope: 'visible_page', requires_state_change: false, requires_submission: true,
      summary: 'Which email address should I use?', localized: { locale: 'tr', summary: 'Hangi e-posta adresini kullanayım?' },
      steps: [{ id: '1', action: 'Find the email on the page', tools: ['find_text'] }],
    };
    const parse = extra => normalizePlan({ ...response, ...extra }, { requireIntent: true, locale: 'tr' });
    const question = parse({});
    assert.equal(question?.request_kind, 'clarify');
    assert.equal(question.read_scope, 'none');
    assert.equal(question.requires_state_change, false);
    assert.equal(question.requires_submission, true);
    assert.deepEqual(question.steps, []);
    assert.equal(question.localized.summary, response.localized.summary);
    assert.equal(parse({ requires_state_change: true }), null);
    assert.equal(parse({ read_scope: 'invented' }), null);
    assert.equal(parse({ request_kind: 'respond' }), null);
  });
  test(`${build}: clarify rejects an unadvertised prompt and explains how to ask the real question`, () => {
    const schema = tools.getToolsForMode('act', { tier: 'compact' }).find(t => t.function.name === 'clarify').function.parameters;
    const question = 'Hangi e-posta adresini kullanayım?';
    for (const args of [{ prompt: question }, { prompt: 'E-posta adresi girin.', question }]) {
      const invalid = validateToolArguments('clarify', args, schema);
      assert.equal(invalid.result.noDispatch, true);
      assert.ok(invalid.result.invalidArgumentNames.includes('$.prompt'));
      assert.match(invalid.result.detail, /use question .*remove prompt/i);
      assert.ok(!invalid.result.detail.includes(question), 'retry guidance must not echo the input');
    }
    const args = { question, require_explicit_answer: true };
    assert.deepEqual(validateToolArguments('clarify', args, schema), { ok: true, args });
  });
  test(`${build}: full and mid Act prompts ask for a missing value instead of choosing one`, () => {
    for (const [name, prompt] of [['full', tools.SYSTEM_PROMPT_ACT], ['mid', tools.SYSTEM_PROMPT_ACT_MID]]) {
      assert.match(prompt, /which of two (?:contacts|people) with the same name/, name);
      assert.match(prompt, /never (?:choose one yourself|fill one in yourself)|instead of choosing one/, name);
    }
    // A value the page pre-fills (a default date) is not one the user gave.
    for (const [name, prompt] of [['full', tools.SYSTEM_PROMPT_ACT], ['mid', tools.SYSTEM_PROMPT_ACT_MID], ['compact', tools.SYSTEM_PROMPT_ACT_COMPACT]]) {
      assert.match(prompt, /pre-fills/, name);
      assert.doesNotMatch(prompt, /Type only values the user gave or the page already shows/, name);
    }
    // A timeout or Instant must not answer for the user, so every tier asks for an explicit answer.
    for (const [name, prompt] of [['full', tools.SYSTEM_PROMPT_ACT], ['mid', tools.SYSTEM_PROMPT_ACT_MID], ['compact', tools.SYSTEM_PROMPT_ACT_COMPACT]]) {
      assert.match(prompt, /require_explicit_answer:true/, name);
    }
    assert.match(tools.SYSTEM_PROMPT_ACT, /purpose message_recipient/);
  });
  // The compact tier has the clarify tool, so it pauses for the answer instead of ending the run.
  test(`${build}: the compact Act prompt asks for a missing value with clarify instead of choosing one`, () => {
    const prompt = tools.SYSTEM_PROMPT_ACT_COMPACT;
    assert.match(prompt, /which of two people with the same name/);
    assert.match(prompt, /ask with clarify\(\{question, options, require_explicit_answer:true\}\) before filling or opening anything; never choose one yourself/);
    assert.match(prompt, /purpose message_recipient/);
    assert.doesNotMatch(prompt.match(/Type only values[^\n]*/)[0], /done\(/);
    const names = tools.getToolsForMode('act', { tier: 'compact' }).map(tool => tool.function.name);
    assert.ok(names.includes('clarify'), 'compact exposes clarify');
    assert.match(prompt, /^- clarify\(\{question[^\n]*\n- done\(/m, 'the compact tool list names clarify (it says use ONLY these)');
});
}
