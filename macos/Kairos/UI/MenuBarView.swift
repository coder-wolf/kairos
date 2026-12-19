import AppKit
import SwiftUI

struct MenuBarView: View {
    @EnvironmentObject private var app: AppModel
    @Environment(\.openWindow) private var openWindow
    @Environment(\.openSettings) private var openSettings
    @State private var selectedItemId = ""

    var body: some View {
        VStack(alignment: .leading, spacing: 13) {
            header

            if app.signedIn {
                if app.offline {
                    offlineRow
                }

                if app.pomodoro.isActive {
                    pomodoroBlock
                    pomodoroControls
                } else {
                    timerBlock
                    controls
                }

                Rectangle().fill(Theme.line).frame(height: 1)

                if !app.pomodoro.isActive && app.timer == nil {
                    MiniPomodoroRow(pomodoro: app.pomodoro, isPro: app.isPro) {
                        app.openWeb("/billing")
                    }

                    Rectangle().fill(Theme.line).frame(height: 1)
                }

                footer
            } else {
                signedOut
            }
        }
        .padding(16)
        .frame(width: 320, alignment: .leading)
        .background(Theme.surface)
        .onAppear(perform: syncSelection)
        .onChange(of: app.timer) { _, _ in syncSelection() }
    }

    private var signedOut: some View {
        VStack(alignment: .leading, spacing: 9) {
            Text("Connect this Mac")
                .font(.system(size: 15, weight: .semibold))
                .foregroundStyle(Theme.text)
            Text("Open the app and connect your account to start tracking from the menu bar.")
                .font(.system(size: 11))
                .lineSpacing(2)
                .foregroundStyle(Theme.textSecondary)
                .fixedSize(horizontal: false, vertical: true)
            Button {
                openMainWindow()
            } label: {
                HStack(spacing: 5) {
                    Image(systemName: "arrow.up.forward.app")
                        .font(.system(size: 9.5, weight: .semibold))
                    Text("Open Kairos")
                }
            }
            .buttonStyle(PrimaryButtonStyle(compact: true))
            .padding(.top, 3)
        }
    }

    private var header: some View {
        HStack(spacing: 8) {
            BrandMark(size: 21)
            Text("kairos")
                .font(.system(size: 13, weight: .heavy))
                .tracking(-0.3)
                .foregroundStyle(Theme.text)
            Spacer()
            HStack(spacing: 5) {
                Circle()
                    .fill(app.offline ? Theme.amber : Theme.green)
                    .frame(width: 4, height: 4)
                Text(app.offline ? "Offline" : "Synced")
                    .font(.system(size: 9.5, weight: .medium))
                    .foregroundStyle(Theme.textFaint)
            }
            Button {
                openSettings()
            } label: {
                Image(systemName: "gearshape")
            }
            .buttonStyle(QuietButtonStyle(compact: true))
            .help("Settings")
        }
    }

    private var offlineRow: some View {
        HStack(spacing: 6) {
            Image(systemName: "wifi.slash")
                .font(.system(size: 9.5, weight: .semibold))
            Text("Last synced \(lastSynced)")
                .font(.system(size: 10, weight: .medium))
            Spacer()
            Button("Retry") {
                Task { await app.bootstrap() }
            }
            .buttonStyle(QuietButtonStyle(compact: true))
        }
        .foregroundStyle(Theme.amber)
        .padding(.horizontal, 9)
        .frame(height: 27)
        .background(Theme.amber.opacity(0.09), in: RoundedRectangle(cornerRadius: 7, style: .continuous))
    }

    private var pomodoroBlock: some View {
        VStack(alignment: .leading, spacing: 7) {
            HStack(spacing: 8) {
                StatusBadge(
                    text: pomodoroStatusText,
                    kind: pomodoroStatusKind,
                    pulse: app.pomodoro.running
                )
                Spacer()
                pomodoroProjectMenu
            }

            Text(Theme.minutes(app.pomodoro.remaining))
                .font(Theme.display(38, weight: .semibold))
                .monospacedDigit()
                .tracking(-1.4)
                .foregroundStyle(Theme.text)
                .lineLimit(1)

            HStack(spacing: 6) {
                Text("Round \(app.pomodoro.completed + 1)")
                Circle().fill(Theme.textFaint).frame(width: 2, height: 2)
                Text(app.pomodoro.phase.label)
                Circle().fill(Theme.textFaint).frame(width: 2, height: 2)
                Text("\(app.pomodoro.phaseTotal / 60) min")
            }
            .font(.system(size: 10, weight: .medium))
            .foregroundStyle(Theme.textFaint)

            TextField(
                "Add details…",
                text: Binding(
                    get: { app.pomodoro.description },
                    set: { app.pomodoro.description = $0 }
                )
            )
            .textFieldStyle(.plain)
            .font(.system(size: 10.5))
            .foregroundStyle(Theme.text)
            .padding(.horizontal, 9)
            .frame(height: 26)
            .kairosField()
        }
    }

    private var pomodoroProjectMenu: some View {
        Menu {
            Button("No project") { app.pomodoro.itemId = nil }
            if !app.itemOptions.isEmpty { Divider() }
            ForEach(app.itemOptions, id: \.item.id) { option in
                Button {
                    app.pomodoro.itemId = option.item.id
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
        .frame(height: 24)
        .background(Theme.surfaceAlt, in: Capsule())
        .overlay(Capsule().strokeBorder(Theme.line, lineWidth: 1))
    }

    private var pomodoroProjectName: String {
        app.itemOptions.first(where: { $0.item.id == app.pomodoro.itemId })?.item.name ?? "No project"
    }

    private var pomodoroProjectColor: Color {
        guard let item = app.itemOptions.first(where: { $0.item.id == app.pomodoro.itemId })?.item else {
            return Theme.textFaint
        }
        return Theme.color(for: item.color)
    }

    private var pomodoroControls: some View {
        HStack(spacing: 7) {
            Button {
                if app.pomodoro.running {
                    app.pomodoro.pause()
                } else {
                    app.pomodoro.resume()
                }
            } label: {
                Label(
                    app.pomodoro.running ? "Pause" : "Resume",
                    systemImage: app.pomodoro.running ? "pause.fill" : "play.fill"
                )
                .frame(maxWidth: .infinity)
            }
            .buttonStyle(PrimaryButtonStyle(compact: true))

            Button {
                app.pomodoro.end()
            } label: {
                Label("End", systemImage: "stop.fill")
            }
            .buttonStyle(SecondaryButtonStyle(compact: true, destructive: true))
            .help("End Pomodoro and save this focus block")
        }
        .disabled(!app.isPro)
        .opacity(app.isPro ? 1 : 0.45)
    }

    private var pomodoroStatusText: String {
        if app.pomodoro.running {
            return app.pomodoro.phase == .focus ? "Focusing" : "On break"
        }
        return app.pomodoro.phase == .focus ? "Focus paused" : "Break ready"
    }

    private var pomodoroStatusKind: StatusKind {
        if app.pomodoro.phase == .focus {
            return .tomato
        }
        return app.pomodoro.running ? .live : .paused
    }

    private var timerBlock: some View {
        VStack(alignment: .leading, spacing: 7) {
            HStack(spacing: 8) {
                StatusBadge(
                    text: statusText,
                    kind: statusKind,
                    pulse: app.timer?.isRunning == true && !app.offline
                )
                Spacer()
                projectMenu
            }

            TimelineView(.periodic(from: .now, by: 1)) { _ in
                Text(Theme.clock(app.elapsedSeconds()))
                    .font(Theme.display(38, weight: .semibold))
                    .monospacedDigit()
                    .tracking(-1.4)
                    .foregroundStyle(Theme.text)
                    .lineLimit(1)
            }

            if let note = app.timer?.description, !note.isEmpty {
                Text(note)
                    .font(.system(size: 10.5))
                    .foregroundStyle(Theme.textFaint)
                    .lineLimit(1)
            }
        }
    }

    private var controls: some View {
        HStack(spacing: 7) {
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
                            description: ""
                        )
                    }
                }
            } label: {
                Label(primaryTitle, systemImage: primaryIcon)
                    .frame(maxWidth: .infinity)
            }
            .buttonStyle(PrimaryButtonStyle(compact: true))

            if app.timer != nil {
                Button {
                    Task { await app.stopTimer() }
                } label: {
                    Image(systemName: "stop.fill")
                }
                .buttonStyle(IconButtonStyle(size: 32, destructive: true))
                .help("Stop and save")
            }
        }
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
            HStack(spacing: 5) {
                ProjectDot(color: currentProjectColor, size: 6)
                Text(currentProjectName)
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
        .frame(height: 24)
        .background(Theme.surfaceAlt, in: Capsule())
        .overlay(Capsule().strokeBorder(Theme.line, lineWidth: 1))
    }

    private var footer: some View {
        HStack(spacing: 4) {
            Button {
                openMainWindow()
            } label: {
                HStack(spacing: 5) {
                    Image(systemName: "macwindow")
                        .font(.system(size: 9.5, weight: .semibold))
                    Text("Open Kairos")
                }
            }
            .buttonStyle(QuietButtonStyle(compact: true))

            Spacer()

            Button {
                openSettings()
            } label: {
                Image(systemName: "gearshape")
            }
            .buttonStyle(QuietButtonStyle(compact: true))
            .help("Settings")

            Button {
                NSApp.terminate(nil)
            } label: {
                Image(systemName: "power")
            }
            .buttonStyle(QuietButtonStyle(compact: true))
            .help("Quit Kairos")
        }
    }

    private var statusText: String {
        if app.offline {
            guard let timer = app.timer else { return "Offline" }
            return timer.isRunning ? "Live · Offline" : "Paused · Offline"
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
        app.timer?.isRunning == true ? "pause.fill" : "play.fill"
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

    private var lastSynced: String {
        app.lastSynced?.formatted(date: .omitted, time: .shortened) ?? "—"
    }

    private func select(itemId: String) {
        selectedItemId = itemId
        guard app.timer != nil else { return }
        Task { await app.changeTimerItem(itemId.isEmpty ? nil : itemId) }
    }

    private func openMainWindow() {
        if let delegate = NSApp.delegate as? AppDelegate, delegate.showMainWindow() {
            return
        }
        openWindow(id: "main")
        NSApp.activate(ignoringOtherApps: true)
    }

    private func syncSelection() {
        if let timer = app.timer {
            selectedItemId = timer.isUnassigned ? "" : timer.itemId
        }
    }
}

private struct MiniPomodoroRow: View {
    @EnvironmentObject private var app: AppModel
    @ObservedObject var pomodoro: PomodoroEngine
    let isPro: Bool
    let upgrade: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(spacing: 10) {
                RingProgress(
                    progress: pomodoro.progress,
                    size: 32,
                    lineWidth: 3,
                    color: pomodoro.phase == .focus ? Theme.tomato : Theme.green
                )

                VStack(alignment: .leading, spacing: 1) {
                    Text(isPro ? "Pomodoro · \(pomodoro.phase.label)" : "Pomodoro · Pro")
                        .font(.system(size: 10.5, weight: .semibold))
                        .foregroundStyle(Theme.textSecondary)
                    Text(isPro ? Theme.minutes(pomodoro.remaining) : "Upgrade to use")
                        .font(.system(size: 12, weight: .semibold, design: .monospaced))
                        .foregroundStyle(Theme.text)
                }

                Spacer()

                if isPro {
                    Button {
                        if pomodoro.running {
                            pomodoro.pause()
                        } else if pomodoro.isActive {
                            pomodoro.resume()
                        } else {
                            pomodoro.start()
                        }
                    } label: {
                        Image(systemName: pomodoro.running ? "pause.fill" : "play.fill")
                    }
                    .buttonStyle(IconButtonStyle(size: 28, tint: Theme.textSecondary))
                    .help(pomodoro.running ? "Pause Pomodoro" : "Start Pomodoro")

                    Button {
                        pomodoro.end()
                    } label: {
                        Image(systemName: "stop.fill")
                    }
                    .buttonStyle(IconButtonStyle(size: 28, tint: Theme.textFaint, destructive: true))
                    .help("End Pomodoro")
                } else {
                    Button("Upgrade", action: upgrade)
                        .buttonStyle(SecondaryButtonStyle(compact: true))
                }
            }

            if isPro {
                HStack(spacing: 6) {
                    projectMenu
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
                    .frame(height: 26)
                    .kairosField()
                }
            }
        }
    }

    private var projectMenu: some View {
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
                ProjectDot(color: projectColor, size: 6)
                Text(projectName)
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
        .frame(height: 26)
        .background(Theme.surfaceAlt, in: Capsule())
        .overlay(Capsule().strokeBorder(Theme.line, lineWidth: 1))
    }

    private var projectName: String {
        app.itemOptions.first(where: { $0.item.id == pomodoro.itemId })?.item.name ?? "No project"
    }

    private var projectColor: Color {
        guard let item = app.itemOptions.first(where: { $0.item.id == pomodoro.itemId })?.item else {
            return Theme.textFaint
        }
        return Theme.color(for: item.color)
    }
}
