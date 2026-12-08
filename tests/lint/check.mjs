// Lint must catch what it claims to catch. Each <ID>-<name>.bad.html must fail with that rule id;
// each .good.html must pass. Usage: node tests/lint/check.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lintHTML } from '../../scripts/lint-core.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, '../../dist/diet.css'), 'utf8');
let bad = 0;
for (const f of readdirSync(here).filter(f => f.endsWith('.html')).sort()) {
  const { errors } = lintHTML(readFileSync(join(here, f), 'utf8'), css);
  const id = f.split('-')[0];
  const ok = f.endsWith('.bad.html') ? errors.some(e => e.id === id) : errors.length === 0;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${f}: ${errors.map(e => e.id).join(', ') || 'clean'}`);
  if (!ok) bad++;
}
process.exit(bad ? 1 : 0);
