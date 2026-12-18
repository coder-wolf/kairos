package live.kairos.android

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.Fullscreen
import androidx.compose.material.icons.outlined.Pause
import androidx.compose.material.icons.outlined.PlayArrow
import androidx.compose.material.icons.outlined.Stop
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import live.kairos.android.data.*
import live.kairos.android.ui.UiState
import live.kairos.android.ui.components.*
import live.kairos.android.ui.theme.KairosColors
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.sin

private val LcdFaceTop = Color(0xFFD4DAC7)
private val LcdFaceBottom = Color(0xFFBCC7AF)
private val LcdInnerFace = Color(0xFFDCE1D0)
private val LcdInk = Color(0xFF1D261F)
private val LcdControl = Color(0xFFBFCBAF)

@Composable
fun TimerLcdPreview(state: UiState) {
    val statusLine = when {
        state.timer == null -> "Ready to start"
        state.timer.running -> "Tracking now"
        else -> "Paused"
    }
    val statusColor = when {
        state.timer?.running == true -> KairosColors.Success
        state.timer != null -> KairosColors.Warning
        else -> KairosColors.TextFaint
    }

    Box(
        Modifier
            .fillMaxSize()
            .background(KairosColors.Bg)
            .background(
                Brush.verticalGradient(
                    0f to LcdControl.copy(alpha = 0.06f),
                    0.40f to Color.Transparent,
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
                Text("v1.4.12", fontSize = 8.5.sp, color = KairosColors.TextFaint)
                Spacer(Modifier.weight(1f))
                SyncPill(false)
                Spacer(Modifier.width(10.dp))
                AccountAvatar(state.initials)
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
                LcdModeSelector()
                Spacer(Modifier.width(4.dp))
                IconButton(onClick = {}, modifier = Modifier.size(36.dp)) {
                    Icon(
                        Icons.Outlined.Fullscreen,
                        contentDescription = "Full screen timer",
                        tint = KairosColors.TextMuted,
                        modifier = Modifier.size(19.dp),
                    )
                }
            }
            Spacer(Modifier.height(4.dp))

            Column(Modifier.weight(1f)) {
                Spacer(Modifier.height(6.dp))
                BoxWithConstraints(
                    modifier = Modifier.weight(1f).fillMaxWidth(),
                    contentAlignment = Alignment.Center,
                ) {
                    val panelWidth = minOf(maxWidth - 12.dp, 360.dp)
                    val panelHeight = minOf(maxHeight - 8.dp, 452.dp)
                    LcdPanel(
                        state = state,
                        modifier = Modifier.size(panelWidth, panelHeight),
                    )
                }
                TextButton(
                    onClick = {},
                    modifier = Modifier.align(Alignment.CenterHorizontally),
                    colors = ButtonDefaults.textButtonColors(contentColor = LcdControl),
                ) {
                    Icon(
                        Icons.Outlined.Edit,
                        contentDescription = null,
                        modifier = Modifier.size(14.dp),
                    )
                    Spacer(Modifier.width(4.dp))
                    Text("Edit time", fontSize = 10.sp)
                }
                LcdControls(state = state)
            }
        }
    }
}

@Composable
private fun LcdPanel(state: UiState, modifier: Modifier = Modifier) {
    val elapsed = state.dialElapsed
    val minutes = (elapsed / 60).coerceAtMost(60)
    val running = state.timer?.running == true
    val shape = RoundedCornerShape(28.dp)
    Box(
        modifier
            .clip(shape)
            .background(Brush.verticalGradient(listOf(LcdFaceTop, LcdFaceBottom)))
            .border(2.dp, Color(0xFF0A0F0C).copy(alpha = 0.55f), shape),
    ) {
        Canvas(Modifier.matchParentSize()) {
            val step = 5.dp.toPx()
            var x = step
            while (x < size.width) {
                drawLine(
                    color = LcdInk.copy(alpha = 0.035f),
                    start = Offset(x, 0f),
                    end = Offset(x, size.height),
                    strokeWidth = 1f,
                )
                x += step
            }
            var y = step
            while (y < size.height) {
                drawLine(
                    color = LcdInk.copy(alpha = 0.028f),
                    start = Offset(0f, y),
                    end = Offset(size.width, y),
                    strokeWidth = 1f,
                )
                y += step
            }
        }
        Column(
            Modifier
                .fillMaxSize()
                .padding(start = 20.dp, top = 14.dp, end = 20.dp, bottom = 14.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                Text(
                    "STOPWATCH",
                    fontFamily = FontFamily.Monospace,
                    fontSize = 8.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 1.8.sp,
                    color = LcdInk.copy(alpha = 0.58f),
                )
                Spacer(Modifier.weight(1f))
                Text(
                    "60 MIN",
                    fontFamily = FontFamily.Monospace,
                    fontSize = 8.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 1.8.sp,
                    color = LcdInk.copy(alpha = 0.58f),
                )
            }
            Spacer(Modifier.height(4.dp))
            Canvas(
                Modifier
                    .weight(1f)
                    .fillMaxWidth(),
            ) {
                val radius = size.minDimension * 0.43f
                val center = Offset(size.width / 2f, size.height / 2f)
                val elapsedProgress = (elapsed / 3600f).coerceIn(0f, 1f)
                val litTicks = floor(elapsedProgress * 60f).toInt()

                drawCircle(color = LcdInnerFace, radius = radius, center = center)
                drawCircle(
                    color = LcdInk.copy(alpha = 0.25f),
                    radius = radius,
                    center = center,
                    style = Stroke(2.dp.toPx()),
                )

                repeat(60) { index ->
                    val major = index % 5 == 0
                    val angle = Math.toRadians((index * 6.0 - 90.0))
                    val cosA = cos(angle).toFloat()
                    val sinA = sin(angle).toFloat()
                    val outer = radius - 8.dp.toPx()
                    val inner = outer - if (major) 14.dp.toPx() else 7.dp.toPx()
                    val tickColor = if (index <= litTicks) {
                        LcdInk.copy(alpha = if (major) 0.95f else 0.80f)
                    } else {
                        LcdInk.copy(alpha = if (major) 0.44f else 0.24f)
                    }
                    drawLine(
                        color = tickColor,
                        start = Offset(center.x + cosA * outer, center.y + sinA * outer),
                        end = Offset(center.x + cosA * inner, center.y + sinA * inner),
                        strokeWidth = if (major) 2.4.dp.toPx() else 1.2.dp.toPx(),
                        cap = StrokeCap.Round,
                    )
                }

                // Long hand: elapsed progress around the 60-minute dial.
                val mainAngle = Math.toRadians((elapsedProgress * 360.0 - 90.0))
                val mainDir = Offset(cos(mainAngle).toFloat(), sin(mainAngle).toFloat())
                val mainLength = radius * 0.70f
                drawLine(
                    color = LcdInk.copy(alpha = 0.30f),
                    start = center - mainDir * 12.dp.toPx(),
                    end = center + mainDir * mainLength,
                    strokeWidth = 6.5.dp.toPx(),
                    cap = StrokeCap.Round,
                )
                drawLine(
                    color = LcdInk,
                    start = center,
                    end = center + mainDir * mainLength,
                    strokeWidth = 6.5.dp.toPx(),
                    cap = StrokeCap.Round,
                )

                // Thin short hand: seconds within the current minute.
                val secondProgress = ((elapsed % 60L) / 60f).coerceIn(0f, 1f)
                val secondAngle = Math.toRadians((secondProgress * 360.0 - 90.0))
                val secondDir = Offset(cos(secondAngle).toFloat(), sin(secondAngle).toFloat())
                drawLine(
                    color = LcdInk.copy(alpha = 0.72f),
                    start = center,
                    end = center + secondDir * (radius * 0.84f),
                    strokeWidth = 2.2.dp.toPx(),
                    cap = StrokeCap.Round,
                )
                drawCircle(LcdInk.copy(alpha = 0.72f), 3.2.dp.toPx(), center + secondDir * (radius * 0.84f))

                drawCircle(color = LcdInk, radius = 8.dp.toPx(), center = center)
                drawCircle(color = LcdInnerFace, radius = 3.dp.toPx(), center = center)
            }
            Spacer(Modifier.height(6.dp))
            Canvas(
                Modifier
                    .fillMaxWidth()
                    .height(68.dp),
            ) {
                val elapsedText = lcdTimeText(elapsed)
                drawSevenSegmentTime(
                    text = elapsedText,
                    ink = LcdInk,
                    ghost = LcdInk.copy(alpha = 0.075f),
                )
            }
            Spacer(Modifier.height(6.dp))
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                Text(
                    "$minutes OF 60 MIN",
                    fontFamily = FontFamily.Monospace,
                    fontSize = 8.5.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 1.1.sp,
                    color = LcdInk.copy(alpha = 0.72f),
                )
                Spacer(Modifier.weight(1f))
                Box(
                    Modifier
                        .size(6.dp)
                        .clip(CircleShape)
                        .background(if (running) LcdInk else LcdInk.copy(alpha = 0.28f)),
                )
                Spacer(Modifier.width(5.dp))
                Text(
                    if (running) "REC" else "READY",
                    fontFamily = FontFamily.Monospace,
                    fontSize = 8.5.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 1.1.sp,
                    color = LcdInk.copy(alpha = 0.72f),
                )
            }
        }
    }
}

private fun lcdTimeText(elapsed: Long): String {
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

private val digitSegments: Map<Char, Set<Int>> = mapOf(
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

private fun androidx.compose.ui.graphics.drawscope.DrawScope.drawSevenSegmentTime(
    text: String,
    ink: Color,
    ghost: Color,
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
            )
            x += digitW + gap
        }
    }
}

private fun androidx.compose.ui.graphics.drawscope.DrawScope.drawSevenSegmentDigit(
    digit: Char,
    x: Float,
    y: Float,
    w: Float,
    h: Float,
    ink: Color,
    ghost: Color,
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
        hRect(topY),                       // 0 top
        vRect(rightX, topY, midY),         // 1 top-right
        vRect(rightX, midY, bottomY),      // 2 bottom-right
        hRect(bottomY),                    // 3 bottom
        vRect(leftX, midY, bottomY),       // 4 bottom-left
        vRect(leftX, topY, midY),          // 5 top-left
        hRect(midY),                       // 6 middle
    )
    for ((offset, segmentSize) in rects) {
        drawRoundRect(color = ghost, topLeft = offset, size = segmentSize, cornerRadius = corner)
    }
    val active = digitSegments[digit] ?: return
    for (index in active) {
        val (offset, segmentSize) = rects[index]
        drawRoundRect(color = ink, topLeft = offset, size = segmentSize, cornerRadius = corner)
    }
}

@Composable
private fun LcdModeSelector() {
    Row(
        modifier = Modifier
            .clip(RoundedCornerShape(12.dp))
            .background(KairosColors.SurfaceAlt)
            .padding(3.dp),
    ) {
        Box(
            Modifier
                .clip(RoundedCornerShape(9.dp))
                .background(LcdControl.copy(alpha = 0.18f))
                .padding(horizontal = 9.dp, vertical = 6.dp),
        ) {
            Text(
                "Timer",
                fontSize = 10.sp,
                fontWeight = FontWeight.Bold,
                color = LcdControl,
            )
        }
        Box(
            Modifier
                .clip(RoundedCornerShape(9.dp))
                .padding(horizontal = 9.dp, vertical = 6.dp),
        ) {
            Text(
                "Pomodoro",
                fontSize = 10.sp,
                fontWeight = FontWeight.SemiBold,
                color = KairosColors.TextFaint,
            )
        }
    }
}

@Composable
private fun LcdControls(state: UiState) {
    Column(Modifier.fillMaxWidth()) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(20.dp))
                .background(KairosColors.Surface.copy(alpha = 0.85f))
                .border(1.dp, KairosColors.Line, RoundedCornerShape(20.dp))
                .padding(12.dp),
        ) {
            KLabel("Working on")
            Spacer(Modifier.height(6.dp))
            ProjectPicker(
                projects = state.projects,
                value = state.selectedProjectId,
                onSelect = {},
            )
        }
        Spacer(Modifier.height(10.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Button(
                onClick = {},
                modifier = Modifier.weight(1f).height(56.dp),
                shape = RoundedCornerShape(18.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = LcdControl,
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
                    onClick = {},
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
