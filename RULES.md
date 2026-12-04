# Rules

Read this before designing anything with Diet DS. It is short on purpose.

You have seen a great deal of UI. Most of it was made by people working fast
from the same defaults, and those defaults are what you reach for without
noticing. This system exists to replace them. When a rule here disagrees with
what feels normal, the rule wins. What feels normal is the thing being replaced.

Every rule has an id and a check. `node scripts/lint.mjs <file>` runs the checks.
A rule that fails the lint is a bug in the design, not in the lint.

---

## 1. Values

| Id | Rule |
|---|---|
| V1 | Every colour, length, size, radius and font is a token. No literals. |
| V2 | Spacing is one of `0 2 4 8 12 16 20 24 32 40 48 64 80`. Nothing between. |
| V3 | Text is one of the text styles in §3. Never set font size, weight, line height or letter spacing. |
| V4 | Corner radius is one of the four roles: `control` `field` `card` `sheet`. Never a number. |
| V5 | Settings (mode, display face, corners, icon style) are set once for the whole document. Never on one element. |

## 2. Colour

| Id | Rule |
|---|---|
| C1 | The interface is black, white and grey. `accent` is black in light mode and white in dark. |
| C2 | Colour appears only for status (`positive` `warning` `negative` `info`) or as content: a photo, a chart, a record's own colour. |
| C3 | Status colour marks a state. It is never decoration, a background for a section, or a brand. |
| C4 | No gradients, except a scrim over a photo. |
| C5 | Text colours: `text`, `text-muted` (secondary), `text-faint` (placeholder, hints), `text-off` (disabled). No others. |

## 3. Type

| Style | Use |
|---|---|
| `display100`–`display900` | Screen titles, the brand, big numbers. At most one display size per screen region. |
| `title20`–`title40` | Section and card headings. |
| `ui12`–`ui20`, bold `ui12b`–`ui20b` | Everything else: labels, buttons, rows, values. |
| add `para` | Any text that can wrap to a second line. |

| Id | Rule |
|---|---|
| T1 | Sentence case everywhere. Proper names keep their capitals. |
| T2 | Never uppercase by style. No small letter-spaced caps labels ("SETTINGS", "OVERVIEW"). |
| T3 | Write display text in sentence case too; a caps display face draws the caps itself. |
| T4 | One weight change per pair: a bold label over a regular muted detail. Never bold + bold or muted + muted. |
| T5 | Secondary text is `text-muted` at regular weight. |

## 4. Surfaces

| Id | Rule |
|---|---|
| S1 | Three levels: `bg` (the page) → `surface` (cards, panels) → `raised` (sheets, menus, dialogs). |
| S2 | Never a surface on a surface. Inside a card use `wash` or nothing. |
| S3 | No borders around cards or panels. The fill is the edge. |
| S4 | Only `raised` casts a shadow. Nothing else has a shadow. |
| S5 | Dividers (`line`) run edge to edge inside a card. Never inset. |
| S6 | A tappable card holds one block and no buttons. A card with buttons is not itself tappable. |

## 5. Layout

Everything is a stack. This is the same model as Diet Layout, CSS flexbox and
SwiftUI stacks.

| Id | Rule |
|---|---|
| L1 | A stack has a direction (`v`, `h`, or `z` for layers), a gap, padding, alignment and, for each axis, a size: `hug`, `fill` or a fixed token. |
| L2 | Space between siblings is the parent's gap. Never margins. |
| L3 | A component never sets its own outer spacing. Its container does. |
| L4 | Padding is square or wider at the sides. Never taller than wide. |
| L5 | Things in a set (a grid, a list) have the same parts. If one has a price, all do. |
| L6 | Rows never stretch taller than their content to match a neighbour. |
| L7 | Width comes from the container: `fill`, or a content width token. Never a fixed phone width on the web. |

## 6. Shapes you have learned and must not use

These are the defaults. Each one is wrong here even when every value in it is a token.

| Id | Never |
|---|---|
| U1 | A coloured bar down one side of a card, callout or quote. |
| U2 | An icon inside a tinted circle or rounded square, as a feature list or empty state. |
| U3 | Three or four feature cards in a row, each with an icon, a heading and a sentence. |
| U4 | A hero with a big centred headline, a grey subline and two buttons side by side. |
| U5 | Pills or badges on everything. A tag marks a real category; most items need none. |
| U6 | Emoji in UI text. |
| U7 | Small uppercase letter-spaced labels above sections ("FEATURES", "PRICING"). |
| U8 | Purple, indigo or blue-to-purple anything. A blue primary button. |
| U9 | Frosted glass, blur, glow, neon, gradient text. |
| U10 | Drop shadows on cards, buttons or inputs. |
| U11 | Decorative dividers, dots or lines that separate nothing. |
| U12 | A border plus a fill plus a shadow on the same thing. Pick the fill. |
| U13 | Stat tiles: a huge number over a tiny label, repeated in a row, for things nobody asked to measure. |
| U14 | Copy that explains the screen: taglines, "Tip:", "Welcome to", success chatter, "Easily manage your…". |
| U15 | Placeholder names like John Doe or Jane Smith, and lorem ipsum. |

If you need something and the system does not have it, say so. Name the need,
build it from tokens and stacks, and flag it as new. Building it quietly is the
mistake; flagging it makes it allowed.

## 7. Patterns

A pattern is a recipe of stacks, not a component. In Diet Layout it is a stack
you can edit like any other. In HTML it is one class on the outer element.

| Need | Pattern |
|---|---|
| An action | `button`: `primary` (one per region), `secondary`, `tertiary`; sizes `s` `m` `l` |
| A line in a list | `row`: leading (icon or image) · text pair · trailing (value, chevron, switch) |
| A group of rows or content | `card` with `row`s divided by `line`, or spaced by gap 8 |
| Text entry | `field` |
| One of a few options | `segmented` |
| On/off | `switch` |
| A category | `tag` |
| On top of the page | `sheet` (the only `raised` with a shadow) |

## 8. Copy

| Id | Rule |
|---|---|
| W1 | Labels are a word or two. Buttons are verbs. |
| W2 | No sentence where a control, number or icon already says it. |
| W3 | Errors say what to fix, in a few plain words. |
| W4 | Example content is realistic and invented: real-sounding places, prices, dates. Never a real person. |

## 9. Before you hand it over

- [ ] `node scripts/lint.mjs` passes
- [ ] Light and dark both work
- [ ] Two display faces tried: one that draws caps, one that doesn't
- [ ] Narrow (390) and wide (1280) both work
- [ ] Nothing from §6
