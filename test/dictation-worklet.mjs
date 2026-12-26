import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

for (const browser of ['chrome', 'firefox']) {
  const source = await readFile('src/' + browser + '/src/ui/dictation-worklet.js', 'utf8');
  function convert(samples, sampleRate, rate, blockSize = 128) {
    const frames = [];
    let Processor;
    runInNewContext(source, {
      sampleRate,
      AudioWorkletProcessor: class {
        port = { postMessage: frame => frames.push(structuredClone(frame)) };
      },
      registerProcessor: (name, processor) => { Processor = processor; },
    });
    const node = new Processor({ processorOptions: { rate } });
    for (let i = 0; i < samples.length; i += blockSize) {
      node.process([[samples.subarray(i, i + blockSize)]]);
    }
    node.port.onmessage();
    assert.equal(frames.pop(), null);
    assert.equal(node.process([]), false);
    return frames;
  }

  test(browser + ' preserves one second of speech at headset and desktop sample rates', () => {
    for (const input of [8000, 16000, 22050, 24000, 44100, 48000]) {
      const audio = Float32Array.from({ length: input }, (_, i) => Math.sin(2 * Math.PI * 440 * i / input));
      for (const rate of [16000, 24000]) {
        const frames = convert(audio, input, rate);
        assert.deepEqual(frames.map(f => f.length), Array(10).fill(rate / 10));
        const pcm = frames.flatMap(frame => Array.from(frame));
        const crossings = pcm.filter((x, i) => x > 0 && pcm[i - 1] <= 0).length;
        assert.ok(Math.abs(crossings - 440) <= 1, input + ' → ' + rate);
      }
    }
  });

  test(browser + ' interpolates across render blocks and flushes a partial last frame', () => {
    const signal = Float32Array.of(0, 0.75, 0, -0.75);
    const frames = convert(signal, 16000, 24000, 1);
    assert.deepEqual(Array.from(frames[0]), [0, 8192, 24576, 8192, -8192, -24576]);
    assert.deepEqual(frames, convert(signal, 16000, 24000));
    assert.deepEqual(Array.from(convert(Float32Array.of(1, -1), 8000, 24000)[0]),
      [32767, 32767, 32767, 10922, -10922, -32768]);
  });
}
