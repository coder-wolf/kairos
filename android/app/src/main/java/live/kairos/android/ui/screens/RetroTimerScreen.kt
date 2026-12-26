package live.kairos.android.ui.screens

import android.view.HapticFeedbackConstants
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import live.kairos.android.data.*
import live.kairos.android.ui.UiState
import live.kairos.android.ui.components.TimeStepperDialog
import live.kairos.android.ui.theme.KairosColors
import live.kairos.android.ui.theme.KairosPalette
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.sin

internal enum class RetroPattern {
    LCD_GRID, GAMEBOY_DOTS, CRT_SCAN, WIN95_DESKTOP, VAPOR_GRID,
    BLUEPRINT, WOODGRAIN, PAPER, LED_METAL,
    NONE, ORGANIC, AURORA, NEON_CIRCUIT, HUD, LEATHER, HALFTONE,
    CODE_LINES, SNOW, LEAVES, BLOSSOM,
    BOTANICAL, RAINFOREST_RAIN, ZEN_GARDEN, PRISM_RAYS, FROST_CRYSTALS, OBSIDIAN_SHEEN
}

internal enum class RetroDigitStyle { SEGMENTED, GLOW, TEXT, FLIP }

internal enum class RetroDialStyle { SEGMENTED, GLOW, OSC, LED, VAPOR, BLUEPRINT }

internal data class RetroStyle(
    val id: String,
    val name: String,
    val categoryId: String = "retro",
    val brandTitle: String = "KAIROS",
    val brandSubtitle: String,
    val catalogSubtitle: String = brandSubtitle,
    val bgTop: Color,
    val bgBottom: Color,
    val panelTop: Color,
    val panelBottom: Color,
    val inset: Color,
    val ink: Color,
    val inkSoft: Color,
    val bgInk: Color = ink,
    val bgInkSoft: Color = inkSoft,
    val accent: Color,
    val accentAlt: Color,
    val accentInk: Color,
    val border: Color,
    val borderWidth: Dp,
    val cornerRadius: Dp,
    val shadowOffset: Dp,
    val hardShadow: Color,
    val pattern: RetroPattern,
    val titleFont: FontFamily,
    val labelFont: FontFamily,
    val digitStyle: RetroDigitStyle,
    val dialStyle: RetroDialStyle,
    val glowColor: Color? = null,
    val headerBand: Color? = null,
    val headerBandInk: Color? = null,
    val headerLeft: String = "STOPWATCH",
    val headerMid: String = "QUARTZ",
    val headerRight: String = "60 MIN",
    val modeTimer: String = "TIMER",
    val modePomo: String = "POMO",
    val editLabel: String = "EDIT TIME",
    val workingLabel: String = "WORKING ON",
    val projectLabel: String = "PROJECT",
    val startLabel: String = "START TIMER",
    val resumeLabel: String = "RESUME",
    val pauseLabel: String = "PAUSE",
    val statusReady: String = "READY TO START",
    val statusRunning: String = "TRACKING NOW",
    val statusPaused: String = "PAUSED",
    val uppercaseProject: Boolean = true,
    val titleSpacing: Float = 1.4f,
    val brandSpacing: Float = 2.4f,
    val labelSpacing: Float = 1.2f,
    val timerFont: FontFamily = FontFamily.SansSerif,
    val timerWeight: FontWeight = FontWeight.Black,
    val timerItalic: Boolean = false,
    val timerSpacing: Float = -1.5f,
)

private val SageLcd = RetroStyle(
    id = "sage",
    name = "Sage LCD '83",
    brandSubtitle = "CHRONO · LCD",
    bgTop = Color(0xFFD0D7C2),
    bgBottom = Color(0xFFBCC7AD),
    panelTop = Color(0xFFDDE2D0),
    panelBottom = Color(0xFFCDD5C0),
    inset = Color(0xFFE6E9DC),
    ink = Color(0xFF182019),
    inkSoft = Color(0xFF4B584C),
    accent = Color(0xFF182019),
    accentAlt = Color(0xFF4B584C),
    accentInk = Color(0xFFDDE2D0),
    border = Color(0xFF182019),
    borderWidth = 2.5.dp,
    cornerRadius = 16.dp,
    shadowOffset = 5.dp,
    hardShadow = Color(0x66101811),
    pattern = RetroPattern.LCD_GRID,
    titleFont = FontFamily.Monospace,
    labelFont = FontFamily.Monospace,
    digitStyle = RetroDigitStyle.SEGMENTED,
    dialStyle = RetroDialStyle.SEGMENTED,
)

private val GameBoyDmg = RetroStyle(
    id = "gameboy",
    name = "Game Boy DMG",
    brandSubtitle = "DOT MATRIX · 4 SHADE",
    bgTop = Color(0xFFC0CF78),
    bgBottom = Color(0xFFA3B55A),
    panelTop = Color(0xFF9BBC0F),
    panelBottom = Color(0xFF86A70B),
    inset = Color(0xFFC6D86A),
    ink = Color(0xFF0F380F),
    inkSoft = Color(0xFF306230),
    accent = Color(0xFF0F380F),
    accentAlt = Color(0xFF306230),
    accentInk = Color(0xFFC6D86A),
    border = Color(0xFF0F380F),
    borderWidth = 3.4.dp,
    cornerRadius = 4.dp,
    shadowOffset = 5.dp,
    hardShadow = Color(0x660F380F),
    pattern = RetroPattern.GAMEBOY_DOTS,
    titleFont = FontFamily.Monospace,
    labelFont = FontFamily.Monospace,
    digitStyle = RetroDigitStyle.SEGMENTED,
    dialStyle = RetroDialStyle.SEGMENTED,
    headerLeft = "DOT MATRIX",
    headerMid = "DMG-01",
    headerRight = "60 MIN",
)

private val AmberCrt = RetroStyle(
    id = "amber",
    name = "Amber CRT Terminal",
    brandSubtitle = "TERMINAL · P3 PHOSPHOR",
    bgTop = Color(0xFF0A0703),
    bgBottom = Color(0xFF140C04),
    panelTop = Color(0xFF140C04),
    panelBottom = Color(0xFF0C0802),
    inset = Color(0xFF1A1004),
    ink = Color(0xFFFFB000),
    inkSoft = Color(0xFFC88800),
    accent = Color(0xFFFFB000),
    accentAlt = Color(0xFFFFD166),
    accentInk = Color(0xFF140C04),
    border = Color(0xFFFFB000),
    borderWidth = 1.6.dp,
    cornerRadius = 2.dp,
    shadowOffset = 0.dp,
    hardShadow = Color.Transparent,
    pattern = RetroPattern.CRT_SCAN,
    titleFont = FontFamily.Monospace,
    labelFont = FontFamily.Monospace,
    digitStyle = RetroDigitStyle.GLOW,
    dialStyle = RetroDialStyle.GLOW,
    glowColor = Color(0xFFFFB000),
    headerLeft = "> STOPWATCH",
    headerMid = "TAPE 01",
    headerRight = "60 MIN",
    editLabel = "> EDIT TIME",
    workingLabel = "> WORKING ON",
    projectLabel = "MOUNT",
)

private val GreenCrt = RetroStyle(
    id = "green",
    name = "Green Phosphor CRT",
    brandSubtitle = "PHOSPHOR P31 · OSC",
    bgTop = Color(0xFF010A04),
    bgBottom = Color(0xFF031409),
    panelTop = Color(0xFF04170B),
    panelBottom = Color(0xFF020D05),
    inset = Color(0xFF041B0C),
    ink = Color(0xFF4DFF78),
    inkSoft = Color(0xFF2AA34B),
    accent = Color(0xFF4DFF78),
    accentAlt = Color(0xFFB6FFCA),
    accentInk = Color(0xFF021008),
    border = Color(0xFF3BFF68),
    borderWidth = 1.6.dp,
    cornerRadius = 2.dp,
    shadowOffset = 2.dp,
    hardShadow = Color(0x553BFF68),
    pattern = RetroPattern.CRT_SCAN,
    titleFont = FontFamily.Monospace,
    labelFont = FontFamily.Monospace,
    digitStyle = RetroDigitStyle.GLOW,
    dialStyle = RetroDialStyle.OSC,
    glowColor = Color(0xFF3DFF6E),
    headerLeft = "CH1 STOPWATCH",
    headerMid = "OSC",
    headerRight = "60 MIN",
    modeTimer = "TIMER",
    modePomo = "POMO",
)

private val RedLed = RetroStyle(
    id = "led",
    name = "Red LED Alarm Clock",
    brandSubtitle = "LED · 24H QUARTZ",
    bgTop = Color(0xFF101012),
    bgBottom = Color(0xFF19191C),
    panelTop = Color(0xFF141416),
    panelBottom = Color(0xFF09090B),
    inset = Color(0xFF180606),
    ink = Color(0xFFFF3B30),
    inkSoft = Color(0xFFA82019),
    accent = Color(0xFFFF3B30),
    accentAlt = Color(0xFFFF8A7F),
    accentInk = Color(0xFF170505),
    border = Color(0xFF5A201C),
    borderWidth = 1.8.dp,
    cornerRadius = 10.dp,
    shadowOffset = 0.dp,
    hardShadow = Color.Transparent,
    pattern = RetroPattern.LED_METAL,
    titleFont = FontFamily.Monospace,
    labelFont = FontFamily.Monospace,
    digitStyle = RetroDigitStyle.GLOW,
    dialStyle = RetroDialStyle.LED,
    glowColor = Color(0xFFFF2D20),
    headerLeft = "ALARM",
    headerMid = "24H",
    headerRight = "60 MIN",
    workingLabel = "WORKING ON",
)

private val Win95Pc = RetroStyle(
    id = "win95",
    name = "Windows 95 PC",
    brandTitle = "KAIROS",
    brandSubtitle = "KAIROS.EXE · 32-BIT",
    bgTop = Color(0xFF008080),
    bgBottom = Color(0xFF006F6F),
    panelTop = Color(0xFFC0C0C0),
    panelBottom = Color(0xFFB4B4B4),
    inset = Color(0xFFFFFFFF),
    ink = Color(0xFF000000),
    inkSoft = Color(0xFF404040),
    bgInk = Color(0xFFFFFFFF),
    bgInkSoft = Color(0xFFC8F0F0),
    accent = Color(0xFF000080),
    accentAlt = Color(0xFF1084D0),
    accentInk = Color(0xFFFFFFFF),
    border = Color(0xFF1B1B1B),
    borderWidth = 2.2.dp,
    cornerRadius = 2.dp,
    shadowOffset = 4.dp,
    hardShadow = Color(0x55000000),
    pattern = RetroPattern.WIN95_DESKTOP,
    titleFont = FontFamily.SansSerif,
    labelFont = FontFamily.SansSerif,
    digitStyle = RetroDigitStyle.SEGMENTED,
    dialStyle = RetroDialStyle.SEGMENTED,
    headerBand = Color(0xFF000080),
    headerBandInk = Color(0xFFFFFFFF),
    headerLeft = "Timer - Kairos",
    headerMid = "KAIROS.EXE",
    headerRight = "60 MIN",
    modeTimer = "Timer",
    modePomo = "Pomo",
    editLabel = "Edit time",
    workingLabel = "Working on",
    projectLabel = "Project",
    startLabel = "Start timer",
    resumeLabel = "Resume",
    pauseLabel = "Pause",
    statusReady = "Ready to start",
    statusRunning = "Tracking now",
    statusPaused = "Paused",
    uppercaseProject = false,
    titleSpacing = 0.6f,
    brandSpacing = 0.8f,
    labelSpacing = 0.2f,
)

private val Vaporwave = RetroStyle(
    id = "vapor",
    name = "Vaporwave '86",
    brandSubtitle = "OUTRUN · 1986",
    bgTop = Color(0xFF140A2E),
    bgBottom = Color(0xFF2B0D3E),
    panelTop = Color(0xFF24104A),
    panelBottom = Color(0xFF13082B),
    inset = Color(0xFF0E0622),
    ink = Color(0xFFFFE8FF),
    inkSoft = Color(0xFFC084FC),
    accent = Color(0xFFFF71CE),
    accentAlt = Color(0xFF01CDFE),
    accentInk = Color(0xFF140A2E),
    border = Color(0xFFFF71CE),
    borderWidth = 2.2.dp,
    cornerRadius = 12.dp,
    shadowOffset = 4.dp,
    hardShadow = Color(0x8801CDFE),
    pattern = RetroPattern.VAPOR_GRID,
    titleFont = FontFamily.SansSerif,
    labelFont = FontFamily.Monospace,
    digitStyle = RetroDigitStyle.GLOW,
    dialStyle = RetroDialStyle.VAPOR,
    glowColor = Color(0xFFFF71CE),
    headerLeft = "SYNTHWAVE",
    headerMid = "STEREO",
    headerRight = "60 MIN",
    titleSpacing = 2.2f,
    brandSpacing = 3.0f,
    labelSpacing = 1.4f,
)

private val Blueprint = RetroStyle(
    id = "blueprint",
    name = "Blueprint Drafting",
    brandSubtitle = "DWG NO. 042 · REV A",
    bgTop = Color(0xFF0D3B66),
    bgBottom = Color(0xFF0A2E52),
    panelTop = Color(0xFF124A84),
    panelBottom = Color(0xFF0C3D70),
    inset = Color(0xFF0B3563),
    ink = Color(0xFFEAF4FF),
    inkSoft = Color(0xFFA9CCF0),
    accent = Color(0xFF7DD3FC),
    accentAlt = Color(0xFFBFE3FF),
    accentInk = Color(0xFF0A2E52),
    border = Color(0xFFCFE8FF),
    borderWidth = 1.8.dp,
    cornerRadius = 2.dp,
    shadowOffset = 0.dp,
    hardShadow = Color.Transparent,
    pattern = RetroPattern.BLUEPRINT,
    titleFont = FontFamily.SansSerif,
    labelFont = FontFamily.Monospace,
    digitStyle = RetroDigitStyle.SEGMENTED,
    dialStyle = RetroDialStyle.BLUEPRINT,
    headerLeft = "FIG. 1 — STOPWATCH",
    headerMid = "SCALE 1:1",
    headerRight = "60 MIN",
    labelSpacing = 1.4f,
)

private val Woodgrain = RetroStyle(
    id = "wood",
    name = "1970s Woodgrain Hi-Fi",
    brandSubtitle = "MODEL 707 · HI-FI",
    bgTop = Color(0xFF3B2417),
    bgBottom = Color(0xFF26150D),
    panelTop = Color(0xFFEADBBD),
    panelBottom = Color(0xFFDCC6A0),
    inset = Color(0xFFF4E8CF),
    ink = Color(0xFF2A1A10),
    inkSoft = Color(0xFF7A5A3C),
    bgInk = Color(0xFFF4E8CF),
    bgInkSoft = Color(0xFFD9B98C),
    accent = Color(0xFFD96C2B),
    accentAlt = Color(0xFFB5521E),
    accentInk = Color(0xFFFFF4DE),
    border = Color(0xFF3B2417),
    borderWidth = 3.dp,
    cornerRadius = 16.dp,
    shadowOffset = 5.dp,
    hardShadow = Color(0x880B0603),
    pattern = RetroPattern.WOODGRAIN,
    titleFont = FontFamily.SansSerif,
    labelFont = FontFamily.SansSerif,
    digitStyle = RetroDigitStyle.FLIP,
    dialStyle = RetroDialStyle.SEGMENTED,
    headerLeft = "TUNER",
    headerMid = "STEREO",
    headerRight = "60 MIN",
    titleSpacing = 1.2f,
    brandSpacing = 2.0f,
    labelSpacing = 0.9f,
)

private val PaperLedger = RetroStyle(
    id = "paper",
    name = "Vintage Ledger 1948",
    brandSubtitle = "LEDGER NO. 42 · 1948",
    bgTop = Color(0xFFEFE4C8),
    bgBottom = Color(0xFFE3D4B3),
    panelTop = Color(0xFFF8F0DD),
    panelBottom = Color(0xFFF1E6CC),
    inset = Color(0xFFFCF7E8),
    ink = Color(0xFF24201A),
    inkSoft = Color(0xFF6B5D49),
    accent = Color(0xFF2F5D50),
    accentAlt = Color(0xFF355C7D),
    accentInk = Color(0xFFF8F0DD),
    border = Color(0xFF24201A),
    borderWidth = 2.dp,
    cornerRadius = 2.dp,
    shadowOffset = 3.dp,
    hardShadow = Color(0x3324201A),
    pattern = RetroPattern.PAPER,
    titleFont = FontFamily.Serif,
    labelFont = FontFamily.Monospace,
    digitStyle = RetroDigitStyle.TEXT,
    dialStyle = RetroDialStyle.SEGMENTED,
    headerLeft = "TIME RECORD",
    headerMid = "FOLIO 07",
    headerRight = "60 MIN",
    modeTimer = "TIMER",
    modePomo = "POMO",
    workingLabel = "WORKING ON",
    projectLabel = "ACCOUNT",
    titleSpacing = 0.8f,
    brandSpacing = 1.8f,
    labelSpacing = 1.1f,
)


private data class TimerDigitTypography(
    val font: FontFamily,
    val weight: FontWeight,
    val italic: Boolean = false,
    val spacing: Float = 0f,
)

private fun timerTypography(id: String): TimerDigitTypography = when (id) {
    "glass-prism" -> TimerDigitTypography(FontFamily.SansSerif, FontWeight.Normal, spacing = 0.4f)
    "glass-frost" -> TimerDigitTypography(FontFamily.SansSerif, FontWeight.Light, spacing = 0.7f)
    "glass-obsidian" -> TimerDigitTypography(FontFamily.SansSerif, FontWeight.Normal, spacing = 0.4f)
    "minimal-mono" -> TimerDigitTypography(FontFamily.Monospace, FontWeight.Light, spacing = 0f)
    "minimal-white" -> TimerDigitTypography(FontFamily.SansSerif, FontWeight.Light, spacing = 1.2f)
    "minimal-stone" -> TimerDigitTypography(FontFamily.Serif, FontWeight.Normal, spacing = 0f)
    "contrast-dark" -> TimerDigitTypography(FontFamily.Monospace, FontWeight.Black, spacing = -2f)
    "contrast-light" -> TimerDigitTypography(FontFamily.SansSerif, FontWeight.Black, spacing = -3f)
    "contrast-yellow" -> TimerDigitTypography(FontFamily.SansSerif, FontWeight.Black, spacing = -2f)
    "nature-botanical" -> TimerDigitTypography(FontFamily.Serif, FontWeight.Normal, spacing = 0.6f)
    "nature-rain" -> TimerDigitTypography(FontFamily.SansSerif, FontWeight.Light, spacing = 2.2f)
    "nature-zen" -> TimerDigitTypography(FontFamily.Serif, FontWeight.Medium, spacing = 0f)
    "season-winter" -> TimerDigitTypography(FontFamily.SansSerif, FontWeight.Light, spacing = 2.4f)
    "season-autumn" -> TimerDigitTypography(FontFamily.Serif, FontWeight.Bold, spacing = 0f)
    "season-spring" -> TimerDigitTypography(FontFamily.Serif, FontWeight.Normal, italic = true, spacing = 0.5f)
    "print-news" -> TimerDigitTypography(FontFamily.Serif, FontWeight.Black, spacing = -1f)
    "print-editorial" -> TimerDigitTypography(FontFamily.Serif, FontWeight.Bold, italic = true, spacing = -0.5f)
    "print-riso" -> TimerDigitTypography(FontFamily.Monospace, FontWeight.Black, spacing = 0.5f)
    "terminal-nord" -> TimerDigitTypography(FontFamily.Monospace, FontWeight.Medium, spacing = 1f)
    "terminal-tokyo" -> TimerDigitTypography(FontFamily.Monospace, FontWeight.Black, spacing = 1f)
    "terminal-mono" -> TimerDigitTypography(FontFamily.Monospace, FontWeight.Bold, spacing = 0f)
    "neon-pink" -> TimerDigitTypography(FontFamily.Monospace, FontWeight.Black, spacing = 2f)
    "neon-lime" -> TimerDigitTypography(FontFamily.Monospace, FontWeight.Black, spacing = 1f)
    "neon-ultraviolet" -> TimerDigitTypography(FontFamily.Monospace, FontWeight.Black, spacing = 2f)
    "tactile-metal" -> TimerDigitTypography(FontFamily.SansSerif, FontWeight.ExtraBold, spacing = 0f)
    "tactile-leather" -> TimerDigitTypography(FontFamily.Serif, FontWeight.Bold, spacing = 0f)
    "tactile-cream" -> TimerDigitTypography(FontFamily.SansSerif, FontWeight.Black, spacing = 0f)
    else -> TimerDigitTypography(FontFamily.SansSerif, FontWeight.Black, spacing = -1.5f)
}

private fun styledTheme(
    id: String,
    name: String,
    categoryId: String,
    subtitle: String,
    bgTop: Color,
    bgBottom: Color,
    panelTop: Color,
    panelBottom: Color,
    inset: Color,
    ink: Color,
    inkSoft: Color,
    accent: Color,
    accentAlt: Color,
    accentInk: Color,
    border: Color,
    pattern: RetroPattern,
    borderWidth: Dp = 2.dp,
    cornerRadius: Dp = 14.dp,
    shadowOffset: Dp = 0.dp,
    hardShadow: Color = Color.Transparent,
    titleFont: FontFamily = FontFamily.SansSerif,
    labelFont: FontFamily = FontFamily.SansSerif,
    digitStyle: RetroDigitStyle = RetroDigitStyle.TEXT,
    dialStyle: RetroDialStyle = RetroDialStyle.SEGMENTED,
    glowColor: Color? = null,
    headerBand: Color? = null,
    headerBandInk: Color? = null,
    brandSubtitle: String = "STYLED TIMER",
    headerLeft: String = "STOPWATCH",
    headerMid: String = "QUARTZ",
    headerRight: String = "60 MIN",
    modeTimer: String = "TIMER",
    modePomo: String = "POMO",
    editLabel: String = "EDIT TIME",
    workingLabel: String = "WORKING ON",
    projectLabel: String = "PROJECT",
    startLabel: String = "START TIMER",
    resumeLabel: String = "RESUME",
    pauseLabel: String = "PAUSE",
    bgInk: Color = ink,
    bgInkSoft: Color = inkSoft,
    uppercaseProject: Boolean = true,
    titleSpacing: Float = 1.4f,
    brandSpacing: Float = 2.4f,
    labelSpacing: Float = 1.2f,
    statusReady: String = "READY TO START",
    statusRunning: String = "TRACKING NOW",
    statusPaused: String = "PAUSED",
): RetroStyle = RetroStyle(
    id = id,
    name = name,
    categoryId = categoryId,
    brandSubtitle = brandSubtitle,
    catalogSubtitle = subtitle,
    bgTop = bgTop,
    bgBottom = bgBottom,
    panelTop = panelTop,
    panelBottom = panelBottom,
    inset = inset,
    ink = ink,
    inkSoft = inkSoft,
    bgInk = bgInk,
    bgInkSoft = bgInkSoft,
    accent = accent,
    accentAlt = accentAlt,
    accentInk = accentInk,
    border = border,
    borderWidth = borderWidth,
    cornerRadius = cornerRadius,
    shadowOffset = shadowOffset,
    hardShadow = hardShadow,
    pattern = pattern,
    titleFont = titleFont,
    labelFont = labelFont,
    digitStyle = digitStyle,
    dialStyle = dialStyle,
    glowColor = glowColor,
    headerBand = headerBand,
    headerBandInk = headerBandInk,
    headerLeft = headerLeft,
    headerMid = headerMid,
    headerRight = headerRight,
    modeTimer = modeTimer,
    modePomo = modePomo,
    editLabel = editLabel,
    workingLabel = workingLabel,
    projectLabel = projectLabel,
    startLabel = startLabel,
    resumeLabel = resumeLabel,
    pauseLabel = pauseLabel,
    statusReady = statusReady,
    statusRunning = statusRunning,
    statusPaused = statusPaused,
    uppercaseProject = uppercaseProject,
    titleSpacing = titleSpacing,
    brandSpacing = brandSpacing,
    labelSpacing = labelSpacing,
    timerFont = timerTypography(id).font,
    timerWeight = timerTypography(id).weight,
    timerItalic = timerTypography(id).italic,
    timerSpacing = timerTypography(id).spacing,
)

private val extraStyledThemes = listOf(
    // Minimal / monochrome
    styledTheme(
        id = "minimal-mono", name = "Mono Ink", categoryId = "minimal",
        subtitle = "Pure black & white", brandSubtitle = "MINIMAL",
        bgTop = Color(0xFF0A0A0A), bgBottom = Color(0xFF121212),
        panelTop = Color(0xFF161616), panelBottom = Color(0xFF101010), inset = Color(0xFF1D1D1D),
        ink = Color(0xFFF5F5F5), inkSoft = Color(0xFFA3A3A3),
        accent = Color(0xFFF5F5F5), accentAlt = Color(0xFFD4D4D4), accentInk = Color(0xFF0A0A0A),
        border = Color(0xFFE5E5E5), borderWidth = 1.6.dp, cornerRadius = 14.dp, pattern = RetroPattern.NONE,
        digitStyle = RetroDigitStyle.TEXT,
    ),
    styledTheme(
        id = "minimal-white", name = "Paper White", categoryId = "minimal",
        subtitle = "Quiet light monochrome", brandSubtitle = "MINIMAL",
        bgTop = Color(0xFFF7F7F5), bgBottom = Color(0xFFECECE8),
        panelTop = Color(0xFFFFFFFF), panelBottom = Color(0xFFF4F4F0), inset = Color(0xFFFFFFFF),
        ink = Color(0xFF111111), inkSoft = Color(0xFF666666),
        accent = Color(0xFF111111), accentAlt = Color(0xFF555555), accentInk = Color(0xFFFFFFFF),
        border = Color(0xFFD0D0CC), borderWidth = 1.2.dp, cornerRadius = 18.dp, pattern = RetroPattern.NONE,
        digitStyle = RetroDigitStyle.TEXT,
    ),
    styledTheme(
        id = "minimal-stone", name = "Warm Stone", categoryId = "minimal",
        subtitle = "Taupe & greige monochrome", brandSubtitle = "MINIMAL",
        bgTop = Color(0xFFEAE5DC), bgBottom = Color(0xFFDAD3C7),
        panelTop = Color(0xFFF4F0E8), panelBottom = Color(0xFFE8E1D5), inset = Color(0xFFFBF8F2),
        ink = Color(0xFF2C2925), inkSoft = Color(0xFF766F65),
        accent = Color(0xFF2C2925), accentAlt = Color(0xFF8A8072), accentInk = Color(0xFFF4F0E8),
        border = Color(0xFFC8C0B2), borderWidth = 1.2.dp, cornerRadius = 18.dp, pattern = RetroPattern.NONE,
        titleFont = FontFamily.Serif, digitStyle = RetroDigitStyle.TEXT,
    ),
    // Nature / organic
    styledTheme(
        id = "nature-botanical", name = "Pressed Botanical", categoryId = "nature",
        subtitle = "Herbarium paper & fern ink", brandSubtitle = "NATURE · BOTANICAL",
        bgTop = Color(0xFFEEF0E4), bgBottom = Color(0xFFDCE2CE),
        panelTop = Color(0xFFF9F7ED), panelBottom = Color(0xFFEDF0E0), inset = Color(0xFFFFFDF6),
        ink = Color(0xFF23331F), inkSoft = Color(0xFF65755A),
        accent = Color(0xFF4D7C3A), accentAlt = Color(0xFFC68B3C), accentInk = Color(0xFFFFFDF6),
        border = Color(0xFF6E8560), cornerRadius = 18.dp, shadowOffset = 3.dp, hardShadow = Color(0x336E8560),
        pattern = RetroPattern.BOTANICAL, titleFont = FontFamily.Serif, labelFont = FontFamily.Monospace,
        headerLeft = "HERBARIUM", headerMid = "SPECIMEN 07",
    ),
    styledTheme(
        id = "nature-rain", name = "Rainforest Rain", categoryId = "nature",
        subtitle = "Deep emerald & falling rain", brandSubtitle = "NATURE · RAIN",
        bgTop = Color(0xFF061713), bgBottom = Color(0xFF0B2620),
        panelTop = Color(0xFF0E322A), panelBottom = Color(0xFF0A241E), inset = Color(0xFF134038),
        ink = Color(0xFFE7FBF3), inkSoft = Color(0xFF8EC9B6),
        accent = Color(0xFF4BE0B0), accentAlt = Color(0xFF7FD8FF), accentInk = Color(0xFF04130F),
        border = Color(0xFF2A7B68), cornerRadius = 20.dp, shadowOffset = 3.dp, hardShadow = Color(0x66030D0A),
        pattern = RetroPattern.RAINFOREST_RAIN, headerLeft = "CANOPY", headerMid = "MONSOON",
    ),
    styledTheme(
        id = "nature-zen", name = "Zen Sand Garden", categoryId = "nature",
        subtitle = "Raked sand & moss stone", brandSubtitle = "NATURE · ZEN",
        bgTop = Color(0xFFE9DFC9), bgBottom = Color(0xFFD5C5A6),
        panelTop = Color(0xFFF4ECDB), panelBottom = Color(0xFFE6DAC3), inset = Color(0xFFFAF5E9),
        ink = Color(0xFF3B352B), inkSoft = Color(0xFF7D7463),
        accent = Color(0xFF6D8B58), accentAlt = Color(0xFFB08C5A), accentInk = Color(0xFFFAF5E9),
        border = Color(0xFF9B8F7C), cornerRadius = 22.dp, shadowOffset = 4.dp, hardShadow = Color(0x447D7463),
        pattern = RetroPattern.ZEN_GARDEN, titleFont = FontFamily.Serif, labelFont = FontFamily.Monospace,
        headerLeft = "ZEN GARDEN", headerMid = "RAKED SAND",
    ),
    // Glass / aurora
    styledTheme(
        id = "glass-prism", name = "Crystal Prism", categoryId = "glass",
        subtitle = "Pearl glass & prismatic light", brandSubtitle = "PRISM · CRYSTAL",
        bgTop = Color(0xFFEDF2FB), bgBottom = Color(0xFFD5E0F4),
        panelTop = Color(0xFFF8FAFF), panelBottom = Color(0xFFE8EFFA), inset = Color(0xFFFFFFFF),
        ink = Color(0xFF0F172A), inkSoft = Color(0xFF64748B),
        accent = Color(0xFF5B7CFA), accentAlt = Color(0xFF64B5FF), accentInk = Color(0xFFFFFFFF),
        border = Color(0xFFBCCBE6), borderWidth = 1.2.dp, cornerRadius = 18.dp,
        pattern = RetroPattern.NONE, headerLeft = "STOPWATCH",
    ),
    styledTheme(
        id = "glass-frost", name = "Frosted Ice", categoryId = "glass",
        subtitle = "Pale frost & ice crystals", brandSubtitle = "GLASS · FROST",
        bgTop = Color(0xFFEAF4FC), bgBottom = Color(0xFFD1E5F4),
        panelTop = Color(0xFFF8FCFF), panelBottom = Color(0xFFE1EEF8), inset = Color(0xFFFFFFFF),
        ink = Color(0xFF0E2A3C), inkSoft = Color(0xFF5E8098),
        accent = Color(0xFF2F9BDF), accentAlt = Color(0xFF7CC8F5), accentInk = Color(0xFFFFFFFF),
        border = Color(0xFFB3D2E4), borderWidth = 1.2.dp, cornerRadius = 18.dp,
        pattern = RetroPattern.NONE, headerLeft = "STOPWATCH",
    ),
    styledTheme(
        id = "glass-obsidian", name = "Obsidian Glass", categoryId = "glass",
        subtitle = "Black glass & petrol sheen", brandSubtitle = "OBSIDIAN · GLASS",
        bgTop = Color(0xFF05070D), bgBottom = Color(0xFF0C1220),
        panelTop = Color(0xFF131A2B), panelBottom = Color(0xFF0A101C), inset = Color(0xFF161E30),
        ink = Color(0xFFF5F8FF), inkSoft = Color(0xFF96A3BD),
        accent = Color(0xFF0A84FF), accentAlt = Color(0xFF64D2FF), accentInk = Color(0xFFFFFFFF),
        border = Color(0xFF3D4A66), borderWidth = 1.2.dp, cornerRadius = 18.dp,
        pattern = RetroPattern.NONE, headerLeft = "STOPWATCH",
    ),
    // Neon / cyberpunk
    styledTheme(
        id = "neon-pink", name = "Cyber Pink", categoryId = "neon",
        subtitle = "Hot pink + cyan circuitry", brandSubtitle = "CYBER · PINK",
        bgTop = Color(0xFF080311), bgBottom = Color(0xFF10051E),
        panelTop = Color(0xFF150A28), panelBottom = Color(0xFF0B0417), inset = Color(0xFF1B0B32),
        ink = Color(0xFFFCE7FF), inkSoft = Color(0xFFC084FC),
        accent = Color(0xFFFF2BD6), accentAlt = Color(0xFF00F0FF), accentInk = Color(0xFF12041F),
        border = Color(0xFFFF2BD6), borderWidth = 1.8.dp, cornerRadius = 8.dp, shadowOffset = 4.dp,
        hardShadow = Color(0x5500F0FF), pattern = RetroPattern.NEON_CIRCUIT,
        titleFont = FontFamily.Monospace, labelFont = FontFamily.Monospace,
        digitStyle = RetroDigitStyle.GLOW, dialStyle = RetroDialStyle.VAPOR, glowColor = Color(0xFFFF2BD6),
        headerLeft = "CYBER TIMER", headerMid = "NIGHT CITY",
    ),
    styledTheme(
        id = "neon-lime", name = "Acid Lime", categoryId = "neon",
        subtitle = "Acid lime + mint neon", brandSubtitle = "CYBER · LIME",
        bgTop = Color(0xFF0A0F0A), bgBottom = Color(0xFF0F1A0D),
        panelTop = Color(0xFF10200F), panelBottom = Color(0xFF0A1409), inset = Color(0xFF142611),
        ink = Color(0xFFF2FFE9), inkSoft = Color(0xFFA7E86B),
        accent = Color(0xFFB6FF3B), accentAlt = Color(0xFF00FFC8), accentInk = Color(0xFF071006),
        border = Color(0xFFB6FF3B), borderWidth = 1.8.dp, cornerRadius = 8.dp, shadowOffset = 4.dp,
        hardShadow = Color(0x5500FFC8), pattern = RetroPattern.NEON_CIRCUIT,
        titleFont = FontFamily.Monospace, labelFont = FontFamily.Monospace,
        digitStyle = RetroDigitStyle.GLOW, dialStyle = RetroDialStyle.VAPOR, glowColor = Color(0xFFB6FF3B),
        headerLeft = "CYBER TIMER", headerMid = "ACID GRID",
    ),
    styledTheme(
        id = "neon-ultraviolet", name = "Ultraviolet Circuit", categoryId = "neon",
        subtitle = "Purple + electric cyan", brandSubtitle = "CYBER · UV",
        bgTop = Color(0xFF0A0618), bgBottom = Color(0xFF160A2E),
        panelTop = Color(0xFF1B1038), panelBottom = Color(0xFF0E0822), inset = Color(0xFF221447),
        ink = Color(0xFFE8E2FF), inkSoft = Color(0xFFA78BFA),
        accent = Color(0xFF9D4DFF), accentAlt = Color(0xFF00E5FF), accentInk = Color(0xFF0B0618),
        border = Color(0xFF9D4DFF), borderWidth = 1.8.dp, cornerRadius = 8.dp, shadowOffset = 4.dp,
        hardShadow = Color(0x5500E5FF), pattern = RetroPattern.NEON_CIRCUIT,
        titleFont = FontFamily.Monospace, labelFont = FontFamily.Monospace,
        digitStyle = RetroDigitStyle.GLOW, dialStyle = RetroDialStyle.VAPOR, glowColor = Color(0xFF9D4DFF),
        headerLeft = "CYBER TIMER", headerMid = "NEON CORE",
    ),
    // Sci-fi HUD
    styledTheme(
        id = "scifi-orbital", name = "Orbital HUD", categoryId = "scifi",
        subtitle = "Cyan orbital telemetry", brandSubtitle = "ORBITAL · HUD",
        bgTop = Color(0xFF06121C), bgBottom = Color(0xFF0A1C2B),
        panelTop = Color(0xFF0B2233), panelBottom = Color(0xFF071926), inset = Color(0xFF061824),
        ink = Color(0xFFDDF7FF), inkSoft = Color(0xFF78B8D0),
        accent = Color(0xFF39D7FF), accentAlt = Color(0xFFB8FF5C), accentInk = Color(0xFF04101A),
        border = Color(0xFF2F9CC0), borderWidth = 1.5.dp, cornerRadius = 2.dp,
        pattern = RetroPattern.HUD, titleFont = FontFamily.Monospace, labelFont = FontFamily.Monospace,
        digitStyle = RetroDigitStyle.GLOW, dialStyle = RetroDialStyle.OSC, glowColor = Color(0xFF39D7FF),
        headerLeft = "SYS.01 TIMER", headerMid = "TELEMETRY",
    ),
    styledTheme(
        id = "scifi-mars", name = "Mars Telemetry", categoryId = "scifi",
        subtitle = "Rover orange telemetry", brandSubtitle = "MARS · TELEMETRY",
        bgTop = Color(0xFF160B08), bgBottom = Color(0xFF1F0F0A),
        panelTop = Color(0xFF2A1610), panelBottom = Color(0xFF1A0C08), inset = Color(0xFF22100B),
        ink = Color(0xFFFFE9D6), inkSoft = Color(0xFFD18C6A),
        accent = Color(0xFFFF8A3D), accentAlt = Color(0xFFFFD166), accentInk = Color(0xFF1B0905),
        border = Color(0xFFA54B1F), borderWidth = 1.5.dp, cornerRadius = 2.dp,
        pattern = RetroPattern.HUD, titleFont = FontFamily.Monospace, labelFont = FontFamily.Monospace,
        digitStyle = RetroDigitStyle.GLOW, dialStyle = RetroDialStyle.GLOW, glowColor = Color(0xFFFF8A3D),
        headerLeft = "ROVER TIMER", headerMid = "MARS-04",
    ),
    styledTheme(
        id = "scifi-holo", name = "Holo Mint HUD", categoryId = "scifi",
        subtitle = "Mint holographic readouts", brandSubtitle = "HOLO · MINT",
        bgTop = Color(0xFF04140F), bgBottom = Color(0xFF071F18),
        panelTop = Color(0xFF0A2A20), panelBottom = Color(0xFF051A14), inset = Color(0xFF061E17),
        ink = Color(0xFFE3FFF4), inkSoft = Color(0xFF7FCFB3),
        accent = Color(0xFF32FFB5), accentAlt = Color(0xFF7DD3FC), accentInk = Color(0xFF03120D),
        border = Color(0xFF1F8C6D), borderWidth = 1.5.dp, cornerRadius = 2.dp,
        pattern = RetroPattern.HUD, titleFont = FontFamily.Monospace, labelFont = FontFamily.Monospace,
        digitStyle = RetroDigitStyle.GLOW, dialStyle = RetroDialStyle.BLUEPRINT, glowColor = Color(0xFF32FFB5),
        headerLeft = "SYS.07 TIMER", headerMid = "HOLO FEED",
    ),
    // Tactile / skeuomorphic
    styledTheme(
        id = "tactile-metal", name = "Studio Metal", categoryId = "tactile",
        subtitle = "Brushed graphite metal", brandSubtitle = "STUDIO · METAL",
        bgTop = Color(0xFF1A1C1F), bgBottom = Color(0xFF111214),
        panelTop = Color(0xFF2A2D32), panelBottom = Color(0xFF1B1D21), inset = Color(0xFF34383F),
        ink = Color(0xFFF2F3F5), inkSoft = Color(0xFFA7ADB7),
        accent = Color(0xFFFF8A4C), accentAlt = Color(0xFFFFD0B0), accentInk = Color(0xFF171A1E),
        border = Color(0xFF0C0D0F), borderWidth = 3.dp, cornerRadius = 14.dp, shadowOffset = 5.dp,
        hardShadow = Color(0x99000000), pattern = RetroPattern.LED_METAL,
    ),
    styledTheme(
        id = "tactile-leather", name = "Walnut Leather", categoryId = "tactile",
        subtitle = "Leather grain & brass accents", brandSubtitle = "WALNUT · LEATHER",
        bgTop = Color(0xFF2A1A12), bgBottom = Color(0xFF1C110C),
        panelTop = Color(0xFF3B261A), panelBottom = Color(0xFF2B1A12), inset = Color(0xFF4A3122),
        ink = Color(0xFFF7EAD8), inkSoft = Color(0xFFD2B08A),
        accent = Color(0xFFE0A458), accentAlt = Color(0xFFF1D6A8), accentInk = Color(0xFF22130C),
        border = Color(0xFF120B07), borderWidth = 3.dp, cornerRadius = 16.dp, shadowOffset = 5.dp,
        hardShadow = Color(0x99000000), pattern = RetroPattern.LEATHER, titleFont = FontFamily.Serif,
    ),
    styledTheme(
        id = "tactile-cream", name = "Cream Plastic", categoryId = "tactile",
        subtitle = "Vintage beige plastic & flip digits", brandSubtitle = "CREAM · PLASTIC",
        bgTop = Color(0xFFE6D8BD), bgBottom = Color(0xFFD4C2A2),
        panelTop = Color(0xFFF5E9CF), panelBottom = Color(0xFFE4D4B5), inset = Color(0xFFFBF3E1),
        ink = Color(0xFF2B2118), inkSoft = Color(0xFF71604C),
        accent = Color(0xFFD45D3A), accentAlt = Color(0xFF8F3D26), accentInk = Color(0xFFFFF5E8),
        border = Color(0xFF5C4630), borderWidth = 3.dp, cornerRadius = 16.dp, shadowOffset = 5.dp,
        hardShadow = Color(0x660F0904), pattern = RetroPattern.GAMEBOY_DOTS, digitStyle = RetroDigitStyle.FLIP,
    ),
    // Paper / print
    styledTheme(
        id = "print-news", name = "Newsprint", categoryId = "print",
        subtitle = "Black ink on newsprint", brandSubtitle = "THE DAILY · PRINT",
        bgTop = Color(0xFFF1EEE6), bgBottom = Color(0xFFE4E0D5),
        panelTop = Color(0xFFFAF8F2), panelBottom = Color(0xFFF0EDE5), inset = Color(0xFFFFFFFF),
        ink = Color(0xFF141414), inkSoft = Color(0xFF5C5C5C),
        accent = Color(0xFF1F4D3A), accentAlt = Color(0xFF8A6A2F), accentInk = Color(0xFFFAF8F2),
        border = Color(0xFF141414), borderWidth = 2.dp, cornerRadius = 0.dp,
        pattern = RetroPattern.HALFTONE, titleFont = FontFamily.Serif, labelFont = FontFamily.Monospace,
        headerLeft = "TIME RECORD", headerMid = "VOL. 01",
    ),
    styledTheme(
        id = "print-editorial", name = "Editorial Blue", categoryId = "print",
        subtitle = "Cream paper, navy ink, mustard", brandSubtitle = "EDITORIAL · BLUE",
        bgTop = Color(0xFFF2EBDD), bgBottom = Color(0xFFE2D6C0),
        panelTop = Color(0xFFFBF6EC), panelBottom = Color(0xFFF1E7D4), inset = Color(0xFFFFFDF8),
        ink = Color(0xFF17202A), inkSoft = Color(0xFF5C6773),
        accent = Color(0xFF1D4E89), accentAlt = Color(0xFFC9A227), accentInk = Color(0xFFFBF6EC),
        border = Color(0xFF17202A), borderWidth = 2.dp, cornerRadius = 0.dp,
        pattern = RetroPattern.PAPER, titleFont = FontFamily.Serif,
        headerLeft = "FOCUS DESK", headerMid = "ISSUE 04",
    ),
    styledTheme(
        id = "print-riso", name = "Risograph Mint", categoryId = "print",
        subtitle = "Mint paper & teal halftone", brandSubtitle = "RISO · MINT",
        bgTop = Color(0xFFDCEBE1), bgBottom = Color(0xFFC7DDD0),
        panelTop = Color(0xFFEAF5EE), panelBottom = Color(0xFFD6E9DD), inset = Color(0xFFF7FCF9),
        ink = Color(0xFF13382B), inkSoft = Color(0xFF4F7466),
        accent = Color(0xFF0E7C66), accentAlt = Color(0xFFE0A82E), accentInk = Color(0xFFF7FCF9),
        border = Color(0xFF13382B), borderWidth = 2.2.dp, cornerRadius = 0.dp,
        pattern = RetroPattern.HALFTONE, labelFont = FontFamily.Monospace,
        headerLeft = "PRINT TIMER", headerMid = "RISO 02",
    ),
    // Terminal / developer
    styledTheme(
        id = "terminal-nord", name = "Nord Terminal", categoryId = "terminal",
        subtitle = "Cool gray-blue terminal", brandSubtitle = "NORD · TTY",
        bgTop = Color(0xFF242933), bgBottom = Color(0xFF1C212A),
        panelTop = Color(0xFF2E3440), panelBottom = Color(0xFF272C36), inset = Color(0xFF222831),
        ink = Color(0xFFECEFF4), inkSoft = Color(0xFF88A0B8),
        accent = Color(0xFF88C0D0), accentAlt = Color(0xFFA3BE8C), accentInk = Color(0xFF1B2129),
        border = Color(0xFF4C566A), borderWidth = 1.5.dp, cornerRadius = 4.dp, shadowOffset = 2.dp,
        hardShadow = Color(0x55000000), pattern = RetroPattern.CODE_LINES,
        titleFont = FontFamily.Monospace, labelFont = FontFamily.Monospace,
        digitStyle = RetroDigitStyle.SEGMENTED, headerLeft = "> timer --elapsed", headerMid = "TTY1",
        workingLabel = "> working_on", projectLabel = "repo", editLabel = "> edit_time",
    ),
    styledTheme(
        id = "terminal-tokyo", name = "Tokyo Night", categoryId = "terminal",
        subtitle = "Deep blue-violet terminal", brandSubtitle = "TOKYO · NIGHT",
        bgTop = Color(0xFF13141F), bgBottom = Color(0xFF0E0F19),
        panelTop = Color(0xFF1A1B26), panelBottom = Color(0xFF151621), inset = Color(0xFF1F2030),
        ink = Color(0xFFC0CAF5), inkSoft = Color(0xFF7AA2F7),
        accent = Color(0xFF7AA2F7), accentAlt = Color(0xFFBB9AF7), accentInk = Color(0xFF0E0F19),
        border = Color(0xFF3B4261), borderWidth = 1.5.dp, cornerRadius = 4.dp, shadowOffset = 2.dp,
        hardShadow = Color(0x55000000), pattern = RetroPattern.CODE_LINES,
        titleFont = FontFamily.Monospace, labelFont = FontFamily.Monospace,
        digitStyle = RetroDigitStyle.GLOW, dialStyle = RetroDialStyle.GLOW, glowColor = Color(0xFF7AA2F7),
        headerLeft = "> timer --focus", headerMid = "NODE 01",
        workingLabel = "> working_on", projectLabel = "branch", editLabel = "> edit_time",
    ),
    styledTheme(
        id = "terminal-mono", name = "Mono Terminal", categoryId = "terminal",
        subtitle = "Black & grey command line", brandSubtitle = "MONO · TERMINAL",
        bgTop = Color(0xFF0E0E0E), bgBottom = Color(0xFF151515),
        panelTop = Color(0xFF171717), panelBottom = Color(0xFF101010), inset = Color(0xFF1C1C1C),
        ink = Color(0xFFD4D4D4), inkSoft = Color(0xFF8A8A8A),
        accent = Color(0xFFFFFFFF), accentAlt = Color(0xFFA3A3A3), accentInk = Color(0xFF0A0A0A),
        border = Color(0xFF3F3F3F), borderWidth = 1.5.dp, cornerRadius = 2.dp,
        pattern = RetroPattern.CODE_LINES, titleFont = FontFamily.Monospace, labelFont = FontFamily.Monospace,
        headerLeft = "[kairos] timer", headerMid = "tty0",
        workingLabel = "[working_on]", projectLabel = "dir", editLabel = "[edit_time]",
    ),
    // High contrast / accessibility
    styledTheme(
        id = "contrast-dark", name = "High Contrast Dark", categoryId = "contrast",
        subtitle = "Black, white, bold yellow", brandSubtitle = "HIGH CONTRAST · DARK",
        bgTop = Color(0xFF000000), bgBottom = Color(0xFF000000),
        panelTop = Color(0xFF000000), panelBottom = Color(0xFF000000), inset = Color(0xFF000000),
        ink = Color(0xFFFFFFFF), inkSoft = Color(0xFFE0E0E0),
        accent = Color(0xFFFFE600), accentAlt = Color(0xFF00E5FF), accentInk = Color(0xFF000000),
        border = Color(0xFFFFFFFF), borderWidth = 4.dp, cornerRadius = 8.dp, pattern = RetroPattern.NONE,
        digitStyle = RetroDigitStyle.SEGMENTED, headerMid = "BOLD",
    ),
    styledTheme(
        id = "contrast-light", name = "High Contrast Light", categoryId = "contrast",
        subtitle = "White, black, bold blue", brandSubtitle = "HIGH CONTRAST · LIGHT",
        bgTop = Color(0xFFFFFFFF), bgBottom = Color(0xFFFFFFFF),
        panelTop = Color(0xFFFFFFFF), panelBottom = Color(0xFFFFFFFF), inset = Color(0xFFFFFFFF),
        ink = Color(0xFF000000), inkSoft = Color(0xFF1A1A1A),
        accent = Color(0xFF0047FF), accentAlt = Color(0xFF000000), accentInk = Color(0xFFFFFFFF),
        border = Color(0xFF000000), borderWidth = 4.dp, cornerRadius = 8.dp, pattern = RetroPattern.NONE,
        headerMid = "BOLD",
    ),
    styledTheme(
        id = "contrast-yellow", name = "Black on Yellow", categoryId = "contrast",
        subtitle = "Full yellow, black ink", brandSubtitle = "HIGH CONTRAST · YELLOW",
        bgTop = Color(0xFFFFE600), bgBottom = Color(0xFFFFE600),
        panelTop = Color(0xFFFFF06A), panelBottom = Color(0xFFFFE600), inset = Color(0xFFFFF9C4),
        ink = Color(0xFF000000), inkSoft = Color(0xFF1A1A1A),
        accent = Color(0xFF000000), accentAlt = Color(0xFF000000), accentInk = Color(0xFFFFE600),
        border = Color(0xFF000000), borderWidth = 4.dp, cornerRadius = 8.dp, pattern = RetroPattern.NONE,
        headerMid = "BOLD",
    ),
    // Seasonal / illustrated
    styledTheme(
        id = "season-winter", name = "Winter Frost", categoryId = "seasonal",
        subtitle = "Icy blue & snowflakes", brandSubtitle = "SEASON · WINTER",
        bgTop = Color(0xFFDCEAF4), bgBottom = Color(0xFFC6DCEB),
        panelTop = Color(0xFFEDF5FB), panelBottom = Color(0xFFD9E9F5), inset = Color(0xFFF9FCFF),
        ink = Color(0xFF1B3448), inkSoft = Color(0xFF5B7C95),
        accent = Color(0xFF2C7FB8), accentAlt = Color(0xFF9AD7F5), accentInk = Color(0xFFFFFFFF),
        border = Color(0xFF7FAFCB), cornerRadius = 16.dp, shadowOffset = 4.dp, hardShadow = Color(0x337FAFCB),
        pattern = RetroPattern.SNOW,
    ),
    styledTheme(
        id = "season-autumn", name = "Autumn Ember", categoryId = "seasonal",
        subtitle = "Warm amber & falling leaves", brandSubtitle = "SEASON · AUTUMN",
        bgTop = Color(0xFFF2DEC0), bgBottom = Color(0xFFE7C99C),
        panelTop = Color(0xFFFAE9CF), panelBottom = Color(0xFFF0D6B0), inset = Color(0xFFFFF5E2),
        ink = Color(0xFF3B2415), inkSoft = Color(0xFF7A5638),
        accent = Color(0xFFC25B1E), accentAlt = Color(0xFFE0A33E), accentInk = Color(0xFFFFF5E2),
        border = Color(0xFF6F4324), cornerRadius = 16.dp, shadowOffset = 4.dp, hardShadow = Color(0x446F4324),
        pattern = RetroPattern.LEAVES, titleFont = FontFamily.Serif,
    ),
    styledTheme(
        id = "season-spring", name = "Spring Blossom", categoryId = "seasonal",
        subtitle = "Blush pink & blossoms", brandSubtitle = "SEASON · SPRING",
        bgTop = Color(0xFFF7E3E8), bgBottom = Color(0xFFE7F1DC),
        panelTop = Color(0xFFFFF2F5), panelBottom = Color(0xFFEAF5E4), inset = Color(0xFFFFFAFB),
        ink = Color(0xFF3A2630), inkSoft = Color(0xFF805F6E),
        accent = Color(0xFFD95C8A), accentAlt = Color(0xFF6FAE7A), accentInk = Color(0xFFFFF8FA),
        border = Color(0xFFB47A8E), cornerRadius = 16.dp, shadowOffset = 4.dp, hardShadow = Color(0x33B47A8E),
        pattern = RetroPattern.BLOSSOM, titleFont = FontFamily.Serif,
    ),
)

private val allStyledThemes = listOf(
    SageLcd, GameBoyDmg, AmberCrt, GreenCrt, RedLed,
    Win95Pc, Vaporwave, Blueprint, Woodgrain, PaperLedger,
) + extraStyledThemes


internal fun retroStyle(styleId: String): RetroStyle =
    allStyledThemes.firstOrNull { it.id == styleId } ?: SageLcd

fun retroUsesLightSystemBars(styleId: String): Boolean =
    retroStyle(styleId).bgTop.luminance() > 0.45f

data class StyledThemeMeta(
    val id: String,
    val name: String,
    val categoryId: String,
    val subtitle: String,
    val swatches: List<Color>,
    val backgroundTop: Color,
    val lightStatusBars: Boolean,
    val lightBottomNav: Boolean,
    val palette: KairosPalette,
)

private fun appPaletteForStyle(style: RetroStyle): KairosPalette {
    val light = style.bgTop.luminance() > 0.45f
    val darkChrome = !light && style.bgInk != style.ink
    val surface = when {
        light -> style.panelTop
        darkChrome -> lerp(style.bgTop, style.panelTop, 0.18f)
        else -> style.panelTop
    }
    val surfaceRaised = when {
        darkChrome -> lerp(surface, style.panelTop, 0.10f)
        light -> lerp(style.panelTop, Color.White, 0.45f)
        else -> lerp(style.panelTop, style.ink, 0.06f)
    }
    val surfaceAlt = when {
        light -> style.panelBottom
        darkChrome -> lerp(style.bgBottom, style.panelBottom, 0.18f)
        else -> style.panelBottom
    }
    val text = style.bgInk
    val textMuted = style.bgInkSoft
    val textFaint = style.bgInkSoft.copy(alpha = 0.68f)
    val accent = if (style.id == "win95") style.accentAlt else style.accent
    val onAccent = if (style.id == "win95") Color.White else style.accentInk
    val highContrast = style.categoryId == "contrast"
    return KairosPalette(
        bg = style.bgTop,
        surface = surface,
        surfaceRaised = surfaceRaised,
        surfaceAlt = surfaceAlt,
        line = text.copy(alpha = if (highContrast) 0.40f else 0.12f),
        lineStrong = text.copy(alpha = if (highContrast) 0.72f else 0.24f),
        text = text,
        textMuted = textMuted,
        textFaint = textFaint,
        accent = accent,
        accentSoft = accent.copy(alpha = if (highContrast) 0.24f else 0.18f),
        onAccent = onAccent,
    )
}

fun styledThemeMetas(): List<StyledThemeMeta> = allStyledThemes.map { style ->
    StyledThemeMeta(
        id = style.id,
        name = style.name,
        categoryId = style.categoryId,
        subtitle = style.catalogSubtitle,
        swatches = listOf(style.bgTop, style.accent, style.panelTop),
        backgroundTop = style.bgTop,
        lightStatusBars = style.bgTop.luminance() > 0.45f,
        lightBottomNav = style.panelTop.luminance() > 0.35f,
        palette = appPaletteForStyle(style),
    )
}

data class RetroTimerNavColors(
    val background: Color,
    val selected: Color,
    val selectedContainer: Color,
    val unselected: Color,
    val border: Color,
)

fun retroTimerNavColors(styleId: String): RetroTimerNavColors {
    val style = retroStyle(styleId)
    return RetroTimerNavColors(
        background = style.panelTop,
        selected = style.accent,
        selectedContainer = style.accent.copy(alpha = 0.16f),
        unselected = style.ink.copy(alpha = 0.58f),
        border = style.border.copy(alpha = 0.48f),
    )
}

internal fun solidBrush(color: Color): Brush = Brush.verticalGradient(listOf(color, color))

@Composable
private fun RetroFramedBox(
    modifier: Modifier = Modifier,
    shape: Shape = RoundedCornerShape(12.dp),
    brush: Brush = Brush.verticalGradient(listOf(Color(0xFFDDE2D0), Color(0xFFCDD5C0))),
    borderColor: Color = Color(0xFF182019),
    borderWidth: Dp = 2.5.dp,
    shadowOffset: Dp = 4.dp,
    shadowColor: Color = Color(0x66101811),
    content: @Composable BoxScope.() -> Unit,
) {
    Box(modifier) {
        if (shadowOffset > 0.dp && shadowColor.alpha > 0f) {
            Box(
                Modifier
                    .matchParentSize()
                    .offset(x = shadowOffset, y = shadowOffset)
                    .clip(shape)
                    .background(shadowColor),
            )
        }
        Box(
            Modifier
                .matchParentSize()
                .clip(shape)
                .background(brush)
                .border(borderWidth, borderColor, shape),
            content = content,
        )
    }
}

@Composable
fun RetroTimerScreen(
    state: UiState,
    styleId: String,
    onOpenSettings: () -> Unit,
    onEnterFullScreen: (FocusMode) -> Unit,
    onSelectMode: (FocusMode) -> Unit,
    onStartTimer: () -> Unit,
    onPauseTimer: () -> Unit,
    onResumeTimer: () -> Unit,
    onStopTimer: () -> Unit,
    onTimerProject: (String) -> Unit,
    onStartPomodoro: () -> Unit,
    onPausePomodoro: () -> Unit,
    onResumePomodoro: () -> Unit,
    onSkipPomodoro: () -> Unit,
    onEndPomodoro: () -> Unit,
    onPomodoroProject: (String) -> Unit,
    onSetPomodoroDuration: (Int) -> Unit,
    onSetElapsed: (Long) -> Unit,
    onToggleBillable: () -> Unit,
    onUpgrade: () -> Unit,
    fullScreen: Boolean = false,
    onExitFullScreen: () -> Unit = {},
    onSync: () -> Unit = {},
) {
    val style = retroStyle(styleId)
    var conflictTarget by remember { mutableStateOf<FocusMode?>(null) }
    var editingPomodoroDuration by remember { mutableStateOf(false) }
    var editingElapsed by remember { mutableStateOf(false) }
    val pomodoro = state.pomodoro
    val mode = when {
        state.timer != null -> FocusMode.STOPWATCH
        pomodoro.engaged -> FocusMode.POMODORO
        else -> state.timerMode
    }
    val isPomodoro = mode == FocusMode.POMODORO
    val running = if (isPomodoro) pomodoro.running else state.timer?.running == true
    val displaySeconds = if (isPomodoro) {
        if (pomodoro.engaged) pomodoro.remainingNow(state.now).toLong() else pomodoro.phaseTotalSeconds.toLong()
    } else {
        state.dialElapsed
    }
    val dialProgress = if (isPomodoro) {
        if (pomodoro.engaged) pomodoro.progress(state.now) else 0f
    } else {
        (state.dialElapsed / 3600f).coerceIn(0f, 1f)
    }
    val selectedProject = if (isPomodoro) {
        state.projects.firstOrNull { it.item.id == pomodoro.projectId } ?: state.projects.firstOrNull()
    } else {
        state.projects.firstOrNull { it.item.id == state.selectedProjectId } ?: state.projects.firstOrNull()
    }
    val statusLine = when {
        isPomodoro -> if (pomodoro.engaged) "${pomodoro.phaseLabel.uppercase()} · ROUND ${pomodoro.completed + 1}" else style.statusReady
        state.timer == null -> style.statusReady
        running -> style.statusRunning
        else -> style.statusPaused
    }
    val footerLeft = if (isPomodoro) {
        if (pomodoro.engaged) "${pomodoro.phaseLabel.uppercase()} · ROUND ${pomodoro.completed + 1}"
        else "${(pomodoro.phaseTotalSeconds / 60).coerceAtLeast(1)} MIN ${pomodoro.phaseLabel.uppercase()}"
    } else {
        val minutes = (state.dialElapsed / 60).coerceAtMost(60)
        "$minutes OF 60 MIN"
    }
    val panelLeft = if (isPomodoro) "POMODORO" else style.headerLeft
    val panelMid = if (isPomodoro) "ROUND ${pomodoro.completed + 1}" else style.headerMid
    val panelRight = if (isPomodoro) {
        val phaseMinutes = when (pomodoro.phase) {
            PomodoroPhase.FOCUS -> pomodoro.focusMinutes
            PomodoroPhase.SHORT_BREAK -> pomodoro.shortBreakMinutes
            PomodoroPhase.LONG_BREAK -> pomodoro.longBreakMinutes
        }
        "$phaseMinutes MIN"
    } else {
        style.headerRight
    }

    val usesCategoryLayout = style.categoryId in setOf(
        "minimal", "contrast", "glass", "nature", "seasonal",
        "print", "terminal", "neon", "tactile",
    )
    if (usesCategoryLayout) {
        CategoryTimerLayout(
            style = style,
            state = state,
            isPomodoro = isPomodoro,
            mode = mode,
            running = running,
            displaySeconds = displaySeconds,
            progress = dialProgress,
            statusLine = statusLine,
            footerLeft = footerLeft,
            headerLeft = panelLeft,
            headerMid = panelMid,
            headerRight = panelRight,
            selectedProject = selectedProject,
            fullScreen = fullScreen,
            actions = CategoryTimerActions(
                onOpenSettings = onOpenSettings,
                onEnterFullScreen = { onEnterFullScreen(mode) },
                onSelectMode = { next ->
                    if (state.hasFocus && next != mode) conflictTarget = next else onSelectMode(next)
                },
                onPrimary = {
                    if (isPomodoro) {
                        if (!state.isPro) onUpgrade()
                        else if (pomodoro.running) onPausePomodoro()
                        else if (pomodoro.engaged) onResumePomodoro()
                        else onStartPomodoro()
                    } else {
                        when {
                            state.timer == null -> onStartTimer()
                            state.timer.running -> onPauseTimer()
                            else -> onResumeTimer()
                        }
                    }
                },
                onStop = if (isPomodoro) onEndPomodoro else onStopTimer,
                onSkip = onSkipPomodoro,
                onProject = if (isPomodoro) onPomodoroProject else onTimerProject,
                onEdit = { if (isPomodoro) editingPomodoroDuration = true else editingElapsed = true },
                onExitFullScreen = onExitFullScreen,
                onSync = onSync,
            ),
        )
    } else {
    Box(
        Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(style.bgTop, style.bgBottom))),
    ) {
        Canvas(Modifier.matchParentSize()) { drawRetroBackground(style) }
        Column(
            Modifier
                .fillMaxSize()
                .then(if (fullScreen) Modifier.windowInsetsPadding(WindowInsets.safeDrawing) else Modifier)
                .padding(horizontal = 14.dp, vertical = 8.dp),
        ) {
            if (fullScreen) {
                RetroFullScreenHeader(
                    style = style,
                    isPomodoro = isPomodoro,
                    running = running,
                    onExit = onExitFullScreen,
                )
            } else {
                RetroHeader(style = style, state = state, onOpenSettings = onOpenSettings, onSync = onSync)
            }

            Spacer(Modifier.height(8.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(
                        "FOCUS",
                        fontFamily = style.titleFont,
                        fontSize = 28.sp,
                        fontWeight = FontWeight.Black,
                        letterSpacing = style.titleSpacing.sp,
                        color = style.bgInk,
                    )
                    Spacer(Modifier.height(1.dp))
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(Modifier.size(6.dp).background(style.bgInk))
                        Spacer(Modifier.width(5.dp))
                        Text(
                            statusLine,
                            fontFamily = style.labelFont,
                            fontSize = 8.5.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = style.labelSpacing.sp,
                            color = style.bgInk.copy(alpha = 0.78f),
                        )
                    }
                }
                RetroModeSelector(
                    style = style,
                    mode = mode,
                    onSelect = { next ->
                        if (state.hasFocus && next != mode) conflictTarget = next else onSelectMode(next)
                    },
                )
                if (!fullScreen) {
                    Spacer(Modifier.width(6.dp))
                    RetroFullscreenButton(style = style, onClick = { onEnterFullScreen(mode) })
                }
            }

            Spacer(Modifier.height(8.dp))
            BoxWithConstraints(
                modifier = Modifier.weight(1f).fillMaxWidth(),
                contentAlignment = Alignment.Center,
            ) {
                val maxPanelHeight = if (fullScreen) 620.dp else 520.dp
                val panelHeight = minOf(maxHeight - 4.dp, maxPanelHeight)
                RetroInstrumentPanel(
                    style = style,
                    displaySeconds = displaySeconds,
                    progress = dialProgress,
                    footerLeft = footerLeft,
                    headerLeft = panelLeft,
                    headerMid = panelMid,
                    headerRight = panelRight,
                    running = running,
                    modifier = Modifier.fillMaxWidth().height(panelHeight),
                )
            }

            Spacer(Modifier.height(2.dp))
            Box(Modifier.fillMaxWidth()) {
                RetroEditTimeButton(
                    style = style,
                    onClick = { if (isPomodoro) editingPomodoroDuration = true else editingElapsed = true },
                    modifier = Modifier.align(Alignment.Center),
                )
                if (!isPomodoro) {
                    RetroBillableToggle(
                        style = style,
                        billable = state.billable,
                        onClick = onToggleBillable,
                        modifier = Modifier.align(Alignment.CenterEnd),
                    )
                }
            }
            Spacer(Modifier.height(6.dp))
            RetroControls(
                style = style,
                state = state,
                isPomodoro = isPomodoro,
                selectedProject = selectedProject,
                running = running,
                onProject = if (isPomodoro) onPomodoroProject else onTimerProject,
                onPrimary = {
                    if (isPomodoro) {
                        if (!state.isPro) onUpgrade()
                        else if (pomodoro.running) onPausePomodoro()
                        else if (pomodoro.engaged) onResumePomodoro()
                        else onStartPomodoro()
                    } else {
                        when {
                            state.timer == null -> onStartTimer()
                            state.timer.running -> onPauseTimer()
                            else -> onResumeTimer()
                        }
                    }
                },
                onStop = if (isPomodoro) onEndPomodoro else onStopTimer,
                onSkip = onSkipPomodoro,
            )
        }
        Canvas(Modifier.matchParentSize()) { drawRetroOverlay(style) }
    }
    }

    if (editingElapsed && !isPomodoro) {
        TimeStepperDialog(
            title = "Elapsed time",
            seconds = state.dialElapsed,
            minSeconds = 0,
            maxSeconds = 24 * 3600,
            note = if (state.timer == null) {
                "A minute per tap. The timer starts with this already on the clock, so its start is backdated to match."
            } else {
                "A minute per tap. The timer's start moves with it, so the entry matches the time shown."
            },
            onStep = onSetElapsed,
            onDismiss = { editingElapsed = false },
        )
    }

    if (editingPomodoroDuration) {
        val phase = if (pomodoro.engaged) pomodoro.phase else PomodoroPhase.FOCUS
        val configured = when (phase) {
            PomodoroPhase.FOCUS -> pomodoro.focusMinutes
            PomodoroPhase.SHORT_BREAK -> pomodoro.shortBreakMinutes
            PomodoroPhase.LONG_BREAK -> pomodoro.longBreakMinutes
        }
        TimeStepperDialog(
            title = if (phase == PomodoroPhase.FOCUS) "Focus duration" else "${phase.label} duration",
            seconds = configured * 60L,
            minSeconds = 60,
            maxSeconds = 180 * 60,
            note = "A minute per tap, 1–180 in all. Changes apply to the current " +
                if (phase == PomodoroPhase.FOCUS) "focus block." else "break.",
            onStep = { onSetPomodoroDuration((it / 60).toInt()) },
            onDismiss = { editingPomodoroDuration = false },
        )
    }

    if (conflictTarget != null) {
        AlertDialog(
            onDismissRequest = { conflictTarget = null },
            containerColor = KairosColors.Surface,
            title = { Text("You're already focusing") },
            text = { Text("Only one timer can run at a time. End the current session and switch modes?") },
            confirmButton = {
                TextButton(onClick = {
                    val target = conflictTarget
                    conflictTarget = null
                    onStopTimer()
                    if (target != null) onSelectMode(target)
                }) { Text("End and switch") }
            },
            dismissButton = {
                TextButton(onClick = { conflictTarget = null }) { Text("Keep going") }
            },
        )
    }
}

@Composable
private fun RetroFullScreenHeader(
    style: RetroStyle,
    isPomodoro: Boolean,
    running: Boolean,
    onExit: () -> Unit,
) {
    val corner = RoundedCornerShape(minOf(style.cornerRadius, 8.dp))
    Row(verticalAlignment = Alignment.CenterVertically) {
        Row(
            modifier = Modifier
                .clip(corner)
                .background(style.panelTop)
                .border(style.borderWidth.coerceAtMost(2.2.dp), style.border, corner)
                .clickable(onClick = onExit)
                .padding(horizontal = 9.dp, vertical = 7.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Canvas(Modifier.size(14.dp)) {
                val stroke = 2.dp.toPx()
                val c = 4.5.dp.toPx()
                val w = size.width
                val h = size.height
                drawLine(style.ink, Offset(0f, 0f), Offset(c, 0f), stroke, StrokeCap.Round)
                drawLine(style.ink, Offset(0f, 0f), Offset(0f, c), stroke, StrokeCap.Round)
                drawLine(style.ink, Offset(w - c, 0f), Offset(w, 0f), stroke, StrokeCap.Round)
                drawLine(style.ink, Offset(w, 0f), Offset(w, c), stroke, StrokeCap.Round)
                drawLine(style.ink, Offset(w, h - c), Offset(w, h), stroke, StrokeCap.Round)
                drawLine(style.ink, Offset(w - c, h), Offset(w, h), stroke, StrokeCap.Round)
                drawLine(style.ink, Offset(0f, h - c), Offset(0f, h), stroke, StrokeCap.Round)
                drawLine(style.ink, Offset(0f, h), Offset(c, h), stroke, StrokeCap.Round)
            }
            Spacer(Modifier.width(5.dp))
            Text(
                "EXIT",
                fontFamily = style.labelFont,
                fontSize = 8.5.sp,
                fontWeight = FontWeight.Black,
                letterSpacing = style.labelSpacing.sp,
                color = style.ink,
            )
        }
        Spacer(Modifier.width(9.dp))
        Column {
            Text(
                style.brandTitle,
                fontFamily = style.titleFont,
                fontSize = if (style.titleFont == FontFamily.Serif) 18.sp else 15.sp,
                fontWeight = FontWeight.Black,
                letterSpacing = style.brandSpacing.sp,
                color = style.bgInk,
            )
            Text(
                "FULL SCREEN · ${if (isPomodoro) style.modePomo else style.modeTimer}",
                fontFamily = style.labelFont,
                fontSize = 7.sp,
                fontWeight = FontWeight.Bold,
                letterSpacing = 1.2.sp,
                color = style.bgInkSoft,
            )
        }
        Spacer(Modifier.weight(1f))
        Box(
            Modifier
                .clip(RoundedCornerShape(minOf(style.cornerRadius, 5.dp)))
                .background(style.panelTop)
                .border(1.8.dp, style.border, RoundedCornerShape(minOf(style.cornerRadius, 5.dp)))
                .padding(horizontal = 8.dp, vertical = 5.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    Modifier
                        .size(5.dp)
                        .background(if (running) style.ink else style.ink.copy(alpha = 0.35f)),
                )
                Spacer(Modifier.width(4.dp))
                Text(
                    if (running) "REC" else "READY",
                    fontFamily = style.labelFont,
                    fontSize = 7.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 0.8.sp,
                    color = style.ink,
                )
            }
        }
    }
}

@Composable
private fun RetroHeader(style: RetroStyle, state: UiState, onOpenSettings: () -> Unit, onSync: () -> Unit) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Box(
            Modifier
                .size(34.dp)
                .clip(RoundedCornerShape(minOf(style.cornerRadius, 8.dp)))
                .background(style.inset)
                .border(style.borderWidth.coerceAtMost(2.4.dp), style.border, RoundedCornerShape(minOf(style.cornerRadius, 8.dp))),
            contentAlignment = Alignment.Center,
        ) {
            Canvas(Modifier.size(24.dp)) {
                val stroke = 2.dp.toPx()
                val c = center
                drawCircle(
                    color = style.ink,
                    radius = size.minDimension * 0.39f,
                    style = Stroke(stroke),
                )
                drawLine(
                    color = style.ink,
                    start = c,
                    end = c + Offset(0f, -size.minDimension * 0.25f),
                    strokeWidth = stroke,
                    cap = StrokeCap.Round,
                )
                drawLine(
                    color = style.ink,
                    start = c,
                    end = c + Offset(size.minDimension * 0.20f, size.minDimension * 0.09f),
                    strokeWidth = stroke,
                    cap = StrokeCap.Round,
                )
                drawCircle(color = style.ink, radius = 1.8.dp.toPx(), center = c)
            }
        }
        Spacer(Modifier.width(8.dp))
        Column {
            Text(
                style.brandTitle,
                fontFamily = style.titleFont,
                fontSize = if (style.titleFont == FontFamily.Serif) 19.sp else 16.sp,
                fontWeight = FontWeight.Black,
                letterSpacing = style.brandSpacing.sp,
                color = style.bgInk,
            )
            Text(
                style.brandSubtitle,
                fontFamily = style.labelFont,
                fontSize = 7.sp,
                fontWeight = FontWeight.Bold,
                letterSpacing = 1.4.sp,
                color = style.bgInkSoft,
            )
        }
        Spacer(Modifier.weight(1f))
        Box(
            Modifier
                .clip(RoundedCornerShape(minOf(style.cornerRadius, 5.dp)))
                .background(style.panelTop)
                .border(1.8.dp, style.border, RoundedCornerShape(minOf(style.cornerRadius, 5.dp)))
                .clickable(enabled = !state.loading, onClick = onSync)
                .padding(horizontal = 7.dp, vertical = 5.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    Modifier
                        .size(5.dp)
                        .background(if (state.offline) style.ink.copy(alpha = 0.35f) else style.ink),
                )
                Spacer(Modifier.width(4.dp))
                Text(
                    if (state.loading) "SYNCING" else "SYNC NOW",
                    fontFamily = style.labelFont,
                    fontSize = 7.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 0.8.sp,
                    color = style.ink,
                )
            }
        }
        Spacer(Modifier.width(6.dp))
        Box(
            Modifier
                .size(32.dp)
                .clip(RoundedCornerShape(minOf(style.cornerRadius, 6.dp)))
                .background(style.inset)
                .border(2.dp, style.border, RoundedCornerShape(minOf(style.cornerRadius, 6.dp)))
                .clickable(onClick = onOpenSettings),
            contentAlignment = Alignment.Center,
        ) {
            Icon(
                Icons.Outlined.Settings,
                contentDescription = "Settings",
                tint = style.ink,
                modifier = Modifier.size(17.dp),
            )
        }
    }
}

@Composable
private fun RetroModeSelector(
    style: RetroStyle,
    mode: FocusMode,
    onSelect: (FocusMode) -> Unit,
) {
    val corner = minOf(style.cornerRadius, 10.dp)
    val tabCorner = RoundedCornerShape(minOf(style.cornerRadius, 6.dp))
    val timerSelected = mode == FocusMode.STOPWATCH
    Row(
        modifier = Modifier
            .clip(RoundedCornerShape(corner))
            .background(style.panelTop)
            .border(style.borderWidth.coerceAtMost(2.4.dp), style.border, RoundedCornerShape(corner))
            .padding(3.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            Modifier
                .clip(tabCorner)
                .background(if (timerSelected) style.accent else Color.Transparent)
                .clickable { onSelect(FocusMode.STOPWATCH) }
                .padding(horizontal = 9.dp, vertical = 7.dp),
        ) {
            Text(
                style.modeTimer,
                fontFamily = style.labelFont,
                fontSize = 9.5.sp,
                fontWeight = FontWeight.Black,
                letterSpacing = 0.7.sp,
                color = if (timerSelected) style.accentInk else style.ink.copy(alpha = 0.60f),
            )
        }
        Box(
            Modifier
                .clip(tabCorner)
                .background(if (!timerSelected) style.accent else Color.Transparent)
                .clickable { onSelect(FocusMode.POMODORO) }
                .padding(horizontal = 9.dp, vertical = 7.dp),
        ) {
            Text(
                style.modePomo,
                fontFamily = style.labelFont,
                fontSize = 9.5.sp,
                fontWeight = if (!timerSelected) FontWeight.Black else FontWeight.Bold,
                letterSpacing = 0.7.sp,
                color = if (!timerSelected) style.accentInk else style.ink.copy(alpha = 0.60f),
            )
        }
    }
}

@Composable
private fun RetroFullscreenButton(style: RetroStyle, onClick: () -> Unit) {
    val corner = RoundedCornerShape(minOf(style.cornerRadius, 8.dp))
    Box(
        Modifier
            .size(36.dp)
            .clip(corner)
            .background(style.panelTop)
            .border(style.borderWidth.coerceAtMost(2.2.dp), style.border, corner)
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        Canvas(Modifier.size(16.dp)) {
            val stroke = 2.dp.toPx()
            val c = 5.dp.toPx()
            val w = size.width
            val h = size.height
            drawLine(style.ink, Offset(0f, c), Offset(0f, 0f), stroke, StrokeCap.Round)
            drawLine(style.ink, Offset(0f, 0f), Offset(c, 0f), stroke, StrokeCap.Round)
            drawLine(style.ink, Offset(w - c, 0f), Offset(w, 0f), stroke, StrokeCap.Round)
            drawLine(style.ink, Offset(w, 0f), Offset(w, c), stroke, StrokeCap.Round)
            drawLine(style.ink, Offset(w, h - c), Offset(w, h), stroke, StrokeCap.Round)
            drawLine(style.ink, Offset(w, h), Offset(w - c, h), stroke, StrokeCap.Round)
            drawLine(style.ink, Offset(c, h), Offset(0f, h), stroke, StrokeCap.Round)
            drawLine(style.ink, Offset(0f, h), Offset(0f, h - c), stroke, StrokeCap.Round)
        }
    }
}

@Composable
private fun RetroInstrumentPanel(
    style: RetroStyle,
    displaySeconds: Long,
    progress: Float,
    footerLeft: String,
    headerLeft: String,
    headerMid: String,
    headerRight: String,
    running: Boolean,
    modifier: Modifier = Modifier,
) {
    RetroFramedBox(
        modifier = modifier,
        shape = RoundedCornerShape(style.cornerRadius),
        brush = Brush.verticalGradient(listOf(style.panelTop, style.panelBottom)),
        borderColor = style.border,
        borderWidth = style.borderWidth,
        shadowOffset = style.shadowOffset,
        shadowColor = style.hardShadow,
    ) {
        Canvas(Modifier.matchParentSize()) { drawRetroPanelTexture(style) }
        Column(
            Modifier
                .fillMaxSize()
                .padding(horizontal = 14.dp, vertical = 11.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            val band = style.headerBand
            val headerPrimary = if (band != null) style.headerBandInk ?: style.ink else style.ink.copy(alpha = 0.62f)
            val headerMidColor = if (band != null) headerPrimary.copy(alpha = 0.68f) else style.ink.copy(alpha = 0.34f)
            Row(
                Modifier
                    .fillMaxWidth()
                    .then(
                        if (band != null) {
                            Modifier
                                .clip(RoundedCornerShape(2.dp))
                                .background(band)
                                .padding(horizontal = 8.dp, vertical = 5.dp)
                        } else {
                            Modifier
                        },
                    ),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    headerLeft,
                    fontFamily = style.labelFont,
                    fontSize = 8.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 1.9.sp,
                    color = headerPrimary,
                )
                Spacer(Modifier.weight(1f))
                Text(
                    headerMid,
                    fontFamily = style.labelFont,
                    fontSize = 7.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 1.5.sp,
                    color = headerMidColor,
                )
                Spacer(Modifier.weight(1f))
                Text(
                    headerRight,
                    fontFamily = style.labelFont,
                    fontSize = 8.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 1.9.sp,
                    color = headerPrimary,
                )
            }
            Spacer(Modifier.height(2.dp))
            Canvas(
                Modifier
                    .weight(1f)
                    .fillMaxWidth(),
            ) {
                drawStyledDial(style, displaySeconds, progress)
            }
            Spacer(Modifier.height(2.dp))
            RetroDigitalDisplay(
                style = style,
                displaySeconds = displaySeconds,
                modifier = Modifier.fillMaxWidth().height(90.dp),
            )
            Spacer(Modifier.height(7.dp))
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                Text(
                    footerLeft,
                    fontFamily = style.labelFont,
                    fontSize = 8.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = style.labelSpacing.sp,
                    color = style.ink.copy(alpha = 0.72f),
                )
                Spacer(Modifier.weight(1f))
                Box(
                    Modifier
                        .size(6.dp)
                        .background(if (running) style.ink else style.ink.copy(alpha = 0.3f)),
                )
                Spacer(Modifier.width(5.dp))
                Text(
                    if (running) "REC" else "READY",
                    fontFamily = style.labelFont,
                    fontSize = 8.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = style.labelSpacing.sp,
                    color = style.ink.copy(alpha = 0.72f),
                )
            }
        }
    }
}

@Composable
private fun RetroDigitalDisplay(style: RetroStyle, displaySeconds: Long, modifier: Modifier = Modifier) {
    val shape = RoundedCornerShape(minOf(style.cornerRadius, 8.dp))
    Box(
        modifier
            .clip(shape)
            .background(style.inset)
            .border(style.borderWidth.coerceAtMost(2.dp), style.border, shape)
            .padding(horizontal = 14.dp, vertical = 7.dp),
        contentAlignment = Alignment.Center,
    ) {
        when (style.digitStyle) {
            RetroDigitStyle.SEGMENTED, RetroDigitStyle.GLOW -> {
                Canvas(Modifier.fillMaxSize()) {
                    drawSevenSegmentTime(
                        text = retroTimeText(displaySeconds),
                        ink = style.ink,
                        ghost = style.ink.copy(alpha = if (style.digitStyle == RetroDigitStyle.GLOW) 0.055f else 0.075f),
                        glow = if (style.digitStyle == RetroDigitStyle.GLOW) style.glowColor else null,
                    )
                }
            }
            RetroDigitStyle.TEXT -> {
                Text(
                    retroTimeText(displaySeconds),
                    fontFamily = style.titleFont,
                    fontSize = 44.sp,
                    fontWeight = FontWeight.Black,
                    letterSpacing = (-0.5).sp,
                    color = style.ink,
                    style = TextStyle(fontFeatureSettings = "tnum"),
                    maxLines = 1,
                )
            }
            RetroDigitStyle.FLIP -> {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    retroTimeText(displaySeconds).forEach { char ->
                        if (char == ':') {
                            Column(
                                verticalArrangement = Arrangement.spacedBy(7.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                modifier = Modifier.width(8.dp),
                            ) {
                                Box(Modifier.size(4.dp).background(style.accent))
                                Box(Modifier.size(4.dp).background(style.accent))
                            }
                        } else {
                            Box(
                                Modifier
                                    .width(34.dp)
                                    .height(54.dp)
                                    .clip(RoundedCornerShape(3.dp))
                                    .background(style.ink),
                                contentAlignment = Alignment.Center,
                            ) {
                                Text(
                                    char.toString(),
                                    fontFamily = style.labelFont,
                                    fontSize = 32.sp,
                                    fontWeight = FontWeight.Black,
                                    color = style.inset,
                                )
                                Box(
                                    Modifier
                                        .align(Alignment.Center)
                                        .fillMaxWidth()
                                        .height(1.5.dp)
                                        .background(style.inset.copy(alpha = 0.42f)),
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun RetroBillableToggle(
    style: RetroStyle,
    billable: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val shape = RoundedCornerShape(minOf(style.cornerRadius, 7.dp))
    val interactionSource = remember { MutableInteractionSource() }
    val pressed by interactionSource.collectIsPressedAsState()
    val scale by animateFloatAsState(
        targetValue = if (pressed) 0.92f else 1f,
        animationSpec = tween(durationMillis = if (pressed) 45 else 95),
        label = "retroBillableChipScale",
    )
    val view = LocalView.current
    Row(
        modifier = modifier
            .graphicsLayer {
                scaleX = scale
                scaleY = scale
            }
            .clip(shape)
            .background(if (billable) style.accent else style.panelTop)
            .border(
                style.borderWidth.coerceAtMost(1.8.dp),
                if (billable) style.accent else style.border,
                shape,
            )
            .clickable(interactionSource = interactionSource, indication = null) {
                view.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK)
                onClick()
            }
            .padding(horizontal = 9.dp, vertical = 6.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            Modifier
                .size(10.dp)
                .border(
                    1.6.dp,
                    if (billable) style.accentInk else style.ink.copy(alpha = 0.55f),
                )
                .padding(2.dp)
                .background(if (billable) style.accentInk else Color.Transparent),
        )
        Spacer(Modifier.width(5.dp))
        Text(
            "BILLABLE",
            fontFamily = style.labelFont,
            fontSize = 8.sp,
            fontWeight = FontWeight.Bold,
            letterSpacing = style.labelSpacing.sp,
            color = if (billable) style.accentInk else style.ink.copy(alpha = 0.72f),
        )
    }
}

@Composable
private fun RetroEditTimeButton(
    style: RetroStyle,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val shape = RoundedCornerShape(minOf(style.cornerRadius, 7.dp))
    Row(
        modifier = modifier
            .clip(shape)
            .background(style.panelTop)
            .border(style.borderWidth.coerceAtMost(1.8.dp), style.border, shape)
            .clickable(onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 5.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Canvas(Modifier.size(11.dp)) {
            val stroke = 1.8.dp.toPx()
            drawLine(style.ink, Offset(2.dp.toPx(), 9.dp.toPx()), Offset(8.5.dp.toPx(), 2.5.dp.toPx()), stroke, StrokeCap.Round)
            drawLine(style.ink, Offset(1.5.dp.toPx(), 9.5.dp.toPx()), Offset(4.5.dp.toPx(), 9.5.dp.toPx()), stroke, StrokeCap.Round)
        }
        Spacer(Modifier.width(5.dp))
        Text(
            style.editLabel,
            fontFamily = style.labelFont,
            fontSize = 9.sp,
            fontWeight = FontWeight.Bold,
            letterSpacing = style.labelSpacing.sp,
            color = style.ink,
        )
    }
}

@Composable
private fun RetroControls(
    style: RetroStyle,
    state: UiState,
    isPomodoro: Boolean,
    selectedProject: ProjectOption?,
    running: Boolean,
    onProject: (String) -> Unit,
    onPrimary: () -> Unit,
    onStop: () -> Unit,
    onSkip: () -> Unit,
) {
    val corner = RoundedCornerShape(style.cornerRadius)
    val insetCorner = RoundedCornerShape(minOf(style.cornerRadius, 8.dp))
    val buttonCorner = RoundedCornerShape(minOf(style.cornerRadius, 10.dp))
    var projectMenuOpen by remember { mutableStateOf(false) }
    val pomodoro = state.pomodoro
    val primaryLabel = if (isPomodoro) {
        when {
            pomodoro.running -> style.pauseLabel
            pomodoro.engaged -> style.resumeLabel
            else -> style.startLabel.replace("TIMER", "FOCUS").replace("Timer", "Focus")
        }
    } else {
        when {
            state.timer == null -> style.startLabel
            running -> style.pauseLabel
            else -> style.resumeLabel
        }
    }
    RetroFramedBox(
        modifier = Modifier.fillMaxWidth().height(144.dp),
        shape = corner,
        brush = Brush.verticalGradient(listOf(style.panelTop, style.panelBottom)),
        borderColor = style.border,
        borderWidth = style.borderWidth,
        shadowOffset = style.shadowOffset,
        shadowColor = style.hardShadow,
    ) {
        Column(Modifier.fillMaxSize().padding(11.dp)) {
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                Text(
                    style.workingLabel,
                    fontFamily = style.labelFont,
                    fontSize = 8.5.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = style.labelSpacing.sp,
                    color = style.ink.copy(alpha = 0.66f),
                )
                Spacer(Modifier.weight(1f))
                Text(
                    style.projectLabel,
                    fontFamily = style.labelFont,
                    fontSize = 7.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = style.labelSpacing.sp,
                    color = style.ink.copy(alpha = 0.36f),
                )
            }
            Spacer(Modifier.height(6.dp))
            Box(Modifier.fillMaxWidth()) {
                Row(
                    Modifier
                        .fillMaxWidth()
                        .clip(insetCorner)
                        .background(style.inset)
                        .border(2.dp, style.border, insetCorner)
                        .clickable { projectMenuOpen = true }
                        .padding(horizontal = 10.dp, vertical = 9.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Box(
                        Modifier
                            .size(12.dp)
                            .border(2.dp, style.ink)
                            .padding(2.dp)
                            .background(style.ink),
                    )
                    Spacer(Modifier.width(8.dp))
                    val projectName = selectedProject?.display ?: "No project"
                    Text(
                        if (style.uppercaseProject) projectName.uppercase() else projectName,
                        modifier = Modifier.weight(1f),
                        fontFamily = style.labelFont,
                        fontSize = 12.5.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 0.4.sp,
                        color = style.ink,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                    Spacer(Modifier.width(6.dp))
                    Canvas(Modifier.size(10.dp)) {
                        drawPath(
                            Path().apply {
                                moveTo(0f, 0f)
                                lineTo(size.width, 0f)
                                lineTo(size.width / 2f, size.height)
                                close()
                            },
                            color = style.ink,
                        )
                    }
                }
                DropdownMenu(
                    expanded = projectMenuOpen,
                    onDismissRequest = { projectMenuOpen = false },
                    modifier = Modifier
                        .background(style.panelTop)
                        .border(1.5.dp, style.border, RoundedCornerShape(6.dp)),
                ) {
                    state.projects.forEach { project ->
                        DropdownMenuItem(
                            text = {
                                Text(
                                    if (style.uppercaseProject) project.display.uppercase() else project.display,
                                    fontFamily = style.labelFont,
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = style.ink,
                                )
                            },
                            onClick = {
                                projectMenuOpen = false
                                onProject(project.item.id)
                            },
                        )
                    }
                }
            }
            Spacer(Modifier.height(10.dp))
            Row(
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                RetroFramedBox(
                    modifier = Modifier.weight(1f).height(54.dp).clickable(onClick = onPrimary),
                    shape = buttonCorner,
                    brush = solidBrush(style.accent),
                    borderColor = style.border,
                    borderWidth = style.borderWidth.coerceAtMost(2.5.dp),
                    shadowOffset = style.shadowOffset.coerceAtMost(3.dp),
                    shadowColor = if (style.id == "win95") Color(0x55000000) else style.hardShadow,
                ) {
                    Row(
                        Modifier.fillMaxSize(),
                        horizontalArrangement = Arrangement.Center,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        if (running) {
                            Box(Modifier.width(5.dp).height(20.dp).background(style.accentInk))
                            Spacer(Modifier.width(4.dp))
                            Box(Modifier.width(5.dp).height(20.dp).background(style.accentInk))
                        } else {
                            Canvas(Modifier.size(18.dp)) {
                                drawPath(
                                    Path().apply {
                                        moveTo(0f, 0f)
                                        lineTo(size.width, size.height / 2f)
                                        lineTo(0f, size.height)
                                        close()
                                    },
                                    color = style.accentInk,
                                )
                            }
                        }
                        Spacer(Modifier.width(9.dp))
                        Text(
                            primaryLabel,
                            fontFamily = style.labelFont,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Black,
                            letterSpacing = style.labelSpacing.sp,
                            color = style.accentInk,
                        )
                    }
                }
                val showTimerStop = !isPomodoro && state.timer != null
                val showPomodoroActions = isPomodoro && pomodoro.engaged
                if (showPomodoroActions) {
                    RetroFramedBox(
                        modifier = Modifier.size(54.dp).clickable(onClick = onSkip),
                        shape = buttonCorner,
                        brush = solidBrush(style.inset),
                        borderColor = style.border,
                        borderWidth = style.borderWidth.coerceAtMost(2.5.dp),
                        shadowOffset = style.shadowOffset.coerceAtMost(3.dp),
                        shadowColor = if (style.id == "win95") Color(0x55000000) else style.hardShadow,
                    ) {
                        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                            Canvas(Modifier.size(18.dp)) {
                                val barW = 3.dp.toPx()
                                drawRect(style.ink, topLeft = Offset(size.width - barW, 0f), size = Size(barW, size.height))
                                drawPath(
                                    Path().apply {
                                        moveTo(0f, 0f)
                                        lineTo(size.width - barW - 2.dp.toPx(), size.height / 2f)
                                        lineTo(0f, size.height)
                                        close()
                                    },
                                    color = style.ink,
                                )
                            }
                        }
                    }
                }
                if (showTimerStop || showPomodoroActions) {
                    RetroFramedBox(
                        modifier = Modifier.size(54.dp).clickable(onClick = onStop),
                        shape = buttonCorner,
                        brush = solidBrush(style.inset),
                        borderColor = style.border,
                        borderWidth = style.borderWidth.coerceAtMost(2.5.dp),
                        shadowOffset = style.shadowOffset.coerceAtMost(3.dp),
                        shadowColor = if (style.id == "win95") Color(0x55000000) else style.hardShadow,
                    ) {
                        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                            Box(
                                Modifier
                                    .size(18.dp)
                                    .border(2.dp, style.ink)
                                    .padding(3.dp)
                                    .background(style.ink),
                            )
                        }
                    }
                }
            }
        }
    }
}

internal fun DrawScope.drawStyledDial(style: RetroStyle, displaySeconds: Long, progress: Float) {
    val minDim = size.minDimension
    val c = center
    val litBlocks = floor(progress.coerceIn(0f, 1f) * 60f).toInt()
    val faceRadius = minDim * 0.38f
    val blockInner = faceRadius + 3.dp.toPx()
    val blockOuter = faceRadius + 10.dp.toPx()
    val glow = style.glowColor

    // Outer 60-block progress ring.
    repeat(60) { index ->
        val angle = Math.toRadians(index * 6.0 - 90.0)
        val dir = Offset(cos(angle).toFloat(), sin(angle).toFloat())
        val lit = index <= litBlocks
        val active = style.accent
        val inactive = when (style.dialStyle) {
            RetroDialStyle.LED -> style.ink.copy(alpha = 0.14f)
            RetroDialStyle.BLUEPRINT -> style.accent.copy(alpha = 0.18f)
            RetroDialStyle.VAPOR -> style.accentAlt.copy(alpha = 0.24f)
            RetroDialStyle.SEGMENTED -> style.ink.copy(alpha = 0.17f)
            RetroDialStyle.OSC -> style.ink.copy(alpha = 0.14f)
            RetroDialStyle.GLOW -> style.ink.copy(alpha = 0.14f)
        }
        if (lit && glow != null) {
            drawLine(
                color = glow.copy(alpha = 0.12f),
                start = c + dir * blockInner,
                end = c + dir * blockOuter,
                strokeWidth = 8.dp.toPx(),
                cap = StrokeCap.Round,
            )
            drawLine(
                color = glow.copy(alpha = 0.20f),
                start = c + dir * blockInner,
                end = c + dir * blockOuter,
                strokeWidth = 5.5.dp.toPx(),
                cap = StrokeCap.Round,
            )
        }
        drawLine(
            color = if (lit) active else inactive,
            start = c + dir * blockInner,
            end = c + dir * blockOuter,
            strokeWidth = 4.2.dp.toPx(),
            cap = StrokeCap.Round,
        )
    }

    drawCircle(color = style.inset, radius = faceRadius, center = c)
    drawCircle(
        color = style.ink,
        radius = faceRadius,
        center = c,
        style = Stroke(if (style.dialStyle == RetroDialStyle.BLUEPRINT) 1.8.dp.toPx() else 2.5.dp.toPx()),
    )

    when (style.dialStyle) {
        RetroDialStyle.BLUEPRINT -> {
            drawLine(
                color = style.ink.copy(alpha = 0.25f),
                start = c + Offset(-faceRadius, 0f),
                end = c + Offset(faceRadius, 0f),
                strokeWidth = 1.dp.toPx(),
            )
            drawLine(
                color = style.ink.copy(alpha = 0.25f),
                start = c + Offset(0f, -faceRadius),
                end = c + Offset(0f, faceRadius),
                strokeWidth = 1.dp.toPx(),
            )
            drawCircle(style.accentAlt.copy(alpha = 0.42f), faceRadius * 0.58f, c, style = Stroke(1.dp.toPx()))
            drawCircle(style.accentAlt.copy(alpha = 0.26f), faceRadius * 0.82f, c, style = Stroke(1.dp.toPx()))
        }
        RetroDialStyle.OSC -> {
            repeat(7) { index ->
                val p = -3 + index
                val off = faceRadius * p / 4f
                drawLine(
                    style.ink.copy(alpha = 0.14f),
                    c + Offset(-faceRadius, off),
                    c + Offset(faceRadius, off),
                    1f,
                )
                drawLine(
                    style.ink.copy(alpha = 0.14f),
                    c + Offset(off, -faceRadius),
                    c + Offset(off, faceRadius),
                    1f,
                )
            }
            drawCircle(style.ink.copy(alpha = 0.17f), faceRadius * 0.5f, c, style = Stroke(1.dp.toPx()))
            val path = Path()
            val steps = 64
            for (s in 0..steps) {
                val t = s / steps.toFloat()
                val x = c.x - faceRadius * 0.82f + t * faceRadius * 1.64f
                val y = c.y + sin(t * PI * 4f).toFloat() * faceRadius * 0.16f +
                    sin(t * PI * 9f).toFloat() * faceRadius * 0.04f
                if (s == 0) path.moveTo(x, y) else path.lineTo(x, y)
            }
            drawPath(path, style.ink.copy(alpha = 0.40f), style = Stroke(1.5.dp.toPx()))
        }
        RetroDialStyle.VAPOR -> {
            drawCircle(style.accentAlt.copy(alpha = 0.34f), faceRadius * 0.84f, c, style = Stroke(1.2.dp.toPx()))
        }
        else -> {
            drawCircle(
                color = style.ink.copy(alpha = 0.22f),
                radius = faceRadius - 5.dp.toPx(),
                center = c,
                style = Stroke(1.dp.toPx()),
            )
        }
    }

    repeat(60) { index ->
        val major = index % 5 == 0
        val angle = Math.toRadians(index * 6.0 - 90.0)
        val dir = Offset(cos(angle).toFloat(), sin(angle).toFloat())
        val outer = faceRadius - 10.dp.toPx()
        val inner = outer - if (major) 13.dp.toPx() else 6.dp.toPx()
        val alpha = when (style.dialStyle) {
            RetroDialStyle.LED -> if (major) 0.75f else 0.34f
            RetroDialStyle.BLUEPRINT -> if (major) 0.85f else 0.45f
            RetroDialStyle.VAPOR -> if (major) 0.75f else 0.36f
            RetroDialStyle.OSC -> if (major) 0.60f else 0.30f
            else -> when {
                index == 0 -> 0.96f
                major -> 0.78f
                else -> 0.40f
            }
        }
        val tickColor = if (style.dialStyle == RetroDialStyle.VAPOR && major) style.accentAlt else style.ink
        drawLine(
            color = tickColor.copy(alpha = alpha),
            start = c + dir * outer,
            end = c + dir * inner,
            strokeWidth = if (major) 2.2.dp.toPx() else 1.1.dp.toPx(),
            cap = StrokeCap.Round,
        )
    }

    val mainAngle = Math.toRadians(progress * 360.0 - 90.0)
    val mainDir = Offset(cos(mainAngle).toFloat(), sin(mainAngle).toFloat())
    val mainLength = faceRadius * 0.69f
    val mainWidth = when (style.dialStyle) {
        RetroDialStyle.BLUEPRINT -> 3.2.dp.toPx()
        RetroDialStyle.OSC -> 5.dp.toPx()
        RetroDialStyle.VAPOR -> 6.dp.toPx()
        else -> 6.5.dp.toPx()
    }
    if (glow != null) {
        drawLine(
            color = glow.copy(alpha = 0.22f),
            start = c - mainDir * 12.dp.toPx(),
            end = c + mainDir * mainLength,
            strokeWidth = mainWidth + 8.dp.toPx(),
            cap = StrokeCap.Round,
        )
    } else {
        drawLine(
            color = style.ink.copy(alpha = 0.28f),
            start = c - mainDir * 12.dp.toPx(),
            end = c + mainDir * mainLength,
            strokeWidth = mainWidth,
            cap = StrokeCap.Round,
        )
    }
    drawLine(
        color = style.ink,
        start = c,
        end = c + mainDir * mainLength,
        strokeWidth = mainWidth,
        cap = StrokeCap.Round,
    )

    val secondProgress = ((displaySeconds % 60L) / 60f).coerceIn(0f, 1f)
    val secondAngle = Math.toRadians(secondProgress * 360.0 - 90.0)
    val secondDir = Offset(cos(secondAngle).toFloat(), sin(secondAngle).toFloat())
    val secondLength = faceRadius * 0.82f
    val secondColor = when (style.dialStyle) {
        RetroDialStyle.BLUEPRINT -> style.accentAlt
        RetroDialStyle.VAPOR -> style.accentAlt
        else -> style.ink.copy(alpha = 0.72f)
    }
    if (glow != null) {
        drawLine(
            color = glow.copy(alpha = 0.28f),
            start = c,
            end = c + secondDir * secondLength,
            strokeWidth = 6.dp.toPx(),
            cap = StrokeCap.Round,
        )
    }
    drawLine(
        color = secondColor,
        start = c,
        end = c + secondDir * secondLength,
        strokeWidth = 2.2.dp.toPx(),
        cap = StrokeCap.Round,
    )
    drawCircle(secondColor, 3.dp.toPx(), c + secondDir * secondLength)

    if (glow != null) {
        drawCircle(glow.copy(alpha = 0.24f), 14.dp.toPx(), c)
    }
    drawCircle(color = style.ink, radius = 8.dp.toPx(), center = c)
    drawCircle(color = style.inset, radius = 3.dp.toPx(), center = c)
}

internal fun retroTimeText(elapsed: Long): String {
    if (elapsed >= 3600) {
        val h = elapsed / 3600
        val m = (elapsed % 3600) / 60
        val s = elapsed % 60
        return "%d:%02d:%02d".format(h, m, s)
    }
    val m = elapsed / 60
    val s = elapsed % 60
    return "%02d:%02d".format(m, s)
}

private val retroDigitSegments: Map<Char, Set<Int>> = mapOf(
    '0' to setOf(0, 1, 2, 3, 4, 5),
    '1' to setOf(1, 2),
    '2' to setOf(0, 1, 6, 4, 3),
    '3' to setOf(0, 1, 6, 2, 3),
    '4' to setOf(5, 6, 1, 2),
    '5' to setOf(0, 5, 6, 2, 3),
    '6' to setOf(0, 5, 4, 6, 2, 3),
    '7' to setOf(0, 1, 2),
    '8' to setOf(0, 1, 2, 3, 4, 5, 6),
    '9' to setOf(0, 1, 2, 3, 5, 6),
)

internal fun DrawScope.drawSevenSegmentTime(
    text: String,
    ink: Color,
    ghost: Color,
    glow: Color?,
) {
    val digitCount = text.count { it.isDigit() }
    val colonCount = text.length - digitCount
    if (digitCount == 0) return
    val h = size.height
    val digitW = h * 0.50f
    val colonW = h * 0.22f
    val gap = h * 0.10f
    val totalW = digitCount * digitW + colonCount * colonW + (text.length - 1) * gap
    var x = (size.width - totalW) / 2f
    for (char in text) {
        if (char == ':') {
            val dotR = h * 0.055f
            if (glow != null) {
                drawCircle(glow.copy(alpha = 0.16f), dotR * 2.2f, Offset(x + colonW / 2f, h * 0.32f))
                drawCircle(glow.copy(alpha = 0.16f), dotR * 2.2f, Offset(x + colonW / 2f, h * 0.68f))
            }
            drawCircle(ink, dotR, Offset(x + colonW / 2f, h * 0.32f))
            drawCircle(ink, dotR, Offset(x + colonW / 2f, h * 0.68f))
            x += colonW + gap
        } else {
            drawSevenSegmentDigit(
                digit = char,
                x = x,
                y = 0f,
                w = digitW,
                h = h,
                ink = ink,
                ghost = ghost,
                glow = glow,
            )
            x += digitW + gap
        }
    }
}

private fun DrawScope.drawSevenSegmentDigit(
    digit: Char,
    x: Float,
    y: Float,
    w: Float,
    h: Float,
    ink: Color,
    ghost: Color,
    glow: Color?,
) {
    val t = w * 0.17f
    val gap = t * 0.28f
    val midY = y + h / 2f
    val leftX = x + t / 2f
    val rightX = x + w - t / 2f
    val topY = y + t / 2f
    val bottomY = y + h - t / 2f
    val corner = CornerRadius(t * 0.32f, t * 0.32f)

    fun hRect(cy: Float): Pair<Offset, Size> {
        val left = leftX + t / 2f + gap
        val right = rightX - t / 2f - gap
        return Offset(left, cy - t / 2f) to Size(right - left, t)
    }
    fun vRect(cx: Float, top: Float, bottom: Float): Pair<Offset, Size> {
        val start = top + t / 2f + gap
        val end = bottom - t / 2f - gap
        return Offset(cx - t / 2f, start) to Size(t, end - start)
    }

    val rects = listOf(
        hRect(topY),
        vRect(rightX, topY, midY),
        vRect(rightX, midY, bottomY),
        hRect(bottomY),
        vRect(leftX, midY, bottomY),
        vRect(leftX, topY, midY),
        hRect(midY),
    )
    for ((offset, segmentSize) in rects) {
        drawRoundRect(color = ghost, topLeft = offset, size = segmentSize, cornerRadius = corner)
    }
    val active = retroDigitSegments[digit] ?: return
    for (index in active) {
        val (offset, segmentSize) = rects[index]
        if (glow != null) {
            val halo1 = t * 0.55f
            val halo2 = t * 0.26f
            drawRoundRect(
                color = glow.copy(alpha = 0.10f),
                topLeft = Offset(offset.x - halo1, offset.y - halo1),
                size = Size(segmentSize.width + halo1 * 2f, segmentSize.height + halo1 * 2f),
                cornerRadius = CornerRadius(t * 0.5f, t * 0.5f),
            )
            drawRoundRect(
                color = glow.copy(alpha = 0.18f),
                topLeft = Offset(offset.x - halo2, offset.y - halo2),
                size = Size(segmentSize.width + halo2 * 2f, segmentSize.height + halo2 * 2f),
                cornerRadius = CornerRadius(t * 0.4f, t * 0.4f),
            )
        }
        drawRoundRect(color = ink, topLeft = offset, size = segmentSize, cornerRadius = corner)
    }
}

internal fun DrawScope.drawRetroBackground(style: RetroStyle) {
    when (style.pattern) {
        RetroPattern.LCD_GRID -> {
            val step = 6.dp.toPx()
            var x = step
            while (x < size.width) {
                drawLine(style.ink.copy(alpha = 0.038f), Offset(x, 0f), Offset(x, size.height), 1f)
                x += step
            }
            var y = step
            while (y < size.height) {
                drawLine(style.ink.copy(alpha = 0.030f), Offset(0f, y), Offset(size.width, y), 1f)
                y += step
            }
        }
        RetroPattern.GAMEBOY_DOTS -> {
            val step = 5.dp.toPx()
            var x = step / 2f
            while (x < size.width) {
                var y = step / 2f
                while (y < size.height) {
                    drawCircle(style.ink.copy(alpha = 0.08f), 0.65.dp.toPx(), Offset(x, y))
                    y += step
                }
                x += step
            }
            var lineY = 0f
            while (lineY < size.height) {
                drawLine(style.ink.copy(alpha = 0.03f), Offset(0f, lineY), Offset(size.width, lineY), 1f)
                lineY += 10.dp.toPx()
            }
        }
        RetroPattern.CRT_SCAN -> {
            drawRect(
                brush = Brush.radialGradient(
                    colors = listOf(style.accent.copy(alpha = 0.10f), Color.Transparent),
                    center = Offset(size.width / 2f, size.height * 0.48f),
                    radius = size.width * 0.95f,
                ),
            )
            val step = 4.dp.toPx()
            var y = 0f
            while (y < size.height) {
                drawLine(style.ink.copy(alpha = 0.04f), Offset(0f, y), Offset(size.width, y), 1f)
                y += step
            }
        }
        RetroPattern.WIN95_DESKTOP -> {
            val step = 8.dp.toPx()
            var x = 0f
            while (x < size.width) {
                drawLine(Color.White.copy(alpha = 0.025f), Offset(x, 0f), Offset(x, size.height), 1f)
                x += step
            }
            var y = 0f
            while (y < size.height) {
                drawLine(Color.Black.copy(alpha = 0.035f), Offset(0f, y), Offset(size.width, y), 1f)
                y += step
            }
            // Faint desktop-window icons in the margins.
            drawWindowGlyph(Offset(size.width - 58.dp.toPx(), size.height * 0.30f), 1f)
            drawWindowGlyph(Offset(size.width - 58.dp.toPx(), size.height * 0.37f), 1f)
        }
        RetroPattern.VAPOR_GRID -> {
            val horizon = size.height * 0.70f
            drawRect(
                brush = Brush.radialGradient(
                    colors = listOf(style.accent.copy(alpha = 0.14f), Color.Transparent),
                    center = Offset(size.width / 2f, horizon),
                    radius = size.width * 0.8f,
                ),
            )
            val gridColor = style.accentAlt.copy(alpha = 0.24f)
            val pink = style.accent.copy(alpha = 0.18f)
            var y = horizon
            var gap = 6.dp.toPx()
            while (y < size.height) {
                drawLine(gridColor, Offset(0f, y), Offset(size.width, y), 1f)
                y += gap
                gap *= 1.38f
            }
            repeat(13) { index ->
                val t = index / 12f
                val topX = size.width / 2f
                val bottomX = -size.width * 0.6f + t * size.width * 2.2f
                drawLine(
                    color = if (index % 2 == 0) gridColor else pink,
                    start = Offset(topX, horizon),
                    end = Offset(bottomX, size.height),
                    strokeWidth = 1.2f,
                )
            }
        }
        RetroPattern.BLUEPRINT -> {
            val minor = 14.dp.toPx()
            val major = 70.dp.toPx()
            var x = 0f
            var i = 0
            while (x < size.width) {
                val color = if (i % 5 == 0) style.ink.copy(alpha = 0.16f) else style.ink.copy(alpha = 0.07f)
                drawLine(color, Offset(x, 0f), Offset(x, size.height), 1f)
                x += minor
                i++
            }
            var y = 0f
            i = 0
            while (y < size.height) {
                val color = if (i % 5 == 0) style.ink.copy(alpha = 0.16f) else style.ink.copy(alpha = 0.07f)
                drawLine(color, Offset(0f, y), Offset(size.width, y), 1f)
                y += minor
                i++
            }
            drawRect(
                color = style.ink.copy(alpha = 0.18f),
                topLeft = Offset(6.dp.toPx(), 6.dp.toPx()),
                size = Size(size.width - 12.dp.toPx(), size.height - 12.dp.toPx()),
                style = Stroke(1.dp.toPx()),
            )
        }
        RetroPattern.WOODGRAIN -> {
            val step = 11.dp.toPx()
            var x = -step
            var index = 0
            while (x < size.width + step) {
                val path = Path()
                path.moveTo(x, 0f)
                var y = 0f
                val phase = index * 0.7f
                while (y <= size.height) {
                    val dx = sin((y / size.height) * PI * 3.0 + phase).toFloat() * 7.dp.toPx() +
                        sin((y / size.height) * PI * 9.0 + phase * 1.7f).toFloat() * 2.dp.toPx()
                    path.lineTo(x + dx, y)
                    y += size.height / 12f
                }
                val color = when (index % 3) {
                    0 -> Color(0x33150B06)
                    1 -> Color(0x22D9A06B)
                    else -> Color(0x11F0C18A)
                }
                drawPath(path, color, style = Stroke(if (index % 4 == 0) 3.dp.toPx() else 1.5.dp.toPx()))
                x += step
                index++
            }
            drawRect(
                brush = Brush.verticalGradient(
                    colors = listOf(Color.Black.copy(alpha = 0.16f), Color.Transparent, Color.Black.copy(alpha = 0.16f)),
                ),
            )
        }
        RetroPattern.PAPER -> {
            val ruled = 22.dp.toPx()
            var y = 34.dp.toPx()
            while (y < size.height) {
                drawLine(style.accentAlt.copy(alpha = 0.13f), Offset(0f, y), Offset(size.width, y), 1f)
                y += ruled
            }
            drawLine(
                style.accentAlt.copy(alpha = 0.20f),
                Offset(26.dp.toPx(), 0f),
                Offset(26.dp.toPx(), size.height),
                1.5f,
            )
            val step = 9.dp.toPx()
            var gy = 0f
            var row = 0
            while (gy < size.height) {
                var gx = 0f
                while (gx < size.width) {
                    val n = ((gx / step).toInt() * 31 + row * 17) % 11
                    if (n < 3) {
                        drawCircle(
                            color = style.ink.copy(alpha = 0.035f),
                            radius = 0.6.dp.toPx(),
                            center = Offset(gx + (n * 1.8f), gy),
                        )
                    }
                    gx += step
                }
                gy += step
                row++
            }
        }
        RetroPattern.LED_METAL -> {
            val step = 4.dp.toPx()
            var y = 0f
            var i = 0
            while (y < size.height) {
                val color = if (i % 2 == 0) Color.White.copy(alpha = 0.022f) else Color.Black.copy(alpha = 0.08f)
                drawLine(color, Offset(0f, y), Offset(size.width, y), 1.2f)
                y += step
                i++
            }
            drawRect(
                brush = Brush.verticalGradient(
                    colors = listOf(Color.White.copy(alpha = 0.04f), Color.Transparent, Color.Black.copy(alpha = 0.18f)),
                ),
            )
        }
        RetroPattern.NONE -> Unit
        RetroPattern.BOTANICAL -> {
            repeat(10) { index ->
                val bx = ((index * 71 + 13) % 100) / 100f * size.width
                val by = ((index * 43 + 9) % 100) / 100f * size.height
                val angle = (index * 53) % 360f
                rotate(angle, Offset(bx, by)) {
                    val stemEnd = by + 84.dp.toPx()
                    drawLine(style.accent.copy(alpha = 0.26f), Offset(bx, by), Offset(bx, stemEnd), 1.8.dp.toPx())
                    repeat(7) { k ->
                        val t = (k + 1) / 8f
                        val yy = by + (stemEnd - by) * t
                        val len = 20.dp.toPx() * (1f - t * 0.55f)
                        drawOval(
                            color = style.accentAlt.copy(alpha = 0.20f),
                            topLeft = Offset(bx - len, yy - 3.2.dp.toPx()),
                            size = Size(len, 6.4.dp.toPx()),
                        )
                        drawOval(
                            color = style.accent.copy(alpha = 0.14f),
                            topLeft = Offset(bx, yy - 3.2.dp.toPx()),
                            size = Size(len, 6.4.dp.toPx()),
                        )
                    }
                }
            }
        }
        RetroPattern.RAINFOREST_RAIN -> {
            drawRect(
                brush = Brush.verticalGradient(
                    listOf(Color(0x0014A090), Color(0x2614A090), Color(0x00060F0D)),
                ),
            )
            repeat(90) { index ->
                val x = ((index * 37 + 5) % 100) / 100f * size.width
                val y = ((index * 61 + 17) % 100) / 100f * size.height
                val len = (18f + (index % 4) * 9f).dp.toPx()
                drawLine(
                    color = style.accentAlt.copy(alpha = if (index % 3 == 0) 0.24f else 0.13f),
                    start = Offset(x, y),
                    end = Offset(x - len * 0.14f, y + len),
                    strokeWidth = if (index % 5 == 0) 1.8.dp.toPx() else 1.1.dp.toPx(),
                    cap = StrokeCap.Round,
                )
            }
            repeat(9) { index ->
                val lx = ((index * 83 + 21) % 100) / 100f * size.width
                val ly = ((index * 47 + 31) % 100) / 100f * size.height
                rotate((index * 67) % 360f, Offset(lx, ly)) {
                    drawOval(
                        color = style.accent.copy(alpha = 0.10f),
                        topLeft = Offset(lx - 30.dp.toPx(), ly - 13.dp.toPx()),
                        size = Size(60.dp.toPx(), 26.dp.toPx()),
                    )
                }
            }
        }
        RetroPattern.ZEN_GARDEN -> {
            val centers = listOf(
                Offset(size.width * 0.25f, size.height * 0.26f),
                Offset(size.width * 0.78f, size.height * 0.58f),
            )
            centers.forEach { centerPoint ->
                for (ring in 1..9) {
                    val radius = ring * 20.dp.toPx()
                    val path = Path()
                    var angle = 0.0
                    while (angle <= 360.0) {
                        val a = Math.toRadians(angle)
                        val wobble = sin((angle * 0.04) + ring * 1.7).toFloat() * 2.6.dp.toPx()
                        val px = centerPoint.x + cos(a).toFloat() * (radius + wobble)
                        val py = centerPoint.y + sin(a).toFloat() * (radius + wobble)
                        if (angle == 0.0) path.moveTo(px, py) else path.lineTo(px, py)
                        angle += 6.0
                    }
                    drawPath(path, style.inkSoft.copy(alpha = 0.20f), style = Stroke(1.3.dp.toPx()))
                }
            }
            val stones = listOf(
                Offset(size.width * 0.58f, size.height * 0.30f) to 20.dp,
                Offset(size.width * 0.68f, size.height * 0.35f) to 12.dp,
                Offset(size.width * 0.20f, size.height * 0.72f) to 16.dp,
            )
            stones.forEach { (point, r) ->
                drawOval(
                    color = Color(0x332F2B24),
                    topLeft = Offset(point.x - r.toPx(), point.y - r.toPx() * 0.62f),
                    size = Size(r.toPx() * 2f, r.toPx() * 1.24f),
                )
                drawOval(
                    color = style.accent.copy(alpha = 0.25f),
                    topLeft = Offset(point.x - r.toPx() * 0.8f, point.y - r.toPx() * 0.5f),
                    size = Size(r.toPx() * 1.2f, r.toPx() * 0.5f),
                )
            }
        }
        RetroPattern.PRISM_RAYS -> {
            val beamColors = listOf(style.accent, style.accentAlt, Color.White, style.accent, style.accentAlt)
            repeat(7) { index ->
                val startX = -size.width * 0.35f + index * size.width * 0.23f
                val color = beamColors[index % beamColors.size]
                drawLine(
                    color = color.copy(alpha = 0.09f),
                    start = Offset(startX, 0f),
                    end = Offset(startX + size.height * 0.45f, size.height),
                    strokeWidth = (42f + (index % 3) * 16f).dp.toPx(),
                    cap = StrokeCap.Butt,
                )
            }
            repeat(5) { index ->
                val x = size.width * (0.12f + index * 0.2f)
                val y = size.height * (0.08f + (index % 2) * 0.12f)
                drawLine(Color.White.copy(alpha = 0.55f), Offset(x - 8.dp.toPx(), y), Offset(x + 8.dp.toPx(), y), 1.4.dp.toPx())
                drawLine(Color.White.copy(alpha = 0.55f), Offset(x, y - 8.dp.toPx()), Offset(x, y + 8.dp.toPx()), 1.4.dp.toPx())
            }
        }
        RetroPattern.FROST_CRYSTALS -> {
            val crystalColor = Color(0xFF74B9E6)
            repeat(12) { index ->
                val cx = ((index * 73 + 9) % 100) / 100f * size.width
                val cy = ((index * 41 + 17) % 100) / 100f * size.height
                val arm = (9f + (index % 3) * 5f).dp.toPx()
                repeat(6) { armIndex ->
                    val angle = Math.toRadians(armIndex * 60.0)
                    val dx = cos(angle).toFloat() * arm
                    val dy = sin(angle).toFloat() * arm
                    drawLine(
                        color = crystalColor.copy(alpha = 0.30f),
                        start = Offset(cx, cy),
                        end = Offset(cx + dx, cy + dy),
                        strokeWidth = 1.3.dp.toPx(),
                        cap = StrokeCap.Round,
                    )
                    val branchAngle = angle + Math.toRadians(45.0)
                    val bx = cx + dx * 0.6f
                    val by = cy + dy * 0.6f
                    drawLine(
                        color = Color.White.copy(alpha = 0.55f),
                        start = Offset(bx, by),
                        end = Offset(
                            bx + cos(branchAngle).toFloat() * arm * 0.36f,
                            by + sin(branchAngle).toFloat() * arm * 0.36f,
                        ),
                        strokeWidth = 1.1.dp.toPx(),
                        cap = StrokeCap.Round,
                    )
                }
                drawCircle(crystalColor.copy(alpha = 0.22f), 2.2.dp.toPx(), Offset(cx, cy))
            }
        }
        RetroPattern.OBSIDIAN_SHEEN -> {
            val sheenColors = listOf(style.accent, style.accentAlt, Color.White, style.accent)
            repeat(6) { index ->
                val startX = -size.width * 0.3f + index * size.width * 0.28f
                drawLine(
                    color = sheenColors[index % sheenColors.size].copy(alpha = 0.08f),
                    start = Offset(startX, 0f),
                    end = Offset(startX + size.height * 0.62f, size.height),
                    strokeWidth = (54f + (index % 3) * 22f).dp.toPx(),
                    cap = StrokeCap.Butt,
                )
            }
            repeat(4) { index ->
                val startX = size.width * 0.1f + index * size.width * 0.28f
                drawLine(
                    color = Color.White.copy(alpha = 0.16f),
                    start = Offset(startX, 0f),
                    end = Offset(startX + size.height * 0.62f, size.height),
                    strokeWidth = 1.2.dp.toPx(),
                )
            }
        }
        RetroPattern.ORGANIC -> {
            val step = 44.dp.toPx()
            var baseY = -size.height * 0.05f
            var index = 0
            while (baseY < size.height * 1.05f) {
                val path = Path()
                var x = 0f
                while (x <= size.width) {
                    val t = x / size.width
                    val y = baseY + sin(t * PI * 2.2 + index * 0.7).toFloat() * 18.dp.toPx() +
                        sin(t * PI * 5.1 + index * 1.3).toFloat() * 7.dp.toPx()
                    if (x == 0f) path.moveTo(x, y) else path.lineTo(x, y)
                    x += size.width / 24f
                }
                drawPath(
                    path,
                    style.accent.copy(alpha = if (index % 2 == 0) 0.10f else 0.055f),
                    style = Stroke(1.6.dp.toPx()),
                )
                baseY += step
                index++
            }
        }
        RetroPattern.AURORA -> {
            val blobs = listOf(
                Triple(Offset(size.width * 0.18f, size.height * 0.24f), size.width * 0.62f, style.accent),
                Triple(Offset(size.width * 0.86f, size.height * 0.42f), size.width * 0.70f, style.accentAlt),
                Triple(Offset(size.width * 0.42f, size.height * 0.76f), size.width * 0.76f, style.accentAlt),
            )
            blobs.forEach { (centerPoint, radius, color) ->
                drawRect(
                    brush = Brush.radialGradient(
                        colors = listOf(color.copy(alpha = 0.22f), Color.Transparent),
                        center = centerPoint,
                        radius = radius,
                    ),
                )
            }
            val ribbon = Path()
            var x = 0f
            while (x <= size.width) {
                val t = x / size.width
                val y = size.height * (0.56f + 0.07f * sin(t * PI * 2.4).toFloat())
                if (x == 0f) ribbon.moveTo(x, y) else ribbon.lineTo(x, y)
                x += size.width / 24f
            }
            drawPath(
                ribbon,
                brush = Brush.linearGradient(listOf(style.accent.copy(alpha = 0.12f), style.accentAlt.copy(alpha = 0.10f))),
                style = Stroke(26.dp.toPx(), cap = StrokeCap.Round),
            )
        }
        RetroPattern.NEON_CIRCUIT -> {
            val step = 30.dp.toPx()
            var x = 0f
            while (x < size.width) {
                drawLine(style.accentAlt.copy(alpha = 0.11f), Offset(x, 0f), Offset(x, size.height), 1f)
                x += step
            }
            var y = 0f
            while (y < size.height) {
                drawLine(style.accentAlt.copy(alpha = 0.09f), Offset(0f, y), Offset(size.width, y), 1f)
                y += step
            }
            repeat(16) { index ->
                val sx = ((index * 97 + 11) % 100) / 100f * size.width
                val sy = ((index * 53 + 7) % 100) / 100f * size.height
                val len = ((index % 4) + 2) * 22.dp.toPx()
                val color = if (index % 2 == 0) style.accent.copy(alpha = 0.22f) else style.accentAlt.copy(alpha = 0.18f)
                if (index % 2 == 0) {
                    drawLine(color, Offset(sx, sy), Offset((sx + len).coerceAtMost(size.width), sy), 1.5.dp.toPx())
                    drawLine(color, Offset((sx + len).coerceAtMost(size.width), sy), Offset((sx + len).coerceAtMost(size.width), (sy + len * 0.55f).coerceAtMost(size.height)), 1.5.dp.toPx())
                } else {
                    drawLine(color, Offset(sx, sy), Offset(sx, (sy + len).coerceAtMost(size.height)), 1.5.dp.toPx())
                    drawLine(color, Offset(sx, (sy + len).coerceAtMost(size.height)), Offset((sx + len * 0.7f).coerceAtMost(size.width), (sy + len).coerceAtMost(size.height)), 1.5.dp.toPx())
                }
                drawCircle(style.accentAlt.copy(alpha = 0.40f), 2.2.dp.toPx(), Offset(sx, sy))
            }
        }
        RetroPattern.HUD -> {
            drawRect(
                color = style.border.copy(alpha = 0.18f),
                topLeft = Offset(8.dp.toPx(), 8.dp.toPx()),
                size = Size(size.width - 16.dp.toPx(), size.height - 16.dp.toPx()),
                style = Stroke(1.dp.toPx()),
            )
            repeat(14) { index ->
                val frac = (index + 1) / 15f
                val yTick = frac * size.height
                drawLine(style.accentAlt.copy(alpha = 0.18f), Offset(0f, yTick), Offset(10.dp.toPx(), yTick), 1.2.dp.toPx())
                drawLine(style.accentAlt.copy(alpha = 0.18f), Offset(size.width - 10.dp.toPx(), yTick), Offset(size.width, yTick), 1.2.dp.toPx())
                val xTick = frac * size.width
                drawLine(style.accentAlt.copy(alpha = 0.18f), Offset(xTick, 0f), Offset(xTick, 10.dp.toPx()), 1.2.dp.toPx())
                drawLine(style.accentAlt.copy(alpha = 0.18f), Offset(xTick, size.height - 10.dp.toPx()), Offset(xTick, size.height), 1.2.dp.toPx())
            }
            drawCircle(style.accent.copy(alpha = 0.06f), size.minDimension * 0.46f, center, style = Stroke(1.dp.toPx()))
            drawLine(style.accent.copy(alpha = 0.10f), Offset(0f, center.y), Offset(size.width, center.y), 1f)
            drawLine(style.accent.copy(alpha = 0.10f), Offset(center.x, 0f), Offset(center.x, size.height), 1f)
        }
        RetroPattern.LEATHER -> {
            val step = 9.dp.toPx()
            var y = 0f
            var row = 0
            while (y < size.height + step) {
                var x = 0f
                while (x < size.width + step) {
                    val dx = if (row % 2 == 0) 0f else step / 2f
                    drawCircle(Color.Black.copy(alpha = 0.10f), 1.7.dp.toPx(), Offset(x + dx, y))
                    drawCircle(style.ink.copy(alpha = 0.035f), 0.7.dp.toPx(), Offset(x + dx + 2.dp.toPx(), y + 2.dp.toPx()))
                    x += step
                }
                y += step
                row++
            }
        }
        RetroPattern.HALFTONE -> {
            val step = 10.dp.toPx()
            val maxR = 3.1.dp.toPx()
            var y = step / 2f
            var row = 0
            while (y < size.height) {
                var x = step / 2f
                while (x < size.width) {
                    val t = x / size.width
                    val u = y / size.height
                    val wave = (sin(t * PI * 2.0).toFloat() * 0.5f + 0.5f) * (cos(u * PI * 3.0).toFloat() * 0.5f + 0.5f)
                    drawCircle(style.ink.copy(alpha = 0.055f), maxR * (0.22f + 0.78f * wave), Offset(x, y))
                    x += step
                }
                y += step
                row++
            }
        }
        RetroPattern.CODE_LINES -> {
            val gutter = 26.dp.toPx()
            drawLine(style.border.copy(alpha = 0.22f), Offset(gutter, 0f), Offset(gutter, size.height), 1f)
            val lineHeight = 16.dp.toPx()
            var y = 24.dp.toPx()
            var row = 0
            while (y < size.height) {
                val indent = ((row * 37) % 5) * 10.dp.toPx()
                val length = ((((row * 53) % 70) + 18) / 100f) * (size.width * 0.56f)
                drawRoundRect(
                    color = if (row % 7 == 0) style.accent.copy(alpha = 0.17f) else style.inkSoft.copy(alpha = 0.10f),
                    topLeft = Offset(gutter + 12.dp.toPx() + indent, y),
                    size = Size(length, 3.dp.toPx()),
                    cornerRadius = CornerRadius(1.5.dp.toPx(), 1.5.dp.toPx()),
                )
                drawCircle(style.inkSoft.copy(alpha = 0.15f), 1.2.dp.toPx(), Offset(17.dp.toPx(), y + 1.5.dp.toPx()))
                y += lineHeight
                row++
            }
        }
        RetroPattern.SNOW -> {
            repeat(46) { index ->
                val x = ((index * 73 + 9) % 100) / 100f * size.width
                val y = ((index * 41 + 13) % 100) / 100f * size.height
                val radius = (1.1f + (index % 3) * 0.8f).dp.toPx()
                val color = if (index % 3 == 0) Color.White.copy(alpha = 0.62f) else style.accentAlt.copy(alpha = 0.48f)
                drawCircle(color, radius, Offset(x, y))
                if (index % 4 == 0) {
                    val arm = radius * 2.6f
                    drawLine(color, Offset(x - arm, y), Offset(x + arm, y), 1f)
                    drawLine(color, Offset(x, y - arm), Offset(x, y + arm), 1f)
                }
            }
        }
        RetroPattern.LEAVES -> {
            val leafColors = listOf(style.accent, style.accentAlt, style.inkSoft)
            repeat(28) { index ->
                val x = ((index * 67 + 11) % 100) / 100f * size.width
                val y = ((index * 39 + 17) % 100) / 100f * size.height
                val color = leafColors[index % leafColors.size].copy(alpha = 0.15f)
                rotate((index * 47) % 360f, Offset(x, y)) {
                    drawOval(
                        color = color,
                        topLeft = Offset(x - 6.dp.toPx(), y - 3.dp.toPx()),
                        size = Size(12.dp.toPx(), 6.dp.toPx()),
                    )
                    drawLine(color, Offset(x - 6.dp.toPx(), y), Offset(x + 6.dp.toPx(), y), 1f)
                }
            }
        }
        RetroPattern.BLOSSOM -> {
            repeat(24) { index ->
                val x = ((index * 61 + 7) % 100) / 100f * size.width
                val y = ((index * 43 + 19) % 100) / 100f * size.height
                val petalR = (4f + (index % 2) * 1.4f).dp.toPx()
                val petalColor = style.accent.copy(alpha = 0.15f)
                val base = (index * 37) % 360
                repeat(5) { p ->
                    val angle = Math.toRadians((base + p * 72).toDouble())
                    drawCircle(
                        color = petalColor,
                        radius = petalR,
                        center = Offset(x + cos(angle).toFloat() * petalR * 1.6f, y + sin(angle).toFloat() * petalR * 1.6f),
                    )
                }
                drawCircle(style.accentAlt.copy(alpha = 0.22f), petalR * 0.75f, Offset(x, y))
            }
        }
    }
}

private fun DrawScope.drawWindowGlyph(topLeft: Offset, alpha: Float) {
    val w = 30.dp.toPx()
    val h = 24.dp.toPx()
    drawRect(Color(0x66C0C0C0), topLeft, Size(w, h))
    drawRect(Color(0x66000080), topLeft, Size(w, 6.dp.toPx()))
    drawRect(Color(0x55FFFFFF), topLeft, Size(w, h), style = Stroke(1f))
}

private fun DrawScope.drawRetroPanelTexture(style: RetroStyle) {
    when (style.pattern) {
        RetroPattern.LCD_GRID -> {
            val step = 5.dp.toPx()
            var x = step
            while (x < size.width) {
                drawLine(style.ink.copy(alpha = 0.032f), Offset(x, 0f), Offset(x, size.height), 1f)
                x += step
            }
            var y = step
            while (y < size.height) {
                drawLine(style.ink.copy(alpha = 0.026f), Offset(0f, y), Offset(size.width, y), 1f)
                y += step
            }
        }
        RetroPattern.GAMEBOY_DOTS -> {
            val step = 5.dp.toPx()
            var x = step / 2f
            while (x < size.width) {
                var y = step / 2f
                while (y < size.height) {
                    drawCircle(style.ink.copy(alpha = 0.055f), 0.55.dp.toPx(), Offset(x, y))
                    y += step
                }
                x += step
            }
        }
        RetroPattern.CRT_SCAN -> {
            val step = 3.5.dp.toPx()
            var y = 0f
            while (y < size.height) {
                drawLine(style.ink.copy(alpha = 0.035f), Offset(0f, y), Offset(size.width, y), 1f)
                y += step
            }
        }
        RetroPattern.VAPOR_GRID -> {
            drawRect(
                brush = Brush.verticalGradient(
                    colors = listOf(style.accent.copy(alpha = 0.07f), Color.Transparent, style.accentAlt.copy(alpha = 0.06f)),
                ),
            )
        }
        RetroPattern.BLUEPRINT -> {
            val step = 12.dp.toPx()
            var x = step
            while (x < size.width) {
                drawLine(style.ink.copy(alpha = 0.06f), Offset(x, 0f), Offset(x, size.height), 1f)
                x += step
            }
            var y = step
            while (y < size.height) {
                drawLine(style.ink.copy(alpha = 0.06f), Offset(0f, y), Offset(size.width, y), 1f)
                y += step
            }
        }
        RetroPattern.PAPER -> {
            val ruled = 22.dp.toPx()
            var y = ruled
            while (y < size.height) {
                drawLine(style.ink.copy(alpha = 0.055f), Offset(0f, y), Offset(size.width, y), 1f)
                y += ruled
            }
        }
        RetroPattern.WIN95_DESKTOP -> {
            drawRect(style.inset.copy(alpha = 0.10f), style = Stroke(2.dp.toPx()))
        }
        else -> Unit
    }
}

internal fun DrawScope.drawRetroOverlay(style: RetroStyle) {
    when (style.pattern) {
        RetroPattern.CRT_SCAN -> {
            val step = 3.2.dp.toPx()
            var y = 0f
            while (y < size.height) {
                drawLine(style.ink.copy(alpha = 0.03f), Offset(0f, y), Offset(size.width, y), 1f)
                y += step
            }
            drawRect(
                brush = Brush.radialGradient(
                    colors = listOf(Color.Transparent, Color(0x66000000)),
                    center = center,
                    radius = size.maxDimension * 0.72f,
                ),
            )
        }
        RetroPattern.VAPOR_GRID -> {
            val step = 4.dp.toPx()
            var y = 0f
            while (y < size.height) {
                drawLine(Color.Black.copy(alpha = 0.055f), Offset(0f, y), Offset(size.width, y), 1f)
                y += step
            }
        }
        RetroPattern.WOODGRAIN, RetroPattern.LED_METAL, RetroPattern.BLUEPRINT -> {
            drawRect(
                brush = Brush.radialGradient(
                    colors = listOf(Color.Transparent, Color.Black.copy(alpha = if (style.id == "blueprint") 0.14f else 0.22f)),
                    center = center,
                    radius = size.maxDimension * 0.72f,
                ),
            )
        }
        RetroPattern.PAPER -> {
            drawRect(
                brush = Brush.radialGradient(
                    colors = listOf(Color.Transparent, Color(0x226B4E2E)),
                    center = center,
                    radius = size.maxDimension * 0.74f,
                ),
            )
        }
        else -> Unit
    }
}
