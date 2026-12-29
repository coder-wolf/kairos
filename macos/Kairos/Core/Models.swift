import Foundation

struct MeResponse: Codable {
    let user: UserDTO
    let workspace: WorkspaceDTO
    let plan: PlanDTO
}

struct UserDTO: Codable {
    let id: String
    let name: String
    let email: String
    let timezone: String
    let weekStartsOn: Int
    let weekendDays: [Int]
    let timerReminderEnabled: Bool?
    let timerReminderMinutes: Int?
    let timerReminderRepeatMinutes: Int?

    init(
        id: String,
        name: String,
        email: String,
        timezone: String,
        weekStartsOn: Int,
        weekendDays: [Int],
        timerReminderEnabled: Bool? = nil,
        timerReminderMinutes: Int? = nil,
        timerReminderRepeatMinutes: Int? = nil
    ) {
        self.id = id
        self.name = name
        self.email = email
        self.timezone = timezone
        self.weekStartsOn = weekStartsOn
        self.weekendDays = weekendDays
        self.timerReminderEnabled = timerReminderEnabled
        self.timerReminderMinutes = timerReminderMinutes
        self.timerReminderRepeatMinutes = timerReminderRepeatMinutes
    }

    var reminderEnabled: Bool { timerReminderEnabled ?? true }
    var reminderMinutes: Int { timerReminderMinutes ?? 120 }
    var reminderRepeatMinutes: Int { timerReminderRepeatMinutes ?? 30 }

    func withTimerReminder(enabled: Bool, minutes: Int, repeatMinutes: Int) -> UserDTO {
        UserDTO(
            id: id,
            name: name,
            email: email,
            timezone: timezone,
            weekStartsOn: weekStartsOn,
            weekendDays: weekendDays,
            timerReminderEnabled: enabled,
            timerReminderMinutes: minutes,
            timerReminderRepeatMinutes: repeatMinutes
        )
    }

    func withTimezone(_ identifier: String) -> UserDTO {
        UserDTO(
            id: id,
            name: name,
            email: email,
            timezone: identifier,
            weekStartsOn: weekStartsOn,
            weekendDays: weekendDays,
            timerReminderEnabled: timerReminderEnabled,
            timerReminderMinutes: timerReminderMinutes,
            timerReminderRepeatMinutes: timerReminderRepeatMinutes
        )
    }
}

struct WorkspaceDTO: Codable {
    let id: String
    let name: String
    let icon: String?
}

struct PlanDTO: Codable {
    let plan: String
    let isPro: Bool
}

struct ItemDTO: Codable, Identifiable, Hashable {
    let id: String
    let name: String
    let parentId: String?
    let type: String?
    let icon: String?
    let color: String?
    let isSystem: Bool
    let archivedAt: Date?
    let sortOrder: Int
    var billable: Bool? = nil

    var isUnassigned: Bool { isSystem }
}

struct ItemsResponse: Codable {
    let items: [ItemDTO]
}

struct TimerDTO: Codable, Equatable {
    let id: String
    let itemId: String
    let itemName: String
    let itemColor: String?
    let isUnassigned: Bool
    let status: String
    let startedAt: Date
    let accumulatedSeconds: Int
    let elapsedSeconds: Int
    let description: String?
    let source: String
    var billable: Bool? = nil

    var isRunning: Bool { status == "RUNNING" }
    var isBillable: Bool { billable ?? false }
}

struct TimerResponse: Codable {
    let timer: TimerDTO?
}

struct StopResponse: Codable {
    let timer: TimerDTO?
    let session: String?
}

struct SessionDTO: Codable, Identifiable, Equatable {
    let id: String
    let itemId: String
    let itemName: String
    let itemColor: String?
    let itemIcon: String?
    let itemArchived: Bool?
    let startTime: Date
    let endTime: Date
    let durationSeconds: Int
    let description: String?
    let source: String
}

struct SessionsResponse: Codable {
    let sessions: [SessionDTO]
}

struct SessionWriteResponse: Codable {
    let id: String
}

struct ExchangeResponse: Codable {
    let token: String
    let user: HandoffUser
    let workspace: HandoffWorkspace?

    struct HandoffUser: Codable {
        let id: String
        let name: String
        let email: String
    }

    struct HandoffWorkspace: Codable {
        let id: String
        let name: String
    }
}

struct SimpleOK: Codable {
    let ok: Bool
}

struct APIErrorBody: Codable {
    let error: String?
}

struct GoalsResponse: Codable {
    let month: String
    let monthLabel: String
    let todayKey: String
    let days: [GoalDayDTO]
    let goals: [GoalDTO]
}

struct GoalDayDTO: Codable, Identifiable, Equatable {
    let key: String
    let day: Int
    let weekday: Int
    let isToday: Bool
    let isWeekend: Bool
    let isFuture: Bool

    var id: String { key }
}

struct GoalDTO: Codable, Identifiable, Equatable {
    let id: String
    let name: String
    let itemId: String
    let itemName: String
    let itemPath: String
    let itemColor: String?
    let status: String
    let periodType: String
    let targetSeconds: Int
    let daysOfWeek: [Int]
    let startDate: Date
    let endDate: Date?
    let isHabit: Bool
    let progress: GoalProgressDTO
    let streak: GoalStreakDTO?
    let cells: [String: GoalCellDTO]
    let expectedDailySeconds: Double
    let monthSeconds: Int
    let heatmap: [GoalHeatmapDayDTO]
}

struct GoalProgressDTO: Codable, Equatable {
    let actualSeconds: Int
    let targetSeconds: Int
    let percent: Double
    let remainingSeconds: Int
    let status: String
    let periodLabel: String
    let pace: Double
    let timeRemainingSeconds: Double
}

struct GoalStreakDTO: Codable, Equatable {
    let current: Int
    let longest: Int
    let consistency: Double
}

struct GoalCellDTO: Codable, Equatable {
    let seconds: Int
    let scheduled: Bool
    let active: Bool
}

struct GoalHeatmapDayDTO: Codable, Equatable, Identifiable {
    let key: String
    let label: String
    let seconds: Int
    let percent: Double
    let level: Int
    let active: Bool
    let scheduled: Bool
    let isFuture: Bool
    let isToday: Bool

    var id: String { key }
}
