import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync } from "node:fs";
import { rooms, wetness } from "../src/app/rooms.ts";
import { banks, clean, nearest, touchOf } from "../src/app/voices.ts";

const rate = 48000;
const power = (part: Float32Array) => part.reduce((sum, x) => sum + x * x, 0);
const wave = (hertz: number, turn = 0) => Float32Array.from({ length: rate }, (_, i) => 0.3 * Math.sin((2 * Math.PI * hertz * i) / rate + turn));
const alike = (a: Float32Array, b: Float32Array) => a.reduce((sum, x, i) => sum + x * b[i], 0) / Math.sqrt(power(a) * power(b));

test("every room and every recording is there", () => {
  for (const name of Object.keys(rooms)) if (name !== "none") assert.ok(existsSync(`public/assets/rooms/${name}.mp3`), name);
  for (const bank of Object.values(banks)) bank.levels.forEach((keys, level) => { for (const midi of keys) assert.ok(existsSync(`public/assets/${bank.file(level, midi)}`), bank.file(level, midi)); });
});
test("a larger room is louder, and the slider goes from nothing to more", () => {
  const all = Object.values(rooms);
  for (let i = 1; i < all.length; i++) assert.ok(all[i].loud > all[i - 1].loud);
  assert.equal(wetness("none", 1), 0);
  assert.equal(wetness("hall", 0), 0);
  assert.equal(wetness("hall", 0.5), rooms.hall.loud);
  assert.ok(wetness("hall", 1) > rooms.hall.loud);
});
test("both ears hear the same piano, also where the recording has them the wrong way around", () => {
  for (const turn of [0.3, 1.5, 2.9, Math.PI]) {
    const sides = [wave(440), wave(440, turn)];
    clean(sides, 69, rate);
    assert.ok(alike(sides[0], sides[1]) > 0, `${turn}: ${alike(sides[0], sides[1])}`);
    const apart = 10 * Math.log10(power(sides[0]) / power(sides[1]));
    assert.ok(Math.abs(apart) < 2.1, String(apart));
  }
});
test("every key has a recording close by, and harder never takes a softer one", () => {
  for (const [name, bank] of Object.entries(banks)) for (let midi = 21; midi <= 108; midi++) {
    let last = 0;
    for (let v = 0.02; v <= 1; v += 0.02) {
      const { level, shine } = touchOf(bank, v), found = nearest(bank, level, midi)[0];
      assert.ok(found && Math.abs(found.midi - midi) <= 3 && Math.abs(shine) <= 7, `${name} ${midi} ${v}`);
      assert.ok(level >= last); last = level;
    }
    assert.equal(last, bank.levels.length - 1);
  }
});
