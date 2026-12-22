package speech

import (
	"context"
	"errors"
	"testing"
)

func TestCanonicalWAV(t *testing.T) {
	if !ValidWAV(NewWAV(16000)) {
		t.Fatal("canonical audio refused")
	}
	for _, n := range []int{0, 4, 8, 12, 16, 20, 22, 24, 28, 32, 34, 36, 40} {
		wav := NewWAV(16000)
		wav[n] ^= 1
		if ValidWAV(wav) {
			t.Fatalf("corrupt field %d accepted", n)
		}
	}
	if ValidWAV(nil) || ValidWAV(NewWAV(0)) || ValidWAV(NewWAV(300*16000+1)) {
		t.Fatal("invalid length accepted")
	}
}

func TestNoImplicitInstallation(t *testing.T) {
	t.Setenv("WBC_HOME", t.TempDir())
	m := New(t.Context(), func() {})
	wav := NewWAV(16000)
	for lang, want := range map[string]error{"--help": ErrInvalid, "tr;": ErrInvalid, "en": ErrMissing, "tr": ErrMissing, "": ErrMissing} {
		if _, err := m.Transcribe(context.Background(), wav, lang); !errors.Is(err, want) {
			t.Fatalf("%q: %v", lang, err)
		}
	}
	if s := m.Status(); s.HasFiles || s.Ready || s.Installing {
		t.Fatal("inference installed files")
	}
	m.running = true
	if !errors.Is(m.Install(), ErrBusy) || !errors.Is(m.Remove(), ErrBusy) {
		t.Fatal("concurrent model modification allowed")
	}
}
