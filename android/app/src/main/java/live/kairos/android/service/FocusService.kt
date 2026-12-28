package live.kairos.android.service

import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Shader
import android.media.AudioAttributes
import android.media.RingtoneManager
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.SystemClock
import android.util.TypedValue
import android.view.View
import android.widget.RemoteViews
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import live.kairos.android.MainActivity
import live.kairos.android.R
import live.kairos.android.data.formatDialClock
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json

@Serializable
private data class FocusSnapshot(
    val title: String,
    val project: String,
    val elapsedSeconds: Long,
    val remainderMs: Long,
    val countDown: Boolean,
    val endAt: Long,
    val accentColor: Int,
    val onAccentColor: Int,
    val themeBackground: Int,
    val themeSurface: Int,
    val themeSurfaceAlt: Int,
    val themeText: Int,
    val themeTextMuted: Int,
    val totalSeconds: Int,
    val reminderEnabled: Boolean,
    val reminderMinutes: Int,
    val reminderRepeatMinutes: Int,
    val sessionKey: String,
    val paused: Boolean,
    val pausedRemainingSeconds: Int,
    val baseAtWallMs: Long,
)

class FocusService : Service() {
    private val handler = Handler(Looper.getMainLooper())
    private var completionRunnable: Runnable? = null
    private var ticker: Runnable? = null
    private var currentTitle: String = "Focus"
    private var projectName: String = "No project"
    private var countDown = false
    private var endAt = 0L
    private var baseElapsedSeconds = 0L
    private var baseRemainderMs = 0L
    private var baseAt = 0L
    private var accentColor = DEFAULT_COLOR
    private var onAccentColor = DEFAULT_ON_ACCENT
    private var themeBackground = DEFAULT_BACKGROUND
    private var themeSurface = DEFAULT_SURFACE
    private var themeSurfaceAlt = DEFAULT_SURFACE_ALT
    private var themeText = DEFAULT_TEXT
    private var themeTextMuted = DEFAULT_TEXT_MUTED
    private var primaryButtonArt: Bitmap? = null
    private var stopButtonArt: Bitmap? = null
    private var compactPrimaryArt: Bitmap? = null
    private var compactStopArt: Bitmap? = null
    private var totalSeconds = 0
    private var reminderEnabled = true
    private var reminderMinutes = 120
    private var reminderRepeatMinutes = 30
    private var sessionKey = ""
    private var paused = false
    private var pausedRemainingSeconds = -1
    private var hasSession = false

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val heartbeat = intent == null || intent.action == ACTION_HEARTBEAT
        if (heartbeat) {
            if (!hasSession) {
                val snapshot = readSnapshot(this)
                if (snapshot == null) {
                    hasSession = false
                    stopSelf()
                    return START_NOT_STICKY
                }
                applySnapshot(snapshot)
                hasSession = true
            }
        } else {
            applyIntent(intent)
            hasSession = true
            saveSnapshot()
        }

        refreshSession()
        return START_STICKY
    }

    private fun refreshSession() {
        ensureChannel()
        startForeground(NOTIFICATION_ID, buildNotification())
        postLiveTimerNotification()
        scheduleWatchdog(if (paused) PAUSED_WATCHDOG_MS else WATCHDOG_INTERVAL_MS)
        if (paused) {
            stopTicker()
            completionRunnable?.let(handler::removeCallbacks)
            completionRunnable = null
        } else {
            startTicker()
            scheduleCompletion()
        }
    }

    override fun onCreate() {
        super.onCreate()
        instance = this
        ensureChannel()
    }

    override fun onTaskRemoved(rootIntent: Intent?) {
        // Keep the focus session alive if the task is swiped away and the OEM
        // would otherwise freeze the service; the watchdog revives it shortly.
        if (hasSession) scheduleWatchdog(1_000L)
        super.onTaskRemoved(rootIntent)
    }

    override fun onDestroy() {
        if (instance === this) instance = null
        completionRunnable?.let(handler::removeCallbacks)
        completionRunnable = null
        stopTicker()
        getSystemService(NotificationManager::class.java)?.cancel(LIVE_NOTIFICATION_ID)
        super.onDestroy()
    }

    private fun applyIntent(intent: Intent?) {
        currentTitle = intent?.getStringExtra(EXTRA_TITLE) ?: "Focus running"
        projectName = intent?.getStringExtra(EXTRA_PROJECT) ?: currentTitle
        baseElapsedSeconds = intent?.getLongExtra(EXTRA_ELAPSED, 0L) ?: 0L
        baseRemainderMs = intent?.getLongExtra(EXTRA_REMAINDER_MS, 0L) ?: 0L
        baseAt = System.currentTimeMillis()
        countDown = intent?.getBooleanExtra(EXTRA_COUNT_DOWN, false) ?: false
        endAt = intent?.getLongExtra(EXTRA_END_AT, 0L) ?: 0L
        accentColor = parseColor(intent?.getStringExtra(EXTRA_COLOR), DEFAULT_COLOR)
        onAccentColor = parseColor(
            intent?.getStringExtra(EXTRA_ICON_FOREGROUND),
            foregroundFor(accentColor),
        )
        themeBackground = parseColor(intent?.getStringExtra(EXTRA_THEME_BG), DEFAULT_BACKGROUND)
        themeSurface = parseColor(intent?.getStringExtra(EXTRA_THEME_SURFACE), DEFAULT_SURFACE)
        themeSurfaceAlt = parseColor(intent?.getStringExtra(EXTRA_THEME_SURFACE_ALT), DEFAULT_SURFACE_ALT)
        themeText = parseColor(intent?.getStringExtra(EXTRA_THEME_TEXT), DEFAULT_TEXT)
        themeTextMuted = parseColor(intent?.getStringExtra(EXTRA_THEME_TEXT_MUTED), DEFAULT_TEXT_MUTED)
        primaryButtonArt = null
        stopButtonArt = null
        compactPrimaryArt = null
        compactStopArt = null
        totalSeconds = intent?.getIntExtra(EXTRA_TOTAL, 0) ?: 0
        reminderEnabled = intent?.getBooleanExtra(EXTRA_REMINDER_ENABLED, true) ?: true
        reminderMinutes = intent?.getIntExtra(EXTRA_REMINDER_MINUTES, 120) ?: 120
        reminderRepeatMinutes = intent?.getIntExtra(EXTRA_REMINDER_REPEAT, 30) ?: 30
        sessionKey = intent?.getStringExtra(EXTRA_SESSION_KEY) ?: ""
        paused = intent?.getBooleanExtra(EXTRA_PAUSED, false) ?: false
        pausedRemainingSeconds = intent?.getIntExtra(EXTRA_PAUSED_REMAINING, -1) ?: -1
    }

    private fun applySnapshot(snapshot: FocusSnapshot) {
        currentTitle = snapshot.title
        projectName = snapshot.project
        baseElapsedSeconds = snapshot.elapsedSeconds
        baseRemainderMs = snapshot.remainderMs
        baseAt = snapshot.baseAtWallMs
        countDown = snapshot.countDown
        endAt = snapshot.endAt
        accentColor = snapshot.accentColor
        onAccentColor = snapshot.onAccentColor
        themeBackground = snapshot.themeBackground
        themeSurface = snapshot.themeSurface
        themeSurfaceAlt = snapshot.themeSurfaceAlt
        themeText = snapshot.themeText
        themeTextMuted = snapshot.themeTextMuted
        primaryButtonArt = null
        stopButtonArt = null
        compactPrimaryArt = null
        compactStopArt = null
        totalSeconds = snapshot.totalSeconds
        reminderEnabled = snapshot.reminderEnabled
        reminderMinutes = snapshot.reminderMinutes
        reminderRepeatMinutes = snapshot.reminderRepeatMinutes
        sessionKey = snapshot.sessionKey
        paused = snapshot.paused
        pausedRemainingSeconds = snapshot.pausedRemainingSeconds
    }

    private fun saveSnapshot() {
        val snapshot = FocusSnapshot(
            title = currentTitle,
            project = projectName,
            elapsedSeconds = baseElapsedSeconds,
            remainderMs = baseRemainderMs,
            countDown = countDown,
            endAt = endAt,
            accentColor = accentColor,
            onAccentColor = onAccentColor,
            themeBackground = themeBackground,
            themeSurface = themeSurface,
            themeSurfaceAlt = themeSurfaceAlt,
            themeText = themeText,
            themeTextMuted = themeTextMuted,
            totalSeconds = totalSeconds,
            reminderEnabled = reminderEnabled,
            reminderMinutes = reminderMinutes,
            reminderRepeatMinutes = reminderRepeatMinutes,
            sessionKey = sessionKey,
            paused = paused,
            pausedRemainingSeconds = pausedRemainingSeconds,
            baseAtWallMs = baseAt,
        )
        writeSnapshot(this, snapshot)
    }

    private fun scheduleWatchdog(delayMs: Long) {
        scheduleWatchdog(this, delayMs)
    }

    private fun startTicker() {
        stopTicker()
        val runnable = object : Runnable {
            override fun run() {
                val now = System.currentTimeMillis()
                if (countDown && endAt > 0L && now >= endAt) return
                getSystemService(NotificationManager::class.java).apply {
                    notify(NOTIFICATION_ID, buildNotification())
                    notify(LIVE_NOTIFICATION_ID, buildLiveTimerNotification())
                }
                checkReminder(now)
                handler.postDelayed(this, 1000L)
            }
        }
        ticker = runnable
        handler.postDelayed(runnable, 1000L)
    }

    private fun stopTicker() {
        ticker?.let(handler::removeCallbacks)
        ticker = null
    }

    private fun buildNotification(): Notification {
        val open = openTimerIntent(0)
        val now = System.currentTimeMillis()
        val seconds = when {
            paused && countDown -> pausedRemainingSeconds.coerceAtLeast(0).toLong()
            paused -> baseElapsedSeconds
            countDown -> if (endAt > 0L) ((endAt - now) / 1000).coerceAtLeast(0) else 0
            else -> baseElapsedSeconds + (now - baseAt + baseRemainderMs) / 1000
        }
        val clock = formatDialClock(seconds)
        val status = when {
            paused -> "Paused"
            countDown -> currentTitle.ifBlank { "Focus" }
            else -> "Tracking"
        }
        val primary = if (paused) actionIntent(ACTION_RESUME_TIMER, 7) else actionIntent(ACTION_PAUSE_TIMER, 4)
        val stop = actionIntent(ACTION_STOP_TIMER, 5)
        val primaryIcon = if (paused) R.drawable.ic_notification_resume else R.drawable.ic_notification_pause
        val full = baseViews(open).apply {
            setTextViewText(R.id.notification_clock, clock)
            setTextViewText(R.id.notification_status, status)
            setTextViewText(R.id.notification_project, projectName)
            setTextViewText(R.id.notification_primary_label, if (paused) "Resume" else "Pause")
            setImageViewResource(R.id.notification_primary_icon, primaryIcon)
            setOnClickPendingIntent(R.id.notification_primary, primary)
            setOnClickPendingIntent(R.id.notification_stop, stop)
        }
        val compact = compactBaseViews(open).apply {
            setTextViewText(R.id.notification_clock, clock)
            setTextViewText(R.id.notification_status, "$status · $projectName")
            setImageViewResource(R.id.notification_primary_icon, primaryIcon)
            setOnClickPendingIntent(R.id.notification_primary, primary)
            setOnClickPendingIntent(R.id.notification_stop, stop)
        }
        return NotificationCompat.Builder(this, CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_kairos)
            .setColor(themeBackground)
            .setColorized(true)
            .setCustomContentView(compact)
            .setCustomBigContentView(full)
            .setContentTitle(clock)
            .setContentText(status)
            .setContentIntent(open)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setSilent(true)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setCategory(NotificationCompat.CATEGORY_STOPWATCH)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE)
            .setShowWhen(false)
            .setUsesChronometer(false)
            .build()
    }

    private fun buildLiveTimerNotification(): Notification {
        val now = System.currentTimeMillis()
        val seconds = when {
            paused && countDown -> pausedRemainingSeconds.coerceAtLeast(0).toLong()
            paused -> baseElapsedSeconds
            countDown -> if (endAt > 0L) ((endAt - now) / 1000).coerceAtLeast(0) else 0
            else -> baseElapsedSeconds + (now - baseAt + baseRemainderMs) / 1000
        }
        val clock = formatDialClock(seconds)
        val status = when {
            paused -> "Paused"
            countDown -> currentTitle.ifBlank { "Focus" }
            else -> "Tracking"
        }
        val primary = if (paused) actionIntent(ACTION_RESUME_TIMER, 7) else actionIntent(ACTION_PAUSE_TIMER, 4)
        val stop = actionIntent(ACTION_STOP_TIMER, 5)
        return NotificationCompat.Builder(this, CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_kairos)
            .setColor(accentColor)
            .setContentTitle(clock)
            .setContentText("$status · $projectName")
            .setShortCriticalText(clock)
            .setContentIntent(openTimerIntent(0))
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setSilent(true)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setCategory(NotificationCompat.CATEGORY_STOPWATCH)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE)
            .setRequestPromotedOngoing(true)
            .setShowWhen(false)
            .setUsesChronometer(false)
            .addAction(
                if (paused) R.drawable.ic_notification_resume else R.drawable.ic_notification_pause,
                if (paused) "Resume" else "Pause",
                primary,
            )
            .addAction(R.drawable.ic_notification_stop, "Stop", stop)
            .build()
    }

    private fun postLiveTimerNotification() {
        getSystemService(NotificationManager::class.java)
            .notify(LIVE_NOTIFICATION_ID, buildLiveTimerNotification())
    }

    private fun checkReminder(now: Long) {
        if (!reminderEnabled || countDown) return
        val elapsed = baseElapsedSeconds + (now - baseAt + baseRemainderMs) / 1000
        val threshold = reminderMinutes.coerceAtLeast(1) * 60L
        if (elapsed < threshold) return
        val repeat = reminderRepeatMinutes.coerceAtLeast(0) * 60L
        val slot = if (repeat > 0) (elapsed - threshold) / repeat else 0L
        val prefs = getSharedPreferences("kairos_reminders", MODE_PRIVATE)
        val key = "slot_${sessionKey.ifBlank { currentTitle }}_${reminderMinutes}_${reminderRepeatMinutes}"
        if (slot <= prefs.getLong(key, -1L)) return
        prefs.edit().putLong(key, slot).apply()
        postReminder(elapsed)
    }

    private fun postReminder(elapsedSeconds: Long) {
        val open = openTimerIntent(2)
        val pause = actionIntent(ACTION_PAUSE_TIMER, 6)
        val stop = actionIntent(ACTION_STOP_TIMER, 3)
        val body = "$projectName has been running for ${formatAge(elapsedSeconds)}. Stop it or keep going?"
        val full = baseViews(open).apply {
            setTextViewText(R.id.notification_clock, "Timer still running")
            setTextViewTextSize(R.id.notification_clock, TypedValue.COMPLEX_UNIT_SP, 19f)
            setTextViewText(R.id.notification_status, body)
            setViewVisibility(R.id.notification_project, View.GONE)
            setTextViewText(R.id.notification_primary_label, "Pause")
            setImageViewResource(R.id.notification_primary_icon, R.drawable.ic_notification_pause)
            setTextViewText(R.id.notification_stop_label, "Stop timer")
            setOnClickPendingIntent(R.id.notification_primary, pause)
            setOnClickPendingIntent(R.id.notification_stop, stop)
        }
        val compact = compactBaseViews(open).apply {
            setTextViewTextSize(R.id.notification_clock, TypedValue.COMPLEX_UNIT_SP, 15f)
            setTextViewText(R.id.notification_clock, "Timer still running")
            setTextViewText(R.id.notification_status, body)
            setImageViewResource(R.id.notification_primary_icon, R.drawable.ic_notification_pause)
            setOnClickPendingIntent(R.id.notification_primary, pause)
            setOnClickPendingIntent(R.id.notification_stop, stop)
        }
        val notification = NotificationCompat.Builder(this, REMINDER_CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_kairos)
            .setColor(themeBackground)
            .setColorized(true)
            .setCustomContentView(compact)
            .setCustomBigContentView(full)
            .setContentTitle("Timer still running")
            .setContentText(body)
            .setContentIntent(open)
            .setAutoCancel(true)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .build()
        getSystemService(NotificationManager::class.java).notify(REMINDER_NOTIFICATION_ID, notification)
    }

    private fun actionIntent(action: String, requestCode: Int): PendingIntent =
        PendingIntent.getBroadcast(
            this,
            requestCode,
            Intent(this, FocusActionReceiver::class.java).setAction(action),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )

    private fun openTimerIntent(requestCode: Int): PendingIntent =
        PendingIntent.getActivity(
            this,
            requestCode,
            Intent(this, MainActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
                putExtra(EXTRA_OPEN_TIMER, true)
            },
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )

    private fun formatAge(seconds: Long): String {
        val hours = seconds / 3600
        val minutes = (seconds % 3600) / 60
        return when {
            hours > 0 && minutes > 0 -> "${hours}h ${minutes}m"
            hours > 0 -> "${hours}h"
            minutes > 0 -> "${minutes}m"
            else -> "${seconds}s"
        }
    }

    private fun parseColor(value: String?, fallback: Int): Int {
        if (value.isNullOrBlank()) return fallback
        return runCatching {
            val hex = value.removePrefix("#")
            when (hex.length) {
                6 -> (0xFF000000L or hex.toLong(16)).toInt()
                8 -> hex.toLong(16).toInt()
                else -> fallback
            }
        }.getOrDefault(fallback)
    }

    private fun foregroundFor(background: Int): Int {
        val luminance = (
            0.2126f * Color.red(background) +
                0.7152f * Color.green(background) +
                0.0722f * Color.blue(background)
            ) / 255f
        return if (luminance > 0.62f) Color.BLACK else Color.WHITE
    }

    private fun baseViews(open: PendingIntent): RemoteViews {
        ensureThemeArt()
        return RemoteViews(packageName, R.layout.notification_focus).apply {
            setImageViewBitmap(R.id.notification_primary_bg, primaryButtonArt)
            setImageViewBitmap(R.id.notification_stop_bg, stopButtonArt)
            setTextColor(R.id.notification_clock, accentColor)
            setTextColor(R.id.notification_status, themeTextMuted)
            setTextColor(R.id.notification_project, themeText)
            setInt(R.id.notification_primary_icon, "setColorFilter", onAccentColor)
            setTextColor(R.id.notification_primary_label, onAccentColor)
            setInt(R.id.notification_stop_icon, "setColorFilter", themeText)
            setTextColor(R.id.notification_stop_label, themeText)
            setOnClickPendingIntent(R.id.notification_content, open)
        }
    }

    private fun compactBaseViews(open: PendingIntent): RemoteViews {
        ensureThemeArt()
        return RemoteViews(packageName, R.layout.notification_focus_compact).apply {
            setImageViewBitmap(R.id.notification_primary_bg, compactPrimaryArt)
            setImageViewBitmap(R.id.notification_stop_bg, compactStopArt)
            setTextColor(R.id.notification_clock, accentColor)
            setTextColor(R.id.notification_status, themeTextMuted)
            setInt(R.id.notification_primary_icon, "setColorFilter", onAccentColor)
            setInt(R.id.notification_stop_icon, "setColorFilter", themeText)
            setOnClickPendingIntent(R.id.notification_content, open)
        }
    }

    private fun ensureThemeArt() {
        val primaryTop = accentColor
        val primaryBottom = blend(accentColor, Color.BLACK, 0.24f)
        val stopTop = blend(themeBackground, themeSurface, 0.78f)
        val stopBottom = blend(themeBackground, themeSurfaceAlt, 0.82f)
        val stopStroke = withAlpha(themeText, 0.16f)
        if (primaryButtonArt == null) {
            primaryButtonArt = buildButtonArt(360, 96, 24f, primaryTop, primaryBottom, 0)
        }
        if (stopButtonArt == null) {
            stopButtonArt = buildButtonArt(360, 96, 24f, stopTop, stopBottom, stopStroke)
        }
        if (compactPrimaryArt == null) {
            compactPrimaryArt = buildButtonArt(96, 96, 24f, primaryTop, primaryBottom, 0)
        }
        if (compactStopArt == null) {
            compactStopArt = buildButtonArt(96, 96, 24f, stopTop, stopBottom, stopStroke)
        }
    }

    private fun buildButtonArt(
        width: Int,
        height: Int,
        radius: Float,
        topColor: Int,
        bottomColor: Int,
        strokeColor: Int,
    ): Bitmap {
        val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        val rect = RectF(0f, 0f, width.toFloat(), height.toFloat())
        canvas.drawRoundRect(
            rect,
            radius,
            radius,
            Paint(Paint.ANTI_ALIAS_FLAG).apply {
                shader = LinearGradient(
                    0f,
                    0f,
                    0f,
                    height.toFloat(),
                    topColor,
                    bottomColor,
                    Shader.TileMode.CLAMP,
                )
            },
        )
        if (strokeColor != 0) {
            canvas.drawRoundRect(
                RectF(1.5f, 1.5f, width - 1.5f, height - 1.5f),
                radius,
                radius,
                Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    style = Paint.Style.STROKE
                    strokeWidth = 3f
                    color = strokeColor
                },
            )
        }
        return bitmap
    }

    private fun blend(colorA: Int, colorB: Int, fraction: Float): Int {
        val f = fraction.coerceIn(0f, 1f)
        val r = (Color.red(colorA) + (Color.red(colorB) - Color.red(colorA)) * f).toInt()
        val g = (Color.green(colorA) + (Color.green(colorB) - Color.green(colorA)) * f).toInt()
        val b = (Color.blue(colorA) + (Color.blue(colorB) - Color.blue(colorA)) * f).toInt()
        return Color.rgb(r, g, b)
    }

    private fun withAlpha(color: Int, alpha: Float): Int =
        Color.argb(
            (alpha.coerceIn(0f, 1f) * 255f).toInt(),
            Color.red(color),
            Color.green(color),
            Color.blue(color),
        )

    private fun scheduleCompletion() {
        completionRunnable?.let(handler::removeCallbacks)
        completionRunnable = null
        if (!countDown || endAt <= 0L) return
        val delay = endAt - System.currentTimeMillis()
        if (delay <= 0L) {
            hasSession = false
            clearSnapshot(this)
            cancelWatchdog(this)
            postCompletionNotification()
            stopForeground(STOP_FOREGROUND_REMOVE)
            stopSelf()
            return
        }
        val runnable = Runnable {
            stopTicker()
            hasSession = false
            clearSnapshot(this)
            cancelWatchdog(this)
            postCompletionNotification()
            stopForeground(STOP_FOREGROUND_REMOVE)
            stopSelf()
        }
        completionRunnable = runnable
        handler.postDelayed(runnable, delay)
    }

    private fun postCompletionNotification() {
        if (!claimCompletionNotification(this, sessionKey)) return
        ensureChannel()
        val open = openTimerIntent(1)
        val phase = currentTitle.substringBefore(" · ").ifBlank { "Focus" }
        val full = baseViews(open).apply {
            setTextViewText(R.id.notification_clock, "$phase complete")
            setTextViewTextSize(R.id.notification_clock, TypedValue.COMPLEX_UNIT_SP, 22f)
            setTextViewText(R.id.notification_status, "Open Kairos to start your next focus block.")
            setViewVisibility(R.id.notification_project, View.GONE)
            setViewVisibility(R.id.notification_actions, View.GONE)
        }
        val compact = compactBaseViews(open).apply {
            setTextViewTextSize(R.id.notification_clock, TypedValue.COMPLEX_UNIT_SP, 17f)
            setTextViewText(R.id.notification_clock, "$phase complete")
            setTextViewText(R.id.notification_status, "Open Kairos to start your next focus block.")
            setViewVisibility(R.id.notification_primary, View.GONE)
            setViewVisibility(R.id.notification_stop, View.GONE)
        }
        val notification = NotificationCompat.Builder(this, COMPLETE_CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_kairos)
            .setColor(themeBackground)
            .setColorized(true)
            .setCustomContentView(compact)
            .setCustomBigContentView(full)
            .setContentTitle("$phase complete")
            .setContentText("Open Kairos to start your next focus block.")
            .setContentIntent(open)
            .setAutoCancel(true)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .build()
        getSystemService(NotificationManager::class.java).notify(COMPLETE_NOTIFICATION_ID, notification)
    }

    private fun ensureChannel() {
        val manager = getSystemService(NotificationManager::class.java)
        if (manager.getNotificationChannel(CHANNEL) == null) {
            manager.createNotificationChannel(
                NotificationChannel(CHANNEL, "Focus timer", NotificationManager.IMPORTANCE_LOW).apply {
                    description = "Shows the running Kairos timer or Pomodoro"
                    setShowBadge(false)
                },
            )
        }
        if (manager.getNotificationChannel(REMINDER_CHANNEL) == null) {
            manager.createNotificationChannel(
                NotificationChannel(REMINDER_CHANNEL, "Timer reminder", NotificationManager.IMPORTANCE_HIGH).apply {
                    description = "Reminds you when a timer has been running too long"
                    enableVibration(true)
                    setShowBadge(true)
                    setSound(
                        RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION),
                        AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION).build(),
                    )
                },
            )
        }
        ensureCompletionChannel(manager)
    }

    private fun ensureCompletionChannel(manager: NotificationManager) {
        if (manager.getNotificationChannel(COMPLETE_CHANNEL) != null) return
        // Migration: the old silent channel cannot have its sound changed in place.
        runCatching { manager.deleteNotificationChannel(LEGACY_COMPLETE_CHANNEL) }
        val alarmSound = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
            ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
        manager.createNotificationChannel(
            NotificationChannel(COMPLETE_CHANNEL, "Pomodoro alarm", NotificationManager.IMPORTANCE_HIGH).apply {
                description = "Rings an alarm when a Pomodoro focus or break ends"
                setShowBadge(true)
                enableVibration(true)
                vibrationPattern = longArrayOf(0, 350, 220, 350)
                if (alarmSound != null) {
                    setSound(
                        alarmSound,
                        AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_ALARM)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                            .build(),
                    )
                }
            },
        )
    }

    companion object {
        private const val CHANNEL = "kairos_focus"
        private const val REMINDER_CHANNEL = "kairos_reminder"
        private const val COMPLETE_CHANNEL = "kairos_focus_complete_alarm_v1"
        private const val LEGACY_COMPLETE_CHANNEL = "kairos_focus_complete"
        private const val NOTIFICATION_ID = 41
        private const val COMPLETE_NOTIFICATION_ID = 42
        private const val REMINDER_NOTIFICATION_ID = 43
        private const val LIVE_NOTIFICATION_ID = 44
        const val EXTRA_OPEN_TIMER = "open_timer"
        const val ACTION_PAUSE_TIMER = "live.kairos.android.action.PAUSE_TIMER"
        const val ACTION_RESUME_TIMER = "live.kairos.android.action.RESUME_TIMER"
        const val ACTION_STOP_TIMER = "live.kairos.android.action.STOP_TIMER"
        const val ACTION_HEARTBEAT = "live.kairos.android.action.FOCUS_HEARTBEAT"
        private const val EXTRA_TITLE = "title"
        private const val EXTRA_ELAPSED = "elapsed"
        private const val EXTRA_REMAINDER_MS = "elapsed_remainder_ms"
        private const val EXTRA_END_AT = "end_at"
        private const val EXTRA_COUNT_DOWN = "count_down"
        private const val EXTRA_COLOR = "color"
        private const val EXTRA_ICON_FOREGROUND = "icon_foreground"
        private const val EXTRA_THEME_BG = "theme_bg"
        private const val EXTRA_THEME_SURFACE = "theme_surface"
        private const val EXTRA_THEME_SURFACE_ALT = "theme_surface_alt"
        private const val EXTRA_THEME_TEXT = "theme_text"
        private const val EXTRA_THEME_TEXT_MUTED = "theme_text_muted"
        private const val EXTRA_TOTAL = "total"
        private const val EXTRA_PROJECT = "project"
        private const val EXTRA_REMINDER_ENABLED = "reminder_enabled"
        private const val EXTRA_REMINDER_MINUTES = "reminder_minutes"
        private const val EXTRA_REMINDER_REPEAT = "reminder_repeat"
        private const val EXTRA_SESSION_KEY = "session_key"
        private const val EXTRA_PAUSED = "paused"
        private const val EXTRA_PAUSED_REMAINING = "paused_remaining"
        private val DEFAULT_COLOR = 0xFF5B8CFF.toInt()
        private val DEFAULT_ON_ACCENT = 0xFFFFFFFF.toInt()
        private val DEFAULT_BACKGROUND = 0xFF0B0C10.toInt()
        private val DEFAULT_SURFACE = 0xFF14161B.toInt()
        private val DEFAULT_SURFACE_ALT = 0xFF22262E.toInt()
        private val DEFAULT_TEXT = 0xFFF4F1EA.toInt()
        private val DEFAULT_TEXT_MUTED = 0xFF9A96A1.toInt()
        @Volatile
        private var instance: FocusService? = null
        private const val SERVICE_PREFS = "kairos_focus_service"
        private const val SNAPSHOT_KEY = "active_snapshot"
        private const val LAST_COMPLETION_KEY = "last_completion_session"
        private const val WATCHDOG_REQUEST_CODE = 9201
        private const val WATCHDOG_INTERVAL_MS = 30_000L
        private const val PAUSED_WATCHDOG_MS = 120_000L
        private val json = Json { ignoreUnknownKeys = true; encodeDefaults = true }
        private val completionLock = Any()

        private fun claimCompletionNotification(context: Context, key: String?): Boolean {
            val sessionKey = key?.takeIf { it.isNotBlank() } ?: return true
            return synchronized(completionLock) {
                val prefs = context.applicationContext
                    .getSharedPreferences(SERVICE_PREFS, Context.MODE_PRIVATE)
                if (prefs.getString(LAST_COMPLETION_KEY, null) == sessionKey) {
                    false
                } else {
                    prefs.edit().putString(LAST_COMPLETION_KEY, sessionKey).apply()
                    true
                }
            }
        }

        /** Posts the ringing completion alert when the in-app ticker finishes a phase first. */
        fun notifyPomodoroComplete(context: Context, phaseTitle: String, sessionKey: String) {
            val appContext = context.applicationContext
            if (!claimCompletionNotification(appContext, sessionKey)) return
            val manager = appContext.getSystemService(NotificationManager::class.java) ?: return
            if (manager.getNotificationChannel(COMPLETE_CHANNEL) == null) {
                runCatching { manager.deleteNotificationChannel(LEGACY_COMPLETE_CHANNEL) }
                val alarmSound = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
                    ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
                manager.createNotificationChannel(
                    NotificationChannel(COMPLETE_CHANNEL, "Pomodoro alarm", NotificationManager.IMPORTANCE_HIGH).apply {
                        description = "Rings an alarm when a Pomodoro focus or break ends"
                        setShowBadge(true)
                        enableVibration(true)
                        vibrationPattern = longArrayOf(0, 350, 220, 350)
                        if (alarmSound != null) {
                            setSound(
                                alarmSound,
                                AudioAttributes.Builder()
                                    .setUsage(AudioAttributes.USAGE_ALARM)
                                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                                    .build(),
                            )
                        }
                    },
                )
            }
            val open = PendingIntent.getActivity(
                appContext,
                1,
                Intent(appContext, MainActivity::class.java).apply {
                    addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
                    putExtra(EXTRA_OPEN_TIMER, true)
                },
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
            )
            val notification = NotificationCompat.Builder(appContext, COMPLETE_CHANNEL)
                .setSmallIcon(R.drawable.ic_stat_kairos)
                .setColor(DEFAULT_BACKGROUND)
                .setColorized(true)
                .setContentTitle("$phaseTitle complete")
                .setContentText("Open Kairos to start your next focus block.")
                .setContentIntent(open)
                .setAutoCancel(true)
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setCategory(NotificationCompat.CATEGORY_ALARM)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .build()
            runCatching { manager.notify(COMPLETE_NOTIFICATION_ID, notification) }
        }

        private fun readSnapshot(context: Context): FocusSnapshot? {
            val raw = context.getSharedPreferences(SERVICE_PREFS, MODE_PRIVATE)
                .getString(SNAPSHOT_KEY, null) ?: return null
            return runCatching { json.decodeFromString<FocusSnapshot>(raw) }.getOrNull()
        }

        private fun writeSnapshot(context: Context, snapshot: FocusSnapshot) {
            context.getSharedPreferences(SERVICE_PREFS, MODE_PRIVATE)
                .edit()
                .putString(SNAPSHOT_KEY, json.encodeToString(snapshot))
                .commit()
        }

        private fun clearSnapshot(context: Context) {
            context.getSharedPreferences(SERVICE_PREFS, MODE_PRIVATE)
                .edit()
                .remove(SNAPSHOT_KEY)
                .commit()
        }

        fun hasSavedSession(context: Context): Boolean = readSnapshot(context) != null

        fun heartbeat(context: Context) {
            if (!hasSavedSession(context)) return
            val active = instance
            if (active != null) {
                // The process is alive even if an OEM froze the background service.
                // Refresh the notification directly without a background FGS start.
                if (!active.hasSession) {
                    val snapshot = readSnapshot(context)
                    if (snapshot != null) {
                        active.applySnapshot(snapshot)
                        active.hasSession = true
                    }
                }
                if (active.hasSession) active.refreshSession()
                return
            }
            val intent = Intent(context, FocusService::class.java).setAction(ACTION_HEARTBEAT)
            if (runCatching { ContextCompat.startForegroundService(context, intent) }.isFailure) {
                runCatching { context.startService(intent) }
            }
        }

        fun scheduleWatchdog(context: Context, delayMs: Long) {
            val alarmManager = context.getSystemService(AlarmManager::class.java) ?: return
            val pendingIntent = watchdogPendingIntent(context)
            val triggerAt = SystemClock.elapsedRealtime() + delayMs.coerceAtLeast(1_000L)
            runCatching {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    alarmManager.setAndAllowWhileIdle(
                        AlarmManager.ELAPSED_REALTIME_WAKEUP,
                        triggerAt,
                        pendingIntent,
                    )
                } else {
                    alarmManager.set(AlarmManager.ELAPSED_REALTIME_WAKEUP, triggerAt, pendingIntent)
                }
            }
        }

        fun cancelWatchdog(context: Context) {
            val alarmManager = context.getSystemService(AlarmManager::class.java) ?: return
            val pendingIntent = watchdogPendingIntent(context)
            alarmManager.cancel(pendingIntent)
            pendingIntent.cancel()
        }

        private fun watchdogPendingIntent(context: Context): PendingIntent =
            PendingIntent.getBroadcast(
                context,
                WATCHDOG_REQUEST_CODE,
                Intent(context, FocusWatchdogReceiver::class.java)
                    .setAction(FocusWatchdogReceiver.ACTION_WATCHDOG),
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
            )

        fun start(
            context: Context,
            title: String,
            elapsedSeconds: Long,
            countDown: Boolean,
            endAt: Long?,
            elapsedRemainderMs: Long = 0L,
            color: String? = null,
            totalSeconds: Int = 0,
            projectName: String? = null,
            reminderEnabled: Boolean = true,
            reminderMinutes: Int = 120,
            reminderRepeatMinutes: Int = 30,
            sessionKey: String = "",
            paused: Boolean = false,
            pausedRemainingSeconds: Int? = null,
            iconForeground: String? = null,
            themeBackground: String? = null,
            themeSurface: String? = null,
            themeSurfaceAlt: String? = null,
            themeText: String? = null,
            themeTextMuted: String? = null,
        ) {
            RemoteTimerWatch.cancel(context)
            val intent = Intent(context, FocusService::class.java).apply {
                putExtra(EXTRA_TITLE, title)
                putExtra(EXTRA_PROJECT, projectName ?: title)
                putExtra(EXTRA_ELAPSED, elapsedSeconds)
                putExtra(EXTRA_REMAINDER_MS, elapsedRemainderMs)
                putExtra(EXTRA_COUNT_DOWN, countDown)
                putExtra(EXTRA_END_AT, endAt ?: 0L)
                putExtra(EXTRA_COLOR, color)
                putExtra(EXTRA_ICON_FOREGROUND, iconForeground)
                putExtra(EXTRA_THEME_BG, themeBackground)
                putExtra(EXTRA_THEME_SURFACE, themeSurface)
                putExtra(EXTRA_THEME_SURFACE_ALT, themeSurfaceAlt)
                putExtra(EXTRA_THEME_TEXT, themeText)
                putExtra(EXTRA_THEME_TEXT_MUTED, themeTextMuted)
                putExtra(EXTRA_TOTAL, totalSeconds)
                putExtra(EXTRA_REMINDER_ENABLED, reminderEnabled)
                putExtra(EXTRA_REMINDER_MINUTES, reminderMinutes)
                putExtra(EXTRA_REMINDER_REPEAT, reminderRepeatMinutes)
                putExtra(EXTRA_SESSION_KEY, sessionKey)
                putExtra(EXTRA_PAUSED, paused)
                putExtra(EXTRA_PAUSED_REMAINING, pausedRemainingSeconds ?: -1)
            }
            ContextCompat.startForegroundService(context, intent)
        }

        fun stop(context: Context) {
            clearSnapshot(context)
            cancelWatchdog(context)
            context.stopService(Intent(context, FocusService::class.java))
            context.getSystemService(NotificationManager::class.java)?.apply {
                cancel(NOTIFICATION_ID)
                cancel(REMINDER_NOTIFICATION_ID)
                cancel(LIVE_NOTIFICATION_ID)
            }
            RemoteTimerWatch.cancelNotification(context)
            RemoteTimerWatch.schedule(context, 10_000L)
        }
    }
}
