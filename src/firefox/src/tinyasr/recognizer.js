import { models } from './models.js';

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const codes = new Map(Object.entries(models.languages).map(([key, [, code]]) => [code, key]));
const candidates = encoder.encode([...codes.keys()].join(',') + '\0');

// The upstream C API copies model buffers. Never hold a view across a
// call that could grow WebAssembly memory. A failed worker is discarded.
export class Recognizer {
  static async create(binary, load) {
    const { instance } = await WebAssembly.instantiate(binary, { env: { now: () => performance.now() } });
    const r = new Recognizer();
    const x = r.x = instance.exports;
    if (x.tinyasr_version() !== 10) throw new Error('unexpected TinyASR API');
    r.vad = await load('silero_vad.onnx');
    r.para = await load('tinypar.tpar');
    r.lid = r.withBytes(await load('tinylid.bin'), (p, n) => x.tinylid_load(p, n));
    if (!r.lid || r.withBytes(r.vad, (p, n) => x.tinylid_set_vad(r.lid, p, n)) !== 0) {
      throw new Error('could not load detector');
    }
    return r;
  }

  withBytes(bytes, use) {
    const ptr = this.x.tinyasr_alloc(bytes.byteLength);
    if (!ptr) throw new Error('allocation failed');
    try {
      const view = new Uint8Array(this.x.memory.buffer, ptr, bytes.byteLength);
      view.set(new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength));
      return use(ptr, bytes.byteLength);
    } finally {
      this.x.tinyasr_dealloc(ptr, bytes.byteLength);
    }
  }

  string(ptr) {
    const bytes = new Uint8Array(this.x.memory.buffer);
    const end = bytes.indexOf(0, ptr);
    if (end < ptr) throw new Error('invalid string');
    return decoder.decode(bytes.subarray(ptr, end));
  }

  detect(samples) {
    return this.withBytes(samples, pcm => this.withBytes(candidates, list =>
      this.withBytes(new Uint8Array(36), out => {
        const rc = this.x.tinylid_detect(this.lid, pcm, samples.length, list, out, 32, out + 32);
        if (rc === 0) return null;
        const language = codes.get(this.string(out));
        if (rc !== 1 || !language) throw new Error('tinyasr-language');
        const probability = new DataView(this.x.memory.buffer).getFloat32(out + 32, true);
        return { language, probability };
      })));
  }

  async select(file, load) {
    if (this.file === file) return;
    const bytes = await load(file);
    const x = this.x;
    if (this.model) x.tinyasr_free(this.model);
    // Retain just the active language pack in memory, even if many are cached.
    this.model = this.withBytes(bytes, (p, n) => this.withBytes(this.vad, (v, m) =>
      x.tinyasr_load(p, n, v, m, 0, 0)));
    if (!this.model || !this.withBytes(this.para, (p, n) => x.tinyasr_set_para(this.model, p, n, 0, 0))) {
      throw new Error('could not load recognizer');
    }
    this.file = file;
  }

  transcribe(samples, code) {
    const x = this.x;
    const file = this.withBytes(encoder.encode(code + '\0'), p => x.tinyasr_file_new(this.model, p, 4, 0, 0));
    if (!file) throw new Error('could not start recognition');
    let text = '';
    const drain = () => {
      for (let ptr; (ptr = x.tinyasr_file_next(file));) {
        for (const word of JSON.parse(this.string(ptr))) {
          if (text && !word.join && !text.endsWith('\n') && !word.text.startsWith('\n')) text += ' ';
          text += word.text;
        }
      }
    };
    try {
      for (let i = 0; i < samples.length; i += 80000) {
        const chunk = samples.subarray(i, i + 80000);
        this.withBytes(chunk, p => x.tinyasr_file_push(file, p, chunk.length));
        drain();
      }
      x.tinyasr_file_finish(file);
      drain();
      return text.trim();
    } finally {
      x.tinyasr_file_free(file);
    }
  }
}
