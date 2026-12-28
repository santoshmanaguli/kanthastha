import { SAMPLE_RATE } from "./audio";

const FRAME = SAMPLE_RATE / 10; // Sarvam asks for about 100 ms at a time

/** Turns microphone blocks at any rate into 100 ms frames of 16-bit audio at SAMPLE_RATE. */
export function createFramer(rate: number, send: (frame: ArrayBuffer) => void) {
  const step = rate / SAMPLE_RATE;
  let frame = new Int16Array(FRAME);
  let filled = 0;
  let sum = 0;
  let count = 0;
  let position = 0; // input samples since the last output sample
  return (block: Float32Array) => {
    for (const s of block) {
      sum += s;
      count++;
      position++;
      if (position < step) continue;
      position -= step;
      // Averaging the samples in between also removes most sound too high for the lower rate.
      frame[filled++] = Math.max(-1, Math.min(1, sum / count)) * 0x7fff;
      sum = 0;
      count = 0;
      if (filled === FRAME) {
        send(frame.buffer);
        frame = new Int16Array(FRAME);
        filled = 0;
      }
    }
  };
}
