package live.kairos.android.ui.screens

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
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
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.sin

private enum class RetroPattern {
    LCD_GRID, GAMEBOY_DOTS, CRT_SCAN, WIN95_DESKTOP, VAPOR_GRID,
    BLUEPRINT, WOODGRAIN, PAPER, LED_METAL
}

private enum class RetroDigitStyle { SEGMENTED, GLOW, TEXT, FLIP }

private enum class RetroDialStyle { SEGMENTED, GLOW, OSC, LED, VAPOR, BLUEPRINT }

private data class RetroStyle(
    val id: String,
    val name: String,
    val brandTitle: String = "KAIROS",
    val brandSubtitle: String,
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

private val allRetroStyles = listOf(
    SageLcd, GameBoyDmg, AmberCrt, GreenCrt, RedLed,
    Win95Pc, Vaporwave, Blueprint, Woodgrain, PaperLedger,
)

private fun retroStyle(styleId: String): RetroStyle =
    allRetroStyles.firstOrNull { it.id == styleId } ?: SageLcd

fun retroUsesLightSystemBars(styleId: String): Boolean =
    styleId == "sage" || styleId == "gameboy" || styleId == "paper"

private fun solidBrush(color: Color): Brush = Brush.verticalGradient(listOf(color, color))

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
    onUpgrade: () -> Unit,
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

    Box(
        Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(style.bgTop, style.bgBottom))),
    ) {
        Canvas(Modifier.matchParentSize()) { drawRetroBackground(style) }
        Column(
            Modifier
                .fillMaxSize()
                .padding(horizontal = 14.dp, vertical = 8.dp),
        ) {
            RetroHeader(style = style, state = state, onOpenSettings = onOpenSettings)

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
                Spacer(Modifier.width(6.dp))
                RetroFullscreenButton(style = style, onClick = { onEnterFullScreen(mode) })
            }

            Spacer(Modifier.height(8.dp))
            BoxWithConstraints(
                modifier = Modifier.weight(1f).fillMaxWidth(),
                contentAlignment = Alignment.Center,
            ) {
                val panelHeight = minOf(maxHeight - 4.dp, 520.dp)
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
            RetroEditTimeButton(
                style = style,
                onClick = { if (isPomodoro) editingPomodoroDuration = true else editingElapsed = true },
                modifier = Modifier.align(Alignment.CenterHorizontally),
            )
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
private fun RetroHeader(style: RetroStyle, state: UiState, onOpenSettings: () -> Unit) {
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
                    if (state.offline) "OFFLINE" else "SYNC",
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
            Text(
                state.initials.ifEmpty { "AC" },
                fontFamily = style.labelFont,
                fontSize = 9.5.sp,
                fontWeight = FontWeight.Black,
                letterSpacing = 0.4.sp,
                color = style.ink,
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

private fun DrawScope.drawStyledDial(style: RetroStyle, displaySeconds: Long, progress: Float) {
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

private fun retroTimeText(elapsed: Long): String {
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

private fun DrawScope.drawSevenSegmentTime(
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

private fun DrawScope.drawRetroBackground(style: RetroStyle) {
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

private fun DrawScope.drawRetroOverlay(style: RetroStyle) {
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
