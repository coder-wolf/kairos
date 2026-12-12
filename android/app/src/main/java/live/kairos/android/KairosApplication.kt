package live.kairos.android

import android.app.Application
import live.kairos.android.data.AppStore
import live.kairos.android.data.AuthManager
import live.kairos.android.data.SecureStore

class KairosApplication : Application() {
    lateinit var container: AppContainer
        private set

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
