import SwiftUI

struct SessionEditTarget: Identifiable {
    let id = UUID()
    let session: SessionDTO?
    let start: Date
    let end: Date
    let itemId: String?
    let note: String
}

struct SessionEditor: View {
    @EnvironmentObject private var app: AppModel
    @Environment(\.dismiss) private var dismiss

    let target: SessionEditTarget

    @State private var itemId: String
    @State private var start: Date
    @State private var end: Date
    @State private var note: String
    @State private var saving = false
    @State private var error: String?
    @State private var confirmDelete = false
    @State private var showProjectPicker = false

    init(target: SessionEditTarget) {
        self.target = target
        _itemId = State(initialValue: target.itemId ?? "")
        _start = State(initialValue: target.start)
        _end = State(initialValue: target.end)
        _note = State(initialValue: target.note)
    }

    var body: some View {
        VStack(spacing: 0) {
            header
            Rectangle().fill(Theme.line).frame(height: 1)
            bodyContent
            Rectangle().fill(Theme.line).frame(height: 1)
            footer
        }
        .frame(width: 500)
        .background(Theme.bg)
        .environment(\.timeZone, app.timezone)
        .confirmationDialog(
            "Delete this entry?",
            isPresented: $confirmDelete,
            titleVisibility: .visible
        ) {
            Button("Delete entry", role: .destructive) { delete() }
            Button("Cancel", role: .cancel) {}
        } message: {
            Text("This removes the time from your logs. It can't be undone.")
        }
    }

    // MARK: Header

    private var header: some View {
        HStack(alignment: .top, spacing: 12) {
            ZStack {
                RoundedRectangle(cornerRadius: 11, style: .continuous)
                    .fill(Theme.accent.opacity(0.13))
                Image(systemName: target.session == nil ? "calendar.badge.plus" : "calendar")
                    .font(.system(size: 15, weight: .semibold))
                    .foregroundStyle(Theme.accent)
            }
            .frame(width: 38, height: 38)

            VStack(alignment: .leading, spacing: 3) {
                Text(target.session == nil ? "New entry" : "Edit entry")
                    .font(.system(size: 21, weight: .bold))
                    .tracking(-0.5)
                    .foregroundStyle(Theme.text)
                Text(dayLabel)
                    .font(.system(size: 10.5, weight: .medium))
                    .foregroundStyle(Theme.textFaint)
            }

            Spacer()

            if let session = target.session {
                StatusBadge(text: sourceLabel(session.source), kind: sourceKind(session.source))
            }

            Button {
                dismiss()
            } label: {
                Image(systemName: "xmark")
            }
            .buttonStyle(IconButtonStyle(size: 30, tint: Theme.textFaint))
            .help("Close")
        }
        .padding(22)
    }

    // MARK: Body

    private var bodyContent: some View {
        VStack(alignment: .leading, spacing: 14) {
            timeCard
            metadataCard

            if let error {
                notice(icon: "exclamationmark.triangle.fill", text: error, color: Theme.red)
            }

            if app.offline {
                notice(
                    icon: "wifi.slash",
                    text: "Reconnect to save changes to the day.",
                    color: Theme.amber
                )
            }
        }
        .padding(22)
    }

    private var timeCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .firstTextBaseline, spacing: 10) {
                Text("\(timeOnly(start)) – \(timeOnly(end))")
                    .font(Theme.display(22, weight: .semibold))
                    .monospacedDigit()
                    .tracking(-0.5)
                    .foregroundStyle(Theme.text)
                    .lineLimit(1)
                    .minimumScaleFactor(0.75)

                Spacer(minLength: 4)

                Text(durationLabel)
                    .font(.system(size: 9.5, weight: .bold, design: .monospaced))
                    .foregroundStyle(isValid ? Theme.accent : Theme.red)
                    .padding(.horizontal, 8)
                    .frame(height: 22)
                    .background(
                        (isValid ? Theme.accent : Theme.red).opacity(0.1),
                        in: Capsule()
                    )
            }

            HStack(alignment: .top, spacing: 10) {
                timeField("Starts", selection: $start)
                timeField("Ends", selection: $end)
            }
        }
        .padding(16)
        .background(Theme.surface, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 14, style: .continuous)
                .strokeBorder(isValid ? Theme.line : Theme.red.opacity(0.35), lineWidth: 1)
        )
    }

    private var metadataCard: some View {
        VStack(alignment: .leading, spacing: 14) {
            VStack(alignment: .leading, spacing: 6) {
                SectionLabel(text: "Project")
                projectMenu
            }

            Rectangle().fill(Theme.line).frame(height: 1)

            VStack(alignment: .leading, spacing: 6) {
                HStack {
                    SectionLabel(text: "Details")
                    Spacer()
                    Text("\(note.count)/280")
                        .font(.system(size: 8.5, weight: .medium, design: .monospaced))
                        .foregroundStyle(note.count >= 280 ? Theme.amber : Theme.textFaint)
                }
                detailsEditor
            }
        }
        .padding(16)
        .background(Theme.surface, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 14, style: .continuous)
                .strokeBorder(Theme.line, lineWidth: 1)
        )
    }

    private var projectMenu: some View {
        Button {
            showProjectPicker.toggle()
        } label: {
            HStack(spacing: 8) {
                ProjectDot(color: selectedProjectColor)
                Text(selectedProjectName)
                    .font(.system(size: 11.5, weight: .semibold))
                    .foregroundStyle(Theme.text)
                    .lineLimit(1)
                Spacer(minLength: 6)
                Image(systemName: "chevron.down")
                    .font(.system(size: 8, weight: .bold))
                    .foregroundStyle(Theme.textFaint)
            }
            .padding(.horizontal, 11)
            .frame(maxWidth: .infinity, alignment: .leading)
            .frame(height: 38)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .kairosField()
        .popover(isPresented: $showProjectPicker, arrowEdge: .bottom) {
            projectPicker
        }
    }

    private var projectPicker: some View {
        VStack(alignment: .leading, spacing: 2) {
            Button {
                itemId = ""
                showProjectPicker = false
            } label: {
                projectRow(name: "No project", color: Theme.textFaint, depth: 0, selected: itemId.isEmpty)
            }
            .buttonStyle(.plain)

            if !selectableItems.isEmpty {
                Rectangle().fill(Theme.line).frame(height: 1).padding(.vertical, 4)
            }

            ScrollView {
                VStack(alignment: .leading, spacing: 1) {
                    ForEach(selectableItems, id: \.item.id) { option in
                        Button {
                            itemId = option.item.id
                            showProjectPicker = false
                        } label: {
                            projectRow(
                                name: option.item.name,
                                color: Theme.color(for: option.item.color),
                                depth: option.depth,
                                selected: itemId == option.item.id
                            )
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
            .frame(maxHeight: 250)

            Rectangle().fill(Theme.line).frame(height: 1).padding(.vertical, 4)

            Button {
                app.openWeb("/workspace")
                showProjectPicker = false
            } label: {
                HStack(spacing: 6) {
                    Image(systemName: "arrow.up.right")
                        .font(.system(size: 8, weight: .bold))
                    Text("Manage projects on web")
                        .font(.system(size: 10.5, weight: .semibold))
                    Spacer()
                }
                .foregroundStyle(Theme.textSecondary)
                .padding(.horizontal, 8)
                .frame(height: 28)
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
        }
        .padding(8)
        .frame(width: 250)
        .background(Theme.surface)
    }

    private func projectRow(name: String, color: Color, depth: Int, selected: Bool) -> some View {
        HStack(spacing: 7) {
            ProjectDot(color: color)
            Text(name)
                .font(.system(size: 11, weight: selected ? .semibold : .medium))
                .foregroundStyle(selected ? Theme.text : Theme.textSecondary)
                .lineLimit(1)
                .padding(.leading, CGFloat(depth) * 10)
            Spacer(minLength: 6)
            if selected {
                Image(systemName: "checkmark")
                    .font(.system(size: 9, weight: .bold))
                    .foregroundStyle(Theme.accent)
            }
        }
        .padding(.horizontal, 8)
        .frame(height: 28)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(
            selected ? Theme.accent.opacity(0.1) : .clear,
            in: RoundedRectangle(cornerRadius: 6, style: .continuous)
        )
        .contentShape(Rectangle())
    }

    private var detailsEditor: some View {
        ZStack(alignment: .topLeading) {
            if note.isEmpty {
                Text("What did you work on?")
                    .font(.system(size: 12))
                    .foregroundStyle(Theme.textFaint)
                    .padding(.horizontal, 10)
                    .padding(.vertical, 8)
                    .allowsHitTesting(false)
            }

            TextEditor(text: $note)
                .font(.system(size: 12))
                .foregroundStyle(Theme.text)
                .scrollContentBackground(.hidden)
                .padding(4)
                .onChange(of: note) { _, value in
                    if value.count > 280 {
                        note = String(value.prefix(280))
                    }
                }
        }
        .frame(height: 74)
        .kairosField()
    }

    private func timeField(_ label: String, selection: Binding<Date>) -> some View {
        VStack(alignment: .leading, spacing: 5) {
            Text(label)
                .font(.system(size: 8.5, weight: .bold))
                .tracking(0.7)
                .foregroundStyle(Theme.textFaint)
            DatePicker(
                label,
                selection: selection,
                displayedComponents: [.date, .hourAndMinute]
            )
            .labelsHidden()
            .datePickerStyle(.compact)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.horizontal, 9)
            .frame(height: 36)
            .kairosField()
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    // MARK: Footer

    private var footer: some View {
        HStack(spacing: 8) {
            if target.session != nil {
                Button {
                    confirmDelete = true
                } label: {
                    Label("Delete", systemImage: "trash")
                }
                .buttonStyle(SecondaryButtonStyle(compact: true, destructive: true))
                .disabled(saving || app.offline)
            }

            Spacer()

            Button("Cancel") { dismiss() }
                .buttonStyle(SecondaryButtonStyle(compact: true))
                .keyboardShortcut(.cancelAction)
                .disabled(saving)

            Button {
                save()
            } label: {
                HStack(spacing: 6) {
                    if saving {
                        ProgressView()
                            .controlSize(.small)
                    }
                    Text(saving ? "Saving…" : "Save")
                }
                .frame(minWidth: 78)
            }
            .buttonStyle(PrimaryButtonStyle(compact: true))
            .keyboardShortcut(.defaultAction)
            .disabled(saving || !isValid || app.offline)
        }
        .padding(.horizontal, 22)
        .padding(.vertical, 16)
    }

    private func notice(icon: String, text: String, color: Color) -> some View {
        HStack(alignment: .top, spacing: 7) {
            Image(systemName: icon)
                .font(.system(size: 10, weight: .semibold))
            Text(text)
                .font(.system(size: 11))
                .fixedSize(horizontal: false, vertical: true)
            Spacer(minLength: 0)
        }
        .foregroundStyle(color)
        .padding(.horizontal, 11)
        .padding(.vertical, 9)
        .background(color.opacity(0.09), in: RoundedRectangle(cornerRadius: 9, style: .continuous))
    }

    // MARK: Values

    private var isValid: Bool {
        end > start
    }

    private var durationLabel: String {
        let seconds = Int(end.timeIntervalSince(start))
        if seconds <= 0 { return "Check times" }
        return Theme.duration(seconds)
    }

    private var dayLabel: String {
        let formatter = DateFormatter()
        formatter.timeZone = app.timezone
        formatter.dateFormat = "EEEE, MMMM d"
        return formatter.string(from: start)
    }

    private var selectableItems: [(item: ItemDTO, depth: Int, label: String)] {
        app.itemOptions.filter { !$0.item.isSystem }
    }

    private var selectedProject: ItemDTO? {
        guard !itemId.isEmpty else { return nil }
        return app.items.first(where: { $0.id == itemId })
    }

    private var selectedProjectName: String {
        selectedProject?.name ?? "No project"
    }

    private var selectedProjectColor: Color {
        guard let color = selectedProject?.color else { return Theme.textFaint }
        return Theme.color(for: color)
    }

    private func timeOnly(_ date: Date) -> String {
        let formatter = DateFormatter()
        formatter.timeZone = app.timezone
        formatter.dateFormat = "h:mm a"
        return formatter.string(from: date)
    }

    private func sourceLabel(_ source: String) -> String {
        switch source {
        case "POMODORO": "Pomodoro"
        case "TIMER": "Timer"
        default: "Manual"
        }
    }

    private func sourceKind(_ source: String) -> StatusKind {
        switch source {
        case "POMODORO": .pro
        default: .readOnly
        }
    }

    // MARK: Actions

    private func save() {
        guard isValid else {
            error = "The end time must be after the start time."
            return
        }
        error = nil
        saving = true
        let item = itemId.isEmpty ? nil : itemId
        Task {
            let ok = await app.saveSession(
                id: target.session?.id,
                itemId: item,
                start: start,
                end: end,
                description: note
            )
            saving = false
            if ok {
                dismiss()
            } else {
                error = app.message ?? "Could not save this entry."
            }
        }
    }

    private func delete() {
        guard let id = target.session?.id else { return }
        error = nil
        saving = true
        Task {
            let ok = await app.deleteSession(id: id)
            saving = false
            if ok {
                dismiss()
            } else {
                error = app.message ?? "Could not delete this entry."
            }
        }
    }
}
