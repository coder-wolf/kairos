package live.kairos.android.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import live.kairos.android.data.*
import live.kairos.android.ui.UiState
import live.kairos.android.ui.components.*
import live.kairos.android.ui.theme.KairosColors

@Composable
fun TimerScreen(
    state: UiState,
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
    var conflictTarget by remember { mutableStateOf<FocusMode?>(null) }
    var editingPomodoroDuration by remember { mutableStateOf(false) }
    var editingElapsed by remember { mutableStateOf(false) }
    val pomodoroActive = state.pomodoro.engaged
    val mode = when {
        state.timer != null -> FocusMode.STOPWATCH
        pomodoroActive -> FocusMode.POMODORO
        else -> state.timerMode
    }
    val isPomodoro = mode == FocusMode.POMODORO
    val accentColor = if (isPomodoro) {
        pomodoroPhaseColor(state.pomodoro.phase)
    } else {
        KairosColors.Accent
    }
    val color = accentColor
    val statusLine = when {
        isPomodoro -> "${state.pomodoro.phaseLabel} · Round ${state.pomodoro.completed + 1}"
        state.timer == null -> "Ready to start"
        state.timer.running -> "Tracking now"
        else -> "Paused"
    }
    val statusColor = when {
        isPomodoro -> color
        state.timer?.running == true -> KairosColors.Success
        state.timer != null -> KairosColors.Warning
        else -> KairosColors.TextMuted
    }

    Box(Modifier.fillMaxSize().background(KairosColors.Bg)) {
        Column(
            Modifier
                .fillMaxSize()
                .padding(start = 18.dp, top = 10.dp, end = 18.dp, bottom = 8.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Wordmark(markSize = 28.dp)
                Spacer(Modifier.weight(1f))
                if (state.offline) {
                    SyncPill(true)
                    Spacer(Modifier.width(8.dp))
                }
                AccountAvatar(state.initials, size = 34.dp, onClick = onOpenSettings)
            }
            Spacer(Modifier.height(14.dp))

            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(
                        "Focus",
                        fontSize = 26.sp,
                        fontWeight = FontWeight.ExtraBold,
                        letterSpacing = (-1).sp,
                    )
                    Spacer(Modifier.height(2.dp))
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            Modifier
                                .size(6.dp)
                                .clip(CircleShape)
                                .background(statusColor),
                        )
                        Spacer(Modifier.width(6.dp))
                        Text(
                            statusLine,
                            fontSize = 11.5.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = statusColor,
                        )
                    }
                }
                ModeSelector(
                    mode = mode,
                    enabled = true,
                    isPro = state.isPro,
                    onSelect = { next ->
                        if (state.hasFocus && next != mode) conflictTarget = next else onSelectMode(next)
                    },
                )
                Spacer(Modifier.width(6.dp))
                IconButton(
                    onClick = { onEnterFullScreen(mode) },
                    modifier = Modifier
                        .size(36.dp)
                        .clip(CircleShape)
                        .background(KairosColors.Surface)
                        .border(1.dp, KairosColors.Line, CircleShape),
                ) {
                    Icon(
                        Icons.Outlined.Fullscreen,
                        contentDescription = if (isPomodoro) "Full screen pomodoro" else "Full screen timer",
                        tint = KairosColors.TextMuted,
                        modifier = Modifier.size(18.dp),
                    )
                }
            }
            Spacer(Modifier.height(12.dp))

            BoxWithConstraints(
                modifier = Modifier.weight(1f).fillMaxWidth(),
                contentAlignment = Alignment.Center,
            ) {
                val dialSize = minOf(maxWidth - 64.dp, maxHeight - 84.dp, 320.dp).coerceAtLeast(180.dp)
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(28.dp))
                        .background(KairosColors.Surface)
                        .background(
                            Brush.radialGradient(
                                colors = listOf(accentColor.copy(alpha = 0.13f), Color.Transparent),
                            ),
                        )
                        .border(1.dp, KairosColors.Line, RoundedCornerShape(28.dp)),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    if (isPomodoro) {
                        PomodoroDial(
                            state = state,
                            color = color,
                            modifier = Modifier.padding(top = 18.dp).size(dialSize),
                            onTap = { editingPomodoroDuration = true },
                        )
                        EditHint(
                            text = "Edit duration",
                            onClick = { editingPomodoroDuration = true },
                            modifier = Modifier.padding(top = 6.dp, bottom = 10.dp),
                        )
                    } else {
                        TimerDial(
                            state = state,
                            color = color,
                            modifier = Modifier.padding(top = 18.dp).size(dialSize),
                            onTap = { editingElapsed = true },
                        )
                        EditHint(
                            text = "Edit time",
                            onClick = { editingElapsed = true },
                            modifier = Modifier.padding(top = 6.dp, bottom = 10.dp),
                        )
                    }
                }
            }

            Spacer(Modifier.height(12.dp))
            if (isPomodoro) {
                PomodoroControls(
                    state = state,
                    accentColor = accentColor,
                    onStart = onStartPomodoro,
                    onPause = onPausePomodoro,
                    onResume = onResumePomodoro,
                    onSkip = onSkipPomodoro,
                    onEnd = onEndPomodoro,
                    onProject = onPomodoroProject,
                    onUpgrade = onUpgrade,
                )
            } else {
                TimerControls(
                    state = state,
                    accentColor = accentColor,
                    onStart = onStartTimer,
                    onPause = onPauseTimer,
                    onResume = onResumeTimer,
                    onStop = onStopTimer,
                    onProject = onTimerProject,
                )
            }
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
        val pomodoro = state.pomodoro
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
private fun EditHint(text: String, onClick: () -> Unit, modifier: Modifier = Modifier) {
    Row(
        modifier = modifier
            .clip(RoundedCornerShape(20.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 5.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(
            Icons.Outlined.Edit,
            contentDescription = null,
            tint = KairosColors.TextMuted,
            modifier = Modifier.size(13.dp),
        )
        Spacer(Modifier.width(5.dp))
        Text(text, fontSize = 10.sp, fontWeight = FontWeight.Medium, color = KairosColors.TextMuted)
    }
}

@Composable
private fun TimerDial(state: UiState, color: Color, modifier: Modifier = Modifier, onTap: (() -> Unit)? = null) {
    val elapsed = state.dialElapsed
    BoxWithConstraints(modifier, contentAlignment = Alignment.Center) {
        val dial = minOf(maxWidth, maxHeight).coerceIn(140.dp, 300.dp)
        val timeSize = (dial.value * 0.21f).coerceAtMost(64f).sp
        StopwatchDial(
            progress = (elapsed / 3600f).coerceIn(0f, 1f),
            size = dial,
            color = color,
        ) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(
                    formatDialClock(elapsed),
                    modifier = if (onTap == null) {
                        Modifier
                    } else {
                        Modifier
                            .clip(RoundedCornerShape(10.dp))
                            .clickable(onClick = onTap)
                            .padding(horizontal = 6.dp, vertical = 2.dp)
                    },
                    fontFamily = FontFamily.Default,
                    fontSize = timeSize,
                    fontWeight = FontWeight.Bold,
                    style = TextStyle(fontFeatureSettings = "tnum"),
                    letterSpacing = (-2.5).sp,
                    maxLines = 1,
                )
                Spacer(Modifier.height(8.dp))
                Text(
                    if (elapsed >= 3600) "60+ minutes" else "${(elapsed / 60).coerceAtMost(60)} of 60 min",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.SemiBold,
                    letterSpacing = 0.8.sp,
                    color = KairosColors.TextMuted,
                )
            }
        }
    }
}

@Composable
private fun PomodoroDial(
    state: UiState,
    color: Color,
    modifier: Modifier = Modifier,
    onTap: () -> Unit,
) {
    val pomodoro = state.pomodoro
    val engaged = pomodoro.engaged
    val remaining = if (engaged) pomodoro.remainingNow(state.now) else pomodoro.phaseTotalSeconds
    val progress = if (engaged) pomodoro.progress(state.now) else 0f
    val minutes = (pomodoro.phaseTotalSeconds / 60).coerceAtLeast(1)
    BoxWithConstraints(modifier, contentAlignment = Alignment.Center) {
        val dial = minOf(maxWidth, maxHeight).coerceIn(140.dp, 300.dp)
        val timeSize = (dial.value * 0.21f).coerceAtMost(64f).sp
        PomodoroRing(progress = progress, size = dial, color = color) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(
                    formatMinutes(remaining.toLong()),
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .clickable(onClick = onTap)
                        .padding(horizontal = 6.dp, vertical = 2.dp),
                    fontFamily = FontFamily.Default,
                    fontSize = timeSize,
                    fontWeight = FontWeight.Bold,
                    style = TextStyle(fontFeatureSettings = "tnum"),
                    letterSpacing = (-2.5).sp,
                )
                Spacer(Modifier.height(8.dp))
                Text(
                    if (engaged) {
                        "${pomodoro.phaseLabel} · $minutes min"
                    } else {
                        "Ready · $minutes min focus"
                    },
                    fontSize = 11.sp,
                    fontWeight = FontWeight.SemiBold,
                    letterSpacing = 0.4.sp,
                    color = KairosColors.TextMuted,
                )
            }
        }
    }
}

@Composable
private fun TimerControls(
    state: UiState,
    accentColor: Color,
    onStart: () -> Unit,
    onPause: () -> Unit,
    onResume: () -> Unit,
    onStop: () -> Unit,
    onProject: (String) -> Unit,
) {
    Column(Modifier.fillMaxWidth()) {
        KLabel("Working on", color = KairosColors.TextMuted)
        Spacer(Modifier.height(7.dp))
        ProjectPicker(projects = state.projects, value = state.selectedProjectId, onSelect = onProject)
        Spacer(Modifier.height(12.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Button(
                onClick = {
                    when {
                        state.timer == null -> onStart()
                        state.timer.running -> onPause()
                        else -> onResume()
                    }
                },
                modifier = Modifier.weight(1f).height(56.dp),
                shape = RoundedCornerShape(18.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = accentColor,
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
                    onClick = onStop,
                    modifier = Modifier.size(56.dp),
                    shape = RoundedCornerShape(18.dp),
                    contentPadding = PaddingValues(0.dp),
                    border = BorderStroke(1.dp, KairosColors.Danger.copy(alpha = 0.45f)),
                    colors = ButtonDefaults.outlinedButtonColors(
                        containerColor = KairosColors.Surface,
                        contentColor = KairosColors.Danger,
                    ),
                ) {
                    Icon(Icons.Outlined.Stop, contentDescription = "Stop timer")
                }
            }
        }
    }
}

@Composable
private fun PomodoroControls(
    state: UiState,
    accentColor: Color,
    onStart: () -> Unit,
    onPause: () -> Unit,
    onResume: () -> Unit,
    onSkip: () -> Unit,
    onEnd: () -> Unit,
    onProject: (String) -> Unit,
    onUpgrade: () -> Unit,
) {
    val pomodoro = state.pomodoro
    val interval = pomodoro.rounds.coerceIn(1, 12)
    val cycleDone = pomodoro.completed % interval
    val cycleDisplay = if (pomodoro.completed > 0 && cycleDone == 0) interval else cycleDone
    Column(Modifier.fillMaxWidth()) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            KLabel("Working on", color = KairosColors.TextMuted)
            Spacer(Modifier.weight(1f))
            RoundDots(total = interval, filled = cycleDisplay, color = accentColor)
        }
        Spacer(Modifier.height(7.dp))
        ProjectPicker(projects = state.projects, value = pomodoro.projectId, onSelect = onProject)
        Spacer(Modifier.height(12.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Button(
                onClick = {
                    if (!state.isPro) onUpgrade()
                    else if (pomodoro.running) onPause()
                    else if (pomodoro.engaged) onResume()
                    else onStart()
                },
                modifier = Modifier.weight(1f).height(56.dp),
                shape = RoundedCornerShape(18.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = accentColor,
                    contentColor = KairosColors.Bg,
                ),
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
                    onClick = onSkip,
                    modifier = Modifier.size(56.dp),
                    shape = RoundedCornerShape(18.dp),
                    contentPadding = PaddingValues(0.dp),
                    border = BorderStroke(1.dp, KairosColors.LineStrong),
                    colors = ButtonDefaults.outlinedButtonColors(
                        containerColor = KairosColors.Surface,
                        contentColor = KairosColors.TextMuted,
                    ),
                ) {
                    Icon(Icons.Outlined.SkipNext, contentDescription = "Skip phase")
                }
                OutlinedButton(
                    onClick = onEnd,
                    modifier = Modifier.size(56.dp),
                    shape = RoundedCornerShape(18.dp),
                    contentPadding = PaddingValues(0.dp),
                    border = BorderStroke(1.dp, KairosColors.Danger.copy(alpha = 0.45f)),
                    colors = ButtonDefaults.outlinedButtonColors(
                        containerColor = KairosColors.Surface,
                        contentColor = KairosColors.Danger,
                    ),
                ) {
                    Icon(Icons.Outlined.Stop, contentDescription = "End pomodoro")
                }
            }
        }
    }
}

@Composable
private fun RoundDots(total: Int, filled: Int, color: Color) {
    Row(horizontalArrangement = Arrangement.spacedBy(5.dp), verticalAlignment = Alignment.CenterVertically) {
        repeat(total) { index ->
            Box(
                Modifier
                    .size(6.dp)
                    .clip(CircleShape)
                    .background(if (index < filled) color else KairosColors.SurfaceAlt),
            )
        }
    }
}

@Composable
private fun ModeSelector(
    mode: FocusMode,
    enabled: Boolean,
    isPro: Boolean,
    onSelect: (FocusMode) -> Unit,
) {
    Row(
        modifier = Modifier
            .clip(RoundedCornerShape(14.dp))
            .background(KairosColors.Surface)
            .border(1.dp, KairosColors.Line, RoundedCornerShape(14.dp))
            .padding(4.dp),
    ) {
        ModePill("Timer", mode == FocusMode.STOPWATCH, enabled, KairosColors.Accent, null) {
            onSelect(FocusMode.STOPWATCH)
        }
        ModePill("Pomodoro", mode == FocusMode.POMODORO, enabled, KairosColors.Tomato, if (isPro) null else "PRO") {
            onSelect(FocusMode.POMODORO)
        }
    }
}

@Composable
private fun ModePill(
    label: String,
    selected: Boolean,
    enabled: Boolean,
    color: Color,
    badge: String?,
    onClick: () -> Unit,
) {
    Row(
        modifier = Modifier
            .clip(RoundedCornerShape(10.dp))
            .background(if (selected) color else Color.Transparent)
            .clickable(enabled = enabled, onClick = onClick)
            .padding(horizontal = 10.dp, vertical = 7.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            label,
            fontSize = 10.sp,
            fontWeight = if (selected) FontWeight.Bold else FontWeight.SemiBold,
            color = if (selected) KairosColors.Bg else KairosColors.TextMuted,
        )
        if (badge != null) {
            Spacer(Modifier.width(4.dp))
            Text(
                badge,
                fontSize = 7.sp,
                fontWeight = FontWeight.ExtraBold,
                letterSpacing = 0.5.sp,
                color = if (selected) KairosColors.Bg.copy(alpha = 0.72f) else color.copy(alpha = 0.85f),
            )
        }
    }
}
