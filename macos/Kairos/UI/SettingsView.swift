import AppKit
import SwiftUI

struct SettingsView: View {
    @EnvironmentObject private var app: AppModel
    @State private var launchAtLogin = LaunchAtLogin.isEnabled
    @State private var reminderEnabled = true
    @State private var reminderMinutes = 120
    @State private var reminderRepeat = 30
    @State private var reminderSaving = false

    private static let reminderThresholds = [60, 90, 120, 180, 240, 480]
    private static let reminderRepeats = [0, 15, 30, 60, 120]

    private var version: String {
        let short = Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "1.0"
        let build = Bundle.main.infoDictionary?["CFBundleVersion"] as? String ?? "1"
        return "\(short) (\(build))"
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                header
                accountCard
                generalCard
                pomodoroCard
                timerReminderCard
                shortcutsCard
                notificationsCard
                aboutCard
            }
            .frame(maxWidth: 506)
            .padding(26)
            .frame(maxWidth: .infinity)
        }
        .background(Theme.bg)
        .frame(width: 560, height: 700)
        .onAppear(perform: loadReminderSettings)
    }

    private var header: some View {
        HStack(spacing: 12) {
            BrandMark(size: 38)
            VStack(alignment: .leading, spacing: 2) {
                Text("Settings")
                    .font(.system(size: 22, weight: .bold))
                    .tracking(-0.6)
                    .foregroundStyle(Theme.text)
                Text("Kairos for Mac · \(version)")
                    .font(.system(size: 10.5, weight: .medium))
                    .foregroundStyle(Theme.textFaint)
            }
            Spacer()
        }
        .padding(.bottom, 2)
    }

    private var accountCard: some View {
        SettingsCard(title: "Account", icon: "person.crop.circle") {
            if let me = app.me {
                HStack(spacing: 11) {
                    AvatarView(name: me.user.name, size: 38)
                    VStack(alignment: .leading, spacing: 1) {
                        Text(me.user.name)
                            .font(.system(size: 12.5, weight: .semibold))
                            .foregroundStyle(Theme.text)
                        Text(me.user.email)
                            .font(.system(size: 10.5))
                            .foregroundStyle(Theme.textFaint)
                    }
                    Spacer()
                    StatusBadge(text: me.plan.isPro ? "Pro" : "Free", kind: me.plan.isPro ? .pro : .idle)
                }

                HStack(spacing: 8) {
                    Button(me.plan.isPro ? "Manage plan" : "Upgrade to Pro") {
                        app.openWeb("/billing")
                    }
                    .buttonStyle(SecondaryButtonStyle(compact: true))

                    Button("Sign out") {
                        app.signOut()
                    }
                    .buttonStyle(QuietButtonStyle(compact: true))
                    Spacer()
                }
                .padding(.top, 10)
            } else {
                Text("Not signed in")
                    .font(.system(size: 11.5))
                    .foregroundStyle(Theme.textSecondary)
            }
        }
    }

    private var generalCard: some View {
        SettingsCard(title: "General", icon: "slider.horizontal.3") {
            SettingsRow(title: "Launch at login", subtitle: "Start Kairos quietly when you sign in.") {
                Toggle("", isOn: $launchAtLogin)
                    .labelsHidden()
                    .toggleStyle(.switch)
                    .tint(Theme.accent)
                    .onChange(of: launchAtLogin) { _, value in
                        LaunchAtLogin.set(value)
                        launchAtLogin = LaunchAtLogin.isEnabled
                    }
            }

            SettingsDivider()

            SettingsRow(title: "Elapsed time in the menu bar", subtitle: "Show a running clock instead of the small icon.") {
                Toggle("", isOn: $app.menuBarShowsTime)
                    .labelsHidden()
                    .toggleStyle(.switch)
                    .tint(Theme.accent)
            }
        }
    }

    private var pomodoroCard: some View {
        SettingsCard(title: "Pomodoro", icon: "timer") {
            SettingsRow(title: "Focus", subtitle: "A single deep-work block.") {
                minuteStepper(value: binding(\.focusMinutes), range: 1...180)
            }
            SettingsDivider()
            SettingsRow(title: "Short break", subtitle: "A breath between blocks.") {
                minuteStepper(value: binding(\.shortBreakMinutes), range: 1...60)
            }
            SettingsDivider()
            SettingsRow(title: "Long break", subtitle: "After a full set of rounds.") {
                minuteStepper(value: binding(\.longBreakMinutes), range: 1...90)
            }
            SettingsDivider()
            SettingsRow(title: "Rounds before long break", subtitle: "Usually four.") {
                Stepper("", value: binding(\.sessionsUntilLongBreak), in: 2...8)
                    .labelsHidden()
                    .fixedSize()
            }
        }
    }

    private var timerReminderCard: some View {
        SettingsCard(title: "Timer reminder", icon: "bell.badge") {
            SettingsRow(title: "Remind me", subtitle: "Nudge me when the regular timer has been running a while.") {
                Toggle("", isOn: $reminderEnabled)
                    .labelsHidden()
                    .toggleStyle(.switch)
                    .tint(Theme.accent)
            }
            SettingsDivider()
            SettingsRow(title: "After", subtitle: "Cumulative running time before the first reminder.") {
                Picker("", selection: $reminderMinutes) {
                    ForEach(Self.reminderThresholds, id: \.self) { minutes in
                        Text(thresholdLabel(minutes)).tag(minutes)
                    }
                }
                .labelsHidden()
                .pickerStyle(.menu)
                .frame(width: 110)
                .disabled(!reminderEnabled)
            }
            SettingsDivider()
            SettingsRow(title: "Repeat", subtitle: "Once it fires, how often to remind again while running.") {
                Picker("", selection: $reminderRepeat) {
                    ForEach(Self.reminderRepeats, id: \.self) { minutes in
                        Text(repeatLabel(minutes)).tag(minutes)
                    }
                }
                .labelsHidden()
                .pickerStyle(.menu)
                .frame(width: 110)
                .disabled(!reminderEnabled)
            }
            SettingsDivider()
            SettingsRow(title: "Notifications", subtitle: "Allow native reminders so nudges can appear.") {
                Button("Allow notifications") { Notifications.requestIfNeeded() }
                    .buttonStyle(SecondaryButtonStyle(compact: true))
            }
            HStack(spacing: 8) {
                Button(reminderSaving ? "Saving…" : "Save reminder") {
                    Task { await saveReminderSettings() }
                }
                .buttonStyle(PrimaryButtonStyle(compact: true))
                .disabled(app.me == nil || reminderSaving)
                Spacer()
            }
        }
    }

    private var shortcutsCard: some View {
        SettingsCard(title: "Global shortcuts", icon: "command") {
            shortcutRow("Start or pause", keys: ["⌃", "⌥", "Space"])
            SettingsDivider()
            shortcutRow("Stop and save", keys: ["⌃", "⌥", "⇧", "Space"])
            SettingsDivider()
            shortcutRow("Open Kairos", keys: ["⌃", "⌥", "K"])
            Text("Shortcuts work from any app. Customization is coming after 1.0.")
                .font(.system(size: 10))
                .foregroundStyle(Theme.textFaint)
                .padding(.top, 2)
        }
    }

    private var notificationsCard: some View {
        SettingsCard(title: "Notifications", icon: "bell") {
            SettingsRow(title: "Pomodoro alerts", subtitle: "Native notifications when a phase ends.") {
                HStack(spacing: 6) {
                    Button("Allow") { Notifications.requestIfNeeded() }
                        .buttonStyle(SecondaryButtonStyle(compact: true))
                    Button("System settings") {
                        if let url = URL(string: "x-apple.systempreferences:com.apple.Notifications-Settings.extension") {
                            NSWorkspace.shared.open(url)
                        }
                    }
                    .buttonStyle(QuietButtonStyle(compact: true))
                }
            }
        }
    }

    private var aboutCard: some View {
        SettingsCard(title: "About", icon: "info.circle") {
            SettingsRow(title: "Version", subtitle: version) {
                EmptyView()
            }
            SettingsDivider()
            HStack(spacing: 8) {
                Button("Kairos website") { app.openWeb("/") }
                    .buttonStyle(QuietButtonStyle(compact: true))
                Button("Privacy") { app.openWeb("/privacy") }
                    .buttonStyle(QuietButtonStyle(compact: true))
                Spacer()
            }
            Text("The app stores a device token in its private app storage and caches the last synced state. No screen capture, window titles, or automatic tracking.")
                .font(.system(size: 10))
                .lineSpacing(2)
                .foregroundStyle(Theme.textFaint)
                .padding(.top, 2)
        }
    }

    private func shortcutRow(_ title: String, keys: [String]) -> some View {
        HStack {
            Text(title)
                .font(.system(size: 12, weight: .medium))
                .foregroundStyle(Theme.text)
            Spacer()
            HStack(spacing: 3) {
                ForEach(keys, id: \.self) { key in
                    KeyCap(text: key)
                }
            }
        }
    }

    private func loadReminderSettings() {
        reminderEnabled = app.timerReminderEnabled
        reminderMinutes = app.timerReminderMinutes
        reminderRepeat = app.timerReminderRepeatMinutes
    }

    private func saveReminderSettings() async {
        guard app.me != nil else { return }
        reminderSaving = true
        await app.updateTimerReminder(
            enabled: reminderEnabled,
            minutes: reminderMinutes,
            repeatMinutes: reminderRepeat
        )
        loadReminderSettings()
        reminderSaving = false
    }

    private func thresholdLabel(_ minutes: Int) -> String {
        switch minutes {
        case 60: return "1h"
        case 90: return "1.5h"
        case 120: return "2h"
        case 180: return "3h"
        case 240: return "4h"
        case 480: return "8h"
        default: return "\(minutes)m"
        }
    }

    private func repeatLabel(_ minutes: Int) -> String {
        switch minutes {
        case 0: return "Once"
        case 15: return "15m"
        case 30: return "30m"
        case 60: return "1h"
        case 120: return "2h"
        default: return "\(minutes)m"
        }
    }

    private func minuteStepper(value: Binding<Int>, range: ClosedRange<Int>) -> some View {
        HStack(spacing: 8) {
            Text("\(value.wrappedValue) min")
                .font(.system(size: 11, weight: .semibold, design: .monospaced))
                .foregroundStyle(Theme.textSecondary)
                .frame(width: 52, alignment: .trailing)
            Stepper("", value: value, in: range)
                .labelsHidden()
                .fixedSize()
        }
    }

    private func binding(_ keyPath: ReferenceWritableKeyPath<PomodoroEngine, Int>) -> Binding<Int> {
        Binding(
            get: { app.pomodoro[keyPath: keyPath] },
            set: { app.pomodoro[keyPath: keyPath] = $0 }
        )
    }
}

private struct SettingsCard<Content: View>: View {
    let title: String
    let icon: String
    @ViewBuilder let content: Content

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(spacing: 7) {
                Image(systemName: icon)
                    .font(.system(size: 10, weight: .semibold))
                    .foregroundStyle(Theme.accent)
                Text(title)
                    .font(.system(size: 11, weight: .bold))
                    .tracking(0.2)
                    .foregroundStyle(Theme.text)
            }
            VStack(alignment: .leading, spacing: 12) {
                content
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .kairosCard(padding: 16, radius: 14)
    }
}

private struct SettingsRow<Trailing: View>: View {
    let title: String
    var subtitle: String?
    @ViewBuilder let trailing: Trailing

    var body: some View {
        HStack(alignment: .center, spacing: 14) {
            VStack(alignment: .leading, spacing: 2) {
                Text(title)
                    .font(.system(size: 12, weight: .medium))
                    .foregroundStyle(Theme.text)
                if let subtitle {
                    Text(subtitle)
                        .font(.system(size: 10))
                        .foregroundStyle(Theme.textFaint)
                }
            }
            Spacer(minLength: 8)
            trailing
        }
    }
}

private struct SettingsDivider: View {
    var body: some View {
        Rectangle().fill(Theme.line).frame(height: 1)
    }
}
