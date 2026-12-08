# Changelog

Diet DS follows semantic versioning, read for a design system:

- **Major**: a token, class or setting is renamed or removed. Apps have to change code.
- **Minor**: something looks different (spacing, colour, size, a new component). Nothing breaks, but screens change. Read these before adopting.
- **Patch**: fixes that do not change how anything looks.

Before 1.0, a minor release may also rename things; the entry says so.

Apps you build yourself follow `main` and get a pull request for each change. Other apps pin a release (the `vX.Y.Z` tag, or the zip on its release page) and adopt a new one when they choose.

## 0.4.1

New:
- Title over sublabel in a `dialog`, `sheet` or `empty` state: wrap them in `.text`. 8 px between title and sublabel (`--space-8`); the container's gap still separates the text from the actions (16 px in a dialog). RULES L13.
- Lint L13 flags a title or sublabel placed straight inside `.dialog`, `.sheet` or `.empty`.
- `tests/lint/check.mjs` (each `<rule>-*.bad.html` must fail with that rule, each `.good.html` must pass) and `tests/dialog/check.mjs` (measures the specimen dialog).

Looks different:
- Only where markup adopts `.text`: title and sublabel move from 16 px to 8 px apart. Existing markup is unchanged; lint now asks for `.text`.
- Specimen: the Sheet example uses `.text`, and a Dialog example is added in light and dark.

## 0.4.0

New:
- Picker samples for modes, corners and icon styles:
  - `sample.mode`: that mode's background; System shows light | dark. A colourway swatch can take its own mode too (`sample: { palette, mode }`). Samples with their own mode ignore the page's mode.
  - `sample.radius`: the top-left corner of a shape drawn with that step's card radius, at full size.
  - `sample.iconFamily`: a real glyph (`menu.iconSample`, `folder`) in that family, with the page's icon weight, fill and grade.
- Picker groups: options with a `group` sit under a heading (`menu.groupText`, `ui14`, muted). Each group is `role=group`, labelled by its heading. Arrows, Page Up/Down, Home/End and type-ahead skip headings; search filters across groups and hides empty ones.
- `modeOptions(tokens)`, `radiusOptions(tokens)`, `iconFamilyOptions(tokens)`.
- Tokens: `menu.groupText` (`ui14`), `menu.sampleStroke` (2, CSS `--sample-stroke`), `menu.iconSample` (`folder`).

Looks different:
- Nothing existing changes: colourway and typeface options, and the Display face list, look the same as before.
- Specimen: the picker examples are 280 px wide and add Mode, Corners and Icons.

## 0.3.1

Nothing looks different. The picker's four values are now tokens (they were set in 0.3.0 without one):
- `state.highlight`: `wash`, the row under the pointer or keyboard in a menu.
- `menu.maxRows`: 8, rows shown before a menu list scrolls (CSS `--menu-rows`).
- `menu.layer`: 1, stacking order above the page (CSS `--layer-menu`).
- `menu.optionText`: `ui16`, the text style of an option's label, typeface samples included.

SwiftUI and Compose token files carry them too (`menuMaxRows`, `menuLayer`, `menuOptionText`, `highlightRole`).

## 0.3.0

New:
- Picker (new pattern): for one choice from many where seeing the options helps. A trigger styled like `select.field` opens a `.menu` listbox; each option shows a sample, a label and a check on the chosen one. Colourway options show a swatch from that colourway's own tokens in the current mode; typeface options show the name in that typeface, loaded only as it scrolls into view. Keyboard: arrows, Page Up/Down, Home/End, Enter, Escape, type-ahead; lists longer than 12 get a search field. Behaviour ships as `dist/picker.mjs` (the first script in Diet DS); classes: `picker`, `picker-trigger`, `picker-menu`, `picker-list`, `picker-option`, `picker-swatch`, `picker-label`, `picker-check`, `picker-search`, `picker-empty`.
- RULES §7 lists the picker.

Looks different:
- Nothing existing changes. Specimen: the display face control is now a picker, with a colourway picker beside it.

## 0.2.0

Looks different:
- Banner: contents are centred vertically; padding is 16 px on all sides (was 12 px top and bottom, items top-aligned).
- Row: 2 px between its text lines (was 4 px).
- Tile: 2 px between its text lines (was 4 px).

## 0.1.0

First numbered version.
