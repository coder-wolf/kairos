package live.kairos.android.ui

import android.app.Activity
import android.app.Application
import android.content.Context
import android.util.Log
import androidx.compose.ui.graphics.toArgb
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.android.billingclient.api.BillingClient
import com.android.billingclient.api.Purchase
import live.kairos.android.KairosApplication
import live.kairos.android.data.*
import live.kairos.android.service.FocusService
import live.kairos.android.service.RemoteTimerWatch
import live.kairos.android.ui.theme.TimerThemeCatalog
import kotlinx.coroutines.Job
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId
import kotlin.math.abs

private const val THEME_TRIAL_DURATION_MS = 10 * 60 * 1000L
private const val MESSAGE_AUTO_CLEAR_MS = 1_250L

enum class AppTab { TIMER, CALENDAR, GOALS, STATS, PROJECTS, YOU }

data class UiState(
    val initialized: Boolean = false,
    val signedIn: Boolean = false,
    val loading: Boolean = false,
    val signingIn: Boolean = false,
    val deletingAccount: Boolean = false,
    val showPaywall: Boolean = false,
    val paywallLoading: Boolean = false,
    val paywallProducts: List<PlayProduct> = emptyList(),
    val purchasing: Boolean = false,
    val offline: Boolean = false,
    val me: MeResponse? = null,
    val items: List<ItemDto> = emptyList(),
    val projects: List<ProjectOption> = emptyList(),
    val timer: ActiveTimer? = null,
    val todaySessions: List<SessionDto> = emptyList(),
    val calendarSessions: List<SessionDto> = emptyList(),
    val statsSessions: List<SessionDto> = emptyList(),
    val statsLoading: Boolean = false,
    val projectsLoading: Boolean = false,
    val goals: List<GoalDto> = emptyList(),
    val goalsMonth: String = "",
    val goalsLoading: Boolean = false,
    val selectedDate: LocalDate = LocalDate.now(),
    val tab: AppTab = AppTab.TIMER,
    val selectedGoalId: String? = null,
    val selectedProjectId: String = "",
    val note: String = "",
    val pomodoro: PomodoroState = PomodoroState(),
    val message: String? = null,
    val lastSynced: Long? = null,
    val now: Long = System.currentTimeMillis(),
    val pendingCount: Int = 0,
    val timerMode: FocusMode = FocusMode.STOPWATCH,
    val timerThemeId: String = "classic",
    val timerAccentHex: String = "#5B8CFF",
    val habitStreaksExpanded: Boolean = false,
    /** Free preview of a Pro theme; reverts to Classic colored when it expires. */
    val themeTrialThemeId: String? = null,
    val themeTrialEndsAt: Long? = null,
    /** Head start dialled in before the timer is started. */
    val pendingElapsedSeconds: Long = 0,
    /** Billable choice before a timer starts; active timers keep their own snapshot. */
    val pendingBillable: Boolean? = null,
) {
    val zone: ZoneId get() = zoneOf(me?.user)
    val isPro: Boolean get() = me?.plan?.isPro == true
    val themeTrialRemainingMs: Long get() = ((themeTrialEndsAt ?: 0L) - now).coerceAtLeast(0L)
    val isThemeTrialActive: Boolean
        get() = themeTrialThemeId != null && themeTrialEndsAt != null && themeTrialEndsAt > now
    val initials: String get() = live.kairos.android.data.initials(me?.user?.name ?: "Kairos")
    val planLabel: String get() = if (isPro) "Pro" else "Free"
    val workspaceName: String get() = me?.workspace?.name ?: "Workspace"
    val selectedProject: ProjectOption? get() = projects.firstOrNull { it.item.id == selectedProjectId }
    val selectedPomodoroProject: ProjectOption? get() = projects.firstOrNull { it.item.id == pomodoro.projectId }
    val timerElapsed: Long get() = timer?.elapsedSeconds(now) ?: 0
    /** What the dial shows: live elapsed, or the head start set before pressing start. */
    val dialElapsed: Long get() = timer?.elapsedSeconds(now) ?: pendingElapsedSeconds
    val timerStatus: String get() = when {
        offline -> when {
            timer == null -> "Offline"
            timer.running -> "Offline · Live"
            else -> "Offline · Paused"
        }
        pomodoro.engaged && pomodoro.running -> if (pomodoro.phase == PomodoroPhase.FOCUS) "Focus" else "Break"
        pomodoro.engaged -> "Paused"
        timer == null -> "Ready"
        timer.running -> "Live"
        else -> "Paused"
    }
    val today: LocalDate get() = todayIn(zone)
    val todaySeconds: Long get() {
        var total = todaySessions.sumOf { it.durationSeconds }
        val active = timer
        if (active != null) total += active.elapsedSeconds(now)
        if (pomodoro.engaged && pomodoro.phase == PomodoroPhase.FOCUS) total += pomodoro.elapsedSeconds(now)
        return total
    }
    val todayCount: Int get() =
        todaySessions.size + (if (timer != null) 1 else 0) +
            (if (pomodoro.engaged && pomodoro.phase == PomodoroPhase.FOCUS) 1 else 0)
    val hasFocus: Boolean get() = timer != null || pomodoro.engaged
    val selectedGoal: GoalDto? get() = goals.firstOrNull { it.id == selectedGoalId }
    val billable: Boolean
        get() = timer?.billable ?: pendingBillable ?: effectiveItemBillable(items, selectedProjectId)
}

class AppViewModel(application: Application) : AndroidViewModel(application) {
    private val container = (application as KairosApplication).container
    private val store = container.store
    private val auth = container.authManager
    private val secure = container.secureStore
    private val context: Context = application.applicationContext

    private val bootThemeTrial: Pair<String, Long>? = store.themeTrial()?.let { (themeId, endsAt) ->
        when {
            !TimerThemeCatalog.isStyled(themeId) -> {
                store.clearThemeTrial()
                null
            }
            endsAt > System.currentTimeMillis() -> themeId to endsAt
            else -> {
                store.clearThemeTrial()
                store.saveTimerTheme(TimerThemeCatalog.CLASSIC_ID)
                null
            }
        }
    }

    private val bootTimerTheme: String = store.timerTheme().let { themeId ->
        if (themeId == TimerThemeCatalog.CLASSIC_ID || TimerThemeCatalog.isStyled(themeId)) {
            themeId
        } else {
            // Migrate away from a theme removed from the catalog.
            store.saveTimerTheme(TimerThemeCatalog.CLASSIC_ID)
            TimerThemeCatalog.CLASSIC_ID
        }
    }

    private val _state = MutableStateFlow(
        UiState(
            timerThemeId = bootThemeTrial?.first ?: bootTimerTheme,
            timerAccentHex = store.timerAccentColor(),
            habitStreaksExpanded = store.habitStreaksExpanded(),
            themeTrialThemeId = bootThemeTrial?.first,
            themeTrialEndsAt = bootThemeTrial?.second,
            pomodoro = PomodoroState(
                focusMinutes = store.focusMinutes(),
                shortBreakMinutes = store.shortBreakMinutes(),
                longBreakMinutes = store.longBreakMinutes(),
                rounds = store.rounds(),
                phaseTotalSeconds = store.focusMinutes() * 60,
                remainingSeconds = store.focusMinutes() * 60,
            ),
        ),
    )
    val state: StateFlow<UiState> = _state.asStateFlow()

    private var api: ApiClient? = null
    private val billing = PlayBillingManager(context)
    private var ticker: Job? = null
    private var timerSyncJob: Job? = null
    private var messageJob: Job? = null
    private var statsJob: Job? = null
    private var calendarJob: Job? = null
    private var timerMutation = 0
    private var timerCallInFlight: Int = 0
    private var noteSaveJob: Job? = null
    private var elapsedSaveJob: Job? = null
    private var lastDay: LocalDate = LocalDate.now()
    private var baselineTimerId: String? = null
    private var baselineKnown = false
    private var timerPending = false
    private var bootstrapRunning = false
    private var syncFailures = 0
    private var billableSyncJob: Job? = null
    private var billableDesired: Boolean? = null
    private var billableVersion = 0

    init {
        billing.onPurchases = { purchases ->
            viewModelScope.launch { handlePlayPurchases(purchases) }
        }
        restoreLocalFocus()
        val token = auth.token()
        if (!token.isNullOrBlank()) {
            prefillFromCache()
            RemoteTimerWatch.scheduleStandby(context)
        }
        startTicker()
        startTimerSync()
        initialize(token)
    }

    private fun startTicker() {
        ticker = viewModelScope.launch {
            while (isActive) {
                delay(1_000)
                tick()
            }
        }
    }

    private fun startTimerSync() {
        timerSyncJob = viewModelScope.launch {
            while (isActive) {
                delay(30_000)
                if ((getApplication<Application>() as KairosApplication).isForeground) {
                    syncTimerFromServer()
                }
            }
        }
    }

    fun onAppForeground() {
        if (_state.value.loading || api == null) return
        syncTimer()
    }

    private suspend fun syncTimerFromServer() {
        val client = api ?: return
        val snapshot = _state.value
        if (!snapshot.signedIn) return
        if (
            snapshot.loading ||
            timerCallInFlight > 0 ||
            billableSyncJob?.isActive == true ||
            noteSaveJob?.isActive == true ||
            elapsedSaveJob?.isActive == true
        ) {
            return
        }
        if (snapshot.offline || timerPending || store.readPendingSessions().isNotEmpty()) {
            try {
                bootstrap()
            } catch (error: ApiException) {
                if (error.status == 401) {
                    clearSession("This phone was disconnected. Connect it again.")
                } else {
                    markSyncOffline()
                }
            } catch (_: Exception) {
                markSyncOffline()
            }
            return
        }
        val version = timerMutation
        val serverTimer = try {
            client.timer().timer
        } catch (error: ApiException) {
            if (error.status == 401) {
                clearSession("This phone was disconnected. Connect it again.")
            } else if (isRejected(error)) {
                setMessage(error.message ?: "Could not refresh the timer.")
            } else {
                markSyncOffline()
            }
            return
        } catch (_: Exception) {
            markSyncOffline()
            return
        }
        if (version != timerMutation) return
        val current = _state.value
        if (!current.signedIn || current.offline || timerPending || store.readPendingSessions().isNotEmpty()) {
            return
        }
        syncFailures = 0
        markSynced(serverTimer)
        var mapped = serverTimer?.let { toActiveTimer(it) }
        val currentTimer = current.timer
        if (
            mapped != null && currentTimer != null &&
            !mapped.running && !currentTimer.running &&
            mapped.serverId == currentTimer.serverId &&
            abs(mapped.baseElapsedSeconds - currentTimer.baseElapsedSeconds) <= 2
        ) {
            mapped = mapped.copy(
                baseElapsedSeconds = currentTimer.baseElapsedSeconds,
                elapsedRemainderMs = currentTimer.elapsedRemainderMs,
            )
        }
        if (sameActiveTimer(currentTimer, mapped)) return
        val previous = current.timer
        _state.update { state ->
            state.copy(
                timer = mapped,
                selectedProjectId = if (mapped != null) mapped.itemId else state.selectedProjectId,
                note = if (mapped != null) mapped.note else state.note,
                pendingBillable = if (mapped != null) null else state.pendingBillable,
                lastSynced = System.currentTimeMillis(),
            )
        }
        persistFocus()
        persistCache()
        updateService()
        if (previous != null && mapped == null) {
            loadToday()
            loadCalendar()
        }
    }

    private fun markSyncOffline() {
        syncFailures += 1
        if (syncFailures >= 2) {
            _state.update { it.copy(offline = true) }
        }
    }

    private fun sameActiveTimer(a: ActiveTimer?, b: ActiveTimer?): Boolean {
        if (a == null || b == null) return a == null && b == null
        return a.serverId == b.serverId &&
            a.itemId == b.itemId &&
            a.itemName == b.itemName &&
            a.itemColor == b.itemColor &&
            a.running == b.running &&
            a.startedAt == b.startedAt &&
            a.note == b.note &&
            a.isLocal == b.isLocal &&
            a.billable == b.billable &&
            (a.running || a.baseElapsedSeconds == b.baseElapsedSeconds)
    }

    private fun tick() {
        val now = System.currentTimeMillis()
        expireThemeTrialIfNeeded(now)
        val current = _state.value
        val pomodoro = current.pomodoro
        if (pomodoro.engaged && pomodoro.running && pomodoro.remainingNow(now) <= 0) {
            completePomodoroPhase()
            return
        }
        val today = todayIn(current.zone)
        if (today != lastDay) {
            lastDay = today
            if (current.selectedDate == current.today.minusDays(1)) {
                _state.update { it.copy(selectedDate = today) }
                loadCalendar()
                loadToday()
            }
        }
        _state.update { it.copy(now = now) }
    }

    private fun initialize(token: String?) {
        if (token.isNullOrBlank()) {
            _state.update { it.copy(initialized = true) }
            return
        }
        api = ApiClient(token)
        _state.update { it.copy(loading = true) }
        viewModelScope.launch {
            try {
                bootstrap()
                runCatching { handlePlayPurchases(billing.ownedPurchases()) }
            } catch (error: ApiException) {
                Log.e("Kairos", "bootstrap api failed: ${error.status} ${error.message}", error)
                if (error.status == 401) {
                    clearSession("This phone was disconnected. Connect it again.")
                } else {
                    applyCache(error.message ?: "Offline")
                }
            } catch (error: Exception) {
                Log.e("Kairos", "bootstrap failed", error)
                applyCache("Offline — showing the last synced state.")
            } finally {
                _state.update { it.copy(initialized = true, loading = false) }
            }
        }
    }

    /**
     * Mirrors the web's TimezoneSync: the phone's own zone wins, and it is saved
     * back to the profile. Without this the calendar renders and creates entries
     * in a stale profile zone, so tapping "9a" on a phone three hours away from
     * that zone saves 9:00 in the old zone — a wall-clock shift the user cannot
     * see anywhere in the app.
     */
    private suspend fun syncDeviceTimezone(client: ApiClient, me: MeResponse): MeResponse {
        val device = ZoneId.systemDefault()
        if (zoneOf(me.user) == device) return me
        runCatching { client.updateTimezone(device.id) }
            .onFailure { Log.e("Kairos", "timezone sync failed", it) }
        return me.copy(user = me.user.copy(timezone = device.id))
    }

    private suspend fun bootstrap() {
        val client = api ?: return
        if (bootstrapRunning) return
        bootstrapRunning = true
        try {
            val me = syncDeviceTimezone(client, client.me())
            val zone = zoneOf(me.user)
            val today = todayIn(zone)
            val todayStart = instantAt(today, LocalTime.MIDNIGHT, zone)
            val todayEnd = instantAt(today.plusDays(1), LocalTime.MIDNIGHT, zone)
            val weekStartDate = weekStart(today, me.user.weekStartsOn)
            val weekStartInstant = instantAt(weekStartDate, LocalTime.MIDNIGHT, zone)
            val weekEndInstant = instantAt(weekStartDate.plusDays(7), LocalTime.MIDNIGHT, zone)
            val month = today.toString().take(7)

            var items: List<ItemDto> = emptyList()
            var timer: TimerDto? = null
            var weekSessions: List<SessionDto> = emptyList()
            var goals: List<GoalDto> = _state.value.goals
            coroutineScope {
                val itemsDeferred = async { client.items().items }
                val timerDeferred = async { client.timer().timer }
                val weekDeferred = async { client.sessions(weekStartInstant, weekEndInstant).sessions }
                val goalsDeferred = async {
                    runCatching { client.goals(month).goals }.getOrElse { error ->
                        Log.e("Kairos", "goals decode failed", error)
                        _state.value.goals
                    }
                }
                items = itemsDeferred.await()
                timer = timerDeferred.await()
                weekSessions = weekDeferred.await()
                goals = goalsDeferred.await()
            }

            var syncMessage: String? = null
            val hadOfflineWork = timerPending || store.readPendingSessions().isNotEmpty()
            if (hadOfflineWork) {
                val conflict = reconcileOfflineTimer(client)
                timer = client.timer().timer
                weekSessions = client.sessions(weekStartInstant, weekEndInstant).sessions
                syncMessage = if (conflict) {
                    "Back online — resolved timer conflicts with your other devices."
                } else {
                    "Back online — offline timer synced."
                }
            }

            val todaySessions = weekSessions.filter { session ->
                val start = instantOf(session.startTime)
                start >= todayStart && start < todayEnd
            }

            val mappedTimer = timer?.let { toActiveTimer(it) }
            val selectedDate = if (_state.value.signedIn) _state.value.selectedDate else today

            markSynced(timer)

            _state.update {
                it.copy(
                    signedIn = true,
                    offline = false,
                    me = me,
                    items = items,
                    projects = buildProjects(items),
                    timer = mappedTimer,
                    todaySessions = todaySessions,
                    calendarSessions = weekSessions,
                    goals = goals,
                    goalsMonth = month,
                    selectedDate = selectedDate,
                    selectedProjectId = mappedTimer?.itemId ?: it.selectedProjectId,
                    note = mappedTimer?.note ?: it.note,
                    pendingBillable = if (mappedTimer != null) null else it.pendingBillable,
                    lastSynced = System.currentTimeMillis(),
                    message = syncMessage,
                    loading = false,
                    now = System.currentTimeMillis(),
                )
            }
            syncMessage?.let(::scheduleMessageAutoClear)
            syncThemeWithPlan(me.plan?.isPro == true)
            if (_state.value.pomodoro.engaged && mappedTimer != null) {
                setMessage("A timer is running on another device. End the Pomodoro to continue.")
            }
            syncFailures = 0
            persistCache()
            persistFocus()
            if (_state.value.timer != null || _state.value.pomodoro.engaged) {
                updateService()
            } else {
                RemoteTimerWatch.scheduleStandby(context)
            }
        } finally {
            bootstrapRunning = false
        }
    }

    fun refresh() {
        viewModelScope.launch {
            _state.update { it.copy(loading = true) }
            try {
                bootstrap()
            } catch (error: ApiException) {
                if (error.status == 401) clearSession("This phone was disconnected. Connect it again.")
                else {
                    _state.update { it.copy(offline = true) }
                    setMessage(error.message ?: "Could not refresh.")
                }
            } catch (_: Exception) {
                _state.update { it.copy(offline = true) }
                setMessage("Could not refresh. Check your connection.")
            } finally {
                _state.update { it.copy(loading = false) }
            }
        }
    }

    fun signIn(context: Context) {
        _state.update { it.copy(signingIn = true, message = null) }
        auth.start(context).onFailure {
            _state.update { state -> state.copy(signingIn = false) }
            setMessage("Could not open the browser.")
        }
    }

    fun cancelSignIn() {
        _state.update { it.copy(signingIn = false) }
    }

    fun handleAuthUri(uri: android.net.Uri) {
        viewModelScope.launch {
            _state.update { it.copy(signingIn = true, message = null) }
            try {
                val result = auth.handleCallback(uri)
                api = ApiClient(result.token)
                bootstrap()
                _state.update { it.copy(signingIn = false, initialized = true) }
            } catch (error: AuthException) {
                setMessage(error.message ?: "Could not connect this phone.")
                _state.update { it.copy(signingIn = false) }
            } catch (error: ApiException) {
                setMessage(error.message ?: "Could not connect this phone.")
                _state.update { it.copy(signingIn = false) }
            } catch (_: Exception) {
                setMessage("Could not connect this phone. Try again.")
                _state.update { it.copy(signingIn = false) }
            }
        }
    }

    fun signOut() {
        viewModelScope.launch {
            runCatching { api?.revokeDevice() }
            clearSession("Signed out.")
        }
    }

    fun deleteAccount() {
        if (_state.value.deletingAccount) return
        _state.update { it.copy(deletingAccount = true) }
        viewModelScope.launch {
            try {
                (api ?: throw ApiException("You're not signed in.", 401)).deleteAccount()
                clearSession("Your account has been deleted.")
            } catch (error: Exception) {
                _state.update { it.copy(deletingAccount = false) }
                setMessage(error.message ?: "Could not delete your account. Check your connection and try again.")
            }
        }
    }

    fun showProMessage() {
        setMessage("Pomodoro is a Pro feature.")
    }

    fun showPaywall() {
        if (_state.value.isPro) {
            setMessage("You're already Pro.")
            return
        }
        _state.update { it.copy(showPaywall = true, paywallLoading = true) }
        viewModelScope.launch {
            try {
                val products = billing.queryProducts()
                _state.update { it.copy(paywallProducts = products, paywallLoading = false) }
                if (products.isEmpty()) {
                    setMessage("Subscriptions aren't available right now. Try again later.")
                }
            } catch (_: Exception) {
                _state.update { it.copy(paywallLoading = false) }
                setMessage("Couldn't load subscription options. Check your connection and try again.")
            }
        }
    }

    fun dismissPaywall() {
        if (!_state.value.purchasing) _state.update { it.copy(showPaywall = false) }
    }

    fun purchasePlay(activity: Activity, product: PlayProduct) {
        val userId = _state.value.me?.user?.id
        if (userId.isNullOrBlank()) {
            setMessage("Sign in first to subscribe.")
            return
        }
        _state.update { it.copy(purchasing = true) }
        val result = billing.launchPurchase(activity, product, playObfuscatedAccountId(userId))
        _state.update { it.copy(purchasing = false) }
        if (
            result.responseCode != BillingClient.BillingResponseCode.OK &&
            result.responseCode != BillingClient.BillingResponseCode.USER_CANCELED
        ) {
            setMessage("The purchase couldn't be started. Please try again.")
        }
    }

    fun restorePlayPurchases() {
        viewModelScope.launch {
            _state.update { it.copy(paywallLoading = true) }
            try {
                val owned = billing.ownedPurchases()
                if (owned.isEmpty()) {
                    setMessage("No previous subscription was found on this Google account.")
                } else {
                    handlePlayPurchases(owned)
                }
            } catch (_: Exception) {
                setMessage("Restore didn't finish. Check your connection and try again.")
            } finally {
                _state.update { it.copy(paywallLoading = false) }
            }
        }
    }

    private suspend fun handlePlayPurchases(purchases: List<Purchase>) {
        val client = api ?: return
        var changed = false
        for (purchase in purchases) {
            if (purchase.purchaseState != Purchase.PurchaseState.PURCHASED) continue
            val productId = purchase.getProductsList().firstOrNull()?.productId ?: continue
            if (productId !in PlayBillingManager.PRODUCT_IDS) continue
            if (billing.isVerified(purchase.purchaseToken)) {
                billing.acknowledge(purchase)
                continue
            }
            try {
                client.verifyPlayPurchase(purchase.purchaseToken, productId)
                billing.markVerified(purchase.purchaseToken)
                billing.acknowledge(purchase)
                changed = true
            } catch (error: ApiException) {
                if (error.status == 503) {
                    // Billing isn't configured on the server yet: acknowledge so
                    // the purchase isn't auto-refunded; a later restore verifies it.
                    billing.acknowledge(purchase)
                    Log.w("Kairos", "Play billing not configured on server; acknowledged without entitlement")
                } else {
                    setMessage(error.message ?: "Couldn't verify your purchase.")
                }
            } catch (_: Exception) {
                setMessage("Couldn't verify your purchase. Use Restore purchases if Pro doesn't appear.")
            }
        }
        if (changed) {
            _state.update { it.copy(showPaywall = false) }
            refresh()
            setMessage("Welcome to Kairos Pro.")
        }
    }

    private fun playObfuscatedAccountId(userId: String): String =
        java.security.MessageDigest.getInstance("SHA-256")
            .digest(userId.toByteArray(Charsets.UTF_8))
            .joinToString("") { "%02x".format(it) }

    private fun clearSession(message: String? = null) {
        billableSyncJob?.cancel()
        billableSyncJob = null
        billableDesired = null
        billableVersion += 1
        billing.clearVerified()
        auth.clearToken()
        RemoteTimerWatch.cancel(context)
        store.clearAll()
        api = null
        baselineTimerId = null
        baselineKnown = false
        timerPending = false
        bootstrapRunning = false
        syncFailures = 0
        FocusService.stop(context)
        _state.update {
            UiState(
                initialized = true,
                message = message,
                timerThemeId = TimerThemeCatalog.CLASSIC_ID,
                timerAccentHex = store.timerAccentColor(),
                habitStreaksExpanded = store.habitStreaksExpanded(),
                pomodoro = PomodoroState(
                    focusMinutes = store.focusMinutes(),
                    shortBreakMinutes = store.shortBreakMinutes(),
                    longBreakMinutes = store.longBreakMinutes(),
                    rounds = store.rounds(),
                    phaseTotalSeconds = store.focusMinutes() * 60,
                    remainingSeconds = store.focusMinutes() * 60,
                ),
            )
        }
        if (message != null) scheduleMessageAutoClear(message) else messageJob?.cancel()
    }

    fun dismissMessage() {
        _state.update { it.copy(message = null) }
    }

    fun setTimerTheme(themeId: String) {
        val theme = TimerThemeCatalog.byId(themeId)
        if (!theme.isStyled || theme.id == TimerThemeCatalog.CLASSIC_ID) {
            store.clearThemeTrial()
            store.saveTimerTheme(TimerThemeCatalog.CLASSIC_ID)
            _state.update {
                it.copy(
                    timerThemeId = TimerThemeCatalog.CLASSIC_ID,
                    themeTrialThemeId = null,
                    themeTrialEndsAt = null,
                )
            }
            updateService()
            return
        }
        val current = _state.value
        if (current.isPro) {
            store.clearThemeTrial()
            store.saveTimerTheme(theme.id)
            _state.update {
                it.copy(
                    timerThemeId = theme.id,
                    themeTrialThemeId = null,
                    themeTrialEndsAt = null,
                )
            }
            updateService()
            return
        }
        val now = System.currentTimeMillis()
        val endsAt = now + THEME_TRIAL_DURATION_MS
        // Free accounts can preview any paid theme for 10 minutes, then fall
        // back to Classic colored. The paid selection is never persisted.
        store.saveTimerTheme(TimerThemeCatalog.CLASSIC_ID)
        store.saveThemeTrial(theme.id, endsAt)
        _state.update {
            it.copy(
                timerThemeId = theme.id,
                themeTrialThemeId = theme.id,
                themeTrialEndsAt = endsAt,
                now = now,
            )
        }
        updateService()
        setMessage("${theme.name} preview started — free for 10 minutes. Upgrade to Pro to keep it.")
    }

    private fun expireThemeTrialIfNeeded(now: Long) {
        val endsAt = _state.value.themeTrialEndsAt ?: return
        if (now < endsAt) return
        store.clearThemeTrial()
        store.saveTimerTheme(TimerThemeCatalog.CLASSIC_ID)
        _state.update {
            if (it.themeTrialEndsAt != endsAt) {
                it
            } else {
                it.copy(
                    timerThemeId = TimerThemeCatalog.CLASSIC_ID,
                    themeTrialThemeId = null,
                    themeTrialEndsAt = null,
                )
            }
        }
        updateService()
        setMessage("Theme preview ended. Back to Classic colored.")
    }

    /**
     * Applies the paywall rules after the plan is known: paid plans keep any
     * styled theme, free plans only keep a still-active 10-minute preview and
     * otherwise fall back to Classic colored.
     */
    private fun syncThemeWithPlan(isPro: Boolean) {
        val current = _state.value
        val now = System.currentTimeMillis()
        val activeTrialId = current.themeTrialThemeId?.takeIf {
            current.themeTrialEndsAt != null &&
                current.themeTrialEndsAt > now &&
                TimerThemeCatalog.isStyled(it)
        }
        if (isPro) {
            if (activeTrialId != null) {
                store.clearThemeTrial()
                store.saveTimerTheme(activeTrialId)
                _state.update {
                    it.copy(
                        timerThemeId = activeTrialId,
                        themeTrialThemeId = null,
                        themeTrialEndsAt = null,
                    )
                }
            } else {
                if (current.themeTrialEndsAt != null || current.themeTrialThemeId != null) {
                    store.clearThemeTrial()
                }
                val saved = store.timerTheme().takeIf { TimerThemeCatalog.isStyled(it) }
                    ?: TimerThemeCatalog.CLASSIC_ID
                _state.update {
                    if (
                        it.timerThemeId == saved &&
                        it.themeTrialThemeId == null &&
                        it.themeTrialEndsAt == null
                    ) {
                        it
                    } else {
                        it.copy(
                            timerThemeId = saved,
                            themeTrialThemeId = null,
                            themeTrialEndsAt = null,
                        )
                    }
                }
            }
            return
        }
        if (activeTrialId != null) return
        store.clearThemeTrial()
        if (store.timerTheme() != TimerThemeCatalog.CLASSIC_ID) {
            store.saveTimerTheme(TimerThemeCatalog.CLASSIC_ID)
        }
        _state.update {
            if (
                it.timerThemeId == TimerThemeCatalog.CLASSIC_ID &&
                it.themeTrialThemeId == null &&
                it.themeTrialEndsAt == null
            ) {
                it
            } else {
                it.copy(
                    timerThemeId = TimerThemeCatalog.CLASSIC_ID,
                    themeTrialThemeId = null,
                    themeTrialEndsAt = null,
                )
            }
        }
    }

    fun setTimerAccentColor(hex: String) {
        store.saveTimerAccentColor(hex)
        _state.update { it.copy(timerAccentHex = hex) }
        updateService()
    }

    private fun scheduleMessageAutoClear(value: String) {
        messageJob?.cancel()
        messageJob = viewModelScope.launch {
            delay(MESSAGE_AUTO_CLEAR_MS)
            _state.update { if (it.message == value) it.copy(message = null) else it }
        }
    }

    private fun setMessage(value: String) {
        _state.update { it.copy(message = value) }
        scheduleMessageAutoClear(value)
    }

    fun selectTab(tab: AppTab) {
        _state.update {
            if (tab == AppTab.GOALS && it.tab == AppTab.GOALS && it.selectedGoalId != null) {
                it.copy(tab = tab, selectedGoalId = null)
            } else {
                it.copy(tab = tab)
            }
        }
        if (tab == AppTab.STATS) loadStats()
        if (tab == AppTab.PROJECTS) loadStats()
        if (tab == AppTab.GOALS) loadGoals()
    }

    fun setHabitStreaksExpanded(expanded: Boolean) {
        store.saveHabitStreaksExpanded(expanded)
        _state.update { it.copy(habitStreaksExpanded = expanded) }
    }

    fun loadStats() {
        if (statsJob?.isActive == true) return
        statsJob = viewModelScope.launch {
            val client = api ?: return@launch
            _state.update { it.copy(statsLoading = true) }
            try {
                val zone = _state.value.zone
                val today = todayIn(zone)
                val start = instantAt(today.minusDays(55), LocalTime.MIDNIGHT, zone)
                val end = instantAt(today.plusDays(1), LocalTime.MIDNIGHT, zone)
                val sessions = client.sessions(start, end).sessions
                _state.update { it.copy(statsSessions = sessions, statsLoading = false, offline = false) }
            } catch (error: ApiException) {
                if (error.status == 401) clearSession("This phone was disconnected.")
                else _state.update {
                    it.copy(
                        statsLoading = false,
                        statsSessions = if (it.statsSessions.isEmpty()) it.calendarSessions else it.statsSessions,
                    )
                }
            } catch (_: Exception) {
                _state.update {
                    it.copy(
                        statsLoading = false,
                        statsSessions = if (it.statsSessions.isEmpty()) it.calendarSessions else it.statsSessions,
                    )
                }
            }
        }
    }

    fun selectTimerMode(mode: FocusMode) {
        _state.update { it.copy(timerMode = mode) }
    }

    fun selectProject(id: String) {
        _state.update { it.copy(selectedProjectId = id, pendingBillable = null) }
        val snapshot = _state.value
        val current = snapshot.timer ?: return
        val project = snapshot.projects.firstOrNull { it.item.id == id }
        val projectBillable = effectiveItemBillable(snapshot.items, id)
        val updated = current.copy(
            itemId = id,
            itemName = project?.item?.name ?: "No project",
            itemColor = project?.item?.color,
            billable = projectBillable,
        )
        if (current.isLocal || snapshot.offline || timerPending || api == null) {
            ensureBaseline(current)
            if (!current.isLocal) timerPending = true
            _state.update { it.copy(timer = updated, offline = snapshot.offline || api == null) }
            updateService()
            persistFocus()
            if (snapshot.offline || api == null) {
                offlineTimerMessage("project saved on this phone")
            }
            return
        }
        val previous = current
        ensureBaseline(current)
        timerPending = true
        val version = ++timerMutation
        _state.update { it.copy(timer = updated) }
        updateService()
        persistFocus()
        timerCallInFlight += 1
        viewModelScope.launch {
            try {
                val response = api?.updateTimer(itemId = id)?.timer
                    ?: throw ApiException("Kairos returned no timer.")
                if (version != timerMutation) return@launch
                markSynced(response)
                _state.update {
                    it.copy(
                        timer = toActiveTimer(response),
                        offline = false,
                        note = response.description ?: "",
                    )
                }
                persistFocus()
                persistCache()
                updateService()
            } catch (error: Throwable) {
                if (version != timerMutation) return@launch
                if (error is ApiException && error.status == 401) {
                    clearSession("This phone was disconnected.")
                } else if (error is ApiException && isRejected(error)) {
                    timerPending = false
                    _state.update { it.copy(timer = previous, selectedProjectId = previous.itemId) }
                    persistFocus()
                    updateService()
                    setMessage(error.message ?: "Could not change the project.")
                } else {
                    offlineTimerMessage("project saved on this phone")
                    persistFocus()
                }
            } finally {
                timerCallInFlight -= 1
            }
        }
    }

    fun toggleBillable() {
        val snapshot = _state.value
        val current = snapshot.timer
        if (current == null) {
            _state.update { it.copy(pendingBillable = !it.billable) }
            persistFocus()
            return
        }
        val next = !current.billable
        val updated = current.copy(billable = next)
        if (current.isLocal || snapshot.offline || timerPending || api == null) {
            ensureBaseline(current)
            if (!current.isLocal) timerPending = true
            _state.update {
                it.copy(
                    timer = updated,
                    offline = snapshot.offline || api == null,
                )
            }
            persistFocus()
            if (snapshot.offline || api == null) {
                offlineTimerMessage("billable setting saved on this phone")
            }
            return
        }
        val client = api ?: return
        ensureBaseline(current)
        // Flip the UI immediately, then coalesce any rapid taps into the
        // latest requested value without rebuilding the foreground service.
        timerMutation++
        billableVersion += 1
        billableDesired = next
        _state.update { it.copy(timer = updated) }
        persistFocus()
        if (billableSyncJob?.isActive == true) return
        billableSyncJob = viewModelScope.launch {
            while (true) {
                val desired = billableDesired ?: break
                val version = billableVersion
                val previous = _state.value.timer?.copy(billable = !desired) ?: current
                try {
                    val response = client.updateTimer(billable = desired).timer
                        ?: throw ApiException("Kairos returned no timer.")
                    if (billableVersion != version) continue
                    billableDesired = null
                    markSynced(response)
                    val mapped = toActiveTimer(response)
                    _state.update { state ->
                        val existing = state.timer
                        val merged = if (existing != null && existing.serverId == mapped.serverId) {
                            mapped.copy(
                                billable = desired,
                                startedAt = existing.startedAt,
                                baseElapsedSeconds = existing.baseElapsedSeconds,
                                elapsedRemainderMs = existing.elapsedRemainderMs,
                                fetchedAt = existing.fetchedAt,
                                running = existing.running,
                                note = existing.note.ifBlank { mapped.note },
                            )
                        } else {
                            mapped.copy(billable = desired)
                        }
                        state.copy(timer = merged, offline = false)
                    }
                    persistFocus()
                    persistCache()
                } catch (error: Throwable) {
                    if (billableVersion != version) continue
                    if (error is ApiException && error.status == 401) {
                        billableDesired = null
                        clearSession("This phone was disconnected.")
                        break
                    }
                    if (error is ApiException && isRejected(error)) {
                        billableDesired = null
                        _state.update { state ->
                            val timer = state.timer
                            if (timer == null) state else state.copy(timer = timer.copy(billable = previous.billable))
                        }
                        persistFocus()
                        setMessage(error.message ?: "Could not update billing.")
                        break
                    }
                    billableDesired = null
                    timerPending = true
                    offlineTimerMessage("billable setting saved on this phone")
                    persistFocus()
                    break
                }
            }
            billableSyncJob = null
        }
    }

    fun createProject(
        name: String,
        parentId: String?,
        color: String?,
        description: String?,
        onResult: (String?) -> Unit,
    ) {
        viewModelScope.launch {
            try {
                api?.createItem(name, parentId, color, description) ?: throw ApiException("Not connected.")
                reloadItems()
                onResult(null)
            } catch (error: Exception) {
                onResult(projectError(error, "Could not create the project."))
            }
        }
    }

    fun updateProject(
        id: String,
        name: String,
        parentId: String?,
        color: String?,
        description: String?,
        onResult: (String?) -> Unit,
    ) {
        viewModelScope.launch {
            try {
                val updated = api?.updateItem(id, name, parentId, color, description)
                    ?: throw ApiException("Not connected.")
                _state.update { state ->
                    val timer = state.timer
                    if (timer != null && timer.itemId == updated.id) {
                        state.copy(timer = timer.copy(itemName = updated.name, itemColor = updated.color))
                    } else {
                        state
                    }
                }
                updateService()
                reloadItems()
                syncTimer()
                onResult(null)
            } catch (error: Exception) {
                onResult(projectError(error, "Could not update the project."))
            }
        }
    }

    fun archiveProject(id: String, onResult: (String?) -> Unit) {
        val subtree = subtreeIds(_state.value.items, id)
        viewModelScope.launch {
            try {
                api?.archiveItem(id) ?: throw ApiException("Not connected.")
                _state.update { state ->
                    state.copy(
                        selectedProjectId = if (state.selectedProjectId in subtree) "" else state.selectedProjectId,
                        pomodoro = if (state.pomodoro.projectId in subtree) {
                            state.pomodoro.copy(projectId = "")
                        } else {
                            state.pomodoro
                        },
                    )
                }
                reloadItems()
                syncTimer(loadHistory = true)
                onResult(null)
            } catch (error: Exception) {
                onResult(projectError(error, "Could not archive the project."))
            }
        }
    }

    fun restoreProject(id: String, onResult: (String?) -> Unit) {
        viewModelScope.launch {
            try {
                api?.restoreItem(id) ?: throw ApiException("Not connected.")
                reloadItems()
                onResult(null)
            } catch (error: Exception) {
                onResult(projectError(error, "Could not restore the project."))
            }
        }
    }

    fun refreshProjects() {
        if (_state.value.projectsLoading) return
        viewModelScope.launch {
            _state.update { it.copy(projectsLoading = true) }
            try {
                reloadItems()
            } catch (_: Exception) {
                setMessage("Could not load projects.")
            } finally {
                _state.update { it.copy(projectsLoading = false) }
            }
        }
    }

    private suspend fun reloadItems() {
        val items = runCatching { api?.items()?.items }.getOrNull() ?: return
        _state.update { it.copy(items = items, projects = buildProjects(items)) }
    }

    private fun syncTimer(loadHistory: Boolean = false) {
        viewModelScope.launch {
            if (
                timerPending ||
                _state.value.offline ||
                billableSyncJob?.isActive == true ||
                store.readPendingSessions().isNotEmpty()
            ) {
                runCatching { bootstrap() }
                return@launch
            }
            try {
                val serverTimer = api?.timer()?.timer
                markSynced(serverTimer)
                _state.update { state ->
                    state.copy(
                        timer = serverTimer?.let { toActiveTimer(it) },
                        offline = false,
                    )
                }
                persistFocus()
                updateService()
                if (loadHistory) {
                    loadToday()
                    loadCalendar()
                }
            } catch (_: Exception) {
            }
        }
    }

    private fun projectError(error: Exception, fallback: String): String {
        if (error is ApiException && error.status == 401) {
            clearSession("This phone was disconnected.")
            return "This phone was disconnected."
        }
        return (error as? ApiException)?.message ?: fallback
    }

    private fun subtreeIds(items: List<ItemDto>, rootId: String): Set<String> {
        val result = mutableSetOf<String>()
        val byParent = items.groupBy { it.parentId ?: "" }
        fun visit(id: String) {
            if (!result.add(id)) return
            byParent[id].orEmpty().forEach { visit(it.id) }
        }
        visit(rootId)
        return result
    }

    private fun isConnectivityError(error: Throwable): Boolean =
        error !is ApiException || error.status == null || error.status >= 500

    private fun isRejected(error: ApiException): Boolean =
        error.status != null && error.status != 401 && error.status < 500

    private fun ensureBaseline(current: ActiveTimer?) {
        if (!baselineKnown) {
            baselineTimerId = current?.serverId
            baselineKnown = true
        }
    }

    private fun markSynced(timer: TimerDto?) {
        timerPending = false
        baselineKnown = true
        baselineTimerId = timer?.id
        syncFailures = 0
    }

    private fun offlineTimerMessage(what: String) {
        _state.update { it.copy(offline = true) }
        setMessage("Offline — $what. It will sync when you reconnect.")
    }

    private fun appendLocalSession(session: SessionDto) {
        _state.update {
            it.copy(
                todaySessions = sortSessions(it.todaySessions + session),
                calendarSessions = sortSessions(it.calendarSessions + session),
            )
        }
    }

    fun setNote(value: String) {
        _state.update { it.copy(note = value, timer = it.timer?.copy(note = value)) }
        val current = _state.value.timer ?: return
        if (current.isLocal) {
            persistFocus()
            return
        }
        val snapshot = _state.value
        if (snapshot.offline || api == null || (timerPending && noteSaveJob?.isActive != true)) {
            ensureBaseline(current)
            timerPending = true
            _state.update { it.copy(offline = true) }
            persistFocus()
            return
        }
        ensureBaseline(current)
        timerPending = true
        persistFocus()
        noteSaveJob?.cancel()
        noteSaveJob = viewModelScope.launch {
            delay(700)
            try {
                val response = api?.updateTimer(description = value)?.timer ?: return@launch
                markSynced(response)
                _state.update {
                    it.copy(
                        timer = toActiveTimer(response),
                        offline = false,
                        selectedProjectId = if (response.isUnassigned) "" else response.itemId,
                    )
                }
                persistFocus()
                persistCache()
            } catch (error: Exception) {
                if (error is ApiException && error.status == 401) {
                    clearSession("This phone was disconnected.")
                    return@launch
                }
                if (error is ApiException && isRejected(error)) {
                    timerPending = false
                    setMessage(error.message ?: "Could not save the note.")
                } else {
                    offlineTimerMessage("note saved on this phone")
                }
                persistFocus()
            }
        }
    }

    private fun startTimerOffline(current: UiState) {
        val now = System.currentTimeMillis()
        ensureBaseline(current.timer)
        val project = current.selectedProject
        val start = current.pendingElapsedSeconds
        val timer = ActiveTimer(
            serverId = null,
            itemId = project?.item?.id ?: "",
            itemName = project?.item?.name ?: "No project",
            itemColor = project?.item?.color,
            startedAt = now - start * 1000,
            baseElapsedSeconds = start,
            running = true,
            fetchedAt = now,
            note = current.note,
            isLocal = true,
            billable = current.billable,
        )
        timerPending = true
        _state.update {
            it.copy(
                timer = timer,
                offline = true,
                timerMode = FocusMode.STOPWATCH,
                pendingElapsedSeconds = 0,
                pendingBillable = null,
            )
        }
        setMessage("Offline — timer started on this phone. It will sync when you reconnect.")
        updateService()
        persistFocus()
    }

    fun startTimer() {
        val current = _state.value
        if (current.pomodoro.engaged) {
            setMessage("End the Pomodoro before starting a regular timer.")
            return
        }
        if (current.timer != null) return
        val client = api
        if (current.offline || timerPending || client == null) {
            startTimerOffline(current)
            return
        }
        viewModelScope.launch {
            val version = ++timerMutation
            timerCallInFlight += 1
            _state.update { it.copy(loading = true) }
            try {
                val response = client.startTimer(
                    itemId = current.selectedProjectId.ifEmpty { null },
                    description = current.note,
                    elapsedSeconds = current.pendingElapsedSeconds,
                    billable = current.billable,
                ).timer ?: throw ApiException("Kairos returned no timer.")
                if (version != timerMutation) return@launch
                markSynced(response)
                _state.update {
                    it.copy(
                        timer = toActiveTimer(response),
                        selectedProjectId = if (response.isUnassigned) "" else response.itemId,
                        note = response.description ?: it.note,
                        timerMode = FocusMode.STOPWATCH,
                        pendingElapsedSeconds = 0,
                        pendingBillable = null,
                        offline = false,
                        message = null,
                    )
                }
                updateService()
                persistFocus()
                persistCache()
            } catch (error: Throwable) {
                if (version != timerMutation) return@launch
                if (error is ApiException && error.status == 401) {
                    clearSession("This phone was disconnected.")
                } else if (error is ApiException && isRejected(error)) {
                    setMessage(error.message ?: "Could not start the timer.")
                } else {
                    val latest = _state.value
                    if (latest.timer == null) {
                        startTimerOffline(latest)
                    }
                }
            } finally {
                timerCallInFlight -= 1
                _state.update { it.copy(loading = false) }
            }
        }
    }

    fun pauseTimer() {
        val snapshot = _state.value
        val current = snapshot.timer ?: return
        if (current.isLocal) {
            val now = System.currentTimeMillis()
            val precise = current.elapsedMilliseconds(minOf(now, snapshot.now))
            val updated = current.copy(
                baseElapsedSeconds = precise / 1000,
                elapsedRemainderMs = precise % 1000,
                running = false,
                fetchedAt = now,
            )
            _state.update { it.copy(timer = updated, note = updated.note) }
            updateService()
            persistFocus()
            return
        }
        val now = System.currentTimeMillis()
        val previous = current
        val precise = current.elapsedMilliseconds(minOf(now, snapshot.now))
        val paused = current.copy(
            baseElapsedSeconds = precise / 1000,
            elapsedRemainderMs = precise % 1000,
            running = false,
            fetchedAt = now,
        )
        if (snapshot.offline || timerPending || api == null) {
            ensureBaseline(current)
            timerPending = true
            _state.update { it.copy(timer = paused) }
            updateService()
            offlineTimerMessage("timer paused and saved on this phone")
            persistFocus()
            return
        }
        ensureBaseline(current)
        timerPending = true
        val version = ++timerMutation
        _state.update { it.copy(timer = paused) }
        updateService()
        persistFocus()
        timerCallInFlight += 1
        viewModelScope.launch {
            try {
                val response = api?.pauseTimer()?.timer ?: throw ApiException("Kairos returned no timer.")
                if (version != timerMutation) return@launch
                markSynced(response)
                val mapped = toActiveTimer(response)
                val stable = if (
                    !mapped.running &&
                    abs(mapped.baseElapsedSeconds - paused.baseElapsedSeconds) <= 2
                ) {
                    mapped.copy(
                        baseElapsedSeconds = paused.baseElapsedSeconds,
                        elapsedRemainderMs = paused.elapsedRemainderMs,
                    )
                } else {
                    mapped
                }
                _state.update {
                    it.copy(
                        timer = stable,
                        offline = false,
                        selectedProjectId = if (response.isUnassigned) "" else response.itemId,
                    )
                }
                updateService()
                persistFocus()
                persistCache()
            } catch (error: Throwable) {
                if (version != timerMutation) return@launch
                if (error is ApiException && error.status == 401) {
                    clearSession("This phone was disconnected.")
                } else if (error is ApiException && isRejected(error)) {
                    timerPending = false
                    _state.update { it.copy(timer = previous) }
                    updateService()
                    persistFocus()
                    setMessage(error.message ?: "Could not pause.")
                } else {
                    offlineTimerMessage("timer paused and saved on this phone")
                    persistFocus()
                }
            } finally {
                timerCallInFlight -= 1
            }
        }
    }

    fun resumeTimer() {
        val snapshot = _state.value
        val current = snapshot.timer ?: return
        if (current.isLocal) {
            val now = System.currentTimeMillis()
            _state.update { it.copy(timer = current.copy(running = true, fetchedAt = now)) }
            updateService()
            persistFocus()
            return
        }
        val now = System.currentTimeMillis()
        val previous = current
        val resumed = current.copy(running = true, fetchedAt = now)
        if (snapshot.offline || timerPending || api == null) {
            ensureBaseline(current)
            timerPending = true
            _state.update { it.copy(timer = resumed) }
            updateService()
            offlineTimerMessage("timer resumed and saved on this phone")
            persistFocus()
            return
        }
        ensureBaseline(current)
        timerPending = true
        val version = ++timerMutation
        _state.update { it.copy(timer = resumed) }
        updateService()
        persistFocus()
        timerCallInFlight += 1
        viewModelScope.launch {
            try {
                val response = api?.resumeTimer()?.timer ?: throw ApiException("Kairos returned no timer.")
                if (version != timerMutation) return@launch
                markSynced(response)
                val mapped = toActiveTimer(response)
                val stable = if (
                    mapped.running &&
                    abs(mapped.baseElapsedSeconds - resumed.baseElapsedSeconds) <= 2
                ) {
                    mapped.copy(
                        baseElapsedSeconds = resumed.baseElapsedSeconds,
                        elapsedRemainderMs = resumed.elapsedRemainderMs,
                    )
                } else {
                    mapped
                }
                _state.update {
                    it.copy(
                        timer = stable,
                        offline = false,
                        selectedProjectId = if (response.isUnassigned) "" else response.itemId,
                    )
                }
                updateService()
                persistFocus()
                persistCache()
            } catch (error: Throwable) {
                if (version != timerMutation) return@launch
                if (error is ApiException && error.status == 401) {
                    clearSession("This phone was disconnected.")
                } else if (error is ApiException && isRejected(error)) {
                    timerPending = false
                    _state.update { it.copy(timer = previous) }
                    updateService()
                    persistFocus()
                    setMessage(error.message ?: "Could not resume.")
                } else {
                    offlineTimerMessage("timer resumed and saved on this phone")
                    persistFocus()
                }
            } finally {
                timerCallInFlight -= 1
            }
        }
    }

    fun pauseActiveFocus() {
        val current = _state.value
        if (current.pomodoro.engaged && current.pomodoro.running) {
            pausePomodoro()
        } else if (current.timer?.running == true) {
            pauseTimer()
        }
    }

    fun resumeActiveFocus() {
        val current = _state.value
        if (current.pomodoro.engaged && !current.pomodoro.running) {
            resumePomodoro()
        } else if (current.timer != null && !current.timer.running) {
            resumeTimer()
        }
    }

    fun stopActiveFocus() {
        if (_state.value.pomodoro.engaged) endPomodoro() else stopTimer()
    }

    fun stopTimer() {
        val snapshot = _state.value
        val current = snapshot.timer ?: return
        if (snapshot.pomodoro.engaged) {
            endPomodoro()
            return
        }
        val client = api
        val wasOffline = snapshot.offline || timerPending || client == null
        timerMutation++
        val now = System.currentTimeMillis()
        val elapsed = current.elapsedSeconds(now).coerceIn(0, 86_400)
        val duration = elapsed.coerceIn(1, 86_400)
        val start = Instant.ofEpochMilli(now - duration * 1000)
        val end = Instant.ofEpochMilli(now)
        val isLocal = current.isLocal
        ensureBaseline(current)
        timerPending = true
        val session = SessionDto(
            id = "local-${System.currentTimeMillis()}",
            itemId = current.itemId,
            itemName = current.itemName,
            itemColor = current.itemColor,
            startTime = start.toString(),
            endTime = end.toString(),
            durationSeconds = duration,
            description = current.note.ifBlank { null },
            source = "TIMER",
        )
        appendLocalSession(session)
        _state.update { it.copy(timer = null, note = it.note, pendingBillable = null) }
        FocusService.stop(context)
        queueSession(
            PendingSession(
                itemId = current.itemId.ifBlank { null },
                startTime = start.toString(),
                endTime = end.toString(),
                description = current.note,
                baselineTimerId = if (isLocal) null else current.serverId,
                durationSeconds = duration,
                billable = current.billable,
            ),
            markOffline = wasOffline,
        )
        persistFocus()
        persistCache()
        updateService()
        if (!wasOffline && client != null) {
            viewModelScope.launch {
                try {
                    bootstrap()
                    if (!_state.value.offline) {
                        setMessage("Timer stopped and saved.")
                    }
                } catch (error: Exception) {
                    if (error is ApiException && error.status == 401) {
                        clearSession("This phone was disconnected.")
                    } else {
                        offlineTimerMessage("timer stopped and saved on this phone")
                    }
                }
            }
        } else {
            setMessage("Offline — timer stopped and saved on this phone. It will sync when you reconnect.")
        }
    }

    fun startPomodoro() {
        val current = _state.value
        if (!current.isPro) {
            setMessage("Pomodoro is a Pro feature.")
            return
        }
        if (current.timer != null) {
            setMessage("End the regular timer before starting a Pomodoro.")
            return
        }
        if (current.pomodoro.engaged && !current.pomodoro.running) {
            resumePomodoro()
            return
        }
        val total = current.pomodoro.focusMinutes * 60
        val now = System.currentTimeMillis()
        val pomodoro = current.pomodoro.copy(
            engaged = true,
            phase = PomodoroPhase.FOCUS,
            running = true,
            phaseTotalSeconds = total,
            remainingSeconds = total,
            phaseEndEpochMs = now + total * 1000L,
            phaseStartedAtEpochMs = now,
            segmentStartedAtEpochMs = now,
            focusedSeconds = 0,
        )
        _state.update { it.copy(pomodoro = pomodoro, timerMode = FocusMode.POMODORO) }
        updateService()
        persistFocus()
    }

    fun pausePomodoro() {
        val snapshot = _state.value
        val current = snapshot.pomodoro
        if (!current.running) return
        val now = System.currentTimeMillis()
        val freezeAt = minOf(now, snapshot.now)
        val focused = current.focusedSeconds + ((freezeAt - (current.segmentStartedAtEpochMs ?: freezeAt)) / 1000).coerceAtLeast(0)
        val remaining = current.remainingNow(freezeAt)
        val paused = current.copy(
            running = false,
            remainingSeconds = remaining,
            phaseEndEpochMs = null,
            segmentStartedAtEpochMs = null,
            focusedSeconds = focused.coerceAtMost(current.focusMinutes * 60L),
        )
        _state.update { it.copy(pomodoro = paused) }
        updateService()
        persistFocus()
    }

    fun resumePomodoro() {
        val current = _state.value.pomodoro
        if (current.running || _state.value.timer != null) return
        val now = System.currentTimeMillis()
        val remaining = if (current.remainingSeconds <= 0) current.phaseTotalSeconds else current.remainingSeconds
        val resumed = current.copy(
            engaged = true,
            running = true,
            remainingSeconds = remaining,
            phaseEndEpochMs = now + remaining * 1000L,
            phaseStartedAtEpochMs = current.phaseStartedAtEpochMs ?: now,
            segmentStartedAtEpochMs = now,
        )
        _state.update { it.copy(pomodoro = resumed) }
        updateService()
        persistFocus()
    }

    fun skipPomodoro() {
        val save = captureFocusSave()
        val current = _state.value.pomodoro
        val nextPhase = if (current.phase == PomodoroPhase.FOCUS) PomodoroPhase.SHORT_BREAK else PomodoroPhase.FOCUS
        val total = phaseSeconds(nextPhase, current)
        _state.update {
            it.copy(
                pomodoro = current.copy(
                    phase = nextPhase,
                    engaged = true,
                    running = false,
                    phaseTotalSeconds = total,
                    remainingSeconds = total,
                    phaseEndEpochMs = null,
                    phaseStartedAtEpochMs = null,
                    segmentStartedAtEpochMs = null,
                    focusedSeconds = 0,
                ),
            )
        }
        FocusService.stop(context)
        persistFocus()
        saveFocusInBackground(save)
    }

    fun endPomodoro() {
        val save = captureFocusSave()
        _state.update {
            val current = it.pomodoro
            it.copy(
                pomodoro = current.copy(
                    engaged = false,
                    running = false,
                    phase = PomodoroPhase.FOCUS,
                    phaseTotalSeconds = current.focusMinutes * 60,
                    remainingSeconds = current.focusMinutes * 60,
                    phaseEndEpochMs = null,
                    phaseStartedAtEpochMs = null,
                    segmentStartedAtEpochMs = null,
                    focusedSeconds = 0,
                    completed = 0,
                ),
            )
        }
        FocusService.stop(context)
        persistFocus()
        saveFocusInBackground(save)
    }

    private fun completePomodoroPhase() {
        val save = captureFocusSave()
        val current = _state.value.pomodoro
        val completedPhase = current.phase
        val completedSessionKey = "pomodoro-${current.phaseStartedAtEpochMs ?: 0}"
        val completed = if (current.phase == PomodoroPhase.FOCUS) current.completed + 1 else current.completed
        val nextPhase = when {
            current.phase != PomodoroPhase.FOCUS -> PomodoroPhase.FOCUS
            completed % current.rounds.coerceAtLeast(2) == 0 -> PomodoroPhase.LONG_BREAK
            else -> PomodoroPhase.SHORT_BREAK
        }
        val total = phaseSeconds(nextPhase, current)
        _state.update {
            it.copy(
                pomodoro = current.copy(
                    phase = nextPhase,
                    engaged = true,
                    running = false,
                    completed = completed,
                    phaseTotalSeconds = total,
                    remainingSeconds = total,
                    phaseEndEpochMs = null,
                    phaseStartedAtEpochMs = null,
                    segmentStartedAtEpochMs = null,
                    focusedSeconds = 0,
                ),
            )
        }
        setMessage(if (nextPhase == PomodoroPhase.FOCUS) "Break complete. Ready to focus again?" else "Focus complete. Take a break.")
        FocusService.notifyPomodoroComplete(context, completedPhase.label, completedSessionKey)
        FocusService.stop(context)
        persistFocus()
        saveFocusInBackground(save)
    }

    private data class FocusSave(
        val itemId: String?,
        val start: Instant,
        val end: Instant,
        val seconds: Long,
        val description: String,
        val projectId: String,
    )

    private fun captureFocusSave(): FocusSave? {
        val current = _state.value.pomodoro
        if (current.phase != PomodoroPhase.FOCUS || current.phaseStartedAtEpochMs == null) return null
        val now = System.currentTimeMillis()
        val focused = current.focusedSeconds + ((now - (current.segmentStartedAtEpochMs ?: now)) / 1000).coerceAtLeast(0)
        val seconds = focused.coerceIn(0, current.focusMinutes * 60L)
        if (seconds < 30) return null
        val start = Instant.ofEpochMilli(current.phaseStartedAtEpochMs)
        return FocusSave(
            itemId = current.projectId.ifBlank { null },
            start = start,
            end = start.plusSeconds(seconds),
            seconds = seconds,
            description = current.note.ifBlank { "Pomodoro focus" },
            projectId = current.projectId,
        )
    }

    private fun saveFocusInBackground(save: FocusSave?) {
        if (save == null) return
        viewModelScope.launch {
            try {
                api?.savePomodoro(
                    itemId = save.itemId,
                    start = save.start,
                    end = save.end,
                    description = save.description,
                )
                loadToday()
                loadCalendar()
            } catch (error: ApiException) {
                if (error.status == 401) clearSession("This phone was disconnected.")
                else queueFocusSave(save)
            } catch (_: Exception) {
                queueFocusSave(save)
            }
        }
    }

    private fun queueFocusSave(save: FocusSave) {
        queueSession(
            PendingSession(
                itemId = save.itemId,
                startTime = save.start.toString(),
                endTime = save.end.toString(),
                description = save.description,
                pomodoro = true,
            ),
        )
        addOptimisticPomodoro(save)
    }

    private fun addOptimisticPomodoro(save: FocusSave) {
        val project = _state.value.projects.firstOrNull { it.item.id == save.projectId }
        val session = SessionDto(
            id = "pending-${System.currentTimeMillis()}",
            itemId = save.projectId,
            itemName = project?.item?.name ?: "No project",
            itemColor = project?.item?.color,
            startTime = save.start.toString(),
            endTime = save.end.toString(),
            durationSeconds = save.seconds,
            description = save.description,
            source = "POMODORO",
        )
        _state.update {
            it.copy(
                todaySessions = sortSessions(it.todaySessions + session),
                calendarSessions = sortSessions(it.calendarSessions + session),
            )
        }
    }

    private fun phaseSeconds(phase: PomodoroPhase, state: PomodoroState): Int = when (phase) {
        PomodoroPhase.FOCUS -> state.focusMinutes * 60
        PomodoroPhase.SHORT_BREAK -> state.shortBreakMinutes * 60
        PomodoroPhase.LONG_BREAK -> state.longBreakMinutes * 60
    }

    fun updatePomodoroSettings(focus: Int, short: Int, long: Int, rounds: Int) {
        val base = _state.value.pomodoro
        val updated = base.copy(
            focusMinutes = focus.coerceIn(5, 90),
            shortBreakMinutes = short.coerceIn(1, 30),
            longBreakMinutes = long.coerceIn(5, 60),
            rounds = rounds.coerceIn(2, 8),
            phaseTotalSeconds = if (!base.engaged) focus.coerceIn(5, 90) * 60 else base.phaseTotalSeconds,
            remainingSeconds = if (!base.engaged) focus.coerceIn(5, 90) * 60 else base.remainingSeconds,
        )
        _state.update { it.copy(pomodoro = updated) }
        store.savePomodoroSettings(updated)
        persistFocus()
    }

    fun setPomodoroDuration(minutes: Int) {
        val current = _state.value.pomodoro
        val clamped = minutes.coerceIn(1, 180)
        val phase = if (current.engaged) current.phase else PomodoroPhase.FOCUS
        val newTotal = clamped * 60
        val delta = newTotal - current.phaseTotalSeconds
        val now = System.currentTimeMillis()

        var updated = when (phase) {
            PomodoroPhase.FOCUS -> current.copy(focusMinutes = clamped)
            PomodoroPhase.SHORT_BREAK -> current.copy(shortBreakMinutes = clamped)
            PomodoroPhase.LONG_BREAK -> current.copy(longBreakMinutes = clamped)
        }

        if (current.engaged) {
            val remaining = if (current.running) {
                current.remainingNow(now) + delta
            } else {
                current.remainingSeconds + delta
            }.coerceIn(0, newTotal)
            updated = updated.copy(
                phaseTotalSeconds = newTotal,
                remainingSeconds = remaining,
                phaseEndEpochMs = if (current.running) now + remaining * 1000L else null,
            )
        } else {
            updated = updated.copy(
                phase = PomodoroPhase.FOCUS,
                phaseTotalSeconds = newTotal,
                remainingSeconds = newTotal,
                phaseEndEpochMs = null,
            )
        }

        _state.update { it.copy(pomodoro = updated) }
        store.savePomodoroSettings(updated)
        persistFocus()
        updateService()
    }

    fun setPomodoroProject(id: String) {
        _state.update { it.copy(pomodoro = it.pomodoro.copy(projectId = id)) }
        persistFocus()
    }

    fun setPomodoroNote(value: String) {
        _state.update { it.copy(pomodoro = it.pomodoro.copy(note = value)) }
        persistFocus()
    }

    fun selectDate(date: LocalDate) {
        _state.update { it.copy(selectedDate = date) }
        loadCalendar()
    }

    fun shiftDate(days: Long) {
        selectDate(_state.value.selectedDate.plusDays(days))
    }

    fun goToday() {
        selectDate(todayIn(_state.value.zone))
    }

    fun loadCalendar() {
        calendarJob?.cancel()
        val snapshot = _state.value
        val selectedDate = snapshot.selectedDate
        val zone = snapshot.zone
        val weekStartsOn = snapshot.me?.user?.weekStartsOn ?: 1
        calendarJob = viewModelScope.launch {
            val client = api ?: return@launch
            // Fetch previous, current and next weeks so adjacent days stay visible while swiping.
            val start = weekStart(selectedDate, weekStartsOn).minusDays(7)
            val end = start.plusDays(21)
            try {
                val sessions = client.sessions(
                    instantAt(start, LocalTime.MIDNIGHT, zone),
                    instantAt(end, LocalTime.MIDNIGHT, zone),
                ).sessions
                if (_state.value.selectedDate != selectedDate) return@launch
                _state.update { it.copy(calendarSessions = sessions, offline = false) }
                persistCache()
            } catch (_: Exception) {
                if (_state.value.selectedDate == selectedDate) {
                    _state.update { it.copy(offline = true) }
                }
            }
        }
    }

    fun loadToday() {
        viewModelScope.launch {
            val client = api ?: return@launch
            val current = _state.value
            val zone = current.zone
            val today = todayIn(zone)
            try {
                val sessions = client.sessions(
                    instantAt(today, LocalTime.MIDNIGHT, zone),
                    instantAt(today.plusDays(1), LocalTime.MIDNIGHT, zone),
                ).sessions
                _state.update { it.copy(todaySessions = sessions, offline = false) }
                persistCache()
            } catch (_: Exception) {
                _state.update { it.copy(offline = true) }
            }
        }
    }

    fun saveSession(
        id: String?,
        itemId: String?,
        start: Instant,
        end: Instant,
        description: String,
        onResult: (Boolean) -> Unit = {},
    ) {
        if (!end.isAfter(start)) {
            setMessage("The end time must be after the start time.")
            onResult(false)
            return
        }
        if (_state.value.offline) {
            setMessage("Offline — calendar edits need a connection. Your timer keeps working.")
            onResult(false)
            return
        }
        val client = api
        if (client == null) {
            onResult(false)
            return
        }
        viewModelScope.launch {
            try {
                if (id.isNullOrBlank()) {
                    client.createSession(itemId, start, end, description)
                } else {
                    client.updateSession(id, itemId, start, end, description)
                }
                loadToday()
                loadCalendar()
                _state.update { it.copy(offline = false) }
                setMessage("Entry saved.")
                onResult(true)
            } catch (error: ApiException) {
                if (error.status == 401) {
                    clearSession("This phone was disconnected.")
                } else {
                    setMessage(error.message ?: "Could not save this entry.")
                }
                onResult(false)
            } catch (_: Exception) {
                setMessage("Could not save this entry.")
                onResult(false)
            }
        }
    }

    fun adjustTimerElapsed(seconds: Long, onResult: (Boolean) -> Unit = {}) {
        val target = seconds.coerceIn(0L, 24 * 3600)
        val snapshot = _state.value
        val timer = snapshot.timer
        if (timer == null) {
            // No timer yet: this is the head start applied when it starts.
            _state.update { it.copy(pendingElapsedSeconds = target) }
            onResult(true)
            return
        }
        val now = System.currentTimeMillis()
        val delta = target - timer.elapsedSeconds(now)
        val client = api
        val offline = snapshot.offline || client == null || timer.isLocal
        val elapsedJobActive = elapsedSaveJob?.isActive == true
        val hadPending = timerPending && !elapsedJobActive
        ensureBaseline(timer)
        timerPending = true
        _state.update { state ->
            state.copy(
                timer = state.timer?.copy(
                    startedAt = timer.startedAt - delta * 1000,
                    baseElapsedSeconds = target,
                    elapsedRemainderMs = 0,
                    fetchedAt = now,
                ),
            )
        }
        persistFocus()
        updateService()

        if (offline) {
            if (snapshot.offline || client == null) {
                _state.update { it.copy(offline = true) }
            }
            onResult(true)
            return
        }
        if (hadPending) {
            viewModelScope.launch {
                runCatching { bootstrap() }
            }
            onResult(true)
            return
        }
        // Stepper taps land instantly; only the settled value is written.
        elapsedSaveJob?.cancel()
        timerCallInFlight += 1
        elapsedSaveJob = viewModelScope.launch {
            try {
                delay(600)
                val settled = _state.value.timer?.elapsedSeconds(System.currentTimeMillis()) ?: return@launch
                try {
                    val response = client!!.updateElapsed(settled).timer
                    if (response != null) {
                        markSynced(response)
                        _state.update { it.copy(timer = toActiveTimer(response), offline = false) }
                        persistFocus()
                        persistCache()
                    }
                    onResult(true)
                } catch (error: Throwable) {
                    if (error is ApiException && error.status == 401) {
                        clearSession("This phone was disconnected.")
                    } else if (error is ApiException && isRejected(error)) {
                        timerPending = false
                        setMessage(error.message ?: "Could not update the timer.")
                        onResult(false)
                    } else {
                        offlineTimerMessage("timer time saved on this phone")
                        onResult(true)
                    }
                    persistFocus()
                }
            } finally {
                timerCallInFlight = (timerCallInFlight - 1).coerceAtLeast(0)
            }
        }
    }

    fun moveSession(session: SessionDto, start: Instant, end: Instant) {
        saveSession(session.id, session.itemId.ifBlank { null }, start, end, session.description ?: "")
    }

    fun resizeSession(session: SessionDto, end: Instant) {
        saveSession(session.id, session.itemId.ifBlank { null }, instantOf(session.startTime), end, session.description ?: "")
    }

    fun deleteSession(id: String, onResult: (Boolean) -> Unit = {}) {
        if (_state.value.offline) {
            setMessage("Offline — calendar edits need a connection. Your timer keeps working.")
            onResult(false)
            return
        }
        val client = api ?: return
        viewModelScope.launch {
            try {
                client.deleteSession(id)
                loadToday()
                loadCalendar()
                setMessage("Entry deleted.")
                onResult(true)
            } catch (error: ApiException) {
                setMessage(error.message ?: "Could not delete this entry.")
                onResult(false)
            }
        }
    }

    fun openGoal(id: String) {
        _state.update { it.copy(selectedGoalId = id) }
    }

    fun closeGoal() {
        _state.update { it.copy(selectedGoalId = null) }
    }

    fun loadGoals(month: String? = null) {
        viewModelScope.launch {
            val client = api ?: return@launch
            val current = _state.value
            val target = month ?: current.goalsMonth.ifBlank { todayIn(current.zone).toString().take(7) }
            _state.update { it.copy(goalsLoading = true) }
            try {
                val response = client.goals(target)
                _state.update {
                    it.copy(
                        goals = response.goals,
                        goalsMonth = response.month.ifBlank { target },
                        goalsLoading = false,
                        offline = false,
                    )
                }
                persistCache()
            } catch (error: ApiException) {
                Log.e("Kairos", "loadGoals api failed", error)
                _state.update { it.copy(goalsLoading = false) }
                if (error.status == 401) clearSession("This phone was disconnected.")
                else setMessage(error.message ?: "Could not load habits.")
            } catch (error: Exception) {
                Log.e("Kairos", "loadGoals failed", error)
                _state.update { it.copy(offline = true, goalsLoading = false) }
                setMessage("Could not load habits.")
            }
        }
    }

    fun createGoal(
        name: String,
        itemIds: List<String>,
        targetSeconds: Long,
        periodType: String,
        daysOfWeek: List<Int>,
        startDate: LocalDate,
        endDate: LocalDate?,
        reminder: Boolean,
        onResult: (Boolean) -> Unit = {},
    ) {
        val client = api ?: return
        viewModelScope.launch {
            try {
                client.createGoal(
                    CreateGoalRequest(
                        name = name,
                        itemIds = itemIds,
                        targetSeconds = targetSeconds,
                        periodType = periodType,
                        daysOfWeek = daysOfWeek,
                        startDate = startDate.toString(),
                        endDate = endDate?.toString(),
                        reminder = reminder,
                    ),
                )
                loadGoals()
                setMessage("Habit created.")
                onResult(true)
            } catch (error: ApiException) {
                setMessage(error.message ?: "Could not create this goal.")
                onResult(false)
            }
        }
    }

    fun updateGoal(
        id: String,
        name: String,
        itemIds: List<String>,
        targetSeconds: Long,
        periodType: String,
        daysOfWeek: List<Int>,
        startDate: LocalDate,
        endDate: LocalDate?,
        reminder: Boolean,
        onResult: (Boolean) -> Unit = {},
    ) {
        val client = api ?: return
        viewModelScope.launch {
            try {
                client.updateGoal(
                    id,
                    CreateGoalRequest(
                        name = name,
                        itemIds = itemIds,
                        targetSeconds = targetSeconds,
                        periodType = periodType,
                        daysOfWeek = daysOfWeek,
                        startDate = startDate.toString(),
                        endDate = endDate?.toString(),
                        reminder = reminder,
                    ),
                )
                loadGoals()
                setMessage("Habit updated.")
                onResult(true)
            } catch (error: ApiException) {
                setMessage(error.message ?: "Could not update this goal.")
                onResult(false)
            }
        }
    }

    fun toggleGoalStatus(goal: GoalDto) {
        val client = api ?: return
        val next = if (goal.status == "PAUSED") "ACTIVE" else "PAUSED"
        viewModelScope.launch {
            try {
                client.updateGoal(goal.id, "{\"status\":\"$next\"}")
                loadGoals()
                setMessage(if (next == "PAUSED") "Habit paused." else "Habit resumed.")
            } catch (error: ApiException) {
                setMessage(error.message ?: "Could not update this goal.")
            }
        }
    }

    fun deleteGoal(goal: GoalDto) {
        val client = api ?: return
        viewModelScope.launch {
            try {
                client.deleteGoal(goal.id)
                loadGoals()
                if (_state.value.selectedGoalId == goal.id) closeGoal()
                setMessage("Habit archived.")
            } catch (error: ApiException) {
                setMessage(error.message ?: "Could not archive this goal.")
            }
        }
    }

    private fun queueSession(pending: PendingSession, markOffline: Boolean = true) {
        val list = store.readPendingSessions() + pending
        store.savePendingSessions(list)
        _state.update { it.copy(pendingCount = list.size, offline = it.offline || markOffline) }
    }

    private suspend fun reconcileOfflineTimer(client: ApiClient): Boolean {
        var conflict = false
        val pending = store.readPendingSessions().toMutableList()
        while (pending.isNotEmpty()) {
            val item = pending.first()
            try {
                if (item.baselineTimerId != null) {
                    val current = client.timer().timer
                    if (current != null && current.id == item.baselineTimerId) {
                        client.updateTimer(
                            itemId = item.itemId ?: "",
                            description = item.description,
                            billable = item.billable,
                        )
                        item.durationSeconds?.let { client.updateElapsed(it.coerceIn(1, 86_400)) }
                        client.stopTimer()
                    } else {
                        // Another device already finalized the baseline timer.
                        conflict = true
                    }
                } else {
                    val start = Instant.parse(item.startTime)
                    val end = Instant.parse(item.endTime)
                    if (item.pomodoro) {
                        client.savePomodoro(item.itemId, start, end, item.description)
                    } else {
                        client.createSession(item.itemId, start, end, item.description, item.billable)
                    }
                }
                pending.removeAt(0)
                store.savePendingSessions(pending.toList())
                _state.update { it.copy(pendingCount = pending.size) }
            } catch (error: ApiException) {
                if (error.status == 401) throw error
                if (isConnectivityError(error)) throw error
                // Invalid or stale offline draft: drop it rather than blocking sync forever.
                conflict = true
                pending.removeAt(0)
                store.savePendingSessions(pending.toList())
                _state.update { it.copy(pendingCount = pending.size) }
            } catch (error: Exception) {
                throw error
            }
        }

        if (timerPending || _state.value.timer?.isLocal == true) {
            val latest = client.timer().timer
            val local = _state.value.timer
            var finalTimer: TimerDto? = latest
            if (local == null) {
                finalTimer = latest
            } else if (local.isLocal) {
                if (latest != null) conflict = true
                val elapsed = local.elapsedSeconds(System.currentTimeMillis()).coerceIn(0, 86_400)
                var response = try {
                    client.startTimer(local.itemId.ifBlank { null }, local.note, elapsed, local.billable)
                } catch (error: ApiException) {
                    if (error.status == 401) throw error
                    if (isConnectivityError(error)) throw error
                    conflict = true
                    client.startTimer(null, local.note, elapsed, local.billable)
                }
                var result = response.timer
                if (!local.running) {
                    result = client.pauseTimer().timer
                }
                if (result != null) {
                    val mapped = toActiveTimer(result)
                    _state.update {
                        it.copy(
                            timer = mapped,
                            selectedProjectId = if (result.isUnassigned) "" else result.itemId,
                            note = result.description ?: it.note,
                        )
                    }
                } else {
                    _state.update { it.copy(timer = null) }
                }
                finalTimer = result
            } else if (latest != null && latest.id == local.serverId) {
                val elapsed = local.elapsedSeconds(System.currentTimeMillis()).coerceIn(0, 86_400)
                try {
                    var updated = client.updateTimer(
                        itemId = local.itemId,
                        description = local.note,
                        billable = local.billable,
                    ).timer
                    updated = client.updateElapsed(elapsed).timer ?: updated
                    if (updated != null && updated.isRunning != local.running) {
                        updated = if (local.running) {
                            client.resumeTimer().timer
                        } else {
                            client.pauseTimer().timer
                        }
                    }
                    if (updated != null) {
                        val mapped = toActiveTimer(updated)
                        _state.update {
                            it.copy(
                                timer = mapped,
                                selectedProjectId = if (updated.isUnassigned) "" else updated.itemId,
                                note = updated.description ?: it.note,
                            )
                        }
                        finalTimer = updated
                    } else {
                        finalTimer = null
                    }
                } catch (error: ApiException) {
                    if (error.status == 401) throw error
                    if (isConnectivityError(error)) throw error
                    conflict = true
                    finalTimer = client.timer().timer
                    val mapped = finalTimer?.let { toActiveTimer(it) }
                    _state.update {
                        it.copy(
                            timer = mapped,
                            selectedProjectId = if (mapped == null) it.selectedProjectId else mapped.itemId,
                            note = mapped?.note ?: it.note,
                        )
                    }
                }
            } else {
                // The baseline timer was stopped or replaced on another device.
                conflict = true
                finalTimer = latest
                val mapped = latest?.let { toActiveTimer(it) }
                _state.update {
                    it.copy(
                        timer = mapped,
                        selectedProjectId = if (mapped == null) it.selectedProjectId else mapped.itemId,
                        note = mapped?.note ?: it.note,
                    )
                }
            }
            markSynced(finalTimer)
            _state.update {
                it.copy(
                    offline = false,
                    todaySessions = it.todaySessions.filterNot { session ->
                        session.id.startsWith("local-") || session.id.startsWith("pending-")
                    },
                    calendarSessions = it.calendarSessions.filterNot { session ->
                        session.id.startsWith("local-") || session.id.startsWith("pending-")
                    },
                )
            }
            persistFocus()
        }
        return conflict
    }

    fun updateTimerReminder(enabled: Boolean, minutes: Int, repeatMinutes: Int) {
        val previous = _state.value.me?.user ?: return
        _state.update {
            it.copy(
                me = it.me?.copy(
                    user = it.me.user.copy(
                        timerReminderEnabled = enabled,
                        timerReminderMinutes = minutes,
                        timerReminderRepeatMinutes = repeatMinutes,
                    ),
                ),
            )
        }
        updateService()
        viewModelScope.launch {
            try {
                api?.updatePreferences(enabled, minutes, repeatMinutes)
            } catch (_: Exception) {
                _state.update { it.copy(me = it.me?.copy(user = previous)) }
                setMessage("Could not save reminder settings.")
            }
        }
    }

    private fun updateService() {
        val current = _state.value
        val timer = current.timer
        val reminderUser = current.me?.user
        val notificationPalette = TimerThemeCatalog
            .appPalette(current.timerThemeId, current.timerAccentHex)
        fun notificationHex(color: androidx.compose.ui.graphics.Color): String =
            "#%06X".format(color.toArgb() and 0xFFFFFF)
        val notificationColor = notificationHex(notificationPalette.accent)
        val notificationForeground = notificationHex(notificationPalette.onAccent)
        val notificationBackground = notificationHex(notificationPalette.bg)
        val notificationSurface = notificationHex(notificationPalette.surface)
        val notificationSurfaceAlt = notificationHex(notificationPalette.surfaceAlt)
        val notificationText = notificationHex(notificationPalette.text)
        val notificationTextMuted = notificationHex(notificationPalette.textMuted)
        if (timer != null) {
            FocusService.start(
                context = context,
                title = timer.itemName.ifBlank { "Timer" },
                projectName = timer.itemName.ifBlank { "No project" },
                elapsedSeconds = timer.elapsedSeconds(),
                countDown = false,
                endAt = null,
                elapsedRemainderMs = timer.elapsedRemainderMs,
                color = notificationColor,
                iconForeground = notificationForeground,
                themeBackground = notificationBackground,
                themeSurface = notificationSurface,
                themeSurfaceAlt = notificationSurfaceAlt,
                themeText = notificationText,
                themeTextMuted = notificationTextMuted,
                reminderEnabled = reminderUser?.timerReminderEnabled ?: true,
                reminderMinutes = reminderUser?.timerReminderMinutes ?: 120,
                reminderRepeatMinutes = reminderUser?.timerReminderRepeatMinutes ?: 30,
                sessionKey = timer.serverId ?: "local-${timer.startedAt}",
                paused = !timer.running,
            )
            return
        }
        val pomodoro = current.pomodoro
        if (pomodoro.engaged) {
            val project = current.projects.firstOrNull { it.item.id == pomodoro.projectId }
            FocusService.start(
                context = context,
                title = pomodoro.phaseLabel,
                projectName = project?.item?.name ?: "Pomodoro",
                elapsedSeconds = pomodoro.elapsedSeconds(),
                countDown = true,
                endAt = if (pomodoro.running) pomodoro.phaseEndEpochMs else null,
                color = notificationColor,
                iconForeground = notificationForeground,
                themeBackground = notificationBackground,
                themeSurface = notificationSurface,
                themeSurfaceAlt = notificationSurfaceAlt,
                themeText = notificationText,
                themeTextMuted = notificationTextMuted,
                totalSeconds = pomodoro.phaseTotalSeconds,
                reminderEnabled = false,
                sessionKey = "pomodoro-${pomodoro.phaseStartedAtEpochMs ?: 0}",
                paused = !pomodoro.running,
                pausedRemainingSeconds = if (pomodoro.running) null else pomodoro.remainingSeconds,
            )
        } else {
            FocusService.stop(context)
        }
    }

    private fun sortSessions(list: List<SessionDto>): List<SessionDto> =
        list.sortedBy { instantOf(it.startTime) }

    private fun toActiveTimer(dto: TimerDto): ActiveTimer = ActiveTimer(
        serverId = dto.id,
        itemId = if (dto.isUnassigned) "" else dto.itemId,
        itemName = dto.itemName,
        itemColor = dto.itemColor,
        startedAt = instantOf(dto.startedAt).toEpochMilli(),
        baseElapsedSeconds = dto.elapsedSeconds,
        running = dto.isRunning,
        fetchedAt = System.currentTimeMillis(),
        note = dto.description ?: "",
        isLocal = false,
        billable = dto.billable,
    )

    private fun buildProjects(items: List<ItemDto>): List<ProjectOption> {
        val visible = items.filter { !it.isSystem && it.archivedAt == null }
        val byParent = visible.groupBy { it.parentId ?: "" }
        val options = mutableListOf(ProjectOption(ItemDto(id = "", name = "No project"), 0, "No project"))
        fun walk(parent: String, depth: Int) {
            byParent[parent]?.sortedWith(compareBy({ it.sortOrder }, { it.name.lowercase() }))?.forEach { item ->
                options.add(ProjectOption(item, depth, item.name))
                walk(item.id, depth + 1)
            }
        }
        walk("", 0)
        return options
    }

    private fun restoreLocalFocus() {
        val local = store.readLocalFocus() ?: return
        baselineKnown = true
        baselineTimerId = if (local.baselineKnown) {
            local.baselineTimerId
        } else {
            local.timer?.serverId?.takeIf { !local.timer.isLocal }
        }
        timerPending = local.timerPending || local.timer?.isLocal == true
        _state.update {
            it.copy(
                timer = local.timer,
                note = local.timer?.note ?: it.note,
                selectedProjectId = local.timer?.itemId ?: it.selectedProjectId,
                pomodoro = local.pomodoro,
                timerMode = if (local.pomodoro.engaged) FocusMode.POMODORO else it.timerMode,
                pendingBillable = local.pendingBillable,
                pendingCount = store.readPendingSessions().size,
            )
        }
    }

    private fun persistFocus() {
        val current = _state.value
        store.saveLocalFocus(
            LocalFocus(
                timer = current.timer,
                pomodoro = current.pomodoro,
                baselineTimerId = baselineTimerId,
                baselineKnown = baselineKnown,
                timerPending = timerPending,
                pendingBillable = current.pendingBillable,
            ),
        )
    }

    private fun persistCache() {
        val current = _state.value
        store.saveCache(
            CachedData(
                me = current.me,
                items = current.items,
                today = current.todaySessions,
                day = current.calendarSessions,
                goals = current.goals,
                goalsMonth = current.goalsMonth,
                savedAt = System.currentTimeMillis(),
            ),
        )
        persistFocus()
    }

    private fun prefillFromCache() {
        val cached = store.readCache() ?: return
        val me = cached.me ?: return
        val local = store.readLocalFocus()
        val zone = zoneOf(me.user)
        val today = todayIn(zone)
        val todayStart = instantAt(today, LocalTime.MIDNIGHT, zone).toEpochMilli()
        val freshToday = if (cached.savedAt >= todayStart) cached.today else emptyList()
        _state.update {
            it.copy(
                initialized = true,
                signedIn = true,
                offline = false,
                me = me,
                items = cached.items,
                projects = buildProjects(cached.items),
                todaySessions = freshToday,
                calendarSessions = cached.day,
                goals = cached.goals,
                goalsMonth = cached.goalsMonth,
                selectedDate = today,
                timer = local?.timer ?: cached.timer?.let { toActiveTimer(it) } ?: it.timer,
                note = local?.timer?.note ?: it.note,
                selectedProjectId = local?.timer?.itemId ?: it.selectedProjectId,
                pomodoro = local?.pomodoro ?: it.pomodoro,
                timerMode = if (local?.pomodoro?.engaged == true) FocusMode.POMODORO else it.timerMode,
                pendingBillable = local?.pendingBillable ?: it.pendingBillable,
                pendingCount = store.readPendingSessions().size,
                loading = true,
                now = System.currentTimeMillis(),
            )
        }
        syncThemeWithPlan(me.plan?.isPro == true)
        if (_state.value.timer != null || _state.value.pomodoro.engaged) updateService()
    }

    private fun applyCache(message: String) {
        val cached = store.readCache()
        val local = store.readLocalFocus()
        if (local != null) {
            baselineKnown = true
            baselineTimerId = if (local.baselineKnown) {
                local.baselineTimerId
            } else {
                local.timer?.serverId?.takeIf { !local.timer.isLocal }
            }
            timerPending = local.timerPending || local.timer?.isLocal == true
        }
        if (cached?.me != null) {
            val zone = zoneOf(cached.me.user)
            val today = todayIn(zone)
            val todayStart = instantAt(today, LocalTime.MIDNIGHT, zone).toEpochMilli()
            _state.update {
                it.copy(
                    me = cached.me,
                    items = cached.items,
                    projects = buildProjects(cached.items),
                    todaySessions = if (cached.savedAt >= todayStart) cached.today else emptyList(),
                    calendarSessions = cached.day,
                    goals = cached.goals,
                    goalsMonth = cached.goalsMonth,
                    selectedDate = if (cached.day.isEmpty()) today else it.selectedDate,
                    timer = local?.timer ?: cached.timer?.let { toActiveTimer(it) } ?: it.timer,
                    note = local?.timer?.note ?: it.note,
                    pomodoro = local?.pomodoro ?: it.pomodoro,
                    signedIn = true,
                    initialized = true,
                    offline = true,
                    message = message,
                    pendingCount = store.readPendingSessions().size,
                )
            }
            syncThemeWithPlan(cached.me.plan?.isPro == true)
            if (_state.value.timer != null || _state.value.pomodoro.engaged) updateService()
        } else {
            _state.update { it.copy(initialized = true, offline = true, message = message) }
        }
        scheduleMessageAutoClear(message)
    }

    override fun onCleared() {
        ticker?.cancel()
        timerSyncJob?.cancel()
        super.onCleared()
    }
}
