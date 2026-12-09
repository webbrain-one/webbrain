import Foundation

// WebBrain runs inside Safari. The containing app has no native messaging commands.
final class SafariWebExtensionHandler: NSObject, NSExtensionRequestHandling {
    func beginRequest(with context: NSExtensionContext) {
        context.completeRequest(returningItems: [])
    }
}
