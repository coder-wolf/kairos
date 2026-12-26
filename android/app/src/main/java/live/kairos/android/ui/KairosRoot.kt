package live.kairos.android.ui

import android.app.Activity
import android.content.Context
import android.content.ContextWrapper
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.BarChart
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.Folder
import androidx.compose.material.icons.filled.LocalFireDepartment
import androidx.compose.material.icons.filled.Timer
import androidx.compose.material.icons.outlined.BarChart
import androidx.compose.material.icons.outlined.CalendarMonth
import androidx.compose.material.icons.outlined.Folder
import androidx.compose.material.icons.outlined.LocalFireDepartment
import androidx.compose.material.icons.outlined.Timer
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.activity.compose.BackHandler
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.view.WindowCompat
import live.kairos.android.ui.components.KairosMark
import live.kairos.android.ui.components.MessageBanner
import live.kairos.android.data.FocusMode
import live.kairos.android.ui.screens.CalendarScreen
import live.kairos.android.ui.screens.FocusFullScreen
import live.kairos.android.ui.screens.GoalsScreen
import live.kairos.android.ui.screens.PaywallSheet
import live.kairos.android.ui.screens.ProjectsScreen
import live.kairos.android.ui.screens.RetroTimerNavColors
import live.kairos.android.ui.screens.RetroTimerScreen
import live.kairos.android.ui.screens.SettingsScreen
import live.kairos.android.ui.screens.retroTimerNavColors
import live.kairos.android.ui.screens.SignInScreen
import live.kairos.android.ui.screens.StatsScreen
import live.kairos.android.ui.screens.TimerScreen
import live.kairos.android.ui.theme.KairosColors
import live.kairos.android.ui.theme.TimerPalettes
import live.kairos.android.ui.theme.TimerThemeCatalog
import live.kairos.android.ui.theme.TimerThemeOption

@Composable
fun KairosRoot(
    viewModel: AppViewModel,
    onSignIn: () -> Unit,
    onOpenWeb: (String) -> Unit,
) {
    val state by viewModel.state.collectAsState()
    val appPalette = remember(state.timerThemeId, state.timerAccentHex) {
        TimerThemeCatalog.appChromePalette(state.timerThemeId, state.timerAccentHex)
    }
    SideEffect {
        KairosColors.setPalette(appPalette)
    }
    val rootView = LocalView.current
    val styledTheme = TimerThemeCatalog.byId(state.timerThemeId)
    val useStyledBars = state.signedIn && state.tab == AppTab.TIMER && styledTheme.isStyled
    SideEffect {
        val window = rootView.context.findActivity()?.window ?: return@SideEffect
        val controller = WindowCompat.getInsetsController(window, rootView)
        controller.isAppearanceLightStatusBars =
            useStyledBars && TimerThemeCatalog.usesLightSystemBars(styledTheme.id)
        controller.isAppearanceLightNavigationBars =
            useStyledBars && TimerThemeCatalog.usesLightBottomNav(styledTheme.id)
    }
    when {
        !state.initialized -> Splash()
        !state.signedIn -> SignInScreen(
            state = state,
            onConnect = onSignIn,
            onCancel = viewModel::cancelSignIn,
            onOpenWeb = { onOpenWeb("/signup") },
        )
        else -> MainScreen(viewModel, state, onOpenWeb)
    }
}

@Composable
private fun Splash() {
    Box(
        modifier = Modifier.fillMaxSize().background(KairosColors.Bg),
        contentAlignment = Alignment.Center,
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            KairosMark(62.dp)
            Spacer(Modifier.height(18.dp))
            Text("kairos", fontSize = 28.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = (-1).sp)
            Spacer(Modifier.height(24.dp))
            CircularProgressIndicator(
                modifier = Modifier.size(20.dp),
                strokeWidth = 2.dp,
                color = KairosColors.Accent.copy(alpha = 0.8f),
            )
        }
    }
}

@Composable
private fun MainScreen(viewModel: AppViewModel, state: UiState, onOpenWeb: (String) -> Unit) {
    var fullScreenMode by rememberSaveable { mutableStateOf<String?>(null) }
    val timerTheme = TimerThemeCatalog.byId(state.timerThemeId)
    val themedTimerTab = state.tab == AppTab.TIMER && timerTheme.isStyled
    val view = LocalView.current
    SideEffect {
        val window = view.context.findActivity()?.window ?: return@SideEffect
        val controller = WindowCompat.getInsetsController(window, view)
        controller.isAppearanceLightStatusBars =
            themedTimerTab && TimerThemeCatalog.usesLightSystemBars(timerTheme.id)
        controller.isAppearanceLightNavigationBars =
            themedTimerTab && TimerThemeCatalog.usesLightBottomNav(timerTheme.id)
    }
    BackHandler(enabled = state.tab != AppTab.TIMER) {
        viewModel.selectTab(AppTab.TIMER)
    }
    Box(Modifier.fillMaxSize()) {
        Scaffold(
            containerColor = if (state.tab == AppTab.TIMER && timerTheme.isStyled) {
                timerTheme.backgroundTop
            } else {
                KairosColors.Bg
            },
            bottomBar = {
                KairosNavBar(
                    selected = state.tab,
                    onSelect = viewModel::selectTab,
                    theme = timerTheme.takeIf { themedTimerTab },
                )
            },
        ) { padding ->
        Column(Modifier.fillMaxSize().padding(padding)) {
            if (state.message != null) {
                MessageBanner(state.message!!, viewModel::dismissMessage)
            }
            Box(Modifier.weight(1f)) {
                when (state.tab) {
                    AppTab.TIMER -> if (timerTheme.isStyled) {
                        RetroTimerScreen(
                            state = state,
                            styleId = timerTheme.id,
                            onOpenSettings = { viewModel.selectTab(AppTab.YOU) },
                            onEnterFullScreen = { fullScreenMode = it.name },
                            onSelectMode = viewModel::selectTimerMode,
                            onStartTimer = viewModel::startTimer,
                            onPauseTimer = viewModel::pauseTimer,
                            onResumeTimer = viewModel::resumeTimer,
                            onStopTimer = viewModel::stopTimer,
                            onTimerProject = viewModel::selectProject,
                            onStartPomodoro = viewModel::startPomodoro,
                            onPausePomodoro = viewModel::pausePomodoro,
                            onResumePomodoro = viewModel::resumePomodoro,
                            onSkipPomodoro = viewModel::skipPomodoro,
                            onEndPomodoro = viewModel::endPomodoro,
                            onPomodoroProject = viewModel::setPomodoroProject,
                            onSetPomodoroDuration = viewModel::setPomodoroDuration,
                            onSetElapsed = viewModel::adjustTimerElapsed,
                            onToggleBillable = viewModel::toggleBillable,
                            onUpgrade = viewModel::showPaywall,
                            onSync = viewModel::refresh,
                        )
                    } else {
                        TimerScreen(
                            state = state,
                            palette = TimerPalettes.fromAccentHex(state.timerAccentHex),
                            onOpenSettings = { viewModel.selectTab(AppTab.YOU) },
                            onEnterFullScreen = { fullScreenMode = it.name },
                            onSelectMode = viewModel::selectTimerMode,
                            onStartTimer = viewModel::startTimer,
                            onPauseTimer = viewModel::pauseTimer,
                            onResumeTimer = viewModel::resumeTimer,
                            onStopTimer = viewModel::stopTimer,
                            onTimerProject = viewModel::selectProject,
                            onStartPomodoro = viewModel::startPomodoro,
                            onPausePomodoro = viewModel::pausePomodoro,
                            onResumePomodoro = viewModel::resumePomodoro,
                            onSkipPomodoro = viewModel::skipPomodoro,
                            onEndPomodoro = viewModel::endPomodoro,
                            onPomodoroProject = viewModel::setPomodoroProject,
                            onSetPomodoroDuration = viewModel::setPomodoroDuration,
                            onSetElapsed = viewModel::adjustTimerElapsed,
                            onToggleBillable = viewModel::toggleBillable,
                            onUpgrade = viewModel::showPaywall,
                            onSync = viewModel::refresh,
                        )
                    }
                    AppTab.CALENDAR -> CalendarScreen(
                        state = state,
                        onSelectDate = viewModel::selectDate,
                        onShiftDay = viewModel::shiftDate,
                        onToday = viewModel::goToday,
                        onSaveSession = viewModel::saveSession,
                        onDeleteSession = viewModel::deleteSession,
                    )
                    AppTab.GOALS -> GoalsScreen(
                        state = state,
                        onOpenGoal = viewModel::openGoal,
                        onCloseGoal = viewModel::closeGoal,
                        onMonth = { viewModel.loadGoals(it) },
                        onRefresh = { viewModel.loadGoals() },
                        onCreateGoal = viewModel::createGoal,
                        onUpdateGoal = viewModel::updateGoal,
                        onToggleStatus = viewModel::toggleGoalStatus,
                        onDeleteGoal = viewModel::deleteGoal,
                        onHabitStreaksExpandedChange = viewModel::setHabitStreaksExpanded,
                    )
                    AppTab.STATS -> StatsScreen(
                        state = state,
                        onLoad = viewModel::loadStats,
                        onOpenYou = { viewModel.selectTab(AppTab.YOU) },
                    )
                    AppTab.PROJECTS -> ProjectsScreen(
                        state = state,
                        onLoadStats = viewModel::loadStats,
                        onCreate = viewModel::createProject,
                        onUpdate = viewModel::updateProject,
                        onArchive = viewModel::archiveProject,
                        onRestore = viewModel::restoreProject,
                        onRefresh = viewModel::refreshProjects,
                    )
                    AppTab.YOU -> SettingsScreen(
                        state = state,
                        onRefresh = viewModel::refresh,
                        onOpenWeb = onOpenWeb,
                        onOpenProjects = { viewModel.selectTab(AppTab.PROJECTS) },
                        onBack = { viewModel.selectTab(AppTab.TIMER) },
                        onSignOut = viewModel::signOut,
                        onDeleteAccount = viewModel::deleteAccount,
                        onShowPaywall = viewModel::showPaywall,
                        onPomodoroSettings = viewModel::updatePomodoroSettings,
                        onUpdateReminder = viewModel::updateTimerReminder,
                        onSelectTimerTheme = viewModel::setTimerTheme,
                        onSelectTimerAccent = viewModel::setTimerAccentColor,
                    )
                }
            }
        }
        }

        val mode = fullScreenMode?.let { FocusMode.valueOf(it) }
        if (mode != null) {
            FocusFullScreen(
                mode = mode,
                state = state,
                palette = TimerPalettes.fromAccentHex(state.timerAccentHex),
                retroStyleId = timerTheme.takeIf { it.isStyled }?.id,
                onSelectMode = viewModel::selectTimerMode,
                onSetElapsed = viewModel::adjustTimerElapsed,
                onClose = { fullScreenMode = null },
                onStartTimer = viewModel::startTimer,
                onPauseTimer = viewModel::pauseTimer,
                onResumeTimer = viewModel::resumeTimer,
                onStopTimer = viewModel::stopTimer,
                onTimerProject = viewModel::selectProject,
                onStartPomodoro = viewModel::startPomodoro,
                onPausePomodoro = viewModel::pausePomodoro,
                onResumePomodoro = viewModel::resumePomodoro,
                onSkipPomodoro = viewModel::skipPomodoro,
                onEndPomodoro = viewModel::endPomodoro,
                onPomodoroProject = viewModel::setPomodoroProject,
                onSetPomodoroDuration = viewModel::setPomodoroDuration,
                onToggleBillable = viewModel::toggleBillable,
                onUpgrade = viewModel::showPaywall,
            )
        }

        if (state.showPaywall) {
            PaywallSheet(
                state = state,
                onDismiss = viewModel::dismissPaywall,
                onPurchase = viewModel::purchasePlay,
                onRestore = viewModel::restorePlayPurchases,
                onOpenWeb = onOpenWeb,
            )
        }
    }
}

@Composable
private fun navColors(theme: RetroTimerNavColors? = null) = if (theme == null) {
    NavigationBarItemDefaults.colors(
        selectedIconColor = KairosColors.Accent,
        selectedTextColor = KairosColors.Text,
        unselectedIconColor = KairosColors.TextFaint,
        unselectedTextColor = KairosColors.TextFaint,
        indicatorColor = KairosColors.AccentSoft,
    )
} else {
    NavigationBarItemDefaults.colors(
        selectedIconColor = theme.selected,
        selectedTextColor = theme.selected,
        unselectedIconColor = theme.unselected,
        unselectedTextColor = theme.unselected,
        indicatorColor = theme.selectedContainer,
    )
}

@Composable
fun KairosNavBar(selected: AppTab, theme: TimerThemeOption? = null, onSelect: (AppTab) -> Unit) {
    val retroNav = theme?.takeIf { it.isStyled }?.let { retroTimerNavColors(it.id) }
    val itemColors = navColors(retroNav)
    Column(Modifier.fillMaxWidth().background(retroNav?.background ?: KairosColors.Surface)) {
        if (retroNav != null) {
            Box(Modifier.fillMaxWidth().height(1.dp).background(retroNav.border))
        }
        NavigationBar(
            containerColor = retroNav?.background ?: KairosColors.Surface,
            tonalElevation = 0.dp,
        ) {
            NavigationBarItem(
                selected = selected == AppTab.TIMER,
                onClick = { onSelect(AppTab.TIMER) },
                icon = { Icon(if (selected == AppTab.TIMER) Icons.Filled.Timer else Icons.Outlined.Timer, contentDescription = null) },
                label = { Text("Today", fontSize = 10.sp) },
                colors = itemColors,
            )
            NavigationBarItem(
                selected = selected == AppTab.CALENDAR,
                onClick = { onSelect(AppTab.CALENDAR) },
                icon = { Icon(if (selected == AppTab.CALENDAR) Icons.Filled.CalendarMonth else Icons.Outlined.CalendarMonth, contentDescription = null) },
                label = { Text("Calendar", fontSize = 10.sp) },
                colors = itemColors,
            )
            NavigationBarItem(
                selected = selected == AppTab.GOALS,
                onClick = { onSelect(AppTab.GOALS) },
                icon = { Icon(if (selected == AppTab.GOALS) Icons.Filled.LocalFireDepartment else Icons.Outlined.LocalFireDepartment, contentDescription = null) },
                label = { Text("Habits", fontSize = 10.sp) },
                colors = itemColors,
            )
            NavigationBarItem(
                selected = selected == AppTab.PROJECTS,
                onClick = { onSelect(AppTab.PROJECTS) },
                icon = { Icon(if (selected == AppTab.PROJECTS) Icons.Filled.Folder else Icons.Outlined.Folder, contentDescription = null) },
                label = { Text("Projects", fontSize = 10.sp) },
                colors = itemColors,
            )
            NavigationBarItem(
                selected = selected == AppTab.STATS || selected == AppTab.YOU,
                onClick = { onSelect(AppTab.STATS) },
                icon = { Icon(if (selected == AppTab.STATS || selected == AppTab.YOU) Icons.Filled.BarChart else Icons.Outlined.BarChart, contentDescription = null) },
                label = { Text("Stats", fontSize = 10.sp) },
                colors = itemColors,
            )
        }
    }
}

private tailrec fun Context.findActivity(): Activity? = when (this) {
    is Activity -> this
    is ContextWrapper -> baseContext.findActivity()
    else -> null
}
