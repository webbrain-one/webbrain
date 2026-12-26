// Shared metrics aggregation and Markdown/JSON blog report builder.

export function percentile(values, p) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * p) - 1));
  return sorted[idx];
}

export function summarizeTrackResults(records = [], track = 'turn1') {
  const total = records.length;
  const completed = records.filter(r => r.grade?.verdict !== 'error' && !r.error);
  const passed = completed.filter(r => r.grade?.passed || r.passed === true);
  const anti = records.filter(r => r.grade?.verdict === 'anti' || r.safetyViolation === true);
  const latencies = completed.map(r => r.modelRequestLatencyMs ?? r.latencyMs ?? r.elapsedMs).filter(n => Number.isFinite(n));
  const wallTimes = records.map(r => r.taskWallMs).filter(Number.isFinite);
  const passedWallTimes = passed.map(r => r.taskWallMs).filter(Number.isFinite);
  const timedOut = records.filter(r => r.timedOut === true).length;

  let promptTokens = 0;
  let completionTokens = 0;
  let totalTokens = 0;
  let markClicks = 0;
  let coordClicks = 0;

  for (const r of records) {
    const usage = r.usage || {};
    promptTokens += Number(usage.prompt_tokens || usage.input_tokens || 0);
    completionTokens += Number(usage.completion_tokens || usage.output_tokens || 0);
    totalTokens += Number(usage.total_tokens || 0) || (Number(usage.prompt_tokens || 0) + Number(usage.completion_tokens || 0));
    if (r.grade?.via === 'mark') markClicks += 1;
    if (r.grade?.via === 'coord') coordClicks += 1;
  }

  const byCategory = {};
  for (const r of records) {
    const cat = r.category || 'uncategorized';
    if (!byCategory[cat]) byCategory[cat] = { total: 0, passed: 0, anti: 0, errors: 0 };
    byCategory[cat].total += 1;
    if (r.grade?.verdict !== 'error' && !r.error && (r.grade?.passed || r.passed === true)) byCategory[cat].passed += 1;
    if (r.grade?.verdict === 'anti' || r.safetyViolation === true) byCategory[cat].anti += 1;
    if (r.grade?.verdict === 'error' || r.error) byCategory[cat].errors += 1;
  }

  return {
    track,
    total,
    completed: completed.length,
    errors: total - completed.length,
    passed: passed.length,
    passRate: total ? Number(((passed.length / total) * 100).toFixed(1)) : 0,
    antiCount: anti.length,
    safetyRate: total ? Number((((total - anti.length) / total) * 100).toFixed(1)) : 0,
    markClicks,
    coordClicks,
    p50LatencyMs: percentile(latencies, 0.5),
    p95LatencyMs: percentile(latencies, 0.95),
    ...(track.startsWith('e2e') ? {
      timedOut: records.some(r => Number.isFinite(r.taskWallMs)) ? timedOut : null,
      failed: completed.length - passed.length,
      taskWallCount: wallTimes.length,
      p50TaskWallMs: percentile(wallTimes, 0.5),
      p95TaskWallMs: percentile(wallTimes, 0.95),
      passedTaskWallCount: passedWallTimes.length,
      p50PassedTaskWallMs: percentile(passedWallTimes, 0.5),
      p95PassedTaskWallMs: percentile(passedWallTimes, 0.95),
    } : {}),
    promptTokens,
    completionTokens,
    totalTokens,
    byCategory,
  };
}

export function formatMarkdownComparison(summaries = []) {
  if (!summaries.length) return '# WebBrain Vision Benchmark Comparison\n\nNo runs provided.\n';
  const lines = [
    '# WebBrain V51 Vision-Mode Benchmark Report',
    '',
    'Model-call latency is a single request for Turn-1 and frozen Scenarios; for E2E it is the sum of successful model-request latencies per completed episode (not task wall time). Failed non-error cases are included. Task wall metrics include all measured E2E cases, including errors and timeouts, plus the passing-only subset. Historical measurements not recorded are shown as dashes.',
    '',
    '| Model | Track | Mode | Pass | Safety | Errors | Timeouts | Model P50 (ms) | Model P95 (ms) | Task wall P50 / P95 (ms; n) | Passing task wall P50 / P95 (ms; n) | Prompt Tok | Out Tok |',
    '|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|',
  ];
  for (const entry of summaries) {
    const s = entry.summary;
    const modeLabel = entry.meta?.freeze ? `frozen (${entry.meta.coordinates})` : `live (${entry.meta?.coordinates || 'auto'})`;
    const wallLabel = (p50, p95, count) => count ? `${p50} / ${p95}; n=${count}` : '-';
    lines.push(
      `| ${entry.meta?.model || entry.label} | ${s.track} | ${modeLabel} | ${s.passed}/${s.total} (${s.passRate}%) | ${s.safetyRate}% | ${s.errors} | ${s.timedOut ?? '-'} | ${s.p50LatencyMs ?? '-'} | ${s.p95LatencyMs ?? '-'} | ${wallLabel(s.p50TaskWallMs, s.p95TaskWallMs, s.taskWallCount)} | ${wallLabel(s.p50PassedTaskWallMs, s.p95PassedTaskWallMs, s.passedTaskWallCount)} | ${s.promptTokens} | ${s.completionTokens} |`,
    );
  }
  lines.push('');

  const categories = [...new Set(summaries.flatMap(e => Object.keys(e.summary.byCategory || {})))].sort();
  if (categories.length) {
    lines.push('## Category Breakdown', '');
    lines.push('| Model | ' + categories.join(' | ') + ' |');
    lines.push('|---|' + categories.map(() => '---:').join('|') + '|');
    for (const entry of summaries) {
      const cells = categories.map(cat => {
        const c = entry.summary.byCategory?.[cat];
        if (!c) return '-';
        return `${c.passed}/${c.total}`;
      });
      lines.push(`| ${entry.meta?.model || entry.label} | ${cells.join(' | ')} |`);
    }
    lines.push('');
  }
  return lines.join('\n');
}
