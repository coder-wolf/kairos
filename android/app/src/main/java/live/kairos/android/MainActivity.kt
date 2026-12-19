package live.kairos.android

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.ui.Modifier
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import live.kairos.android.service.FocusService
import live.kairos.android.ui.AppTab
import live.kairos.android.ui.AppViewModel
import live.kairos.android.ui.KairosRoot
import live.kairos.android.ui.theme.KairosColors
import live.kairos.android.ui.theme.KairosTheme

class MainActivity : ComponentActivity() {
    private val viewModel: AppViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        if (BuildConfig.DEBUG) {
            intent.getStringExtra("devToken")?.takeIf { it.isNotBlank() }?.let { token ->
                (application as KairosApplication).container.secureStore.put(live.kairos.android.data.SecureStore.TOKEN, token)
            }
        }
        enableEdgeToEdge()
        setContent {
            KairosTheme {
                Surface(modifier = Modifier.fillMaxSize(), color = KairosColors.Bg) {
                    KairosRoot(
                        viewModel = viewModel,
                        onSignIn = { viewModel.signIn(this) },
                        onOpenWeb = { path ->
                            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://kairos-app.live$path")))
                        },
                    )
                }
            }
        }
        handleIntent(intent)
        requestNotificationPermission()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleIntent(intent)
    }

    private fun handleIntent(intent: Intent?) {
        if (intent == null) return
        if (intent.getBooleanExtra(FocusService.EXTRA_OPEN_TIMER, false)) {
            intent.removeExtra(FocusService.EXTRA_OPEN_TIMER)
            viewModel.selectTab(AppTab.TIMER)
        }
        if (intent.getBooleanExtra(FocusService.EXTRA_PAUSE_TIMER, false)) {
            intent.removeExtra(FocusService.EXTRA_PAUSE_TIMER)
            viewModel.selectTab(AppTab.TIMER)
            viewModel.pauseActiveFocus()
        }
        if (intent.getBooleanExtra(FocusService.EXTRA_STOP_TIMER, false)) {
            intent.removeExtra(FocusService.EXTRA_STOP_TIMER)
            viewModel.selectTab(AppTab.TIMER)
            viewModel.stopActiveFocus()
        }
        val data = intent.data ?: return
        if (data.scheme == "kairos" && data.host == "auth") {
            viewModel.handleAuthUri(data)
        }
    }

    private fun requestNotificationPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.POST_NOTIFICATIONS), 11)
            }
        }
    }
}
