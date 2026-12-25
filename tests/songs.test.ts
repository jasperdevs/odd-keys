import test from "node:test";
import assert from "node:assert/strict";
import { songs } from "../src/content/songs.ts";
import { moments, read } from "../src/app/score.ts";

test("every song can be read, and every bar adds up", () => {
  assert.ok(songs.length > 20);
  for (const { score } of songs) {
    assert.ok(score.notes.length > 10, score.id);
    for (const note of score.notes) assert.ok(note.midi >= 21 && note.midi <= 108, `${score.id} ${note.name}`);
  }
});

test("no hand has to reach further than a tenth, or press one key twice", () => {
  for (const { score } of songs) for (const hand of ["r", "l"] as const) {
    for (const moment of moments(score.notes.filter((note) => note.hand === hand))) {
      const keys = moment.notes.map((note) => note.midi);
      assert.equal(new Set(keys).size, keys.length, `${score.id}, bar ${moment.bar + 1}`);
      assert.ok(Math.max(...keys) - Math.min(...keys) <= 16, `${score.id}, bar ${moment.bar + 1}`);
    }
  }
});

test("fingers don't cross within a chord, and a finger doesn't jump to a neighbor key", () => {
  const jumps: string[] = [];
  for (const { score } of songs) for (const hand of ["r", "l"] as const) {
    const all = moments(score.notes.filter((note) => note.hand === hand));
    for (const { notes, bar } of all) {
      const fingers = [...notes].sort((a, b) => a.midi - b.midi).map((note) => note.finger).filter((f) => f !== undefined) as number[];
      const right = [...fingers].sort((a, b) => (hand === "r" ? a - b : b - a));
      assert.deepEqual(fingers, right, `${score.id}, bar ${bar + 1}, ${hand}`);
    }
    all.forEach(({ notes: [now], bar }, i) => {
      const before = all[i - 1]?.notes[0];
      if (!before || all[i].notes.length > 1 || all[i - 1].notes.length > 1 || !now.finger || !before.finger) return;
      if (now.finger === before.finger && now.midi !== before.midi) {
        const held = before.ticks >= 72 || Math.abs(now.midi - before.midi) >= 5;
        if (!held) jumps.push(`${score.id}, bar ${bar + 1}, ${hand}: finger ${now.finger} from ${before.name} to ${now.name}`);
      }
      // Going up with a finger nearer to the thumb is fine when the thumb passes under, or when the hand moves with a new bar.
      const up = (now.midi - before.midi) * (hand === "r" ? 1 : -1);
      const step = now.finger - before.finger;
      if (up * step < 0 && Math.min(now.finger, before.finger) > 1 && before.ticks < 96 && before.bar === now.bar) jumps.push(`${score.id}, bar ${bar + 1}, ${hand}: ${before.name}/${before.finger} then ${now.name}/${now.finger}`);
    });
  }
  assert.deepEqual(jumps, []);
});

test("ties make one note, and a dot stays until the next length", () => {
  const score = read({ id: "x", title: "", by: "", bpm: 60, right: "C4h.~ C4q|D4q. E4e F4 G4 A4q" });
  assert.equal(score.notes.length, 6);
  assert.equal(score.notes[0].ticks, 192);
  assert.throws(() => read({ id: "x", title: "", by: "", bpm: 60, right: "C4h D4q" }), /3 beats instead of 4/);
});

/** Compared once with the notes of the Mutopia Project, which are in the public domain. */
test("the Prelude has Bach's notes", () => {
  const { score } = songs.find((one) => one.id === "prelude")!;
  assert.equal(score.bars.length, 35);
  const first = (bar: number) => score.notes.filter((note) => note.bar === bar).sort((a, b) => a.start - b.start).slice(0, 5).map((note) => note.midi);
  assert.deepEqual(first(9), [50, 57, 62, 66, 72]);
  assert.deepEqual(first(22), [44, 53, 59, 60, 62]);
  assert.deepEqual(first(27), [43, 51, 57, 60, 66]);
  assert.deepEqual(first(31), [36, 48, 55, 58, 64]);
});
