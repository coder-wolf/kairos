import AppKit
import SwiftUI

struct TimerView: View {
    @EnvironmentObject private var app: AppModel
    @State private var selectedItemId = ""
    @State private var description = ""
    @State private var saveTask: Task<Void, Never>?
    @State private var noteClickMonitor: Any?
    @FocusState private var noteFocused: Bool
    private let columnsWidth: CGFloat = 300

    var body: some View {
        HStack(alignment: .top, spacing: 18) {
            hero
                .frame(maxWidth: .infinity, maxHeight: .infinity)

            VStack(spacing: 18) {
                TodayCard()
                PomodoroCard(pomodoro: app.pomodoro)
            }
            .frame(width: columnsWidth)
        }
        .padding(.horizontal, 24)
        .padding(.top, 18)
        .padding(.bottom, 24)
        .onAppear {
            syncSelection()
            installNoteClickMonitor()
        }
        .onChange(of: app.timer) { _, _ in syncSelection() }
        .onDisappear {
            removeNoteClickMonitor()
            commitDescription()
        }
    }

    private var hero: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(spacing: 10) {
                StatusBadge(
                    text: statusText,
                    kind: statusKind,
                    pulse: app.timer?.isRunning == true && !app.offline
                )
                Spacer()
                projectMenu
            }

            Spacer(minLength: 26)

            TimelineView(.periodic(from: .now, by: 1)) { _ in
                Text(Theme.clock(app.displayElapsedSeconds()))
                    .font(Theme.display(94, weight: .semibold))
                    .monospacedDigit()
                    .tracking(-3.4)
                    .lineLimit(1)
                    .minimumScaleFactor(0.55)
                    .foregroundStyle(Theme.text)
            }
            .help("Elapsed time")

            HStack(spacing: 6) {
                ElapsedAdjustButton(
                    systemName: "minus",
                    enabled: !app.pomodoro.isActive && app.displayElapsedSeconds() > 0,
                    help: "Decrease elapsed time by 1 minute"
                ) {
                    app.adjustTimerElapsed(by: -60)
                }
                Text("Elapsed time · 1 min per tap")
                    .font(.system(size: 10, weight: .medium))
                    .foregroundStyle(Theme.textFaint)
                ElapsedAdjustButton(
                    systemName: "plus",
                    enabled: !app.pomodoro.isActive && app.displayElapsedSeconds() < 86_400,
                    help: "Increase elapsed time by 1 minute"
                ) {
                    app.adjustTimerElapsed(by: 60)
                }
                Spacer(minLength: 0)
            }
            .padding(.top, 10)

            TextField("Add a note about this session…", text: $description)
                .textFieldStyle(.plain)
                .font(.system(size: 14, weight: .regular))
                .foregroundStyle(Theme.text)
                .padding(.horizontal, 13)
                .frame(height: 40)
                .kairosField()
                .padding(.top, 20)
                .disabled(app.pomodoro.isActive)
                .focused($noteFocused)
                .onSubmit { endNoteEditing() }
                .onChange(of: description) { _, value in
                    guard let timer = app.timer, value != (timer.description ?? "") else { return }
                    saveTask?.cancel()
                    saveTask = Task {
                        try? await Task.sleep(for: .milliseconds(650))
                        guard !Task.isCancelled else { return }
                        await app.updateTimerDescription(value)
                    }
                }

            if app.pomodoro.isActive {
                HStack(spacing: 6) {
                    Image(systemName: "timer")
                        .font(.system(size: 9, weight: .semibold))
                    Text("Pomodoro in progress — use the card on the right.")
                        .font(.system(size: 10, weight: .medium))
                }
                .foregroundStyle(Theme.accent)
                .padding(.top, 10)
            } else if let timer = app.timer {
                HStack(spacing: 9) {
                    Text("Started \(timer.startedAt.formatted(date: .omitted, time: .shortened))")
                    Circle().fill(Theme.textFaint).frame(width: 2, height: 2)
                    Text(app.offline ? "Saved offline · syncs on reconnect" : timer.isRunning ? "Tracking now" : "Paused")
                }
                .font(.system(size: 10, weight: .medium))
                .foregroundStyle(Theme.textFaint)
                .padding(.top, 10)
            }

            Spacer(minLength: 24)

            TimelineView(.periodic(from: .now, by: 1)) { _ in
                cycleProgress
            }

            HStack(spacing: 10) {
                primaryAction
                    .frame(width: 190)
                    .opacity(app.pomodoro.isActive ? 0.45 : 1)
                if app.timer != nil {
                    Button {
                        Task { await app.stopTimer() }
                    } label: {
                        Image(systemName: "stop.fill")
                    }
                    .buttonStyle(IconButtonStyle(size: 46, tint: Theme.textSecondary, destructive: true))
                    .disabled(app.pomodoro.isActive)
                    .opacity(app.pomodoro.isActive ? 0.45 : 1)
                    .help("Stop and save")
                }
                if !app.pomodoro.isActive {
                    BillableToggleButton(
                        billable: app.timer?.isBillable ?? app.pendingOrItemBillable(selectedItemId.isEmpty ? nil : selectedItemId)
                    ) {
                        Task { await app.toggleTimerBillable(itemId: selectedItemId.isEmpty ? nil : selectedItemId) }
                    }
                }
                Spacer()
                Button("Projects") { app.openWeb("/workspace") }
                    .buttonStyle(QuietButtonStyle())
            }
            .padding(.top, 18)
        }
        .padding(28)
        .kairosCard(padding: 0, radius: 20, glow: true)
    }

    private var projectMenu: some View {
        Menu {
            Button("No project") { select(itemId: "") }
            if !app.itemOptions.isEmpty { Divider() }
            ForEach(app.itemOptions, id: \.item.id) { option in
                Button {
                    select(itemId: option.item.id)
                } label: {
                    Text(String(repeating: "    ", count: option.depth) + option.item.name)
                }
            }
            Divider()
            Button("Manage projects on web") { app.openWeb("/workspace") }
        } label: {
            HStack(spacing: 7) {
                ProjectDot(color: currentProjectColor)
                Text(currentProjectName)
                    .font(.system(size: 11.5, weight: .semibold))
                    .lineLimit(1)
                Image(systemName: "chevron.down")
                    .font(.system(size: 8, weight: .bold))
                    .foregroundStyle(Theme.textFaint)
            }
            .foregroundStyle(Theme.text)
        }
        .menuStyle(.borderlessButton)
        .menuIndicator(.hidden)
        .fixedSize()
        .padding(.horizontal, 11)
        .frame(height: 30)
        .kairosField()
    }

    private var primaryAction: some View {
        Button {
            Task {
                if let timer = app.timer {
                    if timer.isRunning {
                        await app.pauseTimer()
                    } else {
                        await app.resumeTimer()
                    }
                } else {
                    await app.startTimer(
                        itemId: selectedItemId.isEmpty ? nil : selectedItemId,
                        description: description
                    )
                }
            }
        } label: {
            Label(primaryTitle, systemImage: primaryIcon)
                .frame(maxWidth: .infinity)
        }
        .buttonStyle(PrimaryButtonStyle())
        .disabled(app.pomodoro.isActive)
        .help(app.pomodoro.isActive ? "End the Pomodoro first" : primaryTitle)
    }

    private var cycleProgress: some View {
        let elapsed = app.displayElapsedSeconds()
        let progress = min(1, Double(elapsed % 3600) / 3600)
        let minutes = elapsed % 3600 / 60
        return VStack(alignment: .leading, spacing: 7) {
            HStack {
                SectionLabel(text: "60 minute cycle")
                Spacer()
                Text(String(format: "%02d / 60 min", minutes))
                    .font(.system(size: 9.5, weight: .semibold, design: .monospaced))
                    .foregroundStyle(Theme.textFaint)
            }
            GeometryReader { geometry in
                ZStack(alignment: .leading) {
                    Capsule().fill(Theme.lineStrong.opacity(0.35))
                    Capsule()
                        .fill(Theme.accent)
                        .frame(width: max(0, geometry.size.width * progress))
                }
            }
            .frame(height: 4)
        }
    }

    private var statusText: String {
        if app.offline {
            guard let timer = app.timer else { return "Offline" }
            return timer.isRunning ? "Offline · Live" : "Offline · Paused"
        }
        guard let timer = app.timer else { return "Ready" }
        return timer.isRunning ? "Live" : "Paused"
    }

    private var statusKind: StatusKind {
        if app.offline { return .offline }
        guard let timer = app.timer else { return .idle }
        return timer.isRunning ? .live : .paused
    }

    private var primaryTitle: String {
        guard let timer = app.timer else { return "Start timer" }
        return timer.isRunning ? "Pause" : "Resume"
    }

    private var primaryIcon: String {
        guard let timer = app.timer else { return "play.fill" }
        return timer.isRunning ? "pause.fill" : "play.fill"
    }

    private var currentProjectName: String {
        app.timer?.itemName ?? app.itemOptions.first(where: { $0.item.id == selectedItemId })?.item.name ?? "No project"
    }

    private var currentProjectColor: Color {
        if let color = app.timer?.itemColor { return Theme.color(for: color) }
        if let item = app.itemOptions.first(where: { $0.item.id == selectedItemId })?.item {
            return Theme.color(for: item.color)
        }
        return Theme.textFaint
    }

    private func select(itemId: String) {
        selectedItemId = itemId
        guard app.timer != nil else {
            app.pendingBillable = nil
            return
        }
        Task { await app.changeTimerItem(itemId.isEmpty ? nil : itemId) }
    }

    private func syncSelection() {
        if let timer = app.timer {
            selectedItemId = timer.isUnassigned ? "" : timer.itemId
            if !noteFocused {
                let serverDescription = timer.description ?? ""
                if description != serverDescription {
                    description = serverDescription
                }
            }
        } else if !noteFocused {
            description = ""
        }
    }

    private func installNoteClickMonitor() {
        guard noteClickMonitor == nil else { return }
        noteClickMonitor = NSEvent.addLocalMonitorForEvents(matching: [.leftMouseDown, .rightMouseDown]) { event in
            guard noteFocused else { return event }
            if let window = event.window, let editor = window.firstResponder as? NSTextView {
                let fieldFrame = editor.convert(editor.bounds, to: nil).insetBy(dx: -12, dy: -8)
                if fieldFrame.contains(event.locationInWindow) {
                    return event
                }
            }
            endNoteEditing()
            return event
        }
    }

    private func removeNoteClickMonitor() {
        if let monitor = noteClickMonitor {
            NSEvent.removeMonitor(monitor)
            noteClickMonitor = nil
        }
    }

    private func endNoteEditing() {
        noteFocused = false
        commitDescription()
    }

    private func commitDescription() {
        saveTask?.cancel()
        saveTask = nil
        guard let timer = app.timer else { return }
        let value = description
        guard value != (timer.description ?? "") else { return }
        Task { await app.updateTimerDescription(value) }
    }
}

struct BillableToggleButton: View {
    let billable: Bool
    let compact: Bool
    let action: () -> Void

    init(billable: Bool, compact: Bool = false, action: @escaping () -> Void) {
        self.billable = billable
        self.compact = compact
        self.action = action
    }

    var body: some View {
        Button(action: action) {
            HStack(spacing: 5) {
                Image(systemName: billable ? "checkmark.square.fill" : "square")
                    .font(.system(size: compact ? 9 : 10, weight: .semibold))
                Text("Billable")
                    .font(.system(size: compact ? 9.5 : 10.5, weight: .semibold))
            }
            .foregroundStyle(billable ? Theme.white : Theme.textSecondary)
            .padding(.horizontal, compact ? 8 : 10)
            .frame(height: compact ? 26 : 30)
            .background(billable ? Theme.accent : Theme.surfaceAlt, in: Capsule())
            .overlay(Capsule().strokeBorder(billable ? Theme.accent : Theme.lineStrong, lineWidth: 1))
        }
        .buttonStyle(.plain)
        .help(billable ? "Billable entry — click to mark internal" : "Non-billable entry — click to mark billable")
    }
}

// MARK: - Today

private struct TodayCard: View {
    @EnvironmentObject private var app: AppModel

    var body: some View {
        cardContent
    }

    private var cardContent: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack {
                SectionLabel(text: isToday ? "Today" : "Day")
                Spacer()
                Text(dateLabel)
                    .font(.system(size: 10, weight: .medium))
                    .foregroundStyle(Theme.textFaint)
            }

            TimelineView(.periodic(from: .now, by: 1)) { _ in
                HStack(alignment: .firstTextBaseline, spacing: 7) {
                    Text(Theme.duration(totalSeconds))
                        .font(Theme.display(30, weight: .bold))
                        .tracking(-0.8)
                        .foregroundStyle(Theme.text)
                    Text("· \(count) sessions")
                        .font(.system(size: 11, weight: .medium))
                        .foregroundStyle(Theme.textFaint)
                }
            }

            MiniDayTimeline(
                sessions: app.sessions,
                timer: app.timer,
                elapsedProvider: { app.elapsedSeconds() },
                pomodoroStart: app.pomodoro.focusStartedAt,
                pomodoroSeconds: pomodoroLiveSeconds,
                pomodoroColor: pomodoroColor,
                timezone: app.timezone,
                isToday: isToday,
                day: app.selectedDate
            )
            .frame(height: 132)

            if recent.isEmpty {
                HStack(spacing: 6) {
                    Image(systemName: "moon.zzz")
                        .font(.system(size: 9, weight: .semibold))
                    Text("No sessions yet today.")
                        .font(.system(size: 10, weight: .medium))
                }
                .foregroundStyle(Theme.textFaint)
            } else {
                VStack(spacing: 8) {
                    ForEach(recent) { session in
                        HStack(spacing: 7) {
                            ProjectDot(color: Theme.color(for: session.itemColor), size: 6)
                            Text(session.itemName)
                                .font(.system(size: 10.5, weight: .medium))
                                .foregroundStyle(Theme.textSecondary)
                                .lineLimit(1)
                            Spacer()
                            Text(timeLabel(session.startTime))
                                .font(.system(size: 9, weight: .medium, design: .monospaced))
                                .foregroundStyle(Theme.textFaint)
                            Text(Theme.duration(session.durationSeconds))
                                .font(.system(size: 9, weight: .semibold, design: .monospaced))
                                .foregroundStyle(Theme.textFaint)
                                .frame(width: 46, alignment: .trailing)
                        }
                    }
                }
            }

            Spacer(minLength: 0)

            Button {
                app.openWeb(webCalendarPath)
            } label: {
                HStack(spacing: 4) {
                    Text("Open day")
                    Image(systemName: "arrow.up.right")
                        .font(.system(size: 8, weight: .bold))
                }
            }
            .buttonStyle(QuietButtonStyle(compact: true))
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .kairosCard()
    }

    private var recent: [SessionDTO] {
        Array(app.sessions.sorted { $0.endTime > $1.endTime }.prefix(3))
    }

    private func timeLabel(_ date: Date) -> String {
        let formatter = DateFormatter()
        formatter.timeZone = app.timezone
        formatter.dateFormat = "h:mm"
        return formatter.string(from: date)
    }

    private var pomodoroLiveSeconds: Int {
        guard isToday, app.pomodoro.isActive else { return 0 }
        return app.pomodoro.focusElapsedSeconds
    }

    private var pomodoroColor: Color {
        guard let item = app.itemOptions.first(where: { $0.item.id == app.pomodoro.itemId })?.item else {
            return Theme.textFaint
        }
        return Theme.color(for: item.color)
    }

    private var totalSeconds: Int {
        let base = app.sessions.reduce(0) { $0 + $1.durationSeconds }
        var total = base
        if isToday, app.timer != nil { total += app.elapsedSeconds() }
        return total + pomodoroLiveSeconds
    }

    private var count: Int {
        app.sessions.count
            + (isToday && app.timer != nil ? 1 : 0)
            + (pomodoroLiveSeconds > 0 ? 1 : 0)
    }

    private var isToday: Bool {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = app.timezone
        return calendar.isDateInToday(app.selectedDate)
    }

    private var dateLabel: String {
        let formatter = DateFormatter()
        formatter.timeZone = app.timezone
        formatter.dateFormat = "MMM d"
        return formatter.string(from: app.selectedDate)
    }

    private var webCalendarPath: String {
        let formatter = DateFormatter()
        formatter.timeZone = app.timezone
        formatter.dateFormat = "yyyy-MM-dd"
        return "/calendar?week=\(formatter.string(from: app.selectedDate))"
    }
}

private struct MiniDayTimeline: View {
    let sessions: [SessionDTO]
    let timer: TimerDTO?
    let elapsedProvider: () -> Int
    let pomodoroStart: Date?
    let pomodoroSeconds: Int
    let pomodoroColor: Color
    let timezone: TimeZone
    let isToday: Bool
    let day: Date

    private let pixelsPerHour: CGFloat = 10
    private let topInset: CGFloat = 8
    private let gutter: CGFloat = 30

    private var contentHeight: CGFloat { 24 * pixelsPerHour + topInset * 2 }

    var body: some View {
        ScrollViewReader { proxy in
            ScrollView(.vertical, showsIndicators: true) {
                ZStack(alignment: .topLeading) {
                    VStack(spacing: 0) {
                        Color.clear.frame(height: topInset)
                        ForEach(0..<24, id: \.self) { hour in
                            Color.clear
                                .frame(height: pixelsPerHour)
                                .id("mini-hour-\(hour)")
                        }
                        Color.clear.frame(height: topInset)
                    }
                    .allowsHitTesting(false)

                    ForEach(0..<24, id: \.self) { hour in
                        let y = topInset + CGFloat(hour) * pixelsPerHour
                        if hour % 3 == 0 {
                            Text(hourLabel(hour))
                                .font(.system(size: 7, weight: .medium, design: .monospaced))
                                .foregroundStyle(Theme.textFaint)
                                .position(x: 15, y: y)
                                .id("mini-hour-\(hour)")
                        }
                        Rectangle()
                            .fill(Theme.line)
                            .frame(height: 1)
                            .padding(.leading, gutter)
                            .offset(y: y)
                    }

                    TimelineView(.periodic(from: .now, by: 1)) { _ in
                        ZStack(alignment: .topLeading) {
                            ForEach(blocks) { block in
                                let y = topInset + CGFloat(block.start) / 60 * pixelsPerHour
                                let height = max(2.5, CGFloat(block.end - block.start) / 60 * pixelsPerHour)
                                RoundedRectangle(cornerRadius: 2.5, style: .continuous)
                                    .fill(block.color.opacity(block.live ? 0.9 : 0.64))
                                    .frame(height: min(height, contentHeight - y))
                                    .padding(.leading, gutter + 2)
                                    .padding(.trailing, 7)
                                    .offset(y: min(y, contentHeight - 3))
                                    .id(block.id)
                            }

                            if isToday {
                                let y = topInset + CGFloat(currentMinutes) / 60 * pixelsPerHour
                                ZStack(alignment: .leading) {
                                    Rectangle()
                                        .fill(Theme.accent)
                                        .frame(height: 1.5)
                                        .padding(.leading, gutter - 2)
                                        .padding(.trailing, 5)
                                    Circle()
                                        .fill(Theme.accent)
                                        .frame(width: 5, height: 5)
                                        .offset(x: gutter - 4.5)
                                }
                                .offset(y: y - 0.75)
                            }
                        }
                        .frame(maxWidth: .infinity, alignment: .topLeading)
                        .frame(height: contentHeight, alignment: .topLeading)
                    }
                }
                .frame(maxWidth: .infinity, alignment: .topLeading)
                .frame(height: contentHeight, alignment: .topLeading)
            }
            .onAppear { scrollToFocus(proxy) }
            .onChange(of: day) { _, _ in scrollToFocus(proxy) }
            .onChange(of: isToday) { _, _ in scrollToFocus(proxy) }
        }
        .background(Theme.surfaceAlt, in: RoundedRectangle(cornerRadius: 10, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 10, style: .continuous)
                .strokeBorder(Theme.line, lineWidth: 1)
        )
        .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
    }

    private struct Block: Identifiable {
        let id: String
        let start: Double
        let end: Double
        let color: Color
        let live: Bool
    }

    private var blocks: [Block] {
        var result: [Block] = []
        for session in sessions {
            let start = max(0, minutes(session.startTime))
            let end = min(1440, minutes(session.endTime))
            guard end > start else { continue }
            result.append(Block(id: session.id, start: start, end: end, color: Theme.color(for: session.itemColor), live: false))
        }
        if isToday, let timer {
            let start = max(0, minutes(timer.startedAt))
            let end = min(1440, start + Double(elapsedProvider()) / 60)
            if end > start {
                result.append(Block(id: "live", start: start, end: end, color: Theme.color(for: timer.itemColor), live: true))
            }
        }
        if isToday, let pomodoroStart, pomodoroSeconds > 0 {
            let start = max(0, minutes(pomodoroStart))
            let end = min(1440, start + Double(pomodoroSeconds) / 60)
            if end > start {
                result.append(Block(id: "pomodoro-live", start: start, end: end, color: pomodoroColor, live: true))
            }
        }
        return result.sorted { $0.start < $1.start }
    }

    private func scrollToFocus(_ proxy: ScrollViewProxy) {
        let focusHour: Int
        if isToday {
            focusHour = min(23, max(0, Int(currentMinutes / 60)))
        } else if let firstBlock = blocks.first {
            focusHour = min(23, max(0, Int(firstBlock.start / 60)))
        } else {
            focusHour = 9
        }
        Task { @MainActor in
            for delay in [0.05, 0.2] {
                try? await Task.sleep(for: .seconds(delay))
                proxy.scrollTo("mini-hour-\(focusHour)", anchor: .center)
            }
        }
    }

    private var currentMinutes: Double {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = timezone
        let parts = calendar.dateComponents([.hour, .minute], from: Date())
        return Double((parts.hour ?? 0) * 60 + (parts.minute ?? 0))
    }

    private func minutes(_ date: Date) -> Double {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = timezone
        let parts = calendar.dateComponents([.hour, .minute, .second], from: date)
        return Double((parts.hour ?? 0) * 60 + (parts.minute ?? 0)) + Double(parts.second ?? 0) / 60
    }

    private func hourLabel(_ hour: Int) -> String {
        if hour == 0 { return "12a" }
        if hour < 12 { return "\(hour)a" }
        if hour == 12 { return "12p" }
        return "\(hour - 12)p"
    }
}

// MARK: - Pomodoro

private struct PomodoroCard: View {
    @EnvironmentObject private var app: AppModel
    @ObservedObject var pomodoro: PomodoroEngine

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack(spacing: 6) {
                SectionLabel(text: "Pomodoro")
                Spacer()
                BillableToggleButton(billable: pomodoro.currentBillable(), compact: true) {
                    pomodoro.toggleBillable()
                }
                .disabled(!app.isPro)
                .opacity(app.isPro ? 1 : 0.45)
                StatusBadge(text: pomodoro.phase.label, kind: pomodoro.phase == .focus ? .tomato : .live)
            }

            HStack(spacing: 13) {
                RingProgress(
                    progress: pomodoro.progress,
                    size: 56,
                    color: pomodoro.phase == .focus ? Theme.tomato : Theme.green
                )
                VStack(alignment: .leading, spacing: 2) {
                    Text(Theme.minutes(pomodoro.remaining))
                        .font(Theme.mono(27, weight: .semibold))
                        .foregroundStyle(Theme.text)
                    Text(pomodoro.running ? "Counting down" : pomodoro.isActive ? "Paused" : "Ready")
                        .font(.system(size: 10.5, weight: .medium))
                        .foregroundStyle(Theme.textFaint)
                }
                Spacer()
            }

            HStack(spacing: 8) {
                HStack(spacing: 5) {
                    Image(systemName: "clock")
                        .font(.system(size: 9.5, weight: .semibold))
                    Text("\(pomodoro.phase.label) duration")
                        .font(.system(size: 10.5, weight: .medium))
                }
                .foregroundStyle(Theme.textSecondary)
                Spacer(minLength: 4)
                PomodoroDurationControl(pomodoro: pomodoro)
            }

            HStack(spacing: 6) {
                pomodoroProjectMenu

                TextField(
                    "Add details…",
                    text: Binding(
                        get: { pomodoro.description },
                        set: { pomodoro.description = $0 }
                    )
                )
                .textFieldStyle(.plain)
                .font(.system(size: 10.5))
                .foregroundStyle(Theme.text)
                .padding(.horizontal, 9)
                .frame(height: 28)
                .kairosField()
            }

            HStack(spacing: 6) {
                Button {
                    if pomodoro.running {
                        pomodoro.pause()
                    } else if pomodoro.isActive {
                        pomodoro.resume()
                    } else {
                        pomodoro.start()
                    }
                } label: {
                    Text(pomodoro.running ? "Pause" : pomodoro.isActive ? "Resume" : "Start")
                }
                .buttonStyle(PrimaryButtonStyle(compact: true))

                Button("Skip") { pomodoro.skip() }
                    .buttonStyle(QuietButtonStyle(compact: true))
                Button("End") { pomodoro.end() }
                    .buttonStyle(QuietButtonStyle(compact: true))

                Spacer()

                rounds
            }
            .disabled(!app.isPro)
            .opacity(app.isPro ? 1 : 0.45)

            if !app.isPro {
                Button {
                    app.openWeb("/billing")
                } label: {
                    HStack(spacing: 5) {
                        Image(systemName: "lock.fill")
                            .font(.system(size: 8, weight: .bold))
                        Text("Pomodoro is a Pro feature · Upgrade")
                            .font(.system(size: 10, weight: .semibold))
                    }
                    .foregroundStyle(Theme.accent)
                }
                .buttonStyle(.plain)
            }
        }
        .kairosCard()
    }

    private var pomodoroProjectMenu: some View {
        Menu {
            Button("No project") { pomodoro.itemId = nil }
            if !app.itemOptions.isEmpty { Divider() }
            ForEach(app.itemOptions, id: \.item.id) { option in
                Button {
                    pomodoro.itemId = option.item.id
                } label: {
                    Text(String(repeating: "    ", count: option.depth) + option.item.name)
                }
            }
            Divider()
            Button("Manage projects on web") { app.openWeb("/workspace") }
        } label: {
            HStack(spacing: 5) {
                ProjectDot(color: pomodoroProjectColor, size: 6)
                Text(pomodoroProjectName)
                    .font(.system(size: 10.5, weight: .semibold))
                    .lineLimit(1)
                Image(systemName: "chevron.down")
                    .font(.system(size: 7, weight: .bold))
                    .foregroundStyle(Theme.textFaint)
            }
            .foregroundStyle(Theme.textSecondary)
        }
        .menuStyle(.borderlessButton)
        .menuIndicator(.hidden)
        .fixedSize()
        .padding(.horizontal, 8)
        .frame(height: 28)
        .background(Theme.surfaceAlt, in: RoundedRectangle(cornerRadius: 8, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 8, style: .continuous)
                .strokeBorder(Theme.line, lineWidth: 1)
        )
    }

    private var pomodoroProjectName: String {
        app.itemOptions.first(where: { $0.item.id == pomodoro.itemId })?.item.name ?? "No project"
    }

    private var pomodoroProjectColor: Color {
        guard let item = app.itemOptions.first(where: { $0.item.id == pomodoro.itemId })?.item else {
            return Theme.textFaint
        }
        return Theme.color(for: item.color)
    }

    private var rounds: some View {
        HStack(spacing: 4) {
            ForEach(0..<max(1, pomodoro.sessionsUntilLongBreak), id: \.self) { index in
                Circle()
                    .fill(index < pomodoro.completed % max(1, pomodoro.sessionsUntilLongBreak) ? Theme.accent : Theme.lineStrong)
                    .frame(width: 4, height: 4)
            }
        }
        .help("\(pomodoro.completed) focus rounds completed")
    }
}
