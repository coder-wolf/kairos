package live.kairos.android.data

import android.content.Context
import android.net.Uri
import androidx.browser.customtabs.CustomTabsIntent
import live.kairos.android.BuildConfig
import java.security.MessageDigest
import java.security.SecureRandom
import java.util.Base64

class AuthManager(
    private val store: SecureStore,
    private val baseUrl: String = BuildConfig.API_BASE,
) {
    fun start(context: Context): Result<Unit> = runCatching {
        val verifier = randomUrlSafe(48)
        val challenge = sha256UrlSafe(verifier)
        val state = randomUrlSafe(24)
        store.put(SecureStore.PENDING_VERIFIER, verifier)
        store.put(SecureStore.PENDING_STATE, state)
        val device = "Kairos for ${android.os.Build.MANUFACTURER} ${android.os.Build.MODEL}".trim()
        val uri = Uri.parse("${baseUrl.trimEnd('/')}/desktop/connect").buildUpon()
            .appendQueryParameter("challenge", challenge)
            .appendQueryParameter("device", device)
            .appendQueryParameter("state", state)
            .appendQueryParameter("redirect", "kairos://auth/callback")
            .appendQueryParameter("platform", "mobile")
            .build()
        val intent = CustomTabsIntent.Builder()
            .setShowTitle(true)
            .setUrlBarHidingEnabled(true)
            .build()
        intent.launchUrl(context, uri)
    }

    suspend fun handleCallback(uri: Uri): ExchangeResponse {
        val verifier = store.get(SecureStore.PENDING_VERIFIER)
            ?: throw AuthException("This sign-in request expired. Start again.")
        val expectedState = store.get(SecureStore.PENDING_STATE)
            ?: throw AuthException("This sign-in request expired. Start again.")
        val state = uri.getQueryParameter("state")
        if (state != expectedState) {
            throw AuthException("The sign-in response did not match this app.")
        }
        val error = uri.getQueryParameter("error")
        if (!error.isNullOrBlank()) {
            throw AuthException("Kairos could not connect this phone.")
        }
        val code = uri.getQueryParameter("code")
        if (code.isNullOrBlank()) {
            throw AuthException("The sign-in response was incomplete.")
        }
        val result = ApiClient.exchangeHandoff(code, verifier)
        if (result.token.isBlank()) {
            throw AuthException("Kairos did not return a device token.")
        }
        store.put(SecureStore.TOKEN, result.token)
        store.remove(SecureStore.PENDING_VERIFIER)
        store.remove(SecureStore.PENDING_STATE)
        return result
    }

    fun hasPendingAuth(): Boolean = store.get(SecureStore.PENDING_VERIFIER) != null

    fun token(): String? = store.get(SecureStore.TOKEN)

    fun clearToken() {
        store.remove(SecureStore.TOKEN)
        store.remove(SecureStore.PENDING_VERIFIER)
        store.remove(SecureStore.PENDING_STATE)
    }

    private fun randomUrlSafe(bytes: Int): String {
        val buffer = ByteArray(bytes)
        SecureRandom().nextBytes(buffer)
        return Base64.getUrlEncoder().withoutPadding().encodeToString(buffer)
    }

    private fun sha256UrlSafe(value: String): String {
        val digest = MessageDigest.getInstance("SHA-256").digest(value.toByteArray(Charsets.UTF_8))
        return Base64.getUrlEncoder().withoutPadding().encodeToString(digest)
    }
}

class AuthException(message: String) : Exception(message)
