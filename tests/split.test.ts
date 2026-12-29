/** A file with one track doesn't say which hand plays what. OddKeys has to find out, or it would teach the wrong hand. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { whichHand, type Struck } from "../src/app/split.ts";
import { songs } from "../src/content/songs.ts";

const both = songs.filter(({ score }) => new Set(score.notes.map(({ hand }) => hand)).size > 1);
test("it finds the hands of songs where they are known", () => {
  let right = 0, all = 0;
  for (const { score } of both) {
    const hands = whichHand(score.notes.map(({ start, ticks, midi }): Struck => [start, ticks, midi]));
    right += score.notes.filter(({ hand }, i) => (hands[i] ? "l" : "r") === hand).length;
    all += score.notes.length;
  }
  assert.ok(right / all > 0.975, `${right} of ${all}`);
});
test("a pattern around middle C stays in the left hand, also when it goes on alone", () => {
  const notes: Struck[] = [], want: number[] = [];
  const add = (at: number, midi: number, hand: number, ticks = 24) => { notes.push([Math.round(at * 12), ticks, midi]); want.push(hand); };
  for (let at = 0; at < 640; at += 4) {
    for (const [late, midi] of [[0, 58], [0, 63], [2, 67]]) add(at + late, midi, 1);
    if (at < 192) for (const midi of [70, 75]) add(at, midi, 0);
  }
  // Three against two, high above.
  for (let i = 0; 448 + (i * 4) / 3 < 640; i++) add(448 + (i * 4) / 3, [91, 87, 84, 79, 84, 87, 82, 84, 87][i % 9], 0, 14);
  assert.deepEqual(whichHand(notes), want);
});
test("no hand gets more than it can hold, and a long file doesn't take long", () => {
  assert.deepEqual(whichHand([[0, 48, 40], [0, 48, 47], [0, 48, 64], [0, 48, 72]]), [1, 1, 0, 0]);
  assert.deepEqual(whichHand([]), []);
  const start = performance.now();
  whichHand(Array.from({ length: 20_000 }, (_, i): Struck => [(i >> 1) * 24, 24, 40 + ((i * 7) % 50)]));
  assert.ok(performance.now() - start < 15_000, `${Math.round(performance.now() - start)} ms`);
});
