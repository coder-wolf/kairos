import AppKit
import AuthenticationServices
import CryptoKit
import Foundation
import Security

@MainActor
final class DesktopAuth: NSObject, ASWebAuthenticationPresentationContextProviding {
    private var session: ASWebAuthenticationSession?

    func authenticate() async throws -> String {
        let verifier = Self.randomURLSafe(bytes: 32)
        let challenge = Self.base64url(Data(SHA256.hash(data: Data(verifier.utf8))))
        let state = Self.randomURLSafe(bytes: 16)
        let device = Host.current().localizedName ?? "Mac"

        var components = URLComponents(url: APIClient.appBaseURL.appending(path: "desktop/connect"), resolvingAgainstBaseURL: false)!
        components.queryItems = [
            URLQueryItem(name: "challenge", value: challenge),
            URLQueryItem(name: "device", value: device),
            URLQueryItem(name: "state", value: state)
        ]
        guard let url = components.url else {
            throw AuthError.message("Could not build the sign-in URL.")
        }

        return try await withCheckedThrowingContinuation { continuation in
            let session = ASWebAuthenticationSession(url: url, callbackURLScheme: "kairos") { callback, error in
                Task { @MainActor in
                    if let error {
                        continuation.resume(throwing: error)
                        return
                    }
                    guard
                        let callback,
                        let items = URLComponents(url: callback, resolvingAgainstBaseURL: false)?.queryItems,
                        items.first(where: { $0.name == "state" })?.value == state,
                        let code = items.first(where: { $0.name == "code" })?.value
                    else {
                        continuation.resume(throwing: AuthError.message("The sign-in response was incomplete. Try again."))
                        return
                    }
                    do {
                        let response = try await APIClient.exchangeHandoff(code: code, verifier: verifier)
                        continuation.resume(returning: response.token)
                    } catch {
                        continuation.resume(throwing: error)
                    }
                }
            }
            session.presentationContextProvider = self
            session.prefersEphemeralWebBrowserSession = false
            self.session = session
            if !session.start() {
                continuation.resume(throwing: AuthError.message("Could not open the sign-in page."))
            }
        }
    }

    nonisolated func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor {
        NSApp.keyWindow ?? NSApp.windows.first ?? NSWindow()
    }

    private static func randomURLSafe(bytes count: Int) -> String {
        var bytes = [UInt8](repeating: 0, count: count)
        _ = SecRandomCopyBytes(kSecRandomDefault, count, &bytes)
        return base64url(Data(bytes))
    }

    private static func base64url(_ data: Data) -> String {
        data.base64EncodedString()
            .replacingOccurrences(of: "+", with: "-")
            .replacingOccurrences(of: "/", with: "_")
            .replacingOccurrences(of: "=", with: "")
    }
}

enum AuthError: LocalizedError {
    case message(String)

    var errorDescription: String? {
        switch self {
        case .message(let message): message
        }
    }
}
