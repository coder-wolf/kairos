package live.kairos.android.service

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/** Restores a running timer notification after reboot or app update. */
class FocusBootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        val action = intent?.action ?: return
        if (action !in RESTORE_ACTIONS) return
        RemoteTimerWatch.schedule(context, 15_000L)
        if (!FocusService.hasSavedSession(context)) return
        FocusService.heartbeat(context)
        FocusService.scheduleWatchdog(context, 15_000L)
    }

    companion object {
        private val RESTORE_ACTIONS = setOf(
            Intent.ACTION_BOOT_COMPLETED,
            Intent.ACTION_MY_PACKAGE_REPLACED,
            "android.intent.action.QUICKBOOT_POWERON",
        )
    }
}
