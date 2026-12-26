import Combine
import Foundation
import SwiftUI

enum PomodoroPhase: String {
    case focus
    case shortBreak
    case longBreak

    var label: String {
        switch self {
        case .focus: "Focus"
        case .shortBreak: "Short break"
        case .longBreak: "Long break"
        }
    }
}

@MainActor
final class PomodoroEngine: ObservableObject {
    weak var owner: AppModel?

    @Published var phase: PomodoroPhase = .focus { didSet { persist() } }
    @Published var running = false { didSet { persist() } }
    @Published var engaged = false { didSet { persist() } }
    @Published var remaining = 25 * 60
    @Published var completed = 0 { didSet { persist() } }
    @Published var focusMinutes = 25 { didSet { durationChanged(.focus, oldMinutes: oldValue) } }
    @Published var shortBreakMinutes = 5 { didSet { durationChanged(.shortBreak, oldMinutes: oldValue) } }
    @Published var longBreakMinutes = 15 { didSet { durationChanged(.longBreak, oldMinutes: oldValue) } }
    @Published var sessionsUntilLongBreak = 4 { didSet { persist() } }
    @Published var itemId: String? {
        didSet {
            if !restoring, itemId != oldValue {
                billable = nil
            }
            persist()
        }
    }
    @Published var billable: Bool? { didSet { persist() } }
    @Published var description = "" { didSet { persist() } }

    private var ticker: Timer?
    private var endDate: Date?
    private var phaseStart: Date?
    private var focusedSeconds = 0
    private var segmentStartedAt: Date?
    private var restoring = false

    private static let storeKey = "pomodoroState"
    private static let snapshotMode = ProcessInfo.processInfo.arguments.contains("--snapshot")

    private struct StoredState: Codable {
        var phase: String
        var running: Bool
        var engaged: Bool?
        var remaining: Int
        var completed: Int
        var focusMinutes: Int
        var shortBreakMinutes: Int
        var longBreakMinutes: Int
        var sessionsUntilLongBreak: Int
        var endDate: Date?
        var phaseStart: Date?
        var focusedSeconds: Int?
        var segmentStartedAt: Date?
        var itemId: String?
        var billable: Bool?
        var description: String
    }

    init() {
        if !Self.snapshotMode {
            restore()
        }
    }

    var isActive: Bool { engaged }

    func currentBillable() -> Bool {
        billable ?? owner?.effectiveItemBillable(itemId) ?? false
    }

    func toggleBillable() {
        billable = !currentBillable()
    }

    var phaseTotal: Int { duration(for: phase) }

    var focusElapsedSeconds: Int {
        guard phase == .focus else { return 0 }
        var total = focusedSeconds
        if let segmentStartedAt {
            total += max(0, Int(Date().timeIntervalSince(segmentStartedAt)))
        }
        return min(total, max(0, focusMinutes) * 60)
    }

    var focusStartedAt: Date? {
        guard phase == .focus else { return nil }
        return phaseStart
    }

    var progress: Double {
        guard phaseTotal > 0 else { return 0 }
        return 1 - Double(remaining) / Double(phaseTotal)
    }

    #if DEBUG
    func snapshotStartFocus(itemId: String?, description: String, elapsed: Int, remaining: Int) {
        self.itemId = itemId
        self.description = description
        phase = .focus
        engaged = true
        running = true
        focusedSeconds = elapsed
        phaseStart = Date().addingTimeInterval(-Double(elapsed))
        segmentStartedAt = Date()
        self.remaining = remaining
        completed = 1
    }
    #endif

    static func durationRange(for phase: PomodoroPhase) -> ClosedRange<Int> {
        switch phase {
        case .focus: 1...180
        case .shortBreak: 1...60
        case .longBreak: 1...90
        }
    }

    func minutes(for phase: PomodoroPhase) -> Int {
        switch phase {
        case .focus: max(1, focusMinutes)
        case .shortBreak: max(1, shortBreakMinutes)
        case .longBreak: max(1, longBreakMinutes)
        }
    }

    func duration(for phase: PomodoroPhase) -> Int {
        minutes(for: phase) * 60
    }

    var currentDurationMinutes: Int { minutes(for: phase) }
    var currentDurationRange: ClosedRange<Int> { Self.durationRange(for: phase) }

    func setDuration(minutes: Int, for phase: PomodoroPhase) {
        let range = Self.durationRange(for: phase)
        let clamped = min(max(minutes, range.lowerBound), range.upperBound)
        guard clamped != self.minutes(for: phase) else { return }
        switch phase {
        case .focus: focusMinutes = clamped
        case .shortBreak: shortBreakMinutes = clamped
        case .longBreak: longBreakMinutes = clamped
        }
    }

    func setCurrentDuration(minutes: Int) {
        setDuration(minutes: minutes, for: phase)
    }

    func adjustDuration(for phase: PomodoroPhase, by delta: Int) {
        setDuration(minutes: minutes(for: phase) + delta, for: phase)
    }

    func adjustCurrentDuration(by delta: Int) {
        adjustDuration(for: phase, by: delta)
    }

    private func durationChanged(_ changed: PomodoroPhase, oldMinutes: Int) {
        guard !restoring else { return }
        let oldTotal = max(1, oldMinutes) * 60
        let newTotal = duration(for: changed)
        if phase == changed {
            let elapsed = min(max(0, oldTotal - remaining), oldTotal)
            let updated = max(1, newTotal - elapsed)
            remaining = updated
            if running {
                endDate = Date().addingTimeInterval(TimeInterval(updated))
            }
        }
        persist()
    }

    func start() {
        if owner?.timer != nil {
            owner?.message = "A regular timer is running. Stop it first so time isn’t counted twice."
            return
        }
        guard owner?.isPro == true else {
            owner?.message = "Pomodoro is a Pro feature. Upgrade on the web to use it."
            return
        }
        phase = .focus
        engaged = true
        remaining = duration(for: .focus)
        focusedSeconds = 0
        phaseStart = Date()
        segmentStartedAt = Date()
        endDate = Date().addingTimeInterval(TimeInterval(remaining))
        running = true
        startTicker()
    }

    func pause() {
        guard running else { return }
        accumulateSegment()
        running = false
        ticker?.invalidate()
        ticker = nil
        if let endDate { remaining = max(0, Int(endDate.timeIntervalSinceNow)) }
        endDate = nil
        persist()
    }

    func resume() {
        guard !running else { return }
        if owner?.timer != nil {
            owner?.message = "A regular timer is running. Stop it first."
            return
        }
        if remaining <= 0 { remaining = duration(for: phase) }
        engaged = true
        if phase == .focus {
            if phaseStart == nil {
                phaseStart = Date()
                focusedSeconds = 0
            }
            if segmentStartedAt == nil { segmentStartedAt = Date() }
        }
        endDate = Date().addingTimeInterval(TimeInterval(remaining))
        running = true
        startTicker()
    }

    func skip() {
        saveFocusIfNeeded()
        advancePhase()
    }

    func end() {
        saveFocusIfNeeded()
        reset()
    }

    func reset() {
        ticker?.invalidate()
        ticker = nil
        running = false
        engaged = false
        phase = .focus
        remaining = duration(for: .focus)
        endDate = nil
        phaseStart = nil
        focusedSeconds = 0
        segmentStartedAt = nil
        persist()
    }

    private func startTicker() {
        ticker?.invalidate()
        let timer = Timer(timeInterval: 1, repeats: true) { [weak self] _ in
            Task { @MainActor in self?.tick() }
        }
        RunLoop.main.add(timer, forMode: .common)
        ticker = timer
    }

    private func tick() {
        guard running, let endDate else { return }
        remaining = max(0, Int(endDate.timeIntervalSinceNow))
        if remaining <= 0 { completeCurrentPhase() }
    }

    private func persist() {
        guard !restoring, !Self.snapshotMode else { return }
        let state = StoredState(
            phase: phase.rawValue,
            running: running,
            engaged: engaged,
            remaining: remaining,
            completed: completed,
            focusMinutes: focusMinutes,
            shortBreakMinutes: shortBreakMinutes,
            longBreakMinutes: longBreakMinutes,
            sessionsUntilLongBreak: sessionsUntilLongBreak,
            endDate: endDate,
            phaseStart: phaseStart,
            focusedSeconds: focusedSeconds,
            segmentStartedAt: segmentStartedAt,
            itemId: itemId,
            billable: billable,
            description: description
        )
        guard let data = try? JSONEncoder().encode(state) else { return }
        UserDefaults.standard.set(data, forKey: Self.storeKey)
    }

    private func restore() {
        guard
            let data = UserDefaults.standard.data(forKey: Self.storeKey),
            let state = try? JSONDecoder().decode(StoredState.self, from: data)
        else { return }

        restoring = true
        defer { restoring = false }

        phase = PomodoroPhase(rawValue: state.phase) ?? .focus
        engaged = state.engaged ?? state.running
        completed = state.completed
        focusMinutes = max(1, state.focusMinutes)
        shortBreakMinutes = max(1, state.shortBreakMinutes)
        longBreakMinutes = max(1, state.longBreakMinutes)
        sessionsUntilLongBreak = max(2, state.sessionsUntilLongBreak)
        itemId = state.itemId
        billable = state.billable
        description = state.description
        remaining = max(0, state.remaining)
        endDate = state.endDate
        phaseStart = state.phaseStart
        focusedSeconds = state.focusedSeconds ?? 0
        segmentStartedAt = state.segmentStartedAt
        running = state.running

        guard running else { return }
        if let endDate {
            if endDate <= Date() {
                // The phase ended while Kairos was closed. Complete it on the first tick
                // so any focus time up to the end is saved.
                remaining = 0
            } else {
                remaining = Int(endDate.timeIntervalSinceNow)
            }
        } else {
            endDate = Date().addingTimeInterval(TimeInterval(remaining))
        }
        if segmentStartedAt == nil { segmentStartedAt = Date() }
        startTicker()
    }

    private func completeCurrentPhase() {
        saveFocusIfNeeded()
        ticker?.invalidate()
        ticker = nil
        endDate = nil
        phaseStart = nil
        running = false

        if phase == .focus {
            completed += 1
            phase = completed % max(1, sessionsUntilLongBreak) == 0 ? .longBreak : .shortBreak
            Notifications.send(title: "Focus complete", body: "Take a \(phase == .longBreak ? "long" : "short") break.")
        } else {
            phase = .focus
            Notifications.send(title: "Break complete", body: "Ready for another focus block?")
        }

        remaining = duration(for: phase)
    }

    private func advancePhase() {
        phase = phase == .focus ? .shortBreak : .focus
        engaged = true
        remaining = duration(for: phase)
        running = false
        endDate = nil
        phaseStart = nil
        focusedSeconds = 0
        segmentStartedAt = nil
    }

    private func accumulateSegment() {
        guard let segmentStartedAt else { return }
        focusedSeconds += max(0, Int(Date().timeIntervalSince(segmentStartedAt)))
        self.segmentStartedAt = nil
    }

    private func saveFocusIfNeeded() {
        guard phase == .focus, let phaseStart else { return }
        accumulateSegment()
        let seconds = min(max(0, focusedSeconds), max(0, focusMinutes) * 60)
        guard seconds >= 30 else {
            focusedSeconds = 0
            segmentStartedAt = nil
            self.phaseStart = nil
            return
        }
        let start = phaseStart
        let end = start.addingTimeInterval(TimeInterval(seconds))
        let item = itemId
        let note = description.trimmingCharacters(in: .whitespacesAndNewlines)
        let billable = currentBillable()
        Task { @MainActor [weak self] in
            await self?.owner?.savePomodoro(
                start: start,
                end: end,
                description: note.isEmpty ? "Pomodoro focus" : note,
                itemId: item,
                billable: billable
            )
        }
        focusedSeconds = 0
        segmentStartedAt = nil
        self.phaseStart = nil
    }
}
