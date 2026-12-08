// Measures the specimen dialog in a browser: 8 px between title and sublabel, 16 px above the actions, in light and dark.
// Usage: node tests/dialog/check.mjs http://127.0.0.1:PORT/specimen/index.html   (needs Google Chrome)
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { closeOnExit } from '../lib/chrome-cleanup.mjs';

const url = process.argv[2];
const port = 9600 + Math.floor(Math.random() * 300);
const profile = mkdtempSync(join(tmpdir(), 'diet-dialog-'));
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
await send('Page.navigate', { url }); await sleep(2000);
let bad = 0;
const gaps = await ev(`[...document.querySelectorAll('#dialogs .dialog')].map(d => {
  const [t, s] = d.querySelector('.text').children, a = d.querySelector('.text').nextElementSibling;
  const r = x => x.getBoundingClientRect();
  return { mode: d.closest('[data-mode]:not(html)').dataset.mode, title: Math.round(r(s).top - r(t).bottom), actions: Math.round(r(a).top - r(d.querySelector('.text')).bottom) };
})`);
for (const g of gaps) {
  const ok = g.title === 8 && g.actions === 16;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${g.mode}: ${g.title} px title to sublabel, ${g.actions} px to the actions`);
  if (!ok) bad++;
}
if (gaps.length !== 2) { console.log(`FAIL expected a light and a dark dialog, found ${gaps.length}`); bad++; }
process.exit(bad ? 1 : 0);
