# Native TinyASR worker

The Companion release includes a native Rust worker beside the executable.
The trusted parent passes verified models and PCM16 frames through private
pipes. The worker reads no files, opens no sockets and exits on EOF. An
idle timeout or cancellation releases it. The extension uses a bundled
WebAssembly module. Go-only development builds and installs missing their
worker use the same module through wazero, which can be substantially slower.

From this directory, use Rust 1.90 and the same pinned repository as CI.

```sh
git clone --filter=blob:none --no-checkout https://github.com/dkaraush/tinyasr.git upstream
git -C upstream sparse-checkout set src
git -C upstream checkout --detach 8bdecc4d2bdd3eb53f3c7961372f8b102ea86dd0
cargo build --release --locked
cd ..
go build -ldflags "-X github.com/esokullu/webbrain-systray/internal/tinyasr.packaged=1" -o tinyasr-worker/target/release/companion .
```

For a live test from the Companion directory, compile the test executable
next to the worker and use a 16 kHz mono PCM16 WAV. The test downloads
models into a temporary directory, runs recognition, then disables the
model client and repeats the transcription with the local cache.

```sh
go test -c -ldflags "-X github.com/esokullu/webbrain-systray/internal/tinyasr.packaged=1" -o tinyasr-worker/target/release/recognition.test ./internal/tinyasr
WB_TEST_TINYASR_WAV=/path/to/speech.wav tinyasr-worker/target/release/recognition.test -test.run TestTinyASRRecording -test.v
```

For a streaming check, supply a short recording of one sentence. The test
feeds it twice in 20 ms frames with silence between turns, then checks
file transcription with the same model. It never opens the microphone.

```sh
WB_TEST_TINYASR_LIVE_LANG=en WB_TEST_TINYASR_LIVE_WAV=/path/to/sentence.wav tinyasr-worker/target/release/recognition.test -test.run TestTinyASRLiveRecording -test.v
```

For packaging, set `TINYASR_WORKERS_DIR` to the directory containing the four macOS and Windows
`<goos>-<goarch>/tinyasr-worker[.exe]` files. See the Companion workflow.
When upgrading TinyASR, update the pinned ref in CI, run
`scripts/sync-tinyasr.py` with the new revision and verify the runtime ABI,
notices, language catalog, digests and cross-platform package contents.
