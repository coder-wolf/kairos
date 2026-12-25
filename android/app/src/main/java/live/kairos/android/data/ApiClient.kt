package live.kairos.android.data

import android.util.Log
import live.kairos.android.BuildConfig
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.HttpUrl.Companion.toHttpUrl
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import java.time.Instant
import java.util.concurrent.TimeUnit

class ApiException(message: String, val status: Int? = null) : Exception(message)

class ApiClient(
    private val token: String? = null,
    private val baseUrl: String = BuildConfig.API_BASE,
) {
    private val json = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
        coerceInputValues = true
        explicitNulls = false
    }
    private val client = OkHttpClient.Builder()
        .connectTimeout(20, TimeUnit.SECONDS)
        .readTimeout(20, TimeUnit.SECONDS)
        .build()
    private val mediaType = "application/json; charset=utf-8".toMediaType()

    private fun url(path: String, query: Map<String, String> = emptyMap()) =
        (baseUrl.trimEnd('/') + "/" + path.trimStart('/')).toHttpUrl().newBuilder().apply {
            query.forEach { (key, value) -> addQueryParameter(key, value) }
        }.build()

    private suspend fun request(
        method: String,
        path: String,
        query: Map<String, String> = emptyMap(),
        body: String? = null,
    ): String {
        val requestBody = when {
            body != null -> body.toRequestBody(mediaType)
            method == "POST" || method == "PATCH" || method == "PUT" -> ByteArray(0).toRequestBody(mediaType)
            else -> null
        }
        val request = Request.Builder()
            .url(url(path, query))
            .header("Accept", "application/json")
            .apply {
                if (!token.isNullOrBlank()) header("Authorization", "Bearer $token")
                method(method, requestBody)
            }
            .build()
        return withContext(Dispatchers.IO) {
            client.newCall(request).execute().use { response ->
                val text = response.body?.string().orEmpty()
                if (!response.isSuccessful) {
                    val message = runCatching { json.decodeFromString<ErrorResponse>(text).error }.getOrNull()
                    Log.e("Kairos", "API ${request.method} ${request.url} -> ${response.code}: $text")
                    throw ApiException(message ?: "Kairos returned ${response.code}.", response.code)
                }
                text
            }
        }
    }

    private inline fun <reified T> decode(text: String): T = json.decodeFromString<T>(text)

    suspend fun me(): MeResponse = decode(request("GET", "api/desktop/v1/me"))
    suspend fun items(): ItemsResponse = decode(request("GET", "api/desktop/v1/items"))

    suspend fun createItem(name: String, parentId: String?, color: String?, description: String?): ItemDto =
        decode<ItemResponse>(
            request(
                "POST",
                "api/desktop/v1/items",
                body = json.encodeToString(CreateItemRequest(name, parentId, color, description)),
            ),
        ).item

    suspend fun updateItem(
        id: String,
        name: String,
        parentId: String?,
        color: String?,
        description: String?,
    ): ItemDto =
        decode<ItemResponse>(
            request(
                "PATCH",
                "api/desktop/v1/items/$id",
                body = json.encodeToString(UpdateItemRequest(name, parentId, color, description)),
            ),
        ).item

    suspend fun archiveItem(id: String): ItemDto =
        decode<ItemResponse>(request("POST", "api/desktop/v1/items/$id/archive")).item

    suspend fun restoreItem(id: String): ItemDto =
        decode<ItemResponse>(request("POST", "api/desktop/v1/items/$id/restore")).item
    suspend fun timer(): TimerResponse = decode(request("GET", "api/desktop/v1/timer"))

    suspend fun updatePreferences(enabled: Boolean, minutes: Int, repeatMinutes: Int) {
        val body = buildJsonObject {
            put("timerReminderEnabled", enabled)
            put("timerReminderMinutes", minutes)
            put("timerReminderRepeatMinutes", repeatMinutes)
        }.toString()
        request("PATCH", "api/desktop/v1/preferences", body = body)
    }

    suspend fun updateTimezone(zone: String) {
        val body = buildJsonObject { put("timezone", zone) }.toString()
        request("PATCH", "api/desktop/v1/preferences", body = body)
    }

    suspend fun startTimer(
        itemId: String?,
        description: String,
        elapsedSeconds: Long = 0,
        billable: Boolean? = null,
    ): TimerResponse =
        decode(
            request(
                "POST",
                "api/desktop/v1/timer/start",
                body = buildJsonObject {
                    put("itemId", itemId)
                    put("description", description)
                    if (elapsedSeconds > 0) put("elapsedSeconds", elapsedSeconds)
                    if (billable != null) put("billable", billable)
                }.toString(),
            ),
        )

    suspend fun pauseTimer(): TimerResponse = decode(request("POST", "api/desktop/v1/timer/pause"))
    suspend fun resumeTimer(): TimerResponse = decode(request("POST", "api/desktop/v1/timer/resume"))
    suspend fun stopTimer(): TimerResponse = decode(request("POST", "api/desktop/v1/timer/stop"))

    suspend fun updateTimer(
        itemId: String? = null,
        description: String? = null,
        billable: Boolean? = null,
    ): TimerResponse {
        val body = buildJsonObject {
            if (itemId != null) put("itemId", itemId)
            if (description != null) put("description", description)
            if (billable != null) put("billable", billable)
        }.toString()
        return decode(request("PATCH", "api/desktop/v1/timer", body = body))
    }

    suspend fun updateElapsed(seconds: Long): TimerResponse {
        val body = buildJsonObject { put("elapsedSeconds", seconds) }.toString()
        return decode(request("PATCH", "api/desktop/v1/timer", body = body))
    }

    suspend fun sessions(from: Instant, to: Instant): SessionsResponse =
        decode(
            request(
                "GET",
                "api/desktop/v1/sessions",
                query = mapOf("from" to from.toString(), "to" to to.toString()),
            ),
        )

    suspend fun createSession(
        itemId: String?,
        start: Instant,
        end: Instant,
        description: String,
        billable: Boolean? = null,
    ): SimpleOk {
        val body = json.encodeToString(
            SessionRequest(itemId, start.toString(), end.toString(), description, billable),
        )
        return decode(request("POST", "api/desktop/v1/sessions", body = body))
    }

    suspend fun updateSession(
        id: String,
        itemId: String?,
        start: Instant,
        end: Instant,
        description: String,
        billable: Boolean? = null,
    ): SimpleOk {
        val body = json.encodeToString(
            SessionRequest(itemId, start.toString(), end.toString(), description, billable),
        )
        return decode(request("PATCH", "api/desktop/v1/sessions/$id", body = body))
    }

    suspend fun deleteSession(id: String): SimpleOk = decode(request("DELETE", "api/desktop/v1/sessions/$id"))

    suspend fun savePomodoro(itemId: String?, start: Instant, end: Instant, description: String): SimpleOk {
        val body = json.encodeToString(PomodoroRequest(itemId, start.toString(), end.toString(), description))
        return decode(request("POST", "api/desktop/v1/pomodoro/sessions", body = body))
    }

    suspend fun goals(month: String): GoalsResponse =
        decode(request("GET", "api/mobile/v1/goals", query = mapOf("month" to month)))

    suspend fun createGoal(request: CreateGoalRequest): GoalMutationResponse =
        decode(request("POST", "api/mobile/v1/goals", body = json.encodeToString(request)))

    suspend fun updateGoal(id: String, body: String): GoalMutationResponse =
        decode(request("PATCH", "api/mobile/v1/goals/$id", body = body))

    suspend fun updateGoal(id: String, request: CreateGoalRequest): GoalMutationResponse =
        decode(request("PATCH", "api/mobile/v1/goals/$id", body = json.encodeToString(request)))

    suspend fun deleteGoal(id: String): SimpleOk = decode(request("DELETE", "api/mobile/v1/goals/$id"))

    suspend fun revokeDevice() {
        request("POST", "api/desktop/v1/devices/revoke")
    }

    suspend fun deleteAccount(): SimpleOk = decode(request("DELETE", "api/desktop/v1/account"))

    suspend fun verifyPlayPurchase(purchaseToken: String, productId: String): PlayVerifyResponse =
        decode(
            request(
                "POST",
                "api/desktop/v1/billing/verify-play",
                body = buildJsonObject {
                    put("purchaseToken", purchaseToken)
                    put("productId", productId)
                }.toString(),
            ),
        )

    companion object {
        suspend fun exchangeHandoff(code: String, verifier: String): ExchangeResponse {
            val client = ApiClient(null)
            val body = client.json.encodeToString(ExchangeRequest(code, verifier))
            return client.decode(client.request("POST", "api/desktop/v1/handoff/exchange", body = body))
        }
    }
}
