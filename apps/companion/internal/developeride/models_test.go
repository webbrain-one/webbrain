package developeride

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"slices"
	"testing"
)

func TestCatalogFollowsPublishedModels(t *testing.T) {
	m := testManager(t)
	port := 8432
	ids := []string{"provider/model", "a", "a", "z", "", "bad\nname"}
	var fail error
	m.models = func(context.Context) (int, []string, error) { return port, ids, fail }
	var c catalog
	if err := os.MkdirAll(m.profile, 0700); err != nil {
		t.Fatal(err)
	}
	save := func(file, data string) {
		t.Helper()
		if err := os.WriteFile(filepath.Join(m.profile, file), []byte(data), 0600); err != nil {
			t.Fatal(err)
		}
	}
	save("models.json", `{"providers":{"mine":{"apiKey":"$USER_KEY"}},"extra":true}`)
	save("settings.json", `{"theme":"custom","defaultProvider":"mine","defaultModel":"own"}`)
	check := func(provider, selected string, want ...string) {
		t.Helper()
		if err := c.sync(t.Context(), m); err != nil {
			t.Fatal(err)
		}
		cfg, err := readConfig(m.profile, "models.json")
		if err != nil {
			t.Fatal(err)
		}
		providers := cfg.fields["providers"].(map[string]any)
		if cfg.fields["extra"] != true || providers["mine"].(map[string]any)["apiKey"] != "$USER_KEY" {
			t.Fatal("unrelated Pi configuration changed")
		}
		got, exists := providers[providerID]
		if len(want) == 0 {
			if exists {
				t.Fatal("stale Companion provider")
			}
		} else {
			p := got.(map[string]any)
			if p["apiKey"] != "local" || p["baseUrl"] != fmt.Sprintf("http://127.0.0.1:%d/v1", port) ||
				p["api"] != "openai-completions" || p["name"] != "WebBrain Companion" {
				t.Fatal("unexpected provider configuration")
			}
			var published []string
			for _, model := range p["models"].([]any) {
				published = append(published, model.(map[string]any)["id"].(string))
			}
			if !slices.Equal(published, want) {
				t.Fatalf("got %v, want %v", published, want)
			}
		}
		prefs, err := readConfig(m.profile, "settings.json")
		if err != nil {
			t.Fatal(err)
		}
		p, _ := prefs.fields["defaultProvider"].(string)
		id, _ := prefs.fields["defaultModel"].(string)
		if p != provider || id != selected || prefs.fields["theme"] != "custom" {
			t.Fatalf("bad new-chat preferences %+v", prefs.fields)
		}
	}
	check("mine", "own", "a", "provider/model", "z")
	ids = []string{"compass-max", "compass", "a"}
	check(providerID, "compass", "a", "compass", "compass-max")
	// A star in Pi Web survives catalog updates and proxy port changes.
	save("settings.json", `{"theme":"custom","defaultProvider":"webbrain-companion","defaultModel":"a"}`)
	port = 8421
	ids = []string{"compass", "a"}
	check(providerID, "a", "a", "compass")
	ids = []string{"compass"}
	check(providerID, "compass", "compass")
	fail = errors.New("private proxy diagnostics")
	ids = nil
	if err := c.sync(t.Context(), m); err != errModels || len(c.ids) != 1 {
		t.Fatal("lost the last catalog after a transient error")
	}
	fail = nil
	ids = []string{"a", "compass-max"}
	check("", "", "a", "compass-max")
	ids = nil
	check("", "")
}

func TestCatalogRefusesInvalidOrChangedFiles(t *testing.T) {
	m := testManager(t)
	var c catalog
	if err := c.sync(t.Context(), m); err != nil {
		t.Fatal(err)
	}
	for _, name := range []string{"settings.json", "models.json"} {
		old, err := readConfig(m.profile, name)
		if err != nil {
			t.Fatal(err)
		}
		path := filepath.Join(m.profile, name)
		for _, raw := range []string{`{"unknown":true}`, `{"broken":`} {
			if err := os.WriteFile(path, []byte(raw), 0600); err != nil {
				t.Fatal(err)
			}
			old.fields["concurrent"] = true
			if old.save() == nil {
				t.Fatal("overwrote newer file")
			}
			if !json.Valid([]byte(raw)) {
				var fresh catalog
				if fresh.sync(t.Context(), m) != errModels {
					t.Fatal("accepted invalid JSON")
				}
			}
			if data, err := os.ReadFile(path); err != nil || string(data) != raw {
				t.Fatal("file changed")
			}
		}
		if err := os.WriteFile(path, old.raw, 0600); err != nil {
			t.Fatal(err)
		}
	}
}
