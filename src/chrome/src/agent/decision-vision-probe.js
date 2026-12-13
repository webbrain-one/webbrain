import { resolveDecisionCapabilities } from './decision-config.js';
import { TYPESAFE_MIN_IMAGE_DIM } from './decision-vision.js';
import { prepareDecisionImagePayload } from './systemone-judge.js';
import { createCanvas, encodeCanvasRegion } from './vision-encoder.js';

// Test pixels, not HTTP acceptance. Two independently randomized solid colors
// avoid treating a model that always guesses one label as vision-capable.
export async function probeDecisionVision(config, evaluate, { random = Math.random } = {}) {
  // The settings test can discover vision via a fresh model catalog after resolving the stored settings.
  const probeConfig = { ...config, supportsVision: true };
  const capabilities = config?.capabilities?.images ? config.capabilities : resolveDecisionCapabilities(probeConfig);
  const side = capabilities.imageProtocol === 'typesafe_assets' ? TYPESAFE_MIN_IMAGE_DIM : 64;
  const colors = ['red', 'blue', 'green', 'yellow'];
  // These test labels need variety, not cryptographic secrecy. Sample without
  // replacement rather than applying modulo arithmetic to a secure integer.
  const first = colors[Math.floor(random() * colors.length)];
  const remaining = colors.filter(color => color !== first);
  const second = remaining[Math.floor(random() * remaining.length)];
  for (const color of [first, second]) {
    if (color === second) await new Promise(resolve => setTimeout(resolve, 1100));
    const canvas = createCanvas(side, side);
    const context = canvas.getContext('2d');
    context.fillStyle = color;
    context.fillRect(0, 0, side, side);
    const { dataUrl } = await encodeCanvasRegion(canvas, null, { mimeType: 'image/png' });
    const payload = prepareDecisionImagePayload(dataUrl, 'probe_image', capabilities);
    if (!payload) return false;
    const result = await evaluate({ config: { ...probeConfig, capabilities },
      state: [payload.stateBlock || { screenshot: 'probe_image' }],
      ...(payload.assets ? { assets: payload.assets } : {}),
      ...(payload.images ? { images: payload.images } : {}),
      questions: { image_color: { type: 'choice', instructions: 'Which color fills the attached image? Answer from the pixels only.', criteria: Object.fromEntries(colors.map(c => [c, c + ' pixels'])) } } });
    const answer = result.answers.image_color;
    if (answer.choice !== color || answer.probabilities[color] < .9) return false;
  }
  return true;
}
