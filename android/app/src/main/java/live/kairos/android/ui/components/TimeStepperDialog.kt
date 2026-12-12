package live.kairos.android.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.Remove
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import live.kairos.android.data.formatDialClock
import live.kairos.android.ui.theme.KairosColors

/**
 * The one time editor in the app: − 23:21 +.
 *
 * Steps are minutes, applied through [onStep] as they are tapped, which lets a
 * caller treat it as live (the timer) or as a settled setting (the Pomodoro
 * duration) without a second interaction.
 */
@Composable
fun TimeStepperDialog(
    title: String,
    seconds: Long,
    minSeconds: Long,
    maxSeconds: Long,
    note: String,
    onStep: (Long) -> Unit,
    onDismiss: () -> Unit,
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = KairosColors.Surface,
        title = { Text(title) },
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
                        enabled = seconds > minSeconds,
                        onClick = { onStep((seconds - 60).coerceAtLeast(minSeconds)) },
                    )
                    Text(
                        formatDialClock(seconds),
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
                        enabled = seconds < maxSeconds,
                        onClick = { onStep((seconds + 60).coerceAtMost(maxSeconds)) },
                    )
                }
                Spacer(Modifier.height(10.dp))
                Text(
                    note,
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
    icon: ImageVector,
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
