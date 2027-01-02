// Package minilive speaks the MiniCPM-o 5.5 FC duplex protocol to an
// explicitly selected local minicpmo-serve instance. It cannot run tasks.
package minilive

import (
	"bytes"
	"context"
	"encoding/base64"
	"encoding/binary"
	"encoding/json"
	"errors"
	"math"
	"strconv"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"

	"github.com/gorilla/websocket"
)

// https://huggingface.co/openbmb/MiniCPM-o-5_5#realtime-server
// The local player speaks completed phrases. No reference voice or video.
const initMessage = `{
 "type":"session.init",
 "payload":{
   "fc_duplex":true,
   "generate_audio":false,
   "system_prompt":"You are WebBrain. Give brief conversational replies in the user's language. For explicit desktop requests, propose one task for human review. Never claim an action was executed. You cannot see the screen. Stop speaking or stop tasks only when asked.",
   "tools":[
     {"type":"function","function":{"name":"delegate_task","description":"Propose a desktop task for human review. Use the user's language and include only what they requested.","parameters":{"type":"object","properties":{"task":{"type":"string"}},"required":["task"],"additionalProperties":false}}},
     {"type":"function","function":{"name":"stop_speaking","description":"Interrupt voice playback.","parameters":{"type":"object","properties":{},"additionalProperties":false}}},
     {"type":"function","function":{"name":"stop_tasks","description":"Cancel current and queued tasks.","parameters":{"type":"object","properties":{},"additionalProperties":false}}}
   ]
 }
}`

// PCMUnitBytes is one second of 16 kHz mono PCM16. Capture and the server
// count units from zero, even when several are awaiting inference.
const PCMUnitBytes = 16000 * 2

var (
	errConnect = errors.New("could not connect to the local MiniCPM-o 5.5 realtime server")
	errSession = errors.New("the local MiniCPM-o realtime session failed")
	errLag     = errors.New("the local MiniCPM-o server is falling behind live audio")
)

type spokenStep struct {
	Kind string `json:"kind"`
	Text string `json:"text"`
}

type event struct {
	Type      string          `json:"type"`
	UnitIndex *int            `json:"unit_index"`
	Reason    string          `json:"reason"`
	FullText  string          `json:"full_text"`
	Steps     []spokenStep    `json:"steps"`
	ID        string          `json:"tool_call_id"`
	Error     json.RawMessage `json:"error"`
	Call      struct {
		Name      string          `json:"name"`
		Arguments json.RawMessage `json:"arguments"`
	} `json:"call"`
}

// Run consumes PCM16 little-endian 16 kHz mono after ready. Callbacks must
// return promptly. turn, when provided, receives the input unit where a
// spoken reply began. speak receives cumulative phrases, or "" to interrupt.
// propose may only queue a task for review. No model response grants approval.
func Run(ctx context.Context, port int, frames <-chan []byte, ready func(), speak func(string), propose func(string) bool, stop func(), turn ...func(int)) (err error) {
	if port < 1 || port > 65535 || frames == nil || speak == nil || propose == nil || stop == nil {
		return errConnect
	}
	defer func() {
		if ctx.Err() != nil {
			err = ctx.Err()
		}
	}()
	// Literal loopback, no proxy, cookies, redirects, or remote fallback.
	dialer := websocket.Dialer{HandshakeTimeout: 5 * time.Second, Subprotocols: []string{"map.realtime"}}
	url := "ws://127.0.0.1:" + strconv.Itoa(port) + "/v1/realtime?model=minicpm-o5-5-realtime&mode=audio"
	conn, _, err := dialer.DialContext(ctx, url, nil)
	if err != nil {
		return errConnect
	}
	defer conn.Close()
	if conn.Subprotocol() != "map.realtime" {
		return errConnect
	}
	cancelRead := context.AfterFunc(ctx, func() { conn.Close() })
	defer cancelRead()
	conn.SetReadLimit(128 << 10)
	send := func(v any) error {
		if ctx.Err() != nil {
			return ctx.Err()
		}
		if conn.SetWriteDeadline(time.Now().Add(3*time.Second)) != nil || conn.WriteJSON(v) != nil {
			return errSession
		}
		return nil
	}
	if conn.SetReadDeadline(time.Now().Add(90*time.Second)) != nil ||
		readEvent(conn).Type != "session.queue_done" ||
		send(json.RawMessage(initMessage)) != nil ||
		readEvent(conn).Type != "session.created" ||
		conn.SetReadDeadline(time.Time{}) != nil || ctx.Err() != nil {
		return errSession
	}
	if ready != nil {
		ready()
	}

	// One reader and one writer. Closing the socket releases a blocked read,
	// while closing done releases a blocked channel send on every exit.
	events := make(chan event)
	done := make(chan struct{})
	defer close(done)
	go func() {
		for {
			e := readEvent(conn)
			select {
			case <-done:
				return
			case events <- e:
			}
			if e.Type == "" {
				return
			}
		}
	}()

	calls := make(map[string]bool)
	var reply spokenTurn
	var begin func(int)
	if len(turn) != 0 {
		begin = turn[0]
	}
	var sequence, pending int
	pcm := make([]byte, 0, PCMUnitBytes*2)
	for {
		select {
		case <-ctx.Done():
			return ctx.Err()
		case frame, ok := <-frames:
			if !ok {
				return send(map[string]string{"type": "session.close"})
			}
			if len(frame) == 0 || len(frame)%2 != 0 || len(frame) > PCMUnitBytes {
				return errSession
			}
			pcm = append(pcm, frame...)
			if len(pcm) < PCMUnitBytes {
				continue
			}
			// Upstream queues input indefinitely. Never accumulate a backlog
			// of stale commands if inference cannot keep up with capture.
			if pending >= 4 {
				return errLag
			}
			sequence++
			input := map[string]string{"input_id": "u" + strconv.Itoa(sequence), "audio_base64": floatAudio(pcm[:PCMUnitBytes])}
			if err := send(map[string]any{"type": "input.append", "input": input}); err != nil {
				return err
			}
			pending++
			pcm = append(pcm[:0], pcm[PCMUnitBytes:]...)
		case e := <-events:
			if ctx.Err() != nil {
				return ctx.Err()
			}
			// Mini processes input in order. The oldest outstanding unit owns
			// the reply, even if capture is several seconds ahead.
			unit := sequence - pending
			switch e.Type {
			case "", "error", "session.closed":
				return errSession
			case "response.unit.committed":
				if pending == 0 || (e.UnitIndex != nil && *e.UnitIndex != unit) {
					return errSession
				}
				pending--
			case "response.spoken.delta", "response.spoken.end":
				// Late output from a committed unit must not change the
				// active reply. Fall back to ordering for unindexed events.
				if pending > 0 && (e.UnitIndex == nil || *e.UnitIndex == unit) {
					if text := reply.update(e, unit, begin); text != "" && ctx.Err() == nil {
						speak(text)
					}
				}
			case "response.tool_call.done":
				if pending == 0 || !printable(e.ID, 128) || calls[e.ID] || len(calls) >= 512 {
					return errSession
				}
				calls[e.ID] = true
				result := e.toolResult(speak, propose, stop)
				if err := send(map[string]string{"type": "input.tool_result", "tool_call_id": e.ID, "content": result}); err != nil {
					return err
				}
			}
		}
	}
}

// A spoken turn can span several audio units. Only listen and turn_eos
// reset the upstream projector. Neither a slot boundary nor a unit commit
// means the last word is complete.
type spokenTurn struct {
	text, sent string
	invalid    bool
	firstUnit  *int
}

func (s *spokenTurn) update(e event, unit int, begin func(int)) string {
	// Even a pending token belongs to this turn. Its first printable
	// text might arrive after an interruption in a later audio unit.
	if s.firstUnit == nil {
		s.firstUnit = &unit
	}
	if e.Type == "response.spoken.end" {
		switch e.Reason {
		case "listen":
			*s = spokenTurn{}
		case "turn_eos", "":
			defer func() { *s = spokenTurn{} }()
			if s.invalid || !printable(e.FullText, 480) {
				return ""
			}
			full := strings.TrimSpace(e.FullText)
			if s.text == "" && begin != nil {
				begin(*s.firstUnit)
			}
			// Never replay an already spoken prefix, including on a
			// conflicting final transcript.
			if full != s.sent && strings.HasPrefix(full, s.sent) {
				return full
			}
		}
		return ""
	}
	if s.invalid {
		return ""
	}
	for _, step := range e.Steps {
		if step.Kind != "text" || step.Text == "" {
			continue
		}
		text := s.text + step.Text
		if utf8.RuneCountInString(text) > 480 || strings.IndexFunc(step.Text, func(r rune) bool { return !unicode.IsPrint(r) }) >= 0 {
			s.invalid = true
			return ""
		}
		if s.text == "" {
			text = strings.TrimLeftFunc(text, unicode.IsSpace)
			if text == "" {
				continue
			}
			if begin != nil {
				begin(*s.firstUnit)
			}
		}
		s.text = text
	}
	// Prefer punctuation. During a long sentence allow a breath after
	// 40 characters, but only at a known word boundary.
	offset := len(s.sent)
	cut := offset
	count := 0
	var previous, penultimate rune
	for i, r := range s.text[offset:] {
		if unicode.IsSpace(r) && (count >= 40 || phraseEnd(previous)) {
			cut = offset + i
		}
		penultimate, previous = previous, r
		count++
	}
	// A trailing numeric separator may still be part of a price or time.
	numeric := unicode.IsDigit(penultimate) && strings.ContainsRune(".,:", previous)
	if phraseEnd(previous) && !numeric {
		cut = len(s.text)
	}
	text := strings.TrimSpace(s.text[:cut])
	if text == s.sent {
		return ""
	}
	s.sent = text
	return text
}

func phraseEnd(r rune) bool {
	return unicode.Is(unicode.STerm, r) || strings.ContainsRune(",;:，；：،؛…", r)
}

func readEvent(conn *websocket.Conn) event {
	typ, data, err := conn.ReadMessage()
	var e event
	if err != nil || typ != websocket.TextMessage || !utf8.Valid(data) || json.Unmarshal(data, &e) != nil {
		return event{}
	}
	return e
}

func floatAudio(pcm []byte) string {
	raw := make([]byte, 2*len(pcm))
	for i := 0; i < len(pcm); i += 2 {
		f := float32(int16(binary.LittleEndian.Uint16(pcm[i:]))) / 32768
		binary.LittleEndian.PutUint32(raw[2*i:], math.Float32bits(f))
	}
	return base64.StdEncoding.EncodeToString(raw)
}

func printable(s string, limit int) bool {
	return strings.TrimSpace(s) != "" && utf8.RuneCountInString(s) <= limit && strings.IndexFunc(s, func(r rune) bool { return !unicode.IsPrint(r) }) < 0
}

func (e event) toolResult(speak func(string), propose func(string) bool, stop func()) string {
	const rejected = `{"status":"rejected"}`
	args := e.Call.Arguments
	if (len(e.Error) > 0 && string(e.Error) != "null") || len(args) == 0 || len(args) > 4096 {
		return rejected
	}
	// Different servers return an object or the same JSON as a string.
	if args[0] == '"' {
		var text string
		if json.Unmarshal(args, &text) != nil {
			return rejected
		}
		args = []byte(text)
	}
	if !json.Valid(args) {
		return rejected
	}
	// Require exactly the advertised fields, including no duplicate task.
	dec := json.NewDecoder(bytes.NewReader(args))
	if open, _ := dec.Token(); open != json.Delim('{') {
		return rejected
	}
	switch e.Call.Name {
	case "delegate_task":
		key, _ := dec.Token()
		var task string
		if key == "task" && dec.Decode(&task) == nil && !dec.More() && printable(task, 500) && propose(strings.TrimSpace(task)) {
			return `{"status":"queued_for_review"}`
		}
	case "stop_speaking":
		if !dec.More() {
			speak("")
			return `{"status":"stopped"}`
		}
	case "stop_tasks":
		if !dec.More() {
			stop()
			return `{"status":"cancel_requested"}`
		}
	}
	return rejected
}
