// Checks that a region with its own setting gets its own colours (however modes nest) and its own UI typeface.
// Usage: node tests/modes/check.mjs http://127.0.0.1:PORT/tests/modes/index.html   (needs Google Chrome)
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { closeOnExit } from '../lib/chrome-cleanup.mjs';

const url = process.argv[2];
const port = 9600 + Math.floor(Math.random() * 300);
const profile = mkdtempSync(join(process.env.CHROME_PROFILE_DIR || join(process.cwd(), "tests", "modes"), ".chrome-"));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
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

await send('Page.enable');
await send('Page.navigate', { url });
await sleep(1500);
const want = { outer: 'rgb(255, 255, 255)', 'in-light': 'rgb(0, 0, 0)', 'in-light-card': 'rgb(0, 0, 0)', 'in-dark-again': 'rgb(255, 255, 255)', 'in-tinted': 'rgb(0, 0, 0)' };
const r = await send('Runtime.evaluate', { returnByValue: true, expression: `(${JSON.stringify(want)}) && Object.fromEntries(Object.keys(${JSON.stringify(want)}).map(k => [k, getComputedStyle(document.getElementById(k)).color]))` });
const got = r.result.value;
// A region with its own UI typeface: plain text inside it takes that typeface.
want['serif-text'] = 'Literata';
got['serif-text'] = (await send('Runtime.evaluate', { returnByValue: true, expression: `getComputedStyle(document.getElementById('serif-text')).fontFamily.split(',')[0].replace(/['"]/g, '')` })).result.value;
// Inverse: the opposite mode's card colour and text, and parts inside follow. A card with a mode keeps the card fill.
const bgs = { 'inverse-on-dark': 'rgb(244, 244, 244)', 'inverse-on-light': 'rgb(31, 31, 31)', 'card-with-mode': 'rgb(244, 244, 244)', 'inverse-on-dark-tag': 'rgba(0, 0, 0, 0.04)' };
const cols = { 'inverse-on-dark-text': 'rgb(0, 0, 0)', 'inverse-on-light-text': 'rgb(255, 255, 255)' };
const q = (o, prop) => send('Runtime.evaluate', { returnByValue: true, expression: `Object.fromEntries(${JSON.stringify(Object.keys(o))}.map(k => [k, getComputedStyle(document.getElementById(k)).${prop}]))` });
Object.assign(want, bgs, cols);
Object.assign(got, (await q(bgs, 'backgroundColor')).result.value, (await q(cols, 'color')).result.value);
let bad = 0;
for (const [k, v] of Object.entries(want)) { const ok = got[k] === v; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${k}: ${got[k]}`); }
ws.close(); closeChrome();
process.exit(bad ? 1 : 0);
