// Use the device rate. Firefox does not support connecting a MediaStream
// to a context running at a different rate. Average over each output sample,
// keeping the fractional position across render blocks.
class DictationProcessor extends AudioWorkletProcessor {
  constructor({ processorOptions: { rate } }) {
    super();
    this.rate = rate;
    this.buffer = new Int16Array(rate / 10);
    this.cursor = this.phase = this.sum = this.count = 0;
    this.port.onmessage = () => {
      if (this.cursor) this.port.postMessage(this.buffer.slice(0, this.cursor));
      this.port.postMessage(null);
      this.done = true;
    };
  }

  process(inputs) {
    if (this.done) return false;
    for (const value of inputs[0]?.[0] || []) {
      this.sum += value;
      this.count++;
      this.phase += this.rate;
      if (this.phase < sampleRate) continue;
      this.phase -= sampleRate;
      this.buffer[this.cursor++] = Math.max(-32768, Math.min(32767, this.sum * 32768 / this.count));
      this.sum = this.count = 0;
      if (this.cursor === this.buffer.length) {
        this.port.postMessage(this.buffer);
        this.cursor = 0;
      }
    }
    return true;
  }
}
registerProcessor('webbrain-dictation', DictationProcessor);
