// The Diet DS checks, without file access: usable in Node, a browser or a Worker.
// lintHTML(html, cssText) -> { errors: [{ line, id, msg }], warnings: [...] }. Rule ids match RULES.md.
const allowCaps = new Set(['PETG', 'PLA', 'ABS', 'TPU', 'CNC', 'LED', 'CRT', 'OK', 'TV', 'UI', 'UX', 'USB', 'URL', 'API', 'FAQ', 'PDF', 'CSV', 'SVG', 'PNG', 'HTML', 'CSS', 'MIDI', 'GPS', 'NYC', 'USA', 'UK', 'EU', 'AM', 'PM', 'ID', 'PIN', 'SMS', 'TONEX', 'STOMP', 'NASA', 'DJ', 'EQ', 'AI']);

const forbiddenStyle = [
  [/#[0-9a-f]{3,8}\b/i, 'V1', 'colour literal'],
  [/\b(rgba?|hsla?|oklch|lab)\(/i, 'V1', 'colour literal'],
  [/font(-size|-weight|-family)?\s*:/i, 'V3', 'font set by style'],
  [/line-height\s*:/i, 'V3', 'line height set by style'],
  [/letter-spacing\s*:/i, 'V3', 'letter spacing set by style'],
  [/text-transform\s*:/i, 'T2', 'text-transform'],
  [/border-radius\s*:\s*\d/i, 'V4', 'radius as a number'],
  [/(^|;|\s)margin(-\w+)?\s*:/i, 'L2', 'margin (use the parent gap)'],
  [/gradient\(/i, 'C4', 'gradient'],
  [/box-shadow\s*:/i, 'S4', 'shadow (only .sheet has one)'],
  [/(^|;|\s)border(-\w+)?\s*:/i, 'S3', 'border'],
  [/(border[^;]*|box-shadow[^;]*inset[^;]*)var\(--(positive|warning|negative|info|accent)\)/i, 'U16', 'coloured outline (fill it, or colour the text)'],
  [/(gap|padding(-\w+)?)\s*:\s*(\d+)px/i, 'V2', 'spacing literal'],
];

const copy = [
  [/(?![\u00A9\u00AE\u2122])\p{Extended_Pictographic}/u, 'U6', 'emoji'], // © ® ™ are not emoji
  [/lorem ipsum|john doe|jane doe|jane smith|john smith/i, 'U15', 'placeholder name or lorem ipsum'],
  [/\bwelcome to\b|\btip:|\bunlock\b|\bsupercharge\b|\belevate\b|\bget started\b/i, 'U14', 'explaining or marketing copy'],
  [/\b(below|above you'll|here you can|this (section|page|screen) (shows|lets|is)|try (it|them)|learn more)\b/i, 'W12', 'text about the page'],
  [/\b(simple|simply|powerful|seamless(ly)?|beautiful(ly)?|clean|effortless(ly)?|intuitive|robust|easily|just works)\b/i, 'W14', 'praise word'],
  [/\u2014|\bnot just\b|\bisn't just\b|\bnot only\b/i, 'W15', 'em dash or not-X-but-Y'],
  [/\b(don't worry|you're all set|great!|awesome|oops|whoops|uh oh)/i, 'W16', 'reassurance or chatter'],
];


export function lintHTML(raw, cssText) {
  const known = new Set([...cssText.matchAll(/\.([a-zA-Z][\w-]*)/g)].map(m => m[1]));
  // Scripts are blanked (keeping line numbers): markup built in JS is not checked.
  const src = raw.replace(/<script[\s\S]*?<\/script>/gi, m => m.replace(/[^\n]/g, ' '));
  const errs = [];
  const line = i => src.slice(0, i).split('\n').length;
  const add = (i, id, msg) => errs.push({ line: line(i), id, msg });
  const warns = [];
  const warn = (i, id, msg) => warns.push({ line: line(i), id, msg });

  // <style> blocks and style="" attributes
  for (const m of src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi))
    for (const [re, id, msg] of forbiddenStyle) for (const n of m[1].matchAll(new RegExp(re.source, re.flags + 'g'))) add(m.index + n.index, id, msg + ` in <style>: ${n[0].trim()}`);
  for (const m of src.matchAll(/\sstyle\s*=\s*"([^"]*)"/gi))
    for (const [re, id, msg] of forbiddenStyle) if (re.test(m[1])) add(m.index, id, `${msg}: style="${m[1].slice(0, 60)}"`);

  // classes exist
  for (const m of src.matchAll(/\sclass\s*=\s*"([^"]*)"/gi))
    for (const c of m[1].split(/\s+/).filter(Boolean))
      if (!known.has(c) && !c.startsWith('js-')) add(m.index, 'V1', `unknown class .${c}`);

  // does an element pad its sides? (p-N, px-N, or a custom padding with left or right)
  const sidePad = (cls, attrs) => {
    if (cls.some(c => /^(p|px)-([1-9]\d*)$/.test(c))) return true;
    const pd = (attrs.match(/style\s*=\s*"[^"]*padding:\s*([^;"]+)/i) || [])[1];
    if (!pd) return false;
    const v = pd.trim().split(/\s+/).map(parseFloat);
    const lr = v.length === 1 ? [v[0], v[0]] : v.length < 4 ? [v[1], v[1]] : [v[1], v[3]];
    return lr.some(x => x > 0);
  };

  // surface on surface: a .card or .bg-surface inside another
  const tags = [...src.matchAll(/<(\/?)([a-z][\w-]*)([^>]*?)(\/?)>/gi)];
  const stack = [];
  const voids = new Set(['br', 'img', 'input', 'meta', 'link', 'hr', 'source', 'area', 'col', 'embed', 'wbr']);
  for (const t of tags) {
    const [, close, name, attrs, self] = t;
    if (/^(script|style)$/i.test(name)) continue;
    if (close) {
      const i = stack.map(s => s.name).lastIndexOf(name.toLowerCase());
      if (i >= 0) {
        // L10: a row pairing a marker (holder, icon) with wrapping text must align on the baseline.
        const s = stack[i];
        if (s.row && s.marker && s.para && !s.base) add(s.at, 'L10', 'marker beside wrapping text: align the row on the baseline (class base)');
        // T6: text of different sizes side by side on one line.
        if (s.horiz && s.sizes && s.sizes.size > 1) add(s.at, 'T6', 'text of different sizes on one line: stack them (label over detail)');
        stack.length = i;
      }
      continue;
    }
    const cls = (attrs.match(/class\s*=\s*"([^"]*)"/i) || [, ''])[1].split(/\s+/);
    const parent = stack[stack.length - 1];
    if (parent) { if (cls.includes('holder') || cls.includes('icon')) parent.marker = true; if (cls.includes('para')) parent.para = true; }
    // L12: a top bar or tab bar runs edge to edge, outside the screen's side padding.
    if (parent?.sidePad && (cls.includes('topbar') || cls.includes('tabbar'))) add(t.index, 'L12', `${cls.includes('topbar') ? 'top' : 'tab'} bar inside side padding: put it outside the padded column, edge to edge`);
    // L11: inside a row, a part that should stretch takes the rest (fill), never 100% width.
    if (parent?.horiz && cls.includes('fill-w')) add(t.index, 'L11', 'full width inside a row pushes its neighbours out: use fill');
    const size = cls.map(c => (c.match(/^ui(\d+)b?$/) || c.match(/^title(\d+)$/) || c.match(/^display(\d)00$/) || [])[0]).find(Boolean);
    if (parent?.horiz && size) (parent.sizes = parent.sizes || new Set()).add(size.replace(/b$/, ''));
    // U17: an icon that does something (click handler, role=button, label, tab stop) must be in a button or link.
    if (cls.includes('icon') && !cls.includes('button') && /\b(onclick|role\s*=\s*"button"|aria-label|tabindex)\b/i.test(attrs) && !stack.some(s => s.name === 'button' || s.name === 'a'))
      add(t.index, 'U17', 'icon that does something is not a button: use a button icon (32 px to see, 44 px to touch)');
    // U17: a .button.icon drawn under 32 px.
    if (cls.includes('button') && cls.includes('icon') && /(width|height)\s*:\s*([12]?\d|3[01])px/i.test((attrs.match(/style\s*=\s*"([^"]*)"/i) || [, ''])[1]))
      add(t.index, 'U17', 'icon button under 32 px: use .button.icon.s (32 px) or larger');
    // L13: a title or sublabel straight inside a dialog, sheet or empty state: wrap them in .text (8 px between).
    if (parent?.textBox && size) add(t.index, 'L13', `text straight inside .${parent.textBox}: wrap the title and sublabel in .text`);
    // V5: a mode set on one component. On a page of that mode it vanishes (a dark card on a dark page): use .inverse (S7).
    const modeComp = ['card', 'tile', 'row', 'tag', 'button', 'banner', 'toast', 'holder', 'stat', 'bubble'].find(c => cls.includes(c));
    if (modeComp && /\sdata-mode\s*=/i.test(attrs)) add(t.index, 'V5', `mode set on one .${modeComp}: for contrast in light and dark use .inverse`);
    const surf = cls.includes('card') || cls.includes('bg-surface');
    if (surf && stack.some(s => s.surf)) add(t.index, 'S2', 'surface inside a surface');
    if (cls.includes('card') && stack.some(s => s.card)) add(t.index, 'S2', 'card inside a card');
    if (!self && !voids.has(name.toLowerCase())) stack.push({ name: name.toLowerCase(), surf, card: cls.includes('card'), row: cls.includes('h'), horiz: ['h', 'row', 'button', 'field', 'segmented', 'tag'].some(c => cls.includes(c)), base: cls.includes('base'), at: t.index, sidePad: sidePad(cls, attrs), textBox: ['dialog', 'sheet', 'empty'].find(c => cls.includes(c)) });
  }

  // I1: a clickable element whose component has no hover. Components with hover are read from the stylesheet.
  {
    const hoverable = new Set([...cssText.matchAll(/(^|[\s,{])[^{},]*?\.([a-zA-Z][\w-]*)[^{},]*:hover/g)].map(m => m[2]));
    const containers = ['segmented', 'menu', 'sidebar', 'tabs', 'tabbar'];
    const components = ['row', 'tile', 'card', 'tag', 'button', 'field', 'switch', 'checkbox', 'radio', 'banner', 'stat', 'table', 'toast', 'holder', 'avatar', 'empty', 'sheet', 'dialog', 'bubble', 'message', 'progress', 'steps', 'badge', 'sectionhead', 'img-ph', 'stepper', 'chips', 'topbar', 'sidebar', 'tabs', 'tabbar', 'menu', 'segmented'];
    const open = [];
    for (const m of src.matchAll(/<(\/?)([a-z][\w-]*)([^>]*?)(\/?)>/gi)) {
      const [, close, name, attrs, self] = m;
      if (close) { const i = open.map(o => o.name).lastIndexOf(name.toLowerCase()); if (i >= 0) open.length = i; continue; }
      const cls = (attrs.match(/class\s*=\s*"([^"]*)"/i) || [, ''])[1].split(/\s+/).filter(Boolean);
      const clickable = (name === 'a' && /\bhref\s*=/.test(attrs)) || name === 'button' || /\b(onclick|role\s*=\s*"(button|option|tab|menuitem)"|tabindex\s*=\s*"0")/i.test(attrs);
      const parent = open[open.length - 1];
      const inContainer = parent && parent.cls.some(c => containers.includes(c) && hoverable.has(c));
      const comp = cls.filter(c => components.includes(c));
      if (clickable && comp.length && !inContainer && !comp.some(c => hoverable.has(c)))
        add(m.index, 'I1', `clickable .${comp[0]} has no hover state: use a component with hover (RULES I1), or make it not clickable`);
      if (!self && !/^(br|img|input|meta|link|hr|source|area|col|embed|wbr)$/i.test(name)) open.push({ name: name.toLowerCase(), cls });
    }
  }

  // U17: a button or link that holds only an icon but is not a .button (no size, no hit area).
  for (const m of src.matchAll(/<(button|a)\b([^>]*)>\s*<span[^>]*class="[^"]*\bicon\b[^"]*"[^>]*>[^<]*<\/span>\s*<\/\1>/gi)) {
    const c = (m[2].match(/class\s*=\s*"([^"]*)"/i) || [, ''])[1].split(/\s+/);
    if (!c.includes('button')) add(m.index, 'U17', `${m[1]} holding only an icon without .button icon: under 32 px and no touch area`);
  }

  // W10/W11: a paragraph straight after a heading or a title/display element.
  for (const m of src.matchAll(/<\/h[1-6]>\s*<p\b|class="[^"]*\b(title|display)\d+[^"]*"[^>]*>[^<]*<\/\w+>\s*<p\b/gi)) warn(m.index, 'W10', 'line under a heading: keep only if it is a fact the heading lacks');

  // visible text
  const text = src.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
  for (const m of text.matchAll(/>([^<]+)</g)) {
    const s = m[1];
    // Warnings: likely slop, not certain.
    if (/\b\w+, \w+,? (and|or) \w+\b/.test(s)) warn(m.index, 'W13', `list of three: "${s.trim().slice(0, 60)}"`);
    const sentences = (s.match(/[a-z0-9)][.!?](\s|$)/gi) || []).length;
    if (sentences > 2) warn(m.index, 'W6', `${sentences} sentences in one block: "${s.trim().slice(0, 50)}"`);
    for (const [re, id, msg] of copy) if (re.test(s)) add(m.index, id, `${msg}: "${s.trim().slice(0, 50)}"`);
    for (const w of s.matchAll(/\b[A-Z]{3,}\b/g)) if (!allowCaps.has(w[0]) && !/^\s*[A-Z0-9 ]{1,3}\s*$/.test(s)) add(m.index, 'T2', `caps typed in: "${w[0]}"`);
  }

  return { errors: errs, warnings: warns };
}
