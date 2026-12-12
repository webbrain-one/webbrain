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
    @State private var settingsError: String?

    private var extensionIdentifier: String {
        (Bundle.main.bundleIdentifier ?? "one.webbrain.safari") + ".Extension"
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            Image(nsImage: NSApp.applicationIconImage)
                .resizable()
                .frame(width: 72, height: 72)
                .accessibilityHidden(true)
            Text("WebBrain for Safari")
                .font(.largeTitle.bold())
            if isEnabled == true {
                Text("WebBrain is enabled. Open a webpage and choose WebBrain in the Safari toolbar.")
            } else {
                Text("In Safari Settings, enable WebBrain under Extensions. Choose which websites it can access, then open WebBrain from the Safari toolbar.")
            }
            Text("Ask answers questions about a page. Act can click, fill forms and send messages on sites where you’re signed in. Auto can select Act for you.")
            Button("Open Safari Extension Settings") {
                SFSafariApplication.showPreferencesForExtension(withIdentifier: extensionIdentifier) { error in
                    DispatchQueue.main.async {
                        settingsError = error.map { _ in "Open Safari, choose Settings, then select Extensions." }
                    }
                }
            }
            .keyboardShortcut(.defaultAction)
            if let settingsError {
                Text(settingsError).foregroundStyle(.secondary)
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
