package live.kairos.android.service

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.SystemClock
import androidx.core.app.NotificationCompat
import live.kairos.android.MainActivity
import live.kairos.android.R
import live.kairos.android.data.ApiClient
import live.kairos.android.data.ApiException
import live.kairos.android.data.AppStore
import live.kairos.android.data.SecureStore
import live.kairos.android.data.TimerDto

/**
 * Background listener for a timer that was started on another Kairos client.
 * While signed in, an AlarmManager tick checks the server timer and posts a
 * notification even when the app process is cold or the activity is closed.
 */
object RemoteTimerWatch {
    private const val ALARM_REQUEST_CODE = 9300
    private const val NOTIFICATION_REQUEST_CODE = 9301
    private const val PAUSE_REQUEST_CODE = 9302
    private const val RESUME_REQUEST_CODE = 9303
    private const val STOP_REQUEST_CODE = 9304
    private const val CHANNEL_ID = "kairos_remote_timer"
    private const val NOTIFICATION_ID = 45
    // While a remote timer is actually active, refresh slowly so the
    // serverless database can suspend between checks. When idle, only a
    // long standby check runs.
    private const val ACTIVE_POLL_INTERVAL_MS = 15 * 60_000L
    private const val STANDBY_POLL_INTERVAL_MS = 12 * 60 * 60_000L
    private const val ACCENT = 0xFF5B8CFF.toInt()

    const val ACTION_CHECK = "live.kairos.android.action.REMOTE_TIMER_CHECK"
    const val ACTION_PAUSE = "live.kairos.android.action.REMOTE_TIMER_PAUSE"
    const val ACTION_RESUME = "live.kairos.android.action.REMOTE_TIMER_RESUME"
    const val ACTION_STOP = "live.kairos.android.action.REMOTE_TIMER_STOP"

    fun scheduleStandby(context: Context) {
        schedule(context, STANDBY_POLL_INTERVAL_MS)
    }

    fun scheduleActive(context: Context) {
        schedule(context, ACTIVE_POLL_INTERVAL_MS)
    }

    private fun schedule(context: Context, delayMs: Long) {
        val appContext = context.applicationContext
        val token = SecureStore(appContext).get(SecureStore.TOKEN)
        if (token.isNullOrBlank()) {
            cancel(appContext)
            return
        }
        val alarmManager = appContext.getSystemService(AlarmManager::class.java) ?: return
        val pendingIntent = checkPendingIntent(appContext)
        val triggerAt = SystemClock.elapsedRealtime() + delayMs.coerceAtLeast(1_000L)
        runCatching {
            alarmManager.setAndAllowWhileIdle(
                AlarmManager.ELAPSED_REALTIME_WAKEUP,
                triggerAt,
                pendingIntent,
            )
        }
    }

    fun cancel(context: Context) {
        val appContext = context.applicationContext
        val alarmManager = appContext.getSystemService(AlarmManager::class.java)
        val pendingIntent = checkPendingIntent(appContext)
        runCatching { alarmManager?.cancel(pendingIntent) }
        pendingIntent.cancel()
        cancelNotification(appContext)
    }

    private fun hasLocalFocus(context: Context): Boolean {
        if (FocusService.hasSavedSession(context)) return true
        val store = AppStore(context)
        val local = store.readLocalFocus() ?: return false
        if (local.timer != null || local.pomodoro.engaged) return true
        if (local.timerPending || store.readPendingSessions().isNotEmpty()) return true
        return false
    }

    suspend fun refreshNotification(context: Context): Boolean {
        val appContext = context.applicationContext
        val token = SecureStore(appContext).get(SecureStore.TOKEN)
        if (token.isNullOrBlank() || hasLocalFocus(appContext)) {
            cancelNotification(appContext)
            return false
        }
        val timer = try {
            ApiClient(token).timer().timer
        } catch (error: ApiException) {
            if (error.status == 401) cancelNotification(appContext)
            return false
        } catch (_: Exception) {
            return false
        }
        if (timer == null) {
            cancelNotification(appContext)
            return false
        }
        postNotification(appContext, timer)
        return timer.isRunning
    }

    suspend fun performAction(context: Context, action: String): Boolean {
        val appContext = context.applicationContext
        val token = SecureStore(appContext).get(SecureStore.TOKEN)
        if (token.isNullOrBlank()) {
            cancelNotification(appContext)
            return false
        }
        val client = ApiClient(token)
        val timer = try {
            when (action) {
                ACTION_PAUSE -> client.pauseTimer().timer
                ACTION_RESUME -> client.resumeTimer().timer
                ACTION_STOP -> {
                    client.stopTimer()
                    null
                }
                else -> return false
            }
        } catch (error: ApiException) {
            if (error.status == 401) cancelNotification(appContext)
            return false
        } catch (_: Exception) {
            return false
        }
        if (timer == null) {
            cancelNotification(appContext)
            return false
        }
        postNotification(appContext, timer)
        return timer.isRunning
    }

    private fun postNotification(context: Context, timer: TimerDto) {
        val manager = context.getSystemService(NotificationManager::class.java) ?: return
        ensureChannel(manager)
        val running = timer.isRunning
        val project = timer.itemName.ifBlank { "No project" }
        val billableSuffix = if (timer.billable) " · Billable" else ""
        val elapsed = formatElapsed(timer.elapsedSeconds.coerceAtLeast(0L))
        val status = when {
            running -> "Running on another device$billableSuffix"
            else -> "Paused on another device · $elapsed$billableSuffix"
        }
        val contentIntent = PendingIntent.getActivity(
            context,
            NOTIFICATION_REQUEST_CODE,
            Intent(context, MainActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
                putExtra(FocusService.EXTRA_OPEN_TIMER, true)
            },
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
        val builder = NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_kairos)
            .setColor(ACCENT)
            .setContentTitle(if (running) project else "$project · Paused")
            .setContentText(status)
            .setSubText(timer.description?.takeIf { it.isNotBlank() })
            .setContentIntent(contentIntent)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setSilent(true)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setCategory(NotificationCompat.CATEGORY_STOPWATCH)
            .setPriority(NotificationCompat.PRIORITY_LOW)
        if (running) {
            val elapsedMs = timer.elapsedSeconds.coerceAtLeast(0L) * 1000L
            builder
                .setUsesChronometer(true)
                .setWhen(System.currentTimeMillis() - elapsedMs)
                .setShowWhen(true)
        } else {
            builder
                .setUsesChronometer(false)
                .setShowWhen(false)
        }
        if (running) {
            builder.addAction(
                NotificationCompat.Action(
                    R.drawable.ic_notification_pause,
                    "Pause",
                    actionIntent(context, ACTION_PAUSE, PAUSE_REQUEST_CODE),
                ),
            )
        } else {
            builder.addAction(
                NotificationCompat.Action(
                    R.drawable.ic_notification_resume,
                    "Resume",
                    actionIntent(context, ACTION_RESUME, RESUME_REQUEST_CODE),
                ),
            )
        }
        builder.addAction(
            NotificationCompat.Action(
                R.drawable.ic_notification_stop,
                "Stop",
                actionIntent(context, ACTION_STOP, STOP_REQUEST_CODE),
            ),
        )
        runCatching { manager.notify(NOTIFICATION_ID, builder.build()) }
    }

    fun cancelNotification(context: Context) {
        context.applicationContext
            .getSystemService(NotificationManager::class.java)
            ?.cancel(NOTIFICATION_ID)
    }

    private fun actionIntent(context: Context, action: String, requestCode: Int): PendingIntent =
        PendingIntent.getBroadcast(
            context,
            requestCode,
            Intent(context, RemoteTimerReceiver::class.java).setAction(action),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )

    private fun checkPendingIntent(context: Context): PendingIntent =
        PendingIntent.getBroadcast(
            context,
            ALARM_REQUEST_CODE,
            Intent(context, RemoteTimerReceiver::class.java).setAction(ACTION_CHECK),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )

    private fun ensureChannel(manager: NotificationManager) {
        if (manager.getNotificationChannel(CHANNEL_ID) != null) return
        manager.createNotificationChannel(
            NotificationChannel(CHANNEL_ID, "Timer on another device", NotificationManager.IMPORTANCE_LOW).apply {
                description = "Shows a Kairos timer running on your other devices"
                setShowBadge(false)
            },
        )
    }

    private fun formatElapsed(seconds: Long): String {
        val hours = seconds / 3600
        val minutes = (seconds % 3600) / 60
        val secs = seconds % 60
        return if (hours > 0) {
            "%d:%02d:%02d".format(hours, minutes, secs)
        } else {
            "%02d:%02d".format(minutes, secs)
        }
    }
}
