package live.kairos.android.service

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
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import live.kairos.android.MainActivity
import live.kairos.android.R
import live.kairos.android.data.formatDialClock

class FocusService : Service() {
    private val handler = Handler(Looper.getMainLooper())
    private var completionRunnable: Runnable? = null
    private var ticker: Runnable? = null
    private var currentTitle: String = "Focus"
    private var projectName: String = "No project"
    private var countDown = false
    private var endAt = 0L
    private var baseElapsedSeconds = 0L
    private var baseAt = 0L
    private var accentColor = DEFAULT_COLOR
    private var iconForeground = DEFAULT_ICON_FOREGROUND
    private var totalSeconds = 0
    private var reminderEnabled = true
    private var reminderMinutes = 120
    private var reminderRepeatMinutes = 30
    private var sessionKey = ""
    private var paused = false
    private var pausedRemainingSeconds = -1

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        currentTitle = intent?.getStringExtra(EXTRA_TITLE) ?: "Focus running"
        projectName = intent?.getStringExtra(EXTRA_PROJECT) ?: currentTitle
        baseElapsedSeconds = intent?.getLongExtra(EXTRA_ELAPSED, 0L) ?: 0L
        baseAt = System.currentTimeMillis()
        countDown = intent?.getBooleanExtra(EXTRA_COUNT_DOWN, false) ?: false
        endAt = intent?.getLongExtra(EXTRA_END_AT, 0L) ?: 0L
        accentColor = parseColor(intent?.getStringExtra(EXTRA_COLOR))
        iconForeground = parseColor(
            intent?.getStringExtra(EXTRA_ICON_FOREGROUND),
            foregroundFor(accentColor),
        )
        totalSeconds = intent?.getIntExtra(EXTRA_TOTAL, 0) ?: 0
        reminderEnabled = intent?.getBooleanExtra(EXTRA_REMINDER_ENABLED, true) ?: true
        reminderMinutes = intent?.getIntExtra(EXTRA_REMINDER_MINUTES, 120) ?: 120
        reminderRepeatMinutes = intent?.getIntExtra(EXTRA_REMINDER_REPEAT, 30) ?: 30
        sessionKey = intent?.getStringExtra(EXTRA_SESSION_KEY) ?: ""
        paused = intent?.getBooleanExtra(EXTRA_PAUSED, false) ?: false
        pausedRemainingSeconds = intent?.getIntExtra(EXTRA_PAUSED_REMAINING, -1) ?: -1

        ensureChannel()
        startForeground(NOTIFICATION_ID, buildNotification())
        if (paused) {
            stopTicker()
            completionRunnable?.let(handler::removeCallbacks)
            completionRunnable = null
        } else {
            startTicker()
            scheduleCompletion()
        }
        return START_STICKY
    }

    override fun onCreate() {
        super.onCreate()
        ensureChannel()
    }

    override fun onDestroy() {
        completionRunnable?.let(handler::removeCallbacks)
        completionRunnable = null
        stopTicker()
        super.onDestroy()
    }

    private fun startTicker() {
        stopTicker()
        val runnable = object : Runnable {
            override fun run() {
                val now = System.currentTimeMillis()
                if (countDown && endAt > 0L && now >= endAt) return
                getSystemService(NotificationManager::class.java)
                    .notify(NOTIFICATION_ID, buildNotification())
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
        val open = PendingIntent.getActivity(
            this,
            0,
            Intent(this, MainActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
                putExtra(EXTRA_OPEN_TIMER, true)
            },
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
        val now = System.currentTimeMillis()
        val seconds = when {
            paused && countDown -> pausedRemainingSeconds.coerceAtLeast(0).toLong()
            paused -> baseElapsedSeconds
            countDown -> if (endAt > 0L) ((endAt - now) / 1000).coerceAtLeast(0) else 0
            else -> baseElapsedSeconds + (now - baseAt) / 1000
        }
        val clock = formatDialClock(seconds)
        val progress = if (countDown && totalSeconds > 0) {
            ((totalSeconds - seconds).toFloat() / totalSeconds).coerceIn(0f, 1f)
        } else {
            (seconds % 60) / 60f
        }
        val primary = if (paused) actionIntent(ACTION_RESUME_TIMER, 7) else actionIntent(ACTION_PAUSE_TIMER, 4)
        val stop = actionIntent(ACTION_STOP_TIMER, 5)
        val builder = NotificationCompat.Builder(this, CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_kairos)
            .setLargeIcon(themedNotificationIcon(progress))
            .setColor(accentColor)
            .setContentTitle(clock)
            .setContentText(if (paused) "Paused" else null)
            .setSubText(projectName)
            .setShortCriticalText(clock)
            .setContentIntent(open)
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
        if (countDown && totalSeconds > 0) {
            builder.setProgress(100, (progress * 100).toInt(), false)
        }
        return builder.build()
    }

    private fun checkReminder(now: Long) {
        if (!reminderEnabled || countDown) return
        val elapsed = baseElapsedSeconds + (now - baseAt) / 1000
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
        val open = PendingIntent.getActivity(
            this,
            2,
            Intent(this, MainActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
                putExtra(EXTRA_OPEN_TIMER, true)
            },
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
        val pause = actionIntent(ACTION_PAUSE_TIMER, 6)
        val stop = actionIntent(ACTION_STOP_TIMER, 3)
        val body = "$projectName has been running for ${formatAge(elapsedSeconds)}. Stop it or keep going?"
        val notification = NotificationCompat.Builder(this, REMINDER_CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_kairos)
            .setLargeIcon(themedNotificationIcon(0f))
            .setColor(accentColor)
            .setContentTitle("Timer still running")
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setContentIntent(open)
            .setAutoCancel(true)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .addAction(R.drawable.ic_notification_pause, "Pause", pause)
            .addAction(R.drawable.ic_notification_stop, "Stop timer", stop)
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

    private fun parseColor(value: String?, fallback: Int = DEFAULT_COLOR): Int {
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

    private fun themedNotificationIcon(progress: Float): Bitmap {
        val size = 192
        val bitmap = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        val center = size / 2f
        val shade = Color.rgb(
            (Color.red(accentColor) * 0.55f).toInt().coerceIn(0, 255),
            (Color.green(accentColor) * 0.55f).toInt().coerceIn(0, 255),
            (Color.blue(accentColor) * 0.55f).toInt().coerceIn(0, 255),
        )
        canvas.drawCircle(
            center,
            center,
            center,
            Paint(Paint.ANTI_ALIAS_FLAG).apply {
                shader = LinearGradient(0f, 0f, size.toFloat(), size.toFloat(), accentColor, shade, Shader.TileMode.CLAMP)
            },
        )
        canvas.drawCircle(
            center,
            size * 0.38f,
            size * 0.34f,
            Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.argb(30, 255, 255, 255) },
        )

        val ringPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = iconForeground
            style = Paint.Style.STROKE
            strokeCap = Paint.Cap.ROUND
            alpha = 76
            strokeWidth = size * 0.045f
        }
        val ringBounds = RectF(size * 0.07f, size * 0.07f, size * 0.93f, size * 0.93f)
        canvas.drawArc(ringBounds, 0f, 360f, false, ringPaint)
        if (progress > 0f) {
            ringPaint.alpha = 232
            canvas.drawArc(ringBounds, -90f, progress.coerceIn(0f, 1f) * 360f, false, ringPaint)
        }

        val markPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = iconForeground
            style = Paint.Style.STROKE
            strokeWidth = size * 0.052f
            strokeCap = Paint.Cap.ROUND
        }
        val cx = center
        val cy = center + size * 0.035f
        val radius = size * 0.215f
        canvas.drawCircle(cx, cy, radius, markPaint)
        canvas.drawLine(cx, cy, cx + radius * 0.56f, cy - radius * 0.56f, markPaint)
        canvas.drawCircle(
            cx,
            cy,
            size * 0.035f,
            Paint(Paint.ANTI_ALIAS_FLAG).apply { color = iconForeground; style = Paint.Style.FILL },
        )
        return bitmap
    }

    private fun scheduleCompletion() {
        completionRunnable?.let(handler::removeCallbacks)
        completionRunnable = null
        if (!countDown || endAt <= 0L) return
        val delay = endAt - System.currentTimeMillis()
        if (delay <= 0L) {
            postCompletionNotification()
            stopSelf()
            return
        }
        val runnable = Runnable {
            stopTicker()
            postCompletionNotification()
            stopForeground(STOP_FOREGROUND_REMOVE)
            stopSelf()
        }
        completionRunnable = runnable
        handler.postDelayed(runnable, delay)
    }

    private fun postCompletionNotification() {
        ensureChannel()
        val open = PendingIntent.getActivity(
            this,
            1,
            Intent(this, MainActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
                putExtra(EXTRA_OPEN_TIMER, true)
            },
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
        val phase = currentTitle.substringBefore(" · ").ifBlank { "Focus" }
        val notification = NotificationCompat.Builder(this, COMPLETE_CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_kairos)
            .setLargeIcon(themedNotificationIcon(1f))
            .setColor(accentColor)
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
        if (manager.getNotificationChannel(COMPLETE_CHANNEL) == null) {
            manager.createNotificationChannel(
                NotificationChannel(COMPLETE_CHANNEL, "Focus completion", NotificationManager.IMPORTANCE_HIGH).apply {
                    description = "Alerts when a Pomodoro focus or break ends"
                    setShowBadge(true)
                },
            )
        }
    }

    companion object {
        private const val CHANNEL = "kairos_focus"
        private const val REMINDER_CHANNEL = "kairos_reminder"
        private const val COMPLETE_CHANNEL = "kairos_focus_complete"
        private const val NOTIFICATION_ID = 41
        private const val COMPLETE_NOTIFICATION_ID = 42
        private const val REMINDER_NOTIFICATION_ID = 43
        const val EXTRA_OPEN_TIMER = "open_timer"
        const val ACTION_PAUSE_TIMER = "live.kairos.android.action.PAUSE_TIMER"
        const val ACTION_RESUME_TIMER = "live.kairos.android.action.RESUME_TIMER"
        const val ACTION_STOP_TIMER = "live.kairos.android.action.STOP_TIMER"
        private const val EXTRA_TITLE = "title"
        private const val EXTRA_ELAPSED = "elapsed"
        private const val EXTRA_END_AT = "end_at"
        private const val EXTRA_COUNT_DOWN = "count_down"
        private const val EXTRA_COLOR = "color"
        private const val EXTRA_ICON_FOREGROUND = "icon_foreground"
        private const val EXTRA_TOTAL = "total"
        private const val EXTRA_PROJECT = "project"
        private const val EXTRA_REMINDER_ENABLED = "reminder_enabled"
        private const val EXTRA_REMINDER_MINUTES = "reminder_minutes"
        private const val EXTRA_REMINDER_REPEAT = "reminder_repeat"
        private const val EXTRA_SESSION_KEY = "session_key"
        private const val EXTRA_PAUSED = "paused"
        private const val EXTRA_PAUSED_REMAINING = "paused_remaining"
        private val DEFAULT_COLOR = 0xFF5B8CFF.toInt()
        private val DEFAULT_ICON_FOREGROUND = 0xFFFFFFFF.toInt()

        fun start(
            context: Context,
            title: String,
            elapsedSeconds: Long,
            countDown: Boolean,
            endAt: Long?,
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
        ) {
            val intent = Intent(context, FocusService::class.java).apply {
                putExtra(EXTRA_TITLE, title)
                putExtra(EXTRA_PROJECT, projectName ?: title)
                putExtra(EXTRA_ELAPSED, elapsedSeconds)
                putExtra(EXTRA_COUNT_DOWN, countDown)
                putExtra(EXTRA_END_AT, endAt ?: 0L)
                putExtra(EXTRA_COLOR, color)
                putExtra(EXTRA_ICON_FOREGROUND, iconForeground)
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
            context.stopService(Intent(context, FocusService::class.java))
            context.getSystemService(NotificationManager::class.java)?.cancel(REMINDER_NOTIFICATION_ID)
        }
    }
}
