package live.kairos.android.service

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import live.kairos.android.KairosApplication

/** Handles notification Pause/Stop actions without bringing the app to the foreground. */
class FocusActionReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val app = context.applicationContext as KairosApplication
        when (intent.action) {
            FocusService.ACTION_PAUSE_TIMER -> app.appViewModel.pauseActiveFocus()
            FocusService.ACTION_RESUME_TIMER -> app.appViewModel.resumeActiveFocus()
            FocusService.ACTION_STOP_TIMER -> app.appViewModel.stopActiveFocus()
        }
    }
}
