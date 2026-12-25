package live.kairos.android.data

import android.content.Context
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json

@Serializable
data class CachedData(
    val me: MeResponse? = null,
    val items: List<ItemDto> = emptyList(),
    val timer: TimerDto? = null,
    val today: List<SessionDto> = emptyList(),
    val day: List<SessionDto> = emptyList(),
    val goals: List<GoalDto> = emptyList(),
    val goalsMonth: String = "",
    val savedAt: Long = 0,
)

@Serializable
data class PendingSession(
    val itemId: String?,
    val startTime: String,
    val endTime: String,
    val description: String,
    val pomodoro: Boolean = false,
    /** Set when this is a timer that existed on the server and was stopped offline. */
    val baselineTimerId: String? = null,
    val durationSeconds: Long? = null,
    val billable: Boolean? = null,
)

@Serializable
data class LocalFocus(
    val timer: ActiveTimer? = null,
    val pomodoro: PomodoroState = PomodoroState(),
    val baselineTimerId: String? = null,
    val baselineKnown: Boolean = false,
    val timerPending: Boolean = false,
    val pendingBillable: Boolean? = null,
)

class AppStore(context: Context) {
    private val prefs = context.getSharedPreferences("kairos_cache", Context.MODE_PRIVATE)
    private val json = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
    }

    fun saveCache(data: CachedData) {
        prefs.edit().putString(KEY_CACHE, json.encodeToString(data)).apply()
    }

    fun readCache(): CachedData? = prefs.getString(KEY_CACHE, null)?.let {
        runCatching { json.decodeFromString<CachedData>(it) }.getOrNull()
    }

    fun saveLocalFocus(data: LocalFocus) {
        prefs.edit().putString(KEY_FOCUS, json.encodeToString(data)).apply()
    }

    fun readLocalFocus(): LocalFocus? = prefs.getString(KEY_FOCUS, null)?.let {
        runCatching { json.decodeFromString<LocalFocus>(it) }.getOrNull()
    }

    fun savePendingSessions(sessions: List<PendingSession>) {
        prefs.edit().putString(KEY_PENDING, json.encodeToString(sessions)).apply()
    }

    fun readPendingSessions(): List<PendingSession> =
        prefs.getString(KEY_PENDING, null)?.let {
            runCatching { json.decodeFromString<List<PendingSession>>(it) }.getOrNull()
        } ?: emptyList()

    fun savePomodoroSettings(state: PomodoroState) {
        prefs.edit()
            .putInt("focusMinutes", state.focusMinutes)
            .putInt("shortBreakMinutes", state.shortBreakMinutes)
            .putInt("longBreakMinutes", state.longBreakMinutes)
            .putInt("rounds", state.rounds)
            .apply()
    }

    fun focusMinutes(): Int = prefs.getInt("focusMinutes", 25)
    fun shortBreakMinutes(): Int = prefs.getInt("shortBreakMinutes", 5)
    fun longBreakMinutes(): Int = prefs.getInt("longBreakMinutes", 15)
    fun rounds(): Int = prefs.getInt("rounds", 4)

    fun timerTheme(): String = prefs.getString(KEY_TIMER_THEME, DEFAULT_TIMER_THEME) ?: DEFAULT_TIMER_THEME
    fun saveTimerTheme(themeId: String) {
        prefs.edit().putString(KEY_TIMER_THEME, themeId).apply()
    }

    fun timerAccentColor(): String = prefs.getString(KEY_TIMER_ACCENT, DEFAULT_TIMER_ACCENT) ?: DEFAULT_TIMER_ACCENT
    fun saveTimerAccentColor(hex: String) {
        prefs.edit().putString(KEY_TIMER_ACCENT, hex).apply()
    }

    fun themeTrial(): Pair<String, Long>? {
        val id = prefs.getString(KEY_THEME_TRIAL_ID, null)?.takeIf { it.isNotBlank() } ?: return null
        val endsAt = prefs.getLong(KEY_THEME_TRIAL_ENDS_AT, 0L)
        if (endsAt <= 0L) return null
        return id to endsAt
    }

    fun saveThemeTrial(themeId: String, endsAt: Long) {
        prefs.edit()
            .putString(KEY_THEME_TRIAL_ID, themeId)
            .putLong(KEY_THEME_TRIAL_ENDS_AT, endsAt)
            .apply()
    }

    fun clearThemeTrial() {
        prefs.edit()
            .remove(KEY_THEME_TRIAL_ID)
            .remove(KEY_THEME_TRIAL_ENDS_AT)
            .apply()
    }

    fun habitStreaksExpanded(): Boolean = prefs.getBoolean(KEY_HABIT_STREAKS_EXPANDED, false)
    fun saveHabitStreaksExpanded(expanded: Boolean) {
        prefs.edit().putBoolean(KEY_HABIT_STREAKS_EXPANDED, expanded).apply()
    }

    fun clearAll() {
        val theme = timerTheme()
        val accent = timerAccentColor()
        val habitStreaksExpanded = habitStreaksExpanded()
        prefs.edit()
            .clear()
            .putString(KEY_TIMER_THEME, theme)
            .putString(KEY_TIMER_ACCENT, accent)
            .putBoolean(KEY_HABIT_STREAKS_EXPANDED, habitStreaksExpanded)
            .apply()
    }

    companion object {
        private const val KEY_CACHE = "cache"
        private const val KEY_FOCUS = "local_focus"
        private const val KEY_PENDING = "pending_sessions"
        private const val KEY_TIMER_THEME = "timer_theme"
        private const val KEY_TIMER_ACCENT = "timer_accent"
        private const val KEY_THEME_TRIAL_ID = "theme_trial_id"
        private const val KEY_THEME_TRIAL_ENDS_AT = "theme_trial_ends_at"
        private const val KEY_HABIT_STREAKS_EXPANDED = "habit_streaks_expanded"
        private const val DEFAULT_TIMER_THEME = "classic"
        private const val DEFAULT_TIMER_ACCENT = "#5B8CFF"
    }
}
