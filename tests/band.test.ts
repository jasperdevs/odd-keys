/** The band keeps the beat of every song, and its bass never plays a wrong note. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { band } from "../src/app/band.ts";
import { read } from "../src/app/score.ts";
import { songs } from "../src/content/songs.ts";

const score = (about: object) => read({ id: "x", title: "", by: "", bpm: 90, ...about });
const says = (hits: ReturnType<typeof band>, what: string) => hits.filter((hit) => hit.what === what).map(({ start }) => start);

test("two and four answer one and three, and in three the first beat is heavy", () => {
  const four = band(score({ right: "C4w" }));
  assert.deepEqual([says(four, "kick"), says(four, "snare")], [[0, 96], [48, 144]]);
  const three = band(score({ right: "C4h.", time: [3, 4] }));
  assert.deepEqual([says(three, "kick"), says(three, "stick")], [[0], [48, 96]]);
  const six = band(score({ right: "C4h.", time: [6, 8] }));
  assert.deepEqual([says(six, "kick"), says(six, "snare"), says(six, "hat").length], [[0], [72], 6]);
});
test("an upbeat has the beats from the end of a bar", () => {
  const hits = band(score({ right: "C4q|C4w", pickup: true }));
  assert.deepEqual([says(hits, "kick"), says(hits, "snare")], [[48, 144], [0, 96, 192]]);
});
test("the bass plays the chord letters, or the lowest key of the left hand", () => {
  const bass = (about: object) => band(score(about)).flatMap((hit) => (hit.what === "bass" ? [hit.midi] : []));
  assert.deepEqual(bass({ right: "C4w|C4w", chords: "C G/B|Am" }), [36, 47, 45, 45]);
  assert.deepEqual(bass({ right: "C4w", left: "E3+G3h F3" }), [40, 41]);
  assert.deepEqual(bass({ right: "C4w" }), []);
});
test("no two strokes are quite the same, but a song always sounds the same, and no stroke is late enough to pull you off the beat", () => {
  const four = score({ right: "C4w|C4w|C4w|C4w" }), hits = band(four), hats = hits.flatMap((hit) => (hit.what === "hat" ? [hit] : []));
  assert.deepEqual(hits, band(four));
  assert.ok(new Set(hats.map((hat) => hat.loud.toFixed(3))).size > 16);
  assert.ok(hats.every((hat) => hat.late! >= 0 && hat.late! <= 6));
  assert.equal(says(hits, "snare").at(-1), 3 * 192 + 168);
});
test("in every song all hits are inside of the bars that are played", () => {
  for (const { id, score } of songs) {
    const last = Math.min(3, score.bars.length - 1), hits = band(score, 1, last);
    assert.ok(hits.length > 1, id);
    for (const hit of hits) {
      assert.ok(hit.start >= score.bars[1].start && hit.start < score.bars[last].start + score.bars[last].ticks, id);
      if (hit.what === "bass") assert.ok(hit.midi >= 36 && hit.midi < 48 && hit.ticks > 0, id);
    }
  }
});
