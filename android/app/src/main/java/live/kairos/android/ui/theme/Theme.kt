package live.kairos.android.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

object KairosColors {
    val Bg = Color(0xFF0B0C10)
    val Surface = Color(0xFF14161B)
    val SurfaceRaised = Color(0xFF1B1E25)
    val SurfaceAlt = Color(0xFF22262E)
    val Line = Color(0x14FFFFFF)
    val LineStrong = Color(0x24FFFFFF)
    val Text = Color(0xFFF4F1EA)
    val TextMuted = Color(0xFF9A96A1)
    val TextFaint = Color(0xFF66626D)
    val Accent = Color(0xFFF48562)
    val AccentSoft = Color(0x26F48562)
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

private val scheme = darkColorScheme(
    primary = KairosColors.Accent,
    onPrimary = Color.White,
    secondary = KairosColors.Tomato,
    onSecondary = Color.White,
    background = KairosColors.Bg,
    onBackground = KairosColors.Text,
    surface = KairosColors.Surface,
    onSurface = KairosColors.Text,
    surfaceVariant = KairosColors.SurfaceAlt,
    onSurfaceVariant = KairosColors.TextMuted,
    outline = KairosColors.LineStrong,
    outlineVariant = KairosColors.Line,
    error = KairosColors.Danger,
    onError = Color.White,
)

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
