#!/usr/bin/env python3
"""Imports Crnl's display faces with every cut Font Lab built (as drawn, caps,
italic, caps italic) and writes fonts/display/catalog.json with the cuts each
face has.

Usage: python3 scripts/import-display-fonts.py ../ds
Needs: pip install fonttools brotli
"""
import json, os, sys
from fontTools.ttLib import TTFont

DS = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '../ds')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILT = os.path.join(DS, 'tools/font-lab/built-fonts')
OUT = os.path.join(ROOT, 'fonts/display')

crnl = json.load(open(os.path.join(DS, 'fonts/catalog.json')))
cuts = json.load(open(os.path.join(BUILT, 'manifest.json')))['cuts']
by_source = {}
for c in cuts:
    by_source.setdefault(c['source'], []).append(c)

for f in os.listdir(OUT):
    if f.endswith('.woff2'):
        os.remove(os.path.join(OUT, f))

families, total = [], 0
for fam in crnl['families']:
    have = by_source.get(fam['source'], [])
    pick = {}
    for c in have:
        italic = c['style'] != 'Regular'
        caps = c['cut'] == 'caps'
        name = ('caps' if caps else 'drawn') + ('-italic' if italic else '')
        pick.setdefault(name, c)
    entry = {k: fam[k] for k in ('key', 'name', 'source', 'license', 'weight', 'letterSpacing', 'sizes')}
    entry['capsOnly'] = fam['caps']
    entry['cuts'] = {}
    for name, c in sorted(pick.items()):
        if fam['caps'] and name.startswith('drawn'):
            continue  # caps-only faces: no lowercase cut
        f = TTFont(os.path.join(BUILT, c['file']))
        f.flavor = 'woff2'
        fname = f"{fam['key']}-{name}.woff2"
        f.save(os.path.join(OUT, fname))
        size = os.path.getsize(os.path.join(OUT, fname))
        total += size
        entry['cuts'][name] = {'file': fname, 'bytes': size}
    families.append(entry)

json.dump({'count': len(families), 'bytes': total, 'lineHeights': crnl['lineHeights'], 'families': families},
          open(os.path.join(OUT, 'catalog.json'), 'w'), indent=1)
n = sum(len(f['cuts']) for f in families)
print(f"{len(families)} faces, {n} cuts, {total / 1e6:.1f} MB")
