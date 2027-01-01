package app

import (
	"context"
	"errors"
	"regexp"
	"slices"
	"strings"
	"unicode"
	"unicode/utf8"

	"github.com/esokullu/webbrain-systray/internal/desktop"
	"github.com/esokullu/webbrain-systray/internal/settings"
)

var (
	// Natural imperatives use the existing restricted action classifier.
	// Ordinary conversation gets a text-only response with no execution path.
	liveImperative    = regexp.MustCompile(`(?i)^(?:(?:please|can you|could you|would you|lütfen) )?(?:(?:summarize this|read this)(?:[.!?]*$| )|(?:open|switch|launch|go to|visit|navigate|scroll|search|find|look up|fill|send|write|move|copy|paste|close|create|download|book|show me|turn on|turn off|start|ara|bul|aç) )`)
	liveTurkishAction = regexp.MustCompile(`(?i) (?:aç|kapat|geç|ara|bul|özetle|kaydır|göster|kopyala|yapıştır|gönder|indir|oluştur|yaz|başlat)(?:(?:[aeıiuü]r|y?[ae]bilir) m[ıiuü]s[ıiuü]n(?:[ıiuü]z)?)?(?:[.!?]*$|,? (?:ve|sonra) )`)
	liveSeparator     = regexp.MustCompile(`(?i),? (?:and then|then|ve sonra|sonra) `)
)

func liveShortcut(text string) voiceCommand {
	if cmd := parseVoice(text); cmd.Type != "" {
		return cmd
	}
	// Polite forms must still resolve to a complete, fixed shortcut.
	// Never strip words from a reviewed task or a model prompt.
	s := strings.TrimRight(strings.ToLower(strings.Join(strings.Fields(text), " ")), ".!?")
	for _, prefix := range []string{"could you ", "can you ", "would you ", "please ", "lütfen "} {
		s = strings.TrimPrefix(s, prefix)
	}
	s = strings.TrimSuffix(strings.TrimSuffix(s, ", please"), " please")
	for _, suffix := range []string{" açar mısın", " açabilir misin", " açar mısınız", " açabilir misiniz"} {
		if app, ok := strings.CutSuffix(s, suffix); ok {
			s = app + " aç"
			break
		}
	}
	if app, ok := strings.CutSuffix(s, " uygulamasını aç"); ok {
		s = app + " aç"
	}
	switch s {
	case "open calculator", "hesap makinesi aç", "hesap makinesini aç":
		return voiceCommand{Type: "open", Text: "com.apple.calculator"}
	}
	if cmd := parseVoice(s); cmd.Type != "" && cmd.Type != "ask" && cmd.Type != "act" && cmd.Type != "desktop" {
		return cmd
	}
	return voiceCommand{}
}

// Only split a sequence when every clause is an exact allowlisted launch.
// A mixed request such as "open Notes then send …" must stay intact.
func localLaunches(text string) []voiceCommand {
	parts := liveSeparator.Split(text, -1)
	if len(parts) < 2 || len(parts) > 4 {
		return nil
	}
	commands := make([]voiceCommand, 0, len(parts))
	for _, part := range parts {
		command := liveShortcut(part)
		if command.Type != "open" {
			return nil
		}
		commands = append(commands, command)
	}
	return commands
}

func liveDestination(job liveJob) voiceCommand {
	command := liveShortcut(job.Text)
	if len(job.targets) > 0 && (command.Type == "" || command.Type == "scroll_up" || command.Type == "scroll_down") {
		return voiceCommand{Type: "desktop", Text: job.Text}
	}
	if command.Type != "" {
		return command
	}
	if desktop.IsLiveControl(job.Text) {
		return voiceCommand{Type: "desktop", Text: job.Text}
	}
	if liveImperative.MatchString(job.Text) || liveTurkishAction.MatchString(job.Text) {
		return voiceCommand{Type: "interpret", Text: job.Text}
	}
	return voiceCommand{Type: "dialogue", Text: job.Text}
}

func (a *App) executeLive(ctx context.Context, s *voiceSession, job liveJob, prefs settings.Settings) error {
	if err := ctx.Err(); err != nil {
		return err
	}
	if job.Review || !desktop.ValidLiveText(job.Text) {
		return errLiveControl
	}
	if card, ok, err := liveCard(job.Text); ok {
		if err != nil {
			return err
		}
		return s.live.show(card)
	}
	if batch := localLaunches(job.Text); len(batch) > 0 {
		for _, cmd := range batch {
			if err := ctx.Err(); err != nil {
				return err
			}
			if err := a.runMacCommand(ctx, cmd, prefs); err != nil {
				return err
			}
		}
		return nil
	}
	command := liveDestination(job)
	if command.Type == "dialogue" && s.live.state.Mode == "tiny" {
		return s.live.dialogue(ctx, prefs.CompassGuid, job.Text, desktop.Dialogue)
	}
	// An approved Mini task is an instruction, never a second conversation.
	if command.Type == "interpret" || command.Type == "dialogue" {
		if prefs.VoiceModel == "" {
			return errors.New("no voice model selected")
		}
		var err error
		command, err = resolveVoice(ctx, job.Text, func(ctx context.Context, text string) (string, error) {
			return desktop.Interpret(ctx, a.Proxy.Port(), text, prefs.VoiceModel, prefs.CompassGuid)
		})
		if err != nil {
			return err
		}
	}
	if err := ctx.Err(); err != nil {
		return err
	}
	switch command.Type {
	case "ask", "act", "next_tab", "prev_tab", "scroll_down", "scroll_up":
		if err := a.sendVoice(ctx, s, command); err != nil {
			return err
		}
		s.live.mu.Lock()
		if ctx.Err() == nil {
			s.live.state.Last = s.live.label("Sent to browser", "Tarayıcıya gönderildi")
		}
		s.live.mu.Unlock()
		return nil
	case "desktop":
		return desktop.RunLive(ctx, command.Text, a.Proxy.Port(), prefs.VoiceVisionModel, prefs.CompassGuid, job.targets)
	default:
		return a.runMacCommand(ctx, command, prefs)
	}
}

type streamReply func(context.Context, string, string, []desktop.DialogTurn, func(string)) error

// Only the worker owns history. Serialize cancellation with *each* speech
// enqueue so a late network delta cannot resurrect interrupted audio.
func (l *liveSession) dialogue(ctx context.Context, deviceID, text string, stream streamReply) error {
	l.mu.Lock()
	l.state.Reply = ""
	l.mu.Unlock()
	var full, unsaid string
	err := stream(ctx, deviceID, text, l.history, func(delta string) {
		l.mu.Lock()
		defer l.mu.Unlock()
		if ctx.Err() != nil {
			return
		}
		full += delta
		unsaid += delta
		l.state.Reply = full
		if chunk, tail := speechChunk(unsaid); chunk != "" {
			l.speakLocked(chunk)
			unsaid = tail
		}
	})
	l.mu.Lock()
	defer l.mu.Unlock()
	if ctx.Err() != nil {
		return ctx.Err()
	}
	if err != nil {
		l.speak("")
		return err
	}
	if tail := strings.TrimSpace(unsaid); tail != "" {
		l.speakLocked(tail)
	}
	l.history = append(l.history, desktop.DialogTurn{User: text, Assistant: full})
	if len(l.history) > 3 {
		l.history = slices.Clone(l.history[len(l.history)-3:])
	}
	return nil
}

// Cut only at a sentence boundary or known word break. A provider delta
// can start with a space and end halfway through the next word.
func speechChunk(text string) (string, string) {
	clause := strings.TrimSpace(text)
	if clause == "" {
		return "", text
	}
	last, n := utf8.DecodeLastRuneInString(clause)
	before, _ := utf8.DecodeLastRuneInString(clause[:len(clause)-n])
	if last == '!' || last == '?' || (last == '.' && !unicode.IsDigit(before)) {
		return clause, ""
	}
	if utf8.RuneCountInString(text) > 76 {
		if i := strings.LastIndexFunc(text, unicode.IsSpace); i > 0 {
			return strings.TrimSpace(text[:i]), text[i:]
		}
	}
	return "", text
}
