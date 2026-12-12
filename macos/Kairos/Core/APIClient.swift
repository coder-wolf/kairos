import Foundation

struct APIClient {
    static let productionBaseURL = URL(string: "https://kairos-app.live")!

    static var appBaseURL: URL {
        #if DEBUG
        if let stored = UserDefaults.standard.string(forKey: "apiBaseURL"), let url = URL(string: stored) {
            return url
        }
        #endif
        return productionBaseURL
    }

    let baseURL: URL
    let token: String?

    init(token: String? = nil, baseURL: URL? = nil) {
        self.baseURL = baseURL ?? Self.appBaseURL
        self.token = token
    }

    private var decoder: JSONDecoder {
        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .custom { decoder in
            let container = try decoder.singleValueContainer()
            let raw = try container.decode(String.self)
            if let date = Self.fractional.date(from: raw) ?? Self.plain.date(from: raw) {
                return date
            }
            throw DecodingError.dataCorruptedError(in: container, debugDescription: "Invalid date: \(raw)")
        }
        return decoder
    }

    private static let fractional: ISO8601DateFormatter = {
        let formatter = ISO8601DateFormatter()
        formatter.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        return formatter
    }()

    private static let plain: ISO8601DateFormatter = {
        let formatter = ISO8601DateFormatter()
        formatter.formatOptions = [.withInternetDateTime]
        return formatter
    }()

    func get<T: Decodable>(_ path: String, query: [URLQueryItem] = []) async throws -> T {
        try await request("GET", path, query: query, json: nil)
    }

    func post<T: Decodable>(_ path: String, json: [String: Any]? = nil) async throws -> T {
        try await request("POST", path, query: [], json: json)
    }

    func patch<T: Decodable>(_ path: String, json: [String: Any]) async throws -> T {
        try await request("PATCH", path, query: [], json: json)
    }

    func delete<T: Decodable>(_ path: String) async throws -> T {
        try await request("DELETE", path, query: [], json: nil)
    }

    private func request<T: Decodable>(
        _ method: String,
        _ path: String,
        query: [URLQueryItem],
        json: [String: Any]?
    ) async throws -> T {
        var components = URLComponents(url: baseURL.appending(path: "api/desktop/v1/\(path)"), resolvingAgainstBaseURL: false)
        if !query.isEmpty { components?.queryItems = query }
        guard let url = components?.url else { throw APIError(message: "Invalid request URL.") }

        var request = URLRequest(url: url)
        request.httpMethod = method
        request.setValue("application/json", forHTTPHeaderField: "Accept")
        request.timeoutInterval = 20
        if let token, !token.isEmpty {
            request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        }
        if let json {
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
            request.httpBody = try JSONSerialization.data(withJSONObject: json)
        }

        let (data, response) = try await URLSession.shared.data(for: request)
        guard let http = response as? HTTPURLResponse else {
            throw APIError(message: "No response from Kairos.")
        }
        guard (200..<300).contains(http.statusCode) else {
            let body = (try? decoder.decode(APIErrorBody.self, from: data))?.error
            throw APIError(message: body ?? "Kairos returned \(http.statusCode).", status: http.statusCode)
        }
        if T.self == SimpleOK.self, data.isEmpty {
            return SimpleOK(ok: true) as! T
        }
        return try decoder.decode(T.self, from: data)
    }

    static func exchangeHandoff(code: String, verifier: String) async throws -> ExchangeResponse {
        var request = URLRequest(url: appBaseURL.appending(path: "api/desktop/v1/handoff/exchange"))
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = try JSONSerialization.data(withJSONObject: ["code": code, "verifier": verifier])
        let (data, response) = try await URLSession.shared.data(for: request)
        guard let http = response as? HTTPURLResponse, (200..<300).contains(http.statusCode) else {
            let message = (try? JSONDecoder().decode(APIErrorBody.self, from: data))?.error
            throw APIError(message: message ?? "Could not connect this Mac.")
        }
        let decoder = JSONDecoder()
        return try decoder.decode(ExchangeResponse.self, from: data)
    }
}

struct APIError: LocalizedError {
    let message: String
    var status: Int?

    var errorDescription: String? { message }
}
