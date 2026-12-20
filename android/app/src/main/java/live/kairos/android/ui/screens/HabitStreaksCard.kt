package live.kairos.android.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.KeyboardArrowDown
import androidx.compose.material.icons.outlined.KeyboardArrowUp
import androidx.compose.material.icons.outlined.LocalFireDepartment
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay
import live.kairos.android.data.GoalDayDto
import live.kairos.android.data.GoalDto
import live.kairos.android.ui.UiState
import live.kairos.android.ui.components.colorFromHex
import live.kairos.android.ui.theme.KairosColors
import java.time.LocalDate
import java.time.YearMonth
import java.time.format.DateTimeFormatter
import java.time.format.TextStyle as JavaTextStyle
import java.util.Locale
import kotlin.math.roundToInt

private const val INITIAL_VISIBLE_HABITS = 5
private val HabitDayWidth = 26.dp
private val HabitColumnGap = 4.dp
private val HabitHeaderHeight = 48.dp
private val HabitRowHeight = 34.dp
private val HabitGoalColumnWidth = 132.dp

@Composable
internal fun HabitStreaksCard(
    state: UiState,
    onRefresh: () -> Unit,
    onOpenGoal: (String) -> Unit,
    expanded: Boolean,
    onExpandedChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
) {
    val habits = remember(state.goals) {
        state.goals
            .filter { it.isHabit && it.status != "PAUSED" }
            .sortedBy { it.name.lowercase(Locale.US) }
    }
    if (habits.isEmpty()) return

    val visibleHabits = if (expanded) habits else habits.take(INITIAL_VISIBLE_HABITS)
    val cardShape = RoundedCornerShape(24.dp)
    val month = remember(state.goalsMonth) {
        runCatching { YearMonth.parse(state.goalsMonth) }.getOrElse { YearMonth.from(state.today) }
    }
    val monthLabel = remember(month) {
        month.format(DateTimeFormatter.ofPattern("MMMM yyyy", Locale.US))
    }
    val days = remember(month) {
        (1..month.lengthOfMonth()).map { dayOfMonth ->
            val date = month.atDay(dayOfMonth)
            HabitGridDay(
                date = date,
                label = date.dayOfWeek.getDisplayName(JavaTextStyle.NARROW, Locale.US),
                isToday = date == state.today,
                isFuture = date > state.today,
                isWeekend = date.dayOfWeek.value >= 6,
            )
        }
    }
    val scrollState = rememberScrollState()
    val density = LocalDensity.current
    val stepPx = with(density) { (HabitDayWidth + HabitColumnGap).toPx() }
    val dayWidthPx = with(density) { HabitDayWidth.toPx() }
    var viewportWidthPx by remember { mutableIntStateOf(0) }
    val maxScrollPx = scrollState.maxValue
    LaunchedEffect(month, state.today, habits.size, expanded, viewportWidthPx, maxScrollPx) {
        if (month == YearMonth.from(state.today) && viewportWidthPx > 0 && maxScrollPx > 0) {
            val todayIndex = state.today.dayOfMonth - 1
            // Keep today near the middle with one full day visible on the right.
            val rightSpacePx = stepPx + dayWidthPx
            val target = (todayIndex * stepPx - (viewportWidthPx - rightSpacePx))
                .roundToInt()
                .coerceIn(0, maxScrollPx)
            scrollState.scrollTo(target)
        }
    }

    Column(
        modifier
            .fillMaxWidth()
            .clip(cardShape)
            .background(KairosColors.Surface)
            .border(1.dp, KairosColors.Line, cardShape),
    ) {
        // Card header
        Row(
            Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 14.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(
                Icons.Outlined.LocalFireDepartment,
                contentDescription = null,
                tint = KairosColors.Warning,
                modifier = Modifier.size(19.dp),
            )
            Spacer(Modifier.width(8.dp))
            Text(
                "Habit streaks",
                modifier = Modifier.weight(1f),
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold,
                color = KairosColors.Text,
            )
            Text(
                "Review",
                modifier = Modifier
                    .clip(RoundedCornerShape(6.dp))
                    .clickable(onClick = onRefresh)
                    .padding(horizontal = 4.dp, vertical = 3.dp),
                fontSize = 11.sp,
                fontWeight = FontWeight.SemiBold,
                color = KairosColors.TextMuted,
            )
        }
        Box(Modifier.fillMaxWidth().height(1.dp).background(KairosColors.Line))

        // Monthly rhythm heading
        Row(
            Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 14.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                "Monthly rhythm",
                fontSize = 13.sp,
                fontWeight = FontWeight.ExtraBold,
                color = KairosColors.Text,
            )
            Spacer(Modifier.width(9.dp))
            Text(
                monthLabel,
                fontSize = 11.sp,
                fontWeight = FontWeight.Medium,
                color = KairosColors.TextFaint,
            )
        }
        Spacer(Modifier.height(10.dp))

        // Fixed goal column + horizontally scrollable days
        Row(
            Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp),
        ) {
            Column(Modifier.width(HabitGoalColumnWidth)) {
                Box(
                    Modifier.height(HabitHeaderHeight).fillMaxWidth(),
                    contentAlignment = Alignment.CenterStart,
                ) {
                    Text(
                        "GOAL",
                        fontSize = 8.5.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 1.2.sp,
                        color = KairosColors.TextFaint,
                    )
                }
                visibleHabits.forEach { goal ->
                    HabitGoalRow(
                        goal = goal,
                        height = HabitRowHeight,
                        onClick = { onOpenGoal(goal.id) },
                    )
                }
            }
            Box(
                Modifier
                    .weight(1f)
                    .onSizeChanged { viewportWidthPx = it.width }
                    .horizontalScroll(scrollState),
            ) {
                Column {
                    Row(
                        Modifier.height(HabitHeaderHeight),
                        horizontalArrangement = Arrangement.spacedBy(HabitColumnGap),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        days.forEach { day ->
                            HabitDayHeader(day)
                        }
                    }
                    visibleHabits.forEach { goal ->
                        val dayMap = remember(goal.heatmap) { goal.heatmap.associateBy { it.date } }
                        Row(
                            Modifier.height(HabitRowHeight),
                            horizontalArrangement = Arrangement.spacedBy(HabitColumnGap),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            days.forEach { day ->
                                HabitDayCell(
                                    day = day,
                                    data = dayMap[day.date.toString()],
                                )
                            }
                        }
                    }
                }
            }
        }

        // Expand / collapse control
        if (habits.size > INITIAL_VISIBLE_HABITS) {
            Row(
                modifier = Modifier
                    .padding(start = 14.dp, end = 14.dp, top = 4.dp)
                    .fillMaxWidth()
                    .height(34.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(KairosColors.SurfaceAlt.copy(alpha = 0.55f))
                    .border(1.dp, KairosColors.Line, RoundedCornerShape(10.dp))
                    .clickable { onExpandedChange(!expanded) }
                    .padding(horizontal = 10.dp),
                horizontalArrangement = Arrangement.Center,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(
                    if (expanded) Icons.Outlined.KeyboardArrowUp else Icons.Outlined.KeyboardArrowDown,
                    contentDescription = null,
                    tint = KairosColors.TextMuted,
                    modifier = Modifier.size(15.dp),
                )
                Spacer(Modifier.width(5.dp))
                Text(
                    if (expanded) "Show fewer habits" else "Show all ${habits.size} habits",
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Bold,
                    color = KairosColors.TextMuted,
                )
            }
        }

        Text(
            "${habits.size} ${if (habits.size == 1) "habit" else "habits"} · days show tracked minutes · pace is the daily share of each target",
            modifier = Modifier.padding(start = 16.dp, end = 16.dp, top = 10.dp, bottom = 14.dp),
            fontSize = 9.5.sp,
            lineHeight = 14.sp,
            color = KairosColors.TextFaint,
        )
    }
}

private data class HabitGridDay(
    val date: LocalDate,
    val label: String,
    val isToday: Boolean,
    val isFuture: Boolean,
    val isWeekend: Boolean,
)

@Composable
private fun HabitGoalRow(
    goal: GoalDto,
    height: Dp,
    onClick: () -> Unit,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .height(height)
            .clip(RoundedCornerShape(8.dp))
            .clickable(onClick = onClick),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            Modifier
                .size(9.dp)
                .clip(CircleShape)
                .background(colorFromHex(goal.itemColor, KairosColors.Accent)),
        )
        Spacer(Modifier.width(7.dp))
        Text(
            goal.name,
            fontSize = 12.sp,
            fontWeight = FontWeight.Bold,
            color = KairosColors.Text,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
    }
}

@Composable
private fun HabitDayHeader(day: HabitGridDay) {
    val shape = RoundedCornerShape(12.dp)
    val contentAlpha = if (day.isFuture) 0.45f else 1f
    Column(
        modifier = Modifier
            .width(HabitDayWidth)
            .height(HabitHeaderHeight)
            .clip(shape)
            .background(if (day.isToday) KairosColors.Accent.copy(alpha = 0.16f) else Color.Transparent),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Text(
            day.label,
            fontSize = 8.sp,
            fontWeight = FontWeight.Bold,
            color = (if (day.isToday) KairosColors.Accent else KairosColors.TextFaint).copy(alpha = contentAlpha),
        )
        Spacer(Modifier.height(2.dp))
        Box(
            Modifier
                .size(20.dp)
                .clip(CircleShape)
                .background(if (day.isToday) KairosColors.Accent else Color.Transparent),
            contentAlignment = Alignment.Center,
        ) {
            Text(
                day.date.dayOfMonth.toString(),
                fontSize = 9.sp,
                fontWeight = FontWeight.Bold,
                color = when {
                    day.isToday -> KairosColors.palette.onAccent
                    else -> KairosColors.TextMuted.copy(alpha = contentAlpha)
                },
            )
        }
    }
}

@Composable
private fun HabitDayCell(day: HabitGridDay, data: GoalDayDto?) {
    val light = KairosColors.Bg.luminance() > 0.45f
    val shape = RoundedCornerShape(7.dp)
    val seconds = data?.seconds ?: 0L
    val scheduled = data?.scheduled ?: true
    val future = day.isFuture || (data?.future == true)
    val active = scheduled && !future && seconds > 0L
    val ratio = when {
        active && (data?.targetSeconds ?: 0L) > 0L -> seconds.toFloat() / data!!.targetSeconds.toFloat()
        active -> ((data?.percent ?: 0.0) / 100.0).toFloat()
        else -> 0f
    }
    val tone: Triple<Color, Color, Color>? = when {
        !active -> null
        ratio >= 1f -> Triple(
            if (light) Color(0xFF7FE3C6) else Color(0xFF168F73),
            if (light) Color(0xFF3DBF9E) else Color(0xFF0A5C4D),
            if (light) Color(0xFF073C31) else Color(0xFFF3FFFB),
        )
        ratio >= 0.5f -> Triple(
            if (light) Color(0xFFFFE6B3) else Color(0xFFB97418),
            if (light) Color(0xFFFFC978) else Color(0xFF7F4A0C),
            if (light) Color(0xFF6A3C05) else Color(0xFFFFF4DA),
        )
        else -> Triple(
            if (light) Color(0xFFFFD6CB) else Color(0xFFB84C39),
            if (light) Color(0xFFFFAFA0) else Color(0xFF7B2F25),
            if (light) Color(0xFF7A1F16) else Color(0xFFFFE7E1),
        )
    }
    val cell: @Composable () -> Unit = {
        Box(
            modifier = Modifier
                .size(HabitDayWidth - 2.dp)
                .clip(shape)
                .background(
                    when {
                        active && tone != null -> Brush.linearGradient(listOf(tone.first, tone.second))
                        future -> SolidCellBackground(KairosColors.SurfaceAlt.copy(alpha = 0.38f))
                        scheduled -> SolidCellBackground(KairosColors.SurfaceAlt)
                        else -> SolidCellBackground(Color.Transparent)
                    },
                )
                .border(
                    1.dp,
                    when {
                        !scheduled && !active -> KairosColors.Line
                        !active -> if (future) KairosColors.Line else KairosColors.LineStrong
                        else -> Color.Transparent
                    },
                    shape,
                ),
            contentAlignment = Alignment.Center,
        ) {
            if (active && seconds > 0L) {
                val minutes = (seconds / 60.0).roundToInt()
                Text(
                    if (minutes < 1) "<1" else minutes.toString(),
                    fontSize = 8.5.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = tone?.third ?: KairosColors.Text,
                    maxLines = 1,
                )
            }
        }
    }
    if (day.isToday) {
        Box(
            modifier = Modifier
                .size(HabitDayWidth)
                .border(2.dp, KairosColors.Accent, RoundedCornerShape(9.dp))
                .padding(2.dp),
            contentAlignment = Alignment.Center,
        ) { cell() }
    } else {
        Box(
            Modifier.size(HabitDayWidth),
            contentAlignment = Alignment.Center,
        ) { cell() }
    }
}

private fun SolidCellBackground(color: Color): Brush = Brush.verticalGradient(listOf(color, color))
