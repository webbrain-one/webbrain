package minilive

import (
	"context"
	"encoding/base64"
	"encoding/binary"
	"encoding/json"
	"errors"
	"math"
	"net"
	"net/http"
	"net/http/httptest"
	"slices"
	"strconv"
	"strings"
	"testing"
	"time"

	"github.com/gorilla/websocket"
)

type fixture struct {
	t                 *testing.T
	cancel            context.CancelFunc
	done              chan error
	frames            chan []byte
	ready             chan struct{}
	conn              *websocket.Conn
	spoken, proposals []string
	stops             int
}

func newFixture(t *testing.T, turn ...func(int)) *fixture {
	ctx, cancel := context.WithTimeout(t.Context(), 5*time.Second)
	f := &fixture{t: t, cancel: cancel, done: make(chan error, 1), frames: make(chan []byte, 10), ready: make(chan struct{})}
	connected := make(chan *websocket.Conn, 1)
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/v1/realtime" || r.URL.Query().Get("mode") != "audio" || r.URL.Query().Get("model") != "minicpm-o5-5-realtime" {
			t.Error("unexpected URL", r.URL)
		}
		up := websocket.Upgrader{Subprotocols: []string{"map.realtime"}}
		conn, err := up.Upgrade(w, r, nil)
		if err != nil || conn.Subprotocol() != "map.realtime" {
			t.Error("subprotocol negotiation failed", err)
			return
		}
		connected <- conn
	}))
	t.Cleanup(srv.Close)
	t.Cleanup(cancel)
	port := srv.Listener.Addr().(*net.TCPAddr).Port
	go func() {
		f.done <- Run(ctx, port, f.frames, func() { close(f.ready) },
			func(s string) { f.spoken = append(f.spoken, s) },
			func(s string) bool { f.proposals = append(f.proposals, s); return s != "Busy" },
			func() { f.stops++ }, turn...)
	}()
	select {
	case f.conn = <-connected:
		t.Cleanup(func() { f.conn.Close() })
		f.conn.SetReadDeadline(time.Now().Add(5 * time.Second))
		f.conn.SetWriteDeadline(time.Now().Add(5 * time.Second))
	case <-ctx.Done():
		t.Fatal("did not connect")
	}
	return f
}

func (f *fixture) send(v any) {
	f.t.Helper()
	if err := f.conn.WriteJSON(v); err != nil {
		f.t.Fatal(err)
	}
}
func (f *fixture) read(v any) {
	f.t.Helper()
	if err := f.conn.ReadJSON(v); err != nil {
		f.t.Fatal(err)
	}
}
func (f *fixture) expect(want error) {
	f.t.Helper()
	select {
	case err := <-f.done:
		if !errors.Is(err, want) {
			f.t.Fatalf("got %v, want %v", err, want)
		}
	case <-time.After(2 * time.Second):
		f.t.Fatal("Run did not stop")
	}
}

func (f *fixture) init() {
	f.t.Helper()
	f.send(map[string]string{"type": "session.queue_done"})
	var msg struct {
		Type    string
		Payload struct {
			FC    bool  `json:"fc_duplex"`
			Audio *bool `json:"generate_audio"`
			Tools []struct{ Function struct{ Name string } }
		}
	}
	f.read(&msg)
	var names []string
	for _, tool := range msg.Payload.Tools {
		names = append(names, tool.Function.Name)
	}
	if msg.Type != "session.init" || !msg.Payload.FC || msg.Payload.Audio == nil || *msg.Payload.Audio || !slices.Equal(names, []string{"delegate_task", "stop_speaking", "stop_tasks"}) {
		f.t.Fatal(msg)
	}
	select {
	case <-f.ready:
		f.t.Fatal("ready before session.created")
	default:
	}
	f.send(map[string]string{"type": "session.created"})
	select {
	case <-f.ready:
	case <-time.After(2 * time.Second):
		f.t.Fatal("did not become ready")
	}
}

func TestRealtime(t *testing.T) {
	f := newFixture(t)
	f.init()
	// The middle frame straddles two units. Include both sample extrema
	// to catch endianness, signedness, and normalization mistakes.
	f.frames <- []byte{0, 128}
	part := make([]byte, PCMUnitBytes)
	part[PCMUnitBytes-2], part[PCMUnitBytes-1] = 255, 127
	f.frames <- part
	f.frames <- make([]byte, PCMUnitBytes-2)
	for i, want := range []float32{-1, 32767.0 / 32768} {
		var msg struct {
			Type  string
			Input map[string]string
		}
		f.read(&msg)
		audio, err := base64.StdEncoding.DecodeString(msg.Input["audio_base64"])
		if err != nil || msg.Type != "input.append" || len(msg.Input) != 2 || msg.Input["input_id"] != "u"+strconv.Itoa(i+1) || len(audio) != 64000 || math.Float32frombits(binary.LittleEndian.Uint32(audio)) != want {
			t.Fatal("malformed audio input", err)
		}
	}
	for _, typ := range []string{"response.think.end", "response.spoken.delta", "response.tool_call.delta", "response.output.delta"} {
		f.send(map[string]string{"type": typ, "full_text": "This must never be spoken."})
	}
	f.send(map[string]string{"type": "response.spoken.end", "reason": "listen"})
	f.send(map[string]string{"type": "response.spoken.end", "reason": "slot_end", "full_text": "Incomplete"})
	f.send(map[string]string{"type": "response.spoken.end", "reason": "turn_eos", "full_text": "Review the task."})
	f.send(map[string]string{"type": "response.unit.committed"})
	for i, tc := range []struct {
		name   string
		args   any
		status string
	}{
		{"delegate_task", map[string]string{"task": "Open Notes"}, "queued_for_review"},
		{"delegate_task", `{"task":"Busy"}`, "rejected"},
		{"stop_speaking", "{}", "stopped"},
		{"stop_tasks", map[string]string{}, "cancel_requested"},
		{"approve_task", map[string]string{}, "rejected"},
	} {
		id := "tc_" + strconv.Itoa(i+1)
		f.send(map[string]any{"type": "response.tool_call.done", "tool_call_id": id, "full_text": "run raw", "call": map[string]any{"name": tc.name, "arguments": tc.args}})
		var reply map[string]string
		f.read(&reply)
		if reply["type"] != "input.tool_result" || reply["tool_call_id"] != id || reply["content"] != `{"status":"`+tc.status+`"}` {
			t.Fatal(reply)
		}
	}
	f.send(map[string]string{"type": "response.unit.committed"})
	f.frames <- []byte{1, 2}
	close(f.frames)
	var last map[string]string
	f.read(&last)
	if last["type"] != "session.close" {
		t.Fatal(last)
	}
	f.expect(nil)
	if !slices.Equal(f.spoken, []string{"Review the task.", ""}) || !slices.Equal(f.proposals, []string{"Open Notes", "Busy"}) || f.stops != 1 {
		t.Fatal(f.spoken, f.proposals, f.stops)
	}
}

func TestSpokenRepliesAcrossUnits(t *testing.T) {
	turns := make(chan int, 8)
	f := newFixture(t, func(unit int) { turns <- unit })
	f.init()
	nextUnit := func() {
		f.frames <- make([]byte, PCMUnitBytes)
		var input json.RawMessage
		f.read(&input)
	}
	nextUnit()
	f.send(json.RawMessage(`{"type":"response.spoken.end","reason":"listen"}`))
	f.send(json.RawMessage(`{"type":"response.think.delta","steps":[{"kind":"text","text":"Never read."}]}`))
	f.send(json.RawMessage(`{"type":"response.spoken.delta","steps":[{"kind":"pending","text":"Ignore."},{"kind":"text","text":"Merh"}]}`))
	// The caller must be able to invalidate this reply on barge-in
	// before the first complete phrase is available.
	select {
	case unit := <-turns:
		if unit != 0 {
			t.Fatal("unexpected first unit", unit)
		}
	case <-time.After(2 * time.Second):
		t.Fatal("missing turn start on first delta")
	}
	f.send(json.RawMessage(`{"type":"response.spoken.end","reason":"slot_end"}`))
	f.send(json.RawMessage(`{"type":"response.unit.committed"}`))
	nextUnit()
	f.send(json.RawMessage(`{"type":"response.spoken.delta","steps":[{"kind":"text","text":"aba,"},{"kind":"text","text":" nası"}]}`))
	f.send(json.RawMessage(`{"type":"response.spoken.end","reason":"slot_eos"}`))
	f.send(json.RawMessage(`{"type":"response.spoken.delta","steps":[{"kind":"text","text":"lsın? İyi"}]}`))
	f.send(json.RawMessage(`{"type":"response.spoken.end","reason":"turn_eos","full_text":"Merhaba, nasılsın? İyi misin?"}`))
	f.send(json.RawMessage(`{"type":"response.spoken.end","reason":"listen"}`))
	f.send(json.RawMessage(`{"type":"response.spoken.delta","steps":[{"kind":"text","text":"Hello."}]}`))
	f.send(json.RawMessage(`{"type":"response.spoken.end","reason":"turn_eos","full_text":"Hello."}`))
	f.send(json.RawMessage(`{"type":"response.spoken.end","reason":"turn_eos","full_text":"Full text only."}`))
	// A response provides a synchronization point before closing input.
	f.send(json.RawMessage(`{"type":"response.tool_call.done","tool_call_id":"tc1","call":{"name":"unsupported","arguments":{}}}`))
	var reply map[string]string
	f.read(&reply)
	close(f.frames)
	f.expect(nil)
	want := []string{"Merhaba,", "Merhaba, nasılsın?", "Merhaba, nasılsın? İyi misin?", "Hello.", "Full text only."}
	if !slices.Equal(f.spoken, want) || len(turns) != 2 || len(f.proposals) != 0 {
		t.Fatal(f.spoken, len(turns), f.proposals)
	}
}

func TestDelayedSpokenUnits(t *testing.T) {
	var turns []int
	f := newFixture(t, func(unit int) { turns = append(turns, unit) })
	f.init()
	// Three units captured before the server produces any text.
	for range 3 {
		f.frames <- make([]byte, PCMUnitBytes)
		var input json.RawMessage
		f.read(&input)
	}
	f.send(json.RawMessage(`{"type":"response.spoken.delta","unit_index":0,"steps":[{"kind":"pending"}]}`))
	f.send(json.RawMessage(`{"type":"response.spoken.end","unit_index":0,"reason":"slot_end"}`))
	f.send(json.RawMessage(`{"type":"response.unit.committed","unit_index":0}`))
	f.send(json.RawMessage(`{"type":"response.spoken.end","unit_index":1,"reason":"turn_eos","full_text":"Old."}`))
	f.send(json.RawMessage(`{"type":"response.unit.committed","unit_index":1}`))
	f.send(json.RawMessage(`{"type":"response.spoken.delta","unit_index":2,"steps":[{"kind":"text","text":"New"}]}`))
	f.send(json.RawMessage(`{"type":"response.spoken.delta","unit_index":0,"steps":[{"kind":"text","text":" late."}]}`))
	f.send(json.RawMessage(`{"type":"response.spoken.end","unit_index":0,"reason":"turn_eos","full_text":"Late."}`))
	f.send(json.RawMessage(`{"type":"response.spoken.end","unit_index":2,"reason":"turn_eos","full_text":"New."}`))
	f.send(json.RawMessage(`{"type":"response.tool_call.done","tool_call_id":"tc1","call":{"name":"unsupported","arguments":{}}}`))
	var reply map[string]string
	f.read(&reply)
	close(f.frames)
	f.expect(nil)
	if !slices.Equal(turns, []int{0, 2}) || !slices.Equal(f.spoken, []string{"Old.", "New."}) {
		t.Fatal(turns, f.spoken)
	}
}

func TestIncompleteSpokenTurns(t *testing.T) {
	var s spokenTurn
	update := func(kind, text string) string {
		var e event
		e.Type = "response.spoken.delta"
		switch kind {
		case "listen", "turn_eos":
			e.Type = "response.spoken.end"
			e.Reason = kind
			e.FullText = text
		default:
			e.Steps = []spokenStep{{Kind: kind, Text: text}}
		}
		return s.update(e, 0, nil)
	}
	for _, tc := range []struct{ kind, text, want string }{
		{"pending", "Never uttered.", ""},
		{"text", "The number is 3.", ""},
		{"text", "14 and the next operation is multipli", "The number is 3.14 and the next operation is"},
		{"listen", "", ""},
		{"text", "Different.", "Different."},
		{"turn_eos", "Conflicting final.", ""},
		{"text", "invalid\ncontrol.", ""},
		{"turn_eos", "do not replay", ""},
		{"text", strings.Repeat("x", 481), ""},
		{"turn_eos", "another tail", ""},
		{"turn_eos", "New reply", "New reply"},
	} {
		if got := update(tc.kind, tc.text); got != tc.want {
			t.Errorf("%q got %q, want %q", tc.text, got, tc.want)
		}
	}
}

func TestRejectUnsafeCalls(t *testing.T) {
	for _, tc := range []struct{ name, args, err string }{
		{"stop_tasks", `{"task":"do it"}`, ""},
		{"delegate_task", `{"task":"A","task":"B"}`, ""},
		{"delegate_task", `{"task":"A","approved":true}`, ""},
		{"delegate_task", `{"task":"A\nB"}`, ""},
		{"delegate_task", `{"task":"` + strings.Repeat("a", 501) + `"}`, ""},
		{"delegate_task", `{"task":"A"}`, `"partial"`},
		{"delegate_task", `"not JSON"`, ""},
		{"approve", `{}`, ""},
		{"stop_speaking", `[]`, ""},
	} {
		var e event
		e.Call.Name = tc.name
		e.Call.Arguments = json.RawMessage(tc.args)
		e.Error = json.RawMessage(tc.err)
		got := e.toolResult(func(string) { t.Fatal("unexpected speech") }, func(string) bool { t.Fatal("unexpected task"); return false }, func() { t.Fatal("unexpected stop") })
		if got != `{"status":"rejected"}` {
			t.Fatal(tc, got)
		}
	}
}

func TestSessionFailures(t *testing.T) {
	t.Run("duplicate call", func(t *testing.T) {
		f := newFixture(t)
		f.init()
		f.frames <- make([]byte, PCMUnitBytes)
		var input json.RawMessage
		f.read(&input)
		call := json.RawMessage(`{"type":"response.tool_call.done","tool_call_id":"tc1","call":{"name":"delegate_task","arguments":{"task":"Open Notes"}}}`)
		f.send(call)
		var result map[string]string
		f.read(&result)
		f.send(call)
		f.expect(errSession)
		if len(f.proposals) != 1 {
			t.Fatal("replayed a proposal", f.proposals)
		}
	})
	t.Run("cancel initial read", func(t *testing.T) {
		f := newFixture(t)
		f.cancel()
		f.expect(context.Canceled)
	})
	t.Run("server not ready", func(t *testing.T) {
		f := newFixture(t)
		f.send(map[string]string{"type": "session.created"})
		f.expect(errSession)
	})
	t.Run("too much audio in flight", func(t *testing.T) {
		f := newFixture(t)
		f.init()
		for range 5 {
			f.frames <- make([]byte, PCMUnitBytes)
		}
		for range 4 {
			var msg json.RawMessage
			f.read(&msg)
		}
		f.expect(errLag)
	})
	t.Run("cancel active", func(t *testing.T) {
		f := newFixture(t)
		f.init()
		f.cancel()
		f.expect(context.Canceled)
	})
	t.Run("malformed PCM", func(t *testing.T) {
		f := newFixture(t)
		f.init()
		f.frames <- []byte{1}
		f.expect(errSession)
	})
	t.Run("oversized event", func(t *testing.T) {
		f := newFixture(t)
		f.init()
		f.send(map[string]string{"type": "response.spoken.end", "full_text": strings.Repeat("x", 129<<10)})
		f.expect(errSession)
	})
}

func TestNoRedirect(t *testing.T) {
	ctx, cancel := context.WithTimeout(t.Context(), 3*time.Second)
	defer cancel()
	dst := httptest.NewServer(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { t.Error("followed redirect") }))
	defer dst.Close()
	redirect := httptest.NewServer(http.RedirectHandler(dst.URL, http.StatusTemporaryRedirect))
	defer redirect.Close()
	for _, port := range []int{-1, 0, 65536, redirect.Listener.Addr().(*net.TCPAddr).Port} {
		err := Run(ctx, port, make(chan []byte), func() { t.Fatal("unexpected ready") }, func(string) {}, func(string) bool { return false }, func() {})
		if err != errConnect {
			t.Fatal(port, err)
		}
	}
}
