package app

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"net/http/httptest"
	"reflect"
	"strings"
	"testing"
	"time"

	"github.com/esokullu/webbrain-systray/internal/desktop"
	"github.com/esokullu/webbrain-systray/internal/speech"
)

func testLive(t *testing.T) *liveSession {
	return newLive(t.Context(), "one", "tiny", "en", func(string) {})
}

func final(l *liveSession, text string) { l.hear(speech.LiveText{Text: text, Final: true}) }

func TestLiveVoiceConsentSessionAndPanelIsolation(t *testing.T) {
	a, e := speechTestApp(t)
	request := func(path, body string, auth bool, want int) string {
		t.Helper()
		method := "POST"
		if body == "" {
			method = "GET"
		}
		req := httptest.NewRequest(method, "http://127.0.0.1:8327/companion/api/voice/live/"+path, strings.NewReader(body))
		req.RemoteAddr = "127.0.0.1:52000"
		if auth {
			req.Header.Set("X-Companion-Key", a.Store.Get().PanelToken)
		}
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()
		e.ServeHTTP(w, req)
		if w.Code != want {
			t.Fatalf("%s: %d, want %d: %s", path, w.Code, want, w.Body.String())
		}
		if w.Code == 200 && w.Header().Get("Cache-Control") != "no-store" {
			t.Fatal("cacheable")
		}
		return w.Body.String()
	}
	request("start", `{"consent":true,"mode":"tiny","language":"en"}`, false, 401)
	request("start", `{"mode":"tiny","language":"en"}`, true, 400)
	request("start", `{"consent":true,"mode":"mini","port":99999,"language":"en"}`, true, 400)
	request("start", `{"consent":true,"mode":"tiny","language":"auto"}`, true, 400)
	if a.voiceStatus().Enabled {
		t.Fatal("microphone armed without consent")
	}
	ctx, stop := context.WithCancel(t.Context())
	defer stop()
	l := newLive(ctx, "test-session", "tiny", "en", func(string) {})
	a.voice.active = &voiceSession{ctx: ctx, stop: stop, live: l}
	l.propose("private original")
	request("state", "", false, 401)
	request("control", `{"id":"test-session","action":"approve","job":1}`, false, 401)
	request("control", `{"id":"other","action":"end"}`, true, 409)
	request("control", `{"id":"test-session","action":"append","text":"arbitrary"}`, true, 409)
	request("control", `{"id":"test-session","action":"edit","job":1,"text":"private edit"}`, true, 200)
	request("control", `{"id":"test-session","action":"approve","job":1}`, true, 409)
	request("control", `{"id":"test-session","action":"approve","job":2}`, true, 200)
	if !strings.Contains(request("state", "", true, 200), "private edit") {
		t.Fatal("no task")
	}
	state, err := json.Marshal(a.Snapshot())
	if err != nil || bytes.Contains(state, []byte("private edit")) || bytes.Contains(state, []byte("test-session")) {
		t.Fatal("leaked into shared snapshot")
	}
	request("control", `{"id":"test-session","action":"end"}`, true, 200)
	if ctx.Err() == nil || request("state", "", true, 200) != `{"id":""}` {
		t.Fatal("session still available")
	}
}

func TestLiveQueuePartialEditingAndReview(t *testing.T) {
	l := testLive(t)
	l.hear(speech.LiveText{Text: "open calculator"})
	if s := l.snapshot(); s.Partial == "" || len(s.Pending) != 0 {
		t.Fatal("provisional command executed")
	}
	final(l, "Queue open Calculator.")
	final(l, "Queue scroll down.")
	final(l, "Queue ask for a summary.")
	final(l, "move two first.")
	final(l, "change 2 to Open Finder.")
	final(l, "drop three")
	s := l.snapshot()
	if !s.Paused || s.Partial != "" || len(s.Pending) != 2 || s.Pending[0].Text != "scroll down" || s.Pending[1].Text != "Open Finder" || !s.Pending[1].Review {
		t.Fatalf("%+v", s)
	}
	if l.control(liveControl{Action: "approve", Job: 1}) == nil {
		t.Fatal("stale approval")
	}
	final(l, "sil iki")
	final(l, "ekle Notları aç.")
	final(l, "iki öne al")
	final(l, "devam et")
	if s = l.snapshot(); s.Paused || s.Pending[0].Text != "Notları aç" || len(s.Pending) != 2 {
		t.Fatalf("%+v", s)
	}
	final(l, "dur")
	if len(l.snapshot().Pending) != 0 {
		t.Fatal("queue not cleared")
	}
	final(l, "/system")
	for range maxLiveJobs {
		if !l.propose("open Notes") {
			t.Fatal("could not add proposal")
		}
	}
	if l.propose("excess") {
		t.Fatal("unbounded queue")
	}
}

func TestLiveWorkerInterruptAndStop(t *testing.T) {
	ctx, cancel := context.WithCancel(t.Context())
	defer cancel()
	l := newLive(ctx, "one", "tiny", "en", func(string) {})
	items := make(chan liveJob, 3)
	canceled := make(chan struct{})
	done := make(chan struct{})
	go func() {
		defer close(done)
		l.worker(func(ctx context.Context, j liveJob) error {
			items <- j
			<-ctx.Done()
			close(canceled)
			return ctx.Err()
		})
	}()
	l.propose("open Notes")
	final(l, "open Finder")
	select {
	case <-items:
		t.Fatal("unreviewed action executed")
	case <-time.After(20 * time.Millisecond):
	}
	if err := l.control(liveControl{Action: "approve", Job: 1}); err != nil {
		t.Fatal(err)
	}
	if !l.snapshot().Paused {
		t.Fatal("approval dispatched with Companion focused")
	}
	if err := l.control(liveControl{Action: "resume"}); err != nil {
		t.Fatal(err)
	}
	select {
	case item := <-items:
		if item.ID != 1 || item.Review {
			t.Fatal("bad approval")
		}
	case <-time.After(time.Second):
		t.Fatal("no action")
	}
	l.onset(0)
	select {
	case <-canceled:
	case <-time.After(time.Second):
		t.Fatal("did not interrupt")
	}
	final(l, "stop")
	cancel()
	select {
	case <-done:
	case <-time.After(time.Second):
		t.Fatal("worker leaked")
	}
	if len(items) > 0 || len(l.snapshot().Pending) > 0 {
		t.Fatal("replayed or executed pending work")
	}
}

func TestLiveDialogueOnlySpeaksAndRetainsCompletedPairs(t *testing.T) {
	l := testLive(t)
	var spoken []string
	l.speak = func(text string) { spoken = append(spoken, text) }
	for _, text := range []string{"a", "b", "c", "d"} {
		err := l.dialogue(t.Context(), "", text, func(ctx context.Context, id, text string, h []desktop.DialogTurn, delta func(string)) error {
			delta("Open ")
			delta("Finder.")
			if l.snapshot().Reply != "Open Finder." || len(spoken) == 0 {
				t.Fatal("no early speech")
			}
			delta(" Next")
			return nil
		})
		if err != nil {
			t.Fatal(err)
		}
	}
	if len(l.history) != 3 || l.history[0].User != "b" || len(spoken) != 8 || len(l.snapshot().Pending) != 0 {
		t.Fatal("reply executed or history overflow")
	}
	final(l, "Open Finder!")
	if len(l.snapshot().Pending) != 0 {
		t.Fatal("replayed speech as a command")
	}
	ctx, cancel := context.WithCancel(t.Context())
	defer cancel()
	l.cancel = cancel
	err := l.dialogue(ctx, "", "new", func(_ context.Context, _, _ string, _ []desktop.DialogTurn, delta func(string)) error {
		delta("First.")
		l.onset(0)
		delta("Late.")
		return nil
	})
	if !errors.Is(err, context.Canceled) || len(spoken) != 10 || spoken[9] != "" || l.history[2].User != "d" {
		t.Fatalf("speech after interruption: %v", spoken)
	}
}

func TestLiveRoutingAndTargetSnapshot(t *testing.T) {
	for text, want := range map[string]string{
		"Notlar uygulamasını açar mısın?":                            "open",
		"Hesap makinesini aç ve sonra yetmiş beş ile on ikiyi çarp.": "interpret",
		"Bir sonraki sekmeye geçebilir misin?":                       "interpret",
		"Could you please open Notes?":                               "open",
		"Notlar uygulamasını açma.":                                  "dialogue",
		"Open Calculator.":                                           "open", "Hesap makinesini aç.": "open", "previous tab": "prev_tab",
		"Act find flights": "act", "sor bunu özetle": "ask", "open Notes then send a message": "interpret",
		"What does a black hole look like?": "dialogue", "Do not open Calculator": "dialogue",
		"Summarize this": "interpret", "Read this.": "interpret", "Please read this": "interpret",
		"click the second one": "desktop", "please check Notifications": "desktop", "select Sound": "desktop",
	} {
		if got := liveDestination(liveJob{Text: text}).Type; got != want {
			t.Errorf("%q routed to %q, want %q", text, got, want)
		}
	}
	if len(localLaunches("open calculator and then open Notes.")) != 2 || len(localLaunches("open Notes then open /bin/sh")) != 0 {
		t.Fatal("unsafe batch split")
	}
	l := testLive(t)
	points := []desktop.Point{{Label: "first"}}
	l.selection(points)
	final(l, "queue scroll down")
	points[0].Label = "second"
	l.selection(points)
	job := l.snapshot().Pending[0]
	if liveDestination(job).Type != "desktop" || !reflect.DeepEqual(job.targets, []desktop.Point{{Label: "first"}}) {
		t.Fatal("lost or retargeted local selection")
	}
}

func TestLiveGateRejectsTransient(t *testing.T) {
	var g speechGate
	sound := bytes.Repeat([]byte{0, 4}, 320)
	if g.activity(sound) || g.activity(make([]byte, 640)) || g.activity(sound) || g.activity(sound) || !g.activity(sound) {
		t.Fatal("invalid speech onset")
	}
}

func TestLiveNativeCards(t *testing.T) {
	card, ok, err := liveCard("Checklist milk, bread and coffee.")
	if !ok || err != nil || card.Chart || !reflect.DeepEqual(card.Labels, []string{"milk", "bread", "coffee"}) {
		t.Fatalf("%#v %v", card, err)
	}
	card, ok, err = liveCard("Grafik Mart 20 ve Nisan 50.")
	if !ok || err != nil || !card.Chart || !reflect.DeepEqual(card.Values, []uint64{20, 50}) {
		t.Fatalf("%#v %v", card, err)
	}
	for _, bad := range []string{"chart tea -12", "chart a 0", "chart tea 1.2", "liste a,b,c,d,e,f,g,h,i", "chart tea; open Notes"} {
		if _, ok, err := liveCard(bad); !ok || err == nil {
			t.Fatalf("unexpectedly accepted %q", bad)
		}
	}
}

func TestLiveMiniReplyWaitsForQuiet(t *testing.T) {
	l := testLive(t)
	replies := make(chan string, 3)
	l.speak = func(text string) {
		if text != "" {
			replies <- text
		}
	}
	l.holdUntil = time.Now().Add(30 * time.Millisecond)
	l.miniSpeak("Old reply")
	l.miniSpeak("")
	l.miniSpeak("Stale")
	l.holdUntil = time.Time{}
	l.onset(1)
	l.holdUntil = time.Now().Add(30 * time.Millisecond)
	l.miniTurn(1)
	l.miniSpeak("Current reply")
	select {
	case s := <-replies:
		if s != "Current reply" {
			t.Fatal(s)
		}
	case <-time.After(time.Second):
		t.Fatal("reply lost")
	}
	l.miniSpeak("Current reply and the rest.")
	select {
	case s := <-replies:
		if s != "and the rest." {
			t.Fatal(s)
		}
	case <-time.After(time.Second):
		t.Fatal("lost continuation")
	}
	l.onset(2)
	l.miniSpeak("Current reply and the rest. Too late.")
	if l.deferredReply != nil || len(replies) > 0 {
		t.Fatal("interrupted turn restarted")
	}
}

func TestLiveStopOverridesEchoFilter(t *testing.T) {
	l := testLive(t)
	l.speakLocked("Say pause or resume or stop.")
	final(l, "queue open Calculator")
	final(l, "resume")
	if !l.snapshot().Paused {
		t.Fatal("echo resumed execution")
	}
	final(l, "Stop.")
	if len(l.snapshot().Pending) > 0 {
		t.Fatal("stop suppressed")
	}
}

func TestLiveConsecutiveBrowserPolls(t *testing.T) {
	a, e := speechTestApp(t)
	key := a.Store.Get().PanelToken
	if err := a.setVoiceKey(key); err != nil {
		t.Fatal(err)
	}
	ctx, cancel := context.WithCancel(t.Context())
	defer cancel()
	s := &voiceSession{ctx: ctx, stop: cancel, live: newLive(ctx, "one", "tiny", "en", func(string) {})}
	a.voice.active = s
	receive := func(nonce string) int {
		r := httptest.NewRequest("GET", "http://127.0.0.1:8327/v1/voice/commands", nil).WithContext(ctx)
		r.RemoteAddr = "127.0.0.1:52000"
		r.Header.Set("Origin", "chrome-extension://test")
		r.Header.Set("X-WebBrain-Client", "extension")
		r.Header.Set("X-WebBrain-Voice-Nonce", nonce)
		r.Header.Set("X-WebBrain-Voice-MAC", voiceMAC(key, "poll:"+nonce))
		w := httptest.NewRecorder()
		e.ServeHTTP(w, r)
		return w.Code
	}
	result := make(chan int, 2)
	go func() {
		result <- receive(strings.Repeat("a", 32))
		time.Sleep(40 * time.Millisecond)
		result <- receive(strings.Repeat("b", 32))
	}()
	deadline := time.Now().Add(time.Second)
	for {
		a.voice.mu.Lock()
		ready := a.voice.receiver != nil
		a.voice.mu.Unlock()
		if ready {
			break
		}
		if time.Now().After(deadline) {
			t.Fatal("no receiver")
		}
		time.Sleep(time.Millisecond)
	}
	for range 2 {
		if err := a.sendVoice(ctx, s, voiceCommand{Type: "next_tab"}); err != nil {
			t.Fatal(err)
		}
	}
	if <-result != 200 || <-result != 200 {
		t.Fatal("did not deliver both messages")
	}
}

func TestLiveSpeechChunkKeepsPartialWords(t *testing.T) {
	if chunk, _ := speechChunk("Pi is 3."); chunk != "" {
		t.Fatal("split decimal")
	}
	text := strings.Repeat("merhaba ", 10) + "dün"
	if chunk, tail := speechChunk(text); !strings.HasSuffix(chunk, "merhaba") || tail != " dün" {
		t.Fatal(chunk, tail)
	}
}
