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
    @Published var timer: TimerDTO? {
        didSet { captureTrackedProject(from: timer) }
    }
    @Published var pendingBillable: Bool?
    @Published var pendingElapsedSeconds = 0
    @Published var lastTrackedItemId: String? = UserDefaults.standard.string(forKey: "lastTrackedItemId") {
        didSet {
            guard !ProcessInfo.processInfo.arguments.contains("--snapshot") else { return }
            if let lastTrackedItemId, !lastTrackedItemId.isEmpty {
                UserDefaults.standard.set(lastTrackedItemId, forKey: "lastTrackedItemId")
            } else {
                UserDefaults.standard.removeObject(forKey: "lastTrackedItemId")
            }
        }
    }
    @Published var sessions: [SessionDTO] = []
    @Published var calendarSessions: [SessionDTO] = []
    @Published var goals: [GoalDTO] = []
    @Published var habitDays: [GoalDayDTO] = []
    @Published var habitsMonth = ""
    @Published var habitsMonthLabel = ""
    @Published var habitsTodayKey = ""
    @Published var habitsLoading = false
    @Published var habitsLoaded = false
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
    private var offlineState = OfflineTimerState()
    private var reconcilingOffline = false
    private var bootstrapInFlight = false
    private var syncTimer: Timer?
    private var timerMutationVersion = 0
    private var elapsedSaveTask: Task<Void, Never>?
    private var elapsedAdjustDirty = false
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
            if let cache = CacheStore.load() {
                timer = cache.timer
                timerFetchedAt = cache.timerFetchedAt ?? cache.savedAt
                offlineState = cache.offlineTimer
                    ?? OfflineTimerState(baselineTimer: cache.timer, baselineKnown: true)
                sessions = cache.sessions
                calendarSessions = cache.calendarSessions ?? cache.sessions
                pendingElapsedSeconds = cache.timer == nil ? (cache.pendingElapsedSeconds ?? 0) : 0
                goals = cache.goals ?? []
                habitsMonth = cache.habitsMonth ?? ""
                habitDays = cache.habitDays ?? []
                habitsMonthLabel = cache.habitsMonthLabel ?? ""
                habitsTodayKey = cache.habitsTodayKey ?? ""
            }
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

    func effectiveItemBillable(_ itemId: String?) -> Bool {
        guard let itemId, !itemId.isEmpty else { return false }
        var byId: [String: ItemDTO] = [:]
        for item in items { byId[item.id] = item }
        var current = byId[itemId]
        var guardCount = 0
        while let item = current, guardCount < 100 {
            if let billable = item.billable { return billable }
            current = item.parentId.flatMap { byId[$0] }
            guardCount += 1
        }
        return false
    }

    func pendingOrItemBillable(_ itemId: String?) -> Bool {
        pendingBillable ?? effectiveItemBillable(itemId)
    }

    private func captureTrackedProject(from timer: TimerDTO?) {
        guard !ProcessInfo.processInfo.arguments.contains("--snapshot") else { return }
        guard let timer, !timer.isUnassigned else { return }
        let itemId = timer.itemId
        guard !itemId.isEmpty, lastTrackedItemId != itemId else { return }
        lastTrackedItemId = itemId
    }

    var shortcutStartItemId: String? {
        guard let itemId = lastTrackedItemId, !itemId.isEmpty else { return nil }
        if items.isEmpty { return itemId }
        return items.contains { $0.id == itemId && $0.archivedAt == nil && !$0.isSystem } ? itemId : nil
    }

    func startTimerFromShortcut() async {
        await startTimer(itemId: shortcutStartItemId, description: "")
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
            await startTimerFromShortcut()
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
        if timer.isRunning {
            return timer.elapsedSeconds + Int(max(0, date.timeIntervalSince(timerFetchedAt)))
        }
        return timer.elapsedSeconds
    }

    func displayElapsedSeconds(at date: Date = Date()) -> Int {
        timer == nil ? pendingElapsedSeconds : elapsedSeconds(at: date)
    }

    func bootstrap() async {
        guard let api, !bootstrapInFlight else { return }
        bootstrapInFlight = true
        loading = true
        defer {
            bootstrapInFlight = false
            loading = false
        }
        do {
            async let me: MeResponse = api.get("me")
            async let items: ItemsResponse = api.get("items")
            async let timerResp: TimerResponse = api.get("timer")
            let (meValue, itemsValue, timerValue) = try await (me, items, timerResp)
            self.me = await syncDeviceTimezone(meValue)
            if followsToday, dayKey(for: selectedDate) != dayKey(for: Date()) {
                selectedDate = Date()
            }
            scheduleMidnight()
            self.items = itemsValue.items
            var syncMessage: String?
            if offlineState.pending {
                reconcilingOffline = true
                let hadConflict: Bool
                do {
                    hadConflict = try await reconcileOfflineTimer(api: api)
                    reconcilingOffline = false
                } catch {
                    reconcilingOffline = false
                    throw error
                }
                syncMessage = hadConflict
                    ? "Back online — resolved timer conflicts with your other devices."
                    : "Back online — offline timer synced."
            } else {
                self.timer = timerValue.timer
                self.timerFetchedAt = Date()
                self.offlineState.baselineTimer = timerValue.timer
                self.offlineState.baselineKnown = true
            }
            if self.timer != nil {
                self.pendingElapsedSeconds = 0
            }
            self.refreshTimerReminder()
            self.offline = false
            self.lastSynced = Date()
            self.signedIn = true
            self.startSync()
            self.message = syncMessage
            self.retryDelay = 5
            self.retryTask?.cancel()
            await loadDay()
            if section == .habits {
                await loadHabits()
            }
            persistCache()
            Notifications.requestIfNeeded()
        } catch {
            if let apiError = error as? APIError, apiError.status == 401 {
                signOut()
            } else {
                offline = true
                message = offlineState.pending
                    ? "Offline — the timer is saved on this Mac and will sync when you reconnect."
                    : "Offline · showing the last synced state."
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

    func refreshOnActivation() async {
        guard signedIn, !loading, !bootstrapInFlight else { return }
        if offlineState.pending {
            await bootstrap()
            return
        }
        await refreshTimer()
    }

    func refreshTimer() async {
        guard let api, !elapsedAdjustDirty, !timerRefreshInFlight, !reconcilingOffline, !offlineState.pending else { return }
        timerRefreshInFlight = true
        defer { timerRefreshInFlight = false }
        let version = timerMutationVersion
        do {
            let response: TimerResponse = try await api.get("timer")
            guard version == timerMutationVersion else { return }
            let previous = timer
            let changed = !Self.sameTimerState(previous, response.timer)
            offlineState.baselineTimer = response.timer
            offlineState.baselineKnown = true
            if changed {
                timer = response.timer
                timerFetchedAt = Date()
                if response.timer != nil && pendingElapsedSeconds != 0 {
                    pendingElapsedSeconds = 0
                }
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
            && a.isBillable == b.isBillable
    }

    func adjustTimerElapsed(by deltaSeconds: Int) {
        guard !pomodoro.isActive, deltaSeconds != 0 else { return }
        let now = Date()
        let current = displayElapsedSeconds(at: now)
        let target = min(86_400, max(0, current + deltaSeconds))
        guard target != current else { return }

        guard let currentTimer = timer else {
            pendingElapsedSeconds = target
            persistCache()
            return
        }

        let timerOffline = offline || offlineState.pending || api == nil
        if timerOffline {
            ensureBaselineCaptured()
        }
        self.timer = timerByAdjustingElapsed(currentTimer, from: current, to: target, now: now)
        timerFetchedAt = now

        if timerOffline {
            if offlineState.pending {
                persistCache()
            } else {
                markOfflineTimerChange(at: now)
            }
            return
        }

        elapsedAdjustDirty = true
        timerMutationVersion += 1
        persistCache()
        scheduleElapsedSave()
    }

    private func timerByAdjustingElapsed(
        _ current: TimerDTO,
        from currentElapsed: Int,
        to target: Int,
        now: Date
    ) -> TimerDTO {
        let delta = Double(target - currentElapsed)
        var startedAt = current.startedAt.addingTimeInterval(-delta)
        var accumulated = current.accumulatedSeconds

        if current.isRunning {
            if startedAt > now {
                startedAt = now
                accumulated = target
            }
        } else {
            accumulated = target
        }

        return TimerDTO(
            id: current.id,
            itemId: current.itemId,
            itemName: current.itemName,
            itemColor: current.itemColor,
            isUnassigned: current.isUnassigned,
            status: current.status,
            startedAt: startedAt,
            accumulatedSeconds: max(0, accumulated),
            elapsedSeconds: target,
            description: current.description,
            source: current.source,
            billable: current.billable
        )
    }

    private func scheduleElapsedSave() {
        elapsedSaveTask?.cancel()
        elapsedSaveTask = Task { [weak self] in
            try? await Task.sleep(for: .milliseconds(600))
            guard !Task.isCancelled else { return }
            await self?.saveAdjustedElapsed()
        }
    }

    private func saveAdjustedElapsed() async {
        guard !Task.isCancelled, elapsedAdjustDirty, !offlineState.pending else { return }
        if offline {
            elapsedAdjustDirty = false
            markOfflineTimerChange(at: Date())
            return
        }
        guard let api, let current = timer else { return }
        let now = Date()
        let target = min(86_400, max(0, current.isRunning ? elapsedSeconds(at: now) : current.elapsedSeconds))
        timerMutationVersion += 1
        let version = timerMutationVersion

        do {
            let response: TimerResponse = try await api.patch("timer", json: ["elapsedSeconds": target])
            guard !Task.isCancelled, version == timerMutationVersion else { return }
            elapsedAdjustDirty = false
            timer = response.timer ?? timer
            timerFetchedAt = Date()
            offline = false
            lastSynced = Date()
            message = nil
            syncBaselineAfterSuccess(timer)
            persistCache()
        } catch {
            if Task.isCancelled { return }
            if let apiError = error as? APIError, apiError.status == 401 {
                signOut()
                return
            }
            elapsedAdjustDirty = false
            if isConnectivityError(error) {
                markOfflineTimerChange(at: Date())
            } else {
                message = (error as? LocalizedError)?.errorDescription ?? "Could not update the timer."
                await refreshTimer()
            }
        }
    }

    private func flushElapsedAdjustment() async {
        guard elapsedAdjustDirty else { return }
        if let task = elapsedSaveTask {
            task.cancel()
            elapsedSaveTask = nil
            await task.value
        }
        guard elapsedAdjustDirty else { return }
        await saveAdjustedElapsed()
    }

    func startTimer(itemId: String?, description: String) async {
        guard !pomodoro.isActive else {
            message = "End the Pomodoro before starting the regular timer."
            return
        }
        guard !reconcilingOffline else { return }
        await flushElapsedAdjustment()
        if offline || offlineState.pending || api == nil {
            startTimerOffline(itemId: itemId, description: description)
            return
        }
        guard let api else { return }
        timerMutationVersion += 1
        loading = true
        defer {
            loading = false
            timerMutationVersion += 1
        }
        do {
            let headStart = min(86_400, max(0, pendingElapsedSeconds))
            var payload: [String: Any] = [
                "itemId": itemId ?? NSNull(),
                "description": description,
                "billable": pendingOrItemBillable(itemId)
            ]
            if headStart > 0 {
                payload["elapsedSeconds"] = headStart
            }
            let response: TimerResponse = try await api.post("timer/start", json: payload)
            self.timer = response.timer
            pendingElapsedSeconds = 0
            pendingBillable = nil
            self.timerFetchedAt = Date()
            offline = false
            lastSynced = Date()
            message = nil
            syncBaselineAfterSuccess(self.timer)
            persistCache()
        } catch {
            if isConnectivityError(error) {
                startTimerOffline(itemId: itemId, description: description)
            } else {
                message = (error as? LocalizedError)?.errorDescription ?? "Could not start the timer."
            }
        }
        refreshTimerReminder()
    }

    func pauseTimer() async {
        guard !reconcilingOffline else { return }
        await flushElapsedAdjustment()
        if offline || offlineState.pending || api == nil {
            pauseTimerOffline()
            return
        }
        guard let api else { return }
        timerMutationVersion += 1
        defer { timerMutationVersion += 1 }
        do {
            let response: TimerResponse = try await api.post("timer/pause")
            self.timer = response.timer
            self.timerFetchedAt = Date()
            offline = false
            lastSynced = Date()
            message = nil
            syncBaselineAfterSuccess(self.timer)
            persistCache()
        } catch {
            if isConnectivityError(error) {
                pauseTimerOffline()
            } else {
                message = (error as? LocalizedError)?.errorDescription ?? "Could not pause the timer."
            }
        }
        refreshTimerReminder()
    }

    func resumeTimer() async {
        guard !pomodoro.isActive else {
            message = "End the Pomodoro before resuming the regular timer."
            return
        }
        guard !reconcilingOffline else { return }
        await flushElapsedAdjustment()
        if offline || offlineState.pending || api == nil {
            resumeTimerOffline()
            return
        }
        guard let api else { return }
        timerMutationVersion += 1
        defer { timerMutationVersion += 1 }
        do {
            let response: TimerResponse = try await api.post("timer/resume")
            self.timer = response.timer
            self.timerFetchedAt = Date()
            offline = false
            lastSynced = Date()
            message = nil
            syncBaselineAfterSuccess(self.timer)
            persistCache()
        } catch {
            if isConnectivityError(error) {
                resumeTimerOffline()
            } else {
                message = (error as? LocalizedError)?.errorDescription ?? "Could not resume the timer."
            }
        }
        refreshTimerReminder()
    }

    func stopTimer() async {
        if pomodoro.isActive {
            pomodoro.end()
            return
        }
        guard !reconcilingOffline else { return }
        await flushElapsedAdjustment()
        if offline || offlineState.pending || api == nil {
            stopTimerOffline()
            return
        }
        guard let api else { return }
        timerMutationVersion += 1
        do {
            let response: StopResponse = try await api.post("timer/stop")
            self.timer = response.timer
            self.timerFetchedAt = Date()
            offline = false
            lastSynced = Date()
            message = nil
            syncBaselineAfterSuccess(self.timer)
            persistCache()
            await self.loadDay()
        } catch {
            if isConnectivityError(error) {
                stopTimerOffline()
            } else {
                message = (error as? LocalizedError)?.errorDescription ?? "Could not stop the timer."
            }
        }
        timerMutationVersion += 1
        refreshTimerReminder()
    }

    func changeTimerItem(_ itemId: String?) async {
        guard !reconcilingOffline else { return }
        await flushElapsedAdjustment()
        if offline || offlineState.pending || api == nil {
            changeTimerItemOffline(itemId)
            return
        }
        guard let api else { return }
        timerMutationVersion += 1
        defer { timerMutationVersion += 1 }
        do {
            let payload: [String: Any] = ["itemId": itemId ?? NSNull()]
            let response: TimerResponse = try await api.patch("timer", json: payload)
            self.timer = response.timer
            self.timerFetchedAt = Date()
            offline = false
            lastSynced = Date()
            message = nil
            syncBaselineAfterSuccess(self.timer)
            persistCache()
        } catch {
            if isConnectivityError(error) {
                changeTimerItemOffline(itemId)
            } else {
                message = (error as? LocalizedError)?.errorDescription ?? "Could not change the project."
            }
        }
        refreshTimerReminder()
    }

    func toggleTimerBillable(itemId: String? = nil) async {
        if let timer {
            await setTimerBillable(!timer.isBillable)
            return
        }
        guard !pomodoro.isActive, !reconcilingOffline else { return }
        pendingBillable = !pendingOrItemBillable(itemId)
    }

    func setTimerBillable(_ billable: Bool) async {
        guard let current = timer, !pomodoro.isActive, !reconcilingOffline else { return }
        await flushElapsedAdjustment()
        guard let current = timer else { return }
        let updated = TimerDTO(
            id: current.id,
            itemId: current.itemId,
            itemName: current.itemName,
            itemColor: current.itemColor,
            isUnassigned: current.isUnassigned,
            status: current.status,
            startedAt: current.startedAt,
            accumulatedSeconds: current.accumulatedSeconds,
            elapsedSeconds: current.elapsedSeconds,
            description: current.description,
            source: current.source,
            billable: billable
        )
        if offline || offlineState.pending || api == nil {
            timer = updated
            timerFetchedAt = Date()
            markOfflineTimerChange()
            return
        }
        guard let api else { return }
        timerMutationVersion += 1
        defer { timerMutationVersion += 1 }
        do {
            let response: TimerResponse = try await api.patch("timer", json: ["billable": billable])
            timer = response.timer
            timerFetchedAt = Date()
            offline = false
            lastSynced = Date()
            message = nil
            syncBaselineAfterSuccess(timer)
            persistCache()
        } catch {
            if isConnectivityError(error) {
                timer = updated
                timerFetchedAt = Date()
                markOfflineTimerChange()
            } else {
                message = (error as? LocalizedError)?.errorDescription ?? "Could not update billing."
            }
        }
        refreshTimerReminder()
    }

    func updateTimerDescription(_ description: String) async {
        guard timer != nil, !reconcilingOffline else { return }
        await flushElapsedAdjustment()
        guard timer != nil else { return }
        if offline || offlineState.pending || api == nil {
            updateTimerDescriptionOffline(description)
            return
        }
        guard let api else { return }
        timerMutationVersion += 1
        defer { timerMutationVersion += 1 }
        do {
            let response: TimerResponse = try await api.patch("timer", json: ["description": description])
            timer = response.timer
            timerFetchedAt = Date()
            offline = false
            lastSynced = Date()
            message = nil
            syncBaselineAfterSuccess(timer)
            persistCache()
        } catch {
            if isConnectivityError(error) {
                updateTimerDescriptionOffline(description)
            } else {
                message = (error as? LocalizedError)?.errorDescription ?? "Could not save the description."
            }
        }
    }

    // MARK: - Offline timer

    private static func isLocalTimerId(_ id: String) -> Bool {
        id.hasPrefix("local-")
    }

    private static func sameServerTimer(_ a: TimerDTO?, _ b: TimerDTO?) -> Bool {
        guard let a, let b else { return a == nil && b == nil }
        return a.id == b.id
            && a.status == b.status
            && a.startedAt == b.startedAt
            && a.accumulatedSeconds == b.accumulatedSeconds
            && a.itemId == b.itemId
            && (a.description ?? "") == (b.description ?? "")
            && a.source == b.source
            && a.isBillable == b.isBillable
    }

    private func isConnectivityError(_ error: Error) -> Bool {
        if let apiError = error as? APIError { return apiError.status == nil }
        return true
    }

    private func ensureBaselineCaptured() {
        guard !offlineState.baselineKnown else { return }
        offlineState.baselineTimer = timer
        offlineState.baselineKnown = true
    }

    private func syncBaselineAfterSuccess(_ syncedTimer: TimerDTO?) {
        offlineState.baselineTimer = syncedTimer
        offlineState.baselineKnown = true
        if !offlineState.pending {
            offlineState.completed = []
            offlineState.localStartedAt = nil
        }
    }

    private func markOfflineTimerChange(at date: Date = Date()) {
        timerMutationVersion += 1
        offlineState.pending = true
        offline = true
        message = "Offline — the timer is saved on this Mac and will sync when you reconnect."
        scheduleRetry()
        persistCache()
        refreshTimerReminder()
    }

    private func resolvedOfflineItem(_ itemId: String?) -> (id: String, name: String, color: String?, isUnassigned: Bool)? {
        if let itemId, !itemId.isEmpty {
            guard let item = items.first(where: { $0.id == itemId }), item.archivedAt == nil else { return nil }
            return (item.id, item.isSystem ? "Unassigned" : item.name, item.color, item.isSystem)
        }
        if let system = items.first(where: { $0.isSystem }) {
            return (system.id, "Unassigned", system.color, true)
        }
        return ("", "Unassigned", nil, true)
    }

    private func startTimerOffline(itemId: String?, description: String) {
        guard let resolved = resolvedOfflineItem(itemId) else {
            message = "That project is archived or no longer exists."
            return
        }
        if timer != nil { stopTimerOffline() }
        ensureBaselineCaptured()
        let now = Date()
        let headStart = min(86_400, max(0, pendingElapsedSeconds))
        let note = description.trimmingCharacters(in: .whitespacesAndNewlines)
        let billable = pendingOrItemBillable(resolved.isUnassigned ? nil : resolved.id)
        let dto = TimerDTO(
            id: "local-\(UUID().uuidString)",
            itemId: resolved.id,
            itemName: resolved.name,
            itemColor: resolved.color,
            isUnassigned: resolved.isUnassigned,
            status: "RUNNING",
            startedAt: now.addingTimeInterval(-Double(headStart)),
            accumulatedSeconds: 0,
            elapsedSeconds: headStart,
            description: note.isEmpty ? nil : String(note.prefix(280)),
            source: "TIMER",
            billable: billable
        )
        timer = dto
        pendingElapsedSeconds = 0
        pendingBillable = nil
        timerFetchedAt = now
        offlineState.localStartedAt = now
        markOfflineTimerChange(at: now)
    }

    private func pauseTimerOffline(at now: Date = Date()) {
        guard let current = timer, current.isRunning else { return }
        ensureBaselineCaptured()
        let elapsed = elapsedSeconds(at: now)
        timer = TimerDTO(
            id: current.id,
            itemId: current.itemId,
            itemName: current.itemName,
            itemColor: current.itemColor,
            isUnassigned: current.isUnassigned,
            status: "PAUSED",
            startedAt: now,
            accumulatedSeconds: elapsed,
            elapsedSeconds: elapsed,
            description: current.description,
            source: current.source,
            billable: current.isBillable
        )
        timerFetchedAt = now
        markOfflineTimerChange(at: now)
    }

    private func resumeTimerOffline(at now: Date = Date()) {
        guard let current = timer, !current.isRunning else { return }
        ensureBaselineCaptured()
        timer = TimerDTO(
            id: current.id,
            itemId: current.itemId,
            itemName: current.itemName,
            itemColor: current.itemColor,
            isUnassigned: current.isUnassigned,
            status: "RUNNING",
            startedAt: now,
            accumulatedSeconds: current.accumulatedSeconds,
            elapsedSeconds: current.elapsedSeconds,
            description: current.description,
            source: current.source,
            billable: current.isBillable
        )
        timerFetchedAt = now
        markOfflineTimerChange(at: now)
    }

    private func stopTimerOffline(at now: Date = Date()) {
        guard let current = timer else { return }
        ensureBaselineCaptured()
        let elapsed = max(0, elapsedSeconds(at: now))
        let isLocal = Self.isLocalTimerId(current.id)
        let duration = min(elapsed, 86_400)
        let itemId = current.isUnassigned || current.itemId.isEmpty ? nil : current.itemId

        if isLocal {
            if elapsed >= 5 {
                let draft = OfflineSessionDraft(
                    id: UUID().uuidString,
                    itemId: itemId,
                    itemName: current.itemName,
                    itemColor: current.itemColor,
                    description: current.description ?? "",
                    startTime: now.addingTimeInterval(-Double(duration)),
                    endTime: now,
                    durationSeconds: duration,
                    fromBaselineTimer: false,
                    baselineTimerId: nil,
                    billable: current.isBillable
                )
                offlineState.completed.append(draft)
                appendLocalSession(from: current, duration: duration, end: now)
            }
        } else {
            // The server owns this timer's original session start; keep a draft
            // so reconnect can slide its elapsed time and stop it server-side.
            let draft = OfflineSessionDraft(
                id: UUID().uuidString,
                itemId: itemId,
                itemName: current.itemName,
                itemColor: current.itemColor,
                description: current.description ?? "",
                startTime: now.addingTimeInterval(-Double(duration)),
                endTime: now,
                durationSeconds: duration,
                fromBaselineTimer: true,
                baselineTimerId: current.id,
                billable: current.isBillable
            )
            offlineState.completed.append(draft)
            if elapsed >= 5 {
                appendLocalSession(from: current, duration: duration, end: now)
            }
        }

        timer = nil
        timerFetchedAt = now
        offlineState.localStartedAt = nil
        markOfflineTimerChange(at: now)
    }

    private func appendLocalSession(from timer: TimerDTO, duration: Int, end: Date) {
        let start = end.addingTimeInterval(-Double(duration))
        let session = SessionDTO(
            id: "local-\(UUID().uuidString)",
            itemId: timer.itemId,
            itemName: timer.itemName,
            itemColor: timer.itemColor,
            itemIcon: nil,
            itemArchived: false,
            startTime: start,
            endTime: end,
            durationSeconds: duration,
            description: timer.description,
            source: timer.source
        )
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = timezone
        let dayStart = calendar.startOfDay(for: selectedDate)
        let dayEnd = calendar.date(byAdding: .day, value: 1, to: dayStart) ?? dayStart.addingTimeInterval(86_400)
        if start < dayEnd && end > dayStart {
            sessions.append(session)
            sessions.sort { $0.startTime < $1.startTime }
        }
        if !calendarSessions.contains(where: { $0.id == session.id }) {
            calendarSessions.append(session)
            calendarSessions.sort { $0.startTime < $1.startTime }
        }
    }

    private func changeTimerItemOffline(_ itemId: String?) {
        guard let current = timer else { return }
        guard let resolved = resolvedOfflineItem(itemId) else {
            message = "That project is archived or no longer exists."
            return
        }
        ensureBaselineCaptured()
        timer = TimerDTO(
            id: current.id,
            itemId: resolved.id,
            itemName: resolved.name,
            itemColor: resolved.color,
            isUnassigned: resolved.isUnassigned,
            status: current.status,
            startedAt: current.startedAt,
            accumulatedSeconds: current.accumulatedSeconds,
            elapsedSeconds: current.elapsedSeconds,
            description: current.description,
            source: current.source,
            billable: effectiveItemBillable(resolved.isUnassigned ? nil : resolved.id)
        )
        markOfflineTimerChange()
    }

    private func updateTimerDescriptionOffline(_ description: String) {
        guard let current = timer else { return }
        ensureBaselineCaptured()
        let trimmed = description.trimmingCharacters(in: .whitespacesAndNewlines)
        timer = TimerDTO(
            id: current.id,
            itemId: current.itemId,
            itemName: current.itemName,
            itemColor: current.itemColor,
            isUnassigned: current.isUnassigned,
            status: current.status,
            startedAt: current.startedAt,
            accumulatedSeconds: current.accumulatedSeconds,
            elapsedSeconds: current.elapsedSeconds,
            description: trimmed.isEmpty ? nil : String(trimmed.prefix(280)),
            source: current.source,
            billable: current.isBillable
        )
        markOfflineTimerChange()
    }

    /// Reconciles timer work done while offline with the server.
    /// - Standalone offline sessions are uploaded first.
    /// - A baseline timer stopped offline is slid to its local elapsed time and stopped.
    /// - A timer started offline becomes the active timer (any server timer is finalized by `timer/start`).
    /// - If another device replaced or stopped the baseline timer, the server state wins and
    ///   the conflict is reported to the user.
    private func reconcileOfflineTimer(api: APIClient) async throws -> Bool {
        var conflict = false

        while let draft = offlineState.completed.first {
            do {
                if draft.fromBaselineTimer {
                    let currentResponse: TimerResponse = try await api.get("timer")
                    if let current = currentResponse.timer,
                       let baselineId = draft.baselineTimerId,
                       current.id == baselineId {
                        let payload: [String: Any] = [
                            "itemId": draft.itemId ?? NSNull(),
                            "description": draft.description,
                            "elapsedSeconds": draft.durationSeconds,
                            "billable": draft.billable ?? false
                        ]
                        let _: TimerResponse = try await api.patch("timer", json: payload)
                        let _: StopResponse = try await api.post("timer/stop")
                    } else {
                        // Another device already finalized the baseline timer.
                        conflict = true
                    }
                } else {
                    let formatter = ISO8601DateFormatter()
                    let payload: [String: Any] = [
                        "itemId": draft.itemId ?? NSNull(),
                        "startTime": formatter.string(from: draft.startTime),
                        "endTime": formatter.string(from: draft.endTime),
                        "description": draft.description,
                        "billable": draft.billable ?? false
                    ]
                    let _: SessionWriteResponse = try await api.post("sessions", json: payload)
                }
            } catch let error as APIError where error.status != nil && error.status != 401 {
                // Invalid or stale offline draft: drop it rather than blocking sync forever.
                conflict = true
            }
            offlineState.completed.removeFirst()
            persistCache()
        }

        let latestResponse: TimerResponse = try await api.get("timer")
        let serverNow = latestResponse.timer
        let baseline = offlineState.baselineTimer

        if let local = timer {
            if Self.isLocalTimerId(local.id) {
                if let serverNow, !Self.sameServerTimer(baseline, serverNow) {
                    conflict = true
                } else if serverNow != nil {
                    conflict = true
                }
                let elapsed = local.isRunning ? elapsedSeconds(at: Date()) : local.elapsedSeconds
                let capped = min(86_400, max(0, elapsed))
                var payload: [String: Any] = [
                    "itemId": local.isUnassigned || local.itemId.isEmpty ? NSNull() : local.itemId,
                    "description": local.description ?? "",
                    "elapsedSeconds": capped,
                    "billable": local.isBillable
                ]
                var response: TimerResponse
                do {
                    response = try await api.post("timer/start", json: payload)
                } catch let error as APIError where error.status != nil && error.status != 401 {
                    // The chosen project may have been archived while offline.
                    conflict = true
                    payload["itemId"] = NSNull()
                    response = try await api.post("timer/start", json: payload)
                }
                if !local.isRunning {
                    response = try await api.post("timer/pause")
                }
                self.timer = response.timer
                self.timerFetchedAt = Date()
            } else if let serverNow, serverNow.id == local.id {
                let elapsed = local.isRunning ? elapsedSeconds(at: Date()) : local.elapsedSeconds
                let payload: [String: Any] = [
                    "itemId": local.isUnassigned || local.itemId.isEmpty ? NSNull() : local.itemId,
                    "description": local.description ?? "",
                    "elapsedSeconds": min(86_400, max(0, elapsed)),
                    "billable": local.isBillable
                ]
                do {
                    var response: TimerResponse = try await api.patch("timer", json: payload)
                    if let current = response.timer, current.isRunning != local.isRunning {
                        if local.isRunning {
                            response = try await api.post("timer/resume")
                        } else {
                            response = try await api.post("timer/pause")
                        }
                    }
                    self.timer = response.timer
                    self.timerFetchedAt = Date()
                } catch let error as APIError where error.status != nil && error.status != 401 {
                    conflict = true
                    let restored: TimerResponse = try await api.get("timer")
                    self.timer = restored.timer
                    self.timerFetchedAt = Date()
                }
            } else {
                // Baseline timer was stopped or replaced on another device.
                conflict = true
                self.timer = serverNow
                self.timerFetchedAt = Date()
            }
        } else {
            self.timer = serverNow
            self.timerFetchedAt = Date()
        }

        offlineState.pending = false
        offlineState.localStartedAt = nil
        offlineState.completed = []
        offlineState.baselineTimer = timer
        offlineState.baselineKnown = true
        sessions.removeAll { $0.id.hasPrefix("local-") }
        calendarSessions.removeAll { $0.id.hasPrefix("local-") }
        persistCache()
        return conflict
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

    var currentMonthKey: String {
        let formatter = DateFormatter()
        formatter.timeZone = timezone
        formatter.dateFormat = "yyyy-MM"
        return formatter.string(from: Date())
    }

    func loadHabits(month: String? = nil) async {
        guard let api else { return }
        let target = month ?? (habitsMonth.isEmpty ? currentMonthKey : habitsMonth)
        habitsLoading = true
        defer { habitsLoading = false }
        do {
            let response: GoalsResponse = try await api.get("goals", query: [
                URLQueryItem(name: "month", value: target)
            ])
            goals = response.goals
            habitDays = response.days
            habitsMonth = response.month
            habitsMonthLabel = response.monthLabel
            habitsTodayKey = response.todayKey
            habitsLoaded = true
            if !offlineState.pending {
                offline = false
            }
            lastSynced = Date()
            retryDelay = 5
            retryTask?.cancel()
            persistCache()
        } catch {
            if let apiError = error as? APIError, apiError.status == 401 {
                signOut()
                return
            }
            offline = true
            scheduleRetry()
        }
    }

    func shiftHabitsMonth(by months: Int) async {
        let formatter = DateFormatter()
        formatter.timeZone = timezone
        formatter.dateFormat = "yyyy-MM"
        let base = habitsMonth.isEmpty ? currentMonthKey : habitsMonth
        guard
            let date = formatter.date(from: base),
            let shifted = Calendar(identifier: .gregorian).date(byAdding: .month, value: months, to: date)
        else { return }
        await loadHabits(month: formatter.string(from: shifted))
    }

    func goToHabitsCurrentMonth() async {
        await loadHabits(month: currentMonthKey)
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
            if !offlineState.pending {
                offline = false
            }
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

    func savePomodoro(start: Date, end: Date, description: String, itemId: String?, billable: Bool) async {
        guard let api else { return }
        let formatter = ISO8601DateFormatter()
        do {
            let payload: [String: Any] = [
                "itemId": itemId ?? NSNull(),
                "startTime": formatter.string(from: start),
                "endTime": formatter.string(from: end),
                "description": description,
                "billable": billable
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
        pendingElapsedSeconds = 0
        elapsedSaveTask?.cancel()
        elapsedSaveTask = nil
        elapsedAdjustDirty = false
        lastTrackedItemId = nil
        sessions = []
        goals = []
        habitDays = []
        habitsMonth = ""
        habitsMonthLabel = ""
        habitsTodayKey = ""
        habitsLoaded = false
        signedIn = false
        offline = false
        lastSynced = nil
        offlineState = OfflineTimerState()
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

    private func apply(_ cache: CacheSnapshot) {
        me = cache.me
        items = cache.items
        timer = cache.timer
        timerFetchedAt = cache.timerFetchedAt ?? cache.savedAt
        sessions = cache.sessions
        calendarSessions = cache.calendarSessions ?? cache.sessions
        pendingElapsedSeconds = cache.timer == nil ? (cache.pendingElapsedSeconds ?? 0) : 0
        goals = cache.goals ?? []
        habitsMonth = cache.habitsMonth ?? ""
        habitDays = cache.habitDays ?? []
        habitsMonthLabel = cache.habitsMonthLabel ?? ""
        habitsTodayKey = cache.habitsTodayKey ?? ""
        offlineState = cache.offlineTimer ?? OfflineTimerState(baselineTimer: cache.timer, baselineKnown: true)
        if offlineState.pending {
            offlineState.baselineKnown = true
        }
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
            timerFetchedAt: timerFetchedAt,
            dayKey: selectedDayKey,
            sessions: sessions,
            calendarSessions: calendarSessions,
            goals: goals,
            pendingElapsedSeconds: pendingElapsedSeconds > 0 ? pendingElapsedSeconds : nil,
            habitsMonth: habitsMonth.isEmpty ? nil : habitsMonth,
            habitDays: habitDays.isEmpty ? nil : habitDays,
            habitsMonthLabel: habitsMonthLabel.isEmpty ? nil : habitsMonthLabel,
            habitsTodayKey: habitsTodayKey.isEmpty ? nil : habitsTodayKey,
            offlineTimer: offlineState,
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
        // Server sync is event-driven (activation, window/popover open, actions,
        // offline retry) so an idle Mac never keeps the database compute awake.
        let timer = Timer(timeInterval: 30, repeats: true) { [weak self] _ in
            Task { @MainActor in
                self?.checkDayChange()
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
                guard let self, self.signedIn, self.offline || self.offlineState.pending else { return }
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
