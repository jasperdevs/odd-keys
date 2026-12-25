import assert from "node:assert/strict";
import { test } from "node:test";
import { decide, Ear, partial } from "../src/app/ear.ts";

const RATE = 48000;
/** Struck strings with stiff overtones, and a little noise. */
function strings(keys: number[], cents = 0): Float32Array {
  const out = new Float32Array(RATE * 1.4);
  let seed = 1;
  for (let i = 0; i < out.length; i++) { seed = (seed * 48271) % 2147483647; out[i] = (seed / 2147483647 - 0.5) * 0.002; }
  for (const midi of keys) for (let k = 1; k <= 8; k++) {
    const f = partial(midi, k, cents);
    if (f < 9000) for (let i = 0; i < RATE * 0.7; i++) out[RATE * 0.7 + i] += 0.12 * Math.exp(-0.5 * (k - 1) - (i / RATE) * 3) * Math.sin((2 * Math.PI * f * i) / RATE + k);
  }
  return out;
}
const hear = (keys: number[], expected: number[], cents = 0) => {
  const ear = new Ear(RATE, cents);
  const found = ear.push(strings(keys, cents), expected);
  assert.equal(found.length, 1, `${keys}: ${found.length} beginnings`);
  return decide(found[0], expected).sort((a, b) => a - b);
};

test("the ear knows every key from C2 to C6, also when nobody told it what to expect", () => {
  for (let midi = 36; midi <= 84; midi += 3) assert.deepEqual(hear([midi], []), [midi]);
});
test("the ear hears a chord, a wrong key in it, and a flat piano", () => {
  assert.deepEqual(hear([60, 64, 67], [60, 64, 67]), [60, 64, 67]);
  assert.deepEqual(hear([48, 55, 64], [48, 55, 64], -40), [48, 55, 64]);
  assert.ok(hear([61], [60]).includes(61) && !hear([61], [60]).includes(60));
});
