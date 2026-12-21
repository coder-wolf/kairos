package live.kairos.android.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.automirrored.outlined.KeyboardArrowRight
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.Check
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.Folder
import androidx.compose.material.icons.outlined.Refresh
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import live.kairos.android.data.*
import live.kairos.android.ui.UiState
import live.kairos.android.ui.components.*
import live.kairos.android.ui.theme.KairosColors
import java.time.LocalDate
import kotlin.math.roundToInt

private val PROJECT_COLORS = listOf(
    "#6366F1",
    "#8B5CF6",
    "#0EA5E9",
    "#10B981",
    "#F59E0B",
    "#F43F5E",
    "#14B8A6",
    "#F97316",
    "#A855F7",
    "#84CC16",
)

private data class ProjectNode(val item: ItemDto, val depth: Int, val childCount: Int)

private data class ProjectDraft(
    val id: String? = null,
    val name: String = "",
    val parentId: String = "",
    val color: String? = null,
    val description: String = "",
)

@Composable
fun ProjectsScreen(
    state: UiState,
    onLoadStats: () -> Unit,
    onCreate: (String, String?, String?, String?, (String?) -> Unit) -> Unit,
    onUpdate: (String, String, String?, String?, String?, (String?) -> Unit) -> Unit,
    onArchive: (String, (String?) -> Unit) -> Unit,
    onRestore: (String, (String?) -> Unit) -> Unit,
    onRefresh: () -> Unit,
) {
    var draft by remember { mutableStateOf<ProjectDraft?>(null) }
    var projectStack by remember { mutableStateOf<List<String>>(emptyList()) }
    var showArchived by remember { mutableStateOf(false) }
    var actionError by remember { mutableStateOf<String?>(null) }

    val items = state.items.filter { !it.isSystem }
    val active = remember(items) { buildProjectNodes(items) }
    val archived = items.filter { it.archivedAt != null }.sortedBy { it.name.lowercase() }
    val selectedId = projectStack.lastOrNull()
    val selected = selectedId?.let { id -> items.firstOrNull { it.id == id && it.archivedAt == null } }

    fun closeDetail() {
        projectStack = projectStack.dropLast(1)
    }

    LaunchedEffect(selectedId) {
        if (selectedId != null) onLoadStats()
    }

    BackHandler(enabled = selected != null) { closeDetail() }

    if (selected != null) {
        ProjectDetail(
            state = state,
            item = selected,
            items = items,
            onBack = { closeDetail() },
            onEdit = {
                draft = ProjectDraft(
                    id = selected.id,
                    name = selected.name,
                    parentId = selected.parentId ?: "",
                    color = selected.color,
                    description = selected.description.orEmpty(),
                )
            },
            onOpenChild = { projectStack = projectStack + it },
        )
    } else {
        PullRefreshContainer(
            loading = state.projectsLoading,
            onRefresh = onRefresh,
        ) {
            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(start = 18.dp, top = 12.dp, end = 18.dp, bottom = 28.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                item {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Column(Modifier.weight(1f)) {
                            KLabel("Workspace")
                            Text("Projects", fontSize = 23.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = (-0.8).sp)
                        }
                        IconButton(onClick = onRefresh, modifier = Modifier.size(38.dp)) {
                            Icon(Icons.Outlined.Refresh, contentDescription = "Refresh projects", tint = KairosColors.TextMuted, modifier = Modifier.size(19.dp))
                        }
                        TextButton(onClick = {
                            draft = ProjectDraft(color = PROJECT_COLORS[active.size % PROJECT_COLORS.size])
                        }) {
                            Icon(Icons.Outlined.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(3.dp))
                            Text("New", fontSize = 11.sp)
                        }
                    }
                }

                if (actionError != null) {
                    item {
                        Text(
                            actionError!!,
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(12.dp))
                                .background(KairosColors.Danger.copy(alpha = 0.12f))
                                .padding(horizontal = 12.dp, vertical = 9.dp),
                            fontSize = 10.5.sp,
                            color = KairosColors.Danger,
                        )
                    }
                }

                item {
                    SectionCard(modifier = Modifier.fillMaxWidth()) {
                        if (active.isEmpty()) {
                            EmptyState(
                                icon = Icons.Outlined.Folder,
                                title = "No projects yet",
                                body = "Create your first project and it will appear in the timer, calendar, and stats pickers.",
                            )
                        } else {
                            active.forEachIndexed { index, node ->
                                if (index > 0) {
                                    HorizontalDivider(color = KairosColors.Line, thickness = 1.dp)
                                }
                                ProjectRow(
                                    node = node,
                                    onClick = { projectStack = listOf(node.item.id) },
                                    onEdit = {
                                        draft = ProjectDraft(
                                            id = node.item.id,
                                            name = node.item.name,
                                            parentId = node.item.parentId ?: "",
                                            color = node.item.color,
                                            description = node.item.description.orEmpty(),
                                        )
                                    },
                                )
                            }
                        }
                    }
                }

                if (archived.isNotEmpty()) {
                    item {
                        TextButton(onClick = { showArchived = !showArchived }) {
                            Text(
                                if (showArchived) "Hide archived" else "Show archived (${archived.size})",
                                fontSize = 11.sp,
                            )
                        }
                    }
                    if (showArchived) {
                        item {
                            SectionCard(modifier = Modifier.fillMaxWidth()) {
                                archived.forEachIndexed { index, item ->
                                    if (index > 0) {
                                        HorizontalDivider(color = KairosColors.Line, thickness = 1.dp)
                                    }
                                    Row(
                                        modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                    ) {
                                        Box(
                                            Modifier
                                                .size(8.dp)
                                                .clip(CircleShape)
                                                .background(colorFromHex(item.color, KairosColors.TextFaint).copy(alpha = 0.6f)),
                                        )
                                        Spacer(Modifier.width(9.dp))
                                        Text(
                                            item.name,
                                            modifier = Modifier.weight(1f),
                                            fontSize = 12.sp,
                                            color = KairosColors.TextMuted,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis,
                                        )
                                        TextButton(onClick = {
                                            actionError = null
                                            onRestore(item.id) { error -> actionError = error }
                                        }) {
                                            Text("Restore", fontSize = 10.5.sp)
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                item {
                    Text(
                        "Projects sync with the web workspace. Tap a project for its analytics. Archiving hides it from pickers but keeps it on past time entries.",
                        fontSize = 9.5.sp,
                        lineHeight = 14.sp,
                        color = KairosColors.TextFaint,
                    )
                }
            }
        }
    }

    val currentDraft = draft
    if (currentDraft != null) {
        ProjectEditor(
            state = state,
            draft = currentDraft,
            onDismiss = { draft = null },
            onCreate = onCreate,
            onUpdate = onUpdate,
            onArchive = onArchive,
        )
    }
}

@Composable
private fun ProjectRow(node: ProjectNode, onClick: () -> Unit, onEdit: () -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .padding(vertical = 6.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Spacer(Modifier.width((node.depth * 16).dp))
        Box(
            Modifier
                .size(8.dp)
                .clip(CircleShape)
                .background(colorFromHex(node.item.color, KairosColors.Accent)),
        )
        Spacer(Modifier.width(9.dp))
        Column(Modifier.weight(1f)) {
            Text(
                node.item.name,
                fontSize = 12.5.sp,
                fontWeight = FontWeight.SemiBold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            if (!node.item.description.isNullOrBlank()) {
                Text(
                    node.item.description,
                    fontSize = 9.sp,
                    color = KairosColors.TextFaint,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }
        if (node.childCount > 0) {
            Text("${node.childCount}", fontSize = 9.sp, color = KairosColors.TextFaint)
            Spacer(Modifier.width(6.dp))
        }
        IconButton(
            onClick = onEdit,
            modifier = Modifier.size(36.dp),
        ) {
            Icon(
                Icons.Outlined.Edit,
                contentDescription = "Edit ${node.item.name}",
                tint = KairosColors.TextMuted,
                modifier = Modifier.size(17.dp),
            )
        }
    }
}

@Composable
private fun ProjectDetail(
    state: UiState,
    item: ItemDto,
    items: List<ItemDto>,
    onBack: () -> Unit,
    onEdit: () -> Unit,
    onOpenChild: (String) -> Unit,
) {
    val zone = state.zone
    val today = state.today
    val weekStartsOn = state.me?.user?.weekStartsOn ?: 1
    val weekStartDate = weekStart(today, weekStartsOn)
    val subtree = subtreeIds(items, item.id)
    val allSessions = state.statsSessions.filter { it.itemId in subtree }

    val activeSeconds = when {
        state.timer != null && state.timer.itemId in subtree -> state.timerElapsed
        state.pomodoro.engaged &&
            state.pomodoro.phase == PomodoroPhase.FOCUS &&
            state.pomodoro.projectId in subtree -> state.pomodoro.elapsedSeconds(state.now)
        else -> 0L
    }

    fun secondsOn(day: LocalDate): Long {
        var total = allSessions
            .filter { localDateOf(it.startTime, zone) == day }
            .sumOf { it.durationSeconds }
        if (day == today) total += activeSeconds
        return total
    }

    val todaySeconds = secondsOn(today)
    val weekSeconds = (0..6).sumOf { secondsOn(weekStartDate.plusDays(it.toLong())) }
    val totalSeconds = allSessions.sumOf { it.durationSeconds } + activeSeconds
    val children = items
        .filter { it.parentId == item.id && it.archivedAt == null }
        .sortedWith(compareBy({ it.sortOrder }, { it.name.lowercase() }))
    val goals = state.goals.filter { it.status == "ACTIVE" && it.itemId in subtree }

    val last30 = (0..29).map { today.minusDays((29 - it).toLong()) }
    val daily30 = last30.map { secondsOn(it) }
    val total30 = daily30.sum()
    val last30Set = last30.toSet()
    val direct30 = allSessions
        .filter { it.itemId == item.id && localDateOf(it.startTime, zone) in last30Set }
        .sumOf { it.durationSeconds }
    val childDistribution = children.map { child ->
        val childSubtree = subtreeIds(items, child.id)
        val seconds = allSessions
            .filter { it.itemId in childSubtree && localDateOf(it.startTime, zone) in last30Set }
            .sumOf { it.durationSeconds }
        Triple(child, seconds, childSubtree.size - 1)
    }
    val distributionTotal = childDistribution.sumOf { it.second } + direct30
    val recent = allSessions
        .sortedByDescending { instantOf(it.startTime) }
        .take(6)
    val parent = item.parentId?.let { id -> items.firstOrNull { it.id == id } }
    val color = colorFromHex(item.color, KairosColors.Accent)

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 18.dp, top = 12.dp, end = 18.dp, bottom = 28.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = onBack, modifier = Modifier.size(36.dp)) {
                    Icon(
                        Icons.AutoMirrored.Outlined.ArrowBack,
                        contentDescription = "Back to projects",
                        tint = KairosColors.TextMuted,
                        modifier = Modifier.size(19.dp),
                    )
                }
                Spacer(Modifier.width(4.dp))
                Column(Modifier.weight(1f)) {
                    KLabel("Project")
                    Text(
                        item.name,
                        fontSize = 22.sp,
                        fontWeight = FontWeight.ExtraBold,
                        letterSpacing = (-0.7).sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
                IconButton(onClick = onEdit, modifier = Modifier.size(38.dp)) {
                    Icon(
                        Icons.Outlined.Edit,
                        contentDescription = "Edit project",
                        tint = KairosColors.TextMuted,
                        modifier = Modifier.size(19.dp),
                    )
                }
            }
        }

        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(10.dp).clip(CircleShape).background(color))
                Spacer(Modifier.width(8.dp))
                StatusChip(typeLabel(item.type), color)
                if (children.isNotEmpty()) {
                    Spacer(Modifier.width(6.dp))
                    StatusChip("${children.size} sub-projects", KairosColors.TextMuted)
                }
                if (goals.isNotEmpty()) {
                    Spacer(Modifier.width(6.dp))
                    StatusChip("${goals.size} habits", KairosColors.Success)
                }
            }
            Spacer(Modifier.height(8.dp))
            Text(
                item.description?.takeIf { it.isNotBlank() }
                    ?: "No description yet. Add one from the edit button to remember what this project is for.",
                fontSize = 11.sp,
                lineHeight = 16.sp,
                color = KairosColors.TextMuted,
            )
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
                        Text("Loading project stats…", fontSize = 11.sp, color = KairosColors.TextMuted)
                    }
                }
            }
        }

        item {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                DetailTile("Today", formatDuration(todaySeconds), Modifier.weight(1f))
                DetailTile("This week", formatDuration(weekSeconds), Modifier.weight(1f))
            }
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                DetailTile("8 weeks", formatDuration(totalSeconds), Modifier.weight(1f))
                DetailTile("Sub-projects", "${children.size}", Modifier.weight(1f))
            }
        }

        item {
            SectionCard(modifier = Modifier.fillMaxWidth()) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    KLabel("Last 30 days")
                    Spacer(Modifier.weight(1f))
                    Text(formatDuration(total30), fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }
                Spacer(Modifier.height(10.dp))
                ProjectTrendChart(values = daily30, color = color)
                Spacer(Modifier.height(6.dp))
                Row {
                    Text("30 days ago", fontSize = 8.sp, color = KairosColors.TextFaint)
                    Spacer(Modifier.weight(1f))
                    Text("Today", fontSize = 8.sp, color = KairosColors.TextFaint)
                }
            }
        }

        if (goals.isNotEmpty()) {
            item {
                SectionCard(modifier = Modifier.fillMaxWidth()) {
                    KLabel("Habits")
                    Spacer(Modifier.height(10.dp))
                    goals.forEachIndexed { index, goal ->
                        if (index > 0) Spacer(Modifier.height(12.dp))
                        ProjectGoalRow(goal)
                    }
                }
            }
        }

        if (distributionTotal > 0) {
            item {
                SectionCard(modifier = Modifier.fillMaxWidth()) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        KLabel("Where time went")
                        Spacer(Modifier.weight(1f))
                        Text("30 days", fontSize = 9.sp, color = KairosColors.TextFaint)
                    }
                    Spacer(Modifier.height(10.dp))
                    childDistribution
                        .filter { it.second > 0 }
                        .sortedByDescending { it.second }
                        .forEachIndexed { index, entry ->
                            if (index > 0) Spacer(Modifier.height(9.dp))
                            DistributionRow(
                                name = entry.first.name,
                                color = colorFromHex(entry.first.color, KairosColors.Accent),
                                seconds = entry.second,
                                total = distributionTotal,
                            )
                        }
                    if (direct30 > 0) {
                        if (childDistribution.any { it.second > 0 }) Spacer(Modifier.height(9.dp))
                        DistributionRow(
                            name = "Direct on ${item.name}",
                            color = KairosColors.TextMuted,
                            seconds = direct30,
                            total = distributionTotal,
                        )
                    }
                }
            }
        }

        if (children.isNotEmpty()) {
            item {
                SectionCard(modifier = Modifier.fillMaxWidth()) {
                    KLabel("Sub-projects")
                    Spacer(Modifier.height(6.dp))
                    childDistribution.forEachIndexed { index, entry ->
                        if (index > 0) {
                            HorizontalDivider(color = KairosColors.Line, thickness = 1.dp)
                        }
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { onOpenChild(entry.first.id) }
                                .padding(vertical = 9.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Box(
                                Modifier
                                    .size(8.dp)
                                    .clip(CircleShape)
                                    .background(colorFromHex(entry.first.color, KairosColors.Accent)),
                            )
                            Spacer(Modifier.width(9.dp))
                            Column(Modifier.weight(1f)) {
                                Text(
                                    entry.first.name,
                                    fontSize = 11.5.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                                if (entry.third > 0) {
                                    Text(
                                        "${entry.third} sub-project${if (entry.third == 1) "" else "s"}",
                                        fontSize = 8.5.sp,
                                        color = KairosColors.TextFaint,
                                    )
                                }
                            }
                            Text(formatDuration(entry.second), fontSize = 9.5.sp, color = KairosColors.TextMuted)
                            Spacer(Modifier.width(4.dp))
                            Icon(
                                Icons.AutoMirrored.Outlined.KeyboardArrowRight,
                                contentDescription = null,
                                tint = KairosColors.TextFaint,
                                modifier = Modifier.size(15.dp),
                            )
                        }
                    }
                }
            }
        }

        item {
            SectionCard(modifier = Modifier.fillMaxWidth()) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    KLabel("Recent sessions")
                    Spacer(Modifier.weight(1f))
                    if (recent.isNotEmpty()) {
                        Text("${recent.size}", fontSize = 9.sp, color = KairosColors.TextFaint)
                    }
                }
                Spacer(Modifier.height(8.dp))
                if (recent.isEmpty()) {
                    EmptyState(
                        icon = Icons.Outlined.Folder,
                        title = "No sessions yet",
                        body = "Start a timer on this project and the first entry will show up here.",
                    )
                } else {
                    recent.forEach { session ->
                        ProjectSessionRow(session, zone)
                    }
                }
            }
        }

        item {
            SectionCard(modifier = Modifier.fillMaxWidth()) {
                KLabel("Details")
                Spacer(Modifier.height(8.dp))
                DetailRow("Type", typeLabel(item.type))
                DetailRow("Parent", parent?.name ?: "Top level")
                DetailRow("Sub-projects", "${children.size}")
                DetailRow("Active habits", "${goals.size}")
            }
        }
    }
}

@Composable
private fun DetailTile(label: String, value: String, modifier: Modifier = Modifier) {
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(18.dp))
            .background(KairosColors.Surface)
            .border(1.dp, KairosColors.Line, RoundedCornerShape(18.dp))
            .padding(horizontal = 14.dp, vertical = 12.dp),
    ) {
        KLabel(label)
        Spacer(Modifier.height(5.dp))
        Text(
            value,
            fontSize = 19.sp,
            fontWeight = FontWeight.ExtraBold,
            letterSpacing = (-0.5).sp,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
    }
}

@Composable
private fun ProjectTrendChart(values: List<Long>, color: Color) {
    val max = values.maxOrNull()?.coerceAtLeast(1L) ?: 1L
    Canvas(Modifier.fillMaxWidth().height(90.dp)) {
        val slot = size.width / values.size
        val barWidth = slot * 0.52f
        val baseline = size.height
        val usable = size.height - 4.dp.toPx()
        values.forEachIndexed { index, value ->
            val height = if (value <= 0L) 1.dp.toPx()
            else (value.toFloat() / max.toFloat() * usable).coerceAtLeast(2.dp.toPx())
            drawRoundRect(
                color = if (index == values.lastIndex) color else color.copy(alpha = 0.5f),
                topLeft = Offset(slot * index + (slot - barWidth) / 2f, baseline - height),
                size = Size(barWidth, height),
                cornerRadius = CornerRadius(2.dp.toPx()),
            )
        }
    }
}

@Composable
private fun DistributionRow(name: String, color: Color, seconds: Long, total: Long) {
    val fraction = if (total > 0) (seconds.toFloat() / total).coerceIn(0f, 1f) else 0f
    val percent = (fraction * 100).roundToInt()
    Column {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(7.dp).clip(CircleShape).background(color))
            Spacer(Modifier.width(7.dp))
            Text(
                name,
                modifier = Modifier.weight(1f),
                fontSize = 11.sp,
                fontWeight = FontWeight.SemiBold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Text(formatDuration(seconds), fontSize = 9.5.sp, color = KairosColors.TextMuted)
            Spacer(Modifier.width(5.dp))
            Text("$percent%", fontSize = 8.5.sp, color = KairosColors.TextFaint)
        }
        Spacer(Modifier.height(5.dp))
        Box(
            Modifier
                .fillMaxWidth()
                .height(5.dp)
                .clip(RoundedCornerShape(3.dp))
                .background(KairosColors.SurfaceAlt),
        ) {
            Box(
                Modifier
                    .fillMaxWidth(fraction)
                    .fillMaxHeight()
                    .clip(RoundedCornerShape(3.dp))
                    .background(color),
            )
        }
    }
}

@Composable
private fun ProjectGoalRow(goal: GoalDto) {
    val fraction = (goal.progress.percent / 100.0).coerceIn(0.0, 1.0).toFloat()
    val color = colorFromHex(goal.itemColor, KairosColors.Accent)
    Column {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(
                goal.name,
                modifier = Modifier.weight(1f),
                fontSize = 11.5.sp,
                fontWeight = FontWeight.SemiBold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Text("${(fraction * 100).roundToInt()}%", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = color)
        }
        Spacer(Modifier.height(5.dp))
        Box(
            Modifier
                .fillMaxWidth()
                .height(5.dp)
                .clip(RoundedCornerShape(3.dp))
                .background(KairosColors.SurfaceAlt),
        ) {
            Box(
                Modifier
                    .fillMaxWidth(fraction)
                    .fillMaxHeight()
                    .clip(RoundedCornerShape(3.dp))
                    .background(color),
            )
        }
        Spacer(Modifier.height(3.dp))
        Text(
            "${formatDuration(goal.progress.actualSeconds)} of ${formatDuration(goal.progress.targetSeconds)}",
            fontSize = 8.5.sp,
            color = KairosColors.TextFaint,
        )
    }
}

@Composable
private fun ProjectSessionRow(session: SessionDto, zone: java.time.ZoneId) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            Modifier
                .width(3.dp)
                .height(28.dp)
                .clip(RoundedCornerShape(2.dp))
                .background(colorFromHex(session.itemColor, KairosColors.Accent)),
        )
        Spacer(Modifier.width(9.dp))
        Column(Modifier.weight(1f)) {
            Text(
                session.description?.takeIf { it.isNotBlank() } ?: session.itemName,
                fontSize = 10.5.sp,
                fontWeight = FontWeight.SemiBold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Text(
                "${formatWeekday(localDateOf(session.startTime, zone))} · " +
                    "${formatTime(session.startTime, zone)} – ${formatTime(session.endTime, zone)}",
                fontSize = 8.sp,
                color = KairosColors.TextFaint,
            )
        }
        Text(formatDuration(session.durationSeconds), fontSize = 9.5.sp, fontWeight = FontWeight.SemiBold)
    }
}

@Composable
private fun DetailRow(label: String, value: String) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(label, modifier = Modifier.weight(1f), fontSize = 10.5.sp, color = KairosColors.TextMuted)
        Text(value, fontSize = 10.5.sp, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
    }
}

@Composable
private fun ProjectEditor(
    state: UiState,
    draft: ProjectDraft,
    onDismiss: () -> Unit,
    onCreate: (String, String?, String?, String?, (String?) -> Unit) -> Unit,
    onUpdate: (String, String, String?, String?, String?, (String?) -> Unit) -> Unit,
    onArchive: (String, (String?) -> Unit) -> Unit,
) {
    var name by remember(draft) { mutableStateOf(draft.name) }
    var parentId by remember(draft) { mutableStateOf(draft.parentId) }
    var color by remember(draft) { mutableStateOf(draft.color ?: PROJECT_COLORS.first()) }
    var description by remember(draft) { mutableStateOf(draft.description) }
    var saving by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    var confirmArchive by remember { mutableStateOf(false) }

    val activeItems = state.items.filter { !it.isSystem && it.archivedAt == null }
    val excluded = draft.id?.let { subtreeIds(activeItems, it) }.orEmpty()
    val parents = buildParentOptions(activeItems.filter { it.id !in excluded })
    val editingId = draft.id

    Dialog(onDismissRequest = onDismiss) {
        Surface(
            modifier = Modifier.fillMaxWidth().padding(horizontal = 8.dp),
            shape = RoundedCornerShape(24.dp),
            color = KairosColors.Surface,
        ) {
            Column(
                Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState())
                    .padding(20.dp),
            ) {
                Text(
                    if (editingId == null) "New project" else "Edit project",
                    fontSize = 19.sp,
                    fontWeight = FontWeight.ExtraBold,
                    letterSpacing = (-0.5).sp,
                )
                Spacer(Modifier.height(14.dp))
                OutlinedTextField(
                    value = name,
                    onValueChange = { name = it },
                    label = { Text("Name", fontSize = 11.sp) },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = KairosColors.SurfaceAlt,
                        unfocusedContainerColor = KairosColors.SurfaceAlt,
                        focusedBorderColor = KairosColors.Accent,
                        unfocusedBorderColor = KairosColors.Line,
                    ),
                )
                Spacer(Modifier.height(10.dp))
                OutlinedTextField(
                    value = description,
                    onValueChange = { description = it },
                    label = { Text("Description", fontSize = 11.sp) },
                    modifier = Modifier.fillMaxWidth(),
                    minLines = 2,
                    maxLines = 4,
                    shape = RoundedCornerShape(14.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = KairosColors.SurfaceAlt,
                        unfocusedContainerColor = KairosColors.SurfaceAlt,
                        focusedBorderColor = KairosColors.Accent,
                        unfocusedBorderColor = KairosColors.Line,
                    ),
                )
                Spacer(Modifier.height(12.dp))
                KLabel("Parent")
                Spacer(Modifier.height(6.dp))
                ProjectPicker(projects = parents, value = parentId, onSelect = { parentId = it })
                Spacer(Modifier.height(14.dp))
                KLabel("Color")
                Spacer(Modifier.height(7.dp))
                Row(
                    modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    PROJECT_COLORS.forEach { hex ->
                        val selected = color.equals(hex, ignoreCase = true)
                        Box(
                            modifier = Modifier
                                .size(27.dp)
                                .clip(CircleShape)
                                .background(colorFromHex(hex))
                                .border(
                                    width = if (selected) 2.dp else 0.dp,
                                    color = if (selected) KairosColors.Text else Color.Transparent,
                                    shape = CircleShape,
                                )
                                .clickable { color = hex },
                            contentAlignment = Alignment.Center,
                        ) {
                            if (selected) {
                                Icon(
                                    Icons.Outlined.Check,
                                    contentDescription = null,
                                    tint = Color.White,
                                    modifier = Modifier.size(14.dp),
                                )
                            }
                        }
                    }
                }
                if (error != null) {
                    Spacer(Modifier.height(10.dp))
                    Text(error!!, fontSize = 10.5.sp, color = KairosColors.Danger)
                }
                Spacer(Modifier.height(18.dp))
                Button(
                    onClick = {
                        saving = true
                        error = null
                        val cleanName = name.trim()
                        val cleanDescription = description.trim().ifBlank { null }
                        val parent = parentId.ifBlank { null }
                        val result: (String?) -> Unit = { message ->
                            saving = false
                            if (message == null) onDismiss() else error = message
                        }
                        if (editingId == null) {
                            onCreate(cleanName, parent, color, cleanDescription, result)
                        } else {
                            onUpdate(editingId, cleanName, parent, color, cleanDescription, result)
                        }
                    },
                    enabled = name.isNotBlank() && !saving,
                    modifier = Modifier.fillMaxWidth().height(50.dp),
                    shape = RoundedCornerShape(15.dp),
                ) {
                    Text(if (saving) "Saving…" else "Save", fontWeight = FontWeight.Bold)
                }
                Spacer(Modifier.height(4.dp))
                Row {
                    TextButton(onClick = onDismiss) { Text("Cancel", fontSize = 11.sp) }
                    Spacer(Modifier.weight(1f))
                    if (editingId != null) {
                        TextButton(
                            onClick = { confirmArchive = true },
                            colors = ButtonDefaults.textButtonColors(contentColor = KairosColors.Danger),
                        ) {
                            Text("Archive", fontSize = 11.sp)
                        }
                    }
                }
            }
        }
    }

    if (confirmArchive && editingId != null) {
        AlertDialog(
            onDismissRequest = { confirmArchive = false },
            containerColor = KairosColors.Surface,
            title = { Text("Archive project?") },
            text = { Text("It will disappear from pickers. Past time entries keep their history, and you can restore it later.") },
            confirmButton = {
                TextButton(onClick = {
                    confirmArchive = false
                    saving = true
                    onArchive(editingId) { message ->
                        saving = false
                        if (message == null) onDismiss() else error = message
                    }
                }) {
                    Text("Archive", color = KairosColors.Danger)
                }
            },
            dismissButton = {
                TextButton(onClick = { confirmArchive = false }) { Text("Keep it") }
            },
        )
    }
}

private fun buildProjectNodes(items: List<ItemDto>): List<ProjectNode> {
    val active = items.filter { it.archivedAt == null }
    val byParent = active.groupBy { it.parentId ?: "" }
    val result = mutableListOf<ProjectNode>()
    fun walk(parent: String, depth: Int) {
        byParent[parent]
            ?.sortedWith(compareBy({ it.sortOrder }, { it.name.lowercase() }))
            ?.forEach { item ->
                result.add(ProjectNode(item, depth, byParent[item.id]?.size ?: 0))
                walk(item.id, depth + 1)
            }
    }
    walk("", 0)
    return result
}

private fun buildParentOptions(items: List<ItemDto>): List<ProjectOption> {
    val byParent = items.groupBy { it.parentId ?: "" }
    val options = mutableListOf(ProjectOption(ItemDto(id = "", name = "No parent"), 0, "No parent"))
    fun walk(parent: String, depth: Int) {
        byParent[parent]
            ?.sortedWith(compareBy({ it.sortOrder }, { it.name.lowercase() }))
            ?.forEach { item ->
                options.add(ProjectOption(item, depth, item.name))
                walk(item.id, depth + 1)
            }
    }
    walk("", 0)
    return options
}

private fun subtreeIds(items: List<ItemDto>, rootId: String): Set<String> {
    val result = mutableSetOf<String>()
    val byParent = items.groupBy { it.parentId ?: "" }
    fun visit(id: String) {
        if (!result.add(id)) return
        byParent[id].orEmpty().forEach { visit(it.id) }
    }
    visit(rootId)
    return result
}

private fun typeLabel(type: String?): String = when (type) {
    "AREA" -> "Area"
    "PROJECT" -> "Project"
    "CUSTOM" -> "Custom"
    else -> "Unclassified"
}
