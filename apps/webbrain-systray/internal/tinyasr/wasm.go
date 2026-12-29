package tinyasr

import (
	"bytes"
	"context"
	_ "embed"
	"encoding/binary"
	"encoding/json"
	"errors"
	"math"

	"strings"
	"time"

	"github.com/tetratelabs/wazero"
	"github.com/tetratelabs/wazero/api"
)

//go:embed runtime.wasm
var binaryModule []byte

var (
	errRuntime  = errors.New("TinyASR could not transcribe this recording")
	ErrSilence  = errors.New("no speech detected")
	ErrLanguage = errors.New("TinyASR could not identify the language. Try a longer recording")
)

type recognizer struct {
	runtime    wazero.Runtime
	mod        api.Module
	lid, model uint64

	vad, para []byte
}

func open(ctx context.Context) (*recognizer, error) {
	// The same SIMD build as the extension. No WASI, filesystem, or network
	// imports. Context cancellation interrupts active inference.
	rt := wazero.NewRuntimeWithConfig(ctx, wazero.NewRuntimeConfig().WithMemoryLimitPages(8192).WithCloseOnContextDone(true))
	start := time.Now()
	_, err := rt.NewHostModuleBuilder("env").NewFunctionBuilder().WithFunc(func() float64 {
		return float64(time.Since(start)) / float64(time.Millisecond)
	}).Export("now").Instantiate(ctx)
	if err == nil {
		var mod api.Module
		mod, err = rt.Instantiate(ctx, binaryModule)
		if err == nil {
			return &recognizer{runtime: rt, mod: mod}, nil
		}
	}
	rt.Close(context.Background())
	return nil, errRuntime
}

// A call owns only its temporary WASM allocations. The C API copies
// model bytes. On a trap or cancellation the engine discards the module.
type call struct {
	*recognizer
	ctx context.Context
	err error
}

func (c *call) invoke(name string, args ...uint64) uint64 {
	if c.err != nil {
		return 0
	}
	out, err := c.mod.ExportedFunction(name).Call(c.ctx, args...)
	if err != nil {
		c.err = errRuntime
		return 0
	}
	if len(out) == 0 {
		return 0
	}
	return out[0]
}

func (c *call) put(data []byte) uint64 {
	p := c.invoke("tinyasr_alloc", uint64(len(data)))
	if p == 0 || !c.mod.Memory().Write(uint32(p), data) {
		c.err = errRuntime
	}
	return p
}

func (c *call) release(p uint64, n int) {
	c.invoke("tinyasr_dealloc", p, uint64(n))
}

func (c *call) setDetector(lid []byte) error {
	p := c.put(lid)
	c.lid = c.invoke("tinylid_load", p, uint64(len(lid)))
	c.release(p, len(lid))
	v := c.put(c.vad)
	rc := c.invoke("tinylid_set_vad", c.lid, v, uint64(len(c.vad)))
	c.release(v, len(c.vad))
	if c.lid == 0 || rc != 0 || c.err != nil {
		return errRuntime
	}
	return nil
}

func (c *call) detect(pcm uint64, n int) (string, float32, error) {
	list := []byte(candidates() + "\x00")
	p := c.put(list)
	defer c.release(p, len(list))
	out := c.put(make([]byte, 36))
	defer c.release(out, 36)
	rc := c.invoke("tinylid_detect", c.lid, pcm, uint64(n), p, out, 32, out+32)
	if c.err != nil {
		return "", 0, c.err
	}
	if rc == 0 {
		return "", 0, ErrSilence
	}
	buf, ok := c.mod.Memory().Read(uint32(out), 36)
	if !ok || rc != 1 {
		return "", 0, errRuntime
	}
	code := string(bytes.TrimRight(buf[:32], "\x00"))
	probability := math.Float32frombits(binary.LittleEndian.Uint32(buf[32:]))
	return detected(code, probability)
}

func (c *call) selectModel(data []byte) error {
	if c.model != 0 {
		c.invoke("tinyasr_free", c.model)
	}
	p := c.put(data)
	v := c.put(c.vad)
	c.model = c.invoke("tinyasr_load", p, uint64(len(data)), v, uint64(len(c.vad)), 0, 0)
	c.release(v, len(c.vad))
	c.release(p, len(data))
	if c.model == 0 {
		return errRuntime
	}
	para := c.put(c.para)
	rc := c.invoke("tinyasr_set_para", c.model, para, uint64(len(c.para)), 0, 0)
	c.release(para, len(c.para))
	if rc != 1 || c.err != nil {
		return errRuntime
	}

	return nil
}

func (c *call) transcribe(pcm uint64, n int, code string) (string, error) {
	lang := c.put([]byte(code + "\x00"))
	file := c.invoke("tinyasr_file_new", c.model, lang, 4, 0, 0)
	c.release(lang, len(code)+1)
	if file == 0 {
		return "", errRuntime
	}
	defer c.invoke("tinyasr_file_free", file)
	var text strings.Builder
	for offset := 0; offset < n; offset += 80000 {
		c.invoke("tinyasr_file_push", file, pcm+uint64(offset*4), uint64(min(80000, n-offset)))
		if err := c.drain(file, &text); err != nil {
			return "", err
		}
	}
	c.invoke("tinyasr_file_finish", file)
	if err := c.drain(file, &text); err != nil {
		return "", err
	}
	return strings.TrimSpace(text.String()), nil
}

func (c *call) drain(file uint64, text *strings.Builder) error {
	for {
		p := uint32(c.invoke("tinyasr_file_next", file))
		if p == 0 {
			return c.err
		}
		memory := c.mod.Memory()
		buf, ok := memory.Read(p, min(memory.Size()-p, 1<<20))
		if !ok {
			return errRuntime
		}
		end := bytes.IndexByte(buf, 0)
		var words []struct {
			Text string
			Join bool
		}
		if end < 0 || json.Unmarshal(buf[:end], &words) != nil {
			return errRuntime
		}
		for _, w := range words {
			if text.Len() > 0 && !w.Join && !strings.HasSuffix(text.String(), "\n") && !strings.HasPrefix(w.Text, "\n") {
				text.WriteByte(' ')
			}
			text.WriteString(w.Text)
		}
	}
}

func (r *recognizer) close() { r.runtime.Close(context.Background()) }

func (r *recognizer) loadModel(ctx context.Context, data []byte) error {
	c := call{recognizer: r, ctx: ctx}
	return c.selectModel(data)
}

func (c *call) samples(pcm []byte) uint64 {
	floats := make([]byte, len(pcm)*2)
	for i := 0; i < len(pcm); i += 2 {
		sample := int16(binary.LittleEndian.Uint16(pcm[i:]))
		binary.LittleEndian.PutUint32(floats[i*2:], math.Float32bits(float32(sample)/32768))
	}
	return c.put(floats)
}

func (r *recognizer) identify(ctx context.Context, pcm []byte) (string, float32, error) {
	c := call{recognizer: r, ctx: ctx}
	p := c.samples(pcm)
	defer c.release(p, len(pcm)*2)
	return c.detect(p, len(pcm)/2)
}

func (r *recognizer) decode(ctx context.Context, pcm []byte, code string) (string, error) {
	c := call{recognizer: r, ctx: ctx}
	p := c.samples(pcm)
	defer c.release(p, len(pcm)*2)
	return c.transcribe(p, len(pcm)/2, code)
}
