# Companion desktop control on macOS

Use the Companion voice shortcut with the first window in front. For a direct desktop request, start with “Desktop” or “Masaüstü”.

## Insert dictated text

In Notes, TextEdit or another native editor, place the cursor without selecting text. Say “Desktop, type hello” or “Masaüstü, merhaba yaz”. Release the shortcut to insert one line (up to 280 characters). Press Escape during recording to cancel. The command never presses Return.

Companion checks the focused control and caret at key-down. An installed app can support direct typing through a native, writable `AXTextField` or `AXTextArea` with a single visible caret. A slow or failed capture stops insertion for that gesture. The deadline for direct insertion is 10 seconds after key-up.

Notes can reuse its editor. Companion also pins the single selected row in the Notes list and checks it again before writing. A different note cancels insertion. In layouts without a verifiable note row, check the target and text, then choose **Insert** or **×**.

Only the native shortcut can call `desktop.Dictate` from the original local transcript. It requires Accessibility and rechecks the app, window, control, bounds, cursor, visible range and character count before setting `AXSelectedText` once. Protected targets, embedded web areas, selections and failed checks stop the command locally. There is no screenshot, command model request or fallback to vision.

## Point to native controls in Live Voice

During a Live Voice session on macOS, bring a standard application window to the front. Companion needs Accessibility permission for this feature. The local control lookup does not require screen recording.

- Hold **Option** over a control for about 300 ms. A numbered marker appears beside the pointer. Release Option. Hold **Option + Shift** over another control to add it. You can select up to six controls in one window.
- Hold **Option** again over a selected control or empty space to clear the selection. Repeat **Option + Shift** on an item to remove just that item. The remaining markers are renumbered.
- Try “click the second one”, “press both”, “check these”, “focus this”, or “scroll down here”. The last command requires an accessible vertical scroll bar. Turkish examples include “ikincisine tıkla” and “burada aşağı kaydır”.
- With no selection, try “click Save”, “check Sound and Alerts”, or “click A then press B”. Companion looks for exact, unique control names in the front window. Each control must already be visible and accessible. Use a separate command for controls that will only appear after a previous action.

The order belongs to the selection when you queued the command. A later selection cannot redirect a queued job. Changing the window, moving a target or changing its checkbox state can invalidate a command. Points expire after two minutes and are invalid after the session ends.

Review the transcript, application, window and list of operations before choosing **Allow once**. Up to six focus, selection, checkbox and scroll operations can share an ordered review. Each ordinary button press gets a separate confirmation. Companion rechecks each native control immediately before dispatch. A cancellation, changed target or error stops the remaining steps. Check the app for any changes from earlier steps before trying again.

Pointing only reads modifier flags and mouse position for selection. Companion uses Accessibility to inspect native controls after a dwell, while marks are visible or when resolving a named command. Labels stay in the local session and are never submitted to a model. The local executor does not capture the screen. The speech and conversation providers you chose for Live Voice still apply. Unsupported pointed commands stop. Unpointed requests that need visual reasoning or a single unmatched named control may use the separate image review below.

## Work with a window

Other tasks such as “Desktop, summarize this window” use vision. A natural-language command can also reach this workflow after [text classification](../../README.md#natural-voice-requests).

1. WebBrain Compass is selected by default. You can change it in **Offline dictation → Command models**. The available alternatives can include text-only models. Choose a local vision model if the task and screenshots must stay on the Mac.
2. macOS 14 or newer needs Accessibility and Screen & System Audio Recording permissions for WebBrain Companion. After granting them in System Settings, restart Companion if requested and repeat the command.
3. Review the transcript, model and image beside the pointer before choosing **Send once**. The selected provider gets the task, the approved image, its app identifier and a history of actions, which may include inserted text and notes. **Switch window** skips sending this image and opens the local picker. The provider can be a remote subscription with its own retention and charging policies, even if speech recognition runs locally. Choose **×** if the window contains secrets or anything you do not intend to share.
4. Check the marked target and exact action. **Allow once** applies one operation. Each subsequent image needs its own approval. Scrolls on verified scroll bars can run immediately. **×** or **Escape** cancels a pending model request, but cannot undo approved actions or take back an image already sent.
5. A unique open window can receive focus automatically. Use the local picker for ambiguous targets, manual switches, a proposed launch or a note. A note can carry up to 280 characters into the next step. Check the path before approving a launch. Every new window gets its own preview.
6. Check the result in the app. A model reporting completion does not establish that the operation succeeded.

## Scope and safeguards

The picker discovers standard accessible windows and regular apps installed in /Applications, /System/Applications or ~/Applications, plus Finder. App and window lists stay on this Mac. Apps can be excluded when their installation or identity cannot be verified. Filters also exclude known password managers, terminals, development tools, installers, system settings and other protected targets. For web page interactions, use the WebBrain extension. Vision control requires macOS 14 or later.

Vision requests call `desktop.Run` from a worker goroutine. The authenticated Companion panel manages the Live Voice queue. It cannot grant native action or screenshot approvals. Approvals use a single nonactivating AppKit panel near the pointer. Built-in Compass sends structured requests directly to https://api.webbrain.one/v1/voice/commands using the device identity and weekly quota. Other models use the running Companion proxy on 127.0.0.1. HTTP redirects and environment proxies are disabled. It does not write screenshots or prompts to disk. Captures are single-window JPEG images, up to 1,400 pixels on the longest side. The extra capture used to verify an approved action stays in memory on the Mac.

The model proposes one action at a time against an untrusted screenshot. Accessibility resolves the proposed coordinates to a specific window and control. Press, focus, select, insert a single line and scroll are supported when the app exposes the relevant Accessibility operations. A canvas, an unavailable scrollbar, a moved window or a new dialog can stop a run. There is no shell, arbitrary key sequence, clipboard paste, generic coordinate click or automatic replay of a failed dispatch. The engine stops after at most 16 rounds or five minutes. It does not attempt to bypass secure input.

Secure input, role checks and common secret patterns limit exposure but cannot recognize arbitrary private text or every dangerous button. Inspect the preview and recipient before approving. A click may submit a form, send mail, or delete data. Vision actions that press a button, select an item, focus a field or insert text always require approval.

## Validation

Run from `apps/webbrain-systray`:

```sh
CGO_ENABLED=0 go test ./internal/desktop
CGO_ENABLED=0 go vet ./internal/desktop
go test -race ./internal/desktop
```

The tests use synthetic JPEGs, control snapshots, simulated approvals and a loopback test server. The macOS binding check loads the system frameworks and checks a synthetic callback and frame geometry. It never opens a window, captures the screen or dispatches input.

To check local dictation, open a new TextEdit document. Say “Desktop, type hello”. Press Escape while speaking and check that the document stays empty. Repeat and release the keys. Verify a single insertion without a confirmation dialog or newline. Repeat with text selected, with the cursor moved during speech and with the window moved during transcription. Verify that none of these attempts change the document or start a vision task.

Repeat in a writable single-line field and the Notes list view. Change notes while dictating between two notes with the same title, length and caret offset. Check that neither note changes. Verify that password fields receive no text.

For a vision smoke test in an isolated session, use a new TextEdit document and a vision-capable model. Say “Desktop, add a greeting to this document”. First cancel the preview. Repeat and decline the insertion. Repeat, move the window before approving, and check that the operation aborts. Finally approve insertion and verify the new text, then stop and confirm the next capture is not shared. In Calculator, try two button presses and stop after one. From a terminal window, check that the picker appears before any capture. Choose a blank document. Switch to a second document in the same app and then to Calculator. Decline the new preview each time and check that it stays local.

To check Live Voice pointing manually, use a test window with two harmless native checkboxes. Select both with Option and Option + Shift. Say “check these”, verify the ordered list and cancel. Neither control should change. Repeat, move the window before confirming, and verify that the batch stops. With the window steady, confirm and check both results. Move to a different app and verify that the markers disappear. End the session and check that holding Option no longer shows markers.
