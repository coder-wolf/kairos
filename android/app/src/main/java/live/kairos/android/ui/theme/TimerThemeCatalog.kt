package live.kairos.android.ui.theme

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import live.kairos.android.ui.screens.styledThemeMetas

data class TimerAccentColor(
    val name: String,
    val hex: String,
)

data class TimerThemeCategory(
    val id: String,
    val name: String,
    val description: String,
)

data class TimerThemeOption(
    val id: String,
    val name: String,
    val subtitle: String,
    val categoryId: String,
    val isStyled: Boolean,
    val swatches: List<Color>,
    val backgroundTop: Color,
    val lightStatusBars: Boolean,
    val lightBottomNav: Boolean,
    val palette: KairosPalette,
)

object TimerThemeCatalog {
    const val CLASSIC_ID = "classic"
    const val DEFAULT_ID = CLASSIC_ID
    const val DEFAULT_ACCENT_HEX = "#5B8CFF"

    val accentColors = listOf(
        TimerAccentColor("Cobalt", "#5B8CFF"),
        TimerAccentColor("Indigo", "#7C8CFF"),
        TimerAccentColor("Lavender", "#A78BFA"),
        TimerAccentColor("Orchid", "#C084FC"),
        TimerAccentColor("Rose", "#F472B6"),
        TimerAccentColor("Blush", "#FDA4AF"),
        TimerAccentColor("Glacier", "#6FD6FF"),
        TimerAccentColor("Sky", "#38BDF8"),
        TimerAccentColor("Ocean", "#0EA5E9"),
        TimerAccentColor("Teal", "#2DD4BF"),
        TimerAccentColor("Emerald", "#34D399"),
        TimerAccentColor("Mint", "#86EFAC"),
        TimerAccentColor("Lime", "#A3E635"),
        TimerAccentColor("Gold", "#EAB308"),
        TimerAccentColor("Amber", "#F2C15C"),
        TimerAccentColor("Tangerine", "#F48562"),
        TimerAccentColor("Coral", "#FB7185"),
        TimerAccentColor("Crimson", "#E11D48"),
        TimerAccentColor("Tomato", "#E8623C"),
        TimerAccentColor("Forest", "#22C55E"),
        TimerAccentColor("Slate", "#94A3B8"),
        TimerAccentColor("Sand", "#D6C7A1"),
        TimerAccentColor("Pearl", "#E2E8F0"),
        TimerAccentColor("Violet", "#8B5CF6"),
    )

    fun accentName(hex: String): String =
        accentColors.firstOrNull { it.hex.equals(hex, ignoreCase = true) }?.name ?: "Custom"

    fun isPaid(themeId: String): Boolean = isStyled(themeId)

    val categories = listOf(
        TimerThemeCategory(
            id = "classic",
            name = "Classic",
            description = "Standard Timer layout with your own accent color.",
        ),
        TimerThemeCategory(
            id = "retro",
            name = "Retro",
            description = "Full-screen vintage hardware, CRT, LCD and print eras.",
        ),
        TimerThemeCategory(
            id = "minimal",
            name = "Minimal",
            description = "Quiet, high-contrast monochrome with almost no color.",
        ),
        TimerThemeCategory(
            id = "nature",
            name = "Nature",
            description = "Pressed botanicals, rainforest rain and zen sand.",
        ),
        TimerThemeCategory(
            id = "glass",
            name = "Glass / Aurora",
            description = "Prism, frost and obsidian liquid glass.",
        ),
        TimerThemeCategory(
            id = "neon",
            name = "Neon / Cyberpunk",
            description = "Dark backgrounds with sharp electric accents.",
        ),
        TimerThemeCategory(
            id = "scifi",
            name = "Sci-Fi HUD",
            description = "Instrument panels, telemetry and futuristic labels.",
        ),
        TimerThemeCategory(
            id = "tactile",
            name = "Tactile",
            description = "Physical-feeling metal, leather and vintage plastic.",
        ),
        TimerThemeCategory(
            id = "print",
            name = "Paper / Print",
            description = "Editorial layouts, serif type and ink-on-paper texture.",
        ),
        TimerThemeCategory(
            id = "terminal",
            name = "Terminal",
            description = "Developer prompts, monospaced labels and code textures.",
        ),
        TimerThemeCategory(
            id = "contrast",
            name = "High Contrast",
            description = "Bold contrast and thick accessible borders.",
        ),
        TimerThemeCategory(
            id = "seasonal",
            name = "Seasonal",
            description = "Illustrated packs with snowflakes, leaves and blossoms.",
        ),
    )

    val classic = TimerThemeOption(
        id = CLASSIC_ID,
        name = "Classic colored",
        subtitle = "Custom accent color",
        categoryId = "classic",
        isStyled = false,
        swatches = listOf(KairosColors.Cobalt, KairosColors.CobaltBright, KairosColors.CobaltDeep),
        backgroundTop = KairosColors.Bg,
        lightStatusBars = false,
        lightBottomNav = false,
        palette = KairosPalettes.classic(DEFAULT_ACCENT_HEX),
    )

    private val styledOptions: List<TimerThemeOption> = styledThemeMetas().map { meta ->
        TimerThemeOption(
            id = meta.id,
            name = meta.name,
            subtitle = meta.subtitle,
            categoryId = meta.categoryId,
            isStyled = true,
            swatches = meta.swatches,
            backgroundTop = meta.backgroundTop,
            lightStatusBars = meta.lightStatusBars,
            lightBottomNav = meta.lightBottomNav,
            palette = meta.palette,
        )
    }

    val all: List<TimerThemeOption> = listOf(classic) + styledOptions

    fun categoryById(id: String): TimerThemeCategory =
        categories.firstOrNull { it.id == id } ?: categories.first()

    fun optionsForCategory(categoryId: String): List<TimerThemeOption> =
        if (categoryId == CLASSIC_ID) listOf(classic) else styledOptions.filter { it.categoryId == categoryId }

    fun byId(id: String): TimerThemeOption =
        if (id == CLASSIC_ID) classic else styledOptions.firstOrNull { it.id == id } ?: classic

    fun isStyled(id: String): Boolean = id != CLASSIC_ID && styledOptions.any { it.id == id }

    fun usesLightSystemBars(id: String): Boolean =
        all.firstOrNull { it.id == id }?.lightStatusBars == true

    fun usesLightBottomNav(id: String): Boolean =
        all.firstOrNull { it.id == id }?.lightBottomNav == true

    fun appPalette(themeId: String, accentHex: String): KairosPalette =
        if (isStyled(themeId)) byId(themeId).palette else KairosPalettes.classic(accentHex)

    /** Readable dark app chrome for non-timer pages, tinted by the active theme accent. */
    fun appChromePalette(themeId: String, accentHex: String): KairosPalette {
        if (!isStyled(themeId)) return KairosPalettes.classic(accentHex)
        val option = byId(themeId)
        val rawAccent = option.palette.accent
        val channels = listOf(rawAccent.red, rawAccent.green, rawAccent.blue)
        val chroma = (channels.maxOrNull() ?: 0f) - (channels.minOrNull() ?: 0f)
        val accent = if (
            rawAccent.luminance() < 0.12f &&
            chroma < 0.10f &&
            option.backgroundTop.luminance() > 0.35f
        ) {
            option.backgroundTop
        } else {
            rawAccent
        }
        return KairosPalettes.calm(accent)
    }
}
