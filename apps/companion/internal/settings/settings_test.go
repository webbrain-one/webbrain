package settings

import (
	"os"
	"path/filepath"
	"testing"
)

func TestSpeechEngine(t *testing.T) {
	for _, tc := range []struct{ file, want string }{
		{"", TinyASR},
		{`{"version":2,"voice_model":""}`, TinyASR},
		{`{"speech_engine":"whisper"}`, Whisper},
	} {
		home := t.TempDir()
		t.Setenv("WBC_HOME", home)
		path := filepath.Join(home, "companion.json")
		if tc.file != "" {
			if err := os.WriteFile(path, []byte(tc.file), 0600); err != nil {
				t.Fatal(err)
			}
		}
		if engine, err := ReadSpeechEngine(); err != nil || engine != tc.want {
			t.Fatalf("terminal choice %q: %v", engine, err)
		}
		if data, err := os.ReadFile(path); string(data) != tc.file || (tc.file == "" && !os.IsNotExist(err)) {
			t.Fatal("terminal helper wrote settings")
		}
		st, err := Open()
		if err != nil || st.Get().SpeechEngine != tc.want {
			t.Fatalf("unexpected app choice for %s: %v", tc.file, err)
		}
		if _, err := st.Update(func(s *Settings) { s.SpeechEngine = Whisper }); err != nil {
			t.Fatal(err)
		}
		if engine, err := ReadSpeechEngine(); err != nil || engine != Whisper {
			t.Fatalf("terminal lost Whisper choice: %q %v", engine, err)
		}
	}
}

func TestPortMigration(t *testing.T) {
	cases := []struct {
		file string
		want int
	}{
		{``, DefaultPort},                   // fresh install
		{`{"port":8317}`, DefaultPort},      // 0.1.x default moves off CLIProxyAPI's port
		{`{"port":9000}`, 9000},             // a port the user chose stays
		{`{"version":2,"port":8317}`, 8317}, // chosen after the move: respected
	}
	for _, c := range cases {
		home := t.TempDir()
		t.Setenv("WBC_HOME", home)
		if c.file != "" {
			if err := os.WriteFile(filepath.Join(home, "companion.json"), []byte(c.file), 0o600); err != nil {
				t.Fatal(err)
			}
		}
		st, err := Open()
		if err != nil {
			t.Fatal(err)
		}
		if got := st.Get(); got.Port != c.want || got.Version != settingsVersion {
			t.Errorf("%s: port %d version %d, want %d and %d", c.file, got.Port, got.Version, c.want, settingsVersion)
		}
	}
}

func TestLocalEngineDefaultsToBonsai(t *testing.T) {
	t.Setenv("WBC_HOME", t.TempDir())
	st, err := Open()
	if err != nil {
		t.Fatal(err)
	}
	if got := st.Get().Local.Engine; got != "bonsai" {
		t.Fatalf("default local engine %q, want bonsai", got)
	}
	if _, err := st.Update(func(s *Settings) { s.Local.Engine = "lingloop"; s.Local.Quant = "iq3" }); err != nil {
		t.Fatal(err)
	}
	got := st.Get().Local
	if got.Engine != "lingloop" || got.Quant != "iq3" {
		t.Fatalf("engine/quant not persisted: %+v", got)
	}
}

func TestFailedUpdateKeepsPublishedSettings(t *testing.T) {
	t.Setenv("WBC_HOME", t.TempDir())
	st, err := Open()
	if err != nil {
		t.Fatal(err)
	}
	before := st.Get()
	blocker := filepath.Join(t.TempDir(), "not-a-directory")
	if err := os.WriteFile(blocker, []byte("block"), 0o600); err != nil {
		t.Fatal(err)
	}
	st.path = filepath.Join(blocker, "settings.json")
	returned, err := st.Update(func(s *Settings) { s.APIKey = NewAPIKey() })
	if err == nil {
		t.Fatal("update unexpectedly persisted through a regular file")
	}
	if returned.APIKey != before.APIKey || st.Get().APIKey != before.APIKey {
		t.Fatal("failed update published an unpersisted API key")
	}
}
