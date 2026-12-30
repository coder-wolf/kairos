import AppKit
import Combine
import SwiftUI

@main
struct KairosApp: App {
    @NSApplicationDelegateAdaptor(AppDelegate.self) private var appDelegate
    @StateObject private var app = AppModel.shared

    var body: some Scene {
        Window("Kairos", id: "main") {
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

                Button("Habits") {
                    AppModel.shared.section = .habits
                    NSApp.activate(ignoringOtherApps: true)
                }
                .keyboardShortcut("3", modifiers: .command)
            }
        }

        Settings {
            SettingsView()
                .environmentObject(app)
        }
    }
}

final class AppDelegate: NSObject, NSApplicationDelegate, NSPopoverDelegate {
    private let statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
    private let popover = NSPopover()
    private var cancellables: Set<AnyCancellable> = []
    private var ticker: Timer?
    private weak var mainWindow: NSWindow?
    private var windowObserver: NSObjectProtocol?
    private var popoverGlobalMonitor: Any?
    private var popoverLocalMonitor: Any?

    private lazy var brandTemplate: NSImage = {
        let side: CGFloat = 18
        let scale = side / 1024
        let image = NSImage(size: NSSize(width: side, height: side))
        image.lockFocus()

        let center = NSPoint(x: side / 2, y: side / 2)
        NSColor.black.setStroke()
        NSColor.black.setFill()

        let ring = NSBezierPath()
        ring.lineWidth = max(1.5, 80 * scale)
        ring.lineCapStyle = .round
        ring.appendArc(
            withCenter: center,
            radius: 236 * scale,
            startAngle: 55,
            endAngle: 365,
            clockwise: false
        )
        ring.stroke()

        let hand = NSBezierPath()
        hand.lineWidth = max(1.2, 46 * scale)
        hand.lineCapStyle = .round
        hand.move(to: center)
        hand.line(to: NSPoint(x: center.x + 148 * scale, y: center.y + 128 * scale))
        hand.stroke()

        NSBezierPath(ovalIn: NSRect(
            x: center.x - 38 * scale,
            y: center.y - 38 * scale,
            width: 76 * scale,
            height: 76 * scale
        )).fill()

        NSBezierPath(ovalIn: NSRect(
            x: center.x + (198 - 18) * scale,
            y: center.y + (158 - 18) * scale,
            width: 36 * scale,
            height: 36 * scale
        )).fill()

        image.unlockFocus()
        image.isTemplate = true
        return image
    }()

    func applicationDidFinishLaunching(_ notification: Notification) {
        NSApp.setActivationPolicy(.regular)

        #if DEBUG
        if SnapshotRenderer.runIfRequested() { return }
        #endif

        windowObserver = NotificationCenter.default.addObserver(
            forName: NSWindow.didBecomeKeyNotification,
            object: nil,
            queue: .main
        ) { [weak self] note in
            guard let window = note.object as? NSWindow else { return }
            Task { @MainActor in self?.configureMainWindowIfNeeded(window) }
        }
        DispatchQueue.main.async { [weak self] in
            NSApp.windows.forEach { self?.configureMainWindowIfNeeded($0) }
        }

        popover.behavior = .transient
        popover.delegate = self
        popover.contentSize = NSSize(width: 320, height: 420)
        popover.contentViewController = NSHostingController(
            rootView: MenuBarView().environmentObject(AppModel.shared)
        )

        NotificationCenter.default.addObserver(
            forName: NSApplication.didResignActiveNotification,
            object: NSApp,
            queue: .main
        ) { [weak self] _ in
            Task { @MainActor in self?.closePopoverIfShown() }
        }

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

    func applicationDidBecomeActive(_ notification: Notification) {
        Task { @MainActor in
            await AppModel.shared.refreshOnActivation()
        }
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

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool {
        false
    }

    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        if !flag {
            _ = showMainWindow()
        }
        return true
    }

    private func configureMainWindowIfNeeded(_ window: NSWindow) {
        if mainWindow !== window {
            let id = window.identifier?.rawValue.lowercased() ?? ""
            guard id.contains("main") || window.title == "Kairos" else { return }
            mainWindow = window
        }
        if let closeButton = window.standardWindowButton(.closeButton) {
            closeButton.target = self
            closeButton.action = #selector(minimizeMainWindow(_:))
        }
    }

    @objc private func minimizeMainWindow(_ sender: Any?) {
        mainWindow?.orderOut(nil)
    }

    @MainActor
    @discardableResult
    func showMainWindow() -> Bool {
        if mainWindow == nil {
            if let window = NSApp.windows.first(where: { $0.title == "Kairos" }) {
                configureMainWindowIfNeeded(window)
            }
        }
        guard let window = mainWindow else { return false }
        if window.isMiniaturized {
            window.deminiaturize(nil)
        }
        NSApp.activate(ignoringOtherApps: true)
        window.makeKeyAndOrderFront(nil)
        Task { @MainActor in
            await AppModel.shared.refreshOnActivation()
        }
        return true
    }

    @objc private func startTimerFromDock() {
        Task { @MainActor in
            await AppModel.shared.startTimerFromShortcut()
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
        Task { @MainActor in _ = self.showMainWindow() }
    }

    @objc private func togglePopover() {
        if popover.isShown {
            closePopoverIfShown()
            return
        }
        guard let button = statusItem.button else { return }
        popover.show(relativeTo: button.bounds, of: button, preferredEdge: .minY)
        NSApp.activate(ignoringOtherApps: true)
        installPopoverMonitors()
        Task { @MainActor in
            await AppModel.shared.refreshOnActivation()
        }
    }

    private func closePopoverIfShown() {
        guard popover.isShown else { return }
        popover.performClose(nil)
    }

    private func installPopoverMonitors() {
        removePopoverMonitors()
        popoverGlobalMonitor = NSEvent.addGlobalMonitorForEvents(
            matching: [.leftMouseDown, .rightMouseDown, .otherMouseDown]
        ) { [weak self] _ in
            Task { @MainActor in self?.closePopoverIfShown() }
        }
        popoverLocalMonitor = NSEvent.addLocalMonitorForEvents(
            matching: [.leftMouseDown, .rightMouseDown, .otherMouseDown]
        ) { [weak self] event in
            guard let self else { return event }
            let popoverWindow = self.popover.contentViewController?.view.window
            let statusWindow = self.statusItem.button?.window
            if event.window !== popoverWindow && event.window !== statusWindow {
                self.closePopoverIfShown()
            }
            return event
        }
    }

    private func removePopoverMonitors() {
        if let monitor = popoverGlobalMonitor {
            NSEvent.removeMonitor(monitor)
            popoverGlobalMonitor = nil
        }
        if let monitor = popoverLocalMonitor {
            NSEvent.removeMonitor(monitor)
            popoverLocalMonitor = nil
        }
    }

    func popoverDidClose(_ notification: Notification) {
        removePopoverMonitors()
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
