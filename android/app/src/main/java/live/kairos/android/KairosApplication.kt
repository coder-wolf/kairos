package live.kairos.android

import android.app.Activity
import android.app.Application
import android.os.Bundle
import live.kairos.android.data.AppStore
import live.kairos.android.data.AuthManager
import live.kairos.android.data.SecureStore
import live.kairos.android.ui.AppViewModel

class KairosApplication : Application() {
    lateinit var container: AppContainer
        private set

    /** Shared across the activity, foreground service, and notification actions. */
    val appViewModel: AppViewModel by lazy { AppViewModel(this) }

    var isForeground: Boolean = false
        private set
    private var startedActivities = 0

    override fun onCreate() {
        super.onCreate()
        container = AppContainer(this)
        registerActivityLifecycleCallbacks(object : ActivityLifecycleCallbacks {
            override fun onActivityStarted(activity: Activity) {
                startedActivities += 1
                isForeground = true
            }

            override fun onActivityStopped(activity: Activity) {
                startedActivities = (startedActivities - 1).coerceAtLeast(0)
                isForeground = startedActivities > 0
            }

            override fun onActivityCreated(activity: Activity, savedInstanceState: Bundle?) = Unit
            override fun onActivityResumed(activity: Activity) = Unit
            override fun onActivityPaused(activity: Activity) = Unit
            override fun onActivitySaveInstanceState(activity: Activity, outState: Bundle) = Unit
            override fun onActivityDestroyed(activity: Activity) = Unit
        })
    }
}

class AppContainer(application: Application) {
    val secureStore = SecureStore(application)
    val store = AppStore(application)
    val authManager = AuthManager(secureStore)
}
