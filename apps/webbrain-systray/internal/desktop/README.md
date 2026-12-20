# Companion desktop control on macOS

Use the Companion voice shortcut while the window you want to control is in front. Start the request with “Desktop” or “Masaüstü”. Try “Desktop, type hello in this document” in a blank TextEdit window.

1. Check the recognized task and select a model that accepts images from your connected Companion models. The list comes from the local proxy and may include text-only models. Choose a local vision model if the task and screenshots must stay on the Mac.
2. Choose **Preview window**. macOS 14 or newer needs Accessibility and Screen & System Audio Recording permissions for WebBrain Companion. After granting them in System Settings, restart Companion if requested and repeat the command.
3. Review the image before choosing **Send once**. The selected provider gets the task, the approved image and a short history of dispatched actions, which may include inserted text. The provider can be a remote subscription with its own retention and charging policies, even if speech recognition runs locally. Choose **Stop** if the window contains secrets or anything you do not intend to share.
4. Check the marked target and exact action. **Allow once** applies one operation. Each subsequent image and action needs its own approval. **Stop** also cancels a pending model request, but cannot undo approved actions or take back an image already sent.
5. Check the result in the app. A model reporting completion does not establish that the operation succeeded.

## Scope and safeguards

This version works in one focused window of Finder, TextEdit, Notes, Mail, Stickies, Preview, Calendar, Maps, Reminders, Calculator, Music, Pages, Numbers or Keynote installed in their standard locations. Keep using the WebBrain extension for browser tasks. macOS 12–13 and other operating systems return an unsupported-platform error without requesting any permissions.

The local shortcut calls `desktop.Run` from a worker goroutine. There is no web endpoint for running desktop tasks. The model picker and approvals are native AppKit controls. The engine contacts only the running Companion proxy on 127.0.0.1, with HTTP redirects and environment proxies disabled. It does not write screenshots or prompts to disk. Captures are single-window JPEG images, up to 1,400 pixels on the longest side. The extra capture used to verify an approved action stays in memory on the Mac.

The model proposes one action at a time against an untrusted screenshot. Accessibility resolves the proposed coordinates to a specific window and control. Press, focus, select, insert a single line and scroll are supported when the app exposes the relevant Accessibility operations. A canvas, an unavailable scrollbar, a moved window or a new dialog can stop a run. There is no shell, arbitrary key sequence, clipboard paste, generic coordinate click or automatic replay of a failed dispatch. The engine stops after at most eight rounds or five minutes. It does not attempt to bypass secure input.

Secure input, role checks and common secret patterns limit exposure but cannot recognize arbitrary private text or every dangerous button. Inspect the preview and recipient before approving. A click may submit a form, send mail, or delete data. The user remains the approval authority for every action.

## Validation

Run from `apps/webbrain-systray`:

```sh
CGO_ENABLED=0 go test ./internal/desktop
CGO_ENABLED=0 go vet ./internal/desktop
go test -race ./internal/desktop
```

The tests use synthetic JPEGs and a loopback test server. The macOS binding check loads the system frameworks and checks a synthetic callback and frame geometry. It never opens a window, captures the screen or dispatches input.

For a manual smoke test in an isolated session, use a new TextEdit document and a vision-capable model. First cancel the preview. Repeat and decline the insertion. Repeat, move the window before approving, and check that the operation aborts. Finally approve insertion and verify the new text, then stop and confirm the next capture is not shared. In Calculator, try two button presses and stop after one. In a terminal window, check that the task is refused before capture.
