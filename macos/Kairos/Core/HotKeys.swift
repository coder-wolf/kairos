import Carbon.HIToolbox
import Foundation

final class HotKeyCenter {
    static let shared = HotKeyCenter()

    private static let signature: OSType = 0x4B414952 // 'KAIR'
    private var refs: [EventHotKeyRef?] = []
    private var actions: [UInt32: () -> Void] = [:]
    private var installed = false

    func configure(startPause: @escaping () -> Void, stop: @escaping () -> Void, open: @escaping () -> Void) {
        actions = [1: startPause, 2: stop, 3: open]
        guard !installed else { return }
        installed = true

        var eventType = EventTypeSpec(eventClass: OSType(kEventClassKeyboard), eventKind: UInt32(kEventHotKeyPressed))
        InstallEventHandler(
            GetApplicationEventTarget(),
            { _, event, _ in
                var hotKeyID = EventHotKeyID()
                GetEventParameter(
                    event,
                    EventParamName(kEventParamDirectObject),
                    EventParamType(typeEventHotKeyID),
                    nil,
                    MemoryLayout<EventHotKeyID>.size,
                    nil,
                    &hotKeyID
                )
                DispatchQueue.main.async {
                    HotKeyCenter.shared.fire(hotKeyID.id)
                }
                return noErr
            },
            1,
            &eventType,
            nil,
            nil
        )

        register(id: 1, key: UInt32(kVK_Space), modifiers: UInt32(controlKey | optionKey))
        register(id: 2, key: UInt32(kVK_Space), modifiers: UInt32(controlKey | optionKey | shiftKey))
        register(id: 3, key: UInt32(kVK_ANSI_K), modifiers: UInt32(controlKey | optionKey))
    }

    private func register(id: UInt32, key: UInt32, modifiers: UInt32) {
        var ref: EventHotKeyRef?
        let hotKeyID = EventHotKeyID(signature: Self.signature, id: id)
        RegisterEventHotKey(key, modifiers, hotKeyID, GetApplicationEventTarget(), 0, &ref)
        refs.append(ref)
    }

    fileprivate func fire(_ id: UInt32) {
        actions[id]?()
    }
}
