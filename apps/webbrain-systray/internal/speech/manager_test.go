package speech

import (
	"context"
	"encoding/binary"
	"errors"
	"testing"
)

func canonicalWAV(samples int) []byte {
	wav := make([]byte, 44+samples*2)
	copy(wav, "RIFF")
	binary.LittleEndian.PutUint32(wav[4:], uint32(len(wav)-8))
	copy(wav[8:], "WAVEfmt ")
	binary.LittleEndian.PutUint32(wav[16:], 16)
	binary.LittleEndian.PutUint16(wav[20:], 1)
	binary.LittleEndian.PutUint16(wav[22:], 1)
	binary.LittleEndian.PutUint32(wav[24:], 16000)
	binary.LittleEndian.PutUint32(wav[28:], 32000)
	binary.LittleEndian.PutUint16(wav[32:], 2)
	binary.LittleEndian.PutUint16(wav[34:], 16)
	copy(wav[36:], "data")
	binary.LittleEndian.PutUint32(wav[40:], uint32(samples*2))
	return wav
}

func TestCanonicalWAV(t *testing.T) {
	if !ValidWAV(canonicalWAV(16000)) {
		t.Fatal("canonical audio refused")
	}
	for _, n := range []int{0, 4, 8, 12, 16, 20, 22, 24, 28, 32, 34, 36, 40} {
		wav := canonicalWAV(16000)
		wav[n] ^= 1
		if ValidWAV(wav) {
			t.Fatalf("corrupt field %d accepted", n)
		}
	}
	if ValidWAV(nil) || ValidWAV(canonicalWAV(0)) || ValidWAV(canonicalWAV(300*16000+1)) {
		t.Fatal("invalid length accepted")
	}
}

func TestNoImplicitInstallation(t *testing.T) {
	t.Setenv("WBC_HOME", t.TempDir())
	m := New(t.Context(), func() {})
	wav := canonicalWAV(16000)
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
