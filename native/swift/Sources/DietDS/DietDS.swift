// Diet DS for SwiftUI. Tokens.swift holds the values; this file turns settings into a theme
// (colours per mode, corners, type) and gives text, icons and the few drawn controls.
//
//   ContentView().dietTheme(DietSettings(mode: .tintedDark, theme: "lemon"))
//   Text("Plants").dietText(.title32)
//   DietIcon("water_drop", size: 20)
//
// Fonts: register the TTFs your app uses once, at launch: DietFonts.register(bundle: .main).
// scripts/native-fonts.mjs writes them (only the ones a document needs).

import SwiftUI
import CoreText

// MARK: - Values

public struct DietRGBA: Sendable, Equatable {
  public var r: Double, g: Double, b: Double, a: Double
  public init(_ r: Double, _ g: Double, _ b: Double, _ a: Double = 1) { self.r = r; self.g = g; self.b = b; self.a = a }
  public init(hex: String) {
    let n = Int(hex.trimmingCharacters(in: CharacterSet(charactersIn: "#")), radix: 16) ?? 0
    self.init(Double((n >> 16) & 255) / 255, Double((n >> 8) & 255) / 255, Double(n & 255) / 255)
  }
  public var color: Color { Color(.sRGB, red: r, green: g, blue: b, opacity: a) }
}

public struct DietShadow: Sendable { public let x: CGFloat, y: CGFloat, blur: CGFloat, color: DietRGBA }
public struct DietPalette: Sendable { public let accentLight: DietRGBA, accentDark: DietRGBA, accentTintedLight: DietRGBA?, tintLight: DietRGBA, tintDark: DietRGBA }
public struct DietUIFace: Sendable { public let family: String, file: String, serif: Bool, ui: [Int: CGFloat], title: [Int: CGFloat], wordSpacing: CGFloat }
public struct DietDisplayFace: Sendable { public let name: String, weight: Int, tracking: CGFloat, capsOnly: Bool, sizes: [Int: CGFloat], cuts: [String: String] }

// MARK: - Settings

public enum DietMode: String, Sendable, CaseIterable { case system, light, dark, tintedLight = "tinted-light", tintedDark = "tinted-dark" }
public enum DietIconFamily: String, Sendable { case rounded, outlined, sharp }
public struct DietPair: Sendable { public var light: DietRGBA, dark: DietRGBA; public init(light: DietRGBA, dark: DietRGBA) { self.light = light; self.dark = dark } }

/// What a person chooses. An app keeps one and passes it to .dietTheme().
public struct DietSettings: Sendable {
  public var mode: DietMode
  public var theme: String
  public var accent: DietPair?
  public var tint: DietPair?
  public var radius: String
  public var uiFont: String
  public var display: String
  public var displayCaps: Bool
  public var displayItalic: Bool
  public var iconFamily: DietIconFamily
  public var iconWeight: Double
  public var iconFill: Double
  public var iconGrade: Double
  /// A project's own system: replaces theme, accent, tint, corners and typefaces.
  public var system: DietSystem?
  public init(mode: DietMode = .system, theme: String = "monochrome", accent: DietPair? = nil, tint: DietPair? = nil,
              radius: String = DietTokens.radiusDefault, uiFont: String = DietTokens.uiFontDefault,
              display: String = DietTokens.displayDefault, displayCaps: Bool = false, displayItalic: Bool = false,
              iconFamily: DietIconFamily = .rounded, iconWeight: Double = 400, iconFill: Double = 0, iconGrade: Double = 0, system: DietSystem? = nil) {
    self.mode = mode; self.theme = theme; self.accent = accent; self.tint = tint; self.radius = radius; self.uiFont = uiFont
    self.display = display; self.displayCaps = displayCaps; self.displayItalic = displayItalic
    self.iconFamily = iconFamily; self.iconWeight = iconWeight; self.iconFill = iconFill; self.iconGrade = iconGrade
    self.system = system
  }
}

/// A project's own design system on Diet DS's roles ("Bring your own" in Diet Layout). Any role it leaves out stays Diet DS's.
/// Colours by role name (bg, surface, text, accent, …); corners by role (control, field, card, sheet); fonts as files
/// registered with DietFonts. With one mode it always draws in it; with two the person's mode picks.
public struct DietSystem: Sendable {
  public var name: String
  public var modes: [DietMode]
  public var light: [String: DietRGBA], dark: [String: DietRGBA]
  public var radius: [String: CGFloat]
  public var uiFile: String?, titleFile: String?, displayFile: String?
  public var uiWeight: Double?, boldWeight: Double?, titleWeight: Double?, displayWeight: Double?
  public var paragraphLineHeight: Double?
  /// UI and title line heights, as a multiple of the size (nil: the typeface's default, and 1.2 for titles).
  public var lineHeight: Double?, titleLineHeight: Double?
  /// Letter spacing in em, for every style.
  public var tracking: Double?
  public init(name: String, modes: [DietMode] = [.light, .dark], light: [String: DietRGBA] = [:], dark: [String: DietRGBA] = [:],
              radius: [String: CGFloat] = [:], uiFile: String? = nil, titleFile: String? = nil, displayFile: String? = nil,
              uiWeight: Double? = nil, boldWeight: Double? = nil, titleWeight: Double? = nil, displayWeight: Double? = nil,
              paragraphLineHeight: Double? = nil, lineHeight: Double? = nil, titleLineHeight: Double? = nil, tracking: Double? = nil) {
    self.name = name; self.modes = modes; self.light = light; self.dark = dark; self.radius = radius
    self.uiFile = uiFile; self.titleFile = titleFile; self.displayFile = displayFile
    self.uiWeight = uiWeight; self.boldWeight = boldWeight; self.titleWeight = titleWeight; self.displayWeight = displayWeight
    self.paragraphLineHeight = paragraphLineHeight; self.lineHeight = lineHeight; self.titleLineHeight = titleLineHeight; self.tracking = tracking
  }
}

// MARK: - Theme

public struct DietColors: Sendable {
  public var bg, input, surface, raised, wash, washStrong, line, text, textMuted, textFaint, textOff, accent, onAccent, positive, warning, negative, info, scrim, onStatus: Color
  /// Dark-on-light swap (toasts, chosen chips): inverse is the text colour, onInverse the background.
  public var inverse: Color { text }
  public var onInverse: Color { bg }
  /// Status colours mixed 14 % into the background (banners).
  public var positiveWash, warningWash, negativeWash, infoWash: Color
  /// The chosen segment of a segmented control: raised on light, wash-strong on dark.
  public var segment: Color
}

public enum DietRadiusRole: Int, Sendable { case control, field, card, sheet }

public struct DietRadius: Sendable {
  let values: [CGFloat?]
  public var control: CGFloat { values[0] ?? 9999 }
  public var field: CGFloat { values[1] ?? 9999 }
  public var card: CGFloat { values[2] ?? 9999 }
  public var sheet: CGFloat { values[3] ?? 9999 }
  public var full: CGFloat { 9999 }
  /// Small boxes (checkboxes): the field corner, at most 6.
  public var small: CGFloat { min(values[1] ?? 9999, 6) }
  public func shape(_ role: DietRadiusRole) -> RoundedRectangle { RoundedRectangle(cornerRadius: values[role.rawValue] ?? 9999) }
}

public struct DietTheme: Sendable {
  public let settings: DietSettings
  public let isDark: Bool
  public let colors: DietColors
  public let radius: DietRadius

  public init(_ s: DietSettings = DietSettings(), systemDark: Bool = false) {
    settings = s
    let sys = s.system
    let isDark = sys.flatMap { $0.modes.count == 1 ? $0.modes[0] == .dark : nil }
      ?? (s.mode == .dark || s.mode == .tintedDark || (s.mode == .system && systemDark))
    self.isDark = isDark
    let tinted = sys == nil && (s.mode == .tintedLight || s.mode == .tintedDark)
    var c = isDark ? DietTokens.dark : DietTokens.light
    if let sys { for (k, v) in isDark ? sys.dark : sys.light where c[k] != nil { c[k] = v } }
    let palette = sys != nil ? nil : DietTokens.themes[s.theme].flatMap { DietTokens.palettes[$0] }
    let acc = sys != nil ? c["accent"]! : s.accent.map { isDark ? $0.dark : $0.light } ?? palette.map { isDark ? $0.accentDark : $0.accentLight } ?? c["accent"]!
    c["accent"] = acc
    if sys == nil, s.accent != nil || palette != nil { c["on-accent"] = DietTheme.on(acc) }
    if tinted {
      let mode = isDark ? "dark" : "light"
      let tc = s.tint.map { isDark ? $0.dark : $0.light } ?? palette.map { isDark ? $0.tintDark : $0.tintLight }
        ?? DietTheme.mix(acc, isDark ? 0.16 : 0.08, c["surface"]!)
      c["surface"] = tc
      for k in ["bg", "raised"] { let m = DietTokens.tintMix["\(mode).\(k)"]!; c[k] = DietTheme.mix(m.mix, m.pct, tc) }
      if isDark { c["input"] = c["raised"] }
      if !isDark, s.accent == nil, let t = palette?.accentTintedLight { c["accent"] = t; c["on-accent"] = DietTheme.on(t) }
    }
    let k = { (n: String) in c[n]!.color }
    colors = DietColors(bg: k("bg"), input: k("input"), surface: k("surface"), raised: k("raised"), wash: k("wash"), washStrong: k("wash-strong"),
                        line: k("line"), text: k("text"), textMuted: k("text-muted"), textFaint: k("text-faint"), textOff: k("text-off"),
                        accent: k("accent"), onAccent: k("on-accent"), positive: k("positive"), warning: k("warning"), negative: k("negative"),
                        info: k("info"), scrim: k("scrim"), onStatus: k("on-status"),
                        positiveWash: DietTheme.mix(c["positive"]!, 0.14, c["bg"]!).color, warningWash: DietTheme.mix(c["warning"]!, 0.14, c["bg"]!).color,
                        negativeWash: DietTheme.mix(c["negative"]!, 0.14, c["bg"]!).color, infoWash: DietTheme.mix(c["info"]!, 0.14, c["bg"]!).color,
                        segment: isDark ? k("wash-strong") : k("raised"))
    var r = DietTokens.radius[s.radius] ?? DietTokens.radius[DietTokens.radiusDefault]!
    if let sys { for (i, role) in ["control", "field", "card", "sheet"].enumerated() { if let v = sys.radius[role] { r[i] = v } } }
    radius = DietRadius(values: r)
  }

  /// Black or white, whichever reads on the colour (as the CSS does).
  static func on(_ c: DietRGBA) -> DietRGBA {
    let lin = { (v: Double) in v <= 0.03928 ? v / 12.92 : pow((v + 0.055) / 1.055, 2.4) }
    let l = 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b)
    return l > 0.179 ? DietRGBA(0, 0, 0) : DietRGBA(1, 1, 1)
  }

  /// color-mix(in oklab, a p, b)
  static func mix(_ a: DietRGBA, _ p: Double, _ b: DietRGBA) -> DietRGBA {
    let x = oklab(a), y = oklab(b)
    let m = (x.0 * p + y.0 * (1 - p), x.1 * p + y.1 * (1 - p), x.2 * p + y.2 * (1 - p))
    var out = srgb(m); out.a = a.a * p + b.a * (1 - p); return out
  }
  static func oklab(_ c: DietRGBA) -> (Double, Double, Double) {
    let lin = { (v: Double) in v <= 0.04045 ? v / 12.92 : pow((v + 0.055) / 1.055, 2.4) }
    let r = lin(c.r), g = lin(c.g), b = lin(c.b)
    let l = cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
    let m = cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
    let s = cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
    return (0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s)
  }
  static func srgb(_ o: (Double, Double, Double)) -> DietRGBA {
    let l = pow(o.0 + 0.3963377774 * o.1 + 0.2158037573 * o.2, 3), m = pow(o.0 - 0.1055613458 * o.1 - 0.0638541728 * o.2, 3), s = pow(o.0 - 0.0894841775 * o.1 - 1.2914855480 * o.2, 3)
    let g = { (v: Double) in max(0, min(1, v <= 0.0031308 ? 12.92 * v : 1.055 * pow(v, 1 / 2.4) - 0.055)) }
    return DietRGBA(g(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), g(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), g(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s))
  }
}

private struct DietThemeKey: EnvironmentKey { static let defaultValue = DietTheme() }
public extension EnvironmentValues {
  var dietTheme: DietTheme { get { self[DietThemeKey.self] } set { self[DietThemeKey.self] = newValue } }
}

struct DietThemeModifier: ViewModifier {
  let settings: DietSettings
  @Environment(\.colorScheme) private var scheme
  func body(content: Content) -> some View {
    let theme = DietTheme(settings, systemDark: scheme == .dark)
    content
      .environment(\.dietTheme, theme)
      .foregroundStyle(theme.colors.text)
      .environment(\.colorScheme, theme.isDark ? .dark : .light)
  }
}

public extension View {
  /// Applies a person's Diet DS settings to everything inside.
  func dietTheme(_ settings: DietSettings) -> some View { modifier(DietThemeModifier(settings: settings)) }
  /// The raised shadow (sheets only).
  func dietShadow() -> some View {
    DietTokens.raisedShadow.reduce(AnyView(self)) { v, s in AnyView(v.shadow(color: s.color.color, radius: s.blur / 2, x: s.x, y: s.y)) }
  }
}

// MARK: - Fonts

public enum DietFonts {
  nonisolated(unsafe) private static var names: [String: String] = [:]   // file name → PostScript name

  /// Registers every .ttf/.otf in the bundle (or a folder). Call once at launch.
  public static func register(bundle: Bundle = .main) {
    for ext in ["ttf", "otf"] { for url in bundle.urls(forResourcesWithExtension: ext, subdirectory: nil) ?? [] { register(url: url) } }
  }
  public static func register(directory: URL) {
    let files = (try? FileManager.default.contentsOfDirectory(at: directory, includingPropertiesForKeys: nil)) ?? []
    for url in files where ["ttf", "otf"].contains(url.pathExtension.lowercased()) { register(url: url) }
  }
  public static func register(url: URL) {
    CTFontManagerRegisterFontsForURL(url as CFURL, .process, nil)
    if let ds = CTFontManagerCreateFontDescriptorsFromURL(url as CFURL) as? [CTFontDescriptor], let d = ds.first,
       let n = CTFontDescriptorCopyAttribute(d, kCTFontNameAttribute) as? String { names[url.lastPathComponent] = n }
  }

  static func tag(_ s: String) -> NSNumber { NSNumber(value: s.unicodeScalars.reduce(UInt32(0)) { ($0 << 8) | $1.value }) }

  /// The CoreText font for a registered file, with variable axes (wght, opsz, FILL, GRAD…). nil when not registered.
  public static func ctFont(file: String, size: CGFloat, axes: [String: Double] = [:]) -> CTFont? {
    guard let ps = names[file] else { return nil }
    var attrs: [CFString: Any] = [kCTFontNameAttribute: ps, kCTFontSizeAttribute: size]
    if !axes.isEmpty { attrs[kCTFontVariationAttribute] = Dictionary(uniqueKeysWithValues: axes.map { (tag($0.key), NSNumber(value: $0.value)) }) }
    return CTFontCreateWithFontDescriptor(CTFontDescriptorCreateWithAttributes(attrs as CFDictionary), size, nil)
  }
  /// A font from a registered file at a size, with variable axes. Falls back to the system font.
  public static func font(file: String, size: CGFloat, axes: [String: Double] = [:], fallbackWeight: Font.Weight = .regular) -> Font {
    ctFont(file: file, size: size, axes: axes).map { Font($0) } ?? .system(size: size, weight: fallbackWeight)
  }
  /// The height a line of this font takes in SwiftUI (ascent + descent + leading).
  public static func naturalLineHeight(file: String, size: CGFloat, axes: [String: Double] = [:]) -> CGFloat {
    guard let f = ctFont(file: file, size: size, axes: axes) else { return (size * 1.2).rounded() }
    // SwiftUI rounds ascent, descent and leading to whole points each (measured), then adds them.
    return CTFontGetAscent(f).rounded() + CTFontGetDescent(f).rounded() + CTFontGetLeading(f).rounded()
  }
}

// MARK: - Text

public enum DietTextStyle: String, Sendable, CaseIterable {
  case ui12, ui14, ui16, ui18, ui20, ui12b, ui14b, ui16b, ui18b, ui20b
  case title20, title24, title28, title32, title40
  case display100, display200, display300, display400, display500, display600, display700, display800, display900

  var number: Int { Int(rawValue.filter(\.isNumber))! }
  var isDisplay: Bool { rawValue.hasPrefix("display") }
  var isTitle: Bool { rawValue.hasPrefix("title") }
  var isBold: Bool { rawValue.hasSuffix("b") }
}

public extension DietTheme {
  var uiFace: DietUIFace { DietTokens.uiFaces[settings.uiFont] ?? DietTokens.uiFaces[DietTokens.uiFontDefault]! }
  var displayFace: DietDisplayFace { DietTokens.displayFaces[settings.display] ?? DietTokens.displayFaces[DietTokens.displayDefault]! }

  /// Size, line height, letter spacing (points) and font of a style.
  func metrics(_ s: DietTextStyle) -> (size: CGFloat, lineHeight: CGFloat, tracking: CGFloat, font: Font, natural: CGFloat) {
    if s.isDisplay {
      let f = displayFace, step = s.number
      let size = f.sizes[step] ?? 20
      let caps = settings.displayCaps || f.capsOnly
      let cut = (caps ? "caps" : "standard") + (settings.displayItalic ? "-italic" : "")
      let sys = settings.system
      let file = sys?.displayFile ?? f.cuts[cut] ?? f.cuts[caps ? "caps" : "standard"] ?? f.cuts.values.first!
      let axes: [String: Double] = sys?.displayFile != nil ? ["wght": sys?.displayWeight ?? Double(f.weight)] : [:]
      return (size, DietTokens.displayLineHeights[step] ?? size, (sys?.tracking ?? f.tracking) * size, DietFonts.font(file: file, size: size, axes: axes, fallbackWeight: .black), DietFonts.naturalLineHeight(file: file, size: size, axes: axes))
    }
    let face = uiFace, size = CGFloat(s.number), sys = settings.system
    let uiFile = sys?.uiFile ?? face.file
    if s.isTitle {
      let file = sys?.titleFile ?? uiFile
      let axes: [String: Double] = ["wght": sys?.titleWeight ?? DietTokens.titleWeight, "opsz": Double(size)]
      return (size, size * (sys?.titleLineHeight ?? DietTokens.titleLineHeight), (sys?.tracking ?? face.title[s.number] ?? -0.03) * size,
              DietFonts.font(file: file, size: size, axes: axes, fallbackWeight: .bold), DietFonts.naturalLineHeight(file: file, size: size, axes: axes))
    }
    let w = s.isBold ? (sys?.boldWeight ?? DietTokens.uiWeights.bold) : (sys?.uiWeight ?? DietTokens.uiWeights.regular)
    let axes: [String: Double] = ["wght": w, "opsz": Double(size)]
    let natural = DietFonts.naturalLineHeight(file: uiFile, size: size, axes: axes)
    // UI text: the typeface's own default line height (CSS "normal", Figma "Auto").
    return (size, sys?.lineHeight.map { $0 * size } ?? natural, (sys?.tracking ?? face.ui[s.number] ?? -0.02) * size,
            DietFonts.font(file: uiFile, size: size, axes: axes, fallbackWeight: s.isBold ? .semibold : .regular), natural)
  }
}

struct DietTextModifier: ViewModifier {
  let style: DietTextStyle, para: Bool
  @Environment(\.dietTheme) private var theme
  func body(content: Content) -> some View {
    let m = theme.metrics(style)
    // Line boxes as in CSS: UI text the typeface's default, titles 1.2, display its own; body copy (para) 1.5.
    let target = para && !style.isDisplay && !style.isTitle ? m.size * (theme.settings.system?.paragraphLineHeight ?? DietTokens.paragraphLineHeight) : m.lineHeight
    content
      .font(m.font)
      .tracking(m.tracking)
      .lineSpacing(max(0, target - m.natural))
      .padding(.vertical, (target - m.natural) / 2)
      .textCase(style.isDisplay && (theme.settings.displayCaps || theme.displayFace.capsOnly) ? .uppercase : nil)
  }
}

public extension View {
  /// A Diet DS text style. para: body copy, UI styles at 1.5 line height (titles and display keep theirs).
  func dietText(_ style: DietTextStyle, para: Bool = false) -> some View { modifier(DietTextModifier(style: style, para: para)) }
}

// MARK: - Icons

/// A Material Symbols icon in the person's icon family, weight, fill and grade.
public struct DietIcon: View {
  let name: String, size: CGFloat, on: Bool
  @Environment(\.dietTheme) private var theme
  public init(_ name: String, size: CGFloat = 24, on: Bool = false) { self.name = name; self.size = size; self.on = on }
  public var body: some View {
    let s = theme.settings
    Text(name)
      .font(DietFonts.font(file: "material-symbols-\(s.iconFamily.rawValue).ttf", size: size,
                           axes: ["FILL": on ? 1 : s.iconFill, "wght": s.iconWeight, "GRAD": s.iconGrade, "opsz": Double(min(48, max(20, size)))]))
      .frame(width: size, height: size)
      .accessibilityHidden(true)
  }
}

// MARK: - Controls

/// The Diet DS switch: 52 × 32, accent when on.
public struct DietSwitch: View {
  @Binding var isOn: Bool
  @Environment(\.dietTheme) private var theme
  public init(isOn: Binding<Bool>) { _isOn = isOn }
  public var body: some View {
    Capsule()
      .fill(isOn ? theme.colors.accent : theme.colors.washStrong)
      .frame(width: 52, height: 32)
      .overlay(alignment: isOn ? .trailing : .leading) {
        Circle().fill(isOn ? theme.colors.onAccent : theme.colors.bg).frame(width: 24, height: 24).padding(4)
      }
      .animation(.spring(response: 0.25, dampingFraction: 0.8), value: isOn)
      .onTapGesture { isOn.toggle() }
      .accessibilityAddTraits(.isButton)
      .accessibilityValue(isOn ? "On" : "Off")
  }
}

/// Press feedback for buttons: scale by size (s, m, l).
public struct DietPressStyle: ButtonStyle {
  let size: String
  public init(_ size: String = "m") { self.size = size }
  public func makeBody(configuration: Configuration) -> some View {
    configuration.label
      .scaleEffect(configuration.isPressed ? (DietTokens.press[size] ?? 0.975) : 1)
      .animation(configuration.isPressed ? .easeOut(duration: 0.09) : .spring(response: 0.2, dampingFraction: 0.7), value: configuration.isPressed)
  }
}

// MARK: - Layout

/// A row that wraps onto new lines (a stack with wrap: true).
public struct DietWrap: Layout {
  let spacing: CGFloat
  public init(spacing: CGFloat = 0) { self.spacing = spacing }
  public func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    let rows = arrange(proposal.width ?? .infinity, subviews)
    return CGSize(width: rows.map(\.width).max() ?? 0, height: rows.reduce(0) { $0 + $1.height } + spacing * CGFloat(max(0, rows.count - 1)))
  }
  public func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    var y = bounds.minY
    for row in arrange(bounds.width, subviews) {
      var x = bounds.minX
      for i in row.items { let s = subviews[i].sizeThatFits(.unspecified); subviews[i].place(at: CGPoint(x: x, y: y), proposal: ProposedViewSize(s)); x += s.width + spacing }
      y += row.height + spacing
    }
  }
  private func arrange(_ width: CGFloat, _ subviews: Subviews) -> [(items: [Int], width: CGFloat, height: CGFloat)] {
    var rows: [(items: [Int], width: CGFloat, height: CGFloat)] = [([], 0, 0)]
    for (i, v) in subviews.enumerated() {
      let s = v.sizeThatFits(.unspecified)
      let next = rows[rows.count - 1].items.isEmpty ? s.width : rows[rows.count - 1].width + spacing + s.width
      if next > width, !rows[rows.count - 1].items.isEmpty { rows.append(([i], s.width, s.height)) }
      else { rows[rows.count - 1].items.append(i); rows[rows.count - 1].width = next; rows[rows.count - 1].height = max(rows[rows.count - 1].height, s.height) }
    }
    return rows
  }
}

public extension View {
  /// The menu shadow (menus and popovers).
  func dietMenuShadow() -> some View {
    DietTokens.menuShadow.reduce(AnyView(self)) { v, s in AnyView(v.shadow(color: s.color.color, radius: s.blur / 2, x: s.x, y: s.y)) }
  }
}

// MARK: - Progress

/// A progress bar, value 0…100.
public struct DietProgress: View {
  let value: Double
  @Environment(\.dietTheme) private var theme
  public init(value: Double) { self.value = value }
  public var body: some View {
    Capsule().fill(theme.colors.washStrong).frame(height: 6)
      .overlay(alignment: .leading) { GeometryReader { g in Capsule().fill(theme.colors.accent).frame(width: g.size.width * max(0, min(100, value)) / 100) } }
      .clipShape(Capsule())
  }
}

/// Step dots: the current step is a longer pill.
public struct DietSteps: View {
  let count: Int, current: Int
  @Environment(\.dietTheme) private var theme
  public init(count: Int, current: Int) { self.count = count; self.current = current }
  public var body: some View {
    HStack(spacing: 8) {
      ForEach(0..<max(1, count), id: \.self) { i in
        Capsule().fill(i == current ? theme.colors.text : theme.colors.washStrong).frame(width: i == current ? 24 : 8, height: 8)
      }
    }
  }
}
