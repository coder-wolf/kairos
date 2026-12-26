package live.kairos.android.ui.screens

import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.PowerManager
import android.provider.Settings
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.app.NotificationManagerCompat
import androidx.lifecycle.compose.LifecycleResumeEffect
import live.kairos.android.data.formatClock
import live.kairos.android.data.formatDuration
import live.kairos.android.ui.UiState
import live.kairos.android.ui.components.*
import live.kairos.android.ui.theme.KairosColors
import live.kairos.android.ui.theme.TimerPalettes
import live.kairos.android.ui.theme.TimerThemeCatalog
import live.kairos.android.ui.theme.TimerThemeOption
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale

@Composable
fun SettingsScreen(
    state: UiState,
    onRefresh: () -> Unit,
    onOpenWeb: (String) -> Unit,
    onOpenProjects: () -> Unit,
    onBack: () -> Unit,
    onSignOut: () -> Unit,
    onDeleteAccount: () -> Unit,
    onShowPaywall: () -> Unit,
    onPomodoroSettings: (Int, Int, Int, Int) -> Unit,
    onUpdateReminder: (Boolean, Int, Int) -> Unit,
    onSelectTimerTheme: (String) -> Unit,
    onSelectTimerAccent: (String) -> Unit,
) {
    BackHandler(onBack = onBack)
    var showSignOut by remember { mutableStateOf(false) }
    var showDeleteAccount by remember { mutableStateOf(false) }
    var deleteConfirmation by remember { mutableStateOf("") }
    var showPomodoro by remember { mutableStateOf(false) }
    var showTimerColorPicker by remember { mutableStateOf(false) }
    val initialThemeCategory = TimerThemeCatalog.byId(state.timerThemeId).categoryId
    var selectedCategoryId by remember(state.timerThemeId) { mutableStateOf(initialThemeCategory) }
    val lastSynced = state.lastSynced?.let {
        DateTimeFormatter.ofPattern("h:mm a", Locale.US).format(Instant.ofEpochMilli(it).atZone(ZoneId.systemDefault()))
    } ?: "Not yet"
    val context = LocalContext.current
    var notificationsOn by remember { mutableStateOf(notificationsEnabled(context)) }
    var liveUpdatesOn by remember { mutableStateOf(liveUpdatesAllowed(context)) }
    var ignoringBattery by remember { mutableStateOf(isIgnoringBatteryOptimizations(context)) }
    LifecycleResumeEffect(Unit) {
        notificationsOn = notificationsEnabled(context)
        liveUpdatesOn = liveUpdatesAllowed(context)
        ignoringBattery = isIgnoringBatteryOptimizations(context)
        onPauseOrDispose { }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 18.dp, top = 14.dp, end = 18.dp, bottom = 28.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = onBack, modifier = Modifier.size(34.dp)) {
                    Icon(
                        Icons.AutoMirrored.Outlined.ArrowBack,
                        contentDescription = "Back to stats",
                        tint = KairosColors.TextMuted,
                        modifier = Modifier.size(19.dp),
                    )
                }
                Spacer(Modifier.width(4.dp))
                Column {
                    KLabel("Account")
                    Spacer(Modifier.height(2.dp))
                    Text("Settings", fontSize = 24.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = (-0.8).sp)
                }
            }
        }

        item {
            SectionCard(modifier = Modifier.fillMaxWidth()) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    AccountAvatar(state.initials, 48.dp)
                    Spacer(Modifier.width(13.dp))
                    Column(Modifier.weight(1f)) {
                        Text(state.me?.user?.name ?: "Kairos", fontSize = 15.sp, fontWeight = FontWeight.Bold)
                        Text(state.me?.user?.email ?: "", fontSize = 10.5.sp, color = KairosColors.TextFaint)
                    }
                    StatusChip(state.planLabel, if (state.isPro) KairosColors.Accent else KairosColors.TextMuted)
                }
                Spacer(Modifier.height(15.dp))
                if (!state.isPro) {
                    Button(
                        onClick = onShowPaywall,
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(13.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = KairosColors.Accent),
                    ) {
                        Text("Upgrade to Pro")
                    }
                    Spacer(Modifier.height(10.dp))
                } else if (state.me?.plan?.provider == "google_play") {
                    OutlinedButton(
                        onClick = { openGooglePlaySubscriptions(context) },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(13.dp),
                    ) {
                        Text("Manage subscription in Google Play")
                    }
                    Spacer(Modifier.height(10.dp))
                }
                OutlinedButton(onClick = { onOpenWeb("/settings") }, modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(13.dp)) {
                    Text("Devices")
                }
                Spacer(Modifier.height(8.dp))
                Text("Subscriptions bought here are billed by Google Play. Pro bought on the web is honoured here too.", fontSize = 9.5.sp, color = KairosColors.TextFaint, lineHeight = 14.sp)
            }
        }

        item {
            SectionCard(modifier = Modifier.fillMaxWidth()) {
                val selectedTheme = TimerThemeCatalog.byId(state.timerThemeId)
                val classicSelected = !selectedTheme.isStyled
                val customPalette = TimerPalettes.fromAccentHex(state.timerAccentHex)
                val selectedCategory = TimerThemeCatalog.categoryById(selectedCategoryId)
                val categoryOptions = TimerThemeCatalog.optionsForCategory(selectedCategoryId)
                val isDefaultTheme = classicSelected &&
                    state.timerAccentHex.equals(TimerThemeCatalog.DEFAULT_ACCENT_HEX, ignoreCase = true)
                Row(verticalAlignment = Alignment.CenterVertically) {
                    KLabel("Timer theme")
                    Spacer(Modifier.weight(1f))
                    if (!isDefaultTheme) {
                        TextButton(
                            onClick = {
                                onSelectTimerTheme(TimerThemeCatalog.CLASSIC_ID)
                                onSelectTimerAccent(TimerThemeCatalog.DEFAULT_ACCENT_HEX)
                            },
                            contentPadding = PaddingValues(horizontal = 6.dp, vertical = 0.dp),
                            modifier = Modifier.height(26.dp),
                        ) {
                            Text("Reset", fontSize = 10.5.sp)
                        }
                        Spacer(Modifier.width(4.dp))
                    }
                    Text(
                        if (classicSelected) "Classic" else selectedTheme.name,
                        fontSize = 9.5.sp,
                        color = KairosColors.TextFaint,
                    )
                }
                Spacer(Modifier.height(7.dp))
                Text(
                    "Pick a category, then choose a theme. Styled themes style the Timer page and fullscreen, and carry a readable version of the theme accent into the rest of the app. Classic uses your own accent color.",
                    fontSize = 10.5.sp,
                    lineHeight = 15.sp,
                    color = KairosColors.TextMuted,
                )
                Spacer(Modifier.height(11.dp))
                Row(
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(7.dp),
                ) {
                    TimerThemeCatalog.categories.forEach { category ->
                        val active = category.id == selectedCategoryId
                        val containsSelection = selectedTheme.categoryId == category.id
                        Row(
                            modifier = Modifier
                                .clip(RoundedCornerShape(20.dp))
                                .background(
                                    if (active) KairosColors.Accent.copy(alpha = 0.18f) else KairosColors.SurfaceAlt,
                                )
                                .border(
                                    1.dp,
                                    if (active) KairosColors.Accent.copy(alpha = 0.65f) else KairosColors.Line,
                                    RoundedCornerShape(20.dp),
                                )
                                .clickable { selectedCategoryId = category.id }
                                .padding(horizontal = 10.dp, vertical = 7.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Text(
                                category.name,
                                fontSize = 10.5.sp,
                                fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                color = if (active) KairosColors.Accent else KairosColors.TextMuted,
                            )
                            if (containsSelection) {
                                Spacer(Modifier.width(5.dp))
                                Box(
                                    Modifier
                                        .size(5.dp)
                                        .clip(CircleShape)
                                        .background(if (active) KairosColors.Accent else KairosColors.TextMuted),
                                )
                            }
                        }
                    }
                }
                Spacer(Modifier.height(12.dp))
                Text(
                    selectedCategory.name,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = KairosColors.Text,
                )
                Spacer(Modifier.height(2.dp))
                Text(
                    selectedCategory.description,
                    fontSize = 9.5.sp,
                    lineHeight = 13.sp,
                    color = KairosColors.TextFaint,
                )
                if (!state.isPro) {
                    Spacer(Modifier.height(9.dp))
                    if (state.isThemeTrialActive) {
                        val trialSeconds = (state.themeTrialRemainingMs + 999L) / 1000L
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(13.dp))
                                .background(KairosColors.Accent.copy(alpha = 0.13f))
                                .border(1.dp, KairosColors.Accent.copy(alpha = 0.45f), RoundedCornerShape(13.dp))
                                .padding(horizontal = 11.dp, vertical = 9.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Icon(
                                Icons.Outlined.Lock,
                                contentDescription = null,
                                tint = KairosColors.Accent,
                                modifier = Modifier.size(16.dp),
                            )
                            Spacer(Modifier.width(8.dp))
                            Column(Modifier.weight(1f)) {
                                Text(
                                    "${selectedTheme.name} preview",
                                    fontSize = 10.5.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = KairosColors.Text,
                                )
                                Text(
                                    "Free preview · reverts to Classic colored in ${formatClock(trialSeconds)}",
                                    fontSize = 9.5.sp,
                                    lineHeight = 13.sp,
                                    color = KairosColors.TextMuted,
                                )
                            }
                            TextButton(
                                onClick = onShowPaywall,
                                contentPadding = PaddingValues(horizontal = 7.dp, vertical = 0.dp),
                                modifier = Modifier.height(30.dp),
                            ) {
                                Text("Unlock", fontSize = 10.5.sp)
                            }
                        }
                    } else {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(13.dp))
                                .background(KairosColors.SurfaceAlt)
                                .border(1.dp, KairosColors.Line, RoundedCornerShape(13.dp))
                                .padding(horizontal = 11.dp, vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Icon(
                                Icons.Outlined.Lock,
                                contentDescription = null,
                                tint = KairosColors.TextMuted,
                                modifier = Modifier.size(15.dp),
                            )
                            Spacer(Modifier.width(8.dp))
                            Column(Modifier.weight(1f)) {
                                Text(
                                    "Styled themes are Pro",
                                    fontSize = 10.5.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = KairosColors.Text,
                                )
                                Text(
                                    "Tap any styled theme to preview it free for 10 minutes. It then returns to Classic colored.",
                                    fontSize = 9.5.sp,
                                    lineHeight = 13.sp,
                                    color = KairosColors.TextFaint,
                                )
                            }
                            TextButton(
                                onClick = onShowPaywall,
                                contentPadding = PaddingValues(horizontal = 7.dp, vertical = 0.dp),
                                modifier = Modifier.height(30.dp),
                            ) {
                                Text("Pro", fontSize = 10.5.sp)
                            }
                        }
                    }
                }
                Spacer(Modifier.height(9.dp))
                if (selectedCategoryId == TimerThemeCatalog.CLASSIC_ID) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(15.dp))
                            .background(if (classicSelected) KairosColors.SurfaceAlt else KairosColors.Surface)
                            .border(
                                1.dp,
                                if (classicSelected) KairosColors.Accent.copy(alpha = 0.65f) else KairosColors.Line,
                                RoundedCornerShape(15.dp),
                            )
                            .clickable { onSelectTimerTheme(TimerThemeCatalog.CLASSIC_ID) }
                            .padding(11.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Box(
                            Modifier
                                .size(42.dp)
                                .clip(RoundedCornerShape(11.dp))
                                .background(
                                    Brush.linearGradient(
                                        listOf(customPalette.accent, customPalette.accentBright),
                                    ),
                                ),
                        )
                        Spacer(Modifier.width(11.dp))
                        Column(Modifier.weight(1f)) {
                            Text("Classic colored", fontSize = 13.sp, fontWeight = FontWeight.Bold)
                            Text(
                                "Custom accent · ${state.timerAccentHex}",
                                fontSize = 10.sp,
                                color = KairosColors.TextMuted,
                            )
                        }
                        if (classicSelected) {
                            Icon(
                                Icons.Outlined.Check,
                                contentDescription = "Selected",
                                tint = KairosColors.Accent,
                                modifier = Modifier.size(18.dp),
                            )
                            Spacer(Modifier.width(4.dp))
                        }
                        OutlinedButton(
                            onClick = {
                                onSelectTimerTheme(TimerThemeCatalog.CLASSIC_ID)
                                showTimerColorPicker = true
                            },
                            shape = RoundedCornerShape(10.dp),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 0.dp),
                            modifier = Modifier.height(34.dp),
                        ) {
                            Text("Color", fontSize = 10.5.sp)
                        }
                    }
                } else {
                    Row(
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(9.dp),
                    ) {
                        val trialId = state.themeTrialThemeId?.takeIf {
                            state.isThemeTrialActive && it == selectedTheme.id
                        }
                        categoryOptions.forEach { option ->
                            RetroThemeCard(
                                option = option,
                                selected = selectedTheme.id == option.id,
                                badge = when {
                                    state.isPro -> null
                                    option.id == trialId -> "PREVIEW"
                                    else -> "PRO"
                                },
                                onClick = { onSelectTimerTheme(option.id) },
                            )
                        }
                    }
                }
            }
        }

        item {
            SectionCard(modifier = Modifier.fillMaxWidth()) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    KLabel("Workspace")
                    Spacer(Modifier.weight(1f))
                    SyncPill(state.offline, loading = state.loading, onClick = onRefresh)
                }
                Spacer(Modifier.height(11.dp))
                SettingRow("Workspace", state.workspaceName)
                SettingRow("Use", state.me?.user?.timezone ?: "UTC")
                SettingRow("Version", live.kairos.android.BuildConfig.VERSION_NAME)
                SettingRow("Last synced", lastSynced)
                SettingRow(
                    "Timer",
                    state.timer?.let { "${if (it.running) "Running" else "Paused"} · ${formatClock(it.elapsedSeconds())}" }
                        ?: if (state.pomodoro.engaged) "Pomodoro · ${state.pomodoro.phaseLabel}" else "Idle",
                )
                Spacer(Modifier.height(10.dp))
                OutlinedButton(onClick = onOpenProjects, modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(13.dp)) {
                    Icon(Icons.Outlined.Folder, contentDescription = null, modifier = Modifier.size(17.dp))
                    Spacer(Modifier.width(6.dp))
                    Text("Manage projects")
                }
            }
        }

        item {
            SectionCard(modifier = Modifier.fillMaxWidth()) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    KLabel("Status bar timer")
                    Spacer(Modifier.weight(1f))
                    StatusChip(
                        when {
                            !notificationsOn -> "Notifications off"
                            Build.VERSION.SDK_INT < 36 -> "Android 16+ only"
                            liveUpdatesOn -> "On"
                            else -> "Off"
                        },
                        when {
                            !notificationsOn -> KairosColors.Danger
                            Build.VERSION.SDK_INT < 36 -> KairosColors.TextMuted
                            liveUpdatesOn -> KairosColors.Success
                            else -> KairosColors.Warning
                        },
                    )
                }
                Spacer(Modifier.height(7.dp))
                Text(
                    when {
                        !notificationsOn ->
                            "Notifications are turned off for Kairos. Enable them to see the timer in the notification shade and status bar."
                        Build.VERSION.SDK_INT < 36 ->
                            "The duration chip in the status bar needs Android 16 or newer. The live timer still appears in the notification and on the lock screen."
                        liveUpdatesOn ->
                            "Kairos can show the running timer as a chip in the status bar. The chip appears when you leave the app."
                        else ->
                            "Live updates are turned off for Kairos in system settings. Turn them on to show the timer chip in the status bar."
                    },
                    fontSize = 10.5.sp,
                    lineHeight = 15.sp,
                    color = KairosColors.TextMuted,
                )
                Spacer(Modifier.height(10.dp))
                OutlinedButton(
                    onClick = { openStatusBarSettings(context) },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(13.dp),
                ) {
                    Icon(Icons.Outlined.Notifications, contentDescription = null, modifier = Modifier.size(17.dp))
                    Spacer(Modifier.width(6.dp))
                    Text("Open notification settings")
                }
            }
        }

        item {
            SectionCard(modifier = Modifier.fillMaxWidth()) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    KLabel("Background timer")
                    Spacer(Modifier.weight(1f))
                    StatusChip(
                        if (ignoringBattery) "Unrestricted" else "Optimized",
                        if (ignoringBattery) KairosColors.Success else KairosColors.Warning,
                    )
                }
                Spacer(Modifier.height(7.dp))
                Text(
                    if (ignoringBattery) {
                        "Kairos can keep the timer service and its notification alive while the app is in the background or the phone is dozing."
                    } else {
                        "Some phones hibernate optimized apps and freeze or hide the timer notification. Allow unrestricted background use so the running timer and its notification stay available."
                    },
                    fontSize = 10.5.sp,
                    lineHeight = 15.sp,
                    color = KairosColors.TextMuted,
                )
                Spacer(Modifier.height(10.dp))
                OutlinedButton(
                    onClick = { openBatteryOptimizationSettingsForTimer(context) },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(13.dp),
                ) {
                    Icon(Icons.Outlined.Timer, contentDescription = null, modifier = Modifier.size(17.dp))
                    Spacer(Modifier.width(6.dp))
                    Text(if (ignoringBattery) "Open battery settings" else "Keep timer alive in background")
                }
            }
        }

        item {
            SectionCard(modifier = Modifier.fillMaxWidth()) {
                val reminder = state.me?.user
                val enabled = reminder?.timerReminderEnabled ?: true
                val minutes = reminder?.timerReminderMinutes ?: 120
                val repeat = reminder?.timerReminderRepeatMinutes ?: 30
                Row(verticalAlignment = Alignment.CenterVertically) {
                    KLabel("Long timer reminder")
                    Spacer(Modifier.weight(1f))
                    Switch(
                        checked = enabled,
                        onCheckedChange = { onUpdateReminder(it, minutes, repeat) },
                    )
                }
                Spacer(Modifier.height(6.dp))
                Text(
                    "Get a notification when a running timer passes your threshold. Pauses are not counted.",
                    fontSize = 10.5.sp,
                    lineHeight = 15.sp,
                    color = KairosColors.TextMuted,
                )
                if (enabled) {
                    Spacer(Modifier.height(12.dp))
                    Text("Remind me after", fontSize = 11.sp, color = KairosColors.TextFaint)
                    Spacer(Modifier.height(6.dp))
                    Row(
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        listOf(60 to "1h", 120 to "2h", 180 to "3h", 240 to "4h", 480 to "8h").forEach { (value, label) ->
                            FilterChip(
                                selected = minutes == value,
                                onClick = { onUpdateReminder(enabled, value, repeat) },
                                label = { Text(label, fontSize = 10.5.sp) },
                            )
                        }
                    }
                    Spacer(Modifier.height(10.dp))
                    Text("Repeat while running", fontSize = 11.sp, color = KairosColors.TextFaint)
                    Spacer(Modifier.height(6.dp))
                    Row(
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        listOf(0 to "Once", 15 to "15m", 30 to "30m", 60 to "1h", 120 to "2h").forEach { (value, label) ->
                            FilterChip(
                                selected = repeat == value,
                                onClick = { onUpdateReminder(enabled, minutes, value) },
                                label = { Text(label, fontSize = 10.5.sp) },
                            )
                        }
                    }
                }
            }
        }

        item {
            SectionCard(modifier = Modifier.fillMaxWidth()) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    KLabel("Pomodoro")
                    Spacer(Modifier.weight(1f))
                    TextButton(onClick = { showPomodoro = true }) { Text("Tune") }
                }
                Spacer(Modifier.height(6.dp))
                SettingRow("Focus", "${state.pomodoro.focusMinutes} minutes")
                SettingRow("Breaks", "${state.pomodoro.shortBreakMinutes} / ${state.pomodoro.longBreakMinutes} minutes")
                SettingRow("Long break after", "${state.pomodoro.rounds} rounds")
            }
        }

        item {
            SectionCard(modifier = Modifier.fillMaxWidth()) {
                KLabel("Desktop apps")
                Spacer(Modifier.height(7.dp))
                Text(
                    "The Mac and Windows companions use the same account and workspace.",
                    fontSize = 11.sp,
                    lineHeight = 16.sp,
                    color = KairosColors.TextMuted,
                )
                Spacer(Modifier.height(11.dp))
                OutlinedButton(onClick = { onOpenWeb("/download") }, modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(13.dp)) {
                    Icon(Icons.Outlined.LaptopMac, contentDescription = null, modifier = Modifier.size(17.dp))
                    Spacer(Modifier.width(6.dp))
                    Text("Download desktop apps")
                }
            }
        }

        item {
            SectionCard(modifier = Modifier.fillMaxWidth()) {
                KLabel("Privacy")
                Spacer(Modifier.height(7.dp))
                Text(
                    "Kairos never records your screen, window titles, keystrokes, or location. "
                        + "The app only tracks timers you explicitly start. Your device token is stored in Android Keystore and can be revoked from Connected devices.",
                    fontSize = 10.5.sp,
                    lineHeight = 16.sp,
                    color = KairosColors.TextMuted,
                )
            }
        }

        item {
            SectionCard(modifier = Modifier.fillMaxWidth()) {
                KLabel("Danger zone")
                Spacer(Modifier.height(7.dp))
                Text(
                    "Permanently delete your Kairos account and all of its data — workspace, projects, goals, and every time entry. This cannot be undone. Any active web subscription is cancelled so it does not renew; a Google Play subscription must be cancelled in the Play Store app.",
                    fontSize = 10.5.sp,
                    lineHeight = 16.sp,
                    color = KairosColors.TextMuted,
                )
                Spacer(Modifier.height(11.dp))
                OutlinedButton(
                    onClick = {
                        deleteConfirmation = ""
                        showDeleteAccount = true
                    },
                    modifier = Modifier.fillMaxWidth().height(50.dp),
                    shape = RoundedCornerShape(15.dp),
                    colors = ButtonDefaults.outlinedButtonColors(contentColor = KairosColors.Danger),
                ) {
                    Text("Delete account")
                }
            }
        }

        item {
            OutlinedButton(
                onClick = { showSignOut = true },
                modifier = Modifier.fillMaxWidth().height(50.dp),
                shape = RoundedCornerShape(15.dp),
                colors = ButtonDefaults.outlinedButtonColors(contentColor = KairosColors.Danger),
            ) {
                Text("Sign out")
            }
        }

        item {
            Text(
                "Kairos for Android · ${live.kairos.android.BuildConfig.VERSION_NAME}",
                modifier = Modifier.fillMaxWidth(),
                fontSize = 9.5.sp,
                color = KairosColors.TextFaint,
                textAlign = androidx.compose.ui.text.style.TextAlign.Center,
            )
        }
    }

    if (showSignOut) {
        AlertDialog(
            onDismissRequest = { showSignOut = false },
            containerColor = KairosColors.Surface,
            title = { Text("Sign out of this phone?") },
            text = { Text("The device token will be revoked and local cached data removed.") },
            confirmButton = {
                TextButton(onClick = {
                    showSignOut = false
                    onSignOut()
                }) { Text("Sign out", color = KairosColors.Danger) }
            },
            dismissButton = { TextButton(onClick = { showSignOut = false }) { Text("Cancel") } },
        )
    }

    if (showDeleteAccount) {
        AlertDialog(
            onDismissRequest = { if (!state.deletingAccount) showDeleteAccount = false },
            containerColor = KairosColors.Surface,
            title = { Text("Delete your Kairos account?") },
            text = {
                Column {
                    Text("This permanently deletes your account, workspace, projects, goals, and every time entry. It cannot be undone.")
                    Spacer(Modifier.height(12.dp))
                    OutlinedTextField(
                        value = deleteConfirmation,
                        onValueChange = { deleteConfirmation = it },
                        label = { Text("Type DELETE to confirm") },
                        singleLine = true,
                        enabled = !state.deletingAccount,
                        modifier = Modifier.fillMaxWidth(),
                    )
                }
            },
            confirmButton = {
                TextButton(
                    enabled = deleteConfirmation == "DELETE" && !state.deletingAccount,
                    onClick = {
                        showDeleteAccount = false
                        onDeleteAccount()
                    },
                ) {
                    Text(if (state.deletingAccount) "Deleting…" else "Delete my account", color = KairosColors.Danger)
                }
            },
            dismissButton = {
                TextButton(
                    enabled = !state.deletingAccount,
                    onClick = { showDeleteAccount = false },
                ) { Text("Cancel") }
            },
        )
    }

    if (showPomodoro) {
        PomodoroSettingsSheet(
            state = state,
            onDismiss = { showPomodoro = false },
            onSave = onPomodoroSettings,
        )
    }

    if (showTimerColorPicker) {
        TimerAccentColorDialog(
            initialHex = state.timerAccentHex,
            onDismiss = { showTimerColorPicker = false },
            onApply = onSelectTimerAccent,
        )
    }
}

@Composable
private fun RetroThemeCard(
    option: TimerThemeOption,
    selected: Boolean,
    badge: String?,
    onClick: () -> Unit,
) {
    val shape = RoundedCornerShape(13.dp)
    Column(
        modifier = Modifier
            .width(106.dp)
            .clip(shape)
            .background(if (selected) KairosColors.SurfaceAlt else KairosColors.Surface)
            .border(
                if (selected) 1.5.dp else 1.dp,
                if (selected) KairosColors.Accent.copy(alpha = 0.7f) else KairosColors.Line,
                shape,
            )
            .clickable(onClick = onClick)
            .padding(8.dp),
    ) {
        Box(
            Modifier
                .fillMaxWidth()
                .height(54.dp)
                .clip(RoundedCornerShape(8.dp))
                .background(Brush.linearGradient(listOf(option.swatches[0], option.swatches[2]))),
        ) {
            Box(
                Modifier
                    .align(Alignment.BottomEnd)
                    .padding(6.dp)
                    .size(16.dp)
                    .clip(CircleShape)
                    .background(option.swatches[1])
                    .border(1.dp, Color.White.copy(alpha = 0.25f), CircleShape),
            )
            if (selected) {
                Box(
                    Modifier
                        .align(Alignment.TopEnd)
                        .padding(5.dp)
                        .size(18.dp)
                        .clip(CircleShape)
                        .background(KairosColors.Accent),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        Icons.Outlined.Check,
                        contentDescription = "Selected",
                        tint = KairosColors.Bg,
                        modifier = Modifier.size(12.dp),
                    )
                }
            }
            if (badge != null) {
                Box(
                    Modifier
                        .align(Alignment.TopStart)
                        .padding(5.dp)
                        .clip(RoundedCornerShape(6.dp))
                        .background(Color.Black.copy(alpha = 0.55f))
                        .padding(horizontal = 5.dp, vertical = 2.dp),
                ) {
                    Text(
                        badge,
                        fontSize = 7.5.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White,
                        letterSpacing = 0.4.sp,
                    )
                }
            }
        }
        Spacer(Modifier.height(6.dp))
        Text(
            option.name,
            fontSize = 10.5.sp,
            fontWeight = FontWeight.Bold,
            maxLines = 2,
            minLines = 2,
            overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis,
        )
        Text(
            option.subtitle,
            fontSize = 8.5.sp,
            color = KairosColors.TextFaint,
            maxLines = 2,
            minLines = 2,
            overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis,
        )
    }
}

@Composable
private fun TimerAccentColorDialog(
    initialHex: String,
    onDismiss: () -> Unit,
    onApply: (String) -> Unit,
) {
    var picked by remember(initialHex) {
        mutableStateOf(
            TimerThemeCatalog.accentColors
                .firstOrNull { it.hex.equals(initialHex, ignoreCase = true) }
                ?.hex ?: TimerThemeCatalog.DEFAULT_ACCENT_HEX,
        )
    }
    val preview = parseHexColor(picked)
    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = KairosColors.Surface,
        title = { Text("Timer accent color", fontSize = 18.sp, fontWeight = FontWeight.ExtraBold) },
        text = {
            Column {
                Box(
                    Modifier
                        .fillMaxWidth()
                        .height(54.dp)
                        .clip(RoundedCornerShape(13.dp))
                        .background(
                            Brush.linearGradient(listOf(preview, lerp(preview, Color.White, 0.25f))),
                        ),
                )
                Spacer(Modifier.height(8.dp))
                Text(
                    "${TimerThemeCatalog.accentName(picked)} · $picked",
                    fontSize = 10.5.sp,
                    fontWeight = FontWeight.Bold,
                    color = KairosColors.TextMuted,
                )
                Spacer(Modifier.height(12.dp))
                TimerThemeCatalog.accentColors.chunked(4).forEach { row ->
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        row.forEach { option ->
                            val selected = option.hex.equals(picked, ignoreCase = true)
                            Column(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(10.dp))
                                    .clickable { picked = option.hex }
                                    .padding(vertical = 4.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                            ) {
                                Box(
                                    Modifier
                                        .size(34.dp)
                                        .clip(CircleShape)
                                        .background(parseHexColor(option.hex))
                                        .border(
                                            if (selected) 2.5.dp else 1.dp,
                                            if (selected) KairosColors.Text else KairosColors.LineStrong,
                                            CircleShape,
                                        ),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    if (selected) {
                                        Icon(
                                            Icons.Outlined.Check,
                                            contentDescription = null,
                                            tint = Color.White,
                                            modifier = Modifier.size(15.dp),
                                        )
                                    }
                                }
                                Spacer(Modifier.height(3.dp))
                                Text(
                                    option.name,
                                    fontSize = 8.5.sp,
                                    maxLines = 1,
                                    overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis,
                                    color = if (selected) KairosColors.Text else KairosColors.TextFaint,
                                )
                            }
                        }
                        repeat(4 - row.size) {
                            Spacer(Modifier.weight(1f))
                        }
                    }
                }
            }
        },
        confirmButton = {
            TextButton(
                onClick = {
                    onApply(picked)
                    onDismiss()
                },
            ) { Text("Apply") }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Cancel") }
        },
    )
}

private fun parseHexRgb(hex: String): Triple<Int, Int, Int> {
    val clean = hex.removePrefix("#").take(6)
    val value = clean.toLongOrNull(16) ?: 0x5B8CFF
    val r = ((value shr 16) and 0xFF).toInt()
    val g = ((value shr 8) and 0xFF).toInt()
    val b = (value and 0xFF).toInt()
    return Triple(r, g, b)
}

private fun parseHexColor(hex: String): Color {
    val (r, g, b) = parseHexRgb(hex)
    return Color(android.graphics.Color.rgb(r, g, b))
}

private fun openGooglePlaySubscriptions(context: Context) {
    val intent = Intent(Intent.ACTION_VIEW, android.net.Uri.parse("https://play.google.com/store/account/subscriptions"))
    runCatching { context.startActivity(intent) }
}

private fun isIgnoringBatteryOptimizations(context: Context): Boolean =
    runCatching {
        context.getSystemService(PowerManager::class.java)
            ?.isIgnoringBatteryOptimizations(context.packageName) == true
    }.getOrDefault(false)

private fun openBatteryOptimizationSettingsForTimer(context: Context) {
    if (!isIgnoringBatteryOptimizations(context)) {
        val request = Intent(
            Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
            android.net.Uri.parse("package:${context.packageName}"),
        ).apply { addFlags(Intent.FLAG_ACTIVITY_NEW_TASK) }
        if (runCatching { context.startActivity(request) }.isSuccess) return
    }
    val settings = Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS).apply {
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    }
    runCatching { context.startActivity(settings) }
}

private fun notificationsEnabled(context: Context): Boolean =
    NotificationManagerCompat.from(context).areNotificationsEnabled()

private fun liveUpdatesAllowed(context: Context): Boolean =
    if (Build.VERSION.SDK_INT >= 36) {
        runCatching {
            context.getSystemService(NotificationManager::class.java).canPostPromotedNotifications()
        }.getOrDefault(false)
    } else {
        false
    }

private fun openStatusBarSettings(context: Context) {
    val appSettings = Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).apply {
        putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    }
    if (Build.VERSION.SDK_INT >= 36 && notificationsEnabled(context) && !liveUpdatesAllowed(context)) {
        val promotion = Intent(Settings.ACTION_APP_NOTIFICATION_PROMOTION_SETTINGS).apply {
            putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        if (runCatching { context.startActivity(promotion) }.isSuccess) return
    }
    runCatching { context.startActivity(appSettings) }
}

@Composable
private fun SettingRow(label: String, value: String) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(label, fontSize = 11.5.sp, color = KairosColors.TextFaint)
        Spacer(Modifier.weight(1f))
        Text(value, fontSize = 11.5.sp, fontWeight = FontWeight.SemiBold, maxLines = 1)
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun PomodoroSettingsSheet(
    state: UiState,
    onDismiss: () -> Unit,
    onSave: (Int, Int, Int, Int) -> Unit,
) {
    var focus by remember { mutableIntStateOf(state.pomodoro.focusMinutes) }
    var short by remember { mutableIntStateOf(state.pomodoro.shortBreakMinutes) }
    var long by remember { mutableIntStateOf(state.pomodoro.longBreakMinutes) }
    var rounds by remember { mutableIntStateOf(state.pomodoro.rounds) }
    ModalBottomSheet(onDismissRequest = onDismiss, containerColor = KairosColors.Surface) {
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 26.dp)) {
            Text("Pomodoro timing", fontSize = 21.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = (-0.5).sp)
            Spacer(Modifier.height(5.dp))
            Text("Changes apply to the next phase. The current focus block keeps its length.", fontSize = 11.sp, color = KairosColors.TextMuted, lineHeight = 16.sp)
            Spacer(Modifier.height(18.dp))
            StepperRow("Focus minutes", focus, 5, 90) { focus = it }
            Divider(color = KairosColors.Line, modifier = Modifier.padding(vertical = 10.dp))
            StepperRow("Short break", short, 1, 30) { short = it }
            Divider(color = KairosColors.Line, modifier = Modifier.padding(vertical = 10.dp))
            StepperRow("Long break", long, 5, 60) { long = it }
            Divider(color = KairosColors.Line, modifier = Modifier.padding(vertical = 10.dp))
            StepperRow("Rounds before long break", rounds, 2, 8) { rounds = it }
            Spacer(Modifier.height(20.dp))
            Button(
                onClick = {
                    onSave(focus, short, long, rounds)
                    onDismiss()
                },
                modifier = Modifier.fillMaxWidth().height(52.dp),
                shape = RoundedCornerShape(16.dp),
            ) { Text("Save timing") }
        }
    }
}

@Composable
private fun StepperRow(label: String, value: Int, min: Int, max: Int, onChange: (Int) -> Unit) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Text(label, modifier = Modifier.weight(1f), fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold)
        StepperButton(Icons.Outlined.Remove, enabled = value > min) { onChange(value - 1) }
        Text(value.toString(), modifier = Modifier.width(44.dp), textAlign = androidx.compose.ui.text.style.TextAlign.Center, fontSize = 13.sp, fontWeight = FontWeight.Bold)
        StepperButton(Icons.Outlined.Add, enabled = value < max) { onChange(value + 1) }
    }
}

@Composable
private fun StepperButton(icon: androidx.compose.ui.graphics.vector.ImageVector, enabled: Boolean, onClick: () -> Unit) {
    IconButton(
        onClick = onClick,
        enabled = enabled,
        modifier = Modifier
            .size(32.dp)
            .clip(RoundedCornerShape(10.dp))
            .background(KairosColors.SurfaceAlt)
            .border(1.dp, KairosColors.Line, RoundedCornerShape(10.dp)),
    ) {
        Icon(icon, contentDescription = null, modifier = Modifier.size(16.dp), tint = if (enabled) KairosColors.Text else KairosColors.TextFaint)
    }
}
