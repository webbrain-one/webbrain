// Use the device rate. Firefox does not support connecting a MediaStream
// to a context running at a different rate. Keep the fractional position
// across render blocks, averaging when downsampling and interpolating when
// a low-rate input (such as a headset) needs multiple outputs per sample.
class DictationProcessor extends AudioWorkletProcessor {
  constructor({ processorOptions: { rate } }) {
    super();
    this.rate = rate;
    this.buffer = new Int16Array(rate / 10);
    this.cursor = this.phase = this.sum = this.count = 0;
    this.previous = undefined;
    this.port.onmessage = () => {
      if (this.cursor) this.port.postMessage(this.buffer.slice(0, this.cursor));
      this.port.postMessage(null);
      this.done = true;
    };
  }

  emit(value) {
    this.buffer[this.cursor++] = Math.max(-32768, Math.min(32767, value * 32768));
    if (this.cursor === this.buffer.length) {
      this.port.postMessage(this.buffer);
      this.cursor = 0;
    }
  }

  process(inputs) {
    if (this.done) return false;
    for (const value of inputs[0]?.[0] || []) {
      this.phase += this.rate;
      if (this.rate > sampleRate) {
        const previous = this.previous ?? value;
        while (this.phase >= sampleRate) {
          this.phase -= sampleRate;
          this.emit(value + (previous - value) * this.phase / this.rate);
        }
        this.previous = value;
        continue;
      }
      this.sum += value;
      this.count++;
      if (this.phase < sampleRate) continue;
      this.phase -= sampleRate;
      this.emit(this.sum / this.count);
      this.sum = this.count = 0;
    }
    return true;
  }
}
registerProcessor('webbrain-dictation', DictationProcessor);
