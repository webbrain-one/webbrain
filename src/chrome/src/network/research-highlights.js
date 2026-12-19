// Supplemental excerpts only. Keep the main text contiguous so nextOffset
// always points to the first omitted character, even when a table appears
// near the end of the page. Never treat excerpts as full page coverage.
export function researchHighlights(text, budget) {
  const rows = new Set();
  const add = (value, table = false) => {
    const row = value.replace(/\s+/g, ' ').trim();
    if (row.length <= 240 && (table ? /[\p{L}\d]/u : /\p{L}/u).test(row)) rows.add(row);
  };

  // A detached DOM often flattens a whole list of label/value pairs into
  // one line. Split at scores, keeping the unit and the adjacent label.
  const scores = /\([-+−]?\d+(?:[.,]\d+)?%?\)|\(%\)\s*[-+−]?\d+(?:[.,]\d+)?%|[:=]\s*[-+−]?\d+(?:[.,]\d+)?%/g;
  // Bound work on very long pages, but leave room for a final results table.
  // Explicit find and offset reads still operate on the whole document.
  const source = text.length > 192000
    ? text.slice(4000, 160000) + '\n' + text.slice(-32000)
    : text.slice(4000);
  for (const line of source.split('\n')) {
    if (line.includes('\t') || /\|.*\|/.test(line)) {
      // Keep empty cells in place. Dropping one misattributes all further
      // values in the row to the preceding column.
      const cells = line.split(line.includes('\t') ? '\t' : '|').map(cell => cell.trim());
      const row = cells.join(' | ');
      if (row.length <= 240) {
        add(row, true);
        continue;
      }
      // A wide row can still contain compact label/score pairs.
    }
    let previous = 0;
    for (const match of line.matchAll(scores)) {
      const start = Math.max(previous, match.index - 64);
      const label = line.slice(start, match.index);
      const boundary = Math.max(label.lastIndexOf('%'), label.lastIndexOf('?'), label.lastIndexOf('!'));
      previous = match.index + match[0].length;
      add(line.slice(start + boundary + 1, previous));
    }
  }

  // If the table itself is too large, sample across it (including the
  // header and last row) instead of reproducing the prefix-only cutoff.
  const values = [...rows];
  const full = values.join('\n');
  if (full.length <= budget) return full;
  const count = Math.floor(budget * values.length / full.length);
  const selected = [];
  let remaining = budget;
  for (let i = 0; i < count; i++) {
    const row = values[Math.round(i * (values.length - 1) / Math.max(1, count - 1))];
    if (row.length + 1 > remaining) continue;
    selected.push(row);
    remaining -= row.length + 1;
  }
  return selected.join('\n');
}
