package live.kairos.android.ui.components

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Check
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.Coffee
import androidx.compose.material.icons.outlined.Folder
import androidx.compose.material.icons.outlined.Info
import androidx.compose.material.icons.outlined.KeyboardArrowDown
import androidx.compose.material.icons.outlined.LocalFireDepartment
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material.icons.outlined.Spa
import androidx.compose.material3.*
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import live.kairos.android.R
import live.kairos.android.data.*
import live.kairos.android.ui.theme.KairosColors
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId
import kotlin.math.cos
import kotlin.math.sin

@Composable
fun KairosMark(size: Dp = 38.dp) {
    // Actual brand mark (purple rounded square, drawn K + dot) — see
    // web/public/brand/kairos-mark.png, kept in sync from there.
    Image(
        painter = painterResource(R.drawable.kairos_mark),
        contentDescription = null,
        contentScale = ContentScale.FillBounds,
        modifier = Modifier
            .size(size)
            .clip(RoundedCornerShape(size * 0.29f)),
    )
}

@Composable
fun Wordmark(markSize: Dp = 34.dp) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        KairosMark(markSize)
        Spacer(Modifier.width(9.dp))
        Text(
            "kairos",
            fontSize = 19.sp,
            fontWeight = FontWeight.ExtraBold,
            letterSpacing = (-0.6).sp,
        )
    }
}

@Composable
fun SyncPill(
    offline: Boolean,
    loading: Boolean = false,
    onClick: (() -> Unit)? = null,
) {
    val color = if (offline) KairosColors.Warning else KairosColors.Success
    val shape = RoundedCornerShape(20.dp)
    Row(
        modifier = Modifier
            .clip(shape)
            .background(KairosColors.SurfaceAlt)
            .border(1.dp, KairosColors.Line, shape)
            .then(if (onClick != null) Modifier.clickable(enabled = !loading, onClick = onClick) else Modifier)
            .padding(horizontal = 9.dp, vertical = 5.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (loading) {
            CircularProgressIndicator(
                modifier = Modifier.size(9.dp),
                strokeWidth = 1.5.dp,
                color = KairosColors.TextMuted,
            )
        } else {
            Box(Modifier.size(5.dp).clip(CircleShape).background(color))
        }
        Spacer(Modifier.width(6.dp))
        Text(
            if (loading) "Syncing…" else "Sync now",
            fontSize = 10.sp,
            fontWeight = FontWeight.SemiBold,
            color = if (offline) KairosColors.Warning else KairosColors.TextMuted,
        )
    }
}

@Composable
fun AccountAvatar(initials: String, size: Dp = 36.dp, onClick: (() -> Unit)? = null) {
    Box(
        modifier = Modifier
            .size(size)
            .clip(CircleShape)
            .background(KairosColors.SurfaceAlt)
            .border(1.dp, KairosColors.LineStrong, CircleShape)
            .then(if (onClick != null) Modifier.clickable(onClick = onClick) else Modifier),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            initials,
            fontSize = (size.value * 0.3f).sp,
            fontWeight = FontWeight.Bold,
            color = KairosColors.TextMuted,
        )
    }
}

@Composable
fun SettingsIconButton(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    size: Dp = 36.dp,
) {
    Box(
        modifier = modifier
            .size(size)
            .clip(CircleShape)
            .background(KairosColors.SurfaceAlt)
            .border(1.dp, KairosColors.LineStrong, CircleShape)
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        Icon(
            Icons.Outlined.Settings,
            contentDescription = "Settings",
            tint = KairosColors.TextMuted,
            modifier = Modifier.size((size.value * 0.48f).dp),
        )
    }
}

@Composable
fun SectionCard(
    modifier: Modifier = Modifier,
    color: Color = KairosColors.Surface,
    borderColor: Color = KairosColors.Line,
    content: @Composable ColumnScope.() -> Unit,
) {
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(22.dp))
            .background(color)
            .border(1.dp, borderColor, RoundedCornerShape(22.dp))
            .padding(18.dp),
        content = content,
    )
}

@Composable
fun KLabel(text: String, color: Color = KairosColors.TextFaint) {
    Text(
        text.uppercase(),
        fontSize = 9.5.sp,
        fontWeight = FontWeight.Bold,
        letterSpacing = 1.15.sp,
        color = color,
    )
}

@Composable
fun MessageBanner(message: String, onDismiss: () -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 8.dp)
            .clip(RoundedCornerShape(14.dp))
            .background(KairosColors.Warning.copy(alpha = 0.12f))
            .border(1.dp, KairosColors.Warning.copy(alpha = 0.3f), RoundedCornerShape(14.dp))
            .padding(start = 13.dp, end = 6.dp, top = 9.dp, bottom = 9.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(
            Icons.Outlined.Info,
            contentDescription = null,
            tint = KairosColors.Warning,
            modifier = Modifier.size(16.dp),
        )
        Spacer(Modifier.width(8.dp))
        Text(
            message,
            modifier = Modifier.weight(1f),
            fontSize = 11.5.sp,
            lineHeight = 16.sp,
            fontWeight = FontWeight.SemiBold,
            color = KairosColors.Warning,
        )
        IconButton(onClick = onDismiss, modifier = Modifier.size(30.dp)) {
            Icon(
                Icons.Outlined.Close,
                contentDescription = "Dismiss",
                tint = KairosColors.Warning,
                modifier = Modifier.size(15.dp),
            )
        }
    }
}

@Composable
fun ProjectPicker(
    projects: List<ProjectOption>,
    value: String,
    onSelect: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    var expanded by remember { mutableStateOf(false) }
    var triggerWidth by remember { mutableStateOf(0.dp) }
    val density = LocalDensity.current
    val selected = projects.firstOrNull { it.item.id == value } ?: projects.firstOrNull()
    val selectedIsNone = selected == null || selected.item.id.isEmpty()
    val selectedColor = if (selectedIsNone) {
        KairosColors.TextMuted
    } else {
        colorFromHex(selected?.item?.color, KairosColors.Accent)
    }
    val triggerShape = RoundedCornerShape(16.dp)
    val chevronRotation by animateFloatAsState(
        targetValue = if (expanded) 180f else 0f,
        label = "project-picker-chevron",
    )

    Box(
        modifier.onGloballyPositioned { coordinates ->
            triggerWidth = with(density) { coordinates.size.width.toDp() }
        },
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(triggerShape)
                .background(
                    Brush.verticalGradient(
                        listOf(
                            KairosColors.SurfaceRaised,
                            KairosColors.SurfaceAlt.copy(alpha = 0.92f),
                        ),
                    ),
                )
                .border(
                    width = 1.dp,
                    color = if (expanded) KairosColors.Accent.copy(alpha = 0.55f) else KairosColors.LineStrong,
                    shape = triggerShape,
                )
                .clickable(onClickLabel = "Choose project") { expanded = true }
                .padding(horizontal = 8.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                modifier = Modifier
                    .size(36.dp)
                    .clip(RoundedCornerShape(11.dp))
                    .background(selectedColor.copy(alpha = 0.15f))
                    .border(1.dp, selectedColor.copy(alpha = 0.34f), RoundedCornerShape(11.dp)),
                contentAlignment = Alignment.Center,
            ) {
                if (selectedIsNone) {
                    Icon(
                        Icons.Outlined.Folder,
                        contentDescription = null,
                        tint = KairosColors.TextMuted,
                        modifier = Modifier.size(17.dp),
                    )
                } else {
                    Box(
                        Modifier
                            .size(11.dp)
                            .clip(RoundedCornerShape(4.dp))
                            .background(selectedColor),
                    )
                }
            }
            Spacer(Modifier.width(9.dp))
            Column(Modifier.weight(1f)) {
                Text(
                    if (selectedIsNone) "No project" else selected?.label ?: "No project",
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = (-0.1).sp,
                    color = KairosColors.Text,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                Spacer(Modifier.height(2.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        Modifier
                            .size(5.dp)
                            .clip(CircleShape)
                            .background(if (selectedIsNone) KairosColors.TextFaint else selectedColor),
                    )
                    Spacer(Modifier.width(5.dp))
                    Text(
                        if ((selected?.depth ?: 0) > 0) "Sub-project · tap to switch" else "Tap to switch project",
                        fontSize = 8.8.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = KairosColors.TextFaint,
                        letterSpacing = 0.25.sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }
            Spacer(Modifier.width(6.dp))
            Box(
                modifier = Modifier
                    .size(28.dp)
                    .clip(RoundedCornerShape(9.dp))
                    .background(KairosColors.Surface.copy(alpha = 0.72f))
                    .border(1.dp, KairosColors.Line, RoundedCornerShape(9.dp)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    Icons.Outlined.KeyboardArrowDown,
                    contentDescription = null,
                    tint = if (expanded) KairosColors.Accent else KairosColors.TextMuted,
                    modifier = Modifier.size(18.dp).rotate(chevronRotation),
                )
            }
        }

        val menuShape = RoundedCornerShape(16.dp)
        DropdownMenu(
            expanded = expanded,
            onDismissRequest = { expanded = false },
            modifier = Modifier
                .width(triggerWidth.coerceAtLeast(250.dp))
                .clip(menuShape)
                .background(KairosColors.SurfaceRaised, menuShape)
                .border(1.dp, KairosColors.LineStrong, menuShape)
                .heightIn(max = 380.dp),
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(start = 14.dp, end = 14.dp, top = 10.dp, bottom = 7.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    "SWITCH PROJECT",
                    fontSize = 8.5.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 1.05.sp,
                    color = KairosColors.TextFaint,
                )
                Spacer(Modifier.weight(1f))
                Text(
                    "${projects.count { it.item.id.isNotEmpty() }} available",
                    fontSize = 8.5.sp,
                    fontWeight = FontWeight.Medium,
                    color = KairosColors.TextFaint,
                )
            }
            HorizontalDivider(
                modifier = Modifier.padding(horizontal = 10.dp),
                thickness = 1.dp,
                color = KairosColors.Line,
            )
            Spacer(Modifier.height(5.dp))
            projects.forEach { project ->
                val isSelected = selected?.item?.id == project.item.id
                ProjectPickerMenuItem(
                    project = project,
                    selected = isSelected,
                    onClick = {
                        expanded = false
                        onSelect(project.item.id)
                    },
                )
            }
            Spacer(Modifier.height(5.dp))
        }
    }
}

@Composable
private fun ProjectPickerMenuItem(
    project: ProjectOption,
    selected: Boolean,
    onClick: () -> Unit,
) {
    val noProject = project.item.id.isEmpty()
    val color = if (noProject) KairosColors.TextMuted else colorFromHex(project.item.color, KairosColors.Accent)
    val shape = RoundedCornerShape(11.dp)
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 6.dp, vertical = 1.dp)
            .clip(shape)
            .background(if (selected) KairosColors.AccentSoft.copy(alpha = 0.85f) else Color.Transparent)
            .clickable(onClick = onClick)
            .padding(horizontal = 6.dp, vertical = 7.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (project.depth > 0) {
            Spacer(Modifier.width((project.depth * 11).dp))
            Box(
                Modifier
                    .width(2.dp)
                    .height(18.dp)
                    .clip(RoundedCornerShape(2.dp))
                    .background(KairosColors.LineStrong),
            )
            Spacer(Modifier.width(7.dp))
        }
        Box(
            modifier = Modifier
                .size(32.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(color.copy(alpha = if (selected) 0.22f else 0.12f))
                .border(
                    1.dp,
                    color.copy(alpha = if (selected) 0.5f else 0.22f),
                    RoundedCornerShape(10.dp),
                ),
            contentAlignment = Alignment.Center,
        ) {
            if (noProject) {
                Icon(
                    Icons.Outlined.Folder,
                    contentDescription = null,
                    tint = KairosColors.TextMuted,
                    modifier = Modifier.size(15.dp),
                )
            } else {
                Box(
                    Modifier
                        .size(10.dp)
                        .clip(RoundedCornerShape(4.dp))
                        .background(color),
                )
            }
        }
        Spacer(Modifier.width(10.dp))
        Column(Modifier.weight(1f)) {
            Text(
                project.label,
                fontSize = 12.5.sp,
                fontWeight = if (selected) FontWeight.ExtraBold else FontWeight.SemiBold,
                letterSpacing = (-0.1).sp,
                color = KairosColors.Text,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Spacer(Modifier.height(2.dp))
            Text(
                when {
                    noProject -> "Track without a project"
                    project.depth > 0 -> "Sub-project"
                    else -> "Project"
                },
                fontSize = 8.5.sp,
                fontWeight = FontWeight.Medium,
                color = KairosColors.TextFaint,
                maxLines = 1,
            )
        }
        if (selected) {
            Box(
                modifier = Modifier
                    .size(22.dp)
                    .clip(CircleShape)
                    .background(KairosColors.Accent),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    Icons.Outlined.Check,
                    contentDescription = "Selected",
                    tint = KairosColors.Bg,
                    modifier = Modifier.size(13.dp),
                )
            }
        } else {
            Spacer(Modifier.width(22.dp))
        }
    }
}

@Composable
fun MiniDayTimeline(
    day: LocalDate,
    sessions: List<SessionDto>,
    timer: ActiveTimer?,
    pomodoro: PomodoroState,
    zone: ZoneId,
    isToday: Boolean,
    modifier: Modifier = Modifier,
) {
    Canvas(modifier.fillMaxWidth().height(74.dp)) {
        val radius = 14.dp.toPx()
        drawRoundRect(
            color = KairosColors.SurfaceAlt,
            size = size,
            cornerRadius = CornerRadius(radius, radius),
        )
        for (hour in listOf(6, 12, 18)) {
            val x = size.width * hour / 24f
            drawLine(KairosColors.Line, Offset(x, 0f), Offset(x, size.height), 1f)
        }
        val dayStart = instantAt(day, LocalTime.MIDNIGHT, zone).toEpochMilli()
        val top = 22.dp.toPx()
        val height = 30.dp.toPx()
        fun drawBlock(startMs: Long, endMs: Long, color: Color, alpha: Float) {
            val start = ((startMs - dayStart) / 86_400_000.0).coerceIn(0.0, 1.0)
            val end = ((endMs - dayStart) / 86_400_000.0).coerceIn(0.0, 1.0)
            if (end <= start) return
            drawRoundRect(
                color = color.copy(alpha = alpha),
                topLeft = Offset((start * size.width).toFloat(), top),
                size = Size((end - start).toFloat() * size.width, height),
                cornerRadius = CornerRadius(5.dp.toPx(), 5.dp.toPx()),
            )
        }
        sessions.forEach {
            drawBlock(
                instantOf(it.startTime).toEpochMilli(),
                instantOf(it.endTime).toEpochMilli(),
                colorFromHex(it.itemColor),
                0.75f,
            )
        }
        timer?.let {
            drawBlock(it.startedAt, it.startedAt + it.elapsedSeconds() * 1000, colorFromHex(it.itemColor), 0.95f)
        }
        if (pomodoro.engaged && pomodoro.phase == PomodoroPhase.FOCUS && pomodoro.phaseStartedAtEpochMs != null) {
            val start = pomodoro.phaseStartedAtEpochMs!!
            val end = start + pomodoro.elapsedSeconds() * 1000
            drawBlock(start, end, KairosColors.Tomato, 0.9f)
        }
        if (isToday) {
            val now = LocalTime.now(zone)
            val x = ((now.hour * 3600 + now.minute * 60 + now.second) / 86400.0 * size.width).toFloat()
            drawLine(KairosColors.Accent, Offset(x, 8.dp.toPx()), Offset(x, size.height - 8.dp.toPx()), 2.dp.toPx(), StrokeCap.Round)
            drawCircle(KairosColors.Accent, 3.5.dp.toPx(), Offset(x, 8.dp.toPx()))
        }
    }
}

@Composable
fun StopwatchDial(
    progress: Float,
    size: Dp,
    color: Color,
    modifier: Modifier = Modifier,
    gradientEnd: Color = color,
    content: @Composable BoxScope.() -> Unit,
) {
    Box(modifier.size(size), contentAlignment = Alignment.Center) {
        Canvas(Modifier.matchParentSize()) {
            val stroke = 14.dp.toPx()
            val ringRadius = (this.size.minDimension - stroke) / 2f - 11.dp.toPx()
            val c = center
            val outer = this.size.minDimension / 2f - 2.dp.toPx()
            repeat(60) { index ->
                val major = index % 5 == 0
                val angle = Math.toRadians((index * 6 - 90).toDouble())
                val inner = outer - (if (major) 7.dp.toPx() else 4.dp.toPx())
                val cosA = cos(angle).toFloat()
                val sinA = sin(angle).toFloat()
                drawLine(
                    color = if (major) KairosColors.TextFaint else KairosColors.LineStrong,
                    start = Offset(c.x + cosA * outer, c.y + sinA * outer),
                    end = Offset(c.x + cosA * inner, c.y + sinA * inner),
                    strokeWidth = if (major) 1.4.dp.toPx() else 0.8.dp.toPx(),
                )
            }
            drawCircle(color = KairosColors.SurfaceAlt, radius = ringRadius, style = Stroke(stroke))
            val sweep = 360f * progress.coerceIn(0f, 1f)
            if (sweep > 0f) {
                drawArc(
                    color = color.copy(alpha = 0.12f),
                    startAngle = -90f,
                    sweepAngle = sweep,
                    useCenter = false,
                    style = Stroke(stroke + 12.dp.toPx(), cap = StrokeCap.Round),
                    topLeft = Offset(c.x - ringRadius, c.y - ringRadius),
                    size = Size(ringRadius * 2f, ringRadius * 2f),
                )
                drawArc(
                    color = color.copy(alpha = 0.05f),
                    startAngle = -90f,
                    sweepAngle = sweep,
                    useCenter = false,
                    style = Stroke(stroke + 26.dp.toPx(), cap = StrokeCap.Round),
                    topLeft = Offset(c.x - ringRadius, c.y - ringRadius),
                    size = Size(ringRadius * 2f, ringRadius * 2f),
                )
                drawArc(
                    brush = Brush.linearGradient(
                        colors = listOf(color, gradientEnd),
                        start = Offset(c.x - ringRadius, c.y - ringRadius),
                        end = Offset(c.x + ringRadius, c.y + ringRadius),
                    ),
                    startAngle = -90f,
                    sweepAngle = sweep,
                    useCenter = false,
                    style = Stroke(stroke, cap = StrokeCap.Round),
                    topLeft = Offset(c.x - ringRadius, c.y - ringRadius),
                    size = Size(ringRadius * 2f, ringRadius * 2f),
                )
            }
        }
        content()
    }
}

fun pomodoroPhaseColor(phase: PomodoroPhase): Color = when (phase) {
    PomodoroPhase.SHORT_BREAK -> KairosColors.Success
    PomodoroPhase.LONG_BREAK -> KairosColors.Accent
    else -> KairosColors.Tomato
}

fun pomodoroPhaseIcon(phase: PomodoroPhase): ImageVector = when (phase) {
    PomodoroPhase.SHORT_BREAK -> Icons.Outlined.Coffee
    PomodoroPhase.LONG_BREAK -> Icons.Outlined.Spa
    else -> Icons.Outlined.LocalFireDepartment
}

@Composable
fun PomodoroRing(
    progress: Float,
    size: Dp,
    color: Color,
    modifier: Modifier = Modifier,
    content: @Composable BoxScope.() -> Unit,
) {
    Box(modifier.size(size), contentAlignment = Alignment.Center) {
        Canvas(Modifier.matchParentSize()) {
            val stroke = 14.dp.toPx()
            val radius = (this.size.minDimension - stroke) / 2f - 12.dp.toPx()
            val topLeft = Offset(
                (this.size.width - radius * 2f) / 2f,
                (this.size.height - radius * 2f) / 2f,
            )
            val arcSize = Size(radius * 2f, radius * 2f)
            drawCircle(
                color = KairosColors.LineStrong,
                radius = radius,
                style = Stroke(stroke),
            )
            val sweep = 360f * progress.coerceIn(0f, 1f)
            if (sweep > 0f) {
                drawArc(
                    color = color.copy(alpha = 0.12f),
                    startAngle = -90f,
                    sweepAngle = sweep,
                    useCenter = false,
                    style = Stroke(stroke + 12.dp.toPx(), cap = StrokeCap.Round),
                    topLeft = topLeft,
                    size = arcSize,
                )
                drawArc(
                    color = color.copy(alpha = 0.05f),
                    startAngle = -90f,
                    sweepAngle = sweep,
                    useCenter = false,
                    style = Stroke(stroke + 24.dp.toPx(), cap = StrokeCap.Round),
                    topLeft = topLeft,
                    size = arcSize,
                )
                drawArc(
                    color = color,
                    startAngle = -90f,
                    sweepAngle = sweep,
                    useCenter = false,
                    style = Stroke(stroke, cap = StrokeCap.Round),
                    topLeft = topLeft,
                    size = arcSize,
                )
            }
        }
        content()
    }
}

@Composable
fun StatusChip(text: String, color: Color) {
    Text(
        text,
        modifier = Modifier
            .clip(RoundedCornerShape(20.dp))
            .background(color.copy(alpha = 0.12f))
            .border(1.dp, color.copy(alpha = 0.28f), RoundedCornerShape(20.dp))
            .padding(horizontal = 9.dp, vertical = 4.dp),
        fontSize = 8.5.sp,
        fontWeight = FontWeight.ExtraBold,
        letterSpacing = 0.8.sp,
        color = color,
    )
}

@Composable
fun ProjectDot(color: String?, size: Dp = 8.dp) {
    Box(Modifier.size(size).clip(CircleShape).background(colorFromHex(color, KairosColors.Accent)))
}

fun colorFromHex(value: String?, fallback: Color = KairosColors.Accent): Color {
    if (value.isNullOrBlank()) return fallback
    return runCatching {
        val normalized = value.removePrefix("#")
        if (normalized.length == 6) Color(0xFF000000.toInt() or normalized.toLong(16).toInt())
        else Color(normalized.toLong(16).toInt())
    }.getOrDefault(fallback)
}

fun statusColor(status: String): Color = when (status) {
    "on_track", "completed", "exceeded" -> KairosColors.Success
    "at_risk" -> KairosColors.Warning
    "missed" -> KairosColors.Danger
    "paused" -> KairosColors.TextMuted
    else -> KairosColors.Info
}

fun heatColor(day: GoalDayDto): Color {
    if (!day.scheduled) return KairosColors.SurfaceAlt
    if (day.future) return KairosColors.Surface
    val percent = day.percent
    return when {
        percent >= 125 -> KairosColors.Success
        percent >= 100 -> KairosColors.Success.copy(alpha = 0.82f)
        percent >= 67 -> KairosColors.Success.copy(alpha = 0.58f)
        percent >= 34 -> KairosColors.Success.copy(alpha = 0.38f)
        percent > 0 -> KairosColors.Success.copy(alpha = 0.22f)
        else -> KairosColors.SurfaceAlt
    }
}

@Composable
fun MonthHeatmap(
    days: List<GoalDayDto>,
    weekStartsOn: Int,
    compact: Boolean = false,
    onDayClick: ((GoalDayDto) -> Unit)? = null,
) {
    if (days.isEmpty()) return
    val first = LocalDate.parse(days.first().date)
    val startIndex = if (weekStartsOn % 7 == 0) 7 else weekStartsOn % 7
    val leading = (first.dayOfWeek.value - startIndex + 7) % 7
    val cells: List<GoalDayDto?> = List(leading) { null } + days
    val weeks = cells.chunked(7)
    val cell = if (compact) 10.dp else 30.dp
    Column(verticalArrangement = Arrangement.spacedBy(if (compact) 2.dp else 4.dp)) {
        weeks.forEach { week ->
            Row(horizontalArrangement = Arrangement.spacedBy(if (compact) 2.dp else 4.dp)) {
                week.forEach { day ->
                    Box(
                        modifier = Modifier
                            .size(cell)
                            .clip(RoundedCornerShape(if (compact) 2.dp else 4.dp))
                            .background(if (day == null) Color.Transparent else heatColor(day))
                            .border(
                                width = if (day?.future == true) 1.dp else 0.dp,
                                color = if (day?.future == true) KairosColors.LineStrong else Color.Transparent,
                                shape = RoundedCornerShape(if (compact) 2.dp else 4.dp),
                            )
                            .then(
                                if (day != null && onDayClick != null) {
                                    Modifier.clickable { onDayClick(day) }
                                } else Modifier,
                            ),
                    )
                }
                if (week.size < 7) {
                    repeat(7 - week.size) { Spacer(Modifier.size(cell)) }
                }
            }
        }
    }
}

@Composable
fun EmptyState(icon: ImageVector, title: String, body: String) {
    Column(
        modifier = Modifier.fillMaxWidth().padding(vertical = 22.dp, horizontal = 12.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Icon(icon, contentDescription = null, tint = KairosColors.TextFaint, modifier = Modifier.size(28.dp))
        Spacer(Modifier.height(10.dp))
        Text(title, fontSize = 14.sp, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(4.dp))
        Text(
            body,
            textAlign = androidx.compose.ui.text.style.TextAlign.Center,
            fontSize = 11.5.sp,
            color = KairosColors.TextFaint,
            lineHeight = 17.sp,
        )
    }
}

@Composable
fun HeatLegend(compact: Boolean = false) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        if (!compact) {
            Text("Less", fontSize = 9.sp, color = KairosColors.TextFaint)
        }
        listOf(0f, 0.22f, 0.38f, 0.58f, 0.82f, 1f).forEach {
            Box(
                Modifier
                    .size(if (compact) 8.dp else 10.dp)
                    .clip(RoundedCornerShape(2.dp))
                    .background(
                        if (it == 0f) KairosColors.SurfaceAlt
                        else KairosColors.Success.copy(alpha = it),
                    ),
            )
        }
        if (!compact) {
            Text("More", fontSize = 9.sp, color = KairosColors.TextFaint)
        }
    }
}


/**
 * Wraps a vertically scrollable screen in Material 3 pull-to-refresh.
 * The spinner only appears for pulls initiated by the user, while [loading]
 * remains the source of truth for when the refresh request has finished.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PullRefreshContainer(
    loading: Boolean,
    onRefresh: () -> Unit,
    modifier: Modifier = Modifier,
    content: @Composable BoxScope.() -> Unit,
) {
    var requested by remember { mutableStateOf(false) }
    LaunchedEffect(loading) {
        if (!loading) requested = false
    }
    PullToRefreshBox(
        isRefreshing = requested && loading,
        onRefresh = {
            requested = true
            onRefresh()
        },
        modifier = modifier.fillMaxSize(),
        content = content,
    )
}
