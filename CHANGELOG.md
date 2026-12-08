# Changelog

Diet DS follows semantic versioning, read for a design system:

- **Major**: a token, class or setting is renamed or removed. Apps have to change code.
- **Minor**: something looks different (spacing, colour, size, a new component). Nothing breaks, but screens change. Read these before adopting.
- **Patch**: fixes that do not change how anything looks.

Before 1.0, a minor release may also rename things; the entry says so.

Apps you build yourself follow `main` and get a pull request for each change. Other apps pin a release (the `vX.Y.Z` tag, or the zip on its release page) and adopt a new one when they choose.

## 0.2.0

Looks different:
- Banner: contents are centred vertically; padding is 16 px on all sides (was 12 px top and bottom, items top-aligned).
- Row: 2 px between its text lines (was 4 px).
- Tile: 2 px between its text lines (was 4 px).

## 0.1.0

First numbered version.
