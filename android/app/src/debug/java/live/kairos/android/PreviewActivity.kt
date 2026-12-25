package live.kairos.android

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.core.view.WindowCompat
import live.kairos.android.data.*
import live.kairos.android.service.FocusService
import live.kairos.android.ui.AppTab
import live.kairos.android.ui.KairosNavBar
import live.kairos.android.ui.UiState
import live.kairos.android.ui.screens.CalendarScreen
import live.kairos.android.ui.screens.FocusFullScreen
import live.kairos.android.ui.screens.GoalsScreen
import live.kairos.android.ui.screens.ProjectsScreen
import live.kairos.android.ui.screens.RetroTimerScreen
import live.kairos.android.ui.screens.SettingsScreen
import live.kairos.android.ui.screens.StatsScreen
import live.kairos.android.ui.screens.TimerScreen
import live.kairos.android.ui.theme.KairosColors
import live.kairos.android.ui.theme.KairosTheme
import live.kairos.android.ui.theme.TimerPalettes
import live.kairos.android.ui.theme.TimerThemeCatalog
import java.time.Instant
import java.time.LocalDate
import java.util.TimeZone

/** Debug-only host used to render the focus surfaces for visual QA. */
class PreviewActivity : ComponentActivity() {
    private val previewMode = mutableStateOf("timer")

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        previewMode.value = intent.getStringExtra("mode") ?: "timer"
        if (previewMode.value == "notification") {
            val notificationTheme = intent.getStringExtra("theme") ?: TimerThemeCatalog.CLASSIC_ID
            val notificationAccent = intent.getStringExtra("accent") ?: TimerThemeCatalog.DEFAULT_ACCENT_HEX
            val palette = TimerThemeCatalog.appPalette(notificationTheme, notificationAccent)
            fun hex(color: androidx.compose.ui.graphics.Color): String =
                "#%06X".format(color.toArgb() and 0xFFFFFF)
            FocusService.start(
                this,
                title = "Kairos app",
                elapsedSeconds = 1182,
                countDown = false,
                endAt = null,
                color = hex(palette.accent),
                iconForeground = hex(palette.onAccent),
                themeBackground = hex(palette.bg),
                themeSurface = hex(palette.surface),
                themeSurfaceAlt = hex(palette.surfaceAlt),
                themeText = hex(palette.text),
                themeTextMuted = hex(palette.textMuted),
            )
        }
        if (previewMode.value == "reminder") {
            FocusService.start(
                this,
                title = "Reminder test",
                projectName = "Test project",
                elapsedSeconds = 0,
                countDown = false,
                endAt = null,
                reminderEnabled = true,
                reminderMinutes = 1,
                reminderRepeatMinutes = 0,
                sessionKey = "test-reminder-${System.currentTimeMillis()}",
            )
        }
        applyPreviewSystemBars(previewDarkSystemBars(previewMode.value))
        setContent {
            KairosTheme {
                val mode = previewMode.value
                val previewThemeExtra = intent.getStringExtra("theme")
                val previewAccentExtra = intent.getStringExtra("accent") ?: TimerThemeCatalog.DEFAULT_ACCENT_HEX
                if (previewThemeExtra != null) {
                    val previewPalette = remember(previewThemeExtra, previewAccentExtra) {
                        TimerThemeCatalog.appPalette(previewThemeExtra, previewAccentExtra)
                    }
                    SideEffect { KairosColors.setPalette(previewPalette) }
                }
                val retroStyleId = if (isRetroMode(mode)) retroStyleIdForMode(mode) else null
                val retroBg = if (retroStyleId != null) TimerThemeCatalog.byId(retroStyleId).backgroundTop else KairosColors.Bg
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = retroBg,
                ) {
                    Box(
                        Modifier
                            .fillMaxSize()
                            .background(retroBg)
                            .windowInsetsPadding(WindowInsets.safeDrawing),
                    ) {
                    var previewDate by remember { mutableStateOf(LocalDate.now()) }
                    val state = previewState(pomodoro = mode.contains("pomodoro"), date = previewDate)
                    if (mode.startsWith("full-")) {
                        val retroStyleId = if (mode.startsWith("full-retro-")) mode.removePrefix("full-retro-") else null
                        FocusFullScreen(
                            mode = if (mode.contains("pomodoro")) FocusMode.POMODORO else FocusMode.STOPWATCH,
                            state = state,
                            retroStyleId = retroStyleId,
                            onClose = {},
                            onStartTimer = {},
                            onPauseTimer = {},
                            onResumeTimer = {},
                            onStopTimer = {},
                            onTimerProject = {},
                            onStartPomodoro = {},
                            onPausePomodoro = {},
                            onResumePomodoro = {},
                            onSkipPomodoro = {},
                            onEndPomodoro = {},
                            onPomodoroProject = {},
                            onSetPomodoroDuration = {},
                            onToggleBillable = {},
                            onUpgrade = {},
                        )
                    } else if (mode == "calendar") {
                        CalendarScreen(
                            state = state,
                            onSelectDate = { previewDate = it },
                            onShiftDay = { previewDate = previewDate.plusDays(it) },
                            onToday = { previewDate = LocalDate.now() },
                            onSaveSession = { _, _, _, _, _, _ -> },
                            onDeleteSession = { _, _ -> },
                        )
                    } else if (mode == "stats") {
                        StatsScreen(state = state, onLoad = {}, onOpenYou = {})
                    } else if (mode == "habits") {
                        GoalsScreen(
                            state = state,
                            onOpenGoal = {},
                            onCloseGoal = {},
                            onMonth = {},
                            onRefresh = {},
                            onCreateGoal = { _, _, _, _, _, _, _, _, done -> done(true) },
                            onUpdateGoal = { _, _, _, _, _, _, _, _, _, done -> done(true) },
                            onToggleStatus = {},
                            onDeleteGoal = {},
                            onHabitStreaksExpandedChange = {},
                        )
                    } else if (mode == "settings") {
                        SettingsScreen(
                            state = state,
                            onRefresh = {},
                            onOpenWeb = {},
                            onOpenProjects = {},
                            onBack = {},
                            onSignOut = {},
                            onDeleteAccount = {},
                            onShowPaywall = {},
                            onPomodoroSettings = { _, _, _, _ -> },
                            onUpdateReminder = { _, _, _ -> },
                            onSelectTimerTheme = {},
                            onSelectTimerAccent = {},
                        )
                    } else if (mode == "projects") {
                        ProjectsScreen(
                            state = state,
                            onLoadStats = {},
                            onCreate = { _, _, _, _, done -> done(null) },
                            onUpdate = { _, _, _, _, _, done -> done(null) },
                            onArchive = { _, done -> done(null) },
                            onRestore = { _, done -> done(null) },
                            onRefresh = {},
                        )
                    } else if (mode == "nav") {
                        Column(Modifier.fillMaxSize()) {
                            Box(Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.Center) {
                                Text("Bottom navigation preview", color = KairosColors.TextMuted)
                            }
                            KairosNavBar(AppTab.PROJECTS) {}
                        }
                    } else if (mode == "timer-lcd") {
                        TimerLcdPreview(state = state)
                    } else if (isRetroMode(mode)) {
                        RetroTimerScreen(
                            state = state,
                            styleId = retroStyleIdForMode(mode),
                            onOpenSettings = {},
                            onEnterFullScreen = {},
                            onSelectMode = {},
                            onStartTimer = {},
                            onPauseTimer = {},
                            onResumeTimer = {},
                            onStopTimer = {},
                            onTimerProject = {},
                            onStartPomodoro = {},
                            onPausePomodoro = {},
                            onResumePomodoro = {},
                            onSkipPomodoro = {},
                            onEndPomodoro = {},
                            onPomodoroProject = {},
                            onSetPomodoroDuration = {},
                            onSetElapsed = {},
                            onToggleBillable = {},
                            onUpgrade = {},
                        )
                    } else {
                        TimerScreen(
                            state = state,
                            palette = if (mode.startsWith("timer-")) {
                                TimerPalettes.byId(mode.removePrefix("timer-"))
                            } else {
                                TimerPalettes.CobaltCalm
                            },
                            onOpenSettings = {},
                            onEnterFullScreen = {},
                            onSelectMode = {},
                            onStartTimer = {},
                            onPauseTimer = {},
                            onResumeTimer = {},
                            onStopTimer = {},
                            onTimerProject = {},
                            onStartPomodoro = {},
                            onPausePomodoro = {},
                            onResumePomodoro = {},
                            onSkipPomodoro = {},
                            onEndPomodoro = {},
                            onPomodoroProject = {},
                            onSetPomodoroDuration = {},
                            onSetElapsed = {},
                            onToggleBillable = {},
                            onUpgrade = {},
                        )
                    }
                    }
                }
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        previewMode.value = intent.getStringExtra("mode") ?: "timer"
        applyPreviewSystemBars(previewDarkSystemBars(previewMode.value))
    }

    private fun applyPreviewSystemBars(darkIcons: Boolean) {
        WindowCompat.getInsetsController(window, window.decorView).apply {
            isAppearanceLightStatusBars = darkIcons
            isAppearanceLightNavigationBars = darkIcons
        }
    }
}

private fun isRetroMode(mode: String): Boolean = mode.startsWith("retro-") || mode == "timer-retro"

private fun retroStyleIdForMode(mode: String): String =
    if (mode.startsWith("retro-")) mode.removePrefix("retro-") else "sage"

private fun previewDarkSystemBars(mode: String): Boolean =
    isRetroMode(mode) && TimerThemeCatalog.usesLightSystemBars(retroStyleIdForMode(mode))

private fun previewState(pomodoro: Boolean, date: LocalDate): UiState {
    val now = System.currentTimeMillis()
    val zone = TimeZone.getDefault().id
    val today = LocalDate.now()
    val items = listOf(
        ItemDto(id = "1", name = "Kairos app", description = "Focus timer, calendar, and stats for deep work.", color = "#E8623C"),
        ItemDto(id = "2", name = "Client work", description = "Website refresh for the studio.", color = "#5BD69B"),
        ItemDto(id = "3", name = "Deep work", parentId = "1", color = "#69B7FF"),
    )
    val projects = listOf(
        ProjectOption(items[0], 0, "Kairos app"),
        ProjectOption(items[2], 1, "Deep work"),
        ProjectOption(items[1], 0, "Client work"),
    )
    val week = (0..6).flatMap { offset ->        val day = today.minusDays((today.dayOfWeek.value - 1).toLong()).plusDays(offset.toLong())
        val minutes = listOf(120L, 45L, 210L, 0L, 95L, 30L, 150L)[offset]
        if (minutes <= 0L) {
            emptyList()
        } else {
            val projectList = listOf(
                Triple("1", "Kairos app", "#E8623C"),
                Triple("2", "Website refresh", "#5BD69B"),
                Triple("3", "Client work", "#69B7FF"),
            )
            val first = minutes * 3 / 5
            val second = minutes - first
            listOf(first, second).mapIndexed { index, part ->
                val project = projectList[(offset + index) % projectList.size]
                val start = day.atTime(9 + index * 3, 0).atZone(java.time.ZoneId.systemDefault()).toInstant()
                SessionDto(
                    id = "s$offset-$index",
                    itemId = project.first,
                    itemName = project.second,
                    itemColor = project.third,
                    startTime = start.toString(),
                    endTime = start.plusSeconds(part * 60).toString(),
                    durationSeconds = part * 60,
                )
            }
        }
    }
    val heatmap = (0..29).map { index ->
        val day = today.minusDays((29 - index).toLong())
        val scheduled = day.dayOfWeek.value <= 5
        val complete = scheduled && day < today
        GoalDayDto(
            date = day.toString(),
            seconds = if (complete) 7200L else if (scheduled) 3600L else 0L,
            targetSeconds = 7200L,
            percent = if (complete) 100.0 else if (scheduled) 50.0 else 0.0,
            scheduled = scheduled,
            complete = complete,
            future = day > today,
        )
    }
    val periods = (1..6).map { index ->
        GoalPeriodDto(
            startKey = today.minusDays(index.toLong()).toString(),
            label = "Week $index",
            actualSeconds = 3600L * index,
            targetSeconds = 7200L,
            percent = (50.0 * index).coerceAtMost(100.0),
            complete = index >= 2,
        )
    }
    val demoHabits = listOf(
        Triple("Read, regular book", "#8BC34A", 25L),
        Triple("Self-care - Jogging", "#F59E0B", 20L),
        Triple("Self-care - Workout", "#F43F5E", 40L),
        Triple("Startup - Building", "#FB7185", 60L),
        Triple("Startup - Learning", "#38BDF8", 30L),
        Triple("Startup - Marketing", "#8B5CF6", 45L),
        Triple("Writing practice", "#84CC16", 15L),
    )
    val patterns = listOf(
        listOf(0, 75, 0, 0, 0, 0, 0),
        listOf(80, 0, 95, 0, 90, 0, 0),
        listOf(0, 0, 0, 0, 0, 0, 0),
        listOf(0, 72, 86, 100, 100, 0, 0),
        listOf(0, 0, 0, 0, 0, 0, 0),
        listOf(0, 0, 0, 0, 0, 0, 0),
        listOf(0, 0, 0, 0, 0, 0, 88),
    )
    val goals = demoHabits.mapIndexed { idx, (goalName, goalColor, targetMinutes) ->
        val goalHeatmap = (0..29).map { index ->
            val day = today.minusDays((29 - index).toLong())
            val future = day > today
            val scheduled = true
            val pattern = if (future) 0 else patterns[idx % patterns.size][(day.dayOfWeek.value - 1).coerceIn(0, 6)]
            val seconds = (targetMinutes * 60L * pattern / 100L).coerceAtLeast(0L)
            val pct = if (targetMinutes > 0) seconds * 100.0 / (targetMinutes * 60.0) else 0.0
            GoalDayDto(
                date = day.toString(),
                seconds = seconds,
                targetSeconds = targetMinutes * 60L,
                percent = pct,
                scheduled = scheduled,
                complete = pct >= 100.0,
                future = future,
            )
        }
        GoalDto(
            id = "g${idx + 1}",
            name = goalName,
            itemId = "1",
            itemName = "Kairos app",
            itemPath = "Kairos app",
            itemColor = goalColor,
            periodType = if (idx == 0 || idx == 6) "WEEKLY" else "DAILY",
            targetSeconds = targetMinutes * 60L,
            isHabit = true,
            progress = GoalProgressDto(
                actualSeconds = targetMinutes * 60L * 3 / 4,
                targetSeconds = targetMinutes * 60L,
                percent = 75.0,
                remainingSeconds = targetMinutes * 15L,
                status = if (idx % 2 == 0) "on_track" else "at_risk",
                periodLabel = "Today",
            ),
            streak = GoalStreakDto(current = (idx + 2) % 8 + 1, longest = idx + 5, consistency = 0.72),
            heatmap = goalHeatmap,
            periods = periods,
        )
    }
    return UiState(
        initialized = true,
        signedIn = true,
        me = MeResponse(
            user = UserDto(name = "Alex Carter", timezone = zone),
            workspace = WorkspaceDto(name = "Studio"),
            plan = PlanDto(plan = "pro", isPro = true),
        ),
        projects = projects,
        items = items,
        goals = goals,
        goalsMonth = today.toString().take(7),
        selectedProjectId = "1",
        selectedDate = date,
        now = now,
        calendarSessions = week,
        statsSessions = week,
        todaySessions = week.filter {
            localDateOf(it.startTime, java.time.ZoneId.systemDefault()) == today
        },
        timer = if (pomodoro) {
            null
        } else {
            ActiveTimer(
                serverId = "srv",
                itemId = "1",
                itemName = "Kairos app",
                itemColor = "#E8623C",
                startedAt = now - (19 * 60 + 42) * 1000,
                baseElapsedSeconds = 19 * 60 + 42,
                running = true,
                fetchedAt = now,
                note = "",
            )
        },
        pomodoro = if (pomodoro) {
            PomodoroState(
                engaged = true,
                phase = PomodoroPhase.FOCUS,
                running = true,
                phaseTotalSeconds = 25 * 60,
                remainingSeconds = 14 * 60,
                phaseEndEpochMs = now + 14 * 60 * 1000,
                phaseStartedAtEpochMs = now - 11 * 60 * 1000,
                segmentStartedAtEpochMs = now - 11 * 60 * 1000,
                focusedSeconds = 0,
                completed = 2,
                projectId = "1",
                note = "",
                focusMinutes = 25,
                rounds = 4,
            )
        } else {
            PomodoroState()
        },
        timerMode = if (pomodoro) FocusMode.POMODORO else FocusMode.STOPWATCH,
    )
}
