// Builds docs/ui-fonts-tool/index.html: the UI typeface study as one page with Diet DS inlined.
// Usage: node scripts/build.mjs && node docs/ui-fonts-tool/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../..');
const tokens = JSON.parse(readFileSync(join(root, 'tokens/diet.tokens.json'), 'utf8'));
let css = readFileSync(join(root, 'dist/diet.css'), 'utf8')
  .split('\n').filter(l => !l.startsWith('@font-face')).join('\n')
  .replace(/'Diet Symbols (\w+)'/g, (_, f) => `'Material Symbols ${f[0].toUpperCase() + f.slice(1)}'`)
  .replace(/:root\[data-/g, '[data-')
  .replace(/^.*\[data-display="[\w-]+"\][^{]*\{[^}]*\}\n?/gm, '');
const dark = Object.entries(tokens.color.dark).map(([k, v]) => `--${k}: ${v};`).join(' ');
const theme = `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { ${dark} color-scheme: dark; } }\n:root[data-theme="dark"] { ${dark} color-scheme: dark; }`;
const out = readFileSync(join(here, 'template.html'), 'utf8')
  .replace('/*DIET_CSS*/', css)
  .replace('/*PAGE_THEME*/', theme)
  .replace('/*FACES*/', JSON.stringify(Object.fromEntries(Object.entries(tokens.type.uiFaces).filter(([k]) => k !== '$comment'))))
  .replace('/*PLANT*/', readFileSync(join(here, 'plant.part.html'), 'utf8'));
writeFileSync(join(here, 'index.html'), out);
console.log(`docs/ui-fonts-tool/index.html ${(out.length / 1024).toFixed(0)} KB`);
