import assert from "node:assert/strict";
import { test } from "node:test";
import { chordOf } from "../src/app/chords.ts";
import { midiOf, type Bar, type Note, type Score } from "../src/app/score.ts";
import { keysOf, lefts, withLeft } from "../src/app/lefts.ts";
import { songs } from "../src/content/songs.ts";

test("a chord name becomes the right keys with the right letters", () => {
  assert.deepEqual(keysOf("C").keys, ["C3", "E3", "G3"]);
  assert.deepEqual(keysOf("Bb").keys, ["Bb2", "D3", "F3"]);
  assert.deepEqual(keysOf("F#m").keys, ["F#2", "A2", "C#3"]);
  assert.deepEqual(keysOf("D7").keys, ["D3", "F#3", "C4"]);
  assert.deepEqual(keysOf("Gsus4").keys, ["G2", "C3", "D3"]);
  assert.equal(keysOf("G/B").bass, "B2");
  assert.deepEqual(keysOf("Fm").keys, ["F2", "Ab2", "C3"]);
});

test("every other left hand fits its chords, fills its bars, and stays below the tune", () => {
  let made = 0;
  for (const { id, score } of songs) for (const { id: style } of lefts) {
    const other: Score | null = withLeft(score, style);
    if (!other || style === "written") continue;
    made++;
    assert.equal(other.bars.length, score.bars.length);
    assert.deepEqual(other.notes.map((note) => note.id), other.notes.map((_, i) => i));
    assert.deepEqual(other.notes.filter((note) => note.hand === "r").map((note) => note.midi), score.notes.filter((note) => note.hand === "r").map((note) => note.midi));
    for (const note of other.notes.filter((one) => one.hand === "l")) {
      const { chords, start, ticks }: Bar = other.bars[note.bar];
      const chord: string = chords[Math.floor(((note.start - start) / ticks) * chords.length)];
      const under = chord.split("/")[1];
      assert.ok([...chordOf(chord), ...(under ? [midiOf(`${under}3`) % 12] : [])].includes(note.midi % 12), `${id}, ${style}, bar ${note.bar + 1}: ${note.name} in ${chord}`);
      const above: Note[] = other.notes.filter((one) => one.hand === "r" && one.start < note.start + note.ticks && one.start + one.ticks > note.start);
      if (style !== "one") assert.ok(above.every((one) => one.midi > note.midi), `${id}, ${style}, bar ${note.bar + 1}`);
    }
    for (const bar of other.bars) for (const sign of bar.signs) assert.ok(sign.notes.every((one) => other.notes[one] && other.notes[one].hand === sign.hand));
  }
  assert.ok(made > 30, String(made));
});
