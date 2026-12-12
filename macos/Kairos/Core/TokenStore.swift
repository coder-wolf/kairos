import Foundation

/// Stores the device token in the app's sandboxed Application Support folder.
///
/// The token used to live in the macOS Keychain. Development builds are signed
/// ad hoc, so every build gets a new code signature. The Keychain then sees an
/// app it does not recognize and asks for keychain access at launch. A 0600
/// file inside the sandboxed container is readable only by this app and the
/// signed-in user, and never shows a prompt.
enum TokenStore {
    private static var url: URL {
        let support = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        let directory = support.appending(path: "Kairos", directoryHint: .isDirectory)
        try? FileManager.default.createDirectory(
            at: directory,
            withIntermediateDirectories: true,
            attributes: [.posixPermissions: 0o700]
        )
        return directory.appending(path: "device-token", directoryHint: .notDirectory)
    }

    static func save(token: String) {
        guard let data = token.data(using: .utf8) else { return }
        let url = url
        try? FileManager.default.createDirectory(
            at: url.deletingLastPathComponent(),
            withIntermediateDirectories: true,
            attributes: [.posixPermissions: 0o700]
        )
        try? data.write(to: url, options: .atomic)
        try? FileManager.default.setAttributes([.posixPermissions: 0o600], ofItemAtPath: url.path)
    }

    static func token() -> String? {
        guard
            let data = try? Data(contentsOf: url),
            let token = String(data: data, encoding: .utf8)
        else { return nil }
        let trimmed = token.trimmingCharacters(in: .whitespacesAndNewlines)
        return trimmed.isEmpty ? nil : trimmed
    }

    static func delete() {
        try? FileManager.default.removeItem(at: url)
    }
}
