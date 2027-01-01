import assert from "node:assert/strict";
import { test } from "node:test";
import { brightness, shineFor } from "../src/app/loud.ts";
import { echoOf, type RoomName, rooms, wetness } from "../src/app/rooms.ts";
import { clean } from "../src/app/voices.ts";

const rate = 48000;
const power = (part: Float32Array) => part.reduce((sum, x) => sum + x * x, 0);
const wave = (hertz: number, turn = 0) => Float32Array.from({ length: rate }, (_, i) => 0.3 * Math.sin((2 * Math.PI * hertz * i) / rate + turn));
const alike = (a: Float32Array, b: Float32Array) => a.reduce((sum, x, i) => sum + x * b[i], 0) / Math.sqrt(power(a) * power(b));

test("every room rings as long as it says, and is as loud as it says", () => {
  for (const name of (Object.keys(rooms) as RoomName[]).filter((name) => name !== "none")) {
    const { ring, first, grow } = rooms[name], sides = echoOf(name, rate);
    for (const side of sides) {
      assert.ok(side.every(Number.isFinite), name);
      // From the place where it is everywhere: how much quieter it is half a ring later. That has to be 30 dB.
      const from = Math.round((first + 0.02 + grow * 3) * rate), long = Math.round(ring * 0.1 * rate), later = from + Math.round(ring * 0.5 * rate);
      const fall = 10 * Math.log10(power(side.subarray(from, from + long)) / power(side.subarray(later, later + long)));
      assert.ok(fall > 24 && fall < 38, `${name} falls ${fall}`);
      assert.ok(Math.abs(side.at(-1)!) < 1e-3, `${name} ends with a click`);
      assert.equal(power(side.subarray(0, Math.round(first * rate) - 1)), 0);
    }
    // In the middle of the piano a tone comes back as loud as it went in. How loud a room is stands only in the table.
    let back = 0;
    for (let k = 0; k < 40; k++) { const turn = (2 * Math.PI * (400 + k * 37.3)) / rate; let a = 0, b = 0; sides[0].forEach((x, i) => { a += x * Math.cos(turn * i); b += x * Math.sin(turn * i); }); back += (a * a + b * b) / 40; }
    assert.ok(back > 0.5 && back < 2, `${name} is ${back} loud`);
    assert.ok(Math.abs(alike(...sides)) < 0.2, `${name} is not around you`);
  }
});
test("a larger room rings longer and is louder, and the slider goes from nothing to more", () => {
  const all = Object.values(rooms);
  for (let i = 1; i < all.length; i++) assert.ok(all[i].ring > all[i - 1].ring && all[i].loud > all[i - 1].loud);
  assert.equal(wetness("none", 1), 0);
  assert.equal(wetness("hall", 0), 0);
  assert.equal(wetness("hall", 0.5), rooms.hall.loud);
  assert.ok(wetness("hall", 1) > rooms.hall.loud);
});
test("both ears hear the same piano, also where the recording has them the wrong way around", () => {
  for (const turn of [0.3, 1.5, 2.9, Math.PI]) {
    const sides = [wave(440), wave(440, turn)];
    clean(sides, 69, rate);
    assert.ok(alike(sides[0], sides[1]) > 0.3, `${turn}: ${alike(sides[0], sides[1])}`);
    const apart = 10 * Math.log10(power(sides[0]) / power(sides[1]));
    assert.ok(Math.abs(apart) < 2.1, String(apart));
  }
});
test("a dull recording gets brighter, a sharp one darker, and harder is never darker", () => {
  const dull = wave(300), sharp = wave(300).map((x, i) => x + 0.2 * Math.sin((2 * Math.PI * 5000 * i) / rate));
  assert.ok(brightness(dull, rate) < -40 && brightness(sharp, rate) > -8);
  assert.ok(shineFor(60, 0.5, -40) > 0 && shineFor(60, 0.5, -8) < 0);
  for (let midi = 21; midi <= 108; midi++) for (let v = 0.1; v < 1; v += 0.05) assert.ok(shineFor(midi, v + 0.05, -25) >= shineFor(midi, v, -25) && Math.abs(shineFor(midi, v, -25)) <= 10);
});
