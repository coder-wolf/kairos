import AppKit
import SwiftUI

enum Theme {
    // MARK: Palette

    static let accent = adaptive(dark: 0xF48562, light: 0xC94A2C)
    static let accentBright = Color(hex: 0xF7A07F)
    static let brand = Color(hex: 0x1B1C20)
    static let brandRing = Color(hex: 0xF7F2E8)
    static let brandHand = Color(hex: 0xE8623C)
    static let brandDot = Color(hex: 0xE7A43A)
    static let bg = adaptive(dark: 0x0C0D10, light: 0xF4F1EB)
    static let surface = adaptive(dark: 0x15171C, light: 0xFFFFFF)
    static let surfaceAlt = adaptive(dark: 0x1C1F26, light: 0xFAF7F2)
    static let line = adaptive(dark: 0xFFFFFF, light: 0x000000, darkAlpha: 0.08, lightAlpha: 0.08)
    static let lineStrong = adaptive(dark: 0xFFFFFF, light: 0x000000, darkAlpha: 0.14, lightAlpha: 0.12)
    static let text = adaptive(dark: 0xF3F0EA, light: 0x17181B)
    static let textSecondary = adaptive(dark: 0xFFFFFF, light: 0x000000, darkAlpha: 0.56, lightAlpha: 0.52)
    static let textFaint = adaptive(dark: 0xFFFFFF, light: 0x000000, darkAlpha: 0.34, lightAlpha: 0.34)
    static let green = adaptive(dark: 0x6FCF97, light: 0x2E9E66)
    static let tomato = adaptive(dark: 0xEE6A4D, light: 0xCF4E36)
    static let amber = adaptive(dark: 0xF2C94C, light: 0xB7791F)
    static let red = adaptive(dark: 0xEB6A5E, light: 0xC43F33)
    static let white = Color.white

    static let brandGradient = LinearGradient(
        colors: [Color(hex: 0x2A2C35), Color(hex: 0x17181D)],
        startPoint: .topLeading,
        endPoint: .bottomTrailing
    )

    // MARK: Type

    static func display(_ size: CGFloat, weight: Font.Weight = .semibold) -> Font {
        .system(size: size, weight: weight)
    }

    static func mono(_ size: CGFloat, weight: Font.Weight = .semibold) -> Font {
        .system(size: size, weight: weight, design: .monospaced)
    }

    static func ui(_ size: CGFloat, weight: Font.Weight = .regular) -> Font {
        .system(size: size, weight: weight)
    }

    static let sectionLabel = Font.system(size: 10, weight: .bold)
    static let caption = Font.system(size: 11, weight: .medium)

    // MARK: Helpers

    static func color(for hex: String?) -> Color {
        guard let hex, hex.hasPrefix("#"), hex.count == 7 else { return accent }
        let scanner = Scanner(string: String(hex.dropFirst()))
        var value: UInt64 = 0
        guard scanner.scanHexInt64(&value) else { return accent }
        return Color(
            red: Double((value >> 16) & 0xFF) / 255,
            green: Double((value >> 8) & 0xFF) / 255,
            blue: Double(value & 0xFF) / 255
        )
    }

    static func clock(_ seconds: Int) -> String {
        let total = max(0, seconds)
        return String(format: "%02d:%02d:%02d", total / 3600, (total % 3600) / 60, total % 60)
    }

    static func duration(_ seconds: Int) -> String {
        let total = max(0, seconds)
        if total < 60 { return "\(total)s" }
        let hours = total / 3600
        let minutes = (total % 3600) / 60
        if hours > 0 { return minutes > 0 ? "\(hours)h \(minutes)m" : "\(hours)h" }
        return "\(minutes)m"
    }

    static func minutes(_ seconds: Int) -> String {
        let total = max(0, seconds)
        return String(format: "%02d:%02d", total / 60, total % 60)
    }

    private static func adaptive(
        dark: UInt32,
        light: UInt32,
        darkAlpha: CGFloat = 1,
        lightAlpha: CGFloat = 1
    ) -> Color {
        Color(nsColor: NSColor(name: nil) { appearance in
            let isDark = appearance.bestMatch(from: [.aqua, .darkAqua]) == .darkAqua
            let value = isDark ? dark : light
            return NSColor(
                srgbRed: CGFloat((value >> 16) & 0xFF) / 255,
                green: CGFloat((value >> 8) & 0xFF) / 255,
                blue: CGFloat(value & 0xFF) / 255,
                alpha: isDark ? darkAlpha : lightAlpha
            )
        })
    }
}

extension Color {
    init(hex: UInt32) {
        self.init(
            red: Double((hex >> 16) & 0xFF) / 255,
            green: Double((hex >> 8) & 0xFF) / 255,
            blue: Double(hex & 0xFF) / 255
        )
    }
}

// MARK: - Brand

struct BrandMark: View {
    var size: CGFloat = 28

    var body: some View {
        let scale = size / 1024
        ZStack {
            RoundedRectangle(cornerRadius: size * 228 / 1024, style: .continuous)
                .fill(Theme.brand)
            KairosDialRing()
                .stroke(
                    Theme.brandRing,
                    style: StrokeStyle(lineWidth: size * 80 / 1024, lineCap: .round)
                )
                .frame(width: size * 472 / 1024, height: size * 472 / 1024)
            Path { path in
                path.move(to: CGPoint(x: 512 * scale, y: 512 * scale))
                path.addLine(to: CGPoint(x: 660 * scale, y: 384 * scale))
            }
            .stroke(
                Theme.brandHand,
                style: StrokeStyle(lineWidth: size * 46 / 1024, lineCap: .round)
            )
            Circle()
                .fill(Theme.brandRing)
                .frame(width: size * 76 / 1024, height: size * 76 / 1024)
            Circle()
                .fill(Theme.brandHand)
                .frame(width: size * 36 / 1024, height: size * 36 / 1024)
            Circle()
                .fill(Theme.brandDot)
                .frame(width: size * 36 / 1024, height: size * 36 / 1024)
                .offset(x: (710 - 512) * scale, y: (354 - 512) * scale)
        }
        .frame(width: size, height: size)
    }
}

struct KairosDialRing: Shape {
    func path(in rect: CGRect) -> Path {
        var path = Path()
        path.addArc(
            center: CGPoint(x: rect.midX, y: rect.midY),
            radius: rect.width / 2,
            startAngle: .degrees(-5),
            endAngle: .degrees(305),
            clockwise: false
        )
        return path
    }
}

struct BrandLockup: View {
    var body: some View {
        HStack(spacing: 9) {
            BrandMark(size: 26)
            Text("kairos")
                .font(.system(size: 18, weight: .heavy))
                .tracking(-0.5)
                .foregroundStyle(Theme.text)
        }
    }
}

// MARK: - Surfaces

extension View {
    func kairosCard(padding: CGFloat = 20, radius: CGFloat = 18, glow: Bool = false) -> some View {
        self
            .padding(padding)
            .background {
                ZStack {
                    Theme.surface
                    if glow {
                        RadialGradient(
                            colors: [Theme.accent.opacity(0.1), .clear],
                            center: UnitPoint(x: 0.28, y: 0.4),
                            startRadius: 10,
                            endRadius: 380
                        )
                    }
                }
                .clipShape(RoundedRectangle(cornerRadius: radius, style: .continuous))
            }
            .overlay(
                RoundedRectangle(cornerRadius: radius, style: .continuous)
                    .strokeBorder(Theme.line, lineWidth: 1)
            )
            .shadow(color: .black.opacity(0.16), radius: 18, y: 8)
    }

    func kairosField() -> some View {
        self
            .background(Theme.surfaceAlt, in: RoundedRectangle(cornerRadius: 10, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 10, style: .continuous)
                    .strokeBorder(Theme.line, lineWidth: 1)
            )
    }
}

// MARK: - Buttons

struct PrimaryButtonStyle: ButtonStyle {
    var compact = false

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(size: compact ? 12 : 13, weight: .semibold))
            .foregroundStyle(.white)
            .padding(.horizontal, compact ? 13 : 18)
            .frame(height: compact ? 32 : 46)
            .background(
                RoundedRectangle(cornerRadius: compact ? 9 : 12, style: .continuous)
                    .fill(Theme.accent.opacity(configuration.isPressed ? 0.82 : 1))
            )
            .overlay(
                RoundedRectangle(cornerRadius: compact ? 9 : 12, style: .continuous)
                    .strokeBorder(.white.opacity(0.14), lineWidth: 1)
            )
            .shadow(color: Theme.accent.opacity(configuration.isPressed ? 0.1 : 0.3), radius: 12, y: 5)
            .scaleEffect(configuration.isPressed ? 0.99 : 1)
    }
}

struct SecondaryButtonStyle: ButtonStyle {
    var compact = false
    var destructive = false

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(size: compact ? 12 : 13, weight: .semibold))
            .foregroundStyle(destructive ? Theme.red : Theme.text)
            .padding(.horizontal, compact ? 12 : 16)
            .frame(height: compact ? 32 : 46)
            .background(
                RoundedRectangle(cornerRadius: compact ? 9 : 12, style: .continuous)
                    .fill(Theme.surfaceAlt.opacity(configuration.isPressed ? 0.7 : 1))
            )
            .overlay(
                RoundedRectangle(cornerRadius: compact ? 9 : 12, style: .continuous)
                    .strokeBorder(Theme.line, lineWidth: 1)
            )
    }
}

struct QuietButtonStyle: ButtonStyle {
    var compact = false

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(size: compact ? 11 : 12, weight: .semibold))
            .foregroundStyle(configuration.isPressed ? Theme.text : Theme.textSecondary)
            .padding(.horizontal, compact ? 8 : 10)
            .frame(height: compact ? 26 : 30)
            .background(
                RoundedRectangle(cornerRadius: 8, style: .continuous)
                    .fill(Theme.line.opacity(configuration.isPressed ? 0.9 : 0))
            )
    }
}

struct IconButtonStyle: ButtonStyle {
    var size: CGFloat = 46
    var tint: Color = Theme.textSecondary
    var destructive = false

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(size: size * 0.38, weight: .semibold))
            .foregroundStyle(destructive ? Theme.red : tint)
            .frame(width: size, height: size)
            .background(
                RoundedRectangle(cornerRadius: size * 0.26, style: .continuous)
                    .fill(Theme.surfaceAlt.opacity(configuration.isPressed ? 0.7 : 1))
            )
            .overlay(
                RoundedRectangle(cornerRadius: size * 0.26, style: .continuous)
                    .strokeBorder(Theme.line, lineWidth: 1)
            )
    }
}

// MARK: - Small components

struct SectionLabel: View {
    let text: String

    var body: some View {
        Text(text.uppercased())
            .font(Theme.sectionLabel)
            .tracking(1.1)
            .foregroundStyle(Theme.textFaint)
    }
}

enum StatusKind {
    case live
    case paused
    case offline
    case idle
    case pro
    case tomato
    case readOnly

    var color: Color {
        switch self {
        case .live: Theme.green
        case .paused: Theme.amber
        case .offline: Theme.amber
        case .idle: Theme.textSecondary
        case .pro: Theme.accent
        case .tomato: Theme.tomato
        case .readOnly: Theme.textFaint
        }
    }
}

struct StatusBadge: View {
    let text: String
    var kind: StatusKind = .idle
    var pulse = false

    @State private var animate = false

    var body: some View {
        HStack(spacing: 6) {
            Circle()
                .fill(kind.color)
                .frame(width: 5, height: 5)
                .opacity(pulse ? (animate ? 0.35 : 1) : 1)
                .animation(pulse ? .easeInOut(duration: 1.1).repeatForever(autoreverses: true) : nil, value: animate)
            Text(text.uppercased())
                .font(.system(size: 9.5, weight: .bold))
                .tracking(0.8)
        }
        .foregroundStyle(kind.color)
        .padding(.horizontal, 9)
        .frame(height: 23)
        .background(kind.color.opacity(0.1), in: Capsule())
        .overlay(Capsule().strokeBorder(kind.color.opacity(0.16), lineWidth: 1))
        .onAppear { if pulse { animate = true } }
    }
}

struct ProjectDot: View {
    let color: Color
    var size: CGFloat = 7

    var body: some View {
        Circle()
            .fill(color)
            .frame(width: size, height: size)
            .overlay(Circle().strokeBorder(.white.opacity(0.18), lineWidth: 0.5))
    }
}

struct AvatarView: View {
    let name: String
    var size: CGFloat = 28

    var body: some View {
        ZStack {
            Circle().fill(Theme.surfaceAlt)
            Circle().strokeBorder(Theme.lineStrong, lineWidth: 1)
            Text(initials)
                .font(.system(size: size * 0.36, weight: .bold))
                .foregroundStyle(Theme.textSecondary)
        }
        .frame(width: size, height: size)
    }

    private var initials: String {
        let parts = name.split(separator: " ").prefix(2)
        return parts.map { String($0.prefix(1)) }.joined().uppercased()
    }
}

struct KeyCap: View {
    let text: String

    var body: some View {
        Text(text)
            .font(.system(size: 11, weight: .semibold, design: .rounded))
            .foregroundStyle(Theme.textSecondary)
            .padding(.horizontal, 7)
            .frame(height: 23)
            .background(Theme.surfaceAlt, in: RoundedRectangle(cornerRadius: 6, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 6, style: .continuous)
                    .strokeBorder(Theme.lineStrong, lineWidth: 1)
            )
    }
}

struct RingProgress: View {
    let progress: Double
    var size: CGFloat = 54
    var lineWidth: CGFloat = 4
    var color: Color = Theme.accent

    var body: some View {
        ZStack {
            Circle()
                .stroke(Theme.lineStrong, lineWidth: lineWidth)
            Circle()
                .trim(from: 0, to: max(0.001, min(1, progress)))
                .stroke(color, style: StrokeStyle(lineWidth: lineWidth, lineCap: .round))
                .rotationEffect(.degrees(-90))
                .animation(.easeOut(duration: 0.25), value: progress)
        }
        .frame(width: size, height: size)
    }
}
