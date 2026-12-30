package tinyasr

import (
	"bytes"
	"compress/gzip"
	"context"
	"crypto/sha256"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/esokullu/webbrain-systray/internal/download"
)

type transport func(*http.Request) (*http.Response, error)

func (f transport) RoundTrip(r *http.Request) (*http.Response, error) { return f(r) }

func TestVerifiedAssets(t *testing.T) {
	t.Setenv("WBC_HOME", t.TempDir())
	const name = "test.tzf"
	const text = "test model"
	var b bytes.Buffer
	gz := gzip.NewWriter(&b)
	_, _ = gz.Write([]byte(text))
	if err := gz.Close(); err != nil {
		t.Fatal(err)
	}
	models.Files[name] = asset{Bytes: int64(b.Len()), Size: int64(len(text)), SHA256: fmt.Sprintf("%x", sha256.Sum256(b.Bytes()))}
	before := client.Transport
	t.Cleanup(func() { client.Transport = before; delete(models.Files, name) })
	var count int
	payload := b.Bytes()
	client.Transport = transport(func(req *http.Request) (*http.Response, error) {
		count++
		if req.Method != http.MethodGet || req.URL.String() != "https://raw.githubusercontent.com/dkaraush/tinyasr/"+models.Revision+"/models/test.tzf.gz" || req.Body != nil {
			t.Fatalf("unexpected request %v", req.URL)
		}
		return &http.Response{StatusCode: 200, ContentLength: -1, Body: io.NopCloser(bytes.NewReader(payload))}, nil
	})
	var e Engine
	if _, err := load(t.Context(), "../test.tzf", nil); !errors.Is(err, ErrLanguage) || count != 0 {
		t.Fatal(err, count)
	}
	ctx, cancel := context.WithCancel(t.Context())
	cancel()
	if _, err := load(ctx, name, nil); !errors.Is(err, context.Canceled) || count != 0 {
		t.Fatal(err, count)
	}
	progress := download.Progress{}
	for range 2 {
		data, err := load(t.Context(), name, func(p download.Progress) { progress = p })
		if err != nil || string(data) != text || count != 1 || !e.HasFiles() || progress.Done != int64(b.Len()) {
			t.Fatal(err, count, progress)
		}
	}
	// Corrupt cached entries and unverified network replies must never be decoded.
	dst := filepath.Join(dir(), name+".gz")
	if err := os.WriteFile(dst, make([]byte, b.Len()), 0600); err != nil {
		t.Fatal(err)
	}
	for _, bad := range [][]byte{make([]byte, b.Len()), append(bytes.Clone(b.Bytes()), 0), b.Bytes()[:3]} {
		payload = bad
		if _, err := load(t.Context(), name, nil); !errors.Is(err, ErrDownload) {
			t.Fatal(err)
		}
	}
	payload = b.Bytes()
	if got, err := load(t.Context(), name, nil); err != nil || string(got) != text {
		t.Fatal(err)
	}
	if err := e.Remove(); err != nil || e.HasFiles() {
		t.Fatal(err)
	}
}

type fakeDecoder struct {
	guess       string
	probability float32
	code        string
	closed      bool
	empty       bool
}

func (f *fakeDecoder) close() { f.closed = true }
func (f *fakeDecoder) identify(context.Context, []byte) (string, float32, error) {
	return f.guess, f.probability, nil
}
func (f *fakeDecoder) loadModel(context.Context, []byte) error { return errRuntime }
func (f *fakeDecoder) decode(_ context.Context, _ []byte, code string) (string, error) {
	f.code = code
	if f.empty {
		return "", nil
	}
	return "test", nil
}

func TestLanguageRouting(t *testing.T) {
	t.Setenv("WBC_HOME", t.TempDir())
	f := &fakeDecoder{guess: "en", probability: 0.01}
	e := Engine{active: f, file: "tr-az.tzf"}
	defer e.Remove()
	run := func(lang string) error {
		_, err := e.Transcribe(t.Context(), make([]byte, 2044), lang, nil)
		return err
	}
	if err := run("auto"); !errors.Is(err, ErrLanguage) {
		t.Fatal(err)
	}
	if err := run("xx"); !errors.Is(err, ErrLanguage) {
		t.Fatal(err)
	}
	f.guess, f.probability = "tr", 0.92
	if err := run("auto"); err != nil || f.code != "tr" {
		t.Fatal(err, f.code)
	}
	f.empty = true
	f.guess, f.probability = "az", 0.92
	if err := run("auto"); !errors.Is(err, ErrSilence) || e.last != "tr" {
		t.Fatal(err, e.last)
	}
	f.empty = false
	f.guess, f.probability = "en", 0.25
	if err := run("auto"); err != nil || f.code != "tr" {
		t.Fatal(err, f.code)
	}
	if err := run("az"); err != nil || f.code != "az" {
		t.Fatal(err, f.code)
	}
	if err := e.Remove(); err != nil || !f.closed || e.last != "" {
		t.Fatal(err)
	}
}

func TestRuntimeAndCatalog(t *testing.T) {
	if len(models.Languages) != 75 {
		t.Fatal(len(models.Languages))
	}
	for key, pair := range models.Languages {
		if _, ok := models.Files[pair[0]]; !ok {
			t.Fatal(key)
		}
		if lang, _, err := detected(pair[1], 1); err != nil || lang != key {
			t.Fatal(key, lang, err)
		}
	}
	r, err := open(t.Context())
	if err != nil {
		t.Fatal(err)
	}
	defer r.close()
	c := call{recognizer: r, ctx: t.Context()}
	if c.invoke("tinyasr_version") != 10 {
		t.Fatal("unexpected TinyASR ABI")
	}
}

// Set WB_TEST_TINYASR_WAV to a canonical 16 kHz mono WAV to exercise
// downloads, actual recognition and a second offline run in a clean home.
func TestTinyASRRecording(t *testing.T) {
	path := os.Getenv("WB_TEST_TINYASR_WAV")
	if path == "" {
		t.Skip("set WB_TEST_TINYASR_WAV for a live test")
	}
	t.Setenv("WBC_HOME", t.TempDir())
	audio, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	var e Engine
	defer e.Remove()
	first, err := e.Transcribe(t.Context(), audio, "auto", nil)
	if err != nil || strings.TrimSpace(first) == "" {
		t.Fatal(err)
	}
	e.close()
	before := client.Transport
	t.Cleanup(func() { client.Transport = before })
	client.Transport = transport(func(*http.Request) (*http.Response, error) { t.Fatal("unexpected network"); return nil, ErrDownload })
	second, err := e.Transcribe(t.Context(), audio, "auto", nil)
	if err != nil || second != first {
		t.Fatal("offline mismatch", err)
	}
	t.Log("recognized", len(first), "bytes as", e.last)
}

func (f *fakeDecoder) openLive(context.Context, string) (liveSession, error) {
	return nil, errRuntime
}
