# TinyASR

[TinyASR and TinyLID source](https://github.com/dkaraush/tinyasr/tree/8bdecc4d2bdd3eb53f3c7961372f8b102ea86dd0) · GPL-3.0-or-later · [additional permission for app stores](https://github.com/dkaraush/tinyasr/blob/8bdecc4d2bdd3eb53f3c7961372f8b102ea86dd0/LICENSE-EXCEPTION.md).

The bundled single-threaded WebAssembly module is the upstream
[web/tinyasr.wasm](https://github.com/dkaraush/tinyasr/blob/8bdecc4d2bdd3eb53f3c7961372f8b102ea86dd0/web/tinyasr.wasm)
built with [web/build.sh](https://github.com/dkaraush/tinyasr/blob/8bdecc4d2bdd3eb53f3c7961372f8b102ea86dd0/web/build.sh).
Its SHA-256 is `feaf674f85b66ff80243397f3c10f103d5eef92ffae277490601ea45af2eb0e7`.
The model catalog pins the data files from that same revision. Model
downloads include Silero VAD, TinyPar, TinyLID and the required language
pack. Audio stays local. See the included LICENSE for the GPL text.
