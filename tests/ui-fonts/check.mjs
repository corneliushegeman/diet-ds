// Each UI font must sit centred in a control: at line-height 1 (as in .button), the middle of the capitals
// must be within 0.02 em of the middle of the line box. Measured in a browser with the real font files.
// It measures the font's design, not pixel rounding: text is drawn at 1000 px with the optical-size axis
// pinned to each control size (12, 14, 16), because at real sizes the baseline snaps to whole pixels
// (up to half a pixel, 0.04 em at 12 px) in every font, sans included.
// Usage: node tests/ui-fonts/check.mjs http://127.0.0.1:PORT/tests/ui-fonts/index.html   (needs Google Chrome)
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { closeOnExit } from '../lib/chrome-cleanup.mjs';

const LIMIT = 0.02;
const url = process.argv[2];
const port = 9600 + Math.floor(Math.random() * 300);
const profile = mkdtempSync(join(tmpdir(), 'diet-uifonts-'));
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
await send('Page.navigate', { url }); await sleep(1500);

// The UI faces: every @font-face in diet.css whose file is in fonts/ (Inter) or fonts/ui/.
const rows = await ev(`(async () => {
  const fams = [...document.styleSheets].flatMap(s => [...s.cssRules]).filter(r => r instanceof CSSFontFaceRule && /fonts\\/(ui\\/)?[\\w-]+\\.woff2/.test(r.style.getPropertyValue('src')) && !/display|symbols/i.test(r.style.getPropertyValue('src')))
    .map(r => r.style.getPropertyValue('font-family').replace(/["']/g, ''));
  const out = [];
  // Control text sizes (12, 14, 16 px), regular and bold, with the fonts' optical sizing on as in the UI.
  const S = 1000;
  for (const fam of fams) for (const w of [400, 600]) for (const px of [12, 14, 16]) {
    await document.fonts.load(w + ' ' + S + 'px "' + fam + '"', 'H');
    const font = w + ' ' + S + 'px/1 "' + fam + '"', opsz = "font-optical-sizing: none; font-variation-settings: 'opsz' " + px;
    const box = document.createElement('div');
    box.style.cssText = 'font: ' + font + '; ' + opsz + '; position: absolute; top: 0; left: 0; white-space: nowrap';
    box.innerHTML = 'H<span style="display:inline-block;width:0;height:0"></span>';
    document.body.append(box);
    const top = box.getBoundingClientRect().top, base = box.lastChild.getBoundingClientRect().bottom - top;
    // Cap height of this face at this size, measured on a big canvas with the same optical size.
    // Cap height in the same face, size and optical size: the CSS cap unit (the font's OS/2 cap height).
    const unit = document.createElement('div');
    unit.style.cssText = 'font: ' + font + '; ' + opsz + '; height: 1cap; position: absolute';
    document.body.append(unit); const cap = unit.getBoundingClientRect().height; unit.remove();
    out.push({ fam, w, px, offset: (base - cap / 2 - S / 2) / S });
    box.remove();
  }
  return out;
})()`);
let bad = 0;
for (const r of rows) {
  const ok = Math.abs(r.offset) <= LIMIT;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${r.fam} ${r.w} ${r.px}px: capitals ${r.offset >= 0 ? '+' : ''}${r.offset.toFixed(3)} em from the middle${ok ? '' : r.offset > 0 ? ' (low)' : ' (high)'}`);
  if (!ok) bad++;
}
if (rows.length < 48) { console.log(`FAIL expected 8 UI fonts at 2 weights and 3 sizes, measured ${rows.length}`); bad++; }
process.exit(bad ? 1 : 0);
