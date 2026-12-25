package live.kairos.android.data

import kotlinx.serialization.Serializable

@Serializable
data class UserDto(
    val id: String = "",
    val name: String = "",
    val email: String = "",
    val timezone: String = "UTC",
    val weekStartsOn: Int = 1,
    val timerReminderEnabled: Boolean = true,
    val timerReminderMinutes: Int = 120,
    val timerReminderRepeatMinutes: Int = 30,
)

@Serializable
data class WorkspaceDto(val id: String = "", val name: String = "")

@Serializable
data class PlanDto(
    val plan: String = "free",
    val isPro: Boolean = false,
    val provider: String? = null,
    val status: String? = null,
    val currentPeriodEnd: String? = null,
)

@Serializable
data class PlayVerifyResponse(val ok: Boolean = true, val plan: PlanDto = PlanDto())

@Serializable
data class MeResponse(
    val user: UserDto = UserDto(),
    val workspace: WorkspaceDto = WorkspaceDto(),
    val plan: PlanDto = PlanDto(),
)

@Serializable
data class ItemDto(
    val id: String = "",
    val name: String = "",
    val parentId: String? = null,
    val type: String? = null,
    val description: String? = null,
    val icon: String? = null,
    val color: String? = null,
    val isSystem: Boolean = false,
    val billable: Boolean? = null,
    val hourlyRateCents: Int? = null,
    val archivedAt: String? = null,
    val sortOrder: Int = 0,
)

@Serializable
data class ItemsResponse(val items: List<ItemDto> = emptyList())

@Serializable
data class ItemResponse(val item: ItemDto = ItemDto())

@Serializable
data class CreateItemRequest(
    val name: String,
    val parentId: String? = null,
    val color: String? = null,
    val description: String? = null,
)

@Serializable
data class UpdateItemRequest(
    val name: String,
    val parentId: String? = null,
    val color: String? = null,
    val description: String? = null,
)

@Serializable
data class TimerDto(
    val id: String = "",
    val itemId: String = "",
    val itemName: String = "No project",
    val itemColor: String? = null,
    val isUnassigned: Boolean = false,
    val status: String = "RUNNING",
    val startedAt: String = "",
    val accumulatedSeconds: Long = 0,
    val elapsedSeconds: Long = 0,
    val description: String? = null,
    val source: String = "TIMER",
    val billable: Boolean = false,
    val hourlyRateCents: Int? = null,
) {
    val isRunning: Boolean get() = status == "RUNNING"
}

@Serializable
data class TimerResponse(val timer: TimerDto? = null)

@Serializable
data class SessionDto(
    val id: String = "",
    val itemId: String = "",
    val itemName: String = "No project",
    val itemColor: String? = null,
    val itemIcon: String? = null,
    val itemArchived: Boolean? = null,
    val startTime: String = "",
    val endTime: String = "",
    val durationSeconds: Long = 0,
    val description: String? = null,
    val source: String = "TIMER",
)

@Serializable
data class SessionsResponse(val sessions: List<SessionDto> = emptyList())

@Serializable
data class GoalProgressDto(
    val actualSeconds: Long = 0,
    val targetSeconds: Long = 0,
    val percent: Double = 0.0,
    val remainingSeconds: Long = 0,
    val status: String = "in_progress",
    val periodLabel: String = "",
    val pace: Double = 0.0,
    val timeRemainingSeconds: Double = 0.0,
)

@Serializable
data class GoalStreakDto(
    val current: Int = 0,
    val longest: Int = 0,
    val consistency: Double = 0.0,
)

@Serializable
data class GoalDayDto(
    val date: String = "",
    val seconds: Long = 0,
    val targetSeconds: Long = 0,
    val percent: Double = 0.0,
    val scheduled: Boolean = true,
    val complete: Boolean = false,
    val future: Boolean = false,
)

@Serializable
data class GoalPeriodDto(
    val startKey: String = "",
    val label: String = "",
    val actualSeconds: Long = 0,
    val targetSeconds: Long = 0,
    val percent: Double = 0.0,
    val complete: Boolean = false,
)

@Serializable
data class GoalDto(
    val id: String = "",
    val name: String = "",
    val itemId: String = "",
    val itemName: String = "",
    val itemPath: String = "",
    val itemColor: String? = null,
    val status: String = "ACTIVE",
    val periodType: String = "DAILY",
    val targetSeconds: Long = 0,
    val daysOfWeek: List<Int> = emptyList(),
    val startDate: String = "",
    val endDate: String? = null,
    val isHabit: Boolean = false,
    val progress: GoalProgressDto = GoalProgressDto(),
    val streak: GoalStreakDto = GoalStreakDto(),
    val heatmap: List<GoalDayDto> = emptyList(),
    val periods: List<GoalPeriodDto> = emptyList(),
)

@Serializable
data class GoalsResponse(val month: String = "", val goals: List<GoalDto> = emptyList())

@Serializable
data class ExchangeResponse(
    val token: String = "",
    val user: UserDto = UserDto(),
    val workspace: WorkspaceDto? = null,
)

@Serializable
data class ExchangeRequest(val code: String, val verifier: String)

@Serializable
data class StartTimerRequest(
    val itemId: String?,
    val description: String,
    val billable: Boolean? = null,
)

@Serializable
data class UpdateTimerRequest(
    val itemId: String? = null,
    val description: String? = null,
    val billable: Boolean? = null,
)

@Serializable
data class SessionRequest(
    val itemId: String?,
    val startTime: String,
    val endTime: String,
    val description: String,
    val billable: Boolean? = null,
)

@Serializable
data class PomodoroRequest(
    val itemId: String?,
    val startTime: String,
    val endTime: String,
    val description: String,
)

@Serializable
data class CreateGoalRequest(
    val name: String,
    val itemIds: List<String>,
    val targetSeconds: Long,
    val periodType: String,
    val daysOfWeek: List<Int>,
    val startDate: String,
    val endDate: String?,
    val reminder: Boolean,
)

@Serializable
data class GoalMutationResponse(val id: String = "", val ok: Boolean = false)

@Serializable
data class ErrorResponse(val error: String? = null)

@Serializable
data class SimpleOk(val ok: Boolean = true)

data class ProjectOption(
    val item: ItemDto,
    val depth: Int,
    val label: String,
) {
    val display: String get() = if (depth == 0) label else "   ".repeat(depth) + "· " + label
}

fun effectiveItemBillable(items: List<ItemDto>, itemId: String?): Boolean {
    if (itemId.isNullOrBlank()) return false
    val byId = items.associateBy { it.id }
    var current = byId[itemId]
    var guard = 0
    while (current != null && guard < 100) {
        current.billable?.let { return it }
        current = current.parentId?.let(byId::get)
        guard++
    }
    return false
}

enum class FocusMode { STOPWATCH, POMODORO }

enum class PomodoroPhase { FOCUS, SHORT_BREAK, LONG_BREAK }

val PomodoroPhase.label: String
    get() = when (this) {
        PomodoroPhase.FOCUS -> "Focus"
        PomodoroPhase.SHORT_BREAK -> "Short break"
        PomodoroPhase.LONG_BREAK -> "Long break"
    }

@Serializable
data class ActiveTimer(
    val serverId: String?,
    val itemId: String,
    val itemName: String,
    val itemColor: String?,
    val startedAt: Long,
    val baseElapsedSeconds: Long,
    val running: Boolean,
    val fetchedAt: Long,
    val note: String,
    val isLocal: Boolean = false,
    /** Sub-second remainder kept across pause/resume so seconds stay accurate. */
    val elapsedRemainderMs: Long = 0,
    val billable: Boolean = false,
) {
    fun elapsedMilliseconds(now: Long = System.currentTimeMillis()): Long {
        val live = if (running) (now - fetchedAt).coerceAtLeast(0) else 0
        return baseElapsedSeconds * 1000 + elapsedRemainderMs.coerceIn(0, 999) + live
    }

    fun elapsedSeconds(now: Long = System.currentTimeMillis()): Long {
        if (!running) return baseElapsedSeconds
        return (elapsedMilliseconds(now) / 1000).coerceAtLeast(0)
    }
}

@Serializable
data class PomodoroState(
    val engaged: Boolean = false,
    val phase: PomodoroPhase = PomodoroPhase.FOCUS,
    val running: Boolean = false,
    val phaseTotalSeconds: Int = 25 * 60,
    val remainingSeconds: Int = 25 * 60,
    val phaseEndEpochMs: Long? = null,
    val phaseStartedAtEpochMs: Long? = null,
    val segmentStartedAtEpochMs: Long? = null,
    val focusedSeconds: Long = 0,
    val completed: Int = 0,
    val projectId: String = "",
    val note: String = "",
    val focusMinutes: Int = 25,
    val shortBreakMinutes: Int = 5,
    val longBreakMinutes: Int = 15,
    val rounds: Int = 4,
) {
    fun remainingNow(now: Long = System.currentTimeMillis()): Int {
        val end = phaseEndEpochMs
        if (!running || end == null) return remainingSeconds.coerceAtLeast(0)
        return (((end - now) / 1000).toInt()).coerceAtLeast(0)
    }

    fun progress(now: Long = System.currentTimeMillis()): Float {
        val total = phaseTotalSeconds.coerceAtLeast(1)
        return (1f - remainingNow(now).toFloat() / total).coerceIn(0f, 1f)
    }

    fun elapsedSeconds(now: Long = System.currentTimeMillis()): Long {
        if (!engaged || phase != PomodoroPhase.FOCUS) return 0
        val segment = if (running && segmentStartedAtEpochMs != null) {
            ((now - segmentStartedAtEpochMs!!) / 1000).coerceAtLeast(0)
        } else 0
        return (focusedSeconds + segment).coerceIn(0, focusMinutes * 60L)
    }

    val phaseLabel: String
        get() = when (phase) {
            PomodoroPhase.FOCUS -> "Focus"
            PomodoroPhase.SHORT_BREAK -> "Short break"
            PomodoroPhase.LONG_BREAK -> "Long break"
        }
}
