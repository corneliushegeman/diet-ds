// Builds docs/explainer/index.html: the explainer page with diet.css and a few display faces inlined.
// Usage: node scripts/build.mjs && node docs/explainer/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../..');
const tokens = JSON.parse(readFileSync(join(root, 'tokens/diet.tokens.json'), 'utf8'));
const cat = JSON.parse(readFileSync(join(root, 'fonts/display/catalog.json'), 'utf8'));
const keys = ['mom-jeans', 'circle', 'protein-powder', 'mod', 'pleats', 'woolie', 'scrunchie', 'windbreaker'];
const faces = keys.map(k => cat.families.find(f => f.key === k));

const fontCss = faces.flatMap(f => Object.entries(f.cuts).map(([cut, c]) => `@font-face { font-family: 'Diet ${f.name} ${cut}'; src: url(data:font/woff2;base64,${readFileSync(join(root, 'fonts/display', c.file)).toString('base64')}) format('woff2'); font-display: block; }`)).join('\n');

let css = readFileSync(join(root, 'dist/diet.css'), 'utf8')
  .split('\n').filter(l => !l.startsWith('@font-face')).join('\n')
  .replace(/'Diet Symbols (\w+)'/g, (_, f) => `'Material Symbols ${f[0].toUpperCase() + f.slice(1)}'`)
  .replace(/:root\[data-/g, '[data-')
  .replace(':root:not([data-mode])', ':root:not([data-mode]):not([data-theme="light"])');
// Keep only the display blocks for the inlined faces.
css = css.replace(/^.*\[data-display="([\w-]+)"\][^{]*\{[^}]*\}\n?/gm, (m, k) => (keys.includes(k) ? m : ''));

const dark = Object.entries(tokens.color.dark).map(([k, v]) => `--${k}: ${v};`).join(' ');
const theme = `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { ${dark} color-scheme: dark; } }\n:root[data-theme="dark"] { ${dark} color-scheme: dark; }`;

const out = readFileSync(join(here, 'template.html'), 'utf8')
  .replace('/*DISPLAY_FONTS*/', fontCss)
  .replace('/*DIET_CSS*/', css)
  .replace('/*PAGE_THEME*/', theme)
  .replace('/*TOKENS*/', JSON.stringify(tokens))
  .replace('/*FACES*/', JSON.stringify(faces.map(f => ({ key: f.key, name: f.name, cuts: Object.keys(f.cuts) }))));
writeFileSync(join(here, 'index.html'), out);
console.log(`docs/explainer/index.html ${(out.length / 1024).toFixed(0)} KB`);
