package desktop

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strings"
	"testing"
	"testing/iotest"

	"github.com/esokullu/webbrain-systray/internal/compass"
)

func TestVoiceDialogueTextOnly(t *testing.T) {
	device := compass.NewGuid()
	history := []DialogTurn{{"older", "omitted"}, {"Hi", "Hello"}, {"Nasılsın?", "İyi."}, {"Merhaba", "Selam!"}}
	httpClient := *dialogueHTTP
	httpClient.Transport = commandTransport(func(r *http.Request) (*http.Response, error) {
		if r.Method != "POST" || r.URL.String() != compass.DefaultUpstream+"/voice/dialogue" ||
			r.Header.Get("X-WebBrain-Client") != "companion" || r.Header.Get("X-WebBrain-Device-Id") != device ||
			r.Header.Get("X-WebBrain-Voice-Consent") != "1" || r.Header.Get("X-WebBrain-Help-Improve") != "0" ||
			r.Header.Get("Authorization") != "" || r.Header.Get("Accept") != "text/event-stream" {
			t.Fatal("unexpected destination or headers")
		}
		var fields map[string]json.RawMessage
		if err := json.NewDecoder(r.Body).Decode(&fields); err != nil {
			t.Fatal(err)
		}
		want, _ := json.Marshal(history[1:])
		if len(fields) != 2 || string(fields["history"]) != string(want) || string(fields["transcript"]) != `"How are you?"` {
			t.Fatalf("unexpected speech fields %+v", fields)
		}
		sse := ": ready\r\n\r\ndata: {\"delta\":\"İyi\"}\n\ndata: {\"delta\":\" günler!\"}\r\n\r\ndata: [DONE]\n\n"
		return &http.Response{StatusCode: 200, Header: http.Header{"Content-Type": {"text/event-stream; charset=utf-8"}},
			Body: io.NopCloser(iotest.OneByteReader(strings.NewReader(sse)))}, nil
	})
	var received []string
	err := streamDialogue(context.Background(), &httpClient, device, "How are you?", history,
		func(text string) { received = append(received, text) })
	if err != nil || strings.Join(received, "|") != "İyi| günler!" {
		t.Fatal(received, err)
	}
}

func TestVoiceDialogueCancelDuringSpeech(t *testing.T) {
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	calls := 0
	events := "data: {\"delta\":\"first\"}\n\ndata: {\"delta\":\"stale\"}\n\ndata: [DONE]\n\n"
	err := readDialogue(ctx, strings.NewReader(events), func(delta string) {
		if delta != "first" {
			t.Fatalf("stale speech %q", delta)
		}
		calls++
		cancel()
	})
	if calls != 1 || !errors.Is(err, context.Canceled) {
		t.Fatal(calls, err)
	}
}

func TestVoiceDialogueInvalid(t *testing.T) {
	device := compass.NewGuid()
	requests := 0
	httpClient := *dialogueHTTP
	httpClient.Transport = commandTransport(func(*http.Request) (*http.Response, error) {
		requests++
		return &http.Response{StatusCode: 307, Header: http.Header{"Location": {"https://example.invalid/"}}, Body: io.NopCloser(strings.NewReader("sensitive"))}, nil
	})
	drop := func(string) { t.Fatal("unexpected speech") }
	ctx := context.Background()
	for _, text := range []string{"", "/act", "my password", "invalid\ninput", strings.Repeat("ş", 501)} {
		if err := streamDialogue(ctx, &httpClient, device, text, nil, drop); err == nil {
			t.Fatal(text)
		}
	}
	if err := streamDialogue(ctx, &httpClient, device, "Hello", []DialogTurn{{"Earlier", "API key"}}, drop); err == nil {
		t.Fatal("unsafe history")
	}
	if err := streamDialogue(ctx, &httpClient, "", "Hello", nil, drop); err == nil || requests != 0 {
		t.Fatal(err, requests)
	}
	if err := streamDialogue(ctx, &httpClient, device, "Hello", nil, drop); err == nil || strings.Contains(err.Error(), "sensitive") || requests != 1 {
		t.Fatal(err, requests)
	}
	for _, data := range []string{`{"error":"private"}`, `{"delta":"ok","tool_calls":[]}`, `{"delta":"A","delta":"B"}`, `{"delta":"A"}{}`, `{"delta":"A\nB"}`, `{"delta":"` + strings.Repeat("字", 481) + `"}`, "[DONE]"} {
		if err := readDialogue(ctx, strings.NewReader("data: "+data+"\n\n"), drop); err == nil {
			t.Fatal(data)
		}
	}
	if err := readDialogue(ctx, strings.NewReader("data: {\"delta\":\"text\"}\n\n"), func(string) {}); err == nil {
		t.Fatal("missing final event")
	}
	data := "data: {\"delta\":\"Please provide your pass\"}\n\ndata: {\"delta\":\"word\"}\n\ndata: [DONE]\n\n"
	if err := readDialogue(ctx, strings.NewReader(data), func(delta string) {
		if delta == "word" {
			t.Fatal("sensitive request completed across frames")
		}
	}); err == nil {
		t.Fatal("sensitive reply could poison the next turn")
	}
}
