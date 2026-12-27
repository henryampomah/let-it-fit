// Audits source and built assets for emoji characters and CSS gradients.
// Usage: npm run audit:ui   (scans src/, public/, index.html and dist/ if it exists)
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

const ROOTS = ['src', 'public', 'index.html', 'dist'].filter((p) => existsSync(p));
const EXT = new Set(['.ts', '.tsx', '.css', '.html', '.svg', '.js', '.json', '.md']);

// Extended_Pictographic covers emoji pictographs; also flag variation selector 16 and keycap sequences.
const EMOJI = /[\p{Extended_Pictographic}\u{FE0F}\u{20E3}\u{1F1E6}-\u{1F1FF}]/u;
const GRADIENT = /(linear|radial|conic|repeating-linear|repeating-radial)-gradient\s*\(|<(linear|radial)Gradient/i;

function walk(p, out) {
  const s = statSync(p);
  if (s.isDirectory()) {
    for (const f of readdirSync(p)) walk(join(p, f), out);
  } else if (EXT.has(extname(p))) out.push(p);
  return out;
}

const files = ROOTS.flatMap((r) => walk(r, []));
const problems = [];
for (const f of files) {
  if (f.endsWith('audit-ui.mjs')) continue;
  const lines = readFileSync(f, 'utf8').split(/\r?\n/);
  lines.forEach((line, i) => {
    const m = line.match(EMOJI);
    if (m) problems.push(`${f}:${i + 1}  emoji-like character U+${m[0].codePointAt(0).toString(16).toUpperCase()}`);
    if (GRADIENT.test(line)) problems.push(`${f}:${i + 1}  gradient`);
  });
}

console.log(`Scanned ${files.length} files in: ${ROOTS.join(', ')}`);
if (problems.length) {
  console.error(`Found ${problems.length} problem(s):\n` + problems.join('\n'));
  process.exit(1);
}
console.log('No emojis and no gradients found.');
