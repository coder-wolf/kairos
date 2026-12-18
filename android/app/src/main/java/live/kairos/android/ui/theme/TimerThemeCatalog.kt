package live.kairos.android.ui.theme

import androidx.compose.ui.graphics.Color

data class TimerThemeOption(
    val id: String,
    val name: String,
    val subtitle: String,
    val isRetro: Boolean,
    val swatches: List<Color>,
    val backgroundTop: Color,
)

object TimerThemeCatalog {
    const val CLASSIC_ID = "classic"
    const val DEFAULT_ID = CLASSIC_ID

    val classic = TimerThemeOption(
        id = CLASSIC_ID,
        name = "Classic colored",
        subtitle = "Custom accent color",
        isRetro = false,
        swatches = listOf(KairosColors.Cobalt, KairosColors.CobaltBright, KairosColors.CobaltDeep),
        backgroundTop = KairosColors.Bg,
    )

    val retroOptions = listOf(
        TimerThemeOption(
            id = "sage",
            name = "Sage LCD '83",
            subtitle = "Classic calculator LCD",
            isRetro = true,
            swatches = listOf(Color(0xFFD0D7C2), Color(0xFF182019), Color(0xFFBCC7AD)),
            backgroundTop = Color(0xFFD0D7C2),
        ),
        TimerThemeOption(
            id = "gameboy",
            name = "Game Boy DMG",
            subtitle = "4-shade dot matrix",
            isRetro = true,
            swatches = listOf(Color(0xFFC0CF78), Color(0xFF0F380F), Color(0xFF9BBC0F)),
            backgroundTop = Color(0xFFC0CF78),
        ),
        TimerThemeOption(
            id = "amber",
            name = "Amber CRT Terminal",
            subtitle = "P3 phosphor terminal",
            isRetro = true,
            swatches = listOf(Color(0xFF0A0703), Color(0xFFFFB000), Color(0xFF140C04)),
            backgroundTop = Color(0xFF0A0703),
        ),
        TimerThemeOption(
            id = "green",
            name = "Green Phosphor CRT",
            subtitle = "Oscilloscope P31",
            isRetro = true,
            swatches = listOf(Color(0xFF010A04), Color(0xFF4DFF78), Color(0xFF04170B)),
            backgroundTop = Color(0xFF010A04),
        ),
        TimerThemeOption(
            id = "led",
            name = "Red LED Alarm Clock",
            subtitle = "Brushed metal + red LEDs",
            isRetro = true,
            swatches = listOf(Color(0xFF101012), Color(0xFFFF3B30), Color(0xFF141416)),
            backgroundTop = Color(0xFF101012),
        ),
        TimerThemeOption(
            id = "win95",
            name = "Windows 95 PC",
            subtitle = "Teal desktop, gray panels",
            isRetro = true,
            swatches = listOf(Color(0xFF008080), Color(0xFFC0C0C0), Color(0xFF000080)),
            backgroundTop = Color(0xFF008080),
        ),
        TimerThemeOption(
            id = "vapor",
            name = "Vaporwave '86",
            subtitle = "Neon pink + cyan grid",
            isRetro = true,
            swatches = listOf(Color(0xFF140A2E), Color(0xFFFF71CE), Color(0xFF01CDFE)),
            backgroundTop = Color(0xFF140A2E),
        ),
        TimerThemeOption(
            id = "blueprint",
            name = "Blueprint Drafting",
            subtitle = "White linework on cobalt",
            isRetro = true,
            swatches = listOf(Color(0xFF0D3B66), Color(0xFFEAF4FF), Color(0xFF7DD3FC)),
            backgroundTop = Color(0xFF0D3B66),
        ),
        TimerThemeOption(
            id = "wood",
            name = "1970s Woodgrain Hi-Fi",
            subtitle = "Walnut, cream, burnt orange",
            isRetro = true,
            swatches = listOf(Color(0xFF3B2417), Color(0xFFEADBBD), Color(0xFFD96C2B)),
            backgroundTop = Color(0xFF3B2417),
        ),
        TimerThemeOption(
            id = "paper",
            name = "Vintage Ledger 1948",
            subtitle = "Ruled paper, serif, ink stamp",
            isRetro = true,
            swatches = listOf(Color(0xFFEFE4C8), Color(0xFF24201A), Color(0xFF2F5D50)),
            backgroundTop = Color(0xFFEFE4C8),
        ),
    )

    val all: List<TimerThemeOption> = listOf(classic) + retroOptions

    fun byId(id: String): TimerThemeOption =
        if (id == CLASSIC_ID) classic else retroOptions.firstOrNull { it.id == id } ?: classic

    fun isRetro(id: String): Boolean = retroOptions.any { it.id == id }

    fun usesLightSystemBars(id: String): Boolean =
        id == "sage" || id == "gameboy" || id == "paper"
}
