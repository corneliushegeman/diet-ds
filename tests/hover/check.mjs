// Hover states (RULES I1): text stays readable on every hover fill, light and dark; a real mouse hover matches .is-hover.
// Usage: node tests/hover/check.mjs http://127.0.0.1:PORT/specimen/index.html   (needs Google Chrome)
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { closeOnExit } from '../lib/chrome-cleanup.mjs';

const url = process.argv[2];
const port = 9600 + Math.floor(Math.random() * 300);
const profile = mkdtempSync(join(tmpdir(), 'diet-hover-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
closeOnExit(chrome, profile);
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws;
for (let i = 0; i < 50 && !ws; i++) {
  try { const p = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page'); if (p) ws = new WebSocket(p.webSocketDebuggerUrl); } catch {}
  if (!ws) await sleep(100);
}
const opened = new Promise(r => ws.addEventListener('open', r));
let n = 0; const wait = new Map();
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && wait.has(m.id)) { wait.get(m.id)(m); wait.delete(m.id); } });
if (ws.readyState !== 1) await opened;
const send = (method, params = {}) => new Promise(r => { const id = ++n; wait.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async x => (await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result?.result?.value;
let bad = 0;
const check = (label, ok) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`); if (!ok) bad++; };

await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url }); await sleep(2000);
// Contrast of text on each hover fill: composite the fills (page bg, ancestors, the element's colour and its wash layer).
const rows = await ev(`(() => {
  // Any CSS colour (rgb, oklab, color()) to [r, g, b, a], by letting the browser paint it.
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true });
  const rgba = s => { if (!s || s === 'none') return null; let c = s;
    if (s.startsWith('linear-gradient(')) { const a = s.slice(16, -1); let d = 0, k = 0; for (; k < a.length; k++) { const ch = a[k]; if (ch === '(') d++; else if (ch === ')') d--; else if (ch === ',' && d === 0) break; } c = a.slice(0, k); }
    else if (s.includes('gradient') || s.includes('url')) return null;
    cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (top, bot) => [0, 1, 2].map(i => top[i] * top[3] + bot[i] * (1 - top[3])).concat(1);
  const lum = c => c.slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const fill = el => { const chain = []; for (let e = el; e; e = e.parentElement) chain.unshift(e); let c = [255, 255, 255, 1];
    for (const e of chain) { const cs = getComputedStyle(e); const b = rgba(cs.backgroundColor); if (b && b[3] > 0) c = over(b, c); const g = rgba(cs.backgroundImage); if (g) c = over(g, c); } return c; };
  return [...document.querySelectorAll('#states .is-hover')].map(el => { const t = el.matches('.checkbox') ? el.querySelector('.ui14') : el;
    const col = rgba(getComputedStyle(t).color); return { name: (el.closest('.h').firstElementChild.textContent) + ' (' + el.closest('[data-mode]:not(html)').dataset.mode + ')', r: ratio(col, fill(el)) }; });
})()`);
for (const r of rows) check(`${r.name}: text ${r.r.toFixed(1)}:1 on its hover fill`, r.r >= 4.5);
check(`checked ${rows.length} hover states (light and dark)`, rows.length >= 20);
// A real mouse hover gives the same style as .is-hover.
const real = await ev(`(() => { const a = document.querySelector('#states [data-mode="light"] a.row:not(.is-hover)'); a.scrollIntoView({ block: 'center' }); const r = a.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: real[0], y: real[1] }); await sleep(150);
const same = await ev(`getComputedStyle(document.querySelector('#states [data-mode="light"] a.row:not(.is-hover)')).backgroundImage === getComputedStyle(document.querySelector('#states [data-mode="light"] a.row.is-hover')).backgroundImage`);
check('a real mouse hover on a row matches .is-hover', same);
ws.close();
console.log(bad ? `${bad} failed` : 'hover: all checks pass');
process.exit(bad ? 1 : 0);
