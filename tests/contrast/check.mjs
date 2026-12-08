// Every palette in every mode: text and status colours must stay readable on the surfaces they sit on.
// Usage: node tests/contrast/check.mjs http://127.0.0.1:PORT/tests/contrast/index.html   (needs Google Chrome)
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { closeOnExit } from '../lib/chrome-cleanup.mjs';

const NEED = { 'text on bg': 4.5, 'text-muted on bg': 4.5, 'text-muted on surface': 4.5, 'text on raised': 4.5, 'on-accent on accent': 4.5,
  'text-faint on surface': 3, 'accent on bg': 3, 'accent on surface': 3, 'positive on surface': 3, 'warning on surface': 3, 'negative on surface': 3, 'info on surface': 3, 'line on surface': 1.2 };
const url = process.argv[2];
const profile = mkdtempSync(join(tmpdir(), 'diet-contrast-'));
const port = 9600 + Math.floor(Math.random() * 300);
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
const closeChrome = closeOnExit(chrome, profile);
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws;
for (let i = 0; i < 50 && !ws; i++) {
  try { const p = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page'); if (p) ws = new WebSocket(p.webSocketDebuggerUrl); } catch {}
  await sleep(200);
}
if (ws.readyState !== 1) await new Promise(r => ws.addEventListener('open', r));
let n = 0; const wait = new Map();
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && wait.has(m.id)) { wait.get(m.id)(m.result); wait.delete(m.id); } });
const send = (method, params = {}) => new Promise(r => { const id = ++n; wait.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
await send('Page.navigate', { url });
await sleep(1500);
const res = (await send('Runtime.evaluate', { expression: 'JSON.stringify(window.RESULT)', returnByValue: true })).result.value;
ws.close(); closeChrome();
const rows = JSON.parse(res || '[]');
const bad = rows.filter(r => r.ratio < (NEED[r.pair] ?? 0));
for (const b of bad) console.log(`FAIL ${b.theme} ${b.mode}: ${b.pair} ${b.ratio} (needs ${NEED[b.pair]})`);
console.log(`${rows.length - bad.length} of ${rows.length} pairs readable`);
process.exit(rows.length && !bad.length ? 0 : 1);
