package live.kairos.android

import android.app.Application
import live.kairos.android.data.AppStore
import live.kairos.android.data.AuthManager
import live.kairos.android.data.SecureStore
import live.kairos.android.ui.AppViewModel

class KairosApplication : Application() {
    lateinit var container: AppContainer
        private set

    /** Shared across the activity, foreground service, and notification actions. */
    val appViewModel: AppViewModel by lazy { AppViewModel(this) }

    override fun onCreate() {
        super.onCreate()
        container = AppContainer(this)
    }
}

class AppContainer(application: Application) {
    val secureStore = SecureStore(application)
    val store = AppStore(application)
    val authManager = AuthManager(secureStore)
}
