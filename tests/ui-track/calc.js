// Turns tests/ui-track/rhythm.html readings (saved as rhythm.json) into per-size letter spacing for each UI typeface.
// The values in tokens type.uiFaces came from this, then were checked by eye (tests/ui-track/sheet.html).
const SERIF = new Set(["Literata", "Newsreader", "Source Serif 4", "Instrument Sans"]); // half the tightening: text serifs, and faces already drawn tight
const R = require('./rhythm.json');
const curve = s => -0.0223 + 0.185 * Math.exp(-0.1745 * s) - 0.009; // Inter's own size curve, through his -0.02 at 16
const m = (f, w, s) => { const a = R[f][w][s]; return { gap: (a.nn.gap + a.oo.gap) / 2, counter: (a.nn.counter + a.oo.counter) / 2 }; };
const ratio = (f, w, s, t = 0) => { const x = m(f, w, s); return (x.gap + t) / x.counter; };
const round = v => Math.round(v * 400) / 400;
const ui = [12, 14, 16, 18, 20], title = [20, 24, 28, 32, 40];
const t = (f, w, s) => {
  const k = ratio('Inter', w, s, curve(s)) / ratio('Inter', w, 16, curve(16));       // shape of the size curve
  const target = ratio(f, w, 16) * (ratio('Inter', w, 16, curve(16)) / ratio('Inter', w, 16)) * k; // own rhythm, same tightening
  const v = target * m(f, w, s).counter - m(f, w, s).gap;
  return SERIF.has(f) ? v * 0.5 : v; // text serifs suffer when squeezed like a sans
};
const out = {};
for (const f of Object.keys(R)) {
  out[f] = { ui: Object.fromEntries(ui.map(s => [s, round((t(f, 400, s) + t(f, 600, s)) / 2)])), title: Object.fromEntries(title.map(s => [s, round(t(f, 700, s))])) };
  console.log(f.padEnd(16), 'ui', ui.map(s => out[f].ui[s].toFixed(4)).join(' '), ' title', title.map(s => out[f].title[s].toFixed(4)).join(' '));
}
require('fs').writeFileSync('rhythm-out.json', JSON.stringify(out, null, 1));
