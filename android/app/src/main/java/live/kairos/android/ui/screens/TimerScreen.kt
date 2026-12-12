package live.kairos.android.ui.screens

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
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import live.kairos.android.BuildConfig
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
    val color = if (isPomodoro) {
        pomodoroPhaseColor(state.pomodoro.phase)
    } else {
        colorFromHex(state.timer?.itemColor ?: state.selectedProject?.item?.color, KairosColors.Accent)
    }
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
        else -> KairosColors.TextFaint
    }

    BoxWithConstraints(
        Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    0f to color.copy(alpha = 0.14f),
                    0.42f to Color.Transparent,
                ),
            ),
    ) {
        Column(
            Modifier
                .fillMaxSize()
                .padding(start = 18.dp, top = 12.dp, end = 18.dp, bottom = 8.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Wordmark()
                Spacer(Modifier.width(6.dp))
                Text(
                    "v${BuildConfig.VERSION_NAME}",
                    fontSize = 8.5.sp,
                    color = KairosColors.TextFaint,
                )
                Spacer(Modifier.weight(1f))
                SyncPill(state.offline)
                Spacer(Modifier.width(10.dp))
                AccountAvatar(state.initials, onClick = onOpenSettings)
            }
            Spacer(Modifier.height(12.dp))

            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(
                        "Focus",
                        fontSize = 23.sp,
                        fontWeight = FontWeight.ExtraBold,
                        letterSpacing = (-0.9).sp,
                    )
                    Text(
                        statusLine,
                        fontSize = 10.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = statusColor,
                    )
                }
                ModeSelector(
                    mode = mode,
                    enabled = true,
                    isPro = state.isPro,
                    onSelect = { next ->
                        if (state.hasFocus && next != mode) conflictTarget = next else onSelectMode(next)
                    },
                )
                Spacer(Modifier.width(4.dp))
                IconButton(
                    onClick = { onEnterFullScreen(mode) },
                    modifier = Modifier.size(36.dp),
                ) {
                    Icon(
                        Icons.Outlined.Fullscreen,
                        contentDescription = if (isPomodoro) "Full screen pomodoro" else "Full screen timer",
                        tint = KairosColors.TextMuted,
                        modifier = Modifier.size(19.dp),
                    )
                }
            }
            Spacer(Modifier.height(4.dp))

            Column(Modifier.weight(1f)) {
                Spacer(Modifier.height(6.dp))
                if (isPomodoro) {
                    PomodoroDial(
                        state = state,
                        color = color,
                        modifier = Modifier.weight(1f).fillMaxWidth(),
                        onTap = { editingPomodoroDuration = true },
                    )
                    TextButton(
                        onClick = { editingPomodoroDuration = true },
                        modifier = Modifier.align(Alignment.CenterHorizontally),
                    ) {
                        Icon(
                            Icons.Outlined.Edit,
                            contentDescription = null,
                            modifier = Modifier.size(14.dp),
                        )
                        Spacer(Modifier.width(4.dp))
                        Text("Edit duration", fontSize = 10.sp)
                    }
                } else {
                    TimerDial(
                        state = state,
                        color = color,
                        modifier = Modifier.weight(1f).fillMaxWidth(),
                        onTap = { editingElapsed = true },
                    )
                    TextButton(
                        onClick = { editingElapsed = true },
                        modifier = Modifier.align(Alignment.CenterHorizontally),
                    ) {
                        Icon(
                            Icons.Outlined.Edit,
                            contentDescription = null,
                            modifier = Modifier.size(14.dp),
                        )
                        Spacer(Modifier.width(4.dp))
                        Text("Edit time", fontSize = 10.sp)
                    }
                }
                if (isPomodoro) {
                    PomodoroControls(
                        state = state,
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
                        onStart = onStartTimer,
                        onPause = onPauseTimer,
                        onResume = onResumeTimer,
                        onStop = onStopTimer,
                        onProject = onTimerProject,
                            )
                }
            }
        }
    }

    if (editingElapsed && !isPomodoro) {
        ElapsedEditDialog(
            elapsedSeconds = state.dialElapsed,
            headStart = state.timer == null,
            onStep = onSetElapsed,
            onDismiss = { editingElapsed = false },
        )
    }

    if (editingPomodoroDuration) {
        PomodoroDurationDialog(
            pomodoro = state.pomodoro,
            onDismiss = { editingPomodoroDuration = false },
            onSave = { minutes ->
                onSetPomodoroDuration(minutes)
                editingPomodoroDuration = false
            },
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
private fun TimerDial(state: UiState, color: Color, modifier: Modifier = Modifier, onTap: (() -> Unit)? = null) {
    val elapsed = state.dialElapsed
    BoxWithConstraints(modifier, contentAlignment = Alignment.Center) {
        val dial = minOf(maxWidth - 16.dp, maxHeight - 8.dp).coerceIn(140.dp, 400.dp)
        val timeSize = (dial.value * 0.20f).coerceAtMost(78f).sp
        val labelSize = (dial.value * 0.034f).coerceAtLeast(8.5f).sp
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
                Spacer(Modifier.height(6.dp))
                Text(
                    if (elapsed >= 3600) "60+ minutes" else "${(elapsed / 60).coerceAtMost(60)} of 60 min",
                    fontSize = labelSize,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 1.1.sp,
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
    BoxWithConstraints(modifier.clickable(onClick = onTap), contentAlignment = Alignment.Center) {
        val dial = minOf(maxWidth - 16.dp, maxHeight - 8.dp).coerceIn(140.dp, 400.dp)
        val timeSize = (dial.value * 0.20f).coerceAtMost(78f).sp
        val labelSize = (dial.value * 0.034f).coerceAtLeast(8.5f).sp
        PomodoroRing(progress = progress, size = dial, color = color) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(
                    formatMinutes(remaining.toLong()),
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
                    fontSize = labelSize * 0.92f,
                    letterSpacing = 0.6.sp,
                    color = KairosColors.TextFaint,
                )
                Spacer(Modifier.height(3.dp))
                Text(
                    "Tap to change",
                    fontSize = labelSize * 0.8f,
                    color = color.copy(alpha = 0.75f),
                )
            }
        }
    }
}

@Composable
private fun TimerControls(
    state: UiState,
    onStart: () -> Unit,
    onPause: () -> Unit,
    onResume: () -> Unit,
    onStop: () -> Unit,
    onProject: (String) -> Unit,
) {
    Column(Modifier.fillMaxWidth()) {
        SessionPanel {
            KLabel("Working on")
            Spacer(Modifier.height(6.dp))
            ProjectPicker(projects = state.projects, value = state.selectedProjectId, onSelect = onProject)
        }
        Spacer(Modifier.height(10.dp))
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
                    colors = ButtonDefaults.outlinedButtonColors(contentColor = KairosColors.Danger),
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
        SessionPanel {
            Row(verticalAlignment = Alignment.CenterVertically) {
                KLabel("Working on")
                Spacer(Modifier.weight(1f))
                RoundDots(total = interval, filled = cycleDisplay, color = pomodoroPhaseColor(pomodoro.phase))
            }
            Spacer(Modifier.height(6.dp))
            ProjectPicker(projects = state.projects, value = pomodoro.projectId, onSelect = onProject)
        }
        Spacer(Modifier.height(10.dp))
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
                colors = ButtonDefaults.buttonColors(containerColor = pomodoroPhaseColor(pomodoro.phase)),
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
                ) {
                    Icon(Icons.Outlined.SkipNext, contentDescription = "Skip phase")
                }
                OutlinedButton(
                    onClick = onEnd,
                    modifier = Modifier.size(56.dp),
                    shape = RoundedCornerShape(18.dp),
                    contentPadding = PaddingValues(0.dp),
                    colors = ButtonDefaults.outlinedButtonColors(contentColor = KairosColors.Danger),
                ) {
                    Icon(Icons.Outlined.Stop, contentDescription = "End pomodoro")
                }
            }
        }
    }
}

@Composable
private fun SessionPanel(content: @Composable ColumnScope.() -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(20.dp))
            .background(KairosColors.Surface.copy(alpha = 0.85f))
            .border(1.dp, KairosColors.Line, RoundedCornerShape(20.dp))
            .padding(12.dp),
        content = content,
    )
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
            .clip(RoundedCornerShape(12.dp))
            .background(KairosColors.SurfaceAlt)
            .padding(3.dp),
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
            .clip(RoundedCornerShape(9.dp))
            .background(if (selected) color.copy(alpha = 0.18f) else Color.Transparent)
            .clickable(enabled = enabled, onClick = onClick)
            .padding(horizontal = 9.dp, vertical = 6.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            label,
            fontSize = 10.sp,
            fontWeight = if (selected) FontWeight.Bold else FontWeight.SemiBold,
            color = if (selected) color else KairosColors.TextFaint,
        )
        if (badge != null) {
            Spacer(Modifier.width(4.dp))
            Text(
                badge,
                fontSize = 7.sp,
                fontWeight = FontWeight.ExtraBold,
                letterSpacing = 0.5.sp,
                color = color.copy(alpha = 0.85f),
            )
        }
    }
}

@Composable
private fun ElapsedEditDialog(
    elapsedSeconds: Long,
    headStart: Boolean,
    onStep: (Long) -> Unit,
    onDismiss: () -> Unit,
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = KairosColors.Surface,
        title = { Text("Elapsed time") },
        text = {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(18.dp))
                        .background(KairosColors.SurfaceAlt)
                        .border(1.dp, KairosColors.Line, RoundedCornerShape(18.dp))
                        .padding(horizontal = 6.dp, vertical = 4.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    StepButton(
                        icon = Icons.Outlined.Remove,
                        description = "One minute less",
                        enabled = elapsedSeconds > 0,
                        onClick = { onStep(elapsedSeconds - 60) },
                    )
                    Text(
                        formatDialClock(elapsedSeconds),
                        modifier = Modifier.weight(1f),
                        textAlign = TextAlign.Center,
                        fontFamily = FontFamily.Default,
                        fontSize = 26.sp,
                        fontWeight = FontWeight.Bold,
                        style = TextStyle(fontFeatureSettings = "tnum"),
                        letterSpacing = (-0.8).sp,
                        maxLines = 1,
                    )
                    StepButton(
                        icon = Icons.Outlined.Add,
                        description = "One minute more",
                        enabled = true,
                        onClick = { onStep(elapsedSeconds + 60) },
                    )
                }
                Spacer(Modifier.height(10.dp))
                Text(
                    if (headStart) {
                        "A minute per tap. The timer starts with this already on the clock, so its start is backdated to match."
                    } else {
                        "A minute per tap. The timer's start moves with it, so the entry matches the time shown."
                    },
                    fontSize = 11.sp,
                    color = KairosColors.TextFaint,
                    textAlign = TextAlign.Center,
                )
            }
        },
        confirmButton = { TextButton(onClick = onDismiss) { Text("Done") } },
    )
}

@Composable
private fun StepButton(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    description: String,
    enabled: Boolean,
    onClick: () -> Unit,
) {
    FilledIconButton(
        onClick = onClick,
        enabled = enabled,
        modifier = Modifier.size(42.dp),
        shape = CircleShape,
        colors = IconButtonDefaults.filledIconButtonColors(
            containerColor = KairosColors.Surface,
            contentColor = KairosColors.Text,
            disabledContainerColor = KairosColors.SurfaceAlt,
            disabledContentColor = KairosColors.TextFaint,
        ),
    ) {
        Icon(icon, contentDescription = description, modifier = Modifier.size(20.dp))
    }
}
