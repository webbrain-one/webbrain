import SafariServices
import SwiftUI

@main
struct WebBrainApp: App {
    var body: some Scene {
        Window("WebBrain", id: "setup") {
            ExtensionSettingsView()
        }
        .windowResizability(.contentSize)
    }
}

private struct ExtensionSettingsView: View {
    @Environment(\.scenePhase) private var scenePhase
    @State private var isEnabled: Bool?
    @State private var showSettingsError = false

    private var extensionIdentifier: String {
        (Bundle.main.bundleIdentifier ?? "one.webbrain.safari") + ".Extension"
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            Image(nsImage: NSApp.applicationIconImage)
                .resizable()
                .frame(width: 72, height: 72)
                .accessibilityHidden(true)
            Text("setup.title")
                .font(.largeTitle.bold())
            if isEnabled == true {
                Text("setup.enabled")
            } else {
                Text("setup.instructions")
            }
            Text("setup.actions")
            Button("setup.open") {
                SFSafariApplication.showPreferencesForExtension(withIdentifier: extensionIdentifier) { error in
                    DispatchQueue.main.async {
                        showSettingsError = error != nil
                    }
                }
            }
            .keyboardShortcut(.defaultAction)
            if showSettingsError {
                Text("setup.error").foregroundStyle(.secondary)
            }
        }
        .padding(32)
        .frame(width: 450, alignment: .leading)
        .fixedSize(horizontal: false, vertical: true)
        .onAppear(perform: refreshState)
        .onChange(of: scenePhase) { phase in
            if phase == .active { refreshState() }
        }
    }

    private func refreshState() {
        SFSafariExtensionManager.getStateOfSafariExtension(withIdentifier: extensionIdentifier) { state, _ in
            isEnabled = state?.isEnabled
        }
    }
}
