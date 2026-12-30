package tinyasr

import (
	"context"
	"encoding/binary"
	"io"
	"math"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"unicode/utf8"

	"github.com/esokullu/webbrain-systray/internal/osutil"
)

// Only packages built with the worker opt into launching an adjacent
// executable. Source builds and older layouts can run the bundled WASM.
var packaged string

func workerPath() string {
	if packaged != "1" {
		return ""
	}
	exe := osutil.Executable()
	if !filepath.IsAbs(exe) {
		return ""
	}
	name := "tinyasr-worker"
	if runtime.GOOS == "windows" {
		name += ".exe"
	}
	path := filepath.Join(filepath.Dir(exe), name)
	if info, err := os.Lstat(path); err == nil && info.Mode().IsRegular() {
		return path
	}
	return ""
}

type nativeWorker struct {
	cmd *exec.Cmd
	in  io.WriteCloser
	out io.ReadCloser
}

func startWorker(ctx context.Context, path string, vad, para, lid []byte) (*nativeWorker, error) {
	cmd := osutil.Command(path)
	in, err := cmd.StdinPipe()
	if err != nil {
		return nil, errRuntime
	}
	out, err := cmd.StdoutPipe()
	if err != nil {
		in.Close()
		return nil, errRuntime
	}
	if err = cmd.Start(); err != nil {
		in.Close()
		out.Close()
		return nil, errRuntime
	}
	w := &nativeWorker{cmd: cmd, in: in, out: out}
	reply, err := w.request(ctx, 0, vad, para, lid, []byte(candidates()))
	if err != nil || string(reply) != "ready" {
		w.close()
		return nil, errRuntime
	}
	return w, nil
}

func (w *nativeWorker) close() {
	w.in.Close()
	w.cmd.Process.Kill()
	w.cmd.Wait()
}

// Requests never touch disk. Killing the child interrupts both inference
// and blocked pipe I/O. Always discard this worker after a protocol error.
func (w *nativeWorker) request(ctx context.Context, op byte, fields ...[]byte) (reply []byte, err error) {
	stop := context.AfterFunc(ctx, func() { w.cmd.Process.Kill() })
	defer func() {
		if !stop() || ctx.Err() != nil {
			// Cancellation owns this process, even if the last read succeeded.
			reply, err = nil, errRuntime
		}
	}()
	if op != 0 {
		if _, err := w.in.Write([]byte{op}); err != nil {
			return nil, errRuntime
		}
	}
	var size [4]byte
	for _, data := range fields {
		binary.LittleEndian.PutUint32(size[:], uint32(len(data)))
		if _, err := w.in.Write(size[:]); err != nil {
			return nil, errRuntime
		}
		if _, err := w.in.Write(data); err != nil {
			return nil, errRuntime
		}
	}
	if _, err := io.ReadFull(w.out, size[:]); err != nil {
		return nil, errRuntime
	}
	length := binary.LittleEndian.Uint32(size[:])
	if length > 1<<20 {
		return nil, errRuntime
	}
	response := make([]byte, length)
	if _, err := io.ReadFull(w.out, response); err != nil {
		return nil, errRuntime
	}
	return response, nil
}

func (w *nativeWorker) identify(ctx context.Context, pcm []byte) (string, float32, error) {
	reply, err := w.request(ctx, 'D', pcm)
	if err != nil {
		return "", 0, err
	}
	if len(reply) == 0 {
		return "", 0, ErrSilence
	}
	if len(reply) <= 4 {
		return "", 0, errRuntime
	}
	return detected(string(reply[4:]), math.Float32frombits(binary.LittleEndian.Uint32(reply[:4])))
}

func (w *nativeWorker) loadModel(ctx context.Context, data []byte) error {
	reply, err := w.request(ctx, 'L', data)
	if err != nil || string(reply) != "loaded" {
		return errRuntime
	}
	return nil
}

func (w *nativeWorker) decode(ctx context.Context, pcm []byte, code string) (string, error) {
	reply, err := w.request(ctx, 'T', []byte(code), pcm)
	if err != nil || !utf8.Valid(reply) {
		return "", errRuntime
	}
	return string(reply), nil
}

func (w *nativeWorker) openLive(ctx context.Context, code string) (liveSession, error) {
	reply, err := w.request(ctx, 'S', []byte(code))
	if err != nil || string(reply) != "listening" {
		return nil, errRuntime
	}
	return w, nil
}

func (w *nativeWorker) push(ctx context.Context, pcm []byte) ([]LiveText, error) {
	reply, err := w.request(ctx, 'P', pcm)
	if err != nil {
		return nil, err
	}
	return parseLiveReply(reply)
}

func parseLiveReply(reply []byte) ([]LiveText, error) {
	var events []LiveText
	for len(reply) > 0 {
		if len(reply) < 5 || (reply[0] != 'C' && reply[0] != 'P') {
			return nil, errRuntime
		}
		size := binary.LittleEndian.Uint32(reply[1:5])
		if size > uint32(len(reply)-5) || !utf8.Valid(reply[5:5+size]) {
			return nil, errRuntime
		}
		events = append(events, LiveText{Final: reply[0] == 'C', Text: string(reply[5 : 5+size])})
		reply = reply[5+size:]
	}
	return events, nil
}

func (w *nativeWorker) end(ctx context.Context) error {
	reply, err := w.request(ctx, 'E')
	if err != nil || string(reply) != "ended" {
		return errRuntime
	}
	return nil
}
