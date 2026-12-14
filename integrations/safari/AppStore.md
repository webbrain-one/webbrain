# WebBrain for Safari

For localized listing fields, open the [store asset viewer](../../assets/store/WebBrain.html) and select Safari. See [store languages and rebuild instructions](../../assets/store/README.md).

## Proposed Mac App Store description

Open WebBrain from the Safari toolbar to ask questions about a page or give the browser a task. WebBrain is an open-source AI assistant for Mac.

Use Ask to summarize an article or explain selected text. With Act, you can ask WebBrain to follow links, click buttons and fill out forms. It can also read a conversation and send messages through a website where you’re signed in, such as WhatsApp Web or Telegram Web. If you ask WebBrain to continue a conversation, it can send follow-up replies from your account.

Auto chooses a mode for each request. Choose Ask for questions, Act for browser actions or Dev for actions with additional page inspection tools. You can stop a running task from the toolbar popup. You can also save workflows and schedule tasks.

Connect a local model through Ollama or LM Studio, or choose a supported hosted AI provider. WebBrain asks you to approve the AI destination. Depending on the task, that destination may receive prompts, page text, contact names, messages, screenshots, attachments and action results. You can revoke access in WebBrain Settings → Advanced → AI data access.

WebBrain leaves Safari’s start page and new tabs unchanged. You can turn on the floating selection shortcut in WebBrain Settings → General.

## Proposed App Review notes

WebBrain is a macOS Safari extension. You can inspect its interface and disclosures without a WebBrain account or a messaging account.

1. Enable WebBrain in Safari Settings → Extensions. Open https://example.org, grant access to this site and click WebBrain in the toolbar.
2. The first screen describes website messaging. The same information remains available in WebBrain Settings → General. The optional Phonr phone integration has been removed from the Safari package.
3. To run an AI task, choose a model in Settings → Models → LLM. You can use a running local Ollama or LM Studio server with a model loaded. A hosted provider may require an API key. Review the AI destination and data disclosure before granting access.
4. Open the triangle menu beside the prompt to choose a mode. In Ask, try “What is this page for?” In Act, try “Follow the link on this page and tell me the destination title.” Auto chooses a mode per request. Dev adds inspection tools to Act.
5. Messaging uses the website’s own conversation and composer in the user’s signed-in session. WebBrain can read the conversation and send a requested message, including follow-ups if the user asks it to continue the conversation. For an optional test without contacting another person, open Saved Messages in a Telegram Web test account. In Act, request “Send the text ‘Safari review’ to my own Saved Messages in this tab.” Check the destination before approving the action.

## Submission checklist

- Review the “Messaging and Chat” answer under Age Ratings. For this package, select Yes to disclose sending through third-party sites.
- Confirm the screenshots show the current Safari toolbar and mode controls. Verify that the review instructions work with the selected provider and include any necessary test access details in App Store Connect.
- Run `npm run test:build-unpacked`, then build the upload with `npm run build:safari:zip`. Run `sh test/safari/webkit-smoke.sh build/safari` on a Mac with WebKit UI access. Verify Ask, Act, Stop and the self-chat with a test account before submitting a new build.
