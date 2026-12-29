# TinyASR and TinyLID source

WebBrain includes the single-threaded WebAssembly build of
[dkaraush/tinyasr at 8bdecc4d2bdd3eb53f3c7961372f8b102ea86dd0](https://github.com/dkaraush/tinyasr/tree/8bdecc4d2bdd3eb53f3c7961372f8b102ea86dd0).
The archive contains that revision’s Rust source, C headers, WebAssembly
bindings, web build script, license and additional permission for app stores.
No model weights are needed to build the module.

## Rebuild the browser module

With rustup installed, run these commands from this directory.

```sh
tar -xzf tinyasr-8bdecc4d.tar.gz
rustup toolchain install nightly-2026-12-15 --profile minimal --target wasm32-unknown-unknown
cd tinyasr-8bdecc4d/web/wasm
export CARGO_PROFILE_RELEASE_TRIM_PATHS=all
RUSTFLAGS="-C target-feature=+simd128" cargo +nightly-2026-12-15 build --release --target wasm32-unknown-unknown
shasum -a 256 target/wasm32-unknown-unknown/release/tinyasr_web.wasm
```

The resulting file is byte-for-byte identical to `src/tinyasr/runtime.wasm`
inside the extension. Its SHA-256 is
`feaf674f85b66ff80243397f3c10f103d5eef92ffae277490601ea45af2eb0e7`.

The upstream source archive has SHA-256
`f019490f85e36ef8c57b545c957ff714f61ab5510cd09f89980a691d1930102c`.
The same Rust library is used by the native Companion worker. See
`apps/webbrain-systray/tinyasr-worker/README.md` in the WebBrain repository.
