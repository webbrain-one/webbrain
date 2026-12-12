import AppKit
import WebKit

@available(macOS 15.4, *)
@MainActor
private final class FixtureTab: NSObject, WKWebExtensionTab {
    let view: WKWebView
    weak var owner: FixtureWindow?

    init(controller: WKWebExtensionController, dataStore: WKWebsiteDataStore) {
        let configuration = WKWebViewConfiguration()
        configuration.webExtensionController = controller
        configuration.websiteDataStore = dataStore
        view = WKWebView(frame: CGRect(x: 0, y: 0, width: 800, height: 600), configuration: configuration)
    }

    func webView(for context: WKWebExtensionContext) -> WKWebView? { view }
    func window(for context: WKWebExtensionContext) -> (any WKWebExtensionWindow)? { owner }
}

@available(macOS 15.4, *)
@MainActor
private final class FixtureWindow: NSObject, WKWebExtensionWindow, WKWebExtensionControllerDelegate {
    let tab: FixtureTab

    init(tab: FixtureTab) {
        self.tab = tab
        super.init()
        tab.owner = self
    }

    func tabs(for context: WKWebExtensionContext) -> [any WKWebExtensionTab] { [tab] }
    func activeTab(for context: WKWebExtensionContext) -> (any WKWebExtensionTab)? { tab }
    func webExtensionController(_ controller: WKWebExtensionController, openWindowsFor context: WKWebExtensionContext) -> [any WKWebExtensionWindow] { [self] }
    func webExtensionController(_ controller: WKWebExtensionController, focusedWindowFor context: WKWebExtensionContext) -> (any WKWebExtensionWindow)? { self }
}

private struct SmokeFailure: LocalizedError {
    let reason: String
    var errorDescription: String? { reason }
}

@main
private struct WebKitSmoke {
    @MainActor
    static func main() async {
        guard #available(macOS 15.4, *) else {
            fputs("WKWebExtension requires macOS 15.4 or later.\n", stderr)
            exit(1)
        }
        // A stalled WebContent process must fail CI even if the main run loop stalls.
        alarm(90)
        do {
            try await run()
        } catch {
            fputs("WebKit smoke failed: \(error.localizedDescription)\n", stderr)
            exit(1)
        }
    }

    @available(macOS 15.4, *)
    @MainActor
    private static func savePopup(_ popup: WKWebView, to url: URL) async throws {
        // Safari sizes the popover from its document. The test host has no toolbar to lay it out.
        guard let size = try await popup.evaluateJavaScript("({width: document.documentElement.offsetWidth, height: document.documentElement.offsetHeight})") as? [String: Double],
              let width = size["width"], let height = size["height"], width > 0, height > 0 else {
            throw SmokeFailure(reason: "Popup has no measurable bounds")
        }
        popup.setFrameSize(NSSize(width: width, height: height))
        let config = WKSnapshotConfiguration()
        config.afterScreenUpdates = true
        config.snapshotWidth = NSNumber(value: width * 2)
        let snapshot = try await popup.takeSnapshot(configuration: config)
        guard let image = snapshot.cgImage(forProposedRect: nil, context: nil, hints: nil),
              let canvas = CGContext(data: nil, width: 1440, height: 900, bitsPerComponent: 8,
                                     bytesPerRow: 0, space: CGColorSpace(name: CGColorSpace.sRGB)!,
                                     bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue) else {
            throw SmokeFailure(reason: "Could not render the popup")
        }
        canvas.setFillColor(red: 0.95, green: 0.95, blue: 0.96, alpha: 1)
        canvas.fill(CGRect(x: 0, y: 0, width: canvas.width, height: canvas.height))
        let scale = min(1320 / CGFloat(image.width), 800 / CGFloat(image.height))
        let target = CGSize(width: CGFloat(image.width) * scale, height: CGFloat(image.height) * scale)
        canvas.interpolationQuality = .high
        canvas.draw(image, in: CGRect(x: (1440 - target.width) / 2, y: (900 - target.height) / 2,
                                      width: target.width, height: target.height))
        guard let composed = canvas.makeImage(), let png = NSBitmapImageRep(cgImage: composed).representation(using: .png, properties: [:]) else {
            throw SmokeFailure(reason: "Could not encode PNG")
        }
        try png.write(to: url, options: .atomic)
    }

    @available(macOS 15.4, *)
    @MainActor
    private static func run() async throws {
        // WKWebExtensionContext accepts custom base URLs only after registration.
        WKWebExtension.MatchPattern.registerCustomURLScheme("safari-web-extension")
        let resources = URL(fileURLWithPath: CommandLine.arguments[1], isDirectory: true)
        let ext = try await WKWebExtension(resourceBaseURL: resources)
        guard ext.hasBackgroundContent, ext.hasInjectedContent, ext.errors.isEmpty else {
            throw SmokeFailure(reason: "Invalid extension manifest: \(ext.errors)")
        }
        print("WebKit parsed \(ext.displayName ?? "extension") \(ext.version ?? "")")
        if CommandLine.arguments.dropFirst(2).first == "--manifest-only" { return }
        _ = NSApplication.shared
        let configuration = WKWebExtensionController.Configuration.nonPersistent()
        let dataStore = WKWebsiteDataStore.nonPersistent()
        configuration.defaultWebsiteDataStore = dataStore
        let viewConfiguration = WKWebViewConfiguration()
        viewConfiguration.websiteDataStore = dataStore
        configuration.webViewConfiguration = viewConfiguration
        let controller = WKWebExtensionController(configuration: configuration)
        let tab = FixtureTab(controller: controller, dataStore: dataStore)
        let window = FixtureWindow(tab: tab)
        controller.delegate = window
        defer { withExtendedLifetime(window) {} }

        let context = WKWebExtensionContext(for: ext)
        // The generic WebKit host defaults to webkit-extension:. Exercise the same UI as Safari.
        context.baseURL = URL(string: "safari-web-extension://\(UUID().uuidString)/")!
        context.hasAccessToPrivateData = true
        for permission in ext.requestedPermissions {
            context.setPermissionStatus(.grantedExplicitly, for: permission)
        }
        let fixture = URL(string: "https://webbrain-smoke.example/fixture")!
        context.setPermissionStatus(.grantedExplicitly, for: fixture)
        try controller.load(context)
        defer { try? controller.unload(context) }
        try await context.loadBackgroundContent()
        tab.view.loadSimulatedRequest(URLRequest(url: fixture), responseHTML: "<!doctype html><title>WebBrain Safari fixture</title><main>Fixture page</main>")
        guard let popup = context.action(for: tab)?.popupWebView else {
            throw SmokeFailure(reason: "Toolbar action has no popup")
        }

        // Content scripts run at document_idle and the popup registers its listeners asynchronously.
        let deadline = Date().addingTimeInterval(30)
        var lastError = "Popup did not load"
        repeat {
            do {
                let result = try await popup.callAsyncJavaScript("""
                    const [tab] = await browser.tabs.query({active: true, currentWindow: true});
                    if (!tab) throw new Error('Missing fixture tab');
                    const chat = await browser.runtime.sendMessage({target: 'background', action: 'load_tab_chat', tabId: tab.id});
                    if (!chat?.ok) throw new Error('Background failed: ' + JSON.stringify(chat));
                    const page = await browser.tabs.sendMessage(tab.id, {target: 'content', action: 'get_page_info'});
                    if (page?.title !== 'WebBrain Safari fixture') throw new Error('Content script failed: ' + JSON.stringify(page));
                    const summary = document.querySelector('#onboarding [data-i18n="safari.capabilities"]');
                    return document.title === 'WebBrain' && !!summary?.textContent.trim()
                        && !document.getElementById('ob-newtab-firefox-note')
                        && document.getElementById('ob-selection-checkbox')?.checked === false;
                    """, arguments: [:], in: nil, contentWorld: .page)
                if result as? Bool == true {
                    guard context.errors.isEmpty else { throw SmokeFailure(reason: "\(context.errors)") }
                    if let path = ProcessInfo.processInfo.environment["WEBBRAIN_SMOKE_SCREENSHOT"] {
                        try await savePopup(popup, to: URL(fileURLWithPath: path))
                    }
                    print("WebKit loaded the toolbar, exchanged a background message and read the permitted fixture.")
                    return
                }
                lastError = "Popup did not initialize the onboarding UI"
            } catch {
                lastError = error.localizedDescription
            }
            try await Task.sleep(nanoseconds: 250_000_000)
        } while Date() < deadline
        throw SmokeFailure(reason: "\(lastError). Extension context errors: \(context.errors)")
    }
}
