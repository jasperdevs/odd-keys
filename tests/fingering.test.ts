/** MIDI files have no fingers, so OddKeys finds them. They have to be what a teacher would write, or it teaches wrong habits. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { fingersFor, type Key } from "../src/app/fingering.ts";
import { scoreOf } from "../src/app/midifile.ts";
import { songs } from "../src/content/songs.ts";

const line = (midis: (number | number[])[], ticks = 24): Key[] => midis.flatMap((one, i) => [one].flat().map((midi) => ({ start: i * ticks, ticks, midi })));
const hands = songs.flatMap(({ score }) => (["r", "l"] as const).map((side) => ({ side, notes: score.notes.filter(({ hand }) => hand === side) }))).filter(({ notes }) => notes.length > 7);

test("most fingers are the ones that are written in the songs", () => {
  let right = 0, all = 0;
  for (const { side, notes } of hands) { const found = fingersFor(notes, side); notes.forEach(({ finger }, i) => { if (finger) { all++; if (finger === found[i]) right++; } }); }
  assert.ok(right / all > 0.765, `${right} of ${all}`);
});
test("no chord crosses its fingers or uses one twice", () => {
  for (const { side, notes } of hands) {
    const found = fingersFor(notes, side), chords = new Map<number, [number, number][]>();
    notes.forEach(({ start, midi }, i) => chords.set(start, [...(chords.get(start) ?? []), [midi, found[i]]]));
    for (const chord of chords.values()) {
      chord.sort((a, b) => a[0] - b[0]);
      for (let i = 1; i < chord.length; i++) if (chord[i][0] !== chord[i - 1][0]) assert.ok((chord[i][1] - chord[i - 1][1]) * (side === "r" ? 1 : -1) > 0, `${side} ${chord}`);
    }
  }
});
test("five keys in a row get five fingers, and a chord gets 1 3 5", () => {
  assert.deepEqual(fingersFor(line([60, 62, 64, 65, 67, 65, 64, 62, 60]), "r"), [1, 2, 3, 4, 5, 4, 3, 2, 1]);
  assert.deepEqual(fingersFor(line([48, 50, 52, 53, 55, 53, 52, 50, 48]), "l"), [5, 4, 3, 2, 1, 2, 3, 4, 5]);
  assert.deepEqual(fingersFor(line([[60, 64, 67]]), "r"), [1, 3, 5]);
  // The high key stays with the little finger while the others walk.
  assert.deepEqual(fingersFor(line([69, 76, 76, 69, 76, 76, 71, 76, 76, 71, 76, 76, 72, 76, 76, 72, 76, 76, 74, 76, 76, 74, 76, 76]), "r").filter((_, i) => i % 6 === 0 || i % 6 === 1), [1, 5, 2, 5, 3, 5, 4, 5]);
});
test("a long song takes no time, and a file without fingers gets them", () => {
  const long = Array.from({ length: 20_000 }, (_, i): [number, number, number, 0 | 1] => [i * 12, 12, 60 + ((i * 7) % 13), 0]);
  const began = Date.now(), score = scoreOf({ id: "file-x", title: "x", time: [4, 4], bpm: 100, notes: long });
  assert.ok(Date.now() - began < 6000);
  assert.ok(score.guessed && score.notes.every(({ finger }) => finger! >= 1 && finger! <= 5));
});
