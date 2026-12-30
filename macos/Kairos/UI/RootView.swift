import AppKit
import SwiftUI

enum AppSection: String, CaseIterable, Identifiable {
    case timer
    case calendar
    case habits

    var id: String { rawValue }

    var title: String {
        switch self {
        case .timer: "Timer"
        case .calendar: "Day"
        case .habits: "Habits"
        }
    }

    var icon: String {
        switch self {
        case .timer: "timer"
        case .calendar: "calendar"
        case .habits: "flame"
        }
    }
}

struct RootView: View {
    @EnvironmentObject private var app: AppModel
    @Environment(\.openWindow) private var openWindow

    var body: some View {
        Group {
            if app.signedIn {
                ShellView(section: $app.section)
            } else {
                SignInView()
            }
        }
        .ignoresSafeArea(.container, edges: .top)
        .onOpenURL { url in
            presentMainWindow()
            app.handleDeepLink(url)
            if url.host == "calendar" { app.section = .calendar }
            if url.host == "timer" { app.section = .timer }
            if url.host == "habits" { app.section = .habits }
        }
        .onAppear {
            HotKeyCenter.shared.configure(
                startPause: { Task { await app.toggleTimer() } },
                stop: { Task { await app.stopTimer() } },
                open: { presentMainWindow() }
            )
        }
    }

    private func presentMainWindow() {
        if let delegate = NSApp.delegate as? AppDelegate, delegate.showMainWindow() {
            return
        }
        openWindow(id: "main")
        NSApp.activate(ignoringOtherApps: true)
    }
}

struct ShellView: View {
    @EnvironmentObject private var app: AppModel
    @Binding var section: AppSection

    var body: some View {
        ZStack {
            Theme.bg
            LinearGradient(
                colors: [Theme.accent.opacity(0.07), .clear, .clear],
                startPoint: .topTrailing,
                endPoint: .bottomLeading
            )
            VStack(spacing: 0) {
                TopBar(section: $section)
                if app.offline {
                    OfflineBanner()
                } else if let message = app.message {
                    MessageBanner(text: message) {
                        app.message = nil
                    }
                }
                Group {
                    switch section {
                    case .timer: TimerView()
                    case .calendar: DayCalendarView()
                    case .habits: HabitsView()
                    }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
            }
        }
        .ignoresSafeArea(.container, edges: .top)
        .onChange(of: section) { _, _ in
            Task { await app.refreshOnActivation() }
        }
    }
}

private struct TopBar: View {
    @EnvironmentObject private var app: AppModel
    @Environment(\.openSettings) private var openSettings
    @Binding var section: AppSection

    var body: some View {
        HStack(spacing: 14) {
            BrandLockup()

            Spacer(minLength: 16)

            AppSectionTabs(selection: $section)

            Spacer(minLength: 16)

            syncState

            Button {
                openSettings()
            } label: {
                Image(systemName: "gearshape")
                    .font(.system(size: 13, weight: .semibold))
            }
            .buttonStyle(IconButtonStyle(size: 31))
            .help("Settings")

            accountMenu
        }
        .padding(.leading, 86)
        .padding(.trailing, 20)
        .frame(height: 62)
    }

    private var syncState: some View {
        HStack(spacing: 6) {
            Circle()
                .fill(app.offline ? Theme.amber : Theme.green)
                .frame(width: 5, height: 5)
            Text(app.offline ? "Offline" : "Synced")
                .font(.system(size: 10.5, weight: .medium))
                .foregroundStyle(Theme.textSecondary)
        }
        .help(app.lastSynced.map { "Last synced \($0.formatted(date: .omitted, time: .shortened))" } ?? "")
    }

    private var accountMenu: some View {
        Menu {
            Button("Open web app") { app.openWeb("/dashboard") }
            Button("Projects on web") { app.openWeb("/workspace") }
            Divider()
            Button("Settings…") { openSettings() }
            Divider()
            Button("Sign out", role: .destructive) { app.signOut() }
        } label: {
            AvatarView(name: app.me?.user.name ?? "Kairos", size: 29)
        }
        .menuStyle(.borderlessButton)
        .menuIndicator(.hidden)
        .fixedSize()
    }
}

private struct AppSectionTabs: View {
    @Binding var selection: AppSection

    var body: some View {
        HStack(spacing: 2) {
            ForEach(AppSection.allCases) { section in
                Button {
                    withAnimation(.easeOut(duration: 0.16)) { selection = section }
                } label: {
                    HStack(spacing: 6) {
                        Image(systemName: section.icon)
                            .font(.system(size: 11, weight: .semibold))
                        Text(section.title)
                            .font(.system(size: 12, weight: .semibold))
                    }
                    .foregroundStyle(selection == section ? Theme.text : Theme.textSecondary)
                    .padding(.horizontal, 14)
                    .frame(height: 30)
                    .background {
                        if selection == section {
                            RoundedRectangle(cornerRadius: 8, style: .continuous)
                                .fill(Theme.surface)
                                .shadow(color: .black.opacity(0.18), radius: 4, y: 1)
                        }
                    }
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
            }
        }
        .padding(3)
        .background(Theme.surfaceAlt.opacity(0.9), in: RoundedRectangle(cornerRadius: 11, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 11, style: .continuous)
                .strokeBorder(Theme.line, lineWidth: 1)
        )
    }
}

private struct MessageBanner: View {
    let text: String
    let dismiss: () -> Void

    var body: some View {
        HStack(spacing: 8) {
            Image(systemName: "info.circle")
                .font(.system(size: 11, weight: .semibold))
            Text(text)
                .font(.system(size: 11, weight: .medium))
                .lineLimit(2)
            Spacer()
            Button {
                dismiss()
            } label: {
                Image(systemName: "xmark")
            }
            .buttonStyle(QuietButtonStyle(compact: true))
            .help("Dismiss")
        }
        .foregroundStyle(Theme.accent)
        .padding(.horizontal, 24)
        .frame(minHeight: 34)
        .background(Theme.accent.opacity(0.08))
        .overlay(alignment: .bottom) {
            Rectangle().fill(Theme.accent.opacity(0.14)).frame(height: 1)
        }
    }
}

private struct OfflineBanner: View {
    @EnvironmentObject private var app: AppModel

    var body: some View {
        HStack(spacing: 8) {
            Image(systemName: "wifi.slash")
                .font(.system(size: 11, weight: .semibold))
            Text("Offline — the timer keeps running on this Mac and syncs when you reconnect.")
                .font(.system(size: 11, weight: .medium))
            Spacer()
            Button("Retry") {
                Task { await app.bootstrap() }
            }
            .buttonStyle(QuietButtonStyle(compact: true))
        }
        .foregroundStyle(Theme.amber)
        .padding(.horizontal, 24)
        .frame(height: 34)
        .background(Theme.amber.opacity(0.08))
        .overlay(alignment: .bottom) {
            Rectangle().fill(Theme.amber.opacity(0.14)).frame(height: 1)
        }
    }
}
