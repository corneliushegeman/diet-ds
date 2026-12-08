// Diet DS picker: choose one of many where seeing helps (colourways, typefaces). RULES §7, class .picker.
// A trigger styled like select.field opens a .menu listbox. Each option has a leading sample, a label,
// and a check on the chosen one.
//
//   import { picker, themeOptions, displayFaceOptions } from 'diet-ds/dist/picker.mjs';
//   const p = picker(el, { label: 'Colourway', options: themeOptions(tokens), value: 'lemon', onChange: v => ... });
//   p.value; p.set('apple'); p.open(); p.close(); p.destroy();
//
// Option: { value, label, sample?: { palette: 'lemon' } | { font: 'Diet Wicker standard' } }
//   palette: a swatch drawn from that palette's own tokens in the picker's current mode.
//   font:    the label is set in that font. Fonts load only when their option scrolls into view,
//            through options.loadFont(family) (default: the browser's FontFace loading via document.fonts).

const SEARCH_AT = 12; // 'auto' search: lists longer than this get a search field
const OPTION_TEXT = 'ui16'; // tokens.menu.optionText; the build writes the token's value into dist/picker.mjs
let uid = 0;

// Colourway options from tokens (diet.tokens.json). Labels default to the theme name in sentence case.
export function themeOptions(tokens, labels = {}) {
  return Object.entries(tokens.themes).filter(([k]) => !k.startsWith('$'))
    .map(([k, th]) => ({ value: k, label: labels[k] ?? k[0].toUpperCase() + k.slice(1), sample: { palette: th.palette } }));
}

// Display typeface options from fonts/display/catalog.json. Each label is drawn in its own face.
export function displayFaceOptions(catalog) {
  return catalog.families.map(f => {
    const cut = f.cuts.standard ? 'standard' : 'caps';
    return { value: f.key, label: f.name, sample: { font: `Diet ${f.name} ${cut}` } };
  });
}

const defaultLoadFont = family => (document.fonts ? document.fonts.load(`16px "${family}"`) : Promise.resolve());

export function picker(root, opts) {
  const id = `picker-${++uid}`;
  const o = { search: 'auto', loadFont: defaultLoadFont, onChange: () => {}, ...opts };
  let value = o.value ?? o.options[0]?.value;
  let active = -1;           // index into visible options
  let visible = [];          // options shown (after search)
  let typed = '', typedAt = 0;
  const searchOn = o.search === true || (o.search === 'auto' && o.options.length > SEARCH_AT);

  root.classList.add('picker');
  root.innerHTML = '';
  const trigger = el('button', 'field picker-trigger');
  trigger.type = 'button';
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', `${id}-list`);
  if (o.label) trigger.setAttribute('aria-label', o.label);
  const menu = el('div', 'menu picker-menu');
  menu.hidden = true;
  let search = null;
  if (searchOn) {
    search = el('input', 'field picker-search');
    search.type = 'search';
    search.placeholder = 'Search';
    search.setAttribute('role', 'combobox');
    search.setAttribute('aria-controls', `${id}-list`);
    search.setAttribute('aria-expanded', 'true');
    search.setAttribute('aria-autocomplete', 'list');
    if (o.label) search.setAttribute('aria-label', `Search ${o.label.toLowerCase()}`);
    menu.append(search);
  }
  const list = el('div', 'picker-list');
  list.id = `${id}-list`;
  list.setAttribute('role', 'listbox');
  list.tabIndex = -1;
  if (o.label) list.setAttribute('aria-label', o.label);
  const empty = el('div', 'picker-empty ui14 c-text-muted', 'No match');
  empty.hidden = true;
  menu.append(list, empty);
  root.append(trigger, menu);

  // Fonts load when their option comes into view, not all at once.
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { applyFont(e.target); io.unobserve(e.target); }
  }, { root: list }) : null;
  function applyFont(node) {
    const fam = node.dataset.font;
    if (!fam || node.dataset.loaded) return;
    node.dataset.loaded = '1';
    Promise.resolve(o.loadFont(fam)).catch(() => {}).then(() => { node.style.fontFamily = `"${fam}", var(--ui-font)`; });
  }

  // Mode for swatches: the nearest region's mode, so a dark preview inside a light page draws dark swatches.
  const mode = () => root.closest('[data-mode]')?.dataset.mode || document.documentElement.dataset.mode || 'system';

  function sample(opt) {
    if (opt.sample?.palette) {
      const s = el('span', 'picker-swatch');
      s.dataset.palette = opt.sample.palette;
      s.dataset.mode = mode();
      s.append(el('span'));
      s.setAttribute('aria-hidden', 'true');
      return s;
    }
    return null;
  }
  function labelNode(opt, inList) {
    const l = el('span', `picker-label ${OPTION_TEXT} fill`, opt.label);
    if (opt.sample?.font) {
      l.dataset.font = opt.sample.font;
      if (!inList) applyFont(l); // the chosen one shows on the trigger straight away
    }
    return l;
  }

  function renderTrigger() {
    const opt = o.options.find(x => x.value === value);
    trigger.replaceChildren();
    if (!opt) { trigger.append(el('span', `picker-label ${OPTION_TEXT} fill c-text-faint`, o.placeholder ?? '')); return; }
    const s = sample(opt); if (s) trigger.append(s);
    trigger.append(labelNode(opt, false));
  }

  function renderList() {
    const q = search?.value.trim().toLowerCase() ?? '';
    visible = o.options.filter(x => !q || x.label.toLowerCase().includes(q));
    list.replaceChildren();
    visible.forEach((opt, i) => {
      const row = el('div', 'picker-option');
      row.id = `${id}-o${i}`;
      row.setAttribute('role', 'option');
      row.setAttribute('aria-selected', String(opt.value === value));
      const s = sample(opt); if (s) row.append(s);
      const l = labelNode(opt, true);
      row.append(l);
      const check = el('span', 'icon icon20 picker-check', 'check');
      check.setAttribute('aria-hidden', 'true');
      row.append(check);
      row.addEventListener('pointerenter', () => setActive(i, false));
      row.addEventListener('click', () => choose(i));
      list.append(row);
      if (l.dataset.font) io ? io.observe(l) : applyFont(l);
    });
    empty.hidden = visible.length > 0;
    setActive(Math.max(0, visible.findIndex(x => x.value === value)), true);
  }

  function setActive(i, scroll) {
    if (!visible.length) { active = -1; (search || list).removeAttribute('aria-activedescendant'); return; }
    active = Math.max(0, Math.min(visible.length - 1, i));
    for (const r of list.children) r.classList.toggle('active', r.id === `${id}-o${active}`);
    (search || list).setAttribute('aria-activedescendant', `${id}-o${active}`);
    if (scroll) list.children[active]?.scrollIntoView({ block: 'nearest' });
  }

  function choose(i) {
    const opt = visible[i];
    if (!opt) return;
    const changed = opt.value !== value;
    value = opt.value;
    renderTrigger();
    close();
    if (changed) o.onChange(value, opt);
  }

  function open() {
    if (!menu.hidden) return;
    typed = '';
    if (search) search.value = '';
    menu.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    renderList();
    // Open upwards when there is no room below.
    root.classList.remove('up');
    const r = trigger.getBoundingClientRect(), h = menu.getBoundingClientRect().height;
    if (r.bottom + h > innerHeight && r.top - h > 0) root.classList.add('up');
    (search || list).focus({ preventScroll: true });
    list.children[active]?.scrollIntoView({ block: 'nearest' });
    document.addEventListener('pointerdown', outside, true);
  }
  function close(focusTrigger = true) {
    typed = '';
    if (menu.hidden) return;
    menu.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', outside, true);
    if (focusTrigger) trigger.focus({ preventScroll: true });
  }
  const outside = e => { if (!root.contains(e.target)) close(false); };

  // Type-ahead: letters typed within a second jump to the first label that starts with them.
  function typeahead(ch) {
    const now = Date.now();
    typed = now - typedAt < 1000 ? typed + ch : ch; typedAt = now;
    const t = typed.toLowerCase();
    const n = visible.length;
    const from = typed.length === 1 ? active + 1 : active;
    for (let k = 0; k < n; k++) { const i = (from + k) % n; if (visible[i].label.toLowerCase().startsWith(t)) return i; }
    return -1;
  }

  trigger.addEventListener('click', () => (menu.hidden ? open() : close()));
  trigger.addEventListener('keydown', e => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); open(); return; }
    if (e.key.length === 1 && /\S/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
      // Closed: type-ahead changes the choice, like a native select.
      visible = o.options;
      active = visible.findIndex(x => x.value === value);
      const i = typeahead(e.key);
      if (i >= 0) { e.preventDefault(); choose(i); }
    }
  });
  const onKey = e => {
    const page = Math.max(1, Math.floor(list.clientHeight / (list.firstElementChild?.offsetHeight || 40)) - 1);
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); setActive(active + 1, true); break;
      case 'ArrowUp': e.preventDefault(); setActive(active - 1, true); break;
      case 'PageDown': e.preventDefault(); setActive(active + page, true); break;
      case 'PageUp': e.preventDefault(); setActive(active - page, true); break;
      case 'Home': if (e.target === list) { e.preventDefault(); setActive(0, true); } break;
      case 'End': if (e.target === list) { e.preventDefault(); setActive(visible.length - 1, true); } break;
      case 'Enter': e.preventDefault(); choose(active); break;
      case ' ': if (e.target === list) { e.preventDefault(); choose(active); } break;
      case 'Escape': e.preventDefault(); e.stopPropagation(); close(); break;
      case 'Tab': close(false); break;
      default:
        if (e.target === list && e.key.length === 1 && /\S/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
          const i = typeahead(e.key);
          if (i >= 0) setActive(i, true);
        }
    }
  };
  list.addEventListener('keydown', onKey);
  search?.addEventListener('keydown', onKey);
  search?.addEventListener('input', () => renderList());

  // Swatches follow mode changes on the page.
  // Ignore the swatches' own data-mode changes (that would loop), and only write when the mode differs.
  const mo = new MutationObserver(records => {
    if (records.every(r => r.target.classList?.contains('picker-swatch'))) return;
    const m = mode();
    for (const s of root.querySelectorAll('.picker-swatch')) if (s.dataset.mode !== m) s.dataset.mode = m;
  });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'], subtree: true });

  renderTrigger();
  return {
    get value() { return value; },
    set(v) { value = v; renderTrigger(); if (!menu.hidden) renderList(); },
    open, close: () => close(false),
    destroy() { close(false); io?.disconnect(); mo.disconnect(); root.replaceChildren(); root.classList.remove('picker', 'up'); },
  };
}

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}
