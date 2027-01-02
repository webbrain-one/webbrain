package developeride

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"time"
	"unicode"
)

// ModelSource reads the current local proxy port and its published /v1/models.
// It never needs to expose a credential to the IDE.
type ModelSource func(context.Context) (int, []string, error)

const providerID = "webbrain-companion"

var errModels = errors.New("Could not sync Companion models with Pi Web")

// A catalog belongs to one Pi Web process. Drop it on stop so the first
// opening after any proxy or account change always starts with fresh data.
type catalog struct {
	port int
	ids  []string
}

func (c *catalog) sync(ctx context.Context, m *Manager) error {
	probe, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()
	port, ids, err := m.models(probe)
	if err != nil || probe.Err() != nil || port < 1 || port > 65535 {
		return errModels
	}
	ids = slices.Clone(ids)
	ids = slices.DeleteFunc(ids, func(id string) bool {
		return strings.TrimSpace(id) == "" || strings.IndexFunc(id, unicode.IsControl) >= 0
	})
	slices.Sort(ids)
	ids = slices.Compact(ids)
	if c.port == port && slices.Equal(c.ids, ids) {
		return nil
	}

	if !filepath.IsAbs(m.profile) || os.MkdirAll(m.profile, 0700) != nil {
		return errModels
	}
	models, err := readConfig(m.profile, "models.json")
	if err != nil {
		return errModels
	}
	settings, err := readConfig(m.profile, "settings.json")
	if err != nil {
		return errModels
	}
	providers := map[string]any{}
	if value, ok := models.fields["providers"]; ok {
		providers, ok = value.(map[string]any)
		if !ok {
			return errModels
		}
	}
	if len(ids) == 0 {
		delete(providers, providerID)
	} else {
		providers[providerID] = companionProvider(port, ids)
	}
	models.fields["providers"] = providers
	if err := models.save(); err != nil {
		return errModels
	}

	// Set the new-chat preference on startup or when Compass first appears.
	// Don't reset an explicit pick on every poll or switch an active chat.
	selected, _ := settings.fields["defaultModel"].(string)
	managed := settings.fields["defaultProvider"] == providerID
	hasCompass := slices.Contains(ids, "compass")
	lostDefault := managed && !slices.Contains(ids, selected)
	switch {
	case hasCompass && (!slices.Contains(c.ids, "compass") || lostDefault):
		settings.fields["defaultProvider"] = providerID
		settings.fields["defaultModel"] = "compass"
		err = settings.save()
	case lostDefault:
		delete(settings.fields, "defaultProvider")
		delete(settings.fields, "defaultModel")
		err = settings.save()
	}
	if err != nil {
		return errModels
	}
	c.port, c.ids = port, ids
	return nil
}

func companionProvider(port int, ids []string) map[string]any {
	entries := make([]map[string]string, 0, len(ids))
	for _, id := range ids {
		entry := map[string]string{"id": id}
		switch id {
		case "compass":
			entry["name"] = "WebBrain Compass"
		case "compass-max":
			entry["name"] = "WebBrain Compass Max"
		}
		entries = append(entries, entry)
	}
	// Pi requires a configured key. The native loopback client goes
	// through Companion's usual access checks with a dummy value.
	return map[string]any{
		"name":    "WebBrain Companion",
		"baseUrl": fmt.Sprintf("http://127.0.0.1:%d/v1", port),
		"api":     "openai-completions",
		"apiKey":  "local",
		"compat":  map[string]any{"supportsStore": false, "maxTokensField": "max_tokens"},
		"models":  entries,
	}
}

// Keep the rest of the IDE profile, including other providers and Pi's
// project preferences. Never overwrite an unreadable or concurrently edited
// configuration. Pi Web writes these same files from its Settings panel.
type profileConfig struct {
	path   string
	raw    []byte
	fields map[string]any
}

func readConfig(profile, file string) (*profileConfig, error) {
	c := &profileConfig{path: filepath.Join(profile, file), fields: map[string]any{}}
	info, err := os.Lstat(c.path)
	if errors.Is(err, os.ErrNotExist) {
		return c, nil
	}
	if err != nil || !info.Mode().IsRegular() {
		return nil, errModels
	}
	c.raw, err = os.ReadFile(c.path)
	if err != nil || !json.Valid(c.raw) {
		return nil, errModels
	}
	dec := json.NewDecoder(bytes.NewReader(c.raw))
	dec.UseNumber()
	if dec.Decode(&c.fields) != nil || c.fields == nil {
		return nil, errModels
	}
	return c, nil
}

func (c *profileConfig) save() error {
	if len(c.raw) == 0 && len(c.fields) == 0 {
		return nil
	}
	data, err := json.MarshalIndent(c.fields, "", "  ")
	if err != nil || bytes.Equal(data, bytes.TrimSpace(c.raw)) {
		return err
	}
	tmp, err := os.CreateTemp(filepath.Dir(c.path), ".pi-*")
	if err != nil {
		return err
	}
	defer os.Remove(tmp.Name())
	_, writeErr := tmp.Write(append(data, '\n'))
	if err := tmp.Close(); err != nil {
		return err
	}
	if writeErr != nil {
		return writeErr
	}
	current, err := os.ReadFile(c.path)
	if (err != nil && !errors.Is(err, os.ErrNotExist)) || !bytes.Equal(current, c.raw) {
		return errModels
	}
	return os.Rename(tmp.Name(), c.path)
}
