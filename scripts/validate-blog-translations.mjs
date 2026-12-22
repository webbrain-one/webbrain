// Validates every translated blog post against its English source:
// front matter integrity, unchanged structural keys, and actual translation.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const POSTS = path.join(ROOT, 'web', 'blog', 'posts');
const langs = JSON.parse(fs.readFileSync(path.join(ROOT, 'web', 'build', 'languages.json'), 'utf8'))
  .filter((l) => !l.isDefault).map((l) => l.code);
const slugs = fs.readdirSync(POSTS).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3));

const COPY_KEYS = ['slug', 'sortOrder', 'date', 'readTime', 'author', 'authorUrl'];

function frontMatter(raw, file) {
  if (!raw.startsWith('---\n')) throw new Error(`${file}: missing opening front matter`);
  const end = raw.indexOf('\n---', 4);
  if (end === -1) throw new Error(`${file}: missing closing front matter`);
  return { block: raw.slice(4, end), body: raw.slice(raw.indexOf('\n', end + 1) + 1).trim() };
}

function keyValue(block, key) {
  const m = block.match(new RegExp(`^${key}:[ \\t]*(.*)$`, 'm'));
  return m ? m[1].trim() : null;
}

let problems = 0;
const missing = [];
for (const lang of langs) {
  let ok = 0;
  for (const slug of slugs) {
    const enFile = path.join(POSTS, `${slug}.md`);
    const trFile = path.join(POSTS, lang, `${slug}.md`);
    if (!fs.existsSync(trFile)) { missing.push(`${lang}/${slug}`); continue; }
    try {
      const en = frontMatter(fs.readFileSync(enFile, 'utf8'), `${lang}/${slug}.md`);
      const tr = frontMatter(fs.readFileSync(trFile, 'utf8'), `${lang}/${slug}.md`);
      for (const key of COPY_KEYS) {
        const a = keyValue(en.block, key);
        const b = keyValue(tr.block, key);
        if (a !== b) throw new Error(`${lang}/${slug}: front matter "${key}" changed (${JSON.stringify(a)} -> ${JSON.stringify(b)})`);
      }
      // tags/keywords lists must match the English lists line-for-line.
      for (const key of ['tags', 'keywords']) {
        const list = (block) => {
          const lines = block.split('\n');
          const at = lines.findIndex((l) => new RegExp(`^${key}:[ \\t]*$`).test(l));
          if (at === -1) return '';
          const items = [];
          for (let j = at + 1; j < lines.length && /^\s+-\s+/.test(lines[j]); j += 1) items.push(lines[j]);
          return items.join('\n');
        };
        if (list(en.block) !== list(tr.block)) throw new Error(`${lang}/${slug}: ${key} list changed`);
      }
      // title may be an inline scalar or a folded/literal block; require that
      // it carries actual content (an inline value or indented block lines).
      const hasTitle = /^title:[ \t]*\S/m.test(tr.block)
        || /^title:[ \t]*[>|-]?[ \t]*\n(?:[ \t]+\S|[ \t]*\n[ \t]+\S)/m.test(tr.block);
      if (!hasTitle) throw new Error(`${lang}/${slug}: empty translated title`);
      const enBody = en.body.replace(/\s+/g, ' ');
      const trBody = tr.body.replace(/\s+/g, ' ');
      if (!trBody) throw new Error(`${lang}/${slug}: empty body`);
      if (trBody === enBody) throw new Error(`${lang}/${slug}: body identical to English`);
      // Structural sanity: heading and table-row counts must match.
      const counts = (md) => [
        (md.match(/^#{1,6} /gm) || []).length,
        (md.match(/^\|/gm) || []).length,
        (md.match(/^```/gm) || []).length,
      ];
      const [ea, eb, ec] = counts(en.body);
      const [ta, tb, tc] = counts(tr.body);
      if (ea !== ta || eb !== tb || ec !== tc) {
        throw new Error(`${lang}/${slug}: structure drift (headings ${ea}->${ta}, table lines ${eb}->${tb}, fences ${ec}->${tc})`);
      }
      // Size sanity: translated bodies stay within 40%-250% of English length.
      // CJK scripts pack the same content into far fewer characters.
      const low = ['zh', 'ja', 'ko'].includes(lang) ? 0.25 : 0.4;
      if (trBody.length < enBody.length * low || trBody.length > enBody.length * 2.5) {
        throw new Error(`${lang}/${slug}: body length ratio ${(trBody.length / enBody.length).toFixed(2)} is suspicious`);
      }
      ok += 1;
    } catch (err) {
      problems += 1;
      console.log(`PROBLEM ${err.message}`);
    }
  }
  console.log(`${lang}: ${ok}/${slugs.length}`);
}
if (missing.length) {
  console.log(`\nMISSING ${missing.length}:`);
  for (const m of missing) console.log(`  ${m}`);
}
console.log(`\nproblems: ${problems}, missing: ${missing.length}`);
process.exit(problems || missing.length ? 1 : 0);
