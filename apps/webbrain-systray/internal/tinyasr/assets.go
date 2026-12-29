// Package tinyasr runs a bundled speech recognizer. Only model data is
// downloaded, never executable code or a remote list of model URLs.
package tinyasr

import (
	"bytes"
	"compress/gzip"
	"context"
	"crypto/sha256"
	_ "embed"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"time"

	"github.com/esokullu/webbrain-systray/internal/download"
	"github.com/esokullu/webbrain-systray/internal/paths"
)

//go:embed models.json
var manifest []byte

type asset struct {
	Bytes  int64
	Size   int64
	SHA256 string
}

var models struct {
	Revision  string
	Files     map[string]asset
	Languages map[string][2]string // short code -> file and canonical decoder code
}

func init() {
	if err := json.Unmarshal(manifest, &models); err != nil {
		panic(err)
	}
}

var client = &http.Client{Timeout: 2 * time.Minute, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
var ErrDownload = errors.New("TinyASR model download or verification failed. Check your connection and storage")

func dir() string { return filepath.Join(paths.Models(), "tinyasr") }

func (e *Engine) HasFiles() bool {
	_, err := os.Stat(dir())
	return err == nil
}

func (s asset) valid(b []byte) bool {
	return int64(len(b)) == s.Bytes && fmt.Sprintf("%x", sha256.Sum256(b)) == s.SHA256
}

// One atomic, verified file per asset. The terminal and tray can race to
// download the same pack without sharing a partial file.
func load(ctx context.Context, name string, report func(download.Progress)) ([]byte, error) {
	spec, ok := models.Files[name]
	if !ok {
		return nil, ErrLanguage
	}
	if err := ctx.Err(); err != nil {
		return nil, err
	}
	dst := filepath.Join(dir(), name+".gz")
	var compressed []byte
	if f, err := os.Open(dst); err == nil {
		compressed, _ = io.ReadAll(io.LimitReader(f, spec.Bytes+1))
		f.Close()
	}
	if !spec.valid(compressed) {
		url := "https://raw.githubusercontent.com/dkaraush/tinyasr/" + models.Revision + "/models/" + name + ".gz"
		data, err := fetch(ctx, url, spec, report)
		if ctx.Err() != nil {
			return nil, ctx.Err()
		}
		if err != nil || store(dst, data) != nil {
			return nil, ErrDownload
		}
		compressed = data
	}
	gz, err := gzip.NewReader(bytes.NewReader(compressed))
	if err != nil {
		return nil, ErrDownload
	}
	defer gz.Close()
	plain, err := io.ReadAll(io.LimitReader(gz, spec.Size+1))
	if err != nil || int64(len(plain)) != spec.Size {
		return nil, ErrDownload
	}
	return plain, nil
}

func store(dst string, data []byte) error {
	folder := filepath.Dir(dst)
	if err := os.MkdirAll(folder, 0700); err != nil {
		return err
	}
	file, err := os.CreateTemp(folder, "*.part")
	if err != nil {
		return err
	}
	defer os.Remove(file.Name())
	_, err = file.Write(data)
	closeErr := file.Close()
	if err != nil {
		return err
	}
	if closeErr != nil {
		return closeErr
	}
	return os.Rename(file.Name(), dst)
}

func fetch(ctx context.Context, url string, spec asset, report func(download.Progress)) ([]byte, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Accept-Encoding", "identity")
	res, err := client.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK || (res.ContentLength >= 0 && res.ContentLength != spec.Bytes) {
		return nil, ErrDownload
	}
	buf := make([]byte, spec.Bytes+1)
	start := time.Now()
	var last time.Time
	var offset int
	for offset < len(buf) {
		n, err := res.Body.Read(buf[offset:])
		offset += n
		if report != nil && (time.Since(last) > 250*time.Millisecond || int64(offset) == spec.Bytes) {
			last = time.Now()
			report(download.Progress{Done: int64(offset), Total: spec.Bytes, BytesPerSec: float64(offset) / time.Since(start).Seconds()})
		}
		if err == io.EOF {
			break
		}
		if err != nil {
			return nil, err
		}
	}
	if !spec.valid(buf[:offset]) {
		return nil, ErrDownload
	}
	return buf[:offset], nil
}
