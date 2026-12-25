import assert from "node:assert/strict";
import { test } from "node:test";
import { gainFor, meant, measure } from "../src/app/loud.ts";

test("a key that is pressed harder is always louder, whichever recording it uses", () => {
  // The recordings themselves are at very different levels.
  const level = { soft: -26, middle: -20, loud: -16 };
  for (let midi = 21; midi <= 108; midi++) {
    let last = -Infinity;
    for (let velocity = 0.06; velocity <= 1; velocity += 0.01) {
      const own = level[velocity < 0.4 ? "soft" : velocity > 0.64 ? "loud" : "middle"] + (meant(midi) - meant(60));
      const heard = own + 20 * Math.log10(gainFor(midi, velocity, own));
      assert.ok(heard >= last - 1e-9, `${midi} at ${velocity}`);
      last = heard;
    }
  }
});
test("neighboring keys are about equally loud", () => {
  for (let midi = 22; midi <= 108; midi++) assert.ok(Math.abs(meant(midi) - meant(midi - 1)) <= 0.7);
});
test("the silence at the start of a recording is found, so that no key sounds late", () => {
  const rate = 48000;
  const sound = Float32Array.from({ length: rate }, (_, i) => i < 720 ? 0.0004 * Math.sin(i) : Math.sin(i / 9) * 0.4);
  const { start, level } = measure([sound], rate);
  assert.ok(start > 600 && start <= 725, String(start));
  assert.ok(Math.abs(level - -11) < 1, String(level));
});
