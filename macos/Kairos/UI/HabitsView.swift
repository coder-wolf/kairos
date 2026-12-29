import SwiftUI

private enum GoalFilter: String, CaseIterable, Identifiable {
    case all
    case daily = "DAILY"
    case weekly = "WEEKLY"
    case monthly = "MONTHLY"
    case custom = "CUSTOM"
    case paused

    var id: String { rawValue }

    var label: String {
        switch self {
        case .all: "All"
        case .daily: "Daily"
        case .weekly: "Weekly"
        case .monthly: "Monthly"
        case .custom: "Custom"
        case .paused: "Paused"
        }
    }
}

private enum GoalSort: String, CaseIterable, Identifiable {
    case priority
    case name
    case progress
    case streak

    var id: String { rawValue }

    var label: String {
        switch self {
        case .priority: "Needs attention"
        case .name: "Name (A–Z)"
        case .progress: "Highest progress"
        case .streak: "Longest streak"
        }
    }

    static let storageKey = "kairos:goals-sort"
}

struct HabitsView: View {
    @EnvironmentObject private var app: AppModel

    @State private var filter: GoalFilter = .all
    @State private var query = ""
    @State private var sort: GoalSort = .priority

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                header

                if app.habitsLoading && app.goals.isEmpty {
                    loadingCard
                } else if app.goals.isEmpty {
                    emptyState
                } else {
                    statsGrid
                    filterBar

                    if !filteredGoals.isEmpty {
                        monthlyRhythmCard
                    }

                    goalsOverview
                }
            }
            .padding(.horizontal, 24)
            .padding(.top, 18)
            .padding(.bottom, 28)
        }
        .onAppear {
            if let stored = UserDefaults.standard.string(forKey: GoalSort.storageKey),
               let restored = GoalSort(rawValue: stored) {
                sort = restored
            }
            Task { await app.loadHabits() }
        }
    }

    // MARK: - Header

    private var header: some View {
        HStack(alignment: .bottom, spacing: 16) {
            VStack(alignment: .leading, spacing: 5) {
                Text("INTENTIONS, MEASURED")
                    .font(.system(size: 10, weight: .bold))
                    .tracking(1.6)
                    .foregroundStyle(Theme.textFaint)
                HStack(alignment: .firstTextBaseline, spacing: 0) {
                    Text("Goals & Habits")
                        .font(Theme.display(32, weight: .bold))
                        .tracking(-1.2)
                        .foregroundStyle(Theme.text)
                    Text(".")
                        .font(Theme.display(32, weight: .bold))
                        .foregroundStyle(Theme.accent)
                }
                Text("Set a target for what matters, then watch your daily rhythm build across projects and habits.")
                    .font(.system(size: 12, weight: .medium))
                    .foregroundStyle(Theme.textSecondary)
                    .fixedSize(horizontal: false, vertical: true)
            }

            Spacer(minLength: 12)

            HStack(spacing: 8) {
                Button {
                    Task { await app.loadHabits() }
                } label: {
                    Image(systemName: "arrow.clockwise")
                }
                .buttonStyle(IconButtonStyle(size: 34, tint: Theme.textSecondary))
                .help("Refresh goals")

                Button {
                    app.openWeb("/goals")
                } label: {
                    Label("New goal", systemImage: "plus")
                }
                .buttonStyle(PrimaryButtonStyle(compact: true))
            }
        }
    }

    private var loadingCard: some View {
        VStack(spacing: 10) {
            ProgressView()
                .controlSize(.small)
            Text("Loading goals…")
                .font(.system(size: 11.5, weight: .medium))
                .foregroundStyle(Theme.textFaint)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 56)
        .kairosCard(padding: 0)
    }

    private var emptyState: some View {
        VStack(spacing: 0) {
            Image(systemName: "scope")
                .font(.system(size: 19, weight: .semibold))
                .foregroundStyle(Theme.accent)
                .frame(width: 48, height: 48)
                .background(Theme.accent.opacity(0.12), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
            Text("Start with one intention")
                .font(.system(size: 18, weight: .heavy))
                .tracking(-0.5)
                .foregroundStyle(Theme.text)
                .padding(.top, 16)
            Text("Attach a time target to any project or habit. Your daily rhythm will build here as you track.")
                .font(.system(size: 12, weight: .medium))
                .foregroundStyle(Theme.textSecondary)
                .multilineTextAlignment(.center)
                .frame(maxWidth: 360)
                .padding(.top, 6)
            Button {
                app.openWeb("/goals")
            } label: {
                Label("Create your first goal", systemImage: "scope")
            }
            .buttonStyle(PrimaryButtonStyle(compact: true))
            .padding(.top, 18)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 64)
        .kairosCard(padding: 24)
    }

    // MARK: - Stats

    private var statsGrid: some View {
        HStack(spacing: 12) {
            HabitStatCard(
                label: "Active goals",
                value: "\(activeGoals.count)",
                sub: pausedCount > 0 ? "\(pausedCount) paused" : "all running",
                icon: "scope",
                color: Theme.accent
            )
            HabitStatCard(
                label: "On track",
                value: "\(onTrackCount)",
                sub: "\(activeGoals.isEmpty ? 0 : Int((Double(onTrackCount) / Double(activeGoals.count) * 100).rounded()))% of active goals",
                icon: "checkmark.circle",
                color: Theme.green
            )
            HabitStatCard(
                label: "Average progress",
                value: "\(averageProgress)%",
                sub: attentionCount > 0 ? "\(attentionCount) need attention" : "nothing urgent",
                icon: "chart.line.uptrend.xyaxis",
                color: Theme.accent
            )
            HabitStatCard(
                label: "Best streak",
                value: "\(bestStreak)",
                sub: "consecutive periods",
                icon: "flame",
                color: Theme.amber
            )
        }
    }

    // MARK: - Filter bar

    private var filterBar: some View {
        HStack(spacing: 10) {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 2) {
                    ForEach(GoalFilter.allCases) { option in
                        filterPill(option)
                    }
                }
            }

            Spacer(minLength: 4)

            searchField
            sortMenu
        }
        .padding(12)
        .background(Theme.surface.opacity(0.8), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 16, style: .continuous)
                .strokeBorder(Theme.line, lineWidth: 1)
        )
    }

    private func filterPill(_ option: GoalFilter) -> some View {
        let selected = filter == option
        return Button {
            filter = option
        } label: {
            HStack(spacing: 5) {
                Text(option.label)
                    .font(.system(size: 11, weight: .semibold))
                Text("\(filterCount(option))")
                    .font(.system(size: 9, weight: .bold))
                    .monospacedDigit()
                    .foregroundStyle(selected ? Color.white.opacity(0.7) : Theme.textFaint)
            }
            .foregroundStyle(selected ? Color.white : Theme.textSecondary)
            .padding(.horizontal, 12)
            .frame(height: 32)
            .background(selected ? Theme.accent : Color.clear, in: Capsule())
            .contentShape(Capsule())
        }
        .buttonStyle(.plain)
    }

    private var searchField: some View {
        HStack(spacing: 6) {
            Image(systemName: "magnifyingglass")
                .font(.system(size: 11, weight: .semibold))
                .foregroundStyle(Theme.textFaint)
            TextField("Search goals…", text: $query)
                .textFieldStyle(.plain)
                .font(.system(size: 12, weight: .medium))
                .foregroundStyle(Theme.text)
            if !query.isEmpty {
                Button {
                    query = ""
                } label: {
                    Image(systemName: "xmark.circle.fill")
                        .font(.system(size: 11))
                        .foregroundStyle(Theme.textFaint)
                }
                .buttonStyle(.plain)
            }
        }
        .padding(.horizontal, 10)
        .frame(width: 176, height: 32)
        .background(Theme.surfaceAlt, in: RoundedRectangle(cornerRadius: 9, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 9, style: .continuous)
                .strokeBorder(Theme.line, lineWidth: 1)
        )
    }

    private var sortMenu: some View {
        Menu {
            ForEach(GoalSort.allCases) { option in
                Button {
                    sort = option
                    UserDefaults.standard.set(option.rawValue, forKey: GoalSort.storageKey)
                } label: {
                    if option == sort {
                        Label(option.label, systemImage: "checkmark")
                    } else {
                        Text(option.label)
                    }
                }
            }
        } label: {
            HStack(spacing: 6) {
                Text(sort.label)
                    .font(.system(size: 11, weight: .medium))
                    .foregroundStyle(Theme.textSecondary)
                    .lineLimit(1)
                Spacer(minLength: 0)
                Image(systemName: "chevron.down")
                    .font(.system(size: 8, weight: .bold))
                    .foregroundStyle(Theme.textFaint)
            }
            .padding(.horizontal, 10)
            .frame(width: 156, height: 32)
            .background(Theme.surfaceAlt, in: RoundedRectangle(cornerRadius: 9, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 9, style: .continuous)
                    .strokeBorder(Theme.line, lineWidth: 1)
            )
        }
        .menuStyle(.borderlessButton)
        .menuIndicator(.hidden)
        .fixedSize()
    }

    // MARK: - Monthly rhythm

    private var monthlyRhythmCard: some View {
        VStack(spacing: 0) {
            HStack(spacing: 8) {
                Button {
                    Task { await app.shiftHabitsMonth(by: -1) }
                } label: {
                    Image(systemName: "chevron.left")
                }
                .buttonStyle(IconButtonStyle(size: 32, tint: Theme.textSecondary))
                .help("Previous month")

                HStack(spacing: 7) {
                    Image(systemName: "calendar")
                        .font(.system(size: 12, weight: .semibold))
                        .foregroundStyle(Theme.accent)
                    Text(monthTitle)
                        .font(.system(size: 12, weight: .bold))
                        .foregroundStyle(Theme.text)
                }
                .frame(minWidth: 154)

                Button {
                    Task { await app.shiftHabitsMonth(by: 1) }
                } label: {
                    Image(systemName: "chevron.right")
                }
                .buttonStyle(IconButtonStyle(size: 32, tint: Theme.textSecondary))
                .help("Next month")

                if !app.habitsMonth.isEmpty && app.habitsMonth != app.currentMonthKey {
                    Button("This month") {
                        Task { await app.goToHabitsCurrentMonth() }
                    }
                    .buttonStyle(QuietButtonStyle(compact: true))
                }

                if app.habitsLoading {
                    ProgressView()
                        .controlSize(.mini)
                        .scaleEffect(0.75)
                }

                HStack(alignment: .firstTextBaseline, spacing: 8) {
                    Text("Monthly rhythm")
                        .font(.system(size: 13, weight: .heavy))
                        .tracking(-0.2)
                        .foregroundStyle(Theme.text)
                    Text("minutes per day")
                        .font(.system(size: 10, weight: .medium))
                        .foregroundStyle(Theme.textFaint)
                }
                .padding(.leading, 4)

                Spacer(minLength: 8)

                MonthlyRhythmLegend()
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 12)

            Rectangle()
                .fill(Theme.line)
                .frame(height: 1)

            MonthlyRhythmGrid(days: app.habitDays, goals: filteredGoals) { goal in
                app.openWeb("/goals/\(goal.id)")
            }

            Rectangle()
                .fill(Theme.line)
                .frame(height: 1)

            HStack(spacing: 12) {
                Text("\(filteredGoals.count) \(filteredGoals.count == 1 ? "goal" : "goals") · days show tracked minutes · pace is the daily share of each target")
                Spacer(minLength: 8)
                Text("Scroll sideways to see the whole month")
                    .foregroundStyle(Theme.textFaint)
            }
            .font(.system(size: 10, weight: .medium))
            .foregroundStyle(Theme.textSecondary)
            .padding(.horizontal, 16)
            .padding(.vertical, 10)
        }
        .kairosCard(padding: 0, radius: 18)
    }

    // MARK: - Goals overview

    private var goalsOverview: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .bottom) {
                VStack(alignment: .leading, spacing: 3) {
                    Text("CURRENT FOCUS")
                        .font(.system(size: 10, weight: .bold))
                        .tracking(1.6)
                        .foregroundStyle(Theme.textFaint)
                    Text("Your goals")
                        .font(Theme.display(20, weight: .bold))
                        .tracking(-0.7)
                        .foregroundStyle(Theme.text)
                }
                Spacer()
                Text("\(filteredGoals.count) of \(app.goals.count) \(app.goals.count == 1 ? "goal" : "goals")")
                    .font(.system(size: 11, weight: .medium))
                    .foregroundStyle(Theme.textSecondary)
            }

            if filteredGoals.isEmpty {
                VStack(spacing: 0) {
                    Image(systemName: "scope")
                        .font(.system(size: 18, weight: .semibold))
                        .foregroundStyle(Theme.textFaint)
                    Text("No goals match this view")
                        .font(.system(size: 13, weight: .semibold))
                        .foregroundStyle(Theme.text)
                        .padding(.top, 8)
                    Text("Try another filter, month, or search term.")
                        .font(.system(size: 11, weight: .medium))
                        .foregroundStyle(Theme.textSecondary)
                        .padding(.top, 4)
                    Button("Clear filters") {
                        filter = .all
                        query = ""
                    }
                    .buttonStyle(SecondaryButtonStyle(compact: true))
                    .padding(.top, 14)
                }
                .frame(maxWidth: .infinity)
                .padding(.vertical, 44)
                .kairosCard(padding: 20)
            } else {
                LazyVGrid(
                    columns: [GridItem(.adaptive(minimum: 400), spacing: 14, alignment: .top)],
                    spacing: 14
                ) {
                    ForEach(filteredGoals) { goal in
                        GoalOverviewCard(goal: goal)
                    }
                }
            }
        }
    }

    // MARK: - Derived data

    private var monthTitle: String {
        if !app.habitsMonthLabel.isEmpty { return app.habitsMonthLabel }
        if !app.habitsMonth.isEmpty { return app.habitsMonth }
        return app.currentMonthKey
    }

    private var activeGoals: [GoalDTO] {
        app.goals.filter { $0.status == "ACTIVE" }
    }

    private var pausedCount: Int {
        app.goals.filter { $0.status == "PAUSED" }.count
    }

    private var onTrackCount: Int {
        activeGoals.filter { ["on_track", "completed", "exceeded"].contains($0.progress.status) }.count
    }

    private var attentionCount: Int {
        activeGoals.filter { ["at_risk", "missed"].contains($0.progress.status) }.count
    }

    private var averageProgress: Int {
        guard !activeGoals.isEmpty else { return 0 }
        let total = activeGoals.reduce(0.0) { $0 + max(0, min($1.progress.percent, 150)) }
        return Int((total / Double(activeGoals.count)).rounded())
    }

    private var bestStreak: Int {
        app.goals.compactMap { $0.streak?.longest }.max() ?? 0
    }

    private func filterCount(_ option: GoalFilter) -> Int {
        switch option {
        case .all:
            app.goals.count
        case .paused:
            app.goals.filter { $0.status == "PAUSED" }.count
        default:
            app.goals.filter { $0.periodType == option.rawValue }.count
        }
    }

    private var filteredGoals: [GoalDTO] {
        var list = app.goals

        switch filter {
        case .all:
            break
        case .paused:
            list = list.filter { $0.status == "PAUSED" }
        default:
            list = list.filter { $0.periodType == filter.rawValue }
        }

        let needle = query.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        if !needle.isEmpty {
            list = list.filter { goal in
                "\(goal.name) \(goal.itemName) \(goal.itemPath)".lowercased().contains(needle)
            }
        }

        let risk: [String: Int] = [
            "at_risk": 0,
            "missed": 1,
            "not_started": 2,
            "in_progress": 3,
            "on_track": 4,
            "completed": 5,
            "exceeded": 6,
            "paused": 7,
        ]

        return list.sorted { a, b in
            switch sort {
            case .name:
                return a.name.localizedCaseInsensitiveCompare(b.name) == .orderedAscending
            case .progress:
                if a.progress.percent != b.progress.percent {
                    return a.progress.percent > b.progress.percent
                }
                return a.name.localizedCaseInsensitiveCompare(b.name) == .orderedAscending
            case .streak:
                let ac = a.streak?.current ?? 0
                let bc = b.streak?.current ?? 0
                if ac != bc { return ac > bc }
                return a.name.localizedCaseInsensitiveCompare(b.name) == .orderedAscending
            case .priority:
                let ar = risk[a.progress.status] ?? 99
                let br = risk[b.progress.status] ?? 99
                if ar != br { return ar < br }
                if a.progress.percent != b.progress.percent {
                    return a.progress.percent > b.progress.percent
                }
                return a.name.localizedCaseInsensitiveCompare(b.name) == .orderedAscending
            }
        }
    }
}

// MARK: - Stat card

private struct HabitStatCard: View {
    let label: String
    let value: String
    let sub: String
    let icon: String
    let color: Color

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(alignment: .top, spacing: 8) {
                Text(label.uppercased())
                    .font(.system(size: 9.5, weight: .bold))
                    .tracking(1.25)
                    .foregroundStyle(Theme.textFaint)
                    .lineLimit(1)
                Spacer(minLength: 4)
                Image(systemName: icon)
                    .font(.system(size: 12, weight: .semibold))
                    .foregroundStyle(color)
                    .frame(width: 28, height: 28)
                    .background(color.opacity(0.13), in: RoundedRectangle(cornerRadius: 8, style: .continuous))
            }
            Text(value)
                .font(.system(size: 26, weight: .heavy))
                .tracking(-1)
                .monospacedDigit()
                .foregroundStyle(Theme.text)
            Text(sub)
                .font(.system(size: 10, weight: .medium))
                .foregroundStyle(Theme.textFaint)
                .lineLimit(1)
        }
        .padding(14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(
            LinearGradient(
                colors: [Theme.surface, Theme.surfaceAlt.opacity(0.42)],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            ),
            in: RoundedRectangle(cornerRadius: 16, style: .continuous)
        )
        .overlay(
            RoundedRectangle(cornerRadius: 16, style: .continuous)
                .strokeBorder(Theme.line, lineWidth: 1)
        )
    }
}

// MARK: - Monthly rhythm grid

private struct MonthlyRhythmLegend: View {
    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        let palette = HabitGridPalette(colorScheme)
        HStack(spacing: 10) {
            legendItem(palette, .empty, "no time")
            legendItem(palette, .below, "below pace")
            legendItem(palette, .half, "half pace")
            legendItem(palette, .met, "pace met")
        }
    }

    private func legendItem(_ palette: HabitGridPalette, _ tone: HabitPaceTone, _ label: String) -> some View {
        HStack(spacing: 5) {
            RoundedRectangle(cornerRadius: 3, style: .continuous)
                .fill(palette.gradient(tone))
                .frame(width: 10, height: 10)
                .overlay(
                    RoundedRectangle(cornerRadius: 3, style: .continuous)
                        .strokeBorder(palette.ring(tone), lineWidth: 1)
                )
            Text(label)
                .font(.system(size: 9, weight: .medium))
                .foregroundStyle(Theme.textFaint)
                .lineLimit(1)
        }
    }
}

private struct MonthlyRhythmGrid: View {
    let days: [GoalDayDTO]
    let goals: [GoalDTO]
    let onOpen: (GoalDTO) -> Void

    private let cellColumnWidth: CGFloat = 32
    private let cellSpacing: CGFloat = 4
    private let headerHeight: CGFloat = 44
    private let rowHeight: CGFloat = 38
    private let monthColumnWidth: CGFloat = 68

    var body: some View {
        HStack(alignment: .top, spacing: 0) {
            labelColumn
            Rectangle()
                .fill(Theme.line)
                .frame(width: 1)
            ScrollView(.horizontal, showsIndicators: true) {
                VStack(alignment: .leading, spacing: 0) {
                    dayHeaderRow
                    ForEach(goals) { goal in
                        gridRow(for: goal)
                    }
                }
                .padding(.leading, 8)
                .padding(.trailing, 12)
                .padding(.vertical, 4)
            }
        }
    }

    private var labelColumn: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text("GOAL")
                .font(.system(size: 9, weight: .bold))
                .tracking(1.1)
                .foregroundStyle(Theme.textFaint)
                .padding(.horizontal, 12)
                .frame(height: headerHeight, alignment: .bottomLeading)
                .padding(.bottom, 6)
            ForEach(goals) { goal in
                Button {
                    onOpen(goal)
                } label: {
                    HStack(spacing: 10) {
                        Circle()
                            .fill(Theme.color(for: goal.itemColor))
                            .frame(width: 10, height: 10)
                        VStack(alignment: .leading, spacing: 1) {
                            Text(goal.name)
                                .font(.system(size: 12, weight: .bold))
                                .tracking(-0.15)
                                .foregroundStyle(goal.status == "PAUSED" ? Theme.textSecondary : Theme.text)
                                .lineLimit(1)
                            Text(goal.itemName)
                                .font(.system(size: 9, weight: .medium))
                                .foregroundStyle(Theme.textFaint)
                                .lineLimit(1)
                        }
                        Spacer(minLength: 0)
                    }
                    .padding(.horizontal, 12)
                    .frame(width: 190, height: rowHeight, alignment: .leading)
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .opacity(goal.status == "PAUSED" ? 0.65 : 1)
            }
        }
        .frame(width: 190, alignment: .leading)
        .background(Theme.surface)
    }

    private var dayHeaderRow: some View {
        HStack(spacing: cellSpacing) {
            ForEach(days) { day in
                MonthlyDayHeader(day: day)
                    .frame(width: cellColumnWidth, height: headerHeight)
            }
            Text("MONTH")
                .font(.system(size: 9, weight: .bold))
                .tracking(1.1)
                .foregroundStyle(Theme.textFaint)
                .frame(width: monthColumnWidth, height: headerHeight, alignment: .trailing)
        }
    }

    private func gridRow(for goal: GoalDTO) -> some View {
        HStack(spacing: cellSpacing) {
            ForEach(days) { day in
                MonthlyDayCell(
                    day: day,
                    cell: goal.cells[day.key],
                    expectedDailySeconds: goal.expectedDailySeconds
                )
                .frame(width: cellColumnWidth, height: rowHeight)
            }
            Text(Theme.duration(goal.monthSeconds))
                .font(.system(size: 11, weight: .bold))
                .monospacedDigit()
                .foregroundStyle(Theme.textSecondary)
                .lineLimit(1)
                .frame(width: monthColumnWidth, height: rowHeight, alignment: .trailing)
        }
    }
}

private struct MonthlyDayHeader: View {
    let day: GoalDayDTO

    private static let weekdayLetters = ["S", "M", "T", "W", "T", "F", "S"]

    var body: some View {
        let letter = Self.weekdayLetters[max(0, min(6, day.weekday))]
        ZStack {
            if day.isToday {
                RoundedRectangle(cornerRadius: 11, style: .continuous)
                    .fill(Theme.accent.opacity(0.12))
                    .frame(width: 32, height: 44)
            }
            VStack(spacing: 2) {
                Text(letter)
                    .font(.system(size: 8, weight: .bold))
                    .tracking(0.3)
                    .foregroundStyle(day.isWeekend ? Theme.textFaint.opacity(0.65) : Theme.textFaint)
                Text("\(day.day)")
                    .font(.system(size: 10, weight: .bold))
                    .monospacedDigit()
                    .foregroundStyle(day.isToday ? Color.white : Theme.textSecondary)
                    .frame(width: 24, height: 24)
                    .background(day.isToday ? Theme.accent : Color.clear, in: Circle())
            }
        }
        .opacity(day.isFuture ? 0.45 : 1)
        .help(day.key)
    }
}

private struct MonthlyDayCell: View {
    @Environment(\.colorScheme) private var colorScheme

    let day: GoalDayDTO
    let cell: GoalCellDTO?
    let expectedDailySeconds: Double

    var body: some View {
        let active = cell?.active ?? false
        let scheduled = cell?.scheduled ?? true
        let seconds = active ? (cell?.seconds ?? 0) : 0
        let tone = HabitPaceTone.tone(seconds: seconds, expected: expectedDailySeconds)
        let palette = HabitGridPalette(colorScheme)
        let label = Self.minuteLabel(seconds)

        ZStack {
            RoundedRectangle(cornerRadius: 9, style: .continuous)
                .fill(fill(active: active, scheduled: scheduled, tone: tone, palette: palette))
                .frame(width: 28, height: 28)
                .overlay(
                    RoundedRectangle(cornerRadius: 9, style: .continuous)
                        .strokeBorder(
                            active
                                ? palette.ring(tone)
                                : (!scheduled ? Theme.line : Color.clear),
                            style: StrokeStyle(
                                lineWidth: 1,
                                dash: !scheduled && !active ? [3, 2] : []
                            )
                        )
                )
                .overlay(
                    RoundedRectangle(cornerRadius: 9, style: .continuous)
                        .strokeBorder(Color.white.opacity(active ? 0.18 : 0), lineWidth: 1)
                )
            if !label.isEmpty {
                Text(label)
                    .font(.system(size: 9, weight: .bold))
                    .monospacedDigit()
                    .foregroundStyle(palette.foreground(tone))
            }
            if day.isToday {
                RoundedRectangle(cornerRadius: 11, style: .continuous)
                    .strokeBorder(Theme.accent.opacity(0.78), lineWidth: 2)
                    .frame(width: 32, height: 32)
            }
        }
        .frame(width: 32, height: 38)
        .opacity(day.isFuture ? 0.35 : 1)
        .help(tooltip(active: active, seconds: seconds))
    }

    private func fill(active: Bool, scheduled: Bool, tone: HabitPaceTone, palette: HabitGridPalette) -> AnyShapeStyle {
        if active {
            return AnyShapeStyle(palette.gradient(tone))
        }
        if scheduled && !day.isFuture {
            return AnyShapeStyle(palette.gradient(.empty))
        }
        return AnyShapeStyle(Color.clear)
    }

    private func tooltip(active: Bool, seconds: Int) -> String {
        if active {
            return "\(day.key) · \(Theme.duration(seconds))"
        }
        return "\(day.key) · no time"
    }

    private static func minuteLabel(_ seconds: Int) -> String {
        guard seconds > 0 else { return "" }
        let minutes = Int((Double(seconds) / 60).rounded())
        return minutes < 1 ? "<1" : "\(minutes)"
    }
}

// MARK: - 24 week heatmap

private struct HabitHeatmapLegend: View {
    var body: some View {
        HStack(spacing: 4) {
            Text("Less")
                .font(.system(size: 8, weight: .medium))
                .foregroundStyle(Theme.textFaint)
            ForEach(0..<5, id: \.self) { level in
                HabitHeatmapSwatch(level: level)
                    .frame(width: 8, height: 8)
            }
            Text("More")
                .font(.system(size: 8, weight: .medium))
                .foregroundStyle(Theme.textFaint)
        }
    }
}

private struct HabitHeatmapSwatch: View {
    let level: Int

    var body: some View {
        if level == 0 {
            RoundedRectangle(cornerRadius: 2, style: .continuous)
                .fill(Theme.surfaceAlt)
        } else {
            let mix: Double = switch level {
            case 1: 0.22
            case 2: 0.42
            case 3: 0.64
            default: 0.88
            }
            ZStack {
                RoundedRectangle(cornerRadius: 2, style: .continuous)
                    .fill(Theme.surface)
                RoundedRectangle(cornerRadius: 2, style: .continuous)
                    .fill(Theme.green.opacity(mix))
            }
        }
    }
}

private struct HabitHeatmapView: View {
    let days: [GoalHeatmapDayDTO]

    private let cellSize: CGFloat = 12
    private let spacing: CGFloat = 1

    var body: some View {
        let weekCount = (days.count + 6) / 7
        HStack(alignment: .top, spacing: spacing) {
            ForEach(0..<max(0, weekCount), id: \.self) { week in
                VStack(spacing: spacing) {
                    ForEach(0..<7, id: \.self) { weekday in
                        let index = week * 7 + weekday
                        if index < days.count {
                            HabitHeatmapCell(day: days[index])
                                .frame(width: cellSize, height: cellSize)
                        } else {
                            Color.clear
                                .frame(width: cellSize, height: cellSize)
                        }
                    }
                }
            }
        }
    }
}

private struct HabitHeatmapCell: View {
    let day: GoalHeatmapDayDTO

    var body: some View {
        ZStack {
            cellBackground
            if day.isToday {
                RoundedRectangle(cornerRadius: 3, style: .continuous)
                    .strokeBorder(Theme.accent, lineWidth: 1)
                    .frame(width: 11.5, height: 11.5)
            }
        }
        .help(tooltip)
    }

    @ViewBuilder
    private var cellBackground: some View {
        if !day.active {
            if day.isFuture || !day.scheduled {
                RoundedRectangle(cornerRadius: 2, style: .continuous)
                    .strokeBorder(Theme.line.opacity(0.7), lineWidth: 1)
                    .frame(width: 10, height: 10)
            } else {
                RoundedRectangle(cornerRadius: 2, style: .continuous)
                    .fill(Theme.surfaceAlt)
                    .frame(width: 10, height: 10)
            }
        } else if day.seconds <= 0 {
            RoundedRectangle(cornerRadius: 2, style: .continuous)
                .fill(Theme.surfaceAlt)
                .frame(width: 10, height: 10)
        } else {
            let mix: Double = switch day.level {
            case 4: 0.88
            case 3: 0.64
            case 2: 0.42
            default: 0.22
            }
            ZStack {
                RoundedRectangle(cornerRadius: 2, style: .continuous)
                    .fill(Theme.surface)
                RoundedRectangle(cornerRadius: 2, style: .continuous)
                    .fill(Theme.green.opacity(mix))
            }
            .frame(width: 10, height: 10)
        }
    }

    private var tooltip: String {
        if day.active {
            let pace = day.percent > 0 ? " · \(Int(day.percent.rounded()))% of pace" : ""
            return "\(day.label) · \(Theme.duration(day.seconds))\(pace)"
        }
        return "\(day.label) · \(day.isFuture ? "upcoming" : "no time")"
    }
}

// MARK: - Goal overview card

private struct GoalOverviewCard: View {
    @EnvironmentObject private var app: AppModel
    @Environment(\.colorScheme) private var colorScheme

    let goal: GoalDTO

    private var isPaused: Bool { goal.status == "PAUSED" }
    private var itemColor: Color { Theme.color(for: goal.itemColor) }
    private var statusInfo: (label: String, color: Color) { Self.statusInfo(goal.progress.status) }
    private var periodName: String { Self.periodName(goal.periodType) }
    private var activeDays: Int {
        goal.cells.values.filter { $0.seconds > 0 }.count
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            topRow

            progressSection
                .padding(.top, 16)

            heatmapSection
                .padding(.top, 12)

            metaGrid
                .padding(.top, 14)

            actionRow
                .padding(.top, 12)
        }
        .kairosCard(padding: 16, radius: 18)
        .opacity(isPaused ? 0.75 : 1)
        .contextMenu {
            Button("Start timer") {
                Task { await app.startTimer(itemId: goal.itemId, description: "") }
            }
            .disabled(isPaused)
            Button("Add time on web") { app.openWeb("/goals/\(goal.id)") }
            Button("Edit on web") { app.openWeb("/goals/\(goal.id)") }
            Divider()
            Button("View details") { app.openWeb("/goals/\(goal.id)") }
        }
    }

    private var topRow: some View {
        HStack(alignment: .top, spacing: 12) {
            Image(systemName: "scope")
                .font(.system(size: 15, weight: .semibold))
                .foregroundStyle(itemColor)
                .frame(width: 40, height: 40)
                .background(itemColor.opacity(0.09), in: RoundedRectangle(cornerRadius: 12, style: .continuous))

            VStack(alignment: .leading, spacing: 4) {
                HStack(spacing: 7) {
                    Button {
                        app.openWeb("/goals/\(goal.id)")
                    } label: {
                        Text(goal.name)
                            .font(.system(size: 15, weight: .bold))
                            .tracking(-0.3)
                            .foregroundStyle(Theme.text)
                            .lineLimit(1)
                    }
                    .buttonStyle(.plain)

                    GoalStatusBadge(text: statusInfo.label, color: statusInfo.color)
                    if isPaused && statusInfo.label != "Paused" {
                        GoalStatusBadge(text: "Paused", color: Theme.textSecondary)
                    }
                }

                Text(goal.itemPath.isEmpty ? goal.itemName : goal.itemPath)
                    .font(.system(size: 11, weight: .medium))
                    .foregroundStyle(Theme.textSecondary)
                    .lineLimit(1)
            }

            Spacer(minLength: 6)

            Menu {
                Button("Start timer") {
                    Task { await app.startTimer(itemId: goal.itemId, description: "") }
                }
                .disabled(isPaused)
                Button("Add time on web") { app.openWeb("/goals/\(goal.id)") }
                Button("Edit on web") { app.openWeb("/goals/\(goal.id)") }
                Divider()
                Button("View details") { app.openWeb("/goals/\(goal.id)") }
            } label: {
                Image(systemName: "ellipsis")
                    .font(.system(size: 13, weight: .semibold))
                    .foregroundStyle(Theme.textFaint)
                    .frame(width: 30, height: 30)
                    .background(Theme.surfaceAlt.opacity(0.55), in: RoundedRectangle(cornerRadius: 8, style: .continuous))
            }
            .menuStyle(.borderlessButton)
            .menuIndicator(.hidden)
            .fixedSize()
        }
    }

    private var progressSection: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .bottom, spacing: 12) {
                VStack(alignment: .leading, spacing: 5) {
                    Text("PROGRESS")
                        .font(.system(size: 10, weight: .bold))
                        .tracking(1.4)
                        .foregroundStyle(Theme.textFaint)
                    HStack(alignment: .firstTextBaseline, spacing: 2) {
                        Text("\(Int(goal.progress.percent.rounded()))")
                            .font(.system(size: 28, weight: .heavy))
                            .tracking(-1.4)
                            .monospacedDigit()
                            .foregroundStyle(Theme.text)
                        Text("%")
                            .font(.system(size: 14, weight: .bold))
                            .foregroundStyle(Theme.textFaint)
                    }
                }

                Spacer(minLength: 8)

                VStack(alignment: .trailing, spacing: 4) {
                    Text("\(Theme.duration(goal.progress.actualSeconds)) / \(Theme.duration(goal.progress.targetSeconds))")
                        .font(.system(size: 12, weight: .semibold))
                        .monospacedDigit()
                        .foregroundStyle(Theme.text)
                    Text(progressDetail)
                        .font(.system(size: 10, weight: .medium))
                        .foregroundStyle(Theme.textFaint)
                }
            }

            HabitProgressBar(
                percent: goal.progress.percent,
                color: statusInfo.color
            )
            .padding(.top, 12)
        }
    }

    private var progressDetail: String {
        if goal.progress.remainingSeconds > 0 {
            return "\(Theme.duration(goal.progress.remainingSeconds)) to go"
        }
        let over = max(0, goal.progress.actualSeconds - goal.progress.targetSeconds)
        return "\(Theme.duration(over)) over target"
    }

    private var heatmapSection: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(spacing: 8) {
                Text("LAST 24 WEEKS")
                    .font(.system(size: 9, weight: .bold))
                    .tracking(1.1)
                    .foregroundStyle(Theme.textFaint)
                Spacer(minLength: 6)
                HabitHeatmapLegend()
            }
            HabitHeatmapView(days: goal.heatmap)
        }
        .padding(12)
        .background(Theme.surfaceAlt.opacity(0.32), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 12, style: .continuous)
                .strokeBorder(Theme.line.opacity(0.7), lineWidth: 1)
        )
    }

    private var metaGrid: some View {
        HStack(alignment: .top, spacing: 8) {
            metaColumn(
                title: "Period",
                value: periodName,
                detail: goal.progress.periodLabel,
                icon: "calendar.badge.clock",
                iconColor: Theme.textFaint
            )
            metaColumn(
                title: "Streak",
                value: goal.streak.map { "\($0.current)" } ?? "—",
                detail: goal.streak.map { "best \($0.longest)" } ?? "not a habit",
                icon: "flame",
                iconColor: goal.streak == nil ? Theme.textFaint : Theme.amber
            )
            metaColumn(
                title: "This month",
                value: Theme.duration(goal.monthSeconds),
                detail: "\(activeDays) active \(activeDays == 1 ? "day" : "days")",
                icon: nil,
                iconColor: Theme.textFaint
            )
        }
        .padding(10)
        .background(Theme.surfaceAlt.opacity(0.6), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
    }

    private func metaColumn(
        title: String,
        value: String,
        detail: String,
        icon: String?,
        iconColor: Color
    ) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(title.uppercased())
                .font(.system(size: 8, weight: .bold))
                .tracking(0.9)
                .foregroundStyle(Theme.textFaint)
                .lineLimit(1)
            HStack(spacing: 4) {
                if let icon {
                    Image(systemName: icon)
                        .font(.system(size: 10, weight: .semibold))
                        .foregroundStyle(iconColor)
                }
                Text(value)
                    .font(.system(size: 11, weight: .semibold))
                    .monospacedDigit()
                    .foregroundStyle(Theme.text)
                    .lineLimit(1)
                    .minimumScaleFactor(0.8)
            }
            Text(detail)
                .font(.system(size: 8.5, weight: .medium))
                .foregroundStyle(Theme.textFaint)
                .lineLimit(1)
                .minimumScaleFactor(0.8)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private var actionRow: some View {
        HStack(spacing: 8) {
            if app.timer?.itemId == goal.itemId {
                Button {
                    app.section = .timer
                } label: {
                    TimelineView(.periodic(from: .now, by: 1)) { context in
                        HStack(spacing: 6) {
                            Circle()
                                .fill(app.timer?.isRunning == true ? Theme.green : Theme.amber)
                                .frame(width: 6, height: 6)
                            Text(Theme.clock(app.elapsedSeconds(at: context.date)))
                                .font(.system(size: 11, weight: .bold))
                                .monospacedDigit()
                            Text(app.timer?.isRunning == true ? "Tracking" : "Paused")
                                .font(.system(size: 11, weight: .semibold))
                        }
                    }
                }
                .buttonStyle(HabitSoftButtonStyle())
                .help("Open timer")
            } else {
                Button {
                    Task { await app.startTimer(itemId: goal.itemId, description: "") }
                } label: {
                    HStack(spacing: 6) {
                        Image(systemName: "play.fill")
                            .font(.system(size: 10, weight: .bold))
                        Text("Start timer")
                            .font(.system(size: 12, weight: .semibold))
                    }
                }
                .buttonStyle(HabitSoftButtonStyle())
                .disabled(isPaused)
                .opacity(isPaused ? 0.45 : 1)
            }

            Spacer(minLength: 4)

            Button {
                app.openWeb("/goals/\(goal.id)")
            } label: {
                HStack(spacing: 4) {
                    Text("View details")
                    Image(systemName: "arrow.up.right")
                        .font(.system(size: 10, weight: .semibold))
                }
            }
            .buttonStyle(QuietButtonStyle(compact: true))
        }
    }

    private static func statusInfo(_ status: String) -> (label: String, color: Color) {
        switch status {
        case "not_started": ("Not started", Theme.textSecondary)
        case "in_progress": ("In progress", Theme.accent)
        case "on_track": ("On track", Theme.green)
        case "at_risk": ("At risk", Theme.amber)
        case "completed": ("Completed", Theme.green)
        case "exceeded": ("Exceeded", Theme.amber)
        case "missed": ("Missed", Theme.red)
        case "paused": ("Paused", Theme.textSecondary)
        default: ("In progress", Theme.accent)
        }
    }

    private static func periodName(_ period: String) -> String {
        switch period {
        case "DAILY": "Daily"
        case "WEEKLY": "Weekly"
        case "MONTHLY": "Monthly"
        default: "Custom"
        }
    }
}

private struct GoalStatusBadge: View {
    let text: String
    let color: Color

    var body: some View {
        Text(text.uppercased())
            .font(.system(size: 8.5, weight: .bold))
            .tracking(0.65)
            .foregroundStyle(color)
            .padding(.horizontal, 7)
            .frame(height: 20)
            .background(color.opacity(0.12), in: Capsule())
            .overlay(
                Capsule()
                    .strokeBorder(color.opacity(0.18), lineWidth: 1)
            )
            .lineLimit(1)
            .fixedSize()
    }
}

private struct HabitProgressBar: View {
    let percent: Double
    let color: Color

    var body: some View {
        GeometryReader { proxy in
            let clamped = max(0, min(1, percent / 100))
            ZStack(alignment: .leading) {
                Capsule()
                    .fill(Theme.surfaceAlt)
                Capsule()
                    .fill(color)
                    .frame(width: max(0, proxy.size.width * clamped))
            }
        }
        .frame(height: 8)
    }
}

private struct HabitSoftButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .foregroundStyle(Theme.accent)
            .padding(.horizontal, 12)
            .frame(height: 32)
            .background(
                RoundedRectangle(cornerRadius: 9, style: .continuous)
                    .fill(Theme.accent.opacity(configuration.isPressed ? 0.2 : 0.12))
            )
            .overlay(
                RoundedRectangle(cornerRadius: 9, style: .continuous)
                    .strokeBorder(Theme.accent.opacity(0.18), lineWidth: 1)
            )
    }
}

// MARK: - Grid palette

private enum HabitPaceTone {
    case empty
    case below
    case half
    case met

    static func tone(seconds: Int, expected: Double) -> HabitPaceTone {
        guard seconds > 0 else { return .empty }
        let ratio = expected > 0 ? Double(seconds) / expected : 1
        if ratio >= 1 { return .met }
        if ratio >= 0.5 { return .half }
        return .below
    }
}

private struct HabitGridPalette {
    let dark: Bool

    init(_ scheme: ColorScheme) {
        dark = scheme == .dark
    }

    func gradient(_ tone: HabitPaceTone) -> LinearGradient {
        LinearGradient(
            colors: [top(tone), bottom(tone)],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )
    }

    func foreground(_ tone: HabitPaceTone) -> Color {
        switch tone {
        case .empty: Color(hex: dark ? 0x83838F : 0x8D8D96)
        case .below: Color(hex: dark ? 0xFFF4F1 : 0x4B150C)
        case .half: Color(hex: dark ? 0xFFF8EA : 0x4B2A00)
        case .met: Color(hex: dark ? 0xF1FFFB : 0x063D2D)
        }
    }

    func ring(_ tone: HabitPaceTone) -> Color {
        switch tone {
        case .empty: dark ? Color.white.opacity(0.07) : Color.black.opacity(0.08)
        case .below: Color(hex: dark ? 0xFF9D8B : 0xD45F4A)
        case .half: Color(hex: dark ? 0xFFD07A : 0xC97E14)
        case .met: Color(hex: dark ? 0x55E0BC : 0x259D7C)
        }
    }

    private func top(_ tone: HabitPaceTone) -> Color {
        switch tone {
        case .empty: Color(hex: dark ? 0x23242D : 0xF7F6F2)
        case .below: Color(hex: dark ? 0xB84C39 : 0xFFDCD4)
        case .half: Color(hex: dark ? 0xB97418 : 0xFFE8BC)
        case .met: Color(hex: dark ? 0x168F73 : 0xC4F4E5)
        }
    }

    private func bottom(_ tone: HabitPaceTone) -> Color {
        switch tone {
        case .empty: Color(hex: dark ? 0x191A20 : 0xEFEEE8)
        case .below: Color(hex: dark ? 0x7B2F25 : 0xFFB9AC)
        case .half: Color(hex: dark ? 0x7F4A0C : 0xFFD08A)
        case .met: Color(hex: dark ? 0x0A5C4D : 0x8AE4CA)
        }
    }
}
