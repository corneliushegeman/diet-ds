// Checks the picker in a real browser: roles, keyboard, type-ahead, search, lazy fonts, swatches per mode.
// Usage: node tests/picker/check.mjs http://127.0.0.1:PORT/specimen/index.html [screenshot-dir]   (needs Google Chrome)
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { closeOnExit } from '../lib/chrome-cleanup.mjs';

const [url, shots] = process.argv.slice(2);
const port = 9600 + Math.floor(Math.random() * 300);
const profile = mkdtempSync(join(tmpdir(), 'diet-picker-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
closeOnExit(chrome, profile);
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws;
for (let i = 0; i < 50 && !ws; i++) {
  try { const p = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page'); if (p) ws = new WebSocket(p.webSocketDebuggerUrl); } catch {}
  if (!ws) await sleep(100);
}
const opened = new Promise(r => ws.addEventListener('open', r));
let n = 0; const wait = new Map(); const errors = [];
ws.addEventListener('message', e => {
  const m = JSON.parse(e.data);
  if (m.id && wait.has(m.id)) { wait.get(m.id)(m); wait.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
});
if (ws.readyState !== 1) await opened;
const send = (method, params = {}) => new Promise(r => { const id = ++n; wait.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async x => (await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result?.result?.value;
const key = async (k, code = k) => {
  const text = k.length === 1 ? k : undefined;
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, text, windowsVirtualKeyCode: { ArrowDown: 40, ArrowUp: 38, Enter: 13, Escape: 27, Home: 36, End: 35 }[k] || 0 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code });
  await sleep(60);
};
let bad = 0;
const check = (label, ok) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`); if (!ok) bad++; };
const shot = async name => {
  if (!shots) return;
  await sleep(400);
  // Frame the picker examples (page coordinates), tall enough for an open menu.
  const b = await ev(`(() => { const r = document.getElementById('pickers').getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width }; })()`);
  const r = await send('Page.captureScreenshot', { format: 'png', clip: { x: b.x - 24, y: b.y - 24, width: Math.min(b.w, 800) + 48, height: 620, scale: 1 }, captureBeyondViewport: true });
  writeFileSync(join(shots, `${name}.png`), Buffer.from(r.result.data, 'base64'));
};

await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 2, mobile: false });
await send('Emulation.setFocusEmulationEnabled', { enabled: true });
await send('Page.navigate', { url }); await sleep(2500);

const loadedFaces = () => ev(`[...document.fonts].filter(f => f.family.replace(/"/g, '').startsWith('Diet ') && !f.family.includes('Symbols') && f.status === 'loaded').length`);
const region = m => `#pickers [data-mode="${m}"]`;
const trig = (m, kind) => `document.querySelector('${region(m)} .js-${kind} .picker-trigger')`;
const val = (m, kind) => ev(`${trig(m, kind)}.textContent`);

check('no page errors', errors.length === 0);
const facesBefore = await loadedFaces();
check(`display faces loaded up front: ${facesBefore} (only the chosen ones)`, facesBefore <= 2);

// Roles
check('trigger: aria-haspopup=listbox, collapsed', await ev(`${trig('light', 'theme')}.getAttribute('aria-haspopup') === 'listbox' && ${trig('light', 'theme')}.getAttribute('aria-expanded') === 'false'`));

// Keyboard on a short list (colourways, no search)
await ev(`${trig('light', 'theme')}.focus()`);
await key('ArrowDown');
check('ArrowDown opens; focus in the listbox', await ev(`document.activeElement.getAttribute('role') === 'listbox' && ${trig('light', 'theme')}.getAttribute('aria-expanded') === 'true'`));
check('options have role=option, chosen one aria-selected', await ev(`(() => { const o = [...document.activeElement.querySelectorAll('[role=option]')]; return o.length === 8 && o.filter(x => x.getAttribute('aria-selected') === 'true').length === 1; })()`));
check('active option starts on the chosen one', (await ev(`document.getElementById(document.activeElement.getAttribute('aria-activedescendant')).textContent`)).startsWith('Lemon'));
await key('ArrowDown'); await key('ArrowDown');
await key('Enter');
check(`arrows + Enter choose: ${await val('light', 'theme')}`, /Raspberry/.test(await val('light', 'theme')));
check('Enter closes and returns focus to the trigger', await ev(`document.activeElement === ${trig('light', 'theme')} && ${trig('light', 'theme')}.getAttribute('aria-expanded') === 'false'`));
await key('ArrowDown'); await key('End'); await key('Escape');
check('Escape closes without changing', /Raspberry/.test(await val('light', 'theme')) && await ev(`${trig('light', 'theme')}.getAttribute('aria-expanded') === 'false'`));
await key('ArrowDown'); await key('g'); await key('Enter');
check(`type-ahead in the list: ${await val('light', 'theme')}`, /Grape/.test(await val('light', 'theme')));
await key('b');
check(`type-ahead on the closed trigger: ${await val('light', 'theme')}`, /Blueberry/.test(await val('light', 'theme')));

// Swatches come from each palette in the region's mode
const accent = (m, v) => ev(`(() => { ${trig(m, 'theme')}.click(); const s = [...document.querySelectorAll('${region(m)} [role=option]')].find(o => o.textContent.startsWith('${v}')).querySelector('.picker-swatch'); const c = getComputedStyle(s).backgroundColor; ${trig(m, 'theme')}.click(); return c; })()`);
check(`lemon swatch, light region: ${await accent('light', 'Lemon')}`, await accent('light', 'Lemon') === 'rgb(156, 103, 0)');
check(`lemon swatch, dark region: ${await accent('dark', 'Lemon')}`, await accent('dark', 'Lemon') === 'rgb(255, 204, 0)');
await ev(`document.documentElement.dataset.theme = 'apple'`);
check(`monochrome swatch ignores the page's colourway: ${await accent('light', 'Monochrome')}`, /rgb\((0|17|26), \1, \1\)/.test(await accent('light', 'Monochrome')));
await ev(`delete document.documentElement.dataset.theme`);
// Tinted modes: the swatch splits into the colourway's tint and its accent.
const split = await ev(`(async () => {
  const reg = document.querySelector('${region('light')}');
  reg.dataset.mode = 'tinted-light';
  await new Promise(r => setTimeout(r, 100));
  const t = reg.querySelector('.js-theme .picker-trigger');
  t.click();
  const s = [...reg.querySelectorAll('.js-theme [role=option]')].find(o => o.textContent.startsWith('Lemon')).querySelector('.picker-swatch');
  const r = [getComputedStyle(s).backgroundColor, getComputedStyle(s.firstChild).backgroundColor, getComputedStyle(s.firstChild).display, s.dataset.mode];
  t.click();
  reg.dataset.mode = 'light';
  return r;
})()`);
check(`tinted-light lemon swatch splits tint | accent: ${split}`, split?.[0] === 'rgb(232, 238, 248)' && split?.[1] === 'rgb(156, 103, 0)' && split?.[2] === 'block');

// Switching the page's mode must not hang the page, and swatches in a region without its own mode follow it.
const t0 = Date.now();
const followed = await ev(`(async () => { document.documentElement.dataset.mode = 'dark'; await new Promise(r => setTimeout(r, 100)); const m = document.querySelector('#themePick .picker-swatch').dataset.mode; document.documentElement.dataset.mode = 'light'; await new Promise(r => setTimeout(r, 100)); return m; })()`);
check(`page mode switch: sidebar swatch follows (${followed}), no hang (${Date.now() - t0} ms)`, followed === 'dark' && Date.now() - t0 < 2000);

// Long list (display faces): search, lazy fonts
await ev(`${trig('dark', 'face')}.focus()`);
await key('ArrowDown');
check('long list opens with a search field (combobox)', await ev(`document.activeElement.getAttribute('role') === 'combobox'`));
await sleep(1200);
const facesOpen = await loadedFaces();
check(`fonts load as they come into view: ${facesOpen} of 44 after opening`, facesOpen > facesBefore && facesOpen < 20);
check('list scrolls (taller than its box)', await ev(`(() => { const l = document.querySelector('${region('dark')} .js-face .picker-list'); return l.scrollHeight > l.clientHeight; })()`));
await shot('open-light-colourway-dark-faces-pre');
for (const ch of 'jer') await key(ch);
check(`search filters: ${await ev(`[...document.querySelectorAll('${region('dark')} .js-face [role=option]')].map(o => o.textContent.replace('check','')).join(', ')`)}`,
  await ev(`(() => { const o = [...document.querySelectorAll('${region('dark')} .js-face [role=option]')]; return o.length >= 1 && o.every(x => /jer/i.test(x.textContent)); })()`));
await key('Enter');
check(`search + Enter choose: ${await val('dark', 'face')}`, /Jer/i.test(await val('dark', 'face')));

// ---- 0.4.0: mode, corner and icon family samples; groups ----
const q = (m, kind) => `document.querySelector('${region(m)} .js-${kind}')`;
check('narrow panel: pickers are 280 px wide', await ev(`Math.round(${q('light', 'mode')}.getBoundingClientRect().width)`) === 280);

// Mode samples: each option's own mode, whatever the page's.
const modeBg = m => ev(`(() => { const p = ${q(m, 'mode')}; p.querySelector('.picker-trigger').click(); const r = [...p.querySelectorAll('[role=option]')].map(o => { const s = o.querySelector('.picker-mode'); return [o.textContent.replace('check', ''), s.dataset.mode || [...s.children].map(c => c.dataset.mode).join('|'), getComputedStyle(s.dataset.mode ? s : s.firstChild).backgroundColor]; }); p.querySelector('.picker-trigger').click(); return r; })()`);
const ml = await modeBg('light'), md = await modeBg('dark');
check(`mode samples: ${ml.map(r => r[0] + '=' + r[1]).join(', ')}`, ml.map(r => r[1]).join() === 'light|dark,light,dark,tinted-light,tinted-dark');
check(`light sample is light and dark sample is dark, in both regions: ${ml[1][2]} / ${ml[2][2]}`, ml[1][2] === md[1][2] && ml[2][2] === md[2][2] && ml[1][2] !== ml[2][2]);
await ev(`document.documentElement.dataset.mode = 'dark'`); await sleep(100);
check('mode samples keep their own mode when the page switches', (await modeBg('light')).map(r => r[1]).join() === 'light|dark,light,dark,tinted-light,tinted-dark');
await ev(`document.documentElement.dataset.mode = 'light'`); await sleep(100);

// Corner samples: each step's card radius from the tokens.
const want = tokens => Object.entries(tokens.radius.presets).map(([k, p]) => `${k}:${p.card}px`).join(',');
const tok = await ev(`fetch('../tokens/diet.tokens.json').then(r => r.json())`);
const corners = await ev(`(() => { const p = ${q('light', 'radius')}; p.querySelector('.picker-trigger').click(); const r = [...p.querySelectorAll('.picker-option .picker-corner')].map(s => s.dataset.radius + ':' + getComputedStyle(s.firstChild).borderTopLeftRadius).join(','); p.querySelector('.picker-trigger').click(); return r; })()`);
check(`corner samples follow radius tokens: ${corners}`, corners === want(tok));

// Icon family samples: the real font per family; the chosen row's glyph keeps the page's fill.
const glyphs = await ev(`(() => { const p = ${q('light', 'icons')}; p.querySelector('.picker-trigger').click(); const r = [...p.querySelectorAll('.picker-option')].map(o => { const g = o.querySelector('.picker-glyph'); const cs = getComputedStyle(g); return [g.dataset.iconFamily, cs.fontFamily.replace(/"/g, ''), cs.getPropertyValue('--icon-fill').trim(), o.getAttribute('aria-selected')]; }); p.querySelector('.picker-trigger').click(); return r; })()`);
check(`icon samples use their family's font: ${glyphs.map(g => g[1]).join(', ')}`, glyphs.every(g => g[1] === `Diet Symbols ${g[0]}`));
check(`chosen icon sample is not filled (fill ${glyphs.find(g => g[3] === 'true')?.[2]})`, glyphs.find(g => g[3] === 'true')?.[2] === '0');
check('icon fonts are the real fonts, loaded', await ev(`Promise.all(['rounded','outlined','sharp'].map(f => document.fonts.load('24px "Diet Symbols ' + f + '"'))).then(r => r.every(x => x.length > 0))`));

// Groups: display faces under Sans-serif, Serif, Display headings.
const F = q('light', 'face');
await ev(`${F}.querySelector('.picker-trigger').focus()`);
await key('ArrowDown'); await sleep(200);
const groups = await ev(`[...${F}.querySelectorAll('[role=group]')].map(g => document.getElementById(g.getAttribute('aria-labelledby')).textContent + ':' + g.querySelectorAll('[role=option]').length).join(', ')`);
check(`groups with headings: ${groups}`, groups === 'Sans-serif:23, Serif:12, Display:9');
check('headings are not options', await ev(`[...${F}.querySelectorAll('.picker-heading')].every(h => h.getAttribute('role') !== 'option' && !h.id.includes('-o'))`));
const activeText = () => ev(`(() => { const id = ${F}.querySelector('.picker-search').getAttribute('aria-activedescendant'); const o = document.getElementById(id); return o.getAttribute('role') + ':' + o.textContent.replace('check', '') + ':' + o.closest('[role=group]').querySelector('.picker-heading').textContent; })()`);
await key('Home');
const firstOpt = await activeText();
// Home/End in a search field move the caret, so drive the list from the start with PageUp
await key('PageUp'); await key('PageUp'); await key('PageUp'); await key('PageUp');
check(`PageUp to the start lands on an option: ${await activeText()}`, (await activeText()).startsWith('option:') && (await activeText()).endsWith(':Sans-serif'));
for (let i = 0; i < 23; i++) await key('ArrowDown');
const cross = await activeText();
check(`ArrowDown over a group boundary skips the heading: ${cross}`, cross.startsWith('option:') && cross.endsWith(':Serif'));
for (let i = 0; i < 40; i++) await key('PageDown');
check(`PageDown to the end lands on the last option: ${await activeText()}`, (await activeText()).startsWith('option:') && (await activeText()).endsWith(':Display'));
await key('Escape');
// Type-ahead in a grouped list without a search field (small list built here)
await ev(`(async () => { const { picker } = await import('../dist/picker.mjs'); const host = document.createElement('div'); host.id = 'tg'; ${q('light', 'icons')}.parentElement.append(host); window.__tg = picker(host, { label: 'Test', options: [{ value: 'a', label: 'Apple', group: 'Fruit' }, { value: 'b', label: 'Bean', group: 'Veg' }, { value: 'c', label: 'Cherry', group: 'Fruit' }, { value: 'd', label: 'Daikon', group: 'Veg' }], value: 'a' }); })()`);
await ev(`document.querySelector('#tg .picker-trigger').focus()`); await key('ArrowDown');
const tgOrder = await ev(`[...document.querySelectorAll('#tg [role=option]')].map(o => o.textContent.replace('check', '')).join(',')`);
check(`options stay together under their group: ${tgOrder}`, tgOrder === 'Apple,Cherry,Bean,Daikon');
await key('d');
check(`type-ahead jumps across groups: ${await ev(`document.getElementById(document.querySelector('#tg .picker-list').getAttribute('aria-activedescendant')).textContent`)}`, /Daikon/.test(await ev(`document.getElementById(document.querySelector('#tg .picker-list').getAttribute('aria-activedescendant')).textContent`)));
await key('End'); await key('ArrowDown');
check('End then ArrowDown stays on the last option', /Daikon/.test(await ev(`document.getElementById(document.querySelector('#tg .picker-list').getAttribute('aria-activedescendant')).textContent`)));
await key('Home');
check('Home lands on the first option, not a heading', /Apple/.test(await ev(`document.getElementById(document.querySelector('#tg .picker-list').getAttribute('aria-activedescendant')).textContent`)));
await key('Escape'); await ev(`window.__tg.destroy(); document.getElementById('tg').remove()`);
// Search across groups hides empty groups
await ev(`${F}.querySelector('.picker-trigger').focus()`); await key('ArrowDown');
for (const ch of 'wick') await key(ch);
const sg = await ev(`[...${F}.querySelectorAll('[role=group]')].map(g => g.querySelector('.picker-heading').textContent + ':' + g.querySelectorAll('[role=option]').length).join(', ')`);
check(`search filters across groups and hides empty ones: ${sg}`, sg === 'Serif:1');
await key('Escape');

// Pointer: outside click closes
await ev(`${trig('light', 'face')}.click()`);
await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 1200, y: 20, button: 'left', clickCount: 1 });
await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 1200, y: 20, button: 'left', clickCount: 1 });
await sleep(100);
check('click outside closes', await ev(`${trig('light', 'face')}.getAttribute('aria-expanded') === 'false'`));
check('no page errors at the end', errors.length === 0);

// Screenshots: closed, then open in both modes
if (shots) {
  await ev(`document.getElementById('pickers').scrollIntoView()`); await ev(`scrollBy(0, -24)`);
  await shot('closed');
  await ev(`${trig('light', 'theme')}.click()`);
  await ev(`${trig('dark', 'face')}.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))`);
  await sleep(1500);
  await shot('open-light-colourways-dark-faces');
  await ev(`document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))`);
  await ev(`${trig('dark', 'theme')}.click()`);
  await ev(`${trig('light', 'face')}.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))`);
  await sleep(1500);
  await shot('open-dark-colourways-light-faces');
}
ws.close();
console.log(bad ? `${bad} failed` : 'picker: all checks pass');
process.exit(bad ? 1 : 0);
