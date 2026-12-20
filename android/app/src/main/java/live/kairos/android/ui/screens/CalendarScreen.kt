package live.kairos.android.ui.screens

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.calculateCentroid
import androidx.compose.foundation.gestures.calculateZoom
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.Delete
import androidx.compose.material.icons.outlined.Schedule
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.input.pointer.positionChange
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import live.kairos.android.data.*
import live.kairos.android.ui.UiState
import live.kairos.android.ui.components.*
import live.kairos.android.ui.theme.KairosColors
import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId
import kotlinx.coroutines.launch
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

private val DefaultHourHeight = 52.dp
private val MinHourHeight = 28.dp
private val MaxHourHeight = 120.dp

@Composable
fun CalendarScreen(
    state: UiState,
    onSelectDate: (LocalDate) -> Unit,
    onShiftDay: (Long) -> Unit,
    onToday: () -> Unit,
    onSaveSession: (String?, String?, Instant, Instant, String, (Boolean) -> Unit) -> Unit,
    onDeleteSession: (String, (Boolean) -> Unit) -> Unit,
) {
    var editorSession by remember { mutableStateOf<SessionDto?>(null) }
    var editorStart by remember { mutableStateOf<Instant?>(null) }
    var editorEnd by remember { mutableStateOf<Instant?>(null) }
    val configuration = LocalConfiguration.current
    val wide = configuration.screenWidthDp >= 600
    val columns = if (wide) 7 else 3
    val weekStartsOn = state.me?.user?.weekStartsOn ?: 1
    val selected = state.selectedDate
    val visibleDays = if (columns == 7) {
        List(7) { weekStart(selected, weekStartsOn).plusDays(it.toLong()) }
    } else listOf(
        selected.minusDays(1),
        selected,
        selected.plusDays(1),
    )
    val scrollState = rememberScrollState()
    val density = LocalDensity.current
    val scope = rememberCoroutineScope()
    val hourHeightState = remember { mutableStateOf(DefaultHourHeight) }
    val hourHeight by hourHeightState
    val now = LocalTime.now(state.zone)
    val nowMinutes = now.hour * 60 + now.minute
    val haptic = LocalHapticFeedback.current
    val shiftDays = if (columns == 7) 7L else 1L
    var dragOffset by remember { mutableFloatStateOf(0f) }
    var didInitialScroll by remember { mutableStateOf(false) }
    var lastSelected by remember { mutableStateOf(selected) }
    var lastColumns by remember { mutableIntStateOf(columns) }

    LaunchedEffect(selected, columns) {
        val columnsChanged = columns != lastColumns
        val todayEntered = selected == state.today && lastSelected != state.today
        if (!didInitialScroll || columnsChanged || todayEntered) {
            val base = if (selected == state.today) nowMinutes else 8 * 60
            val offset = ((base / 60f - 2.2f) * hourHeightState.value.value).coerceAtLeast(0f)
            scrollState.scrollTo(with(density) { offset.dp.roundToPx() })
            didInitialScroll = true
        }
        lastSelected = selected
        lastColumns = columns
    }

    Column(Modifier.fillMaxSize()) {
        Row(
            modifier = Modifier.fillMaxWidth().padding(start = 18.dp, top = 10.dp, end = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column(Modifier.weight(1f)) {
                KLabel("Calendar")
                Spacer(Modifier.height(2.dp))
                Row(verticalAlignment = Alignment.Bottom) {
                    Text(
                        formatMonth(selected),
                        fontSize = 18.sp,
                        fontWeight = FontWeight.ExtraBold,
                        letterSpacing = (-0.6).sp,
                    )
                    Spacer(Modifier.width(6.dp))
                    Text(
                        if (columns == 7) {
                            "${formatShortDate(visibleDays.first())} – ${formatShortDate(visibleDays.last())}"
                        } else {
                            formatShortDate(selected)
                        },
                        modifier = Modifier.padding(bottom = 2.dp),
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = KairosColors.TextMuted,
                    )
                }
            }
            if (selected != state.today) {
                TextButton(onClick = onToday) { Text("Today", fontSize = 12.sp, fontWeight = FontWeight.SemiBold) }
            }
            TextButton(onClick = {
                val start = defaultStart(selected, state.zone)
                editorSession = null
                editorStart = start
                editorEnd = start.plusSeconds(3600)
            }) {
                Icon(Icons.Outlined.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                Spacer(Modifier.width(3.dp))
                Text("Add", fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
            }
        }

        BoxWithConstraints(Modifier.weight(1f).fillMaxWidth()) {
            val dayViewportWidth = (maxWidth - 46.dp).coerceAtLeast(1.dp)
            val dayWidth = dayViewportWidth / columns
            val dayWidthPx = with(density) { dayWidth.toPx() }
            val pageOffsetColumns = if (columns == 7) 7 else 1
            val pageWidthPx = dayWidthPx * pageOffsetColumns
            val baseOffsetPx = -pageOffsetColumns * dayWidthPx
            val days = remember(selected, columns, weekStartsOn) {
                if (columns == 7) {
                    val start = weekStart(selected, weekStartsOn).minusDays(7)
                    List(21) { start.plusDays(it.toLong()) }
                } else {
                    List(5) { selected.minusDays(2).plusDays(it.toLong()) }
                }
            }
            Box(
                Modifier
                    .fillMaxSize()
                    .pointerInput(columns, pageWidthPx) {
                        val swipeThreshold = 48.dp.toPx()
                        var totalX = 0f
                        detectHorizontalDragGestures(
                            onDragStart = { totalX = 0f },
                            onHorizontalDrag = { change, dragAmount ->
                                change.consume()
                                totalX += dragAmount
                                dragOffset = totalX.coerceIn(-pageWidthPx, pageWidthPx)
                            },
                            onDragEnd = {
                                val shift = when {
                                    totalX <= -swipeThreshold -> shiftDays
                                    totalX >= swipeThreshold -> -shiftDays
                                    else -> 0L
                                }
                                dragOffset = 0f
                                totalX = 0f
                                if (shift != 0L) {
                                    haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                    onShiftDay(shift)
                                }
                            },
                            onDragCancel = {
                                dragOffset = 0f
                                totalX = 0f
                            },
                        )
                    },
            ) {
                Column(Modifier.fillMaxSize()) {
                    Box(
                        Modifier
                            .fillMaxWidth()
                            .padding(start = 46.dp)
                            .clipToBounds(),
                    ) {
                        Row(
                            Modifier
                                .offset { IntOffset((baseOffsetPx + dragOffset).roundToInt(), 0) }
                                .requiredWidth(dayWidth * days.size),
                        ) {
                            days.forEach { day ->
                                Column(
                                    Modifier
                                        .width(dayWidth)
                                        .clip(RoundedCornerShape(10.dp))
                                        .clickable { onSelectDate(day) }
                                        .padding(vertical = 4.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                ) {
                                    Text(formatWeekday(day).uppercase(), fontSize = 10.sp, letterSpacing = 0.9.sp, fontWeight = FontWeight.Bold, color = if (day == state.today) KairosColors.Accent else KairosColors.TextMuted)
                                    Text("${day.dayOfMonth}", fontSize = 16.sp, fontWeight = FontWeight.ExtraBold, color = if (day == state.today) KairosColors.Accent else KairosColors.Text)
                                    Text(formatDuration(daySeconds(day, state)), fontSize = 10.sp, fontWeight = FontWeight.SemiBold, color = KairosColors.TextMuted)
                                }
                            }
                        }
                    }

                    Box(
                        Modifier
                            .weight(1f)
                            .fillMaxWidth()
                            .pointerInput(Unit) {
                                awaitEachGesture {
                                    awaitFirstDown(requireUnconsumed = false)
                                    var isPinch = false
                                    var event = awaitPointerEvent()
                                    do {
                                        val pressed = event.changes.filter { it.pressed }
                                        if (pressed.size >= 2) {
                                            if (!isPinch) dragOffset = 0f
                                            isPinch = true
                                            val zoom = event.calculateZoom()
                                            if (zoom != 1f) {
                                                val centroid = event.calculateCentroid(useCurrent = true)
                                                event.changes.forEach { it.consume() }
                                                val oldHeight = hourHeightState.value
                                                val oldPx = oldHeight.toPx()
                                                val newHeight = (oldHeight * zoom).coerceIn(MinHourHeight, MaxHourHeight)
                                                val newPx = newHeight.toPx()
                                                if (newPx != oldPx) {
                                                    val hour = (scrollState.value + centroid.y) / oldPx
                                                    val newScroll = (hour * newPx - centroid.y).roundToInt().coerceAtLeast(0)
                                                    hourHeightState.value = newHeight
                                                    scope.launch { scrollState.scrollTo(newScroll) }
                                                }
                                            }
                                        }
                                        event = awaitPointerEvent()
                                    } while (event.changes.any { it.pressed })
                                }
                            },
                    ) {
                        Column(Modifier.verticalScroll(scrollState)) {
                            Row(Modifier.fillMaxWidth()) {
                                Column(Modifier.width(46.dp)) {
                                    repeat(24) { hour ->
                                        Box(Modifier.fillMaxWidth().height(hourHeight), contentAlignment = Alignment.TopEnd) {
                                            Text(
                                                formatHour(hour),
                                                modifier = Modifier.padding(top = 2.dp, end = 8.dp),
                                                fontSize = 10.sp,
                                                fontWeight = FontWeight.SemiBold,
                                                color = KairosColors.TextMuted,
                                            )
                                        }
                                    }
                                }
                                Box(
                                    Modifier
                                        .weight(1f)
                                        .height(hourHeight * 24)
                                        .clipToBounds(),
                                ) {
                                    Row(
                                        Modifier
                                            .offset { IntOffset((baseOffsetPx + dragOffset).roundToInt(), 0) }
                                            .requiredWidth(dayWidth * days.size)
                                            .height(hourHeight * 24),
                                    ) {
                                        days.forEachIndexed { index, day ->
                                            Box(
                                                Modifier
                                                    .width(dayWidth)
                                                    .fillMaxHeight(),
                                            ) {
                                                DayColumn(
                                                    day = day,
                                                    sessions = sessionsForDay(day, state),
                                                    timer = if (day == state.today) state.timer else null,
                                                    timerElapsed = state.timerElapsed,
                                                    pomodoro = if (day == state.today) state.pomodoro else null,
                                                    zone = state.zone,
                                                    isToday = day == state.today,
                                                    isSelected = day == selected,
                                                    hourHeight = hourHeight,
                                                    modifier = Modifier.fillMaxSize(),
                                                    onOpenSession = {
                                                        editorSession = it
                                                        editorStart = instantOf(it.startTime)
                                                        editorEnd = instantOf(it.endTime)
                                                    },
                                                    onAddAt = { minute ->
                                                        val start = instantAt(day, LocalTime.of(minute / 60, minute % 60), state.zone)
                                                        editorSession = null
                                                        editorStart = start
                                                        editorEnd = start.plusSeconds(3600)
                                                    },
                                                )
                                                if (index < days.lastIndex) {
                                                    Box(
                                                        Modifier
                                                            .align(Alignment.CenterEnd)
                                                            .width(1.dp)
                                                            .fillMaxHeight()
                                                            .background(KairosColors.Text.copy(alpha = 0.18f)),
                                                    )
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    val start = editorStart
    val end = editorEnd
    if (start != null && end != null) {
        SessionEditorSheet(
            session = editorSession,
            initialStart = start,
            initialEnd = end,
            projects = state.projects,
            zone = state.zone,
            onDismiss = {
                editorSession = null
                editorStart = null
                editorEnd = null
            },
            onSave = onSaveSession,
            onDelete = onDeleteSession,
        )
    }
}


@Composable
private fun DayColumn(
    day: LocalDate,
    sessions: List<SessionDto>,
    timer: ActiveTimer?,
    timerElapsed: Long,
    pomodoro: PomodoroState?,
    zone: ZoneId,
    isToday: Boolean,
    isSelected: Boolean,
    hourHeight: Dp,
    modifier: Modifier,
    onOpenSession: (SessionDto) -> Unit,
    onAddAt: (Int) -> Unit,
) {
    val density = LocalDensity.current
    Box(
        modifier = modifier
            .background(if (isSelected) KairosColors.Accent.copy(alpha = 0.035f) else Color.Transparent)
            .pointerInput(day) {
                detectTapGestures(
                    onTap = { offset ->
                        val minutes = ((offset.y / with(density) { hourHeight.toPx() }) * 60).toInt()
                        onAddAt(snap(minutes))
                    },
                )
            },
    ) {
        Canvas(Modifier.matchParentSize()) {
            for (hour in 1..23) {
                val y = hourHeight.toPx() * hour
                val major = hour % 3 == 0
                drawLine(
                    color = KairosColors.Text.copy(alpha = if (major) 0.30f else 0.15f),
                    start = androidx.compose.ui.geometry.Offset(0f, y),
                    end = androidx.compose.ui.geometry.Offset(size.width, y),
                    strokeWidth = (if (major) 1.4.dp else 1.dp).toPx(),
                )
            }
        }
        sessions.forEach { session ->
            val block = blockBounds(session, day, zone) ?: return@forEach
            val y = (block.first / 60f * hourHeight.value).dp
            val height = max(14f, (block.second - block.first) / 60f * hourHeight.value).dp
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 2.dp)
                    .offset(y = y)
                    .height(height)
                    .clip(RoundedCornerShape(7.dp))
                    .background(colorFromHex(session.itemColor).copy(alpha = 0.22f))
                    .border(
                        1.5.dp,
                        colorFromHex(session.itemColor).copy(alpha = 0.68f),
                        RoundedCornerShape(7.dp),
                    )
                    .clickable { onOpenSession(session) }
                    .padding(start = 6.dp, top = 4.dp, end = 4.dp),
            ) {
                Column {
                    Text(
                        session.itemName,
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        color = KairosColors.Text,
                    )
                    if (block.second - block.first >= 40) {
                        Text(
                            formatDuration((block.second - block.first).toLong() * 60),
                            fontSize = 9.sp,
                            fontWeight = FontWeight.Medium,
                            color = KairosColors.TextMuted,
                            maxLines = 1,
                        )
                    }
                }
            }
        }
        timer?.let {
            val start = minutesFor(it.startedAt, day, zone) ?: return@let
            val end = min(1440, start + (timerElapsed / 60).toInt())
            if (end > start) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 2.dp)
                        .offset(y = (start / 60f * hourHeight.value).dp)
                        .height(max(14f, (end - start) / 60f * hourHeight.value).dp)
                        .clip(RoundedCornerShape(6.dp))
                        .background(colorFromHex(it.itemColor).copy(alpha = 0.28f))
                        .border(1.5.dp, colorFromHex(it.itemColor), RoundedCornerShape(6.dp))
                        .padding(start = 6.dp, top = 3.dp),
                ) {
                    Text("LIVE", fontSize = 7.sp, fontWeight = FontWeight.ExtraBold, color = KairosColors.Success)
                }
            }
        }
        pomodoro?.let {
            if (it.engaged && it.phase == PomodoroPhase.FOCUS && it.phaseStartedAtEpochMs != null) {
                val start = minutesFor(it.phaseStartedAtEpochMs!!, day, zone) ?: return@let
                val end = min(1440, start + (it.elapsedSeconds() / 60).toInt())
                if (end > start) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 2.dp)
                            .offset(y = (start / 60f * hourHeight.value).dp)
                            .height(max(14f, (end - start) / 60f * hourHeight.value).dp)
                            .clip(RoundedCornerShape(6.dp))
                            .background(KairosColors.Tomato.copy(alpha = 0.22f))
                            .border(1.5.dp, KairosColors.Tomato, RoundedCornerShape(6.dp))
                            .padding(start = 6.dp, top = 3.dp),
                    ) {
                        Text("FOCUS", fontSize = 7.sp, fontWeight = FontWeight.ExtraBold, color = KairosColors.Tomato)
                    }
                }
            }
        }
        if (isToday) {
            val now = LocalTime.now(zone)
            val y = ((now.hour * 60 + now.minute) / 60f * hourHeight.value).dp
            Box(
                Modifier
                    .fillMaxWidth()
                    .offset(y = y)
                    .height(1.5.dp)
                    .background(KairosColors.Accent),
            )
            Box(
                Modifier
                    .offset(x = 0.dp, y = y - 2.dp)
                    .size(5.dp)
                    .clip(RoundedCornerShape(50))
                    .background(KairosColors.Accent),
            )
        }
    }
}

private fun snap(minutes: Int): Int = ((minutes + 7) / 15) * 15

private fun defaultStart(day: LocalDate, zone: ZoneId): Instant {
    val today = todayIn(zone)
    if (day == today) {
        val now = LocalTime.now(zone)
        val rounded = ((now.minute + 14) / 15) * 15
        return instantAt(day, LocalTime.of(now.hour, 0).plusMinutes(rounded.toLong()), zone)
    }
    return instantAt(day, LocalTime.of(9, 0), zone)
}

private fun formatHour(hour: Int): String = when {
    hour == 0 -> "12a"
    hour < 12 -> "${hour}a"
    hour == 12 -> "12p"
    else -> "${hour - 12}p"
}

private fun daySeconds(day: LocalDate, state: UiState): Long {
    var total = sessionsForDay(day, state).sumOf { it.durationSeconds }
    if (day == state.today) total += state.timerElapsed
    if (day == state.today && state.pomodoro.engaged && state.pomodoro.phase == PomodoroPhase.FOCUS) {
        total += state.pomodoro.elapsedSeconds()
    }
    return total
}

private fun sessionsForDay(day: LocalDate, state: UiState): List<SessionDto> =
    state.calendarSessions.filter { overlaps(it, day, state.zone) }

private fun overlaps(session: SessionDto, day: LocalDate, zone: ZoneId): Boolean {
    val start = instantOf(session.startTime).atZone(zone).toLocalDate()
    val end = instantOf(session.endTime).atZone(zone).toLocalDate()
    return start <= day && end >= day
}

private fun blockBounds(session: SessionDto, day: LocalDate, zone: ZoneId): Pair<Int, Int>? {
    val start = instantOf(session.startTime).atZone(zone)
    val end = instantOf(session.endTime).atZone(zone)
    val startMinutes = if (start.toLocalDate() < day) 0 else start.hour * 60 + start.minute
    val endMinutes = if (end.toLocalDate() > day) 1440 else end.hour * 60 + end.minute
    if (endMinutes <= startMinutes) return null
    return startMinutes to endMinutes.coerceAtMost(1440)
}

private fun minutesFor(epochMs: Long, day: LocalDate, zone: ZoneId): Int? {
    val time = Instant.ofEpochMilli(epochMs).atZone(zone)
    if (time.toLocalDate() < day) return 0
    if (time.toLocalDate() > day) return 1440
    return time.hour * 60 + time.minute
}
