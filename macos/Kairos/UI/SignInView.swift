import SwiftUI

struct SignInView: View {
    @EnvironmentObject private var app: AppModel

    var body: some View {
        HStack(spacing: 0) {
            brandPanel
                .frame(width: 356)
            formPanel
                .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Theme.bg)
    }

    private var brandPanel: some View {
        ZStack(alignment: .topLeading) {
            LinearGradient(
                colors: [Color(hex: 0x1A161B), Color(hex: 0x0E0D10)],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
            RadialGradient(
                colors: [Theme.accent.opacity(0.3), .clear],
                center: .topLeading,
                startRadius: 10,
                endRadius: 380
            )

            VStack(alignment: .leading, spacing: 0) {
                HStack(spacing: 9) {
                    BrandMark(size: 27)
                    Text("kairos")
                        .font(.system(size: 18, weight: .heavy))
                        .tracking(-0.5)
                        .foregroundStyle(.white)
                }

                Spacer()

                Text("TIME, WITHOUT\nTHE NOISE.")
                    .font(.system(size: 12, weight: .bold))
                    .tracking(2.2)
                    .foregroundStyle(Theme.accentBright)
                    .padding(.bottom, 14)

                Text("A quiet timer for\nthe work that matters.")
                    .font(.system(size: 34, weight: .bold))
                    .tracking(-1.2)
                    .lineSpacing(2)
                    .foregroundStyle(.white)

                Text("Start from the menu bar, build focus with Pomodoro, and keep the day in view — without another tab.")
                    .font(.system(size: 12.5))
                    .lineSpacing(3)
                    .foregroundStyle(.white.opacity(0.54))
                    .padding(.top, 14)
                    .frame(maxWidth: 268, alignment: .leading)

                Spacer()

                VStack(alignment: .leading, spacing: 11) {
                    feature(icon: "menubar.rectangle", text: "Menu bar first")
                    feature(icon: "timer", text: "Pomodoro built in")
                    feature(icon: "lock.shield", text: "Private by design")
                }

                Text("Kairos for macOS · v1.0")
                    .font(.system(size: 9.5, weight: .medium))
                    .foregroundStyle(.white.opacity(0.28))
                    .padding(.top, 26)
            }
            .padding(34)
        }
        .clipped()
    }

    private var formPanel: some View {
        VStack(alignment: .leading, spacing: 0) {
            Spacer()

            Text("Connect this Mac")
                .font(.system(size: 27, weight: .bold))
                .tracking(-0.7)
                .foregroundStyle(Theme.text)

            Text("Kairos opens your browser once. You approve this Mac, and the app keeps a private device token in its own app storage.")
                .font(.system(size: 12.5))
                .lineSpacing(3)
                .foregroundStyle(Theme.textSecondary)
                .padding(.top, 9)
                .frame(maxWidth: 330, alignment: .leading)

            VStack(alignment: .leading, spacing: 13) {
                step(number: 1, text: "Sign in to your Kairos account")
                step(number: 2, text: "Approve “Connect this Mac”")
                step(number: 3, text: "Start tracking from the menu bar")
            }
            .padding(.top, 26)

            Button {
                Task { await app.signIn() }
            } label: {
                HStack(spacing: 8) {
                    if app.loading {
                        ProgressView()
                            .controlSize(.small)
                            .tint(.white)
                    } else {
                        Image(systemName: "arrow.up.forward.app")
                            .font(.system(size: 12, weight: .semibold))
                    }
                    Text(app.loading ? "Opening browser…" : "Connect this Mac")
                }
                .frame(maxWidth: .infinity)
            }
            .buttonStyle(PrimaryButtonStyle())
            .disabled(app.loading)
            .padding(.top, 26)
            .frame(maxWidth: 330)

            if let message = app.message {
                HStack(alignment: .top, spacing: 6) {
                    Image(systemName: "exclamationmark.triangle.fill")
                        .font(.system(size: 10))
                    Text(message)
                        .font(.system(size: 11))
                        .fixedSize(horizontal: false, vertical: true)
                }
                .foregroundStyle(Theme.amber)
                .padding(.top, 12)
                .frame(maxWidth: 330, alignment: .leading)
            }

            HStack(spacing: 6) {
                Image(systemName: "lock.fill")
                    .font(.system(size: 8, weight: .bold))
                Text("Your password never touches the app. Revoke this Mac anytime in Settings.")
                    .font(.system(size: 10))
                    .fixedSize(horizontal: false, vertical: true)
            }
            .foregroundStyle(Theme.textFaint)
            .padding(.top, 22)
            .frame(maxWidth: 330, alignment: .leading)

            Spacer()
        }
        .padding(.horizontal, 52)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    }

    private func feature(icon: String, text: String) -> some View {
        HStack(spacing: 9) {
            Image(systemName: icon)
                .font(.system(size: 10.5, weight: .semibold))
                .foregroundStyle(Theme.accentBright)
                .frame(width: 15)
            Text(text)
                .font(.system(size: 11.5, weight: .medium))
                .foregroundStyle(.white.opacity(0.62))
        }
    }

    private func step(number: Int, text: String) -> some View {
        HStack(spacing: 10) {
            Text("\(number)")
                .font(.system(size: 9, weight: .bold, design: .rounded))
                .foregroundStyle(Theme.textSecondary)
                .frame(width: 20, height: 20)
                .background(Theme.surfaceAlt, in: Circle())
                .overlay(Circle().strokeBorder(Theme.line, lineWidth: 1))
            Text(text)
                .font(.system(size: 12, weight: .medium))
                .foregroundStyle(Theme.textSecondary)
        }
    }
}
