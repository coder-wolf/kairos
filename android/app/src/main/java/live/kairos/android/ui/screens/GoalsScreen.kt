package live.kairos.android.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.ArrowBack
import androidx.compose.material.icons.outlined.Archive
import androidx.compose.material.icons.outlined.ChevronLeft
import androidx.compose.material.icons.outlined.ChevronRight
import androidx.compose.material.icons.outlined.LocalFireDepartment
import androidx.compose.material.icons.outlined.Pause
import androidx.compose.material.icons.outlined.PlayArrow
import androidx.compose.material.icons.outlined.Refresh
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import live.kairos.android.data.*
import live.kairos.android.ui.UiState
import live.kairos.android.ui.components.*
import live.kairos.android.ui.theme.KairosColors
import java.time.LocalDate
import java.time.YearMonth
import java.time.format.DateTimeFormatter
import java.util.Locale

@Composable
fun GoalsScreen(
    state: UiState,
    onOpenGoal: (String) -> Unit,
    onCloseGoal: () -> Unit,
    onMonth: (String) -> Unit,
    onRefresh: () -> Unit,
    onCreateGoal: (String, List<String>, Long, String, List<Int>, LocalDate, LocalDate?, Boolean, (Boolean) -> Unit) -> Unit,
    onUpdateGoal: (String, String, List<String>, Long, String, List<Int>, LocalDate, LocalDate?, Boolean, (Boolean) -> Unit) -> Unit,
    onToggleStatus: (GoalDto) -> Unit,
    onDeleteGoal: (GoalDto) -> Unit,
    onHabitStreaksExpandedChange: (Boolean) -> Unit,
) {
    var showEditor by remember { mutableStateOf(false) }
    var editingGoal by remember { mutableStateOf<GoalDto?>(null) }
    val selected = state.selectedGoal
    BackHandler(enabled = selected != null) { onCloseGoal() }
    if (selected != null) {
        GoalDetailScreen(
            state = state,
            goal = selected,
            onBack = onCloseGoal,
            onMonth = onMonth,
            onEdit = {
                editingGoal = selected
                showEditor = true
            },
            onToggleStatus = { onToggleStatus(selected) },
            onDelete = { onDeleteGoal(selected) },
        )
        if (showEditor) {
            GoalEditorSheet(
                goal = editingGoal,
                projects = state.projects,
                onDismiss = { showEditor = false },
                onCreate = onCreateGoal,
                onUpdate = onUpdateGoal,
            )
        }
        return
    }
    val visible = state.goals
    val todayKey = state.today.toString()
    val doneToday = state.goals.count { goal -> goal.heatmap.firstOrNull { it.date == todayKey }?.complete == true }
    val bestStreak = state.goals.maxOfOrNull { it.streak.current } ?: 0
    val onTrack = state.goals.count { it.progress.status == "on_track" || it.progress.status == "completed" || it.progress.status == "exceeded" }

    PullRefreshContainer(
        loading = state.goalsLoading,
        onRefresh = onRefresh,
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(start = 18.dp, top = 14.dp, end = 18.dp, bottom = 28.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    KLabel("Habits")
                    Spacer(Modifier.height(4.dp))
                    Text("Show up, gently.", fontSize = 24.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = (-0.8).sp)
                }
                IconButton(onClick = onRefresh, modifier = Modifier.size(36.dp)) {
                    Icon(Icons.Outlined.Refresh, contentDescription = "Refresh habits", tint = KairosColors.TextMuted, modifier = Modifier.size(18.dp))
                }
                Button(
                    onClick = {
                        editingGoal = null
                        showEditor = true
                    },
                    contentPadding = PaddingValues(horizontal = 14.dp, vertical = 0.dp),
                    modifier = Modifier.height(38.dp),
                    shape = RoundedCornerShape(12.dp),
                ) {
                    Icon(Icons.Outlined.Add, contentDescription = null, modifier = Modifier.size(17.dp))
                    Spacer(Modifier.width(4.dp))
                    Text("Add", fontSize = 11.sp)
                }
            }
            Spacer(Modifier.height(16.dp))

            if (state.goals.any { it.isHabit && it.status != "PAUSED" }) {
                HabitStreaksCard(
                    state = state,
                    onRefresh = onRefresh,
                    onOpenGoal = onOpenGoal,
                    expanded = state.habitStreaksExpanded,
                    onExpandedChange = onHabitStreaksExpandedChange,
                )
                Spacer(Modifier.height(18.dp))
            }

            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                StatPill("Today", "$doneToday/${state.goals.size}", KairosColors.Success, Modifier.weight(1f))
                StatPill("Best streak", "$bestStreak", KairosColors.Warning, Modifier.weight(1f))
                StatPill("On track", "$onTrack", KairosColors.Accent, Modifier.weight(1f))
            }
            Spacer(Modifier.height(18.dp))

            if (visible.isEmpty()) {
                SectionCard(modifier = Modifier.fillMaxWidth()) {
                    if (state.goalsLoading) {
                        Row(
                            modifier = Modifier.fillMaxWidth().padding(vertical = 22.dp),
                            horizontalArrangement = Arrangement.Center,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            CircularProgressIndicator(modifier = Modifier.size(18.dp), strokeWidth = 2.dp, color = KairosColors.Accent)
                            Spacer(Modifier.width(9.dp))
                            Text("Loading habits…", fontSize = 11.sp, color = KairosColors.TextMuted)
                        }
                    } else {
                        EmptyState(
                            Icons.Outlined.LocalFireDepartment,
                            "No habits yet",
                            "Create a habit from a project and it will appear here.",
                        )
                        Spacer(Modifier.height(8.dp))
                        Button(onClick = {
                            editingGoal = null
                            showEditor = true
                        }, modifier = Modifier.fillMaxWidth()) {
                            Text("Add your first habit")
                        }
                        Spacer(Modifier.height(4.dp))
                        TextButton(onClick = onRefresh, modifier = Modifier.fillMaxWidth()) {
                            Text("Refresh habits", fontSize = 10.5.sp)
                        }
                    }
                }
            } else {
                visible.forEach { goal ->
                    GoalCard(goal, state, onClick = { onOpenGoal(goal.id) })
                    Spacer(Modifier.height(12.dp))
                }
            }

            Spacer(Modifier.height(10.dp))
            Text(
                "Every habit is a time-based target. Daily and weekly habits show their cadence; longer habits show their pace.",
                fontSize = 9.5.sp,
                lineHeight = 14.sp,
                color = KairosColors.TextFaint,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp),
            )
        }
    }
    if (showEditor) {
        GoalEditorSheet(
            goal = editingGoal,
            projects = state.projects,
            onDismiss = { showEditor = false },
            onCreate = onCreateGoal,
            onUpdate = onUpdateGoal,
        )
    }
}

@Composable
private fun FilterPill(label: String, selected: Boolean, onClick: () -> Unit) {
    Text(
        label,
        modifier = Modifier
            .clip(RoundedCornerShape(20.dp))
            .background(if (selected) KairosColors.AccentSoft else KairosColors.SurfaceAlt)
            .border(1.dp, if (selected) KairosColors.Accent.copy(alpha = 0.4f) else KairosColors.Line, RoundedCornerShape(20.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 15.dp, vertical = 8.dp),
        fontSize = 11.sp,
        fontWeight = if (selected) FontWeight.Bold else FontWeight.SemiBold,
        color = if (selected) KairosColors.Accent else KairosColors.TextMuted,
    )
}

@Composable
private fun StatPill(label: String, value: String, color: Color, modifier: Modifier = Modifier) {
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(16.dp))
            .background(KairosColors.Surface)
            .border(1.dp, KairosColors.Line, RoundedCornerShape(16.dp))
            .padding(horizontal = 12.dp, vertical = 10.dp),
    ) {
        Text(label.uppercase(), fontSize = 7.5.sp, fontWeight = FontWeight.Bold, letterSpacing = 0.7.sp, color = KairosColors.TextFaint)
        Spacer(Modifier.height(3.dp))
        Text(value, fontSize = 17.sp, fontWeight = FontWeight.ExtraBold, color = color)
    }
}

@Composable
fun GoalCard(goal: GoalDto, state: UiState, onClick: () -> Unit) {
    val color = colorFromHex(goal.itemColor)
    val progress = (goal.progress.percent / 100.0).toFloat().coerceIn(0f, 1.5f)
    SectionCard(
        modifier = Modifier.fillMaxWidth().clickable(onClick = onClick),
        color = KairosColors.Surface,
    ) {
        Row(verticalAlignment = Alignment.Top) {
            Column(Modifier.weight(1f)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    ProjectDot(goal.itemColor, 7.dp)
                    Spacer(Modifier.width(7.dp))
                    Text(goal.name, fontSize = 15.sp, fontWeight = FontWeight.Bold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
                Spacer(Modifier.height(3.dp))
                Text(
                    "${goal.itemPath.ifBlank { goal.itemName }} · ${formatDuration(goal.targetSeconds)} ${periodNoun(goal.periodType)}",
                    fontSize = 9.5.sp,
                    color = KairosColors.TextFaint,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
            Spacer(Modifier.width(8.dp))
            StatusChip(statusLabel(goal.progress.status), statusColor(goal.progress.status))
        }
        Spacer(Modifier.height(12.dp))
        Row(verticalAlignment = Alignment.Bottom) {
            Text(
                formatDuration(goal.progress.actualSeconds),
                fontSize = 20.sp,
                fontWeight = FontWeight.ExtraBold,
                letterSpacing = (-0.5).sp,
            )
            Spacer(Modifier.width(5.dp))
            Text("of ${formatDuration(goal.progress.targetSeconds)}", fontSize = 10.sp, color = KairosColors.TextFaint, modifier = Modifier.padding(bottom = 3.dp))
            Spacer(Modifier.weight(1f))
            Text("${goal.progress.percent.toInt()}%", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = color)
        }
        Spacer(Modifier.height(7.dp))
        LinearProgressIndicator(
            progress = { progress.coerceAtMost(1f) },
            modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(4.dp)),
            color = color,
            trackColor = KairosColors.Line,
        )
        Spacer(Modifier.height(10.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(Icons.Outlined.LocalFireDepartment, contentDescription = null, tint = KairosColors.Warning, modifier = Modifier.size(15.dp))
            Spacer(Modifier.width(4.dp))
            Text("${goal.streak.current}", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = KairosColors.Warning)
            Text(" current · ${goal.streak.longest} longest · ${(goal.streak.consistency * 100).toInt()}%", fontSize = 9.sp, color = KairosColors.TextFaint)
            Spacer(Modifier.weight(1f))
            MonthHeatmap(goal.heatmap, state.me?.user?.weekStartsOn ?: 1, compact = true)
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun GoalDetailScreen(
    state: UiState,
    goal: GoalDto,
    onBack: () -> Unit,
    onMonth: (String) -> Unit,
    onEdit: () -> Unit,
    onToggleStatus: () -> Unit,
    onDelete: () -> Unit,
) {
    val color = colorFromHex(goal.itemColor)
    var daySheet by remember { mutableStateOf<GoalDayDto?>(null) }
    val currentMonth = runCatching { YearMonth.parse(state.goalsMonth) }.getOrElse { YearMonth.now() }
    val monthLabel = currentMonth.format(DateTimeFormatter.ofPattern("MMMM yyyy", Locale.US))

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(start = 18.dp, top = 10.dp, end = 18.dp, bottom = 28.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = onBack) { Icon(Icons.Outlined.ArrowBack, contentDescription = "Back") }
            Spacer(Modifier.width(2.dp))
            Column(Modifier.weight(1f)) {
                KLabel("Habit")
                Text(goal.name, fontSize = 23.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = (-0.7).sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
            Column(horizontalAlignment = Alignment.End) {
                StatusChip(statusLabel(goal.progress.status), statusColor(goal.progress.status))
                TextButton(onClick = onEdit) { Text("Edit") }
            }
        }
        Spacer(Modifier.height(4.dp))
        Row {
            Text(goal.itemPath.ifBlank { goal.itemName }, fontSize = 10.5.sp, color = KairosColors.TextFaint, modifier = Modifier.weight(1f))
            Text(
                "${formatDuration(goal.targetSeconds)} / ${periodNoun(goal.periodType)}",
                fontSize = 10.5.sp,
                fontWeight = FontWeight.SemiBold,
                color = color,
            )
        }
        Spacer(Modifier.height(16.dp))

        SectionCard(modifier = Modifier.fillMaxWidth()) {
            Row(verticalAlignment = Alignment.Bottom) {
                Column(Modifier.weight(1f)) {
                    KLabel(goal.progress.periodLabel)
                    Spacer(Modifier.height(5.dp))
                    Text(
                        formatDuration(goal.progress.actualSeconds),
                        fontSize = 28.sp,
                        fontWeight = FontWeight.ExtraBold,
                        letterSpacing = (-0.9).sp,
                    )
                    Text("of ${formatDuration(goal.progress.targetSeconds)}", fontSize = 11.sp, color = KairosColors.TextFaint)
                }
                Text("${goal.progress.percent.toInt()}%", fontSize = 24.sp, fontWeight = FontWeight.ExtraBold, color = color)
            }
            Spacer(Modifier.height(10.dp))
            LinearProgressIndicator(
                progress = { (goal.progress.percent / 100.0).toFloat().coerceIn(0f, 1f) },
                modifier = Modifier.fillMaxWidth().height(8.dp).clip(RoundedCornerShape(5.dp)),
                color = color,
                trackColor = KairosColors.Line,
            )
            Spacer(Modifier.height(8.dp))
            Text(
                if (goal.progress.remainingSeconds > 0) "${formatDuration(goal.progress.remainingSeconds)} remaining"
                else "${formatDuration((goal.progress.actualSeconds - goal.progress.targetSeconds).coerceAtLeast(0))} over target",
                fontSize = 10.sp,
                color = KairosColors.TextMuted,
            )
        }
        Spacer(Modifier.height(12.dp))

        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            DetailStat("Current", "${goal.streak.current}", KairosColors.Warning, Modifier.weight(1f))
            DetailStat("Longest", "${goal.streak.longest}", KairosColors.Text, Modifier.weight(1f))
            DetailStat("Hit rate", "${(goal.streak.consistency * 100).toInt()}%", KairosColors.Success, Modifier.weight(1f))
        }
        Spacer(Modifier.height(14.dp))

        SectionCard(modifier = Modifier.fillMaxWidth()) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    KLabel("Calendar")
                    Text(monthLabel, fontSize = 18.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = (-0.4).sp)
                }
                IconButton(onClick = { onMonth(currentMonth.minusMonths(1).toString()) }) {
                    Icon(Icons.Outlined.ChevronLeft, contentDescription = "Previous month", modifier = Modifier.size(18.dp))
                }
                IconButton(onClick = { onMonth(currentMonth.plusMonths(1).toString()) }) {
                    Icon(Icons.Outlined.ChevronRight, contentDescription = "Next month", modifier = Modifier.size(18.dp))
                }
            }
            Spacer(Modifier.height(12.dp))
            val weekStartsOn = state.me?.user?.weekStartsOn ?: 1
            val dayLabels = if (weekStartsOn % 7 == 0) {
                listOf("S", "M", "T", "W", "T", "F", "S")
            } else {
                listOf("M", "T", "W", "T", "F", "S", "S")
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceAround) {
                dayLabels.forEach {
                    Text(it, fontSize = 8.sp, color = KairosColors.TextFaint, fontWeight = FontWeight.Bold)
                }
            }
            Spacer(Modifier.height(6.dp))
            MonthHeatmap(
                days = goal.heatmap,
                weekStartsOn = weekStartsOn,
                onDayClick = { daySheet = it },
            )
            Spacer(Modifier.height(12.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Less", fontSize = 9.sp, color = KairosColors.TextFaint)
                Spacer(Modifier.width(5.dp))
                HeatLegend(compact = true)
                Spacer(Modifier.weight(1f))
                Text("Tap a day", fontSize = 9.sp, color = KairosColors.TextFaint)
            }
        }
        Spacer(Modifier.height(14.dp))

        SectionCard(modifier = Modifier.fillMaxWidth()) {
            KLabel("Recent periods")
            Spacer(Modifier.height(10.dp))
            goal.periods.takeLast(6).forEach { period ->
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(period.label, fontSize = 9.5.sp, color = KairosColors.TextMuted, modifier = Modifier.width(96.dp), maxLines = 1, overflow = TextOverflow.Ellipsis)
                    LinearProgressIndicator(
                        progress = { (period.percent / 100.0).toFloat().coerceIn(0f, 1f) },
                        modifier = Modifier.weight(1f).height(6.dp).clip(RoundedCornerShape(4.dp)),
                        color = if (period.complete) KairosColors.Success else color,
                        trackColor = KairosColors.Line,
                    )
                    Spacer(Modifier.width(9.dp))
                    Text(
                        "${period.percent.toInt()}%",
                        fontSize = 9.sp,
                        color = KairosColors.TextFaint,
                        modifier = Modifier.width(34.dp),
                        textAlign = TextAlign.End,
                    )
                }
                Spacer(Modifier.height(8.dp))
            }
        }
        Spacer(Modifier.height(18.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            OutlinedButton(
                onClick = onToggleStatus,
                modifier = Modifier.weight(1f).height(50.dp),
                shape = RoundedCornerShape(15.dp),
            ) {
                Icon(
                    if (goal.status == "PAUSED") Icons.Outlined.PlayArrow else Icons.Outlined.Pause,
                    contentDescription = null,
                    modifier = Modifier.size(17.dp),
                )
                Spacer(Modifier.width(6.dp))
                Text(if (goal.status == "PAUSED") "Resume habit" else "Pause habit")
            }
            OutlinedButton(
                onClick = onDelete,
                modifier = Modifier.height(50.dp),
                shape = RoundedCornerShape(15.dp),
                colors = ButtonDefaults.outlinedButtonColors(contentColor = KairosColors.Danger),
            ) {
                Icon(Icons.Outlined.Archive, contentDescription = null, modifier = Modifier.size(17.dp))
                Spacer(Modifier.width(6.dp))
                Text("Archive")
            }
        }
    }

    if (daySheet != null) {
        val day = daySheet!!
        ModalBottomSheet(
            onDismissRequest = { daySheet = null },
            containerColor = KairosColors.Surface,
        ) {
            Column(Modifier.fillMaxWidth().padding(24.dp)) {
                KLabel("Calendar day")
                Spacer(Modifier.height(4.dp))
                Text(
                    runCatching { LocalDate.parse(day.date).format(DateTimeFormatter.ofPattern("EEEE, MMMM d", Locale.US)) }.getOrDefault(day.date),
                    fontSize = 20.sp,
                    fontWeight = FontWeight.ExtraBold,
                )
                Spacer(Modifier.height(14.dp))
                Row(verticalAlignment = Alignment.Bottom) {
                    Text(formatDuration(day.seconds), fontSize = 24.sp, fontWeight = FontWeight.ExtraBold)
                    Spacer(Modifier.width(6.dp))
                    Text("of ${formatDuration(day.targetSeconds)}", fontSize = 11.sp, color = KairosColors.TextFaint, modifier = Modifier.padding(bottom = 4.dp))
                    Spacer(Modifier.weight(1f))
                    Text("${day.percent.toInt()}%", fontSize = 15.sp, fontWeight = FontWeight.ExtraBold, color = if (day.complete) KairosColors.Success else color)
                }
                Spacer(Modifier.height(10.dp))
                LinearProgressIndicator(
                    progress = { (day.percent / 100.0).toFloat().coerceIn(0f, 1f) },
                    modifier = Modifier.fillMaxWidth().height(7.dp).clip(RoundedCornerShape(4.dp)),
                    color = if (day.complete) KairosColors.Success else color,
                    trackColor = KairosColors.Line,
                )
                Spacer(Modifier.height(12.dp))
                Text(
                    if (!day.scheduled) "This habit is not scheduled on this weekday."
                    else if (day.future) "This day hasn't happened yet."
                    else "Time tracked in the linked project counts toward this day.",
                    fontSize = 11.sp,
                    lineHeight = 17.sp,
                    color = KairosColors.TextMuted,
                )
                Spacer(Modifier.height(20.dp))
            }
        }
    }
}

@Composable
private fun DetailStat(label: String, value: String, color: Color, modifier: Modifier) {
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(16.dp))
            .background(KairosColors.Surface)
            .border(1.dp, KairosColors.Line, RoundedCornerShape(16.dp))
            .padding(12.dp),
    ) {
        Text(label.uppercase(), fontSize = 7.5.sp, fontWeight = FontWeight.Bold, letterSpacing = 0.7.sp, color = KairosColors.TextFaint)
        Spacer(Modifier.height(4.dp))
        Text(value, fontSize = 18.sp, fontWeight = FontWeight.ExtraBold, color = color)
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun GoalEditorSheet(
    goal: GoalDto?,
    projects: List<ProjectOption>,
    onDismiss: () -> Unit,
    onCreate: (String, List<String>, Long, String, List<Int>, LocalDate, LocalDate?, Boolean, (Boolean) -> Unit) -> Unit,
    onUpdate: (String, String, List<String>, Long, String, List<Int>, LocalDate, LocalDate?, Boolean, (Boolean) -> Unit) -> Unit,
) {
    var name by remember { mutableStateOf(goal?.name ?: "") }
    var projectId by remember {
        mutableStateOf(
            goal?.itemId?.takeIf { it.isNotBlank() }
                ?: projects.firstOrNull()?.item?.id
                ?: "",
        )
    }
    var minutes by remember { mutableStateOf(((goal?.targetSeconds ?: 30 * 60) / 60).toString()) }
    var period by remember { mutableStateOf(goal?.periodType ?: "DAILY") }
    var saving by remember { mutableStateOf(false) }
    val startDate = remember(goal) {
        goal?.startDate?.let { runCatching { java.time.Instant.parse(it).atZone(java.time.ZoneId.systemDefault()).toLocalDate() }.getOrNull() }
            ?: LocalDate.now()
    }
    val endDate = remember(goal) {
        goal?.endDate?.let { runCatching { java.time.Instant.parse(it).atZone(java.time.ZoneId.systemDefault()).toLocalDate() }.getOrNull() }
    }
    val target = minutes.toLongOrNull()?.times(60) ?: 0L
    val valid = name.isNotBlank() && projectId.isNotBlank() && target > 0 && projects.size > 1

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        containerColor = KairosColors.Surface,
    ) {
        Column(
            Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(start = 20.dp, end = 20.dp, bottom = 28.dp),
        ) {
            Text(if (goal == null) "New habit" else "Edit habit", fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = (-0.6).sp)
            Spacer(Modifier.height(5.dp))
            Text("Daily and weekly habits share the same record — no second entry.", fontSize = 11.sp, color = KairosColors.TextMuted, lineHeight = 16.sp)
            Spacer(Modifier.height(16.dp))
            OutlinedTextField(
                value = name,
                onValueChange = { name = it },
                label = { Text("Name") },
                modifier = Modifier.fillMaxWidth(),
                singleLine = true,
            )
            Spacer(Modifier.height(12.dp))
            KLabel("Project")
            Spacer(Modifier.height(7.dp))
            ProjectPicker(projects, projectId, onSelect = { projectId = it })
            Spacer(Modifier.height(12.dp))
            OutlinedTextField(
                value = minutes,
                onValueChange = { minutes = it.filter { ch -> ch.isDigit() }.take(4) },
                label = { Text("Target minutes") },
                modifier = Modifier.fillMaxWidth(),
                singleLine = true,
                suffix = { Text("min") },
            )
            Spacer(Modifier.height(14.dp))
            KLabel("Period")
            Spacer(Modifier.height(8.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf("DAILY" to "Daily", "WEEKLY" to "Weekly", "MONTHLY" to "Monthly", "CUSTOM" to "Custom").forEach { (key, label) ->
                    FilterPill(label, period == key) { period = key }
                }
            }
            Spacer(Modifier.height(10.dp))
            Text(
                when (period) {
                    "DAILY" -> "Counts every day and appears under Habits."
                    "WEEKLY" -> "Counts every week and appears under Habits."
                    "MONTHLY" -> "A monthly habit, shown under Habits."
                    else -> "A custom-range habit starting today."
                },
                fontSize = 10.sp,
                color = KairosColors.TextFaint,
            )
            Spacer(Modifier.height(20.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedButton(onClick = onDismiss, modifier = Modifier.weight(1f).height(52.dp), shape = RoundedCornerShape(16.dp)) { Text("Cancel") }
                Button(
                    onClick = {
                        saving = true
                        val days = goal?.daysOfWeek ?: emptyList()
                        val finalEnd = endDate ?: if (period == "CUSTOM") startDate.plusDays(30) else null
                        val onResult = { ok: Boolean ->
                            saving = false
                            if (ok) onDismiss()
                        }
                        if (goal == null) {
                            onCreate(name.trim(), listOf(projectId), target, period, days, startDate, finalEnd, false, onResult)
                        } else {
                            onUpdate(goal.id, name.trim(), listOf(projectId), target, period, days, startDate, finalEnd, false, onResult)
                        }
                    },
                    enabled = valid && !saving,
                    modifier = Modifier.weight(1f).height(52.dp),
                    shape = RoundedCornerShape(16.dp),
                ) {
                    if (saving) CircularProgressIndicator(Modifier.size(18.dp), strokeWidth = 2.dp, color = Color.White)
                    else Text(if (goal == null) "Create habit" else "Save changes")
                }
            }
        }
    }
}
