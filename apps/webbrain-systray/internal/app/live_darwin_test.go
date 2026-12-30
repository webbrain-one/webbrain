package app

import (
	"context"
	"os"
	"testing"
	"time"

	"github.com/esokullu/webbrain-systray/internal/speech"
	"github.com/esokullu/webbrain-systray/internal/tray"
)

// Opt-in check for a test binary compiled beside the packaged worker with
// the bundled audio bridge. No microphone, action worker, or model API.
func TestPackagedLiveVoice(t *testing.T) {
	path := os.Getenv("WB_TEST_LIVE_BUNDLE_WAV")
	if path == "" {
		t.Skip("requires the macOS bundle and one spoken sentence")
	}
	t.Setenv("WBC_HOME", t.TempDir())
	if err := tray.CheckLiveAudio(); err != nil {
		t.Fatal(err)
	}
	wav, err := os.ReadFile(path)
	if err != nil || len(wav) < 46 || !speech.ValidWAV(wav) || string(wav[36:40]) != "data" {
		t.Fatal("expected canonical 16 kHz mono WAV")
	}
	lang := os.Getenv("WB_TEST_TINYASR_LIVE_LANG")
	if lang == "" {
		lang = "en"
	}
	ctx, cancel := context.WithTimeout(t.Context(), time.Minute)
	defer cancel()
	manager := speech.New(ctx, func() {})
	defer manager.RemoveTiny()
	l := newLive(ctx, "test", "tiny", lang, func(string) {})
	l.state.Paused = true
	pcm := append(make([]byte, 6400), wav[44:]...)
	pcm = append(pcm, make([]byte, 4*32000)...)
	frames := make(chan []byte, 1)
	partials := 0
	err = manager.LiveTiny(ctx, lang, frames, func() {
		go func() {
			defer close(frames)
			for i := 0; i < len(pcm); i += 640 {
				select {
				case frames <- pcm[i:min(i+640, len(pcm))]:
				case <-ctx.Done():
					return
				}
			}
		}()
	}, func(event speech.LiveText) {
		l.hear(event)
		if !event.Final && event.Text != "" {
			partials++
		}
	})
	if err != nil {
		t.Fatal(err)
	}
	state := l.snapshot()
	if partials == 0 || len(state.Pending) != 1 || !state.Paused || state.Partial != "" || manager.Busy() {
		t.Fatalf("partials=%d queued=%d paused=%t busy=%t", partials, len(state.Pending), state.Paused, manager.Busy())
	}
	t.Logf("%s: %d live partials, one final task queued, route=%s", lang, partials, liveDestination(state.Pending[0]).Type)
}
