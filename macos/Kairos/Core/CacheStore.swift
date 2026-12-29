import Foundation

struct OfflineSessionDraft: Codable, Identifiable {
    let id: String
    let itemId: String?
    let itemName: String
    let itemColor: String?
    let description: String
    let startTime: Date
    let endTime: Date
    let durationSeconds: Int
    let fromBaselineTimer: Bool
    let baselineTimerId: String?
    var billable: Bool? = nil
}

struct OfflineTimerState: Codable {
    var baselineTimer: TimerDTO?
    var baselineKnown: Bool = false
    var localStartedAt: Date?
    var completed: [OfflineSessionDraft] = []
    var pending: Bool = false
}

struct CacheSnapshot: Codable {
    var me: MeResponse?
    var items: [ItemDTO]
    var timer: TimerDTO?
    var timerFetchedAt: Date?
    var dayKey: String?
    var sessions: [SessionDTO]
    var calendarSessions: [SessionDTO]?
    var goals: [GoalDTO]?
    var pendingElapsedSeconds: Int?
    var habitsMonth: String?
    var habitDays: [GoalDayDTO]?
    var habitsMonthLabel: String?
    var habitsTodayKey: String?
    var offlineTimer: OfflineTimerState?
    var savedAt: Date
}

enum CacheStore {
    private static var url: URL {
        let support = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        let directory = support.appending(path: "Kairos", directoryHint: .isDirectory)
        try? FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
        return directory.appending(path: "cache.json")
    }

    static func load() -> CacheSnapshot? {
        guard let data = try? Data(contentsOf: url) else { return nil }
        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .iso8601
        return try? decoder.decode(CacheSnapshot.self, from: data)
    }

    static func save(_ snapshot: CacheSnapshot) {
        let encoder = JSONEncoder()
        encoder.dateEncodingStrategy = .iso8601
        guard let data = try? encoder.encode(snapshot) else { return }
        try? data.write(to: url, options: .atomic)
    }

    static func clear() {
        try? FileManager.default.removeItem(at: url)
    }
}
