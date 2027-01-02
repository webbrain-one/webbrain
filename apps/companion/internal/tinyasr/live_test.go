package tinyasr

import (
	"context"
	"errors"
	"os"
	"slices"
	"strings"
	"testing"
	"time"
)

// A short canonical 16 kHz mono WAV of one sentence exercises the packaged
// worker or the WASM path in a clean home without listening to a microphone.
func TestTinyASRLiveRecording(t *testing.T) {
	path := os.Getenv("WB_TEST_TINYASR_LIVE_WAV")
	if path == "" {
		t.Skip("set WB_TEST_TINYASR_LIVE_WAV for a live decoder test")
	}
	lang := os.Getenv("WB_TEST_TINYASR_LIVE_LANG")
	if lang == "" {
		lang = "en"
	}
	t.Setenv("WBC_HOME", t.TempDir())
	wav, err := os.ReadFile(path)
	if err != nil || len(wav) < 46 || len(wav)%2 != 0 || string(wav[36:40]) != "data" {
		t.Fatal("expected canonical WAV")
	}
	var engine Engine
	defer engine.Remove()
	frames := make(chan []byte, 1)
	// Send the recording twice with enough silence after each to commit
	// naturally. A real repeated command must not be deduplicated.
	pcm := append(make([]byte, 6400), wav[44:]...)
	pcm = append(pcm, make([]byte, 4*32000)...)
	var count, partials int
	var start time.Time
	var ready bool
	feed := func() {
		ready = true
		start = time.Now()
		go func() {
			defer close(frames)
			for range 2 {
				for offset := 0; offset < len(pcm); offset += 640 {
					select {
					case frames <- pcm[offset:min(offset+640, len(pcm))]:
					case <-t.Context().Done():
						return
					}
				}
			}
		}()
	}
	collect := func(e LiveText) {
		if !ready {
			t.Fatal("output before ready")
		}
		if e.Final {
			count++
			t.Logf("%v: final %d (%d characters)", time.Since(start), count, len([]rune(e.Text)))
		} else if strings.TrimSpace(e.Text) != "" {
			partials++
		}
	}
	if err := engine.Live(t.Context(), lang, frames, feed, collect, nil); err != nil {
		t.Fatal(err)
	}
	t.Logf("decoded %.2fs of PCM in %v with %d partials, native=%t", float64(len(pcm)*2)/32000, time.Since(start), partials, workerPath() != "")
	if !ready || partials == 0 || count != 2 {
		t.Fatal("missing partials or natural commits", partials, count)
	}
	// The same warmed model should still support ordinary file transcription.
	if text, err := engine.Transcribe(t.Context(), wav, lang, nil); err != nil || strings.TrimSpace(text) == "" {
		t.Fatal("file mode after live", err)
	}
}

func TestLiveReply(t *testing.T) {
	got, err := parseLiveReply([]byte("P\x02\x00\x00\x00HiC\x03\x00\x00\x00Hi."))
	if err != nil || !slices.Equal(got, []LiveText{{Text: "Hi"}, {Text: "Hi.", Final: true}}) {
		t.Fatal(got, err)
	}
	for _, bad := range []string{"P", "X\x00\x00\x00\x00", "P\xff\xff\xff\xff", "C\x01\x00\x00\x00\xff", "C\x01\x00\x00\x00aP"} {
		if got, err := parseLiveReply([]byte(bad)); !errors.Is(err, errRuntime) || len(got) != 0 {
			t.Fatal(got, err)
		}
	}
}

type liveTestDecoder struct {
	fakeDecoder
	events []LiveText
	ended  bool
}

func (d *liveTestDecoder) openLive(_ context.Context, code string) (liveSession, error) {
	d.code = code
	return d, nil
}
func (d *liveTestDecoder) push(context.Context, []byte) ([]LiveText, error) { return d.events, nil }
func (d *liveTestDecoder) end(context.Context) error                        { d.ended = true; return nil }

func TestLiveOnlyEmitsCommittedSpeech(t *testing.T) {
	partial := LiveText{Text: "Open"}
	final := LiveText{Text: "Open Notes.", Final: true}
	for _, stop := range []string{"close", "cancel", "invalid"} {
		t.Run(stop, func(t *testing.T) {
			d := &liveTestDecoder{events: []LiveText{partial, partial, final, final, partial}}
			engine := Engine{active: d, file: "tr-az.tzf"}
			defer engine.close()
			frames := make(chan []byte, 1)
			ctx, cancel := context.WithCancel(t.Context())
			defer cancel()
			var got []LiveText
			start := func() {
				if d.code != "tr" {
					t.Error("wrong language", d.code)
				}
				if stop == "invalid" {
					frames <- []byte{1}
				} else {
					frames <- make([]byte, 640)
				}
				close(frames)
			}
			err := engine.Live(ctx, "tr", frames, start, func(e LiveText) {
				got = append(got, e)
				if stop == "cancel" {
					cancel()
				}
			}, nil)
			switch stop {
			case "close":
				if err != nil || !slices.Equal(got, []LiveText{partial, final, final, partial}) || !d.ended || d.closed {
					t.Fatal(err, got, d)
				}
			case "cancel":
				if err != context.Canceled || !slices.Equal(got, []LiveText{partial}) || !d.closed {
					t.Fatal(err, got, d)
				}
			case "invalid":
				if err != errRuntime || len(got) != 0 || !d.closed {
					t.Fatal(err, got, d)
				}
			}
		})
	}
}

func TestLiveRequiresExplicitLanguage(t *testing.T) {
	var engine Engine
	for _, lang := range []string{"", "auto", "unknown"} {
		if err := engine.Live(t.Context(), lang, nil, nil, nil, nil); !errors.Is(err, ErrLanguage) {
			t.Fatal(lang, err)
		}
	}
}

func TestLiveForcedCutStaysProvisional(t *testing.T) {
	d := &liveTestDecoder{events: []LiveText{
		{Text: "Open Notes", Final: true}, // frozen for capacity only
		{Text: "and"},
		{Text: "and read.", Final: true},
		{Text: "Still speaking", Final: true},
	}}
	engine := Engine{active: d, file: "en-ru-uk.tzf"}
	defer engine.close()
	frames := make(chan []byte, 1)
	frames <- make([]byte, 640)
	close(frames)
	var got []LiveText
	err := engine.Live(t.Context(), "en", frames, nil, func(e LiveText) { got = append(got, e) }, nil)
	want := []LiveText{{Text: "Open Notes"}, {Text: "Open Notes and"}, {Text: "Open Notes and read.", Final: true}, {Text: "Still speaking"}}
	if err != nil || !slices.Equal(got, want) {
		t.Fatal(got, err)
	}
}
