"use strict";
(() => {
  // The tray opens /companion/#k=<panel key>&view=<view>; keep the key for
  // this window only.
  const hash = new URLSearchParams(location.hash.slice(1));
  let key = hash.get("k") || "";
  try {
    if (key) sessionStorage.setItem("wbc-key", key);
    else key = sessionStorage.getItem("wbc-key") || "";
  } catch (_) {}
  const startView = hash.get("view") || "";
  if (location.hash) history.replaceState(null, "", location.pathname);

  const I18N = {
    en: {
      running: "Running",
      stopped: "Not running",
      reconnecting: "Reconnecting…",
      thisComputer: "This computer",
      otherDevices: "Other devices",
      apiKey: "API key",
      copy: "Copy",
      copied: "Copied",
      show: "Show",
      hide: "Hide",
      noKey: "No API key needed on this computer. If an app asks for one, type anything.",
      firstRun: "In WebBrain, open Providers and choose WebBrain Companion. If the address differs, paste the one shown here. No API key is needed on this computer.",
      gotIt: "Got it",
      networkNote: "Other devices connect with the API key. Anyone on this network who has it can use your subscriptions.",
      noNetworkAddr: "No network address found. Is this computer on a network?",
      subs: "Subscriptions",
      add: "Add",
      addFirst: "Add a subscription",
      emptySubs: "Sign in with Claude, ChatGPT, Google, Grok or Kimi. Each one shows up here with how much of it is left.",
      compass: "WebBrain Compass",
      compassLede: "WebBrain's own cloud model, tracked for this computer.",
      compassLoading: "Reading usage…",
      compassErrorShort: "Usage unavailable",
      compassPlan: "Plan",
      compassUsed: "Used this week",
      compassWeekly: "Weekly allowance",
      compassLeft: "Left",
      compassReset: "Resets",
      compassPromo: "Promotional credit",
      compassRequests: "Requests",
      compassTokens: "Tokens",
      compassSubscribe: "Sign up",
      compassAccount: "Account & billing",
      resetsIn: "Resets in {d}",
      emptyUntil: "Empty until {when}",
      paused: "Paused",
      reading: "Reading usage…",
      noQuotaShort: "Usage not reported",
      noQuota: "This service does not report usage.",
      quotaErrorShort: "Usage unavailable",
      quotaError: "Usage unavailable: {msg}",
      w5h: "5 hours", wday: "Day", wweek: "Week", wmonth: "Month",
      fivehour: "5-hour limit", daily: "Daily limit", weekly: "Weekly limit", monthly: "Monthly limit",
      updated: "Updated {ago}",
      refreshUsage: "Refresh",
      refreshing: "Refreshing…",
      pause: "Pause",
      resume: "Resume",
      pausedNote: "Paused. WebBrain won't use this login until you resume it.",
      remove: "Remove",
      removeConfirm: "Remove {name}? You can sign in again later.",
      keep: "Keep",
      close: "Close",
      models: "Local models",
      d1Name: "d1 decision model",
      compassName: "Compass VLD v6 2B decision model",
      modelShortCompass: "Compass VLD v6 2B",
      modelShortD1: "d1",
      decisionModel: "Model",
      useModel: "Use {name} instead",
      deleteOther: "Delete {name} files ({size})",
      deleteOtherConfirm: "Delete {size} of {name} files?",
      runningAs: "Running as {id}",
      installedSize: "Installed, {size}",
      downloadSize: "{size} download",
      maySlow: "May run slowly on this machine",
      starting: "Loading into memory…",
      stopping: "Stopping…",
      loading: "Loading…",
      dictationTitle: "Windows dictation · Ctrl + Alt + Space",
      dictationHint: "Place the cursor in a text editor such as Notepad. Hold Ctrl + Alt + Space to speak, then release to insert one line. Press Esc to cancel. Recordings stop after 60 seconds.",
      dictationLocal: "Your words go directly into the editor. Voice commands are off.",
      dictationOff: "Shortcut off. Enable it here or from the tray each time Companion starts.",
      dictationStarting: "Enabling shortcut…",
      dictationStop: "Stop dictation",
      voiceModels: "Command models",
      voiceCompass: "WebBrain Compass (default)",
      voiceSharing: "Companion automatically sends unrecognized command text to {name}. Audio stays on your Mac.",
      voiceLocalOnly: "No language model receives unrecognized commands. Audio stays on your Mac.",
      voiceQuota: "WebBrain Compass runs in the cloud and uses your quota.",
      voiceModel: "Language model",
      voiceModelHint: "Interprets commands beyond the built-in shortcuts. Apps can open, tabs can switch and pages can scroll immediately.",
      voiceVision: "Vision model",
      voiceVisionHint: "Desktop tasks need a model that accepts images. You approve every screenshot before sharing it. Scrolling and switching to an open window may happen automatically.",
      voiceProviderHint: "These choices persist across restarts. To disable either model, select Off and save. Other providers may charge for use.",
      voiceUnavailable: "Unavailable",
      voiceSave: "Save choices",
      voiceSaved: "Model choices saved",
      voiceBrowser: "Browser pairing",
      voiceEnable: "Enable until quit",
      voiceDisable: "Stop commands",
      voiceTitle: "Voice commands · ⌃⇧Space",
      voiceOff: "Shortcut off. Enable it here or from the menu bar each time Companion starts.",
      voiceHint: "Hold Control + Shift + Space outside the browser while speaking, then release within 60 seconds. Try “Open Finder”. Start with “Desktop” to review actions in the front window. Inside Chrome, Firefox, or Murshid, the same shortcut yields to WebBrain’s in-page microphone.",
      voicePairHint: "To use “next tab” or “scroll down”, pair one browser. Copy the private key into WebBrain’s Speech settings. Keep WebBrain open with an empty draft to review Ask or Act.",
      voicePair: "Create pairing key",
      voiceUnpair: "Unpair browser",
      voiceCopy: "Copy pairing key",
      voice_recording: "Recording…",
      voice_processing: "Working…",
      voice_ready: "Shortcut enabled",
      voice_starting: "Waiting for microphone access…",
      liveTitle: "Live Voice",
      liveNew: "Experimental",
      liveSetup: "Set up Live Voice",
      liveBack: "Back to speech settings",
      liveMode: "Voice engine",
      liveTiny: "TinyASR + Compass",
      liveMini: "MiniCPM-o · Local server",
      liveTinyHint: "TinyASR downloads the selected language on first use. Audio stays on this Mac. Companion sends unrecognized speech as text and up to three recent exchanges to WebBrain Compass. Replies use your weekly quota. Shortcuts like opening apps can run immediately.",
      liveMiniHint: "Run your own MiniCPM-o 5.5 realtime server on this Mac. Companion sends continuous microphone audio to 127.0.0.1 on the port below. Only use a server you trust. Review and approve each proposed task.",
      livePort: "Server port",
      liveSharing: "Tasks may use your paired browser or desktop. Your existing approvals and model settings apply to commands and window sharing.",
      liveConsent: "I agree to this sharing for this session. The microphone stays on until I end the session, even if I close this panel.",
      liveStart: "Start listening",
      liveShortcut: "Turn off the voice shortcut first.",
      liveCompass: "Save WebBrain Compass as your command language model in speech settings first.",
      liveBusy: "Wait for the current speech task to finish.",
      liveStarting: "Getting ready…",
      liveListening: "Listening",
      livePaused: "Queue paused",
      livePauseHint: "Pause cancels the current task and holds the queue. The microphone stays on.",
      liveApprovalHint: "Approving a task pauses the queue. Return to the target window and choose {resume} on the floating card.",
      liveResume: "Resume",
      liveClear: "Stop and clear",
      liveEnd: "End session",
      liveHeard: "You",
      liveReply: "Companion",
      livePoints: "Selected controls",
      livePointsHint: "Hold Option while hovering over a control. Use Option + Shift to select more.",
      liveRunning: "In progress",
      liveQueue: "Queue",
      liveEmpty: "No tasks waiting",
      liveHint: "Say “pause”, “resume” or “stop”. Try “queue …” to hold a task for review, then “drop 2”, “move 2 first” or “change 2 to …”.",
      liveCards: "For a card, say “Checklist milk and eggs” or “Chart March 2 and April 4”.",
      liveReview: "Needs approval",
      liveApprove: "Approve",
      liveEdit: "Edit",
      liveSave: "Save for review",
      liveFirst: "Move first",
      liveDrop: "Remove",
      speechName: "Offline dictation",
      speechHint: "Speech recognition runs on this computer. Audio stays here.",
      speechEngine: "Dictation engine",
      speechSwitch: "Turn off the shortcut to switch engines, install models or manage files.",
      speechTinyHint: "TinyASR downloads shared files when you enable the shortcut. After recording, it detects the language and downloads the matching pack on first use. The same choice applies in the terminal.",
      speechTinyStart: "Downloads on first use",
      speechTinyCached: "Files cached",
      speechTinyBusy: "Working…",
      speechTinyFailed: "TinyASR could not transcribe. Try again.",
      speechTinyDownload: "TinyASR couldn’t download or verify its files. Check your connection and free space, then try again.",
      speechTinyRemove: "Delete TinyASR files",
      speechTinyConfirm: "Delete all TinyASR files? They’ll download again the next time you use TinyASR.",
      speechWhisper: "Whisper Large V3 Turbo (Q5)",
      speechWhisperHint: "Install this model and whisper.cpp if you choose Whisper here or in WebBrain’s browser settings.",
      speechWhisperRemove: "Delete Whisper files",
      speechMac: "Apple Silicon requires macOS 13.3 or later. Intel Macs need whisper-cpp from Homebrew.",
      speechRemove: "Delete the downloaded speech model and runtime?",
      speechWarm: "Preparing Whisper…",
      speechCuda: "NVIDIA GPU acceleration",
      speechCudaOffer: "CUDA support is optional ({size} download). Whisper can still run on the CPU.",
      speechCudaInstall: "Install CUDA support",
      speechCudaInstalling: "Installing CUDA support…",
      speechCudaInstalled: "CUDA support is installed. If the GPU is unavailable, Whisper runs on the CPU.",
      speechCudaRemove: "Remove CUDA support",
      speechCudaConfirm: "Remove only CUDA support? Whisper will stay installed and run on the CPU.",
      speechRemoveAll: "Delete the speech model, runtime and CUDA support?",
      ready: "Ready",
      readyServed: "Ready, {n} decisions served",
      notSupported: "Not available for this platform yet",
      install: "Install",
      cancel: "Cancel",
      start: "Start",
      stop: "Stop",
      load: "Load",
      unload: "Unload",
      retry: "Try again",
      showLog: "Show log",
      ofSize: "{done} of {total}",
      eta: "{left} left",
      localLede: "Runs on this machine and appears to WebBrain as {id}.",
      thisMachine: "This machine",
      format: "Format",
      runtime: "Runtime",
      vision: "Images",
      context: "Context",
      onDisk: "On disk",
      download: "Download",
      visionGpu: "On",
      visionCpu: "On, CPU",
      visionOff: "Off",
      visionBuiltin: "On",
      whyBuiltin: "The MLX pack includes its vision tower.",
      whyGpu: "{need} of {budget} GPU memory leaves room for the projector.",
      whyCpu: "GPU memory is tight, so images are encoded on the CPU.",
      whyOff: "Not enough memory left for the vision projector.",
      whyForced: "Set by you below.",
      tokens: "{n} tokens",
      layers: "{n} of 64 layers on the GPU",
      warnFit: "Needs about {need}; this machine offers {budget}. It may run slowly or not at all.",
      warnPartial: "Only {n} of 64 layers fit in GPU memory; the rest run on the CPU and will be slower.",
      warnCpu: "No supported GPU was found, so it runs on the CPU. Expect a few tokens per second.",
      warnMlx: "MLX needs a Mac with Apple Silicon.",
       formatGGUF: "GGUF", formatMLX: "MLX",
       ggufNote: "llama.cpp (PrismML build), PTQ1_0 with Q8_0 vision projector",
       mlxNote: "MLX 2-bit pack with mlx-vlm",
       engine: "Model",
       engineBonsai: "Bonsai 2.5 27B", engineLingLoop: "LingLoop 8B",
       quant: "Checkpoint",
       quantAuto: "Auto", quantQ4: "Q4_K_M", quantIQ3: "IQ3_M",
       bonsaiNote: "PrismML's Ternary Bonsai 2.5 27B: 27B parameters in 5.99 GB, with image input.",
       lingloopNote: "WebBrain LingLoop 8B: a looped hybrid MoE whose llama.cpp server is built from source on install.",
       warnBuild: "Building the LingLoop server needs cmake, git and a C++ toolchain on this machine.",
       options: "Options",
      auto: "Auto", gpu: "GPU", cpu: "CPU", off: "Off",
      startWith: "Start with the companion",
      removeFiles: "Delete downloaded files",
      removeFilesConfirm: "Delete {size} of model files?",
      delete: "Delete",
      decisionLede: "WebBrain's decision model answers yes/no, choice and score questions about a page, here instead of in the browser.",
      endpoint: "Endpoint",
      served: "Served",
      servedValue: "{n} decisions, last in {ms} ms",
      license: "License",
      test: "Run a test decision",
      testing: "Deciding…",
      testResult: "Answer {choice} with {p}% confidence in {ms} ms.",
      settings: "Settings",
      advanced: "Advanced",
      installHermes: "Install Hermes…",
      installHermesHint: "Follow the installation guide to see your local Hermes agents in the tray menu.",
      showAllUsage: "Show all model usage on the main panel",
      startLogin: "Start at login",
      language: "Language",
      ideTitle: "Developer IDE",
      ideEnable: "Enable Pi Web",
      ideSetup: "Installs Pi Web for your account (about 600 MB) and adds it to the tray menu. Companion downloads a private copy of Node.js and npm if needed.",
      ideModels: "Models sync automatically under the WebBrain Companion provider. New chats use Compass by default when available.",
      ideAccess: "A separate profile keeps your personal Pi settings and sessions unchanged. The agent can read and edit files and run commands. Other apps on this computer can reach Pi Web while it runs.",
      ideTray: "Open Developer IDE from the tray menu. Turning it off keeps Pi Web installed and preserves its profile and sessions.",
      ideStarting: "Starting Pi Web…",
      ideOpen: "Open in browser",
      ideError: "Pi Web is unavailable.",
      compassServeTitle: "WebBrain Compass",
      compassServe: "Serve WebBrain Compass to apps on this computer",
      compassServeHelp: "Adds compass and compass-max to the local endpoint, so a coding agent can use your weekly allowance. This computer only.",
      compassServePaid: "Serving Compass to other apps requires a paid plan. Free plans include the WebBrain extension and voice commands.",
      compassServeNetwork: "Turn network access off first: Compass is served to this computer only.",
      networkToggle: "Allow other devices on this network",
      networkHelp: "Listens on 0.0.0.0 instead of 127.0.0.1. Other devices connect with the API key; your system may ask you to allow incoming connections.",
      newKey: "Make a new API key",
      newKeyConfirm: "Other devices stop working until they get the new key.",
      connection: "Connection",
      port: "Port",
      apply: "Apply",
      portChanged: "The companion moved to port {port}. Reopen the panel from the tray icon.",
      otherFormats: "Anthropic, Gemini",
      modelsLabel: "Models",
      modelsCount: "{n} available",
      modelsNone: "None yet",
      showList: "Show",
      hideList: "Hide",
      logFile: "Show log file",
      version: "Version {v}",
      updates: "Updates",
      updAuto: "Install updates automatically",
      updAutoHelp: "New versions download in the background and install after 10 minutes without use. The companion then restarts by itself.",
      updCheck: "Check for updates",
      updChecking: "Checking for updates…",
      updCurrent: "You have the newest version.",
      updAvailable: "Version {v} is available.",
      updDownloading: "Downloading version {v}…",
      updReady: "Version {v} is ready to install.",
      updInstalling: "Installing version {v}…",
      updInstall: "Update to {v} now",
      updFailed: "The update didn't finish: {e}",
      updPage: "Download page",
      quit: "Quit WebBrain Companion",
      quitConfirm: "WebBrain loses access to your subscriptions until you open the companion again.",
      trayInstall: "GNOME needs AppIndicator to show the Companion menu. GNOME will ask you to confirm the installation.",
      trayEnable: "AppIndicator is installed but inactive. Enable it to show the Companion menu in GNOME.",
      trayUnzip: "Installation failed. Install the unzip package with your system software manager, then try again.",
      trayManual: "GNOME isn’t showing the tray. Check AppIndicator in Extensions. You can always reopen Companion from your apps.",
      trayExtension: "AppIndicator on GNOME Extensions",
      trayInstallBtn: "Install AppIndicator",
      trayEnableBtn: "Enable AppIndicator",
      trayCheck: "Check again",
      trayWaiting: "Waiting for GNOME…",
      trayReady: "The Companion menu is available.",
      agentTitle: "Create a Hermes agent",
      agentHint: "Uses your current Hermes sign-in. Start with a lowercase letter or number. You can also use - and _.",
      agentName: "Agent name",
      agentCreate: "Create agent",
      agentBusy: "Creating agent…",
      agentFailed: "Couldn’t create this agent. Check the name and your Hermes installation.",
      agentCreated: "Agent created. The tray menu will update automatically.",
      ideLinux: "Open Pi Web from the tray menu. Turning it off keeps Pi Web installed and preserves its profile and sessions.",
      trayHidden: "macOS is hiding the WebBrain Companion icon because the menu bar is full. You can always come back here by opening WebBrain Companion again. To make room, hide menu bar icons you don't use in System Settings, Menu Bar.",
      translocated: "WebBrain Companion is running from a temporary copy that macOS made because the app wasn't moved to Applications. Quit it, move it to your Applications folder and open it from there; starting at login needs that.",
      pickTitle: "Add a subscription",
      pickSub: "You sign in on the provider's own page. The companion stores the login on this computer only.",
      more: "More services",
      browserFlow: "Sign in in your browser",
      deviceFlow: "Enter a code",
      waitTitle: "Finish signing in to {name}",
      waitBrowser: "A sign-in page opened in your browser. Approve access there and this panel updates by itself.",
      waitDevice: "Open the page below and enter this code:",
      openPage: "Open the sign-in page",
      openAgain: "Open the page again",
      copyCode: "Copy code",
      waiting: "Waiting for {name}…",
      noReturn: "The browser shows an error after you approve?",
      pasteHelp: "Copy the full address from the browser's address bar and paste it here.",
      pastePh: "http://localhost:…",
      submit: "Finish sign-in",
      doneTitle: "{name} is connected",
      doneSub: "Its models are now on your endpoint. Usage appears in a moment.",
      done: "Done",
      failTitle: "Sign-in didn't finish",
      tokenMissing: "Open this panel from the WebBrain Companion icon in your menu bar or system tray.",
      ago_now: "just now", ago_m: "{n} min ago", ago_h: "{n} h ago",
      phase_installing: "Installing",
    },
    tr: {
      running: "Çalışıyor",
      stopped: "Çalışmıyor",
      reconnecting: "Yeniden bağlanıyor…",
      thisComputer: "Bu bilgisayar",
      otherDevices: "Diğer cihazlar",
      apiKey: "API anahtarı",
      copy: "Kopyala",
      copied: "Kopyalandı",
      show: "Göster",
      hide: "Gizle",
      noKey: "Bu bilgisayarda API anahtarı gerekmez. Bir uygulama isterse herhangi bir şey yaz.",
      firstRun: "WebBrain’de Sağlayıcılar sayfasını aç ve WebBrain Companion’ı seç. Adres farklıysa burada gösterilen adresi yapıştır. Bu bilgisayarda API anahtarı gerekmez.",
      gotIt: "Tamam",
      networkNote: "Diğer cihazlar API anahtarıyla bağlanır. Bu ağda anahtara sahip olan herkes aboneliklerini kullanabilir.",
      noNetworkAddr: "Ağ adresi bulunamadı. Bu bilgisayar bir ağa bağlı mı?",
      subs: "Abonelikler",
      add: "Ekle",
      addFirst: "Abonelik ekle",
      emptySubs: "Claude, ChatGPT, Google, Grok ya da Kimi ile giriş yap. Her biri burada ne kadarının kaldığıyla görünür.",
      compass: "WebBrain Compass",
      compassLede: "WebBrain'ın kendi bulut modeli, bu bilgisayar için izleniyor.",
      compassLoading: "Kullanım okunuyor…",
      compassErrorShort: "Kullanım okunamadı",
      compassPlan: "Plan",
      compassUsed: "Bu hafta kullanılan",
      compassWeekly: "Haftalık hak",
      compassLeft: "Kalan",
      compassReset: "Sıfırlanma",
      compassPromo: "Tanıtım kredisi",
      compassRequests: "İstek",
      compassTokens: "Token",
      compassSubscribe: "Kaydol",
      compassAccount: "Hesap ve ödeme",
      resetsIn: "{d} sonra sıfırlanır",
      emptyUntil: "{when} tarihine kadar boş",
      paused: "Duraklatıldı",
      reading: "Kullanım okunuyor…",
      noQuotaShort: "Kullanım bildirilmiyor",
      noQuota: "Bu hizmet kullanım bilgisi vermiyor.",
      quotaErrorShort: "Kullanım okunamadı",
      quotaError: "Kullanım okunamadı: {msg}",
      w5h: "5 saat", wday: "Gün", wweek: "Hafta", wmonth: "Ay",
      fivehour: "5 saatlik sınır", daily: "Günlük sınır", weekly: "Haftalık sınır", monthly: "Aylık sınır",
      updated: "{ago} güncellendi",
      refreshUsage: "Yenile",
      refreshing: "Yenileniyor…",
      pause: "Duraklat",
      resume: "Sürdür",
      pausedNote: "Duraklatıldı. Sürdürene kadar WebBrain bu girişi kullanmaz.",
      remove: "Kaldır",
      removeConfirm: "{name} kaldırılsın mı? Daha sonra yeniden giriş yapabilirsin.",
      keep: "Kalsın",
      close: "Kapat",
      models: "Yerel modeller",
      d1Name: "d1 karar modeli",
      compassName: "Compass VLD v6 2B karar modeli",
      modelShortCompass: "Compass VLD v6 2B",
      modelShortD1: "d1",
      decisionModel: "Model",
      useModel: "Bunun yerine {name} kullan",
      deleteOther: "{name} dosyalarını sil ({size})",
      deleteOtherConfirm: "{size} {name} dosyası silinsin mi?",
      runningAs: "{id} olarak çalışıyor",
      installedSize: "Kurulu, {size}",
      downloadSize: "{size} indirme",
      maySlow: "Bu makinede yavaş çalışabilir",
      starting: "Belleğe yükleniyor…",
      stopping: "Durduruluyor…",
      loading: "Yükleniyor…",
      dictationTitle: "Windows’ta dikte · Ctrl + Alt + Boşluk",
      dictationHint: "İmleci Not Defteri gibi bir metin düzenleyicisine yerleştirin. Konuşurken Ctrl + Alt + Boşluk tuşlarını basılı tutun. Tuşları bıraktığınızda metin tek satır olarak eklenir. Esc ile iptal edebilirsiniz. Kayıt 60 saniyede durur.",
      dictationLocal: "Söyledikleriniz doğrudan düzenleyiciye yazılır. Sesli komutlar kapalıdır.",
      dictationOff: "Kısayol kapalı. Companion her başladığında buradan veya sistem tepsisinden açabilirsiniz.",
      dictationStarting: "Kısayol açılıyor…",
      dictationStop: "Dikteyi durdur",
      voiceModels: "Komut modelleri",
      voiceCompass: "WebBrain Compass (varsayılan)",
      voiceSharing: "Companion, tanınmayan komutların metnini otomatik olarak {name} modeline gönderir. Sesiniz Mac’inizde kalır.",
      voiceLocalOnly: "Tanınmayan komutlar hiçbir dil modeline gönderilmez. Sesiniz Mac’inizde kalır.",
      voiceQuota: "WebBrain Compass bulutta çalışır ve kotanızı kullanır.",
      voiceModel: "Dil modeli",
      voiceModelHint: "Yerleşik kısayolların dışındaki komutları yorumlar. Uygulama açma, sekme değiştirme ve sayfayı kaydırma komutları hemen çalışabilir.",
      voiceVision: "Görüntü modeli",
      voiceVisionHint: "Masaüstü görevleri için görüntü kabul eden bir model gerekir. Her ekran görüntüsünü paylaşmadan önce onaylarsınız. Kaydırma ve açık pencereye geçiş otomatik olabilir.",
      voiceProviderHint: "Seçimleriniz yeniden başlattıktan sonra da geçerlidir. Bir modeli devre dışı bırakmak için “Kapalı” seçeneğini kaydedin. Diğer sağlayıcılar kullanım ücreti alabilir.",
      voiceUnavailable: "Kullanılamıyor",
      voiceSave: "Seçimleri kaydet",
      voiceSaved: "Model seçimleri kaydedildi",
      voiceBrowser: "Tarayıcı eşleştirme",
      voiceEnable: "Uygulama kapanana kadar aç",
      voiceDisable: "Komutları durdur",
      voiceTitle: "Sesli komutlar · ⌃⇧Boşluk",
      voiceOff: "Kısayol kapalı. Companion her başladığında buradan veya menü çubuğundan açabilirsiniz.",
      voiceHint: "Tarayıcı dışındayken konuşurken Control + Shift + Boşluk tuşlarını basılı tutun ve 60 saniye içinde bırakın. “Notları aç” diyebilirsiniz. Ön plandaki pencerede işlem yapmak için komuta “Masaüstü” ile başlayın. Chrome, Firefox veya Murshid ön plandayken aynı kısayol otomatik olarak WebBrain sayfa içi mikrofonuna geçer.",
      voicePairHint: "“Sonraki sekme” veya “aşağı kaydır” için bir tarayıcı eşleştirin. Gizli anahtarı WebBrain’in konuşma ayarlarına kopyalayın. Sor veya Yap komutları için WebBrain açık, yazı alanı boş olmalı.",
      voicePair: "Eşleştirme anahtarı oluştur",
      voiceUnpair: "Eşleştirmeyi kaldır",
      voiceCopy: "Anahtarı kopyala",
      voice_recording: "Kaydediliyor…",
      voice_processing: "Çalışıyor…",
      voice_ready: "Kısayol açık",
      voice_starting: "Mikrofon izni bekleniyor…",
      liveTitle: "Canlı Ses",
      liveNew: "Deneysel",
      liveSetup: "Canlı Ses’i ayarla",
      liveBack: "Ses ayarlarına dön",
      liveMode: "Ses motoru",
      liveTiny: "TinyASR + Compass",
      liveMini: "MiniCPM-o · Yerel sunucu",
      liveTinyHint: "TinyASR seçtiğiniz dili ilk kullanımda indirir. Sesiniz bu Mac’te kalır. Companion, tanımadığı konuşmaların metnini ve en fazla son üç soru-cevap çiftini WebBrain Compass’a gönderir. Yanıtlar haftalık kotanızı kullanır. Uygulama açma gibi kısayollar hemen çalışabilir.",
      liveMiniHint: "Kendi MiniCPM-o 5.5 gerçek zamanlı sunucunuzu bu Mac’te çalıştırın. Companion, mikrofon sesini aşağıdaki bağlantı noktasından 127.0.0.1’e sürekli gönderir. Yalnızca güvendiğiniz bir sunucu kullanın. Önerilen her görevi inceleyip onaylayın.",
      livePort: "Sunucu portu",
      liveSharing: "Görevler eşleştirdiğiniz tarayıcıyı veya masaüstünü kullanabilir. Komutlar ve pencere paylaşımı için mevcut onaylarınız ve model ayarlarınız geçerlidir.",
      liveConsent: "Bu oturum için veri paylaşımını kabul ediyorum. Paneli kapatsam bile oturumu bitirene kadar mikrofon açık kalır.",
      liveStart: "Dinlemeyi başlat",
      liveShortcut: "Önce sesli komut kısayolunu kapatın.",
      liveCompass: "Önce ses ayarlarında komutlar için dil modeli olarak WebBrain Compass’ı kaydedin.",
      liveBusy: "Devam eden ses işleminin bitmesini bekleyin.",
      liveStarting: "Hazırlanıyor…",
      liveListening: "Dinliyor",
      livePaused: "Sıra duraklatıldı",
      livePauseHint: "Duraklatma, çalışan görevi iptal eder ve sırayı bekletir. Mikrofon açık kalır.",
      liveApprovalHint: "Görevi onayladığınızda sıra duraklar. Hedef pencereye dönüp yüzen karttaki “{resume}” düğmesine basın.",
      liveResume: "Sürdür",
      liveClear: "Durdur ve temizle",
      liveEnd: "Oturumu bitir",
      liveHeard: "Siz",
      liveReply: "Companion",
      livePoints: "Seçili denetimler",
      livePointsHint: "Option tuşunu basılı tutarak imleci bir denetimin üzerine getirin. Birden çok seçim için Option + Shift kullanın.",
      liveRunning: "Devam ediyor",
      liveQueue: "Görev sırası",
      liveEmpty: "Bekleyen görev yok",
      liveHint: "“Duraklat”, “devam et” veya “dur” deyin. Bir görevi incelemek için “ekle …” deyin. “Sil iki”, “iki öne al” veya “değiştir iki …” komutlarını deneyin.",
      liveCards: "Kart açmak için “liste süt ve yumurta” veya “grafik mart 2 ve nisan 4” deyin.",
      liveReview: "Onay bekliyor",
      liveApprove: "Onayla",
      liveEdit: "Düzenle",
      liveSave: "İncelemek için kaydet",
      liveFirst: "Başa al",
      liveDrop: "Kaldır",
      speechName: "Çevrimdışı dikte",
      speechHint: "Konuşmanız bu bilgisayarda metne çevrilir. Sesiniz cihazınızda kalır.",
      speechEngine: "Dikte motoru",
      speechSwitch: "Motoru değiştirmek, model kurmak veya dosyaları yönetmek için kısayolu kapatın.",
      speechTinyHint: "TinyASR, kısayolu açtığınızda ortak dosyaları indirir. Konuştuğunuz dili algılar ve o dilin paketini ilk kullanımda indirir. Bu seçim terminalde de geçerlidir.",
      speechTinyStart: "İlk kullanımda indirilir",
      speechTinyCached: "Dosyalar cihazda",
      speechTinyBusy: "Çalışıyor…",
      speechTinyFailed: "TinyASR konuşmayı metne çeviremedi. Yeniden deneyin.",
      speechTinyDownload: "TinyASR dosyaları indirilemedi veya doğrulanamadı. Bağlantınızı ve boş disk alanını kontrol edip yeniden deneyin.",
      speechTinyRemove: "TinyASR dosyalarını sil",
      speechTinyConfirm: "Tüm TinyASR dosyaları silinsin mi? TinyASR’ı tekrar kullandığınızda dosyalar yeniden indirilir.",
      speechWhisper: "Whisper Large V3 Turbo (Q5)",
      speechWhisperHint: "Burada veya WebBrain’in tarayıcı ayarlarında Whisper’ı seçerseniz bu modeli ve whisper.cpp’yi kurun.",
      speechWhisperRemove: "Whisper dosyalarını sil",
      speechMac: "Apple Silicon için macOS 13.3 veya üstü gerekir. Intel Mac’lerde Homebrew üzerinden whisper-cpp kurun.",
      speechRemove: "İndirilen ses modeli ve motoru silinsin mi?",
      speechWarm: "Whisper hazırlanıyor…",
      speechCuda: "NVIDIA GPU hızlandırması",
      speechCudaOffer: "İsteğe bağlı CUDA desteği için {size} indirilir. Whisper, CUDA olmadan da CPU’da çalışır.",
      speechCudaInstall: "CUDA desteğini kur",
      speechCudaInstalling: "CUDA desteği kuruluyor…",
      speechCudaInstalled: "CUDA desteği kurulu. GPU kullanılamazsa Whisper işlemcide (CPU) çalışır.",
      speechCudaRemove: "CUDA desteğini kaldır",
      speechCudaConfirm: "Yalnızca CUDA desteği kaldırılsın mı? Whisper kurulu kalır ve işlemcide (CPU) çalışır.",
      speechRemoveAll: "Ses modeli, motoru ve CUDA desteği silinsin mi?",
      ready: "Hazır",
      readyServed: "Hazır, {n} karar verildi",
      notSupported: "Bu platformda henüz yok",
      install: "Kur",
      cancel: "Vazgeç",
      start: "Başlat",
      stop: "Durdur",
      load: "Yükle",
      unload: "Boşalt",
      retry: "Tekrar dene",
      showLog: "Günlüğü göster",
      ofSize: "{total} içinden {done}",
      eta: "{left} kaldı",
      localLede: "Bu makinede çalışır ve WebBrain'e {id} olarak görünür.",
      thisMachine: "Bu makine",
      format: "Biçim",
      runtime: "Çalışma",
      vision: "Görsel",
      context: "Bağlam",
      onDisk: "Diskte",
      download: "İndirme",
      visionGpu: "Açık",
      visionCpu: "Açık, CPU",
      visionOff: "Kapalı",
      visionBuiltin: "Açık",
      whyBuiltin: "MLX paketi görsel kuleyi içeriyor.",
      whyGpu: "{budget} GPU belleğinin {need} kadarı kullanılınca projektöre yer kalıyor.",
      whyCpu: "GPU belleği dar; görseller CPU'da işleniyor.",
      whyOff: "Görsel projektörü için yeterli bellek kalmıyor.",
      whyForced: "Aşağıda sen ayarladın.",
      tokens: "{n} token",
      layers: "64 katmanın {n} tanesi GPU'da",
      warnFit: "Yaklaşık {need} gerekiyor; bu makinede {budget} var. Yavaş çalışabilir ya da hiç çalışmayabilir.",
      warnPartial: "64 katmanın yalnızca {n} tanesi GPU belleğine sığıyor; kalanı CPU'da çalışır ve daha yavaş olur.",
      warnCpu: "Desteklenen bir GPU bulunamadı, CPU'da çalışacak. Saniyede birkaç token bekle.",
      warnMlx: "MLX için Apple Silicon bir Mac gerekir.",
       formatGGUF: "GGUF", formatMLX: "MLX",
       ggufNote: "llama.cpp (PrismML sürümü), PTQ1_0 ve Q8_0 görsel projektör",
       mlxNote: "mlx-vlm ile MLX 2-bit paket",
       engine: "Model",
       engineBonsai: "Bonsai 2.5 27B", engineLingLoop: "LingLoop 8B",
       quant: "Yığın (checkpoint)",
       quantAuto: "Otomatik", quantQ4: "Q4_K_M", quantIQ3: "IQ3_M",
       bonsaiNote: "PrismML'in Ternary Bonsai 2.5 27B modeli: 27B parametre, 5,99 GB, görsel girdiyle.",
       lingloopNote: "WebBrain LingLoop 8B: döngülü hibrit MoE; llama.cpp sunucusu kurulumda kaynaktan derlenir.",
       warnBuild: "LingLoop sunucusunu derlemek bu makinede cmake, git ve bir C++ araç zinciri ister.",
       options: "Seçenekler",
      auto: "Otomatik", gpu: "GPU", cpu: "CPU", off: "Kapalı",
      startWith: "Companion ile birlikte başlat",
      removeFiles: "İndirilen dosyaları sil",
      removeFilesConfirm: "{size} model dosyası silinsin mi?",
      delete: "Sil",
      decisionLede: "WebBrain'in karar modeli sayfa hakkındaki evet/hayır, seçim ve puan sorularını tarayıcı yerine burada yanıtlar.",
      endpoint: "Uç nokta",
      served: "Verilen",
      servedValue: "{n} karar, sonuncusu {ms} ms",
      license: "Lisans",
      test: "Deneme kararı çalıştır",
      testing: "Karar veriliyor…",
      testResult: "Yanıt {choice}, %{p} güvenle, {ms} ms.",
      settings: "Ayarlar",
      advanced: "Gelişmiş",
      installHermes: "Hermes’i kur…",
      installHermesHint: "Yerel botlarınızı menüde görmek için Hermes kurulum kılavuzunu izleyin.",
      showAllUsage: "Ana panelde tüm model kullanımlarını göster",
      startLogin: "Oturum açılınca başlat",
      language: "Dil",
      ideTitle: "Developer IDE",
      ideEnable: "Pi Web’i etkinleştir",
      ideSetup: "Pi Web bu hesaba kurulur (yaklaşık 600 MB) ve sistem tepsisi menüsüne eklenir. Gerekirse Companion kendi Node.js ve npm kopyasını indirir.",
      ideModels: "Modeller WebBrain Companion sağlayıcısı altında otomatik olarak eşitlenir. Compass kullanılabiliyorsa yeni sohbetlerde varsayılan model olur.",
      ideAccess: "Pi Web ayrı bir profil kullanır. Kişisel Pi ayarların ve oturumların değişmez. Ajan dosyaları okuyup düzenleyebilir ve komut çalıştırabilir. Pi Web açıkken bu bilgisayardaki diğer uygulamalar da ona erişebilir.",
      ideTray: "Developer IDE’yi sistem tepsisi menüsünden açabilirsin. Bu ayarı kapattığında Pi Web kurulu kalır, profili ve oturumları korunur.",
      ideStarting: "Pi Web başlatılıyor…",
      ideOpen: "Tarayıcıda aç",
      ideError: "Pi Web kullanılamıyor.",
      compassServeTitle: "WebBrain Compass",
      compassServe: "WebBrain Compass'ı bu bilgisayardaki uygulamalara sun",
      compassServeHelp: "Yerel uç noktaya compass ve compass-max ekler; bir kodlama ajanı haftalık kotanı kullanabilir. Yalnızca bu bilgisayar.",
      compassServePaid: "Compass’ı diğer uygulamalara sunmak için ücretli plan gerekir. WebBrain uzantısı ve sesli komutlar ücretsiz plana dahildir.",
      compassServeNetwork: "Önce ağ erişimini kapat: Compass yalnızca bu bilgisayara sunulur.",
      networkToggle: "Bu ağdaki diğer cihazlara izin ver",
      networkHelp: "127.0.0.1 yerine 0.0.0.0'da dinler. Diğer cihazlar API anahtarıyla bağlanır; sistemin gelen bağlantılara izin vermeni isteyebilir.",
      newKey: "Yeni API anahtarı oluştur",
      newKeyConfirm: "Diğer cihazlar yeni anahtarı alana kadar çalışmaz.",
      connection: "Bağlantı",
      port: "Port",
      apply: "Uygula",
      portChanged: "Companion {port} portuna taşındı. Paneli tepsideki simgeden yeniden aç.",
      otherFormats: "Anthropic, Gemini",
      modelsLabel: "Modeller",
      modelsCount: "{n} kullanılabilir",
      modelsNone: "Henüz yok",
      showList: "Göster",
      hideList: "Gizle",
      logFile: "Günlük dosyasını göster",
      version: "Sürüm {v}",
      updates: "Güncellemeler",
      updAuto: "Güncellemeleri otomatik kur",
      updAutoHelp: "Yeni sürümler arka planda iner ve 10 dakika kullanılmadığında kurulur. Ardından Companion kendiliğinden yeniden başlar.",
      updCheck: "Güncellemeleri denetle",
      updChecking: "Güncellemeler denetleniyor…",
      updCurrent: "En yeni sürümü kullanıyorsun.",
      updAvailable: "{v} sürümü çıktı.",
      updDownloading: "{v} sürümü indiriliyor…",
      updReady: "{v} sürümü kurulmaya hazır.",
      updInstalling: "{v} sürümü kuruluyor…",
      updInstall: "Şimdi {v} sürümüne güncelle",
      updFailed: "Güncelleme tamamlanamadı: {e}",
      updPage: "İndirme sayfası",
      quit: "WebBrain Companion'dan çık",
      quitConfirm: "Yeniden açana kadar WebBrain aboneliklerine erişemez.",
      trayInstall: "GNOME’da Companion menüsünü göstermek için AppIndicator gerekiyor. GNOME kurulumu onaylamanı isteyecek.",
      trayEnable: "AppIndicator kurulu ama kapalı. GNOME’da Companion menüsünü görmek için etkinleştir.",
      trayUnzip: "Kurulum başarısız oldu. Sisteminin paket yöneticisinden unzip paketini kurup tekrar dene.",
      trayManual: "GNOME sistem tepsisini göstermiyor. Uzantılar’da AppIndicator’ı kontrol et. Companion’ı uygulamalardan tekrar açabilirsin.",
      trayExtension: "GNOME Uzantıları’nda AppIndicator",
      trayInstallBtn: "AppIndicator’ı kur",
      trayEnableBtn: "AppIndicator’ı etkinleştir",
      trayCheck: "Tekrar kontrol et",
      trayWaiting: "GNOME bekleniyor…",
      trayReady: "Companion menüsü hazır.",
      agentTitle: "Hermes botu oluştur",
      agentHint: "Mevcut Hermes oturumunu kullanır. Küçük harf veya rakamla başla. - ve _ kullanabilirsin.",
      agentName: "Bot adı",
      agentCreate: "Bot oluştur",
      agentBusy: "Bot oluşturuluyor…",
      agentFailed: "Bot oluşturulamadı. Adı ve Hermes kurulumunu kontrol et.",
      agentCreated: "Bot oluşturuldu. Tepsi menüsü kendiliğinden güncellenecek.",
      ideLinux: "Pi Web’i sistem tepsisi menüsünden açabilirsin. Kapattığında Pi Web kurulu kalır, profili ve oturumları korunur.",
      trayHidden: "Menü çubuğu dolu olduğu için macOS, WebBrain Companion simgesini gizliyor. Bu panele her zaman WebBrain Companion'ı yeniden açarak dönebilirsin. Yer açmak için kullanmadığın simgeleri Sistem Ayarları, Menü Çubuğu bölümünden gizle.",
      translocated: "WebBrain Companion, Uygulamalar klasörüne taşınmadığı için macOS'un oluşturduğu geçici bir kopyadan çalışıyor. Uygulamadan çık, Uygulamalar klasörüne taşı ve oradan aç; oturum açılınca başlatma için bu gerekli.",
      pickTitle: "Abonelik ekle",
      pickSub: "Girişi sağlayıcının kendi sayfasında yaparsın. Companion girişi yalnızca bu bilgisayarda saklar.",
      more: "Diğer hizmetler",
      browserFlow: "Tarayıcıda giriş",
      deviceFlow: "Kod gir",
      waitTitle: "{name} girişini tamamla",
      waitBrowser: "Tarayıcında bir giriş sayfası açıldı. Orada erişimi onayla; bu panel kendiliğinden güncellenir.",
      waitDevice: "Aşağıdaki sayfayı aç ve bu kodu gir:",
      openPage: "Giriş sayfasını aç",
      openAgain: "Sayfayı yeniden aç",
      copyCode: "Kodu kopyala",
      waiting: "{name} bekleniyor…",
      noReturn: "Onayladıktan sonra tarayıcı hata mı gösteriyor?",
      pasteHelp: "Tarayıcının adres çubuğundaki tam adresi kopyalayıp buraya yapıştır.",
      pastePh: "http://localhost:…",
      submit: "Girişi tamamla",
      doneTitle: "{name} bağlandı",
      doneSub: "Modelleri artık uç noktanda. Kullanım birazdan görünür.",
      done: "Bitti",
      failTitle: "Giriş tamamlanmadı",
      tokenMissing: "Bu paneli menü çubuğundaki ya da sistem tepsisindeki WebBrain Companion simgesinden aç.",
      ago_now: "az önce", ago_m: "{n} dk önce", ago_h: "{n} sa önce",
      phase_installing: "Kuruluyor",
    },
  };

  let lang = "en";
  const t = (k, vars) => {
    let s = (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k;
    if (vars) for (const [n, v] of Object.entries(vars)) s = s.split("{" + n + "}").join(String(v));
    return s;
  };
  // Install steps, machine and runtime descriptions arrive from the companion in
  // English; Turkish gets a translation.
  const STEP_TR = [
    [/^Developer IDE needs Node\.js 22\.19 or later and npm$/, () => "Developer IDE için Node.js 22.19 veya üzeri ve npm gerekir."],
    [/^Could not install Pi Web$/, () => "Pi Web kurulamadı."],
    [/^Could not sync Companion models with Pi Web$/, () => "Companion modelleri Pi Web ile eşitlenemedi."],
    [/^Could not start Pi Web$/, () => "Pi Web başlatılamadı."],
    [/^Could not open the browser$/, () => "Tarayıcı açılamadı."],
    [/^Pi Web stopped unexpectedly$/, () => "Pi Web beklenmedik şekilde durdu."],
    [/^Could not save Developer IDE settings$/, () => "Developer IDE ayarları kaydedilemedi."],
    [/^Developer IDE is busy$/, () => "Developer IDE meşgul."],
    [/^Enable Developer IDE first$/, () => "Önce Developer IDE’yi etkinleştir."],
    [/^Verifying (.+)$/, (m) => `${goText(m[1])} doğrulanıyor`],
    [/^(Bonsai .+) weights \((.+)\)$/, (m) => `${m[1]} ağırlıkları (${m[2]})`],
    [/^Vision projector \((.+)\)$/, (m) => `Görsel projektör (${m[1]})`],
    [/^llama\.cpp runtime \((.+)\)$/, (m) => `llama.cpp çalışma ortamı (${m[1]})`],
    [/^Unpacking llama\.cpp runtime$/, () => "llama.cpp çalışma ortamı açılıyor"],
    [/^(Bonsai .+) MLX pack$/, (m) => `${m[1]} MLX paketi`],
    [/^allow microphone access in System Settings/, () => "Sistem Ayarları → Gizlilik ve Güvenlik bölümünden mikrofona erişime izin verin."],
    [/^could not open the microphone$/, () => "Mikrofon açılamadı."],
    [/^Control Shift Space is unavailable$/, () => "Control + Shift + Boşluk kullanılamıyor."],
    [/^recording cancelled at 60 seconds$/, () => "60 saniye dolduğu için kayıt iptal edildi."],
    [/^no speech detected$/, () => "Konuşma algılanmadı."],
    [/^speech engine is busy$/, () => "Konuşma motoru meşgul."],
    [/^that Live Voice item is unavailable$/, () => "Bu görev artık sırada değil."],
    [/^choose WebBrain Compass as the voice model first$/, () => t("liveCompass")],
    [/^could not connect to the local MiniCPM-o 5.5 realtime server$/, () => "Yerel MiniCPM-o 5.5 gerçek zamanlı sunucusuna bağlanılamadı."],
    [/^the local MiniCPM-o realtime session failed$/, () => "Yerel MiniCPM-o oturumu başarısız oldu."],
    [/^the local MiniCPM-o server is falling behind live audio$/, () => "Yerel MiniCPM-o sunucusu ses akışına yetişemiyor."],
    [/^Live Voice requires the macOS Companion app with LiveAudio installed$/, () => "Canlı Ses için LiveAudio içeren macOS Companion uygulaması gerekiyor."],
    [/^Live Voice microphone disconnected$/, () => "Mikrofon bağlantısı kesildi."],
    [/^Live Voice lost the microphone or echo cancellation/, () => "Mikrofon veya yankı giderme devre dışı kaldı. Ses aygıtlarını kontrol edip tekrar deneyin."],
    [/^Live Voice could not keep up with the microphone/, () => "Canlı Ses mikrofon akışına yetişemedi. Companion’ın yerel sürümünü kullanın."],
    [/^WebBrain Compass voice reply was incomplete$/, () => "WebBrain Compass’ın yanıtı yarıda kaldı."],
    [/^no voice model selected$/, () => "Sesli komutlar için model seçilmedi."],
    [/^TinyASR could not identify the language/, () => "TinyASR dili algılayamadı. Biraz daha uzun konuşun."],
    [/^TinyASR could not transcribe\./, () => t("speechTinyFailed")],
    [/^TinyASR model download or verification failed\./, () => t("speechTinyDownload")],
    [/^Dictation expired\. Try again\.$/, () => "Dikte süresi doldu. Yeniden deneyin."],
    [/^install offline (?:dictation first|speech in WebBrain Companion)$/, () => "Önce WebBrain Companion’da çevrimdışı dikteyi kurun."],
    [/^Intel Mac: install whisper-cpp with Homebrew first \(\/usr\/local\/bin\/whisper-cli\)$/, () => "Intel işlemcili Mac’lerde önce Homebrew ile whisper-cpp kurun (/usr/local/bin/whisper-cli)."],
    [/^whisper\.cpp runtime did not verify$/, () => "whisper.cpp çalışma ortamı doğrulanamadı."],
    [/^whisper\.cpp download failed\. Check your connection and available storage$/, () => "whisper.cpp indirilemedi. Bağlantınızı ve boş disk alanını kontrol edin."],
    [/^Whisper model download or verification failed\. Check your connection and storage$/, () => "Whisper modeli indirilemedi veya doğrulanamadı. Bağlantınızı ve boş disk alanını kontrol edin."],
    [/^could not start the local Whisper worker$/, () => "Yerel Whisper işlemi başlatılamadı."],
    [/^local Whisper worker failed\. Check the runtime and available memory$/, () => "Yerel Whisper işlemi başarısız oldu. Çalışma ortamını ve kullanılabilir belleği kontrol edin."],
    [/^local Whisper inference failed$/, () => "Whisper konuşmayı bu bilgisayarda yazıya dökemedi."],
    [/^Whisper CUDA installation failed\. Check your connection and available storage$/, () => "Whisper için CUDA desteği kurulamadı. Bağlantınızı ve boş disk alanını kontrol edin."],
    [/^Whisper CUDA preparation failed\. Dictation will use the CPU$/, () => "Whisper için CUDA hazırlığı başarısız oldu. Dikte işlemcide (CPU) çalışacak."],
    [/^Whisper CUDA requires Windows x64 and an NVIDIA driver supporting CUDA 12\.4 or newer$/, () => "Whisper için CUDA desteği, Windows x64 ve CUDA 12.4 veya üstünü destekleyen bir NVIDIA sürücüsü gerektirir."],
    [/^Install offline speech before adding CUDA$/, () => "CUDA desteğini eklemeden önce çevrimdışı dikteyi kurun."],
    [/^choose an available model or turn it off$/, () => "Kullanılabilen bir model seçin veya “Kapalı” seçeneğini kaydedin."],
    [/^choose an available language model in Offline dictation settings$/, () => "Çevrimdışı dikte ayarlarında kullanılabilen bir dil modeli seçin."],
    [/^choose an available vision model in Offline dictation settings$/, () => "Çevrimdışı dikte ayarlarında kullanılabilen bir görüntü modeli seçin."],
    [/^finish the current voice command first$/, () => "Önce geçerli sesli komutun tamamlanmasını bekleyin."],
    [/^no paired browser listening$/, () => "Eşleştirilmiş bir tarayıcı beklemiyor."],
    [/^browser disconnected$/, () => "Tarayıcı bağlantısı kesildi."],
    [/^browser unpaired$/, () => "Tarayıcı eşleştirmesi kaldırıldı."],
    [/^command not recognized/, () => "Komut tanınmadı. “Sonraki sekme” veya “Notları aç” diyebilirsiniz. Görevlere “Masaüstü”, “Sor” veya “Yap” diyerek başlayın."],
    [/^install the packaged Companion app for global voice commands$/, () => "Sistem genelinde sesli komutları kullanmak için Companion uygulama paketini kurun."],
    [/^invalid dictation command$/, () => "Dikte komutu geçersiz."],
    [/^dictate a single line of text$/, () => "Tek satırlık bir metin dikte edin."],
    [/^unsupported voice command$/, () => "Bu sesli komut desteklenmiyor."],
    [/^no voice action selected$/, () => "Sesli komut için bir işlem seçilmedi."],
    [/^another command is already active$/, () => "Başka bir komut çalışıyor."],
    [/^a desktop task is already active$/, () => "Başka bir masaüstü görevi çalışıyor."],
    [/^desktop control requires macOS 14 or newer$/, () => "Masaüstü denetimi için macOS 14 veya daha yeni bir sürüm gerekiyor."],
    [/^allow Accessibility and Screen & System Audio Recording for WebBrain Companion in System Settings, then restart Companion$/, () => "Sistem Ayarları’nda WebBrain Companion’a Erişilebilirlik ve Ekran ve Sistem Sesi Kaydı izinlerini verin. Ardından Companion’ı yeniden başlatın."],
    [/^choose another application or window$/, () => "Başka bir uygulama veya pencere seçin."],
    [/^desktop target changed, stopped without retry$/, () => "Masaüstündeki hedef değişti. İşlem durduruldu ve yeniden denenmedi."],
    [/^desktop target is protected or unsupported$/, () => "Masaüstündeki hedef korunuyor veya desteklenmiyor."],
    [/^desktop step limit \((\d+)\) reached$/, (m) => `Masaüstü görevi ${m[1]} adımlık sınıra ulaştı.`],
    [/^vision model did not return a supported desktop action$/, () => "Görüntü modeli desteklenen bir masaüstü işlemi önermedi."],
    [/^vision model could not continue safely$/, () => "Görüntü modeli güvenli bir şekilde devam edemedi."],
    [/^connect a model to Companion first$/, () => "Önce Companion’a bir model bağlayın."],
    [/^Companion is not running$/, () => "Companion çalışmıyor."],
    [/^Companion model connection failed$/, () => "Companion modeline bağlanılamadı."],
    [/^Companion returned HTTP (\d+)$/, (m) => `Companion HTTP ${m[1]} hatası döndürdü.`],
    [/^WebBrain Compass device ID is unavailable$/, () => "WebBrain Compass cihaz kimliğine ulaşılamıyor."],
    [/^could not open this application$/, () => "Uygulama açılamadı."],
    [/^Model files$/, () => "Model dosyaları"],
    [/^uv \(Python manager\)$/, () => "uv (Python yöneticisi)"],
    [/^Creating Python (\S+) environment$/, (m) => `Python ${m[1]} ortamı hazırlanıyor`],
    [/^Installing MLX and mlx-vlm$/, () => "MLX ve mlx-vlm kuruluyor"],
    [/^Checking the native Bonsai loader$/, () => "Bonsai yükleyicisi denetleniyor"],
    [/^(WebBrain LingLoop .+) weights \((.+)\)$/, (m) => `${m[1]} ağırlıkları (${m[2]})`],
    [/^LingLoop engine source$/, () => "LingLoop motoru kaynağı"],
    [/^LingLoop patch (.+)$/, (m) => `LingLoop yaması ${m[1]}`],
    [/^Unpacking the LingLoop source$/, () => "LingLoop kaynağı açılıyor"],
    [/^Patching the LingLoop source$/, () => "LingLoop kaynağına yama uygulanıyor"],
    [/^Configuring the LingLoop server$/, () => "LingLoop sunucusu yapılandırılıyor"],
    [/^Building the LingLoop server$/, () => "LingLoop sunucusu derleniyor"],
    [/^d1 decision model$/, () => "d1 karar modeli"],
    [/^Compass VLD v6 2B$/, () => "Compass VLD v6 2B"],
    [/^Unpacking ONNX Runtime$/, () => "ONNX Runtime açılıyor"],
    [/^(.+) with (\d+) GB unified memory$/, (m) => `${m[1]}, ${m[2]} GB birleşik bellek`],
    [/^(.+) \((\d+) GB\) and (\d+) GB RAM$/, (m) => `${m[1]} (${m[2]} GB), ${m[3]} GB RAM`],
    [/^(.+) with (\d+) GB RAM$/, (m) => `${m[1]}, ${m[2]} GB RAM`],
    [/^(Metal|MLX) on the Apple GPU$/, (m) => `Apple GPU'da ${m[1]}`],
    [/^(CUDA [\d.]+|Vulkan) on (.+)$/, (m) => `${m[2]} üzerinde ${m[1]}`],
    [/^(ONNX Runtime [\d.]+) on the CPU$/, (m) => `CPU'da ${m[1]}`],
  ];
  // Provider descriptions come from the companion in English.
  const PRODUCT_TR = {
    claude: "Pro, Max ya da Team planı",
    codex: "Plus ya da Pro, Codex girişiyle",
    antigravity: "Antigravity üzerinden Gemini",
    xai: "SuperGrok, Grok Build ile",
    "kimi-ai": "kimi.ai üzerinde Kimi Code",
    kimi: "kimi.com üzerinde Kimi Code",
    meta: "Muse Code",
    devin: "Devin hesabı",
  };
  const productText = (p) => (lang === "tr" && PRODUCT_TR[p.id]) || p.product || "";
  function goText(s) {
    if (lang !== "tr" || !s) return s || "";
    for (const [re, f] of STEP_TR) {
      const m = s.match(re);
      if (m) return f(m);
    }
    return s;
  }
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // t() for markup: the text is escaped, the values are HTML.
  const th = (k, vars) => {
    let s = esc(t(k));
    for (const [n, v] of Object.entries(vars || {})) s = s.split("{" + n + "}").join(v);
    return s;
  };

  // Icons drawn for this panel.
  const ICON = {
    gear: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M10.34 4.58 10.56 1.9h2.88l.22 2.68 2.41 1 2.05-1.74 2.04 2.04-1.74 2.05 1 2.41 2.68.22v2.88l-2.68.22-1 2.41 1.74 2.05-2.04 2.04-2.05-1.74-2.41 1-.22 2.68h-2.88l-.22-2.68-2.41-1-2.05 1.74-2.04-2.04 1.74-2.05-1-2.41-2.68-.22v-2.88l2.68-.22 1-2.41-1.74-2.05 2.04-2.04 2.05 1.74ZM8.6 12a3.4 3.4 0 1 0 6.8 0 3.4 3.4 0 1 0-6.8 0Z"/></svg>',
    plus: '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M8 2.5v11M2.5 8h11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>',
    close: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="m3.5 3.5 9 9m0-9-9 9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" fill="none"/></svg>',
  };

  const $app = document.getElementById("app");
  const $sheet = document.getElementById("sheet-root");
  const $toast = document.getElementById("toast");

  let state = null;
  let connected = false;
  let firstPaint = true;
  const ui = {
    sheet: null,       // the open sheet: {view, ...}
    returnId: "",      // element to focus when the sheet closes
    confirm: null,     // an inline "are you sure" waiting for an answer
    showKey: false,
    showModels: false,
    refreshing: null,  // {name, since}: a usage refresh asked for in a sheet
    test: null,
    portNote: "",
    portDraft: null,   // a port typed in Settings but not applied yet
    welcomedLocal: false,
    compassBusy: false,
    ideBusy: false,
    trayState: "", trayBusy: false, agentBusy: false,
  };

  async function api(method, path, body) {
    const res = await fetch("/companion/api" + path, {
      method,
      headers: { "X-Companion-Key": key, "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    let data = {};
    try { data = await res.json(); } catch (_) {}
    if (!res.ok) throw new Error(data.error || res.statusText);
    return data;
  }

  let toastTimer;
  function toast(msg) {
    $toast.textContent = msg;
    $toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $toast.classList.add("hidden"), 1800);
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); }
    catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (_) {}
      ta.remove();
    }
    toast(t("copied"));
  }

  // --- formatting -------------------------------------------------------------
  const gb = (b) => {
    if (b < 1e9) return Math.max(1, Math.round(b / 1e6)) + " MB";
    const digits = b >= 1e10 ? 0 : 1;
    return new Intl.NumberFormat(lang, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(b / 1e9) + " GB";
  };
  const num = (n) => new Intl.NumberFormat(lang).format(n);
  const pctText = (p) => (lang === "tr" ? "%" + Math.round(p) : Math.round(p) + "%");
  function dur(ms) {
    if (ms <= 0) return "";
    const m = Math.round(ms / 60000);
    if (m < 60) return Math.max(1, m) + (lang === "tr" ? " dk" : "m");
    const h = Math.floor(m / 60), mm = m % 60;
    if (h < 48) return lang === "tr" ? `${h} sa ${mm} dk` : `${h}h ${String(mm).padStart(2, "0")}m`;
    const d = Math.round(h / 24);
    return lang === "tr" ? `${d} gün` : `${d}d`;
  }
  function when(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return "";
    const now = new Date();
    const sameDay = d.toDateString() === now.toDateString();
    const opts = sameDay ? { hour: "numeric", minute: "2-digit" } : { weekday: "short", hour: "numeric", minute: "2-digit" };
    if (d - now > 6 * 864e5) Object.assign(opts, { month: "short", day: "numeric", weekday: undefined });
    return new Intl.DateTimeFormat(lang, opts).format(d);
  }
  function ago(iso) {
    const ms = Date.now() - new Date(iso).getTime();
    if (!isFinite(ms) || ms < 60000) return t("ago_now");
    const m = Math.round(ms / 60000);
    return m < 60 ? t("ago_m", { n: m }) : t("ago_h", { n: Math.round(m / 60) });
  }

  // --- usage ---------------------------------------------------------------------
  // Summary row for one subscription. Plan-wide windows (no scope) use the
  // least left because hitting any of them stops the plan. Plans that only
  // report per-model or per-feature pools take each pool's tightest window,
  // then pick the healthiest pool. The tray menu uses the same rule.
  function tightest(rows) {
    let best = null;
    for (const r of rows || []) {
      if (r.remaining === null || r.remaining === undefined || r.scope) continue;
      if (!best || r.remaining < best.remaining) best = r;
    }
    if (best) return best;

    const byScope = new Map();
    for (const r of rows || []) {
      if (r.remaining === null || r.remaining === undefined) continue;
      const cur = byScope.get(r.scope);
      if (!cur || r.remaining < cur.remaining) byScope.set(r.scope, r);
    }
    for (const cand of byScope.values()) {
      if (!best || cand.remaining > best.remaining) best = cand;
    }
    return best;
  }

  function cells(pct, animate) {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const f = Math.max(0, Math.min(1, pct / 5 - i));
      out.push(`<i style="--i:${i};--f:${animate ? 0 : f}" data-f="${f}"></i>`);
    }
    return `<span class="cells" aria-hidden="true">${out.join("")}</span>`;
  }

  function resetText(r) {
    if (!r.reset_at) return "";
    const ms = new Date(r.reset_at) - Date.now();
    if (r.remaining <= 0) return t("emptyUntil", { when: when(r.reset_at) });
    return ms > 0 ? t("resetsIn", { d: dur(ms) }) : "";
  }
  const windowName = (r) => (r.scope && r.window !== "custom" ? r.scope : { "5h": t("w5h"), day: t("wday"), week: t("wweek"), month: t("wmonth") }[r.window] || r.label);
  const windowKind = (r) => ({ "5h": t("fivehour"), day: t("daily"), week: t("weekly"), month: t("monthly") }[r.window] || "");

  // --- main page -----------------------------------------------------------------
  function header() {
    const on = connected && state.running;
    const text = !connected ? t("reconnecting") : state.running ? t("running") : t("stopped");
    return `<header class="top">
      <img src="static/logo-64.png" alt="" width="34" height="34">
      <h1>WebBrain Companion</h1>
      <p class="status"><span class="dot ${on ? "on" : "warn"}"></span>${esc(text)}</p>
    </header>`;
  }

  async function checkTray(action = "") {
    if (!state?.gnome_tray || ui.trayBusy) return;
    ui.trayBusy = true;
    if (action) render();
    try {
      const result = action ? await api("POST", "/tray/gnome/" + action) : await api("GET", "/tray/gnome");
      ui.trayState = result.state;
      if (action && result.state === "ready") toast(t("trayReady"));
    } catch (_) { ui.trayState = "manual"; }
    finally { ui.trayBusy = false; render(); }
  }

  function banners() {
    const list = [];
    if (state.notice) list.push(esc(state.notice));
    if (state.translocated) list.push(t("translocated"));
    if (state.gnome_tray && ui.trayState && ui.trayState !== "ready") {
      const manual = ui.trayState === "manual", install = ui.trayState === "install" || ui.trayState === "unzip";
      const copy = t(ui.trayState === "unzip" ? "trayUnzip" : manual ? "trayManual" : install ? "trayInstall" : "trayEnable");
      const label = t(manual ? "trayCheck" : install ? "trayInstallBtn" : "trayEnableBtn");
      list.push(copy + `<span class="tray-actions">
        <button class="btn small" data-act="tray-setup" ${ui.trayBusy ? "disabled" : ""}>${ui.trayBusy ? t("trayWaiting") : label}</button>
        ${manual ? `<button class="btn small quiet" data-act="tray-guide">${t("trayExtension")}</button>` : ""}
        </span>`);
    }
    if (state.tray_hidden) list.push(t("trayHidden"));
    if (ui.portNote) list.push(esc(ui.portNote));
    return list.map((x) => `<p class="notice">${x}</p>`).join("");
  }

  const maskKey = (k, short) => (ui.showKey && !short ? k : k.slice(0, 6) + "•".repeat(short ? 6 : 10) + k.slice(-4));

  function addressCard() {
    const url = state.base_url + "/v1";
    const line = (label, value, copyText) => `<div class="addr-row">
        ${label ? `<span class="addr-label">${label}</span>` : ""}
        <span class="addr-value" title="${esc(value)}">${esc(value)}</span>
        <button class="btn small" data-act="copy" data-text="${esc(copyText)}">${t("copy")}</button>
      </div>`;
    let rows = "", note;
    if (state.network) {
      rows = line(t("thisComputer"), url, url);
      const lan = (state.network_urls || [])[0];
      rows += lan ? line(t("otherDevices"), lan, lan) : `<p class="addr-missing">${t("noNetworkAddr")}</p>`;
      rows += line(t("apiKey"), maskKey(state.api_key, true), state.api_key);
      note = t("networkNote");
    } else {
      rows = line("", url, url);
      note = t("noKey");
    }
    const firstRun = !state.welcomed && !ui.welcomedLocal;
    return `<div class="addr ${state.network ? "multi" : ""}">${rows}</div>
      ${firstRun ? `<p class="note first-run">${t("firstRun")} <button class="link" data-act="welcomed">${t("gotIt")}</button></p>`
        : `<p class="note">${note}</p>`}`;
  }

  function subLine(a) {
    const q = a.quota || {};
    if (a.disabled) return { text: t("paused") };
    if (q.status === "loading") return { text: t("reading") };
    if (q.status === "error") return { text: t("quotaErrorShort"), tone: "warn" };
    if (q.status !== "ok") return { text: t("noQuotaShort") };
    const r = tightest(q.rows);
    if (!r) {
      const d = (q.rows || []).find((x) => x.detail);
      return { text: d ? `${windowName(d)}: ${d.detail}` : t("noQuotaShort") };
    }
    const what = resetText(r) || windowKind(r) || windowName(r);
    const text = r.scope && r.window !== "custom" ? `${what} (${r.scope})` : what;
    return { text, row: r, tone: r.remaining <= 0 ? "warn" : "" };
  }

  // Tells logins of the same provider apart, like Account.Who in Go.
  const whoOf = (a) => a.email || String(a.name || "").replace(/\.json$/, "");

  function subRow(a, i, all) {
    const s = subLine(a);
    const q = a.quota || {};
    // Two logins with the same name show whose each one is, as the tray does.
    const shared = all.filter((x) => x.provider_name === a.provider_name).length > 1;
    const who = whoOf(a);
    const allUsage = state.show_all_usage && !a.disabled && q.status === "ok" && (q.rows || []).length;
    const r = allUsage ? null : s.row;
    const low = r && r.remaining < 20;
    const label = [a.provider_name, q.plan, who, r ? pctText(r.remaining) : "", s.text].filter(Boolean).join(", ");
    return `<li class="${a.disabled ? "off" : ""}">
      <button class="item sub-item ${low ? "low" : ""}" id="acc-${i}" data-act="account" data-name="${esc(a.name)}" aria-label="${esc(label)}" title="${esc(who)}">
        <span class="badge" style="--h:${a.hue}" aria-hidden="true">${esc(a.initials)}</span>
        <span class="txt"><span class="name">${esc(a.provider_name)}${q.plan ? ` <span class="plan">${esc(q.plan)}</span>` : ""}</span>
          ${shared ? `<span class="sub">${esc(who)}</span>` : ""}<span class="sub ${s.tone || ""}">${esc(s.text)}</span></span>
        ${r ? cells(Math.max(0, Math.min(100, r.remaining)), firstPaint) + `<span class="pct">${pctText(Math.max(0, Math.min(100, r.remaining)))}</span>` : ""}
      </button>
      ${allUsage ? `<div class="meters inline-meters">${q.rows.map(meter).join("")}</div>` : ""}
    </li>`;
  }

  // --- WebBrain Compass (the cloud service) ---------------------------------------
  // The base allowance is spent first, and the weekly use already includes
  // what came out of promotional credit, so the base is what was spent
  // beyond that credit; credit left is still spendable.
  function compassPct(c) {
    const base = c.weekly_limit_usd || c.base_weekly_allowance_usd || 0;
    const promoLeft = Math.max(0, c.promotional_balance_usd || 0);
    const promoSpent = Math.max(0, c.promotional_spent_usd || 0);
    const capacity = base + promoLeft + promoSpent;
    if (!(capacity > 0)) return null;
    const baseSpent = Math.min(base, Math.max(0, (c.weekly_used_usd || 0) - promoSpent));
    return Math.max(0, Math.min(100, ((base - baseSpent + promoLeft) / capacity) * 100));
  }

  function compassLimit(c) {
    return (c.weekly_limit_usd || c.base_weekly_allowance_usd || 0)
      + (c.promotional_balance_usd || 0) + (c.promotional_spent_usd || 0);
  }

  function compassInfo() {
    const c = state.compass || {};
    if (c.status === "loading" || !c.status) return { text: t("compassLoading") };
    if (c.status === "error") return { text: t("compassErrorShort"), tone: "warn" };
    const p = compassPct(c);
    if (p === null) return { text: t("noQuotaShort") };
    const ms = c.next_reset_at ? new Date(c.next_reset_at) - Date.now() : 0;
    return { text: ms > 0 ? t("resetsIn", { d: dur(ms) }) : t("compassWeekly"), pct: p };
  }

  function compassRow() {
    const c = state.compass || {};
    const info = compassInfo();
    const tier = c.status === "ok" && c.tier ? c.tier : "";
    const label = [t("compass"), tier, info.text].filter(Boolean).join(", ");
    return `<li>
      <button class="item sub-item" id="row-compass" data-act="compass-open" aria-label="${esc(label)}">
        <span class="badge" style="--h:212;--s:58%;--l:46%" aria-hidden="true">C</span>
        <span class="txt"><span class="name">${t("compass")}${tier ? ` <span class="plan">${esc(tier)}</span>` : ""}</span>
          <span class="sub ${info.tone || ""}">${esc(info.text)}</span></span>
        ${info.pct != null ? cells(info.pct, firstPaint) + `<span class="pct">${pctText(info.pct)}</span>` : ""}
      </button>
    </li>`;
  }

  function subsSection() {
    const accounts = state.accounts || [];
    return `<section aria-labelledby="h-subs">
      <div class="sec-head"><h2 id="h-subs">${t("subs")}</h2>
        ${accounts.length ? `<button class="btn small" id="btn-add" data-act="add">${ICON.plus}${t("add")}</button>` : ""}</div>
      ${state.accounts_error ? `<div class="error-box">${esc(state.accounts_error)}</div>` : ""}
      ${accounts.length ? `<ul class="rows">${accounts.map(subRow).join("")}${compassRow()}</ul>`
        : `<div class="empty"><p>${t("emptySubs")}</p><button class="btn primary" id="btn-add" data-act="add">${t("addFirst")}</button></div><ul class="rows">${compassRow()}</ul>`}
    </section>`;
  }

  function progressOf(p, busy) {
    if (busy || !p || !p.total) return { busy: true };
    return { pct: (p.done / p.total) * 100 };
  }
  function progressText(p) {
    if (!p || !p.total) return "";
    let s = t("ofSize", { done: gb(p.done), total: gb(p.total) });
    if (p.bytes_per_sec > 0) s += ", " + t("eta", { left: dur(((p.total - p.done) / p.bytes_per_sec) * 1000) });
    return s;
  }
  const bar = (pr) => `<div class="bar ${pr.busy ? "busy" : ""}" aria-hidden="true"><span style="width:${(pr.pct || 0).toFixed(1)}%"></span></div>`;

  function planWarning(L) {
    const p = L.plan;
    if (p.format === "mlx" && !L.system.apple_silicon) return t("warnMlx");
    if (!p.fits) return t("warnFit", { need: gb(p.need_bytes), budget: gb(p.budget_bytes) });
    if (p.gpu_layers > 0 && p.gpu_layers < 64) return t("warnPartial", { n: p.gpu_layers });
    if (p.backend === "cpu") return t("warnCpu");
    return "";
  }
  const canInstall = (L) => !(L.plan.format === "mlx" && !L.system.apple_silicon);
  const localInstalled = (L) => !!(L.installed && L.installed[L.format]);

  // What the Bonsai row says and offers in each phase.
  function localInfo(L) {
    const installed = localInstalled(L);
    switch (L.phase) {
      case "downloading": return { dot: "busy", text: progressText(L.progress) || goText(L.step), act: ["local-cancel", t("cancel")], prog: progressOf(L.progress) };
      case "installing": return { dot: "busy", text: goText(L.step) || t("phase_installing"), act: ["local-cancel", t("cancel")], prog: { busy: true } };
      case "starting": return { dot: "busy", text: t("starting"), prog: { busy: true } };
      case "stopping": return { dot: "busy", text: t("stopping") };
      case "running": return { dot: "on", text: t("runningAs", { id: L.model_id }), act: ["local-stop", t("stop")] };
      case "error": return { dot: "warn", tone: "warn", text: L.error || t("retry"), act: [installed ? "local-start" : "local-install", t("retry")], log: true };
    }
    if (installed) return { text: t("installedSize", { size: gb(L.disk_bytes) }), act: ["local-start", t("start")] };
    const warn = planWarning(L);
    return { text: t("downloadSize", { size: gb(L.download_bytes) }) + (warn ? `. ${t("maySlow")}` : ""), tone: warn ? "warn" : "", act: ["local-install", t("install"), !canInstall(L)] };
  }

  // The decision model in use ("compass" or "d1") and the other one.
  const decisionName = (D) => t(D.id === "d1" ? "d1Name" : "compassName");
  const modelShort = (id) => t(id === "d1" ? "modelShortD1" : "modelShortCompass");

  function d1Info(D) {
    if (!D.supported) return { text: t("notSupported") };
    switch (D.phase) {
      case "downloading": return { dot: "busy", text: progressText(D.progress) || goText(D.step), act: ["d1-cancel", t("cancel")], prog: progressOf(D.progress) };
      case "installing": return { dot: "busy", text: goText(D.step) || t("phase_installing"), act: ["d1-cancel", t("cancel")], prog: { busy: true } };
      case "loading": return { dot: "busy", text: t("loading"), prog: { busy: true } };
      case "ready": return { dot: "on", text: D.requests ? t("readyServed", { n: num(D.requests) }) : t("ready"), act: ["d1-unload", t("unload")] };
      case "error": return { dot: "warn", tone: "warn", text: D.error || t("retry"), act: [D.installed ? "d1-load" : "d1-install", t("retry")], log: true };
    }
    if (D.installed) return { text: t("installedSize", { size: gb(D.disk_bytes) }), act: ["d1-load", t("load")] };
    return { text: t("downloadSize", { size: gb(D.download_bytes) }), act: ["d1-install", t("install")] };
  }

  // a: [action, label, disabled]; what names the model for screen readers.
  const actButton = (a, cls = "", what = "") => (a ? `<button class="btn small ${cls}" data-act="${a[0]}" ${a[2] ? "disabled" : ""}${what ? ` aria-label="${esc(a[1] + ", " + what)}"` : ""}>${esc(a[1])}</button>` : "");

  function modelRow(id, act, badge, color, name, info) {
    return `<li class="model">
      <button class="item" id="${id}" data-act="${act}">
        <span class="badge" style="${color}" aria-hidden="true">${badge}</span>
        <span class="txt"><span class="name">${esc(name)}</span>
          <span class="sub ${info.tone || ""}">${info.dot ? `<span class="dot ${info.dot}"></span>` : ""}${esc(info.text)}</span></span>
      </button>
      ${actButton(info.act, "", name)}
      ${info.prog ? bar(info.prog) : ""}
    </li>`;
  }

  function tinyInfo(S) {
    if (S.tiny_running) {
      const progress = progressText(S.progress);
      return { dot: "busy", text: "TinyASR · " + (progress || t("speechTinyBusy")), act: ["speech-tiny-cancel", t("cancel")], prog: progressOf(S.progress) };
    }
    if (S.tiny_error) return { dot: "warn", tone: "warn", text: goText(S.tiny_error) };
    return { dot: S.tiny_files ? "on" : "", text: "TinyASR · " + t(S.tiny_files ? "speechTinyCached" : "speechTinyStart") };
  }

  function speechInfo(S) {
    if (state.voice?.live) return { dot: "busy", text: t("liveTitle") + " · " + t(state.voice.phase === "starting" ? "liveStarting" : "liveListening") };
    if (state.voice?.available && S.engine === "tinyasr" && !S.installing) return tinyInfo(S);
    return whisperInfo(S);
  }

  function whisperInfo(S) {
    if (S.installing) {
      const progress = progressText(S.progress);
      const text = S.cuda_installing ? [t("speechCudaInstalling"), progress].filter(Boolean).join(" ") : progress || t("speechWarm");
      return { dot: "busy", text, act: ["speech-cancel", t("cancel")], prog: progressOf(S.progress) };
    }
    if (S.ready) {
      const active = S.running && !S.tiny_running;
      return { dot: active ? "busy" : "on", text: t(active ? "running" : "ready") };
    }
    const locked = S.running || state.voice?.enabled;
    if (S.error) return { dot: "warn", tone: "warn", text: goText(S.error), act: ["speech-install", t("retry"), locked] };
    return { text: t("downloadSize", { size: gb(S.download_bytes) }), act: ["speech-install", t("install"), locked] };
  }

  // Voice uses Compass directly, even when it is absent from the proxy's model list.
  const voiceCompass = "compass";
  const liveAvailable = () => state.os === "darwin" && state.voice?.available && !state.voice.dictation_only;
  const liveBlocked = (mode) => state.voice.enabled ? "liveShortcut"
    : state.speech.installing || state.speech.running ? "liveBusy"
    : mode === "tiny" && (state.voice.model ?? voiceCompass) !== voiceCompass ? "liveCompass" : "";

  function liveSetup(s) {
    const mini = s.mode === "mini";
    const blocked = liveBlocked(s.mode);
    return sheetHead(t("liveTitle"), t("liveNew")) + `
      <div class="opts voice-models live-setup">
        <label class="setting"><span>${t("liveMode")}</span>
          <select data-change="live-mode" ${s.starting ? "disabled" : ""}>
            <option value="tiny">${t("liveTiny")}</option>
            <option value="mini" ${mini ? "selected" : ""}>${t("liveMini")}</option>
          </select>
        </label>
        <label class="setting"><span>${t("language")}</span>
          <select data-change="live-language" ${s.starting ? "disabled" : ""}>
            <option value="en">English</option>
            <option value="tr" ${s.language === "tr" ? "selected" : ""}>Türkçe</option>
          </select>
        </label>
        <p id="live-data">${t(mini ? "liveMiniHint" : "liveTinyHint")}</p>
        ${mini ? `<label class="setting"><span>${t("livePort")}</span>
          <input type="number" id="live-port" min="1" max="65535" required value="${esc(s.port)}" ${s.starting ? "disabled" : ""}>
        </label>` : ""}
        <p id="live-sharing" class="sheet-note">${t("liveSharing")}</p>
        ${blocked ? `<p role="status">${t(blocked)}</p>` : `
          <label class="live-consent"><input type="checkbox" data-change="live-consent" aria-describedby="live-data live-sharing"
            ${s.consent ? "checked" : ""} ${s.starting ? "disabled" : ""}><span>${t("liveConsent")}</span></label>`}
        ${s.liveError || state.voice.error ? `<div role="alert" class="error-box">${esc(goText(s.liveError || state.voice.error))}</div>` : ""}
      </div>
      <div class="sheet-actions">
        <button class="btn primary" data-act="live-start" ${blocked || !s.consent || s.starting ? "disabled" : ""}>${t(s.starting ? "liveStarting" : "liveStart")}</button>
        <button class="btn quiet" data-act="live-back" ${s.starting ? "disabled" : ""}>${t("liveBack")}</button>
      </div>`;
  }

  function livePanel(s) {
    const live = s.live;
    const starting = !live || state.voice.phase === "starting";
    const button = (name, key, cls = "") => `<button class="btn small ${cls}" data-act="live-control" data-name="${name}">${t(key)}</button>`;
    return sheetHead(t("liveTitle"), live ? t(live.mode === "mini" ? "liveMini" : "liveTiny") + " · " + (live.language === "tr" ? "Türkçe" : "English") : t("liveNew")) + `
      <section class="live-session">
        <div class="live-tools">
          <div role="status"><span class="dot busy"></span> ${t(starting ? "liveStarting" : "liveListening")}${live?.paused ? " · " + t("livePaused") : ""}</div>
          ${live ? button("end", "liveEnd", "danger") : `<button class="btn small danger" data-act="voice-disable">${t("liveEnd")}</button>`}
        </div>
        ${s.liveError ? `<div role="alert" class="error-box">${esc(goText(s.liveError))}</div>` : ""}
        ${live ? `
          <div id="live-transcript" class="status-block"></div>
          <div class="live-tools"><strong>${t("liveQueue")}</strong>
            ${live.paused ? button("resume", "liveResume", "primary") : button("pause", "pause")}
            ${button("stop", "liveClear", "danger")}
          </div>
          <p class="sheet-note">${t("livePauseHint")}</p>
          <div id="live-queue"></div>
          ${live.mode === "tiny" ? `<p class="sheet-note">${t("liveHint")} ${t("liveCards")}</p>` : ""}
          <h4>${t("livePoints")}</h4><ol id="live-points"></ol>
          <p class="sheet-note">${t("livePointsHint")}</p>` : ""}
      </section>`;
  }

  function liveJob(job, index, edit) {
    const button = (name, key, cls = "") => `<button class="btn small ${cls}" data-act="live-control" data-name="${name}" data-id="${esc(job.id)}">${t(key)}</button>`;
    return `<li>
      ${edit?.id === job.id ? `
        <input type="text" id="live-edit" aria-label="${t("liveEdit")}" value="${esc(edit.text)}" maxlength="500" autocomplete="off">
        <div class="sheet-actions">${button("edit", "liveSave", "primary")}${button("cancel", "cancel")}</div>` : `
        <div><span>${esc(job.text)}</span>${job.review ? ` <span class="sheet-note">· ${t("liveReview")}</span>` : ""}</div>
        <div class="sheet-actions">
          ${job.review ? button("approve", "liveApprove", "primary") : ""}
          ${button("change", "liveEdit")}${index ? button("first", "liveFirst") : ""}${button("drop", "liveDrop", "danger")}
        </div>`}
    </li>`;
  }

  // Frequently changing text should never replace controls under the pointer
  // or discard the user's draft. Only completed queue revisions get new IDs.
  function updateLive(s) {
    const live = s.live;
    const transcript = document.getElementById("live-transcript");
    if (!live || !transcript) return;
    const line = (key, text) => `<p><strong>${t(key)}</strong> ${esc(text || "…")}</p>`;
    swap(transcript, line("liveHeard", live.partial || live.heard) + line("liveReply", live.reply)
      + (live.last ? `<p class="sheet-note">${esc(goText(live.last))}</p>` : ""));
    swap(document.getElementById("live-points"), (live.points || []).map(label => `<li>${esc(label)}</li>`).join(""));
    const jobs = live.pending || [];
    if (!jobs.some(job => job.id === s.edit?.id)) delete s.edit;
    const queue = document.getElementById("live-queue");
    if (s.edit && editing(queue)) return;
    const reviewHint = jobs.some(job => job.review) || (jobs.length && live.paused)
      ? `<p class="sheet-note voice-sharing">${t("liveApprovalHint", { resume: (live.language === "tr" ? I18N.tr : I18N.en).liveResume })}</p>` : "";
    swap(queue, (live.current ? line("liveRunning", live.current.text) : "") + reviewHint
      + (jobs.length ? `<ol>${jobs.map((job, i) => liveJob(job, i, s.edit)).join("")}</ol>`
        : `<p class="sheet-note">${t("liveEmpty")}</p>`));
  }

  // Session text is fetched only for the open speech sheet. Keep it out of
  // shared state snapshots, browser storage and other panel views.
  async function refreshLive(s) {
    if (s.polling || s !== ui.sheet || s.view !== "speech" || !state.voice?.live || document.hidden) return;
    clearTimeout(s.poll);
    s.polling = true;
    try {
      const live = await api("GET", "/voice/live/state");
      if (s !== ui.sheet || !state.voice.live) return;
      if (live.id !== s.live?.id) delete s.edit;
      s.live = live.id ? live : null;
      renderSheet();
    } catch (e) {
      if (s === ui.sheet && state.voice.live) { s.liveError = e.message; renderSheet(); }
    } finally {
      s.polling = false;
      if (s === ui.sheet && state.voice?.live) s.poll = setTimeout(() => refreshLive(s), 350);
    }
  }
  document.addEventListener("visibilitychange", () => {
    if (ui.sheet?.view === "speech" && !document.hidden) refreshLive(ui.sheet);
  });

  async function liveControl(s, el) {
    const { name, id } = el.dataset;
    const live = s.live;
    if (!live?.id || !state.voice.live) return;
    const job = id && live.pending?.find(j => String(j.id) === id);
    if (id && !job) return;
    if (name === "change" || name === "cancel") {
      s.edit = name === "change" ? { id: job.id, text: job.text } : null;
      updateLive(s);
      document.getElementById("live-edit")?.focus();
      return;
    }
    const body = { id: live.id, action: name, job: job?.id };
    if (name === "edit") {
      if (s.edit?.id !== job.id || !s.edit.text.trim()) return;
      body.text = s.edit.text.trim();
    }
    el.disabled = true;
    delete s.liveError;
    try {
      await api("POST", "/voice/live/control", body);
      if (name === "edit" && s.edit?.id === job.id) delete s.edit;
    } catch (e) { s.liveError = e.message; }
    el.disabled = false;
    if (s === ui.sheet) { renderSheet(); refreshLive(s); }
  }

  function voiceControls(V) {
    if (!V?.available) return "";
    const ready = !state.speech.installing && (state.speech.engine === "tinyasr" || state.speech.ready);
    if (V.dictation_only) {
      const status = !V.enabled ? "dictationOff" : V.phase === "starting" ? "dictationStarting" : "voice_" + V.phase;
      return `<h4>${t("dictationTitle")}</h4>
        <p class="sheet-note voice-sharing" id="voice-sharing">${t("dictationLocal")}</p>
        <p class="sheet-note">${t("dictationHint")}</p>
        <div role="status">${esc(t(status))}</div>
        ${V.error ? `<div role="alert" class="error-box">${esc(goText(V.error))}</div>` : ""}
        <div class="sheet-actions">${V.enabled
          ? `<button class="btn small danger" data-act="voice-disable">${t("dictationStop")}</button>`
          : `<button class="btn small primary" data-act="voice-enable" aria-describedby="voice-sharing" ${ready ? "" : "disabled"}>${t("voiceEnable")}</button>`}</div>`;
    }
    const secret = ui.sheet.voiceKey;
    const language = V.model ?? voiceCompass;
    const usesCompass = language === voiceCompass || (V.vision_model ?? voiceCompass) === voiceCompass;
    const sharing = language ? t("voiceSharing", { name: language === voiceCompass ? t("compass") : language }) : t("voiceLocalOnly");
    return `<h4>${t("voiceTitle")}</h4>
      <p class="sheet-note voice-sharing" id="voice-sharing">${esc(sharing)}${usesCompass ? " " + t("voiceQuota") : ""}</p>
      <p class="sheet-note">${t("voiceHint")}</p>
      <div role="status">${esc(t(V.enabled ? "voice_" + V.phase : "voiceOff"))}</div>
      ${V.error ? `<div role="alert" class="error-box">${esc(goText(V.error))}</div>` : ""}
      <div class="sheet-actions">${V.enabled
        ? `<button class="btn small danger" data-act="voice-disable">${t("voiceDisable")}</button>`
        : `<button class="btn small primary" data-act="voice-enable" aria-describedby="voice-sharing" ${ready ? "" : "disabled"}>${t("voiceEnable")}</button>`}</div>
      ${voiceModelControls(V)}
      <h4>${t("voiceBrowser")}</h4>
      <p class="sheet-note">${t("voicePairHint")}</p>
      <div class="sheet-actions">
        ${secret ? `<button class="btn small" data-act="voice-copy">${t("voiceCopy")}</button>` : ""}
        ${V.paired || secret ? `<button class="btn small danger" data-act="voice-unpair">${t("voiceUnpair")}</button>`
          : `<button class="btn small" data-act="voice-pair">${t("voicePair")}</button>`}
      </div>`;
  }

  function voiceModelControls(V) {
    const models = new Set([voiceCompass, ...(state.models || []).filter((id) => /^[A-Za-z0-9][A-Za-z0-9_:.+/-]{0,127}$/.test(id))]);
    const draft = ui.sheet.voiceDraft || {};
    const busy = ui.sheet.voiceSaving || V.phase === "recording" || V.phase === "processing";
    const choice = (field, label) => {
      const value = draft[field] ?? V[field] ?? voiceCompass;
      const missing = value && !models.has(value);
      return `<label class="setting"><span>${t(label)}</span>
        <select data-change="voice-model" data-id="${field}" aria-describedby="${label}-hint voice-provider" ${busy ? "disabled" : ""}>
          ${[...models].map((id) => `<option value="${esc(id)}" ${id === value ? "selected" : ""}>${id === voiceCompass ? t("voiceCompass") : esc(id)}</option>`).join("")}
          ${missing ? `<option selected disabled value="${esc(value)}">${t("voiceUnavailable")} · ${esc(value)}</option>` : ""}
          <option value="" ${!value ? "selected" : ""}>${t("off")}</option>
        </select></label>
        <p id="${label}-hint" class="sheet-note">${t(label + "Hint")}</p>`;
    };
    return `<h4>${t("voiceModels")}</h4>
      <div class="opts voice-models">
        ${choice("model", "voiceModel")}
        ${choice("vision_model", "voiceVision")}
        <p id="voice-provider" class="sheet-note">${t("voiceProviderHint")}</p>
        ${ui.sheet.voiceSaveError ? `<div role="alert" class="error-box">${esc(goText(ui.sheet.voiceSaveError))}</div>` : ""}
        <button class="btn small" data-act="voice-save" ${busy || !Object.keys(draft).length ? "disabled" : ""}>${t("voiceSave")}</button>
      </div>`;
  }

  function speechCudaControls(S) {
    if (S.installing || !S.ready || (!S.cuda_available && !S.cuda_installed)) return "";
    const locked = S.running || state.voice?.enabled;
    const installed = S.cuda_installed;
    const note = installed ? t("speechCudaInstalled") : t("speechCudaOffer", { size: gb(S.cuda_bytes) });
    const action = installed ? "ask-speech-cuda-remove" : "speech-cuda-install";
    return `<section aria-labelledby="speech-cuda-title">
      <h4 id="speech-cuda-title">${t("speechCuda")}</h4>
      ${S.cuda_error ? `<div class="error-box" role="alert">${esc(goText(S.cuda_error))}</div>` : ""}
      <p class="sheet-note" id="speech-cuda-note" role="status">${esc(note)}</p>
      ${installed && !locked && confirming("speech-cuda-remove")
        ? confirmRow(t("speechCudaConfirm"), "speech-cuda-remove", t("speechCudaRemove"))
        : `<div class="sheet-actions"><button class="btn small" data-act="${action}" aria-describedby="speech-cuda-note" ${locked ? "disabled" : ""}>${t(installed ? "speechCudaRemove" : "speechCudaInstall")}</button></div>`}
    </section>`;
  }

  function engineChoice(S) {
    if (!S.engine || !state.voice?.available) return "";
    const locked = state.voice.enabled || S.running || S.installing;
    return `<label class="setting"><span>${t("speechEngine")}</span>
      <select data-change="speech-engine" ${locked ? "disabled" : ""}>
        <option value="tinyasr" ${S.engine === "tinyasr" ? "selected" : ""}>TinyASR</option>
        <option value="whisper" ${S.engine === "whisper" ? "selected" : ""}>Whisper</option>
      </select></label>
      ${state.voice.enabled ? `<p class="sheet-note">${t("speechSwitch")}</p>` : ""}`;
  }

  function speechSheet() {
    if (liveAvailable() && state.voice.live) return livePanel(ui.sheet);
    if (liveAvailable() && ui.sheet.mode) return liveSetup(ui.sheet);
    const S = state.speech;
    const cuda = speechCudaControls(S);
    const removable = !S.installing && !S.running && !state.voice?.enabled;
    const tiny = S.engine === "tinyasr" && state.voice?.available;
    const tinyRemove = S.tiny_files && removable ? (confirming("speech-tiny-remove")
      ? confirmRow(t("speechTinyConfirm"), "speech-tiny-remove", t("delete"))
      : `<div class="sheet-actions end"><button class="btn small danger" data-act="ask-speech-tiny-remove">${t("speechTinyRemove")}</button></div>`) : "";
    const whisper = `<h4>${t("speechWhisper")}</h4><p class="sheet-note">${t("speechWhisperHint")}</p>`
      + statusBlock(whisperInfo(S))
      + (state.os === "darwin" ? `<p class="sheet-note">${t("speechMac")}</p>` : "")
      + cuda
      + (S.has_files && removable ? (confirming("speech-remove")
        ? confirmRow(t(S.cuda_installed ? "speechRemoveAll" : "speechRemove"), "speech-remove", t("delete"))
        : `<div class="${cuda ? "sheet-foot" : "sheet-actions end"}"><button class="btn small danger" data-act="ask-speech-remove">${t("speechWhisperRemove")}</button></div>`) : "");
    const live = liveAvailable() ? `<div class="live-offer">
      <button class="btn small" data-act="live-setup">${t("liveSetup")}</button><span class="plan">${t("liveNew")}</span>
    </div>` : "";
    return sheetHead(t("speechName"), t("speechHint")) + live + engineChoice(S)
      + (tiny ? `<p class="sheet-note">${t("speechTinyHint")}</p>` + statusBlock(tinyInfo(S)) : whisper)
      + voiceControls(state.voice)
      + tinyRemove
      + (tiny ? whisper : "");
  }

  function modelsSection() {
    return `<section aria-labelledby="h-models">
      <div class="sec-head"><h2 id="h-models">${t("models")}</h2></div>
      <ul class="rows">
        ${modelRow("row-local", "local-open", state.local.engine === "lingloop" ? "L" : "B", state.local.engine === "lingloop" ? "--h:205;--s:45%;--l:36%" : "--h:150;--s:42%;--l:34%", state.local.model_name, localInfo(state.local))}
        ${modelRow("row-speech", "speech-open", state.voice?.available && state.speech.engine === "tinyasr" ? "T" : "W", "--h:205;--s:45%;--l:36%", t("speechName"), speechInfo(state.speech))}
        ${modelRow("row-d1", "d1-open", state.decision.id === "d1" ? "d1" : "C", "--h:336;--s:58%;--l:46%", decisionName(state.decision), d1Info(state.decision))}
      </ul>
    </section>`;
  }

  function footer() {
    return `<footer class="foot"><button class="btn quiet" id="btn-settings" data-act="settings">${ICON.gear}${t("settings")}</button></footer>`;
  }

  // Re-rendering replaces the markup; keep keyboard focus on the same control.
  function focusSelector(el) {
    if (!el || el === document.body) return "";
    if (el.id) return "#" + CSS.escape(el.id);
    const d = el.dataset || {};
    const attrs = ["act", "change", "name", "id", "text", "format", "engine", "quant"].filter((k) => d[k] !== undefined)
      .map((k) => `[data-${k}="${CSS.escape(d[k])}"]`).join("");
    return attrs;
  }
  function swap(root, html) {
    if (root.__html === html) return;
    const active = document.activeElement;
    const sel = active && root.contains(active) ? focusSelector(active) : "";
    root.innerHTML = html;
    root.__html = html;
    if (sel) {
      const again = root.querySelector(sel);
      if (again) again.focus({ preventScroll: true });
    }
  }
  const editing = (root) => {
    const a = document.activeElement;
    return !!a && root.contains(a) && (a.tagName === "SELECT" || (a.tagName === "INPUT" && a.type !== "checkbox"));
  };

  let pending = false;
  function render() {
    if (!state) return;
    lang = state.language === "tr" ? "tr" : "en";
    document.documentElement.lang = lang;
    swap($app, header() + banners() + addressCard() + subsSection() + modelsSection() + footer());
    if (firstPaint) {
      firstPaint = false;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        $app.querySelectorAll(".cells i").forEach((el) => el.style.setProperty("--f", el.dataset.f));
      }));
    }
    renderSheet();
  }

  // --- sheets --------------------------------------------------------------------
  const sheetHead = (title, sub = "", lead = "") => `<div class="sheet-head">${lead}
      <div class="sheet-title"><h3 id="sheet-title">${title}</h3>${sub ? `<p class="sub">${sub}</p>` : ""}</div>
      <button class="icon-btn" data-act="sheet-close" aria-label="${t("close")}">${ICON.close}</button></div>`;

  function confirmRow(text, act, label, attrs = "") {
    return `<div class="confirm" role="group"><span>${esc(text)}</span>
      <span class="confirm-actions"><button class="btn small danger" data-act="${act}" ${attrs}>${esc(label)}</button>
      <button class="btn small quiet" data-act="cancel-confirm">${t("keep")}</button></span></div>`;
  }
  const confirming = (type, name) => ui.confirm && ui.confirm.type === type && (name === undefined || ui.confirm.name === name);

  function meter(r) {
    if (r.remaining === null || r.remaining === undefined) {
      return `<div class="meter"><span class="win" title="${esc(r.label)}">${esc(windowName(r))}</span><span class="when">${esc(r.detail || "")}</span></div>`;
    }
    const pct = Math.max(0, Math.min(100, r.remaining));
    const reset = r.reset_at ? (pct <= 0 ? resetText(r) : (resetText(r) ? `${resetText(r)} (${when(r.reset_at)})` : "")) : "";
    const kind = r.scope && r.window !== "custom" ? windowKind(r) : "";
    const whenLine = [kind, reset, r.detail].filter(Boolean).join(". ");
    return `<div class="meter ${pct < 20 ? "low" : ""}" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}" aria-label="${esc(windowName(r))}">
      <span class="win" title="${esc(r.label)}">${esc(windowName(r))}</span>
      ${cells(pct, false)}
      <span class="pct">${pctText(pct)}</span>
      ${whenLine ? `<span class="when ${pct <= 0 ? "urgent" : ""}">${esc(whenLine)}</span>` : ""}
    </div>`;
  }

  const refreshingNow = (a) => {
    const r = ui.refreshing;
    return !!r && r.name === a.name && r.since === (a.quota && a.quota.fetched_at) && Date.now() - r.at < 20000;
  };

  function accountSheet(name) {
    const a = (state.accounts || []).find((x) => x.name === name);
    if (!a) return null;
    const q = a.quota || {};
    let body;
    if (a.disabled) body = `<p class="sheet-note">${t("pausedNote")}</p>`;
    else if (q.status === "ok" && (q.rows || []).length) {
      body = `<div class="meters">${q.rows.map(meter).join("")}</div>`
        + (q.error ? `<p class="sheet-note warn">${esc(t("quotaError", { msg: q.error }))}</p>` : "");
    } else if (q.status === "loading") body = `<p class="sheet-note">${t("reading")}</p>`;
    else if (q.status === "error") body = `<p class="sheet-note warn">${esc(t("quotaError", { msg: q.error || "" }))}</p>`;
    else body = `<p class="sheet-note">${t("noQuota")}</p>`;
    const who = `${a.provider_name} (${whoOf(a)})`;
    const actions = confirming("account", a.name)
      ? confirmRow(t("removeConfirm", { name: who }), "remove", t("remove"), `data-name="${esc(a.name)}"`)
      : `<div class="sheet-actions">
          ${a.quota_supported && !a.disabled ? `<span class="updated">${q.fetched_at && q.status === "ok" ? esc(t("updated", { ago: ago(q.fetched_at) })) : ""}</span>
            ${refreshingNow(a) ? `<button class="btn small" disabled>${t("refreshing")}</button>`
              : `<button class="btn small" data-act="refresh-one" data-name="${esc(a.name)}">${t("refreshUsage")}</button>`}` : `<span class="updated"></span>`}
          <button class="btn small" data-act="disable" data-name="${esc(a.name)}" data-off="${!a.disabled}">${a.disabled ? t("resume") : t("pause")}</button>
          <button class="btn small danger" data-act="ask-remove" data-name="${esc(a.name)}">${t("remove")}</button>
        </div>`;
    const title = esc(a.provider_name) + (q.plan ? ` <span class="plan">${esc(q.plan)}</span>` : "");
    return sheetHead(title, esc(whoOf(a)), `<span class="badge big" style="--h:${a.hue}" aria-hidden="true">${esc(a.initials)}</span>`) + body + actions;
  }

  function statusBlock(info) {
    return `<div class="status-block">
      <div class="status-line"><span class="status-text ${info.tone || ""}">${info.dot ? `<span class="dot ${info.dot}"></span>` : ""}${esc(info.text)}</span>
        <span class="status-actions">${info.log ? `<button class="btn small quiet" data-act="logs">${t("showLog")}</button>` : ""}${actButton(info.act, info.dot === "on" || info.dot === "busy" ? "" : "primary")}</span></div>
      ${info.prog ? bar(info.prog) : ""}
    </div>`;
  }

  function visionText(L) {
    const v = L.plan.vision;
    const label = { gpu: t("visionGpu"), cpu: t("visionCpu"), off: t("visionOff"), builtin: t("visionBuiltin") }[v] || v;
    let why;
    if (v === "builtin") why = t("whyBuiltin");
    else if (L.vision_mode && L.vision_mode !== "auto") why = t("whyForced");
    else if (v === "gpu") why = t("whyGpu", { need: gb(L.plan.need_bytes + 960 * 1048576), budget: gb(L.plan.budget_bytes) });
    else if (v === "cpu") why = t("whyCpu");
    else why = t("whyOff");
    return `<span class="${v === "off" ? "vision-off" : "vision-on"}">${esc(label)}</span><span class="why">${esc(why)}</span>`;
  }

  function compassSheet() {
    const c = state.compass || {};
    const usd = (v) => "$" + (Math.round((v || 0) * 1e4) / 1e4).toFixed(2);
    const kv = (k, v) => `<div class="kv"><span class="k">${k}</span><span class="v">${v}</span></div>`;
    let body;
    if (c.status === "ok") {
      const p = compassPct(c);
      body = kv(t("compassPlan"), esc(c.tier || "free"))
        + kv(t("compassUsed"), `${usd(c.weekly_used_usd)} / ${usd(compassLimit(c))}`)
        + (p != null ? kv(t("compassLeft"), pctText(p)) : "")
        + (c.next_reset_at ? kv(t("compassReset"), when(c.next_reset_at)) : "")
        + (c.promotional_balance_usd ? kv(t("compassPromo"), usd(c.promotional_balance_usd)) : "")
        + (c.requests ? kv(t("compassRequests"), num(c.requests)) : "")
        + ((c.input_tokens || c.output_tokens) ? kv(t("compassTokens"), `${num(c.input_tokens || 0)} + ${num(c.output_tokens || 0)}`) : "")
        + `<p class="note">${t("updated", { ago: ago(c.fetched_at) })}${c.error ? ` · ${t("quotaError", { msg: esc(c.error) })}` : ""}</p>`;
    } else if (c.status === "error") {
      body = `<div class="error-box">${esc(c.error || t("compassErrorShort"))}</div>`;
    } else {
      body = `<p class="note">${esc(t("compassLoading"))}</p>`;
    }
    const busy = ui.compassBusy;
    // Sign-up and billing appear only when Murshid shared the extension's
    // device id; otherwise the panel tracks usage without selling anything.
    const subscribe = state.compass_subscribe_url
      ? `<button class="btn primary" data-act="open-url" data-url="${esc(state.compass_subscribe_url)}">${t("compassSubscribe")}</button>` : "";
    const account = state.compass_account_url
      ? `<button class="btn" data-act="open-url" data-url="${esc(state.compass_account_url)}">${t("compassAccount")}</button>` : "";
    return sheetHead(t("compass"), t("compassLede"))
      + body
      + `<div class="sheet-actions">
          ${subscribe}${account}
          <button class="btn small" data-act="compass-refresh" ${busy ? "disabled" : ""}>${busy ? t("refreshing") : t("refreshUsage")}</button>
        </div>`;
  }

  function localSheet() {
    const L = state.local;
    const installed = localInstalled(L);
    const busy = ["downloading", "installing", "starting", "stopping"].includes(L.phase);
    const isLL = L.engine === "lingloop";
    const engines = L.engines || ["bonsai"];
    const formats = L.formats || ["gguf"];
    const quants = L.quants || [];
    const warn = planWarning(L);
    const info = localInfo(L);
    if (L.phase === "downloading" && L.step) info.text = `${goText(L.step)}: ${info.text}`;
    const seg = (label, items, act, data, isOn, labelFor) =>
      `<span class="seg" role="group" aria-label="${t(label)}">${items.map((v) => `<button data-act="${act}" data-${data}="${v}" aria-pressed="${isOn(v)}" ${busy || L.phase === "running" ? "disabled" : ""}>${labelFor(v)}</button>`).join("")}</span>`;
    const engineCtl = engines.length > 1
      ? seg("engine", engines, "local-engine", "engine", (e) => e === L.engine, (e) => t(e === "lingloop" ? "engineLingLoop" : "engineBonsai"))
      : t("engineBonsai");
    const quantCtl = seg("quant", quants, "local-quant", "quant", (q) => q === (L.quant || "auto"), (q) => t(q === "q4" ? "quantQ4" : q === "iq3" ? "quantIQ3" : "quantAuto"));
    const fmt = formats.length > 1
      ? seg("format", formats, "local-format", "format", (f) => f === L.format, (f) => t(f === "mlx" ? "formatMLX" : "formatGGUF"))
      : t("formatGGUF");
    const ctxOptions = isLL ? [0, 2048, 4096, 8192, 16384, 32768] : [0, 8192, 16384, 32768, 65536, 131072, 262144];
    return sheetHead(esc(L.model_name), th("localLede", { id: `<span class="nowrap">${esc(L.model_id)}</span>` }))
      + statusBlock(info)
      + (warn && L.phase !== "running" ? `<p class="sheet-note warn">${esc(warn)}</p>` : "")
      + `<dl class="facts">
        <dt>${t("thisMachine")}</dt><dd>${esc(goText(L.system_summary))}</dd>
        <dt>${t("engine")}</dt><dd>${engineCtl}<span class="why">${t(isLL ? "lingloopNote" : "bonsaiNote")}</span></dd>
        ${isLL ? `<dt>${t("quant")}</dt><dd>${quantCtl}</dd>` : `<dt>${t("format")}</dt><dd>${fmt}<span class="why">${t(L.format === "mlx" ? "mlxNote" : "ggufNote")}</span></dd>`}
        <dt>${t("runtime")}</dt><dd>${esc(goText(L.plan.backend_label))}${!isLL && L.plan.gpu_layers > 0 && L.plan.gpu_layers < 64 ? `<span class="why">${t("layers", { n: L.plan.gpu_layers })}</span>` : ""}</dd>
        ${isLL ? "" : `<dt>${t("vision")}</dt><dd>${visionText(L)}</dd>`}
        <dt>${t("context")}</dt><dd>${esc(t("tokens", { n: num(L.plan.context) }))}</dd>
        ${installed ? `<dt>${t("onDisk")}</dt><dd>${gb(L.disk_bytes)}</dd>` : `<dt>${t("download")}</dt><dd>${gb(L.download_bytes)}</dd>`}
      </dl>
      ${isLL && !installed && L.phase === "idle" ? `<p class="sheet-note">${esc(t("warnBuild"))}</p>` : ""}
      <h4>${t("options")}</h4>
      <div class="opts">
        ${!isLL && L.format === "gguf" ? `<label class="setting"><span>${t("vision")}</span>
          <select data-change="local-vision">${["auto", "gpu", "cpu", "off"].map((v) => `<option value="${v}" ${L.vision_mode === v ? "selected" : ""}>${t(v)}</option>`).join("")}</select></label>` : ""}
        <label class="setting"><span>${t("context")}</span>
          <select data-change="local-context">${ctxOptions.map((c) => `<option value="${c}" ${state.local_context_setting === c ? "selected" : ""}>${c === 0 ? t("auto") : num(c)}</option>`).join("")}</select></label>
        <label class="toggle"><input type="checkbox" data-change="local-autostart" ${L.auto_start ? "checked" : ""}>${t("startWith")}</label>
      </div>
      ${installed || L.disk_bytes > 0 ? (confirming("local-remove")
        ? confirmRow(t("removeFilesConfirm", { size: gb(L.disk_bytes) }), "local-remove", t("delete"))
        : `<div class="sheet-actions end"><button class="btn small danger" data-act="ask-local-remove" ${busy ? "disabled" : ""}>${t("removeFiles")}</button></div>`) : ""}`;
  }

  function decisionSheet() {
    const D = state.decision;
    const info = d1Info(D);
    if (D.phase === "downloading" && D.step) info.text = `${goText(D.step)}: ${info.text}`;
    let test = "";
    if (D.phase === "ready") {
      test = `<div class="test"><button class="btn small" data-act="d1-test" ${ui.test === "running" ? "disabled" : ""}>${ui.test === "running" ? t("testing") : t("test")}</button>
        ${ui.test && ui.test !== "running" ? `<span class="result">${esc(ui.test)}</span>` : ""}</div>`;
    }
    const busy = ["downloading", "installing", "loading"].includes(D.phase);
    const other = (D.models || []).find((m) => !m.active);
    let otherFiles = "";
    if (other && other.disk_bytes > 0) {
      const vars = { name: modelShort(other.id), size: gb(other.disk_bytes) };
      otherFiles = confirming("d1-remove-other")
        ? confirmRow(t("deleteOtherConfirm", vars), "d1-remove-other", t("delete"), `data-model="${esc(other.id)}"`)
        : `<div class="sheet-actions end"><button class="btn small quiet" data-act="ask-d1-remove-other" ${busy ? "disabled" : ""}>${esc(t("deleteOther", vars))}</button></div>`;
    }
    return sheetHead(esc(decisionName(D)), t("decisionLede"))
      + statusBlock(info) + test
      + `<dl class="facts">
        <dt>${t("decisionModel")}</dt><dd>${esc(modelShort(D.id))}${other ? ` <button class="btn small quiet" data-act="d1-model" data-model="${esc(other.id)}" ${busy ? "disabled" : ""}>${esc(t("useModel", { name: modelShort(other.id) }))}</button>` : ""}</dd>
        <dt>${t("endpoint")}</dt><dd><button class="chip-code" data-act="copy" data-text="${esc(D.endpoint)}" title="${t("copy")}">POST /companion/v1/decide</button></dd>
        ${D.runtime ? `<dt>${t("runtime")}</dt><dd>${esc(goText(D.runtime))}</dd>` : ""}
        ${D.requests ? `<dt>${t("served")}</dt><dd>${esc(t("servedValue", { n: num(D.requests), ms: Math.round(D.last_latency_ms || 0) }))}</dd>` : ""}
        ${D.installed ? `<dt>${t("onDisk")}</dt><dd>${gb(D.disk_bytes)}</dd>` : `<dt>${t("download")}</dt><dd>${gb(D.download_bytes)}</dd>`}
        <dt>${t("license")}</dt><dd>${esc(D.license)}</dd>
      </dl>
      ${D.installed ? (confirming("d1-remove")
        ? confirmRow(t("removeFilesConfirm", { size: gb(D.disk_bytes) }), "d1-remove", t("delete"))
        : `<div class="sheet-actions end"><button class="btn small danger" data-act="ask-d1-remove" ${busy ? "disabled" : ""}>${t("removeFiles")}</button></div>`) : ""}
      ${otherFiles}`;
  }

  // Updates: the automatic-install switch, where the update stands, and a
  // button to check or install now. Development builds never update.
  function updateSection(s) {
    const u = s.update || {};
    if (u.dev) return "";
    const busy = ["checking", "downloading", "installing"].includes(u.state);
    let status = "";
    switch (u.state) {
      case "checking": status = t("updChecking"); break;
      case "downloading": {
        const p = u.progress;
        status = t("updDownloading", { v: u.latest }) + (p && p.total ? ` ${Math.floor((p.done / p.total) * 100)}%` : "");
        break;
      }
      case "installing": status = t("updInstalling", { v: u.latest }); break;
      case "ready": status = t("updReady", { v: u.latest }); break;
      case "error": status = t("updFailed", { e: u.error }); break;
      default: status = u.latest ? t("updAvailable", { v: u.latest }) : (u.checked_at ? t("updCurrent") : "");
    }
    const notes = [status ? `<p class="sheet-note${u.state === "error" ? " warn" : ""}">${esc(status)}</p>` : ""];
    if (u.latest && !u.supported && u.reason) notes.push(`<p class="sheet-note warn">${esc(u.reason)}</p>`);
    const action = u.latest && u.supported
      ? `<button class="btn small primary" data-act="update-install" ${busy ? "disabled" : ""}>${esc(t("updInstall", { v: u.latest }))}</button>`
      : `<button class="btn small" data-act="update-check" ${busy ? "disabled" : ""}>${t("updCheck")}</button>`;
    const page = u.latest && !u.supported ? ` <button class="link" data-act="update-page">${t("updPage")}</button>` : "";
    return `<h4>${t("updates")}</h4>
      <div class="opts">
        <label class="toggle"><input type="checkbox" data-change="auto-update" ${u.auto ? "checked" : ""}>${t("updAuto")}</label>
        <p class="sheet-note">${t("updAutoHelp")}</p>
        ${notes.join("")}
        <div>${action}${page}</div>
      </div>`;
  }

  function developerIDE(ide) {
    if (!ide?.available) return "";
    const { phase, enabled, version } = ide;
    const status = { installing: "phase_installing", starting: "ideStarting", ready: "ready", running: "running", stopping: "stopping" }[phase];
    const installed = ["ready", "starting", "running", "stopping"].includes(phase);
    const canOpen = enabled && (phase === "ready" || phase === "running");
    const button = (act, label, cls = "") => actButton(["ide-" + act, t(label), ui.ideBusy], cls);
    return `<section id="developer-ide" aria-labelledby="ide-heading">
      <h4 id="ide-heading">${t("ideTitle")}</h4>
      <div class="opts">
        <label class="toggle"><input type="checkbox" data-change="developer-ide" aria-describedby="ide-help ide-models ide-access"
          ${enabled ? "checked" : ""} ${ui.ideBusy || phase === "stopping" ? "disabled" : ""}>${t("ideEnable")}</label>
        <p class="sheet-note" id="ide-help">${t(installed ? (state.os === "linux" ? "ideLinux" : "ideTray") : "ideSetup")}</p>
        <p class="sheet-note" id="ide-models">${t("ideModels")}</p>
        <p class="sheet-note" id="ide-access">${t("ideAccess")}</p>
        ${phase === "error" || ide.error ? `<div class="error-box" role="alert">${esc(goText(ide.error) || t("ideError"))}</div>` : ""}
        ${status || phase === "error" ? `<div class="ide-actions">
          ${status ? `<span class="status-text" role="status"><span class="dot ${canOpen ? "on" : "busy"}"></span>${t(status)}${canOpen && version ? " · " + esc(version) : ""}</span>` : ""}
          ${phase === "installing" ? button("disable", "cancel") : ""}
          ${phase === "error" ? button("enable", "retry") : ""}
          ${canOpen ? button("open", "ideOpen", "primary") : ""}
          ${phase === "running" ? button("stop", "stop") : ""}
        </div>` : ""}
      </div>
    </section>`;
  }

  async function changeIDE(action) {
    if (ui.ideBusy || !state.developer_ide?.available) return;
    ui.ideBusy = true;
    renderSheet();
    try { await api("POST", "/developer-ide/" + action); }
    catch (e) { toast(goText(e.message)); }
    finally { ui.ideBusy = false; renderSheet(); }
  }

  function settingsSheet() {
    const s = state;
    const compassTier = s.compass && s.compass.tier ? s.compass.tier : "";
    const compassServable = compassTier !== "" && compassTier !== "free" && !s.network;
    const models = s.models || [];
    const copyRow = (label, value) => `<div class="kv"><span class="k">${label}</span><span class="v mono" title="${esc(value)}">${esc(value)}</span>
      <button class="btn small" data-act="copy" data-text="${esc(value)}">${t("copy")}</button></div>`;
    let network = "";
    if (s.network) {
      const urls = s.network_urls || [];
      network = (urls.length ? urls.map((u) => copyRow(t("otherDevices"), u)).join("") : `<p class="sheet-note warn">${t("noNetworkAddr")}</p>`)
        + `<div class="kv"><span class="k">${t("apiKey")}</span><span class="v mono">${esc(maskKey(s.api_key))}</span>
          <span class="kv-actions"><button class="btn small quiet" data-act="toggle-key">${ui.showKey ? t("hide") : t("show")}</button>
          <button class="btn small" data-act="copy" data-text="${esc(s.api_key)}">${t("copy")}</button></span></div>`
        + (confirming("rotate") ? confirmRow(t("newKeyConfirm"), "rotate", t("newKey"))
          : `<div><button class="btn small danger" data-act="ask-rotate">${t("newKey")}</button></div>`);
    }
    return sheetHead(t("settings"))
      + `<div class="opts">
        <label class="toggle"><input type="checkbox" data-change="autostart" ${s.autostart ? "checked" : ""} ${s.translocated ? "disabled" : ""}>${t("startLogin")}</label>
        <label class="toggle"><input type="checkbox" data-change="show-all-usage" ${s.show_all_usage ? "checked" : ""}>${t("showAllUsage")}</label>
        <label class="setting"><span>${t("language")}</span><select data-change="language"><option value="en" ${lang === "en" ? "selected" : ""}>English</option><option value="tr" ${lang === "tr" ? "selected" : ""}>Türkçe</option></select></label>
      </div>
      ${developerIDE(s.developer_ide)}
      <h4>${t("otherDevices")}</h4>
      <div class="opts">
        <label class="toggle"><input type="checkbox" data-change="network" ${s.network ? "checked" : ""}>${t("networkToggle")}</label>
        <p class="sheet-note">${t("networkHelp")}</p>
        ${network}
      </div>
      <h4>${t("compassServeTitle")}</h4>
      <div class="opts">
        <label class="toggle"><input type="checkbox" data-change="serve-compass" ${s.serve_compass ? "checked" : ""} ${compassServable ? "" : "disabled"}>${t("compassServe")}</label>
        <p class="sheet-note">${compassServable || s.serve_compass ? t("compassServeHelp") : (s.network ? t("compassServeNetwork") : t("compassServePaid"))}</p>
      </div>
      <h4>${t("connection")}</h4>
      <div class="opts">
        <div class="kv"><label class="k" for="port-input">${t("port")}</label><span class="v"><input type="number" min="1024" max="65535" id="port-input" value="${esc(ui.portDraft ?? s.preferred_port)}"></span>
          <button class="btn small" data-act="port">${t("apply")}</button></div>
        ${copyRow(t("otherFormats"), s.base_url)}
        <div class="kv"><span class="k">${t("modelsLabel")}</span><span class="v">${models.length ? t("modelsCount", { n: models.length }) : t("modelsNone")}</span>
          ${models.length ? `<button class="btn small quiet" data-act="toggle-models" aria-expanded="${ui.showModels}">${ui.showModels ? t("hideList") : t("showList")}</button>` : ""}</div>
        ${ui.showModels && models.length ? `<ul class="chips">${models.map((m) => `<li><button data-act="copy" data-text="${esc(m)}" title="${t("copy")}">${esc(m)}</button></li>`).join("")}</ul>` : ""}
      </div>
      ${updateSection(s)}
      ${s.show_hermes_install ? `<details class="advanced" data-key="advanced" ${ui.sheet.advanced ? "open" : ""}>
        <summary id="settings-advanced">${t("advanced")}</summary>
        <div class="opts">
          <p class="sheet-note">${t("installHermesHint")}</p>
          <div><button class="btn small" data-act="install-hermes">${t("installHermes")}</button></div>
        </div>
      </details>` : ""}
      <div class="sheet-foot">
        <button class="link" data-act="logs">${t("logFile")}</button>
        <span>${esc(t("version", { v: s.version }))}</span>
      </div>
      ${confirming("quit") ? confirmRow(t("quitConfirm"), "quit", t("quit"))
        : `<div class="sheet-actions"><button class="btn small danger" data-act="ask-quit">${t("quit")}</button></div>`}`;
  }

  function providerRow(p) {
    return `<li><button data-act="pick" data-id="${p.id}">
      <span class="badge" style="--h:${p.hue}" aria-hidden="true">${esc(p.initials)}</span>
      <span class="ptxt"><span class="pname">${esc(p.name)}</span><span class="pprod">${esc(productText(p))}</span></span>
      <span class="ptag">${p.flow === "device" ? t("deviceFlow") : t("browserFlow")}</span></button></li>`;
  }

  function addSheet(s) {
    const prov = s.provider && state.providers.find((p) => p.id === s.provider);
    const name = prov ? prov.name : "";
    if (s.view === "pick") {
      const primary = state.providers.filter((p) => p.primary), rest = state.providers.filter((p) => !p.primary);
      return sheetHead(t("pickTitle"), t("pickSub"))
        + `<ul class="providers">${primary.map(providerRow).join("")}</ul>
        ${rest.length ? `<details class="more" ${s.more ? "open" : ""} data-key="sheet-more"><summary>${t("more")}</summary><ul class="providers">${rest.map(providerRow).join("")}</ul></details>` : ""}`;
    }
    if (s.view === "wait") {
      const st = s.start || {};
      let host = "";
      try { host = new URL(st.url).host; } catch (_) {}
      const cancel = `<div class="sheet-actions"><button class="btn small" data-act="sheet-cancel">${t("cancel")}</button></div>`;
      if (st.flow === "device") {
        return sheetHead(esc(t("waitTitle", { name })), t("waitDevice"))
          + `<div class="code-big">${esc(st.user_code || "")}</div>
          <div class="row"><button class="btn primary" data-act="open-url" data-url="${esc(st.url)}">${t("openPage")}${host ? " (" + esc(host) + ")" : ""}</button>
          <button class="btn" data-act="copy" data-text="${esc(st.user_code || "")}">${t("copyCode")}</button></div>
          <div class="waiting"><span class="spinner"></span>${esc(t("waiting", { name }))}</div>` + cancel;
      }
      return sheetHead(esc(t("waitTitle", { name })), t("waitBrowser"))
        + `<div class="waiting"><span class="spinner"></span>${esc(t("waiting", { name }))}</div>
        <div class="row"><button class="btn" data-act="open-url" data-url="${esc(st.url || "")}" ${st.url ? "" : "disabled"}>${t("openAgain")}</button></div>
        <details class="more" data-key="paste" ${s.paste ? "open" : ""}><summary>${t("noReturn")}</summary>
          <div class="paste"><span class="sheet-note">${t("pasteHelp")}</span>
          <input type="text" id="paste-url" placeholder="${t("pastePh")}" autocomplete="off" spellcheck="false" value="${esc(s.pasteValue || "")}" aria-label="${t("pasteHelp")}">
          <div><button class="btn primary" data-act="paste-submit">${t("submit")}</button></div>
          ${s.pasteError ? `<div class="error-box">${esc(s.pasteError)}</div>` : ""}</div></details>` + cancel;
    }
    if (s.view === "done") {
      return sheetHead(esc(t("doneTitle", { name })), t("doneSub"), `<span class="success-mark" aria-hidden="true">✓</span>`)
        + `<div class="sheet-actions"><button class="btn primary" data-act="sheet-close">${t("done")}</button></div>`;
    }
    return sheetHead(t("failTitle")) + `<div class="error-box">${esc(s.error || "")}</div>
      <div class="sheet-actions"><button class="btn primary" data-act="pick" data-id="${esc(s.provider)}">${t("retry")}</button></div>`;
  }

  // Sheets in the same family share one window, so moving from "pick" to
  // "wait" does not replay the opening animation.
  const sheetFamily = (s) => {
    if (s.view === "speech" && state.voice?.live) return "live-session";
    if (s.view === "speech" && s.mode) return "live-setup";
    return ["pick", "wait", "done", "error"].includes(s.view) ? "add" : s.view + ":" + (s.name || "");
  };

  function renderSheet() {
    const s = ui.sheet;
    if (!s) {
      if ($sheet.firstChild) { $sheet.innerHTML = ""; $sheet.__family = ""; }
      $app.inert = false;
      return;
    }
    const family = sheetFamily(s);
    const sameView = $sheet.__family === family && $sheet.__view === s.view;
    if (sameView && editing($sheet)) {
      pending = true;
      if (s.live) updateLive(s);
      return;
    }
    let html;
    switch (s.view) {
      case "account": html = accountSheet(s.name); break;
      case "compass": html = compassSheet(); break;
      case "local": html = localSheet(); break;
      case "speech": html = speechSheet(); break;
      case "decision": html = decisionSheet(); break;
      case "hermes-create":
        html = sheetHead(t("agentTitle"), t("agentHint")) + `
          <label for="agent-name">${t("agentName")}</label>
          <input id="agent-name" type="text" maxlength="64" autocomplete="off" autocapitalize="off" spellcheck="false"
            value="${esc(s.draft || "")}" ${ui.agentBusy ? "disabled" : ""}>
          ${s.error ? `<p class="error-box" role="alert">${t("agentFailed")}</p>` : ""}
          <div class="sheet-actions"><button class="btn primary" data-act="agent-create" ${ui.agentBusy ? "disabled" : ""}>
          ${t(ui.agentBusy ? "agentBusy" : "agentCreate")}</button></div>`;
        break;
      case "settings": html = settingsSheet(); break;
      default: html = addSheet(s);
    }
    if (html === null) { closeSheet(); return; } // the account went away
    let box = $sheet.querySelector(".sheet");
    const fresh = !box || $sheet.__family !== family;
    if (fresh) {
      $sheet.innerHTML = `<div class="scrim" data-act="scrim"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabindex="-1"></div></div>`;
      box = $sheet.querySelector(".sheet");
      box.__html = "";
    }
    const viewChanged = $sheet.__view !== s.view;
    $sheet.__family = family;
    $sheet.__view = s.view;
    swap(box, html);
    if (family === "live-session") {
      updateLive(s);
      if (fresh) refreshLive(s);
    }
    $app.inert = true;
    // A new sheet (or a new step of adding a subscription) takes focus itself,
    // so screen readers announce its title and Tab starts at its first control.
    if (fresh || viewChanged || !box.contains(document.activeElement)) box.focus({ preventScroll: true });
  }

  function openSheet(sheet, returnId) {
    ui.sheet = sheet;
    ui.confirm = null;
    if (returnId) ui.returnId = returnId;
    renderSheet();
  }
  function closeSheet() {
    ui.sheet = null;
    ui.confirm = null;
    ui.portDraft = null;
    renderSheet();
    const back = ui.returnId && document.getElementById(ui.returnId);
    if (back) back.focus({ preventScroll: true });
  }

  function syncLogin() {
    const s = ui.sheet;
    if (!s || s.view !== "wait" || !s.start) return;
    const l = (state.logins || []).find((x) => x.state === s.start.state);
    if (!l) return;
    if (l.status === "ok") { ui.sheet = { view: "done", provider: s.provider }; renderSheet(); }
    else if (l.status === "error") { ui.sheet = { view: "error", provider: s.provider, error: l.error }; renderSheet(); }
  }

  async function startLogin(id) {
    ui.sheet = { view: "wait", provider: id, start: null };
    renderSheet();
    const still = () => ui.sheet && ui.sheet.view === "wait" && ui.sheet.provider === id && !ui.sheet.start;
    try {
      const st = await api("POST", "/accounts/login", { provider: id });
      if (still()) ui.sheet = { view: "wait", provider: id, start: st };
      else if (st.state) run(api("DELETE", "/accounts/login/" + encodeURIComponent(st.state))); // closed meanwhile
    } catch (e) {
      if (still()) ui.sheet = { view: "error", provider: id, error: e.message };
    }
    renderSheet();
  }

  // --- actions ------------------------------------------------------------------
  const run = (p) => p.catch((e) => toast(goText(e.message)));
  const reRender = () => { render(); };

  document.addEventListener("click", async (ev) => {
    const el = ev.target.closest("[data-act]");
    if (!el || el.disabled) return;
    const act = el.dataset.act;
    if (act === "scrim" && ev.target !== el) return;
    const name = el.dataset.name;
    switch (act) {
      case "copy": copy(el.dataset.text); break;
      case "toggle-key": ui.showKey = !ui.showKey; reRender(); break;
      case "toggle-models": ui.showModels = !ui.showModels; reRender(); break;
      case "welcomed": ui.welcomedLocal = true; reRender(); run(api("PATCH", "/settings", { welcomed: true })); break;
      case "add": openSheet({ view: "pick" }, "btn-add"); break;
      case "account": openSheet({ view: "account", name }, el.id); break;
      case "local-open": openSheet({ view: "local" }, "row-local"); break;
      case "d1-open": openSheet({ view: "decision" }, "row-d1"); break;
      case "compass-open": openSheet({ view: "compass" }, "row-compass"); break;
      case "compass-refresh":
        ui.compassBusy = true; reRender();
        run(api("POST", "/compass/refresh"));
        setTimeout(() => { ui.compassBusy = false; reRender(); }, 15000);
        break;
      case "settings": openSheet({ view: "settings" }, "btn-settings"); break;
      case "ide-enable": case "ide-disable": case "ide-open": case "ide-stop":
        await changeIDE(act.slice(4)); break;
      case "pick": startLogin(el.dataset.id); break;
      case "scrim":
      case "sheet-close": closeSheet(); break;
      case "sheet-cancel":
        if (ui.sheet && ui.sheet.start) run(api("DELETE", "/accounts/login/" + encodeURIComponent(ui.sheet.start.state)));
        closeSheet(); break;
      case "open-url": run(api("POST", "/open", { target: "url", url: el.dataset.url })); break;
      case "paste-submit": {
        const s = ui.sheet;
        s.pasteValue = (document.getElementById("paste-url") || {}).value || "";
        s.paste = true;
        try {
          await api("POST", "/accounts/login/" + encodeURIComponent(s.start.state) + "/callback", { redirect_url: s.pasteValue });
          s.pasteError = "";
        } catch (e) { s.pasteError = e.message; }
        renderSheet();
        break;
      }
      case "refresh-one": {
        const a = state.accounts.find((x) => x.name === name);
        ui.refreshing = { name, since: a && a.quota && a.quota.fetched_at, at: Date.now() };
        reRender();
        setTimeout(reRender, 20500);
        run(api("POST", "/quotas/refresh", { name }));
        break;
      }
      case "disable": run(api("POST", "/accounts/" + encodeURIComponent(name) + "/disabled", { disabled: el.dataset.off === "true" })); break;
      case "ask-remove": ui.confirm = { type: "account", name }; reRender(); break;
      case "remove":
        ui.confirm = null;
        try { await api("DELETE", "/accounts/" + encodeURIComponent(name)); closeSheet(); }
        catch (e) { toast(e.message); reRender(); }
        break;
      case "cancel-confirm": ui.confirm = null; reRender(); break;
      case "local-install": run(api("POST", "/local/install", { format: state.local.format })); break;
      case "local-cancel": run(api("POST", "/local/cancel")); break;
      case "local-start": run(api("POST", "/local/start")); break;
      case "local-stop": run(api("POST", "/local/stop")); break;
      case "local-format": run(api("PATCH", "/local", { format: el.dataset.format })); break;
      case "local-engine": run(api("PATCH", "/local", { engine: el.dataset.engine })); break;
      case "local-quant": run(api("PATCH", "/local", { quant: el.dataset.quant })); break;
      case "ask-local-remove": ui.confirm = { type: "local-remove" }; reRender(); break;
      case "local-remove": ui.confirm = null; run(api("POST", "/local/remove", { format: state.local.format })); reRender(); break;
      case "live-setup":
        Object.assign(ui.sheet, { mode: "tiny", language: lang, port: "8000", consent: false });
        renderSheet();
        break;
      case "live-back":
        delete ui.sheet.mode;
        delete ui.sheet.liveError;
        renderSheet();
        break;
      case "live-start": {
        const s = ui.sheet;
        if (!s?.consent || s.starting || !liveAvailable() || liveBlocked(s.mode)) break;
        if (s.mode === "mini" && !document.getElementById("live-port").reportValidity()) break;
        s.starting = true;
        s.consent = false;
        delete s.liveError;
        renderSheet();
        try {
          await api("POST", "/voice/live/start", { consent: true, mode: s.mode, language: s.language, port: s.mode === "mini" ? Number(s.port) : 8000 });
        } catch (e) { s.liveError = e.message; }
        s.starting = false;
        if (s === ui.sheet) renderSheet();
        break;
      }
      case "live-control": await liveControl(ui.sheet, el); break;
      case "voice-enable": run(api("POST", "/voice/enable")); break;
      case "voice-disable": run(api("POST", "/voice/disable")); break;
      case "voice-save": {
        const sheet = ui.sheet;
        delete sheet.voiceSaveError;
        sheet.voiceSaving = true;
        renderSheet();
        try {
          await api("PATCH", "/voice/models", sheet.voiceDraft);
          Object.assign(state.voice, sheet.voiceDraft);
          delete sheet.voiceDraft;
          toast(t("voiceSaved"));
        } catch (e) { sheet.voiceSaveError = e.message; }
        sheet.voiceSaving = false;
        renderSheet();
        break;
      }
      case "voice-pair": {
        const sheet = ui.sheet;
        el.disabled = true;
        try {
          const result = await api("POST", "/voice/pair");
          if (ui.sheet === sheet) { sheet.voiceKey = result.key; renderSheet(); }
        } catch (e) { toast(e.message); el.disabled = false; }
        break;
      }
      case "voice-copy": if (ui.sheet?.voiceKey) copy(ui.sheet.voiceKey); break;
      case "voice-unpair":
        delete ui.sheet.voiceKey;
        run(api("POST", "/voice/unpair"));
        reRender(); break;
      case "speech-open": openSheet({ view: "speech" }, "row-speech"); break;
      case "speech-tiny-cancel": run(api("POST", "/speech/tiny/cancel")); break;
      case "ask-speech-tiny-remove": ui.confirm = { type: "speech-tiny-remove" }; reRender(); break;
      case "speech-tiny-remove": ui.confirm = null; run(api("POST", "/speech/tiny/remove")); reRender(); break;
      case "speech-install": run(api("POST", "/speech/install")); break;
      case "speech-cancel": run(api("POST", "/speech/cancel")); break;
      case "ask-speech-cuda-remove": ui.confirm = { type: "speech-cuda-remove" }; reRender(); break;
      case "speech-cuda-install":
      case "speech-cuda-remove":
        ui.confirm = null;
        el.disabled = true;
        try { await api("POST", act === "speech-cuda-install" ? "/speech/cuda/install" : "/speech/cuda/remove"); }
        catch (e) { toast(goText(e.message)); }
        el.disabled = false;
        reRender();
        break;
      case "ask-speech-remove": ui.confirm = { type: "speech-remove" }; reRender(); break;
      case "speech-remove": ui.confirm = null; run(api("POST", "/speech/remove")); reRender(); break;
      case "d1-install": run(api("POST", "/decision/install")); break;
      case "d1-cancel": run(api("POST", "/decision/cancel")); break;
      case "d1-load": run(api("POST", "/decision/load")); break;
      case "d1-unload": ui.test = null; run(api("POST", "/decision/unload")); break;
      case "ask-d1-remove": ui.confirm = { type: "d1-remove" }; reRender(); break;
      case "d1-remove": ui.confirm = null; run(api("POST", "/decision/remove")); reRender(); break;
      case "d1-model": ui.test = null; run(api("POST", "/decision/model", { model: el.dataset.model })); break;
      case "ask-d1-remove-other": ui.confirm = { type: "d1-remove-other" }; reRender(); break;
      case "d1-remove-other": ui.confirm = null; run(api("POST", "/decision/remove", { model: el.dataset.model })); reRender(); break;
      case "d1-test": {
        ui.test = "running"; reRender();
        try {
          const r = await api("POST", "/decision/test");
          const a = r.answers && r.answers.completion;
          ui.test = t("testResult", { choice: a ? a.choice : "?", p: a ? Math.round(a.confidence * 100) : 0, ms: Math.round((r.diagnostics && r.diagnostics.latency_ms) || 0) });
        } catch (e) { ui.test = e.message; }
        reRender();
        break;
      }
      case "logs": run(api("POST", "/open", { target: "logs" })); break;
      case "tray-setup": checkTray(ui.trayState === "manual" ? "" : ui.trayState === "enable" ? "enable" : "install"); break;
      case "tray-guide": run(api("POST", "/open", { target: "url", url: "https://extensions.gnome.org/extension/615/appindicator-support/" })); break;
      case "agent-create": {
        const sheet = ui.sheet;
        if (ui.agentBusy || sheet?.view !== "hermes-create") return;
        const input = document.getElementById("agent-name");
        const name = input.value;
        input.blur();
        if (!/^[a-z0-9][a-z0-9_-]{0,63}$/.test(name) || name === "default") {
          sheet.error = true; render(); document.getElementById("agent-name").focus(); return;
        }
        ui.agentBusy = true; sheet.error = false; render();
        try {
          await api("POST", "/hermes/create", { name });
          if (ui.sheet === sheet) closeSheet();
          toast(t("agentCreated"));
        } catch (_) { sheet.error = true; }
        finally { ui.agentBusy = false; render(); }
        break;
      }
      case "install-hermes": run(api("POST", "/open", { target: "url", url: "https://hermesagent.com/docs/getting-started/installation" })); break;
      case "update-check": run(api("POST", "/update/check")); break;
      case "update-install": run(api("POST", "/update/install")); break;
      case "update-page": run(api("POST", "/open", { target: "url", url: (state.update && state.update.page) || "https://github.com/webbrain-one/webbrain/releases" })); break;
      case "port": {
        const v = parseInt((document.getElementById("port-input") || {}).value, 10);
        if (!v || v === state.preferred_port) break;
        try { await api("PATCH", "/settings", { port: v }); ui.portNote = t("portChanged", { port: v }); closeSheet(); reRender(); }
        catch (e) { toast(e.message); }
        break;
      }
      case "ask-rotate": ui.confirm = { type: "rotate" }; reRender(); break;
      case "rotate": ui.confirm = null; run(api("POST", "/key/rotate")); reRender(); break;
      case "ask-quit": ui.confirm = { type: "quit" }; reRender(); break;
      case "quit": ui.confirm = null; run(api("POST", "/quit")); break;
    }
  });

  document.addEventListener("change", (ev) => {
    const el = ev.target.closest("[data-change]");
    if (!el) return;
    const v = el.type === "checkbox" ? el.checked : el.value;
    switch (el.dataset.change) {
      case "autostart": run(api("PATCH", "/settings", { autostart: v })); break;
      case "developer-ide": changeIDE(v ? "enable" : "disable"); break;
      case "network": run(api("PATCH", "/settings", { network: v })); break;
      case "serve-compass": run(api("PATCH", "/settings", { serve_compass: v })); break;
      case "auto-update": run(api("PATCH", "/settings", { auto_update: v })); break;
      case "show-all-usage": run(api("PATCH", "/settings", { show_all_usage: v })); break;
      case "language": lang = v; state.language = v; run(api("PATCH", "/settings", { language: v })); el.blur(); reRender(); break;
      case "local-vision": run(api("PATCH", "/local", { vision: v })); el.blur(); break;
      case "local-context": state.local_context_setting = parseInt(v, 10); run(api("PATCH", "/local", { context: parseInt(v, 10) })); el.blur(); break;
      case "local-autostart": run(api("PATCH", "/local", { auto_start: v })); break;
      case "speech-engine":
        ui.confirm = null;
        el.blur();
        el.disabled = true;
        run(api("PATCH", "/speech/engine", { engine: v }).catch(error => {
          el.disabled = false;
          el.value = state.speech.engine;
          reRender();
          throw error;
        }));
        break;
      case "live-consent":
        ui.sheet.consent = v;
        renderSheet();
        break;
      case "live-mode":
      case "live-language":
        ui.sheet[el.dataset.change === "live-mode" ? "mode" : "language"] = v;
        ui.sheet.consent = false;
        delete ui.sheet.liveError;
        el.blur();
        renderSheet();
        break;
      case "voice-model": {
        const field = el.dataset.id;
        delete ui.sheet.voiceSaveError;
        const draft = ui.sheet.voiceDraft ||= {};
        if (v === (state.voice[field] ?? voiceCompass)) delete draft[field];
        else draft[field] = v;
        el.blur();
        renderSheet();
        break;
      }
    }
  });

  document.addEventListener("toggle", (ev) => {
    const d = ev.target;
    if (!(d instanceof HTMLDetailsElement) || !d.dataset.key || !ui.sheet) return;
    if (d.dataset.key === "paste") ui.sheet.paste = d.open;
    if (d.dataset.key === "sheet-more") ui.sheet.more = d.open;
    if (d.dataset.key === "advanced") ui.sheet.advanced = d.open;
  }, true);

  document.addEventListener("focusout", () => { if (pending) { pending = false; setTimeout(render, 0); } });
  document.addEventListener("input", (ev) => {
    if (ev.target.id === "live-port") {
      ui.sheet.port = ev.target.value;
      ui.sheet.consent = false;
      const consent = $sheet.querySelector('[data-change="live-consent"]');
      if (consent) consent.checked = false;
      $sheet.querySelector('[data-act="live-start"]').disabled = true;
    }
    if (ev.target.id === "live-edit" && ui.sheet?.edit) ui.sheet.edit.text = ev.target.value;
    if (ev.target.id === "agent-name" && ui.sheet) ui.sheet.draft = ev.target.value;
    if (ev.target.id === "paste-url" && ui.sheet) ui.sheet.pasteValue = ev.target.value;
    if (ev.target.id === "port-input") ui.portDraft = ev.target.value; // kept across live updates
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" && ev.target.id === "agent-name") { ev.preventDefault(); document.querySelector('[data-act="agent-create"]').click(); return; }
    if (ev.key === "Enter" && ev.target.id === "port-input") { ev.preventDefault(); document.querySelector('[data-act="port"]').click(); return; }
    if (ev.key !== "Escape") return;
    if (ui.confirm) { ui.confirm = null; reRender(); }
    else if (ui.sheet) closeSheet();
  });

  // --- live state -----------------------------------------------------------------
  function applyState(s) {
    const firstState = !state;
    if (ui.sheet?.view === "speech" && s.voice?.live !== state?.voice?.live) {
      delete ui.sheet.live;
      delete ui.sheet.edit;
      delete ui.sheet.liveError;
      ui.sheet.consent = false;
    }
    state = s;
    if (state.local_context_setting === undefined) state.local_context_setting = s.local_context ?? 0;
    connected = true;
    render();
    syncLogin();
    if (firstState) refreshIfStale();
  }

  // Usage refreshes every few minutes in the background; opening the panel
  // asks for fresh numbers when the last ones are older than two minutes.
  function refreshIfStale() {
    const stale = (state.accounts || []).some((a) => a.quota_supported && !a.disabled && a.quota && a.quota.status === "ok"
      && Date.now() - new Date(a.quota.fetched_at).getTime() > 120000);
    const c = state.compass || {};
    const compassStale = c.status === "ok" && Date.now() - new Date(c.fetched_at).getTime() > 120000;
    if ((stale || compassStale) && !state.quota_busy) run(api("POST", "/quotas/refresh", {}));
  }

  function listen() {
    const es = new EventSource("/companion/api/events?key=" + encodeURIComponent(key));
    es.addEventListener("state", (e) => applyState(JSON.parse(e.data)));
    es.onerror = () => {
      connected = false;
      render();
    };
  }

  const fallback = (msg) => {
    $app.innerHTML = `<header class="top"><img src="static/logo-64.png" alt="" width="34" height="34"><h1>WebBrain Companion</h1></header><p class="empty">${msg}</p>`;
  };
  function openView(view) {
    if (view === "hermes-create" && state.os === "linux") openSheet({ view }, "btn-settings");
    else if (view === "voice-models") openSheet({ view: "speech" }, "row-speech");
    else if (view === "add") openSheet({ view: "pick" }, "btn-add");
    else if (view === "settings") openSheet({ view: "settings" }, "btn-settings");
    else if (view === "compass") openSheet({ view: "compass" }, "row-compass");
    else if (view === "speech") openSheet({ view: "speech" }, "row-speech");
    else if (view === "local") openSheet({ view: "local" }, "row-local");
    else if (view === "decision") openSheet({ view: "decision" }, "row-d1");
    else if (view.startsWith("account:")) {
      const name = view.slice(8);
      const i = (state.accounts || []).findIndex((a) => a.name === name);
      if (i >= 0) openSheet({ view: "account", name }, "acc-" + i);
    }
  }

  // The companion's own panel window stays open: a tray item that asks for
  // a view changes the fragment of this page instead of opening another one.
  // A view asked for before the first state arrives opens once it does.
  let pendingView = startView;
  window.addEventListener("hashchange", () => {
    const view = new URLSearchParams(location.hash.slice(1)).get("view") || "";
    history.replaceState(null, "", location.pathname);
    if (!view) return;
    if (state) openView(view);
    else pendingView = view;
  });

  // Like an app window: the browser's context menu only where there is text
  // to edit or copy.
  document.addEventListener("contextmenu", (ev) => {
    if (ev.target instanceof Element && ev.target.closest("input, textarea, [contenteditable]")) return;
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed) return;
    ev.preventDefault();
  });

  if (!key) { fallback(t("tokenMissing")); return; }
  api("GET", "/state").then((s) => {
    applyState(s);
    openView(pendingView);
    checkTray();
    window.addEventListener("focus", () => { if (ui.trayState && ui.trayState !== "unzip") checkTray(); });
    listen();
  }).catch((e) => fallback(`${esc(e.message)}. ${t("tokenMissing")}`));
  setInterval(() => { if (state) render(); }, 30000); // keep countdowns fresh
})();
