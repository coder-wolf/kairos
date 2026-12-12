import AppKit
import Combine
import SwiftUI

@main
struct KairosApp: App {
    @NSApplicationDelegateAdaptor(AppDelegate.self) private var appDelegate
    @StateObject private var app = AppModel.shared

    var body: some Scene {
        WindowGroup("Kairos", id: "main") {
            RootView()
                .environmentObject(app)
                .frame(minWidth: 900, minHeight: 800)
        }
        .defaultSize(width: 1040, height: 820)
        .windowResizability(.contentMinSize)
        .windowStyle(.hiddenTitleBar)
        .commands {
            CommandGroup(after: .sidebar) {
                Button("Timer") {
                    AppModel.shared.section = .timer
                    NSApp.activate(ignoringOtherApps: true)
                }
                .keyboardShortcut("1", modifiers: .command)

                Button("Calendar") {
                    AppModel.shared.section = .calendar
                    NSApp.activate(ignoringOtherApps: true)
                }
                .keyboardShortcut("2", modifiers: .command)
            }
        }

        Settings {
            SettingsView()
                .environmentObject(app)
        }
    }
}

final class AppDelegate: NSObject, NSApplicationDelegate {
    private let statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
    private let popover = NSPopover()
    private var cancellables: Set<AnyCancellable> = []
    private var ticker: Timer?

    private lazy var brandTemplate: NSImage = {
        let side: CGFloat = 18
        let scale = side / 32
        let image = NSImage(size: NSSize(width: side, height: side))
        image.lockFocus()

        let path = NSBezierPath()
        path.lineWidth = 2.4 * scale
        path.lineCapStyle = .round
        path.lineJoinStyle = .round
        path.move(to: NSPoint(x: 10.5 * scale, y: side - 22.5 * scale))
        path.line(to: NSPoint(x: 10.5 * scale, y: side - 9.5 * scale))
        path.move(to: NSPoint(x: 10.5 * scale, y: side - 16 * scale))
        path.line(to: NSPoint(x: 17.7 * scale, y: side - 9.5 * scale))
        path.move(to: NSPoint(x: 10.5 * scale, y: side - 16 * scale))
        path.line(to: NSPoint(x: 17.9 * scale, y: side - 22.5 * scale))
        NSColor.black.setStroke()
        path.stroke()

        NSColor.black.setFill()
        NSBezierPath(
            ovalIn: NSRect(
                x: (23.2 - 2.1) * scale,
                y: side - (9.2 + 2.1) * scale,
                width: 4.2 * scale,
                height: 4.2 * scale
            )
        ).fill()

        image.unlockFocus()
        image.isTemplate = true
        return image
    }()

    func applicationDidFinishLaunching(_ notification: Notification) {
        NSApp.setActivationPolicy(.regular)

        #if DEBUG
        if SnapshotRenderer.runIfRequested() { return }
        #endif

        popover.behavior = .transient
        popover.contentSize = NSSize(width: 320, height: 420)
        popover.contentViewController = NSHostingController(
            rootView: MenuBarView().environmentObject(AppModel.shared)
        )

        if let button = statusItem.button {
            button.image = brandTemplate
            button.action = #selector(togglePopover)
            button.target = self
        }

        let model = AppModel.shared
        model.objectWillChange
            .sink { [weak self] _ in
                DispatchQueue.main.async {
                    self?.refreshStatusItem()
                    self?.resizePopover()
                }
            }
            .store(in: &cancellables)

        let ticker = Timer(timeInterval: 1, repeats: true) { [weak self] _ in
            Task { @MainActor in self?.refreshStatusItem() }
        }
        RunLoop.main.add(ticker, forMode: .common)
        self.ticker = ticker

        refreshStatusItem()
    }

    func applicationDockMenu(_ sender: NSApplication) -> NSMenu? {
        let menu = NSMenu()
        let start = NSMenuItem(title: "Start Timer", action: #selector(startTimerFromDock), keyEquivalent: "")
        start.target = self
        let pomodoro = NSMenuItem(title: "Start Pomodoro", action: #selector(startPomodoroFromDock), keyEquivalent: "")
        pomodoro.target = self
        let open = NSMenuItem(title: "Open Kairos", action: #selector(openFromDock), keyEquivalent: "")
        open.target = self
        menu.addItem(start)
        menu.addItem(pomodoro)
        menu.addItem(.separator())
        menu.addItem(open)
        return menu
    }

    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        if !flag {
            sender.windows.first?.makeKeyAndOrderFront(nil)
        }
        return true
    }

    @objc private func startTimerFromDock() {
        Task { @MainActor in
            await AppModel.shared.startTimer(itemId: nil, description: "")
        }
    }

    @objc private func startPomodoroFromDock() {
        Task { @MainActor in
            let pomodoro = AppModel.shared.pomodoro
            if pomodoro.isActive {
                pomodoro.resume()
            } else {
                pomodoro.start()
            }
        }
    }

    @objc private func openFromDock() {
        NSApp.activate(ignoringOtherApps: true)
        NSApp.windows.first?.makeKeyAndOrderFront(nil)
    }

    @objc private func togglePopover() {
        if popover.isShown {
            popover.performClose(nil)
            return
        }
        guard let button = statusItem.button else { return }
        popover.show(relativeTo: button.bounds, of: button, preferredEdge: .minY)
        NSApp.activate(ignoringOtherApps: true)
    }

    @MainActor
    private func refreshStatusItem() {
        guard let button = statusItem.button else { return }
        let model = AppModel.shared
        button.font = NSFont.monospacedDigitSystemFont(ofSize: 11, weight: .semibold)

        if model.signedIn, model.pomodoro.isActive {
            let pomodoro = model.pomodoro
            let icon: String
            if pomodoro.running {
                icon = pomodoro.phase == .focus ? "timer" : "cup.and.saucer.fill"
            } else {
                icon = "pause.circle"
            }
            button.image = NSImage(systemSymbolName: icon, accessibilityDescription: "Pomodoro")
            button.image?.isTemplate = true
            button.title = " " + Theme.minutes(pomodoro.remaining)
            button.imagePosition = .imageLeading
            return
        }

        let icon: String?
        if !model.signedIn {
            icon = nil
        } else if model.offline {
            icon = "wifi.slash"
        } else if let timer = model.timer {
            icon = timer.isRunning ? "timer" : "pause.circle"
        } else {
            icon = nil
        }
        if let icon {
            button.image = NSImage(systemSymbolName: icon, accessibilityDescription: "Kairos")
            button.image?.isTemplate = true
        } else {
            button.image = brandTemplate
        }
        if model.signedIn, model.timer != nil, model.menuBarShowsTime {
            button.title = " " + Theme.clock(model.elapsedSeconds())
            button.imagePosition = .imageLeading
        } else {
            button.title = ""
            button.imagePosition = .imageOnly
        }
    }

    private func resizePopover() {
        guard let controller = popover.contentViewController else { return }
        let size = controller.view.fittingSize
        if size.height > 0 {
            popover.contentSize = NSSize(width: max(310, size.width), height: size.height)
        }
    }
}
