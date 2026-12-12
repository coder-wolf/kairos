import AppKit
import SwiftUI

private struct DayBlock: Identifiable {
    let id: String
    let title: String
    let start: Double
    let end: Double
    let color: Color
    let live: Bool
    let overnight: Bool
    let session: SessionDTO?
    var lane = 0
    var laneCount = 1
}

private struct TimeSelection {
    let dayIndex: Int
    let startMinutes: Double
    var endMinutes: Double
}

private func minutesLabel(_ minutes: Double) -> String {
    let total = Int(minutes.rounded())
    let hour = (total / 60) % 24
    let minute = total % 60
    let suffix = hour < 12 ? "AM" : "PM"
    let display = hour % 12 == 0 ? 12 : hour % 12
    return String(format: "%d:%02d %@", display, minute, suffix)
}

struct DayCalendarView: View {
    @EnvironmentObject private var app: AppModel

    @State private var editorTarget: SessionEditTarget?
    @State private var nowJumpToken = 0
    @State private var visibleDayCount = 3
    @State private var selection: TimeSelection?

    private let hourHeight: CGFloat = 52
    private let gutter: CGFloat = 52
    private let idealColumnWidth: CGFloat = 190

    var body: some View {
        GeometryReader { proxy in
            calendarContent
                .onAppear {
                    updateDayCount(for: proxy.size.width)
                    Task { await app.loadDay() }
                }
                .onChange(of: proxy.size.width) { _, width in
                    updateDayCount(for: width)
                }
                .onChange(of: app.selectedDate) { _, _ in
                    Task { await app.loadDay() }
                }
                .sheet(item: $editorTarget) { target in
                    SessionEditor(target: target)
                        .environmentObject(app)
                }
        }
    }

    private var calendarContent: some View {
        VStack(spacing: 16) {
            header
            calendarCard
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .padding(.horizontal, 24)
        .padding(.top, 20)
        .padding(.bottom, 24)
    }

    private func updateDayCount(for width: CGFloat) {
        let available = max(0, width - 48 - gutter)
        var count = min(7, max(3, Int(available / idealColumnWidth)))
        if count % 2 == 0 { count -= 1 }
        if count != visibleDayCount { visibleDayCount = count }
    }

    // MARK: Header

    private var header: some View {
        HStack(alignment: .bottom, spacing: 18) {
            VStack(alignment: .leading, spacing: 5) {
                HStack(spacing: 8) {
                    SectionLabel(text: "Calendar")
                    if windowIncludesToday {
                        StatusBadge(text: "Today in view", kind: .live)
                    }
                }
                Text(windowTitle)
                    .font(Theme.display(30, weight: .bold))
                    .tracking(-0.9)
                    .foregroundStyle(Theme.text)
                    .lineLimit(1)
                    .minimumScaleFactor(0.82)

                TimelineView(.periodic(from: .now, by: 1)) { _ in
                    HStack(spacing: 7) {
                        Text(Theme.duration(windowTotalSeconds))
                            .font(.system(size: 11.5, weight: .semibold))
                            .foregroundStyle(Theme.textSecondary)
                        Circle().fill(Theme.textFaint).frame(width: 2, height: 2)
                        Text(sessionCountLabel(windowSessionCount))
                            .font(.system(size: 11.5, weight: .medium))
                            .foregroundStyle(Theme.textFaint)
                        Circle().fill(Theme.textFaint).frame(width: 2, height: 2)
                        Text("\(days.count) days")
                            .font(.system(size: 11.5, weight: .medium))
                            .foregroundStyle(Theme.textFaint)
                    }
                }

                Text("Drag empty time to create · drag an entry’s bottom edge to resize")
                    .font(.system(size: 9.5, weight: .medium))
                    .foregroundStyle(Theme.textFaint)
                    .lineLimit(1)
                    .minimumScaleFactor(0.8)
            }

            Spacer()

            HStack(spacing: 8) {
                HStack(spacing: 2) {
                    Button {
                        Task { await app.moveDay(by: -days.count) }
                    } label: {
                        Image(systemName: "chevron.left")
                    }
                    .buttonStyle(IconButtonStyle(size: 32, tint: Theme.textSecondary))
                    .help("Previous \(days.count) days")

                    Button {
                        Task { await app.moveDay(by: days.count) }
                    } label: {
                        Image(systemName: "chevron.right")
                    }
                    .buttonStyle(IconButtonStyle(size: 32, tint: Theme.textSecondary))
                    .help("Next \(days.count) days")
                }

                Button("Today") {
                    Task {
                        await app.goToToday()
                        nowJumpToken += 1
                    }
                }
                .buttonStyle(SecondaryButtonStyle(compact: true))

                Button {
                    jumpToTodayOrNow()
                } label: {
                    Image(systemName: "scope")
                }
                .buttonStyle(IconButtonStyle(size: 32, tint: Theme.textSecondary))
                .help("Jump to the current time")

                Button {
                    createEntryAtDefaultTime()
                } label: {
                    Image(systemName: "plus")
                }
                .buttonStyle(IconButtonStyle(size: 32, tint: Theme.accent))
                .help("New entry")
            }
        }
    }

    // MARK: Calendar card

    private var calendarCard: some View {
        VStack(spacing: 0) {
            HStack(spacing: 0) {
                Color.clear
                    .frame(width: gutter)
                ForEach(days.indices, id: \.self) { index in
                    dayHeader(index: index)
                        .frame(maxWidth: .infinity)
                        .overlay(alignment: .trailing) {
                            if index < days.count - 1 {
                                Rectangle().fill(Theme.line).frame(width: 1)
                            }
                        }
                }
            }
            .frame(height: 64)

            Rectangle().fill(Theme.line).frame(height: 1)

            ScrollViewReader { proxy in
                ScrollView {
                    GeometryReader { geometry in
                        let columnWidth = max(120, (geometry.size.width - gutter) / CGFloat(days.count))

                        ZStack(alignment: .topLeading) {
                            Color.clear
                                .contentShape(Rectangle())
                                .frame(width: geometry.size.width, height: 24 * hourHeight + 20)
                                .highPriorityGesture(
                                    DragGesture(minimumDistance: 0)
                                        .onChanged { value in
                                            updateSelection(value, columnWidth: columnWidth)
                                        }
                                        .onEnded { _ in
                                            finishSelection()
                                        }
                                )

                            hourGrid(columnWidth: columnWidth)
                                .allowsHitTesting(false)

                            TimelineView(.periodic(from: .now, by: 1)) { _ in
                                ZStack(alignment: .topLeading) {
                                    ForEach(days.indices, id: \.self) { index in
                                        ForEach(blocks(for: index)) { block in
                                            CalendarBlockView(
                                                block: block,
                                                dayIndex: index,
                                                columnWidth: columnWidth,
                                                hourHeight: hourHeight,
                                                gutter: gutter,
                                                onEdit: {
                                                    guard let session = block.session else { return }
                                                    editorTarget = editTarget(for: session)
                                                },
                                                onResize: { newEndMinutes in
                                                    guard let session = block.session else { return }
                                                    resize(session: session, newEndMinutes: newEndMinutes, dayIndex: index)
                                                }
                                            )
                                        }
                                    }

                                    if let todayIndex, windowIncludesToday {
                                        nowLine(dayIndex: todayIndex, columnWidth: columnWidth)
                                    }
                                }
                                .frame(
                                    width: geometry.size.width,
                                    height: 24 * hourHeight + 20,
                                    alignment: .topLeading
                                )
                            }

                            if let selection, selection.dayIndex < days.count {
                                selectionOverlay(selection, columnWidth: columnWidth)
                            }
                        }
                        .frame(width: geometry.size.width, height: 24 * hourHeight + 20, alignment: .topLeading)
                    }
                    .frame(height: 24 * hourHeight + 20)
                }
                .overlay {
                    if isEmpty {
                        emptyState
                    }
                }
                .onAppear { jumpToNow(proxy, animated: false) }
                .onChange(of: app.selectedDate) { _, _ in jumpToNow(proxy, animated: false) }
                .onChange(of: visibleDayCount) { _, _ in jumpToNow(proxy, animated: false) }
                .onChange(of: nowJumpToken) { _, _ in jumpToNow(proxy, animated: true) }
            }
        }
        .frame(maxHeight: .infinity)
        .kairosCard(padding: 0)
    }

    private func dayHeader(index: Int) -> some View {
        let date = days[index]
        let isToday = calendar.isDateInToday(date)
        let compactHeader = days.count >= 7
        let showMonth = index == 0 || monthLabel(date) != monthLabel(days[index - 1])

        return VStack(alignment: .leading, spacing: 3) {
            HStack(spacing: 6) {
                Text(weekdayLabel(date).uppercased())
                    .font(.system(size: 9.5, weight: .bold))
                    .tracking(1.1)
                    .foregroundStyle(isToday ? Theme.accent : Theme.textFaint)
                if isToday {
                    Text("TODAY")
                        .font(.system(size: 8, weight: .bold))
                        .tracking(0.7)
                        .foregroundStyle(Theme.green)
                }
                Spacer()
                Text(Theme.duration(dailyTotal(index)))
                    .font(.system(size: 9.5, weight: .semibold, design: .monospaced))
                    .foregroundStyle(Theme.textFaint)
            }

            HStack(alignment: .firstTextBaseline, spacing: 6) {
                Text(dayNumber(date))
                    .font(Theme.display(compactHeader ? 20 : 23, weight: .bold))
                    .tracking(-0.6)
                    .foregroundStyle(Theme.text)
                if showMonth {
                    Text(shortMonthLabel(date))
                        .font(.system(size: 10, weight: .medium))
                        .foregroundStyle(Theme.textFaint)
                }
                Spacer()
                Text(sessionCountLabel(dailyCount(index)))
                    .font(.system(size: 8, weight: .medium))
                    .foregroundStyle(Theme.textFaint)
            }
        }
        .padding(.horizontal, 11)
        .padding(.vertical, 8)
        .background(isToday ? Theme.accent.opacity(0.045) : .clear)
        .overlay(alignment: .bottom) {
            Rectangle()
                .fill(isToday ? Theme.accent : .clear)
                .frame(height: 2)
        }
    }

    // MARK: Timeline pieces

    private func hourGrid(columnWidth: CGFloat) -> some View {
        ZStack(alignment: .topLeading) {
            VStack(spacing: 0) {
                ForEach(0..<24, id: \.self) { hour in
                    HStack(alignment: .top, spacing: 0) {
                        Text(hourLabel(hour))
                            .font(.system(size: 7.5, weight: .medium, design: .monospaced))
                            .foregroundStyle(Theme.textFaint)
                            .frame(width: gutter - 10, alignment: .trailing)
                            .padding(.trailing, 8)
                            .offset(y: -4)
                        Rectangle()
                            .fill(Theme.line)
                            .frame(height: 1)
                            .frame(maxWidth: .infinity, alignment: .leading)
                    }
                    .frame(height: hourHeight, alignment: .top)
                    .id("hour-\(hour)")
                }
            }
            .padding(.top, 10)

            ForEach(1..<max(2, days.count), id: \.self) { index in
                Rectangle()
                    .fill(Theme.line)
                    .frame(width: 1, height: 24 * hourHeight)
                    .offset(x: gutter + CGFloat(index) * columnWidth, y: 10)
            }

            Rectangle()
                .fill(Theme.line)
                .frame(width: 1, height: 24 * hourHeight)
                .offset(x: gutter, y: 10)
        }
    }

    private func nowLine(dayIndex: Int, columnWidth: CGFloat) -> some View {
        let minutes = minutesSinceMidnight(Date())
        let y = (minutes / 60) * hourHeight
        let x = gutter + CGFloat(dayIndex) * columnWidth
        return ZStack(alignment: .leading) {
            Rectangle()
                .fill(Theme.accent.opacity(0.85))
                .frame(width: columnWidth - 8, height: 1)
                .offset(x: x + 4)
            Circle()
                .fill(Theme.accent)
                .frame(width: 6, height: 6)
                .offset(x: x)
            Text(nowLabel)
                .font(.system(size: 8, weight: .bold, design: .monospaced))
                .foregroundStyle(.white)
                .padding(.horizontal, 5)
                .frame(height: 14)
                .background(Theme.accent, in: Capsule())
                .offset(x: x + 8)
        }
        .frame(height: 14)
        .offset(y: 10 + y - 7)
        .allowsHitTesting(false)
    }

    private var emptyState: some View {
        VStack(spacing: 9) {
            BrandMark(size: 28)
            Text("Nothing tracked here yet")
                .font(.system(size: 12, weight: .semibold))
                .foregroundStyle(Theme.textSecondary)
            Text("Start a timer, or drag empty time to add an entry.")
                .font(.system(size: 10.5))
                .foregroundStyle(Theme.textFaint)
        }
        .padding(20)
        .background(Theme.surface.opacity(0.95), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 12, style: .continuous)
                .strokeBorder(Theme.line, lineWidth: 1)
        )
    }

    // MARK: Data

    private var calendar: Calendar {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = app.timezone
        return calendar
    }

    private var allDays: [Date] {
        let center = calendar.startOfDay(for: app.selectedDate)
        return (-3...3).compactMap { offset in
            calendar.date(byAdding: .day, value: offset, to: center)
        }
    }

    private var days: [Date] {
        let count = min(7, max(3, visibleDayCount))
        let start = (allDays.count - count) / 2
        return Array(allDays[start..<(start + count)])
    }

    private var todayIndex: Int? {
        days.firstIndex { calendar.isDateInToday($0) }
    }

    private var windowIncludesToday: Bool {
        todayIndex != nil
    }

    private var isEmpty: Bool {
        app.calendarSessions.isEmpty && app.timer == nil && !app.pomodoro.isActive
    }

    private var windowTotalSeconds: Int {
        days.indices.reduce(0) { $0 + dailyTotal($1) }
    }

    private var windowSessionCount: Int {
        days.indices.reduce(0) { $0 + dailyCount($1) }
    }

    private func sessionCountLabel(_ count: Int) -> String {
        count == 1 ? "1 session" : "\(count) sessions"
    }

    private func dailyTotal(_ index: Int) -> Int {
        blocks(for: index).reduce(0) { $0 + Int(($1.end - $1.start) * 60) }
    }

    private func dailyCount(_ index: Int) -> Int {
        let date = days[index]
        let start = calendar.startOfDay(for: date)
        guard let end = calendar.date(byAdding: .day, value: 1, to: start) else { return 0 }
        var count = app.calendarSessions.filter { $0.startTime < end && $0.endTime > start }.count
        if calendar.isDateInToday(date) {
            if app.timer != nil { count += 1 }
            if app.pomodoro.isActive, app.pomodoro.focusElapsedSeconds > 0 { count += 1 }
        }
        return count
    }

    private func blocks(for index: Int) -> [DayBlock] {
        let date = days[index]
        let dayStart = calendar.startOfDay(for: date)
        guard let dayEnd = calendar.date(byAdding: .day, value: 1, to: dayStart) else { return [] }

        var result: [DayBlock] = []
        for session in app.calendarSessions where session.startTime < dayEnd && session.endTime > dayStart {
            let start = max(session.startTime, dayStart)
            let end = min(session.endTime, dayEnd)
            let startMinutes = max(0, min(1440, start.timeIntervalSince(dayStart) / 60))
            let endMinutes = max(0, min(1440, end.timeIntervalSince(dayStart) / 60))
            guard endMinutes > startMinutes else { continue }
            result.append(DayBlock(
                id: session.id + "-\\(index)",
                title: session.itemName,
                start: startMinutes,
                end: endMinutes,
                color: Theme.color(for: session.itemColor),
                live: false,
                overnight: session.startTime < dayStart,
                session: session
            ))
        }

        if calendar.isDateInToday(date) {
            if let timer = app.timer {
                let start = max(timer.startedAt, dayStart)
                let end = min(timer.startedAt.addingTimeInterval(Double(app.elapsedSeconds())), dayEnd)
                let startMinutes = max(0, min(1440, start.timeIntervalSince(dayStart) / 60))
                let endMinutes = max(0, min(1440, end.timeIntervalSince(dayStart) / 60))
                if endMinutes > startMinutes {
                    result.append(DayBlock(
                        id: "live-\\(timer.id)",
                        title: timer.itemName,
                        start: startMinutes,
                        end: endMinutes,
                        color: Theme.color(for: timer.itemColor),
                        live: true,
                        overnight: timer.startedAt < dayStart,
                        session: nil
                    ))
                }
            }

            if app.pomodoro.isActive,
               let focusStart = app.pomodoro.focusStartedAt,
               app.pomodoro.focusElapsedSeconds > 0 {
                let start = max(focusStart, dayStart)
                let end = min(focusStart.addingTimeInterval(Double(app.pomodoro.focusElapsedSeconds)), dayEnd)
                let startMinutes = max(0, min(1440, start.timeIntervalSince(dayStart) / 60))
                let endMinutes = max(0, min(1440, end.timeIntervalSince(dayStart) / 60))
                if endMinutes > startMinutes {
                    result.append(DayBlock(
                        id: "pomodoro-live",
                        title: pomodoroProjectName,
                        start: startMinutes,
                        end: endMinutes,
                        color: pomodoroProjectColor,
                        live: true,
                        overnight: focusStart < dayStart,
                        session: nil
                    ))
                }
            }
        }

        return layout(result)
    }

    /// Assign overlapping blocks to lanes so nothing is hidden behind anything else.
    private func layout(_ raw: [DayBlock]) -> [DayBlock] {
        let sorted = raw.sorted { $0.start == $1.start ? $0.end < $1.end : $0.start < $1.start }
        var laid: [DayBlock] = []
        var active: [(end: Double, lane: Int)] = []
        var cluster: [(block: DayBlock, lane: Int)] = []
        var laneCount = 1

        func flush() {
            for entry in cluster {
                var block = entry.block
                block.lane = entry.lane
                block.laneCount = max(1, laneCount)
                laid.append(block)
            }
            cluster = []
            laneCount = 1
        }

        for event in sorted {
            active.removeAll { $0.end <= event.start }
            if active.isEmpty { flush() }

            let used = Set(active.map(\.lane))
            var lane = 0
            while used.contains(lane) { lane += 1 }

            active.append((event.end, lane))
            cluster.append((event, lane))
            laneCount = max(laneCount, lane + 1)
        }
        flush()
        return laid
    }

    // MARK: Editing

    private func editTarget(for session: SessionDTO) -> SessionEditTarget {
        let item = app.items.first(where: { $0.id == session.itemId })
        return SessionEditTarget(
            session: session,
            start: session.startTime,
            end: session.endTime,
            itemId: item?.isSystem == true ? nil : session.itemId,
            note: session.description ?? ""
        )
    }

    private func resize(session: SessionDTO, newEndMinutes: Double, dayIndex: Int) {
        let dayStart = calendar.startOfDay(for: days[dayIndex])
        guard let dayEnd = calendar.date(byAdding: .day, value: 1, to: dayStart) else { return }

        let originalClippedEnd = min(session.endTime, dayEnd)
        let newClippedEnd = dayStart.addingTimeInterval(newEndMinutes * 60)
        var newEnd = session.endTime.addingTimeInterval(newClippedEnd.timeIntervalSince(originalClippedEnd))

        let minimumEnd = session.startTime.addingTimeInterval(15 * 60)
        if newEnd < minimumEnd { newEnd = minimumEnd }
        guard newEnd > session.startTime else { return }
        guard abs(newEnd.timeIntervalSince(session.endTime)) >= 60 else { return }

        Task {
            await app.saveSession(
                id: session.id,
                itemId: session.itemId,
                start: session.startTime,
                end: newEnd,
                description: session.description ?? ""
            )
        }
    }

    private func updateSelection(_ value: DragGesture.Value, columnWidth: CGFloat) {
        guard value.startLocation.x > gutter else { return }
        let index = min(days.count - 1, max(0, Int((value.startLocation.x - gutter) / columnWidth)))
        if selection == nil {
            let start = snappedMinutes(value.startLocation.y)
            selection = TimeSelection(dayIndex: index, startMinutes: start, endMinutes: start)
        }
        selection?.endMinutes = snappedMinutes(value.location.y)
    }

    private func finishSelection() {
        guard let selection else { return }
        let lower = min(selection.startMinutes, selection.endMinutes)
        var upper = max(selection.startMinutes, selection.endMinutes)
        if upper - lower < 15 {
            upper = lower + 60
        }
        let dayStart = calendar.startOfDay(for: days[selection.dayIndex])
        editorTarget = SessionEditTarget(
            session: nil,
            start: dayStart.addingTimeInterval(lower * 60),
            end: dayStart.addingTimeInterval(upper * 60),
            itemId: nil,
            note: ""
        )
        self.selection = nil
    }

    private func snappedMinutes(_ y: CGFloat) -> Double {
        let raw = (Double(y) - 10) / Double(hourHeight) * 60
        let clamped = min(1440, max(0, raw))
        return (clamped / 15).rounded() * 15
    }

    private func selectionOverlay(_ selection: TimeSelection, columnWidth: CGFloat) -> some View {
        let lower = min(selection.startMinutes, selection.endMinutes)
        let upper = max(selection.startMinutes, selection.endMinutes)
        let x = gutter + CGFloat(selection.dayIndex) * columnWidth + 4
        let width = max(40, columnWidth - 9)
        let top = 10 + (lower / 60) * hourHeight
        let height = max(8, ((upper - lower) / 60) * hourHeight)

        return ZStack(alignment: .topLeading) {
            RoundedRectangle(cornerRadius: 6, style: .continuous)
                .fill(Theme.accent.opacity(0.16))
                .overlay(
                    RoundedRectangle(cornerRadius: 6, style: .continuous)
                        .strokeBorder(Theme.accent.opacity(0.55), lineWidth: 1)
                )

            Text("\(minutesLabel(lower)) – \(minutesLabel(upper))")
                .font(.system(size: 8, weight: .bold, design: .monospaced))
                .foregroundStyle(.white)
                .padding(.horizontal, 5)
                .frame(height: 14)
                .background(Theme.accent, in: Capsule())
                .padding(4)
        }
        .frame(width: width, height: height, alignment: .topLeading)
        .offset(x: x, y: top)
        .allowsHitTesting(false)
    }

    private func createEntryAtDefaultTime() {
        let center = calendar.startOfDay(for: app.selectedDate)
        let now = Date()
        let base = calendar.isDateInToday(center) ? now : (calendar.date(bySettingHour: 9, minute: 0, second: 0, of: center) ?? center)
        let minutes = calendar.component(.hour, from: base) * 60 + calendar.component(.minute, from: base)
        let snapped = min(23 * 60 + 45, ((minutes + 14) / 15) * 15)
        guard let start = calendar.date(byAdding: .minute, value: snapped, to: center) else { return }
        editorTarget = SessionEditTarget(
            session: nil,
            start: start,
            end: start.addingTimeInterval(60 * 60),
            itemId: nil,
            note: ""
        )
    }

    // MARK: Scrolling

    private func jumpToTodayOrNow() {
        if windowIncludesToday {
            nowJumpToken += 1
        } else {
            Task {
                await app.goToToday()
                nowJumpToken += 1
            }
        }
    }

    private func jumpToNow(_ proxy: ScrollViewProxy, animated: Bool) {
        guard windowIncludesToday else { return }
        let hour = calendar.component(.hour, from: Date())
        Task { @MainActor in
            for delay in [0.05, 0.25] {
                try? await Task.sleep(for: .seconds(delay))
                if animated {
                    withAnimation(.easeOut(duration: 0.25)) {
                        proxy.scrollTo("hour-\(hour)", anchor: .center)
                    }
                } else {
                    proxy.scrollTo("hour-\(hour)", anchor: .center)
                }
            }
        }
    }

    // MARK: Formatting

    private var windowTitle: String {
        guard let first = days.first, let last = days.last else { return "" }
        let firstMonth = monthLabel(first)
        let lastMonth = monthLabel(last)
        let year = calendar.component(.year, from: last)
        if firstMonth == lastMonth {
            return "\(firstMonth) \(dayNumber(first))–\(dayNumber(last)), \(year)"
        }
        return "\(shortMonthLabel(first)) \(dayNumber(first)) – \(shortMonthLabel(last)) \(dayNumber(last)), \(year)"
    }

    private func weekdayLabel(_ date: Date) -> String {
        let formatter = DateFormatter()
        formatter.timeZone = app.timezone
        formatter.dateFormat = "EEE"
        return formatter.string(from: date)
    }

    private func dayNumber(_ date: Date) -> String {
        let formatter = DateFormatter()
        formatter.timeZone = app.timezone
        formatter.dateFormat = "d"
        return formatter.string(from: date)
    }

    private func monthLabel(_ date: Date) -> String {
        let formatter = DateFormatter()
        formatter.timeZone = app.timezone
        formatter.dateFormat = "MMMM"
        return formatter.string(from: date)
    }

    private func shortMonthLabel(_ date: Date) -> String {
        let formatter = DateFormatter()
        formatter.timeZone = app.timezone
        formatter.dateFormat = "MMM"
        return formatter.string(from: date)
    }

    private var nowLabel: String {
        let formatter = DateFormatter()
        formatter.timeZone = app.timezone
        formatter.dateFormat = "h:mm a"
        return formatter.string(from: Date())
    }

    private var pomodoroProjectName: String {
        app.items.first(where: { $0.id == app.pomodoro.itemId })?.name ?? "Pomodoro focus"
    }

    private var pomodoroProjectColor: Color {
        guard let item = app.items.first(where: { $0.id == app.pomodoro.itemId }) else {
            return Theme.textFaint
        }
        return Theme.color(for: item.color)
    }

    private func minutesSinceMidnight(_ date: Date) -> Double {
        let parts = calendar.dateComponents([.hour, .minute, .second], from: date)
        return Double((parts.hour ?? 0) * 60 + (parts.minute ?? 0)) + Double(parts.second ?? 0) / 60
    }

    private func hourLabel(_ hour: Int) -> String {
        if hour == 0 { return "12 AM" }
        if hour < 12 { return "\(hour) AM" }
        if hour == 12 { return "12 PM" }
        return "\(hour - 12) PM"
    }

    private func timeRange(_ block: DayBlock) -> String {
        func label(_ minutes: Double) -> String {
            let total = Int(minutes.rounded())
            let hour = (total / 60) % 24
            let minute = total % 60
            let suffix = hour < 12 ? "AM" : "PM"
            let display = hour % 12 == 0 ? 12 : hour % 12
            return String(format: "%d:%02d %@", display, minute, suffix)
        }
        return "\(label(block.start)) – \(label(min(1440, block.end)))"
    }
}

private struct CalendarBlockView: View {
    let block: DayBlock
    let dayIndex: Int
    let columnWidth: CGFloat
    let hourHeight: CGFloat
    let gutter: CGFloat
    let onEdit: () -> Void
    let onResize: (Double) -> Void

    @State private var previewEnd: Double?
    @State private var hoveringResize = false

    private var end: Double { previewEnd ?? block.end }
    private var height: CGFloat { max(16, CGFloat(end - block.start) / 60 * hourHeight) }
    private var top: CGFloat { CGFloat(block.start) / 60 * hourHeight }
    private var width: CGFloat {
        let spacing: CGFloat = 3
        let lanes = max(1, block.laneCount)
        let available = columnWidth - 9
        return max(52, (available - spacing * CGFloat(lanes - 1)) / CGFloat(lanes))
    }
    private var x: CGFloat {
        let spacing: CGFloat = 3
        return gutter
            + CGFloat(dayIndex) * columnWidth
            + 4
            + CGFloat(block.lane) * (width + spacing)
    }
    private var compact: Bool { height < 30 || columnWidth < 188 }

    var body: some View {
        ZStack(alignment: .bottom) {
            Button(action: onEdit) {
                label
            }
            .buttonStyle(.plain)
            .disabled(block.session == nil)

            if block.session != nil {
                resizeHandle
            }
        }
        .frame(width: width, height: height, alignment: .topLeading)
        .offset(x: x, y: 10 + top)
        .help(block.session == nil ? "Live timer — stop it to edit" : "Click to edit · drag the bottom edge to resize")
    }

    private var label: some View {
        HStack(spacing: 0) {
            RoundedRectangle(cornerRadius: 1.5, style: .continuous)
                .fill(block.color)
                .frame(width: 3)
                .padding(.vertical, 3)

            VStack(alignment: .leading, spacing: 1) {
                HStack(spacing: 4) {
                    if block.overnight {
                        Image(systemName: "arrow.up.left")
                            .font(.system(size: 6.5, weight: .bold))
                            .foregroundStyle(Theme.textFaint)
                    }
                    Text(block.title)
                        .font(.system(size: compact ? 9.5 : 10.5, weight: .semibold))
                        .foregroundStyle(Theme.text)
                        .lineLimit(1)
                    Spacer(minLength: 2)
                    Text(Theme.duration(Int((end - block.start) * 60)))
                        .font(.system(size: 8, weight: .semibold, design: .monospaced))
                        .foregroundStyle(Theme.textFaint)
                }
                if !compact {
                    Text("\(minutesLabel(block.start)) – \(minutesLabel(end))")
                        .font(.system(size: 8.5, weight: .medium))
                        .foregroundStyle(Theme.textFaint)
                        .lineLimit(1)
                }
            }
            .padding(.horizontal, 6)
            .padding(.vertical, compact ? 2 : 3)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background(
            RoundedRectangle(cornerRadius: 6, style: .continuous)
                .fill(block.color.opacity(block.live ? 0.2 : 0.12))
        )
        .overlay(
            RoundedRectangle(cornerRadius: 6, style: .continuous)
                .strokeBorder(block.color.opacity(block.live ? 0.65 : 0.28), lineWidth: block.live ? 1.2 : 0.8)
        )
        .contentShape(Rectangle())
    }

    private var resizeHandle: some View {
        VStack(spacing: 0) {
            Spacer(minLength: 0)
            Capsule()
                .fill(Theme.textFaint.opacity(hoveringResize ? 0.9 : 0.42))
                .frame(width: 18, height: 2)
                .padding(.bottom, 2)
        }
        .frame(maxWidth: .infinity)
        .frame(height: 13)
        .contentShape(Rectangle())
        .highPriorityGesture(resizeGesture)
        .onHover { inside in
            hoveringResize = inside
            if inside {
                NSCursor.resizeUpDown.set()
            } else {
                NSCursor.arrow.set()
            }
        }
    }

    private var resizeGesture: some Gesture {
        DragGesture(minimumDistance: 1)
            .onChanged { value in
                let delta = Double(value.translation.height / hourHeight) * 60
                let raw = block.end + delta
                let snapped = (raw / 15).rounded() * 15
                previewEnd = min(1440, max(block.start + 15, snapped))
            }
            .onEnded { _ in
                guard let newEnd = previewEnd else { return }
                previewEnd = nil
                if abs(newEnd - block.end) >= 1 {
                    onResize(newEnd)
                }
            }
    }
}
