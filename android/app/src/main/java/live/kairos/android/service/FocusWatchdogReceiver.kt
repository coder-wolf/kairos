package live.kairos.android.service

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/**
 * Periodic AlarmManager heartbeat for the foreground focus service.
 * If the OS froze or killed the service while the app was hibernating, this
 * wakes it from the persisted session snapshot and refreshes the notification.
 */
class FocusWatchdogReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        if (intent?.action != ACTION_WATCHDOG) return
        if (!FocusService.hasSavedSession(context)) return
        FocusService.heartbeat(context)
        FocusService.scheduleWatchdog(context, 60_000L)
    }

    companion object {
        const val ACTION_WATCHDOG = "live.kairos.android.action.FOCUS_WATCHDOG"
    }
}
