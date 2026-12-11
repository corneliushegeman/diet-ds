# Rules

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
| V5 | Settings (mode, theme (colourway), display typeface with its case and style, corners, icon style) are set once for the whole document. Never on one element: a card set to dark vanishes on a dark page. For contrast use `inverse` (S7). |

## 2. Colour

| Id | Rule |
|---|---|
| C1 | The interface is black, white and grey. `accent` is black in light mode and white in dark, unless the document sets an accent colour. Never choose one yourself. |
| C2 | Colour appears only for status (`positive` `warning` `negative` `info`) or as content: a photo, a chart, a record's own colour. |
| C3 | Status colour marks a state. It is never decoration, a background for a section, or a brand. |
| C4 | No gradients, except a scrim over a photo. |
| C5 | Text colours: `text`, `text-muted` (secondary), `text-faint` (placeholder, hints), `text-off` (disabled). No others. |
| C6 | Text fields are `input` (white in light mode) with a grey outline. Never a wash. |

## 3. Type

| Style | Use |
|---|---|
| `display100`–`display900` | Screen titles, the brand, big numbers. At most one display size per screen region. |
| `title20`–`title40` | Section and card headings; on a phone screen with a top bar, see T7. |
| `ui12`–`ui20`, bold `ui12b`–`ui20b` | Everything else: labels, buttons, rows, values. |
| add `para` | Body copy: sentences people read. Headings, labels and display text that wrap don't take it. |

| Id | Rule |
|---|---|
| T1 | Sentence case everywhere. Proper names keep their capitals. |
| T2 | Never uppercase by style. No small letter-spaced caps labels ("SETTINGS", "OVERVIEW"). |
| T3 | Write display text in sentence case too; a caps display face draws the caps itself. |
| T4 | One weight change per pair: a bold label over a regular muted detail. Never bold + bold or muted + muted. |
| T5 | Secondary text is `text-muted` at regular weight. |
| T6 | Text of different sizes never sits side by side on one line. Stack it, label over detail. Details of one size may share a line, joined with " · ". |
| T7 | On a phone screen with a top bar, the bar's title (`ui18b`) is the screen's title, and no heading under it is bigger: section and card headings are `ui16b`. `title20` and up stay for sheets, dialogs, empty states and wider screens; a big number (a stat, a price) may still be big. |

## 4. Surfaces

| Id | Rule |
|---|---|
| S1 | Three levels: `bg` (the page) → `surface` (cards, panels) → `raised` (sheets, menus, dialogs). |
| S2 | Never a surface on a surface. Inside a card use `wash` or nothing. |
| S3 | No borders around cards or panels. The fill is the edge. |
| S4 | Only `raised` casts a shadow. Nothing else has a shadow. |
| S5 | Dividers (`line`) run edge to edge inside a card. Never inset. |
| S6 | A tappable card holds one block and no buttons. A card with buttons is not itself tappable. |
| S7 | A card that has to stand out takes `inverse`: the opposite mode's colours, dark on a light page and light on a dark page. Everything inside follows. Use it for one or two things a screen is about, never a whole list. |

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
| L8 | Choose the layout by what the content is for. Things to browse and pick from (nearby items, products, photos, places) go in a `grid` of `tile`s. Things to manage, scan or act on in order (what you borrowed, settings, messages) go in `row`s. A screen made only of stacked row cards is wrong when any of it is for browsing. |
| L9 | Vary the shape of a screen's sections: no more than two sections in a row with the same layout. |
| L10 | A marker (a number, an icon, a holder) beside text that can wrap: align the row on the baseline (`base`, `align: baseline`), so the marker sits on the first line. Never `start` or `center`. |
| L11 | Inside a row, a part that should stretch takes the rest of the row (`fill`), never full width. |
| L12 | A top bar or tab bar runs edge to edge: it sits outside the screen's side padding (in Diet Layout, in the screen's top or bottom area), with the padded content between. It brings its own side padding, which lines its icons up with content padded 16. |
| L13 | A title over a sublabel in a `dialog`, `sheet` or `empty` state sits in `.text`: 8 px between them. The container's gap (16 px in a dialog) separates the text from the actions. |

## 6. Shapes you have learned and must not use

These are the defaults. Each one is wrong here even when every value in it is a token.

| Id | Never |
|---|---|
| U1 | A coloured bar down one side of a card, callout or quote. |
| U2 | An icon in a holder that is out of balance: the icon must be half the holder (`holder40` holds 20). A holder is `wash`, never a tint or a colour. |
| U3 | Three or four feature cards in a row, each with an icon, a heading and a sentence. |
| U5 | Pills or badges on everything. A tag marks a real category; most items need none. |
| U6 | Emoji in UI text. |
| U7 | Small uppercase letter-spaced labels above sections ("FEATURES", "PRICING"). |
| U8 | Choosing a colour the person did not set: purple, indigo, blue-to-purple, a blue primary button. Colour comes from the accent setting. |
| U9 | Glow: a coloured shadow or halo around text or shapes. |
| U10 | Drop shadows on cards, buttons or inputs. |
| U11 | Decorative dividers, dots or lines that separate nothing. |
| U12 | A border plus a fill plus a shadow on the same thing. Pick the fill. |
| U13 | Stat tiles: a huge number over a tiny label, repeated in a row, for things nobody asked to measure. |
| U14 | Copy that explains the screen. See §8. |
| U15 | Placeholder names like John Doe or Jane Smith, and lorem ipsum. |
| U16 | A coloured outline to show a state or category. Use a coloured fill with white text, or coloured text. A grey outline is fine. |
| U17 | A bare icon that does something. An icon that acts (close, remove, step, open) is a `button icon` (`.button.icon.s.tertiary` for a dismiss), or sits inside a button or link: at least 32 px to see, and 44 px to touch, which the button provides. |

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
| A card that has to stand out, in light and dark | `card inverse` (S7) |
| Things to browse | `grid` (2–4 columns) of `tile`s: a media area (image, or an icon on `wash`) over a text pair |
| Text entry | `field` |
| One of a few options | `segmented` |
| One of many, where seeing helps (colourways, typefaces, modes, corners, icon styles) | `picker`: a trigger like `select.field` opens a `menu`; each option is a sample, a label and a check on the chosen one. Long lists can be grouped under headings. Behaviour in `dist/picker.mjs` |
| On/off | `switch` |
| A category | `tag` |
| On top of the page | `sheet` (the only `raised` with a shadow) |
| An icon that needs a shape | `holder` (sizes 32–80, icon half; `square` for the field radius) |
| Close, dismiss, remove | `button icon s tertiary` with the `close` glyph: at the end of a dialog's header row (`.h start` with `.text fill`), a banner or a toast; inside a `tag chip removable` |
| A number to step | `stepper`: `button icon s tertiary` (`remove`), `value`, `button icon s tertiary` (`add`) |

### Interaction states

| Id | Rule |
|---|---|
| I1 | Everything interactive has hover, press and focus. Hover (mouse pointers only) is one fill, `state.hover` (`wash`), layered over what the component already shows; on an inverse surface it is `wash-inverse`; tabs turn their text to `text`; fields and marks darken their outline to `text-faint` / `text-muted`. Focus is the focus ring (`state.focus`). Press: buttons scale (`motion.press`). Disabled is `opacity.disabled` (`:disabled`, or `aria-disabled="true"` on anything that is not a native control). Never invent another hover look. |

## 8. Content

Words are the part of a design most likely to give away that an agent made it.
The default is to explain, introduce and reassure. Here the default is to cut.

Test every piece of text: if it were gone, would someone do anything
differently? If not, delete it. A screen with less text is the better screen.

| Id | Rule |
|---|---|
| W1 | Labels are a word or two. Buttons are verbs. Headings are nouns. |
| W2 | Prefer a label and a value to a sentence, and a number to a word. |
| W3 | No sentence that says what a control, heading, number or picture already says. |
| W4 | Errors say what to fix, in a few plain words. |
| W5 | Example content is invented and realistic: places, prices, dates. Never a real person. |
| W6 | At most one sentence of explanation per region, and only when someone would get it wrong without it. Reading content (an article, a description someone wrote) is exempt. |
| W7 | Say what the reader needs to know or do, in their words. Never describe how the system is built ("values live in one place"). |
| W8 | No counts unless the reader acts on the number. Not "17 home games", "113 faces", "3 items". A count belongs on a badge for unread or a cart, or where it decides something. |

Never:

| Id | Never |
|---|---|
| W10 | A line under a title that talks at the reader or describes the thing ("A design system written for agents"). A line under a title is fine when it is a fact the title lacks: "The Knot" over "Wedding budget tool", a date, a status. |
| W11 | An intro paragraph under a section heading. A heading over its content needs nothing between them. |
| W12 | Text about the page itself: "Below", "Here you can", "This section shows", "Try it", "Learn more". |
| W13 | Lists of three for rhythm: "fast, simple and powerful", "one X, two Y, and a Z". |
| W14 | Praise words: simple, powerful, seamless, beautiful, clean, effortless, intuitive, robust. |
| W15 | Em dashes, "not X but Y", "X: Y" reveals, rhetorical questions. |
| W16 | Reassurance and chatter: "Don't worry", "You're all set", "Great!", "Oops". |
| W17 | Helper text under a field that repeats its label or placeholder. |
| W18 | A caption that describes the picture above it, unless the picture could be misread and the caption settles it. |
| W19 | Repeating the same fact in a heading, its subtitle and its button. |
| W20 | Calling the product, the user or the agent by name in UI copy when "you" or nothing works. |

## 9. Before you hand it over

- [ ] `node scripts/lint.mjs` passes
- [ ] Light and dark both work
- [ ] Two display typefaces tried: one in caps, one standard
- [ ] Narrow (390) and wide (1280) both work
- [ ] Nothing from §6
