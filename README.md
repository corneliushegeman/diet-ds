# Diet DS

A small design system written for agents first. One token file, a short list of
rules that can each be checked, and nothing to choose between where one answer
will do.

Early. Names will change; pin a release (see Versions).

```html
<html data-mode="system" data-display="mom-jeans" data-radius="soft" data-icon-family="rounded">
<link rel="stylesheet" href="dist/diet.css">
```

| Setting | On `<html>` | Values |
|---|---|---|
| Mode | `data-mode` | `system` `light` `dark` `tinted-light` `tinted-dark` |
| Display typeface | `data-display` | any key in `fonts/display/catalog.json` |
| Corners | `data-radius` | `square` `tight` `soft` `round` |
| Icons | `data-icon-family`, `--icon-weight`, `--icon-fill`, `--icon-grade` | `rounded` `outlined` `sharp`, 100–700, 0/1, -25/0/200 |

- `tokens/diet.tokens.json`: every value. Everything else is generated from it.
- `scripts/build.mjs`: writes `dist/diet.css` (`node scripts/build.mjs`).
- `specimen/`: every token, live, with the settings as controls.
- `tests/modes/check.mjs`: checks that a region with its own mode (light inside dark and the reverse) gets its own colours.
- `dist/picker.mjs`: behaviour for the `picker` pattern (keyboard, type-ahead, search, lazy typeface loading). `picker(el, { label, options, value, onChange, loadFont })`. An option is `{ value, label, group?, sample? }`; a sample is `{ palette, mode? }`, `{ font }`, `{ mode }`, `{ radius }` or `{ iconFamily }`. `themeOptions(tokens)`, `displayFaceOptions(catalog)`, `modeOptions(tokens)`, `radiusOptions(tokens)` and `iconFamilyOptions(tokens)` build the lists; each takes a `labels` map to rename options. Source in `js/`, copied by the build.
- `tests/picker/check.mjs`: the picker in a real browser: roles, keyboard, search, fonts loading as they scroll in, swatches in each mode.
- `tests/lint/check.mjs`: lint catches what it claims: each `<rule>-*.bad.html` in `tests/lint/` must fail with that rule, each `.good.html` must pass.
- `tests/dialog/check.mjs`: measures the specimen dialog: 8 px title to sublabel, 16 px to the actions, light and dark.
- `tests/ui-fonts/check.mjs`: every UI typeface sits centred in a control (capitals within 0.02 em of the middle of the line box).
- `tests/icons/check.mjs`: tappable icons: 32 px to see, hover fill, 44 px touch area.
- `tests/hover/check.mjs`: every hover state keeps text readable (4.5:1) in light and dark; a real mouse hover matches `.is-hover`.
- `tests/contrast/check.mjs`: every palette in every mode keeps text and status colours readable on their surfaces (WCAG: 4.5 for text, 3 for faint, accent and status colours).

Fonts: Inter, 44 display typefaces (cut in Font Lab from open-licence families) and
Material Symbols. All OFL or Apache 2.0; licences in `fonts/licenses/`. Code: MIT.

## Versions

Releases are tags named `vX.Y.Z`, each with a zip of `dist/`, `fonts/`, `tokens/` and `RULES.md` on its GitHub release page. `CHANGELOG.md` says what looks different in each one and what the numbers mean. Pin the tag you have tested and adopt a newer one when you choose; `main` is for apps that follow every change.
