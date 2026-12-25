package live.kairos.android.ui.screens

import android.app.Activity
import android.content.Context
import android.content.ContextWrapper
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import live.kairos.android.data.*
import live.kairos.android.ui.UiState
import live.kairos.android.ui.components.*
import live.kairos.android.ui.theme.KairosColors
import live.kairos.android.ui.theme.TimerPalette
import live.kairos.android.ui.theme.TimerPalettes

@Composable
fun FocusFullScreen(
    mode: FocusMode,
    state: UiState,
    palette: TimerPalette = TimerPalettes.CobaltCalm,
    retroStyleId: String? = null,
    onSelectMode: (FocusMode) -> Unit = {},
    onSetElapsed: (Long) -> Unit = {},
    onClose: () -> Unit,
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
    onToggleBillable: () -> Unit,
    onUpgrade: () -> Unit,
) {
    ImmersiveSystemBars()
    KeepScreenOn()
    BackHandler(onBack = onClose)

    if (retroStyleId != null) {
        RetroTimerScreen(
            state = state,
            styleId = retroStyleId,
            onOpenSettings = onClose,
            onEnterFullScreen = {},
            onSelectMode = onSelectMode,
            onStartTimer = onStartTimer,
            onPauseTimer = onPauseTimer,
            onResumeTimer = onResumeTimer,
            onStopTimer = onStopTimer,
            onTimerProject = onTimerProject,
            onStartPomodoro = onStartPomodoro,
            onPausePomodoro = onPausePomodoro,
            onResumePomodoro = onResumePomodoro,
            onSkipPomodoro = onSkipPomodoro,
            onEndPomodoro = onEndPomodoro,
            onPomodoroProject = onPomodoroProject,
            onSetPomodoroDuration = onSetPomodoroDuration,
            onSetElapsed = onSetElapsed,
            onToggleBillable = onToggleBillable,
            onUpgrade = onUpgrade,
            fullScreen = true,
            onExitFullScreen = onClose,
        )
        return
    }

    val isPomodoro = mode == FocusMode.POMODORO
    val pomodoro = state.pomodoro
    var editingDuration by remember { mutableStateOf(false) }
    val timerPalette = palette
    val color = if (isPomodoro) {
        pomodoroPhaseColor(pomodoro.phase)
    } else {
        timerPalette.accent
    }
    val project = if (isPomodoro) state.selectedPomodoroProject else state.selectedProject
    val statusText = if (isPomodoro) {
        pomodoro.phaseLabel
    } else when {
        state.timer == null -> "Ready"
        state.timer.running -> "Live"
        else -> "Paused"
    }
    val statusColor = if (isPomodoro) color else when (statusText) {
        "Live" -> KairosColors.Success
        "Paused" -> KairosColors.Warning
        else -> KairosColors.TextFaint
    }
    val interaction = remember { MutableInteractionSource() }

    Box(
        Modifier
            .fillMaxSize()
            .background(KairosColors.Bg)
            .background(
                Brush.verticalGradient(
                    0f to color.copy(alpha = 0.18f),
                    0.55f to Color.Transparent,
                    1f to Color.Transparent,
                ),
            )
            .clickable(interactionSource = interaction, indication = null, onClick = {}),
    ) {
        Column(
            Modifier
                .fillMaxSize()
                .windowInsetsPadding(WindowInsets.safeDrawing)
                .padding(horizontal = 20.dp, vertical = 12.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(
                    onClick = onClose,
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(KairosColors.SurfaceAlt),
                ) {
                    Icon(
                        Icons.Outlined.FullscreenExit,
                        contentDescription = "Exit full screen",
                        modifier = Modifier.size(19.dp),
                    )
                }
                Spacer(Modifier.width(12.dp))
                Column {
                    Text(if (isPomodoro) "Pomodoro" else "Timer", fontSize = 15.sp, fontWeight = FontWeight.Bold)
                    Text("Full screen focus", fontSize = 9.sp, color = KairosColors.TextFaint)
                }
                Spacer(Modifier.weight(1f))
                StatusChip(statusText, statusColor)
            }

            Box(Modifier.weight(1f).fillMaxWidth()) {
                BoxWithConstraints(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                    val dial = minOf(maxWidth - 24.dp, maxHeight - 44.dp).coerceIn(150.dp, 380.dp)
                    val timeSize = (dial.value * 0.19f).coerceAtMost(78f).sp
                    val labelSize = (dial.value * 0.032f).coerceAtLeast(8f).sp
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        if (isPomodoro) {
                            KLabel("${pomodoro.phase.label} · Round ${pomodoro.completed + 1}")
                        } else {
                            KLabel("Working on")
                        }
                        Spacer(Modifier.height(3.dp))
                        Text(
                            project?.display ?: "No project yet",
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Bold,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        Spacer(Modifier.height(10.dp))

                        if (isPomodoro) {
                            val engaged = pomodoro.engaged
                            val remaining = if (engaged) pomodoro.remainingNow(state.now) else pomodoro.phaseTotalSeconds
                            val progress = if (engaged) pomodoro.progress(state.now) else 0f
                            val minutes = (pomodoro.phaseTotalSeconds / 60).coerceAtLeast(1)
                            PomodoroRing(
                                progress = progress,
                                size = dial,
                                color = color,
                            ) {
                                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                    Text(
                                        formatMinutes(remaining.toLong()),
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(10.dp))
                                            .clickable { editingDuration = true }
                                            .padding(horizontal = 6.dp, vertical = 2.dp),
                                        fontFamily = FontFamily.Default,
                                        fontSize = timeSize,
                                        fontWeight = FontWeight.Bold,
                                        style = TextStyle(fontFeatureSettings = "tnum"),
                                        letterSpacing = (-2.5).sp,
                                    )
                                    Spacer(Modifier.height(6.dp))
                                    Text(
                                        if (engaged) pomodoro.phaseLabel else "Ready to focus",
                                        fontSize = labelSize,
                                        fontWeight = FontWeight.SemiBold,
                                        color = KairosColors.TextMuted,
                                    )
                                    Spacer(Modifier.height(4.dp))
                                    Text(
                                        "$minutes min ${if (pomodoro.phase == PomodoroPhase.FOCUS) "focus" else "break"}",
                                        fontSize = labelSize * 0.9f,
                                        color = KairosColors.TextFaint,
                                    )
                                }
                            }
                        } else {
                            val elapsed = state.timerElapsed
                            StopwatchDial(
                                progress = (elapsed / 3600f).coerceIn(0f, 1f),
                                size = dial,
                                color = color,
                                gradientEnd = timerPalette.accentBright,
                            ) {
                                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                    Text(
                                        formatDialClock(elapsed),
                                        fontFamily = FontFamily.Default,
                                        fontSize = timeSize,
                                        fontWeight = FontWeight.Bold,
                                        style = TextStyle(fontFeatureSettings = "tnum"),
                                        letterSpacing = (-2.5).sp,
                                    )
                                    Spacer(Modifier.height(6.dp))
                                    Text(
                                        if (elapsed >= 3600) "60+ minutes" else "${(elapsed / 60).coerceAtMost(60)} of 60 min",
                                        fontSize = labelSize,
                                        fontWeight = FontWeight.Bold,
                                        letterSpacing = 1.sp,
                                        color = KairosColors.TextFaint,
                                    )
                                    Spacer(Modifier.height(4.dp))
                                    Text(
                                        when {
                                            state.timer == null -> "Ready when you are"
                                            state.timer.running -> "Time is being recorded"
                                            else -> "Timer paused"
                                        },
                                        fontSize = labelSize * 0.9f,
                                        color = KairosColors.TextFaint,
                                    )
                                }
                            }
                        }
                    }
                }
            }

            Spacer(Modifier.height(12.dp))
            if (isPomodoro) {
                ProjectPicker(projects = state.projects, value = pomodoro.projectId, onSelect = onPomodoroProject)
                Spacer(Modifier.height(12.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Button(
                        onClick = {
                            if (!state.isPro) onUpgrade()
                            else if (pomodoro.running) onPausePomodoro()
                            else if (pomodoro.engaged) onResumePomodoro()
                            else onStartPomodoro()
                        },
                        modifier = Modifier.weight(1f).height(56.dp),
                        shape = RoundedCornerShape(18.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = color),
                    ) {
                        Icon(
                            if (pomodoro.running) Icons.Outlined.Pause else Icons.Outlined.PlayArrow,
                            contentDescription = null,
                        )
                        Spacer(Modifier.width(8.dp))
                        Text(
                            if (pomodoro.running) "Pause" else if (pomodoro.engaged) "Resume" else "Start focus",
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                        )
                    }
                    if (pomodoro.engaged) {
                        OutlinedButton(
                            onClick = onSkipPomodoro,
                            modifier = Modifier.size(56.dp),
                            shape = RoundedCornerShape(18.dp),
                            contentPadding = PaddingValues(0.dp),
                        ) {
                            Icon(Icons.Outlined.SkipNext, contentDescription = "Skip phase")
                        }
                        OutlinedButton(
                            onClick = onEndPomodoro,
                            modifier = Modifier.size(56.dp),
                            shape = RoundedCornerShape(18.dp),
                            contentPadding = PaddingValues(0.dp),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = KairosColors.Danger),
                        ) {
                            Icon(Icons.Outlined.Stop, contentDescription = "End pomodoro")
                        }
                    }
                }
            } else {
                Box(Modifier.fillMaxWidth()) {
                    BillableToggleChip(
                        billable = state.billable,
                        onClick = onToggleBillable,
                        modifier = Modifier.align(Alignment.CenterEnd),
                    )
                }
                Spacer(Modifier.height(8.dp))
                ProjectPicker(projects = state.projects, value = state.selectedProjectId, onSelect = onTimerProject)
                Spacer(Modifier.height(12.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Button(
                        onClick = {
                            when {
                                state.timer == null -> onStartTimer()
                                state.timer.running -> onPauseTimer()
                                else -> onResumeTimer()
                            }
                        },
                        modifier = Modifier.weight(1f).height(56.dp),
                        shape = RoundedCornerShape(18.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = timerPalette.accent,
                            contentColor = KairosColors.Bg,
                        ),
                    ) {
                        Icon(
                            if (state.timer?.running == true) Icons.Outlined.Pause else Icons.Outlined.PlayArrow,
                            contentDescription = null,
                        )
                        Spacer(Modifier.width(8.dp))
                        Text(
                            when {
                                state.timer == null -> "Start timer"
                                state.timer.running -> "Pause"
                                else -> "Resume"
                            },
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                        )
                    }
                    if (state.timer != null) {
                        OutlinedButton(
                            onClick = onStopTimer,
                            modifier = Modifier.height(56.dp),
                            shape = RoundedCornerShape(18.dp),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = KairosColors.Danger),
                        ) {
                            Icon(Icons.Outlined.Stop, contentDescription = null, modifier = Modifier.size(17.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("Stop")
                        }
                    }
                }
            }
            Spacer(Modifier.height(8.dp))
            Text(
                if (isPomodoro) {
                    "${pomodoro.completed} rounds today · ${pomodoro.phase.label} phase"
                } else {
                    "One full ring = 60 minutes"
                },
                modifier = Modifier.fillMaxWidth(),
                textAlign = TextAlign.Center,
                fontSize = 9.sp,
                color = KairosColors.TextFaint,
            )
        }
    }

    if (editingDuration) {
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
            onDismiss = { editingDuration = false },
        )
    }
}

@Composable
private fun KeepScreenOn() {
    val view = LocalView.current
    val context = LocalContext.current
    DisposableEffect(view) {
        val window = context.findActivity()?.window
        window?.addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        onDispose {
            window?.clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        }
    }
}

@Composable
private fun ImmersiveSystemBars() {
    val view = LocalView.current
    val context = LocalContext.current
    DisposableEffect(view) {
        val window = context.findActivity()?.window
        val controller = window?.let { WindowCompat.getInsetsController(it, view) }
        controller?.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        controller?.hide(WindowInsetsCompat.Type.systemBars())
        onDispose {
            controller?.show(WindowInsetsCompat.Type.systemBars())
        }
    }
}

private tailrec fun Context.findActivity(): Activity? = when (this) {
    is Activity -> this
    is ContextWrapper -> baseContext.findActivity()
    else -> null
}
