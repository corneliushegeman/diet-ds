// Tappable icons in a browser: size, hover fill, touch hit area. RULES U17.
// Usage: node tests/icons/check.mjs http://127.0.0.1:PORT/specimen/index.html   (needs Google Chrome)
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { closeOnExit } from '../lib/chrome-cleanup.mjs';

const url = process.argv[2];
const port = 9600 + Math.floor(Math.random() * 300);
const profile = mkdtempSync(join(tmpdir(), 'diet-icons-'));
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

await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url }); await sleep(2000);
await ev(`document.getElementById('tappable').scrollIntoView()`); await sleep(200);

const sizes = await ev(`[...document.querySelectorAll('#tappable .button.icon')].map(b => { const r = b.getBoundingClientRect(); return Math.round(Math.min(r.width, r.height)); })`);
check(`every icon button is at least 32 px to see (${Math.min(...sizes)} px smallest of ${sizes.length})`, sizes.length > 0 && Math.min(...sizes) >= 32);
check('.button.icon keeps no clipping from .icon (overflow visible)', await ev(`getComputedStyle(document.querySelector('#tappable .button.icon')).overflow === 'visible'`));

// Hover: a real mouse over the button.
const hover = async sel => {
  const c = await ev(`(() => { const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: c[0], y: c[1] }); await sleep(150);
  return ev(`getComputedStyle(document.querySelector(${JSON.stringify(sel)})).backgroundColor`);
};
const rest = await ev(`getComputedStyle(document.querySelector('#tappable [data-mode="light"] .banner .button')).backgroundColor`);
check(`at rest a dismiss button has no fill (${rest})`, rest === 'rgba(0, 0, 0, 0)');
const hl = await hover('#tappable [data-mode="light"] .banner .button');
check(`hover, light: wash (${hl})`, hl === 'rgba(0, 0, 0, 0.04)');
const hd = await hover('#tappable [data-mode="dark"] .dialog .button.icon');
check(`hover, dark: wash (${hd})`, hd === 'rgba(255, 255, 255, 0.1)');
const ht = await hover('#tappable [data-mode="light"] .toast .button');
check(`hover on a toast (inverse): the other mode's wash (${ht})`, ht === 'rgba(255, 255, 255, 0.1)');
const hs = await hover('#tappable [data-mode="light"] .dialog .button.secondary');
check(`hover, secondary button: wash (${hs})`, hs === 'rgba(0, 0, 0, 0.04)');
check('dialog header keeps 8 px between title and sublabel', await ev(`(() => { const [t, s] = document.querySelector('#tappable .dialog .text').children; return Math.round(s.getBoundingClientRect().top - t.getBoundingClientRect().bottom) === 8; })()`));

// Touch: a coarse pointer; the 32 px button answers a tap 4 px outside its edge (44 px hit area).
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: true });
await sleep(400);
check('touch emulation is a coarse pointer', await ev(`matchMedia('(pointer: coarse)').matches`));
await ev(`document.getElementById('tappable').scrollIntoView()`); await sleep(200);
const hit = await ev(`(() => { const b = document.querySelector('#tappable [data-mode="light"] .banner .button'); const r = b.getBoundingClientRect(); const pts = [[r.left + r.width / 2, r.top - 4], [r.left + r.width / 2, r.bottom + 4], [r.left - 4, r.top + r.height / 2], [r.right + 4, r.top + r.height / 2]]; return pts.map(([x, y]) => document.elementFromPoint(x, y)?.closest('.button') === b); })()`);
check(`touch: taps 4 px outside the 32 px button land on it (${hit})`, hit.every(Boolean));
const outside = await ev(`(() => { const b = document.querySelector('#tappable [data-mode="light"] .banner .button'); const r = b.getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top - 8)?.closest('.button') === b; })()`);
check('touch: 8 px outside is no longer the button (44 px, not more)', outside === false);

ws.close();
console.log(bad ? `${bad} failed` : 'icons: all checks pass');
process.exit(bad ? 1 : 0);
