# Changelog

Diet DS follows semantic versioning, read for a design system:

- **Major**: a token, class or setting is renamed or removed. Apps have to change code.
- **Minor**: something looks different (spacing, colour, size, a new component). Nothing breaks, but screens change. Read these before adopting.
- **Patch**: fixes that do not change how anything looks.

Before 1.0, a minor release may also rename things; the entry says so.

Apps you build yourself follow `main` and get a pull request for each change. Other apps pin a release (the `vX.Y.Z` tag, or the zip on its release page) and adopt a new one when they choose.

## Unreleased

New:
- T7: on a phone screen with a top bar, the bar's `ui18b` title is the screen's title and no heading under it is bigger. Section and card headings there are `ui16b`; `title20` and up stay for sheets, dialogs, empty states and wider screens, and big numbers may still be big.
- Disabled (`aria-disabled="true"`) now also dims a button, a segment, a switch and a field that is not a native control.
- `.inverse` (RULES S7): a card in the opposite mode's colours, dark on a light page and light on a dark page. Text, tags, washes, lines and buttons inside follow. Use `card inverse`.
- Lint V5: a mode set on one card, tile, row, tag, button and the like. A card set to dark vanished on a dark page.
- `tests/modes`: inverse on light and dark, and a card with its own mode keeps the card fill.

Looks different:
- A top bar's title with no back button before it starts at 16, in line with the content, instead of 8.
- The layout classes a copy of a component may set (direction, grid columns, gap, padding, alignment, justify, wrap, fill, corners, clip, dividers) now win over every component's own layout. Before, the components added after the first set (top bar, tab bar, tabs, section header, dialog, empty state and the rest) ignored them: a centred top bar's title sat at the end, and padding or gap set on those components did nothing. Sizing classes (`fill`, `fill-w`, `fill-h`, `hug`) still give way to a component's own size.
- A region with its own `data-mode` still gets its page colour, but a component on it (a card) keeps its own fill. Before, `data-mode` on a card turned it the page colour.

## 0.6.0

Looks different:
- Hover on every interactive component that sits on a surface (RULES I1, mouse pointers only): rows, tiles and tappable cards (`a`, `button`, `[role=button]`, `[tabindex]`), unselected segments, menu items, unselected sidebar items and chips take a `wash` layer over what they show. Tabs turn their text to `text`. Fields darken their outline to `text-faint`, and checkbox and radio marks to `text-muted`.
- Focus ring now also on menu items, sidebar items, tabs, tab bar items, tappable cards, and checkboxes and radios (`:focus-within`).
- Disabled: `aria-disabled="true"` on rows, tiles, cards, tags, menu, sidebar and tab items, checkboxes and radios, and `.field:disabled`, use `opacity.disabled`.
- Buttons and links inside `.menu`, `.sidebar`, `.tabs` and `.tabbar` lose the browser's button look and link underline, as `.row` already did.

New:
- `.is-hover`, `.is-focus` and `.is-press` (buttons) show a state at rest, for specimens and design tools.
- RULES I1 (hover, press, focus, disabled: which token each uses). Lint I1 flags a clickable element whose component has no hover (read from the stylesheet).
- `tests/hover/check.mjs`: text contrast on every hover fill, light and dark; a real hover matches `.is-hover`. `tests/lint`: I1 fixtures.
- Specimen: a state strip (rest, hover, press, focus, disabled) per interactive component, light and dark.

Not yet (waiting on token names): hover on filled controls (primary button, a switch that is on, a selected chip or segment) and a press state for components other than buttons.

## 0.5.0

Looks different:
- Hover: secondary and tertiary buttons, including every icon button, take a `wash` fill under a mouse (`state.hover`; only on devices that hover). On a toast they take the other mode's wash (`--wash-inverse`). Primary buttons are unchanged (see #13).
- Touch: on a coarse pointer every button reaches a 44 px hit area (`--touch`) without changing how it looks.
- `.button.icon` no longer clips (`overflow: visible`); it used to inherit `overflow: hidden` from `.icon`.

New:
- RULES U17: an icon that does something is a `button icon`, at least 32 px to see and 44 px to touch. Lint U17 flags a bare icon with a click handler, `role="button"`, `aria-label` or `tabindex`; a button or link holding only an icon without `.button`; and an icon button drawn under 32 px.
- Dismiss pattern: `.button.icon.s.tertiary` with `close` at the end of a dialog header row (`.h start` + `.text fill`), a banner or a toast; `.tag.chip.removable` holds one.
- Stepper: `.stepper` with two `.button.icon.s.tertiary` and a `.value`.
- `tests/icons/check.mjs`: size, hover fill, touch hit area. `tests/lint`: U17 fixtures.

## 0.4.2

Looks different (serif UI typefaces only):
- Literata, Newsreader and Source Serif 4 now sit centred in buttons, tags and fields. Their vertical metrics were re-cut so the middle of the capitals is the middle of the line box, as in the sans faces. Total line height is unchanged; no glyph changed. Literata moves up about 1.4 px at 16 px, Newsreader down about 1.6 px, Source Serif 4 up about 0.2 px.
- Sans typefaces are unchanged.

New:
- `tests/ui-fonts/check.mjs`: fails if any UI typeface's capitals sit more than 0.02 em from the middle of a control (design metrics at 12, 14 and 16 px optical sizes, regular and bold).
- Specimen: a tag, a button and a large button in every UI typeface, light and dark.

Apps using the native fonts: rebuild them with `scripts/native-fonts.sh`; the published font zip predates this change.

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
