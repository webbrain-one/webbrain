# How we reduced Companion voice command latency

On an Apple Silicon Mac, the median time to interpret a spoken command
that needed Compass fell from **2,100 ms to 1,433 ms** (32%). We started
the connection while Whisper was transcribing and shortened the reply
that WebBrain Cloud asks the model to generate.

The timer starts with a recorded WAV and a ready Whisper worker. It stops
when Companion has selected an action. For example, the time for a summary
request ends when Companion selects `ask`. Generating the summary comes later.

## What changed

### 1. Prepare local speech recognition

Enabling the macOS shortcut or pressing it starts the installed Whisper
worker in the background. The worker releases its memory after two idle
minutes. On Apple Silicon, commands up to five seconds long use 768 audio
positions (15.36 seconds of context) instead of 1,500 (30 seconds).
This reduces the encoder's work while retaining the complete recording and
automatic language detection. Empty or looping output gets one full-window
retry. Longer commands keep the full window. Browser dictation uses
[separate window sizes](../apps/webbrain-systray/README.md#offline-dictation).

In a separate test alternating the old and new workers, **mean warm
transcription time fell from 765 ms to 390 ms** across 15 trials per
build. Both sides of the Compass comparison below already include this
[Whisper optimization](../apps/webbrain-systray/internal/speech/worker_darwin_arm64.go).

### 2. Overlap connection setup with transcription

Previously, Companion waited for the transcript before starting DNS, TCP
and TLS. Now [the command handler](../apps/webbrain-systray/internal/app/voice.go)
checks that the recording contains speech, the selected language model
is Compass and the device ID is valid. When all three checks pass, it starts
a [single TLS connection](../apps/webbrain-systray/internal/desktop/compass_preconnect.go)
in parallel with Whisper.

The handshake exposes the network address to Cloud. It sends no audio,
transcript, device ID or HTTP request. Exact shortcuts such as “Aşağı kaydır”
discard the connection. An unmatched command can use it once. Unused
connections expire after two seconds. If preparation fails, Companion can
connect normally before sending the command. It never replays a submitted
command to recover from a failed response.

Choosing a custom language model or **Off** skips this connection entirely.
The shortcut still uses local Whisper. Browser dictation keeps its own
transcription provider, and desktop review uses the selected vision model.

### 3. Shorten the classifier's reply

For Compass intent requests, Cloud asks `gpt-6-luna` for a single code
such as `N` for the next tab, or `O:Notes` to open an app. Cloud validates
the entire reply and expands it into the existing JSON, such as
`{"action":"next_tab"}`. An unknown code or invalid app name fails
validation. [Companion validates the JSON again](../apps/webbrain-systray/internal/desktop/intent.go).
Custom models and screenshot-based desktop actions retain their JSON protocols.

In a separate Cloud test with fresh connections and 16 requests per
format, median provider round-trip time fell from 1,006 ms to 774 ms.
Both formats returned the expected intent on all 16 requests. This small
sample included multilingual requests, cancellations and ambiguous speech.

## Results with both Compass changes

We replayed each recording three times per build on the same Mac using
the live Compass endpoint. The first two commands ran through local routing.
The remaining three used Compass. All 30 trials selected the expected route.

| Recording | Route | Before, median | After, median |
| --- | --- | ---: | ---: |
| Aşağı kaydır. | Local scroll | 255 ms | 303 ms |
| Notları aç. | Local app launch | 230 ms | 277 ms |
| Bir sonraki sekmeye geçebilir misin? | Next tab | 2,100 ms | 1,673 ms |
| Bu sayfanın ne anlattığını kısaca özetler misin? | Ask | 2,115 ms | 1,419 ms |
| Bu sayfanın başlığını Notlar uygulamasına kopyala. | Desktop | 2,020 ms | 1,381 ms |

Across the nine Compass requests per build, median time from transcript
to request write fell from **398 ms to 13 ms**. That interval is part of
the time from transcript to validated action, which fell from **1,805 ms
to 1,130 ms**. The intervals overlap, so adding the savings would count
connection setup twice.

The two local shortcuts were slower in the sequential runs. To isolate
the effect of connection setup, we alternated it on and off on the same
rebuilt binary. The medians were 300 ms on and 297 ms off, with ten samples
each. GPU load, network conditions and provider load can all vary between runs.

## How to repeat the comparison

1. Record both revisions. The baseline used Companion from WebBrain
   `538568b24` and Cloud `d750fa1`. The optimized run used Companion
   `0677e27f8` and Cloud `95f43a6`. Both used the same Luna model with
   reasoning disabled and the same local Whisper Large V3 Turbo Q5 weights.
2. Generate the five phrases above once with the macOS Yelda voice. Convert
   them to mono 16 kHz 16-bit PCM WAV and reuse the files for both runs.
3. Wait for the worker to report ready. In a test harness, time the WAV
   submission, transcript receipt, Go's `httptrace.WroteRequest` event for
   Compass, and the return from `resolveVoice`. Stop before dispatch. This
   excludes microphone capture, model startup, confirmations and execution.
4. Check the route on every trial. Calculate the median of the individual
   elapsed times for each row and pool the nine model-assisted trials for
   the overall median. Keep local shortcuts out of the Compass figures.

To check routing, cancellation, fallback and the transcription window
without making paid model calls, run the Go tests from the repository root.

```sh
cd apps/webbrain-systray
CGO_ENABLED=0 go test ./internal/app ./internal/desktop ./internal/speech
```
