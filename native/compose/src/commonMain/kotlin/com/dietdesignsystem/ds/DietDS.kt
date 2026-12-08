// Diet DS for Compose (Android, desktop, Kotlin Multiplatform). Tokens.kt holds the values; this file
// turns settings into a theme (colours per mode, corners, type) and gives text, icons and the few drawn controls.
//
//   DietTheme(DietSettings(mode = DietMode.TintedDark, theme = "lemon"), fonts = myFonts) { … }
//   DietText("Plants", DietTextStyle.Title32)
//   DietIcon("water_drop", 20)
//
// Fonts: give DietTheme a DietFontSource that loads the TTFs your app ships (files on desktop,
// resources on Android). scripts/native-fonts.mjs writes the ones a document needs.
@file:OptIn(ExperimentalLayoutApi::class)

package com.dietdesignsystem.ds

import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.isSpecified
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.layout.layout
import androidx.compose.ui.platform.LocalDensity
import kotlin.math.roundToInt
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.LineHeightStyle
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.sp
import kotlin.math.cbrt
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow

// ---------- Values ----------

data class DietRGBA(val r: Float, val g: Float, val b: Float, val a: Float = 1f) {
    val color: Color get() = Color(r, g, b, a)
    companion object {
        fun hex(h: String): DietRGBA {
            val n = h.trimStart('#').toInt(16)
            return DietRGBA(((n shr 16) and 255) / 255f, ((n shr 8) and 255) / 255f, (n and 255) / 255f)
        }
    }
}
data class DietShadow(val x: Float, val y: Float, val blur: Float, val color: DietRGBA)
data class DietPalette(val accentLight: DietRGBA, val accentDark: DietRGBA, val accentTintedLight: DietRGBA?, val tintLight: DietRGBA, val tintDark: DietRGBA)
data class DietUIFace(val family: String, val file: String, val serif: Boolean, val ui: Map<Int, Float>, val title: Map<Int, Float>, val wordSpacing: Float, val normal: Map<Int, Float> = emptyMap())
data class DietDisplayFace(val name: String, val weight: Int, val tracking: Float, val capsOnly: Boolean, val sizes: Map<Int, Float>, val cuts: Map<String, String>)

// ---------- Settings ----------

enum class DietMode { System, Light, Dark, TintedLight, TintedDark }
enum class DietIconFamily { Rounded, Outlined, Sharp }
data class DietPair(val light: DietRGBA, val dark: DietRGBA)

/**
 * A project's own design system on Diet DS's roles ("Bring your own" in Diet Layout). Any role it leaves out stays Diet DS's.
 * Colours by role name (bg, surface, text, accent, …); corners by role (control, field, card, sheet); fonts as files the
 * DietFontSource loads. With one mode it always draws in it; with two the person's mode picks. tracking is em, for every style.
 */
data class DietSystem(
    val name: String,
    val modes: List<DietMode> = listOf(DietMode.Light, DietMode.Dark),
    val light: Map<String, DietRGBA> = emptyMap(),
    val dark: Map<String, DietRGBA> = emptyMap(),
    val radius: Map<String, Int> = emptyMap(),
    val uiFile: String? = null, val titleFile: String? = null, val displayFile: String? = null,
    val uiWeight: Int? = null, val boldWeight: Int? = null, val titleWeight: Int? = null, val displayWeight: Int? = null,
    val paragraphLineHeight: Float? = null,
    /** UI and title line heights, as a multiple of the size (null: the typeface's default, and 1.2 for titles). */
    val lineHeight: Float? = null, val titleLineHeight: Float? = null,
    val tracking: Float? = null,
)

/** What a person chooses. An app keeps one and passes it to DietTheme. */
data class DietSettings(
    val mode: DietMode = DietMode.System,
    val theme: String = "monochrome",
    val accent: DietPair? = null,
    val tint: DietPair? = null,
    val radius: String = DietTokens.RADIUS_DEFAULT,
    val uiFont: String = DietTokens.UI_FONT_DEFAULT,
    val display: String = DietTokens.DISPLAY_DEFAULT,
    val displayCaps: Boolean = false,
    val displayItalic: Boolean = false,
    val iconFamily: DietIconFamily = DietIconFamily.Rounded,
    val iconWeight: Float = 400f,
    val iconFill: Float = 0f,
    val iconGrade: Float = 0f,
    /** A project's own system: replaces theme, accent, tint, corners and typefaces. */
    val system: DietSystem? = null,
)

/** Loads a font file the app ships, with variable axes ("wght", "opsz", "FILL", "GRAD"). null when it is missing. */
fun interface DietFontSource {
    fun font(file: String, weight: Int, axes: Map<String, Float>): Font?
}

// ---------- Theme ----------

class DietColors(
    val bg: Color, val input: Color, val surface: Color, val raised: Color, val wash: Color, val washStrong: Color, val line: Color,
    val text: Color, val textMuted: Color, val textFaint: Color, val textOff: Color, val accent: Color, val onAccent: Color,
    val positive: Color, val warning: Color, val negative: Color, val info: Color, val scrim: Color,
    val onStatus: Color,
    /** Status colours mixed 14 % into the background (banners). */
    val positiveWash: Color, val warningWash: Color, val negativeWash: Color, val infoWash: Color,
    /** The chosen segment of a segmented control: raised on light, wash-strong on dark. */
    val segment: Color,
) {
    /** Dark-on-light swap (toasts, chosen chips). */
    val inverse: Color get() = text
    val onInverse: Color get() = bg
}

class DietRadius(private val values: List<Int?>) {
    private fun shapeOf(v: Int?): Shape = if (v == null) CircleShape else RoundedCornerShape(v.dp)
    val control: Shape get() = shapeOf(values[0])
    val field: Shape get() = shapeOf(values[1])
    val card: Shape get() = shapeOf(values[2])
    val sheet: Shape get() = shapeOf(values[3])
    val full: Shape get() = CircleShape
    /** Small boxes (checkboxes): the field corner, at most 6. */
    val small: Shape get() = RoundedCornerShape(min(values[1] ?: 6, 6).dp)
}

enum class DietTextStyle(val size: Int, val kind: Int, val bold: Boolean) {
    Ui12(12, 0, false), Ui14(14, 0, false), Ui16(16, 0, false), Ui18(18, 0, false), Ui20(20, 0, false),
    Ui12b(12, 0, true), Ui14b(14, 0, true), Ui16b(16, 0, true), Ui18b(18, 0, true), Ui20b(20, 0, true),
    Title20(20, 1, true), Title24(24, 1, true), Title28(28, 1, true), Title32(32, 1, true), Title40(40, 1, true),
    Display100(100, 2, true), Display200(200, 2, true), Display300(300, 2, true), Display400(400, 2, true), Display500(500, 2, true),
    Display600(600, 2, true), Display700(700, 2, true), Display800(800, 2, true), Display900(900, 2, true),
}

class DietTheme(val settings: DietSettings, val isDark: Boolean, val colors: DietColors, val radius: DietRadius, private val fonts: DietFontSource?) {
    val uiFace: DietUIFace get() = DietTokens.uiFaces[settings.uiFont] ?: DietTokens.uiFaces.getValue(DietTokens.UI_FONT_DEFAULT)
    val displayFace: DietDisplayFace get() = DietTokens.displayFaces[settings.display] ?: DietTokens.displayFaces.getValue(DietTokens.DISPLAY_DEFAULT)
    val displayCaps: Boolean get() = settings.displayCaps || displayFace.capsOnly
    private val families = HashMap<String, FontFamily>()

    private fun family(file: String, weight: Int, axes: Map<String, Float>, fallback: FontFamily): FontFamily =
        families.getOrPut("$file/$weight/$axes") { fonts?.font(file, weight, axes)?.let { FontFamily(it) } ?: fallback }

    /** The text style for a Diet DS style. para: body copy, UI styles at 1.5 line height (titles and display keep theirs). */
    fun textStyle(s: DietTextStyle, para: Boolean = false): TextStyle {
        val trim = LineHeightStyle(LineHeightStyle.Alignment.Center, LineHeightStyle.Trim.None)
        val sys = settings.system
        if (s.kind == 2) {
            val f = displayFace
            val size = f.sizes[s.size] ?: 20f
            val cut = (if (displayCaps) "caps" else "standard") + (if (settings.displayItalic) "-italic" else "")
            val file = sys?.displayFile ?: f.cuts[cut] ?: f.cuts[if (displayCaps) "caps" else "standard"] ?: f.cuts.values.first()
            val dw = if (sys?.displayFile != null) sys.displayWeight ?: f.weight else f.weight
            return TextStyle(fontFamily = family(file, dw, if (sys?.displayFile != null) mapOf("wght" to dw.toFloat()) else emptyMap(), FontFamily.Default), fontWeight = FontWeight(dw), fontSize = size.sp,
                letterSpacing = (sys?.tracking ?: f.tracking).em, lineHeight = (DietTokens.displayLineHeights[s.size] ?: size).sp, lineHeightStyle = trim)
        }
        val face = uiFace
        val size = s.size.toFloat()
        val weight = if (s.kind == 1) sys?.titleWeight ?: DietTokens.TITLE_WEIGHT else if (s.bold) sys?.boldWeight ?: DietTokens.UI_BOLD else sys?.uiWeight ?: DietTokens.UI_REGULAR
        val tracking = sys?.tracking ?: if (s.kind == 1) face.title[s.size] ?: -0.03f else face.ui[s.size] ?: -0.02f
        val file = (if (s.kind == 1) sys?.titleFile else null) ?: sys?.uiFile ?: face.file
        // UI text keeps the typeface's own default line height (CSS "normal", Figma "Auto"), read from the font at build time.
        // An own system's typeface: measured when it is one of Diet DS's; otherwise its UI line height is the usual 1.2.
        val normal = (if (file == face.file) face else DietTokens.uiFaces.values.firstOrNull { it.file == file })?.normal?.get(s.size)
        val lh: Float = if (para && s.kind == 0) sys?.paragraphLineHeight ?: DietTokens.PARAGRAPH_LINE_HEIGHT else if (s.kind == 1) sys?.titleLineHeight ?: DietTokens.TITLE_LINE_HEIGHT else sys?.lineHeight ?: ((normal ?: (size * 1.2f)) / size)
        val fallback = if (face.serif) FontFamily.Serif else FontFamily.SansSerif
        return TextStyle(fontFamily = family(file, weight, mapOf("wght" to weight.toFloat(), "opsz" to size), fallback), fontWeight = FontWeight(weight),
            fontSize = size.sp, letterSpacing = tracking.em, lineHeight = (size * lh).sp, lineHeightStyle = trim)
    }

    internal fun iconFamily(size: Int, on: Boolean): FontFamily {
        val s = settings
        val file = "material-symbols-${s.iconFamily.name.lowercase()}.ttf"
        return family(file, s.iconWeight.toInt(), mapOf("FILL" to (if (on) 1f else s.iconFill), "wght" to s.iconWeight, "GRAD" to s.iconGrade, "opsz" to min(48f, max(20f, size.toFloat()))), FontFamily.Default)
    }

    companion object {
        fun resolve(s: DietSettings, systemDark: Boolean, fonts: DietFontSource? = null): DietTheme {
            val sys = s.system
            val dark = sys?.modes?.singleOrNull()?.let { it == DietMode.Dark }
                ?: (s.mode == DietMode.Dark || s.mode == DietMode.TintedDark || (s.mode == DietMode.System && systemDark))
            val tinted = sys == null && (s.mode == DietMode.TintedLight || s.mode == DietMode.TintedDark)
            val c = HashMap(if (dark) DietTokens.dark else DietTokens.light)
            if (sys != null) for ((k, v) in if (dark) sys.dark else sys.light) if (k in c) c[k] = v
            val palette = if (sys != null) null else DietTokens.themes[s.theme]?.let { DietTokens.palettes[it] }
            val acc = if (sys != null) c.getValue("accent") else s.accent?.let { if (dark) it.dark else it.light } ?: palette?.let { if (dark) it.accentDark else it.accentLight } ?: c.getValue("accent")
            c["accent"] = acc
            if (sys == null && (s.accent != null || palette != null)) c["on-accent"] = on(acc)
            if (tinted) {
                val mode = if (dark) "dark" else "light"
                val tc = s.tint?.let { if (dark) it.dark else it.light } ?: palette?.let { if (dark) it.tintDark else it.tintLight }
                    ?: mix(acc, if (dark) 0.16f else 0.08f, c.getValue("surface"))
                c["surface"] = tc
                for (k in listOf("bg", "raised")) { val m = DietTokens.tintMix.getValue("$mode.$k"); c[k] = mix(m.first, m.second, tc) }
                if (dark) c["input"] = c.getValue("raised")
                val tl = palette?.accentTintedLight
                if (!dark && s.accent == null && tl != null) { c["accent"] = tl; c["on-accent"] = on(tl) }
            }
            fun k(n: String) = c.getValue(n).color
            val colors = DietColors(k("bg"), k("input"), k("surface"), k("raised"), k("wash"), k("wash-strong"), k("line"), k("text"), k("text-muted"),
                k("text-faint"), k("text-off"), k("accent"), k("on-accent"), k("positive"), k("warning"), k("negative"), k("info"), k("scrim"),
                k("on-status"),
                mix(c.getValue("positive"), 0.14f, c.getValue("bg")).color, mix(c.getValue("warning"), 0.14f, c.getValue("bg")).color,
                mix(c.getValue("negative"), 0.14f, c.getValue("bg")).color, mix(c.getValue("info"), 0.14f, c.getValue("bg")).color,
                if (dark) k("wash-strong") else k("raised"))
            val r = (DietTokens.radius[s.radius] ?: DietTokens.radius.getValue(DietTokens.RADIUS_DEFAULT)).toMutableList()
            if (sys != null) listOf("control", "field", "card", "sheet").forEachIndexed { i, role -> sys.radius[role]?.let { r[i] = it } }
            return DietTheme(s, dark, colors, DietRadius(r), fonts)
        }

        /** Black or white, whichever reads on the colour (as the CSS does). */
        fun on(c: DietRGBA): DietRGBA {
            fun lin(v: Float) = if (v <= 0.03928f) v / 12.92f else ((v + 0.055f) / 1.055f).toDouble().pow(2.4).toFloat()
            val l = 0.2126f * lin(c.r) + 0.7152f * lin(c.g) + 0.0722f * lin(c.b)
            return if (l > 0.179f) DietRGBA(0f, 0f, 0f) else DietRGBA(1f, 1f, 1f)
        }

        /** color-mix(in oklab, a p, b) */
        fun mix(a: DietRGBA, p: Float, b: DietRGBA): DietRGBA {
            val x = oklab(a); val y = oklab(b)
            val m = DoubleArray(3) { x[it] * p + y[it] * (1 - p) }
            return srgb(m).copy(a = a.a * p + b.a * (1 - p))
        }
        private fun oklab(c: DietRGBA): DoubleArray {
            fun lin(v: Float): Double = if (v <= 0.04045f) v / 12.92 else ((v + 0.055) / 1.055).pow(2.4)
            val r = lin(c.r); val g = lin(c.g); val b = lin(c.b)
            val l = cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
            val m = cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
            val s = cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
            return doubleArrayOf(0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s)
        }
        private fun srgb(o: DoubleArray): DietRGBA {
            val l = (o[0] + 0.3963377774 * o[1] + 0.2158037573 * o[2]).pow(3); val m = (o[0] - 0.1055613458 * o[1] - 0.0638541728 * o[2]).pow(3); val s = (o[0] - 0.0894841775 * o[1] - 1.2914855480 * o[2]).pow(3)
            fun g(v: Double) = max(0.0, min(1.0, if (v <= 0.0031308) 12.92 * v else 1.055 * v.pow(1 / 2.4) - 0.055)).toFloat()
            return DietRGBA(g(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), g(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), g(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s))
        }
    }
}

val LocalDietTheme = staticCompositionLocalOf { DietTheme.resolve(DietSettings(), false) }
/** The colour text and icons take when they do not set one (a container's content colour, as CSS inherits). */
val LocalDietContentColor = staticCompositionLocalOf { Color.Unspecified }

/** Applies a person's Diet DS settings to everything inside. */
@Composable
fun DietTheme(settings: DietSettings, fonts: DietFontSource? = null, content: @Composable () -> Unit) {
    val systemDark = isSystemInDarkTheme()
    val theme = remember(settings, systemDark, fonts) { DietTheme.resolve(settings, systemDark, fonts) }
    CompositionLocalProvider(LocalDietTheme provides theme, LocalDietContentColor provides theme.colors.text, content = content)
}

/** Sets the content colour for what is inside (a button's on-accent, a segment's muted text). */
@Composable
fun DietContent(color: Color, content: @Composable () -> Unit) = CompositionLocalProvider(LocalDietContentColor provides color, content = content)

// ---------- Text and icons ----------

@Composable
fun DietText(text: String, style: DietTextStyle, modifier: Modifier = Modifier, color: Color = Color.Unspecified, para: Boolean = false, maxLines: Int = Int.MAX_VALUE, tabular: Boolean = false, textAlign: TextAlign? = null, styleOverride: (TextStyle) -> TextStyle = { it }) {
    val theme = LocalDietTheme.current
    val c = if (color.isSpecified) color else LocalDietContentColor.current
    val shown = if (style.kind == 2 && theme.displayCaps) text.uppercase() else text
    val ts = theme.textStyle(style, para).let { if (tabular) it.copy(fontFeatureSettings = "tnum") else it }.let { if (textAlign != null) it.copy(textAlign = textAlign) else it }.let(styleOverride) // off-system type from Diet Layout
    // Compose will not make a line shorter than the font's own height; CSS does (display at its own line height).
    // Measure the natural line once and trim the box to the Diet DS line height, keeping the text centred.
    // UI text has no set line height: it keeps the font's own, so nothing to trim.
    val measurer = rememberTextMeasurer()
    val density = LocalDensity.current
    val natural = remember(ts, density) { measurer.measure("Hg", ts).size.height }
    val target = if (ts.lineHeight.isSp) with(density) { ts.lineHeight.toPx() } else Float.MAX_VALUE
    val trim = if (natural <= target + 0.5f) Modifier else Modifier.layout { m, c ->
        val p = m.measure(c)
        val lines = max(1, (p.height / natural.toFloat()).roundToInt())
        val h = (lines * target).roundToInt().coerceIn(c.minHeight, c.maxHeight)
        layout(p.width, h) { p.place(0, ((h - p.height) / 2f).roundToInt()) }
    }
    BasicText(shown, modifier.then(trim), style = ts.copy(color = c), maxLines = maxLines, overflow = if (maxLines == Int.MAX_VALUE) TextOverflow.Visible else TextOverflow.Ellipsis)
}

/** A Material Symbols icon in the person's icon family, weight, fill and grade. */
@Composable
fun DietIcon(name: String, size: Int = 24, modifier: Modifier = Modifier, color: Color = Color.Unspecified, on: Boolean = false) {
    val theme = LocalDietTheme.current
    val c = if (color.isSpecified) color else LocalDietContentColor.current
    Box(modifier.size(size.dp), contentAlignment = Alignment.Center) {
        BasicText(name, Modifier.wrapContentSize(unbounded = true), style = TextStyle(fontFamily = theme.iconFamily(size, on), fontSize = size.sp, lineHeight = size.sp, color = c,
            lineHeightStyle = LineHeightStyle(LineHeightStyle.Alignment.Center, LineHeightStyle.Trim.Both)), maxLines = 1, softWrap = false)
    }
}

// ---------- Controls ----------

/** The Diet DS switch: 52 × 32, accent when on. */
@Composable
fun DietSwitch(on: Boolean, modifier: Modifier = Modifier, onChange: ((Boolean) -> Unit)? = null) {
    val theme = LocalDietTheme.current
    val x by animateDpAsState(if (on) 20.dp else 0.dp, spring(dampingRatio = 0.8f, stiffness = 700f))
    Box(modifier.size(52.dp, 32.dp).clip(CircleShape).background(if (on) theme.colors.accent else theme.colors.washStrong)
        .then(if (onChange != null) Modifier.clickable(role = Role.Switch) { onChange(!on) } else Modifier)) {
        Box(Modifier.padding(4.dp).offset(x = x).size(24.dp).clip(CircleShape).background(if (on) theme.colors.onAccent else theme.colors.bg))
    }
}

/** Press feedback for buttons: scale by size ("s", "m", "l"). */
fun Modifier.dietPress(size: String = "m", onClick: () -> Unit = {}): Modifier = composed {
    val source = remember { MutableInteractionSource() }
    val pressed by source.collectIsPressedAsState()
    val scale by animateFloatAsState(if (pressed) DietTokens.press[size] ?: 0.975f else 1f, if (pressed) tween(90) else spring(dampingRatio = 0.7f, stiffness = 700f))
    graphicsLayer { scaleX = scale; scaleY = scale }.clickable(source, indication = null, role = Role.Button, onClick = onClick)
}

/** The raised shadow (sheets only). */
fun Modifier.dietShadow(shape: Shape): Modifier =
    shadow(elevation = 24.dp, shape = shape, ambientColor = Color.Black.copy(alpha = 0.12f), spotColor = Color.Black.copy(alpha = 0.16f))

/** A row that wraps onto new lines (a stack with wrap: true). */
@Composable
fun DietWrap(spacing: Dp, modifier: Modifier = Modifier, content: @Composable () -> Unit) =
    FlowRow(modifier, horizontalArrangement = Arrangement.spacedBy(spacing), verticalArrangement = Arrangement.spacedBy(spacing)) { content() }

/** The menu shadow (menus and popovers). */
fun Modifier.dietMenuShadow(shape: Shape): Modifier =
    shadow(elevation = 8.dp, shape = shape, ambientColor = Color.Black.copy(alpha = 0.10f), spotColor = Color.Black.copy(alpha = 0.12f))

/** A progress bar, value 0…100. */
@Composable
fun DietProgress(value: Float, modifier: Modifier = Modifier) {
    val theme = LocalDietTheme.current
    Box(modifier.height(6.dp).clip(CircleShape).background(theme.colors.washStrong)) {
        Box(Modifier.fillMaxHeight().fillMaxWidth(max(0f, min(100f, value)) / 100f).clip(CircleShape).background(theme.colors.accent))
    }
}

/** Step dots: the current step is a longer pill. */
@Composable
fun DietSteps(count: Int, current: Int, modifier: Modifier = Modifier) {
    val theme = LocalDietTheme.current
    Row(modifier, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        repeat(max(1, count)) { i -> Box(Modifier.size(if (i == current) 24.dp else 8.dp, 8.dp).clip(CircleShape).background(if (i == current) theme.colors.text else theme.colors.washStrong)) }
    }
}
