#!/usr/bin/env python3
"""Imports the display typefaces from Font Lab's built cuts: only the chosen
favourites, renamed where a rename is given, with every cut that exists
(standard, caps, italic, caps italic). Writes fonts/display/*.woff2 and
fonts/display/catalog.json.

Usage: python3 scripts/import-display-fonts.py <ds repo> <favourites.json> [renames.json]
Needs: pip install fonttools brotli
The favourites export and the renames stay outside this repo.
"""
import json, os, re, sys
from fontTools.ttLib import TTFont

DS, FAV = os.path.abspath(sys.argv[1]), sys.argv[2]
RENAMES = json.load(open(sys.argv[3])) if len(sys.argv) > 3 else {}
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILT = os.path.join(DS, 'tools/font-lab/built-fonts')
OUT = os.path.join(ROOT, 'fonts/display')
slug = lambda n: re.sub(r'[^a-z0-9]+', '-', n.lower()).strip('-')

cuts = json.load(open(os.path.join(BUILT, 'manifest.json')))['cuts']
fav = json.load(open(FAV))
for f in os.listdir(OUT):
    if f.endswith('.woff2'):
        os.remove(os.path.join(OUT, f))

def rename(font, old, new):
    """Replace the old family name everywhere in the name table, so it never shows."""
    old_ps, new_ps = old.replace(' ', ''), new.replace(' ', '')
    for rec in font['name'].names:
        try:
            s = rec.toUnicode()
        except Exception:
            continue
        t = s.replace(old, new).replace(old_ps, new_ps)
        if t != s:
            rec.string = t

families, total = [], 0
for fv in fav['favourites']:
    old = fv['displayFont']
    new = RENAMES.get(old, old)
    key = slug(new)
    mine = [c for c in cuts if c['family'] in (old, old + ' Caps')]
    entry = {'key': key, 'name': new, 'category': fv['category'], 'lane': fv['lane'],
             'source': fv['source'], 'license': mine[0]['license'] if mine else 'ofl',
             'weight': fv['weight'], 'letterSpacing': float(fv['letterSpacing'].rstrip('em') or 0),
             'sizes': fv['sizes'], 'capsOnly': fv['caseMode'] == 'caps', 'cuts': {}}
    for c in mine:
        caps = c['cut'] == 'caps'
        if fv['caseMode'] == 'caps' and not caps: continue
        if fv['caseMode'] == 'none' and caps: continue
        name = ('caps' if caps else 'standard') + ('-italic' if c['style'] != 'Regular' else '')
        if name in entry['cuts']: continue
        font = TTFont(os.path.join(BUILT, c['file']))
        rename(font, old, new)
        font.flavor = 'woff2'
        fname = f'{key}-{name}.woff2'
        font.save(os.path.join(OUT, fname))
        size = os.path.getsize(os.path.join(OUT, fname))
        total += size
        entry['cuts'][name] = {'file': fname, 'bytes': size}
    families.append(entry)

families.sort(key=lambda f: f['name'])
json.dump({'count': len(families), 'bytes': total, 'lineHeights': fav['lineHeights'], 'families': families},
          open(os.path.join(OUT, 'catalog.json'), 'w'), indent=1)
print(f"{len(families)} typefaces, {sum(len(f['cuts']) for f in families)} cuts, {total / 1e6:.1f} MB")
