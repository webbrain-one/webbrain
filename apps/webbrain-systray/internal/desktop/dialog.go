package desktop

import (
	"bufio"
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"mime"
	"net/http"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"

	"github.com/esokullu/webbrain-systray/internal/compass"
)

// DialogTurn is one completed exchange in the current Live Voice session.
// Interrupted replies must not enter the history.
type DialogTurn struct {
	User      string `json:"user"`
	Assistant string `json:"assistant"`
}

var dialogueHTTP = &http.Client{
	Timeout: 25 * time.Second,
	// Keep the connection warm across turns. Never use an environment proxy
	// or forward transcripts and the device identity through a redirect.
	Transport:     &http.Transport{IdleConnTimeout: 45 * time.Second, MaxIdleConnsPerHost: 1},
	CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse },
}

var errDialogue = errors.New("WebBrain Compass voice reply was incomplete")

// Dialogue is only for a user-enabled Live Voice session. It sends committed
// text, never audio or screen data. Deltas are for speech/display only, never
// commands. Cancel ctx to stop the stream. Stop queued playback separately.
func Dialogue(ctx context.Context, deviceID, text string, history []DialogTurn, onDelta func(string)) error {
	return streamDialogue(ctx, dialogueHTTP, deviceID, text, history, onDelta)
}

func streamDialogue(ctx context.Context, client *http.Client, deviceID, text string, history []DialogTurn, onDelta func(string)) error {
	if !compass.ValidGuid(deviceID) {
		return errCompassDevice
	}
	if onDelta == nil || !utf8.ValidString(text) || !safeSpeech(text) {
		return errUnsafe
	}
	if len(history) > 3 {
		history = history[len(history)-3:]
	}
	for _, turn := range history {
		if !utf8.ValidString(turn.User) || !safeSpeech(turn.User) || !utf8.ValidString(turn.Assistant) ||
			!plain(turn.Assistant, 480) || sensitive.MatchString(turn.Assistant) {
			return errUnsafe
		}
	}
	if history == nil {
		history = []DialogTurn{}
	}
	payload, err := json.Marshal(struct {
		Transcript string       `json:"transcript"`
		History    []DialogTurn `json:"history"`
	}{text, history})
	if err != nil {
		return err
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, compass.DefaultUpstream+"/voice/dialogue", bytes.NewReader(payload))
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Accept", "text/event-stream")
	req.Header.Set("X-WebBrain-Device-Id", deviceID)
	req.Header.Set("X-WebBrain-Client", "companion")
	req.Header.Set("X-WebBrain-Voice-Consent", "1")
	req.Header.Set("X-WebBrain-Help-Improve", "0")
	if err := ctx.Err(); err != nil {
		return err
	}
	resp, err := client.Do(req)
	if err != nil {
		if ctx.Err() != nil {
			return ctx.Err()
		}
		return errors.New(tr("Could not reach WebBrain Compass.", "WebBrain Compass’a ulaşılamadı."))
	}
	defer resp.Body.Close()
	switch resp.StatusCode {
	case http.StatusOK:
	case http.StatusPaymentRequired:
		return errors.New(tr("Check your WebBrain Compass allowance.", "WebBrain Compass kotanı kontrol et."))
	case http.StatusTooManyRequests:
		return errors.New(tr("Compass limit reached. Try again later.", "Compass sınırına ulaşıldı. Daha sonra tekrar dene."))
	default:
		return fmt.Errorf("Compass Live Voice · HTTP %d", resp.StatusCode)
	}
	if typ, _, err := mime.ParseMediaType(resp.Header.Get("Content-Type")); err != nil || typ != "text/event-stream" {
		return errDialogue
	}
	return readDialogue(ctx, resp.Body, onDelta)
}

func readDialogue(ctx context.Context, body io.Reader, onDelta func(string)) error {
	scanner := bufio.NewScanner(io.LimitReader(body, 64<<10))
	scanner.Buffer(make([]byte, 4096), 8192)
	var reply strings.Builder
	for scanner.Scan() {
		if err := ctx.Err(); err != nil {
			return err
		}
		line := scanner.Text()
		if line == "" || strings.HasPrefix(line, ":") {
			continue
		}
		payload, ok := strings.CutPrefix(line, "data: ")
		if !ok {
			return errDialogue
		}
		if payload == "[DONE]" && strings.TrimSpace(reply.String()) != "" {
			return nil
		}
		// Only a single text field is valid. Never read errors, tool calls,
		// duplicate fields or incomplete JSON out loud.
		dec := json.NewDecoder(strings.NewReader(payload))
		start, err := dec.Token()
		if err != nil || start != json.Delim('{') || !utf8.ValidString(payload) {
			return errDialogue
		}
		name, err := dec.Token()
		var delta string
		if err != nil || name != "delta" || dec.Decode(&delta) != nil || delta == "" || dec.More() {
			return errDialogue
		}
		if end, err := dec.Token(); err != nil || end != json.Delim('}') || dec.Decode(new(any)) != io.EOF {
			return errDialogue
		}
		reply.WriteString(delta)
		if utf8.RuneCountInString(reply.String()) > 480 || sensitive.MatchString(reply.String()) ||
			strings.IndexFunc(delta, func(r rune) bool { return !unicode.IsPrint(r) }) >= 0 {
			return errDialogue
		}
		onDelta(delta)
		if err := ctx.Err(); err != nil {
			return err
		}
	}
	if ctx.Err() != nil {
		return ctx.Err()
	}
	return errDialogue
}
