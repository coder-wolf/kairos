import Combine
import Foundation
import Network
import SwiftUI
import UserNotifications

@MainActor
final class AppModel: ObservableObject {
    static let shared = AppModel()

    @Published var me: MeResponse?
    @Published var items: [ItemDTO] = []
    @Published var timer: TimerDTO?
    @Published var sessions: [SessionDTO] = []
    @Published var calendarSessions: [SessionDTO] = []
    @Published var selectedDate = Date()
    @Published var section: AppSection = .timer
    @Published private(set) var dayChangeTick = 0
    @Published var signedIn = false
    @Published var loading = false
    @Published var offline = false
    @Published var message: String?
    @Published var lastSynced: Date?
    @Published var menuBarShowsTime = UserDefaults.standard.bool(forKey: "menuBarShowsTime") {
        didSet { UserDefaults.standard.set(menuBarShowsTime, forKey: "menuBarShowsTime") }
    }

    let pomodoro = PomodoroEngine()
    private var api: APIClient?
    private var pomodoroCancellable: AnyCancellable?
    private var timerFetchedAt = Date()
    private var syncTimer: Timer?
    private var timerMutationVersion = 0
    private var timerRefreshInFlight = false
    private var timerRefreshFailures = 0
    private var reminderTimer: Timer?
    private var retryTask: Task<Void, Never>?
    private var retryDelay: TimeInterval = 5
    private let monitor = NWPathMonitor()
    private var midnightTimer: Timer?
    private var dayChangeObserver: NSObjectProtocol?
    private var lastDayKey = ""
    private var followsToday = true

    init() {
        pomodoro.owner = self
        pomodoroCancellable = pomodoro.objectWillChange.sink { [weak self] _ in
            self?.objectWillChange.send()
        }
        #if DEBUG
        if ProcessInfo.processInfo.arguments.contains("--snapshot") { return }
        #endif
        startDayWatcher()
        startNetworkMonitor()
        if let token = Self.storedToken() {
            api = APIClient(token: token)
            signedIn = true
            startSync()
            Task { await bootstrap() }
        } else if let cache = CacheStore.load() {
            apply(cache)
        }
    }

    private static func storedToken() -> String? {
        #if DEBUG
        if let token = UserDefaults.standard.string(forKey: "debugToken"), !token.isEmpty {
            return token
        }
        #endif
        return TokenStore.token()
    }

    var timezone: TimeZone {
        TimeZone(identifier: me?.user.timezone ?? "") ?? .current
    }

    var isPro: Bool { me?.plan.isPro ?? false }

    var timerReminderEnabled: Bool { me?.user.reminderEnabled ?? true }
    var timerReminderMinutes: Int { me?.user.reminderMinutes ?? 120 }
    var timerReminderRepeatMinutes: Int { me?.user.reminderRepeatMinutes ?? 30 }

    var selectedDayKey: String {
        let formatter = DateFormatter()
        formatter.timeZone = timezone
        formatter.dateFormat = "yyyy-MM-dd"
        return formatter.string(from: selectedDate)
    }

    var itemOptions: [(item: ItemDTO, depth: Int, label: String)] {
        let visible = items.filter { $0.archivedAt == nil }
        let byParent = Dictionary(grouping: visible, by: { $0.parentId })
        var result: [(ItemDTO, Int, String)] = []
        func walk(_ parent: String?, depth: Int) {
            for item in (byParent[parent] ?? []).sorted(by: { ($0.sortOrder, $0.name) < ($1.sortOrder, $1.name) }) {
                result.append((item, depth, item.name))
                walk(item.id, depth: depth + 1)
            }
        }
        walk(nil, depth: 0)
        return result
    }

    func toggleTimer() async {
        if pomodoro.isActive {
            if pomodoro.running {
                pomodoro.pause()
            } else {
                pomodoro.resume()
            }
            return
        }
        if let timer {
            if timer.isRunning {
                await pauseTimer()
            } else {
                await resumeTimer()
            }
        } else {
            await startTimer(itemId: nil, description: "")
        }
    }

    func handleDeepLink(_ url: URL) {
        guard url.scheme == "kairos" else { return }
        if url.host == "calendar" {
            let formatter = DateFormatter()
            formatter.timeZone = timezone
            formatter.dateFormat = "yyyy-MM-dd"
            if let key = url.pathComponents.dropFirst().first, let date = formatter.date(from: key) {
                selectedDate = date
            } else {
                selectedDate = Date()
            }
            var calendar = Calendar(identifier: .gregorian)
            calendar.timeZone = timezone
            followsToday = calendar.isDateInToday(selectedDate)
            Task { await loadDay() }
        }
    }

    func elapsedSeconds(at date: Date = Date()) -> Int {
        guard let timer else { return 0 }
        if offline { return timer.elapsedSeconds }
        if timer.isRunning {
            return timer.elapsedSeconds + Int(max(0, date.timeIntervalSince(timerFetchedAt)))
        }
        return timer.elapsedSeconds
    }

    func bootstrap() async {
        guard let api else { return }
        loading = true
        defer { loading = false }
        do {
            async let me: MeResponse = api.get("me")
            async let items: ItemsResponse = api.get("items")
            async let timer: TimerResponse = api.get("timer")
            let (meValue, itemsValue, timerValue) = try await (me, items, timer)
            self.me = await syncDeviceTimezone(meValue)
            if followsToday, dayKey(for: selectedDate) != dayKey(for: Date()) {
                selectedDate = Date()
            }
            scheduleMidnight()
            self.items = itemsValue.items
            self.timer = timerValue.timer
            self.timerFetchedAt = Date()
            self.refreshTimerReminder()
            self.offline = false
            self.lastSynced = Date()
            self.signedIn = true
            self.startSync()
            self.message = nil
            self.retryDelay = 5
            self.retryTask?.cancel()
            await loadDay()
            persistCache()
            Notifications.requestIfNeeded()
        } catch {
            if let apiError = error as? APIError, apiError.status == 401 {
                signOut()
            } else {
                offline = true
                message = "Offline · showing the last synced state."
                lastSynced = CacheStore.load()?.savedAt ?? lastSynced
                if let cache = CacheStore.load() { apply(cache) }
                scheduleRetry()
            }
        }
    }

    /// Same contract as the web's TimezoneSync and the Android client: the Mac's
    /// own zone wins and is saved back to the profile, so the calendar renders
    /// and stamps entries in the zone the user actually reads off the clock.
    private func syncDeviceTimezone(_ me: MeResponse) async -> MeResponse {
        let device = TimeZone.current.identifier
        guard TimeZone(identifier: device) != nil, me.user.timezone != device else { return me }
        if let api {
            let _: SimpleOK? = try? await api.patch("preferences", json: ["timezone": device])
        }
        return MeResponse(
            user: me.user.withTimezone(device),
            workspace: me.workspace,
            plan: me.plan
        )
    }

    func refreshTimer() async {
        guard let api, !timerRefreshInFlight else { return }
        timerRefreshInFlight = true
        defer { timerRefreshInFlight = false }
        let version = timerMutationVersion
        do {
            let response: TimerResponse = try await api.get("timer")
            guard version == timerMutationVersion else { return }
            let previous = timer
            let changed = !Self.sameTimerState(previous, response.timer)
            if changed {
                timer = response.timer
                timerFetchedAt = Date()
                persistCache()
                refreshTimerReminder()
            }
            offline = false
            lastSynced = Date()
            timerRefreshFailures = 0
            if let previous, response.timer?.id != previous.id {
                await loadDay()
            }
        } catch {
            guard version == timerMutationVersion else { return }
            timerRefreshFailures += 1
            if timerRefreshFailures >= 2 {
                offline = true
                scheduleRetry()
            }
        }
    }

    private static func sameTimerState(_ a: TimerDTO?, _ b: TimerDTO?) -> Bool {
        guard let a, let b else { return a == nil && b == nil }
        return a.id == b.id
            && a.itemId == b.itemId
            && a.itemName == b.itemName
            && a.itemColor == b.itemColor
            && a.isUnassigned == b.isUnassigned
            && a.status == b.status
            && a.startedAt == b.startedAt
            && a.accumulatedSeconds == b.accumulatedSeconds
            && a.description == b.description
            && a.source == b.source
    }

    func startTimer(itemId: String?, description: String) async {
        guard !pomodoro.isActive else {
            message = "End the Pomodoro before starting the regular timer."
            return
        }
        guard let api else { return }
        await mutate {
            let payload: [String: Any] = ["itemId": itemId ?? NSNull(), "description": description]
            let response: TimerResponse = try await api.post("timer/start", json: payload)
            self.timer = response.timer
            self.timerFetchedAt = Date()
        }
        refreshTimerReminder()
    }

    func pauseTimer() async {
        guard let api else { return }
        await mutate {
            let response: TimerResponse = try await api.post("timer/pause")
            self.timer = response.timer
            self.timerFetchedAt = Date()
        }
        refreshTimerReminder()
    }

    func resumeTimer() async {
        guard !pomodoro.isActive else {
            message = "End the Pomodoro before resuming the regular timer."
            return
        }
        guard let api else { return }
        await mutate {
            let response: TimerResponse = try await api.post("timer/resume")
            self.timer = response.timer
            self.timerFetchedAt = Date()
        }
        refreshTimerReminder()
    }

    func stopTimer() async {
        if pomodoro.isActive {
            pomodoro.end()
            return
        }
        guard let api else { return }
        await mutate {
            let response: StopResponse = try await api.post("timer/stop")
            self.timer = response.timer
            self.timerFetchedAt = Date()
            await self.loadDay()
        }
        refreshTimerReminder()
    }

    func changeTimerItem(_ itemId: String?) async {
        guard let api else { return }
        await mutate {
            let payload: [String: Any] = ["itemId": itemId ?? NSNull()]
            let response: TimerResponse = try await api.patch("timer", json: payload)
            self.timer = response.timer
            self.timerFetchedAt = Date()
        }
        refreshTimerReminder()
    }

    func updateTimerDescription(_ description: String) async {
        guard let api, timer != nil else { return }
        timerMutationVersion += 1
        defer { timerMutationVersion += 1 }
        do {
            let response: TimerResponse = try await api.patch("timer", json: ["description": description])
            timer = response.timer
            timerFetchedAt = Date()
            persistCache()
        } catch {
            message = (error as? LocalizedError)?.errorDescription ?? "Could not save the description."
        }
    }

    func updateTimerReminder(enabled: Bool, minutes: Int, repeatMinutes: Int) async {
        guard let api else { return }
        do {
            let _: SimpleOK = try await api.patch("preferences", json: [
                "timerReminderEnabled": enabled,
                "timerReminderMinutes": minutes,
                "timerReminderRepeatMinutes": repeatMinutes
            ])
            if let current = me {
                me = MeResponse(
                    user: current.user.withTimerReminder(
                        enabled: enabled,
                        minutes: minutes,
                        repeatMinutes: repeatMinutes
                    ),
                    workspace: current.workspace,
                    plan: current.plan
                )
            }
            if let timer {
                UserDefaults.standard.removeObject(forKey: reminderSlotKey(for: timer))
            }
            persistCache()
            refreshTimerReminder()
        } catch {
            message = (error as? LocalizedError)?.errorDescription ?? "Could not save the reminder settings."
        }
    }

    func loadDay() async {
        await loadCalendar()
    }

    func loadCalendar() async {
        guard let api else { return }
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = timezone
        let center = calendar.startOfDay(for: selectedDate)
        guard
            let start = calendar.date(byAdding: .day, value: -3, to: center),
            let end = calendar.date(byAdding: .day, value: 4, to: center)
        else { return }
        let dayEnd = calendar.date(byAdding: .day, value: 1, to: center) ?? end

        let formatter = ISO8601DateFormatter()
        do {
            let response: SessionsResponse = try await api.get("sessions", query: [
                URLQueryItem(name: "from", value: formatter.string(from: start)),
                URLQueryItem(name: "to", value: formatter.string(from: end))
            ])
            calendarSessions = response.sessions
            sessions = response.sessions.filter { $0.startTime < dayEnd && $0.endTime > center }
            offline = false
            lastSynced = Date()
            retryDelay = 5
            retryTask?.cancel()
            persistCache()
        } catch {
            offline = true
            scheduleRetry()
        }
    }

    @discardableResult
    func saveSession(
        id: String?,
        itemId: String?,
        start: Date,
        end: Date,
        description: String
    ) async -> Bool {
        guard !offline else {
            message = "Reconnect to edit the day."
            return false
        }
        guard let api else { return false }
        guard end > start else {
            message = "End time must be after the start time."
            return false
        }

        let formatter = ISO8601DateFormatter()
        let payload: [String: Any] = [
            "itemId": itemId ?? NSNull(),
            "startTime": formatter.string(from: start),
            "endTime": formatter.string(from: end),
            "description": description
        ]

        do {
            if let id {
                let _: SessionWriteResponse = try await api.patch("sessions/\(id)", json: payload)
            } else {
                let _: SessionWriteResponse = try await api.post("sessions", json: payload)
            }
            await loadCalendar()
            return true
        } catch {
            message = (error as? LocalizedError)?.errorDescription ?? "Could not save this entry."
            return false
        }
    }

    @discardableResult
    func deleteSession(id: String) async -> Bool {
        guard !offline else {
            message = "Reconnect to edit the day."
            return false
        }
        guard let api else { return false }
        do {
            let _: SimpleOK = try await api.delete("sessions/\(id)")
            await loadCalendar()
            return true
        } catch {
            message = (error as? LocalizedError)?.errorDescription ?? "Could not delete this entry."
            return false
        }
    }

    func moveDay(by days: Int) async {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = timezone
        selectedDate = calendar.date(byAdding: .day, value: days, to: selectedDate) ?? selectedDate
        followsToday = calendar.isDateInToday(selectedDate)
    }

    func goToToday() async {
        selectedDate = Date()
        followsToday = true
    }

    func savePomodoro(start: Date, end: Date, description: String, itemId: String?) async {
        guard let api else { return }
        let formatter = ISO8601DateFormatter()
        do {
            let payload: [String: Any] = [
                "itemId": itemId ?? NSNull(),
                "startTime": formatter.string(from: start),
                "endTime": formatter.string(from: end),
                "description": description
            ]
            let _: [String: String] = try await api.post("pomodoro/sessions", json: payload)
            await loadDay()
        } catch {
            message = (error as? LocalizedError)?.errorDescription ?? "Could not save the focus block."
        }
    }

    func signIn() async {
        loading = true
        defer { loading = false }
        do {
            let token = try await DesktopAuth().authenticate()
            TokenStore.save(token: token)
            api = APIClient(token: token)
            signedIn = true
            await bootstrap()
        } catch {
            message = (error as? LocalizedError)?.errorDescription ?? "Could not connect this Mac."
        }
    }

    func signOut() {
        if let api {
            Task {
                let _: SimpleOK? = try? await api.post("devices/revoke")
            }
        }
        TokenStore.delete()
        CacheStore.clear()
        api = nil
        me = nil
        items = []
        timer = nil
        sessions = []
        signedIn = false
        offline = false
        lastSynced = nil
        syncTimer?.invalidate()
        syncTimer = nil
        reminderTimer?.invalidate()
        reminderTimer = nil
        retryTask?.cancel()
        retryTask = nil
        retryDelay = 5
        midnightTimer?.invalidate()
        midnightTimer = nil
        pomodoro.reset()
    }

    func openWeb(_ path: String) {
        if let url = URL(string: "https://kairos-app.live\(path)") {
            NSWorkspace.shared.open(url)
        }
    }

    private func mutate(_ operation: @escaping () async throws -> Void) async {
        timerMutationVersion += 1
        loading = true
        defer {
            loading = false
            timerMutationVersion += 1
        }
        do {
            try await operation()
            offline = false
            lastSynced = Date()
            message = nil
            persistCache()
        } catch {
            message = (error as? LocalizedError)?.errorDescription ?? "Something went wrong."
            offline = true
            scheduleRetry()
        }
    }

    private func apply(_ cache: CacheSnapshot) {
        me = cache.me
        items = cache.items
        timer = cache.timer
        timerFetchedAt = cache.savedAt
        sessions = cache.sessions
        calendarSessions = cache.calendarSessions ?? cache.sessions
        lastSynced = cache.savedAt
        if let dayKey = cache.dayKey {
            let formatter = DateFormatter()
            formatter.timeZone = timezone
            formatter.dateFormat = "yyyy-MM-dd"
            if let date = formatter.date(from: dayKey) { selectedDate = date }
        }
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = timezone
        followsToday = calendar.isDateInToday(selectedDate)
        offline = true
        refreshTimerReminder()
    }

    private func persistCache() {
        CacheStore.save(CacheSnapshot(
            me: me,
            items: items,
            timer: timer,
            dayKey: selectedDayKey,
            sessions: sessions,
            calendarSessions: calendarSessions,
            savedAt: Date()
        ))
    }

    private func refreshTimerReminder() {
        guard me?.user.reminderEnabled ?? true, timer?.isRunning == true else {
            reminderTimer?.invalidate()
            reminderTimer = nil
            return
        }
        if reminderTimer == nil {
            let repeating = Timer(timeInterval: 1, repeats: true) { [weak self] _ in
                Task { @MainActor in self?.checkTimerReminder() }
            }
            RunLoop.main.add(repeating, forMode: .common)
            reminderTimer = repeating
        }
        checkTimerReminder()
    }

    private func checkTimerReminder(at date: Date = Date()) {
        guard let timer, timer.isRunning else { return }
        let user = me?.user
        guard user?.reminderEnabled ?? true else { return }
        let thresholdSeconds = max(1, user?.reminderMinutes ?? 120) * 60
        let repeatSeconds = max(0, user?.reminderRepeatMinutes ?? 30) * 60
        let elapsed = elapsedSeconds(at: date)
        guard elapsed >= thresholdSeconds else { return }

        let slot = repeatSeconds > 0 ? (elapsed - thresholdSeconds) / repeatSeconds : 0
        let defaults = UserDefaults.standard
        let key = reminderSlotKey(for: timer)
        let lastSlot = defaults.object(forKey: key) as? Int ?? -1
        guard slot > lastSlot else { return }
        defaults.set(slot, forKey: key)

        let name = timer.itemName.isEmpty ? "Your timer" : timer.itemName
        Notifications.send(
            title: "Timer still running",
            body: "\(name) has been running for \(Theme.duration(elapsed)). Stop it or keep going?"
        )
    }

    private func reminderSlotKey(for timer: TimerDTO) -> String {
        // The server keeps the same timer id across pause/resume and assigns a new
        // id for every new timer session, so this is stable within a session.
        "timerReminder.lastSlot.\(timer.id)"
    }

    private func startSync() {
        syncTimer?.invalidate()
        let timer = Timer(timeInterval: 3, repeats: true) { [weak self] _ in
            Task { @MainActor in
                guard let self, self.signedIn else { return }
                self.checkDayChange()
                if self.offline {
                    await self.bootstrap()
                } else {
                    await self.refreshTimer()
                }
            }
        }
        RunLoop.main.add(timer, forMode: .common)
        syncTimer = timer
    }

    private func startDayWatcher() {
        lastDayKey = dayKey(for: Date())
        if dayChangeObserver == nil {
            dayChangeObserver = NotificationCenter.default.addObserver(
                forName: Notification.Name("NSCalendarDayChangedNotification"),
                object: nil,
                queue: .main
            ) { [weak self] _ in
                Task { @MainActor in self?.checkDayChange() }
            }
        }
        scheduleMidnight()
    }

    private func scheduleMidnight() {
        midnightTimer?.invalidate()
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = timezone
        let start = calendar.startOfDay(for: Date())
        guard let next = calendar.date(byAdding: .day, value: 1, to: start) else { return }
        let interval = max(1, next.timeIntervalSinceNow + 0.2)
        let timer = Timer(timeInterval: interval, repeats: false) { [weak self] _ in
            Task { @MainActor in self?.checkDayChange() }
        }
        RunLoop.main.add(timer, forMode: .common)
        midnightTimer = timer
    }

    private func checkDayChange() {
        let key = dayKey(for: Date())
        guard key != lastDayKey else {
            scheduleMidnight()
            return
        }
        lastDayKey = key
        dayChangeTick += 1
        if followsToday {
            selectedDate = Date()
            Task { await loadCalendar() }
        }
        scheduleMidnight()
    }

    private func dayKey(for date: Date) -> String {
        let formatter = DateFormatter()
        formatter.timeZone = timezone
        formatter.dateFormat = "yyyy-MM-dd"
        return formatter.string(from: date)
    }

    private func startNetworkMonitor() {
        monitor.pathUpdateHandler = { [weak self] path in
            guard path.status == .satisfied else { return }
            Task { @MainActor in
                guard let self, self.signedIn, self.offline else { return }
                await self.bootstrap()
            }
        }
        monitor.start(queue: DispatchQueue(label: "live.kairos-app.mac.network"))
    }

    private func scheduleRetry() {
        guard signedIn else { return }
        retryTask?.cancel()
        let delay = retryDelay
        retryDelay = min(300, retryDelay * 2)
        retryTask = Task { [weak self] in
            try? await Task.sleep(for: .seconds(delay))
            guard !Task.isCancelled, let self else { return }
            await self.bootstrap()
        }
    }
}

private extension Optional {
    var isNilOrPast: Bool {
        guard let self else { return true }
        if let date = self as? Date { return date <= Date() }
        return false
    }
}
