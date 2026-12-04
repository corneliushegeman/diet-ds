# Audit: Crnl, Jurastic, hegeman.co

Picture: `sources-compared.png`.

## Shared by all three (becomes Diet DS by default)

- Monochrome chrome. Interactive colour is black on light, white on dark. No brand blue.
- Colour belongs to content and status, never decoration (portfolio's pale tiles sit behind work, not UI).
- Surfaces separate by fill, not border or shadow. Cards have no border.
- Pill buttons; primary is solid black/white, secondary an outline.
- 4-step spacing scale, 2 for nudges.
- Small set of grays; secondary text is gray, primary near-black/white.
- Sentence case; no forced caps; no micro caps labels.
- Press = slight scale tied to object size (Crnl scale-300/500/700, Jurastic pressMotion).
- Sparse copy.

## Conflicts (his call)

| | Crnl | Jurastic | hegeman.co |
|---|---|---|---|
| UI face | Inter | Stack Sans Text | Inter |
| Display face | per theme, 145 faces | Stack Sans Headline + Notch | Inter bold |
| Line height | 1.21 label, 1.6 body | 100 %, 1.3 paragraph | ~1.6 body |
| Gray text | 65 % black, Regular | 70 % white, Light 300 | #999 / #333, Regular |
| Card radius | 16 | 8 tile, 12 card, 16 container | 4 |
| Modes | light + dark, 5 themes | dark only | light only |
| Icons | Material Symbols rounded filled | own DsIcons | none |

## What makes Crnl hard for agents

- 739 classes + 226 tokens: too many near-equal choices (15 surfaces, 6 label sizes × 2 weights, 3 radii plus pill).
- Names by role need a lookup (`spacing-150` = 12px, `labelBold30` = 16px); Jurastic's value names (`s12`, `text16`) map from a design with no lookup.
- Rules are prose with exceptions; many need judgement ("usually correct", "reads as squeezed").
- Theme/mode/platform/display-font matrix: four axes to check.

## Structure proposed for Diet DS

1. `tokens.json` is the single source; CSS, SwiftUI, Compose (KMP) are generated from it.
2. Value-named scales, few steps, no in-between values.
3. Primitives match the design tool's document: Stack, Text, Icon, Image. Patterns (button, row, card…) are stack recipes, fully editable, not components.
4. Rules are numbered, one line each, each with the check that enforces it. No rule without a check.
5. A decision table: for each need, exactly one answer.
6. An "unlearn" list: the default AI shapes that are never allowed (gradients, accent bars, micro caps, emoji, shadows on cards, purple, glass, icon-in-a-circle feature grids, hero + tagline + two buttons…).
7. A linter that runs on the tool's document and on generated HTML.
