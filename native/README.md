# Diet DS for SwiftUI and Compose

The same tokens as the CSS, for apps. Diet Layout exports screens that use these.

| | SwiftUI | Compose |
|---|---|---|
| Library | `swift/` (Swift package `DietDS`, iOS 16, macOS 13) | `compose/` (Kotlin Multiplatform, Compose 1.8) |
| Theme | `.dietTheme(DietSettings(...))` | `DietTheme(DietSettings(...), fonts) { }` |
| Text | `Text("…").dietText(.ui16b)` | `DietText("…", DietTextStyle.Ui16b)` |
| Icon | `DietIcon("water_drop", size: 20)` | `DietIcon("water_drop", 20)` |
| Colours | `theme.colors.surface` | `theme.colors.surface` |
| Corners | `theme.radius.card` | `theme.radius.card` |

`Tokens.swift` and `Tokens.kt` are generated from `tokens/diet.tokens.json` by
`node scripts/build-native.mjs`. Don't edit them.

## Fonts

Apps load TTF files, not the web's WOFF2. Get them all from the
[release](https://github.com/corneliushegeman/diet-ds/releases/download/native-fonts-1/diet-ds-fonts.zip)
(or run `scripts/native-fonts.sh`), then ship only what your design uses: its UI typeface
(`inter.ttf` by default), its icon family (`material-symbols-rounded.ttf`) and its display typeface.

- SwiftUI: add the files to the app and call `DietFonts.register(bundle: .main)` at launch.
- Compose: give `DietTheme` a `DietFontSource`. On desktop, `DietFileFonts(folder)`. On Android, load
  from resources: `Font(resId, FontWeight(weight), variationSettings = …)`.

## Matches the web

Text uses the CSS line boxes (UI text 1, titles 1.2, paragraphs 1.5), each typeface's letter spacing per size,
and the tinted modes mix colours in oklab as the CSS does. Diet Layout's tests render the same board in
HTML, SwiftUI and Compose and compare the pictures.
