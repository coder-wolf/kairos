package live.kairos.android.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Schedule
import androidx.compose.material.icons.outlined.LocalFireDepartment
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import live.kairos.android.BuildConfig
import live.kairos.android.data.*
import live.kairos.android.ui.UiState
import live.kairos.android.ui.components.*
import live.kairos.android.ui.theme.KairosColors
import java.time.Duration
import java.time.LocalDate
import kotlin.math.abs
import kotlin.math.roundToInt

@Composable
fun StatsScreen(state: UiState, onLoad: () -> Unit, onOpenYou: () -> Unit) {
    LaunchedEffect(Unit) { onLoad() }

    var periodKey by rememberSaveable { mutableStateOf("week") }
    var entryFilter by rememberSaveable { mutableStateOf("all") }

    val zone = state.zone
    val today = state.today
    val weekStartsOn = state.me?.user?.weekStartsOn ?: 1
    val weekStartDate = weekStart(today, weekStartsOn)
    val monthStart = today.withDayOfMonth(1)
    val days = if (periodKey == "week") {
        (0..6).map { weekStartDate.plusDays(it.toLong()) }
    } else {
        (1..today.dayOfMonth).map { monthStart.plusDays((it - 1).toLong()) }
    }
    val prevDays = days.indices.map { days.first().minusDays((days.size - it).toLong()) }
    val periodLabel = if (periodKey == "week") {
        "${formatShortDate(days.first())} – ${formatShortDate(days.last())}"
    } else {
        formatMonth(today)
    }
    val periodNoun = if (periodKey == "week") "week" else "month"

    val palette = listOf(
        KairosColors.Accent,
        KairosColors.Success,
        KairosColors.Info,
        KairosColors.Warning,
        KairosColors.Danger,
        KairosColors.Tomato,
    )
    val colorById = mutableMapOf<String, Color>()
    fun projectColor(id: String, hex: String?): Color = colorById.getOrPut(id.ifBlank { "none" }) {
        if (!hex.isNullOrBlank()) colorFromHex(hex) else palette[colorById.size % palette.size]
    }
    fun dateOf(session: SessionDto): LocalDate = localDateOf(session.startTime, zone)

    val activeSlice = when {
        state.timer != null -> ProjectSlice(
            id = state.timer.itemId.ifBlank { "none" },
            name = state.timer.itemName.ifBlank { "No project" },
            color = projectColor(state.timer.itemId, state.timer.itemColor),
            seconds = state.timerElapsed,
        )
        state.pomodoro.engaged && state.pomodoro.phase == PomodoroPhase.FOCUS -> ProjectSlice(
            id = state.pomodoro.projectId.ifBlank { "none" },
            name = state.projects.firstOrNull { it.item.id == state.pomodoro.projectId }?.display ?: "Pomodoro",
            color = KairosColors.Tomato,
            seconds = state.pomodoro.elapsedSeconds(state.now),
        )
        else -> null
    }
    val activeSeconds = activeSlice?.seconds ?: 0L

    fun slicesFor(day: LocalDate, sessions: List<SessionDto>): MutableList<ProjectSlice> {
        val grouped = sessions
            .filter { dateOf(it) == day }
            .groupBy { it.itemId }
            .map { (id, list) ->
                ProjectSlice(
                    id = id.ifBlank { "none" },
                    name = list.first().itemName.ifBlank { "No project" },
                    color = projectColor(id, list.first().itemColor),
                    seconds = list.sumOf { it.durationSeconds },
                )
            }
            .toMutableList()
        if (day == today && activeSlice != null) mergeSlice(grouped, activeSlice)
        return grouped
    }

    val periodSessions = state.statsSessions.filter { dateOf(it) in days }
    val prevSessions = state.statsSessions.filter { dateOf(it) in prevDays }
    val bars = days.map { day ->
        val slices = slicesFor(day, periodSessions)
        DayBar(day, slices.sumOf { it.seconds }, trimSlices(slices))
    }
    val total = bars.sumOf { it.total }
    val prevTotal = prevSessions.sumOf { it.durationSeconds }
    val activeDays = bars.count { it.total > 0 }
    val bestDay = bars.maxByOrNull { it.total }?.takeIf { it.total > 0 }
    val dailyAverage = total / days.size.coerceAtLeast(1)
    val delta = if (prevTotal > 0) ((total - prevTotal) * 100.0 / prevTotal).roundToInt() else null
    val deltaLabel = when {
        prevTotal <= 0L && total > 0L -> "A fresh start this $periodNoun"
        prevTotal <= 0L -> "No time tracked yet"
        delta == null -> ""
        delta > 0 -> "+$delta% vs previous $periodNoun"
        delta < 0 -> "$delta% vs previous $periodNoun"
        else -> "Same as previous $periodNoun"
    }
    val deltaColor = when {
        delta == null || delta == 0 -> KairosColors.TextFaint
        delta > 0 -> KairosColors.Success
        else -> KairosColors.Warning
    }

    val projectTotals = periodSessions
        .groupBy { it.itemId }
        .map { (id, list) ->
            ProjectSlice(
                id = id.ifBlank { "none" },
                name = list.first().itemName.ifBlank { "No project" },
                color = projectColor(id, list.first().itemColor),
                seconds = list.sumOf { it.durationSeconds },
            )
        }
        .toMutableList()
    if (activeSlice != null) mergeSlice(projectTotals, activeSlice)
    projectTotals.sortByDescending { it.seconds }

    val avgSession = if (periodSessions.isEmpty()) 0L else periodSessions.sumOf { it.durationSeconds } / periodSessions.size
    val longestSession = periodSessions.maxOfOrNull { it.durationSeconds } ?: 0L

    val filteredEntries = periodSessions
        .filter {
            when (entryFilter) {
                "timer" -> it.source != "POMODORO"
                "pomodoro" -> it.source == "POMODORO"
                else -> true
            }
        }
        .sortedByDescending { instantOf(it.startTime) }
        .take(40)
    val entryGroups = filteredEntries.groupBy { dateOf(it) }

    val timerSeconds = periodSessions.filter { it.source != "POMODORO" }.sumOf { it.durationSeconds } +
        if (activeSlice != null && state.timer != null) activeSeconds else 0L
    val pomodoroSeconds = periodSessions.filter { it.source == "POMODORO" }.sumOf { it.durationSeconds } +
        if (activeSlice != null && state.timer == null) activeSeconds else 0L
    val unassignedSeconds = periodSessions.filter { it.itemId.isBlank() }.sumOf { it.durationSeconds } +
        if (activeSlice != null && activeSlice.id == "none") activeSeconds else 0L
    val sourceParts = listOf(
        SplitPart("Timer", KairosColors.Accent, timerSeconds),
        SplitPart("Pomodoro", KairosColors.Tomato, pomodoroSeconds),
    )

    val lengthBuckets = LongArray(4)
    periodSessions.forEach { session ->
        val minutes = session.durationSeconds / 60
        val index = when {
            minutes < 15 -> 0
            minutes < 30 -> 1
            minutes < 60 -> 2
            else -> 3
        }
        lengthBuckets[index] += 1
    }

    val patternStart = today.minusDays(27)
    val patternDays = (0..27).map { patternStart.plusDays(it.toLong()) }
    val patternSessions = state.statsSessions.filter { dateOf(it) in patternDays }
    val weekdaySums = LongArray(7)
    val weekdayCounts = IntArray(7)
    patternDays.forEach { day ->
        val dayTotal = patternSessions.filter { dateOf(it) == day }.sumOf { it.durationSeconds } +
            if (day == today) activeSeconds else 0L
        val index = day.dayOfWeek.value - 1
        weekdaySums[index] += dayTotal
        weekdayCounts[index] += 1
    }
    val weekdayAverages = (0..6).map { index ->
        if (weekdayCounts[index] > 0) weekdaySums[index] / weekdayCounts[index] else 0L
    }

    val hourly = LongArray(12)
    patternSessions.forEach { session ->
        var cursor = instantOf(session.startTime).atZone(zone)
        val end = instantOf(session.endTime).atZone(zone)
        var guard = 0
        while (cursor < end && guard < 48) {
            val nextHour = cursor.plusHours(1).withMinute(0).withSecond(0).withNano(0)
            val segmentEnd = if (nextHour.isAfter(end)) end else nextHour
            val seconds = Duration.between(cursor, segmentEnd).seconds.coerceAtLeast(0)
            hourly[(cursor.hour / 2).coerceIn(0, 11)] += seconds
            cursor = segmentEnd
            guard++
        }
    }
    val bestHourIndex = hourly.indices.maxByOrNull { hourly[it] } ?: -1
    val bestWindow = if (bestHourIndex >= 0 && hourly[bestHourIndex] > 0) {
        val start = bestHourIndex * 2
        "${hourLabel(start)}–${hourLabel(start + 2)}"
    } else {
        "No focus yet"
    }

    val weeklyTotals = (7 downTo 0).map { back ->
        val start = weekStartDate.minusWeeks(back.toLong())
        val end = start.plusDays(7)
        var weekTotal = state.statsSessions
            .filter { val d = dateOf(it); d >= start && d < end }
            .sumOf { it.durationSeconds }
        if (today >= start && today < end) weekTotal += activeSeconds
        start to weekTotal
    }

    val thisWeekDays = (0..6).map { weekStartDate.plusDays(it.toLong()) }
    val lastWeekDays = thisWeekDays.map { it.minusDays(7) }
    val thisWeekValues = thisWeekDays.map { day ->
        state.statsSessions.filter { dateOf(it) == day }.sumOf { it.durationSeconds } +
            if (day == today) activeSeconds else 0L
    }
    val lastWeekValues = lastWeekDays.map { day ->
        state.statsSessions.filter { dateOf(it) == day }.sumOf { it.durationSeconds }
    }

    val last28Start = today.minusDays(27)
    val last28Days = (0..27).map { last28Start.plusDays(it.toLong()) }
    val last28Sessions = state.statsSessions.filter { dateOf(it) in last28Days }
    val last28Projects = last28Sessions
        .groupBy { it.itemId }
        .map { (id, list) ->
            ProjectSlice(
                id = id.ifBlank { "none" },
                name = list.first().itemName.ifBlank { "No project" },
                color = projectColor(id, list.first().itemColor),
                seconds = list.sumOf { it.durationSeconds },
            )
        }
        .sortedByDescending { it.seconds }
        .take(4)
    val projectWeekdayRows = last28Projects.map { slice ->
        HeatRow(
            label = slice.name,
            color = slice.color,
            values = (0..6).map { weekday ->
                last28Sessions
                    .filter { it.itemId.ifBlank { "none" } == slice.id && dateOf(it).dayOfWeek.value - 1 == weekday }
                    .sumOf { it.durationSeconds }
            },
        )
    }

    val periodByProject = projectTotals.associateBy { it.id }
    val prevByProject = prevSessions
        .groupBy { it.itemId }
        .map { (id, list) ->
            ProjectSlice(
                id = id.ifBlank { "none" },
                name = list.first().itemName.ifBlank { "No project" },
                color = projectColor(id, list.first().itemColor),
                seconds = list.sumOf { it.durationSeconds },
            )
        }
        .associateBy { it.id }
    val movers = (periodByProject.keys + prevByProject.keys)
        .mapNotNull { id ->
            val current = periodByProject[id] ?: prevByProject[id] ?: return@mapNotNull null
            val diff = (periodByProject[id]?.seconds ?: 0L) - (prevByProject[id]?.seconds ?: 0L)
            if (diff == 0L) null else current to diff
        }
        .sortedByDescending { abs(it.second) }
        .take(3)

    val consistencyDays = (0..29).map { today.minusDays((29 - it).toLong()) }
    val consistencyValues = consistencyDays.map { day ->
        state.statsSessions.filter { dateOf(it) == day }.sumOf { it.durationSeconds } +
            if (day == today) activeSeconds else 0L
    }
    var currentStreak = 0
    for (index in consistencyValues.indices.reversed()) {
        if (consistencyValues[index] > 0) currentStreak++ else break
    }
    var longestStreak = 0
    var runningStreak = 0
    consistencyValues.forEach { value ->
        if (value > 0) {
            runningStreak++
            longestStreak = maxOf(longestStreak, runningStreak)
        } else {
            runningStreak = 0
        }
    }

    val habitLeaderboard = state.goals
        .filter { it.status == "ACTIVE" }
        .sortedByDescending { it.streak.current }
        .take(3)

    val weekdayLabels = listOf("Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun")
    val hourLabels = (0 until 12).map { "${it * 2}" }
    val weeklyLabels = weeklyTotals.map { formatShortDate(it.first) }

    PullRefreshContainer(
        loading = state.statsLoading,
        onRefresh = onLoad,
    ) {
        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(start = 18.dp, top = 12.dp, end = 18.dp, bottom = 28.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            item {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        KLabel("Stats")
                        Spacer(Modifier.height(3.dp))
                        Text(
                            "The shape of your $periodNoun",
                            fontSize = 23.sp,
                            fontWeight = FontWeight.ExtraBold,
                            letterSpacing = (-0.9).sp,
                        )
                        Text(
                            "$periodLabel · v${BuildConfig.VERSION_NAME}",
                            fontSize = 10.sp,
                            color = KairosColors.TextFaint,
                        )
                    }
                    SettingsIconButton(onClick = onOpenYou)
                }
            }

            item {
                Row(
                    modifier = Modifier
                        .clip(RoundedCornerShape(14.dp))
                        .background(KairosColors.SurfaceAlt)
                        .padding(3.dp),
                ) {
                    PeriodPill("This week", periodKey == "week") { periodKey = "week" }
                    PeriodPill("This month", periodKey == "month") { periodKey = "month" }
                }
            }

            if (state.statsLoading && state.statsSessions.isEmpty()) {
                item {
                    SectionCard(modifier = Modifier.fillMaxWidth()) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            CircularProgressIndicator(
                                modifier = Modifier.size(18.dp),
                                strokeWidth = 2.dp,
                                color = KairosColors.Accent,
                            )
                            Spacer(Modifier.width(10.dp))
                            Text("Loading your stats…", fontSize = 12.sp, color = KairosColors.TextMuted)
                        }
                    }
                }
            } else if (state.statsSessions.isEmpty()) {
                item {
                    SectionCard(modifier = Modifier.fillMaxWidth()) {
                        EmptyState(
                            icon = Icons.Outlined.LocalFireDepartment,
                            title = "No stats yet",
                            body = "Track a few sessions and your reports will appear here.",
                        )
                    }
                }
            } else {
                item {
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        StatTile(
                            modifier = Modifier.weight(1f),
                            label = if (periodKey == "week") "This week" else "This month",
                            value = formatDuration(total),
                            sub = deltaLabel,
                            subColor = deltaColor,
                        )
                        StatTile(
                            modifier = Modifier.weight(1f),
                            label = "Daily average",
                            value = formatDuration(dailyAverage),
                            sub = "over ${days.size} days",
                        )
                    }
                }
                item {
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        StatTile(
                            modifier = Modifier.weight(1f),
                            label = "Active days",
                            value = "$activeDays/${days.size}",
                            sub = if (periodSessions.size == 1) "1 session" else "${periodSessions.size} sessions",
                        )
                        StatTile(
                            modifier = Modifier.weight(1f),
                            label = "Best day",
                            value = bestDay?.let { formatWeekday(it.day) } ?: "—",
                            sub = bestDay?.let { formatDuration(it.total) } ?: "Nothing yet",
                        )
                    }
                }

                item {
                    SectionCard(modifier = Modifier.fillMaxWidth()) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            KLabel(if (periodKey == "week") "Weekly report" else "Monthly report")
                            Spacer(Modifier.weight(1f))
                            Text(formatDuration(total), fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }
                        Spacer(Modifier.height(10.dp))
                        StackedBars(
                            bars = bars,
                            today = today,
                            showSegmentLabels = days.size <= 10,
                        )
                        if (projectTotals.isNotEmpty()) {
                            Spacer(Modifier.height(10.dp))
                            ChartLegend(projectTotals)
                        }
                    }
                }

                item {
                    SectionCard(modifier = Modifier.fillMaxWidth()) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            KLabel("Last 8 weeks")
                            Spacer(Modifier.weight(1f))
                            Text(
                                formatDuration(weeklyTotals.sumOf { it.second }),
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                            )
                        }
                        Spacer(Modifier.height(10.dp))
                        MiniBars(
                            values = weeklyTotals.map { it.second },
                            labels = weeklyLabels,
                            color = KairosColors.Accent,
                            highlightIndex = weeklyTotals.lastIndex,
                        )
                    }
                }

                item {
                    SectionCard(modifier = Modifier.fillMaxWidth()) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            KLabel("Weekday pattern")
                            Spacer(Modifier.weight(1f))
                            Text("last 4 weeks", fontSize = 9.sp, color = KairosColors.TextFaint)
                        }
                        Spacer(Modifier.height(10.dp))
                        MiniBars(
                            values = weekdayAverages,
                            labels = weekdayLabels,
                            color = KairosColors.Info,
                        )
                        Spacer(Modifier.height(10.dp))
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                Icons.Outlined.Schedule,
                                contentDescription = null,
                                tint = KairosColors.TextMuted,
                                modifier = Modifier.size(14.dp),
                            )
                            Spacer(Modifier.width(6.dp))
                            Text("Best window", fontSize = 10.sp, color = KairosColors.TextMuted)
                            Spacer(Modifier.weight(1f))
                            Text(bestWindow, fontSize = 10.5.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }

                item {
                    SectionCard(modifier = Modifier.fillMaxWidth()) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            KLabel("Time of day")
                            Spacer(Modifier.weight(1f))
                            Text("last 4 weeks", fontSize = 9.sp, color = KairosColors.TextFaint)
                        }
                        Spacer(Modifier.height(10.dp))
                        MiniBars(
                            values = hourly.toList(),
                            labels = hourLabels,
                            color = KairosColors.Warning,
                        )
                        Spacer(Modifier.height(4.dp))
                        Text("Hour of day · 2-hour blocks", fontSize = 8.sp, color = KairosColors.TextFaint)
                    }
                }

                item {
                    SectionCard(modifier = Modifier.fillMaxWidth()) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            KLabel("Focus sources")
                            Spacer(Modifier.weight(1f))
                            Text("this $periodNoun", fontSize = 9.sp, color = KairosColors.TextFaint)
                        }
                        Spacer(Modifier.height(10.dp))
                        SplitBar(sourceParts)
                        Spacer(Modifier.height(8.dp))
                        Row(horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                            LegendDot(KairosColors.Accent, "Timer · ${formatDuration(timerSeconds)}")
                            LegendDot(KairosColors.Tomato, "Pomodoro · ${formatDuration(pomodoroSeconds)}")
                        }
                        if (unassignedSeconds > 0) {
                            Spacer(Modifier.height(7.dp))
                            Text(
                                "No project · ${formatDuration(unassignedSeconds)} " +
                                    "(${((unassignedSeconds.toDouble() / total.coerceAtLeast(1)) * 100).roundToInt()}%)",
                                fontSize = 9.sp,
                                color = KairosColors.TextFaint,
                            )
                        }
                    }
                }

                item {
                    SectionCard(modifier = Modifier.fillMaxWidth()) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            KLabel("Session lengths")
                            Spacer(Modifier.weight(1f))
                            Text("this $periodNoun", fontSize = 9.sp, color = KairosColors.TextFaint)
                        }
                        Spacer(Modifier.height(10.dp))
                        MiniBars(
                            values = lengthBuckets.toList(),
                            labels = listOf("<15m", "15–30", "30–60", "60m+"),
                            color = KairosColors.Success,
                        )
                        Spacer(Modifier.height(8.dp))
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text("Average ${formatDuration(avgSession)}", fontSize = 9.5.sp, color = KairosColors.TextMuted)
                            Spacer(Modifier.weight(1f))
                            Text("Longest ${formatDuration(longestSession)}", fontSize = 9.5.sp, color = KairosColors.TextMuted)
                        }
                    }
                }

                item {
                    SectionCard(modifier = Modifier.fillMaxWidth()) {
                        KLabel("This week vs last")
                        Spacer(Modifier.height(10.dp))
                        GroupedBars(
                            current = thisWeekValues,
                            previous = lastWeekValues,
                            labels = weekdayLabels,
                        )
                    }
                }

                if (movers.isNotEmpty()) {
                    item {
                        SectionCard(modifier = Modifier.fillMaxWidth()) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                KLabel("Biggest changes")
                                Spacer(Modifier.weight(1f))
                                Text("vs previous $periodNoun", fontSize = 9.sp, color = KairosColors.TextFaint)
                            }
                            Spacer(Modifier.height(6.dp))
                            movers.forEach { (slice, diff) ->
                                MoverRow(slice.name, slice.color, diff)
                            }
                        }
                    }
                }

                if (projectWeekdayRows.isNotEmpty()) {
                    item {
                        SectionCard(modifier = Modifier.fillMaxWidth()) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                KLabel("When projects happen")
                                Spacer(Modifier.weight(1f))
                                Text("last 4 weeks", fontSize = 9.sp, color = KairosColors.TextFaint)
                            }
                            Spacer(Modifier.height(8.dp))
                            HeatMatrix(rows = projectWeekdayRows, columnLabels = weekdayLabels)
                        }
                    }
                }

                if (habitLeaderboard.isNotEmpty()) {
                    item {
                        SectionCard(modifier = Modifier.fillMaxWidth()) {
                            KLabel("Habit streaks")
                            Spacer(Modifier.height(4.dp))
                            habitLeaderboard.forEach { goal ->
                                HabitStreakRow(
                                    name = goal.name,
                                    current = goal.streak.current,
                                    longest = goal.streak.longest,
                                    consistency = goal.streak.consistency,
                                )
                            }
                        }
                    }
                }

                item {
                    SectionCard(modifier = Modifier.fillMaxWidth()) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            KLabel("Consistency")
                            Spacer(Modifier.weight(1f))
                            Text("last 30 days", fontSize = 9.sp, color = KairosColors.TextFaint)
                        }
                        Spacer(Modifier.height(8.dp))
                        ConsistencyGrid(
                            days = consistencyDays,
                            values = consistencyValues,
                            weekStartsOn = weekStartsOn,
                            today = today,
                        )
                        Spacer(Modifier.height(8.dp))
                        Row {
                            Text("Current streak $currentStreak", fontSize = 9.sp, color = KairosColors.TextMuted)
                            Spacer(Modifier.weight(1f))
                            Text("Longest $longestStreak", fontSize = 9.sp, color = KairosColors.TextMuted)
                        }
                    }
                }

                if (projectTotals.isNotEmpty()) {
                    item {
                        SectionCard(modifier = Modifier.fillMaxWidth()) {
                            KLabel("Where the $periodNoun went")
                            Spacer(Modifier.height(10.dp))
                            projectTotals.take(6).forEachIndexed { index, slice ->
                                if (index > 0) Spacer(Modifier.height(9.dp))
                                StatsDistributionRow(slice.name, slice.color, slice.seconds, total)
                            }
                        }
                    }
                }

                if (filteredEntries.isNotEmpty()) {
                    item {
                        SectionCard(modifier = Modifier.fillMaxWidth()) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                KLabel("Time entries")
                                Spacer(Modifier.weight(1f))
                                Text("${filteredEntries.size}", fontSize = 9.sp, color = KairosColors.TextFaint)
                            }
                            Spacer(Modifier.height(8.dp))
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                FilterChip("All", entryFilter == "all") { entryFilter = "all" }
                                FilterChip("Timer", entryFilter == "timer") { entryFilter = "timer" }
                                FilterChip("Pomodoro", entryFilter == "pomodoro") { entryFilter = "pomodoro" }
                            }
                            Spacer(Modifier.height(10.dp))
                            entryGroups.entries.forEachIndexed { groupIndex, entry ->
                                val day = entry.key
                                val sessions = entry.value
                                if (groupIndex > 0) Spacer(Modifier.height(12.dp))
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Text(
                                        "${formatWeekday(day)}, ${formatShortDate(day)}",
                                        fontSize = 10.5.sp,
                                        fontWeight = FontWeight.Bold,
                                    )
                                    Spacer(Modifier.weight(1f))
                                    Text(
                                        formatDuration(sessions.sumOf { it.durationSeconds }),
                                        fontSize = 9.5.sp,
                                        color = KairosColors.TextFaint,
                                    )
                                }
                                Spacer(Modifier.height(6.dp))
                                sessions.forEach { session -> SessionRow(session, zone) }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun PeriodPill(label: String, selected: Boolean, onClick: () -> Unit) {
    Text(
        label,
        modifier = Modifier
            .clip(RoundedCornerShape(11.dp))
            .background(if (selected) KairosColors.Accent.copy(alpha = 0.18f) else Color.Transparent)
            .clickable(onClick = onClick)
            .padding(horizontal = 14.dp, vertical = 7.dp),
        fontSize = 10.5.sp,
        fontWeight = if (selected) FontWeight.Bold else FontWeight.SemiBold,
        color = if (selected) KairosColors.Accent else KairosColors.TextFaint,
    )
}

private fun mergeSlice(slices: MutableList<ProjectSlice>, slice: ProjectSlice) {
    val index = slices.indexOfFirst { it.id == slice.id }
    if (index >= 0) {
        slices[index] = slices[index].copy(seconds = slices[index].seconds + slice.seconds)
    } else {
        slices.add(slice)
    }
}

private fun trimSlices(slices: List<ProjectSlice>): List<ProjectSlice> {
    val sorted = slices.filter { it.seconds > 0 }.sortedByDescending { it.seconds }
    if (sorted.size <= 5) return sorted
    val visible = sorted.take(5).toMutableList()
    val other = sorted.drop(5).sumOf { it.seconds }
    if (other > 0) {
        visible.add(ProjectSlice("__other__", "Other", KairosColors.TextFaint, other))
    }
    return visible
}

private fun hourLabel(hour: Int): String {
    val normalized = ((hour % 24) + 24) % 24
    val h12 = if (normalized % 12 == 0) 12 else normalized % 12
    val suffix = if (normalized < 12) "AM" else "PM"
    return "$h12 $suffix"
}
