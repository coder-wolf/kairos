package live.kairos.android.service

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch

/** Handles background remote-timer polling and notification actions. */
class RemoteTimerReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        val action = intent?.action ?: return
        val appContext = context.applicationContext
        val pending = goAsync()
        CoroutineScope(SupervisorJob() + Dispatchers.IO).launch {
            try {
                when (action) {
                    RemoteTimerWatch.ACTION_CHECK -> {
                        RemoteTimerWatch.refreshNotification(appContext)
                        RemoteTimerWatch.schedule(appContext)
                    }
                    RemoteTimerWatch.ACTION_PAUSE,
                    RemoteTimerWatch.ACTION_RESUME,
                    RemoteTimerWatch.ACTION_STOP -> {
                        RemoteTimerWatch.performAction(appContext, action)
                        RemoteTimerWatch.schedule(appContext)
                    }
                }
            } finally {
                pending.finish()
            }
        }
    }
}
