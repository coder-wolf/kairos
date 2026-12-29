#if DEBUG
import AppKit
import SwiftUI

/// Renders the app's screens to PNG files so UI work can be reviewed without
/// screen-recording permissions. Debug builds only.
@MainActor
enum SnapshotRenderer {
    static func runIfRequested() -> Bool {
        let args = ProcessInfo.processInfo.arguments
        guard let index = args.firstIndex(of: "--snapshot") else { return false }
        let directory = index + 1 < args.count ? args[index + 1] : "/tmp/kairos-shots"
        let url = URL(fileURLWithPath: directory, isDirectory: true)
        try? FileManager.default.createDirectory(at: url, withIntermediateDirectories: true)

        let model = makeModel()
        let idle = makeModel()
        idle.timer = nil
        idle.sessions = []
        idle.calendarSessions = []
        let offline = makeModel()
        offline.offline = true
        let pomodoro = makeModel()
        pomodoro.pomodoro.snapshotStartFocus(
            itemId: "design",
            description: "Writing the launch brief",
            elapsed: 6 * 60 + 18,
            remaining: 18 * 60 + 42
        )
        let pomodoroOnly = makeModel()
        pomodoroOnly.timer = nil
        pomodoroOnly.pomodoro.snapshotStartFocus(
            itemId: "design",
            description: "Writing the launch brief",
            elapsed: 6 * 60 + 18,
            remaining: 18 * 60 + 42
        )
        let free = makeModel()
        free.me = MeResponse(
            user: idle.me!.user,
            workspace: idle.me!.workspace,
            plan: PlanDTO(plan: "free", isPro: false)
        )

        render(RootView().environmentObject(model), size: CGSize(width: 1000, height: 700), scheme: .dark, to: url.appending(path: "01-root-dark.png"))
        render(RootView().environmentObject(model), size: CGSize(width: 1000, height: 700), scheme: .light, to: url.appending(path: "02-root-light.png"))
        render(MenuBarView().environmentObject(model), size: CGSize(width: 320, height: 440), scheme: .dark, to: url.appending(path: "03-menu-dark.png"))
        render(SignInView().environmentObject(model), size: CGSize(width: 820, height: 600), scheme: .dark, to: url.appending(path: "04-signin-dark.png"))
        render(DayCalendarView().environmentObject(model), size: CGSize(width: 880, height: 700), scheme: .dark, to: url.appending(path: "05-calendar-dark.png"))
        render(SettingsView().environmentObject(model), size: CGSize(width: 580, height: 1000), scheme: .light, to: url.appending(path: "06-settings-light.png"))
        render(RootView().environmentObject(idle), size: CGSize(width: 1000, height: 700), scheme: .dark, to: url.appending(path: "07-timer-empty-dark.png"))
        render(MenuBarView().environmentObject(model), size: CGSize(width: 320, height: 440), scheme: .light, to: url.appending(path: "08-menu-light.png"))
        render(RootView().environmentObject(offline), size: CGSize(width: 1000, height: 700), scheme: .dark, to: url.appending(path: "09-offline-dark.png"))
        render(RootView().environmentObject(free), size: CGSize(width: 1000, height: 700), scheme: .dark, to: url.appending(path: "10-free-dark.png"))
        render(SignInView().environmentObject(model), size: CGSize(width: 820, height: 600), scheme: .light, to: url.appending(path: "11-signin-light.png"))
        render(DayCalendarView().environmentObject(model), size: CGSize(width: 880, height: 700), scheme: .light, to: url.appending(path: "12-calendar-light.png"))
        render(SettingsView().environmentObject(model), size: CGSize(width: 580, height: 1000), scheme: .dark, to: url.appending(path: "13-settings-dark.png"))
        render(MenuBarView().environmentObject(pomodoro), size: CGSize(width: 320, height: 440), scheme: .dark, to: url.appending(path: "14-menu-pomodoro-dark.png"))
        render(RootView().environmentObject(pomodoro), size: CGSize(width: 1000, height: 700), scheme: .dark, to: url.appending(path: "15-root-pomodoro-dark.png"))
        render(RootView().environmentObject(pomodoroOnly), size: CGSize(width: 1000, height: 700), scheme: .dark, to: url.appending(path: "16-root-pomodoro-only-dark.png"))
        render(DayCalendarView().environmentObject(pomodoroOnly), size: CGSize(width: 880, height: 700), scheme: .dark, to: url.appending(path: "17-calendar-pomodoro-dark.png"))
        let existingSession = model.sessions[2]
        render(
            SessionEditor(target: SessionEditTarget(
                session: existingSession,
                start: existingSession.startTime,
                end: existingSession.endTime,
                itemId: existingSession.itemId,
                note: existingSession.description ?? ""
            )).environmentObject(model),
            size: CGSize(width: 500, height: 560),
            scheme: .dark,
            to: url.appending(path: "18-session-editor-dark.png")
        )
        let newStart = Date().addingTimeInterval(3600)
        render(
            SessionEditor(target: SessionEditTarget(
                session: nil,
                start: newStart,
                end: newStart.addingTimeInterval(3600),
                itemId: nil,
                note: ""
            )).environmentObject(model),
            size: CGSize(width: 500, height: 560),
            scheme: .light,
            to: url.appending(path: "19-session-new-light.png")
        )
        render(RootView().environmentObject(free), size: CGSize(width: 900, height: 640), scheme: .dark, to: url.appending(path: "20-timer-640.png"))
        render(RootView().environmentObject(free), size: CGSize(width: 900, height: 680), scheme: .dark, to: url.appending(path: "21-timer-680.png"))
        render(RootView().environmentObject(free), size: CGSize(width: 900, height: 720), scheme: .dark, to: url.appending(path: "22-timer-720.png"))
        render(RootView().environmentObject(free), size: CGSize(width: 900, height: 760), scheme: .dark, to: url.appending(path: "23-timer-760.png"))
        render(DayCalendarView().environmentObject(model), size: CGSize(width: 900, height: 560), scheme: .dark, to: url.appending(path: "24-calendar-560.png"))
        let freeOffline = free
        freeOffline.offline = true
        render(RootView().environmentObject(freeOffline), size: CGSize(width: 900, height: 800), scheme: .dark, to: url.appending(path: "25-timer-free-offline-800.png"))
        render(RootView().environmentObject(free), size: CGSize(width: 900, height: 800), scheme: .dark, to: url.appending(path: "26-timer-free-800.png"))
        render(DayCalendarView().environmentObject(model), size: CGSize(width: 900, height: 800), scheme: .dark, to: url.appending(path: "27-calendar-800.png"))
        render(DayCalendarView().environmentObject(model), size: CGSize(width: 1100, height: 800), scheme: .dark, to: url.appending(path: "28-calendar-5day.png"))
        render(DayCalendarView().environmentObject(model), size: CGSize(width: 1500, height: 800), scheme: .dark, to: url.appending(path: "29-calendar-7day.png"))
        let pastDay = makeModel()
        pastDay.selectedDate = Calendar.current.date(byAdding: .day, value: -1, to: Date()) ?? Date()
        render(DayCalendarView().environmentObject(pastDay), size: CGSize(width: 900, height: 800), scheme: .dark, to: url.appending(path: "30-calendar-past.png"))
        let pomodoroIdle = makeModel()
        pomodoroIdle.timer = nil
        render(MenuBarView().environmentObject(pomodoroIdle), size: CGSize(width: 320, height: 480), scheme: .dark, to: url.appending(path: "31-menu-pomodoro-idle-dark.png"))
        render(MenuBarView().environmentObject(pomodoroIdle), size: CGSize(width: 320, height: 480), scheme: .light, to: url.appending(path: "32-menu-pomodoro-idle-light.png"))
        let habitsNow = Date()
        let habits = makeModel()
        habits.habitDays = makeGoalDays(now: habitsNow)
        habits.goals = makeGoals(now: habitsNow, days: habits.habitDays)
        habits.habitsMonth = monthKey(for: habitsNow)
        habits.habitsMonthLabel = monthLabel(for: habitsNow)
        habits.habitsTodayKey = todayKey(for: habitsNow)
        habits.habitsLoaded = true
        habits.section = .habits
        render(RootView().environmentObject(habits), size: CGSize(width: 1040, height: 820), scheme: .dark, to: url.appending(path: "33-habits-dark.png"))
        render(HabitsView().environmentObject(habits), size: CGSize(width: 1040, height: 1500), scheme: .dark, to: url.appending(path: "34-habits-full-dark.png"))
        render(HabitsView().environmentObject(habits), size: CGSize(width: 1040, height: 1500), scheme: .light, to: url.appending(path: "35-habits-full-light.png"))

        print("Snapshots written to \(url.path)")
        NSApp.terminate(nil)
        return true
    }

    private static func render<V: View>(_ view: V, size: CGSize, scheme: ColorScheme, to url: URL) {
        let appearance = NSAppearance(named: scheme == .dark ? .darkAqua : .aqua)
        let content = view
            .environment(\.colorScheme, scheme)
            .frame(width: size.width, height: size.height)
            .background(Color(nsColor: .windowBackgroundColor))

        let rect = CGRect(origin: .zero, size: size)
        let window = NSWindow(contentRect: rect, styleMask: [.borderless], backing: .buffered, defer: false)
        window.appearance = appearance
        window.isReleasedWhenClosed = false
        let host = NSHostingView(rootView: content)
        host.appearance = appearance
        host.frame = rect
        window.contentView = host
        window.setFrameOrigin(NSPoint(x: -30000, y: -30000))
        window.orderBack(nil)

        host.layoutSubtreeIfNeeded()
        RunLoop.main.run(until: Date().addingTimeInterval(0.2))
        host.layoutSubtreeIfNeeded()

        guard let bitmap = host.bitmapImageRepForCachingDisplay(in: host.bounds) else {
            print("Could not allocate bitmap for \(url.lastPathComponent)")
            return
        }
        host.cacheDisplay(in: host.bounds, to: bitmap)
        guard let data = bitmap.representation(using: .png, properties: [:]) else {
            print("Could not encode \(url.lastPathComponent)")
            return
        }
        try? data.write(to: url)
        window.orderOut(nil)
    }

    private static func makeModel() -> AppModel {
        let model = AppModel()
        let now = Date()
        let calendar = Calendar.current
        let timezone = TimeZone.current.identifier

        model.me = MeResponse(
            user: UserDTO(
                id: "user",
                name: "Alex Rivera",
                email: "alex@kairos.app",
                timezone: timezone,
                weekStartsOn: 1,
                weekendDays: [0, 6]
            ),
            workspace: WorkspaceDTO(id: "workspace", name: "Alex's Workspace", icon: "🌿"),
            plan: PlanDTO(plan: "pro", isPro: true)
        )
        model.items = [
            ItemDTO(id: "design", name: "Website redesign", parentId: "client", type: "PROJECT", icon: "✦", color: "#8B7CF6", isSystem: false, archivedAt: nil, sortOrder: 0),
            ItemDTO(id: "client", name: "Client A", parentId: nil, type: "PROJECT", icon: nil, color: "#F2A65A", isSystem: false, archivedAt: nil, sortOrder: 1),
            ItemDTO(id: "deep", name: "Deep work", parentId: nil, type: "PROJECT", icon: "◎", color: "#5EC8B0", isSystem: false, archivedAt: nil, sortOrder: 2),
            ItemDTO(id: "admin", name: "Admin", parentId: nil, type: "PROJECT", icon: nil, color: "#94A3B8", isSystem: false, archivedAt: nil, sortOrder: 3)
        ]

        let timerStart = now.addingTimeInterval(-1867)
        model.timer = TimerDTO(
            id: "timer",
            itemId: "design",
            itemName: "Website redesign",
            itemColor: "#8B7CF6",
            isUnassigned: false,
            status: "RUNNING",
            startedAt: timerStart,
            accumulatedSeconds: 1867,
            elapsedSeconds: 1867,
            description: "Polishing the onboarding flow",
            source: "TIMER"
        )

        func session(_ id: String, _ itemId: String, _ itemName: String, _ color: String, startHour: Double, minutes: Double, note: String) -> SessionDTO {
            let start = calendar.date(bySettingHour: 0, minute: 0, second: 0, of: now)!.addingTimeInterval(startHour * 3600)
            return SessionDTO(
                id: id,
                itemId: itemId,
                itemName: itemName,
                itemColor: color,
                itemIcon: nil,
                itemArchived: false,
                startTime: start,
                endTime: start.addingTimeInterval(minutes * 60),
                durationSeconds: Int(minutes * 60),
                description: note,
                source: "TIMER"
            )
        }

        model.sessions = [
            session("s1", "deep", "Deep work", "#5EC8B0", startHour: 8, minutes: 55, note: "Spec draft"),
            session("s2", "client", "Client A", "#F2A65A", startHour: 9.25, minutes: 40, note: "Standup + review"),
            session("s3", "design", "Website redesign", "#8B7CF6", startHour: 10.25, minutes: 95, note: "Design system"),
            session("s4", "admin", "Admin", "#94A3B8", startHour: 12.1, minutes: 25, note: "Inbox"),
            session("s5", "deep", "Deep work", "#5EC8B0", startHour: 13.5, minutes: 70, note: "API wiring"),
            session("s6", "design", "Website redesign", "#8B7CF6", startHour: 14.8, minutes: 45, note: "Review")
        ]

        model.calendarSessions = model.sessions
        model.signedIn = true
        model.lastSynced = now
        model.offline = false
        model.selectedDate = now
        model.pomodoro.focusMinutes = 25
        model.pomodoro.shortBreakMinutes = 5
        model.pomodoro.longBreakMinutes = 15
        model.pomodoro.completed = 2
        return model
    }

    private static func monthKey(for date: Date) -> String {
        let formatter = DateFormatter()
        formatter.calendar = Calendar(identifier: .gregorian)
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.dateFormat = "yyyy-MM"
        return formatter.string(from: date)
    }

    private static func todayKey(for date: Date) -> String {
        let formatter = DateFormatter()
        formatter.calendar = Calendar(identifier: .gregorian)
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.dateFormat = "yyyy-MM-dd"
        return formatter.string(from: date)
    }

    private static func monthLabel(for date: Date) -> String {
        let formatter = DateFormatter()
        formatter.calendar = Calendar(identifier: .gregorian)
        formatter.locale = Locale(identifier: "en_US")
        formatter.dateFormat = "MMMM yyyy"
        return formatter.string(from: date)
    }

    private static func makeGoalDays(now: Date) -> [GoalDayDTO] {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = .current
        let month = monthKey(for: now)
        let today = todayKey(for: now)
        let dayCount = calendar.range(of: .day, in: .month, for: now)?.count ?? 30
        return (1...dayCount).map { dayNumber in
            let key = String(format: "%@-%02d", month, dayNumber)
            let formatter = DateFormatter()
            formatter.calendar = calendar
            formatter.locale = Locale(identifier: "en_US_POSIX")
            formatter.dateFormat = "yyyy-MM-dd"
            let date = formatter.date(from: key) ?? now
            let weekday = calendar.component(.weekday, from: date) - 1
            return GoalDayDTO(
                key: key,
                day: dayNumber,
                weekday: weekday,
                isToday: key == today,
                isWeekend: weekday == 0 || weekday == 6,
                isFuture: key > today
            )
        }
    }

    private static func makeGoals(now: Date, days: [GoalDayDTO]) -> [GoalDTO] {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = .current
        let month = monthKey(for: now)
        let today = todayKey(for: now)
        let components = calendar.dateComponents([.year, .month], from: now)
        let monthStart = calendar.date(from: components) ?? now

        func cells(expected: Double, pattern: [Double], offset: Int) -> (cells: [String: GoalCellDTO], monthSeconds: Int) {
            var result: [String: GoalCellDTO] = [:]
            var total = 0
            for (index, day) in days.enumerated() {
                let active = !day.isFuture
                let fraction = pattern[(index + offset) % pattern.count]
                let seconds = active ? Int((expected * fraction).rounded()) : 0
                if active { total += seconds }
                result[day.key] = GoalCellDTO(seconds: seconds, scheduled: true, active: active)
            }
            return (result, total)
        }

        func heatmap(expected: Double, pattern: [Double], offset: Int) -> [GoalHeatmapDayDTO] {
            let formatter = DateFormatter()
            formatter.calendar = calendar
            formatter.locale = Locale(identifier: "en_US_POSIX")
            formatter.dateFormat = "yyyy-MM-dd"
            let labelFormatter = DateFormatter()
            labelFormatter.calendar = calendar
            labelFormatter.locale = Locale(identifier: "en_US")
            labelFormatter.dateFormat = "MMM d"
            let weekday = calendar.component(.weekday, from: now)
            let daysSinceMonday = (weekday + 5) % 7
            let start = calendar.date(byAdding: .day, value: -(23 * 7 + daysSinceMonday), to: now) ?? now
            return (0..<(24 * 7)).map { index in
                let date = calendar.date(byAdding: .day, value: index, to: start) ?? start
                let key = formatter.string(from: date)
                let isFuture = key > today
                let active = !isFuture
                let fraction = active ? pattern[(index + offset) % pattern.count] : 0
                let seconds = Int((expected * fraction).rounded())
                let percent = expected > 0 ? Double(seconds) / expected * 100 : 0
                let level: Int = seconds <= 0 ? 0 : percent >= 100 ? 4 : percent >= 60 ? 3 : percent >= 30 ? 2 : 1
                return GoalHeatmapDayDTO(
                    key: key,
                    label: labelFormatter.string(from: date),
                    seconds: seconds,
                    percent: percent,
                    level: level,
                    active: active,
                    scheduled: true,
                    isFuture: isFuture,
                    isToday: key == today
                )
            }
        }

        let dailyPattern = [1.0, 0.45, 0.75, 1.0, 0.0, 1.15, 0.3, 0.65, 1.0, 0.2]
        let readingPattern = [1.0, 0.8, 1.0, 0.4, 1.0, 0.0, 1.0, 0.7, 1.0, 0.6]
        let weeklyPattern = [0.5, 0.9, 1.0, 0.2, 0.7, 1.0, 0.0]
        let monthlyPattern = [1.1, 0.7, 0.9, 0.3, 1.0, 0.5, 0.8, 0.0]
        let deepCells = cells(expected: 7200, pattern: dailyPattern, offset: 0)
        let readCells = cells(expected: 1200, pattern: readingPattern, offset: 2)
        let weeklyCells = cells(expected: 514, pattern: weeklyPattern, offset: 1)
        let clientCells = cells(expected: 4645, pattern: monthlyPattern, offset: 3)

        return [
            GoalDTO(
                id: "g1",
                name: "Deep work",
                itemId: "deep",
                itemName: "Deep work",
                itemPath: "Deep work",
                itemColor: "#5EC8B0",
                status: "ACTIVE",
                periodType: "DAILY",
                targetSeconds: 7200,
                daysOfWeek: [],
                startDate: monthStart,
                endDate: nil,
                isHabit: true,
                progress: GoalProgressDTO(
                    actualSeconds: 5400,
                    targetSeconds: 7200,
                    percent: 75,
                    remainingSeconds: 1800,
                    status: "on_track",
                    periodLabel: "Today",
                    pace: 0.75,
                    timeRemainingSeconds: 10800
                ),
                streak: GoalStreakDTO(current: 12, longest: 21, consistency: 0.78),
                cells: deepCells.cells,
                expectedDailySeconds: 7200,
                monthSeconds: deepCells.monthSeconds,
                heatmap: heatmap(expected: 7200, pattern: dailyPattern, offset: 0)
            ),
            GoalDTO(
                id: "g2",
                name: "Read 20 minutes",
                itemId: "admin",
                itemName: "Admin",
                itemPath: "Admin",
                itemColor: "#F2A65A",
                status: "ACTIVE",
                periodType: "DAILY",
                targetSeconds: 1200,
                daysOfWeek: [],
                startDate: monthStart,
                endDate: nil,
                isHabit: true,
                progress: GoalProgressDTO(
                    actualSeconds: 1200,
                    targetSeconds: 1200,
                    percent: 100,
                    remainingSeconds: 0,
                    status: "completed",
                    periodLabel: "Today",
                    pace: 1.0,
                    timeRemainingSeconds: 36000
                ),
                streak: GoalStreakDTO(current: 5, longest: 14, consistency: 0.64),
                cells: readCells.cells,
                expectedDailySeconds: 1200,
                monthSeconds: readCells.monthSeconds,
                heatmap: heatmap(expected: 1200, pattern: readingPattern, offset: 2)
            ),
            GoalDTO(
                id: "g3",
                name: "Publish weekly note",
                itemId: "design",
                itemName: "Website redesign",
                itemPath: "Client A / Website redesign",
                itemColor: "#8B7CF6",
                status: "ACTIVE",
                periodType: "WEEKLY",
                targetSeconds: 3600,
                daysOfWeek: [],
                startDate: monthStart,
                endDate: nil,
                isHabit: true,
                progress: GoalProgressDTO(
                    actualSeconds: 2400,
                    targetSeconds: 3600,
                    percent: 67,
                    remainingSeconds: 1200,
                    status: "in_progress",
                    periodLabel: "This week",
                    pace: 0.86,
                    timeRemainingSeconds: 172800
                ),
                streak: GoalStreakDTO(current: 3, longest: 6, consistency: 0.71),
                cells: weeklyCells.cells,
                expectedDailySeconds: 3600.0 / 7.0,
                monthSeconds: weeklyCells.monthSeconds,
                heatmap: heatmap(expected: 3600.0 / 7.0, pattern: weeklyPattern, offset: 1)
            ),
            GoalDTO(
                id: "g4",
                name: "Client hours",
                itemId: "client",
                itemName: "Client A",
                itemPath: "Client A",
                itemColor: "#F2A65A",
                status: "ACTIVE",
                periodType: "MONTHLY",
                targetSeconds: 144000,
                daysOfWeek: [],
                startDate: monthStart,
                endDate: nil,
                isHabit: false,
                progress: GoalProgressDTO(
                    actualSeconds: 108000,
                    targetSeconds: 144000,
                    percent: 75,
                    remainingSeconds: 36000,
                    status: "at_risk",
                    periodLabel: "This month",
                    pace: 0.92,
                    timeRemainingSeconds: 432000
                ),
                streak: nil,
                cells: clientCells.cells,
                expectedDailySeconds: 144000.0 / Double(max(1, days.count)),
                monthSeconds: clientCells.monthSeconds,
                heatmap: heatmap(expected: 144000.0 / Double(max(1, days.count)), pattern: monthlyPattern, offset: 3)
            ),
        ]
    }
}
#endif
