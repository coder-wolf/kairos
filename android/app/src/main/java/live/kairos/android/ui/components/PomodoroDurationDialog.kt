package live.kairos.android.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.Remove
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import live.kairos.android.data.PomodoroPhase
import live.kairos.android.data.PomodoroState
import live.kairos.android.data.label
import live.kairos.android.ui.theme.KairosColors

@Composable
fun PomodoroDurationDialog(
    pomodoro: PomodoroState,
    onDismiss: () -> Unit,
    onSave: (Int) -> Unit,
) {
    val phase = if (pomodoro.engaged) pomodoro.phase else PomodoroPhase.FOCUS
    val initial = when (phase) {
        PomodoroPhase.FOCUS -> pomodoro.focusMinutes
        PomodoroPhase.SHORT_BREAK -> pomodoro.shortBreakMinutes
        PomodoroPhase.LONG_BREAK -> pomodoro.longBreakMinutes
    }
    var minutes by remember(phase, initial) { mutableIntStateOf(initial.coerceIn(1, 180)) }
    val color = pomodoroPhaseColor(phase)
    val presets = when (phase) {
        PomodoroPhase.FOCUS -> listOf(15, 25, 30, 45, 60)
        PomodoroPhase.SHORT_BREAK -> listOf(3, 5, 10, 15)
        PomodoroPhase.LONG_BREAK -> listOf(10, 15, 20, 30)
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = KairosColors.Surface,
        title = {
            Text(
                if (phase == PomodoroPhase.FOCUS) "Focus duration" else "${phase.label} duration",
                fontWeight = FontWeight.ExtraBold,
                letterSpacing = (-0.4).sp,
            )
        },
        text = {
            Column(
                modifier = Modifier.fillMaxWidth(),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.Center,
                ) {
                    IconButton(onClick = { minutes = (minutes - 1).coerceAtLeast(1) }) {
                        Icon(
                            Icons.Outlined.Remove,
                            contentDescription = "Decrease minutes",
                            tint = KairosColors.TextMuted,
                        )
                    }
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(
                            "$minutes",
                            fontSize = 44.sp,
                            fontWeight = FontWeight.ExtraBold,
                            letterSpacing = (-2).sp,
                        )
                        Text("minutes", fontSize = 9.sp, color = KairosColors.TextFaint)
                    }
                    IconButton(onClick = { minutes = (minutes + 1).coerceAtMost(180) }) {
                        Icon(
                            Icons.Outlined.Add,
                            contentDescription = "Increase minutes",
                            tint = KairosColors.TextMuted,
                        )
                    }
                }
                Spacer(Modifier.height(8.dp))
                Row(
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    presets.forEach { preset ->
                        val selected = minutes == preset
                        Text(
                            "$preset",
                            modifier = Modifier
                                .clip(RoundedCornerShape(20.dp))
                                .background(
                                    if (selected) color.copy(alpha = 0.18f) else KairosColors.SurfaceAlt,
                                )
                                .clickable { minutes = preset }
                                .padding(horizontal = 12.dp, vertical = 6.dp),
                            fontSize = 11.sp,
                            fontWeight = if (selected) FontWeight.Bold else FontWeight.SemiBold,
                            color = if (selected) color else KairosColors.TextMuted,
                        )
                    }
                }
                Spacer(Modifier.height(10.dp))
                Text(
                    "1–180 minutes. This updates the current " +
                        if (phase == PomodoroPhase.FOCUS) "focus block." else "break.",
                    fontSize = 9.sp,
                    color = KairosColors.TextFaint,
                    lineHeight = 13.sp,
                )
            }
        },
        confirmButton = {
            TextButton(onClick = { onSave(minutes) }) { Text("Set") }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Cancel") }
        },
    )
}
