package live.kairos.android.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.mutableStateOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

data class KairosPalette(
    val bg: Color,
    val surface: Color,
    val surfaceRaised: Color,
    val surfaceAlt: Color,
    val line: Color,
    val lineStrong: Color,
    val text: Color,
    val textMuted: Color,
    val textFaint: Color,
    val accent: Color,
    val accentSoft: Color,
    val onAccent: Color,
)

object KairosPalettes {
    fun classic(accentHex: String): KairosPalette {
        val raw = accentHex.removePrefix("#").take(6)
        val rgb = raw.toLongOrNull(16)
        val accent = if (rgb != null) Color(0xFF000000L or rgb) else KairosColors.Cobalt
        val onAccent = if (accent.luminance() > 0.22f) Color(0xFF0B0C10) else Color.White
        return KairosPalette(
            bg = Color(0xFF0B0C10),
            surface = Color(0xFF14161B),
            surfaceRaised = Color(0xFF1B1E25),
            surfaceAlt = Color(0xFF22262E),
            line = Color(0x14FFFFFF),
            lineStrong = Color(0x24FFFFFF),
            text = Color(0xFFF4F1EA),
            textMuted = Color(0xFF9A96A1),
            textFaint = Color(0xFF66626D),
            accent = accent,
            accentSoft = accent.copy(alpha = 0.18f),
            onAccent = onAccent,
        )
    }

    /**
     * Calm, unified app chrome for every styled theme. Only a readable version
     * of the theme accent carries over; the pages stay dark and legible instead
     * of inheriting a theme's paper/neon/high-contrast background directly.
     */
    fun calm(accent: Color): KairosPalette {
        var resolved = accent
        var guardCount = 0
        while (resolved.luminance() < 0.30f && guardCount < 6) {
            resolved = lerp(resolved, Color.White, 0.16f)
            guardCount += 1
        }
        val bgBase = Color(0xFF0B0C10)
        val surfaceBase = Color(0xFF14161B)
        val raisedBase = Color(0xFF1B1E25)
        val altBase = Color(0xFF22262E)
        return KairosPalette(
            bg = lerp(bgBase, resolved, 0.015f),
            surface = lerp(surfaceBase, resolved, 0.022f),
            surfaceRaised = lerp(raisedBase, resolved, 0.028f),
            surfaceAlt = lerp(altBase, resolved, 0.04f),
            line = Color(0x14FFFFFF),
            lineStrong = Color(0x24FFFFFF),
            text = Color(0xFFF4F1EA),
            textMuted = Color(0xFF9A96A1),
            textFaint = Color(0xFF66626D),
            accent = resolved,
            accentSoft = resolved.copy(alpha = 0.16f),
            onAccent = if (resolved.luminance() > 0.22f) Color(0xFF0B0C10) else Color.White,
        )
    }
}

object KairosColors {
    private val defaultPalette = KairosPalettes.classic("#F48562")
    private val paletteState = mutableStateOf(defaultPalette)

    val palette: KairosPalette get() = paletteState.value
    fun setPalette(value: KairosPalette) {
        paletteState.value = value
    }

    val Bg: Color get() = palette.bg
    val Surface: Color get() = palette.surface
    val SurfaceRaised: Color get() = palette.surfaceRaised
    val SurfaceAlt: Color get() = palette.surfaceAlt
    val Line: Color get() = palette.line
    val LineStrong: Color get() = palette.lineStrong
    val Text: Color get() = palette.text
    val TextMuted: Color get() = palette.textMuted
    val TextFaint: Color get() = palette.textFaint
    val Accent: Color get() = palette.accent
    val AccentSoft: Color get() = palette.accentSoft

    // Fixed brand/semantic colors used by specific features.
    val Cobalt = Color(0xFF5B8CFF)
    val CobaltBright = Color(0xFF86A8FF)
    val CobaltDeep = Color(0xFF2E5BFF)
    val Tomato = Color(0xFFE8623C)
    val Success = Color(0xFF5BD69B)
    val Warning = Color(0xFFF2C15C)
    val Danger = Color(0xFFEA6A5E)
    val Info = Color(0xFF69B7FF)
}

data class TimerPalette(
    val id: String,
    val name: String,
    val accent: Color,
    val accentBright: Color,
    val backgroundTint: Color,
    val backgroundAlpha: Float,
)

object TimerPalettes {
    val CobaltCalm = TimerPalette(
        id = "cobalt",
        name = "Cobalt Calm",
        accent = KairosColors.Cobalt,
        accentBright = KairosColors.CobaltBright,
        backgroundTint = KairosColors.CobaltDeep,
        backgroundAlpha = 0.20f,
    )
    val GlacierMist = TimerPalette(
        id = "glacier",
        name = "Glacier Mist",
        accent = Color(0xFF6FD6FF),
        accentBright = Color(0xFFBAE6FD),
        backgroundTint = Color(0xFF0284C7),
        backgroundAlpha = 0.18f,
    )
    val SeaGlass = TimerPalette(
        id = "seaglass",
        name = "Sea Glass",
        accent = Color(0xFF2DD4BF),
        accentBright = Color(0xFF86EFAC),
        backgroundTint = Color(0xFF0F766E),
        backgroundAlpha = 0.18f,
    )
    val IndigoHalo = TimerPalette(
        id = "iris",
        name = "Indigo Halo",
        accent = Color(0xFF7C8CFF),
        accentBright = Color(0xFF6366F1),
        backgroundTint = Color(0xFF4F46E5),
        backgroundAlpha = 0.24f,
    )
    val OrchidDusk = TimerPalette(
        id = "orchid",
        name = "Orchid Dusk",
        accent = Color(0xFFC084FC),
        accentBright = Color(0xFFF0ABFC),
        backgroundTint = Color(0xFF9333EA),
        backgroundAlpha = 0.18f,
    )

    val all = listOf(CobaltCalm, IndigoHalo, GlacierMist, SeaGlass, OrchidDusk)

    fun byId(id: String): TimerPalette = all.firstOrNull { it.id == id } ?: CobaltCalm

    fun fromAccentHex(hex: String): TimerPalette {
        val raw = hex.removePrefix("#").take(6)
        val rgb = raw.toLongOrNull(16)
        val accent = if (rgb != null) Color(0xFF000000L or rgb) else KairosColors.Cobalt
        return TimerPalette(
            id = "classic",
            name = "Classic",
            accent = accent,
            accentBright = lerp(accent, Color.White, 0.25f),
            backgroundTint = lerp(accent, Color.Black, 0.32f),
            backgroundAlpha = 0.20f,
        )
    }
}

private val typography = Typography(
    displayLarge = TextStyle(
        fontFamily = FontFamily.Monospace,
        fontWeight = FontWeight.Medium,
        fontSize = 64.sp,
        letterSpacing = (-2).sp,
    ),
    headlineLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 32.sp,
        letterSpacing = (-1).sp,
    ),
    headlineMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 25.sp,
        letterSpacing = (-0.7).sp,
    ),
    titleLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 19.sp,
        letterSpacing = (-0.3).sp,
    ),
    titleMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 15.sp,
    ),
    bodyLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 15.sp,
        lineHeight = 23.sp,
    ),
    bodyMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 13.sp,
        lineHeight = 20.sp,
    ),
    bodySmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 11.sp,
        lineHeight = 16.sp,
    ),
    labelSmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 9.5.sp,
        letterSpacing = 1.1.sp,
    ),
    labelMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 11.sp,
    ),
)

@Composable
fun KairosTheme(content: @Composable () -> Unit) {
    val palette = KairosColors.palette
    val scheme = darkColorScheme(
        primary = palette.accent,
        onPrimary = palette.onAccent,
        secondary = KairosColors.Tomato,
        onSecondary = Color.White,
        background = palette.bg,
        onBackground = palette.text,
        surface = palette.surface,
        onSurface = palette.text,
        surfaceVariant = palette.surfaceAlt,
        onSurfaceVariant = palette.textMuted,
        outline = palette.lineStrong,
        outlineVariant = palette.line,
        error = KairosColors.Danger,
        onError = Color.White,
    )
    MaterialTheme(
        colorScheme = scheme,
        typography = typography,
        shapes = Shapes(
            extraSmall = RoundedCornerShape(8.dp),
            small = RoundedCornerShape(12.dp),
            medium = RoundedCornerShape(16.dp),
            large = RoundedCornerShape(22.dp),
            extraLarge = RoundedCornerShape(28.dp),
        ),
        content = content,
    )
}
